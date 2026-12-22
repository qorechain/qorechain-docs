---
slug: /rollups/settlement-receipts
title: Settlement receipts
sidebar_label: Settlement Receipts
sidebar_position: 6
---

# Settlement receipts

A **settlement receipt** is a portable record that a rollup's settlement batch was anchored to the Main Chain under a post-quantum signature. It names the rollup, the batch and the anchor, and carries the anchor's **ML-DSA-87** (Dilithium-5, FIPS-204) signature, the same scheme the Main Chain uses.

:::caution Early stage
Receipts depend on anchors. **No rollup or anchor exists on mainnet**; the testnet has rollups with anchored layers (checked 11 December 2026). Since v3.2.2 (live on both networks) a batch submitted with an `anchor_signature` is anchored in `x/multilayer` in the same transaction; a batch submitted without one settles unanchored. The TypeScript RDK (0.6.0 and later) sends that field when its transaction client signs hybrid and is the rollup's creator, and submits unanchored otherwise; the Python, Go, Rust and Java clients sign hybrid from 0.8.0 but do not build the field (checked for Python). The receipt flow was not run against those anchors for this page. Treat this page as a description of the design and of the building blocks, not of a service you can rely on today.
:::

## A receipt is a claim, not evidence {#a-receipt-is-a-claim}

Every field in a receipt is supplied by whoever hands it to you. Checking the signature against a key you were given shows that somebody holding that key signed those bytes; it does not show that QoreChain anchored anything. A verifier therefore needs a client connected to a QoreChain node it trusts and re-reads the claim from chain state: the rollup and its layer, the batch and its state root, the anchor, and the creator's registered post-quantum key.

## What the anchor signs {#what-the-anchor-signs}

