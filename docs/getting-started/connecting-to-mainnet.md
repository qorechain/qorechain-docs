---
slug: /getting-started/connecting-to-mainnet
title: Connecting to Mainnet
sidebar_label: Connecting to Mainnet
sidebar_position: 3
---

# Connecting to Mainnet

Join the live QoreChain Vladi mainnet by configuring your node with the official genesis file, peers, and network settings.

:::note
This page covers the **`qorechain-vladi`** mainnet (EVM chain ID **9801**, hex `0x2649`), first launched 7 June 2026; first block of the current chain 29 June 2026. It runs release **v3.3.0** on Cosmos SDK v0.53 since **22 December 2026** (applied at height **4,881,500**, block time 09:50:19 UTC, by governance proposal 22; v3.2.10 ran from 9 December 2026, applied at height 4,653,500 by expedited governance proposal 21, and v3.2.9 from 26 November 2026 at height 4,420,000). For the **`qorechain-diana`** testnet (EVM chain ID **9800**), see [Connecting to Testnet](/getting-started/connecting-to-testnet) and rehearse your setup there before going live.
:::

## Public Endpoints

If you only need to **query the chain or broadcast transactions**, you do not need your own node — the public endpoints are:

| Service | URL |
|---|---|
| Consensus RPC | `https://rpc.qore.host` (WebSocket: `wss://rpc.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` (chain ID `9801`) |
| SVM JSON-RPC (read-only) | `https://svm.qore.host` |
| Block explorer | [explore.qore.network](https://explore.qore.network) |

For heavy or production workloads (exchanges, indexers), run your own node as described below.

The public hosts are shared and carry limits (request rate, SVM RPC sizes, EVM filters); `eth_call` and gas estimation go through the EVM JSON-RPC host. See [Limits on the public endpoints](/appendix/networks#public-limits).

---

## Install

Install the `qorechaind` binary either from the official prebuilt bundle or by building from source.

### Prebuilt binary bundle (linux/amd64)

The canonical source of truth for the current binary is the **mainnet manifest**, a JSON file refreshed live at `https://download.qore.host/mainnet/latest.json`. It carries the current binary URL and SHA-256, the current genesis URL/SHA-256/size, the current peers and seeds, the P2P port, a state-sync trust point, and the minimum compatible chain version. Fetch it and use its values rather than hardcoding a binary version or checksum in your install scripts — those go stale as soon as a new release ships:

```bash
curl -s https://download.qore.host/mainnet/latest.json -o latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib
```

Before you start or swap a node, check the extracted release with `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs`, run as the node's user. On an upgrade, replace `qorechaind` and the whole `lib/` folder; state is kept.

The bundle contains `qorechaind` plus its required shared libraries (`libqorepqc.so`, `libqoresvm.so`, `libwasmvm.x86_64.so` and, from v3.2.8, `libwasmvmqore_v1.x86_64.so`). Copy the whole `lib/` directory, not individual files.

:::caution Keep your node current
Full nodes must track the network's live release, so always install the binary the manifest points to and don't pin an old one. A node that joins now needs **v3.3.0**. The current manifest (read 22 December 2026) is **v3.3.0** with `minCompatible` **3.2.10** and `upgradeHeight` **4,881,500**: mainnet applied v3.3.0 there on 22 December 2026 through governance proposal 22 (block time 09:50:19 UTC), and a node still on v3.2.10 halted at that height with `UPGRADE "v3.3.0" NEEDED` until it was restarted on the new binary. The bundle is `qorechaind-v3.3.0-linux-amd64.tar.gz` (109,615,585 bytes, SHA-256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`). Copy the whole `lib/` folder of the bundle, not file by file. For an earlier upgrade: a node still on v3.2.7 that missed v3.2.8 halts at height 4,273,000 with `UPGRADE "v3.2.8" NEEDED`, and a node syncing through that height installs the v3.2.8 bundle (with its whole `lib/` folder) and restarts (state is kept). Earlier governance upgrades on mainnet were **v3.1.94** at height 2,122,074 (the emission cap), **v3.2.0** at height 2,981,742 (the EVM authorisation window and the v2 hybrid-signature bytes), **v3.2.2** at height 3,556,788 (16 October 2026, proposal 7), **v3.2.3** at height 3,662,051 (20 October 2026, proposal 11), **v3.2.4** at height 3,742,566 (23 October 2026, proposal 13), **v3.2.5** at height 3,906,833 (29 October 2026, proposal 14), **v3.2.6** at height 4,020,000 (4 November 2026, proposal 15), **v3.2.7** at height 4,164,600 (12 November 2026, proposal 16), **v3.2.8** at height 4,273,000 (18 November 2026, proposal 17), **v3.2.9** at height 4,420,000 (26 November 2026, proposal 18), **v3.2.10** at height 4,653,500 (9 December 2026, proposal 21) and **v3.3.0** at height 4,881,500 (22 December 2026, proposal 22). v3.2.1 was a node-local release with no height. Transaction signing was unchanged in v3.2.6; v3.2.7 adds the textual sign mode as an additional option. A node that joins fresh needs the v3.3.0 binary the manifest names; prefer state sync (below) over replaying from genesis. The published chain-data snapshot predates all of these upgrade heights, so a node restored from it has to replay them.

Set `evm-chain-id = 9801` in `app.toml` (a different value is logged as an error) and keep the system clock NTP-synchronised: a node stops when its clock is more than 60 seconds out. Always check the manifest's `"version"` and `"minCompatible"` fields before trusting `binary.url` — the manifest is promoted deliberately (testnet first, mainnet after a soak period). Signing format, addresses, decimals, memos and fees did not change in v3.2.3 or v3.2.4.

The testnet (`qorechain-diana`) also runs v3.3.0 (the testnet applied v3.2.9 on 20 November 2026, v3.2.10 on 24 November 2026 and v3.3.0 on 8 December 2026; mainnet applied v3.2.10 on 9 December 2026 and v3.3.0 on 22 December 2026). Never copy a binary between the two networks: always follow the manifest of the network you run.
:::

When a coordinated upgrade is scheduled, the proposal text names the height and tells you to stay on the previous release until then: the node halts at that height and you restart it on the new binary. Read the `status` of the proposal (`curl -s https://api.qore.host/cosmos/gov/v1/proposals/<id>`) and the `version` and `upgradeHeight` fields of the [mainnet manifest](https://download.qore.host/mainnet/latest.json) before you swap any binary, and never install an upgrade binary before its height: a node that carries it early halts too. On 12 November 2026 no upgrade plan was set (`curl -s https://api.qore.host/cosmos/upgrade/v1beta1/current_plan` returned `"plan": null`). The last upgrade, governance proposal 22, applied **v3.3.0** at height **4,881,500** on 22 December 2026 (the one before, expedited proposal 21, applied v3.2.10 at height 4,653,500 on 9 December 2026); the manifest above is the source of truth for what a fresh node installs.

### Build from source (development only)

```bash
git clone https://github.com/qorechain/qorechain-core.git
cd qorechain-core
CGO_ENABLED=1 go build -o qorechaind ./cmd/qorechaind/
```

This builds the community binary with stub keepers and no post-quantum signer, which cannot reproduce the networks' consensus state or create hybrid-signed transactions. To run a node on mainnet, install the release binary above. See [Building from Source](/developer-guide/building-from-source) for the full prerequisites (Go 1.26+, CGO, native libraries).

### Initialize the node

```bash
qorechaind init my-node --chain-id qorechain-vladi
```

This creates the default configuration and data directories under `~/.qorechaind/`.

---

## Download Genesis

Replace your local genesis file with the official mainnet genesis, using the URL and SHA-256 from the manifest fetched above:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

The same file is also served live by the chain itself — you can cross-verify the download against it:

```bash
curl -s https://rpc.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

This file defines the initial state of the Vladi mainnet, including the genesis validator set, token allocations (TGE at genesis), and module parameters.

---

## Configure Peers

Edit your node configuration to connect to the public mainnet sentry nodes. Read the current peer and seed lists from the manifest rather than hardcoding node IDs and hosts — these rotate:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Open `~/.qorechaind/config/config.toml` and set the `persistent_peers` (and `seeds`) fields to those values:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Also set the minimum gas price in `~/.qorechaind/config/app.toml` (the network fee floor is **0.1uqor**):

```toml
minimum-gas-prices = "0.1uqor"
```

### Recommended Settings

A full node does not choose the block time — validators do (mainnet currently produces a block about every 4.8 seconds). Leave the consensus timeouts at their defaults unless you operate a validator and have been given values by the validator group. A useful mempool setting for a public RPC node, in `config.toml`:

```toml
[mempool]
size = 5000
```

---

## Fast Bootstrap (Snapshot or State Sync)

Syncing from genesis can take a long time. The manifest's `stateSync` field carries a trust height/hash pair refreshed hourly — use it to configure state sync rather than looking up a height manually:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

A new node also needs `trust_pq_hash` in `[statesync]`, because mainnet has post-quantum block signatures from block 4,924,700. The manifest does not carry it, and the trust height must be 4,924,700 or later: see [Running a Node](/developer-guide/running-a-node#fast-bootstrap).

Then set the `[statesync]` section of `config.toml` with those values — see [Running a Node](/developer-guide/running-a-node) for the full workflow, including a manual RPC-based fallback if you need to derive a trust point yourself.

A chain-data snapshot is also listed in the manifest (`snapshot.url`, `snapshot.sha256`, `snapshot.height`). Read the values from the manifest rather than hardcoding a filename or height, since a new snapshot supersedes the old one. The snapshot is large (tens of gigabytes) and, as published in October 2026, was taken at height 1,966,629 (21 August 2026) — before every upgrade height listed above — so a node restored from it has to replay those upgrades; state sync is usually faster and avoids that:

```bash
SNAPSHOT_URL=$(jq -r .snapshot.url latest.json)
SNAPSHOT_SHA256=$(jq -r .snapshot.sha256 latest.json)

curl -fsSL "$SNAPSHOT_URL" -o snapshot.tar.gz
echo "${SNAPSHOT_SHA256}  snapshot.tar.gz" | sha256sum -c -

tar xzf snapshot.tar.gz -C ~/.qorechaind/
```

---

## Start Node

Launch your node to begin syncing with the network:

```bash
qorechaind start --minimum-gas-prices=0.1uqor
```

The node connects to peers and begins downloading blocks (from genesis, or from the snapshot height if you restored one).

---

## Check Sync Status

Verify that your node is catching up to the latest block:

```bash
curl localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — The node is still syncing. Wait for it to catch up.
* `false` — The node is fully synced and processing new blocks.

You can also check the latest block height:

```bash
curl localhost:26657/status | jq '.result.sync_info.latest_block_height'
```

Confirm you are on the right network — the `network` field should report `qorechain-vladi`:

```bash
curl localhost:26657/status | jq '.result.node_info.network'
```

---

## Monitoring

QoreChain exposes several endpoints for monitoring node health and performance.

### Prometheus Metrics

Raw metrics are available at:

```
http://localhost:26660/metrics
```

These metrics can be scraped by any Prometheus-compatible collector.

### Grafana Dashboards

If running via Docker Compose, Grafana is available at:

```
http://localhost:3001
```

On first login, set your own credentials when prompted — do not leave the defaults in place. Pre-configured dashboards display block production, transaction throughput, peer connections, and resource usage.

### REST Health Check

The REST API provides a quick status endpoint:

```
http://localhost:1317
```

---

## Ports Reference

| Port    | Protocol  | Description                                              |
| ------- | --------- | ------------------------------------------------------- |
| `26657` | TCP       | RPC — query and broadcast transactions                  |
| `26656` | TCP       | P2P — peer-to-peer network communication                |
| `1317`  | HTTP      | REST API — query chain state via HTTP                   |
| `9090`  | gRPC      | gRPC API — programmatic chain access                    |
| `8545`  | HTTP      | EVM JSON-RPC — Ethereum-compatible RPC (chain ID `9801`) |
| `8546`  | WebSocket | EVM WebSocket — real-time EVM event subscriptions       |
| `8899`  | HTTP      | SVM RPC: Solana-compatible RPC (reads only; the SVM transaction lane is closed on mainnet) |
| `26660` | HTTP      | Prometheus metrics endpoint                             |

---

## Network Facts

| Field             | Value                                  |
| ----------------- | -------------------------------------- |
| Chain ID          | `qorechain-vladi`                      |
| EVM chain ID      | `9801` (hex `0x2649`)                  |
| Chain version     | v3.3.0 (applied at height 4,881,500 on 22 December 2026) |
| Live since        | First launched 7 June 2026; first block of the current chain 29 June 2026 |
| Block time        | about 4.8 seconds (measured average)   |
| Token             | QOR (`uqor`, 10^6 micro-units = 1 QOR) |
| Minimum gas price | `0.1uqor`                              |
| Account prefix    | `qor`                                  |
| Validator prefix  | `qorvaloper`                           |
| SDK               | Cosmos SDK v0.53                       |

---

## Next Steps

* [Running a Node](/developer-guide/running-a-node) — Operate a full/RPC node for exchanges and integrators
* [Exchange & Integrator Guide](/developer-guide/exchange-integration) — Deposits, withdrawals, and monitoring
* [Running a Validator](/developer-guide/running-a-validator) — Create and operate a validator
* [Wallet Setup](/getting-started/wallet-setup) — Configure a wallet for mainnet
* [Your First Transaction](/getting-started/first-transaction) — Send your first QOR transfer
* [Connecting to Testnet](/getting-started/connecting-to-testnet) — Join the Diana testnet for free testing
* [Networks](/appendix/networks) — Chain IDs, ports, and the full networks reference
