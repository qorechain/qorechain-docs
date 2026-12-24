---
slug: /appendix/networks
title: Networks
sidebar_label: Networks
sidebar_position: 4
---

# Networks

A consolidated reference for the QoreChain networks — chain identifiers, EVM chain IDs, token denomination, address prefixes, public endpoints, and standard service ports.

## Networks at a glance

| | Mainnet | Testnet |
|---|---|---|
| **Status** | Live | Active testnet |
| **Cosmos chain ID** | `qorechain-vladi` | `qorechain-diana` |
| **EVM chain ID (EIP-155)** | **9801** (hex `0x2649`) | **9800** (hex `0x2648`) |
| **Live since** | First public launch 7 June 2026. The chain was later restarted: block 1 of the current chain is dated 29 June 2026, 17:03 UTC | 1 July 2026 (continuous since; no reset) |
| **Chain version** | v3.3.0 (applied at height 4,881,500, 22 December 2026, governance proposal 22). v3.2.10 was applied at height 4,653,500 on 9 December 2026 (expedited governance proposal 21), v3.2.9 was applied at height 4,420,000 on 26 November 2026 (proposal 18), v3.2.8 at height 4,273,000 on 18 November 2026 (proposal 17), v3.2.7 at height 4,164,600 on 12 November 2026 (proposal 16), v3.2.6 at height 4,020,000 on 4 November 2026 (proposal 15), v3.2.5 at height 3,906,833 on 29 October 2026, v3.2.4 at height 3,742,566 on 23 October 2026 and v3.2.3 at height 3,662,051 on 20 October 2026 | v3.3.0 (applied at height 11,529,500, 8 December 2026, by expedited testnet governance proposal 73; the testnet took it first, mainnet followed on 22 December 2026). v3.2.10 was applied at height 10,654,800 on 24 November 2026 (proposal 43), v3.2.9 at height 10,424,000 on 20 November 2026 (proposal 39), v3.2.8 at height 9,929,500 on 12 November 2026, v3.2.7 at height 9,594,600 on 6 November, v3.2.6 at height 8,970,638 on 27 October, v3.2.5 at 8,890,800 on 26 October and v3.2.4 at 8,337,253 on 19 October |
| **Block time (measured average)** | about 4.8 s | about 1.5 s |
| **Validator block signatures** | Ed25519, and ML-DSA-65 beside it from block 4,924,700 (24 December 2026); mandatory from that block | Ed25519, and from block 11,572,700 (9 December 2026) a mandatory ML-DSA-65 signature beside it |
| **Release manifest** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **Framework** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **Minimum gas price** | `0.1uqor` | `0.1uqor` |
| **Test tokens** | None | Fest tokens fUSD, fETH and fBTC (no value; see [Faucet](/dashboard/faucet#fest-tokens)) |
| **Connection guide** | [Connecting to Mainnet](/getting-started/connecting-to-mainnet) | [Connecting to Testnet](/getting-started/connecting-to-testnet) |

Both manifests are the source of truth for the release a fresh node should run. Both networks take coordinated upgrades through governance, so each manifest carries the `upgradeHeight` of its current release and a `minCompatible` version. A new node needs v3.3.0 on both networks, with the bundle named in each network's own manifest. Read on 22 December 2026, the mainnet manifest had `version` 3.3.0, `minCompatible` 3.2.10, `upgradeHeight` 4881500 and the bundle `qorechaind-v3.3.0-linux-amd64.tar.gz` (109,615,585 bytes, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`); the testnet manifest (also read on 22 December 2026) had `version` and `minCompatible` 3.3.0, `upgradeHeight` 11529500 and the bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109,289,458 bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). The testnet takes each release first, so a node joining either network must keep following its own manifest. A node still on v3.2.10 halted at mainnet height 4,881,500 with `UPGRADE "v3.3.0" NEEDED`. Earlier readings: on 11 December 2026 the mainnet manifest had `version` 3.2.10, `minCompatible` 3.2.9, `upgradeHeight` 4653500 and the bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111,889,348 bytes, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`); on 29 November 2026 the mainnet manifest named `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111,751,202 bytes, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000) and the testnet manifest `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111,890,694 bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800); on 19 November 2026 the mainnet manifest named the bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107,091,599 bytes, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000); on 12 November 2026 it had named `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 bytes, `upgradeHeight` 4164600), the same bundle the testnet manifest named on 7 November 2026, while the testnet ran v3.2.7. Read the current bundle name and checksum from the manifest, and see [Connecting to Testnet](/getting-started/connecting-to-testnet). Never copy a binary between the networks.

## Public endpoints {#public-endpoints}

All public endpoints are served over HTTPS.

| Service | Mainnet | Testnet |
|---|---|---|
| Consensus RPC | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| Consensus WebSocket | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| Cosmos REST (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| EVM WebSocket | — | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (Solana-compatible) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| Block explorer | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (toggle to Testnet) |
| Downloads (binary / genesis / snapshot) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
The public mainnet SVM endpoint is **read-only**. For SVM transactions on the testnet, see [SVM on the Testnet](/developer-guide/svm-testnet-v329). For heavy or production workloads, run your own node — see [Running a Node](/developer-guide/running-a-node). There is no public native gRPC endpoint (the REST hosts answer gRPC-web; see [REST / gRPC Endpoints](/api-reference/rest-grpc-endpoints)) and no public mainnet EVM WebSocket. On the public EVM endpoints, `eth_getLogs` accepts at most 10,000 blocks per query and `txpool_content` is disabled (a self-hosted node serves the full namespace); see [eth_ Namespace](/api-reference/json-rpc-eth_-namespace).
:::

### History on the public consensus RPC {#rpc-history}

The public consensus RPC nodes keep a bounded history, and their block and transaction index starts where the serving node last began indexing (for a node rebuilt by state sync, the state-sync height), not at block 1. `/status` reports `earliest_block_height`, and `/block` below it answers with an explicit "not available" error. `/block_search` and `/tx_search` do not: a query for heights below the index start returns `total_count` `0` with no error. An empty search result from a public RPC therefore does not prove that nothing happened at those heights. On the testnet the index currently starts several million blocks after genesis. For complete history, query an archive node you run yourself (with `pruning = "nothing"` and the transaction indexer on from genesis) or use the block explorer.

:::tip
If a script gets `403 Forbidden` from a public endpoint, set an explicit `User-Agent` header (Python's default `urllib` agent is blocked; `requests`, `curl`, Node and Go clients work as-is).
:::

:::caution SVM transaction lane closed on mainnet, open on the testnet
On `qorechain-vladi` the SVM execution lane is **closed** (`GET /qorechain/svm/v1/params` showed `enabled` `false` on 29 November 2026). This includes submission through your own node, so use the Cosmos or EVM interfaces there. On `qorechain-diana` the lane is **open** (`enabled` `true`). See [SVM Development](/developer-guide/svm-development) and [SVM on the Testnet](/developer-guide/svm-testnet-v329).
:::

## Limits on the public endpoints {#public-limits}

The public hosts are shared, so they carry limits. Work within them, or run your own node (see [Running a Node](/developer-guide/running-a-node)) for heavier use.

- **Request rate.** The testnet hosts accept 1,200 requests per 60 seconds from one IP address; above that the address is blocked for 60 seconds.
- **SVM JSON-RPC.** `getSignaturesForAddress` returns at most 1,000 entries per call, a batch holds at most 100 requests, and a request body is at most 1 MB.
- **EVM filters.** A client can hold at most 16 filters. The limit is counted per user on both networks (on mainnet since the v3.2.8 upgrade of 18 November 2026).
- **EVM execution over JSON-RPC.** To call a contract without sending a transaction, or to estimate gas, use `eth_call` and `eth_estimateGas` on the EVM JSON-RPC host (`evm.qore.host`, `evm-testnet.qore.host`). The REST routes under `/cosmos/evm/vm/v1/` for `eth_call`, `estimate_gas` and tracing, and their gRPC-web forms, are not available on the public endpoints and answer 403. The debug and trace APIs are not offered on the public endpoints either: run your own node for them. Cosmos transaction simulation (`/cosmos/tx/v1beta1/simulate`) stays available, so wallets that estimate gas by simulation, Keplr included, keep working.

## Token and addresses

| Item | Value |
|---|---|
| **Display denom** | QOR |
| **Base denom** | uqor (1 QOR = 10⁶ uqor) |
| **Decimals by interface** | Cosmos **6** (`uqor`) · EVM **18** (wei-style; 1 uqor = 10¹² wei) · SVM **9** (lamports; 1 uqor = 1,000 lamports) |
| **HD coin type (BIP-44)** | `118` |
| **Bech32 account prefix** | `qor` (e.g. `qor1...`) |
| **Bech32 validator prefix** | `qorvaloper` (e.g. `qorvaloper1...`) |

The three interfaces expose **one unified native-QOR balance**: the same key controls the same funds under its `qor1...` (Cosmos), `0x...` (EVM), and base58 (SVM) address forms.

## Standard ports

These are the standard service ports exposed by a QoreChain node you run yourself.

| Service | Port |
|---|---|
| Cosmos RPC | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| EVM JSON-RPC | 8545 |
| EVM JSON-RPC (WebSocket) | 8546 |
| SVM (Solana-compatible) JSON-RPC | 8899 |
| Prometheus metrics | 26660 |

## Endpoints and access

- For node connection, peers, genesis, and snapshots, follow [Connecting to Mainnet](/getting-started/connecting-to-mainnet) or [Connecting to Testnet](/getting-started/connecting-to-testnet).
- For programmatic access from an application, use the [QoreChain SDK](/sdk/overview), which resolves network configuration for you.
- The public **block explorer** is at [explore.qore.network](https://explore.qore.network); the Dashboard at [dashboard.qorechain.io](https://dashboard.qorechain.io) includes its own explorer view, and the testnet **Faucet** is reachable there (see [Dashboard Faucet](/dashboard/faucet)).
- These docs are published at [docs.qorechain.io](https://docs.qorechain.io).

## Add to MetaMask

To add a QoreChain network to an EVM wallet such as MetaMask, use the EVM chain IDs above — **9801** for mainnet with `https://evm.qore.host`, and **9800** for testnet with `https://evm-testnet.qore.host` — with `https://explore.qore.network` as the block-explorer URL. See [Wallet Setup](/getting-started/wallet-setup) for the step-by-step walkthrough.

## Related

* [Connecting to Mainnet](/getting-started/connecting-to-mainnet) — join the live `qorechain-vladi` network.
* [Connecting to Testnet](/getting-started/connecting-to-testnet) — join the Diana testnet.
* [Exchange & Integrator Guide](/developer-guide/exchange-integration) — deposits, withdrawals, and node operations for integrators.
* [Chain Parameters](/appendix/chain-parameters) — canonical chain configuration.
* [SDK Overview](/sdk/overview) — resolve network configuration from code.
