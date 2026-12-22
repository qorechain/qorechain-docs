---
slug: /developer-guide/node-operators-v328
title: "ノード運用者向け: v3.2.8チェックリスト"
sidebar_label: ノード運用者向けv3.2.8
sidebar_position: 11
---

# ノード運用者向け: v3.2.8チェックリスト

:::note ネットワークはより新しいリリースを実行しています
メインネット`qorechain-vladi`は2026年12月22日から**v3.3.0**を実行し(高さ4,881,500、ガバナンス提案22。v3.2.10は2026年12月9日から、高さ4,653,500、緊急ガバナンス提案21)、テストネット`qorechain-diana`は2026年12月8日から**v3.3.0**を実行しています(高さ11,529,500、緊急テストネット提案73)。今から参加するノードは、[マニフェスト](#manifest)が指定するリリース(両ネットワークで v3.3.0)をインストールします。このページの設定は v3.2.8 で導入されたものです。
:::

リリース**v3.2.8**は、テストネット`qorechain-diana`に2026年11月12日(高さ9,929,500)、メインネット`qorechain-vladi`に2026年11月18日(高さ4,273,000、ガバナンス提案17)に適用されました。メインネットは2026年11月12日(高さ4,164,600、ガバナンス提案16)からv3.2.7を実行していました。このページの内容はメインネットのノードにも適用されます。例は、特に記載がない限りテストネットのエンドポイントを使用します。

このページは、v3.2.8でノード運用者が確認・変更すべき事項の短いリストです。バンドルに含まれる共有ライブラリ、コントラクトランタイムの設定、`app.toml`の新しいデフォルト値、新しいREST経路1つ、そしてまだv3.2.7のノードをアップグレードする手順を扱います。ノードガイドの全体については、[ノードの運用](/developer-guide/running-a-node)を参照してください。

**なぜ重要か。** v3.2.8は、新しいコントラクトランタイムライブラリ上でスマートコントラクトを実行し、コントラクト呼び出しが使用するメモリとコードのロードに対して課金します。古いライブラリフォルダを使い続けるノードや、コントラクト用メモリが少なすぎる状態で動かすノードは、起動しないか、遅れをとります。チェックリストの残りは、小さな設定作業です。

## 1. `lib/`フォルダ全体をコピーする {#lib-folder}

v3.2.8以降、リリースバンドルには`qorechaind`と`lib/`フォルダが入っています。v3.2.8のバンドルには4つの共有ライブラリがあります。

| ライブラリ | 役割 |
| --- | --- |
| `libqorepqc.so` | ポスト量子署名の検証 |
| `libqoresvm.so` | SVMランタイム |
| `libwasmvm.x86_64.so` | アップストリームのコントラクトランタイムライブラリ |
| `libwasmvmqore_v1.x86_64.so` | v3.2.8で新規追加: QoreChainのコントラクトランタイムライブラリ |

個別のファイルではなく、**フォルダ全体**をコピーしてください。Dockerfileの`COPY lib/ ...`行や、ベアメタルホストでの`cp -r lib/* ...`は、後のリリースでライブラリが追加されても動き続けますが、ファイル名を列挙する方法では動きません。

```bash
# mainnet bundle; on the testnet use the bundle its manifest names
tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz
sudo cp qorechaind /usr/local/bin/qorechaind
sudo cp -r lib/. /opt/qorechain/lib/
```

より新しいリリースに入れ替える前に、ノードのユーザーとして `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs` を実行すると、ステージングしたコピーを確認できます(v3.2.9 以降)。`qorechaind` と `lib/` フォルダ全体を置き換えます。ノードの状態は保持されます。

ローダーが、コピー先のフォルダ(すでに使用している`LD_LIBRARY_PATH`または`ld.so.conf.d`のエントリ)を指すようにして、再起動してください。上記のコマンドは一例です。ご自身の環境のパスを使用してください。

## 2. コントラクトのメモリキャッシュ: 256 MiB以上 {#memory-cache}

コントラクトランタイムは、コンパイル済みのコントラクトをメモリに保持します。`app.toml`の`[wasm]`セクションにある`memory_cache_size`は、**256 MiB以上**でなければなりません。

```toml
[wasm]
memory_cache_size = 256
```

256未満の値は、ノードの起動時に256に引き上げられ、ノードは警告をログに出力します。小規模なマシンでは、追加のメモリを見込んでおいてください。

## 3. コントラクトのディレクトリは`<home>/wasm`になりました {#wasm-directory}

コンパイル済みのコントラクトコードは、`<home>/wasm`に置かれるようになりました。`<home>`は、ノードを起動するときのディレクトリ(`--home`)です。コントラクトコードが古い場所にあるノードは、引き続きそれを使用し、警告をログに出力します。都合のよいときにフォルダを移動できます。その際は、先にノードを停止してください。

## 4. `app.toml`の新しいデフォルト値 {#app-toml-defaults}

v3.2.8で初期化したノードは、これらのデフォルト値を書き込みます。既存の`app.toml`は**書き換えられない**ため、アップグレードしたノードは、変更するまで古い値のままです。

| 設定 | 新しいデフォルト | 内容 |
| --- | --- | --- |
| `simulation_gas_limit` | `50000000` | このノードでシミュレーションされるトランザクションのガス上限。ウォレットとSDKは送信前にシミュレーションを行い、高い上限により大きなコントラクト呼び出しもシミュレーションできます |
| JSON-RPCの`api`名前空間 | `eth,net,web3` | `txpool`名前空間は、ノードの保留中トランザクションを公開してしまうため、デフォルトでは提供されません。必要な場合にのみ、ご自身で`txpool`を追加してください |

```toml
simulation_gas_limit = 50000000

[json-rpc]
api = "eth,net,web3"
```

## 5. クエリのガス上限 {#query-gas-limit}

コントラクトのクエリは、`app.toml`の`[wasm]`セクションで制御されるノードローカルのガス上限の下で実行されます。チェーンチームは、バリデーターではこれを`0`(上限なし)に設定することを推奨しています。

```toml
[wasm]
query_gas_limit = 0
```

この設定が変えるのは、ご自身のノードがコントラクトのクエリに対して返す内容だけです。ブロックに含まれなければならない内容は変わりません。これはバリデーター向けのチェーンチームの推奨であり、公開クエリを提供するノードでは、有限の上限のほうが適している場合があります。

## 6. 新しい経路: `GET /qorechain/svm/v1/params` {#svm-params}

v3.2.8は、SVMモジュールのパラメーターを読み取る専用の経路を追加します。v3.2.8以降のノード(したがって両ネットワーク)で提供され、より古いリリースを実行するノードではHTTP `501`を返します。2026年11月29日には、メインネットのパラメーターは`enabled`が`false`でした。メインネットではSVMレーンはオフです。テストネットでは開放されています。

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
```

2026年11月12日のテストネットからの応答:

```json
{"params":{"max_program_size":"10485760","max_account_data_size":"10485760","compute_budget_max":"1400000","lamports_per_byte":"3480","rent_exemption_multi":"2.000000000000000000","enabled":false,"svm_slot_offset":"0","default_sig_scheme":0,"max_cpi":4,"max_custody_uqor":"10000000000","max_custody_hard_uqor":"1000000000000","max_account_excess_uqor":"10000000000"}}
```

| フィールド | 意味 |
| --- | --- |
| `enabled` | SVMトランザクションレーンが開いているかどうか。上の11月12日の応答は`false`を示していますが、これはガバナンス提案37がテストネットのレーンを再開する前に読み取ったものです。テストネットでは開放、メインネットでは閉鎖されています |
| `max_program_size`, `max_account_data_size` | バイト単位のサイズ上限(それぞれ10,485,760) |
| `compute_budget_max` | トランザクションが要求できる最大のコンピュートバジェット(1,400,000) |
| `lamports_per_byte`, `rent_exemption_multi` | ストレージ価格の入力値 |
| `svm_slot_offset`, `default_sig_scheme`, `max_cpi` | スロット番号のオフセット、デフォルトの署名スキーム、プログラム間呼び出しの深さの上限 |
| `max_custody_uqor`, `max_custody_hard_uqor`, `max_account_excess_uqor` | SVMアカウントが保有できるネイティブQORの上限(uqor単位) |

SVMの送信ボタンを表示する前に`enabled`を読み取ってください。[SVM開発](/developer-guide/svm-development)を参照してください。経路`GET /qorechain/svm/v1/cluster_info`は別の経路で、クラスターのIDを返します。

## 7. マニフェストを確認する {#manifest}

マニフェストは、どのバイナリをインストールするかを示す唯一の情報源です。

```bash
curl -s https://download.qore.host/testnet/latest.json | jq '{version, minCompatible, upgradeType, upgradeHeight, binary: .binary.url}'
```

2026年12月22日の読み取り(テストネットの値は2026年12月11日から変更なし)では、2つのマニフェストは次の内容を指定していました。

| 項目 | テストネット(`/testnet/latest.json`) | メインネット(`/mainnet/latest.json`) |
| --- | --- | --- |
| `version` | `3.3.0` | `3.3.0` |
| `minCompatible` | `3.3.0` | `3.2.10` |
| `upgradeHeight` | `11529500` | `4881500` |
| バンドル | `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` | `qorechaind-v3.3.0-linux-amd64.tar.gz` |
| サイズ(バイト) | 109,289,458 | 109,615,585 |
| SHA-256 | `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7` | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |

正式な情報源はライブのマニフェストです。`binary.url`を信頼する前に`version`を`minCompatible`と照らし合わせ、同じファイル内の`sha256`でアーカイブを検証してください。

## 8. まだv3.2.7のノードをアップグレードする {#upgrade-from-v327}

v3.2.8のアップグレード高さは両ネットワークですでに過ぎている(テストネットは9,929,500、メインネットは4,273,000)ため、まだv3.2.7のノードは、その高さで`UPGRADE "v3.2.8" NEEDED`と表示して停止します。状態は保持されます。マニフェストは現在より新しいリリースを指定しているため、ここまで遅れたノードには、v3.2.8の後にも越えるべきアップグレード高さがあります。テストネットは v3.2.9 が10,424,000、v3.2.10 が10,654,800、v3.3.0 が11,529,500、メインネットは v3.2.9 が4,420,000、v3.2.10 が4,653,500、v3.3.0 が4,881,500です([アップグレード](/developer-guide/running-a-node#upgrades)を参照)。v3.2.8の高さでの手順は次のとおりです。

1. v3.2.8のアーカイブを入手し、SHA-256を検証します(メインネットのバンドルは`qorechaind-v3.2.8-b3-linux-amd64.tar.gz`、107,091,599バイト、SHA-256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`でした)。
2. ノードを停止します。
3. `qorechaind`を置き換え、`lib/`フォルダ全体をコピーします([ステップ1](#lib-folder))。
4. `[wasm] memory_cache_size`([ステップ2](#memory-cache))を確認し、`simulation_gas_limit`、JSON-RPCの名前空間、`query_gas_limit`について決定します([ステップ4と5](#app-toml-defaults))。
5. ノードを起動し、ログを監視します。コントラクトのディレクトリまたはメモリキャッシュについての警告は、変更していなければ想定どおりです。
6. チェーンに追従していることを確認します。

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params | jq '.params.enabled'
```

新しいノードにはこれらの手順は必要ありません。そのネットワークのマニフェストが指定するリリース(両ネットワークで v3.3.0)から開始します。ステートシンクとピアについては[テストネットへの接続](/getting-started/connecting-to-testnet)を、アップグレードの履歴については[ノードの運用](/developer-guide/running-a-node#upgrades)を参照してください。

## 制限とエラー

| 表示される内容 | 意味 | 対処 |
| --- | --- | --- |
| `UPGRADE "v3.2.8" NEEDED`が表示され、ノードが高さ9,929,500(テストネット)または4,273,000(メインネット)で停止する | ノードがまだv3.2.7のバイナリである | セクション8 |
| 共有ライブラリが見つからないという起動エラー | `lib/`が全体としてコピーされていないか、ローダーがそこを指していない | セクション1 |
| `memory_cache_size`が引き上げられたという警告 | 設定値が256 MiB未満である | 256以上に設定する |
| コントラクトのディレクトリについての警告 | コントラクトコードがまだ古い場所にある | 都合のよいときに`<home>/wasm`へ移動する |
| `/qorechain/svm/v1/params`からの`501` | ノードがv3.2.8より古い | ノードをアップグレードする([セクション8](#upgrade-from-v327)) |

## 関連ページ

* [ノードの運用](/developer-guide/running-a-node)、および[v3.2.8のコントラクトランタイム](/developer-guide/running-a-node#v328-node)
* [バリデーターの運用](/developer-guide/running-a-validator)
* [テストネットへの接続](/getting-started/connecting-to-testnet)
* [RESTおよびgRPCエンドポイント](/api-reference/rest-grpc-endpoints)
