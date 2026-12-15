---
slug: /developer-guide/key-registration
title: ポスト量子鍵の登録と証明
sidebar_label: 鍵登録ガイド
---

# ポスト量子鍵の登録と証明

Cosmos レーンのトランザクションを送信するすべてのアカウントには、ポスト量子（ML-DSA-87）鍵を 1 つオンチェーンに登録する必要があります。このページでは、あらゆる出発点を順に説明します。新しいアカウント、すでに鍵を持つアカウント、ベスティングまたはマルチシグのアカウント、そしてもう一致しなくなった鍵です。署名そのものの仕組みについては、[ポスト量子署名](/developer-guide/post-quantum-signing)を参照してください。

:::note ネットワークごとの違い
<strong>所有証明</strong>（新しい鍵による署名で、登録と一緒に送ります）は、テストネット `qorechain-diana`（v3.3.0）では<strong>必須</strong>、メインネット `qorechain-vladi`（v3.2.10）では<strong>任意</strong>です。どちらのネットワークでも送ってください。約 46,000 ガスかかり、同じコマンドがどこでも使えます。
:::

## 自分のケースを探す {#find-your-case}

まず、自分のアドレスについてチェーンが保持している内容を確認します。

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| 表示される内容 | すること |
| --- | --- |
| 登録済みの鍵がない | [最初の鍵を登録する](#first-registration) |
| 鍵があり、それがウォレットまたは鍵ファイルの保持する鍵である | 登録するものはありません。`possession_proven` が `false` の場合は[証明する](#prove)を参照してください |
| 鍵はあるが、ウォレットやツールが別の鍵を導出する | [鍵が一致しない](#mismatch) |

2 回目の登録は不要です。すでに鍵を持つアカウントに対して送られた登録は拒否されます（`pqc` コード 7、またはクラシック署名だった場合はコード 234）。登録済みの鍵がご自身のものであれば、成功とみなして先に進んでください。

## 最初の鍵を登録する {#first-registration}

開始する前に、手数料のために、アカウントに使用可能な QOR 残高が必要です。`--gas 600000` では、最小手数料は 60000 uqor（0.06 QOR）です。

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

この最初の登録は、クラシック署名で署名される唯一の Cosmos レーンのトランザクションです。それ以降、すべての Cosmos レーンのトランザクションはハイブリッド署名されます（`qorechaind tx pqc cosign`、またはそれを代行するウォレットや SDK）。

**鍵をバックアップしてください。** `gen-key` で作成した鍵はランダムで、そのファイルにしか存在しません。ニーモニックから再構築できる鍵が必要な場合は、手順 1 で `gen-key` の代わりに `recover-key` を使用してください（[導出と復元](/developer-guide/post-quantum-signing#key-derivation)を参照）。

QoreX と SDK は登録を代行します。SDK では `ensurePqcRegistered`（およびそれに相当するもの）を呼び出します。鍵がすでに登録されている場合は何もせず、登録するときには証明を添付します。`[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## ベスティングアカウントなど、鍵なしで始まるアカウント {#keyless}

ベスティングアカウントや、一度もトランザクションを送信せずに入金されたその他のアカウントには、登録済みの鍵がありません。**最初のトランザクションは鍵の登録でなければなりません。** それ以外は `pqc` コード 8 で拒否されます（検証できないポスト量子署名を伴っていた場合はコード 20）。

- 手数料は**使用可能な**コインから支払う必要があります。ベスティングスケジュールによってまだロックされているコインでは手数料を支払えません。残高のすべてがロックされている場合は、先にアカウントへ少額の QOR を送り、その後で登録してください。
- デレゲート、unjail、報酬の請求、投票を行う予定がある場合は、その前に登録してください。v3.3.0 では、`MsgUnjail` にも登録済みの鍵が必要です。ジェイルされたバリデータのオペレーターは、先に登録してから、ハイブリッド署名で unjail します。

### マルチシグアカウント {#multisig}

マルチシグの各メンバーは、まず自分のアカウントから、上記のとおり<strong>自分自身の</strong>鍵を登録します。その後で初めて、マルチシグのポスト量子メンバーセットを登録できます。[チェーン v3.2.7 のマルチシグ](/developer-guide/post-quantum-signing#v327)を参照してください。

## 証明なしで登録された鍵を証明する（v3.3.0、テストネット） {#prove}

証明なしで登録された鍵も引き続き動作します。そのような鍵は `possession_proven: false` と表示されます。鍵を変更せずに証明できます。

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

ローカルの鍵が登録済みの鍵でない場合、このコマンドは署名を拒否します。

## 鍵が一致しない {#mismatch}

ツールが、登録済みの鍵とは異なる鍵を導出し、すべてのハイブリッドトランザクションが失敗します（`pqc` コード 21、または SDK からの不一致エラー）。**再度登録しないでください。** 旧鍵から新しい鍵へローテーションします。旧鍵を用意できる必要があります。

| 鍵が異なる理由 | 旧鍵は | 対処 |
| --- | --- | --- |
| ニーモニックのみから導出する旧ツールで登録された | `bridge` 導出 | `--old-derivation bridge` でローテーションする（下記） |
| 大文字、余分なスペース、全角文字を含むニーモニックから登録された | 入力されたとおりのフレーズから導出されたもの | 下記の SDK ヘルパーを使用する。そのときと同じ方法でフレーズを入力する |
| ランダムな鍵ファイル（`gen-key`）から登録された | そのファイルのみにある | そのファイルで署名する。ファイルがなければ鍵は再構築できません |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

`--old-derivation`（`bridge` または `adapter`）は、必ずご自身で指定してください。

**ニーモニックの綴り。** ニーモニックの正規形は、単語を小文字にし、1 つのスペースで区切ったものです。v3.3.0 の `qorechaind` は、入力されたものをその形に変換するため、別の綴りから導出された鍵を再構築できません。SDK は `[SDK VERSIONS]` から再構築できます。`detectPqcDerivation` は、登録済みの鍵がどの導出によるものかを示し（`canonical`、`raw-spelling`、`legacy`、`unknown`）、`rotatePqcKeyMsgFromRawSpelling` は正規の鍵へのローテーションを構築します。

:::warning ローテーションすると委任した権限が取り消されます（v3.3.0）
アカウントがポスト量子鍵をローテーションすると、そのアカウントが与えた<strong>すべての authz グラントと手数料アローワンス、およびすべてのリンクされた鍵が、同じトランザクションで取り消されます</strong>（テストネットでは v3.3.0 以降）。ローテーションの前にそれらを控えておき、後で設定し直してください。ローテーションはアンボンドとは異なります。ステークされたコインには影響しません。
:::

## 拒否される場合と対処 {#refusals}

| 拒否 | 意味 | 対処 |
| --- | --- | --- |
| `pqc` 8 | 登録済みの鍵がなく、トランザクションにポスト量子署名もありません | [先に登録する](#first-registration) |
| `pqc` 20 | 登録済みの鍵はあるがポスト量子署名がない、または鍵のないアカウントからの署名 | `cosign` またはハイブリッド対応のウォレットで署名する。鍵がない場合は登録する |
| `pqc` 21 | ポスト量子署名が検証に通りませんでした | [コード 21 のトラブルシューティング](/developer-guide/post-quantum-signing#code-21)を参照。鍵が異なる場合は[ローテーション](#mismatch)する |
| `pqc` 231 | 所有証明がない、または検証に通りません。所有証明がない場合は、ブロックに入る前に拒否されるため、手数料は課金されません。ブロックに到達した無効な証明は `pqc` コード 231 で拒否され、手数料が課金されます。 | 同じ鍵で、同じチェーン上で、同じアカウントから `register-key-v2 ... --pqc-key <name>` を使用する。証明を送らない SDK は更新する。同じトランザクションを再送しないでください |
| `pqc` 7 または 234 | アカウントにはすでに鍵があります | 登録するものはありません。鍵が異なる場合は[ローテーション](#mismatch)する |
| `pqc` 232 | このアカウントは以前にその鍵を使用しました | 新しい鍵を生成する。使用済みの鍵は戻せません |
| `abstractaccount` 11 | リンクされたブラウザウォレットの鍵が誤ったものに署名しました。古いカウンター、またはネットワークが読み取り可能な承認を求めているのに生のダイジェストに署名した場合（テストネット、MetaMask の鍵） | 鍵の現在のカウンターを読み取り、ウォレットのビルダーにネットワークへ問い合わせさせて（`rest` を渡す）、もう一度署名する |

## 関連ページ

- [ポスト量子署名](/developer-guide/post-quantum-signing)
- [トランザクションコマンド](/cli-reference/transaction-commands)
- [SDK アカウントと PQC 署名](/sdk/concepts/accounts-pqc)
