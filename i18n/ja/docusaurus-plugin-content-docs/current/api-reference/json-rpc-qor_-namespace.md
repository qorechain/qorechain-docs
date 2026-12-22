---
slug: /api-reference/json-rpc-qor_-namespace
title: JSON-RPC — qor_ 名前空間
sidebar_label: JSON-RPC — qor_ 名前空間
sidebar_position: 2
---

# JSON-RPC — qor_ 名前空間

`qor_` 名前空間は、耐量子暗号のステータス、AI 分析、クロス VM メッセージング、マルチレイヤー状態、ブリッジ操作、トークノミクス、ロールアップ基盤、および PRISM コンセンサス状態を照会するための QoreChain 固有の JSON-RPC メソッドを提供するよう設計されました。

:::warning パブリックテストネットのエンドポイントでは提供され、パブリックメインネットのエンドポイントでは未提供
v3.2.9 から、テストネットの EVM エンドポイント（`https://evm-testnet.qore.host`）は、このページに挙げたすべてのメソッドを提供します。メインネットは v3.3.0 を実行しています（2026年12月22日から、v3.2.10 の後）。2026年12月22日の時点でも、公開メインネット EVM エンドポイントでは `qor_getBurnStats` は `-32601` を返しました。2026年11月29日、その公開 EVM エンドポイントは 26 個の `qor_` メソッドすべてに対して `-32601`（method not found）を返し、一方で公開テストネットエンドポイントは 26 個すべてを提供しました（2026年12月11日のサンプル確認でも同じ結果でした）。それより前の 2026年11月22日にも確認しています: このページにある 26 個のメソッド名をすべて、引数なしでテストネットに対して呼び出したところ、結果を返すか、不足している引数を示す無効なパラメータのエラーを返すかのいずれかで、`-32601` を返したものはありませんでした。メインネットでは `qor_getBurnStats` が `-32601` を返しました。両方のネットワークで動作する必要があるものについては、下の表にある REST ルートを使用してください。`client.qor.*` ヘルパーを公開しているクライアントライブラリはこれらと同じメソッドをラップしているため、それらのヘルパーはテストネットでは動作し、メインネットでは失敗します。
:::

## 提供されているもの: `qor_getKEMKey` {#qor-getkemkey}

`qor_getKEMKey(address)` は v3.2.9 より前に提供されていた唯一のメソッドで、`qor` 名前空間を一覧に含むエンドポイントではこれを使用します。アドレスが公開した ML-KEM 公開鍵を返します（`address` は `qor1...` または `0x`）。鍵が公開されていない場合は `{"address": ..., "found": false}` を返し、公開されている場合は `algorithm_id`、`algorithm_name`、`public_key`（`0x` 16進数）、`registered_height` が加わります。ノードが `qor` 名前空間を提供するのは、`app.toml` の `[json-rpc]` の `api` リストに `qor` が含まれている場合のみです。

2026年11月7日に確認した内容（v3.2.9 より前）:

| ネットワーク | `rpc_modules` | `qor_getKEMKey` |
| --- | --- | --- |
| テストネット（`https://evm-testnet.qore.host`） | `eth`、`net`、`qor`、`rpc`、`txpool`、`web3` | 応答します（鍵が公開されていないアドレスでは `found: false`） |
| メインネット（`https://evm.qore.host`） | `eth`、`net`、`rpc`、`txpool`、`web3` | `-32601`（公開メインネットエンドポイントは `qor` を一覧に含めていません） |

その日付には、テストネットで確認したそのほかの `qor_` メソッド（`qor_getPQCKeyStatus`、`qor_getHybridSignatureMode`、`qor_getAIStats`、`qor_getBurnStats`）はすべて `-32601` を返しました。v3.2.9 からは、このページの冒頭の注記のとおり、テストネットで応答します。

名前空間の一覧はご自身で確認することもできます。

```bash
curl -s -X POST https://evm.qore.host \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"rpc_modules","params":[],"id":1}'
```

```json
{"jsonrpc":"2.0","id":1,"result":{"eth":"1.0","net":"1.0","rpc":"1.0","txpool":"1.0","web3":"1.0"}}
```

---

## そのほかのメソッドとメインネットで使用すべきもの

