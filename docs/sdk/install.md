---
slug: /sdk/install
title: Install
sidebar_label: Install
sidebar_position: 2
---

# Install

Install the SDK for your language. The TypeScript core (`@qorechain/sdk`), the
EVM and SVM adapters (`@qorechain/evm`, `@qorechain/svm`), the React kit
(`@qorechain/react`), and the Python, Go, Rust, and Java clients are all
**published** to their registries with full native-chain parity (typed messages,
queries, the tx lifecycle, hybrid PQC transactions, and WebSocket
subscriptions). The current release is **0.17.1**, published on 23 December 2026;
the Java SDK is at **0.16.1** (17 December 2026), and Java 0.16.2, 0.17.0 and 0.17.1
come after 1 January 2027 (checked against the registries on 23 December 2026):

| Registry | Package | Version |
| --- | --- | --- |
| npm | `@qorechain/sdk`, `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm`, `create-qorechain-dapp` | 0.17.1 |
| PyPI | `qorechain-sdk` (import `qorsdk`) | 0.17.1 |
| crates.io | `qorechain-sdk` (import `qorechain`) | 0.17.1 |
| Go module proxy | `github.com/qorechain/qorechain-sdk/packages/go` | v0.17.1 |
| Maven Central | `io.github.qorechain:qorechain-sdk` | 0.16.1 (JDK 17 or later) |

