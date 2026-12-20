---
slug: /developer-guide/cross-vm-callback
title: コールバック付きのクロスVM呼び出し
sidebar_label: コールバック付きのクロスVM呼び出し
---

# コールバック付きのクロスVM呼び出し

Solidityコントラクトは、`0x0000000000000000000000000000000000000901`にあるCrossVMブリッジのプリコンパイルを通じて、QoreChain NativeコントラクトまたはSVMプログラムを呼び出します。v3.3.0から、このプリコンパイルには2つ目のエントリポイント`executeCrossVMCallWithCallback`が加わりました。相手側が同じトランザクション内で自分を呼び返せるようにしたいコントラクト向けです。このページでは、いつ使うか、ペイロードの組み立て方、そしてテストネットで実行したコントラクトとスクリプトを示します。

## 稼働状況 {#where-live}

| ネットワーク | ステータス |
| --- | --- |
| テストネット`qorechain-diana`（v3.3.0） | 現在稼働中。プリコンパイル`0x0901`は有効で、応答します。実際のトランザクション（下記）で2026年12月21日に確認。 |
| メインネット`qorechain-vladi` | この関数はv3.3.0に含まれます（高さ4,881,500で適用）。EVMからのクロスVM呼び出しは、別途のガバナンス投票があるまでメインネットでは閉じられたままです。アップグレード時点ではプリコンパイル`0x0901`は有効ではなく、ブリッジの許可リストは空です。v3.3.0に組み込まれており、ガバナンスを通じてメインネットで段階的に開放されます。 |

## 2つの関数 {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

どちらも同じ引数を取り、同じ結果を返します。`targetVM`は、QoreChain Nativeコントラクトなら`1`、SVMプログラムなら`2`です。セレクターは各シグネチャのKeccak-256ハッシュの先頭4バイトで、どちらもこのページのために再計算しました。

違いは1つのルールです:

* <strong>`executeCrossVMCall`</strong>: 呼び出し中、呼び出し元のコントラクトは一時停止します。ブリッジ経由で到達したものは、そのコントラクトに再び入ることができません。
* <strong>`executeCrossVMCallWithCallback`</strong>: 呼び出し元のコントラクトは、このセレクターを選ぶことで、再び入られうることを表明します。呼び出しが到達したQoreChain NativeコントラクトまたはSVMプログラムは、同じトランザクション内のネストされたEVM実行として、それを呼び返すことができます。典型的な用途は、スワップのコールバックやフラッシュローンのコールバックです。

### コントラクトが明示的に選ぶべき理由 {#why}

この選択は、呼び出し元ではなく、コントラクト自身のコードが行います。呼び出し元の`targetVM`やメソッドの選択を`executeCrossVMCall`にそのまま渡すコントラクトは、呼び出し元が何を渡しても再入可能にはなりません。

コールバックを要求する旧来の方法、つまり`executeCrossVMCall`で`targetVM`のビット`0x80`を立てる方法（`0x81`または`0x82`）は拒否されます。テストネットは`cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable`と答えます（2026年12月21日の読み取り専用呼び出し）。代わりに新しいセレクターを使ってください。

### コールバックに引き続き適用されるルール {#rules}

コールバックは、再入に関するすべてのルールが適用されるネストされたEVM実行です:

* ブリッジの許可リストとサーキットブレーカーが適用されます。
* 呼び出し元アカウントのEVMウィンドウが、そのトランザクションを許可していなければなりません。
* ネストの深さは4までで、コントラクトごとにクロスVMフレームは1つです。
* ネストされた実行は自己破壊できません。
* コールバックは、ブリッジ呼び出しの前に呼び出し元が書き込んだストレージを参照します。そのため、呼び出し前に設定した再入ロックは有効です。呼び出しが戻ったとき、呼び出し元はコールバックが書き込んだ内容を参照します。これはEthereumでの再入可能な呼び出しの後と同じです。
* ネストされた実行のログは、トランザクションレシートに現れます。

