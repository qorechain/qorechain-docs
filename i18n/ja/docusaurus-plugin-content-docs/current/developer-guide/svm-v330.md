---
slug: /developer-guide/svm-v330
title: "v3.3.0のSVM: Solanaツール、Anchor、クロスVMの方向"
sidebar_label: v3.3.0のSVM
sidebar_position: 12
---

# v3.3.0のSVM: Solanaツール、Anchor、クロスVMの方向

リリース<strong>v3.3.0</strong>には、SVMレーン（Solanaプログラムを実行するレーン）と、EVM、SVM、QoreChain Nativeの間のすべてのクロスVMの方向が含まれます。このページでは、Solanaツールを使う開発者にとってv3.3.0で何が変わるか、今日使える部分はどこか、メインネットで開放されていない部分はどこかを説明します。

手順ごとのガイドは繰り返しません。鍵の証明、ウィンドウのコマンド、デプロイと呼び出しについては、[テストネットのSVM（v3.2.9）](/developer-guide/svm-testnet-v329)を読んでください。このページでは、v3.3.0の事実、現在適用される手数料、2026年12月21日にテストした内容、そしてSolanaからEVMおよびNativeへの対応表を追加します。

## 稼働状況 {#status}

| ネットワーク | SVMレーンの状態 |
| ------- | --------------------- |
| テストネット`qorechain-diana`（v3.3.0） | <strong>現在稼働中。</strong>2026年12月21日、`GET /qorechain/svm/v1/params`は`enabled: true`と`deploy_mode: PERMISSIONLESS`を返した |
| メインネット`qorechain-vladi` | <strong>閉鎖。</strong>アップグレード前の2026年12月21日、同じクエリは`enabled: false`を返した。このレーンはv3.3.0に組み込まれており、<strong>アップグレード時にメインネットでは閉じた状態で始まります。</strong>別々の投票によるガバナンスを通じて、メインネットで段階的に開放されます。日付は決まっていません |

以下で実行できるものはすべて、テストネットに対して実行します。ガバナンス投票で開放されるまでは、SVMを前提にメインネットのローンチを計画しないでください。まずライブのパラメーターを読んでください:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

最初の応答（テストネット、2026年12月21日）では、`enabled`が`true`、`deploy_mode`が`PERMISSIONLESS`、`max_cpi`が`4`、`max_program_size`と`max_account_data_size`がどちらも`10485760`（10 MiB）、`compute_budget_max`が`1400000`でした。2つ目（メインネット）では`enabled`が`false`でした。

## v3.3.0でSVM開発者にとって変わること {#changes}

