---
slug: /developer-guide/qcb-bridge
title: "QCB : le pont QoreChain avec ses propres clients légers"
sidebar_label: Pont QCB
---

# QCB : le pont QoreChain avec ses propres clients légers {#qcb}

QCB (QoreChain Bridge) déplace des actifs entre QoreChain et Ethereum, Base, BNB Chain et Solana. Les actifs pour lesquels il est conçu sont ETH, USDC, USDT, WBTC, BNB et SOL. Sur chacune de ces chaînes, un coffre (vault) conserve les pièces déposées, et QoreChain émet un jeton ponté correspondant.

:::caution Statut
**QCB est intégré à la v3.3.0 et s'ouvre sur le mainnet étape par étape par la gouvernance.** Sur le mainnet, il est fermé lors de la mise à niveau : aucune route n'est ouverte et aucun actif n'est listé tant que des votes de gouvernance distincts ne le décident pas. Il est **actif dès maintenant sur le testnet** en tant que logiciel, mais là aussi chaque route reste `pending` avec les dépôts fermés (voir [État du testnet](#testnet-state)). N'envoyez de pièces à aucune adresse sous prétexte que quelqu'un vous dit qu'il s'agit d'un coffre QCB. Consultez la page de gouvernance et la page officielle du pont, jamais un lien reçu dans un chat.
:::

## Ce qui distingue QCB {#innovations}

- **QoreChain vérifie elle-même l'autre chaîne.** Pour la route Ethereum, QoreChain exécute son propre client léger d'Ethereum. Elle ne s'en remet pas à un tiers pour savoir si un dépôt a eu lieu.
- **Un comité post-quantique est obligatoire.** Chaque dépôt doit aussi être attesté par un comité de validateurs du pont qui signent avec ML-DSA-87. Le nombre minimal de signataires post-quantiques est un paramètre de la chaîne, et il augmente avec la taille du comité.
- **Deux types de preuve doivent concorder.** Un dépôt n'est crédité que lorsque l'attestation du comité et la preuve indépendante de la route existent toutes deux. Si l'une manque, le dépôt attend. Il n'est jamais laissé passer.
- **Les réseaux externes ne sont qu'un facteur supplémentaire.** Un service tel que Wormhole peut être ajouté à une route comme contrôle additionnel. Il ne peut jamais remplacer le comité ni la preuve propre à la route.
- **Les changements de confiance sont lents volontairement.** Voir [Sécurité](#safety).

## Les clients légers {#light-clients}

| Route | Comment QoreChain vérifie un dépôt |
| --- | --- |
| Ethereum | Un client léger à comité de synchronisation avec des signatures BLS12-381. Le reçu du dépôt est prouvé par des preuves SSZ et Merkle contre un en-tête Ethereum finalisé et stocké. |
| Base | Ancrée à Ethereum via la pile OP : le dépôt est prouvé contre le règlement de Base sur Ethereum, lu à travers le client léger d'Ethereum. Les dépôts Base sont donc plus lents que les autres. |
| BNB Chain | Un client léger pour la finalité rapide de BNB Chain. |
| Solana | Le programme de coffre propre à QoreChain sur Solana, soumis aux mêmes règles d'attestation post-quantique. |

Fonctionnement du client léger d'Ethereum :

1. QoreChain stocke des en-têtes Ethereum finalisés. Chacun n'est accepté que s'il porte assez de signatures du comité de synchronisation d'Ethereum.
2. N'importe qui peut envoyer une mise à jour d'en-tête (`MsgUpdateEthLightClient`). La chaîne vérifie les signatures, donc l'expéditeur n'a pas besoin d'être digne de confiance, et une mise à jour qui ne fait pas avancer la chaîne est refusée.
3. Un dépôt est prouvé contre un en-tête stocké : l'événement de dépôt du coffre doit se trouver dans un bloc finalisé, et le montant, le jeton, le destinataire et le nonce doivent correspondre à ce que le comité a attesté.
4. Si Ethereum planifie une bifurcation (fork) que le client léger ne connaît pas, il cesse d'accepter des mises à jour au-delà de cette bifurcation jusqu'à ce qu'une version de QoreChain la connaisse. Il attend au lieu de deviner.

Pour Base, BNB Chain et Solana, cette page ne décrit que les grandes lignes de la conception. Lisez les données de route en direct sur le testnet (ci-dessous) pour savoir ce qui est configuré.

## Sécurité {#safety}

- **Limites par route.** Chaque actif a des limites par transfert, par jour et en total émis. Sur le mainnet, l'administrateur du pont ne peut que les abaisser ; les relever au-delà du plafond de gouvernance exige un vote.
- **Coffres à délai.** Les libérations depuis un coffre passent par un délai pendant lequel des gardiens peuvent les annuler.
- **Gouvernance différée pour les changements de confiance.** Les changements de routes, d'actifs et de comités sont mis en file derrière un timelock (`172800` secondes sur le testnet, lu le 20 décembre 2026) et peuvent être inspectés pendant leur attente (`qcb-pending-changes`). Les changements de l'administrateur du pont qui ne font que resserrer un paramètre font exception.
- **Coupe-circuit et gardiens.** Un gardien peut arrêter une route immédiatement. Seule la gouvernance peut la rouvrir.
- **Entrant d'abord.** Les dépôts (pontage vers QoreChain) ouvrent en premier. **Les transferts sortants et wQOR (QOR sur d'autres chaînes) sont désactivés sur le mainnet et ne s'ouvrent que par un vote de gouvernance après un audit externe.** Le pont n'a connu que des revues internes. Il n'a pas eu d'audit externe.

