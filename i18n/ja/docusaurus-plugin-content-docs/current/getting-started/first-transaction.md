---
slug: /getting-started/first-transaction
title: 初めてのトランザクション
sidebar_label: 初めてのトランザクション
sidebar_position: 5
---

# 初めてのトランザクション

このガイドでは、QORトークンの送信、トランザクションの照会、そしてQoreChainのネイティブ、EVM、SVMの各インターフェースとの対話について説明します。

:::note
以下のコマンドは<strong>`qorechain-diana`</strong>テストネット(EVMチェーンID **9800**)を使用しています。メインネット(**`qorechain-vladi`**、EVMチェーンID **9801**)は2026年6月7日に初めてローンチされ(現行チェーンの最初のブロックは2026年6月29日)、2026年12月9日からリリースv3.2.10を実行しています(テストネットは2026年12月8日からv3.3.0を実行しています)。メインネット上で取引する場合は、**メインネットへの接続**ページに記載のメインネットのチェーンIDとエンドポイントに置き換えてください。
:::

## 残高の確認

トークンを送信する前に、アカウント残高を確認します。

```bash
qorechaind query bank balances qor1youraddress... --output json
```

レスポンスには、アカウントが保有するすべてのトークンデノミネーションが含まれます。QOR残高は`uqor`(マイクロQOR)で表示され、**1 QOR = 1,000,000 uqor**です。

## QORの送信 {#send-qor}

