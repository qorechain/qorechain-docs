---
slug: /appendix/networks
title: ネットワーク
sidebar_label: ネットワーク
sidebar_position: 4
---

# ネットワーク

QoreChainネットワークの統合リファレンスです。チェーンID、EVMチェーンID、トークンの単位、アドレスプレフィックス、パブリックエンドポイント、標準サービスポートをまとめています。

## ネットワーク概要

| | メインネット | テストネット |
|---|---|---|
| **ステータス** | 稼働中 | アクティブなテストネット |
| **Cosmosチェーン ID** | `qorechain-vladi` | `qorechain-diana` |
| **EVMチェーン ID (EIP-155)** | **9801**（16進数 `0x2649`） | **9800**（16進数 `0x2648`） |
| **稼働開始** | 最初の一般公開は 2026年6月7日。その後チェーンは再起動され、現在のチェーンのブロック 1 は 2026年6月29日 17:03 UTC です | 2026年7月1日（以降連続稼働、リセットなし） |
| **チェーンバージョン** | v3.3.0（2026年12月22日に高さ4,881,500で適用、ガバナンス提案22）。v3.2.10は2026年12月9日に高さ4,653,500で適用（緊急ガバナンス提案21）、v3.2.9は2026年11月26日に高さ4,420,000で（提案18）、v3.2.8は2026年11月18日に高さ4,273,000で（提案17）、v3.2.7は2026年11月12日に高さ4,164,600で（提案16）、v3.2.6は2026年11月4日に高さ4,020,000で（提案15）、v3.2.5は2026年10月29日に高さ3,906,833で、v3.2.4は2026年10月23日に高さ3,742,566で、v3.2.3は2026年10月20日に高さ3,662,051で適用されました | v3.3.0（2026年12月8日に高さ11,529,500で緊急（expedited）テストネットガバナンス提案73により適用。テストネットが先に取り込み、メインネットは2026年12月22日に続きました）。v3.2.10は2026年11月24日に高さ10,654,800で（提案43）、v3.2.9は2026年11月20日に高さ10,424,000で（提案39）、v3.2.8は2026年11月12日に高さ9,929,500で、v3.2.7は2026年11月6日に高さ9,594,600で、v3.2.6は2026年10月27日に高さ8,970,638で、v3.2.5は2026年10月26日に8,890,800で、v3.2.4は2026年10月19日に8,337,253で適用されました |
| **ブロック時間（実測平均）** | 約4.8秒 | 約1.5秒 |
| **バリデータのブロック署名** | Ed25519。ブロック4,924,700（2026年12月24日）からはML-DSA-65も併用し、そのブロック以降は必須 | Ed25519。ブロック11,572,700（2026年12月9日）からは、併せてML-DSA-65署名が必須 |
| **リリースマニフェスト** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **フレームワーク** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **最小ガス価格** | `0.1uqor` | `0.1uqor` |
| **テストトークン** | なし | Fest トークン fUSD、fETH、fBTC（価値なし。[Faucet](/dashboard/faucet#fest-tokens)を参照） |
| **接続ガイド** | [メインネットへの接続](/getting-started/connecting-to-mainnet) | [テストネットへの接続](/getting-started/connecting-to-testnet) |

2つのマニフェストは、新しいノードが実行すべきリリースの正式な情報源です。どちらのネットワークもガバナンスを通じて調整されたアップグレードを受けるため、各マニフェストには現行リリースの`upgradeHeight`と`minCompatible`のバージョンが含まれています。新しいノードには、両ネットワークで v3.3.0 が必要で、バンドルは各ネットワーク自身のマニフェストに記載されたものを使います。2026年12月22日の読み取りでは、メインネットのマニフェストは `version` が 3.3.0、`minCompatible` が 3.2.10、`upgradeHeight` が 4881500 で、バンドルは `qorechaind-v3.3.0-linux-amd64.tar.gz`（109,615,585 バイト、sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`）でした。テストネットのマニフェスト（これも 2026年12月22日に読み取り）は `version` と `minCompatible` が 3.3.0、`upgradeHeight` が 11529500 で、バンドルは `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz`（109,289,458 バイト、sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`）でした。テストネットが各リリースを先に取り込むため、どちらのネットワークに参加するノードも、自身のマニフェストに従い続ける必要があります。v3.2.10 のままのノードは、メインネットの高さ 4,881,500 で `UPGRADE "v3.3.0" NEEDED` を出して停止しました。以前の読み取り: 2026年12月11日、メインネットのマニフェストは `version` が 3.2.10、`minCompatible` が 3.2.9、`upgradeHeight` が 4653500 で、バンドルは `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz`（111,889,348 バイト、sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`）でした。2026年11月29日、メインネットのマニフェストは `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz`（111,751,202 バイト、sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`、`upgradeHeight` 4420000）を、テストネットのマニフェストは `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz`（111,890,694 バイト、sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`、`upgradeHeight` 10654800）を指定していました。2026年11月19日、メインネットのマニフェストはバンドルとして `qorechaind-v3.2.8-b3-linux-amd64.tar.gz`（107,091,599 バイト、sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`、`upgradeHeight` 4273000）を指定していました。2026年11月12日には `qorechaind-v3.2.7-b3-linux-amd64.tar.gz`（99,472,930 バイト、`upgradeHeight` 4164600）を指定しており、これはテストネットが v3.2.7 を実行していた 2026年11月7日にテストネットのマニフェストが指定していたものと同じバンドルです。現在のバンドル名とチェックサムはマニフェストで確認してください。[テストネットへの接続](/getting-started/connecting-to-testnet)を参照してください。ネットワーク間でバイナリをコピーしないでください。

## パブリックエンドポイント {#public-endpoints}

すべてのパブリックエンドポイントはHTTPS経由で提供されます。

| サービス | メインネット | テストネット |
|---|---|---|
| コンセンサスRPC | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| コンセンサスWebSocket | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| Cosmos REST（LCD） | `https://api.qore.host` | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| EVM WebSocket | — | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC（Solana互換） | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| ブロックエクスプローラー | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network)（テストネットに切り替え） |
| ダウンロード（バイナリ／genesis／スナップショット） | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
パブリックメインネットのSVMエンドポイントは**読み取り専用**です。テストネットでのSVMトランザクションについては、[テストネットの SVM](/developer-guide/svm-testnet-v329)を参照してください。負荷の高い用途や本番ワークロードについては、自分自身のノードの運用を推奨します。詳細は[ノードの運用](/developer-guide/running-a-node)を参照してください。パブリックなネイティブgRPCエンドポイントはなく（RESTホストはgRPC-webに応答します。[REST / gRPC エンドポイント](/api-reference/rest-grpc-endpoints)を参照）、メインネットにパブリックなEVM WebSocketもありません。パブリックEVMエンドポイントでは、`eth_getLogs`は1回のクエリで最大10,000ブロックまで、`txpool_content`は無効です（セルフホストのノードでは名前空間全体を利用できます）。詳細は[eth_ 名前空間](/api-reference/json-rpc-eth_-namespace)を参照してください。
:::

