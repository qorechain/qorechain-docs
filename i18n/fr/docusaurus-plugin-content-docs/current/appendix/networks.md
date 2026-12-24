---
slug: /appendix/networks
title: Réseaux
sidebar_label: Réseaux
sidebar_position: 4
---

# Réseaux

Une référence consolidée pour les réseaux QoreChain — identifiants de chaîne, identifiants de chaîne EVM, dénomination du token, préfixes d'adresse, points de terminaison publics et ports de service standard.

## Aperçu des réseaux

| | Mainnet | Testnet |
|---|---|---|
| **Statut** | En production | Testnet actif |
| **ID de chaîne Cosmos** | `qorechain-vladi` | `qorechain-diana` |
| **ID de chaîne EVM (EIP-155)** | **9801** (hex `0x2649`) | **9800** (hex `0x2648`) |
| **En production depuis** | Premier lancement public le 7 juin 2026. La chaîne a ensuite été redémarrée : le bloc 1 de la chaîne actuelle date du 29 juin 2026, 17:03 UTC | 1er juillet 2026 (en continu depuis ; sans réinitialisation) |
| **Version de la chaîne** | v3.3.0 (appliquée à la hauteur 4 881 500, le 22 décembre 2026, proposition de gouvernance 22). La v3.2.10 a été appliquée à la hauteur 4 653 500 le 9 décembre 2026 (proposition de gouvernance accélérée 21), la v3.2.9 a été appliquée à la hauteur 4 420 000 le 26 novembre 2026 (proposition 18), la v3.2.8 à la hauteur 4 273 000 le 18 novembre 2026 (proposition 17), la v3.2.7 à la hauteur 4 164 600 le 12 novembre 2026 (proposition 16), la v3.2.6 à la hauteur 4 020 000 le 4 novembre 2026 (proposition 15), la v3.2.5 à la hauteur 3 906 833 le 29 octobre 2026, la v3.2.4 à la hauteur 3 742 566 le 23 octobre 2026 et la v3.2.3 à la hauteur 3 662 051 le 20 octobre 2026 | v3.3.0 (appliquée à la hauteur 11 529 500, le 8 décembre 2026, par la proposition de gouvernance accélérée du testnet 73 ; le testnet l'a reçue en premier, le mainnet a suivi le 22 décembre 2026). La v3.2.10 a été appliquée à la hauteur 10 654 800 le 24 novembre 2026 (proposition 43), la v3.2.9 à la hauteur 10 424 000 le 20 novembre 2026 (proposition 39), la v3.2.8 à la hauteur 9 929 500 le 12 novembre 2026, la v3.2.7 à la hauteur 9 594 600 le 6 novembre, la v3.2.6 à la hauteur 8 970 638 le 27 octobre, la v3.2.5 à 8 890 800 le 26 octobre et la v3.2.4 à 8 337 253 le 19 octobre |
| **Temps de bloc (moyenne mesurée)** | environ 4,8 s | environ 1,5 s |
| **Signatures de blocs des validateurs** | Ed25519, et ML-DSA-65 à ses côtés à partir du bloc 4 924 700 (24 décembre 2026) ; obligatoire à partir de ce bloc | Ed25519, et à partir du bloc 11 572 700 (9 décembre 2026) une signature ML-DSA-65 obligatoire à ses côtés |
| **Manifeste de version** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **Framework** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **Prix de gaz minimum** | `0.1uqor` | `0.1uqor` |
| **Jetons de test** | Aucun | Jetons Fest fUSD, fETH et fBTC (sans valeur ; voir [Faucet](/dashboard/faucet#fest-tokens)) |
| **Guide de connexion** | [Se connecter au Mainnet](/getting-started/connecting-to-mainnet) | [Se connecter au Testnet](/getting-started/connecting-to-testnet) |

Les deux manifestes font foi pour la version qu'un nouveau nœud doit exécuter. Les deux réseaux reçoivent des mises à niveau coordonnées via la gouvernance ; chaque manifeste comporte donc le `upgradeHeight` de sa version actuelle et une version `minCompatible`. Un nouveau nœud a besoin de la v3.3.0 sur les deux réseaux, avec le bundle nommé dans le manifeste propre à chaque réseau. Lu le 22 décembre 2026, le manifeste du mainnet indiquait `version` 3.3.0, `minCompatible` 3.2.10, `upgradeHeight` 4881500 et le bundle `qorechaind-v3.3.0-linux-amd64.tar.gz` (109 615 585 octets, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`) ; le manifeste du testnet (lu lui aussi le 22 décembre 2026) indiquait `version` et `minCompatible` 3.3.0, `upgradeHeight` 11529500 et le bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109 289 458 octets, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Le testnet reçoit chaque version en premier ; un nœud qui rejoint l'un ou l'autre réseau doit donc continuer à suivre son propre manifeste. Un nœud resté en v3.2.10 s'est arrêté à la hauteur 4,881,500 du mainnet avec `UPGRADE "v3.3.0" NEEDED`. Lectures antérieures : le 11 décembre 2026, le manifeste du mainnet indiquait `version` 3.2.10, `minCompatible` 3.2.9, `upgradeHeight` 4653500 et le bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111 889 348 octets, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`) ; le 29 novembre 2026, le manifeste du mainnet nommait `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111 751 202 octets, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000) et le manifeste du testnet `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111 890 694 octets, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800) ; le 19 novembre 2026, le manifeste du mainnet nommait le bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107 091 599 octets, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000) ; le 12 novembre 2026, il nommait `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99 472 930 octets, `upgradeHeight` 4164600), le même bundle que celui du manifeste du testnet le 7 novembre 2026, alors que le testnet exécutait la v3.2.7. Lisez le nom et la somme de contrôle actuels du bundle dans le manifeste, et voir [Se connecter au testnet](/getting-started/connecting-to-testnet). Ne copiez jamais un binaire d'un réseau à l'autre.

## Points de terminaison publics {#public-endpoints}

Tous les points de terminaison publics sont servis en HTTPS.

| Service | Mainnet | Testnet |
|---|---|---|
| RPC de consensus | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| WebSocket de consensus | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| REST Cosmos (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| JSON-RPC EVM | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| WebSocket EVM | — | `wss://evm-ws-testnet.qore.host` |
| JSON-RPC SVM (compatible Solana) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| Explorateur de blocs | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (basculer sur Testnet) |
| Téléchargements (binaire / genesis / snapshot) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
Le point de terminaison SVM public du mainnet est en **lecture seule**. Pour les transactions SVM sur le testnet, voir [SVM sur le testnet](/developer-guide/svm-testnet-v329). Pour les charges de travail lourdes ou en production, exécutez votre propre nœud — voir [Exécuter un nœud](/developer-guide/running-a-node). Il n'existe ni point de terminaison gRPC natif public (les hôtes REST répondent en gRPC-web ; voir [Points de terminaison REST / gRPC](/api-reference/rest-grpc-endpoints)) ni WebSocket EVM public sur le mainnet. Sur les points de terminaison EVM publics, `eth_getLogs` accepte au plus 10 000 blocs par requête et `txpool_content` est désactivé (un nœud auto-hébergé sert l'espace de noms complet) ; voir [Espace de noms eth_](/api-reference/json-rpc-eth_-namespace).
:::

### Historique sur le RPC de consensus public {#rpc-history}

Les nœuds RPC de consensus publics conservent un historique borné, et leur index de blocs et de transactions commence là où le nœud qui répond a commencé à indexer pour la dernière fois (pour un nœud reconstruit par state sync, la hauteur du state sync), et non au bloc 1. `/status` indique `earliest_block_height`, et `/block` en dessous de cette hauteur répond par une erreur explicite « not available ». `/block_search` et `/tx_search` ne le font pas : une requête pour des hauteurs inférieures au début de l'index renvoie `total_count` `0` sans erreur. Un résultat de recherche vide sur un RPC public ne prouve donc pas qu'il ne s'est rien passé à ces hauteurs. Sur le testnet, l'index commence actuellement plusieurs millions de blocs après le genesis. Pour un historique complet, interrogez un nœud d'archive que vous exploitez vous-même (avec `pruning = "nothing"` et l'indexeur de transactions activé depuis le genesis) ou utilisez l'explorateur de blocs.

