---
slug: /user-guide/bridging-assets
title: アセットのブリッジ
sidebar_label: アセットのブリッジ
sidebar_position: 5
---

# アセットのブリッジ

アセットは、QoreChainと他のネットワークの間を2つの方法で移動できます。Cosmosエコシステムのチェーン向けの**IBC**と、Ethereum、Base、BNB Chain、Solana向けの**QCB**(QoreChain Bridge)です。このページでは、それぞれの現在の状況と、テストネットでのIBCの仕組みを説明します。QCBの仕組みは専用のページにあります: [QCB: 独自ライトクライアントによるQoreChain Bridge](/developer-guide/qcb-bridge)。

:::caution メインネットでは未開通
メインネット `qorechain-vladi` には、**開いているIBCチャネルも、開いているQCBルートもありません**。どちらもv3.3.0に組み込まれており、ガバナンスを通じて段階的にメインネットで開通します。テストネット `qorechain-diana` には、公開テストネットワークへの開いているICS-20チャネルが10本あり、4つのQCBルートはまだ `pending` で入金は閉じています(2026年12月20日に確認)。このページの内容で実際の価値が移動することはありません。
:::

:::note
以下のコマンドは、テストネット<strong>`qorechain-diana`</strong>(EVMチェーンID <strong>9800</strong>)を使用します。メインネットは<strong>`qorechain-vladi`</strong>(EVMチェーンID <strong>9801</strong>)で、どちらもv3.3.0で稼働しています。エンドポイントについては[ネットワーク](/appendix/networks)を参照してください。
:::

---

## 接続の概要 {#connection-overview}

| プロトコル | 対象 | ステータス |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Cosmosエコシステムのチェーン | テストネットにテストチャネル10本、メインネットにはなし |
| **QCB** (QoreChain Bridge) | Ethereum、Base、BNB Chain、Solana | v3.3.0に組み込み済み。ルートはテストネットでは `pending`、メインネットでは閉鎖 |

---

## IBC

IBCは設計の一部です(Cosmos Hub、Osmosis、Noble、Celestia、Stride、Akash、Babylon、Injective)。メインネットにはIBCチャネルもクライアントもないため、そこで転送できるものはありません。テストネットには、公開テストネットワークへの開いているICS-20チャネルが10本あります: Cosmos Hub、Osmosis、Injective、Akash、Celestia、Coreum、dYdX、Fetch、Allora、ixo(2026年12月11日に確認)。

### v3.2.6でのIBCの追加機能 {#ibc-testnet-v326}

3つのIBC機能がv3.2.6とともに登場しました。テストネットでは2026年10月27日から、メインネットでは2026年11月4日からで、メインネットではガバナンス提案15がそれらをプロトコル機能として有効化しました(メインネットの `/qorechain/pqc/v1/protocol_features` の一覧には `ibc-rate-limit`、`ibc-packet-forward`、`ibc-wasm-light-client` が有効として表示され、`/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` は、2026年11月4日に確認した時点で空の一覧とともに `200` を返しました)。有効であることは使用中であることを意味しません。メインネットにはまだ IBC クライアントもチャネルもなく、以下の設定は別のガバナンス投票で後から行われます:

