---
slug: /getting-started/connecting-to-testnet
title: Connecting to Testnet
sidebar_label: Connecting to Testnet
sidebar_position: 4
---

# Connecting to Testnet

Join the live QoreChain Diana testnet by configuring your node with the correct genesis file, peers, and network settings.

:::note
This page covers the **`qorechain-diana`** testnet (EVM chain ID **9800**). Mainnet (**`qorechain-vladi`**, EVM chain ID **9801**; first launched 7 June 2026; first block of the current chain 29 June 2026) runs release **v3.3.0** since 22 December 2026 and has its own dedicated **Connecting to Mainnet** page with separate genesis, peers, and connection details. The testnet got it first: it has run **v3.3.0** since 8 December 2026 (height 11,529,500), after v3.2.10 from 24 November (it ran v3.2.9 from 20 November, v3.2.8 from 12 November, v3.2.7 from 6 November and v3.2.6 from 27 October); its release manifest is at [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json).
:::

## Public Endpoints

If you only need to **query the testnet or broadcast transactions**, use the public endpoints:

| Service | URL |
|---|---|
| Consensus RPC | `https://rpc-testnet.qore.host` (WebSocket: `wss://rpc-testnet.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm-testnet.qore.host` (chain ID `9800`) |
| EVM WebSocket | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (Solana-compatible) | `https://svm-testnet.qore.host` |
| Block explorer | [explore.qore.network](https://explore.qore.network) (toggle to Testnet) |

Testnet QOR is available from the [Dashboard Faucet](/dashboard/faucet), which can also send the testnet-only [Fest test tokens](/dashboard/faucet#fest-tokens) (fUSD, fETH, fBTC; no value).

There is one public EVM JSON-RPC for the testnet. To check results independently, run your own node: see [the FAQ](/appendix/faq#testnet-second-evm-rpc).

The public hosts are shared and carry limits (request rate, SVM RPC sizes, EVM filters); `eth_call` and gas estimation go through the EVM JSON-RPC host. See [Limits on the public endpoints](/appendix/networks#public-limits).

---

## Install

The canonical source of truth for the current testnet binary, genesis, peers and state-sync trust point is the **testnet manifest**, refreshed live at `https://download.qore.host/testnet/latest.json`. It has the same layout as the mainnet manifest, so the install steps are the same — fetch it and use its values rather than hardcoding a version or checksum:

```bash
curl -s https://download.qore.host/testnet/latest.json -o latest.json
jq -r '.version, .minCompatible, .upgradeHeight' latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib

qorechaind init my-node --chain-id qorechain-diana
```

The testnet takes coordinated upgrades through governance proposals, so its manifest carries an `upgradeHeight` and `minCompatible` equals the current version. A node that joins now needs the release in the manifest, which is **v3.3.0** (height 11,529,500, expedited testnet governance proposal 73, 8 December 2026). Read on 11 December 2026, the manifest had `version` 3.3.0, `minCompatible` 3.3.0 and `upgradeHeight` 11529500, and its binary was `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109,289,458 bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Copy the whole `lib/` folder of the bundle, and read `version`, `minCompatible`, `upgradeHeight` and the bundle name, size and sha256 from the manifest. On 29 November 2026 (v3.2.10) the manifest read `version` 3.2.10, `minCompatible` 3.2.10 and `upgradeHeight` 10654800, and its binary was `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111,890,694 bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`). On 12 November 2026 (v3.2.8) the manifest read `version` 3.2.8, `minCompatible` 3.2.8 and `upgradeHeight` 9929500, and its binary was `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107,091,599 bytes, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). For reference, on 7 November 2026 (v3.2.7) the manifest read `version` 3.2.7, `minCompatible` 3.2.7 and `upgradeHeight` 9594600, and its binary was `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 bytes, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Keep the system clock NTP-synchronised.

**Node still on v3.2.7.** It stops at height 9,929,500. Replace `qorechaind` and copy the whole `lib/` folder of the v3.2.8 bundle (it adds one library next to the existing ones), then start it again: the state is kept and no resync is needed.

| Release | Testnet height | Date applied |
| --- | --- | --- |
| v3.2.2 | 6,905,034 | 2 October 2026 |
| v3.2.3 | 8,003,746 | 15 October 2026 |
| v3.2.4 | 8,337,253 | 19 October 2026 |
| v3.2.5 | 8,890,800 | 26 October 2026 |
| v3.2.6 | 8,970,638 | 27 October 2026 (16:58 UTC) |
| v3.2.7 | 9,594,600 | 6 November 2026 (about 15:00 UTC) |
| v3.2.8 | 9,929,500 | 12 November 2026 (about 03:35 UTC) |
| v3.2.9 | 10,424,000 | 20 November 2026 (about 08:58 UTC) |
| v3.2.10 | 10,654,800 | 24 November 2026 (about 07:32 UTC) |
| v3.3.0 | 11,529,500 | 8 December 2026 (about 22:33 UTC) |

The testnet takes each release before mainnet. Mainnet applied v3.2.4 at height 3,742,566 on 23 October 2026, v3.2.5 at height 3,906,833 on 29 October 2026 (governance proposal 14), v3.2.6 at height 4,020,000 on 4 November 2026 (governance proposal 15), v3.2.7 at height 4,164,600 on 12 November 2026 (governance proposal 16), v3.2.8 at height 4,273,000 on 18 November 2026 (governance proposal 17), v3.2.9 at height 4,420,000 on 26 November 2026 (governance proposal 18) v3.2.10 at height 4,653,500 on 9 December 2026 (governance proposal 21) and v3.3.0 at height 4,881,500 on 22 December 2026 (governance proposal 22). The testnet took v3.3.0 first, on 8 December 2026. From block 11,572,700 (9 December 2026) a testnet validator must sign with ML-DSA-65 beside Ed25519; mainnet validators have to do the same from block 4,924,700 (24 December 2026). The manifests are separate, so never copy a binary between the two networks (the additions are listed in [Version History](/appendix/version-history#v330)).

---

## Download Genesis

Replace your local genesis file with the official testnet genesis, using the URL and SHA-256 from the manifest fetched above:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

The same file is also served live by the chain itself:

```bash
curl -s https://rpc-testnet.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

This file defines the initial state of the Diana testnet, including the validator set, token allocations, and module parameters.

:::note The testnet upgrades in place
Diana has been running continuously since 1 July 2026 and is upgraded through governance proposals like mainnet. The testnet is a staging network and can be reset without notice: if your node stops syncing, check the manifest and the Discord announcements, then re-download the genesis and start from a fresh data directory. The public sentry keeps only recent blocks, so a new node should state-sync (below) rather than replay from genesis.
:::

---

## Configure Peers

Read the current peer and seed lists from the manifest rather than hardcoding node IDs and hosts:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Open `~/.qorechaind/config/config.toml` and set the `persistent_peers` (and `seeds`) fields to those values:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Also set the fee floor in `~/.qorechaind/config/app.toml` (the testnet uses the same **0.1uqor** minimum gas price as mainnet):

```toml
minimum-gas-prices = "0.1uqor"
```

### Recommended Settings

A full node does not choose the block time — validators do (the testnet currently produces a block about every 1.5 seconds). Leave the consensus timeouts at their defaults unless you operate a validator and have been given values by the validator group. A useful mempool setting for a public RPC node, in `config.toml`:

```toml
[mempool]
size = 5000
```

---

## Fast Bootstrap (State Sync)

The manifest's `stateSync` field carries a trust height/hash pair refreshed regularly:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

Set the `[statesync]` section of `config.toml` with those values and the `rpcServers` from the manifest. See [Running a Node](/developer-guide/running-a-node) for the full workflow.

### Set `trust_pq_hash` {#trust-pq-hash}

On the testnet, state sync also needs `trust_pq_hash` in `[statesync]`: without it a new node refuses to start. The manifest does not carry this value and the public join script does not set it, so add it by hand. The trust height must be 11,572,700 or later. The value is the last 32 bytes of `keys.binding` (base64 of 64 bytes) from the `pq_commit` route at your trust height, written as 64 hex characters:

```bash
curl -s "https://rpc-testnet.qore.host/pq_commit?height=${TRUST_HEIGHT}" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<the 64 hex characters>"
```

The route and the shape of its answer were read from the live endpoint on 11 December 2026. A node was not started with the value for this page.

---

## Start Node

Launch your node to begin syncing with the network:

```bash
./qorechaind start
```

The node connects to peers and begins downloading blocks (from genesis, or from the trust height if you use state sync). Initial sync time depends on the current chain height and your network speed.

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

| Port    | Protocol  | Description                                        |
| ------- | --------- | -------------------------------------------------- |
| `26657` | TCP       | RPC — query and broadcast transactions             |
| `26656` | TCP       | P2P — peer-to-peer network communication           |
| `1317`  | HTTP      | REST API — query chain state via HTTP              |
| `9090`  | gRPC      | gRPC API — programmatic chain access               |
| `8545`  | HTTP      | EVM JSON-RPC — Ethereum-compatible RPC (chain ID `9800`) |
| `8546`  | WebSocket | EVM WebSocket — real-time EVM event subscriptions  |
| `8899`  | HTTP      | SVM RPC: Solana-compatible RPC (the SVM transaction lane is open on the testnet; see [SVM on the Testnet](/developer-guide/svm-testnet-v329)) |
| `26660` | HTTP      | Prometheus metrics endpoint                        |

---

## Next Steps

* [Wallet Setup](/getting-started/wallet-setup) — Configure a wallet for the testnet
* [Your First Transaction](/getting-started/first-transaction) — Send your first QOR transfer
