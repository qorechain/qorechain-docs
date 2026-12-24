---
slug: /developer-guide/node-operators-v330
title: "v3.3.0 でのノード運用"
sidebar_label: ノード運用者 v3.3.0
sidebar_position: 10
---

# v3.3.0 でのノード運用

リリース <strong>v3.3.0</strong> では、ノード運用者の作業が 5 か所で変わります。アップグレード自体（新しいバイナリと新しい `lib/` フォルダ）、ポスト量子コンセンサス用の 2 つ目のバリデータ鍵ファイル、ハイブリッドのポスト量子 p2p ハンドシェイク、ステートシンクのためのポスト量子の信頼の起点、そして非常に大きな `tx_search` と `block_search` の応答の制限です。このページでは、手順を順番に、避けるべき間違いとともに示します。

<strong>稼働状況。</strong>テストネット `qorechain-diana` は 2026年12月8日（ブロック高 11,529,500）から v3.3.0 を実行しています。メインネット `qorechain-vladi` では、v3.3.0 はブロック高 <strong>4,881,500</strong>（2026年12月22日火曜日 09:50 UTC、ガバナンス提案 22。v3.2.10 は 12月9日からブロック高 4,653,500 で実行されていました。提案 21）で適用されました。残高、アドレス、デノミネーション（`uqor`、小数点以下 6 桁）、チェーン ID は変わらず、移行されるものもありません。リリース全体については[v3.3.0 へのアップグレード](/developer-guide/upgrade-v330)を参照してください。以前のノードチェックリストについては[ノード運用者 v3.2.8](/developer-guide/node-operators-v328)を参照してください。

## 手順の一覧 {#steps}