* **IBCレート制限。** ガバナンスは、IBC転送のチャネルごとのクォータ(供給量の整数パーセントを、時間単位のウィンドウごとに設定)を設定できます。これは**自動ではありません**。空の設定は無制限を意味します。メインネットには制限がなく、テストネットは各チャネルで QOR を24時間あたり供給量の1%に制限しています。転送されたパケットは両方のチャネルで課金され、返金ではクォータが戻ります。これは、[セキュリティモデル](#security-model)で説明するブリッジのサーキットブレーカーとは別のものです。
* **パケットフォワーディング。** IBC v1 で到着する転送は、`{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` の形式のメモを付けることで、別のチェーンへ転送できます。いずれかのホップが失敗した場合は、送信者に返金されます。再試行はなく、ホップは既定で 10 分後にタイムアウトします。到着時に ERC-20 に変換されるトークンは転送できません。
* **08-wasm ライトクライアント。** wasm ライトクライアントのバイナリの保存、移行、削除は権限者のみが実行でき、ガバナンスが `08-wasm` を追加するまで、許可されるクライアントタイプには標準クライアントのみが含まれます。

`GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` で制限を読み取れます(2026年12月11日時点で、メインネットでは `{"rate_limits":[]}`、テストネットではチャネルごとに `uqor` の制限が1つあります)。

**どのネットワークに何があるか（2026年12月11日に確認）。**

| | メインネット `qorechain-vladi` (v3.3.0) | テストネット `qorechain-diana` (v3.3.0) |
|---|---|---|
| ICS-20 転送 (IBC v1) | 組み込み済みだが、開いているチャネルはない | 組み込み済み、チャネルが 10 本開いている |
| IBC レート制限 | 有効、制限は未設定 (クエリは空の一覧で `200` を返す) | 各チャネルで QOR を24時間あたり1%に制限 |
| パケットフォワーディング | プロトコル機能として有効。転送に使うチャネルはない | 利用可能 (IBC v1 のみ) |
| 08-wasm ライトクライアント | プロトコル機能として有効。チェックサムの一覧は空で、ガバナンスが `08-wasm` を許可するまで wasm クライアントはない | メッセージセットは存在するが、ガバナンスが `08-wasm` を許可するまで wasm クライアントは作成できない |

### テストネットのテストチャネル {#ibc-test-channel}

テストネットには、開いている転送チャネルが 10 本あります。`channel-0` から `channel-9` まで（ポート `transfer`、バージョン `ics20-1`）です。以下の例では `channel-0` を使用します。その相手側は Cosmos Hub のテストネット（チェーン ID `provider`、チャネル `channel-600`）です。現在のチャネルと denom は次のコマンドで読み取れます。

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

テストチャネルで送信するには、転送を構築し、他のネイティブレーンのトランザクションと同様にハイブリッド署名を追加します。

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

これらはテストネットワーク間のチャネルであり、トークンに価値はありません。パケットの配信にはそのチャネル用のリレイヤーが稼働している必要がありますが、[QORel](/qorel/overview) を使えば自分で稼働させることもできます。このマニュアルは QoreChain が運営するリレイヤーサービスを約束しないため、転送が保留のままになることがあります。上記のコマンドをメインネットで使用しないでください。メインネットには開いているチャネルがなく、トランザクションは失敗します。

---

---

## QCB: 詳しい説明の場所 {#qcb}

QCBは、QoreChain独自のライトクライアントで相手側のチェーンを検証し、すべての入金に耐量子のアテステーション委員会を必要とします。入金(インバウンド)が最初に開通し、出金(アウトバウンド)の転送とラップされたQORは、外部監査の後までオフのままです。詳しい説明、ルート開通後のユーザーフロー、安全機能は[QCB: 独自ライトクライアントによるQoreChain Bridge](/developer-guide/qcb-bridge)にあります。アーキテクチャの背景: [ブリッジアーキテクチャ](/architecture/bridge-architecture)。

## セキュリティ {#security-model}

ブリッジの安全上の上限、遅延、サーキットブレーカーは[QCBのページ](/developer-guide/qcb-bridge)で説明しています。IBCには、ガバナンスが設定する独自の別個のレート制限があります([上記](#ibc-testnet-v326)を参照)。

## ブリッジステータスの照会 {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

同じデータは、REST の `/qorechain/bridge/v1/` 配下でも取得できます([ブリッジアーキテクチャ](/architecture/bridge-architecture#rest-api-endpoints)を参照)。ルートに頼る前に、必ず最新のステータスを確認してください。ルートが使えるのは、ステータスが `pending` でない場合だけです。