* <strong>Solana署名1つにつき0.05 QORです。</strong>Solana署名1つを運ぶトランザクションは500,000ガスとされており、チェーンの最小ガス価格である1ガスあたり0.1 uqorでは0.05 QORです。2026年12月21日、`getFeeForMessage`は署名1つの送金に対して50,000,000ラムポートを返しました。QoreChainでは、画面上の1「SOL」は1 QORです。v3.3.0より前は、この手数料は0.045 QORでした。
* <strong>クロスVMの方向がオンになりました。</strong>テストネットでは、QoreChain NativeコントラクトがSVMプログラムを呼び出せ、SVMプログラムがEVMまたはNativeコントラクトを呼び出せ（ガバナンスが一覧に載せた場合のみ）、EVMブリッジが呼び出し元へ呼び返せます。[クロスVMの方向](#crossvm)を参照してください。
* <strong>SVMの価値フローに対する上限が存在します。</strong>そのパラメーターはテストネットにあり、`0`、つまりオフに設定されています。[ガーディアンと上限](#guardians)を参照してください。
* <strong>デプロイポリシー。</strong>テストネットのレーンにはデプロイモードがあります。そこでは`PERMISSIONLESS`（誰でもデプロイ可能）です。メインネットでは、開放の投票でガバナンスが設定したモードでレーンが開きます。
* <strong>プログラム呼び出し（CPI）の最大の深さ: 4。</strong>ライブのパラメーター`max_cpi`は、両ネットワークで4です。

## Solanaツールの接続 {#connect}

SVMエンドポイントは`https://svm-testnet.qore.host`です。Solanaのコマンドラインをそこに向けます:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Solana本体でも作業する場合は、通常の設定に影響しないよう、別の設定ファイル（`solana -C <file>`）を使ってください。

### テストしたメソッド {#methods}

これらの呼び出しは2026年12月21日に`https://svm-testnet.qore.host`へ送られ、正常な応答が返りました:

| メソッド | 確認した応答 |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`、チェーンID`qorechain-diana`とジェネシスハッシュ付き |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`、`getBlockHeight` | チェーンの高さ（最初の呼び出しで12,210,197）。1スロットは1ブロック |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | base58のブロックハッシュと、150ブロック先の`lastValidBlockHeight` |
| `getBalance` | ラムポート単位。Systemプログラムでは1 |
| `getAccountInfo`（base64） | Systemプログラムのアカウント、`executable`はtrue |
| `getMinimumBalanceForRentExemption` | 1,024バイトで8,017,920ラムポート |
| `getRecentPrioritizationFees` | 手数料0のエントリが1つ |
| `getFeeForMessage` | 署名1つの送金で50,000,000ラムポート |
| `simulateTransaction` | 実際の手数料、ログ、消費ユニット。Systemプログラムに加えてAnchorプログラムでも |
| `getTransaction` | チェーンが知らない署名では`null` |
| 未知のメソッド | エラー`-32601`、`method not found` |

Solanaのコマンドラインも、`solana program show`、`solana program show --buffers`、`solana program dump`、`solana balance`で動作しました。メソッドの全リストは[Solana互換JSON-RPC](/api-reference/json-rpc-solana-compatible)にあります。上の表に載っていないメソッドは、今回はテストしていません。このページは、表に示した以上の互換性を主張しません。

### トランザクションの送信 {#send}

<strong>公開エンドポイントはSolanaトランザクションを中継します</strong>。`https://svm-testnet.qore.host`の`sendTransaction`は、署名鍵に開いたウィンドウがあれば受け付けられます（下記参照）。2026年12月21日、エンドポイントの運営者がSolanaコマンドラインでテスト送金をこのエンドポイント経由で送信し、キャリアトランザクション`MsgSolanaTransaction`によりコード0でファイナライズされました（例: Solana署名`3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`、スロット12,240,642）。同日の早い時間帯には、エンドポイントの背後にある2台のノードのうち1台にリレイヤー鍵がなく、`-32603`（`this node relays no Solana transactions`）で応答していました。これは修正済みです。もしこの応答が返ってきたら、リクエストを再送してください。コマンドラインから中継することも、自前のゲートウェイを動かすこともできます。詳しくは[公開ゲートウェイを使わない送信](/developer-guide/svm-testnet-v329#relay)を参照してください。

2026年12月21日に測定した、コマンドラインのリレー経路に必要なもの:

* キャリアのガス: `--gas 500000 --fees 50000uqor`で、署名1つの送金を運べました（使用ガス399,312）。`--gas 400000`ではガス不足になりました。
* プログラムのデプロイ命令のように、500,000ガスより多く必要なキャリアでは、Solanaトランザクションがより高い手数料に署名する必要があります。キャリアは、Solanaトランザクションが署名した額より多くかかることはできないためです。`solana program deploy ... --with-compute-unit-price 30000000000`がこれを行いました。そのキャリアは1,054,047ガスを使いました。ゲートウェイのエラーには設定すべき正確な価格が示されます。[手数料](/developer-guide/svm-testnet-v329#fees)を参照してください。

### 認可ウィンドウと鍵の証明 {#window}

Solanaの鍵がQoreChainアカウントのために動作できるのは、ポスト量子鍵で開いたウィンドウの内側だけです。v3.3.0は、v3.2.9のウィンドウのルールを何も変更しません。ブロック数は1〜17,280、トランザクション数は1〜1,000、価値の上限、最大16個の登録プログラム、そしてSolanaの鍵が自分で署名する鍵の証明です。証明のテキストとコマンドは[テストネットのSVM](/developer-guide/svm-testnet-v329#step-proof)にあります。

2026年12月21日に確認した内容:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...`に続けて`tx pqc cosign`を実行すると、ウィンドウが開きました（トランザクション`682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`、高さ12,210,249）。ウィンドウを読み戻すと`live`が`true`、`key_proven`が`true`、`max_txs`が10、`max_value`が10,000,000（uqor）でした。
* 同じ鍵で2つ目のウィンドウを開くこともでき、コマンドは次のノンスを自分で読み取りました（1つ目のウィンドウの後、`key_proof_nonce`は`1`でした）。新しいウィンドウは古いものを置き換えます。
* ウィンドウは、受け入れたすべてのトランザクションの手数料を数えます。1回あたり0.05 QORで約130回の書き込みトランザクションを行うデプロイは、1回のデプロイで10 QORのウィンドウを使い切りました。書き込み、レント、送金に必要な価値を計画してください。
* ウィンドウには登録済みのポスト量子鍵が必要です。[鍵の登録](/developer-guide/key-registration)を参照してください。

ウォレットから使う場合: <strong>Phantomやその他のWallet Standardウォレットは、今回はテストしていません。</strong>ウォレットは、通常のSolanaトランザクションと同様にEd25519トランザクションに署名しますが、鍵にはあらかじめ開いたウィンドウが必要です。

## Anchorプログラムのデプロイ {#anchor}

2026年12月21日に使ったツールチェーン: `solana-cli` 4.0.2、`anchor-cli` 1.2.2、`cargo-build-sbf` 4.0.0（platform tools v1.53）、`rustc` 1.89.0。

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build`は127,816バイトの`target/deploy/hello.so`を生成しました。プログラムIDは、`declare_id!`と`target/deploy/hello-keypair.json`にあるものです。

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

これらのフラグの理由: `--skip-feature-verify`は、このフラグがないとツールがELFをSolana自体のフィーチャーセットと照合するため、`--use-rpc`は確認をHTTPでポーリングするため、`--with-compute-unit-price`は大きなデプロイ命令のため（上記参照）です。デプロイヤーの鍵は、手順ごとのガイドと同様に、ウィンドウから資金を入れた通常のSolana鍵です。

使い捨てアカウントでテストネットで起きたこと（2026年12月21日）:

| 項目 | 値 |
| ---- | ----- |
| プログラムID | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| サイズ | 127,816バイト、`solana program dump`で同一であることを確認 |
| 書き込みコスト | 書き込みトランザクション1回あたり0.05 QOR。バッファには約130回の書き込みが必要だった |
| プログラムデータのために保持されるレント | 0.89080344 QOR（プログラムをクローズすると返金される） |
| デプロイトランザクション（キャリア） | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`、高さ12,211,146、コード0、1,054,047ガス |
| デプロイのSolana署名 | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`、`Last Deployed In Slot: 12211146`、`Data Length: 127816` |

この実行からのメモ:

* <strong>この実行の時点では、公開エンドポイントはまだ中継していませんでした</strong>（2026年12月21日の後半から中継しています）。そのため、すべての書き込みは小さなローカルのゲートウェイを通し、署名済みの各トランザクションをコマンドラインのリレー（`tx svm solana-tx`、次に`tx pqc cosign`）に渡しました。これは私のテスト用の構成であり、製品の機能ではありません。通常の構成では、リレイヤー鍵付きのゲートウェイを動かします。上のリンクを参照してください。
* <strong>速く送ると書き込みが拒否されることがあります。</strong>私の実行では、約130回の書き込みのうち37回が一度失敗し、`solana`は`--buffer`で再開するためのバッファのシードフレーズを表示しました。バッファの鍵を復元して再開した後、デプロイは完了しました。手順ごとのガイドにあるとおり、まずバッファを書き込み、確認してから、バッファからデプロイしてください。
* <strong>`anchor deploy`自体は今回は実行していません。</strong>プログラムは`solana program deploy`でデプロイしました。これは`anchor deploy`が呼び出すものです。`anchor deploy`は、ここではテストしていないものとして扱ってください。
* <strong>プログラムの呼び出し:</strong>テンプレートの`initialize`命令を、そのアカウントなしでシミュレーションすると、プログラムが実行され、1,920コンピュートユニットの後にAnchorエラー`AccountNotEnoughKeys`（3005）が返りました。これは、プログラムがロードされて実行されたことを示します。正しいアカウントを付けた命令の呼び出しの成功は、今回は<strong>行っていません</strong>。

## クロスVMの方向 {#crossvm}

クロスVM呼び出しは1つのトランザクション内で実行されます。いずれかの区間が失敗すれば、そのトランザクション内のすべてが元に戻されます。キュー（`async`）は別の経路です。[クロスVM呼び出しリファレンス](/developer-guide/cross-vm-reference)を参照してください。メッセージの上限は65,536バイトで、キューに入れられた呼び出しは100ブロックでタイムアウトします。呼び出しはすべてのコントラクトに開かれているわけではありません。ガバナンスの許可リスト`bridge_allowed_targets`が、EVMブリッジが到達できるコントラクトとプログラムを決めます。

2026年12月21日にテストネットで読み取った内容:

* `GET /qorechain/crossvm/v1/params`: `enabled`は`true`、`bridge_allowed_targets`には8つの`cosmwasm:`エントリと`svm:11111111111111111111111111111111`（Systemプログラム）があり、<strong>`svm_outbound_programs`は空</strong>でした。
* サーキットブレーカーのリストには`/cosmwasm.wasm.v1.MsgStoreCode`だけが含まれていたため、`MsgCrossVMCall`、`MsgExecuteProgram`、`MsgSolanaTransaction`は停止されていませんでした。
* EVMブリッジのプリコンパイル`0x0901`は、有効なプリコンパイルのリストに入っていました。`0x0A01`、`0x0A02`、`0x0C01`も有効でした。
* v3.3.0のすべてのクロスVMプロトコルスイッチはオンと読み取れました。これにはコールバックのスイッチと、SVMプログラムが自身の権限から価値を支払えるようにするスイッチが含まれます。

| 方向 | テストネット（v3.3.0） | アップグレード時のメインネット |
| --------- | ---------------- | ---------------------- |
| EVMアカウントまたはコントラクトからSVMへ（`0x0901`経由） | 許可リストにあるプログラムに対して利用可能。コードを持たないアカウントには、EVMウィンドウと、ブリッジ予算付きのSVMウィンドウが必要 | 閉鎖: アップグレード時に有効な静的プリコンパイルはなく、許可リストは空で、SVMレーンは閉じている |
| コールバック付きのEVMコントラクトからSVMへ、`executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | この関数はv3.3.0に存在し、`targetVM`は1（QoreChain Native）または2（SVM）。<strong>今回は呼び出していない</strong> | この関数はアップグレードで提供されるが、閉じている`0x0901`を通して到達するため、メインネットではまだ使えない |
| Nativeアカウント（20バイトのアドレス）からSVMへ、`MsgCrossVMCall` | 利用可能。アカウント自身のメッセージとして | 閉鎖（`MsgCrossVMCall`は停止され、SVMレーンは閉じている） |
| QoreChain NativeコントラクトからSVMへ | 利用可能。コントラクトは、それ用に導出されたアドレスとしてSVM側で署名する | SVMレーンとともに閉鎖 |
| SVMプログラムからEVMまたはQoreChain Nativeへ | ガバナンスが`svm_outbound_programs`に載せたプログラムのみ。<strong>2026年12月21日には何も載っていなかった</strong>ため、どのプログラムも呼べない | 閉鎖 |

SVMプログラムからの呼び出しの方法: プログラムは、ネイティブプログラム`QoreXVM111111111111111111111111111111111111`をCPIで呼び出します。そのアカウントは、呼び出し側プログラムが署名するPDAただ1つです。ウォレットの署名者はそこでは受け付けられません。1命令あたり最大4回までの呼び出しです。ターゲットの応答はプログラムには返されず、イベントに現れます。載っているプログラムがないため、この方向は今回は<strong>実行していません</strong>。

2026年12月21日のテスト実行: 私のアカウントからMemoプログラムへの`MsgCrossVMCall`（`qorechaind tx crossvm call svm <program> --payload <hex>`）はSVMエンジンに到達し、プログラムは私のペイロードを拒否しました（`svm error 15: invalid instruction data`、トランザクション`0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`、高さ12,211,181）。SVMプログラムへのクロスVM呼び出しのペイロードは、クロスVM命令のエンコーディング（署名者フラグと書き込み可能フラグ付きのアカウント、続いて命令データ）で、私は生のテキストを送りました。正しいエンコーディングによるMemoプログラムへの呼び出しは、2026年11月23日に成功しています（[クロスVM相互運用](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照）。今回は再実行していません。

## ガーディアンと上限 {#guardians}

* <strong>ガーディアンはフローを止められます。再開できるのはガバナンスだけです。</strong>停止されたフローはサーキットブレーカーのエントリです。テストネットでは、2026年12月21日にリストにエントリが1つ（コントラクトのアップロード）あったため、SVMやクロスVMのフローは停止されていませんでした。ガーディアンによる停止は、今回はテストしていません。
* <strong>SVMの価値フローに対する上限は存在し、テストネットではオフです。</strong>パラメーター`max_tx_gross_debit_uqor`、`max_signer_window_debit_uqor`、`signer_window_blocks`、`max_chain_custody_outflow_uqor`、`custody_outflow_window_blocks`、`svm_window_max_value_cap_uqor`、`max_account_outflow_share_bps`は、2026年12月21日のテストネットですべて`0`と読み取れました。`0`は上限がオフであることを意味します。0より大きい値でオンになります。メインネットではレーンが閉じており、ガバナンスがレーンを開くときにこれらの上限を設定します。
* カストディのパラメーター`max_custody_uqor`、`max_custody_hard_uqor`、`max_account_excess_uqor`は、テストネットでは0以外の値を持ちます。頼る前にライブの値を読み取ってください。

## メインネットの状態 {#mainnet}

* SVMレーン: <strong>閉鎖</strong>（`enabled: false`）。v3.3.0の一部で、アップグレード時には閉じた状態で始まります。別々の投票によるガバナンスを通じて段階的に開放されます。それまでは、`sendTransaction`、デプロイ、およびクロスVM呼び出しのすべてのSVM方向は拒否されます。
* SVMへのクロスVM呼び出し: レーンとともに閉鎖。
* `executeCrossVMCallWithCallback`はアップグレードで提供されますが、それが通るブリッジプリコンパイルは、アップグレード時にメインネットで有効ではありません。
* それ以外は何も変わりません。残高、アドレス、単位（`uqor`、小数6桁）、チェーンIDはそのままです。

## 今回テストしていないもの {#not-tested}

* Phantomやその他のWallet Standardウォレット。
* `anchor deploy`（プログラムは`solana program deploy`でデプロイした）。
* デプロイしたAnchorプログラムの命令の呼び出しの成功。
* v3.3.0下での`executeCrossVMCallWithCallback`と、`0x0901`経由のEVMからSVMへ。
* SVMからEVM、およびSVMからQoreChain Native（載っているプログラムがない）。
* ガーディアンによる停止と、0より大きい上限。

## 関連項目 {#see-also}

* [テストネットのSVM（v3.2.9）](/developer-guide/svm-testnet-v329): 完全なウォークスルー、鍵の証明、ウィンドウ、エラー。
* [SVMレーン（v3.2.8）](/developer-guide/svm-lane-v328): レーンの状態、レント、カストディの上限。
* [クロスVM相互運用](/developer-guide/cross-vm-interoperability)と[クロスVM呼び出しリファレンス](/developer-guide/cross-vm-reference)。
* [v3.3.0へのアップグレード](/developer-guide/upgrade-v330)。
* [ポスト量子署名](/developer-guide/post-quantum-signing)と[鍵の登録](/developer-guide/key-registration)。