QoreChainのアカウントは、Cosmosレーン上で**ハイブリッド署名**を使って送信します。これは、クラシックなsecp256k1署名にML-DSA-87(Dilithium-5)署名を加えたものです。通常の`qorechaind tx bank send ... -y`は拒否されるため、送金は未署名の状態で構築し、その後に共署名します。アカウントにポスト量子鍵を一度登録しておく必要があります(下記の[ポスト量子鍵を登録する](#register-pqc-key)を参照)。また、[download.qore.host](https://download.qore.host)の公式`qorechaind`リリースバイナリを使用する必要があります(公開ソースツリーからビルドしたバイナリでは、Dilithium署名の作成も適用もできません)。

```bash
# 1. Build the unsigned transaction (the fee is fixed here, because cosign signs the fee in this file)
qorechaind tx bank send mykey qor1recipient... 1000000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --generate-only > tx.json

# 2. Add the ML-DSA-87 signature and broadcast
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

これにより、**1 QOR**(1,000,000 uqor)が受取アドレスに送金され、60,000 uqor(0.06 QOR)の手数料が支払われます。ネットワークの下限は**ガス1単位あたり0.1 uqor**であるため、手数料はガス上限に0.1を掛けた額以上でなければなりません。つまり`--gas 400000`には`--fees 40000uqor`以上が必要です。この例では、ガス1単位あたり0.15 uqor(`--fees 60000uqor`)を支払っています。v3.2.8 からメモリプールはガス1単位あたりの手数料でトランザクションを順序付けるため、下限ちょうどを支払う送金は、ブロックが混み合っているときに他のトランザクションの後ろで待たされます。署名によってトランザクションに約4.7 KBが加わるため、ハイブリッド署名の送金は通常160,000〜240,000ガスを使用します。`cosign`は、ネットワークがどの署名対象バイト形式を検証するかをノードに問い合わせるため、同じコマンドが両方のネットワークで動作します。

### ポスト量子鍵を登録する {#register-pqc-key}

ポスト量子鍵は、アカウントごとに一度、**明示的に登録**します。チェーンが最初のトランザクション時に自動で登録することはありません。登録トランザクション自体(および鍵のマイグレーション)は、新規アカウントでもブートストラップできるよう、クラシック鍵のみで署名できます。

```bash
# generate the ML-DSA-87 key (stored under ~/.qorechaind/pqc/mypqc.dilithium, mode 0600, not encrypted)
qorechaind tx pqc gen-key mypqc

# register the printed public key for your account, with a proof of possession
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

`--pqc-key` は `gen-key` または `recover-key` のローカル鍵を指定し、CLI はそれを使って<strong>所有証明</strong>を添付します。このコマンドは両ネットワークで動作します（v3.2.3 から）。v3.3.0 以降（テストネットでは 2026 年 12 月 8 日から、メインネットでは高さ 4,881,500 から）は、両ネットワークが証明を必須とします。証明のない登録はブロックに入る前に拒否されるため手数料は課金されず、ブロックに到達した無効な証明は `pqc` コード 231 で拒否され、手数料が課金されます。レガシーの `tx pqc register-key` コマンドは証明を添付できないため、両ネットワークがこれを拒否します。登録済みの鍵があるアカウントは、何もする必要はありません。v3.2.3 以降、チェーンは脆弱な鍵、縮退した鍵、すでに使用済みの鍵も拒否します。

PQC鍵ファイルは、リカバリーフレーズと同じくらい慎重にバックアップしてください。リカバリーフレーズから`qorechaind tx pqc recover-key`で再導出できます。[QoreX](/qorex/overview)とQoreChain SDKは、鍵の登録を代行します。ハイブリッドフローの全体については、[ウォレットのセットアップ](/getting-started/wallet-setup)を参照してください。

:::caution Cosmos送金にはハイブリッドPQC署名が必要です
Cosmosレーンでは、ネットワークの設定は`hybrid_signature_mode = required`です(両ネットワーク共通)。クラシック署名のみのトランザクションは**拒否されます**。CLIを使わずにハイブリッド署名を生成する場合は、オープンソースの[**qorechain-pqc**](/developer-guide/post-quantum-signing)ライブラリ(`hybridSignBytes`)およびQoreChain SDKが同等の処理をコードで行います。
:::

共署名されたトランザクションが受理されると、CLIはトランザクションハッシュを返します。

## 新しいアカウントの最初のトランザクション {#first-tx-pqc}

リリース**v3.2.8**(テストネットでは2026年11月12日から、メインネットでは2026年11月18日から)以降、新規アカウントの最初のトランザクションは、**ポスト量子鍵の登録**でなければなりません。クラシック鍵のみで署名した `MsgRegisterPQCKey` (V1) または `MsgRegisterPQCKeyV2` を送ります。v3.3.0 以降、所有証明は両ネットワークで必須です（メインネットでは高さ 4,881,500 から）。そのため V2 のみが受け付けられます。v3.3.0 より前は、メインネットでは任意でした。以下の手順では所有証明を添付します。証明済みの鍵は `possession_proven` として記録されます（コントラクトはこれを要求できます。[所有証明](/architecture/post-quantum-security#proof-of-possession)を参照）。登録済みの鍵を持たないアカウントからの、それ以外の最初のトランザクションは拒否されます。これは、入金されたもののまだ何も送信したことがない新規アカウントに適用されます。すでに登録済みの鍵を持つアカウントには影響しません。

**なぜ重要か。** Cosmosレーン上の以降のトランザクションはすべてハイブリッド署名(secp256k1とML-DSA-87)で署名され、チェーンはML-DSA-87の部分を、すでに把握している鍵に対してしか検証できません。登録は、その署名をまだ付けられない唯一のトランザクションであるため、チェーンがクラシック署名のみで受け付ける唯一のトランザクションであり、必ず最初に行う必要があります。登録の前に送金、ステーキングの委任、コントラクト呼び出しを送ると、そのトランザクションは拒否されるので、先に登録してください。

### 鍵を登録する

CLIでは、上記の[ポスト量子鍵を登録する](#register-pqc-key)と同じように`register-key-v2`を使います(鍵は先に`qorechaind tx pqc gen-key mypqc`で生成しておく必要があります)。

```bash
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

TypeScript SDK(0.9.0以降)では、`ensurePqcRegistered`が最初に鍵のステータスを読み取り、鍵がすでに登録済みであればトランザクションを送らず、所有証明を添付し、登録をクラシック署名で自動的に送信します。

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  ensurePqcRegistered,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host", rpc: "https://rpc-testnet.qore.host" },
});
const account = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const tx = await client.connectTx(signer, { pqcKeypair });

const res = await ensurePqcRegistered(tx, {
  pqcKeypair,
  rest: client.network.endpoints.rest,
  fee: { amount: [{ denom: "uqor", amount: "90000" }], gas: "600000" },
});
console.log(res.alreadyRegistered ? "already registered" : res.txHash);
```

メッセージだけが必要な場合(たとえば独自のトランザクションボディに組み込む場合)は、`buildRegisterPqcKeyMsg(sender, { pqcKeypair, ecdsaPubkey, proofOfPossession })`が、送信せずに`MsgRegisterPQCKeyV2`を返します。

他のSDKにも同じ冪等なヘルパーがあります。いずれも、最初にREST経由で鍵のステータスを読み取り、確認せずに登録することはありません。

| 言語 | ヘルパー |
| --- | --- |
| Python | `qorsdk.pqc_dx.ensure_pqc_registered(account=..., pqc_keypair=..., chain_id=..., account_number=..., sequence=..., rest_url=..., fee=...)` |
| Go | `pqcdx.New(pqcdx.Signer{...}, pqcdx.Options{}).EnsurePQCRegistered(pqcdx.RegisterOptions{})` |
| Rust | `PqcDx::ensure_pqc_registered().await` |
| Java | `PqcDx.ensurePqcRegistered(signer, broadcaster, qor, new PqcDx.EnsureOptions())` |

各言語のsignerの完全なセットアップについては、その言語のSDKリファレンスを参照してください。登録には手数料を支払うのに十分なQORがアカウントに必要なので、登録の前に新しいアカウントに入金してください。

### 署名を含めた手数料の見積もり

ハイブリッド署名はトランザクションに約**4.7 KB**を加え、チェーンはそのための**検証手数料**を課します。そのため、未署名またはクラシック署名のみのコピーから見積もった手数料は低すぎます。ハイブリッド署名を含めた状態でトランザクションをシミュレーションするか、SDKに任せてください。TypeScriptクライアントのデフォルトの手数料は`"auto"`で、ハイブリッドトランザクションをシミュレーションし、その結果からガス上限を設定します。

```ts
import { toBase } from "@qorechain/sdk";

// "auto" is the default: the client simulates the hybrid transaction itself.
await tx.bankSend("qor1recipientaddress...", [{ denom: "uqor", amount: toBase("1.5") }]);
```

| トランザクション | 一般的なガス | ガス1単位あたり0.15 uqorでの手数料の例 |
| --- | --- | --- |
| ハイブリッド署名の送金 | 約160,000〜240,000 | 24,000〜36,000 uqor |
| 鍵の登録 | 約600,000(設定する上限) | 90,000 uqor |

**テストネットでの検証。** 2026年11月12日(リリースv3.2.8)に、500 QORを持つ新規のeth-nativeアカウントが、最初に登録を送信しました(SDK 0.13.0、所有証明付き、クラシック署名)。結果はコード0、上限600,000に対して使用ガス299,233、手数料90,000 uqorでした。続く最初のハイブリッド署名の送金は、上限400,000に対して187,494ガスを使用しました(手数料60,000 uqor)。トランザクションを`GET /cosmos/tx/v1beta1/txs/{hash}`から読み戻すと、コード0、4,627バイトのML-DSA-87署名を載せた`/qorechain.pqc.v1.PQCHybridSignature`拡張、およびイベント`pqc_verify`(`hybrid_mode=required`)と`pqc_hybrid_verify`(`status=verified`)が確認できました。登録が最初のトランザクションでなければならないというルールはチェーンチームから聞いたもので、他の種類のトランザクションを最初に送る試験は行っていません。

ネットワークの下限はガス1単位あたり0.1 uqorです。v3.2.8からメモリプールはガス1単位あたりの手数料でトランザクションを順序付けるため、下限より少し多めに支払うと、ブロックが混み合っているときにトランザクションが他のトランザクションの後ろで待たされるのを防げます。

### 登録を省略した場合の表示

| 表示される内容 | 意味 | 対処 |
| --- | --- | --- |
| アカウントに登録済みのPQC鍵がない、またはハイブリッド署名を含める必要があるという拒否(モジュール`pqc`、コード8。SDKは`pqc_key_required`として報告) | アカウントにまだ登録済みの鍵がない | 上記のとおり鍵を登録してから、再度送信する |
| 登録が`already registered`として拒否される(モジュール`pqc`、コード7) | アカウントがすでに鍵を保持している | 何もする必要はありません。`GET /qorechain/pqc/v1/account/{address}`で登録内容を読み取るか、`ensurePqcRegistered`を使用してください(別の鍵の場合は`PqcKeyMismatchError`をスローします) |

関連ページ: [SDKクイックスタート](/sdk/quickstart)、[ポスト量子署名](/developer-guide/post-quantum-signing)、[ウォレットのセットアップ](/getting-started/wallet-setup)。

## トランザクションの照会

完了したトランザクションをそのハッシュで照会します。

```bash
qorechaind query tx <txhash>
```

出力には、トランザクションのステータス、使用ガス量、ブロック高、実行中に発生したすべてのイベントが含まれます。

JSON形式で出力する場合は次のようにします。

```bash
qorechaind query tx <txhash> --output json
```

## JSON-RPCの使用(EVM)

QoreChainのEVM実行環境は、ポート`8545`で標準的なEthereum JSON-RPCインターフェースを公開しています。

:::caution EVMトランザクションには承認ウィンドウが必要です
標準的なEthereum署名(MetaMask、ethers.jsなど)は変更なしで引き続き動作しますが、v3.2.0以降、EVMレーンは、**登録済みのポスト量子鍵**と**開いているEVM承認ウィンドウ**の両方を持つアカウントからのトランザクションのみを受け付けます。最初にウィンドウを開いてください(これはCosmosレーンのトランザクションで、ML-DSA鍵で署名します)— 下記の[EVM承認ウィンドウ](#evm-window)を参照してください。ウィンドウがない場合、ノードは`no open EVM authorisation window`と応答します。状態の読み取り(`eth_blockNumber`、`eth_getBalance`、`eth_call`、`eth_estimateGas`)にはウィンドウは不要です。
:::

### 最新のブロック番号の取得

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_blockNumber",
    "params": [],
    "id": 1
  }' | jq '.result'
```

### アカウント残高の取得

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getBalance",
    "params": ["0xYourEVMAddress", "latest"],
    "id": 1
  }' | jq '.result'
```

残高は、最小デノミネーションでの16進エンコード値として返されます。

### EVM承認ウィンドウ {#evm-window}

チェーンリリース**v3.2.0**(メインネットのブロック高2,981,742、2026年9月25日。テストネットのブロック高5,920,000)以降、EVMレーンは、次の両方を満たすアカウントからのトランザクションのみを受け付けます。

1. **登録済みのポスト量子鍵**(ML-DSA-87)を持っていること、かつ
2. そのトランザクションを受け入れる余地のある**開いているEVM承認ウィンドウ**を持っていること。

**鍵の種類: Ethereum 鍵、または連携された鍵。** EVMレーンには、鍵が `eth_secp256k1` 鍵(Ethereum の鍵の種類、coin type 60)であるアカウントが必要です。`qor1…` アカウントの EVM アドレスはそのアカウントの 20 バイトであり、そのアドレスに対して署名できるのは `eth_secp256k1` 鍵だけだからです。デフォルト設定で作成したアカウント(`qorechaind keys add <name>`、鍵の種類 `secp256k1`、coin type 118。QoreX のデフォルトアカウントも同じ)は、EVM トランザクションをまったく送信できません。その残高はどの Ethereum 署名でも生成できない EVM アドレスにあるため、そのアカウントでウィンドウを開いても何の効果もなく、EVM トランザクションは `insufficient funds` で失敗します。資金は安全で、Cosmos トランザクションは機能します。EVMレーンを使うには、`qorechaind keys add <name> --key-type eth_secp256k1 --coin-type 60` でアカウントを作成する(QoreX では **Add an Ethereum account (coin 60)**)か、`secp256k1` アカウントを保持したまま、連携された鍵に `MsgExecuteEVM` で代理実行させてください([連携された鍵での支出](/developer-guide/account-abstraction#execute-messages)を参照。抽象アカウントモジュールは現在テストネットでのみ有効です)。

EVMレーンのそれ以外の点は変わりません。引き続きMetaMask、ethers.js、Hardhat、Foundryで署名でき、`eth_estimateGas`などのシミュレーションはウィンドウなしで動作します。コントラクトのデプロイも他のEVMトランザクションと同様に扱われるため、デプロイの前にウィンドウが必要です。

**なぜウィンドウが必要なのか?** 標準的なウォレットはEthereumトランザクションに対して1つのsecp256k1署名しか生成せず、アプリケーションが2つ目のポスト量子署名を添付する手段もありません。そのため、ポスト量子による承認はトランザクションの*前に*届けられます。ML-DSA署名を伴う通常のCosmosレーンのトランザクションで制限付きのウィンドウを開くと、EVMレーンはそのウィンドウでカバーされるトランザクションを受け付けます。クラシック鍵だけではウィンドウを開くことはできないため、盗まれたクラシック鍵がEVMレーンで動けるのは、すでに開いているウィンドウが許可する範囲内に限られます。これはapproveに似ています。上限付きのトランザクション数と上限付きのネイティブQORの金額を、期限付きで承認し、その後は通常どおり取引します。ウィンドウは、トークンの金額やコントラクトがすでに保持している承認を制限しません。

**ウィンドウが制限するもの。** 3つの制限が同時に適用され、最初に尽きたものがウィンドウを閉じます。

| 制限 | 意味 | 許容範囲 |
| --- | --- | --- |
| `blocks` | ウィンドウを開いたブロックから数えて、ウィンドウが開いている期間 | 1 – 17,280 |
| `max-txs` | 受け付けるEVMトランザクションの数 | 1 – 1,000 |
| `max-value` | 受け付ける総流出額(uqor単位): 送金額**に加えて**、各トランザクションが支払い得る最大手数料(ガス上限 × 手数料上限)を切り上げたもの | 0より大きい値 |

* 17,280ブロックは、メインネットでは約23時間(1ブロックあたり約4.8秒)、テストネットでは約7時間(1ブロックあたり約1.5秒)です。
* 受け付けられた後に失敗したトランザクションも、スロットと金額の枠を消費します。
* 新しいウィンドウを開くと、前のウィンドウは**置き換えられ**、消費量はゼロから再開します。
* CLIは`max-value`を`uqor`または`qor`で受け付けます(`1000qor` = 1,000,000,000 uqor)。
* 金額の制限はネイティブQORのみを対象とします。トークン送金、approve、その他のコントラクト呼び出しの金額はゼロです。スコープ(下記)は、ウィンドウが受け付ける受取先を絞り込みますが、トークンの金額には上限を設けません。

**ステップ1 — ポスト量子鍵を登録する**(一度だけ): 上記の[ポスト量子鍵を登録する](#register-pqc-key)を参照してください。

**ステップ2 — ウィンドウを開く。** ウィンドウを開くのはCosmosレーンのトランザクションなので、未署名で生成してから共署名します。

```bash
# at most 1000 QOR in total, at most 20 transactions, for 7,200 blocks (about 9.6 hours on mainnet)
qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json

qorechaind tx pqc cosign window.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**スコープの絞り込み(v3.2.3以降)。** 2つのオプションフラグにより、開いているウィンドウが受け付けるものを制限できます。`--native-only`はネイティブQORの単純送金のみを受け付けます(calldataなし、コントラクト作成なし、コードを持つ受取先なし)。`--allowed-targets 0xAAA...,0xBBB...`は、それらの受取先へのトランザクションのみを受け付けます(最大16件。この場合、コントラクト作成は拒否されます)。例:

```bash
qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json
```

`--allowed-targets`が制限するのは、ウィンドウが触れてよいコントラクトとトークンの**種類**であり、**金額**ではありません。列挙されたトークンは、`approve`を含め、そのトークンの任意の金額を受け付け、列挙されたコントラクトは、そのコードと既存の承認が許す範囲で何でも動かせるため、汎用のフォワーダーやルーターのコントラクトを列挙しないでください。ウィンドウが制限するのは EVM レーン(古典署名)のトランザクションだけで、ハイブリッド PQC 署名された Cosmos メッセージ(クロス VM 呼び出しや authz など)はその対象外です。

メインネットでは、ウィンドウを開くのに約180,000ガスを使用しました。[QoreX](/qorex/security-and-recovery#evm-window)では、同じ手順は**設定 → セキュリティ → EVMアクセスウィンドウ**(アプリ)、または**EVMアクセスウィンドウ**ボタン(拡張機能)です。ウィンドウを開くとアカウントのnonceが進むため、ウォレットでEVMトランザクションを準備する**前に**ウィンドウを開いてください。

**ステップ3 — 残りを確認する:**

```bash
qorechaind query pqc evm-window qor1youraddress...
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/evm_window/qor1youraddress...
```

ウィンドウのないアドレスに対しても、RESTの応答は失敗せず、`found: false`を返します。フィールドは`found`、`live`、`opened_height`、`expiry_height`、`max_txs`、`used_txs`、`max_value`、`used_value`、`remaining_blocks`、`remaining_txs`、`remaining_value`です(uqorの整数で、文字列として返されます)。メインネットでは`https://api.qore.host`を使用してください。

**ステップ4 — 通常どおりEVMレーンを使う。** MetaMaskやお使いのツールからいつもどおり送信します。各トランザクションは、ウィンドウからトランザクションスロットを1つと、(金額 + 最大手数料)を消費します。

**ウィンドウを早めに閉じる。** クラシック鍵が漏えいした疑いがある場合は、ウィンドウを閉じてください。ウィンドウがまだ受け付けていたものは、次のブロックから拒否されます。ウィンドウを閉じると、保留中のEIP-7702委任の同意も取り消されます(v3.2.2以降。アカウントのコードを変更するtype-4トランザクションは、ポスト量子の`authorize-evm-delegation`による同意があった後にのみ受け付けられます)。

```bash
qorechaind tx pqc close-evm-window --from mykey --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor --generate-only > close.json
qorechaind tx pqc cosign close.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**エラー**

| 表示される内容 | 意味 | 対処 |
| --- | --- | --- |
| `no open EVM authorisation window; open one with MsgOpenEVMWindow ...`(モジュール`pqc`、code 26) | このアカウントにウィンドウがない | ステップ2 |
| `... has no registered post-quantum key; the EVM lane requires one`(EVMレーンではcode 26、ウィンドウを開こうとした場合はcode 28) | ML-DSA鍵が登録されていない | ステップ1 |
| `the EVM authorisation window for ... does not admit this transaction (remaining: ...)`(code 27) | 期限切れまたは使い切り。メッセージにどの制限かが表示される | 新しいウィンドウを開く |
| `invalid EVM authorisation window`(code 28) | 制限値が範囲外(`blocks` 1 から 17,280、`max-txs` 1 から 1,000、`max-value` > 0)。v3.2.9 以降、ノードはこのようなトランザクションをメムプールへの投入時に拒否するため、何も課金されません。v3.2.9 より前は制限値が実行時にのみ確認されていたため、トランザクションはブロックに取り込まれ、手数料が課金されていました | 引数を修正する |

コードからは、QoreChain SDKと`@qorechain/wallet-adapter`がウィンドウの開閉メッセージを組み立て、ウィンドウの状態を読み取ることができます。[SDKドキュメント](/sdk/overview)を参照してください。

ウィンドウが適用されるのはEVMレーンのみです。Cosmosレーンのトランザクションは、すべてのトランザクションですでにハイブリッド署名を伴っており、ウィンドウを一度も開かなければEVMトランザクションは拒否されますが、それ以外は何も変わりません。

## SVM RPCの使用

QoreChainのSVM実行環境は、ポート`8899`でSolana互換のRPCインターフェースを公開しています。SVMトランザクションレーンはメインネットでは閉鎖されているため、そこで利用できるのはこれらの読み取りメソッドです。テストネットではこのレーンは開放されています。トランザクションの送信については、[テストネットの SVM](/developer-guide/svm-testnet-v329)を参照してください。

### 現在のスロットの取得

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getSlot",
    "id": 1
  }' | jq '.result'
```

### アカウント残高の取得

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["YourSVMPublicKey"],
    "id": 1
  }' | jq '.result'
```

## よく使うCLIパターン

`qorechaind` CLIを使用する際、以下のフラグが頻繁に使われます。

| フラグ               | 説明                   | 例                        |
| ------------------ | ----------------------------- | ------------------------------ |
| `--chain-id`       | 対象チェーンを指定します    | `--chain-id qorechain-diana`   |
| `--fees`           | uqor単位のトランザクション手数料(ガス上限 × 0.1以上)       | `--fees 40000uqor`               |
| `--from`           | 署名鍵の名前またはアドレス   | `--from mykey`                 |
| `--output`         | レスポンス形式               | `--output json`                |
| `--node`           | 接続先のRPCエンドポイント    | `--node tcp://localhost:26657` |
| `--gas`            | トランザクションのガス上限 | `--gas 400000`(または`--gas auto`) |
| `--gas-adjustment` | 見積もりガスの乗数  | `--gas-adjustment 1.5`         |
| `--gas-prices`     | `--fees`の代わりにガス価格を指定      | `--gas-prices 0.1uqor`         |
| `--generate-only`  | 未署名のトランザクションを出力します(`tx pqc cosign`の前に必要) | `--generate-only` |
| `-y`               | 確認プロンプトをスキップ      | `-y`                           |

### 例:一般的なフラグをすべて使用した完全なコマンド

```bash
qorechaind tx bank send mykey qor1recipient... 500000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --node tcp://localhost:26657 \
  --output json \
  --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

## 次のステップ

初めてのトランザクション送信が完了しました。QoreChainが提供する他の機能もご覧ください。

* **ステーキングとデリゲーション** — QORをステークしてネットワークの安全性維持に貢献し、ステーキング報酬を受け取る
* **アセットのブリッジ** — チェーン間でアセットを移動する
* **EVM開発** — QoreChain上にSolidityスマートコントラクトをデプロイする
