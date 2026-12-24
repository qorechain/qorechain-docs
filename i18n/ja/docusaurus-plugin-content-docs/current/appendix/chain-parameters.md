---
slug: /appendix/chain-parameters
title: チェーンパラメータ
sidebar_label: チェーンパラメータ
sidebar_position: 2
---

# チェーンパラメータ

QoreChain ネットワークのモジュールパラメータを、モジュールごとにまとめた統合リファレンスです。モジュールに params クエリがある場合、パラメータは `qorechaind query <module> params` で取得できます（`pqc`、`amm`、`crossvm`、`lightnode`、`multilayer`、`reputation`、`rlconsensus`。`ai`、`qca`、`rdk`、`bridge`、`abstractaccount`、`gasabstraction` は `config` を使用します）。REST では、[REST / gRPC リファレンス](/api-reference/rest-grpc-endpoints)に記載されたルートに限り取得できます。`x/inflation` のパラメータも、v3.2.3 以降、メインネットで REST から提供されています（`/qorechain/inflation/v1/params`）。2026 年 12 月 11 日、`ai` と `fairblock` の設定と `xqore` のパラメータは両ネットワークで REST から応答しました。`qca` の設定は REST では提供されていません（501）。v3.2.6 以降（メインネットでは 2026 年 11 月 4 日から）、`pqc`、`rlconsensus`、`reputation` のパラメータは両ネットワークで REST から提供されており、`crossvm` と `rdk` のパラメータは v3.2.5 以降、両ネットワークで提供されています。

