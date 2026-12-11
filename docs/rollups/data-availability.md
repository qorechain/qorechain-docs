---
slug: /rollups/data-availability
title: Data Availability
sidebar_label: Data Availability
sidebar_position: 4
---

# Data Availability

Data availability (DA) is the guarantee that the transaction data behind a rollup's state is published somewhere anyone can read it — so that anyone can independently reconstruct and verify the rollup's state. The RDK defines three DA backends; today only `native` is implemented.

| Backend | What it is | Status |
| ------- | ---------- | ------ |
| **`native`** | On-chain blob storage within QoreChain itself | Implemented; from v3.2.8 data is posted with `MsgPostRollupData` (see below) |
| **`celestia`** | Data availability via IBC to Celestia, a dedicated modular DA layer | Not implemented |
| **`both`** | Native and Celestia together, for redundancy | Behaves exactly like `native` today |

:::caution Early-stage capability
No rollup has been created on mainnet (the testnet has rollups; checked 11 December 2026), and the DA backends are only partly implemented. The status of each backend is stated below; validate on the **`qorechain-diana`** testnet before relying on any of them.
:::

---

## Native DA (on-chain blob storage)

Native DA is the on-chain blob store inside `x/rdk`: each blob is keyed by rollup ID and blob index, carries a **SHAKE-256 commitment** of its bytes, and is pruned after the retention window while its commitment is kept.

:::note Posting data (v3.2.8 and later)
From release v3.2.8 (testnet since 12 November 2026, mainnet since 18 November 2026) data is posted with `MsgPostRollupData` (`tx rdk post-data`). The bytes stay in the transaction, and the chain keeps a SHA-256 commitment under the rollup's next inbox sequence. A batch of a native-DA rollup that is not based may name a retained post with `data_hash` equal to that SHA-256; a batch of a based rollup carries the inbox range hash. Leave `data_hash` empty otherwise. See [Posting rollup data](/rollups/rdk-v328#posting-data).

Before v3.2.8 there was no transaction message for posting data, so a batch on a `native` or `both` rollup had to leave `data_hash` empty. The RDK's `dataHashError` check and templates from 0.6.1 follow that older rule.
:::

Key concepts:

* **Blobs.** A blob is associated with a rollup ID and a blob index.
* **Commitments.** Each blob carries a 32-byte SHAKE-256 commitment of its data, so a blob can be verified against what was committed, without trusting the storer. (The TypeScript helper `buildDaBlob()` hashed with SHA-256 in 0.6.2 and earlier, so its `dataHash` did not match the chain's commitment; from 0.7.0 its commitment is the chain's SHAKE-256.)
* **Namespaces.** Blobs can carry a rollup-specific namespace, keeping each rollup's data logically separated within shared storage.
* **Retention and pruning.** Native blobs are retained for `blob_retention_blocks` (432,000 blocks — about 24 days at mainnet's current ≈4.8 s block time; the figure moves with block time) and then pruned to keep on-chain storage sustainable. From chain v3.2.8 the default retention for posted data is 648,000 blocks (maximum 25,920,000), and it is never shorter than the challenge window. After pruning, the raw blob data is removed while commitment metadata is retained, so the historical commitment remains verifiable even though the bytes are no longer stored on-chain.

The maximum blob size and retention window are governed by the live module parameters. Query them before you design around any specific limit:

```bash
qorechaind query rdk config
```

Blob metadata (not the bytes) is readable over REST at `/qorechain/rdk/v1/blob/{rollup_id}/{blob_index}`, which both networks serve; it includes `expires_at_height`.

---

## Celestia DA (IBC to Celestia)

Celestia DA is **not implemented**. A rollup whose DA backend is `celestia` cannot post data (the module returns an error). The planned design publishes data availability through IBC to **Celestia**, a dedicated modular DA network, while still anchoring settlement on QoreChain; no IBC channel is open on mainnet, and the open channels on the testnet (ten, checked 11 December 2026) are token-transfer (`ics20-1`) channels, not data-availability channels (see [Bridge Architecture](/architecture/bridge-architecture)). Use `native`.

---

## Both (redundancy)

The `both` backend is intended to write to **native and Celestia together**. Today `both` behaves exactly like `native`: only the native copy is stored, and the Celestia half is skipped with a logged warning. Do not treat it as two independent copies.

---

## Choosing a backend

| If you want... | Choose |
| -------------- | ------ |
| The simplest, fully on-chain option inheriting QoreChain security | **`native`** |
| To offload DA to a dedicated modular layer | **`celestia`** — not implemented |
| Redundancy across two stores | **`both`** — same as `native` today |

For how DA fits into the broader settlement picture, see **[Rollups Overview](/rollups/overview)**. For the lower-level module reference, see the **[Rollup Development Kit](/architecture/rollup-development-kit)** page.