The anchor's signature is made by the **rollup creator's** registered ML-DSA-87 key. The signed message depends on the height at which the anchor is submitted. **From v3.2.2 (mainnet height 3,556,788, testnet height 6,905,034) it is the v2 message**: a domain tag, the chain id, and length-prefixed `layer_id`, `layer_height`, `state_root`, `validator_set_hash`, transaction count and compressed state proof (the exact layout is in [Reading Anchors](/architecture/multilayer-architecture#reading-anchors)). The chain does not accept a v1 anchor (`layer_id || layer_height || state_root || validator_set_hash`, no chain id) from that height on. Do not hard-code either form: read the sign bytes for the network you target. The RDK builds the v2 bytes with `anchorSignBytesForBatch` (and both forms with `anchorSignBytesV1` / `anchorSignBytesV2`), and the CLI prints them, for example with `qorechaind query rdk anchor-sign-bytes <layer-id> <batch-index> <state-root-hex> --chain-id <id> --tx-count <n>`.

An anchor is a layer-level object: it does not name the rollup or the batch, so a verifier binds them through chain reads (see [Multilayer Architecture](/architecture/multilayer-architecture#reading-anchors)).

## Reading anchors {#reading-anchors}

Anchors are readable over REST and gRPC (`/qorechain/multilayer/v1/anchor/{layer_id}` for the latest anchor and `/qorechain/multilayer/v1/anchors/{layer_id}` for the history), and an account's registered post-quantum key at `/qorechain/pqc/v1/account/{address}` (singular `account`). A rollup's batches are read over the RDK REST routes (`/qorechain/rdk/v1/batch/{rollup_id}/{batch_index}`, `/qorechain/rdk/v1/latest_batch/{rollup_id}`, `/qorechain/rdk/v1/batches/{rollup_id}`), which both networks serve, or with `qorechaind query rdk batch [rollup-id]`.

## Build and verify (TypeScript) {#build-and-verify}

```ts
import {
  createRdkClient,
  buildSettlementReceipt,
  verifySettlementReceipt,
} from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });

// Build a receipt for one batch (throws if no anchor covers the batch yet).
const receipt = await buildSettlementReceipt(rdk, "my-rollup", 7);

// Verify it against chain state — pass a client; a receipt on its own proves nothing.
const result = await verifySettlementReceipt(receipt, { client: rdk });
console.log(result.valid);
```

Pass a `client` for every verification. The receipt API and its checks have changed between releases, so use the current release (0.10.0; the receipt checks described here were introduced in 0.6.1): 0.5.0 could not complete the chain check, and 0.6.0 did not compare every field of the receipt (see below). The Python, Go, Rust and Java clients expose the same build/verify surface; their 0.6.1 and later releases use the same singular key-lookup route, the same height-based choice of anchor message and the same field-by-field comparison.

### What 0.8.0 verifies {#what-060-verifies}

`verifySettlementReceipt` never reports `valid` from the receipt alone: without a `client` the result is `mode: "signature-only"` and `valid: false`. With a `client` it re-reads the chain and reports each check separately:

* `rollupLayerBinding`: the chain says the rollup belongs to the receipt's layer;
* `batchStateRoot`: the chain's batch carries the receipt's state root;
* `anchorOnChain`: an anchor exists on the chain that matches **every** anchor field the receipt states: state root, layer height, validator-set hash, signature, Main Chain height, anchor time, algorithm and version, and on a version-2 receipt the transaction count and compressed state proof. A mismatch names the field;
* `creatorAuthority`: the signing key was read from the chain (`/qorechain/pqc/v1/account/{address}`), not taken from the receipt;
* `pqcSignature`: the ML-DSA-87 signature verifies over the canonical anchor message;
* `chainBinding`: the receipt names the chain that was actually queried.

The anchor message is chosen by the height the anchor was recorded at (v1 below the v3.2.2 switch, v2 from it), never by trying both, because a v1 signature carries no chain id and would verify on every chain. The package carries the switch height for mainnet (3,556,788) and testnet (6,905,034). The result reports the form it used as `signBytesVersion`. Receipt schema v2 records `chainId`; a version-1 receipt carries none, so it passes `chainBinding` only because its anchor was found on the chain you queried. Verification refuses a receipt checked against a node of another chain. Before anything is read from the chain, `receiptSchemaError` refuses a receipt with an unknown `version`, an `algorithm` other than `ML-DSA-87`, or (version 2) no `chainId`.

Since 0.6.1 the result also carries the chain's own `anchor` and, when `valid` is true, a `verifiedReceipt` rebuilt from chain state (`verified_receipt` in Python and Rust, `VerifiedReceipt` in Go): read facts from those, not from the receipt you were handed. `qorollup receipt verify --json` returns that chain-read receipt as `receipt` (`null` when the receipt is not valid) instead of echoing the file. Version-1 receipts, which predate the transaction count and the proof, still verify.

This has been checked against the package code and offline, not against a live anchor. `buildSettlementReceipt` works only once an anchor covers the batch.

:::note Releases before 0.6.1
`verifySettlementReceipt` in 0.6.0 matched the chain's anchor on its state root, layer height, validator-set hash and signature, but did not compare the other fields a receipt shows (Main Chain height, anchor time, algorithm, version, and on a version-2 receipt the transaction count and compressed state proof), and it treated the batch state root as informational. The settlement claim itself (state root, anchor signature, creator key) was always bound; what 0.6.0 could not tell you was whether the metadata printed next to it matched the chain. Use the current release.

`verifySettlementReceipt` in 0.5.0 failed closed against the live networks, for two reasons that were in the client, not the chain: it looked the creator's key up through a plural `accounts` form of the post-quantum account route, which the networks do not serve (HTTP 501), and it rebuilt only the v1 message, which the chain no longer accepts for anchors since v3.2.2. A genuine receipt therefore could not verify, and a forged one was still refused. Use the current release.
:::

## CLI {#cli}

```bash
qorollup receipt my-rollup 7                 # build and print
qorollup receipt my-rollup 7 --out receipt.json
```

See [Deploying a Rollup](/rollups/deploying-a-rollup) for the full `qorollup` operator CLI.
