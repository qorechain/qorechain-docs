---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Solana 互換
sidebar_label: JSON-RPC — Solana 互換
sidebar_position: 4
---

# JSON-RPC — Solana 互換

QoreChain は、SVM(Solana Virtual Machine)ランタイムを通じて Solana 互換の JSON-RPC インターフェースを提供しており、既存の Solana ツールや SDK が QoreChain とネイティブに連携できます。

:::caution SVM トランザクション: メインネットでは閉鎖、テストネットでは開放
`qorechain-vladi` メインネットでは、SVM レーンは<strong>閉鎖されています</strong>。2026年11月29日に `GET /qorechain/svm/v1/params` は `enabled` が `false` であることを示し、`x/svm` トランザクションは、自分のノード経由であっても `code 11, "SVM module is disabled"` で拒否されます。下の表にある読み取り系メソッド(`getBalance`、`getAccountInfo` など)はパブリックエンドポイントで応答します。`qorechain-diana` テストネットでは、このレーンは<strong>開放されています</strong>（`enabled` が `true`、同日）。リリース v3.2.9 以降で `sendTransaction` を含む Solana トランザクションを送信する方法は、[テストネットの SVM](/developer-guide/svm-testnet-v329) で説明しています。
:::

## 接続

| トランスポート | アドレス |
| --------- | ------------------------- |
| HTTP(自前ノード) | `http://127.0.0.1:8899`   |
| HTTPS(パブリック、メインネット、読み取り専用) | `https://svm.qore.host` |
| HTTPS(パブリック、テストネット) | `https://svm-testnet.qore.host` |

JSON-RPC サーバーは **`qorechaind start` によって起動され**、**デフォルトで有効**になっており、`127.0.0.1:8899` でリッスンします。設定は `app.toml` の `[svm-rpc]` セクション(`enable` + `address`)で行います。起動したばかりのノードはすでにこのインターフェースを提供しており、追加のプロセスは不要です。パブリックメインネットのエンドポイントは**読み取り専用**です。

:::note
チェーンバージョン **v3.1.82** 以降、SVM インターフェースはアカウントの**ネイティブ QOR 残高**(Cosmos および EVM インターフェースで見えるものと同一の統合資金)を **lamports** 建て(小数点以下 9 桁、**1 uqor = 1,000 lamports**)で提供します。詳細は [SVM インターフェース上のネイティブ QOR](/developer-guide/svm-development#native-qor) を参照してください。
:::

---

## メソッド

| メソッド                              | パラメータ               | 説明                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey`(base58 文字列) | アカウントのデータ、所有者、lamports、実行可能フラグを返します     |
| `getBalance`                        | `pubkey`(base58 文字列) | 指定した公開鍵のネイティブ QOR 残高を lamports 単位で返します |
| `getSignaturesForAddress`           | `address`(base58 文字列) | 指定アドレスが関与するトランザクション署名を返します(入金検知用) |
| `getSlot`                           | なし                     | 現在のスロット番号を返します                                |
| `getMinimumBalanceForRentExemption` | `dataLength`(整数)   | 指定したデータサイズに対するレント免除の最小残高を返します |
| `getVersion`                        | なし                     | ノードのソフトウェアバージョンを返します                              |
| `getHealth`                         | なし                     | ノードのヘルス状態を返します(正常な場合は `"ok"`)                 |
| `getBlockHeight`                    | なし                     | 現在のブロック高を返します                                |
| `getLatestBlockhash`                | なし                     | 最近のブロックハッシュと `lastValidBlockHeight` を返します          |
| `getRecentBlockhash`                | なし                     | `getLatestBlockhash` のレガシー形式                            |
| `getFeeForMessage`                  | `message`(base64)       | メッセージの手数料を返します(lamports)                       |
| `getMultipleAccounts`               | `pubkeys`(配列)        | 複数のアカウントを 1 回の呼び出しで返します                           |
| `getProgramAccounts`                | `programId`(base58)     | プログラムが所有するアカウントを返します                        |
| `getTokenAccountsByOwner`           | `owner`、フィルター          | 所有者のトークンアカウントを返します                            |
| `getTokenAccountsByDelegate`        | `delegate`、フィルター       | デリゲートのトークンアカウントを返します                          |

この表と以下の確認はリリース v3.2.9 より前のものです。テストネットのトランザクションメソッドについては[テストネットの SVM](/developer-guide/svm-testnet-v329)を参照してください。これらの確認では、`getEpochInfo` など、この一覧にないメソッドは `-32601 method not found` を返しました(`https://svm.qore.host` と `https://svm-testnet.qore.host` に対して確認、2026年10月23日。`getEpochInfo` はテストネットで 2026年11月7日にも再確認)。**テストネット、v3.2.7:** `getGenesisHash` に応答し(2026年11月7日に `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` を返しました)、`getVersion` は `qorechain-chain-id`、`qorechain-cluster`(Wallet Standard のチェーン ID。`solana:` に続けてジェネシスハッシュの先頭32文字)、`qorechain-genesis-hash` も報告します。同じ識別情報は REST の `GET /qorechain/svm/v1/cluster_info` でも提供されます([REST / gRPC エンドポイント](/api-reference/rest-grpc-endpoints#svm-cluster-info)を参照)。メインネット(v3.2.6)では `getGenesisHash` は依然として `-32601` を返し、`getVersion` には `solana-core` と `feature-set` しかありません(2026年11月7日に確認)。メインネットでは SVM レーンは引き続きオフのままです。そこでは、この識別情報はウォレットがクラスターを認識できるようにするもので、トランザクションを有効にするものではありません。v3.2.2 以降、RPC および gRPC クエリの base58 アドレスは正規の形式で、かつ長さが制限内でなければならず、不正な形式のものは拒否されます。`getTransaction` は受け付けられますが、現在は `result` フィールドのないエンベロープを返すため、これに依存しないでください。`getSlot` が報告するスロットは、チェーンのブロック高に連動します。

---

## レスポンス形式

すべてのレスポンスは JSON-RPC 2.0 仕様に従います。オンチェーン状態を参照するレスポンスには、現在の `slot` を含む `context` オブジェクトが含まれます:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": { ... }
  }
}
```

---

## 使用例

### getAccountInfo

**リクエスト:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getAccountInfo",
    "params": [
      "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
      { "encoding": "base64" }
    ],
    "id": 1
  }'
```

