---
slug: /user-guide/deploying-rollups
title: Deploying Rollups
sidebar_label: Deploying Rollups
sidebar_position: 6
---

# Deploying Rollups

This guide is a short orientation to launching an application-specific rollup that settles on QoreChain with the Rollup Development Kit (RDK). The step-by-step commands live in **[Deploying a Rollup](/rollups/deploying-a-rollup)**; this page covers what you need before you start.

:::caution Early-stage capability
No rollup has been created on mainnet. The testnet has rollups, including SNARK rollups with finalized batches (checked 11 December 2026). Mainnet (**`qorechain-vladi`**, EVM chain ID **9801**) runs chain version **v3.3.0** since 22 December 2026 (v3.2.10 from 9 December, v3.2.9 from 26 November, v3.2.8 from 18 November, v3.2.7 from 12 November, v3.2.6 from 4 November, v3.2.5 from 29 October), which carries the settlement rules in [chain v3.2.5 behaviour](/rollups/overview#v325) (any account can resolve a challenge, batches finalize in order) and the [v3.2.8 changes](/rollups/rdk-v328); the testnet (**`qorechain-diana`**, EVM chain ID **9800**) has run v3.3.0 since 8 December 2026, after v3.2.10 from 24 November, and its default challenge window is 1 hour rather than 7 days. Validate on testnet first; the challenge-window behaviour is described in [Rollup Development Kit](/architecture/rollup-development-kit#optimistic-settlement).
:::

---

## What a rollup is here {#what-a-rollup-is-here}

A QoreChain rollup is an application-specific chain that **executes off-chain** and uses QoreChain for **settlement**: you register the rollup on-chain, post state-root batches, and (optionally) post data blobs and withdrawal commitments. The on-chain record carries a profile, a settlement mode, a sequencer mode, a data-availability backend, a gas model and a VM label; the host chain does not run your rollup's transactions.

---

## Preset Profiles {#preset-profiles}

The RDK ships with five preset profiles, each tuned for a common application category:

| Profile        | Settlement (proof)  | Sequencer | DA              | Gas model    | VM       | Intended use case |
| -------------- | ------------------- | --------- | --------------- | ------------ | -------- | ----------------- |
| **defi**       | zk (SNARK)          | dedicated | native          | EIP-1559     | EVM      | DeFi/AMM applications (lending, DEXs, derivatives) |
| **gaming**     | based               | based     | native          | flat         | custom   | High-throughput game state and real-time experiences |
| **nft**        | optimistic (fraud)  | based | native (Celestia DA planned) | standard | QoreChain Native | NFT minting and marketplace workloads |
| **enterprise** | based               | based     | native          | subsidized   | EVM      | Permissioned and consortium deployments with sponsored fees |
| **custom**     | defaults: optimistic (fraud) | based | native | standard | EVM | Starting defaults; adjust what the message allows |

New `nft` and `custom` rollups need `--execution-vm qledger-v1 --sequencing based` (since v3.2.8). See [Preset Profiles](/rollups/preset-profiles) for details and maturity notes (for example, no ZK rollup, and so no `defi` rollup, exists on mainnet, and ZK settlement is not production ready).

---

## Requirements {#requirements}

| Requirement | Details |
| ----------- | ------- |
| **Rollup stake** | At least 10,000 QOR (`min_stake_for_rollup`, 10,000,000,000 uqor). Read the live value: `qorechaind query rdk config` |
| **Creation burn** | 1 % of the stake you supply is burned on creation; the remainder is escrowed in a per-rollup ledger. When you stop the rollup you get back what is left in it (withdrawals and fraud-proof rewards paid out of it reduce the refund) |
| **Rollup id** | 3 to 64 characters: lowercase letters, digits, `.`, `_` and `-`, starting with a letter or digit. An id that breaks this is refused after you have paid the fee, so check it first (the TypeScript RDK 0.6.0 checks it before it broadcasts) |
| **Layer registration stake** | Creating a rollup also registers a layer with the multilayer module, which locks a further 1,000 QOR from the creator (returned when the rollup is stopped). Without that balance the layer is not created and the rollup cannot be anchored |
| **Account** | A funded account with a registered post-quantum key (every native-lane transaction is hybrid-signed) |

---

## Tips {#tips}

* Start with a preset profile. Presets set the settlement mode, sequencer, data-availability backend and VM; `create-rollup` takes the id, the profile and the stake, plus the optional flags `--vm`, `--sequencing`, `--execution-vm`, `--privacy` and `--verification-key-file`.
* The 1 % creation burn applies to the stake you supply.
* Batches settle without an anchor unless you send the creator's post-quantum signature with them (`--anchor-signature` on `tx rdk submit-batch`, available since v3.2.2). See [State Anchoring](/architecture/rollup-development-kit#state-anchoring).
* Withdrawals to L1 (`tx rdk execute-withdrawal`) are paid from your rollup's escrow ledger and work on mainnet since v3.2.3; they need a finalized batch with a withdrawals root and use `uqor` only. On `qledger-v1` rollups users deposit with `MsgDepositToRollup`, and withdrawals are paid from that deposit pool, not from the creator's escrow.
* Who submits batches depends on the rollup. On a `qledger-v1` rollup any account holding a submitter bond (1,000 QOR) may submit; see [Based sequencing](/rollups/rdk-v328#based-sequencing). Where only the sequencer submits and none is set, that is the creator, so keep the creator key safe. A based rollup is paused, resumed and stopped by governance only; on other rollups the creator does this.
* The RDK is published in five languages (version 0.10.0 on npm, PyPI, crates.io and the Go module proxy, and 0.9.1 on Maven Central with Java on Maven Central from early January; checked 22 December 2026). From 0.8.0 all five clients sign hybrid transactions when you give them your post-quantum keypair, and the `qorollup` CLI does from 0.7.1; earlier versions sign classical-only, which both networks refuse. Java needs Java 21. See [RDK changes and limits](/rollups/deploying-a-rollup#rdk-050-limits).
* The `suggest-profile` helper currently returns a fixed `defi` fallback on the public endpoints, so choose from the profile table.

---

## Next steps {#next-steps}

* [Deploying a Rollup](/rollups/deploying-a-rollup) — create, operate and stop a rollup from the CLI or TypeScript.
* [Rollups Overview](/rollups/overview) — settlement modes, sequencers, proof systems.
* [Data Availability](/rollups/data-availability) and [ZK / STARK & Withdrawals](/rollups/zk-stark-withdrawals).