### 公開コンセンサス RPC の履歴 {#rpc-history}

公開コンセンサス RPC ノードが保持する履歴には上限があり、ブロックとトランザクションのインデックスは、ブロック 1 ではなく、提供元ノードが最後にインデックス作成を開始した位置から始まります（ステートシンクで再構築されたノードでは、ステートシンクの高さ）。`/status` は `earliest_block_height` を報告し、それより低い `/block` は明示的な「利用不可」エラーで応答します。`/block_search` と `/tx_search` は応答しません。インデックスの開始位置より低い高さを問い合わせると、エラーなしで `total_count` が `0` になります。したがって、公開 RPC からの検索結果が空でも、その高さで何も起きなかったことの証明にはなりません。テストネットでは、インデックスは現在、ジェネシスから数百万ブロック後に始まります。完全な履歴が必要な場合は、ご自身で運用するアーカイブノード（`pruning = "nothing"` で、ジェネシスからトランザクションインデクサーを有効にしたもの）に問い合わせるか、ブロックエクスプローラーを使用してください。

:::tip
スクリプトがパブリックエンドポイントから`403 Forbidden`を受け取る場合は、`User-Agent`ヘッダーを明示的に設定してください（Pythonのデフォルトの`urllib`エージェントはブロックされます。`requests`、`curl`、Node、Goのクライアントはそのまま動作します）。
:::

:::caution SVM取引レーン: メインネットでは閉鎖、テストネットでは開放
`qorechain-vladi`では、SVM実行レーンは**閉鎖されています**（2026年11月29日に`GET /qorechain/svm/v1/params`は`enabled`が`false`であることを示しました）。これは自分自身のノード経由での送信も含むため、そこではCosmosまたはEVMインターフェースを使用してください。`qorechain-diana`では、このレーンは**開放されています**（`enabled`が`true`）。詳細は[SVM開発](/developer-guide/svm-development)と[テストネットの SVM](/developer-guide/svm-testnet-v329)を参照してください。
:::

## パブリックエンドポイントの制限 {#public-limits}

パブリックホストは共有されているため、制限があります。この範囲内で利用するか、負荷の高い用途では自分自身のノードを運用してください（[ノードの運用](/developer-guide/running-a-node)を参照）。

