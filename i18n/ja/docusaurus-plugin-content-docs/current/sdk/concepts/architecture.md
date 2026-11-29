---
slug: /sdk/concepts/architecture
title: アーキテクチャと概念
sidebar_label: アーキテクチャ
sidebar_position: 1
---

# アーキテクチャと概念

QoreChain は、3 つのスマートコントラクト仮想マシンを並行して実行する単一のレイヤー 1 チェーンであり、アカウントとトークンを共有します。

## トリプル VM モデル

| VM | コントラクト | SDK でのクライアント面 |
| --- | --- | --- |
| **QoreChain Native** | Rust/Wasm コントラクト（CosmWasm ランタイム） | `@qorechain/sdk` の `client.cosmwasm()` および `queryContractSmart` / `execute` ヘルパー |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm`（viem アダプター） |
| **SVM** | Solana プログラム | `@qorechain/svm`（`@solana/web3.js` アダプター） |

ネイティブ（Cosmos）レイヤーは、銀行送金、ステーキング、ガバナンス、そしてランタイム間でメッセージをルーティングする `x/crossvm` モジュールを処理します。

## 読み取り面

SDK は、いくつかのエンドポイントを通じてノードと通信します。

- **Cosmos REST (LCD)** — 銀行残高、アカウント情報、モジュールクエリ。
- **コンセンサス RPC** — ネイティブトランザクションの署名/ブロードキャスト、および QoreChain Native 読み取りクライアントに使用されます。
- **EVM JSON-RPC** — 公開エンドポイント上の標準的な `eth_*`、`net_*`、`web3_*`、`txpool_*` 呼び出し。QoreChain の `qor_*` 名前空間は、公開メインネットエンドポイントでは提供されておらず、テストネットは v3.2.9 から名前空間全体を提供します（それ以前は `qor_getKEMKey` のみを提供していました。下記参照）。EVM プリコンパイル `pqcVerify`（`0x0A01`）と `pqcKeyStatus`（`0x0A02`）はテストネットでのみ有効で、メインネットで有効なものはありません（有効化にはガバナンスの決定が必要で、日付は未定です）。[EVM プリコンパイル](/developer-guide/evm-precompiles#network-status)を参照してください。
- **SVM JSON-RPC** — SVM ランタイム向けの Solana 互換 RPC。読み取りは公開エンドポイントで動作します。SVM レーンはメインネットでは閉鎖され、テストネットでは開放されています（[テストネットの SVM](/developer-guide/svm-testnet-v329)を参照）。

これを有効にしているノードでは、`qor_*` JSON-RPC 名前空間が、トークノミクス、PQC 鍵ステータス、ハイブリッド署名モード、クロス VM メッセージ、ネットワーク統計など、QoreChain 固有の読み取りを公開します。TypeScript では、これらは `client.qor`（`QorClient`）上の型付きメソッドです。同じ面が Python、Go、Rust の SDK にも存在します。公開エンドポイントに対しては、代わりに REST ルートを使用してください（例: PQC 鍵ステータスには `GET /qorechain/pqc/v1/account/{address}`、バーン統計には `GET /qorechain/burn/v1/stats`）。

> **公開エンドポイントではテストネットのみ:** 2026 年 11 月 29 日、公開テストネットの EVM エンドポイントは `qor_` 名前空間を提供し、公開メインネットの EVM エンドポイントは `-32601`（メソッドが見つかりません）を返しました。[`qor_` 名前空間](/api-reference/json-rpc-qor_-namespace) を参照してください。

## トークンと通貨単位

- 表示トークン: **QOR**。
- 基本通貨単位: **uqor**、QOR あたり **10^6** 基本単位。

金額の計算は常に基本単位で行ってください。SDK は正確な変換を提供するため、浮動小数点で精度を失うことはありません。

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> 注: EVM ランタイムは QOR を 18 桁の小数で表現します（EVM の慣習）。これは Cosmos の `uqor` の 10^6 の基数とは異なります。`@qorechain/evm` クライアントは表示にデフォルトで 18 桁の小数を使用します。対象のネットワークの値を確認してください。

## アドレス

同じ鍵素材は、3 つのアドレス形式で表現できます。

- **native** — `qor` プレフィックスを持つ bech32（`qor1…`）、バリデーターは `qorvaloper` を使用します。
- **EVM** — `0x…`、EIP-55 チェックサム付き。
- **SVM** — ed25519 公開鍵の base58。

導出パスについては [アカウントと PQC 署名](/sdk/concepts/accounts-pqc) を参照してください。

## クロス VM

QoreChain の `x/crossvm` モジュールは、ある VM 上の呼び出し元が別の VM 上のコードを実行できるようにします。対応するのは一部の方向のみで、テストネットのみです。[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照してください。EVM からの呼び出しは、**クロス VM ブリッジプリコンパイル**（`@qorechain/evm`。テストネットでは許可リスト付きで有効、メインネットでは有効ではありません）を通じてオンチェーンで実行され、SDK は型付きの REST 読み取りヘルパー
（`getCrossVmMessage`、`getPendingCrossVmMessages`、`getCrossVmParams`）に加え、メッセージの状態を追跡する `client.qor.getCrossVmMessage(...)` を提供します。公開メインネットの EVM エンドポイントは、`client.qor` の背後にある `qor_` 呼び出しを提供していません。`connectQueryClients(rpc).crossvm` はコンセンサス RPC 経由でメッセージを読み取ります。[クロス VM ガイド](/sdk/guides/cross-vm) を参照してください。
