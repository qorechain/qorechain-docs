---
slug: /user-guide/bridging-assets
title: Transfert d'actifs par pont
sidebar_label: Transfert d'actifs par pont
sidebar_position: 5
---

# Transfert d'actifs par pont

Ce guide décrit la manière dont le déplacement d'actifs entre QoreChain et d'autres réseaux blockchain est conçu pour fonctionner. La couche d'interopérabilité de QoreChain repose sur **37 configurations de chaînes** (36 chaînes externes plus Injective, atteinte via IBC) et jusqu'à **8 contreparties IBC** pour les chaînes de l'écosystème Cosmos.

:::caution Pas en service sur aucun des deux réseaux
Le module de pont est déployé sur le mainnet et le testnet, mais **aucune route de pont n'est active** : les 37 configurations de chaînes sont au statut `pending` sans contrat de pont défini, et aucune opération de pont n'a jamais été créée. Le mainnet n'a aucun validateur de pont ni aucun canal IBC. Le testnet a trois validateurs de pont enregistrés à des fins de test et dix canaux ICS-20 ouverts vers des réseaux de test publics (voir [IBC](#ibc-test-channel)). Tout ce qui suit décrit la conception prévue. N'envoyez pas d'actifs en comptant sur leur transfert par pont. Voir [Architecture du Pont](/architecture/bridge-architecture) pour le tableau de statut actuel.
:::

:::note
Les commandes ci-dessous utilisent le testnet **`qorechain-diana`** (EVM chain ID **9800**, version de chaîne **v3.3.0** depuis le 8 décembre 2026, après la v3.2.10 du 24 novembre). Le mainnet (**`qorechain-vladi`**, EVM chain ID **9801**) exécute la version de chaîne **v3.2.10** (depuis le 9 décembre 2026, hauteur 4,653,500, proposition de gouvernance 21 ; la v3.2.9 depuis le 26 novembre, la v3.2.8 depuis le 18 novembre). Substituez le chain ID et les points de terminaison du mainnet depuis la page **Connexion au Mainnet** une fois qu'une route est activée. Statut vérifié le 11 décembre 2026 : les 37 configurations de chaînes sont `pending` sur les deux réseaux.
:::

---

## État avec la v3.3.0 {#status-v330}

Le bridge QCB est intégré à la v3.3.0, avec une ouverture progressive sur le mainnet par la gouvernance. Il utilise les clients légers propres à QoreChain pour Ethereum, Base, BNB Chain et Solana, et exige un comité d'attestation post-quantique. Sur le mainnet, il est fermé lors de la mise à niveau ; les dépôts entrants ouvrent en premier, et les transferts sortants et wQOR restent désactivés jusqu'après un audit externe. Sur le testnet, vérifié le 20 décembre 2026, le logiciel est actif, trois validateurs de bridge sont enregistrés pour des tests, et les quatre routes sont encore `pending` avec les dépôts fermés. Lisez [QCB : le bridge de QoreChain avec ses propres clients légers](/developer-guide/qcb-bridge) pour savoir comment il fonctionne. Certains chiffres et étapes plus bas dans cette page proviennent de la conception précédente et sont en cours de remplacement par cette page.

---
## Aperçu des connexions

QoreChain est conçu pour fournir deux protocoles de pont :

| Protocole                                 | Connexions        | Cas d'usage                                                                 |
| ---------------------------------------- | ------------------ | ------------------------------------------------------------------------ |
| **IBC** (Inter-Blockchain Communication) | jusqu'à 8 canaux (aucun sur le mainnet)   | Interopérabilité native avec les chaînes compatibles IBC                          |
| **QCB** (QoreChain Bridge)               | 37 configurations (toutes en attente) | Transferts cross-chain avec des réseaux non-IBC via des attestations sécurisées par PQC |

Une énumération complète de chaque configuration de chaîne se trouve sur la page **Architecture du Pont**. Ce guide se concentre sur la manière dont un transfert par pont est conçu pour fonctionner.

---

## IBC

IBC fait partie de la conception (Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). Le mainnet n'a ni canal ni client IBC ; il n'y a donc rien à y transférer. Le testnet a dix canaux ICS-20 ouverts vers des réseaux de test publics : Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora et ixo (vérifié le 11 décembre 2026).

### Ajouts IBC dans la v3.2.6 {#ibc-testnet-v326}

