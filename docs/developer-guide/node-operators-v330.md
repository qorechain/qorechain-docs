---
slug: /developer-guide/node-operators-v330
title: "Operating a node on v3.3.0"
sidebar_label: Node Operators v3.3.0
sidebar_position: 10
---

# Operating a node on v3.3.0

Release **v3.3.0** changes what a node operator does in five places: the upgrade itself (a new binary and a new `lib/` folder), a second validator key file for post-quantum consensus, a hybrid post-quantum p2p handshake, a post-quantum root of trust for state sync, and a limit on very large `tx_search` and `block_search` answers. This page lists the steps in order and the mistakes to avoid.

**Where it runs.** The testnet `qorechain-diana` has run v3.3.0 since 8 December 2026 (height 11,529,500). On mainnet `qorechain-vladi`, v3.3.0 was applied at height **4,881,500** (Tue 22 December 2026, 09:50 UTC, governance proposal 22; v3.2.10 ran there from 9 December at height 4,653,500, proposal 21). No balances, addresses, denom (`uqor`, 6 decimals) or chain id change, and nothing is migrated. For the whole release see [Upgrade to v3.3.0](/developer-guide/upgrade-v330). For the earlier node checklist see [Node Operators v3.2.8](/developer-guide/node-operators-v328).

## The steps at a glance {#steps}

