---
slug: /sdk/guides/svm
title: SVM Guide
sidebar_label: SVM
sidebar_position: 2
---

# SVM guide

`@qorechain/svm` is a thin, type-safe adapter over
[`@solana/web3.js`](https://solana.com/docs/clients/javascript) for QoreChain's
Solana-compatible JSON-RPC. `@solana/web3.js` is a peer dependency. The package
adds a client factory targeting the SVM RPC endpoint, key helpers, typed read
wrappers, SOL transfer build/sign/send, and minimal native-program instruction
builders.

```bash
npm i @qorechain/svm @solana/web3.js
```

:::caution Closed on mainnet, open on the testnet
On **mainnet** the SVM lane is closed (`enabled` is `false` in
`GET /qorechain/svm/v1/params`, checked 29 November 2026): an SVM transaction is
refused with `code 11, "SVM module is disabled"`. On the **testnet** the lane is open.
How the testnet accepts Solana-format transactions, including the post-quantum SVM
window a Solana key needs to act for your QoreChain account, is described in
[SVM on the Testnet](/developer-guide/svm-testnet-v329). Reads (`getBalance`,
`getAccountInfo`, `getSlot`, `getSignaturesForAddress`,
`getMinimumBalanceForRentExemption`, `getLatestBlockhash`) work on the public SVM
endpoints. The send helpers below were not run against the testnet lane for this
page. See [SVM Development](/developer-guide/svm-development).
:::

## Create a client

```ts
import { createSvmClient } from "@qorechain/svm";

const client = createSvmClient({
  endpoints: { svmRpc: "https://svm-testnet.qore.host" }, // mainnet: https://svm.qore.host
});
```

You can also pass `rpcUrl`, an existing `connection`, or rely on
`DEFAULT_SVM_RPC_URL` (localhost `8899`).

## Keys

Reconstruct a `@solana/web3.js` `Keypair` from a derived SVM secret key, or
print an address:

```ts
import { deriveSvmAccount } from "@qorechain/sdk";
import { svmKeypairFromSecretKey, svmAddress } from "@qorechain/svm";

const account = await deriveSvmAccount(mnemonic);
const keypair = svmKeypairFromSecretKey(account.secretKey);
console.log(svmAddress(keypair)); // base58
```

## Transfer SOL

Build an unsigned transfer (offline). Sending is shown for completeness; it cannot
succeed on mainnet, where the SVM lane is closed:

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

## Programs

Builders for the common native programs plus a generic invoke builder:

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

See the `svm-transfer` [example](/sdk/examples) for a runnable version.