## Comment un dépôt fonctionnera {#deposit-flow}

Voici le déroulement une fois qu'une route est ouverte. Elle n'est pas ouverte aujourd'hui sur le mainnet, et sur le testnet aucune route n'est ouverte (voir ci-dessous) ; aucune de ces étapes n'a donc été exécutée de bout en bout.

1. Dans un portefeuille de la chaîne source, appelez le dépôt du coffre de la route avec le jeton, le montant et un destinataire `qor1...`. La page officielle du pont ou le portefeuille construit cet appel pour vous.
2. Attendez la finalité sur la chaîne source. Ethereum prend environ 13 à 15 minutes. Base prend plus longtemps, car elle attend la preuve de règlement de Base.
3. Le comité atteste le dépôt, la preuve propre à la route arrive, puis une courte fenêtre de contestation s'écoule.
4. Le destinataire reçoit un jeton ponté dont le denom est `qcb/<route>/<SYMBOL>`. Dans le denom, la route et le symbole sont des paramètres substituables, par exemple la route `ethereum` et le symbole `USDC`.

Un dépôt passe de en attente (pending) à attesté, puis à émis (minted). Si le destinataire ne peut pas recevoir de fonds (un compte de module), le dépôt est marqué `undeliverable` et la gouvernance peut le rediriger. Si QoreChain se met en pause pour une mise à niveau, un dépôt n'est pas perdu : il est final sur la chaîne source et il est émis après la pause.

Le retrait se fait par `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]`, signé avec la signature hybride comme toute transaction de la voie native. Il est désactivé sur le mainnet jusqu'à ce que la gouvernance l'ouvre (voir ci-dessus). Si le pont ne peut pas honorer un retrait, l'expéditeur est remboursé intégralement, frais compris.

## Lire le pont {#queries}

Commandes (`qorechaind query bridge ...`) et routes REST (base `https://api-testnet.qore.host` ; sur le mainnet, les mêmes chemins sur l'API du mainnet une fois QCB interrogeable là) :

| Quoi | CLI | REST |
| --- | --- | --- |
| Paramètres | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| Routes | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| Actifs d'une route | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Client léger Ethereum | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| Changements en attente de leur timelock | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| Retraits d'une route | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| Un dépôt ou un retrait | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| Validateurs du pont | `validators` | `GET /qorechain/bridge/v1/validators` |

Le `{id}` d'un dépôt est une chaîne hexadécimale. Des paramètres tels que les frais et leur répartition figurent dans la sortie ; cette page ne les énumère pas.

## État du testnet {#testnet-state}

Lu en direct sur `qorechain-diana` le 20 décembre 2026 (vers 22:35 UTC, bloc 12,210,207, version de chaîne v3.3.0) :

- **Routes :** quatre routes existent (`ethereum`, `base`, `bsc`, `solana`, sur les réseaux de test publics Sepolia, Base Sepolia, BSC testnet et Solana devnet). Les quatre sont `pending`, avec `deposits_open` et `withdrawals_open` tous deux à `false`. Leurs listes de comités sont vides et aucun coffre n'est défini. **Aucune route n'est ouverte sur le testnet.**
- **Actifs :** les listes d'actifs des routes `ethereum` et `solana` sont vides.
- **Validateurs du pont :** trois validateurs du pont sont enregistrés pour les tests, chacun pour les quatre routes.
- **Retraits :** aucun (la liste de la route `ethereum` est vide).
- **Changements en attente :** aucun.
- **Client léger Ethereum :** `bootstrapped: true`, période courante 1,445, slot finalisé 11,839,296. L'heure de ce slot est 22:19 UTC, environ 16 minutes avant la lecture. C'est la distance normale entre un en-tête finalisé et la tête d'Ethereum ; le client est donc au niveau de l'état finalisé d'Ethereum.
- **Sortant et wQOR :** les paramètres du testnet ont les commutateurs sortant et wQOR activés. Ils ne font rien tant que chaque route est `pending` avec les retraits fermés. Sur le mainnet, les deux sont désactivés.

## Où c'est actif {#where}

| | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Logiciel QCB | Intégré à la v3.3.0, ouverture étape par étape par la gouvernance | Actif, routes `pending` (20 décembre 2026) |
| Routes et actifs | Fermés jusqu'aux votes de gouvernance | Quatre routes configurées, aucune ouverte |
| Sortant et wQOR | Désactivés jusqu'aux votes de gouvernance, après un audit externe | Activés dans les paramètres, aucune route ouverte |

## Limites {#limits}

- Aucune route n'est ouverte aujourd'hui sur l'un ou l'autre réseau. Tout ce qui figure sous [Comment un dépôt fonctionnera](#deposit-flow) relève de la conception, pas d'un transfert testé.
- Aucun audit externe n'a eu lieu. Le pont n'a connu que des revues internes.
- Les jetons pontés sont des créances sur un coffre situé sur une autre chaîne. Leur sécurité dépend de ce coffre et des règles ci-dessus.
- Ce n'est pas une assurance, et le pont ne protège pas les actifs une fois qu'ils ont quitté QoreChain.

Voir aussi [Bridging Assets](/user-guide/bridging-assets), [Bridge Architecture](/architecture/bridge-architecture) et [Upgrade to v3.3.0](/developer-guide/upgrade-v330).