| メソッド                | 現在使用すべきもの |
| ----------------------------- | ----------------- |
| `qor_getPQCKeyStatus`         | `GET /qorechain/pqc/v1/account/{address}`（`found`、`account.key_type`、`account.created_at_height`）。[REST / gRPC エンドポイント](/api-reference/rest-grpc-endpoints#pqc-module)を参照してください。 |
| `qor_getHybridSignatureMode`  | `GET /qorechain/pqc/v1/params`（`hybrid_signature_mode`）。 |
| `qor_getAIStats`              | `GET /qorechain/ai/v1/stats`。 |
| `qor_getCrossVMMessage`       | `GET /qorechain/crossvm/v1/message/{id}`。 |
| `qor_getReputationScore`      | `GET /qorechain/reputation/v1/validator/{address}`。 |
| `qor_getLayerInfo`            | `GET /qorechain/multilayer/v1/layers/{layer_id}` および `anchor/{layer_id}`。[マルチレイヤーモジュール](/api-reference/rest-grpc-endpoints#multilayer-module)を参照してください。 |
| `qor_getBridgeStatus`         | `GET /qorechain/bridge/v1/chains/{chain_id}`。[ブリッジモジュール](/api-reference/rest-grpc-endpoints#bridge-module)を参照してください。ブリッジはまだ稼働していません。 |
| `qor_getRLAgentStatus`, `qor_getRLObservation`, `qor_getRLReward` | v3.2.6 以降（両ネットワーク）では `GET /qorechain/rlconsensus/v1/agent`、`/observation`、`/reward`（ほかに `/params`、`/policy`、`/applied_params`、`/last_action`）。[RL Consensus モジュール](/api-reference/rest-grpc-endpoints#rlconsensus-module)を参照してください。これらのルートは、2026年11月4日に公開メインネットホストで `200` を返しました。v3.2.6 より古いノードでは `501` を返し、gRPC サービス `qorechain.rlconsensus.v1.Query`（`AgentStatus`、`Observation`、`Reward`）で読み取ります。 |
| `qor_getPoolClassification`   | 公開されているクエリルートはありません。 |
| `qor_getBurnStats`            | `GET /qorechain/burn/v1/stats`。[バーンモジュール](/api-reference/rest-grpc-endpoints#burn-module)を参照してください。 |
| `qor_getXQOREPosition`        | `GET /qorechain/xqore/v1/position/{address}`。ロックするトランザクションがないため、ポジションは見つかりません（[xQORE ステーキング](/user-guide/xqore-staking)を参照）。 |
| `qor_getInflationRate`        | `GET /qorechain/inflation/v1/params` と `/epoch_info`（発行モード、エポックごとの量、上限、進捗。v3.2.2 から提供）。[インフレーションモジュール](/api-reference/rest-grpc-endpoints#inflation-module)を参照してください。 |
| `qor_getTokenomicsOverview`   | `GET /qorechain/burn/v1/stats`、`GET /qorechain/inflation/v1/epoch_info`、`GET /cosmos/bank/v1beta1/supply` を組み合わせます。 |
| `qor_getRollupStatus`, `qor_listRollups`, `qor_getSettlementBatch`, `qor_getDABlobStatus` | `GET /qorechain/rdk/v1/rollup/{id}`、`/rollups`、`/batch/{id}/{index}`、`/latest_batch/{id}`、`/batches/{id}`、`/blob/{id}/{index}`（v3.2.2 から提供。[RDK モジュール](/api-reference/rest-grpc-endpoints#rdk-module)を参照）、または `qorechaind query rdk`。 |
| `qor_suggestRollupProfile`    | 公開サービスはありません。[プリセットプロファイル](/rollups/preset-profiles)を参照してください。 |
| `qor_getBTCStakingPosition`   | `GET /qorechain/babylon/v1/positions/{address}`（空のリスト: BTC リステーキングのトランザクションは有効化されていません）。 |
| `qor_getAbstractAccount`      | `GET /qorechain/abstractaccount/v1/accounts/{address}`。アブストラクトアカウントはメインネットでは無効、テストネットでは有効です（2026年10月27日に確認）。 |
| `qor_getGasAbstractionConfig` | `GET /qorechain/gasabstraction/v1/config`（v3.2.2 から提供）。[ガスアブストラクションモジュール](/api-reference/rest-grpc-endpoints#gas-abstraction-module)を参照してください。 |
| `qor_getFairBlockStatus`      | `GET /qorechain/fairblock/v1/config`（`enabled` は `false`）。 |
| `qor_getLaneConfiguration`    | なし。 |

アカウントの EVM レーンの状態（登録済みの PQC 鍵、認可ウィンドウ、EIP-7702 の同意）については、`GET /qorechain/pqc/v1/account/{address}`、`GET /qorechain/pqc/v1/evm_window/{address}`、`GET /qorechain/pqc/v1/evm_delegation_consent/{address}` を使用してください。ステータスルートは**単数形**の `account` です。複数形の `/accounts/` は提供されておらず、`501` を返します。

---

## エラーコード

エラーは標準の JSON-RPC 2.0 コードに従います。公開メインネットエンドポイントでは、`qor_getKEMKey` を含むすべての `qor_` メソッドが `-32601` で失敗します。

| コード   | メッセージ          | 説明                           |
| ------ | ---------------- | ------------------------------------- |
| -32600 | Invalid Request  | 不正な形式の JSON-RPC リクエスト            |
| -32601 | Method not found | メソッドが存在しない、またはノードが `qor_` 名前空間を提供していません（公開メインネットエンドポイントではすべての `qor_` メソッド） |
| -32602 | Invalid params   | パラメータが欠落しているか無効です         |
| -32603 | Internal error   | サーバー側の処理エラー          |