:::note
表示されている値は 2026 年 10 月 23 日にメインネット **`qorechain-vladi`**（EVM チェーン ID **9801**、現在はリリース **v3.3.0** を実行しており、これは 2026 年 12 月 22 日にガバナンス提案 22 により高さ 4,881,500 で適用。v3.2.10 は緊急ガバナンス提案 21 により 2026 年 12 月 9 日に高さ 4,653,500 で適用。v3.2.9 は 2026 年 11 月 26 日に高さ 4,420,000 で提案 18 により適用。v3.2.8 は 2026 年 11 月 18 日に高さ 4,273,000 で提案 17 により、v3.2.7 は 2026 年 11 月 12 日に高さ 4,164,600 で提案 16 により、v3.2.6 は 2026 年 11 月 4 日に高さ 4,020,000 で、v3.2.5 は 2026 年 10 月 29 日に高さ 3,906,833 で適用）からライブで読み取ったもので（ガバナンス提案によって変更された場合を除き、ジェネシス値です。変更されたものは明記しています）、コアモジュールの行は 2026 年 10 月 27 日に、v3.2.5 に依存する行は 2026 年 10 月 30 日に再度読み取り、`pqc`、`reputation`、`rlconsensus` のパラメータ表は 2026 年 11 月 4 日に v3.2.6 上でメインネットの REST の応答と比較しました（値の差異はありませんでした。これらの読み取りは v3.2.7、v3.2.8、v3.2.9 より前のもの（より新しい日付を記した行を除く）で、各行の日付がその行を最後に読み取った日です）。テストネット **`qorechain-diana`**（EVM チェーン ID **9800**）はリリース **v3.3.0**（2026 年 12 月 8 日に高さ 11,529,500 で適用。11 月 24 日から v3.2.10、11 月 20 日から v3.2.9、2026 年 11 月 12 日から v3.2.8、11 月 6 日から v3.2.7、10 月 27 日から v3.2.6 を実行。以下の値は、より新しい日付を記した行を除き、それ以前のリリースで読み取ったものです）を実行しています。その値は、特に記載のない限りメインネットと同一です。残りの差異は[テストネットとメインネットの差異](#testnet-differences)にまとめています。ブロック数で示した期間は、計測されたメインネットのブロック時間（約 4.8 秒）で換算しています（テストネットは約 1.5 秒ごとに 1 ブロックを生成します。いずれも 2026 年 12 月 11 日に計測）。
:::

---

## PQC モジュール (`x/pqc`)

| パラメータ                  | 値                         | 説明                                                                     |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | ポスト量子署名が主たる方式                                               |
| `allow_classical_fallback` | `false`                    | 古典暗号のみのフォールバックは閉鎖。Cosmos レーンのトランザクションはハイブリッドである必要がある |
| `min_security_level`       | `5`                        | 登録されるアルゴリズムの最低 NIST セキュリティレベル                     |
| `default_migration_blocks` | `1,000,000`                | ガバナンスで開始されるアルゴリズム移行のデフォルト期間（≈4.8 秒のブロックで約 56 日） |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2`（必須）                | 強制モード: 0=無効, 1=任意, 2=必須                                       |

アルゴリズムレジストリ（id 1 `dilithium5`、id 2 `mlkem1024`）はパラメータではなくチェーンの状態です。鍵は `MsgRegisterPQCKey` または `MsgRegisterPQCKeyV2` で明示的に登録します。自動登録はありません。v3.2.3 以降、チェーンは脆弱な公開鍵、縮退した公開鍵、すでに使用されている公開鍵を拒否し、`MsgRegisterPQCKeyV2` は所有証明（`tx pqc register-key-v2 ... --pqc-key <name>`）を受け付け、存在する場合はチェーンが検証します。v3.3.0 までは任意でした。v3.3.0 以降（テストネットでは 2026 年 12 月 8 日から、メインネットでは高さ 4,881,500 から）は、両ネットワークですべての新規登録に必須です。所有証明のない登録はブロックに入る前に拒否され（手数料なし）、ブロックに到達した無効な証明は `pqc` コード 231 で拒否されて手数料が課金され、従来の `MsgRegisterPQCKey` は拒否されます。それ以前に登録された鍵は引き続き動作し、後から `tx pqc prove-key` で証明できます。

### EVM 認可ウィンドウの上限 {#evm-window-limits}

[EVM 認可ウィンドウ](/getting-started/first-transaction#evm-window)の境界は、モジュールパラメータではなくプロトコル定数です。

| 境界 | 値 |
| ----- | ----- |
| `blocks` の最大値 | 17,280（≈4.8 秒のブロックで約 23 時間） |
| `max_txs` の最大値 | 1,000 |
| `max_value` | 0 より大きいこと（uqor。送金額に各トランザクションの最大手数料を加えた額） |
| `allowed_targets` の最大数 | 受取アドレス 16 件（任意のスコープ、v3.2.3） |

v3.2.3 以降、ウィンドウは `native_only`（通常のネイティブ QOR 送金のみ）で絞り込むこともできます。`allowed_targets` は、触れてよいコントラクトとトークンを制限するもので、金額は制限しません。列挙されたトークンは、`approve` を含め任意の金額を受け付けます。ウィンドウが制限するのは、古典署名のみの EVM レーントランザクションだけで、ハイブリッド署名された Cosmos メッセージ（クロス VM 呼び出し、authz）はその対象外です。

---

## AI モジュール (`x/ai`)

モジュールの設定（`qorechaind query ai config`）:

| パラメータ           | 値                     | 説明                                                                        |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | アンテハンドラーがトランザクションをフラグ付けする異常スコアのしきい値     |
| `routing_strategy`  | `reputation_weighted`  | ルーティング戦略                                                            |
| `risk_threshold`    | `0.8`                  | リスクスコアのしきい値                                                      |
| `max_tx_per_minute` | `600`                  | Cosmos レーンにおける送信者ごとのトランザクション上限。30 ブロックのウィンドウで集計（≈4.8 秒のブロックで約 144 秒。名称は歴史的なもの）。v3.2.0 以降で適用。デフォルトは 10 |
| `max_evm_tx_per_minute` | 未設定（`0`） | EVM レーン専用の送信者ごとの個別の上限。`0` の場合は `max_tx_per_minute` が適用されます。カウントは両レーンで共有されます |
| `anomaly_action` | 未設定（flag） | `flag` はスコアの算出、記録、イベントの発行のみを行い、拒否はしません。`reject` は `anomaly_threshold` を超えるスコアのトランザクションも拒否します |

[AI エンジン](/architecture/ai-engine)のページで説明している不正スコアリングの重みと重大度しきい値は、検出器の定数であり、モジュールパラメータではありません。

---

## レピュテーションモジュール (`x/reputation`)

| パラメータ   | 値     | 説明                                                 |
| ----------- | ------ | ---------------------------------------------------- |
| `alpha`     | `0.30` | レピュテーション式における稼働率スコア (S\_i) の重み |
| `beta`      | `0.35` | 参加スコア (P\_i) の重み                             |
| `gamma`     | `0.20` | コミュニティスコア (C\_i) の重み                     |
| `delta`     | `0.15` | 在任期間スコア (T\_i) の重み                         |
| `lambda`    | `1000` | 過去スコアに対する時間減衰のスケール                 |
| `min_score` | `0.10` | レピュテーションスコアの下限                         |

レピュテーション式: `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i`（過去スコアには時間減衰が適用される）。

---

## QCA モジュール (`x/qca`)

:::note 実装済み、未稼働
トリプルプール CPoS のロジックは `x/qca` に実装されており、これらのパラメータもオンチェーンにありますが、**ブロック生成、報酬、スラッシング、ガバナンスの集計にはまだ接続されていません**。実際に有効なスラッシングは標準の `x/slashing` モジュールのものです（[ステーキング、スラッシング、ガバナンス、手数料、EVM](#core-modules)を参照）。[コンセンサスメカニズム](/architecture/consensus-mechanism)を参照してください。
:::

設定（`qorechaind query qca config`）:

| パラメータ                       | 値                  | 説明                                                  |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | レピュテーション重み付けのジェネシス設定              |
| `min_reputation_score`          | `0.1`               | 最低レピュテーションスコア                            |
| `pool_classification_interval`  | `1000` ブロック     | プール分類の間隔（ブロック数）                        |
| `pool_weight_rpos`              | `0.40`              | RPoS プールの提案重み                                 |
| `pool_weight_dpos`              | `0.35`              | DPoS プールの提案重み                                 |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | DPoS プールの最低デリゲーション（10,000 QOR）       |
| `pool_rep_percentile_rpos`      | `70`                | RPoS プールのレピュテーションパーセンタイル           |
| `bonding_alpha`                 | `0.1`               | ボンディングカーブのパラメータ                        |
| `bonding_beta`                  | `1.0`               | ボンディングカーブのパラメータ                        |
| `bonding_phase_multiplier`      | `1.5`               | ボンディングカーブのフェーズ乗数                      |
| `slashing_base_rate`            | `0.01`              | 累進スラッシングの基本レート                          |
| `slashing_escalation_factor`    | `1.5`               | 累進スラッシングのエスカレーション係数                |
| `slashing_max_penalty`          | `0.33`              | 累進スラッシングの最大ペナルティ                      |
| `slashing_decay_halflife`       | `100,000` ブロック  | 累進スラッシングの減衰半減期                          |
| `qdrw_enabled`                  | `false`             | QDRW 集計は無効                                       |
| `qdrw_xqore_multiplier`         | `2.0`               | QDRW 式における xQORE の重み                          |
| `qdrw_rep_min_multiplier`       | `0.5`               | レピュテーション乗数の下限                            |
| `qdrw_rep_max_multiplier`       | `2.0`               | レピュテーション乗数の上限                            |

---

## Burn モジュール (`x/burn`)

| パラメータ              | 値                           | 説明                                                  |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | フィーコレクターからバーンされる割合                  |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | コントラクト作成時の定額バーン手数料                  |
| `ai_service_burn_rate` | `0.50`                       | AI サービス手数料のうちバーンされる割合               |
| `bridge_burn_rate`     | `1.00`                       | ブリッジ手数料のうちバーンされる割合                  |
| `failed_tx_burn_rate`  | `0.10`                       | 失敗したトランザクションのガスのうちバーンされる割合（v3.2.2 以降、チェーンが適用） |
| `validator_share`      | `0.37`                       | バリデータに分配される割合                            |
| `treasury_share`       | `0.20`                       | トレジャリーに送られる割合                            |
| `staker_share`         | `0.10`                       | ステーカーに分配される割合                            |
| `light_node_share`     | `0.03`                       | ライトノードに分配される割合                          |
| `enabled`              | `true`                       | モジュール有効化フラグ                                |

手数料の分配はバリデータ、バーン、トレジャリー、ステーカー、ライトノードに対して **37 / 30 / 20 / 10 / 3** で、各割合の合計は `1.00` でなければなりません。`milestone_burn_schedule` も存在します。[トークノミクス](/architecture/tokenomics)を参照してください。

上記の値はメインネットのものです。テストネット（v3.3.0、2026 年 12 月 14 日に読み取り）は `gas_burn_rate` が `0.10`、`validator_share` が `0.40`、`staker_share` が `0.12` で、さらに `developer_share` が `0.15` あります（`developer_address` が空の間はコミュニティプールに支払われ、テストネットでも空です）。また、エミッションは手数料とは別に分配されます。[テストネットとメインネットの差異](#testnet-differences)を参照してください。

---

## xQORE モジュール (`x/xqore`)

:::caution オンチェーンではまだ利用不可
xQORE モジュールのアカウンティングは存在しますが、どちらのネットワークにも**ロックやアンロックのトランザクションはありません**。現時点では QOR をロックできず、xQORE も発行されていません。存在するのは読み取りクエリ（`GET /qorechain/xqore/v1/params`、`/position/{address}`、`/totals`、および `qorechaind query xqore`）のみで、合計値はゼロです（2026 年 12 月 11 日に確認）。以下の値はジェネシス設定です。
:::

| パラメータ                 | 値                     | 説明                                                 |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | xQORE 保有者の投票力乗数                             |
| `min_lock_amount`         | `1,000,000 uqor`       | ロックの最低額（1 QOR）                              |
| `penalty_burn_rate`       | `0.0`                  | 早期退出ペナルティのうちバーンされる割合（すべて再分配される） |
| `rebase_interval`         | `100` ブロック         | PvP リベースイベントの間隔（ブロック数）             |
| `enabled`                 | `true`                 | モジュール有効化フラグ                               |

退出ペナルティ: 50 %（ロック期間が 30 日未満）、35 %（30〜90 日）、15 %（90〜180 日）、0 %（180 日超）。ロック乗数: ロック期間 0 / 90 / 180 / 365 / 730 日に対して 1.0 / 1.2 / 1.4 / 1.7 / 2.0。

---

## Inflation モジュール (`x/inflation`)

| パラメータ              | 値                      | 説明                                                  |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule`（レガシー）または `fixed`（v3.1.94 以降）  |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86,000 QOR) | fixed モードでエポックごとにミントされる量（2026 年 10 月 19 日のガバナンス提案 10 より前は 16,239 QOR） |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590,000,000 QOR) | 累積の絶対上限（提案 10 より前は 114,285,714 QOR） |
| `epoch_length`         | `43,200` ブロック       | エポックあたりのブロック数（≈4.8 秒のブロックで約 57.6 時間） |
| `schedule`             | 17.5 %, 11 %, 7 %, 7 %, 2 % | レガシーの年次レート。fixed モードでは未使用      |
| `enabled`              | `true`                  | モジュール有効化フラグ                                |