| When | Who | Step |
| --- | --- | --- |
| Before the height | every node | Stay on the previous release (v3.2.10 on mainnet). Download the v3.3.0 package, check its sha256, unpack it to a staging folder, run `check-libs` there. |
| Before the height | validators | Back up `config/priv_validator_key.json` and, once it exists, `config/priv_validator_pq_key.json`. |
| Before the height | exchanges, Docker, new nodes | Decide the state sync setting (`trust_pq_hash` or `allow_classical_only`), see [state sync](#state-sync). |
| At the height | every node | The node halts with `UPGRADE "v3.3.0" NEEDED`. Replace `qorechaind` and the whole `lib/` folder, restart. |
| At the height | cosmovisor users | Put the binary and `lib/` in the `v3.3.0` upgrade folder before the height; the switch is automatic. |
| After, same day | every node | `qorechaind check-libs` prints `NATIVE_LIBS_OK`; the node produces or follows blocks; add `allow_classical_peers` to `config.toml`. |
| After | validators | `tx pqc register-consensus-key --from <operator>`, then watch `query pqc consensus-status` until `missing` is empty. |
| After, when the fleet is on v3.3.0 | validators, then sentries | Set `allow_classical_peers = false` in the order given in [hybrid p2p](#hybrid-p2p). |
| Any time | explorers, exchanges, indexers | Query `tx_search` with a height range, see [RPC search](#rpc-search). |

## 1. Upgrade the binary {#upgrade}

**Stay on the previous release until the halt.** The release is a coordinated governance upgrade. The upgrade is applied at the plan height by the binary that runs there, so a node keeps its old release running until then. On mainnet, at height 4,881,500, a node still on v3.2.10 stopped with the message `UPGRADE "v3.3.0" NEEDED`. That is the intended behaviour. During the switch there is a short pause with no blocks, and RPC, REST, EVM and SVM endpoints stall or answer with errors. Services that read from your node must ride through it.

### Download and check {#download}

| Package | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

The manifest [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) names the amd64 package and its sha256 (`binary.url`, `binary.sha256`), the upgrade height (`upgradeHeight`) and `minCompatible`. Read on 22 December 2026: the manifest's `version` is `3.3.0`, `upgradeType` `height`, `upgradeHeight` 4,881,500 and `minCompatible` `3.2.10`, and the bundle is 109,615,585 bytes. The manifest lists only the amd64 package; the arm64 sha256 above is the one published with the release.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

The package holds `qorechaind` and a `lib/` folder with the shared libraries `libqorepqc`, `libqoresvm` and `libwasmvmqore_v1` (the folder can gain files in later releases). Check the staged copy as the node's user, before the height, without touching the running node (adjust the path to where the archive unpacked):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### Swap by hand {#manual}

After the halt, replace the binary **and the whole `lib/` folder**, then restart. The node's data stays.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

The paths are a pattern: use the locations of your own installation, and the same library path setting (`LD_LIBRARY_PATH` or a `ld.so.conf.d` entry) you already use.

### Cosmovisor layout {#cosmovisor}

With cosmovisor, create the upgrade folder named after the plan before the height and put the binary and the library folder in it, next to each other, exactly as in the package:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

Make sure the `lib/` folder is found by the process cosmovisor starts (the same library path setting as for the current release, pointing at the upgrade's `lib/`). Run `check-libs` once from that folder before the height.

### After the restart {#after-restart}

1. `qorechaind check-libs` prints `NATIVE_LIBS_OK`.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` returns the height (`0` means not applied yet).
3. `GET /status` on the RPC shows the height rising.

## 2. Validators: the post-quantum key file {#validator-key}

From v3.3.0 a validator has a second key file next to its classical one: `config/priv_validator_pq_key.json` (ML-DSA-65). It signs the post-quantum half of every block vote once post-quantum consensus is active.

- **Back it up like `priv_validator_key.json`**, in the same places, as soon as it exists. After activation a validator cannot sign without it.
- A node that has a classical key but **no post-quantum key file refuses to start.** Restore the backup.
- Only if there is no backup: start the node **once, by hand,** with `--pqc-generate-new-key`, then register the new key (next section). Never put that flag in a service unit or an environment file: it is a one-time action, and a node that creates a new key every start would sign with a key the chain does not know.
- A key the node refused is never deleted: it is moved to `config/priv_validator_pq_key.refused-*.json` and the message tells you the `mv` that puts it back.
- You can also create the file yourself: `qorechaind tx pqc gen-consensus-key` (it refuses to overwrite an existing file).
- A remote signer over tcp needs `priv_validator_signer_id` on the node and `--node-id` on `qore-pq-signer`; a unix socket is preferred. The remote signer ships with the node, as the same release.

## 3. Post-quantum consensus {#pq-consensus}

From activation, every block is signed twice: with the validator's classical key (the commit that partners, light clients and IBC see, unchanged) and with its ML-DSA-65 key (a second commit carried in the block as `pq_last_commit`).

### Register the consensus key {#register-consensus-key}

Run these on the validator host, after the upgrade. The operator account must be able to pay the fee.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

If the operator key lives on another machine, build the transaction on the validator host and sign it where the key is:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

Both keys sign a proof that binds the chain, the operator account and the exact key, so a registration cannot be copied by someone else. A registration costs 100,000 gas for its two proof checks. A new validator registers its key **before** `create-validator`. `--pqc-key` names the operator account's own post-quantum key (made with `tx pqc gen-key`); it is not the validator's consensus key. Run `qorechaind tx pqc cosign --help` for all flags.

### Watch the status {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

The same data over REST: `GET /qorechain/pqc/v1/consensus_status` and `GET /qorechain/pqc/v1/consensus_key/<cons-address>` (20-byte hex or valcons address). The status shows the parameters (`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), the state (`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power` and a `missing` list of bonded validators without a key. Activation needs `covered_power` equal to `bonded_power`.

Live example, testnet, read on 20 December 2026:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

On that day the testnet block at height 12,210,257 carried a `pq_last_commit` with 4 signatures next to the 4 of the classical `last_commit` (`GET /block` on the RPC), and `GET /pq_commit?height=<h>` returned `required: true` with `pq_enable_height` 11,572,700 and an empty `missing_pq_signatures`. `key_change_min_blocks` reads `0` there, which means the default of 17,280 blocks.

### The activation rule {#activation-rule}

- Activation comes at the earliest **43,200 blocks after the upgrade plan height** (about 2.4 days) and **only when 100% of the bonded power has registered keys.** Until then the chain runs as before and the engine logs the missing validators.
- A refused activation stays pending and completes at the first block whose key set covers the validators. Governance can move `activation_height`.
- **After activation** a bonded validator without a key is jailed at the end of a block (event reason `in_set`), and creating or unjailing a validator needs a key. The chain stops only if validators holding more than a third of the power cannot sign at the same time.
- **Changing a key:** a bonded validator can change its post-quantum key at most once per `key_change_min_blocks` (17,280 blocks, about a day; governance can lower it). **A replaced key can never be registered again.** A rotation always goes to a new key, and an older backup of the replaced key is useless afterwards. Create the next key with `gen-consensus-key --next` and register it with `register-consensus-key --next`; the node switches by itself two blocks after the registration.
- After activation, light client attack evidence is refused, so a light client attack can no longer be reported on chain. Double signing is still punished through duplicate vote evidence, with both votes verified post-quantum.

Mainnet note: post-quantum consensus is active. The activation height is 4,924,700, and [block 4,924,701](https://rpc.qore.host/block?height=4924701) (24 December 2026, 19:38:13 UTC) is the first block that carries `pq_last_commit`. Since block 4,924,700 every validator vote must carry a valid Ed25519 and a valid ML-DSA-65 signature, classical-only votes are refused, and a block needs post-quantum signatures from more than two thirds of the voting power. In the first 216 blocks all 8 validators signed every block with both keys. Read the current state at [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status). Testnet note: it is also active on the testnet (see the status above).

## 4. Hybrid p2p {#hybrid-p2p}

Two v3.3.0 nodes open their encrypted connection with a hybrid exchange (X25519 plus ML-KEM-768). A v3.3.0 node and an older node connect with the classical handshake as long as `allow_classical_peers` is true, so a node that starts early or late is not cut off, and a node can block-sync from an old snapshot with v3.2.10 up to the plan height.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- **A `config.toml` written by an earlier release has no `allow_classical_peers` line.** The default (true) then applies. Add the line under `[p2p]` to control it.
- `pq_peer_pins` lists `node_id:fingerprint` pairs. A pinned peer is always hybrid and authenticated by its post-quantum node key. Each node logs its fingerprint at start and keeps it in `config/node_pq_key.json`. Pin each validator to its sentries and each sentry to its validator and to the other sentries, and keep `pex = false` on validators.
- Downgrade protection: a stripped hybrid offer is refused (`post-quantum handshake downgrade detected`). This holds against a classical attacker. Against an attacker who can break the classical exchange, only `pq_peer_pins` or `allow_classical_peers = false` protect. Public RPC and archive nodes left on `true` stay open to a downgrade.
- The setting is process-wide. With `false`, a third-party tcp remote signer without the hybrid exchange is refused too; `qore-pq-signer` over tcp is hybrid-only.

### The safe order {#p2p-order}

1. Upgrade every node and let the fleet settle on v3.3.0.
2. Watch the Prometheus gauge for classical peers (its name ends in `p2p_classical_peers`) and the log line `Peer connected with the classical handshake`.
3. **Validators first, and only when** that gauge is **0** on the validator **and** every one of its sentries runs v3.3.0. A validator with `pex = false` whose sentries are still classical ends up with no peers, misses blocks and can be jailed for downtime.
4. Set `allow_classical_peers = false` on the validator and restart it.
5. **Sentries last,** once the validators behind them are done.
6. Public RPC and archive nodes may stay `true` so late nodes can still sync up to the plan height.

**Rollback:** set `true` and restart.

## 5. State sync {#state-sync}

A new node that joins by state sync needs a post-quantum root of trust, because the classical light client alone cannot check a post-quantum commit. In `config.toml`:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- **`trust_pq_hash`:** the second half (64 hex characters) of `keys.binding` in the answer of `GET /pq_commit?height=<trust_height>`, read from two nodes you trust, like `trust_hash`. Use a `trust_height` at or after the activation height (mainnet 4,924,700, testnet 11,572,700).
- **`allow_classical_only = true`:** only while the network has never scheduled post-quantum consensus. A snapshot of a chain where it is on is refused under this setting.
- With neither setting, a node with state sync enabled does not start. Setting both is refused in a hand-edited file.
- Docker: `docker-compose.node.yml` passes `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY` and `TRUST_PERIOD` (default `168h0m0s`) to `join-network.sh`. With both `TRUST_PQ_HASH` and `ALLOW_CLASSICAL_ONLY` set, the post-quantum root wins. See the [exchange guide](/developer-guide/exchange-integration#v330-node-settings).

## 6. RPC search limits {#rpc-search}

`tx_search` and `block_search` now refuse a query that matches more than `max_search_matches` transactions or blocks, before they read any of them. The default is **100,000** (`config.toml`, `[rpc]`; a `config.toml` written by an earlier release keeps this default too). `0` removes the limit. The refusal on the testnet, read on 20 December 2026:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

Query by height range instead. It is about 15 times cheaper than an unranged query that matches 100,000 results:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

The query text is `tx.height >= A AND tx.height <= B`, optionally with `AND message.sender='<address>'` or another event filter. An account history query (a hot wallet) that matches fewer than 100,000 transactions keeps working without a range. On `block_search`, use `block.height >= A AND block.height <= B`; a narrow range returned blocks on the testnet. A wide `block_search` such as `block.height>1` did not answer within 60 seconds on the public testnet node; do not rely on wide `block_search` queries.

Other node settings:

| Setting | Where | Default | Meaning |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | Matches above this are refused. 0 removes it. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | Further searches wait for a slot. 0 removes it. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | Number of REST/gRPC transaction searches at once; others wait up to `tx-search-wait-timeout` (default 5 s), then get `ResourceExhausted` and can retry. A value of 0 or below means the default. |

The SDKs' published search helpers accept a height range as two extra conditions in the events query: `tx.height>=A` and `tx.height<=B`.

## Mistakes we see (FAQ) {#faq}

**The node restarts in a loop with a message about a missing library or a wrong library version.** You replaced `qorechaind` but left the old `lib/` folder. Replace both: the whole folder, not single files, then run `qorechaind check-libs`. It must print `NATIVE_LIBS_OK`.

**The validator refuses to start and talks about `priv_validator_pq_key.json`.** The node has a classical key but no post-quantum key file. Restore `config/priv_validator_pq_key.json` from your backup. Only if you have no backup, start once by hand with `--pqc-generate-new-key` and then run `register-consensus-key`. Until the key is registered and active, the validator cannot sign post-quantum votes.

**I registered a new key and now the old one is refused.** A replaced key can never be registered again, and you can change a key only once per `key_change_min_blocks`. Keep the backup of the key that is registered now, not an older one.

**The upgrade seems stuck at the height.** That is the halt. A v3.2.10 node stops with `UPGRADE "v3.3.0" NEEDED` until you swap the binary and `lib/`. A node that stays on v3.2.10 after the height is not on the chain.

**My validator lost all its peers after I set `allow_classical_peers = false`.** A sentry was still on v3.2.10 or on classical peers, and the validator (with `pex = false`) had no other route. Set the value back to `true`, restart, upgrade the sentries, check the classical-peers gauge, then try again. Order: validators first when their sentries run v3.3.0, then the sentries.

**I set the setting but nothing changed.** An older `config.toml` has no `allow_classical_peers` line. Add it under `[p2p]`.

**New node refuses to start with state sync on.** Neither `trust_pq_hash` nor `allow_classical_only = true` is set. See [state sync](#state-sync).

**`tx_search` returns "more than 100000 transactions".** Add `tx.height >= A AND tx.height <= B` to the query, or raise `max_search_matches` on a node you run yourself.

**The validator was jailed after the activation.** A bonded validator without a registered consensus key is jailed once post-quantum consensus is active. Register the key, then unjail (`tx slashing unjail`; unjail needs a key too).

## Limits {#limits}

- Post-quantum consensus covers validator block signatures. The classical commit that light clients and IBC see is unchanged, and it does not make IBC, bridges, relayers or partners' connections post-quantum.
- Hybrid p2p protects against a recorded-and-decrypted-later attack on the connection. It does not authenticate a peer that is not pinned beyond its node id.
- This page does not cover the features that are built into v3.3.0 but opening on mainnet step by step through governance (the Solana-compatible lane, the QCB bridge, the Quantum Vault, IBC through QORel, USDT gas and extra EVM precompiles). They are live on the testnet now. They change nothing in the steps above.
- Not tested for this page: the arm64 package (checksum taken from the release, the file itself was not downloaded), a cosmovisor upgrade, `register-consensus-key` against a running validator, and sending the consensus-key transactions (validators send those; the command help was checked on the v3.3.0 release build).
