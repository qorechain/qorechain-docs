---
slug: /developer-guide/usdt-gas
title: "USDT でガスを支払う"
sidebar_label: USDT でガスを支払う
---

# USDT でガスを支払う {#usdt-gas}

QoreChain は、QOR 以外のリスト済みトークンでの手数料を受け付けることができます。チェーンはそのトークンを受け取り、その QOR 換算額が手数料の支払いに充てられます。この仕組みはガスアブストラクションモジュールです。USDT については v3.3.0 で導入されており、<strong>オフになっています</strong>。

:::caution ステータス
<strong>USDT でのガス支払いは v3.3.0 に組み込み済みで、ガバナンスを通じて段階的にメインネットで開放されます。</strong>メインネットでは稼働していません。テストネットでは仕組みは稼働していますが USDT はリストされていないため、受け付けられるのは `uqor` のみです（2026年12月20日に確認）。USDT をリストできるのは、ガバナンスがトークンをリストし、変換バッファに資金を入れた後に限られます。
:::

## 仕組み {#how}

1. トランザクションには、ちょうど 1 種類のコインによる手数料が付きます。デノミネーションが `uqor` なら通常の手数料経路が動きます。それ以外のデノミネーションなら変換経路が動きます。
2. そのトークンは、ガバナンスが設定する受け付け可能な手数料トークンのリストに載っている必要があります。載っていなければトランザクションは拒否されます。
3. チェーンは、ガバナンスが設定するレートを使って手数料を QOR に換算します。レートは、指定したブロック高で失効する固定レートか、QoreChain のプールから取得した価格のどちらかです。ガバナンスが設定する小さなマージンが適用され、変換後の手数料は QOR の手数料と同じ最低ガス価格を満たす必要があります。
4. 手数料トークンはモジュールのバッファ（フロート）に入ります。フロートが QOR 換算額を手数料コレクターに支払います。ガバナンスがフロートに資金を入れる必要があり、フロートが支払えない場合、トランザクションは拒否されます。
5. トランザクションには、すべてのネイティブレーンのトランザクションと同様に、ハイブリッドのポスト量子署名が引き続き必要です。[ポスト量子署名](/developer-guide/post-quantum-signing)を参照してください。

これはネイティブレーン（Cosmos トランザクション）の機能です。EVM トランザクションだけを送るウォレットでは使いません。

## 状態を読む {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST（テストネットのベース `https://api-testnet.qore.host`）:

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

2026年12月20日にテストネットが返した内容:

- `config`: `enabled` は `true` で、受け付けられるトークンは `uqor` のみです。
- `conversion_rate?denom=uqor`: レート `1.0`、`usable: true`。
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`、理由は `not accepted for fee payment`。
- `float`: 残高は 5 `uqor`。

ウォレットは最初に `conversion_rate` を読んでください。`usable` はそのトークンが現在手数料を支払えるかどうかを示し、`reason` は支払えない理由を示します。

## ガバナンスが有効にした場合の例 {#example}

:::note テスト済みの例ではありません
USDT はどのネットワークでもまだリストされていないため、この例は実行されていません。デノミネーションと金額は説明用です。ガバナンスがリストしたデノミネーションと、クエリが返すレートを使用してください。
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

ガスはシミュレーションで見積もり、変換後に QOR の最低額を満たす額に余裕を持たせた手数料を、リスト済みトークンで選んでください。

## 制限 {#limits}

- メインネットではオフで、テストネットではリストされていません。現時点では、ここにあるものは何も使えません。
- どの USDT を受け付けるかはガバナンスの選択です。異なるブリッジ経路の USDT は、1 つの代替可能なトークンではなく、別々のデノミネーションになります。
- バッファが空の場合、またはレートが使用できない場合、USDT で支払うトランザクションは拒否されます。手数料用に QOR をいくらか保持しておいてください。

関連: [QCB ブリッジ](/developer-guide/qcb-bridge)、[チェーンパラメータ](/appendix/chain-parameters)。