| いつ | 誰が | 手順 |
| --- | --- | --- |
| ブロック高の前 | すべてのノード | 前のリリース（メインネットでは v3.2.10）のままにします。v3.3.0 のパッケージをダウンロードし、sha256 を確認し、ステージング用フォルダに展開して、そこで `check-libs` を実行します。 |
| ブロック高の前 | バリデータ | `config/priv_validator_key.json` と、作成された後は `config/priv_validator_pq_key.json` をバックアップします。 |
| ブロック高の前 | 取引所、Docker、新規ノード | ステートシンクの設定（`trust_pq_hash` または `allow_classical_only`）を決めます。[ステートシンク](#state-sync)を参照してください。 |
| ブロック高で | すべてのノード | ノードは `UPGRADE "v3.3.0" NEEDED` で停止します。`qorechaind` と `lib/` フォルダ全体を置き換えて再起動します。 |
| ブロック高で | cosmovisor 利用者 | ブロック高の前にバイナリと `lib/` を `v3.3.0` のアップグレードフォルダに置きます。切り替えは自動です。 |
| 適用後、同じ日 | すべてのノード | `qorechaind check-libs` が `NATIVE_LIBS_OK` を表示し、ノードがブロックを生成または追従していることを確認します。`config.toml` に `allow_classical_peers` を追加します。 |
| 適用後 | バリデータ | `tx pqc register-consensus-key --from <operator>` を実行し、`missing` が空になるまで `query pqc consensus-status` を確認します。 |
| 適用後、フリート全体が v3.3.0 になったとき | バリデータ、次にセントリー | [ハイブリッド p2p](#hybrid-p2p) に示した順序で `allow_classical_peers = false` を設定します。 |
| いつでも | エクスプローラー、取引所、インデクサー | `tx_search` をブロック高の範囲で検索します。[RPC 検索](#rpc-search)を参照してください。 |

## 1. バイナリをアップグレードする {#upgrade}

<strong>停止するまでは前のリリースのままにしてください。</strong>このリリースは調整されたガバナンスアップグレードです。アップグレードは、プランのブロック高でそこで動いているバイナリによって適用されるため、ノードはそれまで古いリリースを動かし続けます。メインネットでは、ブロック高 4,881,500 で、v3.2.10 のままのノードは `UPGRADE "v3.3.0" NEEDED` というメッセージとともに停止しました。これは意図された動作です。切り替え中は、ブロックが生成されない短い停止があり、RPC、REST、EVM、SVM のエンドポイントは停止するかエラーを返します。あなたのノードから読み取るサービスは、これをやり過ごせる必要があります。

### ダウンロードと確認 {#download}

| パッケージ | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

マニフェスト [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) は、amd64 パッケージとその sha256（`binary.url`、`binary.sha256`）、アップグレードのブロック高（`upgradeHeight`）、`minCompatible` を示します。2026年12月22日に読み取り: マニフェストの `version` は `3.3.0`、`upgradeType` は `height`、`upgradeHeight` は 4,881,500、`minCompatible` は `3.2.10` で、バンドルは 109,615,585 バイトです。マニフェストに載っているのは amd64 パッケージのみです。上の arm64 の sha256 は、リリースとともに公開されたものです。

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

パッケージには `qorechaind` と、共有ライブラリ `libqorepqc`、`libqoresvm`、`libwasmvmqore_v1` を含む `lib/` フォルダが入っています（このフォルダは今後のリリースでファイルが増えることがあります）。ブロック高の前に、稼働中のノードには触れずに、ノードのユーザーとしてステージしたコピーを確認します（パスは、アーカイブを展開した場所に合わせて調整してください）:

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### 手動で入れ替える {#manual}

停止後、バイナリ<strong>と `lib/` フォルダ全体</strong>を置き換えて再起動します。ノードのデータはそのまま残ります。

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

パスは一例です。ご自身のインストール先の場所と、すでに使っているのと同じライブラリパス設定（`LD_LIBRARY_PATH` または `ld.so.conf.d` のエントリ）を使ってください。

### cosmovisor の構成 {#cosmovisor}

cosmovisor を使う場合は、ブロック高の前にプラン名のアップグレードフォルダを作成し、パッケージと同じように、バイナリとライブラリフォルダを隣り合わせに置きます:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

cosmovisor が起動するプロセスから `lib/` フォルダが見つかるようにしてください（現行リリースと同じライブラリパス設定で、アップグレードの `lib/` を指すようにします）。ブロック高の前に、そのフォルダから一度 `check-libs` を実行してください。

### 再起動後 {#after-restart}

1. `qorechaind check-libs` が `NATIVE_LIBS_OK` を表示します。
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` がブロック高を返します（`0` はまだ適用されていないことを意味します）。
3. RPC の `GET /status` で、ブロック高が上がっていることを確認します。

## 2. バリデータ: ポスト量子鍵ファイル {#validator-key}

v3.3.0 から、バリデータは従来の鍵ファイルの隣に 2 つ目の鍵ファイル `config/priv_validator_pq_key.json`（ML-DSA-65）を持ちます。ポスト量子コンセンサスが有効になると、すべてのブロック投票のポスト量子側に署名します。

- <strong>`priv_validator_key.json` と同様にバックアップしてください。</strong>同じ場所に、作成されたらすぐに保管します。有効化後は、これがないとバリデータは署名できません。
- 従来の鍵はあるが<strong>ポスト量子鍵ファイルがないノードは、起動を拒否します。</strong>バックアップを復元してください。
- バックアップがない場合に限り、ノードを<strong>一度だけ手動で</strong> `--pqc-generate-new-key` を付けて起動し、その後、新しい鍵を登録します（次のセクション）。このフラグをサービスユニットや環境ファイルに決して入れないでください。これは一度きりの操作であり、起動のたびに新しい鍵を作るノードは、チェーンが知らない鍵で署名することになります。
- ノードが拒否した鍵は決して削除されません。`config/priv_validator_pq_key.refused-*.json` に移動され、元に戻す `mv` コマンドがメッセージに表示されます。
- ファイルを自分で作成することもできます: `qorechaind tx pqc gen-consensus-key`（既存のファイルの上書きは拒否します）。
- tcp 経由のリモートサイナーには、ノード側の `priv_validator_signer_id` と、`qore-pq-signer` 側の `--node-id` が必要です。unix ソケットが推奨されます。リモートサイナーは、同じリリースとしてノードに同梱されます。

## 3. ポスト量子コンセンサス {#pq-consensus}

有効化以降、すべてのブロックは 2 回署名されます。バリデータの従来の鍵による署名（パートナー、ライトクライアント、IBC が見るコミットで、変更なし）と、その ML-DSA-65 鍵による署名（`pq_last_commit` としてブロックに含まれる 2 つ目のコミット）です。

### コンセンサス鍵を登録する {#register-consensus-key}

アップグレード後に、バリデータのホストで次を実行します。オペレーターアカウントは手数料を支払える必要があります。

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

オペレーターの鍵が別のマシンにある場合は、バリデータのホストでトランザクションを作成し、鍵のある場所で署名します:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

2 つの鍵は、チェーン、オペレーターアカウント、そして正確な鍵を結び付ける証明に署名するため、他の人が登録をコピーすることはできません。登録には、2 回の証明チェックのために 100,000 ガスがかかります。新しいバリデータは、`create-validator` の<strong>前に</strong>鍵を登録します。`--pqc-key` は、オペレーターアカウント自身のポスト量子鍵（`tx pqc gen-key` で作成）の名前であり、バリデータのコンセンサス鍵ではありません。すべてのフラグは `qorechaind tx pqc cosign --help` で確認できます。

### ステータスを確認する {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

同じデータを REST で: `GET /qorechain/pqc/v1/consensus_status` と `GET /qorechain/pqc/v1/consensus_key/<cons-address>`（20 バイトの 16 進数または valcons アドレス）。ステータスには、パラメータ（`activation_height`、`activation_grace_blocks`、`key_change_min_blocks`）、状態（`activated_height`、`enforced_height`）、`registered_keys`、`bonded_power`、`covered_power`、鍵のないボンドされたバリデータの `missing` リストが表示されます。有効化には、`covered_power` が `bonded_power` と等しいことが必要です。

実際の例、テストネット、2026年12月20日に確認:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

その日、テストネットのブロック高 12,210,257 のブロックには、従来の `last_commit` の 4 つの署名の隣に、4 つの署名を持つ `pq_last_commit` が含まれていました（RPC の `GET /block`）。また `GET /pq_commit?height=<h>` は `required: true`、`pq_enable_height` 11,572,700、空の `missing_pq_signatures` を返しました。そこでは `key_change_min_blocks` が `0` と表示されますが、これはデフォルトの 17,280 ブロックを意味します。

### 有効化のルール {#activation-rule}

- 有効化は、早くて<strong>アップグレードプランのブロック高から 43,200 ブロック後</strong>（約 2.4 日）であり、<strong>ボンドされた投票力の 100% が鍵を登録している場合に限られます。</strong>それまでチェーンは従来どおり動作し、エンジンは不足しているバリデータをログに記録します。
- 拒否された有効化は保留のままになり、鍵セットがバリデータを網羅した最初のブロックで完了します。ガバナンスは `activation_height` を動かせます。
- <strong>有効化後</strong>は、鍵のないボンドされたバリデータはブロックの終わりにジェイルされ（イベントの理由 `in_set`）、バリデータの作成やアンジェイルにも鍵が必要です。チェーンが停止するのは、投票力の 3 分の 1 を超えるバリデータが同時に署名できない場合に限られます。
- <strong>鍵の変更:</strong>ボンドされたバリデータがポスト量子鍵を変更できるのは、`key_change_min_blocks`（17,280 ブロック、約 1 日。ガバナンスで下げられます）あたり最大 1 回です。<strong>置き換えられた鍵は二度と登録できません。</strong>ローテーションは常に新しい鍵に対して行われ、置き換えられた鍵の古いバックアップはその後は役に立ちません。次の鍵は `gen-consensus-key --next` で作成し、`register-consensus-key --next` で登録します。ノードは登録の 2 ブロック後に自動で切り替わります。
- 有効化後、ライトクライアント攻撃のエビデンスは拒否されるため、ライトクライアント攻撃をオンチェーンで報告することはできなくなります。二重署名は、重複投票のエビデンスを通じて引き続き処罰され、両方の投票がポスト量子で検証されます。

メインネットについての注記: ポスト量子コンセンサスは有効です。アクティベーション高さは 4,924,700 で、`pq_last_commit` を含む最初のブロックは[ブロック 4,924,701](https://rpc.qore.host/block?height=4924701)（2026年12月24日 19:38:13 UTC）です。ブロック 4,924,700 以降、すべてのバリデータ投票は有効な Ed25519 署名と有効な ML-DSA-65 署名の両方を含む必要があり、従来型のみの投票は拒否され、ブロックには投票力の 3 分の 2 を超える分のポスト量子署名が必要です。最初の 216 ブロックでは、8 つのバリデータすべてが全ブロックに両方の鍵で署名しました。現在の状態は [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status) で確認できます。テストネットについての注記: テストネットでも有効です（上のステータスを参照）。

## 4. ハイブリッド p2p {#hybrid-p2p}

2 つの v3.3.0 ノードは、ハイブリッド交換（X25519 と ML-KEM-768）で暗号化接続を開きます。v3.3.0 のノードと古いノードは、`allow_classical_peers` が true である限り、従来のハンドシェイクで接続します。そのため、早く、または遅く起動したノードが切り離されることはなく、ノードはプランのブロック高まで v3.2.10 の古いスナップショットからブロック同期できます。

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- <strong>以前のリリースが書いた `config.toml` には `allow_classical_peers` の行がありません。</strong>その場合、デフォルト（true）が適用されます。制御するには、`[p2p]` の下にこの行を追加してください。
- `pq_peer_pins` は `node_id:fingerprint` のペアを列挙します。ピン留めされたピアは、常にハイブリッドで、そのポスト量子ノード鍵によって認証されます。各ノードは起動時にそのフィンガープリントをログに出力し、`config/node_pq_key.json` に保持します。各バリデータをそのセントリーに、各セントリーをそのバリデータと他のセントリーにピン留めし、バリデータでは `pex = false` のままにしてください。
- ダウングレード保護: 取り除かれたハイブリッドの提示は拒否されます（`post-quantum handshake downgrade detected`）。これは従来方式の攻撃者に対して有効です。従来の交換を破れる攻撃者に対しては、`pq_peer_pins` または `allow_classical_peers = false` だけが保護します。`true` のままの公開 RPC ノードとアーカイブノードは、ダウングレードに対して開いたままです。
- この設定はプロセス全体に適用されます。`false` の場合、ハイブリッド交換を行わないサードパーティの tcp リモートサイナーも拒否されます。tcp 経由の `qore-pq-signer` はハイブリッド専用です。

### 安全な順序 {#p2p-order}

1. すべてのノードをアップグレードし、フリートが v3.3.0 に落ち着くのを待ちます。
2. 従来方式のピアの Prometheus ゲージ（名前は `p2p_classical_peers` で終わります）と、ログ行 `Peer connected with the classical handshake` を確認します。
3. <strong>バリデータが先です。ただし</strong>、そのゲージがバリデータで <strong>0</strong> であり、<strong>かつ</strong>そのすべてのセントリーが v3.3.0 を実行している場合に限ります。`pex = false` のバリデータで、セントリーがまだ従来方式のままだと、ピアがなくなり、ブロックを逃して、ダウンタイムでジェイルされる可能性があります。
4. バリデータで `allow_classical_peers = false` を設定し、再起動します。
5. <strong>セントリーは最後</strong>です。背後のバリデータが完了した後に行います。
6. 公開 RPC ノードとアーカイブノードは `true` のままにして、遅れて参加するノードがプランのブロック高まで同期できるようにしてもかまいません。

<strong>ロールバック:</strong> `true` に設定して再起動します。

## 5. ステートシンク {#state-sync}

ステートシンクで参加する新しいノードには、ポスト量子の信頼の起点が必要です。従来のライトクライアントだけでは、ポスト量子のコミットを検証できないためです。`config.toml` で:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- <strong>`trust_pq_hash`:</strong> `GET /pq_commit?height=<trust_height>` の回答の `keys.binding` の後半（16 進数 64 文字）で、`trust_hash` と同様に、信頼できる 2 つのノードから読み取ります。`trust_height` には、有効化のブロック高（メインネット 4,924,700、テストネット 11,572,700）以降のものを使ってください。
- <strong>`allow_classical_only = true`:</strong> ネットワークがポスト量子コンセンサスをまだ一度も予定していない間に限られます。ポスト量子コンセンサスがオンになっているチェーンのスナップショットは、この設定では拒否されます。
- どちらの設定もない場合、ステートシンクが有効なノードは起動しません。手で編集したファイルで両方を設定すると、拒否されます。
- Docker: `docker-compose.node.yml` は、`TRUST_PQ_HASH`、`ALLOW_CLASSICAL_ONLY`、`TRUST_PERIOD`（デフォルト `168h0m0s`）を `join-network.sh` に渡します。`TRUST_PQ_HASH` と `ALLOW_CLASSICAL_ONLY` の両方が設定されている場合は、ポスト量子の起点が優先されます。[取引所ガイド](/developer-guide/exchange-integration#v330-node-settings)を参照してください。

## 6. RPC 検索の上限 {#rpc-search}

`tx_search` と `block_search` は、`max_search_matches` を超えるトランザクションまたはブロックに一致するクエリを、それらを読み込む前に拒否するようになりました。デフォルトは <strong>100,000</strong> です（`config.toml`、`[rpc]`。以前のリリースが書いた `config.toml` でもこのデフォルトが適用されます）。`0` で上限がなくなります。2026年12月20日に確認した、テストネットでの拒否:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

代わりにブロック高の範囲で検索してください。100,000 件に一致する範囲指定なしのクエリより、約 15 倍低コストです:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

クエリのテキストは `tx.height >= A AND tx.height <= B` で、必要に応じて `AND message.sender='<address>'` やその他のイベントフィルターを加えます。100,000 件未満のトランザクションに一致するアカウント履歴のクエリ（ホットウォレット）は、範囲指定なしでも引き続き動作します。`block_search` では `block.height >= A AND block.height <= B` を使います。狭い範囲では、テストネットでブロックが返りました。`block.height>1` のような広い `block_search` は、公開テストネットノードで 60 秒以内に応答しませんでした。広い `block_search` のクエリには頼らないでください。

その他のノード設定:

| 設定 | 場所 | デフォルト | 意味 |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | これを超える一致は拒否されます。0 で上限なし。 |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | それ以降の検索は空きを待ちます。0 で上限なし。 |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | REST/gRPC のトランザクション検索の同時実行数。それ以外は `tx-search-wait-timeout`（デフォルト 5 秒）まで待ち、その後 `ResourceExhausted` が返るため再試行できます。0 以下の値はデフォルトを意味します。 |

SDK が公開している検索ヘルパーは、イベントクエリに 2 つの追加条件として、ブロック高の範囲 `tx.height>=A` と `tx.height<=B` を受け付けます。

## よくある間違い（FAQ） {#faq}

<strong>ライブラリが見つからない、またはライブラリのバージョンが違うというメッセージとともに、ノードが再起動を繰り返す。</strong>`qorechaind` を置き換えたものの、古い `lib/` フォルダを残しています。両方を置き換えてください。個別のファイルではなくフォルダ全体を置き換え、その後 `qorechaind check-libs` を実行します。`NATIVE_LIBS_OK` が表示されるはずです。

<strong>バリデータが起動を拒否し、`priv_validator_pq_key.json` について言及している。</strong>ノードに従来の鍵はあるが、ポスト量子鍵ファイルがありません。バックアップから `config/priv_validator_pq_key.json` を復元してください。バックアップがない場合に限り、`--pqc-generate-new-key` を付けて手動で一度起動し、その後 `register-consensus-key` を実行します。鍵が登録されて有効になるまで、バリデータはポスト量子の投票に署名できません。

<strong>新しい鍵を登録したら、古い鍵が拒否されるようになった。</strong>置き換えられた鍵は二度と登録できず、鍵を変更できるのは `key_change_min_blocks` ごとに 1 回だけです。古いものではなく、現在登録されている鍵のバックアップを保管してください。

<strong>アップグレードがそのブロック高で止まっているように見える。</strong>それが停止です。v3.2.10 のノードは、バイナリと `lib/` を入れ替えるまで `UPGRADE "v3.3.0" NEEDED` で停止します。ブロック高の後も v3.2.10 のままのノードは、チェーンに参加していません。

<strong>`allow_classical_peers = false` を設定したら、バリデータがすべてのピアを失った。</strong>セントリーがまだ v3.2.10 か従来方式のピアのままで、バリデータ（`pex = false`）には他の経路がありませんでした。値を `true` に戻して再起動し、セントリーをアップグレードし、従来方式のピアのゲージを確認してから、もう一度試してください。順序は、セントリーが v3.3.0 を実行しているバリデータが先で、その後にセントリーです。

<strong>設定したのに何も変わらない。</strong>古い `config.toml` には `allow_classical_peers` の行がありません。`[p2p]` の下に追加してください。

<strong>ステートシンクを有効にした新しいノードが起動を拒否する。</strong>`trust_pq_hash` も `allow_classical_only = true` も設定されていません。[ステートシンク](#state-sync)を参照してください。

<strong>`tx_search` が "more than 100000 transactions" を返す。</strong>クエリに `tx.height >= A AND tx.height <= B` を追加するか、自分で運用しているノードでは `max_search_matches` を引き上げてください。

<strong>有効化の後でバリデータがジェイルされた。</strong>登録済みのコンセンサス鍵を持たないボンドされたバリデータは、ポスト量子コンセンサスが有効になるとジェイルされます。鍵を登録してから、アンジェイルしてください（`tx slashing unjail`。アンジェイルにも鍵が必要です）。

## 制限 {#limits}

- ポスト量子コンセンサスはバリデータのブロック署名を対象とします。ライトクライアントと IBC が参照する従来型のコミットは変わらず、IBC、ブリッジ、リレイヤー、パートナーの接続をポスト量子にするものではありません。
- ハイブリッド p2p は、接続を記録しておいて後から復号する攻撃から保護します。ピン留めされていないピアを、そのノード ID を超えて認証することはありません。
- このページは、v3.3.0 に組み込み済みで、ガバナンスを通じて段階的にメインネットで開放される機能（Solana 互換レーン、QCB ブリッジ、Quantum Vault、QORel による IBC、USDT ガス、追加の EVM プリコンパイル）を扱いません。これらは現在テストネットで稼働しており、上記の手順には何も影響しません。
- このページでは未テスト: arm64 パッケージ（チェックサムはリリースから取得したもので、ファイル自体はダウンロードしていません）、cosmovisor によるアップグレード、稼働中のバリデータに対する `register-consensus-key`、およびコンセンサス鍵トランザクションの送信（これはバリデータが送ります。コマンドのヘルプは v3.3.0 のリリースビルドで確認しました）。
