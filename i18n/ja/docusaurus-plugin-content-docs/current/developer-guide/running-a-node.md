---
slug: /developer-guide/running-a-node
title: ノードの運用
sidebar_label: ノードの運用
sidebar_position: 10
---

# ノードの運用

本ガイドでは、**ノードのみ**のQoreChainデプロイ——チェーンを同期し、統合用のエンドポイントを公開するフル/RPCノード——について説明します。バリデーターの役割は**含みません**。対象は、ブロックの署名は行わないもののネットワークへの信頼できる読み書きアクセスを必要とする取引所(CEX)、ウォレットのバックエンド、インデクサー、インテグレーターです。

:::note
ブロック生成、ステーキング、スラッシング、プール分類については、[バリデーターの運用](/developer-guide/running-a-validator)を参照してください。ノードのみのデプロイは、バリデーターのコンセンサス鍵を一切保持せず、アクティブセットに現れることもありません。
:::

:::warning
バイナリ、ジェネシス、スナップショットはSHA-256チェックサム付きで[download.qore.host](https://download.qore.host)で公開されています。**インストールや展開の前に必ずチェックサムを検証**し、デポジットの検証は自分自身が同期したノードに対してのみ行ってください。
:::

:::note 信頼できる情報源: ライブマニフェスト
現在のバイナリ、ジェネシス、ピア、シード、およびステートシンクの信頼点はライブで更新されるJSONマニフェストとして公開されています——インストールスクリプトにバイナリのバージョン、チェックサム、スナップショットのファイル名をハードコードしないでください。新しいリリースが出た瞬間に古くなってしまうためです。

- メインネット: `https://download.qore.host/mainnet/latest.json`
- テストネット: `https://download.qore.host/testnet/latest.json`

マニフェストのフィールドには、`binary`(URLとsha256)、`genesis`(URL、sha256、sizeBytes)、`peers`、`seeds`、`p2pPort`、`stateSync`(1時間ごとに更新される信頼点)、`minCompatible`が含まれます。以下のインストールおよび参加手順では、このマニフェストを取得し、その時点の値を使用します。
:::

:::caution マニフェストが指すリリースを使用してください: 両ネットワークで v3.3.0
ジェネシスから同期する、またはスナップショットからリプレイするノードは、複数のガバナンスアップグレード(下記の[アップグレード](#upgrades)を参照)を通過します。そのため、必ずマニフェストが指すバイナリをインストールしてください。そのバイナリにはすべてのアップグレードハンドラーが含まれています。**メインネット**では、マニフェストの`version`は`3.3.0`、`minCompatible`は`3.2.10`(v3.3.0は2026年12月22日にブロック高4,881,500で適用、ガバナンス提案22。v3.2.10は2026年12月9日にブロック高4,653,500で適用、緊急ガバナンス提案21)であるため、今から参加するノードにはv3.3.0が必要です。古いバイナリは、知らないアップグレード高で停止します。リリースはバンドル`qorechaind-v3.3.0-linux-amd64.tar.gz`(109,615,585バイト、SHA-256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`、2026年12月22日にマニフェストから読み取った値。正となるのは稼働中のマニフェストです)です。バンドルには`qorechaind`と共有ライブラリの`lib/`フォルダが入っています。フォルダ全体をコピーしてください。新しいノードはステートシンクで参加してください([高速ブートストラップ](#fast-bootstrap)を参照)。まだv3.2.10のノードは、ブロック高4,881,500で`UPGRADE "v3.3.0" NEEDED`と表示されて停止しました。`qorechaind`と`lib/`フォルダ全体を置き換えて再起動すれば、ステートは保持されます。ステージングしたコピーを入れ替える前に確認するには、ノードのユーザーとして`LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs`を実行してください。**テストネット**では、マニフェストの`version`と`minCompatible`はどちらも`3.3.0`(2026年12月8日にブロック高11,529,500で緊急(expedited)テストネット提案73により適用)であるため、テストネットに参加するノードにはv3.3.0が必要です。リリースはバンドル`qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz`(109,289,458バイト、SHA-256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`、2026年12月11日に読み取り)です。まだv3.2.10のテストネットノードは、ブロック高11,529,500で`UPGRADE "v3.3.0" NEEDED`と表示されて停止します。`qorechaind`を置き換え、バンドルの`lib/`フォルダ全体をコピーしてから再び起動してください。[v3.2.8のノード設定](#v328-node)は、両ネットワークのそれ以降のリリースにも適用されます。テストネットのバイナリをメインネットに対して実行したり、その逆を行ったりしないでください。各ディレクトリがそれぞれのリリースを提供しています([アップグレード](#upgrades)を参照)。`binary.url`を信頼する前に、マニフェストの`version`を`minCompatible`と照らし合わせて確認してください。

公開ソースからビルドしたバイナリ(コミュニティ版ビルド)は、どちらの公開ネットワークでも起動を拒否します(v3.2.3以降)。ポスト量子署名を検証できず、ネットワークのブロックを忠実にリプレイすることもできないためです。リリースアーカイブのみを使用してください。

v3.2.1以降では2つの設定が重要です。システムクロックをNTPで同期させておくこと(ノードはクロックのずれが60秒を超えると停止します)、そして`app.toml`で`evm-chain-id`を設定することです([ノードの制限](#node-limits)を参照)。
:::

---

## ノード対バリデーター

| 項目                  | ノードのみ(本ガイド)                          | バリデーター                                  |
| ------------------- | ----------------------------------------------- | ------------------------------------------ |
| コンセンサス鍵       | なし                                              | ed25519とML-DSA-65の鍵(要保護)    |
| ブロック生成    | なし                                              | あり——ブロックを提案・署名する           |
| ステーキング/スラッシング  | 該当なし                                                | セルフデリゲーション、スラッシングリスク             |
| 主な目的     | インテグレーション向けにRPC/REST/gRPC/EVM(およびSVM)を提供する     | ネットワークを保護する(ステーキング報酬が適用される)           |
| 公開範囲     | 通常はRPC/EVMエンドポイントを公開             | サントリーノードの背後に隠されたバリデーター       |

バリデータは Ed25519 に加えて ML-DSA-65 でブロックに署名します。メインネットではブロック 4,924,700（2026 年 12 月 24 日）以降、テストネットではブロック 11,572,700（2026 年 12 月 9 日）以降です。これらのブロック以降、両方の署名がない投票は拒否されます。

---

## 対象ネットワーク

| ネットワーク  | チェーンID            | EVMチェーンID         | 備考                          |
| -------- | ------------------- | -------------------- | ------------------------------ |
| メインネット  | `qorechain-vladi`   | `9801`(16進数 `0x2649`) | 主要。初回ローンチは2026年6月7日、現行チェーンの最初のブロックは2026年6月29日。ノードリリースv3.3.0(2026年12月22日から) |
| テストネット  | `qorechain-diana`   | `9800`               | まずここで統合をリハーサルすること。ノードリリースv3.3.0(2026年12月8日から) |

本ガイド全体を通して、対象ネットワークに合わせて適切な`--chain-id`に置き換えてください。例ではデフォルトでメインネットを使用しています。

---

## 推奨ハードウェア {#recommended-hardware}

| プロファイル                  | CPU      | RAM   | ディスク(NVMe SSD)         | ネットワーク   |
| ------------------------ | -------- | ----- | ----------------------- | --------- |
| プルーニング済みRPCノード          | 4コア  | 16 GB | 500 GB以上                 | 100 Mbps以上 |
| フル/アーカイブノード        | 8コア  | 32 GB | 2 TB以上(時間とともに増加) | 1 Gbps    |
| 取引所統合     | 8コア  | 32 GB | 余裕を持たせた2 TB以上     | 1 Gbps    |

NVMe SSDを強く推奨します。チェーンの状態およびEVM/SVMストアはI/O負荷が高いためです。上記のディスク容量の数値には十分な余裕があります。メインネットでの実測値（2026年10月27日）: ステートシンクで参加し、`pruning = "custom"`（keep-recent 100000）と`indexer = "null"`を使用しているバリデーターは、2か月後で約10 GB、ジェネシスから稼働しデフォルトのプルーニングを使用しているノードは、4か月後で約100〜130 GBです。バリデーターのサイジングは[バリデーターの運用: ハードウェア](/developer-guide/running-a-validator#hardware)を参照してください。アーカイブノード(プルーニングなし、全トランザクションインデックス)は継続的に増大するため、余裕を持ったディスク容量を用意し、監視を行ってください。

---

## デプロイ

### Docker Compose

Docker Composeによるノードのみのデプロイです。公開されている`qorechaind`イメージをpullすることはできません(プロジェクトのDocker Hub組織には何も公開されていません)。公開リポジトリの`Dockerfile`は**コミュニティ**バイナリ(ポスト量子ライブラリなし、スタブkeeper)をビルドします。これはローカル開発には適していますが、メインネットやテストネットには追従できず、v3.2.3以降はそれらでの起動を拒否します。ネットワークノードの場合は、`latest.json`に記載された**リリースアーカイブ**から自分でイメージをビルドし、リリースバージョン(両ネットワークで**v3.3.0**)でタグ付けしたうえで、チェーンデータ用に永続ボリュームをマウントしてください。

```bash
# Fetch and verify the release archive (see "Joining the Network" below for the manifest steps)
curl -s https://download.qore.host/mainnet/latest.json -o latest.json
curl -fsSL "$(jq -r .binary.url latest.json)" -o qore.tgz
echo "$(jq -r .binary.sha256 latest.json)  qore.tgz" | sha256sum -c -
mkdir release && tar xzf qore.tgz -C release

cat > release/Dockerfile <<'EOF'
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y ca-certificates curl jq && rm -rf /var/lib/apt/lists/*
COPY qorechaind /usr/local/bin/qorechaind
COPY lib/ /opt/qorechain/lib/
ENV LD_LIBRARY_PATH=/opt/qorechain/lib
ENTRYPOINT ["qorechaind"]
EOF
docker build -t qorechain-node:v3.3.0 release/
```

アーカイブには`qorechaind`と、その共有ライブラリ(`libqorepqc.so`、`libqoresvm.so`、`libwasmvm.x86_64.so`、v3.2.8以降は`libwasmvmqore_v1.x86_64.so`)を収めた`lib/`ディレクトリが含まれます。個別のファイルではなく`lib/`ディレクトリ全体をコピーしてください。上記のイメージはリリースアーカイブと同様に`linux/amd64`専用です。

```yaml
# docker-compose.yml
services:
  qorechain-node:
    image: qorechain-node:v3.3.0
    container_name: qorechain-node
    restart: unless-stopped
    command: ["start", "--home", "/root/.qorechaind"]
    volumes:
      - qorechain-data:/root/.qorechaind
    ports:
      - "26657:26657"   # RPC
      - "26656:26656"   # P2P
      - "1317:1317"     # REST
      - "9090:9090"     # gRPC
      - "8545:8545"     # EVM JSON-RPC
      - "8546:8546"     # EVM WebSocket
      - "8899:8899"     # SVM RPC (reads; writes need a relayer key)
      - "26660:26660"   # Prometheus

volumes:
  qorechain-data:
```

SVM RPC はデフォルトで `127.0.0.1:8899` をリッスンするため、`app.toml` の `[svm-rpc]` で `address = "0.0.0.0:8899"` を設定するまで、公開したポートは応答しません。その他のリッスンアドレスは[エンドポイントの公開](#exposing-endpoints-for-integration)のとおりに設定してください。

データディレクトリを一度初期化してから(たとえば`docker compose run --rm qorechain-node init my-node --chain-id qorechain-vladi --home /root/.qorechaind`。ジェネシスとピア設定は以下で説明します)、起動します。

```bash
docker compose up -d
docker compose logs -f qorechain-node
```

### systemd

ベアメタルにインストールする場合は、`qorechaind`をsystemd配下で実行します。

```ini
# /etc/systemd/system/qorechaind.service
[Unit]
Description=QoreChain node
After=network-online.target
Wants=network-online.target

[Service]
User=qorechain
ExecStart=/usr/local/bin/qorechaind start --home /var/lib/qorechaind
Restart=on-failure
RestartSec=5
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now qorechaind
sudo journalctl -u qorechaind -f
```

---

## ネットワークへの参加

### 1. 初期化

```bash
qorechaind init my-node --chain-id qorechain-vladi
```

### 2. マニフェストの取得 {#fetch-the-manifest}

```bash
curl -s https://download.qore.host/mainnet/latest.json -o latest.json
# testnet: https://download.qore.host/testnet/latest.json
```

以下の手順では、このファイルをバイナリ、ジェネシス、ピアの値の情報源として使用してください——`jq -r .minCompatible latest.json`を確認し、少なくともそのリリースを実行してください(推奨リリースは`jq -r .version latest.json`です)。

### 3. ジェネシスのダウンロードと検証

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -

# Cross-verify against the genesis served live by the chain:
curl -s https://rpc.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

### 4. ピアと手数料フロアの設定

ノードIDやホストをハードコードするのではなく、マニフェストから現在のピアとシードを読み取ってください——これらは頻繁に入れ替わります。

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

`~/.qorechaind/config/config.toml`を開き、`persistent_peers`(および`seeds`)をこれらの値に設定します。

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

続いて、`~/.qorechaind/config/app.toml`で最小ガス価格を設定します(ネットワークの手数料フロア: **0.1uqor**)。

```toml
minimum-gas-prices = "0.1uqor"
```

`qorechaind init <moniker> --chain-id qorechain-vladi`は、ネットワークのEVMチェーンIDも`app.toml`に書き込みます([ノードの制限](#node-limits)を参照)。ずっと前に初期化したhomeでは、この設定を確認してください。

### 5. 同期の開始

```bash
qorechaind start --minimum-gas-prices=0.1uqor
```

---

## 高速ブートストラップ {#fast-bootstrap}

ジェネシスからの同期には長い時間がかかることがあります。参加方法としては**ステートシンク**を標準としてください。**スナップショット**はフォールバックに限ります（メインネットのスナップショットは2026年8月21日のもので、テストネットはスナップショットを公開していません）。

### ステートシンク

ステートシンクは、すべてのブロックをリプレイする代わりに、信頼できるRPCサーバーから最近のアプリケーション状態のスナップショットを取得します。`config.toml`の`[statesync]`セクションを設定します。

```toml
[statesync]
enable = true
rpc_servers = "https://rpc.qore.host:443,https://<a second RPC you run or trust>:26657"
trust_height = <TRUSTED_BLOCK_HEIGHT>
trust_hash = "<TRUSTED_BLOCK_HASH>"
trust_period = "168h0m0s"
```

`trust_height`/`trust_hash`はマニフェストの`stateSync`フィールドから取得してください。1時間ごとに更新されるため、こちらを優先的な情報源としてください。

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

:::warning 2つの異なるRPCサーバー
ステートシンクは、信頼点を**2つ**のRPCサーバーに対して照合します。マニフェストの`stateSync.rpcServers`は、メインネットでは`https://rpc.qore.host`を2回（テストネットでは`https://rpc-testnet.qore.host`を2回）列挙しています。同一のエントリが2つあっても個数の条件は満たされますが、照合の意味がなくなります。自分で運用している、または独立して信頼できる2つ目のRPCを追加し、信頼ハッシュを2つ目の情報源と比較してください。例えば`curl -s "https://<second-rpc>/block?height=$TRUST_HEIGHT" | jq -r .result.block_id.hash`の結果は`$TRUST_HASH`と一致しなければなりません。
:::

**`trust_pq_hash` も設定してください。** 両方のネットワークでポスト量子ブロック署名が有効であり、ステートシンクで参加する新しいノードは、`[statesync]` に `trust_pq_hash` が必要です。マニフェストはこの値を持たないため、手動で追加してください（公開のテストネット参加スクリプトも設定しません）。信頼する高さは、メインネットでは 4,924,700 以降、テストネットでは 11,572,700 以降でなければなりません。`trust_height` と `trust_hash` には同じ高さを使用してください。信頼する高さの `keys.binding` の末尾 32 バイトを取り、64 文字の 16 進数として記述します。

```bash
# testnet: use https://rpc-testnet.qore.host
curl -s "https://rpc.qore.host/pq_commit?height=$TRUST_HEIGHT" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 -v | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<64 HEX CHARACTERS>"
```

この行を既存の `[statesync]` セクションに追加してください。`keys.binding` は、どちらのネットワークでも base64 で表した 64 バイトです（テストネットのエンドポイントから 2026 年 12 月 11 日に、メインネットからはアクティベーション後に読み取りました）。このページのためにこの値でノードを起動してはいません。

フォールバック/代替手段として、公開RPCから信頼するブロック高とハッシュを自分で導出することもできます。

```bash
curl -s https://rpc.qore.host/block | jq -r '.result.block.header.height, .result.block_id.hash'
```

### スナップショットからの復元

代わりに、公開されているチェーンデータのスナップショットをダウンロードし、チェックサムを検証してから、データディレクトリに展開する方法もあります。メインネットでは、マニフェストの`snapshot`オブジェクトにURL、ブロック高(`height`)、サイズ、SHA-256が含まれます。**テストネットのマニフェストのスナップショットURLは現在`404`を返します(テストネットのスナップショットは公開されていません)。そのため、そちらではステートシンクを使用してください。** 使用する前に`snapshot.height`を確認してください。メインネットのスナップショットは約27 GBの単一アーカイブであり、古いものは追いつきに長い時間がかかります。現在公開されているメインネットのスナップショットは2026年8月21日(ブロック高1,966,629)のものです。v3.1.94、v3.2.0、v3.2.2、v3.2.3、v3.2.4のアップグレード高より前のものであるため、そこから復元したノードはマニフェストが示すリリースバイナリで約2か月分のブロックをリプレイします。ほとんどの場合、ステートシンクの方が適しています。

```bash
SNAP_URL=$(jq -r .snapshot.url latest.json)
SNAP_SHA256=$(jq -r .snapshot.sha256 latest.json)
curl -fsSL "$SNAP_URL" -o snapshot.tar.gz
echo "${SNAP_SHA256}  snapshot.tar.gz" | sha256sum -c -

tar xzf snapshot.tar.gz -C ~/.qorechaind/
qorechaind start --minimum-gas-prices=0.1uqor
```

:::note
マニフェストの`snapshot.height`と`snapshot.ts`フィールドはアーカイブの新しさを示しており、通常はステートシンク(上記)の方が27 GBのダウンロードより高速です。展開前に必ずチェックサムを検証し、スナップショットからリプレイする際は、すべてのアップグレードハンドラーを含むノードリリースを使用してください(このページ冒頭の注意を参照)。
:::

---

## アップグレード {#upgrades}

コンセンサスの変更は、**協調されたガバナンスアップグレード**として行われます。可決された提案がプラン名(たとえば`v3.2.3`)とブロック高を指定します。リリースバイナリにはアップグレードハンドラーが含まれており、プランの高さですべてのノードがそれを実行している必要があります。以前のバイナリのままのノードは**その高さで停止します**(これはアップグレードモジュールの意図された動作です)。マニフェストを見れば、リリースがどちらの種類かがわかります。`upgradeType`は、協調アップグレードの場合は`height`(`upgradeHeight`が設定されます)、ノードごとに入れ替えられるノードローカルなリリースの場合は`rolling`です。新しいバイナリは、その高さの**前に**インストールしてください。先にノードが停止した場合は、バイナリを入れ替えて再起動してください([トラブルシューティング](#troubleshooting)のロールバックに関する注記を参照)。

| リリース | メインネット `qorechain-vladi` | テストネット `qorechain-diana` |
| ------- | ------------------------- | ------------------------- |
| v3.1.94 | ブロック高 2,122,074 | 未適用 |
| v3.2.0 | ブロック高 2,981,742 | ブロック高 5,920,000 |
| v3.2.1 | ノードローカル、ブロック高なし | ノードローカル |
| v3.2.2 | ブロック高 3,556,788(2026年10月16日) | ブロック高 6,905,034(2026年10月2日) |
| v3.2.3 | ブロック高 3,662,051(2026年10月20日、ガバナンス提案11) | ブロック高 8,003,746(2026年10月15日) |
| v3.2.4 | ブロック高 3,742,566(2026年10月23日、ガバナンス提案13) | ブロック高 8,337,253(2026年10月19日、ガバナンス提案13) |
| v3.2.5 | ブロック高 3,906,833(2026年10月29日、ガバナンス提案14) | ブロック高 8,890,800(2026年10月26日) |
| v3.2.6 | ブロック高 4,020,000(2026年11月4日、ガバナンス提案15) | ブロック高 8,970,638(2026年10月27日) |
| v3.2.7 | ブロック高 4,164,600(2026年11月12日、ガバナンス提案16) | ブロック高 9,594,600(2026年11月6日、ガバナンス提案33) |
| v3.2.8 | ブロック高 4,273,000(2026年11月18日、ガバナンス提案17) | ブロック高 9,929,500(2026年11月12日、ガバナンス提案36) |
| v3.2.9 | ブロック高 4,420,000(2026年11月26日、ガバナンス提案18) | ブロック高 10,424,000(2026年11月20日、ガバナンス提案39) |
| v3.2.10 | ブロック高 4,653,500(2026年12月9日、緊急(expedited)ガバナンス提案21) | ブロック高 10,654,800(2026年11月24日、緊急(expedited)ガバナンス提案43) |
| v3.3.0 | ブロック高 4,881,500(2026年12月22日、ガバナンス提案22) | ブロック高 11,529,500(2026年12月8日、緊急(expedited)ガバナンス提案73) |

**ノード運用者がv3.2.4(メインネットのブロック高3,742,566)のために行ったこと。** ガバナンス提案13は、プラン名を`v3.2.4`、ブロック高を3,742,566と定め(2026年10月23日に適用)、ノードはそのブロック高までv3.2.3のままで、そこで停止し、v3.2.4で再起動しました。次の協調アップグレードでも手順は同じです。

1. マニフェスト(`https://download.qore.host/mainnet/latest.json`)を確認してください。新しいリリースが掲載されるまで、インストールするものはありません。テストネットのディレクトリにあるバイナリは、メインネットのリリースではありません。
2. マニフェストがそのリリースを示したら、その`binary.url`からアーカイブをダウンロードし、`sha256`を検証し(提案の本文にもバイナリのsha256が公開されます)、ブロック高に**先立って**配置しておいてください。保留中のプラン(`name`と`height`)は`GET /cosmos/upgrade/v1beta1/current_plan`で、現在のブロック高はRPCの`GET /status`で確認できます。
3. プランの高さで、まだ古いバイナリのノードは**停止します**(これはアップグレードモジュールの意図された動作であり、障害ではありません)。すでに新しいバイナリを実行しているノードはアップグレードハンドラーを適用して継続します。先に停止してしまった場合は、バイナリを入れ替えて再起動してください。アップグレード後は、`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.4`が`0`ではなくブロック高を返します(メインネットでは3742566、テストネットでは8337253)。
4. 現在メインネットへ参加するノードは、マニフェストが示すリリース(2026年12月22日時点ではv3.3.0。`version`を`minCompatible`と照らし合わせて確認してください)をインストールします。

トランザクションの署名、アドレス、小数点桁数、メモ、手数料は、v3.2.4でも変更されません。

**メインネットのv3.2.5(ブロック高3,906,833、2026年10月29日、ガバナンス提案14)。** 同じ手順が適用されました。マニフェストは`version`と`minCompatible`の両方に`3.2.5`を示し、まだv3.2.4のノードはプランの高さで`UPGRADE "v3.2.5" NEEDED`と表示されて停止しました。対処は、v3.2.5のバンドルをインストールして(`qorechaind`と`lib/`の共有ライブラリが一緒に入っています。並べて置いてください)再起動することで、ノードのステートは保持されます。

**メインネットのv3.2.6(ブロック高4,020,000、2026年11月4日、ガバナンス提案15)。** 同じ手順が適用されました。マニフェストは`version`と`minCompatible`の両方に`3.2.6`を示していました。まだv3.2.5のノードはプランの高さで`UPGRADE "v3.2.6" NEEDED`と表示されて停止しました。v3.2.6のバンドルをインストールして再起動してください。署名(sign-bytes v2)、アドレス、小数桁数、メモ、手数料は変更されておらず、マニフェストはオペレーターにクロックをNTPで同期させておくよう求めています。メインネットでは`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.6`が`{"height":"4020000"}`を返します。

**メインネットのv3.2.7(ブロック高4,164,600、2026年11月12日、ガバナンス提案16)。** 同じ手順が適用されました。マニフェストは`version`と`minCompatible`の両方に`3.2.7`を示していました。まだv3.2.6のノードはプランの高さで`UPGRADE "v3.2.7" NEEDED`と表示されて停止しました。v3.2.7のバンドルをインストールして再起動してください。メインネットでは`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.7`が`{"height":"4164600"}`を返します。このアップグレードで11個のプロトコル機能(ハイブリッドのポスト量子マルチシグ、ポスト量子検証1回あたり固定2,000ガス、EVMウィンドウイベント、RDK検証鍵メッセージ、SVMのアドレスとクロスVMに関するいくつかの修正)が有効になり、合計は101個です。メインネットでは、SVMレーン、クロスVM呼び出し、CosmWasmのアップロードとインスタンス化はオフのままです。

**メインネットのv3.2.8(ブロック高4,273,000、2026年11月18日、ガバナンス提案17)。** 同じ手順が適用されました。マニフェストは`version`に`3.2.8`を示していました(`minCompatible`は`3.2.7`)。まだv3.2.7のノードはプランの高さで`UPGRADE "v3.2.8" NEEDED`と表示されて停止しました。`lib/`フォルダ全体を含むv3.2.8のバンドルをインストールして再起動してください([v3.2.8のコントラクトランタイム](#v328-node)と[v3.2.8ノード運用者チェックリスト](/developer-guide/node-operators-v328)を参照)。メインネットでは`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.8`が`{"height":"4273000"}`を返します(2026年11月19日に確認)。メインネットではSVMレーンはオフのままで、サーキットブレーカーは引き続きクロスVM呼び出しとCosmWasmのアップロードおよびインスタンス化を一時停止しています。

**メインネットのv3.2.9(ブロック高4,420,000、2026年11月26日、ガバナンス提案18)。** 同じ手順が適用されました。マニフェストは`version`と`minCompatible`の両方に`3.2.9`を示し、まだv3.2.8のノードはプランの高さで停止しました。`lib/`フォルダ全体を含むv3.2.9のバンドルをインストールして再起動してください。メインネットでは`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.9`が`{"height":"4420000"}`を返します。メインネットではSVMレーンはオフのままで、サーキットブレーカーは引き続きそこでのクロスVM呼び出しとCosmWasmのアップロードおよびインスタンス化を一時停止しています(2026年11月29日に確認)。

**メインネットのv3.2.10(ブロック高4,653,500、2026年12月9日、緊急ガバナンス提案21)。** マニフェストは`version`として`3.2.10`を示し(`minCompatible`は`3.2.9`)、まだv3.2.9のノードは`UPGRADE "v3.2.10" NEEDED`と表示してプランの高さで停止しました。`qorechaind`と`lib/`フォルダ全体を置き換えて再起動してください。ノードのステートは保持されます。まず`LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs`でステージングしたコピーを確認してください。メインネットでは`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.10`が`{"height":"4653500"}`を返します。

**メインネットのv3.3.0(ブロック高4,881,500、2026年12月22日、ガバナンス提案22)。** マニフェストは`version`として`3.3.0`を示し(`minCompatible`は`3.2.10`)、まだv3.2.10のノードは`UPGRADE "v3.3.0" NEEDED`と表示してプランの高さで停止しました。`qorechaind`と`lib/`フォルダ全体を置き換えて再起動してください。ノードのステートは保持されます。完全なチェックリストは[v3.3.0 でのノード運用](/developer-guide/node-operators-v330)です。

ライブの記録は`GET /cosmos/upgrade/v1beta1/applied_plan/<name>`(`0`は未適用)で、保留中のプランは`GET /cosmos/upgrade/v1beta1/current_plan`で確認できます。v3.2.2ではコンセンサスエンジン、Cosmos SDK(v0.53.8)、IBCの依存関係が引き上げられ、SDKのより厳格なトランザクションチェックにより、このリリースはノードごとの入れ替えではなく、アップグレード高で以前のバイナリを置き換える形になります。トランザクションの署名、アドレス、小数点桁数、メモ、手数料は、v3.2.2でもv3.2.3でも変更されていません。

**ステートシンクとクロック。** ステートシンクは、マニフェストの`stateSync`ブロック(`trustHeight`、`trustHash`、1時間ごとに更新)から信頼点を取得します。そこに記載されているRPCサーバーはプロジェクト自身のものであるため、本番ノードでは信頼できるRPCサーバーを追加し、信頼ハッシュを別の情報源と照合してください。クロックはNTPで同期させておいてください。ネットワークとのずれが60秒を超えると、ノードは停止します。

---

## プルーニングとインデックス

統合の用途に合わせて、プルーニングとトランザクションインデックスを調整してください。完全なトランザクション履歴を必要とする取引所は、最小限のプルーニングとトランザクションインデクサーを有効にした状態で運用する必要があります。

### プルーニング(`app.toml`)

```toml
# 最近の状態のみ保持——ディスク使用量が最小
pruning = "default"

# すべて保持——アーカイブ/完全な履歴クエリに必要
# pruning = "nothing"
```

| `pruning`   | 挙動                                | 用途                          |
| ----------- | ---------------------------------------- | --------------------------------- |
| `default`   | 最近の状態を保持し、それ以外はプルーニングする      | RPCノード、残高/状態の照会   |
| `nothing`   | すべての履歴状態を保持する               | アーカイブノード、完全な履歴                    |
| `custom`    | オペレーターが定義する保持/間隔の値    | 保持期間のチューニング                    |

### v3.2.8 のコントラクトランタイム {#v328-node}

リリース v3.2.8 以降のノード(したがって現在どちらのネットワークのすべてのノードも)には、次が必要です。バンドルの `lib/` ディレクトリ全体(`libwasmvm`、`libqorepqc`、`libqoresvm` と並んで `libwasmvmqore` を含みます)。256 MiB 以上の `[wasm] memory_cache_size`(これより小さい値は警告とともに 256 に引き上げられるため、メモリを見込んでください)。コントラクトコードのディレクトリは `<home>/wasm`(別の場所にある既存のコードディレクトリは、警告付きで引き続き動作します)。新しい `app.toml` では `simulation_gas_limit = 50000000` も設定され、JSON-RPC の名前空間 `eth,net,web3` が提供されます。

### ノードの制限(`app.toml`) {#node-limits}

ノードリリースv3.2.1以降、`init`はノードローカルな制限を持つ`[qorechain]`セクションを書き込みます。これらが変更するのは、このノードがメモリに保持するものと、提案するブロックに含めるものだけであり、ブロックが有効であるために含まなければならない内容を変えることはありません。

```toml
[qorechain]
# Maximum number of Cosmos transactions held in the app-side mempool (default 5000).
# When full, a new transaction that pays more per gas evicts the lowest-paying one; otherwise it is refused.
cosmos-mempool-max-txs = 5000

# Time the node may spend selecting transactions for a proposal before it proposes what it has ("0s" disables the budget).
prepare-proposal-budget = "1s"

# Stop after this many candidates in a row that do not fit in the remaining block space (0 disables the cap).
prepare-proposal-max-skips = 64

# Longest a transaction simulation may run on this node ("0s" disables the limit).
simulate-timeout = "5s"
```

`init`は、ネットワークのEVMチェーンIDも`app.toml`の`[evm]`の`evm-chain-id`設定に書き込みます(`--chain-id qorechain-vladi`では`9801`、`qorechain-diana`では`9800`)。`app.toml`に異なる値が入っているノードも起動はしますが、起動時にエラーをログに記録し、そのノード自身のJSON-RPC(`eth_chainId`、そのノードに対する署名)は、ファイルを修正するまで誤ったチェーンIDで応答します。コンセンサスには影響しません。古いバイナリは`--chain-id`に関係なくテストネットの値(`9800`)を書き込んでいたため、ずっと前に初期化されたメインネットノードはこの設定を確認してください。`QORE_EVM_CHAIN_ID`にネットワークの値以外を設定しないでください。そのようなノードは起動を拒否します。

### トランザクションインデックス(`config.toml`)

```toml
[tx_index]
indexer = "kv"
```

`indexer = "kv"`(またはより高機能なインデクサー)を設定し、トランザクションをハッシュやイベントで照会できるようにしてください——これはデポジットと出金を照合する取引所にとって不可欠です。過去のトランザクション照会が不要な場合のみ`indexer = "null"`を設定してください。

---

## 統合向けエンドポイントの公開 {#exposing-endpoints-for-integration}

`app.toml`で、インテグレーターに必要なAPIサーバーを有効化・バインドします。

```toml
[api]
enable = true
address = "tcp://0.0.0.0:1317"

[grpc]
enable = true
address = "0.0.0.0:9090"

[json-rpc]
enable = true
address = "0.0.0.0:8545"
ws-address = "0.0.0.0:8546"
api = "eth,net,web3,txpool"
```

**ノードリリースv3.2.4のJSON-RPC制限。** v3.2.4バイナリを実行するノード(テストネットでは2026年10月19日から、メインネットでは2026年10月23日から)は、自身のJSON-RPCサーバーに制限を設けます。これらは`app.toml`の`[json-rpc]`セクションにあるノードローカルの設定で、コンセンサスには影響しません。`http-body-limit`(デフォルトは262144バイト、256 KiB。これより大きいリクエストボディは、読み込まれる前にHTTP 413で拒否されます)、`max-concurrent-requests`(デフォルトは256。これを超えるリクエストは直ちにHTTP 503を受け取ります)、`max-open-connections`(値が未設定または0の場合は、無制限ではなく1000を意味するようになりました)です。加えて、`eth_getLogs`と`eth_newFilter`のフィルター引数は、トピック位置が4つを超える場合、1つの位置の候補が1000を超える場合、またはアドレスが1000を超える場合に拒否されます。非常に大きなバッチリクエストやコントラクトデプロイのリクエストを自分のノードに送るインテグレーターは、最大のリクエストがボディ制限に収まるかを確認し、必要であれば引き上げてください。

公開エンドポイントは`eth_`、`net_`、`web3_`、`txpool_`(ステータスのみ)の各名前空間を提供します。v3.2.3以降で初期化されたノードは、デフォルトで`eth,net,web3`となり、`txpool`は含まれません(ノードの保留中トランザクションを公開してしまうため)。必要な場合にのみ追加してください。2026年11月29日、公開テストネットの EVM エンドポイントは 26 個の `qor_` メソッドすべてを提供し、公開メインネットの EVM エンドポイントは 26 個すべてに対して `-32601`(method not found)を返しました([`qor_`名前空間](/api-reference/json-rpc-qor_-namespace)を参照)。

そして`config.toml`でRPCリスナーを設定します。

```toml
[rpc]
laddr = "tcp://0.0.0.0:26657"
```

| エンドポイント     | ポート   | 用途                                                |
| ------------ | ------ | ------------------------------------------------------ |
| RPC          | `26657` | トランザクションのブロードキャスト、ブロック/ステータスの照会      |
| REST         | `1317`  | チェーン状態のHTTP照会                            |
| gRPC         | `9090`  | 高スループットなプログラムからのアクセス                    |
| EVM JSON-RPC | `8545`  | Ethereum互換の統合(チェーンID `9801`)     |
| EVM WS       | `8546`  | EVMイベントの購読                            |
| SVM RPC      | `8899`  | Solana互換の読み取り(書き込みにはリレイヤー鍵が必要。メインネットではレーンはオフ)  |

:::warning
リバースプロキシ、レート制限、認証、ファイアウォールなしに、RPC、EVM JSON-RPC、gRPCを直接インターネットに公開しないでください。`0.0.0.0`へのバインドは、制御された入口層の背後でのみ行ってください。
:::

---

## ヘルスと同期の監視

### 同期ステータス

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — 同期中。
* `false` — 完全に同期済みで、現在の状態を提供中。

```bash
# Latest height and network
curl -s localhost:26657/status | jq '.result.sync_info.latest_block_height, .result.node_info.network'
```

`network`フィールドには、`qorechain-vladi`(メインネット)または`qorechain-diana`(テストネット)が表示されるはずです。

### PrometheusとGrafana

ノードはポート**26660**でPrometheusメトリクスを公開できます(`config.toml`の`[instrumentation]`セクションで`prometheus = true`を設定します)。

```
http://localhost:26660/metrics
```

Prometheus互換の任意のコレクターでこれをスクレイプしてください。Docker Composeの監視スタックを実行している場合、Grafanaは`http://localhost:3001`で利用でき——初回ログイン時に自分の認証情報を設定してください。ブロック高の遅延、ピア数、リソース使用状況を追跡し、`catching_up`が`true`のままになった場合やピア数がゼロになった場合はアラートを出してください。

### EVMエンドポイントの確認

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'
# Expect "0x2649" (9801) on mainnet
```

---

## 運用上のベストプラクティス

1. **チェーンバージョンを固定する。** マニフェストが推奨するリリース(2026年12月22日時点で、両ネットワークで**v3.3.0**)を実行し、協調アップグレードのため公式リリースを追跡し、システムクロックをNTPで同期させておいてください。

2. **冗長なノードを運用する。** 単一ノードの再起動や再同期が統合トラフィックを中断させないよう、ロードバランサーの背後に少なくとも2台のノードを配置してください。

3. **ジェネシスとスナップショットを検証する。** 起動前に、必ずジェネシスのSHA-256と、あらゆるスナップショットのチェックサムを公式リリースと照合してください。

4. **公開エンドポイントを保護する。** RPC/EVM/gRPCの前段にリバースプロキシ、レート制限、ファイアウォールを設置してください。認証のない書き込み用RPCを絶対にインターネットへ公開しないでください。

5. **プルーニングを用途に合わせる。** 完全な入出金履歴を照合する取引所には`pruning = "nothing"`と`tx_index = "kv"`を、軽量な照会には`default`を使用してください。

6. **同期を継続的に監視する。** ブロック高の遅延、ピア数ゼロ、`catching_up`で行き詰まったノードについてアラートを設定してください。

ノードのみのデプロイは署名を一切行いません。統合がこのノード経由でブロードキャストするトランザクションは、あらかじめハイブリッドのポスト量子署名を備えている必要があります(またEVMレーンでは、送信者に登録済みの鍵と開いている認可ウィンドウが必要です)。[取引所統合](/developer-guide/exchange-integration)および[ポスト量子署名](/developer-guide/post-quantum-signing)を参照してください。

フルノードを実行せずにネットワークを観察するには、[ライトノードのドキュメント](/light-node/overview)を参照してください。

---

## トラブルシューティング {#troubleshooting}

### ノードがクロックエラーで停止する

ノードリリースv3.2.1以降、システムクロックがネットワークと60秒を超えてずれると、コンセンサスエンジンが停止します。NTPクライアント(`chrony`または`systemd-timesyncd`)を実行し、`timedatectl status`でクロックが同期されていることを確認してから、ノードを再起動してください。

### アップグレード前に停止していたノードがバイナリ差し替え後も再開しない

ノードがバイナリをアップグレードする**前に**既に停止またはスタックしていた場合、単に新しいバイナリを配置して再起動するだけでは不十分です——ノードは古い実行時のABCI結果をキャッシュしたままであり、停止の原因となったブロックを再実行しません。再起動の前に明示的にロールバックしてください。

```bash
qorechaind rollback --home <HOME>
systemctl restart <unit>
```

コマンドは`qorechaind rollback`(トップレベルのサブコマンド)です。`comet rollback`というサブコマンドは存在しません。`--hard`はブロックストアから最後のブロックも削除します。必要な場合を除き、付けないでください。

### `priv_validator_state.json`が欠落してスナップショット復元がクラッシュループする

公開されているアーカイブ/スナップショットには`data/priv_validator_state.json`が**含まれておらず**、ノードはこのファイルがないと起動を拒否します。スナップショット復元後にこのファイルが欠落している場合は作成してください——ただし**存在しない場合に限ります**。実在するファイルを絶対に上書きしないでください。バリデーターにおいて、このファイルは二重署名防止のガードであり、これを上書きすると二重署名のリスクが生じます。

```bash
echo '{"height":"0","round":0,"step":0}' > <HOME>/data/priv_validator_state.json
```

---

## 次のステップ

* [メインネットへの接続](/getting-started/connecting-to-mainnet) — メインネットのジェネシス、ピア、接続の詳細
* [バリデーターの運用](/developer-guide/running-a-validator) — ブロック生成の役割を追加する
* [ソースからのビルド](/developer-guide/building-from-source) — 開発用にコミュニティ版`qorechaind`バイナリをビルドする
* [ライトノード](/light-node/overview) — フルノードなしでネットワークに追従する軽量クライアント
