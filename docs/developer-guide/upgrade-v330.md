---
title: "Mainnet upgrade to v3.3.0"
---

# Mainnet upgrade to v3.3.0

Mainnet `qorechain-vladi` runs v3.3.0 since 2026-12-22, applied at height 4,881,500 by governance proposal 22. The testnet `qorechain-diana` has run it since 8 December 2026. This page lists what users, developers, exchanges and node operators have to change.

## What is live, per network {#status}

| Feature | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Hybrid ML-DSA-87 account signatures (Native lane) | required | required |
| ML-DSA-65 validator signatures beside Ed25519 | live from block 4,924,700, see [validators](#validators) | live |
| Post-quantum node connections | between v3.3.0 nodes | between v3.3.0 nodes |
| SVM | closed | open |
| Quantum Vault creation | closed | open |
| Cross-VM calls | not open to users | open, within the [rules](/developer-guide/cross-vm-interoperability#who-can-call-what) |
| Gas paid in USDT | off | off |
| Outbound bridge transfers and wrapped QOR | off | off |

A feature marked closed or off on mainnet is in the node software but cannot be used. It opens only if governance decides it.

## For everyone who sends transactions {#users}

**Registering a post-quantum key needs a proof of possession.** A missing proof of possession is refused before it enters a block, so no fee is charged. An invalid proof that reaches a block is refused with `pqc` code 231 and the fee is charged. The old `register-key` command, which cannot carry a proof, is refused. Accounts that already have a key are not affected.

- QoreX: update to the latest version before you register a new account.
- CLI: `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- TypeScript SDK 0.9.0 and later: `ensurePqcRegistered` attaches the proof. With `@qorechain/wallet-adapter` use 0.6.2 or later, and with `@qorechain/chain-bridge` 0.2.3 or later.

A keyless account that sends without the hybrid signature gets `pqc` code 8. A keyed account that does so gets code 20. See [refusal codes](/developer-guide/post-quantum-signing#pqc-codes). Every case, step by step: [Registering and Proving Your Post-Quantum Key](/developer-guide/key-registration).

**Signing order.** The ML-DSA-87 signature covers the body without the post-quantum extension. The classical signature covers the final body, extension included. A key is never registered automatically from the extension.

**Rotating a key revokes permissions.** From v3.3.0, rotating your post-quantum key also revokes every authz grant and fee allowance the account gave, and every linked key.

**MetaMask-linked accounts.** A bare digest is refused (code 11): the client has to sign the readable form. Linked accounts are switched off on mainnet today. On the testnet use SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 or later.

## For EVM developers {#evm}

**Gas cap per transaction.** It is 16,777,216 (2^24, as in EIP-7825), down from 30,000,000. A transaction above it is refused, so split large batches. Read the value in force from `GET /qorechain/pqc/v1/evm_limits`.

**Inactive precompiles.** A call to a precompile that is not active returns empty data and counts as success. Do not read an empty answer as a result. On mainnet none of the static precompiles is active at the upgrade. Each one opens only by a later governance proposal.

**Callbacks across VMs.** A contract that wants to be called back calls `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` (selector `0xe152b7a0`). Setting bit `0x80` on the old selector does not work: `0x81` and `0x82` are refused. Cross-VM calls are not open to users on mainnet, so this applies to the testnet today.

**SVM payload.** For an SVM target, the payload lists the accounts and then the data. See [the layout and a working example](/developer-guide/cross-vm-interoperability#svm-payload).

## For exchanges, explorers and indexers {#indexers}

**Search limit.** `tx_search` and `block_search` return an error when a query matches more than 100,000 items:

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

Query by height range, which is also much faster:

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

On your own node the limit is `max_search_matches` under `[rpc]` in `config.toml`.

**State sync.** A new node that uses state sync must also set `trust_pq_hash` once post-quantum consensus is active. This applies on both networks. See [Running a Node](/developer-guide/running-a-node#fast-bootstrap) for how it is read.

## For validators and node operators {#validators}

Every node runs v3.3.0 from the upgrade height: validators, sentries, RPC, archive and exchange nodes.

1. At the halt, replace the binary and copy the whole `lib/` folder from the bundle in the [release manifest](/getting-started/connecting-to-mainnet).
2. A validator needs a second consensus key, ML-DSA-65, in `config/priv_validator_pq_key.json`. The node creates it at start if it is missing. To create it in advance, run `qorechaind tx pqc gen-consensus-key`.
3. Back the file up like `priv_validator_key.json`. After activation a validator cannot sign without it.
4. After the upgrade, register it: `qorechaind tx pqc register-consensus-key --from <operator-key>`. With `--generate-only` the transaction can be signed where the operator key is.
5. Check `qorechaind query pqc consensus-status` until the `missing` list is empty.

**When post-quantum signatures start.** At the earliest 43,200 blocks after the upgrade height, and only when all bonded voting power has a registered key. Until then blocks are signed as before. A validator without a key is jailed once it is active.

On mainnet the activation height is 4,924,700 (24 December 2026). Since that block every validator vote must carry a valid Ed25519 and a valid ML-DSA-65 signature, and classical-only votes are refused.

**Node connections.** Two v3.3.0 nodes connect with a post-quantum exchange; with an older node they connect classically while `allow_classical_peers = true` under `[p2p]` (the default). Once your whole set of nodes runs v3.3.0, set it to `false` on validators and sentries and restart. A configuration file from an earlier release has no such line: add it.

## The upgrade window {#window}

- The chain stops at the upgrade height and produces no blocks until enough validators run the new release. RPC, REST and EVM endpoints can stall or return errors.
- Do not resend automatically. Look the transaction up by its hash first, so that nothing is sent twice.
- The first call to a CosmWasm contract after the upgrade is slower, because the node compiles the contract again.
- Services that run on a schedule (payouts, relayers, faucets) are best paused during the stop.