- **リクエストレート。** テストネットのホストは、1つの IP アドレスから 60 秒間に 1,200 リクエストまで受け付けます。これを超えると、そのアドレスは 60 秒間ブロックされます。
- **SVM JSON-RPC。** `getSignaturesForAddress` は 1 回の呼び出しで最大 1,000 件を返し、バッチは最大 100 リクエスト、リクエストボディは最大 1 MB です。
- **EVM フィルター。** 1 つのクライアントが保持できるフィルターは最大 16 個です。制限は両ネットワークでユーザー単位でカウントされます（メインネットでは 2026年11月18日の v3.2.8 アップグレードから）。
- **JSON-RPC による EVM 実行。** トランザクションを送信せずにコントラクトを呼び出す場合やガスを見積もる場合は、EVM JSON-RPC ホスト（`evm.qore.host`、`evm-testnet.qore.host`）で `eth_call` と `eth_estimateGas` を使用してください。`eth_call`、`estimate_gas`、トレース用の `/cosmos/evm/vm/v1/` 配下の REST ルートと、その gRPC-web 形式は、パブリックエンドポイントでは利用できず、403 を返します。デバッグ API とトレース API もパブリックエンドポイントでは提供されていません。これらが必要な場合は自分自身のノードを運用してください。Cosmos のトランザクションシミュレーション（`/cosmos/tx/v1beta1/simulate`）は引き続き利用できるため、シミュレーションでガスを見積もるウォレット（Keplr を含む）はそのまま動作します。

## トークンとアドレス

| 項目 | 値 |
|---|---|
| **表示単位** | QOR |
| **基本単位** | uqor（1 QOR = 10⁶ uqor） |
| **インターフェースごとの小数点桁数** | Cosmos **6**桁（`uqor`）・EVM **18**桁（wei形式、1 uqor = 10¹² wei）・SVM **9**桁（lamports、1 uqor = 1,000 lamports） |
| **HDコインタイプ（BIP-44）** | `118` |
| **Bech32アカウントプレフィックス** | `qor`（例: `qor1...`） |
| **Bech32バリデータープレフィックス** | `qorvaloper`（例: `qorvaloper1...`） |

3つのインターフェースは**単一の統合されたネイティブQOR残高**を公開します。同じ鍵が、`qor1...`（Cosmos）、`0x...`（EVM）、base58（SVM）というそれぞれのアドレス形式のもとで同じ資金を制御します。

## 標準ポート

以下は、自分自身で運用するQoreChainノードが公開する標準サービスポートです。

| サービス | ポート |
|---|---|
| Cosmos RPC | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| EVM JSON-RPC | 8545 |
| EVM JSON-RPC（WebSocket） | 8546 |
| SVM（Solana互換）JSON-RPC | 8899 |
| Prometheusメトリクス | 26660 |

## エンドポイントとアクセス

- ノード接続、ピア、genesis、スナップショットについては、[メインネットへの接続](/getting-started/connecting-to-mainnet)または[テストネットへの接続](/getting-started/connecting-to-testnet)を参照してください。
- アプリケーションからのプログラムによるアクセスには、ネットワーク設定を自動的に解決してくれる[QoreChain SDK](/sdk/overview)を使用してください。
- パブリックの**ブロックエクスプローラー**は[explore.qore.network](https://explore.qore.network)にあります。[dashboard.qorechain.io](https://dashboard.qorechain.io)のダッシュボードには独自のエクスプローラービューが含まれており、テストネットの**Faucet**もそこから利用できます（[ダッシュボードのFaucet](/dashboard/faucet)を参照）。
- 本ドキュメントは[docs.qorechain.io](https://docs.qorechain.io)で公開されています。

## MetaMaskへの追加

MetaMaskなどのEVMウォレットにQoreChainネットワークを追加するには、上記のEVMチェーンIDを使用します。メインネットは**9801**と`https://evm.qore.host`、テストネットは**9800**と`https://evm-testnet.qore.host`を組み合わせ、ブロックエクスプローラーURLには`https://explore.qore.network`を指定します。手順の詳細は[ウォレットの設定](/getting-started/wallet-setup)を参照してください。

## 関連ページ

* [メインネットへの接続](/getting-started/connecting-to-mainnet) — 稼働中の`qorechain-vladi`ネットワークに参加する。
* [テストネットへの接続](/getting-started/connecting-to-testnet) — Dianaテストネットに参加する。
* [取引所・インテグレーターガイド](/developer-guide/exchange-integration) — インテグレーター向けの入出金とノード運用について。
* [チェーンパラメーター](/appendix/chain-parameters) — 正規のチェーン設定。
* [SDK概要](/sdk/overview) — コードからネットワーク設定を解決する。