:::tip
Si un script reçoit `403 Forbidden` d'un point de terminaison public, définissez un en-tête `User-Agent` explicite (l'agent `urllib` par défaut de Python est bloqué ; les clients `requests`, `curl`, Node et Go fonctionnent tels quels).
:::

:::caution Voie de transaction SVM fermée sur le mainnet, ouverte sur le testnet
Sur `qorechain-vladi`, la voie d'exécution SVM est **fermée** (`GET /qorechain/svm/v1/params` indiquait `enabled` `false` le 29 novembre 2026). Cela inclut la soumission via votre propre nœud ; utilisez-y donc les interfaces Cosmos ou EVM. Sur `qorechain-diana`, la voie est **ouverte** (`enabled` `true`). Voir [Développement SVM](/developer-guide/svm-development) et [SVM sur le testnet](/developer-guide/svm-testnet-v329).
:::

## Limites des points de terminaison publics {#public-limits}

Les hôtes publics sont partagés, ils sont donc soumis à des limites. Respectez-les, ou exécutez votre propre nœud (voir [Exécuter un nœud](/developer-guide/running-a-node)) pour un usage plus intensif.

- **Débit de requêtes.** Les hôtes du testnet acceptent 1,200 requêtes par 60 secondes depuis une même adresse IP ; au-delà, l'adresse est bloquée pendant 60 secondes.
- **JSON-RPC SVM.** `getSignaturesForAddress` renvoie au plus 1,000 entrées par appel, un lot contient au plus 100 requêtes, et le corps d'une requête fait au plus 1 Mo.
- **Filtres EVM.** Un client peut détenir au plus 16 filtres. La limite est comptée par utilisateur sur les deux réseaux (sur le mainnet depuis la mise à niveau v3.2.8 du 18 novembre 2026).
- **Exécution EVM via JSON-RPC.** Pour appeler un contrat sans envoyer de transaction, ou pour estimer le gas, utilisez `eth_call` et `eth_estimateGas` sur l'hôte JSON-RPC EVM (`evm.qore.host`, `evm-testnet.qore.host`). Les routes REST sous `/cosmos/evm/vm/v1/` pour `eth_call`, `estimate_gas` et le traçage, ainsi que leurs formes gRPC-web, ne sont pas disponibles sur les points de terminaison publics et répondent 403. Les API debug et trace ne sont pas non plus proposées sur les points de terminaison publics : exécutez votre propre nœud pour les utiliser. La simulation de transaction Cosmos (`/cosmos/tx/v1beta1/simulate`) reste disponible, de sorte que les wallets qui estiment le gas par simulation, Keplr compris, continuent de fonctionner.

