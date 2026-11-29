---
slug: /sdk/concepts/architecture
title: Architecture et concepts
sidebar_label: Architecture
sidebar_position: 1
---

# Architecture et concepts

QoreChain est une chaîne de couche 1 unique qui exécute côte à côte trois machines
virtuelles de contrats intelligents, avec des comptes partagés et un jeton
partagé.

## Le modèle triple-VM

| VM | Contrats | Surface client dans le SDK |
| --- | --- | --- |
| **QoreChain Native** | Contrats Rust/Wasm (le runtime CosmWasm) | `client.cosmwasm()` et les helpers `queryContractSmart` / `execute` dans `@qorechain/sdk` |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm` (un adaptateur viem) |
| **SVM** | Programmes Solana | `@qorechain/svm` (un adaptateur `@solana/web3.js`) |

La couche native (Cosmos) gère les transferts bancaires, le staking, la
gouvernance et le module `x/crossvm` qui achemine les messages entre les runtimes.

## Surfaces de lecture

Le SDK communique avec un nœud via plusieurs endpoints :

- **REST Cosmos (LCD)** — soldes bancaires, infos de compte, requêtes de module.
- **RPC de consensus** — utilisé pour signer/diffuser les transactions natives et
  pour le client de lecture QoreChain Native.
- **JSON-RPC EVM** — appels standard `eth_*`, `net_*`, `web3_*` et `txpool_*` sur
  les endpoints publics. L'espace de noms QoreChain `qor_*` n'est pas servi sur l'endpoint public du mainnet, et le testnet sert tout l'espace de noms à partir de la v3.2.9 (il ne servait que `qor_getKEMKey` auparavant ; voir
  ci-dessous). Les précompilations EVM `pqcVerify` (`0x0A01`) et `pqcKeyStatus`
  (`0x0A02`) sont actives uniquement sur le testnet ; aucune n'est active sur le
  mainnet (l'activation nécessite une décision de gouvernance, sans date). Voir
  [Précompilations EVM](/developer-guide/evm-precompiles#network-status).
- **JSON-RPC SVM** : RPC compatible Solana pour le runtime SVM. Les lectures fonctionnent sur les
  endpoints publics. La voie SVM est fermée sur le mainnet et ouverte sur le testnet (voir
  [SVM sur le testnet](/developer-guide/svm-testnet-v329)).

Sur les nœuds qui l'activent, l'espace de noms JSON-RPC `qor_*` expose des
lectures spécifiques à QoreChain telles que la tokenomics, l'état des clés PQC, le
mode de signature hybride, les messages inter-VM et les statistiques réseau. En
TypeScript, ce sont des méthodes typées sur `client.qor` (`QorClient`) ; la même
surface existe dans les SDK Python, Go et Rust. Sur les endpoints publics,
utilisez plutôt les routes REST (par exemple
`GET /qorechain/pqc/v1/account/{address}` pour l'état des clés PQC et
`GET /qorechain/burn/v1/stats` pour les statistiques de burn).

> **Testnet uniquement sur les endpoints publics :** le 29 novembre 2026, l'endpoint EVM public du testnet servait l'espace de noms `qor_` et l'endpoint EVM public du mainnet renvoyait `-32601` (méthode introuvable). Voir [l'espace de noms `qor_`](/api-reference/json-rpc-qor_-namespace).

## Jetons et dénominations

- Jeton d'affichage : **QOR**.
- Dénomination de base : **uqor**, avec **10^6** unités de base par QOR.

Faites toujours les calculs monétaires en unités de base. Le SDK fournit des
conversions exactes pour ne jamais perdre de précision à cause des nombres à
virgule flottante :

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> Note : le runtime EVM représente QOR avec 18 décimales (la convention EVM), ce
> qui est distinct de la base Cosmos `uqor` de 10^6. Le client `@qorechain/evm`
> utilise par défaut 18 décimales pour l'affichage. Confirmez la valeur pour votre
> réseau cible.

## Adresses

Le même matériel de clé peut être exprimé sous trois formats d'adresse :

- **native** — bech32 avec le préfixe `qor` (`qor1…`), les validateurs utilisent
  `qorvaloper`.
- **EVM** — `0x…`, avec somme de contrôle EIP-55.
- **SVM** — base58 de la clé publique ed25519.

Consultez [Comptes et signature PQC](/sdk/concepts/accounts-pqc) pour les chemins
de dérivation.

## Inter-VM

Le module `x/crossvm` de QoreChain permet à un appelant d'une VM d'exécuter du code sur une autre, dans certains
sens uniquement et sur le testnet uniquement ; voir
[Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what). Les appels depuis
l'EVM s'exécutent on-chain via la **précompilation de pont inter-VM** (`@qorechain/evm` ; active
sur le testnet avec une liste d'autorisation, non active sur le mainnet), et le SDK fournit des helpers
de lecture REST typés (`getCrossVmMessage`, `getPendingCrossVmMessages`,
`getCrossVmParams`) ainsi que `client.qor.getCrossVmMessage(...)` pour suivre l'état des messages.
L'endpoint EVM public du mainnet ne sert pas les appels `qor_` derrière `client.qor` ;
`connectQueryClients(rpc).crossvm` lit les messages via le RPC de consensus. Consultez le
[guide inter-VM](/sdk/guides/cross-vm).