**レスポンス:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": {
      "data": ["AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "base64"],
      "executable": false,
      "lamports": 1000000000,
      "owner": "11111111111111111111111111111111",
      "rentEpoch": 0
    }
  }
}
```

### getBalance

**リクエスト:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T"],
    "id": 2
  }'
```

**レスポンス:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": 1000000000
  }
}
```

### getVersion

**リクエスト:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getVersion",
    "params": [],
    "id": 3
  }'
```

**レスポンス:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "solana-core": "1.18.0-qorechain",
    "feature-set": 0
  }
}
```

バージョン文字列 `1.18.0-qorechain` は、QoreChain の SVM ランタイム上で動作する Solana 1.18.0 RPC インターフェースとの互換性を示します。

---

## @solana/web3.js との連携

既存の Solana アプリケーションは、`Connection` オブジェクトをローカルの SVM エンドポイントに向けるだけで QoreChain に接続できます:

```javascript
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";

const connection = new Connection("http://127.0.0.1:8899", "confirmed");

// Check version
const version = await connection.getVersion();
console.log("Node version:", version["solana-core"]);

// Get balance
const pubkey = new PublicKey("4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T");
const balance = await connection.getBalance(pubkey);
console.log("Balance:", balance / LAMPORTS_PER_SOL);

// Get slot
const slot = await connection.getSlot();
console.log("Current slot:", slot);

// Get account info
const accountInfo = await connection.getAccountInfo(pubkey);
if (accountInfo) {
  console.log("Owner:", accountInfo.owner.toBase58());
  console.log("Executable:", accountInfo.executable);
  console.log("Data length:", accountInfo.data.length);
}
```

---

## 注意事項

- **アドレス形式**: SVM アカウントは base58 エンコードされた公開鍵(標準的な Solana 形式)を使用し、ネイティブの Cosmos SDK モジュールで使われる `qor1` Bech32 プレフィックスは使用しません。
- **クロス VM 呼び出し**: ランタイム間の呼び出しは `x/crossvm` モジュールを経由し、一部の方向にのみ存在します。[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照してください。SVM へのネイティブな `MsgCrossVMCall` は資金を運ぶことができません。`crossvm call` の構文については[トランザクションコマンド](/cli-reference/transaction-commands#crossvm)を参照してください。メインネットでは SVM レーンが閉鎖されており、`MsgCrossVMCall` もオフになっているため、そこではクロス VM 呼び出しを行うことはできません。
- **プログラムのデプロイ**: BPF プログラムは CLI(`qorechaind tx svm deploy-program`)またはプログラムから SVM ランタイムを通じてデプロイできます。
- **コンピュートバジェット**: SVM ランタイムはデフォルトでトランザクションあたり 1,400,000 コンピュートユニットのコンピュートバジェットを適用します。この値はモジュールパラメータで設定可能です。