このモジュールは、上限に達するまでこの発行量をフィーコレクターにミントします。86,000 QOR での最初のエポックはブロック 3,672,000 から始まります。2026 年 10 月 23 日（エポック 86）時点で、105,420,896.21 QOR がミントされ、上限までの残りは 484,579,103.79 QOR でした（`GET /qorechain/inflation/v1/epoch_info`）。[トークノミクス](/architecture/tokenomics#supply-and-emission)を参照してください。

---

## RL コンセンサスモジュール (`x/rlconsensus`)

`x/rlconsensus` モジュールは、強化学習による最適化レイヤーである **PRISM** を実装します。メインネットでは観測モードで、ポリシーの重みがロードされていないため何も調整せず、PRISM の 4 つの制御メッセージはサーキットブレーカーによって無効化されています（[サーキットブレーカーの状況](#circuit-breaker)を参照）。テストネットでは、エージェントは小規模なデモ用ポリシーをロードした**シャドウモード**で動作します。10 ブロックごとに観測を行い、いかなる値も変更せずに提案アクションを記録します。表にはメインネットの値を示しています。テストネットは `agent_mode`（`0`、シャドウ）のみが異なります。両ネットワークとも REST で提供されます（`GET /qorechain/rlconsensus/v1/params`、v3.2.6 以降。メインネットは 2026 年 11 月 4 日に下の値とともに 200 で応答しました）。メインネットのエージェントはステップを実行していません（`total_steps` は `0`）。

| パラメータ                        | 値             | 説明                                                          |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | モジュール有効化フラグ                                        |
| `observation_interval`           | `10`           | PRISM 観測サンプル間のブロック数                              |
| `agent_mode`                     | `1` (conservative) | エージェントモード: 0=shadow, 1=conservative, 2=autonomous, 3=paused |
| `max_change_conservative`        | `0.10`         | conservative モードでのアクションあたりの最大パラメータ変更   |
| `max_change_autonomous`          | `0.25`         | autonomous モードでのアクションあたりの最大パラメータ変更     |
| `circuit_breaker_window`         | `50`           | サーキットブレーカーのウィンドウ                              |
| `circuit_breaker_threshold`      | `0.50`         | サーキットブレーカーのしきい値                                |
| `reward_weight_throughput`       | `0.30`         | スループットに対する報酬重み                                  |
| `reward_weight_finality`         | `0.25`         | ファイナリティに対する報酬重み                                |
| `reward_weight_decentralization` | `0.20`         | 分散化に対する報酬重み                                        |
| `reward_weight_mev`              | `0.15`         | MEV に対する報酬重み                                          |
| `reward_weight_failed_txs`       | `0.10`         | 失敗したトランザクションに対する報酬重み                      |
| `default_block_time_ms`          | `5000`         | 観測ベースラインにおけるデフォルトのブロック時間（実際のブロック時間ではない） |
| `default_base_gas_price`         | `100`          | 観測ベースラインにおけるデフォルトの基本ガス価格              |
| `default_validator_set_size`     | `100`          | 観測ベースラインにおけるデフォルトのバリデータセットサイズ    |

---

## Bridge モジュール (`x/bridge`)

:::caution 未稼働
37 件のチェーン設定はすべて両ネットワークで `pending` ステータスで、ブリッジ操作は作成されていません。メインネットにはブリッジバリデータも IBC チャネルもありません。テストネットには、テスト用に登録された 3 つのブリッジバリデータと、公開テストネットワークへの開いている ICS-20 転送チャネルが 10 本あります（2026 年 12 月 11 日に確認）。[ブリッジアーキテクチャ](/architecture/bridge-architecture)を参照してください。
:::

`GET /qorechain/bridge/v1/config`:

| パラメータ                  | 値                          | 説明                                              |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | アテステーションセットに必要なバリデータ数        |
| `attestation_threshold`    | `7`                         | 必要なアテステーション数                          |
| `challenge_period_secs`    | `86400`                     | チャレンジ期間（24 時間）                         |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100,000 QOR) | この額を超える転送はチャレンジ期間の経過を待つ |
| `enabled`                  | `true`                      | モジュール有効化フラグ                            |

チェーンごとの設定（`min_confirmations`、`max_single_transfer`、`daily_limit`）は、モジュールパラメータではなく各チェーン設定に含まれます。

---

## Multilayer モジュール (`x/multilayer`)

| パラメータ                      | 値               | 説明                                              |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10`（テストネット: `64`） | 登録可能なサイドチェーンの最大数              |
| `max_paychains`                | `50`             | 登録可能なペイチェーンの最大数                    |
| `min_anchor_interval`          | `100`            | 最小アンカー間隔（ブロック）                      |
| `max_anchor_interval`          | `1000`           | 最大アンカー間隔（ブロック）                      |
| `default_challenge_period`     | `86400` s        | デフォルトのチャレンジ期間（1 日）                |
| `min_sidechain_stake`          | `1,000,000,000`  | サイドチェーン登録の最低ステーク（1,000 QOR）     |
| `min_paychain_stake`           | `100,000,000`    | ペイチェーン登録の最低ステーク（100 QOR）         |
| `routing_enabled`              | `true`           | クロスレイヤールーティングが有効                  |
| `routing_confidence_threshold` | `0.6`            | 自動ルーティングの信頼度しきい値                  |
| `cross_layer_fee_bundling`     | `true`           | 1 回の手数料支払いで複数のレイヤーをカバーできる  |

---

## Cross-VM モジュール (`x/crossvm`)

| パラメータ             | 値      | 説明                                           |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | クロス VM メッセージの最大サイズ（バイト、64 KB） |
| `max_queue_size`      | `1000`  | クロス VM キュー内の保留メッセージの最大数     |
| `queue_timeout_blocks`| `100`   | 保留メッセージがタイムアウトするまでのブロック数 |
| `enabled`             | `true`  | モジュール有効化フラグ                         |
| `bridge_allowed_targets` | メインネットでは `[]`（空）。テストネットでは `cosmwasm:qor1...` のエントリが 8 件と、`svm:` のエントリが 1 件（System プログラム `svm:11111111111111111111111111111111`）（2026 年 12 月 11 日に読み取り。このリストはガバナンスによって変わります） | クロス VM ブリッジが呼び出せるコントラクトターゲットの、ガバナンスが管理する許可リスト（v3.2.5）。空のリストはどれも許可しません |
| `bridge_target_pins` | メインネットでは空。テストネットでは固定されたコントラクトごとに 1 エントリ | 許可リストのエントリを、コントラクトが実行すべきコードに紐づけます |
| `max_pending_per_sender` | `100` | 1 人の送信者が保留にできるキュー済み呼び出しの最大数 |
| `max_cosmos_tx_gas` | `50000000` | Cosmos レーンの 1 件のトランザクションが宣言できるガス上限の最大値 |
| `record_retention_blocks` | `100000` | 完了したキュー済み呼び出しの記録を保持する期間 |
| `max_block_wasm_gas` | `3000000` | ブロックごとの QoreChain Native 実行予算 |
| `max_tx_wasm_share_bps` | `5000` | 1 件のトランザクションが使用できるその予算の割合（ベーシスポイント） |
| `max_block_level_wasm_gas` | `10000000` | トランザクション外で行われる 1 回のコントラクト呼び出しの上限 |
| `queue_wasm_reserve_bps` | `2500` | キューのために確保されるブロック予算の割合 |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | 混雑係数が上昇し始める予算使用率と、その上限（`wasm_congestion_factor_micro` が現在の係数を示します。`1000000` は 1.0） |
| `max_block_upload_bps` | `5000` | ブロックごとのコードアップロード枠。トランザクション予算に対する割合 |
| `max_queue_timeouts_per_block` | `100` | 1 ブロックでタイムアウトさせるキュー済み呼び出しの最大数 |

テストネットでは、ガバナンス提案 32（2026 年 11 月 3 日可決）が `0x...0901` の EVM から QoreChain Native へのブリッジプリコンパイルを有効化し、許可リストを設定しました。テスト済みです。[バージョン履歴](/appendix/version-history#v327)を参照してください。v3.2.10 以降、テストネットのブリッジは許可リストに登録された SVM プログラムにも到達します（[EVM から SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)を参照）。`MsgCrossVMCall` は、メインネットでは依然としてサーキットブレーカーによって無効化されており、テストネットのリストには含まれていません（両リストは 2026 年 11 月 29 日に読み取り）。存在する呼び出し方向は[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)に記載しています。v3.2.5 以降、両ネットワークがこれらの値を REST で提供しています（`GET /qorechain/crossvm/v1/params`）。v3.2.5 より前は、メインネットは 501 で応答していました。

---

## SVM モジュール (`x/svm`)

ジェネシス値:

| パラメータ               | 値           | 説明                                         |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | プログラムバイナリの最大サイズ（バイト、10 MB） |
| `max_account_data_size` | `10485760`   | アカウントデータの最大サイズ（バイト、10 MB） |
| `compute_budget_max`    | `1400000`    | トランザクションあたりの最大計算ユニット（1.4M） |
| `lamports_per_byte`     | `3480`       | バイトあたりのレントコスト（lamports）       |
| `rent_exemption_multi`  | `2.0`        | 免除に必要なレント年数                       |
| `enabled`               | `true`       | モジュール有効化フラグ                       |
| `svm_slot_offset`       | `0`          | スロットオフセット                           |
| `default_sig_scheme`    | `0`          | デフォルトの署名方式                         |
| `max_cpi`               | `4`          | クロスプログラム呼び出しの最大深度           |

表はジェネシス値を示します。2026 年 11 月 29 日、`GET /qorechain/svm/v1/params` は、SVM トランザクションレーンが閉鎖されているメインネットでは `enabled` が `false`、開放されているテストネットでは `enabled` が `true` であることを示しました（[ネットワーク](/appendix/networks)を参照）。

両ネットワークは、SVM が保有し移動する価値に対する上限も報告します。2026 年 12 月 14 日時点:

| パラメータ | メインネット | テストネット | 説明 |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000`（10,000 QOR） | SVM モジュールアカウントが保有する uqor の上限。`0` は上限なし |
| `max_custody_hard_uqor` | `0` | `1000000000000`（1,000,000 QOR） | 同じ残高に対する絶対的な上限。`0` は上限なし |
| `max_account_excess_uqor` | `0` | `10000000000`（10,000 QOR） | 1 つのアカウントが家賃免除の最小額を超えて保有できる額の上限。`0` は上限なし |

テストネット（v3.3.0）はさらに、`deploy_mode`（`PERMISSIONLESS`）、`xvm_link_allow_upgradeable`（`true`）、`xvm_bridge_any_cpi`（`false`）、および、トランザクションごと、署名者ごと、チェーン全体、ウィンドウごとの価値の上限を報告します。上限はいずれも `0`（上限なし）です。メインネットの SVM レーンは閉鎖されています。

---

## RDK モジュール (`x/rdk`)

`qorechaind query rdk config`:

| パラメータ                   | 値                   | 説明                                          |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100`（テストネット: `200`） | 登録可能なロールアップの最大数              |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| オペレーターの最低ステーク（10,000 QOR）      |
| `rollup_creation_burn_rate` | `0.01`               | 作成ステークのうちバーンされる割合（1%）      |
| `default_challenge_window`  | `604,800` s（テストネット: `3,600` s） | デフォルトのチャレンジウィンドウ（7 日。テストネットでは 1 時間） |
| `max_da_blob_size`          | `2,097,152`          | DA ブロブの最大サイズ（バイト、2 MB）         |
| `blob_retention_blocks`     | `432,000`            | DA ブロブを保持するブロック数（≈4.8 秒のブロックで約 24 日） |
| `max_batches_per_block`     | `10`                 | 1 ブロックで処理されるバッチの最大数          |

v3.2.5 以降、両ネットワークで同じ値が REST の `GET /qorechain/rdk/v1/params` で提供されています（2026 年 10 月 30 日に確認）。v3.2.5 以降、これらの RDK パラメータはガバナンスによって変更されます。メインネットではロールアップは作成されていません。テストネットにはロールアップがあります（2026 年 12 月 11 日時点で 30 件が一覧にあり、うち 27 件がアクティブ）。

---

## FairBlock モジュール (`x/fairblock`)

ジェネシス値です。`GET /qorechain/fairblock/v1/config` は両ネットワークで応答し、2026 年 12 月 11 日に同じ値を示しました:

| パラメータ            | 値      | 説明                                        |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | FairBlock tIBE 暗号化は無効                 |
| `tibe_threshold`     | `5`     | 必要な復号鍵シェアの最小数                  |
| `decryption_delay`   | `3`     | 確定後、復号までのブロック数                |
| `max_encrypted_size` | `65536` | 暗号化ペイロードの最大サイズ（バイト）      |

---

## ガス抽象化モジュール (`x/gasabstraction`)

ジェネシス設定（`enabled = true`、`native_denom = uqor`）:

| トークンデノム | 変換レート      | 説明                   |
| ------------- | --------------- | ---------------------- |
| `uqor`        | `1.0`           | ネイティブ QOR トークン（1:1） |
| `ibc/USDC`    | `1.0`           | IBC ブリッジ USDC      |
| `ibc/ATOM`    | `10.0`          | IBC ブリッジ ATOM      |

変換レートは、そのトークンで支払われた手数料を換算する際に使われるレートです。

:::note 受け入れられる IBC 手数料トークンはありません
メインネットでは IBC チャネルが開かれていないため、そこには `ibc/USDC` や `ibc/ATOM` は存在し得ません。テストネットには IBC チャネルがありますが、受け入れトークンのリストはやはり `uqor` のみです（両ネットワークの稼働中のリストには `uqor` しか含まれていません）。手数料は `uqor` で支払われます。
:::

---

## ライトノードモジュール (`x/lightnode`)

| パラメータ                | 値                 | 説明                                                 |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | ライトノード登録の手数料                       |
| `heartbeat_interval`     | `1000` ブロック    | 必須ハートビートの間隔（≈4.8 秒のブロックで約 80 分） |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1,000 QOR) | オペレーターがデリゲートする最低ステーク |
| `reward_share`           | `0.03`             | ライトノード向けに確保されるフィーコレクターの割合   |
| `min_uptime_for_rewards` | `0.80`             | 報酬の受給資格に必要な最低稼働率                     |
| `max_light_nodes`        | `10,000`           | 登録可能なライトノードの最大数                       |
| `heartbeat_grace_period` | `100` ブロック     | ハートビートが遅れた場合の猶予期間                   |

報酬のアカウンティングは稼働しています。`GET /qorechain/lightnode/v1/reward_pool` は、プール（`balance`、`reserved`、`outstanding`、`payable`、`distributable`）とノードごとの報酬上限を報告します。v3.2.3 以降、この上限は `max_reward_per_month_per_node`、つまり<strong>ノードあたり 30 日で 2,000 QOR（`2000000000` uqor）</strong>で、ブロック時間に応じて按分され、ノードの稼働率でスケーリングされます。従来のブロックごとの値（`max_reward_per_block_per_node`、`1713` uqor）も引き続き報告されます。2026 年 12 月 11 日時点で、メインネットのプールは約 10,325.9 QOR のリザーブ（`reserved`）を保有していました。登録は受付中でライセンスによる制限があります。同日時点で、各ネットワークで 12 件の `lightnode_operator` ライセンスが付与されており、各ネットワークで 4 つのライトノードが登録されていました（メインネットではそのうち 3 つがアクティブ）（`GET /qorechain/license/v1/holders/lightnode_operator`、`GET /qorechain/lightnode/v1/stats`）。[ライトノード](/light-node/overview#reward-program-status)と[トークノミクス](/architecture/tokenomics#stranded-and-reserve)を参照してください。

---

## AMM モジュール (`x/amm`)

| パラメータ               | 値                            | 説明                                |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | スワップ手数料（0.30%）             |
| `protocol_fee_bps`      | `10`                          | プロトコル手数料の割合（0.10%）     |
| `min_liquidity`         | `1000`                        | 最小流動性                          |
| `max_pools_per_creator` | `50`                          | 作成者あたりの最大プール数          |
| `lp_token_decimals`     | `6`                           | LP シェアの表示小数桁数(シェアは台帳上の記録であり、トークンではありません) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | プール作成の手数料                  |
| `max_swap_impact_bps`   | `500`                         | スワップの最大価格インパクト（5%）  |
| `enabled`               | `true`                        | モジュール有効化フラグ              |

メインネットにはプールがありません。テストネットにはプールがあります（2026 年 12 月 11 日時点で 7 件）。`MsgPausePool` / `MsgResumePool` はメインネットで無効化されています。

---

## スマートアカウント (`x/abstractaccount`)

:::caution メインネットでは無効
メインネットでは `enabled` は `false` です（テストネットでは `true`、2026 年 10 月 27 日に確認）。無効の間は、オーセンティケーターの登録、オーセンティケーター経由の実行、スマートアカウントの作成はすべて拒否されます。これらの機能を前提に構築する前に、`GET /qorechain/abstractaccount/v1/config` を確認してください。
:::

| パラメータ             | 値       | 説明                             |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false`（テストネット: `true`） | モジュール有効化フラグ |
| `max_session_keys`    | `10`     | アカウントあたりのセッションキーの最大数 |
| `max_spending_rules`  | `5`      | 支出ルールの最大数               |
| `default_session_ttl` | `86400` s| セッションキーのデフォルトの有効期間 |

---

## タイムロック型ステーキングモジュール（`x/stakingtier`）

`GET /qorechain/stakingtier/v1/params`、2026 年 12 月 14 日に読み取り。両ネットワークで同じです。

| パラメータ | 値 | 説明 |
| --- | --- | --- |
| `enabled` | `true` | モジュール有効化フラグ |
| `lock_tiers` | 3、6、12 か月 | ロック期間 |
| `min_lock_amount` | `10000000` uqor（10 QOR） | 1 回のロックの最小額 |
| `early_unlock_penalty_bps` | `500`（5%） | ロックを早期に終了したときにバーンされるペナルティ |

応答にはボーナス設定も含まれますが、これは約束されたリターンではなく、ガバナンスによって変更される場合があります。[タイムロック型ステーキング](/user-guide/staking-and-delegation#time-locked-staking)を参照してください。

---

## ステーキング、スラッシング、ガバナンス、手数料、EVM {#core-modules}

標準の Cosmos SDK モジュールと EVM モジュールで、すべて 2026 年 10 月 27 日にメインネットでライブ読み取りした値です（以前の読み取りから変更はありません）。テストネットは、ガバナンスの投票期間、有効な EVM プリコンパイル、QoreChain Native のインスタンス化権限を除いて一致します（[テストネットとメインネットの差異](#testnet-differences)を参照）。

| モジュール | パラメータ | 値 |
| --- | --- | --- |
| ステーキング | `unbonding_time` | 1,814,400 s（21 日） |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| スラッシング | `signed_blocks_window` | 10,000 ブロック（≈4.8 秒のブロックで約 13 時間） |
| | `min_signed_per_window` | 5 %（ウィンドウの 5 % 未満しか署名しないバリデータはジェイルされる） |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | 1 % |
| | `slash_fraction_double_sign` | 5 % |
| ガバナンス | `min_deposit` | 10,000,000 uqor（10 QOR） |
| | `max_deposit_period` / `voting_period` | それぞれ 172,800 s（2 日） |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| ディストリビューション | `community_tax` | 0.02 |
| フィーマーケット | `min_gas_price` | ガスあたり 0.1 uqor |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| ブロック | `max_gas`（2026 年 12 月 11 日に読み取り） | 500,000,000 |
| EVM | トランザクションあたりのガス上限（`GET /qorechain/pqc/v1/evm_limits`、2026 年 12 月 11 日に読み取り） | 両ネットワークで 16,777,216（メインネットは v3.3.0 後の 2026 年 12 月 22 日に読み取り。それ以前は 30,000,000） |
| EVM | `precompile_input_max_bytes`（同じルート、2026 年 12 月 14 日に読み取り） | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor`（18 桁） |
| | コントラクトの作成 / 呼び出しアクセス | パーミッションレス |
| | `active_static_precompiles` | メインネットでは空（有効な EVM プリコンパイルはなし。テストネットでは 12 が有効、下記参照） |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## サーキットブレーカーの状況 {#circuit-breaker}

チェーンは、ファウンデーション運用アカウントとガバナンスが制御する Cosmos SDK のサーキットブレーカーを使って、個別のメッセージタイプを無効化できます。無効化されたメッセージタイプは、すべてのレーンでアンテハンドラーにより拒否されます。最新のリストは `GET /cosmos/circuit/v1/disable_list` にあります。

**メインネット（2026 年 11 月 29 日、17 件）:** authz の `MsgGrant`、ベスティングアカウントの作成（`MsgCreateVestingAccount`、`MsgCreatePermanentLockedAccount`、`MsgCreatePeriodicVestingAccount`）、QoreChain Native の `MsgStoreCode`、`MsgInstantiateContract`、`MsgInstantiateContract2`、AMM の `MsgPausePool`、`MsgResumePool`、`crossvm.MsgCrossVMCall`、`multilayer.MsgUpdateLayerStatus`、`pqc.MsgDeprecateAlgorithm`、`pqc.MsgDisableAlgorithm`、そして PRISM の 4 つの制御メッセージ（`MsgSetAgentMode`、`MsgUpdatePolicy`、`MsgUpdateRewardWeights`、`MsgResumeAgent`）。EVM レーン（`MsgEthereumTx`）は**開放**されています。9 月 16 日から 25 日まで無効化されていましたが、v3.2.0 アップグレードで再開されました。

**テストネット（2026 年 11 月 29 日、1 件）:** QoreChain Native の `MsgStoreCode`（コントラクトのアップロード）。テストネットではインスタンス化は無効化されていません。それより前の 2026 年 11 月 7 日には、リストに SVM の `MsgExecuteProgram`（テストネットのガバナンス提案 31 で一時停止）も含まれていました。

ネットワークのリストにないメッセージタイプは、標準の bank、staking、governance、distribution、`x/pqc` 登録メッセージを含め、そのネットワークではすべて有効です。メインネットのリストには authz の `MsgGrant` が含まれます。このリストはガバナンスによって制御され、変更される可能性があるため、必ずクエリして確認してください。

---

## テストネットとメインネットの差異 {#testnet-differences}

2026 年 10 月 27 日に読み取り、v3.2.5 アップグレード後の 2026 年 10 月 30 日に再確認した値です。ルート、上記のパラメータ表、サーキットブレーカーの件数、プリコンパイルの一覧、提案は、v3.2.6 後の 2026 年 11 月 4 日にメインネットで再度読み取りました。メインネット `qorechain-vladi` は **v3.3.0** を実行しています（高さ 4,881,500、2026 年 12 月 22 日から、ガバナンス提案 22。v3.2.10 は 2026 年 12 月 9 日に高さ 4,653,500 で緊急ガバナンス提案 21 により適用。v3.2.9 は 2026 年 11 月 26 日に高さ 4,420,000 で、v3.2.8 は 2026 年 11 月 18 日に高さ 4,273,000 で、v3.2.7 は 2026 年 11 月 12 日に高さ 4,164,600 で、v3.2.6 は 2026 年 11 月 4 日に高さ 4,020,000 で、v3.2.5 は 2026 年 10 月 29 日に高さ 3,906,833 で、v3.2.4 は 2026 年 10 月 23 日に高さ 3,742,566 で適用）。テストネット `qorechain-diana` は高さ 11,529,500（2026 年 12 月 8 日、緊急テストネット提案 73）から **v3.3.0** を実行しており、メインネットより 11 日先行しています。v3.2.4 は高さ 8,337,253（2026 年 10 月 19 日）、v3.2.5 は高さ 8,890,800（10 月 26 日）、v3.2.6 は高さ 8,970,638（10 月 27 日）、v3.2.7 は高さ 9,594,600（11 月 6 日）、v3.2.8 は高さ 9,929,500（11 月 12 日）、v3.2.9 は高さ 10,424,000（11 月 20 日）、v3.2.10 は高さ 10,654,800（11 月 24 日）、v3.3.0 は高さ 11,529,500（12 月 8 日）で適用されました。表のテストネットの値は 2026 年 11 月 7 日に再度読み取りました（プリコンパイルの一覧、サーキットブレーカー、クロス VM の許可リスト）。サーキットブレーカーとクロス VM の許可リストは、SVM の `enabled` フラグとともに、2026 年 11 月 29 日に両ネットワークで再度読み取りました。テストネット列のそれ以外は以前の読み取りによるものです。テストネットは各リリースを先に取り込むステージングネットワークで、テスト向けに調整されているため、以下の値はメインネットと異なります。テストネットの調整とガバナンスの選択に加えて、テストネットには v3.2.7 と v3.2.8 の追加内容も含まれており、これらはメインネットにもあります（v3.2.7 は 2026 年 11 月 12 日から、v3.2.8 は 2026 年 11 月 18 日から。[バージョン履歴](/appendix/version-history#v328)に記載）。2026 年 11 月 19 日時点でメインネットのサーキットブレーカーは上の表に挙げたメッセージを引き続き停止しているため、それらを必要とするコントラクトとクロス VM の追加内容は、当面メインネットでは停止したままです。このページに記載したステーキング、スラッシング、ディストリビューション、手数料マーケット、ERC-20、AMM、ライトノード、ブリッジ、ガス抽象化、時間ロック付きステーキングの値は、以前のリリースで 1 つずつ比較し、一致していました。v3.3.0 のテストネットには、この表に記載していないパラメータフィールドがさらにあります。

| 領域 | メインネット | テストネット |
| ---- | ------- | ------- |
| ガバナンスの投票期間 | `voting_period` 172,800 s（2 日）、`expedited_voting_period` 86,400 s（1 日） | `voting_period` 14,400 s（4 時間）、`expedited_voting_period` 3,600 s（1 時間）。デポジット、定足数、しきい値は同じ |
| `x/inflation` | `emission_mode` `fixed`、`fixed_epoch_emission` 86,000 QOR、`max_total_emission` 590,000,000 QOR、`target_apy_bps` `0` | `emission_mode` `target_apy`、`target_apy_bps` `2000`、`fixed_epoch_emission` 16,239 QOR、`max_total_emission` 3,950,390,341,362,112,750 uqor、すでに到達済み（`/qorechain/inflation/v1/epoch_info` で `remaining_emission` は `0` のため、テストネットはこれ以上ミントしません） |
| エミッションの上限と供給元 | 報告なし | エポックあたり `min_epoch_emission` 100,000 QOR、`max_epoch_emission` 161,795 QOR。`emission_source` は `mint`（2026 年 12 月 14 日に読み取り） |
| EVM の有効な静的プリコンパイル | なし（`[]`） | 12 個（2026 年 12 月 14 日に読み取り）: `0x...0100`、`0x...0400`、標準のステーキング（`0x...0800`）、ディストリビューション（`0x...0801`）、ICS-20（`0x...0802`）、バンク（`0x...0804`）、ガバナンス（`0x...0805`）、スラッシング（`0x...0806`）の各プリコンパイル（2026 年 12 月 13 日のテストネットのガバナンス提案 78 で追加）、`0x...0901` のクロス VM ブリッジ（テストネットの提案 32 から有効。審査済みコントラクトの許可リスト付き）、`0x...0C01` の PRISM パラメータプリコンパイル、`0x...0a01` および `0x...0a02` のプリコンパイル |
| PRISM エージェント（`x/rlconsensus`） | 観測モード、ポリシー未ロード。制御メッセージは無効化 | デモ用ポリシーを使用したシャドウモード（テストネットのガバナンスで設定）。`GET /qorechain/rlconsensus/v1/...` が応答します（v3.2.6 以降は両ネットワークで） |
| スマートアカウント（`x/abstractaccount`） | `enabled` `false` | `enabled` `true` |
| RDK（`x/rdk`） | `max_rollups` 100、`default_challenge_window` 604,800 s | `max_rollups` 200、`default_challenge_window` 3,600 s |
| マルチレイヤー（`x/multilayer`） | `max_sidechains` 10 | `max_sidechains` 64 |
| QoreChain Native のインスタンス化権限 | `Nobody` | `Everybody`（コードのアップロードは両ネットワークで `Nobody` のまま） |
| サーキットブレーカー | 17 件（2026 年 11 月 29 日、上記参照。`MsgCrossVMCall`、`MsgInstantiateContract`、`MsgInstantiateContract2`、authz の `MsgGrant` を含む） | 1 件（2026 年 11 月 29 日）: QoreChain Native の `MsgStoreCode` |
| SVM トランザクションレーン（`x/svm` の `enabled`、2026 年 11 月 29 日） | `false`（閉鎖） | `true`（開放） |
| REST のパラメータルート | テストネットと同じ: `/qorechain/pqc/v1/params`、`/qorechain/rlconsensus/v1/params`、`/qorechain/reputation/v1/params`、`/qorechain/crossvm/v1/params`、`/qorechain/rdk/v1/params` は 2026 年 11 月 4 日にすべて 200 で応答 | 同じルートが応答 |
| ブロック時間とバリデータ | 約 4.8 秒、ボンドされたバリデータ 8 | 約 1.5 秒、ボンドされたバリデータ 4 |
| バリデータのブロック署名 | Ed25519。ブロック 4,924,700（2026 年 12 月 24 日）からは ML-DSA-65 も併用し、そのブロック以降は必須 | Ed25519。ブロック 11,572,700（2026 年 12 月 9 日）からは、併せて ML-DSA-65 署名が必須 |
| 手数料分配（バリデータ / バーン / トレジャリー / ステーカー / ライトノード / 開発者）、2026 年 12 月 11 日に読み取り | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| エミッションの分配（ステーク按分 / バリデータ均等 / トレジャリー / ライトノード / バーン）、2026 年 12 月 14 日に読み取り | 手数料の分配に従う | 77 / 10 / 10 / 3 / 0 |
| トランザクションあたりの EVM ガス上限 | 16,777,216（v3.3.0 より前は 30,000,000） | 16,777,216 |
| 初回のポスト量子鍵登録 | v3.3.0（高さ 4,881,500）から所有証明が必須 | 所有証明が必須 |
| テストトークン | なし | fUSD、fETH、fBTC（[Faucet](/dashboard/faucet#fest-tokens)を参照） |

両ネットワークに v3.2.4 の追加点があります。任意の時間ロック付きステーキングモジュール `x/stakingtier`（48 ではなく 49 モジュール、`GET /qorechain/stakingtier/v1/params`、最小ロック 10 QOR、早期アンロックのペナルティ 5 %）、13 番目の記録対象バーンソース（`staking_tier_penalty`。v3.2.8 では 14 番目の `rollup_slash` が追加されました）、追加のライトノード報酬プールのレポート項目とノード自身の登録時点から始まる報酬上限、PQC アカウントの `possession_proven` フラグ（所有証明はアカウント鍵では v3.3.0 まで任意のままで、ブリッジバリデータ鍵では必須）、ブロック時間で数える RDK のチャレンジウィンドウ、そして `protocol_features` と `auth_nonce` のクエリです。[ステーキングと委任](/user-guide/staking-and-delegation#time-locked-staking)を参照してください。v3.2.6 の追加点は[バージョン履歴](/appendix/version-history#v326)にまとめています。