## Token et adresses

| Élément | Valeur |
|---|---|
| **Dénomination d'affichage** | QOR |
| **Dénomination de base** | uqor (1 QOR = 10⁶ uqor) |
| **Décimales par interface** | Cosmos **6** (`uqor`) · EVM **18** (style wei ; 1 uqor = 10¹² wei) · SVM **9** (lamports ; 1 uqor = 1 000 lamports) |
| **Type de pièce HD (BIP-44)** | `118` |
| **Préfixe Bech32 des comptes** | `qor` (ex. `qor1...`) |
| **Préfixe Bech32 des validateurs** | `qorvaloper` (ex. `qorvaloper1...`) |

Les trois interfaces exposent **un solde QOR natif unifié unique** : la même clé contrôle les mêmes fonds sous ses formes d'adresse `qor1...` (Cosmos), `0x...` (EVM), et base58 (SVM).

## Ports standard

Voici les ports de service standard exposés par un nœud QoreChain que vous exécutez vous-même.

| Service | Port |
|---|---|
| RPC Cosmos | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| JSON-RPC EVM | 8545 |
| JSON-RPC EVM (WebSocket) | 8546 |
| JSON-RPC SVM (compatible Solana) | 8899 |
| Métriques Prometheus | 26660 |

## Points de terminaison et accès

- Pour la connexion aux nœuds, les pairs, le genesis et les snapshots, suivez [Se connecter au Mainnet](/getting-started/connecting-to-mainnet) ou [Se connecter au Testnet](/getting-started/connecting-to-testnet).
- Pour un accès programmatique depuis une application, utilisez le [SDK QoreChain](/sdk/overview), qui résout la configuration réseau pour vous.
- L'**explorateur de blocs** public se trouve à [explore.qore.network](https://explore.qore.network) ; le Dashboard sur [dashboard.qorechain.io](https://dashboard.qorechain.io) inclut sa propre vue explorateur, et le **Faucet** de testnet y est accessible (voir [Faucet du Dashboard](/dashboard/faucet)).
- Cette documentation est publiée sur [docs.qorechain.io](https://docs.qorechain.io).

## Ajouter à MetaMask

Pour ajouter un réseau QoreChain à un portefeuille EVM tel que MetaMask, utilisez les identifiants de chaîne EVM ci-dessus — **9801** pour le mainnet avec `https://evm.qore.host`, et **9800** pour le testnet avec `https://evm-testnet.qore.host` — avec `https://explore.qore.network` comme URL de l'explorateur de blocs. Voir [Configuration du portefeuille](/getting-started/wallet-setup) pour la marche à suivre détaillée.

## Voir aussi

* [Se connecter au Mainnet](/getting-started/connecting-to-mainnet) — rejoindre le réseau `qorechain-vladi` en production.
* [Se connecter au Testnet](/getting-started/connecting-to-testnet) — rejoindre le testnet Diana.
* [Guide pour bourses et intégrateurs](/developer-guide/exchange-integration) — dépôts, retraits et opérations de nœud pour les intégrateurs.
* [Paramètres de la chaîne](/appendix/chain-parameters) — configuration canonique de la chaîne.
* [Aperçu du SDK](/sdk/overview) — résoudre la configuration réseau depuis le code.