Trois fonctionnalités IBC sont arrivées avec la v3.2.6 : sur le testnet depuis le 27 octobre 2026, sur le mainnet depuis le 4 novembre 2026, où la proposition de gouvernance 15 les a activées comme fonctionnalités de protocole (la liste du mainnet à `/qorechain/pqc/v1/protocol_features` montre `ibc-rate-limit`, `ibc-packet-forward` et `ibc-wasm-light-client` comme activées, et `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` a répondu `200` avec une liste vide lors de la vérification du 4 novembre 2026). Activé ne veut pas dire utilisé : le mainnet n'a toujours aucun client ni canal IBC, et les paramètres ci-dessous sont définis plus tard par des votes de gouvernance distincts :

* **Limite de débit IBC.** La gouvernance peut fixer un quota par canal pour les transferts IBC (un pourcentage entier de l'offre par fenêtre de quelques heures). Ce n'est **pas automatique** : un ensemble vide signifie illimité. Le mainnet n'a aucune limite ; le testnet limite le QOR à 1 % de l'offre par 24 heures sur chacun de ses canaux. Un paquet relayé est comptabilisé sur les deux canaux et un remboursement restitue le quota. Cela est distinct des disjoncteurs du pont décrits dans [Modèle de sécurité](#security-model).
* **Transfert de paquets.** Un transfert arrivant par IBC v1 peut porter un mémo de la forme `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` pour être envoyé vers une autre chaîne, avec remboursement à l'expéditeur si un saut échoue. Il n'y a aucune nouvelle tentative et un saut expire par défaut au bout de 10 minutes. Un token qui se convertit en ERC-20 à l'arrivée ne peut pas être transféré.
* **Clients légers 08-wasm.** Enregistrer, migrer et supprimer un binaire de client léger wasm est réservé à l'autorité, et les types de client autorisés ne contiennent que le client standard tant que la gouvernance n'ajoute pas `08-wasm`.

Lisez les limites avec `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` (le 11 décembre 2026, `{"rate_limits":[]}` sur le mainnet, et une limite `uqor` par canal sur le testnet).

**Ce que chaque réseau propose (vérifié le 11 décembre 2026).**

| | Mainnet `qorechain-vladi` (actuellement v3.2.10) | Testnet `qorechain-diana` (actuellement v3.3.0) |
|---|---|---|
| Transfert ICS-20 (IBC v1) | Intégré, mais aucun canal n'est ouvert | Intégré, dix canaux ouverts |
| Limite de débit IBC | Activée, aucune limite définie (la requête répond `200`, liste vide) | Une limite de 1 % du QOR par 24 heures sur chaque canal |
| Transfert de paquets | Activé comme fonctionnalité de protocole ; aucun canal par lequel transférer | Disponible (IBC v1 uniquement) |
| Clients légers 08-wasm | Activés comme fonctionnalité de protocole ; liste des checksums vide, aucun client wasm tant que la gouvernance n'autorise pas `08-wasm` | Jeu de messages présent, aucun client wasm ne peut être créé tant que la gouvernance n'autorise pas `08-wasm` |

### Les canaux de test sur le testnet {#ibc-test-channel}

Le testnet dispose de dix canaux de transfert ouverts, `channel-0` à `channel-9` (port `transfer`, version `ics20-1`). Les exemples ci-dessous utilisent `channel-0`, dont la contrepartie est le testnet du Cosmos Hub (chain ID `provider`, canal `channel-600`). Lisez les canaux et les denoms actuels avec :

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

Pour envoyer sur le canal de test, construisez le transfert, puis ajoutez la signature hybride comme pour toute autre transaction de la voie native :

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Il s'agit de canaux entre réseaux de test ; les tokens n'ont aucune valeur. La livraison d'un paquet nécessite un relayeur actif pour le canal. Vous pouvez exécuter le vôtre avec [QORel](/qorel/overview) ; ce manuel ne promet aucun service de relayeur exploité par QoreChain, un transfert peut donc rester en attente. N'utilisez pas les commandes ci-dessus sur le mainnet : le mainnet n'a aucun canal ouvert et la transaction échouerait.

---

## Points de terminaison du pont QCB

Le QoreChain Bridge est conçu pour se connecter à des chaînes externes couvrant plusieurs types d'écosystèmes. Une sélection représentative des connexions prévues (chacune est `pending` aujourd'hui) :

| Chaîne     | Type de chaîne |
| --------- | ---------- |
| Ethereum  | EVM        |
| BSC       | EVM        |
| Solana    | Solana     |
| Avalanche | EVM        |
| Polygon   | EVM        |
| Arbitrum  | EVM        |
| TON       | TON        |
| Sui       | Sui Move   |
| Optimism  | EVM        |
| Base      | EVM        |
| Aptos     | Aptos      |
| Bitcoin   | Bitcoin    |
| NEAR      | NEAR       |
| Cardano   | Cardano    |
| Polkadot  | Polkadot   |
| Tezos     | Tezos      |
| Tron      | Tron       |

Aucune liste d'actifs n'est publiée : les configurations de chaînes ne comportent pas encore de registre d'actifs. Consultez la page **Architecture du Pont** pour la liste complète des configurations de chaînes.

---

## Flux de dépôt (chaîne externe vers QoreChain)

La séquence prévue pour un dépôt depuis une chaîne externe vers QoreChain :

1. **Verrouillage** — Verrouillez les jetons sur la chaîne externe en les envoyant au contrat ou à l'adresse du pont QCB.
2. **Attestation** — Les validateurs du pont observent la transaction de verrouillage et produisent des attestations signées par PQC.
3. **Seuil** — Une fois **7 sur 10** attestations de validateurs collectées, le pont finalise le dépôt.
4. **Émission** — Les jetons enveloppés (wrapped) équivalents sont émis sur QoreChain et crédités sur votre adresse `qor1...`.

Il n'existe aucune commande « démarrer un dépôt » exécutable par l'utilisateur : vous verrouillez sur la chaîne externe, et les attestations des validateurs du pont créditent votre compte. (La commande `qorechaind tx bridge deposit` de la chaîne crédite un dépôt déjà attesté et nécessite des signatures de validateurs du pont ; ce n'est pas la manière dont un utilisateur démarre un dépôt.)

---

## Flux de retrait (QoreChain vers chaîne externe)

La séquence prévue pour un retrait de QoreChain vers une chaîne externe :

1. **Brûlage** — Brûlez les jetons enveloppés (wrapped) sur QoreChain.
2. **Attestation** — Les validateurs du pont observent le brûlage et produisent des attestations signées par PQC.
3. **Seuil** — Une fois **7 sur 10** attestations collectées, le retrait est finalisé.
4. **Déverrouillage** — Les jetons d'origine sont libérés sur la chaîne externe vers l'adresse de destination spécifiée.

**Commande CLI** (bloquée aujourd'hui : aucune chaîne n'est active, la transaction serait donc refusée) :

```bash
# 1. Build the unsigned transaction
qorechaind tx bridge withdraw [destination-chain] [destination-address] [asset] [amount] \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 300000 --fees 30000uqor \
  --generate-only > withdraw.json

# 2. Attach the post-quantum co-signature and broadcast
qorechaind tx pqc cosign withdraw.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Chaque transaction de la voie native nécessite la co-signature post-quantique hybride et des frais d'au moins 0,1 uqor par unité de gas ; voir [Première transaction](/getting-started/first-transaction).

---

## Modèle de sécurité {#security-model}

Le QoreChain Bridge est conçu pour être sécurisé par plusieurs couches de défense :

| Mécanisme                    | Description                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Multisig PQC 7-sur-10**     | Chaque opération de pont nécessite des attestations d'au moins 7 des 10 validateurs du pont, chacun utilisant des signatures cryptographiques post-quantiques.               |
| **Période de contestation de 24 heures** | Les transferts dépassant le seuil de gros transfert (100 000 QOR) entrent dans une fenêtre de contestation de 24 heures pendant laquelle les validateurs ou les observateurs peuvent signaler des transactions frauduleuses. |
| **Disjoncteurs**         | Conçus pour le pont QCB : des limiteurs automatisés interrompent les opérations du pont en cas de volume anormal ou de schémas suspects détectés, et les opérations reprennent après une revue manuelle. Ils s'appliquent au pont QCB, pas à IBC ; la limite de débit IBC existe sur les deux réseaux et est fixée par la gouvernance. Le mainnet n'a ni limite ni canal ; le testnet limite le QOR à 1 % de l'offre par 24 heures sur chaque canal. |

---

## Interroger le statut du pont

Lisez l'état du pont :

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
qorechaind query bridge validators
qorechaind query bridge operations
qorechaind query bridge operation [id]
```

Les mêmes données sont disponibles via REST sous `/qorechain/bridge/v1/` (voir [Architecture du Pont](/architecture/bridge-architecture#rest-api-endpoints)).

---

## Astuces

* Vérifiez toujours que le format de l'adresse de destination correspond à la chaîne cible (par ex. `0x...` pour les chaînes EVM, base58 pour Solana).
* Les transferts importants (au-delà de 100 000 QOR) sont conçus pour déclencher automatiquement la période de contestation de 24 heures.
* Les frais de pont sont brûlés via le canal de brûlage `bridge_fee` (voir [Opérations sur les jetons](/user-guide/token-operations)).
