---
slug: /developer-guide/running-a-node
title: Running a Node
sidebar_label: Running a Node
sidebar_position: 10
---

# Running a Node

This guide covers running a **node-only** QoreChain deployment — a full or RPC node that syncs the chain and exposes endpoints for integration, **without** validator duties. It targets exchanges (CEX), wallet backends, indexers, and integrators who need reliable read/write access to the network but do not sign blocks.

:::note
For block production, staking, slashing, and pool classification, see [Running a Validator](/developer-guide/running-a-validator) instead. A node-only deployment never holds a validator consensus key and never appears in the active set.
:::

:::warning
Binaries, genesis, and snapshots are published at [download.qore.host](https://download.qore.host) with SHA-256 checksums. **Always verify checksums before installing or extracting**, and verify deposits only against your own synced node.
:::

:::note Source of truth: the live manifest
The current binary, genesis, peers, seeds, and a state-sync trust point are published as a JSON manifest, refreshed live — don't hardcode a binary version, checksum, or snapshot filename in your install scripts, since they go stale as soon as a new release ships:

- Mainnet: `https://download.qore.host/mainnet/latest.json`
- Testnet: `https://download.qore.host/testnet/latest.json`

The manifest's fields include `binary` (url + sha256), `genesis` (url + sha256 + sizeBytes), `peers`, `seeds`, `p2pPort`, `stateSync` (a trust point refreshed hourly), and `minCompatible`. The install and join steps below fetch this manifest and use its current values.
:::

:::caution Use the release the manifest names: v3.3.0 on both networks
A node that syncs from genesis or replays from a snapshot crosses several governance upgrades (see [Upgrades](#upgrades) below), so always install the binary the manifest points to: it carries every upgrade handler. On **mainnet** the manifest's `version` is `3.3.0` and `minCompatible` is `3.2.10` (v3.3.0 was applied at height 4,881,500 on 22 December 2026, governance proposal 22; v3.2.10 at height 4,653,500 on 9 December 2026, expedited governance proposal 21), so a node joining now needs v3.3.0: an older binary stops at an upgrade height it does not know. The release is the bundle `qorechaind-v3.3.0-linux-amd64.tar.gz` (109,615,585 bytes, SHA-256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`, read from the manifest on 22 December 2026; the live manifest is the source of truth). The bundle holds `qorechaind` and a `lib/` folder of shared libraries; copy the whole folder. New nodes should join through state sync (see [Fast Bootstrap](#fast-bootstrap)). A node still on v3.2.10 halted at height 4,881,500 with `UPGRADE "v3.3.0" NEEDED`: replace `qorechaind` and the whole `lib/` folder and restart, and its state is kept. To check a staged copy before swapping it in, run `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs` as the node's user. On the **testnet** the manifest's `version` and `minCompatible` are both `3.3.0` (applied at height 11,529,500 on 8 December 2026 by expedited testnet proposal 73), so a node joining the testnet needs v3.3.0. The release is the bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109,289,458 bytes, SHA-256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`, read on 11 December 2026). A testnet node still on v3.2.10 stops at height 11,529,500 with `UPGRADE "v3.3.0" NEEDED`: replace `qorechaind`, copy the whole `lib/` folder of the bundle and start it again. The [v3.2.8 node settings](#v328-node) apply to later releases on both networks. Do not run a testnet binary against mainnet or the reverse: each directory carries its own release (see [Upgrades](#upgrades)). Check the manifest's `version` against `minCompatible` before trusting `binary.url`.

A binary built from the public source (the community build) refuses to start on either public network (v3.2.3 and later): it cannot verify post-quantum signatures and cannot replay the networks' blocks faithfully. Use the release archive only.

Two settings matter from v3.2.1 on: keep the system clock synchronised with NTP (the node stops when its clock is more than 60 seconds out), and set `evm-chain-id` in `app.toml` (see [Node limits](#node-limits)).
:::

---

## Node vs Validator

| Aspect              | Node-only (this guide)                          | Validator                                  |
| ------------------- | ----------------------------------------------- | ------------------------------------------ |
| Consensus key       | None                                            | ed25519 and ML-DSA-65 keys (must be secured) |
| Block production    | No                                              | Yes — proposes and signs blocks            |
| Staking / slashing  | Not applicable                                  | Self-delegation, slashing risk             |
| Primary purpose     | Serve RPC/REST/gRPC/EVM (and SVM) to integrations | Secure the network (staking rewards apply) |
| Public exposure     | RPC/EVM endpoints typically exposed             | Validator hidden behind sentry nodes       |

Validators sign blocks with ML-DSA-65 beside Ed25519: on mainnet from block 4,924,700 (24 December 2026), on the testnet from block 11,572,700 (9 December 2026). From those blocks a vote without both signatures is refused.

---

## Target Networks

| Network  | Chain ID            | EVM chain ID         | Notes                          |
| -------- | ------------------- | -------------------- | ------------------------------ |
| Mainnet  | `qorechain-vladi`   | `9801` (hex `0x2649`) | Primary; first launched 7 June 2026; first block of the current chain 29 June 2026; node release v3.3.0 (since 22 Dec 2026) |
| Testnet  | `qorechain-diana`   | `9800`               | Rehearse integrations here first; node release v3.3.0 (since 8 Dec 2026) |

Substitute the appropriate `--chain-id` for your target network throughout this guide. The examples default to mainnet.

---

## Recommended Hardware {#recommended-hardware}

| Profile                  | CPU      | RAM   | Disk (NVMe SSD)         | Network   |
| ------------------------ | -------- | ----- | ----------------------- | --------- |
| Pruned RPC node          | 4 cores  | 16 GB | 500 GB+                 | 100 Mbps+ |
| Full/archive node        | 8 cores  | 32 GB | 2 TB+ (grows over time) | 1 Gbps    |
| Exchange integration     | 8 cores  | 32 GB | 2 TB+ with headroom     | 1 Gbps    |

NVMe SSD is strongly recommended: chain state and the EVM/SVM stores are I/O intensive. The disk figures above are generous. Measured on mainnet (27 October 2026): a validator that joined by state sync with `pruning = "custom"` (keep-recent 100000) and `indexer = "null"` holds about 10 GB after two months, and a node on default pruning that has run since genesis holds about 100 to 130 GB after four months. Validator sizing is in [Running a Validator: Hardware](/developer-guide/running-a-validator#hardware). Archive nodes (no pruning, full tx indexing) grow continuously; provision disk with headroom and monitoring.

---

## Deployment

### Docker Compose

A node-only deployment with Docker Compose. There is no publicly published `qorechaind` image to pull (nothing is published under the project's Docker Hub organisation). The `Dockerfile` in the public repository builds the **community** binary (no post-quantum library, stub keepers): that is suitable for local development but it cannot follow mainnet or testnet, and since v3.2.3 it refuses to start on them. For a network node, build your own image from the **release archive** named in `latest.json`, tag it to the release version (**v3.3.0** on both networks), then mount a persistent volume for chain data:

```bash
# Fetch and verify the release archive (see "Joining the Network" below for the manifest steps)
curl -s https://download.qore.host/mainnet/latest.json -o latest.json
curl -fsSL "$(jq -r .binary.url latest.json)" -o qore.tgz
echo "$(jq -r .binary.sha256 latest.json)  qore.tgz" | sha256sum -c -
mkdir release && tar xzf qore.tgz -C release

cat > release/Dockerfile <<'EOF'
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y ca-certificates curl jq && rm -rf /var/lib/apt/lists/*
COPY qorechaind /usr/local/bin/qorechaind
COPY lib/ /opt/qorechain/lib/
ENV LD_LIBRARY_PATH=/opt/qorechain/lib
ENTRYPOINT ["qorechaind"]
EOF
docker build -t qorechain-node:v3.3.0 release/
```

The archive contains `qorechaind` and a `lib/` directory with its shared libraries (`libqorepqc.so`, `libqoresvm.so`, `libwasmvm.x86_64.so` and, from v3.2.8, `libwasmvmqore_v1.x86_64.so`). Copy the whole `lib/` directory, not individual files; the image above is `linux/amd64` only, like the release archive.

```yaml
# docker-compose.yml
services:
  qorechain-node:
    image: qorechain-node:v3.3.0
    container_name: qorechain-node
    restart: unless-stopped
    command: ["start", "--home", "/root/.qorechaind"]
    volumes:
      - qorechain-data:/root/.qorechaind
    ports:
      - "26657:26657"   # RPC
      - "26656:26656"   # P2P
      - "1317:1317"     # REST
      - "9090:9090"     # gRPC
      - "8545:8545"     # EVM JSON-RPC
      - "8546:8546"     # EVM WebSocket
      - "8899:8899"     # SVM RPC (reads; writes need a relayer key)
      - "26660:26660"   # Prometheus

volumes:
  qorechain-data:
```

The SVM RPC listens on `127.0.0.1:8899` by default, so the published port does not answer until you set `address = "0.0.0.0:8899"` under `[svm-rpc]` in `app.toml`. Set the other listen addresses as in [Exposing Endpoints](#exposing-endpoints-for-integration).

Initialize the data directory once (for example `docker compose run --rm qorechain-node init my-node --chain-id qorechain-vladi --home /root/.qorechaind`; genesis and peer configuration are covered below), then start:

```bash
docker compose up -d
docker compose logs -f qorechain-node
```

### systemd

For a bare-metal install, run `qorechaind` under systemd:

```ini
# /etc/systemd/system/qorechaind.service
[Unit]
Description=QoreChain node
After=network-online.target
Wants=network-online.target

[Service]
User=qorechain
ExecStart=/usr/local/bin/qorechaind start --home /var/lib/qorechaind
Restart=on-failure
RestartSec=5
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now qorechaind
sudo journalctl -u qorechaind -f
```

---

## Joining the Network

### 1. Initialize

```bash
qorechaind init my-node --chain-id qorechain-vladi
```

### 2. Fetch the manifest {#fetch-the-manifest}

```bash
curl -s https://download.qore.host/mainnet/latest.json -o latest.json
# testnet: https://download.qore.host/testnet/latest.json
```

Use this file as the source for the binary, genesis, and peer values in the steps below — check `jq -r .minCompatible latest.json` and run at least that release (the recommended one is `jq -r .version latest.json`).

### 3. Download and verify genesis

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -

# Cross-verify against the genesis served live by the chain:
curl -s https://rpc.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

### 4. Configure peers and the fee floor

Read the current peers and seeds from the manifest rather than hardcoding node IDs and hosts — these rotate:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Open `~/.qorechaind/config/config.toml` and set `persistent_peers` (and `seeds`) to those values:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Then set the minimum gas price in `~/.qorechaind/config/app.toml` (network fee floor: **0.1uqor**):

```toml
minimum-gas-prices = "0.1uqor"
```

`qorechaind init <moniker> --chain-id qorechain-vladi` also writes the network's EVM chain id into `app.toml` (see [Node limits](#node-limits)); check it on a home that was initialised long ago.

### 5. Start syncing

```bash
qorechaind start --minimum-gas-prices=0.1uqor
```

---

## Fast Bootstrap

Syncing from genesis can take a long time. Use **state sync** as the default way to join; a **snapshot** is a fallback only (the mainnet snapshot is from 21 August 2026 and the testnet publishes none).

### State sync

State sync fetches a recent application state snapshot from trusted RPC servers instead of replaying every block. Configure the `[statesync]` section in `config.toml`:

```toml
[statesync]
enable = true
rpc_servers = "https://rpc.qore.host:443,https://<a second RPC you run or trust>:26657"
trust_height = <TRUSTED_BLOCK_HEIGHT>
trust_hash = "<TRUSTED_BLOCK_HASH>"
trust_period = "168h0m0s"
```

Take `trust_height` / `trust_hash` from the manifest's `stateSync` field. It is refreshed hourly, so it is the preferred source:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

:::warning Two different RPC servers
State sync cross-checks the trust point against **two** RPC servers. The manifest's `stateSync.rpcServers` lists `https://rpc.qore.host` twice on mainnet (and `https://rpc-testnet.qore.host` twice on the testnet): two identical entries satisfy the count but defeat the cross-check. Add a second RPC that you run or trust independently, and compare the trust hash with a second source, for example `curl -s "https://<second-rpc>/block?height=$TRUST_HEIGHT" | jq -r .result.block_id.hash`, which must equal `$TRUST_HASH`.
:::

**Set `trust_pq_hash` too.** Both networks have post-quantum block signatures on, and a new node that joins by state sync needs `trust_pq_hash` in `[statesync]`. The manifest does not carry this value, so add it by hand (the public testnet join script does not set it). The trust height must be 4,924,700 or later on mainnet and 11,572,700 or later on the testnet; use the same height for `trust_height` and `trust_hash`. Take the last 32 bytes of `keys.binding` at your trust height and write them as 64 hexadecimal characters:

```bash
# testnet: use https://rpc-testnet.qore.host
curl -s "https://rpc.qore.host/pq_commit?height=$TRUST_HEIGHT" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 -v | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<64 HEX CHARACTERS>"
```

Add the line to your existing `[statesync]` section. `keys.binding` is 64 bytes in base64 on both networks (read from the testnet endpoint on 11 December 2026 and from mainnet after activation); a node was not started with the value for this page.

As a fallback/alternative, you can derive a trusted height and hash yourself from the public RPC:

```bash
curl -s https://rpc.qore.host/block | jq -r '.result.block.header.height, .result.block_id.hash'
```

### Snapshot restore

Alternatively, download the published chain-data snapshot, verify its checksum, and extract it over your data directory. On mainnet the manifest's `snapshot` object gives the URL, the block `height`, the size and the SHA-256. **The testnet manifest's snapshot URL currently returns `404` (no testnet snapshot is published), so use state sync there.** Read `snapshot.height` before using the mainnet one: it is a single archive of about 27 GB, and an old one means a long catch-up. The mainnet snapshot currently published is from 21 August 2026 (height 1,966,629): it predates the v3.1.94, v3.2.0, v3.2.2, v3.2.3 and v3.2.4 upgrade heights, so a node restored from it replays about two months of blocks with the release binary the manifest names. State sync is almost always the better choice.

```bash
SNAP_URL=$(jq -r .snapshot.url latest.json)
SNAP_SHA256=$(jq -r .snapshot.sha256 latest.json)
curl -fsSL "$SNAP_URL" -o snapshot.tar.gz
echo "${SNAP_SHA256}  snapshot.tar.gz" | sha256sum -c -

tar xzf snapshot.tar.gz -C ~/.qorechaind/
qorechaind start --minimum-gas-prices=0.1uqor
```

:::note
The manifest's `snapshot.height` and `snapshot.ts` fields say how fresh the archive is, and state sync (above) is usually faster than a 27 GB download. Always verify the checksum before extracting, and use a node release that carries every upgrade handler (see the caution at the top of this page) when replaying from a snapshot.
:::

---

## Upgrades {#upgrades}

Consensus changes arrive as **coordinated governance upgrades**: a passed proposal names a plan (for example `v3.2.3`) and a block height. The release binary carries the upgrade handlers; at the plan height every node must be running it, and a node still on the previous binary **halts at that height** (this is the intended behaviour of the upgrade module). The manifest tells you which kind a release is: `upgradeType` is `height` for a coordinated upgrade (with `upgradeHeight` set) and `rolling` for a node-local release that can be swapped node by node. Install the new binary **before** the height; if your node halted first, swap the binary and restart (see the rollback note under [Troubleshooting](#troubleshooting)).

| Release | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| ------- | ------------------------- | ------------------------- |
| v3.1.94 | height 2,122,074 | not applied |
| v3.2.0 | height 2,981,742 | height 5,920,000 |
| v3.2.1 | node-local, no height | node-local |
| v3.2.2 | height 3,556,788 (16 Oct 2026) | height 6,905,034 (2 Oct 2026) |
| v3.2.3 | height 3,662,051 (20 Oct 2026, governance proposal 11) | height 8,003,746 (15 Oct 2026) |
| v3.2.4 | height 3,742,566 (23 Oct 2026, governance proposal 13) | height 8,337,253 (19 Oct 2026, governance proposal 13) |
| v3.2.5 | height 3,906,833 (29 Oct 2026, governance proposal 14) | height 8,890,800 (26 Oct 2026) |
| v3.2.6 | height 4,020,000 (4 Nov 2026, governance proposal 15) | height 8,970,638 (27 Oct 2026) |
| v3.2.7 | height 4,164,600 (12 Nov 2026, governance proposal 16) | height 9,594,600 (6 Nov 2026, governance proposal 33) |
| v3.2.8 | height 4,273,000 (18 Nov 2026, governance proposal 17) | height 9,929,500 (12 Nov 2026, governance proposal 36) |
| v3.2.9 | height 4,420,000 (26 Nov 2026, governance proposal 18) | height 10,424,000 (20 Nov 2026, governance proposal 39) |
| v3.2.10 | height 4,653,500 (9 Dec 2026, expedited governance proposal 21) | height 10,654,800 (24 Nov 2026, expedited governance proposal 43) |
| v3.3.0 | height 4,881,500 (22 Dec 2026, governance proposal 22) | height 11,529,500 (8 Dec 2026, expedited governance proposal 73) |

**What a node operator did for v3.2.4 (mainnet height 3,742,566).** Governance proposal 13 named the plan `v3.2.4` at height 3,742,566 (applied on 23 October 2026): nodes stayed on v3.2.3 until that height, halted there, and restarted on v3.2.4. For the next coordinated upgrade the steps are the same:

1. Watch the manifest (`https://download.qore.host/mainnet/latest.json`): until it names the new release there is nothing to install, and a binary from the testnet directory is not the mainnet release.
2. When the manifest names the release, download the archive from its `binary.url`, verify the `sha256` (the proposal text also publishes the binary's sha256), and stage it **before** the height. Check `GET /cosmos/upgrade/v1beta1/current_plan` for the pending plan (`name` and `height`) and the current height with `GET /status` on the RPC.
3. At the plan height a node still on the old binary **halts** (this is the intended behaviour of the upgrade module, not a failure); a node already on the new binary applies the upgrade handler and continues. If yours halted first, swap the binary and restart. After the upgrade, `GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.4` returns the height instead of `0` (3742566 on mainnet, 8337253 on the testnet).
4. A node that joins mainnet now installs the release the manifest names (v3.3.0 on 22 December 2026; check `version` against `minCompatible`).

Transaction signing, addresses, decimals, memos and fees are unchanged by v3.2.4.

**v3.2.5 on mainnet (height 3,906,833, 29 October 2026, governance proposal 14).** The same steps applied: the manifest named `3.2.5` as both `version` and `minCompatible`, and a node still on v3.2.4 halted at the plan height with `UPGRADE "v3.2.5" NEEDED`. The fix is to install the v3.2.5 bundle (it ships `qorechaind` and the `lib/` shared libraries together; keep them side by side) and restart; the node's state is kept.

**v3.2.6 on mainnet (height 4,020,000, 4 November 2026, governance proposal 15).** The same steps applied: the manifest named `3.2.6` as both `version` and `minCompatible`, and a node still on v3.2.5 halted at the plan height with `UPGRADE "v3.2.6" NEEDED`; install the v3.2.6 bundle and restart. Signing (sign-bytes v2), addresses, decimals, memos and fees are unchanged, and the manifest asks operators to keep the clock NTP-synchronised. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.6` returns `{"height":"4020000"}` on mainnet.

**v3.2.7 on mainnet (height 4,164,600, 12 November 2026, governance proposal 16).** The same steps applied: the manifest named `3.2.7` as both `version` and `minCompatible`, and a node still on v3.2.6 halted at the plan height with `UPGRADE "v3.2.7" NEEDED`; install the v3.2.7 bundle and restart. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.7` returns `{"height":"4164600"}` on mainnet. The upgrade switched on eleven protocol features (hybrid post-quantum multisig, a flat 2,000 gas per post-quantum verification, the EVM window event, RDK verification-key messages and several SVM address and cross-VM fixes), 101 in total. The SVM lane, the cross-VM call and CosmWasm upload and instantiate stay off on mainnet.

**v3.2.8 on mainnet (height 4,273,000, 18 November 2026, governance proposal 17).** The same steps applied: the manifest named `3.2.8` as `version` (with `minCompatible` `3.2.7`), and a node still on v3.2.7 halted at the plan height with `UPGRADE "v3.2.8" NEEDED`; install the v3.2.8 bundle, including the whole `lib/` folder, and restart (see [Contract runtime in v3.2.8](#v328-node) and the [v3.2.8 node operator checklist](/developer-guide/node-operators-v328)). `GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.8` returns `{"height":"4273000"}` on mainnet (read 19 November 2026). The SVM lane stays off on mainnet, and the circuit breaker still pauses the cross-VM call and CosmWasm upload and instantiate there.

**v3.2.9 on mainnet (height 4,420,000, 26 November 2026, governance proposal 18).** The same steps applied: the manifest names `3.2.9` as both `version` and `minCompatible`, and a node still on v3.2.8 halted at the plan height; install the v3.2.9 bundle, including the whole `lib/` folder, and restart. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.9` returns `{"height":"4420000"}` on mainnet. The SVM lane stays off on mainnet, and the circuit breaker still pauses the cross-VM call and CosmWasm upload and instantiate there (checked 29 November 2026).

**v3.2.10 on mainnet (height 4,653,500, 9 December 2026, expedited governance proposal 21).** The manifest names `3.2.10` as `version` (with `minCompatible` `3.2.9`), and a node still on v3.2.9 halted at the plan height with `UPGRADE "v3.2.10" NEEDED`. Replace `qorechaind` and the whole `lib/` folder and restart; the node's state is kept. Check a staged copy first with `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs`. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.10` returns `{"height":"4653500"}` on mainnet.

**v3.3.0 on mainnet (height 4,881,500, 22 December 2026, governance proposal 22).** The manifest names `3.3.0` as `version` (with `minCompatible` `3.2.10`), and a node still on v3.2.10 halted at the plan height with `UPGRADE "v3.3.0" NEEDED`. Replace `qorechaind` and the whole `lib/` folder and restart; the node's state is kept. The full checklist is [Operating a node on v3.3.0](/developer-guide/node-operators-v330).

Read the live record with `GET /cosmos/upgrade/v1beta1/applied_plan/<name>` (`0` = not applied) and any pending plan with `GET /cosmos/upgrade/v1beta1/current_plan`. v3.2.2 raised the consensus engine, Cosmos SDK (v0.53.8) and IBC dependencies, and the SDK's stricter transaction checks make that release replace the previous binary at the upgrade height rather than node by node. Transaction signing, addresses, decimals, memos and fees did not change in v3.2.2 or v3.2.3.

**State sync and the clock.** State sync takes its trust point from the manifest's `stateSync` block (`trustHeight`, `trustHash`, refreshed hourly); the RPC server it lists is the project's own, so for a production node add RPC servers you trust and check the trust hash against another source. Keep the clock NTP-synchronised: the node stops when it is more than 60 seconds out of step with the network.

---

## Pruning and Indexing

Tune pruning and transaction indexing to match your integration. Exchanges that need full transaction history should run with minimal pruning and a transaction indexer enabled.

### Pruning (`app.toml`)

```toml
# Keep recent state only — smallest disk footprint
pruning = "default"

# Keep everything — required for archive / full historical queries
# pruning = "nothing"
```

| `pruning`   | Behaviour                                | Use case                          |
| ----------- | ---------------------------------------- | --------------------------------- |
| `default`   | Keeps recent state, prunes the rest      | RPC node, balance/state lookups   |
| `nothing`   | Keeps all historical state               | Archive node, full history        |
| `custom`    | Operator-defined keep/interval values    | Tuned retention                   |

### Contract runtime in v3.2.8 {#v328-node}

A node on release v3.2.8 or later (so every node on either network today) needs: the whole `lib/` directory of the bundle (it carries `libwasmvmqore` next to `libwasmvm`, `libqorepqc` and `libqoresvm`); a `[wasm] memory_cache_size` of at least 256 MiB (a smaller value is raised to 256 with a warning, so plan for the memory); and the contract code directory at `<home>/wasm` (an existing code directory elsewhere keeps working with a warning). A new `app.toml` also sets `simulation_gas_limit = 50000000` and serves the JSON-RPC namespaces `eth,net,web3`.

### Node limits (`app.toml`) {#node-limits}

From node release v3.2.1, `init` writes a `[qorechain]` section with node-local limits. They change only what this node keeps in memory and what it puts into the blocks it proposes, never what a block must contain to be valid:

```toml
[qorechain]
# Maximum number of Cosmos transactions held in the app-side mempool (default 5000).
# When full, a new transaction that pays more per gas evicts the lowest-paying one; otherwise it is refused.
cosmos-mempool-max-txs = 5000

# Time the node may spend selecting transactions for a proposal before it proposes what it has ("0s" disables the budget).
prepare-proposal-budget = "1s"

# Stop after this many candidates in a row that do not fit in the remaining block space (0 disables the cap).
prepare-proposal-max-skips = 64

# Longest a transaction simulation may run on this node ("0s" disables the limit).
simulate-timeout = "5s"
```

`init` also writes the network's EVM chain id into the `[evm]` `evm-chain-id` setting of `app.toml` (`9801` for `--chain-id qorechain-vladi`, `9800` for `qorechain-diana`). A node whose `app.toml` carries a different value still starts, but logs an error at startup, and its own JSON-RPC (`eth_chainId`, signing against that node) answers with the wrong chain id until you correct the file; consensus is unaffected. Older binaries wrote the testnet value (`9800`) regardless of `--chain-id`, so a mainnet node initialised long ago should check this setting. Do not set `QORE_EVM_CHAIN_ID` to a value other than the network's: such a node refuses to start.

### Transaction indexing (`config.toml`)

```toml
[tx_index]
indexer = "kv"
```

Set `indexer = "kv"` (or a richer indexer) so transactions are queryable by hash and event — essential for exchanges reconciling deposits and withdrawals. Set `indexer = "null"` only if you do not need historical tx queries.

---

## Exposing Endpoints for Integration {#exposing-endpoints-for-integration}

Enable and bind the API servers integrators need in `app.toml`:

```toml
[api]
enable = true
address = "tcp://0.0.0.0:1317"

[grpc]
enable = true
address = "0.0.0.0:9090"

[json-rpc]
enable = true
address = "0.0.0.0:8545"
ws-address = "0.0.0.0:8546"
api = "eth,net,web3,txpool"
```

**JSON-RPC limits in node release v3.2.4.** A node running the v3.2.4 binary (testnet since 19 October 2026; mainnet since 23 October 2026) bounds its own JSON-RPC server. These are node-local settings in the `[json-rpc]` section of `app.toml` and do not affect consensus: `http-body-limit` (default 262144 bytes, 256 KiB; a larger request body is refused with HTTP 413 before it is read), `max-concurrent-requests` (default 256; requests beyond it get HTTP 503 at once) and `max-open-connections` (a missing or zero value now means 1000, not unlimited). In addition, the filter argument of `eth_getLogs` and `eth_newFilter` is refused when it lists more than 4 topic positions, more than 1000 alternatives in one position or more than 1000 addresses. An integrator that sends very large batched or contract-deployment requests to its own node should check that its largest request fits the body limit and raise it if needed.

The public endpoints serve the `eth_`, `net_`, `web3_` and `txpool_` (status only) namespaces; a node initialised by v3.2.3 or later defaults to `eth,net,web3` and leaves `txpool` out (it publishes the node's pending transactions), so add it only if you need it. On 29 November 2026 the public testnet EVM endpoint served all 26 `qor_` methods and the public mainnet EVM endpoint returned `-32601` (method not found) for all 26 (see [the `qor_` namespace](/api-reference/json-rpc-qor_-namespace)).

And the RPC listener in `config.toml`:

```toml
[rpc]
laddr = "tcp://0.0.0.0:26657"
```

| Endpoint     | Port   | Use for                                                |
| ------------ | ------ | ------------------------------------------------------ |
| RPC          | `26657` | Broadcasting transactions, querying blocks/status      |
| REST         | `1317`  | HTTP queries of chain state                            |
| gRPC         | `9090`  | High-throughput programmatic access                    |
| EVM JSON-RPC | `8545`  | Ethereum-compatible integrations (chain ID `9801`)     |
| EVM WS       | `8546`  | EVM event subscriptions                                |
| SVM RPC      | `8899`  | Solana-compatible reads (writes need a relayer key; lane off on mainnet) |

:::warning
Never expose RPC, EVM JSON-RPC, or gRPC directly to the public internet without a reverse proxy, rate limiting, authentication, and a firewall. Bind to `0.0.0.0` only behind a controlled ingress layer.
:::

---

## Health and Sync Monitoring

### Sync status

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — still syncing.
* `false` — fully synced and serving current state.

```bash
# Latest height and network
curl -s localhost:26657/status | jq '.result.sync_info.latest_block_height, .result.node_info.network'
```

The `network` field should report `qorechain-vladi` (mainnet) or `qorechain-diana` (testnet).

### Prometheus and Grafana

The node can expose Prometheus metrics on port **26660** (set `prometheus = true` in the `[instrumentation]` section of `config.toml`):

```
http://localhost:26660/metrics
```

Scrape these with any Prometheus-compatible collector. If you run the Docker Compose monitoring stack, Grafana is available at `http://localhost:3001` — set your own credentials on first login. Track block height lag, peer count, and resource usage; alert when `catching_up` stays `true` or peer count drops to zero.

### EVM endpoint check

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'
# Expect "0x2649" (9801) on mainnet
```

---

## Operational Best Practices

1. **Pin the chain version.** Run the release the manifest recommends (**v3.3.0** on both networks on 22 December 2026), track official releases for coordinated upgrades, and keep the system clock NTP-synchronised.

2. **Run redundant nodes.** Operate at least two nodes behind a load balancer so a single restart or resync does not interrupt integration traffic.

3. **Verify genesis and snapshots.** Always validate the genesis SHA-256 and any snapshot checksum against the official release before starting.

4. **Protect public endpoints.** Front RPC/EVM/gRPC with a reverse proxy, rate limiting, and a firewall. Never expose unauthenticated write RPC to the internet.

5. **Match pruning to need.** Use `pruning = "nothing"` plus `tx_index = "kv"` for exchanges that reconcile full deposit/withdrawal history; use `default` for lightweight lookups.

6. **Monitor sync continuously.** Alert on block-height lag, zero peers, and a node stuck in `catching_up`.

A node-only deployment never signs. Transactions that your integration broadcasts through it must already carry the hybrid post-quantum signature (and, for the EVM lane, the sender needs a registered key and an open authorisation window); see [Exchange Integration](/developer-guide/exchange-integration) and [Post-Quantum Signing](/developer-guide/post-quantum-signing).

To observe the network without running a full node, see the [Light Node documentation](/light-node/overview).

---

## Troubleshooting {#troubleshooting}

### The node stops with a clock error

From node release v3.2.1 the consensus engine stops when the system clock is more than 60 seconds out of step with the network. Run an NTP client (`chrony` or `systemd-timesyncd`), confirm the clock is synchronised with `timedatectl status`, then restart the node.

### A node halted before the upgrade doesn't resume after a binary swap

If your node was already halted or stuck **before** you upgraded its binary, simply dropping in the new binary and restarting is not enough — the node has stale ABCI results cached from the old run and won't re-execute the block that caused the halt. Roll back explicitly before restarting:

```bash
qorechaind rollback --home <HOME>
systemctl restart <unit>
```

The command is `qorechaind rollback` (a top-level subcommand); there is no `comet rollback` subcommand. `--hard` also removes the last block from the block store; do not add it unless you need that.

### Snapshot restore crash-loops on a missing `priv_validator_state.json`

A published archive/snapshot does **not** include `data/priv_validator_state.json`, and the node refuses to start without it. If it's missing after a snapshot restore, create it — but **only if it doesn't already exist**. Never overwrite a real one: on a validator this file is the anti-double-signing guard, and clobbering it risks a double-sign.

```bash
echo '{"height":"0","round":0,"step":0}' > <HOME>/data/priv_validator_state.json
```

---

## Next Steps

* [Connecting to Mainnet](/getting-started/connecting-to-mainnet) — Mainnet genesis, peers, and connection details
* [Running a Validator](/developer-guide/running-a-validator) — Add block-production duties
* [Building from Source](/developer-guide/building-from-source) — Build the community `qorechaind` binary for development
* [Light Node](/light-node/overview) — Lightweight client that follows the network without a full node
