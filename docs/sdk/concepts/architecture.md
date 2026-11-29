---
slug: /sdk/concepts/architecture
title: Architecture & Concepts
sidebar_label: Architecture
sidebar_position: 1
---

# Architecture & concepts

QoreChain is a single Layer 1 chain that runs three smart-contract virtual
machines side by side, with shared accounts and a shared token.

## The triple-VM model

| VM | Contracts | Client surface in the SDK |
| --- | --- | --- |
| **QoreChain Native** | Rust/Wasm contracts (the CosmWasm runtime) | `client.cosmwasm()` and the `queryContractSmart` / `execute` helpers in `@qorechain/sdk` |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm` (a viem adapter) |
| **SVM** | Solana programs | `@qorechain/svm` (a `@solana/web3.js` adapter) |

The native (Cosmos) layer handles bank transfers, staking, governance, and the
`x/crossvm` module that routes messages between runtimes.

## Read surfaces

The SDK talks to a node through several endpoints:

- **Cosmos REST (LCD)** — bank balances, account info, module queries.
- **Consensus RPC** — used for signing/broadcasting native transactions and for
  the QoreChain Native read client.
- **EVM JSON-RPC** — standard `eth_*`, `net_*`, `web3_*` and `txpool_*` calls on
  the public endpoints. The QoreChain `qor_*` namespace is not served on the public mainnet endpoint, and the testnet serves the whole namespace from v3.2.9 (it served only `qor_getKEMKey` before; see
  below). The EVM precompiles `pqcVerify` (`0x0A01`) and `pqcKeyStatus` (`0x0A02`)
  are active on the testnet only; none is active on mainnet (activation needs a
  governance decision, with no date). See
  [EVM Precompiles](/developer-guide/evm-precompiles#network-status).
- **SVM JSON-RPC**: Solana-compatible RPC for the SVM runtime. Reads work on the
  public endpoints. The SVM lane is closed on mainnet and open on the testnet (see
  [SVM on the Testnet](/developer-guide/svm-testnet-v329)).

On nodes that enable it, the `qor_*` JSON-RPC namespace exposes QoreChain-specific
reads such as tokenomics, PQC key status, hybrid-signature mode, cross-VM messages,
and network statistics. In TypeScript these are typed methods on `client.qor`
(`QorClient`); the same surface exists in the Python, Go, and Rust SDKs. Against
the public endpoints use the REST routes instead (for example
`GET /qorechain/pqc/v1/account/{address}` for PQC key status and
`GET /qorechain/burn/v1/stats` for burn statistics).

> **Testnet only on the public endpoints:** on 29 November 2026 the public testnet EVM endpoint served the `qor_` namespace and the public mainnet EVM endpoint returned `-32601` (method not found). See [the `qor_` namespace](/api-reference/json-rpc-qor_-namespace).

## Tokens & denominations

- Display token: **QOR**.
- Base denomination: **uqor**, with **10^6** base units per QOR.

Always do money math in base units. The SDK provides exact conversions so you
never lose precision to floating point:

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> Note: the EVM runtime represents QOR with 18 decimals (the EVM convention),
> which is distinct from the Cosmos `uqor` base of 10^6. The `@qorechain/evm`
> client defaults to 18 decimals for display. Confirm the value for your target
> network.

## Addresses

The same key material can be expressed in three address formats:

- **native** — bech32 with the `qor` prefix (`qor1…`), validators use
  `qorvaloper`.
- **EVM** — `0x…`, EIP-55 checksummed.
- **SVM** — base58 of the ed25519 public key.

See [Accounts & PQC signing](/sdk/concepts/accounts-pqc) for the derivation paths.

## Cross-VM

QoreChain's `x/crossvm` module lets a caller on one VM run code on another, in some
directions only and on the testnet only; see
[Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what). Calls from the
EVM run on-chain through the **cross-VM bridge precompile** (`@qorechain/evm`; active
on the testnet with an allowlist, not active on mainnet), and the SDK provides typed
REST read helpers (`getCrossVmMessage`, `getPendingCrossVmMessages`,
`getCrossVmParams`) plus `client.qor.getCrossVmMessage(...)` to track message state.
The public mainnet EVM endpoint does not serve the `qor_` calls behind `client.qor`;
`connectQueryClients(rpc).crossvm` reads messages over the consensus RPC. See the
[cross-VM guide](/sdk/guides/cross-vm).
