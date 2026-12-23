---
slug: /developer-tools/overview
title: Developer Packages
sidebar_label: Overview
sidebar_position: 1
---

# Developer packages

QoreChain publishes its developer tooling as small packages on the public registries (npm, PyPI, crates.io, the Go module proxy, Maven Central and Swift Package Manager). This page is the index: what each package is for, its exact registry name, language, current version, install command and status, and where to read how to use it. It is for developers who build dApps, wallets, backends and rollups on QoreChain and want to pick the right package before they read a guide.

Versions in the tables were read from the registries on 23 December 2026. Mainnet `qorechain-vladi` runs v3.3.0 (applied 22 December 2026 at height 4,881,500, governance proposal 22; v3.2.10 on 9 December at height 4,653,500, proposal 21; v3.2.9 on 26 November, v3.2.8 on 18 November, v3.2.7 on 12 November, v3.2.6 on 4 November, v3.2.5 on 29 October). Testnet `qorechain-diana` applied v3.2.6 on 27 October, v3.2.7 on 6 November, v3.2.8 on 12 November, v3.2.9 on 20 November and v3.2.10 on 24 November 2026, and v3.3.0 on 8 December 2026 (height 11,529,500, testnet proposal 73), so both networks now run v3.3.0. No package in these tables has builders for the v3.2.7 messages unless its page says so. Every package listed as published is licensed Apache-2.0.

## Innovations {#innovations}

