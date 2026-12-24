---
slug: /introduction/whats-new-v330
title: What Is New in v3.3.0
sidebar_label: What Is New in v3.3.0
---

# What Is New in v3.3.0

Release v3.3.0 makes post-quantum protection cover everything that enters the network: accounts, blocks, node connections, IBC relays and bridge deposits. It also adds the Quantum Vault, the Solana-compatible lane, the QoreChain Bridge and the ability to pay gas in USDT. Mainnet `qorechain-vladi` moved from v3.2.10 to v3.3.0 at height 4,881,500 on 22 December 2026 (governance proposal 22); the testnet `qorechain-diana` has run it since 8 December 2026.

No balance, address, denomination (`uqor`, 6 decimals) or chain id changes, and nothing is migrated.

:::note Two groups of features
**Live on mainnet at the upgrade:** the items in [the first table](#live-on-mainnet). **Built into v3.3.0, opening on mainnet step by step through governance:** the items in [the second table](#governance-opens). Those are live on the testnet and are closed on mainnet since the upgrade. Each page linked below says which network a feature is live on.
:::

## Live on mainnet at the upgrade {#live-on-mainnet}

| Change | What it means for you | Read |
| --- | --- | --- |
| Proof of possession | A new post-quantum key registration (`register-key-v2`) must carry a proof that the registrant holds the key. The old `register-key` is refused. Keys that are already registered keep working. | [Key registration](/developer-guide/key-registration) |
| Hybrid signing, no exceptions | Every Cosmos-lane transaction carries the ML-DSA-87 and secp256k1 signatures. A keyless account may send only its key registration. | [Post-quantum signing](/developer-guide/post-quantum-signing) |
| Post-quantum consensus | Validators register an ML-DSA consensus key after the upgrade. Hybrid block signing starts at the earliest 43,200 blocks after the upgrade, and only when every bonded validator has a key. Block headers seen by partners and IBC keep their format. On mainnet the activation height is 4,924,700 (24 December 2026). | [Node operators](/developer-guide/node-operators-v330) |
| Hybrid node connections | Nodes on v3.3.0 connect with X25519 and ML-KEM-768 and an ML-DSA-65 identity. | [Node operators](/developer-guide/node-operators-v330) |
| ML-KEM key registry | An account publishes one public encryption key so that others can encrypt data to it. Multisig accounts can hold one too. | [ML-KEM keys](/developer-guide/kem-keys) |
| EVM gas cap | A transaction may use at most 16,777,216 gas (it was 30,000,000). | [EVM development](/developer-guide/evm-development) |
| Cross-VM callback | Contracts call across VMs with `executeCrossVMCallWithCallback`. | [Cross-VM calls with a callback](/developer-guide/cross-vm-callback) |
| Readable authorization | A linked wallet key signs a readable text or EIP-712 data, never a bare digest. Abstract accounts stay off on mainnet for now. | [Linked keys](/developer-guide/linked-key-signing) |
| Search limits | `tx_search` and `block_search` refuse a query that matches more than 100,000 results. Query by height range. | [Node operators](/developer-guide/node-operators-v330#rpc-search) |
| No static EVM precompile active | On mainnet none of the static precompiles is active at the upgrade. Each opens only by a later governance proposal. | [EVM precompiles](/developer-guide/evm-precompiles) |

## Built into v3.3.0, opening on mainnet step by step through governance {#governance-opens}

These features are in the v3.3.0 binary and run on the testnet today. On mainnet they start closed and open only through separate governance votes. Nothing here is open to mainnet users at the upgrade.

| Feature | In one line | Read |
| --- | --- | --- |
| Quantum Vault | A safe with delayed withdrawals, an offline recovery key from a second post-quantum family and an instant freeze. | [Quantum Vault](/user-guide/quantum-vault), [CLI guide](/developer-guide/quantum-vault-cli) |
| Solana-compatible lane (SVM) | Solana programs and wallets on QoreChain, with cross-VM calls between EVM, SVM and QoreChain Native. | [SVM in v3.3.0](/developer-guide/svm-v330) |
| QCB bridge | A bridge verified by QoreChain's own light clients for Ethereum, Base, BNB Chain and Solana. Inbound first; outbound and wrapped QOR only after an external audit. | [QCB bridge](/developer-guide/qcb-bridge) |
| IBC through QORel | The QoreChain relayer signs hybrid transactions; a committee can attest partner headers once governance sets one. | [QORel](/qorel/overview) |
| USDT gas | The mechanism to pay fees in USDT is installed and off. | [Paying gas in USDT](/developer-guide/usdt-gas) |

## Wallets and tools

- **QoreX 1.2.9** proves an older key automatically, once; shows linked keys a readable authorization; and adds an ML-KEM key window. See [ML-KEM keys](/developer-guide/kem-keys#qorex).
- **SDKs:** [SDK 0.17.1](/sdk/install#whats-new-0171) in TypeScript, Python, Go and Rust (Java 0.16.1; 0.16.2, 0.17.0 and 0.17.1 come after 1 January 2027; client support for v3.3.0 came in [0.16.2](/sdk/install#whats-new-0160)), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2 and QoreSeal 0.2.2.

## Upgrade day

Operators and exchanges: follow [Operating a node on v3.3.0](/developer-guide/node-operators-v330). Users and developers: [Mainnet upgrade to v3.3.0](/developer-guide/upgrade-v330). During the switch there is a short pause with no blocks; RPC, REST and EVM endpoints stall or return errors until blocks resume, so services should wait and retry instead of reporting a failure or sending a transaction twice.
