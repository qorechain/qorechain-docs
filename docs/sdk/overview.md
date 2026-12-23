---
slug: /sdk/overview
title: QoreChain SDK Overview
sidebar_label: Overview
sidebar_position: 1
---

# QoreChain SDK

The QoreChain SDK is the official multi-language developer kit for building
decentralized applications on **QoreChain** — a triple-VM Layer 1
network with hybrid ML-DSA-87 (FIPS 204) signatures.

This documentation covers how to install the SDK, connect to the network, read
on-chain state, derive accounts, sign and send transactions, and work with each
of QoreChain's virtual machines.

## What is QoreChain?

QoreChain is a Layer 1 blockchain with three first-class smart-contract
runtimes on a single chain:

- **QoreChain Native** — Wasm smart contracts via the Cosmos SDK (the CosmWasm runtime).
- **QoreChain EVM Engine** — Ethereum-compatible execution (Solidity, viem,
  standard JSON-RPC).
- **SVM** — a Solana-compatible runtime with a Solana-style JSON-RPC.

Accounts, balances, and tokens are shared across the runtimes, and the chain
includes the IBC module for cross-chain interoperability (no IBC channel is
open on mainnet; the testnet has ten open `transfer` channels to test chains, checked 11 December 2026).

:::note What works on the live networks today (mainnet and the testnet both run v3.3.0)
**Works:** reads on every lane, hybrid-signed Native transactions, unified
accounts, EVM transactions inside an
[authorization window](/sdk/guides/evm#evm-window), and SVM reads.
**On the testnet only:** SVM transactions (see
[SVM on the Testnet](/developer-guide/svm-testnet-v329)), cross-VM calls, in the
directions listed in [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what),
and the `qor_` JSON-RPC namespace on the public EVM endpoint.
**Not available on mainnet:** the EVM precompiles (none is active there), SVM
transactions, cross-VM calls, the `qor_` JSON-RPC namespace on the public EVM
endpoint, and the authenticator / abstract-account flows (module switched off there,
enabled on the testnet).
**Also limited:** the AI precompile pair is inactive on both networks (the testnet has
PQC verify, PQC key status, consensus parameters and the cross-VM bridge `0x…0901`
active, the bridge with an allowlist), QoreChain Native upload and instantiate are not
open to ordinary accounts (on the testnet, instantiate is open and upload is not), and
xQORE and gas abstraction are not available. Each guide repeats the caveat where it
applies.

The published SDK (0.17.1; Java 0.16.1) signs in the form both networks verify
(v2 hybrid sign-bytes, resolved from chain state), and the signing format,
addresses, decimals, memos and fees did not change in v3.2.3, v3.2.4, v3.2.5 or v3.2.6 (mainnet ran v3.2.7 from 12 November 2026,
height 4,164,600, governance proposal 16, after v3.2.6 on 4 November, ran v3.2.8 from 18 November 2026, height 4,273,000, governance proposal 17, ran v3.2.9 from 26 November 2026, height 4,420,000, governance proposal 18, ran v3.2.10 from 9 December 2026, height 4,653,500, governance proposal 21, and runs v3.3.0 since 22 December 2026, height 4,881,500, governance proposal 22; the testnet applied v3.2.6 on 27 October, v3.2.7 on 6 November, v3.2.8 on 12 November and v3.2.9 on 20 November, v3.2.10 on 24 November, and runs v3.3.0 since 8 December 2026, height 11,529,500, expedited testnet proposal 73; SDK 0.14.0 has builders for the v3.2.8 additions, and the new v3.2.8 rules apply on both networks; the v3.2.7 messages are on mainnet from 12 November 2026). It carries
the client side of the later post-quantum rules (the proof of possession on key
registration, scoped EVM windows, EIP-7702 consent messages) and of v3.2.4 (staking
tiers, the authenticator nonce, protocol feature switches) and v3.2.5 (exact gas for
hybrid transactions, the ML-KEM key registry); versions before 0.9.0
do not carry the first group, see [Versions before 0.9.0](/sdk/install#before-090),
[What 0.12.0 adds](/sdk/install#whats-new-0120) [What 0.13.0 changes](/sdk/install#whats-new-0130), [What 0.14.0 changes](/sdk/install#whats-new-0140) and [What 0.15.0 and 0.15.1 change](/sdk/install#whats-new-0150).

Wallet and backend signing: see [QoreSign](/qoresign/overview).
:::

### Hybrid ML-DSA-87 signing

QoreChain provides post-quantum cryptography (PQC) primitives based on
**ML-DSA-87** (Dilithium-5, FIPS 204). Alongside classical secp256k1 signing,
the chain supports a **hybrid** signing posture in which a transaction carries
*both* a classical signature and a post-quantum signature, so it stays valid
under classical verification today while gaining post-quantum protection.

The SDK exposes ML-DSA-87 key generation, signing, and verification today, plus
the building blocks for hybrid transactions. On the live networks a Native-path
transaction **must** be hybrid-signed and the account's ML-DSA-87 key must be
registered first. See
[Accounts & PQC signing](/sdk/concepts/accounts-pqc) for details. No marketing
claims here — the SDK exposes exactly the primitives the chain implements.

## What makes this SDK different

Beyond full multi-chain parity, three capabilities are **only possible on
QoreChain**, because they are built on protocol features no other Layer 1 has:

- **AI pre-flight risk scoring** — scan a transaction with on-chain AI before you
  broadcast it. `simulateWithRiskScore` returns gas plus a risk/anomaly verdict
  from deterministic EVM precompiles, so a wallet or dApp can warn (or block)
  *before* signing. The AI precompiles are not active yet on mainnet or testnet. See
  [AI pre-flight](/sdk/guides/ai-preflight).
- **Cross-VM calls from one interface** (testnet; not available on mainnet).
  `createCrossVMClient` builds calls into another VM and `callAtomic` packs several
  of them into a single transaction signed once. Not every direction exists, see
  [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what) and the
  [Cross-VM guide](/sdk/guides/cross-vm).
- **Hybrid-signing DX** — register a signer's ML-DSA-87 key in one idempotent
  call (`ensurePqcRegistered` / `migrateToHybrid`), with a drop-in React badge.
  See [Hybrid signing](/sdk/guides/quantum-safe).

Two more chain-level capabilities landed in 0.6.0 and 0.7.0 (the second is not
usable on the live networks yet, see below):

- **Unified eth-native accounts** — one `eth_secp256k1` key is one 20-byte
  identity rendered as `qor1…`, `0x…`, and an SVM base58 address, all sharing
  one balance. See
  [Unified accounts](/sdk/concepts/accounts-pqc#unified-accounts).
- **Authenticator lanes** — link a Phantom or MetaMask key to the canonical
  PQC-required account and let it spend through a relayer under
  least-privilege, spending-limited, revocable terms. The `abstractaccount`
  module behind it is switched off on mainnet and enabled on the testnet. See
  [Authenticators & delegated spending](/sdk/guides/authenticators).

A new **`@qorechain/react`** kit (provider, hooks, `ConnectButton`,
`PqcStatusBadge`) makes building a dApp with hybrid ML-DSA-87 signing the default path — see the
[React kit guide](/sdk/guides/react). For the full case, read
[Why QoreChain SDK](/sdk/why).

## The SDK family

The SDK ships as a family of packages so you can build in your language of
choice. They share the same network presets, derivation schemes, denomination
math, and read surfaces.

| Package | Language | Install | Status |
| --- | --- | --- | --- |
| `@qorechain/sdk` | TypeScript | `npm i @qorechain/sdk` | Published (npm, v0.17.1) |
| `qorechain-sdk` | Python | `pip install qorechain-sdk` (import `qorsdk`) | Published (PyPI, v0.17.1) |
| `qorechain-sdk` (Go module) | Go | `go get github.com/qorechain/qorechain-sdk/packages/go/...` | Published (Go proxy, tag `packages/go/v0.17.1`) |
| `qorechain-sdk` | Rust | `cargo add qorechain-sdk` (import `qorechain`) | Published (crates.io, v0.17.1) |
| `io.github.qorechain:qorechain-sdk` | Java | `io.github.qorechain:qorechain-sdk:0.16.1` | Published (Maven Central, v0.16.1; JDK 17+) |
| `@qorechain/evm` | TypeScript (EVM adapter) | `npm i @qorechain/evm viem` | Published (npm, v0.17.1) |
| `@qorechain/svm` | TypeScript (SVM adapter) | `npm i @qorechain/svm @solana/web3.js` | Published (npm, v0.17.1) |
| `@qorechain/react` | TypeScript (React kit) | `npm i @qorechain/react` | Published (npm, v0.17.1) |
| `create-qorechain-dapp` | CLI | `npm create qorechain-dapp` | Published (npm, v0.17.1) |

> The Python distribution installs as `qorechain-sdk` but **imports as
> `qorsdk`**. All clients are published to their registries — see
> [Install](/sdk/install) for the per-language commands.

The TypeScript core (`@qorechain/sdk`) is the basis for the examples in this
documentation. The Python, Go, Rust, and Java clients reach **full native-chain
parity** with TypeScript: network presets, denom/address utilities, HD account
derivation (native/EVM/SVM), PQC (ML-DSA-87) signing, typed message composers
for every custom module plus the standard Cosmos modules, typed query clients,
the complete transaction lifecycle (auto-gas, error decoding, tx tracking,
block/tx search), hybrid post-quantum transactions, and WebSocket
subscriptions. All of these clients are **published**: TypeScript to npm
(`@qorechain/sdk` 0.17.1), Python to PyPI (`qorechain-sdk` 0.17.1, import
`qorsdk`), Go to the module proxy (tag `packages/go/v0.17.1`), Rust to crates.io
(`qorechain-sdk` 0.17.1), and Java to Maven Central
(`io.github.qorechain:qorechain-sdk` 0.16.1; 0.16.2, 0.17.0 and 0.17.1 come after 1 January 2027).
The EVM/SVM execution adapters (`@qorechain/evm`, `@qorechain/svm`, both 0.17.1),
the `@qorechain/react` kit (0.17.1), and the `create-qorechain-dapp` scaffolding
CLI (0.17.1) are TypeScript-only and likewise published to npm. See
[Install](/sdk/install#related-packages) for the companion packages.

## What's new in 0.6 to 0.16 {#whats-new-in-06-07-08-09-and-010}

**0.6.0 — unified eth-native accounts (chain v3.1.83).** One `eth_secp256k1`
key is one 20-byte identity rendered as all three address encodings, sharing
one spendable balance on every lane:

```ts
import { deriveUnifiedAccount } from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);
account.cosmos; // "qor1…"   (bech32, Native lane)
account.evm;    // "0x…"     (EIP-55, EVM lane)
account.svm;    // base58    (20 bytes + 12 zero bytes)
```

Native-lane signing with the same key is `signClassicalEth` / `signHybridEth`,
and a Phantom or MetaMask key is linked to the account as an authenticator
(the Phantom-signature derivation was removed in 0.8.0). The legacy coin-type-118
`deriveNativeAccount` is unchanged. See
[Unified accounts](/sdk/concepts/accounts-pqc#unified-accounts).

**0.6.1 — consensus-critical fix.** The `PQCHybridSignature` tx-body extension
is now protobuf-encoded (it was JSON-encoded and rejected at CheckTx). Hybrid
transactions built with SDK ≤ 0.6.0 are **rejected on-chain** — upgrade.

**0.7.0 — authenticator lanes (chain v3.1.85).** The `abstractaccount` module
behind them is currently switched off on mainnet and enabled on the testnet (see the
[Authenticators guide](/sdk/guides/authenticators)). A linked Phantom (ed25519) or
MetaMask (secp256k1, by 20-byte address) key can spend from the canonical
PQC-required account through a relayer, under least-privilege, spending-limited,
revocable terms: `MsgExecuteEVM` / `MsgExecuteCosmos` / `MsgRotatePQCKey`
composers, byte-exact `evmAuthSignBytes` / `cosmosAuthSignBytes` /
`rotationSignBytes` helpers, the `permissionSchema` query, decoded error codes,
and TypeScript wallet builders (`buildPhantomExecuteCosmos`,
`buildMetaMaskExecuteEvm`, …). Full walkthrough with copy-pasteable examples:
[Authenticators & delegated spending](/sdk/guides/authenticators).

**0.8.0 – 0.8.3 — v2 hybrid sign-bytes and the EVM authorization window (chain
v3.2.0).** The post-quantum half of a hybrid transaction is now signed in the form
the target network verifies (v1 or v2, `signBytesVersion: "auto" | "v1" | "v2"`).
Both public networks are on v2, so SDK **0.8.1 or later** is required to
transact on mainnet (use the current release). **0.8.2** adds `openEvmWindowMsg`, `closeEvmWindowMsg`,
`fetchEvmWindow` and `classifyEvmWindowRejection` for the EVM-lane
[authorization window](/sdk/guides/evm#evm-window).
**0.8.0** removed the wallet-signature account helpers (`connectPhantomUnified` and
`unifiedAccountFromPhantomSignature`, removed in 0.8.0), applies strict ML-DSA-87
size checks in every language, and adds the `async` flag and returned callee data
to cross-VM calls. **0.8.3** fixes tx search, React hook races, Python
`migrate_to_hybrid` sequencing and address-form-independent canonical PQC
derivation (`derivePqcCanonical`, `canonicalAccount`). See
[Upgrade notes](/sdk/install#upgrade).

**0.9.0 — client support for chain v3.2.2 and v3.2.3.** The TypeScript `TxClient`
signs hybrid when you pass the account's keypair
(`client.connectTx(signer, { pqcKeypair })`), so `bankSend` and the SDK's rollup,
multilayer and cross-VM clients work on the public networks. `ensurePqcRegistered`
checks the registered key over REST first, refuses to register a second, different
key, and attaches the proof of possession by itself once the network has applied
v3.2.3. New builders cover scoped EVM windows (`nativeOnly`, `allowedTargets`) and
the EIP-7702 consent messages, and `derivePqcCanonical(address, mnemonic)` gives a
key you can recover from the mnemonic in every language. The PQC account route is
the singular `/qorechain/pqc/v1/account/{address}`, failures inside a block keep
their codespace, and `create-qorechain-dapp` scaffolds on the current SDK. See
[What 0.9.0 added](/sdk/install#whats-new-090).

**0.10.0 — client support for chain v3.2.4.** Staking-tier composers and reads
(`lockDelegation`, `unlockEarly`, `claimBonus`, `fetchStakingTierParams`,
`fetchStakingLocks`), `fetchAuthNonce` for a linked key's next sequence,
`fetchProtocolFeatures` / `isProtocolFeatureEnabled` for the consensus rules a
network enforces by name, `possessionProven` on the PQC status, and
`ibcTimeoutTimestamp`. `ensurePqcRegistered` now compares the registered key
instead of trusting a status without one, and a chain refusal that arrives as
text during fee simulation is named in every language. See
[What 0.10.0 added](/sdk/install#whats-new-0100).

**0.12.0, client support for chain v3.2.5.** The `mainnet` and `testnet` presets
now default to the public endpoints (a `localnet` preset, chain id
`qorechain-devnet`, keeps the old localhost ports). A hybrid transaction's
`"auto"` fee uses the exact gas rule on networks that applied v3.2.5
(`ceil(simulated x 1.02) + 2000`, about 171,600 gas for a hybrid bank send instead of
about 289,000). The ML-KEM-1024 key registry has composers (`msg.pqc.registerKemKey`,
`msg.pqc.removeKemKey`) and a read (`fetchKemKey`), which answers on mainnet. There
are reads for abstract-account spending rules and linked keys, and checked builders
for the cross-VM and rollup parameter proposals. The chain developer kit
(EVM and QoreChain Native templates, viem chains for both networks) is part of it.
There was no 0.11.0 outside npm; the other languages went from 0.10.0 to 0.12.0. See
[What 0.12.0 adds](/sdk/install#whats-new-0120).

**0.13.0, one change to the seed-path account helper.** `unifiedAccountFromSeed` and its
equivalents in the other languages now need a `QRC1` recovery code or an independent
32-byte PQC secret; accounts derived from a mnemonic, the signing format and chain
behaviour are unchanged. Recovery-code helpers were added in every language, and
`migrateToHybrid` reports `keyVerified`. See
[What 0.13.0 changes](/sdk/install#whats-new-0130).

**0.14.0, client support for chain v3.2.8.** Linking a key needs a possession proof, keys that move value need a spending rule (a helper builds the pair), governance parameter updates need every field, failed authorised executions can be read, and the EVM window takes three more lists. The new rules apply once a network runs v3.2.8: the testnet since 12 November 2026 and mainnet since 18 November 2026. See
[What 0.14.0 changes](/sdk/install#whats-new-0140).

**0.15.0 and 0.15.1, fixes and hardening.** The sign-bytes form and the proof of
possession are chosen from the protocol feature switches first, the canonical PQC
derivation reads the mnemonic in one form and refuses an invalid one, and cross-VM
calls default the source VM correctly. See
[What 0.15.0 and 0.15.1 change](/sdk/install#whats-new-0150).

**0.16.0 to 0.16.2, client support for chain v3.2.9 to v3.3.0.** Chain id, EVM
chain and address checks before signing, a required EVM window scope, one
post-quantum signature per transaction, broadcast once then wait by hash, and the
cross-VM callback method. See
[What 0.16.0 to 0.16.2 change](/sdk/install#whats-new-0160).

**0.17.0, two ML-DSA key derivation rules.** A resolver finds which rule and
generation produced the key registered for an account. See
[What 0.17.0 changes](/sdk/install#whats-new-0170).

**0.17.1, fixes to the key rules and the resolver.** It changes behaviour, so read
[What 0.17.1 changes](/sdk/install#whats-new-0171) before upgrading.

## Where to go next

- [Why QoreChain SDK](/sdk/why) — the five capabilities unique to QoreChain.
- [Install](/sdk/install) — per-language install instructions.
- [Quickstart](/sdk/quickstart) — connect, read a balance, send a transfer.
- [Concepts: Architecture](/sdk/concepts/architecture) — the triple-VM model.
- [Concepts: Accounts & PQC signing](/sdk/concepts/accounts-pqc) — keys and
  post-quantum signing.
- [Guides](/sdk/guides/evm) — per-VM how-tos.
- [Authenticators & delegated spending](/sdk/guides/authenticators) — linked
  Phantom/MetaMask keys spending via a relayer.
- [Network & endpoints reference](/sdk/reference/network) — chain id, ports, token.
- [Examples](/sdk/examples) — runnable, copy-pasteable snippets.
- [Network & endpoints reference](/sdk/reference/network) is also surfaced in [Networks](/appendix/networks).
