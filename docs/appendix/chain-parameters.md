---
slug: /appendix/chain-parameters
title: Chain Parameters
sidebar_label: Chain Parameters
sidebar_position: 2
---

# Chain Parameters

Consolidated reference of the module parameters of the QoreChain networks, grouped by module. Parameters can be queried with `qorechaind query <module> params` where the module has a params query (`pqc`, `amm`, `crossvm`, `lightnode`, `multilayer`, `reputation`, `rlconsensus`; `ai`, `qca`, `rdk`, `bridge`, `abstractaccount` and `gasabstraction` use `config`), and over REST only for the routes listed in the [REST / gRPC reference](/api-reference/rest-grpc-endpoints). The `x/inflation` parameters are also served over REST on mainnet since v3.2.3 (`/qorechain/inflation/v1/params`). On 11 December 2026 the `ai` and `fairblock` configurations and the `xqore` parameters answered over REST on both networks; the `qca` configuration is not served over REST (501). Since v3.2.6 (mainnet, 4 November 2026) the `pqc`, `rlconsensus` and `reputation` parameters are served over REST on both networks, and the `crossvm` and `rdk` parameters are served on both since v3.2.5.

:::note
Values shown were read live from mainnet **`qorechain-vladi`** (EVM chain ID **9801**; it now runs release **v3.3.0**, applied at height 4,881,500 on 22 December 2026 by governance proposal 22; v3.2.10 was applied at height 4,653,500 on 9 December 2026 by expedited governance proposal 21; v3.2.9 was applied at height 4,420,000 on 26 November 2026 by proposal 18, v3.2.8 was applied at height 4,273,000 on 18 November 2026 by proposal 17, v3.2.7 was applied at height 4,164,600 on 12 November 2026 by proposal 16, v3.2.6 was applied at height 4,020,000 on 4 November 2026 and v3.2.5 at height 3,906,833 on 29 October 2026) on 23 October 2026 (genesis values unless a governance proposal changed them; those are noted), the core-module rows were re-read on 27 October 2026, the rows that depend on v3.2.5 were re-read on 30 October 2026, and the `pqc`, `reputation` and `rlconsensus` parameter tables were compared with the mainnet REST answers on 4 November 2026, on v3.2.6 (no value differed; these readings pre-date v3.2.7, v3.2.8 and v3.2.9, apart from the rows that name a later date, and the date on each row is the last time it was read). The testnet **`qorechain-diana`** (EVM chain ID **9800**) runs release **v3.3.0** (applied 8 December 2026 at height 11,529,500; it ran v3.2.10 from 24 November, v3.2.9 from 20 November, v3.2.8 from 12 November, v3.2.7 from 6 November and v3.2.6 from 27 October 2026; the values below were read on earlier releases except where a row names a later date). Its values are identical to mainnet except where stated; the remaining differences are collected in [Differences between testnet and mainnet](#testnet-differences). Durations given in blocks convert at the measured mainnet block time of about 4.8 seconds (the testnet produces a block about every 1.5 seconds; both measured 11 December 2026).
:::

---

## PQC Module (`x/pqc`)

| Parameter                  | Value                      | Description                                                              |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | Post-quantum signatures are the primary scheme                           |
| `allow_classical_fallback` | `false`                    | Classical-only fallback is closed; Cosmos-lane txs must be hybrid        |
| `min_security_level`       | `5`                        | Minimum NIST security level for a registered algorithm                   |
| `default_migration_blocks` | `1,000,000`                | Default length of a governance-started algorithm migration (about 56 days at ≈4.8 s blocks) |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2` (required)             | Enforcement mode: 0=disabled, 1=optional, 2=required                     |

The algorithm registry (id 1 `dilithium5`, id 2 `mlkem1024`) is chain state rather than a parameter. Keys are registered explicitly with `MsgRegisterPQCKey` or `MsgRegisterPQCKeyV2`; there is no auto-registration. Since v3.2.3 the chain refuses weak, degenerate and already-used public keys, and `MsgRegisterPQCKeyV2` accepts a proof of possession (`tx pqc register-key-v2 ... --pqc-key <name>`) that the chain verifies when present. It was optional until v3.3.0. From v3.3.0 (testnet since 8 December 2026, mainnet from height 4,881,500) it is required for every new registration on both networks: a registration without it is refused before it enters a block (no fee), an invalid proof that reaches a block is refused with `pqc` code 231 and the fee is charged, and the legacy `MsgRegisterPQCKey` is refused. Keys registered earlier keep working and can be proven later with `tx pqc prove-key`.

### EVM authorisation window limits {#evm-window-limits}

The bounds of an [EVM authorisation window](/getting-started/first-transaction#evm-window) are protocol constants rather than module parameters:

| Bound | Value |
| ----- | ----- |
| Maximum `blocks` | 17,280 (about 23 hours at ≈4.8 s blocks) |
| Maximum `max_txs` | 1,000 |
| `max_value` | greater than 0 (uqor; transferred value plus the maximum fee of each transaction) |
| Maximum `allowed_targets` | 16 recipient addresses (optional scope, v3.2.3) |

A window can also be narrowed with `native_only` (plain native QOR transfers only) from v3.2.3. `allowed_targets` limits which contracts and tokens may be touched, not how much: a listed token admits any amount, including `approve`. Windows bound only classically signed EVM-lane transactions; hybrid-signed Cosmos messages (cross-VM calls, authz) are outside them.

---

## AI Module (`x/ai`)

The module's configuration (`qorechaind query ai config`):

| Parameter           | Value                  | Description                                                                 |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | Anomaly score above which the ante handler flags a transaction              |
| `routing_strategy`  | `reputation_weighted`  | Routing strategy                                                            |
| `risk_threshold`    | `0.8`                  | Risk score threshold                                                        |
| `max_tx_per_minute` | `600`                  | Per-sender transaction limit on the Cosmos lane, counted over a 30-block window (about 144 s at ≈4.8 s blocks; the name is historical). Enforced since v3.2.0; the default is 10 |
| `max_evm_tx_per_minute` | unset (`0`) | Separate per-sender limit for the EVM lane; `0` means `max_tx_per_minute` applies. The count is shared by both lanes |
| `anomaly_action` | unset (flag) | `flag` scores, records and emits an event without refusing; `reject` also refuses a transaction scored above `anomaly_threshold` |

The fraud-scoring weights and severity thresholds described on the [AI Engine](/architecture/ai-engine) page are detector constants, not module parameters.

---

## Reputation Module (`x/reputation`)

| Parameter   | Value  | Description                                          |
| ----------- | ------ | ---------------------------------------------------- |
| `alpha`     | `0.30` | Weight for uptime score (S\_i) in reputation formula |
| `beta`      | `0.35` | Weight for participation score (P\_i)                |
| `gamma`     | `0.20` | Weight for community score (C\_i)                    |
| `delta`     | `0.15` | Weight for tenure score (T\_i)                       |
| `lambda`    | `1000` | Time-decay scale for historical scores               |
| `min_score` | `0.10` | Floor for a reputation score                         |

Reputation formula: `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i` with time decay applied to historical scores.

---

## QCA Module (`x/qca`)

:::note Implemented, not yet active
The Triple-Pool CPoS logic is implemented in `x/qca` and these parameters are on chain, but they are **not yet wired into block production, rewards, slashing or the governance tally**. Slashing in force is the standard `x/slashing` module (see [Staking, slashing, governance, fees and EVM](#core-modules)). See [Consensus Mechanism](/architecture/consensus-mechanism).
:::

The configuration (`qorechaind query qca config`):

| Parameter                       | Value               | Description                                           |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | Genesis setting for reputation weighting              |
| `min_reputation_score`          | `0.1`               | Minimum reputation score                              |
| `pool_classification_interval`  | `1000` blocks       | Blocks between pool classifications                   |
| `pool_weight_rpos`              | `0.40`              | Proposal weight of the RPoS pool                      |
| `pool_weight_dpos`              | `0.35`              | Proposal weight of the DPoS pool                      |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | Minimum delegation for the DPoS pool (10,000 QOR)   |
| `pool_rep_percentile_rpos`      | `70`                | Reputation percentile for the RPoS pool               |
| `bonding_alpha`                 | `0.1`               | Bonding-curve parameter                               |
| `bonding_beta`                  | `1.0`               | Bonding-curve parameter                               |
| `bonding_phase_multiplier`      | `1.5`               | Bonding-curve phase multiplier                        |
| `slashing_base_rate`            | `0.01`              | Progressive-slashing base rate                        |
| `slashing_escalation_factor`    | `1.5`               | Progressive-slashing escalation factor                |
| `slashing_max_penalty`          | `0.33`              | Progressive-slashing maximum penalty                  |
| `slashing_decay_halflife`       | `100,000` blocks    | Progressive-slashing decay half-life                  |
| `qdrw_enabled`                  | `false`             | QDRW tallying is disabled                             |
| `qdrw_xqore_multiplier`         | `2.0`               | xQORE weight in the QDRW formula                      |
| `qdrw_rep_min_multiplier`       | `0.5`               | Lower bound of the reputation multiplier              |
| `qdrw_rep_max_multiplier`       | `2.0`               | Upper bound of the reputation multiplier              |

---

## Burn Module (`x/burn`)

| Parameter              | Value                        | Description                                           |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | Fraction of the fee collector burned                  |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | Flat burn fee for contract creation                   |
| `ai_service_burn_rate` | `0.50`                       | Fraction of AI service fees burned                    |
| `bridge_burn_rate`     | `1.00`                       | Fraction of bridge fees burned                        |
| `failed_tx_burn_rate`  | `0.10`                       | Fraction of failed-transaction gas burned (applied by the chain since v3.2.2) |
| `validator_share`      | `0.37`                       | Fraction distributed to validators                    |
| `treasury_share`       | `0.20`                       | Fraction sent to the treasury                         |
| `staker_share`         | `0.10`                       | Fraction distributed to stakers                       |
| `light_node_share`     | `0.03`                       | Fraction distributed to light nodes                   |
| `enabled`              | `true`                       | Module activation flag                                |

The fee split is **37 / 30 / 20 / 10 / 3** across validators, burn, treasury, stakers and light nodes; the shares must sum to `1.00`. A `milestone_burn_schedule` also exists. See [Tokenomics](/architecture/tokenomics).

The values above are mainnet's. The testnet (v3.3.0, read 14 December 2026) has `gas_burn_rate` `0.10`, `validator_share` `0.40`, `staker_share` `0.12` and a further `developer_share` of `0.15` (paid to the community pool while `developer_address` is empty, as it is there); it also splits emission separately from fees. See [Differences between testnet and mainnet](#testnet-differences).

---

## xQORE Module (`x/xqore`)

:::caution Not yet available on-chain
The xQORE module's accounting exists, but there is **no lock or unlock transaction** on either network: no QOR can currently be locked, and no xQORE has been minted. Only read queries exist (`GET /qorechain/xqore/v1/params`, `/position/{address}` and `/totals`, and `qorechaind query xqore`), and the totals are zero (checked 11 December 2026). The values below are the genesis configuration.
:::

| Parameter                 | Value                  | Description                                          |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | Voting-power multiplier for xQORE holders            |
| `min_lock_amount`         | `1,000,000 uqor`       | Minimum amount to lock (1 QOR)                       |
| `penalty_burn_rate`       | `0.0`                  | Fraction of exit penalties burned (all are redistributed) |
| `rebase_interval`         | `100` blocks           | Blocks between PvP rebase events                     |
| `enabled`                 | `true`                 | Module activation flag                               |

Exit penalties: 50 % (lock shorter than 30 days), 35 % (30–90 days), 15 % (90–180 days), 0 % (over 180 days). Lock multipliers: 1.0 / 1.2 / 1.4 / 1.7 / 2.0 at 0 / 90 / 180 / 365 / 730 days.

---

## Inflation Module (`x/inflation`)

| Parameter              | Value                   | Description                                           |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule` (legacy) or `fixed` (since v3.1.94)        |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86,000 QOR) | Minted per epoch in fixed mode (16,239 QOR before governance proposal 10, 19 October 2026) |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590,000,000 QOR) | Hard cumulative ceiling (114,285,714 QOR before proposal 10) |
| `epoch_length`         | `43,200` blocks         | Blocks per epoch (about 57.6 hours at ≈4.8 s blocks)  |
| `schedule`             | 17.5 %, 11 %, 7 %, 7 %, 2 % | Legacy year-based rates, unused in fixed mode     |
| `enabled`              | `true`                  | Module activation flag                                |

