---
slug: /rollups/why
title: なぜ QoreChain RDK なのか
sidebar_label: なぜ QoreChain RDK なのか
sidebar_position: 2
---

# なぜ QoreChain RDK なのか

ほとんどのロールアップ開発キットは同じテーマのバリエーションにすぎません。つまり、ベースレイヤーに決済（セトルメント）するアプリチェーンの立ち上げを支援するものです。QoreChain RDK もそれを行いますが、さらに QoreChain 固有の 3 つの機能を追加します。これらはツーリングではなく、QoreChain の Layer 1 を軸に構築されています。

- **ポスト量子（post-quantum）** の決済レイヤー、
- オンチェーン AI/RL アドバイザリープリミティブ（QCAI）、
- **トリプル VM** ランタイム。クロス VM 呼び出しは[一部の方向](/developer-guide/cross-vm-interoperability#who-can-call-what)にあります（テストネットのみ。メインネットではありません）。

:::caution 初期段階: ステータス列をお読みください
メインネットではまだロールアップは作成されていません。テストネットにはロールアップがあります（2026年12月11日確認）。下の表は、現時点で動作するものを示しています。リリース済みの 0.6.x クライアントが変更した点と、残る制限は [RDK 0.8.0：変更点と制限](/rollups/deploying-a-rollup#rdk-050-limits) にまとめてあります。汎用的な optimistic/zk ロールアップだけが必要なら、どのキットでも構いません。ここで説明する機能は、RDK が TypeScript、Python、Go、Rust、Java で上乗せするものです。
:::

| 機能 | ステータス | 依存するもの |
| --- | --- | --- |
| **決済レシート** | 🟡 初期段階 | アンカーは Main Chain のポスト量子方式である ML-DSA-87 で署名されます。アンカーはテストネットに存在しますが、メインネットにはありません。このページのために、現行の検証器をそれらに対して実行することはしていません |
| **QCAI Rollup Copilot** | 🟡 公開エンドポイントではまだ利用不可 | 現在、公開エンドポイントが公開していないオンチェーン AI/RL アドバイザリーサービス |
| **マルチ VM のクロス VM 呼び出し** | 🟡 メインネットでは利用不可 | メインネットでは有効化されておらずテストネットでは許可リスト付きで有効なクロス VM プリコンパイルがあり（0.6.0 以降のエンコーダーはチェーンのレイアウトと一致します）、QoreChain Native のアップロードは閉じられています |

---

## 1. 決済レシート

> 🟡 **QoreChain のポスト量子ベースレイヤー上に構築された設計。** 決済アンカーは、Main Chain と同じ方式である ML-DSA-87（Dilithium-5、FIPS-204）で署名されます。初期段階: メインネットには、アンカーは存在しません。

ロールアップの作成者が決済バッチをアンカーすると、そのアンカーはオンチェーンに登録されたポスト量子鍵で署名されます。RDK はそのアンカーを **ポータブルなレシート** としてパッケージ化でき、検証者は QoreChain ノードから該当する主張を読み直して、ロールアップ、バッチ、アンカー、作成者の鍵のすべてがチェーンの保持する内容と一致することを確認します。

```ts
import { createRdkClient, buildSettlementReceipt, verifySettlementReceipt } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const receipt = await buildSettlementReceipt(rdk, "my-rollup", 42);
const result = await verifySettlementReceipt(receipt, { client: rdk });
console.log(result.valid);
```

`verifySettlementReceipt` はチェーンに対して検証を行い、`client` なしでは `valid` と報告することを拒否します。0.5.0 では、そのチェーン検証は稼働中のネットワークに対して完了できませんでした（本物のレシートを有効と報告する代わりに、フェイルクローズで失敗していました）。0.6.0 でこれは修正され、0.6.1（およびそれ以降のすべてのリリース）ではレシートのすべてのフィールドを比較しますが、このページのために、どちらも稼働中のアンカーに対しては実行していません。レシートが何を証明し、何を証明しないのか、また正確な制限については、[決済レシート](/rollups/settlement-receipts) を参照してください。

---

## 2. QCAI Rollup Copilot

> 🟡 **公開エンドポイントではまだ利用できません。**

Copilot は、ネットワークのアドバイザリーサービス（手数料ポリシーエージェント、推奨、不正調査）を、1 つのロールアップ向けに読み取り専用で平易な言葉による単一のビューへ集約することを目的としています。ベストエフォートで動作し、サービスに到達できない場合は、失敗する代わりに警告へ縮退します。これらのサービスは現在、公開エンドポイントでは公開されていないため、すべてのセクションが警告として返されます。

```ts
import { createRdkClient, getRollupAdvice } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const advice = await getRollupAdvice(rdk, "my-rollup");
console.log(advice.warnings); // services that could not be reached
```

CLI から: `qorollup advise my-rollup`。詳細は [QCAI Copilot](/rollups/qcai-copilot) を参照してください。

---

## 3. マルチ VM のクロス VM 呼び出し

> 🟡 **メインネットではまだ利用できません** — そこではプリコンパイルは有効化されておらず、QoreChain Native のアップロードは閉じられています。テストネットではプリコンパイルは許可リスト付きで有効です（2026年11月7日に `eth_call` でテスト）。[マルチ VM](/rollups/multi-vm) を参照してください。

RDK には、EVM（Solidity）コントラクトから **QoreChain Native** コントラクトへの呼び出しを、`0x…0901` の固定プリコンパイル経由でエンコードするヘルパーが含まれています。このプリコンパイルは、メインネットでは **有効ではなく**、**テストネットでは有効**です（レビュー済みコントラクトの許可リスト付き。2026年11月7日にテスト）（[EVM プリコンパイル: ネットワークの状況](/developer-guide/evm-precompiles#network-status) を参照）。`0x…0901` に対する `eth_getCode` は `0x` を返し（プリコンパイルにはバイトコードがありません）、そこへのコントラクト呼び出しはメインネットでは何の効果もなく成功します。テストネットでは、許可リストにあるターゲットはそのコントラクトに到達し、それ以外は「is not allowlisted」で拒否されます。

ヘルパー `encodeCrossVmCalldata`(0.6.0 以降)は、ノードがデコードするレイアウトである `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` 用のコールデータを作成します（0.5.0 以前は、セレクターの異なる 2 引数の形式をエンコードしており、プリコンパイルに届くことは決してあり得ませんでした）。同じ呼び出しは自分でエンコードすることもできます（ここでは viem を使用。`targetVM` の 1 は QoreChain Native で、このツールが対象とするターゲットです）。

```ts
import { encodeFunctionData, parseAbi, toHex } from "viem";

const abi = parseAbi([
  "function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)",
]);

const calldata = encodeFunctionData({
  abi,
  functionName: "executeCrossVMCall",
  args: [
    1,                                                          // 1 = QoreChain Native
    "qor1examplecontract…",                                     // target contract
    toHex(new TextEncoder().encode(JSON.stringify({ increment: {} }))), // its execute message
  ],
});

// Send an EVM transaction:  to = 0x0000000000000000000000000000000000000901,  data = calldata
```

あるいは、ロールアップ上の Solidity から直接:

```solidity
address constant CROSS_VM_PRECOMPILE = 0x0000000000000000000000000000000000000901;

function callCosmWasm(string calldata contractAddr, bytes calldata msg_)
    external returns (bytes memory)
{
    bytes memory data =
        abi.encodeWithSignature("executeCrossVMCall(uint8,string,bytes)", uint8(1), contractAddr, msg_);
    (bool ok, bytes memory ret) = CROSS_VM_PRECOMPILE.call(data);
    require(ok, "cross-VM call failed");
    return ret;
}
```

メインネットでは `ok` だけでは何も証明されません。プリコンパイルが有効でない場所では、呼び出しは空のデータとともに成功を返し、何も実行しないため、ターゲットコントラクトへの効果を確認してください。

スターターは `npm create qorechain-rollup my-app -- --template multivm-rollup` でスキャフォールドできます。（このテンプレートが対象とするのは EVM から QoreChain Native のみです。SVM への呼び出しやその他すべての方向については、[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照してください。）

---

## その他の期待どおりの機能

これらの機能に加えて、RDK は標準装備も一通り揃えています。共有ゴールデンベクターで検証済みの 5 つの公開済み言語クライアント、5 つのプリセットプロファイルと完全な互換性マトリクス、決済バッチとライフサイクルの管理、ネイティブなデータ可用性ストレージ（そのステータス注記を参照）、optimistic ロールアップ向けの **watchtower** 自動チャレンジャー、そして `qorollup` オペレーター CLI です。

## 次のステップ

- [ロールアップのデプロイ](/rollups/deploying-a-rollup) — 言語ごとのインストール手順と、テストネット上のロールアップに至る CLI の手順。
- [決済レシート](/rollups/settlement-receipts) ·
  [QCAI Copilot](/rollups/qcai-copilot) ·
  [マルチ VM](/rollups/multi-vm) ·
  [Watchtower](/rollups/watchtower) — 詳細解説。