There is no 0.11.0 for Python, Rust, Go or Java: the npm packages had a 0.11.0 on
29 October 2026 (the chain developer kit, see below) and every language moved
from 0.10.0 to 0.12.0 together. 0.13.0 followed on 11 November 2026 and 0.14.0 on 12 November 2026 in every language,
0.15.0 and 0.15.1 after them (see [What 0.15.0 and 0.15.1 change](#whats-new-0150)),
then 0.16.0, 0.16.1 and 0.16.2 (see [What 0.16.0 to 0.16.2 change](#whats-new-0160)),
and 0.17.0 and 0.17.1 on 23 December 2026 (see [What 0.17.0 changes](#whats-new-0170)
and [What 0.17.1 changes](#whats-new-0171)).

Pick your language below.

## Upgrade notes {#upgrade}

:::danger Use SDK 0.8.1 or later on the live networks
Both public networks verify the **v2 hybrid sign-bytes** form (domain-tagged and
bound to the chain id) and refuse the old form with `pqc` code 21. Every SDK
release before **0.8.0** signs the old form, and **0.8.0** looks for the switch
under only one of the two upgrade names the networks used (mainnet recorded it as
`v3.2.0`, the testnet as `v3.1.98` and later `v3.2.0`), so it signs the wrong form
on mainnet. Use the current release (or at least **0.8.1**) in every language; **0.8.2 or
later** is needed to open an [EVM authorization window](/sdk/guides/evm#evm-window).
Hybrid builders take a `signBytesVersion` option (`"auto"` | `"v1"` | `"v2"`); `"auto"`
asks the network and therefore needs the REST endpoint (`rest`) on
`qorechain-vladi` / `qorechain-diana`: it throws instead of guessing. See
[Which sign-bytes form?](/sdk/concepts/accounts-pqc#sign-bytes-versions).
The form did not change in chain v3.2.3 or v3.2.4 (v3.2.4 runs on the testnet since 19 October 2026 and on mainnet since 23 October 2026; v3.2.5 and v3.2.6 changed nothing here; mainnet ran v3.2.7 from 12 November 2026, v3.2.8 from 18 November, v3.2.9 from 26 November, v3.2.10 from 9 December and runs v3.3.0 since 22 December 2026): `"auto"`
resolves to v2 on both networks, because both applied the upgrade that switched to it.
:::

## What 0.17.0 changes {#whats-new-0170}

0.17.0 (23 December 2026) is in TypeScript, Python, Go and Rust. The Java SDK on
Maven Central is at 0.16.1; Java 0.16.2, 0.17.0 and 0.17.1 come after 1 January 2027.

**Behaviour change (TypeScript only).** The standalone probe
`structureProbeVerifiesMlDsa87` again gives the same answer as the chain and the
other SDKs for every key, with any version of `@qorechain/pqc` installed. To do
that, `@qorechain/sdk` now depends on `@noble/post-quantum` directly. The key
checks made at registration, rotation and verification are unchanged, and Python,
Go, Rust and Java do not change.

**New in 0.17.0:**

- The [two official ML-DSA-87 key derivation rules](/sdk/concepts/accounts-pqc#pqc-derivation-rules),
  the phrase rule and the path rule, in all five SDK languages.
- A key resolver (`resolvePqcKey`, `resolvePqcKeyOffline`) that finds which rule
  and generation produced the registered key, with an optional cache.
- Next-rotation helpers (`nextPqcKeyRotation`, `derivePqcNextRotation`).
- Second names for the key structure probe, matching `@qorechain/qoresign` and
  the `qorechain-pqc` bindings: TypeScript and Java `keyStructureProbeSignature`,
  `keyStructureProbeVerifies`, `keyStructureProbeMlDsa87` and
  `keyStructureProbeVerifiesMlDsa87`; Go `pqc.KeyStructureProbeSignature`,
  `KeyStructureProbeVerifies`, `KeyStructureProbeMLDSA87` and
  `KeyStructureProbeVerifiesMLDSA87`; Python and Rust
  `key_structure_probe_signature`, `key_structure_probe_verifies`,
  `key_structure_probe_mldsa87` and `key_structure_probe_verifies_mldsa87`. They
  are aliases of the `structureProbe` functions, which stay the main names.

### What 0.17.1 changes {#whats-new-0171}

0.17.1 (23 December 2026) is in TypeScript, Python, Go and Rust; the Java SDK gets
it after 1 January 2027. It fixes the key rules and the resolver added in 0.17.0.

**Behaviour changes. Read these before upgrading from 0.17.0.**

- **New error kind `pqc_account_index_mismatch`.** It replaces
  `pqc_key_not_found` when nothing matches and the address does not come from the
  phrase at the account index you passed. It is a subtype of the not-found error,
  so code that catches that type still works. Code that compares the kind string
  must also accept the new value. See [Find the key](/sdk/concepts/accounts-pqc#pqc-key-resolver).
- **The path rule is tried only for the `m/44'/118'/0'/0/i` address**, in Cosmos
  or eth-style form. It is no longer tried for other addresses, such as the
  eth-native `m/44'/60'/0'/0/i` one.
- **The search order has 100 entries** (it had 68).
- **A raw-spelling key at generation `n` now rotates to phrase rule generation
  `n`.** A legacy key still rotates to phrase rule generation 0.

**Fixed.** The resolver now also finds raw-spelling keys at generations 1 to 32
(it tried generation 0 only).

## What 0.16.0 to 0.16.2 change {#whats-new-0160}

0.16.0 (15 December 2026) adds client support for chain v3.2.9 and v3.2.10 and
for several post-quantum signers in one transaction. 0.16.1 (17 December 2026)
checks the chain and the addresses before signing and adds proof of possession for
a key registered earlier. 0.16.2 (22 December 2026) adds client support for chain
**v3.3.0**, which both public networks run. The Java SDK on Maven Central is at
0.16.1, so it does not yet have the 0.16.2 items; they arrive with Java 0.16.2
after 1 January 2027.

**Behaviour changes to act on.** Names below are TypeScript; the other languages
have equivalents.

| Since | What changed | What to do |
| --- | --- | --- |
| 0.16.0 | Opening an EVM window needs a scope | Pass `nativeOnly` or a non-empty `allowedTargets`; a window without a scope needs an explicit `unscoped: true` |
| 0.16.0 | `buildMetaMaskExecuteEvm` and `buildMetaMaskExecuteCosmos` need to know which form the network verifies | Pass `rest` or `authorizationForm` |
| 0.16.0 | The EVM gas cap used when the network is not asked is 16,777,216 | Keep EVM gas limits within it |
| 0.16.0 | Unified accounts read the phrase in one canonical form; an address index of 2^31 or more is refused | If a PQC key was registered from another spelling of the phrase, rotate it (`rotatePqcKeyMsgFromRawSpelling`) |
| 0.16.1 | Signing through `connectTx` or `TxClient` throws `ChainIdMismatchError` when the node reports another chain | On a local network pass `chainId` or `checkChainId: false` |
| 0.16.1 | An EVM wallet must be on the network's EVM chain (9801 or 9800), or `EvmChainMismatchError` is thrown | Let the wallet switch; `allowAnyChain: true` restores the old behaviour |
| 0.16.1 | Address helpers are strict: 20 bytes and the `qor` prefix where an account is expected; mixed-case bech32 is refused | Validate addresses before building a message |
| 0.16.1 | Rust `Error` has new variants; Go and Rust fee estimates accept only a bounded positive integer | Add the new `match` arms |
| 0.16.2 | A transaction carries at most one post-quantum signature: multi-signer builders refuse signers with two or more different keys | Send one transaction per post-quantum signer, or use a post-quantum multisig account |
| 0.16.2 | Broadcast-and-wait sends once, then looks the transaction up by hash; a `tx_inclusion_timeout` carries the hash | Look the hash up later; do not send the transaction again |
| 0.16.2 | A refused simulation raises the decoded transaction error with kind, codespace and code | Match on the kind, not on error text or the cosmjs error class. The low-level Python `broadcast()` and Rust `broadcast` still return a CheckTx refusal as an answer: pass `raise_on_refusal=True` or call `broadcast_checked` |
| 0.16.2 | A tx search matching more than 100,000 transactions raises `search_too_many_matches` | Pass a height range |
| 0.16.2 | `executeCrossVMCall` encoders refuse a targetVM with bit 0x80 set | Use `executeCrossVMCallWithCallback` |
| 0.16.2 | Building a registration with a proof of possession needs the chain id | Pass `chainId` |
| 0.16.2 | `directSignerFromPrivateKey` defaults to the `qor` prefix | Pass the prefix if you relied on `cosmos` |
| 0.16.2 | Rust `Error` has a new variant, `Error::Kind` | Add the `match` arm |
| 0.16.2 | ML-DSA-87, ML-DSA-65 and ML-KEM-1024 public keys with an invalid structure are refused before anything is sent | Nothing for keys from a normal key generation |

**New in 0.16.2:**

- The plan constant `CHAIN_UPGRADE_V3_3_0`.
- `executeCrossVMCallWithCallback` (selector `0xe152b7a0`; targetVM 1 is
  CosmWasm, 2 is SVM). The bridge precompile `0x0901` answers only once
  governance opens it; on mainnet it stays closed until then.
- Height-range tx search (`searchTxsByHeightRange`,
  `iterateTxsByHeightWindows`).
- Broadcast-once and wait-by-hash helpers (`broadcastTxBytesAndWait`,
  `txHashOf`, `TxInclusionTimeoutError`).
- `EvmGasCapExceededError` and `estimateEvmGas`: the cap is 16,777,216 gas.
- EIP-712 linked-key authorizations (`authorizationTypedData`,
  `authorizationTypedDataHash`).
- A key structure check, `hasWeakKeyStructure`: weak keys are refused.
- Error kinds such as `pqc_single_hybrid_extension`,
  `pqc_possession_already_proven`, `pqc_key_in_use`, `pqc_key_invalid_length`
  and `evm_gas_cap_exceeded`.

0.16.0 and 0.16.1 also added the multi-signer hybrid builders
(`buildMultiSignerHybridTx`), SVM window and QCB bridge builders, the v3.2.10
EVM to SVM call encoders, readable linked-key authorizations and
`ensurePqcPossessionProven`.

## What 0.15.0 and 0.15.1 change {#whats-new-0150}

SDK 0.15.0 (19 November 2026; the npm packages on 9 December 2026) is a fix and
hardening release in all five languages:

- The sign-bytes form and the proof of possession on registration are chosen from
  the protocol feature switches first.
- The canonical PQC derivation normalises the mnemonic and refuses an invalid one.
  In Rust `derive_pqc_canonical` returns a `Result` (breaking).
- Cross-VM calls default the source VM correctly.
- Subscriptions close cleanly.
- The `send-qor` and `cross-vm-call` examples sign hybrid.

0.15.1 (24 November 2026, Go and Java only) fixes mnemonic normalisation in Go and
Base58 decoding in Java.

## What 0.14.0 changes {#whats-new-0140}

SDK 0.14.0 (12 November 2026) is one release for all languages: TypeScript, Python,
Go, Rust and Java, with `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm` and
`create-qorechain-dapp` (which also carries the 0.13.1 template fixes). It adds client
support for chain **v3.2.8**. The new rules apply on a network once it runs v3.2.8:
the testnet `qorechain-diana` has run it since 12 November 2026 and mainnet since
18 November 2026 (height 4,273,000, governance proposal 17). On earlier networks the new fields stay optional.

| Area | In 0.14.0 |
| --- | --- |
| Linking a key | Needs a possession proof. Builders and signers for ed25519, secp256k1 and EIP-191 (`personal_sign`) sign a plain-text link message that names the chain, the account, the scheme and the key. The register composers refuse an empty proof |
| Keys that move value | A key with `send`, `evm`, `deploy`, `svm` or `all` needs the account's first enabled spending rule to bound every denom. A helper builds the spending-rule update and the link as a pair in one owner-signed transaction, and checks the rule |
| Governance parameters | The crossvm, svm and rdk `MsgUpdateParams` composers need every field (the chain replaces parameters wholesale). New helpers build the update from the current parameters read from the network. The svm composer refuses `enabled` while the hard custody ceiling is 0 |
| Cross-VM pending query | The paged query now returns every page |
| Execution results | `MsgExecuteEVM` and `MsgExecuteCosmos` can fail with `success=false` inside a code 0 transaction (the nonce is consumed). New helpers decode the responses and the failure reason, and raise on a failed execution |
| Cross-VM async calls | Take `async_gas_limit` and `async_max_factor` |
| EVM window scope | New fields `validators`, `staking_validators` and `ibc_receivers` |
| Gas | EVM transactions above the network's `tx_max_gas` (read from `evm_limits`: 16,777,216 on both networks; mainnet had 30,000,000 until v3.3.0 on 22 December 2026) and Cosmos transactions above 50,000,000 are refused before signing. CosmWasm and cross-VM transactions get at least 1.3 times the simulated gas and never a fixed fallback |
| Minimum gas price | Opt-in helpers read the network's minimum gas price; the default gas price is unchanged |
| Protos | Generated code in all five languages follows v3.2.8 |

The wallet side of the same change is in
[`@qorechain/wallet-adapter` 0.6.0](/developer-tools/wallet-adapter#whats-new-060).

## What 0.13.0 changes {#whats-new-0130}

SDK 0.13.0 (11 November 2026) is one release for all languages: TypeScript, Python,
Go, Rust and Java, with `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm` and
`create-qorechain-dapp`. It has one breaking change, to the seed-path account
helper. Accounts derived from a mnemonic are unchanged, and so are the hybrid
signing format and chain behaviour: a transaction built with 0.12.0 stays valid.

**Breaking change.** The seed-path helpers `unifiedAccountFromSeed` (TypeScript),
`unified_account_from_seed` (Python, Rust), `unified.UnifiedAccountFromSeed` (Go) and
`UnifiedAccounts.unifiedAccountFromSeed` (Java) now need exactly one of two inputs: a
`QRC1` recovery code, or an independent 32-byte PQC secret. The ML-DSA-87 key is
derived from that second secret. Calling the helper with no option, or with more than
one, raises an error.

The option `legacySeedDerivation` (Python `legacy_seed_derivation=True`, Go
`LegacySeedDerivation`, Rust `SeedPqcOptions::legacy_seed_derivation()`, Java
`SeedPqcOptions.legacy()`) is opt-in. Use it only to recover the PQC key of an account
created before 0.13.0 so that you can rotate it with `MsgRotatePQCKey`; it is not for
new accounts.

| Area | In 0.13.0 |
| --- | --- |
| Seed-path helpers | Need a `QRC1` recovery code or an independent 32-byte PQC secret (exactly one); no option, or more than one, raises an error. Mnemonic accounts are unchanged |
| `legacySeedDerivation` | Opt-in, only to recover the PQC key of an account created before 0.13.0 so it can be rotated with `MsgRotatePQCKey` |
| `QRC1` recovery codes | Added in every language: `generatePqcRecoveryCode`, `isValidRecoveryCode`, `normalizeRecoveryCode`, `pqcKeyFromRecoveryCode`, `pqcRecoveryCodeFromSecret` (snake_case in Python and Rust; in Go `GeneratePQCRecoveryCode`, `IsValidRecoveryCode`, `PQCKeyFromRecoveryCode`, `PQCRecoveryCodeFromSecret`) |
| `migrateToHybrid` | Reports `keyVerified` |
| Templates | `pnpm window recovery-code` prints a new code. With `PRIVATE_KEY`, `pnpm window` reads `QORE_PQC_RECOVERY_CODE` and stops with a message when it is missing; with `QORE_MNEMONIC` nothing changes. The Foundry and Hardhat templates depend on `^0.13.0` |
| Sign-bytes version `"auto"` | First reads the `pqc-sign-bytes-v2` protocol feature from `/qorechain/pqc/v1/protocol_features`, and falls back to the applied upgrade plans only if that read fails |
| `getPqcStatus` / `get_pqc_status` | Raise an error when the node's answer has no registration flag, instead of reporting "not registered" |
| Python | Parses transaction result codes and the EVM window `found` and `live` fields strictly; `wait_for_tx` treats an answer without `tx_response` or `txhash` as still pending |

**Seed-path options in each language**. Pass exactly one of the three:

| Language | Call | Recovery code | Independent 32-byte secret | Older key, recovery only |
| --- | --- | --- | --- | --- |
| TypeScript | `unifiedAccountFromSeed(seed32, opts)` | `{ recoveryCode }` (a `"QRC1-..."` string) | `{ pqcSecret }` (a `Uint8Array` of 32 bytes, independent of `seed32`) | `{ legacySeedDerivation: true }` |
| Python | `unified_account_from_seed(seed32, ...)` | `recovery_code=...` | `pqc_secret=...` | `legacy_seed_derivation=True` |
| Go | `unified.UnifiedAccountFromSeed(seed32, opts)` | `unified.SeedPQCOptions{RecoveryCode: ...}` | `unified.SeedPQCOptions{PQCSecret: ...}` | `unified.SeedPQCOptions{LegacySeedDerivation: true}` |
| Rust | `unified_account_from_seed(seed32, opts)` | `SeedPqcOptions::recovery_code(code)` | `SeedPqcOptions::pqc_secret(secret32)` | `SeedPqcOptions::legacy_seed_derivation()` |
| Java | `UnifiedAccounts.unifiedAccountFromSeed(seed32, opts)` | `SeedPqcOptions.withRecoveryCode(code)` | `SeedPqcOptions.withPqcSecret(secret32)` | `SeedPqcOptions.legacy()` |

The Python options are keyword-only. A `pqcSecret` gives the same key as the recovery code made from it with `pqcRecoveryCodeFromSecret(secret32)`. TypeScript also has `pqcKeyFromRecoveryCode(code, qor1)`.

**Migrating (TypeScript).** Create a recovery code once and store it apart from the
seed:

```ts
import { generatePqcRecoveryCode, unifiedAccountFromSeed } from "@qorechain/sdk";

const recoveryCode = generatePqcRecoveryCode(); // once; store it apart from the seed
const account = unifiedAccountFromSeed(seed32, { recoveryCode });
```

An account that registered its PQC key with 0.12 or earlier loads the old key with
`{ legacySeedDerivation: true }` and rotates it with `rotatePqcKeyMsg`:

```ts
const old = unifiedAccountFromSeed(seed32, { legacySeedDerivation: true });
// rotate it with rotatePqcKeyMsg, then use { recoveryCode } from then on
```

Keep the recovery code: a different code gives a different key.

## What 0.12.0 adds {#whats-new-0120}

SDK 0.12.0 is the client release for chain **v3.2.5**, which mainnet applied at
height 3,906,833 on 29 October 2026 (the testnet applied it on 26 October). Mainnet
ran v3.2.6 from 4 November, v3.2.7 from 12 November, v3.2.8 from 18 November, v3.2.9 from 26 November, v3.2.10 from 9 December and runs v3.3.0 since 22 December; the testnet ran v3.2.6 from 27 October, v3.2.7 from 6 November, v3.2.8 from 12 November, v3.2.9 from 20 November, v3.2.10 from 24 November and runs v3.3.0 since 8 December; the
hybrid signing format, addresses, decimals and memos did not change, so a
transaction built with 0.10.0 stays valid. TypeScript, Python, Go, Rust and Java
all move to 0.12.0, with `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm`
and `create-qorechain-dapp`. The release was checked in every language with a
hybrid bank send on the testnet and with a KEM key registered, read back and
removed there, plus reads on mainnet.

| Area | In 0.12.0 |
| --- | --- |
| Public endpoints by default | The `mainnet` and `testnet` presets now point at the public endpoints (REST, consensus RPC and EVM JSON-RPC on both, plus the EVM WebSocket on the testnet) instead of localhost. A bare `createClient()` therefore talks to the public testnet. See [Network & endpoints](/sdk/reference/network#public-endpoints) |
| `localnet` preset | The localhost ports every preset used before 0.12.0, chain id `qorechain-devnet`. Select it with `createClient({ network: "localnet" })` to keep the old behaviour |
| Exact gas for hybrid transactions | On a network that has applied v3.2.5 the `"auto"` fee of a hybrid native transaction is `ceil(simulated x 1.02) + 2000`, because the simulation now charges the post-quantum verification itself. A hybrid bank send asks for about 171,600 gas instead of about 289,000, and the fee falls with it. Older networks, classical transactions and a failed plan lookup keep the earlier rule; a multiplier you pass replaces either rule. `exactHybridGas` (and its equivalents in every language) and, in TypeScript, `estimateGasDetails` (reports the simulation, the gas limit and which rule set it). Java gained the auto-gas path |
| ML-KEM-1024 key registry | An account publishes one ML-KEM-1024 encapsulation key (algorithm 2, 1,568 bytes) so anyone can encrypt to it: `msg.pqc.registerKemKey` and `msg.pqc.removeKemKey` (the key is checked first: size, every coefficient below 3329, not all zero), `validateKemPublicKey`, and the read `fetchKemKey` of `/qorechain/pqc/v1/kem/{address}` (bech32 or `0x`). Both messages need the hybrid signature. The route answers on mainnet and the testnet. The SDK does not encrypt: for sealed payloads see [QoreSeal](/developer-tools/qoreseal) |
| Abstract accounts | Reads of an account's stored spending rules and of its linked keys (revoked ones included), `MsgUpdateConfig` (the governance message that switches the module), and `authenticators_count` on the account view |
| Spending-rule checks | Rules are checked as the chain checks them: an `erc20/`, `erc721/` or `erc1155/` denom must name a `0x` contract address. `abstractaccount` codes 8 (invalid spending rule) and 9 (module disabled) are named |
| Governance parameters | The cross-VM `MsgUpdateParams` (including the CosmWasm contracts the EVM bridge precompile may call) and the rollup `MsgUpdateParams`, each checked against the chain's bounds before signing. The cross-VM params read carries `bridge_allowed_targets` |
| Upgrade constant and protos | `CHAIN_UPGRADE_V3_2_5`; protobuf definitions synced with chain v3.2.5 |
| Chain developer kit | From the npm-only 0.11.0 and included in 0.12.0: `@qorechain/evm` exports the viem chains `qorechain` (9801) and `qorechainTestnet` (9800) and the EVM authorization window helpers (`evmWindowStatus`, `openEvmWindowMessage`, also as `@qorechain/evm/window` without viem). `create-qorechain-dapp` has the `foundry`, `hardhat`, `viem-wagmi` and `cosmwasm` templates. `@qorechain/react` has `PqcStatusBadge` (the old `QuantumSafeBadge` names are kept as deprecated aliases) |
| Fixes | `@qorechain/svm` given endpoints without `svmRpc` used localhost; it now says the endpoint is not configured. The Python code generation points imports between QoreChain protos into the package |

**Behaviour change to check when you upgrade.** If your code relied on the
localhost default, select `localnet` or pass `endpoints`. The public testnet
endpoints are rate limited per IP, so production traffic should run or use its own
node. No preset sets a gRPC or an SVM endpoint on the public networks, and mainnet has no public EVM WebSocket: code that needs
one of them fails with an error naming the endpoint to pass, instead of falling back
to localhost. In Rust the optional endpoints are now `Option<String>`; in Python, Go
and Java an unset endpoint is `None`, an empty string and `null`.

Nodes do not report their binary version. To detect a feature, ask `isUpgradeApplied`
for every upgrade name that brings it, or read `.version` from
`https://download.qore.host/<net>/latest.json`.

## What 0.10.0 added {#whats-new-0100}

SDK 0.10.0 is the client release for chain **v3.2.4**, which mainnet applied at
height 3,742,566 on 23 October 2026 (the testnet applied it at height 8,337,253
on 19 October). The signing format, addresses, decimals, memos and fees did not
change, and a transaction built with 0.9.0 stays valid. The release was checked in
every language with real transactions on the testnet. It had no builders for
anything introduced after v3.2.4; the v3.2.5 additions came with
[0.12.0](#whats-new-0120). Mainnet ran v3.2.7 from 12 November 2026 (height
4,164,600, governance proposal 16; v3.2.6 from 4 November at height 4,020,000; v3.2.5 before it, from 29 October at height
3,906,833), ran v3.2.8 from 18 November 2026 (height 4,273,000, proposal 17), v3.2.9 from 26 November 2026 (height 4,420,000, proposal 18) ran v3.2.10 from 9 December 2026 (height 4,653,500, proposal 21) and runs v3.3.0 since 22 December 2026 (height 4,881,500, proposal 22); 0.10.0 was built for v3.2.4 and the signing format did not
change up to v3.2.7. The testnet applied v3.2.5 and v3.2.6 on 26 and 27 October 2026, v3.2.7 on 6 November, v3.2.8 on 12 November, v3.2.9 on 20 November, v3.2.10 on 24 November and v3.3.0 on 8 December (no SDK release has builders for the v3.2.7 messages, which are on mainnet since 12 November 2026). What 0.10.0
brought (all of it is still in the current release):

| Area | In 0.10.0 |
| --- | --- |
| Staking tiers (`x/stakingtier`) | Composers `lockDelegation` (the chain's own checks: a term of 3, 6 or 12 months and a positive whole amount), `unlockEarly`, `claimBonus` and `updateParams`; reads for the module parameters, a holder's locks and the bonus pool (`fetchStakingTierParams`, `fetchStakingLocks`, `fetchStakingTierPool`); the module's error codes. What the module does is described in [Staking and Delegation](/user-guide/staking-and-delegation) |
| Authenticator nonce | `fetchAuthNonce({ rest, address, pubkey })` reads the sequence a linked key must sign next for `MsgExecuteEVM` / `MsgExecuteCosmos` from `/qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`, instead of tracking it by hand. Both networks serve the route; the `abstractaccount` module itself is switched off on mainnet (enabled on the testnet), so a mainnet spend is refused before any nonce is checked |
| Protocol feature switches | `fetchProtocolFeatures` and `isProtocolFeatureEnabled` read which consensus rules a network enforces, by name, from `/qorechain/pqc/v1/protocol_features` (both networks serve it). A network below v3.2.4 does not serve the route; use `isUpgradeApplied` there |
| `possessionProven` | The PQC status says whether the account's key was registered with a proof of possession |
| `ibcTimeoutTimestamp(seconds)` | An absolute IBC timeout in the unit `MsgTransfer` takes (Unix nanoseconds). IBC timeouts are absolute times; IBC v2 packets take absolute Unix seconds, and a relative value there is refused after the fee is charged. No IBC channel is open on mainnet (checked 27 October 2026) |
| Upgrade constant and protos | `CHAIN_UPGRADE_V3_2_4`; protobuf definitions synced with chain v3.2.4 (new fields on the bridge validator registration, light node and rollup queries) |
| `ensurePqcRegistered` | It compared a status without a public key as a match; it now reads the key over `rest` and compares it. With nothing to read it from, the result reports `keyVerified: false` instead of claiming the key is the caller's |
| Refusals during fee simulation | A chain refusal that arrives as text only (for example "no bonus to claim") is now named from the chain's registered error descriptions in every language: `decodeTxError` (TypeScript), `SimulationRefusedError` (Python), `tx.DecodeRefusalText` (Go), `tx::decode_refusal_text` (Rust), `TxError.decode` (Java) |

`@qorechain/react` and `create-qorechain-dapp` moved to 0.10.0 with it; both are
at 0.17.1 now.

## What 0.9.0 added {#whats-new-090}

SDK 0.9.0 was the client release for chain **v3.2.2** and **v3.2.3** (mainnet
applied them at heights 3,556,788 and 3,662,051; mainnet ran v3.2.4 from 23 October 2026 (height 3,742,566) ran v3.2.5 from 29 October and v3.2.6 from 4 November, ran v3.2.7 from 12 November 2026, ran v3.2.8 from 18 November, v3.2.9 from 26 November, v3.2.10 from 9 December and runs v3.3.0 since 22 December 2026; the testnet has run v3.2.4 or later since 19 October 2026). The
signing format, addresses, decimals, memos and fees did not change, so the
v2 hybrid sign-bytes form that 0.8.1 and later sign is still the right one.
What is new:

| Area | In 0.9.0 (and later) |
| --- | --- |
| Hybrid `TxClient` (TypeScript) | Pass the account's keypair: `client.connectTx(signer, { pqcKeypair })` or `TxClient.connect({ …, pqcKeypair, rest })`. Every transaction is then signed hybrid and `fee: "auto"` simulates the hybrid transaction itself; a bare key registration stays classical (the chain's bootstrap path). `bankSend` and the SDK's rollup, multilayer and cross-VM clients use it. Without a keypair nothing changes |
| Recoverable PQC key | `derivePqcCanonical(address, mnemonic)` and its equivalents in every language (see [Hybrid signing](/sdk/guides/quantum-safe#canonical-derivation)) |
| `ensurePqcRegistered` | Reads the key status over REST first (`rest`), refuses to register when it cannot tell, throws `PqcKeyMismatchError` when the account already holds a different key, and treats the chain's "already registered" refusal as success. From chain v3.2.3 it signs and attaches the **proof of possession** by itself; before v3.2.3 it leaves the field off |
| Scoped EVM windows | `openEvmWindowMsg` takes `nativeOnly` and `allowedTargets` (at most 16, no duplicates); `fetchEvmWindow` reads both back (see [EVM guide](/sdk/guides/evm#evm-window)) |
| EIP-7702 consent | `authorizeEvmDelegationMsg`, `clearEvmDelegationMsg`, `fetchEvmDelegationConsent`, `evmDelegationTupleNonce`, `classifyEvmDelegationRejection` |
| Key integrity | The registration builders refuse `classical_only`, an empty key and a degenerate ML-DSA-87 key, which the chain refuses from v3.2.3. `signProofOfPossession` / `verifyProofOfPossession` are exported; `migratePqcKeyHybrid` sends the hybrid-signed `MsgMigratePQCKey` that keyed accounts need from v3.2.3 |
| Abstract-account digest v2 | `evmAuthSignBytesV2` (binds the call's gas limit) and `resolveEvmAuthDigestVersion`. The `abstractaccount` module is switched off on mainnet (enabled on the testnet), so on mainnet this is for reference |
| Upgrade detection | `isUpgradeApplied`, `requireUpgradeApplied`: new optional fields are set only after `applied_plan` reports the release, because a node that has not applied a release refuses the whole transaction when one of that release's new fields is set |
| Error decoding | A failure inside a block keeps its codespace (for example `pqc` 231, not `sdk_231`); `rate_limited` and the delegation codes are decoded; `decodeTxError` reads a thrown error's log or message |
| Spending rules | `validateSpendingRules` runs in the `MsgUpdateSpendingRules` builders and refuses a rule that bounds nothing |
| Fixes | The PQC account route is the singular `/qorechain/pqc/v1/account/{address}` in every SDK (and in `client.rest.getPqcAccount`, `isPqcRegistered` and `getPqcStatus` when given the composed client); the exported `VERSION` matches the package; Go and Rust clients created by the SDK time out instead of hanging; `create-qorechain-dapp` templates depend on the release they ship with |

The legacy PQC derivation for new keys (`derivePqcLegacy`, `"bridge"`) is
deprecated: it is not bound to the account, so one mnemonic would give one key to
every account. The rotation helpers refuse it as the **new** key; recovering or
rotating away from an existing legacy key still works.

## Versions before 0.9.0 {#before-090}

If you are on 0.8.x, it still signs the form both networks verify and works on
mainnet and the testnet before v3.3.0; from v3.3.0 both networks refuse a first key registration that carries no
proof of possession, so register with 0.9.0 or later, or with the CLI. These are
the limits that 0.9.0 removed, and some of them cost a fee if you do not know them:

| Release before 0.9.0 | Workaround |
| --- | --- |
| No proof-of-possession, scoped-window or EIP-7702 consent builders | Use `qorechaind tx pqc register-key-v2 … --pqc-key <name>`, `open-evm-window --native-only` / `--allowed-targets`, and `authorize-evm-delegation` / `clear-evm-delegation` (see [EVM authorisation window](/getting-started/first-transaction#evm-window), [EIP-7702 delegations](/architecture/post-quantum-security#eip-7702)) |
| `ensurePqcRegistered` without a `status` broadcast the registration unchecked, and reported success when a different key was registered | A second registration for an account that already holds a key is refused **after the fee is taken**. Read `GET /qorechain/pqc/v1/account/{address}` first and pass `status: { registered: found }` |
| `client.rest.getPqcAccount`, `isPqcRegistered`, `getPqcStatus` | They called a plural `/accounts/` path or the `qor_` namespace, which the public endpoints did not serve then (HTTP 501, `-32601`). Read the singular REST route above |
| `TxClient` / `bankSend` and the rollup, multilayer and cross-VM clients signed classical-only | The networks refuse that for any account that has a key. Send through `signAndBroadcastHybrid` |
| Failed in-block transactions lost their codespace | Read the transaction from `GET /cosmos/tx/v1beta1/txs/{hash}` |
| The exported `VERSION` constant of 0.8.3 reported `0.8.0` | Read the installed version from `package.json` |
| `create-qorechain-dapp` 0.8.0 pinned `@qorechain/sdk` / `@qorechain/evm` to `^0.3.0` (a caret on a 0.x version stays inside 0.3) | Run `npm i @qorechain/sdk@latest` after scaffolding |
| `@qorechain/react` 0.8.x kept the registered-key status unreadable on the public endpoints | Use `@qorechain/react` 0.9.0 or later |

:::caution Older fixes
SDK **0.6.1** fixed a consensus-critical bug: the
`/qorechain.pqc.v1.PQCHybridSignature` tx-body extension was JSON-serialized
into `Any.value` and **rejected by the chain at CheckTx**. Hybrid (PQC +
classical) transactions built with SDK ≤ 0.6.0 are rejected on-chain. **0.8.0**
removed the wallet-signature account helpers (see
[Accounts & PQC signing](/sdk/concepts/accounts-pqc#phantom)).
:::

## TypeScript

The core package:

```bash
npm i @qorechain/sdk
```

It targets Node.js 20+ and ships ESM, CommonJS, and type definitions. The
hybrid-transaction samples in these docs also import `StargateClient` from
`@cosmjs/stargate` (`npm i @cosmjs/stargate`).

### EVM adapter

`@qorechain/evm` is a thin, type-safe adapter over [viem](https://viem.sh).
viem is a **peer dependency** — install it alongside:

```bash
npm i @qorechain/evm viem
```

Published to npm at `0.17.1`. It exports the viem chains `qorechain` (chain id 9801) and `qorechainTestnet` (9800) and the [EVM authorization window](/sdk/guides/evm#evm-window) helpers.

### SVM adapter

`@qorechain/svm` is a thin adapter over
[`@solana/web3.js`](https://solana.com/docs/clients/javascript), which is a
**peer dependency**:

```bash
npm i @qorechain/svm @solana/web3.js
```

Published to npm at `0.17.1`.

### React kit

`@qorechain/react` is the official React layer over `@qorechain/sdk` — a
provider, hooks, and the `ConnectButton` / `PqcStatusBadge` components.
`react` (>=18) is a peer dependency:

```bash
npm i @qorechain/react
```

Published to npm at `0.17.1`; it depends on `@qorechain/sdk` `^0.17.1`. See the [React kit guide](/sdk/guides/react).

### Scaffolder

`create-qorechain-dapp` (npm, `0.17.1`) scaffolds a ready-to-run dApp:

```bash
npm create qorechain-dapp@latest my-dapp
```

The generated `package.json` files depend on the SDK release the scaffolder ships
with (`@qorechain/sdk` `^0.17.1`; the EVM templates use `@qorechain/evm` `^0.17.1`). Version 0.13.1 changed only the templates and later versions carry those fixes; see [Scaffolders and CLI](/developer-tools/scaffolders-and-cli#template-fixes-0131). It also has `foundry`, `hardhat`, `viem-wagmi` and `cosmwasm` templates for contract work.
Version 0.8.0 of the scaffolder wrote `^0.3.0` ranges, which on a 0.x version stay
inside 0.3 and cannot sign for the live networks; if you scaffolded with 0.8.0, run
`npm i @qorechain/sdk@latest`. See the [CLI reference](/sdk/reference/cli).

## Python

```bash
pip install qorechain-sdk
```

Requires Python 3.10+. The package ships type hints and a `py.typed` marker.

> The distribution installs as `qorechain-sdk` (published to PyPI at `0.17.1`)
> but **imports as `qorsdk`**:
>
> ```python
> import qorsdk
> ```

## Go

```bash
go get github.com/qorechain/qorechain-sdk/packages/go/...
```

Requires Go 1.23+. Import the sub-packages you need, for example:

```go
import (
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/client"
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/accounts"
)
```

Published as a self-contained Go module (tag `packages/go/v0.17.1`). Pin the version
explicitly: `go get github.com/qorechain/qorechain-sdk/packages/go@v0.17.1`.

## Rust

```bash
cargo add qorechain-sdk
```

Or, to track the repository head:

```toml
[dependencies]
qorechain-sdk = { git = "https://github.com/qorechain/qorechain-sdk" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

Requires Rust 1.74+. The read clients are async (Tokio). The crate imports as
`qorechain` (`use qorechain;`).

> Published to crates.io as `qorechain-sdk` (0.17.1); `cargo add qorechain-sdk`
> installs the latest release.

## Java

Maven (`pom.xml`):

```xml
<dependency>
  <groupId>io.github.qorechain</groupId>
  <artifactId>qorechain-sdk</artifactId>
  <version>0.16.1</version>
</dependency>
```

Or Gradle:

```groovy
implementation 'io.github.qorechain:qorechain-sdk:0.16.1'
```

> Published to Maven Central as `io.github.qorechain:qorechain-sdk` (0.16.1 is the current version; 0.16.2, 0.17.0 and 0.17.1 come after 1 January 2027). It needs JDK 17 or later. Central has no 0.8.0 or
> 0.8.1 build, so on the live networks use 0.8.2 or later. 0.9.1 was a
> Java-only release that moved Bouncy Castle from 1.80 to 1.85 with no API change.

## Related packages {#related-packages}

| Package | Purpose | Version |
| --- | --- | --- |
| `@qorechain/wallet-adapter` | Wallet-side helpers: wallet generation (`generateQoreWallet`), `eth_secp256k1` hybrid signing (`signHybridEth`, `QoreChainSigner`), MetaMask network registration (`addQoreEvmToWallet`), authenticator and EVM-window message builders (an EVM window scope is required since 0.6.2), the v2 abstract-account digest. Since 0.6.2 `registerPqcKeyMsg` builds the key registration with its proof of possession. Peer dependencies: `@cosmjs/proto-signing` and `@cosmjs/stargate` `^0.32` (the SDK uses cosmjs 0.39, so installing both in one project makes npm report a peer conflict, `ERESOLVE`; keep them in separate projects or pass `--legacy-peer-deps`) | 0.6.4 |
| `@qorechain/chain-bridge` | Server-side worker for backends: derives the PQC key, hybrid-signs and broadcasts (`sendTokens`, `registerPqc`, and more). Pass `cosmosRest`: with it, a registration carries the proof of possession once the network has applied v3.2.3 (both networks require it for every new registration from v3.3.0), and a PQC-looking refusal is checked against the chain before any re-registration (a different registered key raises `pqc_key_mismatch` instead of paying for a second registration) | 0.2.5 |
| `@qorechain/pqc` | Standards-only ML-DSA / ML-KEM / SHAKE-256 primitives and `hybridSignBytes` (see [Post-Quantum Signing](/developer-guide/post-quantum-signing)); also on PyPI, crates.io, Maven Central and the Go proxy (Go `v0.2.6`); Maven Central is at 0.2.5 | 0.2.6 |
| `@qorechain/handles` | Verified `@handle` resolution (`HandleClient`): you supply the registry's public key and a pin store, and you pin after the user has seen the address; the package never pins on its own. See [Chain bridge and handles](/developer-tools/chain-bridge#handles) | 0.1.0 |
| `@qorechain/connect` | **Deprecated on npm and no longer maintained; do not use it for new work. Use [`@qorechain/wallet-adapter`](/developer-tools/wallet-adapter) instead (replacements for QoreX connection are in the [developer tools overview](/developer-tools/overview#group-connect)).** One connector for EVM, Cosmos and SVM wallets, built on the wallet adapter (its peer range is `@qorechain/wallet-adapter` `^0.2.1`, which does not include 0.6.x). It does not open an [EVM authorization window](/sdk/guides/evm#evm-window), so an EVM send through it is refused until the account has a registered key and an open window | 0.2.1 |
| `@qorechain/rdk` | Rollup Development Kit client (see [Rollups](/rollups/why)). From 0.7.0 it depends on `@qorechain/sdk` `^0.10.0` and `@qorechain/evm` `^0.8.0` (checked on npm, 4 November 2026). A caret on a 0.x version stays inside that minor, so an app on SDK 0.17.1 gets a second, nested SDK 0.10.x copy for the kit; keep the two apart (do not pass a client from one copy to the other) until a kit release moves to a current SDK. Signs hybrid only when you pass a `pqcKeypair`; reads work without it. Also published as `qorechain-rdk` on PyPI, crates.io and Maven Central and as a Go module (pin `@v0.10.0`); from 0.8.0 those four clients sign hybrid too (earlier versions signed classical-only; Java needs Java 21; Java on Maven Central stays at 0.9.1 until early January). See [RDK 0.8.0: changes and limits](/rollups/deploying-a-rollup#rdk-050-limits) and [RDK 0.10.0 and v3.3.0](/rollups/rdk-v330) | 0.10.0 |
| `@qorechain/rdk-cli` | The `qorollup` operator CLI for the RDK. Since 0.7.1 its transaction commands (`create`, `pause`, `resume`, `stop`, `withdraw`) sign hybrid (0.7.0 and earlier signed classical-only and were refused by the networks); installed from npm it runs and `--version` prints the installed version (0.6.1 and earlier printed nothing) | 0.10.0 |
| `@qorechain/qoreseal` | QoreSeal: encrypt a payload to the ML-KEM-1024 keys that accounts publish in the KEM registry (SDK 0.12.0 and later register and read the keys; QoreSeal does the encryption). Also on PyPI (`qorechain-qoreseal`; wheels for macOS, Linux and Windows), crates.io, Maven Central (0.2.1; `io.github.qorechain:qoreseal` and `qoreseal-android`; Kotlin consumers need Kotlin 2.3 or later), the Go module proxy (`github.com/qorechain/qoreseal/go`, Go `v0.2.2`) and as a Swift package. See [QoreSeal](/developer-tools/qoreseal) | 0.2.2 |
| `@qorechain/asset-kit` | Asset Kit: tooling for permissioned real-world-asset tokens on the EVM Engine, with clients in TypeScript, Python, Java and Go and Solidity contracts (`forge install qorechain/qorechain-asset-kit@v0.1.0`). Apache-2.0, except the ERC-3643 scripts and tests (GPL-3.0-or-later). The native modules it describes are a proposal, not built. Also `qorechain-asset-kit` on PyPI and `io.github.qorechain:asset-kit` on Maven Central. See [Asset Kit](/developer-tools/asset-kit) | 0.1.0 |
| `@qorechain/qoresign` | QoreSign: wallet and backend signing, and `inspectTransaction` to check a committed transaction's post-quantum layer. Also on PyPI, crates.io and Maven Central (0.3.1 there). See [QoreSign](/qoresign/overview) | 0.3.2 |
| `create-qorechain-rollup` | Rollup starter scaffolder; its templates depend on `@qorechain/rdk` `^0.10.0` and sign hybrid when they can resolve your post-quantum key from `QORE_MNEMONIC` or `QORE_PQC_SEED_HEX` | 0.10.0 |

## Next

Continue to the [Quickstart](/sdk/quickstart) to connect and read on-chain state.
