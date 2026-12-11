---
slug: /sdk/guides/cross-vm
title: クロス VM ガイド
sidebar_label: クロス VM
sidebar_position: 4
---

# クロス VM ガイド

QoreChain は **EVM、SVM、QoreChain Native を並行して**実行し、`x/crossvm`
モジュールによって、そのうちの 1 つの上の呼び出し元が別のものの上のコードを呼び出せます。すべての方向が存在するわけではありません。
[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照してください。SDK は
これらの呼び出しを構築・署名・ブロードキャストするための高レベルヘルパー `createCrossVMClient` を提供しており、
複数の呼び出しを **1 つのトランザクション**にまとめることもできます。
さらに、メッセージの状態を追跡するための型付き読み取りヘルパーもあります。*EVM 内部から*
開始される呼び出しは、`@qorechain/evm` の**クロス VM ブリッジ
プリコンパイル**を介してオンチェーンで実行されます。

:::caution 現時点で動作するもの
- **メインネット**では、クロス VM 呼び出しは一切行えません。`MsgCrossVMCall` は
  チェーンのサーキットブレーカーによって無効化されており
  （`GET /cosmos/circuit/v1/disable_list` に `/qorechain.crossvm.v1.MsgCrossVMCall` が列挙されています）、
  EVM ブリッジプリコンパイルは有効ではなく
  （[EVM プリコンパイル](/developer-guide/evm-precompiles#network-status)を参照）、ブリッジの
  許可リストは空で、SVM レーンは閉鎖されています（2026 年 11 月 29 日に確認）。
- **テストネット**では、このメッセージは有効で、プリコンパイルは許可リスト付きで有効であり、
  SVM レーンは開放されています。ネイティブの 20 バイトアカウントは、QoreChain Native、EVM、
  SVM を呼び出せます。QoreChain Native コントラクトは EVM を呼び出せますが、SVM は呼び出せ**ません**。また SVM
  プログラムは他の VM を呼び出せません。このメッセージによる SVM への呼び出しは、
  アカウント自身のメッセージでなければならず（authz の付与の下で送信されないこと）、資金は運べません。
- QoreChain Native のアップロードとインスタンス化は許可制です（メインネットにはコントラクトが
  ありません。テストネットではインスタンス化が開放されています）。
- 公開ゲートウェイは、以下の型付き読み取りヘルパーが呼び出す REST ルートを提供しています。
  このページのために、ヘルパーをそれらに対して実行してはいません。型付きクエリクライアント
  （`connectQueryClients(rpc).crossvm`）はコンセンサス RPC 経由で読み取ります。
- すべての Native パスのトランザクションと同様に、クロス VM 呼び出しもハイブリッド署名を
  持たなければなりません。署名用クライアントをアカウントの鍵ペアと接続すると
  （`client.connectTx(signer, { pqcKeypair })`、SDK 0.9.0 以降）、クロス VM クライアントが
  ハイブリッドで署名します（[アカウントと PQC 署名](/sdk/concepts/accounts-pqc#hybrid-signing)を参照）。
  0.9.0 より前のリリースは古典署名で署名するため、公開ネットワークはこれを拒否します。
:::

## 統合されたクロス VM 呼び出し

`createCrossVMClient` は `MsgCrossVMCall`（型 URL
`/qorechain.crossvm.v1.MsgCrossVMCall`）をラップするため、`{ typeUrl,
value }` を手作業で組み立てたり、ペイロードを自分でエンコードしたりする必要はありません。クライアントの送信者は、接続された
`TxClient` のアドレスです。`sourceVm` のデフォルトは `"evm"` で、ターゲットが EVM の場合は `"cosmwasm"` になります（SDK
0.15.0。それより前のリリースでは、EVM ターゲットには自分で指定してください）。

```ts
import { createClient, createCrossVMClient } from "@qorechain/sdk";

const client = createClient({ network: "testnet", endpoints: { rpc, rest } });
const tx = await client.connectTx(signer, { pqcKeypair }); // hybrid-signed (SDK 0.9.0)
const xvm = createCrossVMClient(tx);

// Call an EVM contract from a native account — the payload is ABI-encoded.
const { messageId, result } = await xvm.call({
  sourceVm: "cosmwasm",
  targetVm: "evm",
  targetContract: "0xToken",
  evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 1n] },
});
```

`VMType` は `"evm" | "cosmwasm" | "svm"` のいずれかです（`VM_TYPES`
配列としてもエクスポートされています）。

### VM ごとのペイロードエンコーディング

呼び出しごとに、ペイロードの形を**1 つだけ**選んでください:

| 形 | エンコーディング |
|---|---|
| `{ payload: Uint8Array \| Hex }` | 生のバイト列、変更せずにそのまま渡される |
| `{ evm: { abi, functionName, args } }` | viem の `encodeFunctionData` で ABI エンコードされる（セレクター + 引数） |
| `{ cosmwasm: object }` | `JSON.stringify` した後 UTF-8 バイト列に変換（QoreChain Native の execute-msg の慣例） |
| `{ svm: { data: Uint8Array \| Hex } }` | 生のバイト列（SVM 命令ブロブ） |

SVM を対象とする場合、`svm.data` はエンコード済みの命令そのもので、SDK はそれを変更せずに渡します。次の順で組み立てます。アカウント数（8 バイト、ビッグエンディアン）、各アカウントの 32 バイトのアドレスとフラグ 1 バイト（1 は署名者、2 は書き込み可能）、命令データの長さ（8 バイト、ビッグエンディアン）、データ。[Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what) を参照してください。

EVM パスは `viem` を遅延インポートするため、オプションのピア依存 `viem` は、
`{ evm: ... }` ペイロードを実際に使用するときにのみ必要です。

### 構築のみ（オフライン）

`buildCall` はブロードキャストせずに `EncodeObject` を返します。検査、手動でのバッチ処理、
あるいは別の場所での署名に便利です。（EVM ペイロードは
非同期で ABI エンコードされるため、それらには `call`/`callAtomic` を使うか、事前にエンコードして
`{ payload }` を渡してください。）

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## 1 つのトランザクションに複数の呼び出し

`callAtomic` は複数の `MsgCrossVMCall` メッセージを **1 つのトランザクション
本体**にまとめ、1 つの署名で送ります。デフォルトの同期呼び出しでは、すべてがまとめて
成功するか、まったく成功しないかのどちらかになります（キューに入る `async` の呼び出しはブロックをまたいでアトミックではありません）。各呼び出しは、
送信者に許可された方向でなければなりません。
[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照してください。この例は、
ネイティブアカウントから EVM と QoreChain Native を呼び出します:

```ts
const { messageIds, result } = await xvm.callAtomic([
  {
    targetVm: "evm",
    targetContract: "0xToken",
    evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 2n] },
  },
  { targetVm: "cosmwasm", targetContract: "qor1c...", cosmwasm: { ping: {} } },
]);
```

## メッセージの読み戻し

`getMessage` は ID でクロス VM メッセージを読み取り、型付きクエリクライアントを優先し、
`qor_getCrossVMMessage` JSON-RPC メソッド（公開メインネットの EVM エンドポイントは
提供していません）にフォールバックします。コンセンサス RPC 経由で読み取る
型付きクエリクライアントを渡してください:

```ts
import { connectQueryClients } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const queries = connectQueryClients(rpcClient);
const reader = createCrossVMClient(tx, { query: queries.crossvm });

const msg = await reader.getMessage(messageId);

// Module parameters and the pending queue, over the same typed client:
const params = await queries.crossvm.params();
const pending = await queries.crossvm.pendingMessages();
```

## クロス VM メッセージの状態を読み取る

`@qorechain/sdk` は `x/crossvm` の上に型付き REST ラッパーをエクスポートしています。これらは
`/qorechain/crossvm/v1/{message/{id},pending,params}` を呼び出し、公開ゲートウェイ
`api.qore.host` と `api-testnet.qore.host` はこれを提供しています。このページのために、ラッパーを
それらに対して実行してはいません。失敗する場合は、上記の `connectQueryClients` を使用してください。

```ts
import {
  createClient,
  getCrossVmMessage,
  getPendingCrossVmMessages,
  getCrossVmParams,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// A single message by id.
const msg = await getCrossVmMessage(client.rest, messageId);

// Pending messages. On a network running v3.2.8 or later the route is paginated
// (at most 100 per page) and `payload_hex` is cut to 1,024 bytes in the list:
// read the full payload with getCrossVmMessage.
const pending = await getPendingCrossVmMessages(client.rest);

// Module parameters.
const params = await getCrossVmParams(client.rest);
```

これらは型付きの形を返します: `CrossVmMessage`、`CrossVmMessageResponse`、
`PendingCrossVmMessagesResponse`、`CrossVmParamsResponse`。

そのネームスペースを提供するノードでは、`qor_` JSON-RPC 名前空間を通じてメッセージを
読み取ることもできます:

> **公開エンドポイントではテストネットのみ:** 2026 年 11 月 29 日、公開テストネットの EVM エンドポイントは `qor_` 名前空間を提供し、公開メインネットの EVM エンドポイントは `-32601`（メソッドが見つかりません）を返しました。[`qor_` 名前空間](/api-reference/json-rpc-qor_-namespace)を参照してください。

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## EVM ブリッジプリコンパイル

EVM からの呼び出しは、`@qorechain/evm` で公開されている
クロス VM ブリッジプリコンパイルを介してオンチェーンで実行されます:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **メインネットでは有効ではありません。テストネットでは有効です。** クロス VM ブリッジ
> プリコンパイルはメインネットの有効なリストに含まれていないため、そこで `0x…0901` を呼び出しても
> 空のデータが返るだけで、何もルーティングされません。テストネットのリストには含まれています（2026年11月7日に確認）。同日、
> それへの読み取り専用の `eth_call` は許可リストにあるコントラクトに到達し、それ以外のターゲットには拒否されました（「is not allowlisted」）。
> [EVM プリコンパイル: ネットワークの状況](/developer-guide/evm-precompiles#network-status)を参照してください。

有効な場所（現在はテストネット）では、Solidity コントラクト（または viem）がそのアドレスの
プリコンパイルを呼び出して、許可リストにある QoreChain Native コントラクトまたは SVM プログラムを同じ
トランザクション内で実行します（[EVM から SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)を参照）。
プリコンパイルの完全な一覧は [EVM ガイド](/sdk/guides/evm)を参照してください。