- **One hybrid signature format in every language.** The chain requires a secp256k1 signature plus an ML-DSA-87 (FIPS 204) signature on native-lane transactions. QoreSign reproduces its published test vectors byte for byte in TypeScript, Rust, Go, Swift, Kotlin and Python, and `qorechain-pqc` runs one shared set of vectors in its six bindings, so a key or signature made in one language verifies in the others.
- **Sign-bytes form chosen from chain state, not guessed.** The SDK, the wallet adapter, `chain-bridge` and the QoreSign network helpers ask the node `GET /cosmos/upgrade/v1beta1/applied_plan/{name}` for both upgrade names (`v3.2.0` and `v3.1.98`) and sign the v2 form when either height is above zero. Without a REST endpoint on these two chains they throw instead of guessing. Both networks verify v2 today (checked 27 October 2026: `v3.2.0` applied on mainnet at height 2,981,742 and `v3.1.98` on testnet at height 5,746,000).
- **Quickstarts that were run, not only written.** For the packages that have one, the example was run after installing from the public registry (27 to 29 October 2026). 43 of the 45 quickstart entries in the manifest ran and passed; the two that did not run are the Android examples (see [Limits](#limits)).
- **One manifest behind the tables.** The package names, versions and install commands on this page come from a single machine-readable manifest with a live version endpoint per package, the same data the SDK hub on the [dashboard Developers page](/dashboard/developers#sdks) is built from.

## How to use {#how-to-use}

Pick by what you are building.

| You want to | Use | Read |
|---|---|---|
| Read chain state, derive accounts, send hybrid-signed transactions from a script or dApp | QoreChain SDK | [SDK overview](/sdk/overview), [Install](/sdk/install), [Quickstart](/sdk/quickstart) |
| Sign in your own wallet or backend, verify signatures, Sign In With QoreChain | QoreSign | [QoreSign overview](/qoresign/overview), [Quickstart](/qoresign/quickstart) |
| Add QoreChain to Keplr, Leap or Cosmostation, generate unified wallets, build EVM window and linked-key messages | Wallet adapter | [Wallet adapter](/developer-tools/wallet-adapter) |
| Run a server job that sends QOR, registers keys or deploys contracts | Chain bridge (or the SDK) | [Chain bridge and handles](/developer-tools/chain-bridge) |
| Resolve an `@handle` to a verified address | Handles | [Chain bridge and handles](/developer-tools/chain-bridge#handles) |
| Let your dApp use the QoreX wallet, or test it without an extension | QoreX integrations | [QoreX integrations](/developer-tools/qorex-integrations), [QoreX, for developers](/qorex/overview#developers) |
| Create and operate an application rollup | RDK | [Rollups overview](/rollups/overview), [Deploying a rollup](/rollups/deploying-a-rollup) |
| Use the post-quantum primitives alone (ML-DSA, ML-KEM, SHAKE-256) | `qorechain-pqc` | [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Let an AI agent or developer tool read the chain (blocks, transactions, accounts, hybrid signature status, simulation, unsigned transfers) | QoreChain MCP server | [QoreChain MCP server](/developer-tools/mcp) |
| Read the chain from a terminal or a shell script, with JSON output | `qore` CLI | [QoreChain CLI](/developer-tools/qore-cli) |
| Read back how a committed transaction was protected (messages, signer, fee, ML-DSA-87 layer, tier) | QoreSign transaction inspector (`inspectTransaction`) | [QoreSign overview](/qoresign/overview#inspector) |
| Encrypt data to QoreChain accounts, private groups or sidechains with ML-KEM-1024 | QoreSeal | [QoreSeal](/developer-tools/qoreseal) |
| Review or test a post-quantum light client design (checkpoint verification) | PQ light client | [PQ light client](/developer-tools/pq-light-client) |
| Integrate QoreChain as a custodian or exchange (address checks, withdrawal verification, deposit crediting) | Custody kit | [Custody kit](/developer-tools/custody-kit) |
| Inventory the cryptography of a node, a network or Solidity sources as a CycloneDX CBOM | QoreScan | [QoreScan](/developer-tools/qorescan) |
| Prototype a permissioned real-world-asset token on testnet (ERC-3643, CMTAT, restricted-share vaults, post-quantum holder check) | Asset Kit | [Asset Kit](/developer-tools/asset-kit) |
| Build and test Solidity or CosmWasm projects on QoreChain with Foundry, Hardhat or viem | Chain developer kit (included in SDK 0.17.1) | [Chain developer kit](/developer-tools/chain-dev-sdk) |

Install one package and run its quickstart against the public testnet first. Reads need no account, no key and no fee.

## How to access {#how-to-access}

| | Testnet | Mainnet |
|---|---|---|
| Chain ID | `qorechain-diana` | `qorechain-vladi` |
| EVM chain ID | 9800 | 9801 |
| REST | `https://api-testnet.qore.host` | `https://api.qore.host` |
| Consensus RPC | `https://rpc-testnet.qore.host` | `https://rpc.qore.host` |
| EVM JSON-RPC | `https://evm-testnet.qore.host` | `https://evm.qore.host` |
| SVM JSON-RPC | `https://svm-testnet.qore.host` | `https://svm.qore.host` |

- **Account and keys:** none for reads. To send, you need an account with QOR (testnet QOR comes from the [Faucet](/dashboard/faucet)) and, on the native lane, an ML-DSA-87 key registered for it.
- **Cost:** the packages are free. Transactions pay the network fee; the fee floor is 0.1 uqor per gas.
- **Signature rules:** a native-lane transaction must carry a hybrid (secp256k1 plus ML-DSA-87) signature. An EVM transaction is accepted only from an account with a registered ML-DSA-87 key and an open EVM authorization window. SVM reads work. SVM transactions are closed on mainnet and open on the testnet (see [SVM on the Testnet](/developer-guide/svm-testnet-v329)). See [Accounts and PQC signing](/sdk/concepts/accounts-pqc).
- **Quickstart conventions:** the examples read the public testnet faucet account and sign with the public test phrase (`abandon` eleven times, then `about`). Never fund an account derived from that phrase. No quickstart sends a transaction.

### The dashboard developer page {#dashboard-developers}

The dashboard has a public page at [dashboard.qorechain.io/developers](https://dashboard.qorechain.io/developers). Checked on 27 October 2026 it has seven tabs (full walkthrough: [Developers](/dashboard/developers)):

- **SDKs:** the SDK hub. Every package in the manifest, grouped by product, with a language selector, the latest version read live from each registry, install and import lines with copy buttons, the quickstart with the output the SDK team observed, known issues, and the chain ids and public endpoints. Packages that are not published show no install command.
- **Transaction inspector:** paste a 64-hex transaction hash on testnet or mainnet and see the status, signer, fee, whether the post-quantum layer verifies, and the security tier (PQC, Enrollment, SHAKE or Classical). It uses the QoreSign function `inspectTransaction` (since 0.1.1): see [Transaction inspector](/qoresign/overview#inspector).
- **PQ key status:** reads the ML-DSA-87 key an address has registered on chain and its EVM authorization window, on testnet or mainnet.
- **Simulator:** dry-runs a signed transaction (base64 or hex `TxRaw`) and shows gas use and balance changes. Nothing is broadcast.
- **Signing playground:** testnet only. Generates a throwaway hybrid key in the browser, kept in memory, to sign and verify messages and Sign In With QoreChain requests.
- **QoreX test wallet:** testnet only. Injects a test wallet (`window.qorex`, announced over EIP-6963 as "QoreX (mock)") into the tab so you can try dApp flows.
- **AI agents (MCP):** the status of the QoreChain MCP server (published) and the setup for an MCP client: local `npx` first, plus a hosted testnet endpoint that needs an API key. See [QoreChain MCP server](/developer-tools/mcp).

The same inspector check is available in code as the library function `inspectTransaction` since QoreSign 0.1.1 (TypeScript). The tables below and the SDK hub show the same package data; the tables were checked against the registries on 4 November 2026.

## Where it is published {#where-published}

Each name is the exact registry name. The link on the package opens its registry page. "Published" means the version shown is installable today.

### QoreChain SDK {#group-sdk}

Guides: [SDK overview](/sdk/overview), [Install](/sdk/install), [React guide](/sdk/guides/react), [CLI reference](/sdk/reference/cli). Source: [qorechain/qorechain-sdk](https://github.com/qorechain/qorechain-sdk).

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/sdk`](https://www.npmjs.com/package/@qorechain/sdk) | TypeScript | 0.17.1 | `npm install @qorechain/sdk` | Published |
| [`@qorechain/react`](https://www.npmjs.com/package/@qorechain/react) | TypeScript (React) | 0.17.1 | `npm install @qorechain/react @qorechain/sdk react react-dom` | Published. Provider, hooks, `ConnectButton` and the PQC status badge (`PqcStatusBadge`, and `QuantumSafeBadge` kept from 0.10.0) |
| [`@qorechain/evm`](https://www.npmjs.com/package/@qorechain/evm) | TypeScript | 0.17.1 | `npm install @qorechain/evm viem` | Published. Includes the viem chain definitions and EVM window helpers (see [Chain developer kit](#group-chain-dev-sdk)) |
| [`@qorechain/svm`](https://www.npmjs.com/package/@qorechain/svm) | TypeScript | 0.17.1 | `npm install @qorechain/svm @solana/web3.js` | Published. The SVM lane is closed on mainnet (reads only there) and open on the testnet |
| [`create-qorechain-dapp`](https://www.npmjs.com/package/create-qorechain-dapp) | TypeScript (CLI) | 0.17.1 | `npx create-qorechain-dapp my-dapp` | Published. Seven templates |
| [`qorechain-sdk`](https://pypi.org/project/qorechain-sdk/) | Python | 0.17.1 | `pip install qorechain-sdk` | Published |
| [`qorechain-sdk`](https://crates.io/crates/qorechain-sdk) | Rust | 0.17.1 | `cargo add qorechain-sdk tokio --features tokio/macros,tokio/rt-multi-thread` | Published |
| [`github.com/qorechain/qorechain-sdk/packages/go`](https://pkg.go.dev/github.com/qorechain/qorechain-sdk/packages/go) | Go | v0.17.1 | `go get github.com/qorechain/qorechain-sdk/packages/go@v0.17.1` | Published |
| [`io.github.qorechain:qorechain-sdk`](https://central.sonatype.com/artifact/io.github.qorechain/qorechain-sdk) | Java (JDK 17+) | 0.16.1 | `implementation("io.github.qorechain:qorechain-sdk:0.16.1")` | Published (Maven Central, v0.16.1; JDK 17+) |

SDK 0.17.1 is current (23 December 2026); the Java SDK is at 0.16.1, and Java 0.16.2, 0.17.0 and 0.17.1 come after 1 January 2027. 0.17.0 adds the [two ML-DSA key derivation rules](/sdk/concepts/accounts-pqc#pqc-derivation-rules); see [What 0.17.0 changes](/sdk/install#whats-new-0170). 0.17.1 fixes how those rules are searched and changes some behaviour; see [What 0.17.1 changes](/sdk/install#whats-new-0171). 0.16.0 to 0.16.2 add client support for chain v3.2.9 to v3.3.0 and change some behaviour; see [What 0.16.0 to 0.16.2 change](/sdk/install#whats-new-0160). 0.15.0 (19 November 2026) and 0.15.1 (Go and Java) were fix and hardening releases. SDK 0.14.0 (12 November 2026) added client support for chain v3.2.8: possession proof for key links, spending rules for value-moving keys, full-field governance parameter updates, execution results, new EVM window scope fields, gas limits; see [What 0.14.0 changes](/sdk/install#whats-new-0140). SDK 0.13.0 (11 November 2026) changed the seed-path account helper, which now needs a `QRC1` recovery code or an independent 32-byte PQC secret; mnemonic accounts, signing and chain behaviour are unchanged; see [What 0.13.0 changes](/sdk/install#whats-new-0130). SDK 0.12.0 was current from 30 October 2026. Compared with 0.10.0 the presets use the public endpoints by default (mainnet `api.qore.host`, `rpc.qore.host`, `evm.qore.host`; testnet the `-testnet` hosts; before, the default was localhost), the local preset has chain id `qorechain-devnet`, gas is exact on nodes at v3.2.5 or later (simulation times 1.02 plus 2,000; the old path stays for older nodes), the ML-KEM-1024 key registry is supported (register, delete, and query `/qorechain/pqc/v1/kem/\{address\}`), and the [chain developer kit](#group-chain-dev-sdk) is included. Hybrid signing is unchanged. The Python, Rust, Go and Java packages went from 0.10.0 straight to 0.12.0; the five npm packages also have a 0.11.0 (29 October 2026) with the kit content, which 0.12.0 supersedes.

### QoreSign {#group-qoresign}

Guides: [QoreSign overview](/qoresign/overview), [Quickstart](/qoresign/quickstart), [Test vectors](/qoresign/vectors). Source: [qorechain/qoresign](https://github.com/qorechain/qoresign). Version 0.3.2 was published on 22 December 2026 (0.3.0 on 15 December, 0.3.1 on 17 December). Since 0.3.0 every Sign In With QoreChain verifier needs the expected chain id. Since 0.3.2 public keys with an invalid structure are refused. Maven Central is at 0.3.1. Swift, Kotlin and Python users upgrade the package and its native library together. QoreSign signs locally; it holds no keys for you and does no threshold, MPC or hardware-wallet signing.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/qoresign`](https://www.npmjs.com/package/@qorechain/qoresign) | TypeScript | 0.3.2 | `npm install @qorechain/qoresign` | Published. Includes `inspectTransaction` and `fetchEvmWindow` (since 0.1.1) and, since 0.2.0, `parseSiwqTimestamp` and `fetchProtocolFeature` |
| [`qorechain-qoresign`](https://crates.io/crates/qorechain-qoresign) | Rust (imports as `qoresign`) | 0.3.2 | `cargo add qorechain-qoresign` | Published |
| [`github.com/qorechain/qoresign/go`](https://pkg.go.dev/github.com/qorechain/qoresign/go) | Go | v0.3.2 | `go get github.com/qorechain/qoresign/go@v0.3.2` | Published |
| [`qorechain-qoresign`](https://pypi.org/project/qorechain-qoresign/) | Python 3.9+ (imports as `qoresign`) | 0.3.2 | `pip install qorechain-qoresign` | Published (Python since 0.1.1). Wheels for macOS (arm64, x86_64), Linux (x86_64, aarch64) and Windows (x86_64). Offline functions only |
| `QoreSign` (Swift package) | Swift (iOS 16+, macOS 13+) | 0.3.2 | `.package(url: "https://github.com/qorechain/qoresign", from: "0.3.2")`, product `QoreSign` | Published as a GitHub release; the binary framework downloads from it |
| [`io.github.qorechain:qoresign`](https://central.sonatype.com/artifact/io.github.qorechain/qoresign) | Kotlin / JVM (JVM 17+, Kotlin 2.3+) | 0.3.1 | `implementation("io.github.qorechain:qoresign:0.3.1")` | Published (Maven Central, v0.3.1) |
| [`io.github.qorechain:qoresign-android`](https://central.sonatype.com/artifact/io.github.qorechain/qoresign-android) | Kotlin (Android API 24+, Kotlin 2.3+) | 0.3.1 | `implementation("io.github.qorechain:qoresign-android:0.3.1")` | Published (Maven Central, v0.3.1). Same API as the JVM artifact; its example was run on the JVM artifact only, not on an Android device |

The Kotlin and Android artifacts need the Kotlin 2.3 or later compiler in your project; a project on Kotlin 2.1 fails to compile against them.

The TypeScript package has a `@qorechain/qoresign/network` subpath, and the Go module has the same helpers except `inspectTransaction` and `fetchEvmWindow`: `fetchPqKeyStatus`, `resolveSignBytesVersion`, `simulateTx` (with balance changes), `suggestGasLimit`, `broadcastTx`, `submitWithSignBytesFallback` (one fallback, then it stops), `verifySiwqWithChain` and `verifyMessageWithChain`. The Rust, Swift, Kotlin and Python packages have no network code.

### QoreSeal {#group-qoreseal}

Page: [QoreSeal](/developer-tools/qoreseal). Source: [qorechain/qoreseal](https://github.com/qorechain/qoreseal). QoreSeal 0.2.2 encrypts data to QoreChain accounts, private groups and sidechains with ML-KEM-1024 (FIPS 203). The encryption works offline; reading a recipient's key from the chain needs the KEM key registry, which is live on the testnet and whose read route answers on mainnet since v3.2.5 (applied 29 October 2026; no key published there yet when checked on 4 November 2026). The construction is pending an external review before 1.0.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/qoreseal`](https://www.npmjs.com/package/@qorechain/qoreseal) | TypeScript (Node.js 20+) | 0.2.2 | `npm install @qorechain/qoreseal` | Published. Includes the `/network` helpers |
| [`qorechain-qoreseal`](https://crates.io/crates/qorechain-qoreseal) | Rust (imports as `qoreseal`) | 0.2.2 | `cargo add qorechain-qoreseal` | Published |
| [`github.com/qorechain/qoreseal/go`](https://pkg.go.dev/github.com/qorechain/qoreseal/go) | Go | v0.2.2 | `go get github.com/qorechain/qoreseal/go@v0.2.2` | Published |
| [`qorechain-qoreseal`](https://pypi.org/project/qorechain-qoreseal/) | Python 3.9+ (imports as `qoreseal`) | 0.2.2 | `pip install qorechain-qoreseal` | Published. Wheels for macOS (arm64, x86_64), Linux (x86_64, aarch64) and Windows (x86_64) |
| `QoreSeal` (Swift package) | Swift (iOS 16+, macOS 13+) | 0.2.2 | `.package(url: "https://github.com/qorechain/qoreseal", from: "0.2.2")`, product `QoreSeal` | Published as a GitHub release; the binary framework downloads from it |
| [`io.github.qorechain:qoreseal`](https://central.sonatype.com/artifact/io.github.qorechain/qoreseal) | Kotlin / JVM (JVM 17+, Kotlin 2.3+) | 0.2.1 | `implementation("io.github.qorechain:qoreseal:0.2.1")` | Published on Maven Central |
| [`io.github.qorechain:qoreseal-android`](https://central.sonatype.com/artifact/io.github.qorechain/qoreseal-android) | Kotlin (Android API 24+, Kotlin 2.3+) | 0.2.1 | `implementation("io.github.qorechain:qoreseal-android:0.2.1")` | Published on Maven Central |

### PQ light client {#group-pq-light-client}

Page: [PQ light client](/developer-tools/pq-light-client). Source: [qorechain/qorechain-pq-light-client](https://github.com/qorechain/qorechain-pq-light-client). A draft specification and reference verifiers for ML-DSA-87 signed checkpoints. It does not connect to mainnet or testnet: QoreChain does not produce the checkpoints it verifies and no chain support is scheduled. It runs against simulated validator sets and shared test vectors.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/pq-light-client`](https://www.npmjs.com/package/@qorechain/pq-light-client) | TypeScript | 0.1.0 | `npm install @qorechain/pq-light-client` | Published. Depends on `@qorechain/pqc` 0.2.3 |
| [`qorechain-pq-light-client`](https://crates.io/crates/qorechain-pq-light-client) | Rust (library `qorechain_pq_light_client`) | 0.1.0 | `cargo add qorechain-pq-light-client` | Published |
| [`github.com/qorechain/qorechain-pq-light-client/go`](https://pkg.go.dev/github.com/qorechain/qorechain-pq-light-client/go) | Go (package `pqlightclient`) | v0.1.0 | `go get github.com/qorechain/qorechain-pq-light-client/go@v0.1.0` | Published |

### Custody kit {#group-custody-kit}

Page: [Custody kit](/developer-tools/custody-kit). Source: [qorechain/qorechain-custody-kit](https://github.com/qorechain/qorechain-custody-kit). An integration guide, reference code and test vectors for custodians and exchanges, in TypeScript, Python, Go, Rust and Java. It is reference code to read, copy or vendor, not a package set: the only registry entry is the Go module.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| GitHub release `v0.1.2` | TypeScript, Python, Go, Rust, Java | 0.1.2 | `git clone https://github.com/qorechain/qorechain-custody-kit`, then build the folder for your language | Published, 15 December 2026 (0.1.0 on 27 October 2026). No npm, PyPI, crates.io or Maven package, by design |
| [`github.com/qorechain/qorechain-custody-kit/code/go`](https://pkg.go.dev/github.com/qorechain/qorechain-custody-kit/code/go) | Go (package `custodykit`) | v0.1.1 | `go get github.com/qorechain/qorechain-custody-kit/code/go@v0.1.1` | Published |

### QoreScan {#group-qorescan}

Page: [QoreScan](/developer-tools/qorescan). Source: [qorechain/qorescan](https://github.com/qorechain/qorescan). QoreScan Community 0.1.0 inventories the cryptography of a QoreChain deployment (a node home directory, live network state, TLS endpoints and Solidity sources) and writes a CycloneDX 1.6 CBOM and Markdown reports. It is an inventory aid, not a certification or an audit.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [GitHub release `v0.1.0`](https://github.com/qorechain/qorescan/releases/tag/v0.1.0) | Binaries for macOS, Linux and Windows (amd64, arm64) | 0.1.0 | download and check against `qorescan_0.1.0_checksums.txt` | Published, 27 October 2026 |
| [`@qorechain/qorescan`](https://www.npmjs.com/package/@qorechain/qorescan) | npm wrapper (Node.js 18+) | 0.1.0 | `npx @qorechain/qorescan scan ...` | Published. Downloads and checks the release binary on first run |
| [`qorescan`](https://pypi.org/project/qorescan/) | PyPI wrapper (Python 3.9+) | 0.1.0 | `pipx run qorescan scan ...` or `pip install qorescan` | Published. Same behaviour as the npm wrapper |
| [`github.com/qorechain/qorescan`](https://pkg.go.dev/github.com/qorechain/qorescan) | Go | v0.1.0 | `go install github.com/qorechain/qorescan/cmd/qorescan@v0.1.0` | Published. Go 1.26 |

### Asset Kit {#group-asset-kit}

Page: [Asset Kit](/developer-tools/asset-kit). Source: [qorechain/qorechain-asset-kit](https://github.com/qorechain/qorechain-asset-kit). QoreChain Asset Kit 0.1.0 is open-source tooling for permissioned real-world-asset tokens: EVM contracts (an ERC-3643 module, a CMTAT rule and restricted-share vaults over a guard that requires a registered ML-DSA-87 key), Foundry deployment scripts and an issuer console, plus clients (TypeScript, Python, Go, Java) for a **proposal** of native modules (`x/asset`, `x/identity`, `x/compliance`, `x/settlement`, `x/attest`) that is not scheduled and exists on no network. The contracts work on testnet only: the `0x0A02` precompile is not active on mainnet, where the guard fails closed. Pre-1.0, not audited; the legal templates in the repository are unreviewed drafts, not legal advice.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [GitHub release `v0.1.0`](https://github.com/qorechain/qorechain-asset-kit/releases/tag/v0.1.0) | Solidity contracts, issuer console, protos, docs | 0.1.0 | `git clone --recurse-submodules https://github.com/qorechain/qorechain-asset-kit`, or `forge install qorechain/qorechain-asset-kit@v0.1.0` | Published. The contracts and the console are used from the repository |
| [`io.github.qorechain:asset-kit`](https://central.sonatype.com/artifact/io.github.qorechain/asset-kit) | Java 17 (client for the proposal) | 0.1.0 | `implementation("io.github.qorechain:asset-kit:0.1.0")` | Published |
| [`github.com/qorechain/qorechain-asset-kit/clients/go`](https://pkg.go.dev/github.com/qorechain/qorechain-asset-kit/clients/go) | Go (package `assetkit`, client for the proposal) | v0.1.0 | `go get github.com/qorechain/qorechain-asset-kit/clients/go@v0.1.0` | Published |
| [`@qorechain/asset-kit`](https://www.npmjs.com/package/@qorechain/asset-kit) | TypeScript (client for the proposal) | 0.1.0 | `npm install @qorechain/asset-kit` | Published |
| [`qorechain-asset-kit`](https://pypi.org/project/qorechain-asset-kit/) | Python 3.10+ (client for the proposal; imports as `qorechain_asset_kit`) | 0.1.0 | `pip install qorechain-asset-kit` | Published |

### Chain developer kit (SDK 0.17.1) {#group-chain-dev-sdk}

Page: [Chain developer kit](/developer-tools/chain-dev-sdk). Source: [qorechain/qorechain-sdk](https://github.com/qorechain/qorechain-sdk). The part of QoreChain SDK for Solidity and smart-contract teams: viem chain definitions and EVM authorization window helpers in `@qorechain/evm`, four `create-qorechain-dapp` templates (Foundry, Hardhat 3, viem with wagmi, and a QoreChain Native token), EVM quickstarts and a page on how the QoreChain EVM differs from Ethereum.

It is **live and included in SDK 0.17.1** (since 0.12.0): there is no separate package. Install the packages in the [SDK table](#group-sdk) (`@qorechain/evm` 0.17.1 for the chain definitions and window helpers, `create-qorechain-dapp` 0.17.1 for the templates). The kit content first appeared as 0.11.0 on npm (29 October 2026); 0.12.0 supersedes it.

### Rollup Development Kit (RDK) {#group-rdk}

Guides: [Rollups overview](/rollups/overview), [Deploying a rollup](/rollups/deploying-a-rollup), [Rollup Development Kit architecture](/architecture/rollup-development-kit). Source: [qorechain/qorechain-rdk](https://github.com/qorechain/qorechain-rdk).

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/rdk`](https://www.npmjs.com/package/@qorechain/rdk) | TypeScript | 0.10.0 | `npm install @qorechain/rdk` | Published. Signs hybrid when you pass a `pqcKeypair`; reads need no key |
| [`@qorechain/rdk-cli`](https://www.npmjs.com/package/@qorechain/rdk-cli) | TypeScript (CLI `qorollup`) | 0.10.0 | `npm install -g @qorechain/rdk-cli` | Published. Since 0.6.2 it launches through the npm bin link (0.6.1 and earlier printed nothing). Since 0.7.1 its transaction commands sign hybrid when they resolve your post-quantum key (0.7.0 and earlier signed classical only, which the networks refused) |
| [`create-qorechain-rollup`](https://www.npmjs.com/package/create-qorechain-rollup) | TypeScript (CLI) | 0.10.0 | `npx create-qorechain-rollup my-rollup` | Published |
| [`qorechain-rdk`](https://pypi.org/project/qorechain-rdk/) | Python (3.10+, imports `qorrdk`) | 0.10.0 | `pip install qorechain-rdk` | Published. Reads work; from 0.8.0 transactions sign hybrid when you pass a post-quantum keypair (earlier versions signed classical only) |
| [`qorechain-rdk`](https://crates.io/crates/qorechain-rdk) | Rust | 0.10.0 | `cargo add qorechain-rdk` | Published. Reads work; from 0.8.0 transactions sign hybrid when you pass a post-quantum keypair (earlier versions signed classical only) |
| [`github.com/qorechain/qorechain-rdk/packages/go`](https://pkg.go.dev/github.com/qorechain/qorechain-rdk/packages/go) | Go | v0.10.0 | `go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0` | Published. Reads work; from 0.8.0 transactions sign hybrid when you pass a post-quantum keypair (earlier versions signed classical only) |
| [`io.github.qorechain:qorechain-rdk`](https://central.sonatype.com/artifact/io.github.qorechain/qorechain-rdk) | Java (Java 21+) | 0.9.1 (0.10.0 comes in early January) | `implementation("io.github.qorechain:qorechain-rdk:0.9.1")` | Published. Reads work; from 0.8.0 transactions sign hybrid when you pass a post-quantum keypair (earlier versions signed classical only, and needed Java 17) |

### Post-quantum primitives (`qorechain-pqc`) {#group-pqc}

Guide: [Post-Quantum Signing](/developer-guide/post-quantum-signing). Source: [qorechain/qorechain-pqc](https://github.com/qorechain/qorechain-pqc). ML-DSA signing is deterministic by default in all bindings; hedged signing is an explicit opt-in.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/pqc`](https://www.npmjs.com/package/@qorechain/pqc) | TypeScript | 0.2.6 | `npm install @qorechain/pqc` | Published |
| [`qorechain-pqc`](https://pypi.org/project/qorechain-pqc/) | Python (3.9+) | 0.2.6 | `pip install qorechain-pqc` | Published. Needs liboqs; the first import builds it if missing (git, CMake and a C compiler) |
| [`qorechain-pqc`](https://crates.io/crates/qorechain-pqc) | Rust | 0.2.6 | `cargo add qorechain-pqc` | Published |
| [`github.com/qorechain/qorechain-pqc/go`](https://pkg.go.dev/github.com/qorechain/qorechain-pqc/go) | Go | v0.2.6 | `go get github.com/qorechain/qorechain-pqc/go` | Published |
| [`io.github.qorechain:qorechain-pqc`](https://central.sonatype.com/artifact/io.github.qorechain/qorechain-pqc) | Java | 0.2.5 | `implementation("io.github.qorechain:qorechain-pqc:0.2.5")` | Published |
| C library | C | 0.2.6 | build `c/` from the repository (needs liboqs and OpenSSL) | Source only, no package registry |

### Wallet adapter {#group-wallet-adapter}

Page: [Wallet adapter](/developer-tools/wallet-adapter). Source: [qorechain/qorechain-wallet-adapter](https://github.com/qorechain/qorechain-wallet-adapter).

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/wallet-adapter`](https://www.npmjs.com/package/@qorechain/wallet-adapter) | TypeScript (ES module, plain JavaScript with typings) | 0.6.4 | `npm install @qorechain/wallet-adapter @cosmjs/stargate @cosmjs/proto-signing` | Published. No tested quickstart |

### Chain bridge {#group-chain-bridge}

Page: [Chain bridge and handles](/developer-tools/chain-bridge).

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/chain-bridge`](https://www.npmjs.com/package/@qorechain/chain-bridge) | TypeScript (Node.js server) | 0.2.5 | `npm install @qorechain/chain-bridge` | Published. No tested quickstart. The registry lists no source repository |

### Handles {#group-handles}

Page: [Chain bridge and handles](/developer-tools/chain-bridge#handles).

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/handles`](https://www.npmjs.com/package/@qorechain/handles) | TypeScript | 0.1.0 | `npm install @qorechain/handles` | Published. Verifies a handle resolution against a pinned registry key. It does not pin addresses itself: the caller supplies the pin store and decides when to pin. No tested quickstart. The registry lists no source repository |

### QoreX integrations {#group-qorex}

Guide: [QoreX, for developers](/qorex/overview#developers). Source: [qorechain/qorex-integrations](https://github.com/qorechain/qorex-integrations). All six were published on 27 October 2026.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/qorex-types`](https://www.npmjs.com/package/@qorechain/qorex-types) | TypeScript | 0.1.0 | `npm install @qorechain/qorex-types` | Published. Finds QoreX (EIP-6963 and the native provider) |
| [`@qorechain/qorex-rainbowkit`](https://www.npmjs.com/package/@qorechain/qorex-rainbowkit) | TypeScript | 0.1.0 | `npm install @qorechain/qorex-rainbowkit @rainbow-me/rainbowkit wagmi viem @tanstack/react-query` | Published |
| [`@qorechain/qorex-interchain-kit`](https://www.npmjs.com/package/@qorechain/qorex-interchain-kit) | TypeScript (React) | 0.1.0 | `npm install @qorechain/qorex-interchain-kit @interchain-kit/core @interchain-kit/react` | Published |
| [`@qorechain/qorex-cosmos-kit`](https://www.npmjs.com/package/@qorechain/qorex-cosmos-kit) | TypeScript (React) | 0.1.0 | `npm install @qorechain/qorex-cosmos-kit @cosmos-kit/core @cosmos-kit/react` | Published. With `@cosmos-kit/react` 2.24 pass `throwErrors={false}`; the README snippet omits it |
| [`@qorechain/qorex-wallet-mock`](https://www.npmjs.com/package/@qorechain/qorex-wallet-mock) | TypeScript | 0.1.0 | `npm install -D @qorechain/qorex-wallet-mock` | Published. A test wallet that signs for real on testnet |
| [`@qorechain/qorex-synpress`](https://www.npmjs.com/package/@qorechain/qorex-synpress) | TypeScript | 0.1.0 | `npm install -D @qorechain/qorex-synpress @playwright/test` | Published. Playwright fixtures; extension mode throws today |

### Connect (deprecated) {#group-connect}

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/connect`](https://www.npmjs.com/package/@qorechain/connect) | TypeScript | 0.2.1 | none | **Deprecated and no longer maintained.** Do not use it for new work. Replace it as in the table below |

:::caution @qorechain/connect is deprecated
`@qorechain/connect` is marked deprecated on npm. Its peer range is `@qorechain/wallet-adapter` `^0.2.1`, which does not include 0.6.x, and it does not open an [EVM authorization window](/sdk/guides/evm#evm-window), so an EVM send through it is refused until the account has a registered key and an open window. The repository listed in its registry metadata is not publicly reachable.
:::

| Need | Use instead |
|---|---|
| Detect QoreX (EVM, native, Solana) | `@qorechain/qorex-types` |
| EVM dApps with RainbowKit and wagmi | `@qorechain/qorex-rainbowkit` |
| Cosmos dApps | `@qorechain/qorex-interchain-kit` (or `@qorechain/qorex-cosmos-kit`) |
| Hybrid signing in your own wallet or backend | `@qorechain/qoresign` |

### QORel, the IBC relayer {#group-qorel}

| Package | Where | Version | Install | Status |
|---|---|---|---|---|
| QORel (`qorel`) | GitHub release `qorel-v0.1.2`, Homebrew, container `ghcr.io/qorechain/qorel` | 0.1.2 | `brew install qorechain/tap/qorel` | Published as a pre-release. IBC v1 only; testnet only. See [QORel](/qorel/overview) |

### MCP server and CLI {#group-mcp}

Pages: [QoreChain MCP server](/developer-tools/mcp), [QoreChain CLI](/developer-tools/qore-cli). Source: [qorechain/qorechain-mcp](https://github.com/qorechain/qorechain-mcp) (public). Both read the chain and neither signs, holds keys or broadcasts. Published on 27 October 2026.

| Package | Language | Version | Install | Status |
|---|---|---|---|---|
| [`@qorechain/mcp`](https://www.npmjs.com/package/@qorechain/mcp) | TypeScript (Node.js server, bin `qorechain-mcp`) | 0.1.2 | `npx -y @qorechain/mcp` | Published. stdio and Streamable HTTP. A hosted endpoint, `https://mcp.qorechain.io/mcp`, needs an API key, requested from your dashboard |
| [`qorechain-mcp`](https://pypi.org/project/qorechain-mcp/) | Python (3.10+) | 0.1.2 | `pip install qorechain-mcp` (or `uvx qorechain-mcp`) | Published. Same tools as the npm package; stdio only |
| [`@qorechain/qore-cli`](https://www.npmjs.com/package/@qorechain/qore-cli) | TypeScript (CLI `qore`) | 0.1.2 | `npm install -g @qorechain/qore-cli` | Published. `--json` output identical to the MCP tool output |

### Not yet available {#planned}

Every package listed above is published. What is not available yet:

| Item | Status |
|---|---|
| Asset Kit native modules (`x/asset`, `x/identity`, `x/compliance`, `x/settlement`, `x/attest`) | A proposal; they exist on no network and no upgrade adding them is scheduled |
| QoreX synpress extension mode | Throws today (see the QoreX integrations table) |

## How to get live versions {#live-versions}

The tables are a snapshot. To read the current version of a package yourself:

| Registry | Request | Field |
|---|---|---|
| npm | `https://registry.npmjs.org/<name>/latest` | `version` |
| PyPI | `https://pypi.org/pypi/<name>/json` | `info.version` |
| crates.io | `https://crates.io/api/v1/crates/<name>` (send a `User-Agent` header or the request is refused) | `crate.max_stable_version` |
| Go | `https://proxy.golang.org/<module>/@latest` | `Version` (remove the leading `v`) |
| Maven Central | `https://repo1.maven.org/maven2/<group path>/<artifact>/maven-metadata.xml` | `<release>` |
| Swift | `https://api.github.com/repos/qorechain/qoresign/releases/latest` | `tag_name` (remove the leading `v`); unauthenticated GitHub calls are limited to 60 per hour per address |

For a scoped npm name keep the `@`, for example `https://registry.npmjs.org/@qorechain/sdk/latest`. A 404 means the package is not published. The Go proxy can answer `@latest` from a cache for a short while after a release, so pin the version in the command when you need a specific one (the RDK Go install above does). Each package page on its registry also shows the version and the release history.

## Limits and known issues {#limits}

- **Two live networks, two chain versions.** Mainnet runs v3.3.0 (since 22 December 2026) and the testnet v3.3.0 (since 8 December 2026). A feature that exists only on testnet (the EVM PQC precompiles, for example) is marked on its own page.
- **Not live yet:** the Asset Kit native modules (a proposal that is not scheduled), SVM transactions on mainnet (the lane is open on the testnet), and the EVM precompiles on mainnet (they are active on testnet only; see the [SDK overview](/sdk/overview) for the lane-by-lane list).
- **QoreSeal registry and the PQ light client.** Encrypting to an address read from the chain needs the KEM key registry, live on testnet, and its read route answers on mainnet since v3.2.5 (checked again on 4 November 2026: no key had been published on mainnet). The PQ light client does not connect to either network; no chain support for its checkpoints is scheduled.
- **Kotlin 2.3 or later.** The QoreSign and QoreSeal Kotlin and Android artifacts need the Kotlin 2.3 or later compiler; Kotlin 2.1 fails to compile against them.
- **Python wheels.** The QoreSign and QoreSeal Python packages have wheels for macOS, Linux and Windows (x86_64); other platforms build from the source distribution, which needs Rust.
- **Examples not run:** of the 45 quickstart entries in the manifest, 43 ran and passed (27 to 29 October 2026). The two Android examples (QoreSign and QoreSeal) share their code with the JVM artifacts' examples and were not run on a device. The wallet adapter, chain bridge, handles, MCP server and CLI have no quickstart entry, so their examples in this manual come from the package typings and source and were not run end to end.
- **`@qorechain/rdk-cli` before 0.6.2** printed nothing when started through the npm bin link, and its `--version` printed 0.4.1. **`@qorechain/rdk` before 0.7.0** built withdrawal proofs that never verified on chain. Use 0.10.0 (Java: 0.9.1 until early January).
- **cosmjs version conflict.** `@qorechain/wallet-adapter` and `@qorechain/chain-bridge` use cosmjs 0.32; the SDK uses cosmjs 0.39. Installing the adapter next to the SDK in one project makes npm report `ERESOLVE`. Keep them in separate projects or pass `--legacy-peer-deps`.
- **Nested SDK copy in older RDK releases.** `@qorechain/rdk` 0.6.2 and earlier depend on `@qorechain/sdk` `^0.9.0`, so an app on SDK 0.10.0 got a second, nested SDK 0.9.x copy. From 0.7.0 the kit depends on `@qorechain/sdk` `^0.10.0` and shares one copy. **`@qorechain/rdk` 0.8.0 to 0.10.0 still depend on `@qorechain/sdk` `^0.10.0`**, so an app on SDK 0.12.0 or later that installs one also gets a nested SDK 0.10.x (and `@qorechain/evm` 0.8.x); a caret range on a 0.x version does not take newer minors (0.9.1 package metadata read on 11 December 2026).
- **Classical-only RDK clients before 0.8.0.** The Python, Rust, Go and Java RDK clients before 0.8.0 sign classical only, which the native lane refuses on both networks (and `qorollup` did so before 0.7.1); upgrade to 0.8.0 or later, which sign hybrid in all five languages when given a post-quantum keypair.
- **Packages without a public source repository.** `@qorechain/chain-bridge` and `@qorechain/handles` list no source repository in their registry metadata. You can read the published package contents on npm.
- **Python `qorechain-pqc`** has no seeded key generation in 0.2.6, and it needs liboqs.
