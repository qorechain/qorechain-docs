---
slug: /user-guide/bridging-assets
title: Transfert d'actifs par pont
sidebar_label: Transfert d'actifs par pont
sidebar_position: 5
---

# Transfert d'actifs par pont

Les actifs peuvent circuler entre QoreChain et d'autres réseaux de deux façons : via **IBC**, pour les chaînes de l'écosystème Cosmos, et via **QCB**, le QoreChain Bridge, pour Ethereum, Base, BNB Chain et Solana. Cette page explique où en est chacun aujourd'hui et comment IBC fonctionne sur le testnet. Le fonctionnement de QCB est décrit sur sa propre page : [QCB : QoreChain Bridge avec ses propres clients légers](/developer-guide/qcb-bridge).

:::caution Pas ouvert sur le mainnet
Le mainnet `qorechain-vladi` n'a **aucun canal IBC ouvert et aucune route QCB ouverte**. Les deux sont intégrés à la v3.3.0 et s'ouvrent sur le mainnet étape par étape par la gouvernance. Sur le testnet `qorechain-diana`, il y a dix canaux ICS-20 ouverts vers des réseaux de test publics et quatre routes QCB encore `pending` avec les dépôts fermés (vérifié le 20 décembre 2026). Rien sur cette page ne déplace de valeur réelle.
:::

:::note
Les commandes ci-dessous utilisent le testnet **`qorechain-diana`** (chain ID EVM **9800**). Le mainnet est **`qorechain-vladi`** (chain ID EVM **9801**) ; les deux fonctionnent en v3.3.0. Voir [Réseaux](/appendix/networks) pour les points de terminaison.
:::

---

## Aperçu des connexions {#connection-overview}

| Protocole | Pour | Statut |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Chaînes de l'écosystème Cosmos | Dix canaux de test sur le testnet ; aucun sur le mainnet |
| **QCB** (QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | Intégré à la v3.3.0 ; routes `pending` sur le testnet, fermées sur le mainnet |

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

| | Mainnet `qorechain-vladi` (v3.3.0) | Testnet `qorechain-diana` (v3.3.0) |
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

---

## QCB : où en lire plus {#qcb}

QCB vérifie l'autre chaîne avec les clients légers propres à QoreChain et exige un comité d'attestation post-quantique pour chaque dépôt. Les dépôts entrants ouvrent en premier ; les transferts sortants et le QOR enveloppé restent désactivés jusqu'après un audit externe. La description complète, le parcours utilisateur une fois une route ouverte et les fonctions de sécurité sont sur [QCB : QoreChain Bridge avec ses propres clients légers](/developer-guide/qcb-bridge). Contexte d'architecture : [Architecture du pont](/architecture/bridge-architecture).

## Sécurité {#security-model}

Les limites de sécurité, les délais et le disjoncteur du pont sont décrits sur la [page QCB](/developer-guide/qcb-bridge). IBC a sa propre limite de débit, distincte, fixée par la gouvernance (voir [ci-dessus](#ibc-testnet-v326)).

## Interroger le statut du pont {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

Les mêmes données sont disponibles via REST sous `/qorechain/bridge/v1/` (voir [Architecture du pont](/architecture/bridge-architecture#rest-api-endpoints)). Lisez toujours le statut en direct avant de vous fier à une route : une route n'est utilisable que si son statut n'est pas `pending`.