The module mints this emission into the fee collector until the cap is reached. The first epoch at 86,000 QOR starts at block 3,672,000. On 23 October 2026 (epoch 86) 105,420,896.21 QOR had been minted and 484,579,103.79 QOR remained under the cap (`GET /qorechain/inflation/v1/epoch_info`). See [Tokenomics](/architecture/tokenomics#supply-and-emission).

---

## RL Consensus Module (`x/rlconsensus`)

The `x/rlconsensus` module implements **PRISM**, the reinforcement-learning optimization layer. On mainnet it is in observation mode: no policy weights are loaded, so it tunes nothing, and the four PRISM control messages are switched off by the circuit breaker (see [Circuit Breaker Status](#circuit-breaker)). On the testnet the agent runs in **shadow mode** with a small demonstration policy loaded: it observes every 10 blocks and records a proposed action without changing any value. The table gives the mainnet values; the testnet differs only in `agent_mode` (`0`, shadow). Both networks serve them over REST (`GET /qorechain/rlconsensus/v1/params`, since v3.2.6; mainnet answered 200 with the values below on 4 November 2026). The mainnet agent has taken no step (`total_steps` `0`).

| Parameter                        | Value          | Description                                                   |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | Module activation flag                                        |
| `observation_interval`           | `10`           | Blocks between PRISM observation samples                      |
| `agent_mode`                     | `1` (conservative) | Agent mode: 0=shadow, 1=conservative, 2=autonomous, 3=paused |
| `max_change_conservative`        | `0.10`         | Maximum parameter change per action in conservative mode      |
| `max_change_autonomous`          | `0.25`         | Maximum parameter change per action in autonomous mode        |
| `circuit_breaker_window`         | `50`           | Circuit-breaker window                                        |
| `circuit_breaker_threshold`      | `0.50`         | Circuit-breaker threshold                                     |
| `reward_weight_throughput`       | `0.30`         | Reward weight for throughput                                  |
| `reward_weight_finality`         | `0.25`         | Reward weight for finality                                    |
| `reward_weight_decentralization` | `0.20`         | Reward weight for decentralization                            |
| `reward_weight_mev`              | `0.15`         | Reward weight for MEV                                         |
| `reward_weight_failed_txs`       | `0.10`         | Reward weight for failed transactions                         |
| `default_block_time_ms`          | `5000`         | Default block time in the observation baseline (not the live block time) |
| `default_base_gas_price`         | `100`          | Default base gas price in the observation baseline            |
| `default_validator_set_size`     | `100`          | Default validator-set size in the observation baseline        |

---

## Bridge Module (`x/bridge`)

:::caution Not live
All 37 chain configurations are in `pending` status on both networks and no bridge operation has been created. Mainnet has no bridge validator and no IBC channel. The testnet has three bridge validators registered for testing and ten open ICS-20 transfer channels to public test networks (checked 11 December 2026). See [Bridge Architecture](/architecture/bridge-architecture).
:::

`GET /qorechain/bridge/v1/config`:

| Parameter                  | Value                       | Description                                       |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | Validators required for the attestation set       |
| `attestation_threshold`    | `7`                         | Attestations required                             |
| `challenge_period_secs`    | `86400`                     | Challenge period (24 hours)                       |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100,000 QOR) | Transfers above this wait for the challenge period |
| `enabled`                  | `true`                      | Module activation flag                            |

Per-chain settings (`min_confirmations`, `max_single_transfer`, `daily_limit`) live in each chain configuration, not in the module parameters.

---

## Multilayer Module (`x/multilayer`)

| Parameter                      | Value            | Description                                       |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10` (testnet: `64`) | Maximum number of registered sidechains       |
| `max_paychains`                | `50`             | Maximum number of registered paychains            |
| `min_anchor_interval`          | `100`            | Minimum anchor interval (blocks)                  |
| `max_anchor_interval`          | `1000`           | Maximum anchor interval (blocks)                  |
| `default_challenge_period`     | `86400` s        | Default challenge period (1 day)                  |
| `min_sidechain_stake`          | `1,000,000,000`  | Minimum stake to register a sidechain (1,000 QOR) |
| `min_paychain_stake`           | `100,000,000`    | Minimum stake to register a paychain (100 QOR)    |
| `routing_enabled`              | `true`           | Cross-layer routing enabled                       |
| `routing_confidence_threshold` | `0.6`            | Confidence threshold for automatic routing        |
| `cross_layer_fee_bundling`     | `true`           | One fee payment can cover several layers          |

---

## Cross-VM Module (`x/crossvm`)

| Parameter             | Value   | Description                                    |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | Maximum cross-VM message size in bytes (64 KB) |
| `max_queue_size`      | `1000`  | Maximum pending messages in the cross-VM queue |
| `queue_timeout_blocks`| `100`   | Blocks before a pending message is timed out   |
| `enabled`             | `true`  | Module activation flag                         |
| `bridge_allowed_targets` | `[]` (empty) on mainnet; on the testnet eight `cosmwasm:qor1...` entries and one `svm:` entry, the System program `svm:11111111111111111111111111111111` (read 11 December 2026; the list changes with governance) | Governance-managed allowlist of contract targets the cross-VM bridge may call (v3.2.5); an empty list allows none |
| `bridge_target_pins` | empty on mainnet; one entry per pinned contract on the testnet | Binds an allowlist entry to the code the contract must run |
| `max_pending_per_sender` | `100` | Maximum queued calls one sender may have pending |
| `max_cosmos_tx_gas` | `50000000` | Maximum gas limit one Cosmos-lane transaction may declare |
| `record_retention_blocks` | `100000` | How long finished queued-call records are kept |
| `max_block_wasm_gas` | `3000000` | QoreChain Native execution budget per block |
| `max_tx_wasm_share_bps` | `5000` | Share of that budget one transaction may use (basis points) |
| `max_block_level_wasm_gas` | `10000000` | Limit for one contract call made outside a transaction |
| `queue_wasm_reserve_bps` | `2500` | Share of the block budget reserved for the queue |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | Budget use above which the congestion factor rises, and its ceiling (`wasm_congestion_factor_micro` reports the current factor; `1000000` is 1.0) |
| `max_block_upload_bps` | `5000` | Code-upload pool per block, as a share of the transaction budget |
| `max_queue_timeouts_per_block` | `100` | Maximum queued calls timed out in one block |

On the testnet, governance proposal 32 (passed 3 November 2026) activated the EVM to QoreChain Native bridge precompile at `0x...0901` and filled the allowlist; it is tested, see [Version History](/appendix/version-history#v327). Since v3.2.10 the testnet bridge also reaches allowlisted SVM programs (see [EVM to SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `MsgCrossVMCall` is still switched off on mainnet by the circuit breaker and is not on the testnet list (both lists read 29 November 2026). The directions that exist are listed in [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what). Since v3.2.5 both networks serve these values over REST (`GET /qorechain/crossvm/v1/params`); before v3.2.5 mainnet answered 501.

---

## SVM Module (`x/svm`)

Genesis values:

| Parameter               | Value        | Description                                  |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | Maximum program binary size in bytes (10 MB) |
| `max_account_data_size` | `10485760`   | Maximum account data size in bytes (10 MB)   |
| `compute_budget_max`    | `1400000`    | Maximum compute units per transaction (1.4M) |
| `lamports_per_byte`     | `3480`       | Rent cost per byte in lamports               |
| `rent_exemption_multi`  | `2.0`        | Years of rent required for exemption         |
| `enabled`               | `true`       | Module activation flag                       |
| `svm_slot_offset`       | `0`          | Slot offset                                  |
| `default_sig_scheme`    | `0`          | Default signature scheme                     |
| `max_cpi`               | `4`          | Maximum cross-program-invocation depth       |

The table shows genesis values. On 29 November 2026 `GET /qorechain/svm/v1/params` showed `enabled` `false` on mainnet, where the SVM transaction lane is closed, and `enabled` `true` on the testnet, where it is open (see [Networks](/appendix/networks)).

Both networks also report limits on the value the SVM holds and moves. On 14 December 2026:

| Parameter | Mainnet | Testnet | Description |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000` (10,000 QOR) | Cap on the uqor the SVM module account holds; `0` is no cap |
| `max_custody_hard_uqor` | `0` | `1000000000000` (1,000,000 QOR) | Absolute ceiling on the same balance; `0` is no ceiling |
| `max_account_excess_uqor` | `0` | `10000000000` (10,000 QOR) | Cap on what one account holds above its rent-exempt minimum; `0` is no cap |

The testnet (v3.3.0) reports further fields: `deploy_mode` (`PERMISSIONLESS`), `xvm_link_allow_upgradeable` (`true`), `xvm_bridge_any_cpi` (`false`) and per-transaction, per-signer, chain-wide and window value limits, all `0` (no limit). Mainnet's SVM lane is closed.

---

## RDK Module (`x/rdk`)

`qorechaind query rdk config`:

| Parameter                   | Value                | Description                                   |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100` (testnet: `200`) | Maximum registered rollups                  |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| Minimum operator stake (10,000 QOR)           |
| `rollup_creation_burn_rate` | `0.01`               | Fraction of the creation stake burned (1%)    |
| `default_challenge_window`  | `604,800` s (testnet: `3,600` s) | Default challenge window (7 days; 1 hour on the testnet) |
| `max_da_blob_size`          | `2,097,152`          | Maximum DA blob size in bytes (2 MB)          |
| `blob_retention_blocks`     | `432,000`            | Blocks to retain DA blobs (about 24 days at ≈4.8 s blocks) |
| `max_batches_per_block`     | `10`                 | Maximum batches processed per block           |

The same values are served over REST at `GET /qorechain/rdk/v1/params` on both networks since v3.2.5 (checked 30 October 2026). Since v3.2.5 these RDK parameters are changed by governance. No rollup has been created on mainnet; the testnet has rollups (30 listed, 27 of them active, on 11 December 2026).

---

## FairBlock Module (`x/fairblock`)

Genesis values. `GET /qorechain/fairblock/v1/config` answers on both networks and showed the same values on 11 December 2026:

| Parameter            | Value   | Description                                 |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | FairBlock tIBE encryption is disabled       |
| `tibe_threshold`     | `5`     | Minimum decryption key shares required      |
| `decryption_delay`   | `3`     | Blocks after finalization before decryption |
| `max_encrypted_size` | `65536` | Maximum encrypted payload size in bytes     |

---

## Gas Abstraction Module (`x/gasabstraction`)

Genesis configuration (`enabled = true`, `native_denom = uqor`):

| Token Denom | Conversion Rate | Description            |
| ----------- | --------------- | ---------------------- |
| `uqor`      | `1.0`           | Native QOR token (1:1) |
| `ibc/USDC`  | `1.0`           | IBC-bridged USDC       |
| `ibc/ATOM`  | `10.0`          | IBC-bridged ATOM       |

The conversion rate is the rate used when converting a fee paid in that token.

:::note No accepted IBC fee token
No IBC channel is open on mainnet, so no `ibc/USDC` or `ibc/ATOM` can exist there. The testnet has IBC channels, but its accepted-token list is also `uqor` only (the live list on both networks contains only `uqor`). Fees are paid in `uqor`.
:::

---

## Light Node Module (`x/lightnode`)

| Parameter                | Value              | Description                                          |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | Fee to register a light node                   |
| `heartbeat_interval`     | `1000` blocks      | Blocks between required heartbeats (about 80 minutes at ≈4.8 s blocks) |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1,000 QOR) | Minimum stake delegated by the operator |
| `reward_share`           | `0.03`             | Share of the fee collector set aside for light nodes |
| `min_uptime_for_rewards` | `0.80`             | Minimum uptime fraction for reward eligibility       |
| `max_light_nodes`        | `10,000`           | Maximum registered light nodes                       |
| `heartbeat_grace_period` | `100` blocks       | Grace period for a late heartbeat                    |

Reward accounting is live. `GET /qorechain/lightnode/v1/reward_pool` reports the pool (`balance`, `reserved`, `outstanding`, `payable`, `distributable`) and the per-node reward bound. Since v3.2.3 the bound is `max_reward_per_month_per_node`, **2,000 QOR (`2000000000` uqor) per node per 30 days**, prorated by block time and scaled by the node's uptime; the older per-block value (`max_reward_per_block_per_node`, `1713` uqor) is still reported. On 11 December 2026 the mainnet pool held a reserve of about 10,325.9 QOR (`reserved`). Registration is open and licence-gated: on that date twelve `lightnode_operator` licences had been granted on each network and four light nodes were registered on each (three of them active on mainnet) (`GET /qorechain/license/v1/holders/lightnode_operator`, `GET /qorechain/lightnode/v1/stats`). See [Light Node](/light-node/overview#reward-program-status) and [Tokenomics](/architecture/tokenomics#stranded-and-reserve).

---

## AMM Module (`x/amm`)

| Parameter               | Value                         | Description                         |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | Swap fee (0.30%)                    |
| `protocol_fee_bps`      | `10`                          | Protocol fee share (0.10%)          |
| `min_liquidity`         | `1000`                        | Minimum liquidity                   |
| `max_pools_per_creator` | `50`                          | Maximum pools per creator           |
| `lp_token_decimals`     | `6`                           | LP share display decimals (shares are ledger entries, not tokens) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | Fee to create a pool                |
| `max_swap_impact_bps`   | `500`                         | Maximum price impact of a swap (5%) |
| `enabled`               | `true`                        | Module activation flag              |

Mainnet has no pool; the testnet has pools (7 on 11 December 2026). `MsgPausePool` / `MsgResumePool` are switched off on mainnet.

---

## Smart Accounts (`x/abstractaccount`)

:::caution Switched off on mainnet
On mainnet `enabled` is `false` (the testnet has it `true`, checked 27 October 2026): registering an authenticator, executing through one and creating a smart account are all refused while it is off. Check `GET /qorechain/abstractaccount/v1/config` before building on these features.
:::

| Parameter             | Value    | Description                      |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false` (testnet: `true`) | Module activation flag |
| `max_session_keys`    | `10`     | Maximum session keys per account |
| `max_spending_rules`  | `5`      | Maximum spending rules           |
| `default_session_ttl` | `86400` s| Default session-key lifetime     |

---

## Time-Locked Staking Module (`x/stakingtier`)

`GET /qorechain/stakingtier/v1/params`, read on 14 December 2026; the same on both networks:

| Parameter | Value | Description |
| --- | --- | --- |
| `enabled` | `true` | Module activation flag |
| `lock_tiers` | 3, 6 and 12 months | Lock terms |
| `min_lock_amount` | `10000000` uqor (10 QOR) | Minimum amount of one lock |
| `early_unlock_penalty_bps` | `500` (5%) | Penalty burned when a lock is ended early |

The response also carries bonus settings, which are not a promised return and can be changed by governance. See [Time-locked staking](/user-guide/staking-and-delegation#time-locked-staking).

---

## Staking, Slashing, Governance, Fees and EVM {#core-modules}

Standard Cosmos SDK and EVM modules, all read live on mainnet on 27 October 2026 (unchanged from the earlier readings). The testnet matches except for the governance voting periods, the active EVM precompiles and the QoreChain Native instantiate permission (see [Differences between testnet and mainnet](#testnet-differences)).

| Module | Parameter | Value |
| --- | --- | --- |
| Staking | `unbonding_time` | 1,814,400 s (21 days) |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| Slashing | `signed_blocks_window` | 10,000 blocks (about 13 hours at ≈4.8 s blocks) |
| | `min_signed_per_window` | 5 % (a validator that signs fewer than 5 % of the window is jailed) |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | 1 % |
| | `slash_fraction_double_sign` | 5 % |
| Governance | `min_deposit` | 10,000,000 uqor (10 QOR) |
| | `max_deposit_period` / `voting_period` | 172,800 s (2 days) each |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| Distribution | `community_tax` | 0.02 |
| Fee market | `min_gas_price` | 0.1 uqor per gas |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| Block | `max_gas` (read 11 December 2026) | 500,000,000 |
| EVM | gas cap per transaction (`GET /qorechain/pqc/v1/evm_limits`, read 11 December 2026) | 16,777,216 on both networks (mainnet read 22 December 2026 after v3.3.0; it was 30,000,000 before) |
| EVM | `precompile_input_max_bytes` (same route, read 14 December 2026) | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor` (18 decimals) |
| | contract create / call access | permissionless |
| | `active_static_precompiles` | empty on mainnet (no EVM precompile is active; the testnet has twelve active, see below) |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## Circuit Breaker Status {#circuit-breaker}

The chain can switch individual message types off with the Cosmos SDK circuit breaker, controlled by the foundation operations account and governance. A disabled message type is rejected at the ante handler on every lane. The live list is at `GET /cosmos/circuit/v1/disable_list`.

**Mainnet (29 November 2026, 17 entries):** authz `MsgGrant`; vesting-account creation (`MsgCreateVestingAccount`, `MsgCreatePermanentLockedAccount`, `MsgCreatePeriodicVestingAccount`); QoreChain Native `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2`; AMM `MsgPausePool`, `MsgResumePool`; `crossvm.MsgCrossVMCall`; `multilayer.MsgUpdateLayerStatus`; `pqc.MsgDeprecateAlgorithm`, `pqc.MsgDisableAlgorithm`; and the four PRISM control messages (`MsgSetAgentMode`, `MsgUpdatePolicy`, `MsgUpdateRewardWeights`, `MsgResumeAgent`). The EVM lane (`MsgEthereumTx`) is **open**: it was switched off from 16 to 25 September and reopened by the v3.2.0 upgrade.

**Testnet (29 November 2026, 1 entry):** the QoreChain Native `MsgStoreCode` (contract upload). Instantiation is not switched off there. Earlier, on 7 November 2026, the list also held the SVM `MsgExecuteProgram` (paused by testnet governance proposal 31).

Every message type that is not on a network's list is enabled there, including the standard bank, staking, governance, distribution and `x/pqc` registration messages. On mainnet the list includes authz `MsgGrant`. The list is governance-controlled and can change; always query it.

---

## Differences between testnet and mainnet {#testnet-differences}

Read live on 27 October 2026 and re-checked on 30 October 2026 after the v3.2.5 upgrade; the routes, the parameter tables named above, the circuit breaker count, the precompile list and the proposal were re-read on mainnet on 4 November 2026 after v3.2.6. Mainnet `qorechain-vladi` runs **v3.3.0** (since height 4,881,500, 22 December 2026, governance proposal 22; v3.2.10 was applied at height 4,653,500 on 9 December 2026 by expedited governance proposal 21, v3.2.9 was applied at height 4,420,000 on 26 November 2026, v3.2.8 was applied at height 4,273,000 on 18 November 2026, v3.2.7 was applied at height 4,164,600 on 12 November 2026, v3.2.6 at height 4,020,000 on 4 November 2026, v3.2.5 was applied at height 3,906,833 on 29 October 2026 and v3.2.4 at height 3,742,566 on 23 October 2026). The testnet `qorechain-diana` has run **v3.3.0** since height 11,529,500 (8 December 2026, expedited testnet proposal 73), eleven days ahead of mainnet: v3.2.4 reached it at height 8,337,253 (19 October 2026), v3.2.5 at height 8,890,800 (26 October), v3.2.6 at height 8,970,638 (27 October), v3.2.7 at height 9,594,600 (6 November), v3.2.8 at height 9,929,500 (12 November), v3.2.9 at height 10,424,000 (20 November), v3.2.10 at height 10,654,800 (24 November) and v3.3.0 at height 11,529,500 (8 December). The testnet values in the table were read again on 7 November 2026 (precompile list, circuit breaker, cross-VM allowlist); the circuit breaker and the cross-VM allowlist were read again on both networks, with the SVM `enabled` flag, on 29 November 2026; the rest of the testnet column dates from the earlier readings. The testnet is a staging network that takes each release first and is tuned for testing, so the values below differ from mainnet. Besides testnet tuning and governance choices, the testnet carries the v3.2.7 and v3.2.8 additions, which are on mainnet too (v3.2.7 since 12 November 2026, v3.2.8 since 18 November 2026; listed under [Version History](/appendix/version-history#v328)). On 19 November 2026 the mainnet circuit breaker still paused the messages listed in the table below, so the contract and cross-VM additions that need them stay paused on mainnet for now. The staking, slashing, distribution, fee-market, ERC-20, AMM, light-node, bridge, gas-abstraction and time-locked staking values listed on this page were compared one by one on earlier releases and matched; the v3.3.0 testnet has further parameter fields that this table does not list.

| Area | Mainnet | Testnet |
| ---- | ------- | ------- |
| Governance voting periods | `voting_period` 172,800 s (2 days); `expedited_voting_period` 86,400 s (1 day) | `voting_period` 14,400 s (4 hours); `expedited_voting_period` 3,600 s (1 hour). Deposits, quorum and thresholds are the same |
| `x/inflation` | `emission_mode` `fixed`; `fixed_epoch_emission` 86,000 QOR; `max_total_emission` 590,000,000 QOR; `target_apy_bps` `0` | `emission_mode` `target_apy`; `target_apy_bps` `2000`; `fixed_epoch_emission` 16,239 QOR; `max_total_emission` 3,950,390,341,362,112,750 uqor, already reached (`remaining_emission` `0` at `/qorechain/inflation/v1/epoch_info`, so the testnet mints nothing more) |
| Emission bounds and source | none reported | `min_epoch_emission` 100,000 QOR and `max_epoch_emission` 161,795 QOR per epoch; `emission_source` `mint` (read 14 December 2026) |
| EVM active static precompiles | none (`[]`) | twelve (read 14 December 2026): `0x...0100`, `0x...0400`, the standard staking (`0x...0800`), distribution (`0x...0801`), ICS-20 (`0x...0802`), bank (`0x...0804`), governance (`0x...0805`) and slashing (`0x...0806`) precompiles (added by testnet governance proposal 78, 13 December 2026), the cross-VM bridge at `0x...0901` (active since testnet proposal 32, with an allowlist of reviewed contracts), the PRISM parameters precompile at `0x...0C01` and the precompiles at `0x...0a01` and `0x...0a02` |
| PRISM agent (`x/rlconsensus`) | Observation mode, no policy loaded; control messages switched off | Shadow mode with a demonstration policy (set by testnet governance); `GET /qorechain/rlconsensus/v1/...` answers on both networks since v3.2.6 |
| Smart accounts (`x/abstractaccount`) | `enabled` `false` | `enabled` `true` |
| RDK (`x/rdk`) | `max_rollups` 100; `default_challenge_window` 604,800 s | `max_rollups` 200; `default_challenge_window` 3,600 s |
| Multilayer (`x/multilayer`) | `max_sidechains` 10 | `max_sidechains` 64 |
| QoreChain Native instantiate permission | `Nobody` | `Everybody` (code upload stays `Nobody` on both) |
| Circuit breaker | 17 entries (29 November 2026, see above), including `MsgCrossVMCall`, `MsgInstantiateContract`, `MsgInstantiateContract2` and authz `MsgGrant` | 1 entry (29 November 2026): QoreChain Native `MsgStoreCode` |
| SVM transaction lane (`x/svm` `enabled`, 29 November 2026) | `false` (closed) | `true` (open) |
| Parameter routes over REST | Same as testnet: `/qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/params`, `/qorechain/reputation/v1/params`, `/qorechain/crossvm/v1/params` and `/qorechain/rdk/v1/params` all answered 200 on 4 November 2026 | Same routes answer |
| Block time and validators | about 4.8 s; 8 bonded validators | about 1.5 s; 4 bonded validators |
| Validator block signatures | Ed25519, and ML-DSA-65 beside it from block 4,924,700 (24 December 2026); mandatory from that block | Ed25519, and from block 11,572,700 (9 December 2026) a mandatory ML-DSA-65 signature beside it |
| Fee split (validators / burn / treasury / stakers / light nodes / developers), read 11 December 2026 | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| Emission split (by stake / flat per validator / treasury / light nodes / burn), read 14 December 2026 | follows the fee split | 77 / 10 / 10 / 3 / 0 |
| EVM gas cap per transaction | 16,777,216 (30,000,000 before v3.3.0) | 16,777,216 |
| First post-quantum key registration | proof of possession required (from v3.3.0, height 4,881,500) | proof of possession required |
| Test tokens | none | fUSD, fETH and fBTC (see [Faucet](/dashboard/faucet#fest-tokens)) |

Both networks carry the v3.2.4 additions: the optional time-locked staking module `x/stakingtier` (49 modules instead of 48; `GET /qorechain/stakingtier/v1/params`, minimum lock 10 QOR, early-unlock penalty 5 %), a thirteenth recorded burn source (`staking_tier_penalty`; v3.2.8 added a fourteenth, `rollup_slash`), extra light-node reward-pool reporting fields with a reward bound that starts at a node's own registration, the `possession_proven` flag on PQC accounts (proof of possession stayed optional for account keys until v3.3.0 and is required for bridge validator keys), the RDK challenge window counted in block time, and the `protocol_features` and `auth_nonce` queries. See [Staking and Delegation](/user-guide/staking-and-delegation#time-locked-staking). The v3.2.6 additions are summarised in [Version History](/appendix/version-history#v326).
