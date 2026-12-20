---
slug: /getting-started/wallet-setup
title: ウォレットのセットアップ
sidebar_label: ウォレットのセットアップ
sidebar_position: 2
---

# ウォレットのセットアップ

QoreChainは、ネイティブ、EVM、SVMの各実行環境にわたって複数のウォレットタイプをサポートしています。ご自身のユースケースに合ったウォレットを選択してください。

:::note
以下の値は、<strong>`qorechain-vladi`</strong>メインネット（EVMチェーンID **9801**、2026年6月7日に初回ローンチ。現行チェーンの最初のブロックは2026年6月29日。2026年12月9日からリリースv3.2.10）と<strong>`qorechain-diana`</strong>テストネット（EVMチェーンID **9800**、2026年12月8日からリリースv3.3.0）の両方をカバーしています。両ネットワークの公開エンドポイントは[ネットワーク](/appendix/networks#public-endpoints)に記載されています。
:::

## QoreX（推奨） {#qorex}

**QoreX**は、QoreChain公式のノンカストディアル型ウォレットです — モバイルアプリ（Android、iOS）とブラウザ拡張機能（Chrome、Firefox、macOS上のSafari）として提供されます。Nativeレーンのすべての送金に、必須のハイブリッド型ポスト量子署名で署名し、ポスト量子鍵を自動的に登録し、ステーキング、@handle、外部ネットワークをサポートし、ダッシュボードと連携します。また、MetaMaskトランザクションに必要な[EVM認可ウィンドウ](/getting-started/first-transaction#evm-window)も開きます。まずは[QoreXガイド](/qorex/overview)と[はじめに](/qorex/getting-started)をご覧ください。

## Keplr ウォレット

Keplrでは、QoreChainをカスタムチェーン（下記）として追加することで、残高の確認とNativeレーンでの受け取りができます。QoreChainはNativeレーンでポスト量子の共同署名を必須としているため、送金、ステーキング、投票はKeplr単体ではなく、[QoreX](/qorex/overview)のようなPQC対応ウォレットで行ってください。

### カスタムチェーンとしてQoreChainを追加

Keplrを開き、**設定 > カスタムチェーンを追加**に移動し、以下を入力します。

| 項目               | メインネット                | テストネット                      |
| ------------------ | -------------------------- | -------------------------------- |
| チェーン名          | `QoreChain`                | `QoreChain Diana Testnet`        |
| チェーンID          | `qorechain-vladi`          | `qorechain-diana`                |
| RPC URL            | `https://rpc.qore.host`    | `https://rpc-testnet.qore.host`  |
| REST URL           | `https://api.qore.host`    | `https://api-testnet.qore.host`  |
| Bech32プレフィックス | `qor`                      | `qor`                            |
| コイン単位          | `QOR`                      | `QOR`                            |
| 最小コイン単位       | `uqor`                     | `uqor`                           |
| 小数桁数            | `6`                        | `6`                              |
| コインタイプ（BIP-44） | `118`                      | `118`                            |

チェーンを追加すると、Keplrはアカウント用に`qor1...`アドレスを生成します。

:::caution ガス価格の下限
ネットワークの最低ガス価格は**0.1uqor**です。Keplrのガス価格ステップを設定する場合（例えば`suggestChain`経由）、**0.1以上**の値を使用してください（推奨されるlow/average/high: `0.1 / 0.15 / 0.25`）。下限を下回って署名されたトランザクションは拒否されます。
:::

## MetaMask（EVM）

MetaMaskを使用すると、QoreChainのEVM実行環境と対話できます — Solidityコントラクトをデプロイし、ERC-20トークンを管理し、使い慣れたEthereumツールを利用できます。

### カスタムネットワークとしてQoreChainを追加

MetaMaskを開き、**設定 > ネットワーク > ネットワークを追加**に移動し、以下を入力します。

| 項目                | メインネット                     | テストネット                       |
| ------------------ | ------------------------- | -------------------------------- |
| ネットワーク名        | `QoreChain`               | `QoreChain Diana Testnet`        |
| RPC URL            | `https://evm.qore.host`   | `https://evm-testnet.qore.host`  |
| チェーンID           | `9801`                    | `9800`                           |
| 通貨シンボル          | `QOR`                     | `QOR`                            |
| ブロックエクスプローラーURL | `https://explore.qore.network` | `https://explore.qore.network` |

ネイティブQORは、EVMインターフェース上では**18桁の小数**を持ちます（wei形式）。接続後は、MetaMaskを使ってEVMトランザクションに署名したり、デプロイ済みのスマートコントラクトと対話したり、QoreChain上でERC-20トークンを管理したりできます。

:::caution EVM / MetaMaskにはPQC鍵と開いたウィンドウが必要です
MetaMaskは引き続き通常どおり署名しますが、EVMレーンが受け付けるのは、登録済みのポスト量子鍵を持ち、かつ**EVM認可ウィンドウ**が開いているアカウントからのトランザクションのみです（v3.2.0以降）。鍵は一度だけ登録し、EVMでの作業セッションの前にウィンドウを開いてください — [EVM認可ウィンドウ](/getting-started/first-transaction#evm-window)を参照してください。MetaMask自体ではウィンドウを開けません。[QoreX](/qorex/security-and-recovery#evm-window)またはCLIで開いてください。MetaMaskへのネットワーク追加（上記）は変更ありません。
:::

### ワンコールでのネットワーク登録

dApps向けには、（npmに公開されている）**`@qorechain/wallet-adapter`**パッケージが、1回の呼び出しでユーザーのウォレットにQoreChainを登録します — EIP-3085経由でMetaMaskにネットワークの追加を促し（EVMレール上で正しい**18桁の小数**を持つネイティブQORを使用）、Keplrのチェーン提案用に`qoreChainInfo`（ガス価格ステップを含む）を提供します。

```bash
npm install @qorechain/wallet-adapter
```

```ts
import { addQoreEvmToWallet } from "@qorechain/wallet-adapter";

// pass the EIP-1193 provider and the network parameters (rpcUrl is required)
await addQoreEvmToWallet(window.ethereum, {
  evmChainId: 9801,                       // 9800 for the testnet
  rpcUrl: "https://evm.qore.host",        // https://evm-testnet.qore.host for the testnet
  explorerUrl: "https://explore.qore.network",
  testnet: false,                         // true for the testnet
});
```

## 1つのアカウント、3つのアドレス（統合アカウント） {#unified-accounts}

チェーンバージョン**v3.1.83**時点で、QoreChainアカウントは**3つのエンコーディングを持つ1つの20バイトID**です：`qor1…`（ネイティブ）、`0x…`（EVM）、およびbase58形式（SVM）。これは**1つの残高**を保持し — eth-nativeアカウントの場合は — Nativeパス上で必要となるポスト量子ハイブリッド署名を含め、**3つのレーンすべてを1つの鍵で署名**します。

`@qorechain/wallet-adapter`を使ってコード上で統合ウォレットを生成します。

```js
import { generateQoreWallet } from "@qorechain/wallet-adapter";

const w = await generateQoreWallet();          // or walletFromMnemonic(mnemonic)
console.log(w.cosmos);                         // qor1...
console.log(w.evm);                            // 0x... (same identity)
console.log(w.svm);                            // base58 (same identity)
// Native-lane sends use signHybridEth (classical eth_secp256k1 + ML-DSA-87 hybrid); pass `rest` so the sign-bytes form is resolved.
```

3つの形式のいずれかに送られた資金は、同じ残高に反映されます。

## リンクウォレット：支払い鍵としてのPhantom & MetaMask {#linked-wallets}

:::caution メインネットではオフ、テストネットではオン
スマートアカウントおよびリンクウォレット機能は実装されていますが、**メインネットではオフ**になっています（`abstractaccount.enabled = false`）。フラグがオフの間は、そこでオーセンティケーターの登録も、それを通じた実行も拒否されます。**テストネットではオン**になっている（`enabled = true`、2026年10月27日に確認）ため、そこでリンクのフローを試すことができます。リンクのフローを提供する前に、対象とするネットワークで`GET /qorechain/abstractaccount/v1/config`を確認してください。以下のセクションでは、設計された動作を説明します。
:::

:::note テストネットの Solana 互換レーン
Solana 互換レーンは、ガバナンス提案 37(2026年11月12日)以降、テストネットで開放されています。Solana 形式のトランザクションに対するウォレットのサポートは、まだ利用できません。コマンドラインから送信するには、[テストネット上の SVM](/developer-guide/svm-testnet-v329)を参照してください。
:::

dApp内でQoreChainアカウントから支払いを行う際にルート鍵を公開しなくて済むように設計されています（チェーンバージョン**v3.1.85**で導入）：**Phantom**（ed25519）または**MetaMask**（`personal_sign`によるEthereumアドレス経由）の鍵を、アカウントに**オーセンティケーターとして登録**できます — スコープ付き権限、支払い上限、有効期限、即時取り消しを備えた上で — その後、dAppのバックエンドが中継する送金を承認できます。全体のモデルとコードについては[リンクウォレット・オーセンティケーター](/developer-guide/account-abstraction#authenticators)を、エンドツーエンドの例については[SDKオーセンティケーターガイド](/sdk/guides/authenticators)を参照してください。

## Solanaウォレット（SVM）

:::caution SVM トランザクション: メインネットでは閉鎖、テストネットでは開放
SVM実行レーンは**メインネットでは閉鎖されています**。そのため、`qorechain-vladi`に対してSolana互換ウォレット経由でトランザクションを送信しないでください。残高やスロットの読み取りは機能します。このレーンは**テストネットでは開放されています**。そこでSolana形式のトランザクションを送信する方法は、[テストネットの SVM](/developer-guide/svm-testnet-v329)で説明しています。現在の状況については[SVM開発](/developer-guide/svm-development)を参照してください。
:::

QoreChainのSVM実行環境は標準的なSolanaツールと互換性があり、アカウントの**ネイティブQOR残高はSVMインターフェース上で直接確認できます**（lamports単位、9桁の小数；1 uqor = 1,000 lamports）。任意のSolana互換ウォレットまたはライブラリを接続できます。

### @solana/web3.jsの使用

```javascript
import { Connection } from "@solana/web3.js";

// Public mainnet endpoint, read-only (or http://localhost:8899 on your own node)
const connection = new Connection("https://svm.qore.host");
const slot = await connection.getSlot();
console.log("Current slot:", slot);
```

公開されているメインネットのSVMエンドポイントは**読み取り専用**です。テストネットでのSVMトランザクションについては、[テストネットの SVM](/developer-guide/svm-testnet-v329)と[SVM開発](/developer-guide/svm-development)を参照してください。

## PQC対応ウォレット（Cosmosパスで必須）

QoreChainは、Cosmosトランザクションパス上でハイブリッド型のポスト量子暗号（PQC）を必須としています。稼働中のネットワークでは、ネットワークのデフォルトは`hybrid_signature_mode = required`かつ`allow_classical_fallback = false`です — そのため、**すべてのCosmosパスのトランザクションは、標準のsecp256k1（ECDSA）署名に加えてML-DSA-87（Dilithium-5）署名を含める必要があります**。PQCアカウントからのクラシック署名のみのCosmosトランザクションは拒否されます。

:::caution CosmosトランザクションにはハイブリッドPQC拡張が必要です
Cosmosパス上で通常のクラシックトランザクションを送信すると拒否されます。Dilithium-5署名を`PQCHybridSignature`トランザクション拡張として添付する必要があります。標準のCosmJS / Keplrツールはこの拡張を単体では生成しません — `qorechaind tx pqc cosign` CLIコマンド、QoreChain SDKのハイブリッド署名（以下を参照）、またはコード上で自分で構築する場合はオープンソースの[**qorechain-pqc**](/developer-guide/post-quantum-signing)ライブラリ（`hybridSignBytes`）を使用してください。例外は、genesisのgentx、PQC鍵の登録・移行トランザクション、および登録済みの鍵を持たないオペレーターアカウントからのunjailのみです。
:::

### 仕組み

ウォレットは、標準のsecp256k1（ECDSA）署名と並んで、ML-DSA-87 PQC署名をトランザクション拡張として添付します。PQC署名は拡張を除いたトランザクションに対するものです。クラシック署名はその後に作られ、拡張を含む最終的なトランザクション本体に対するものです。

### Dilithium-5鍵の生成

ハイブリッド署名用のポスト量子鍵を生成します。

```bash
qorechaind tx pqc gen-key mypqc
```

このコマンドは鍵名を受け取り、鍵を`~/.qorechaind/pqc/<name>.dilithium`に保存します（モード`0600`、暗号化なし）。公式の`qorechaind`リリースバイナリが必要です。

### 鍵の登録（一度だけ） {#register-your-key}

ポスト量子鍵は、アカウントごとに一度だけ、鍵登録トランザクションによって**明示的に登録**されます。その1回のトランザクション（および鍵の移行）は、新規アカウントがブートストラップできるようにクラシック署名で署名しても構いません。それ以降は、Cosmosレーンのすべてのトランザクションにハイブリッド署名を含める必要があります。

```bash
# register the public key printed by gen-key for your account, with a proof of possession
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --pqc-key mypqc --from mykey \
  --chain-id qorechain-vladi --gas 600000 --fees 90000uqor
```

`--pqc-key` は `gen-key` または `recover-key` のローカル鍵を指定し、CLI はそれを使って所有証明を添付します。このコマンドは両ネットワークで動作します（v3.2.3 から）。v3.3.0 以降（テストネットでは 2026 年 12 月 8 日から、メインネットでは高さ 4,881,500 から）は、両ネットワークが所有証明のない登録を（ブロックに入る前に）拒否するため手数料は課金されず、証明を添付できないレガシーの `tx pqc register-key` コマンドは拒否されます。登録済みの鍵があるアカウントは、何もする必要はありません。チェーンは、脆弱な鍵、縮退した鍵、すでに使用済みの鍵も拒否します。PQC鍵ファイルは、ニーモニックと同じくらい慎重にバックアップしてください。（鍵は`qorechaind tx pqc recover-key`でニーモニックから再導出でき、`tx pqc rotate-key`で置き換えられます。）QoreXとQoreChain SDKは鍵を自動的に登録します。署名付き送金の完全な例については[初めてのトランザクション](/getting-started/first-transaction#register-pqc-key)を参照してください。

### SDKによるハイブリッド署名

QoreChain SDKは、Dilithium-5拡張を添付する`buildHybridTx`を通じて、準拠したCosmosレーンのトランザクションを生成します。アカウントの鍵は事前に登録されている必要があります（上記を参照）。詳細は[SDKアカウント＆PQC署名](/sdk/concepts/accounts-pqc)を参照してください。

### PQCモード

3つの強制モードは引き続きガバナンスによって制御されます。**現在のネットワークのデフォルトはRequiredです**：

| モード                   | 説明                                                             |
| ---------------------- | ----------------------------------------------------------------------- |
| **Disabled**           | PQC検証がオフになっています。標準署名のみです。               |
| **Optional**           | トランザクションはPQC署名を含めることができます。含まれている場合は検証されます。 |
| **Required**（デフォルト） | すべてのCosmosパスのトランザクションは有効なPQC署名を含める必要があります。        |

有効なモードはチェーンレベルで設定されており、ガバナンスを通じて更新できます。

:::caution EVM / MetaMaskにはPQC鍵と開いたウィンドウが必要です
上記のMetaMask（EVM）フローはハイブリッド拡張を伴いませんが、v3.2.0以降、EVMレーンが受け付けるのは、登録済みのポスト量子鍵を持ち、かつ**EVM認可ウィンドウ**が開いているアカウントからのトランザクションのみです。[EVM認可ウィンドウ](/getting-started/first-transaction#evm-window)を参照してください。
:::

## CLIウォレット

`qorechaind`バイナリには、コマンドライン用の組み込み鍵管理システムが含まれています。

### 新しい鍵の作成

```bash
qorechaind keys add mykey
```

これにより新しい鍵ペアが生成され、ニーモニックフレーズが表示されます。**ニーモニックは安全に保管してください** — これがこの鍵を復元する唯一の方法です。

### アドレスの確認

```bash
qorechaind keys show mykey -a
```

これにより、`qor1...`形式のbech32アドレスが出力されます。

### すべての鍵の一覧表示

```bash
qorechaind keys list
```

### 既存の鍵のインポート

```bash
qorechaind keys add mykey --recover
```

ニーモニックフレーズの入力を求められます。

## 次のステップ

* [初めてのトランザクション](/getting-started/first-transaction) — 新しいウォレットを使ってQORトークンを送信する
* [テストネットへの接続](/getting-started/connecting-to-testnet) — 稼働中のDianaテストネットに参加する
