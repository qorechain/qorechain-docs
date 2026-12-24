---
slug: /introduction/whats-new-v330
title: v3.3.0 の新機能
sidebar_label: v3.3.0 の新機能
---

# v3.3.0 の新機能

リリース v3.3.0 により、ポスト量子保護がネットワークに入るすべてのもの、すなわちアカウント、ブロック、ノード接続、IBC リレー、ブリッジ入金に及びます。さらに、Quantum Vault、Solana 互換レーン、QoreChain Bridge、USDT でのガス支払いが加わります。メインネット `qorechain-vladi` は2026年12月22日にブロック高 4,881,500 で v3.2.10 から v3.3.0 に移行しました（ガバナンス提案 22）。テストネット `qorechain-diana` は 2026年12月8日から v3.3.0 を実行しています。

残高、アドレス、デノミネーション（`uqor`、小数点以下 6 桁）、チェーン ID は変わらず、移行されるものもありません。

:::note 2 つの機能グループ
<strong>アップグレード時にメインネットで稼働する機能:</strong> [最初の表](#live-on-mainnet)の項目です。<strong>v3.3.0 に組み込み済みで、ガバナンスを通じて段階的にメインネットで開放される機能:</strong> [2 番目の表](#governance-opens)の項目です。これらはテストネットで稼働しており、メインネットではアップグレード以降、閉じています。以下にリンクした各ページに、その機能がどのネットワークで稼働しているかが記載されています。
:::

## アップグレード時にメインネットで稼働する機能 {#live-on-mainnet}

| 変更 | あなたにとっての意味 | 参照 |
| --- | --- | --- |
| 所有証明 | 新しいポスト量子鍵の登録（`register-key-v2`）には、登録者がその鍵を保持していることの証明を付ける必要があります。従来の `register-key` は拒否されます。すでに登録済みの鍵は引き続き使えます。 | [鍵の登録](/developer-guide/key-registration) |
| 例外なしのハイブリッド署名 | Cosmos レーンのすべてのトランザクションに ML-DSA-87 と secp256k1 の署名が付きます。鍵を持たないアカウントが送信できるのは、その鍵登録のみです。 | [ポスト量子署名](/developer-guide/post-quantum-signing) |
| ポスト量子コンセンサス | バリデータはアップグレード後に ML-DSA コンセンサス鍵を登録します。ハイブリッドのブロック署名は、早くてもアップグレードの 43,200 ブロック後に開始され、かつ、ボンドされたすべてのバリデータが鍵を持っている場合に限られます。パートナーや IBC から見えるブロックヘッダーの形式は変わりません。メインネットのアクティベーション高さは 4,924,700（2026年12月24日）です。 | [ノード運用者](/developer-guide/node-operators-v330) |
| ハイブリッドのノード接続 | v3.3.0 のノードは X25519 と ML-KEM-768、および ML-DSA-65 の ID で接続します。 | [ノード運用者](/developer-guide/node-operators-v330) |
| ML-KEM 鍵レジストリ | アカウントは 1 つの公開暗号化鍵を公開でき、他者がそのアカウント宛てにデータを暗号化できます。マルチシグアカウントも 1 つ保持できます。 | [ML-KEM 鍵](/developer-guide/kem-keys) |
| EVM ガス上限 | 1 つのトランザクションが使えるガスは最大 16,777,216 です（従来は 30,000,000）。 | [EVM 開発](/developer-guide/evm-development) |
| クロス VM コールバック | コントラクトは `executeCrossVMCallWithCallback` で VM をまたいで呼び出します。 | [コールバック付きクロス VM 呼び出し](/developer-guide/cross-vm-callback) |
| 読める形の承認 | リンクされたウォレット鍵は、生のダイジェストではなく、読めるテキストまたは EIP-712 データに署名します。アブストラクトアカウントは当面メインネットでは無効のままです。 | [リンクされた鍵](/developer-guide/linked-key-signing) |
| 検索の上限 | `tx_search` と `block_search` は、100,000 件を超える結果に一致するクエリを拒否します。ブロック高の範囲で検索してください。 | [ノード運用者](/developer-guide/node-operators-v330#rpc-search) |
| 有効な静的 EVM プリコンパイルなし | メインネットでは、アップグレード時に静的プリコンパイルはいずれも有効ではありません。それぞれ、後のガバナンス提案によってのみ開放されます。 | [EVM プリコンパイル](/developer-guide/evm-precompiles) |

## v3.3.0 に組み込み済みで、ガバナンスを通じて段階的にメインネットで開放される機能 {#governance-opens}

これらの機能は v3.3.0 のバイナリに含まれており、現在テストネットで稼働しています。メインネットでは閉じた状態で始まり、個別のガバナンス投票によってのみ開放されます。アップグレード時点で、ここにあるものはメインネットのユーザーには開放されていません。

| 機能 | ひとことで | 参照 |
| --- | --- | --- |
| Quantum Vault | 引き出しに遅延がかかる金庫。第 2 のポスト量子ファミリーのオフライン復旧鍵と、即時凍結を備えます。 | [Quantum Vault](/user-guide/quantum-vault)、[CLI ガイド](/developer-guide/quantum-vault-cli) |
| Solana 互換レーン（SVM） | QoreChain 上で Solana のプログラムとウォレットを利用でき、EVM、SVM、QoreChain Native の間でクロス VM 呼び出しができます。 | [v3.3.0 の SVM](/developer-guide/svm-v330) |
| QCB ブリッジ | Ethereum、Base、BNB Chain、Solana 向けの QoreChain 独自のライトクライアントで検証されるブリッジ。まず入金方向のみで、出金方向とラップ QOR は外部監査の後になります。 | [QCB ブリッジ](/developer-guide/qcb-bridge) |
| QORel による IBC | QoreChain のリレーヤーはハイブリッドトランザクションに署名します。ガバナンスが委員会を設定すれば、その委員会がパートナーのヘッダーを証明できます。 | [QORel](/qorel/overview) |
| USDT ガス | USDT で手数料を支払う仕組みは導入済みで、オフです。 | [USDT でガスを支払う](/developer-guide/usdt-gas) |

## ウォレットとツール

- <strong>QoreX 1.2.9</strong> は、古い鍵を一度だけ自動で証明し、リンクされた鍵に読める形の承認を表示し、ML-KEM 鍵のウィンドウを追加します。[ML-KEM 鍵](/developer-guide/kem-keys#qorex)を参照してください。
- <strong>SDK:</strong> TypeScript、Python、Go、Rust 向けの [SDK 0.17.1](/sdk/install#whats-new-0171)（Java は 0.16.1。0.16.2、0.17.0、0.17.1 は2027年1月1日より後に公開されます。v3.3.0 のクライアントサポートは [0.16.2](/sdk/install#whats-new-0160) で提供されました）、`@qorechain/wallet-adapter` 0.6.4、`@qorechain/chain-bridge` 0.2.5、`@qorechain/pqc` 0.2.6、QoreSign 0.3.2、QoreSeal 0.2.2。

## アップグレード当日

ノード運用者と取引所は[v3.3.0 でのノード運用](/developer-guide/node-operators-v330)に従ってください。ユーザーと開発者は[メインネットの v3.3.0 へのアップグレード](/developer-guide/upgrade-v330)を参照してください。切り替え中は、ブロックが生成されない短い停止があります。ブロックが再開するまで RPC、REST、EVM のエンドポイントは停止するかエラーを返すため、サービス側は失敗として扱ったりトランザクションを二重送信したりせず、待ってから再試行してください。