コントラクトは、Ethereumでの外部呼び出しと同じように書いてください。先に自分の状態を更新し、ロックを保持し、呼び出しの後で状況が変わっていないと決めつけないでください。

## ターゲット別のペイロード {#payload}

### QoreChain Nativeターゲット {#payload-native}

`targetContract`は、コントラクトのbech32アドレス（`qor1...`）を文字列にしたものです。`payload`は、コントラクトのJSON実行メッセージをUTF-8バイトにしたものです。呼び出しに添付する資金については[添付する価値](#value)で扱います。

### SVMターゲット {#payload-svm}

`targetContract`は、許可リストに載っているとおりのプログラムです（たとえばSystemプログラム`11111111111111111111111111111111`）。`payload`は、アカウントを含む1つの命令を、次のようにパックしたものです:

1. アカウント数、8バイトのビッグエンディアン。
2. 各アカウントについて、32バイトのアドレスに続けてフラグバイト1つ（`1`は署名者、`2`は書き込み可能、`3`は両方）。
3. 命令データの長さ、8バイトのビッグエンディアン。
4. 命令データ。

署名者としてマークできるのは、呼び出し元コントラクト自身のSVMアドレスだけです。データの後ろにバイトが続くペイロードは拒否されます。テストネット（2026年12月21日）で、Systemプログラムに送った2つの不正な形式のペイロード（`0x00`、およびアカウント数ゼロの後に不正な長さが続くもの）は、`svm error 15: invalid instruction data`で拒否されました。このセレクターによるSVM呼び出しの成功は、このページのために実行していません。コードを持たないアカウントに必要なウィンドウと、旧セレクターで成功したトランザクションについては、[EVMからSVMへ](/developer-guide/cross-vm-interoperability#evm-to-svm)を参照してください。

## 呼び出せる相手 {#allowlist}

すべてのコントラクトがすべてのコントラクトを呼び出せるわけではありません。プリコンパイルが到達できるのは、ガバナンスがブリッジ許可リストに載せたターゲットだけです。ライブで読み取れます:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

2026年12月21日、テストネットのリストには8つのQoreChain Nativeコントラクト（`cosmwasm:qor1...`）とSystemプログラム（`svm:11111111111111111111111111111111`）がありました。リストにないターゲットは拒否されます。メインネットでは、アップグレード時点でリストは空です。

## 添付する価値 {#value}

通常の呼び出しは資金を運びません。テストネットではv3.3.0から、QoreChain Nativeターゲットへの呼び出しとともに送られたQORが、その呼び出しの資金になります（整数の`uqor`のみ。`MsgCrossVMCall`メッセージ経路は`--funds`を取ります。[クロスVM相互運用](/developer-guide/cross-vm-interoperability)を参照）。以下の例は何も送らず、このページのために価値を伴う呼び出しは実行していません。

## 結果 {#result}

プリコンパイルは、ターゲットの返答を`abi.encode(bytes)`として返します。そのためSolidityのインターフェースは`returns (bytes memory)`と宣言し、コンパイラがデコードします。QoreChain Nativeターゲットの場合、そのバイト列はコントラクトのレスポンスの`data`フィールドです。以下で使うターゲットはJSONレコードで答え、コントラクトがそれを保存し、スクリプトがデコードしました:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender`は呼び出し元のコントラクトで、`qor1...`アドレスとして表示されます。拒否または失敗した呼び出しは`Error(string)`の理由付きでリバートし、EVMトランザクションのどこかでリバートが起きれば、相手側が行ったことも取り消されます。

## 同期呼び出しとキュー呼び出し {#queued}

プリコンパイル経路は同期かつアトミックです。すべてが自分のトランザクション内で起こります。`MsgCrossVMCall`メッセージと`async`フラグによる呼び出しは別の経路を取ります。キューに入れられ、後のブロックで実行されるため、アトミックではなく、同じトランザクション内で呼び返すこともできません。その上限は、メッセージペイロードが最大65,536バイト（`max_message_size`）、タイムアウトが100ブロック（`queue_timeout_blocks`）で、その後は未処理のメッセージがタイムアウトとしてマークされます。どちらも`GET /qorechain/crossvm/v1/params`から読み取れます。[メッセージのライフサイクル](/developer-guide/cross-vm-interoperability#message-lifecycle)を参照してください。

## サンプルコントラクト {#contract}

このコントラクトは、QoreChain Nativeコントラクトにメモを記録します。呼び出しの前に、ロックを設定し、状態を更新します。Solidity 0.8.24（Foundryの`forge build`、2026年12月21日）でコンパイルされ、テストネットにデプロイして呼び出しました。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

ターゲットは、テストネット上の`qday-receipts`コントラクトで、その実行メッセージは`{"record":{"note":"..."}}`（1〜140文字）です。これはEVMへ呼び返さないため、この実行が示すのは呼び出しと結果であって、コールバックそのものではありません。コールバックには、EVMを呼び出すターゲットが必要です。許可リストにあるコントラクトにそのようなものはなく、テストネットではコードのアップロードはガバナンス限定のため、完全なコールバックの往復は、このページのために<strong>テストしていません</strong>。

## テストネットで実行する {#run}

EVMレーンがトランザクションを受け付けるのは、登録済みのポスト量子鍵と開いているEVMウィンドウを持つアカウントからだけです。まず[ポスト量子鍵の登録と証明](/developer-guide/key-registration)と[EVMウィンドウ](/developer-guide/evm-development#evm-window)に従ってください。このテストでは、`qorechaind tx pqc open-evm-window 7200 30 100qor`でウィンドウを開きました。数QORを持つ使い捨ての鍵を使ってください。テストネットのQORに価値はありません。EVMチェーンIDは`9800`、RPCは`https://evm-testnet.qore.host`です。

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

ethers.jsでは、ブリッジ呼び出し自体のコールデータはシグネチャから組み立てます:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### テストネットで起きたこと（2026年12月21日） {#evidence}

| ステップ | 結果 |
| --- | --- |
| デプロイ | コントラクト`0x0a41ffd9645f9efd4e0e12af9742cd66accca375`、トランザクション`0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`、高さ12,210,446、使用ガス698,768 |
| `record` | トランザクション`0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`、高さ12,210,466、ステータスは成功。`calls()`は1を返し、`lastResult()`には上に示したJSONレコードが入っていた |
| `record`の`eth_estimateGas` | 1,012,798ガス |
| `targetVM` 129での旧セレクター | `unsupported target VM type 129`で拒否 |

## ガスリミットの設定 {#gas}

クロスVM呼び出しは、トランザクションの中で2つ目のVMを実行するため、実測してください:

1. 同じ引数で`eth_estimateGas`（`cast estimate`）を呼びます。
2. ガスリミットを、見積もりに余裕を加えた値に設定します。上の例では、見積もり1,012,798に対して1,250,000で送信しており、約23%の上乗せです。
3. トランザクションのガス上限以下にとどめます。v3.3.0からは<strong>16,777,216</strong>です（[ガスの上限](/developer-guide/evm-development#gas-limits)を参照）。
4. 手数料のルールを忘れないでください。手数料は、使用ガスと、設定したガスリミットの半分のうち大きい方に対して課されます。上の`record`トランザクションは、リミット1,250,000で、使用ガス625,000と報告されており、これはちょうどリミットの半分です。高すぎるリミットは、その半分の分だけコストになります。

## 制限事項 {#limits}

* メインネット: アップグレード時点でプリコンパイルは有効ではなく、許可リストは空です。ガバナンスが開放するまで、このページの内容はメインネットでは何も動作しません。
* ターゲットは許可リストに載っていなければならず、どれを載せるかはガバナンスが決めます。
* 完全なコールバックの往復、価値を添付した呼び出し、コールバックセレクターによるSVM呼び出しの成功は、このページのために実行していません。
* `eth_estimateGas`はシミュレーションです。次のブロックの状態に依存する呼び出しは、実行時により多くのガスを使うことがあります。
