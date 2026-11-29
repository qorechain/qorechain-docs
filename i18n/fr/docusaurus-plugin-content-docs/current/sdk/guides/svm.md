---
slug: /sdk/guides/svm
title: Guide SVM
sidebar_label: SVM
sidebar_position: 2
---

# Guide SVM

`@qorechain/svm` est un adaptateur fin et fortement typé au-dessus de
[`@solana/web3.js`](https://solana.com/docs/clients/javascript) pour le JSON-RPC
compatible Solana de QoreChain. `@solana/web3.js` est une dépendance pair. Le paquet
ajoute une fabrique de client ciblant le point de terminaison RPC SVM, des assistants de clés,
des wrappers de lecture typés, la construction/signature/envoi de transferts SOL, et des
constructeurs d'instructions minimaux pour les programmes natifs.

```bash
npm i @qorechain/svm @solana/web3.js
```

:::caution Fermée sur le mainnet, ouverte sur le testnet
Sur le **mainnet**, la voie SVM est fermée (`enabled` vaut `false` dans
`GET /qorechain/svm/v1/params`, vérifié le 29 novembre 2026) : une transaction SVM est
refusée avec `code 11, "SVM module is disabled"`. Sur le **testnet**, la voie est ouverte.
La manière dont le testnet accepte les transactions au format Solana, y compris la fenêtre SVM
post-quantique dont une clé Solana a besoin pour agir au nom de votre compte QoreChain, est décrite dans
[SVM sur le testnet](/developer-guide/svm-testnet-v329). Les lectures (`getBalance`,
`getAccountInfo`, `getSlot`, `getSignaturesForAddress`,
`getMinimumBalanceForRentExemption`, `getLatestBlockhash`) fonctionnent sur les points de terminaison
SVM publics. Les assistants d'envoi ci-dessous n'ont pas été exécutés sur la voie du testnet pour cette
page. Voir [Développement SVM](/developer-guide/svm-development).
:::

## Créer un client

```ts
import { createSvmClient } from "@qorechain/svm";

const client = createSvmClient({
  endpoints: { svmRpc: "https://svm-testnet.qore.host" }, // mainnet: https://svm.qore.host
});
```

Vous pouvez aussi passer `rpcUrl`, une `connection` existante, ou vous appuyer sur
`DEFAULT_SVM_RPC_URL` (localhost `8899`).

## Clés

Reconstruisez un `Keypair` `@solana/web3.js` à partir d'une clé secrète SVM dérivée, ou
affichez une adresse :

```ts
import { deriveSvmAccount } from "@qorechain/sdk";
import { svmKeypairFromSecretKey, svmAddress } from "@qorechain/svm";

const account = await deriveSvmAccount(mnemonic);
const keypair = svmKeypairFromSecretKey(account.secretKey);
console.log(svmAddress(keypair)); // base58
```

## Transférer du SOL

Construisez un transfert non signé (hors ligne). L'envoi est présenté par souci d'exhaustivité ; il
ne peut pas aboutir sur le mainnet, où la voie de transactions SVM est fermée :

```ts
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

const lamports = Math.round(0.01 * LAMPORTS_PER_SOL);
const recipient = new PublicKey("<recipient base58 address>"); // `to` is a PublicKey, not a string

// Build only (no broadcast):
const tx = client.buildTransferSol({ from: keypair, to: recipient, lamports });

// Or build + sign + send + confirm in one call:
// const sig = await client.transferSol({ from: keypair, to: recipient, lamports });

// Send an arbitrary transaction:
// const sig = await client.sendTransaction(tx, [keypair]);

// Simulate without submitting:
// const sim = await client.simulateTransaction(tx);
```

## Programmes

Constructeurs pour les programmes natifs courants plus un constructeur d'invocation générique :

```ts
import {
  createMemoInstruction,
  createTransferTokenInstruction,
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddress,
  createInvokeInstruction,
  PROGRAM_IDS,
  SYSTEM_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  MEMO_PROGRAM_ID,
} from "@qorechain/svm";

// Attach a memo to a transaction.
tx.add(createMemoInstruction("hello from @qorechain/svm", [keypair.publicKey]));

// SPL-Token transfer, ATA creation, and a generic program invoke are also
// available via the builders above.
```

Voir l'[exemple](/sdk/examples) `svm-transfer` pour une version exécutable.
