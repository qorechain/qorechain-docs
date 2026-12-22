---
slug: /rollups/overview
title: ロールアップ概要
sidebar_label: 概要
sidebar_position: 1
---

# ロールアップ概要

QoreChain の **Rollup Development Kit (RDK)** は、クライアントライブラリ（TypeScript、Python、Go、Rust、Java）、オペレーター向けコマンドラインツール、スターターテンプレートからなるセットで、オンチェーンの `x/rdk` モジュールを通じて QoreChain 上で決済されるアプリケーション固有のロールアップを構築するためのものです。これを使うと、ロールアップの設定、トランザクションの構築と署名、状態の読み取り、チャレンジウィンドウの追跡、決済レシートの発行と検証、クロス VM 呼び出しと出金証明の組み立てができます。各ロールアップは独自のブロックタイム、仮想マシン、手数料モデル、シーケンシングを持つ独立した実行環境でありながら、QoreChain のセキュリティ、ポスト量子暗号、データ可用性を継承します。このページは、ロールアップを起動または運用したい開発者、そして RDK が自分のアプリケーションに合うかどうかを検討している方向けです。

:::caution 初期段階の機能
RDK は両方のネットワークにデプロイされています。**メインネットではまだロールアップは作成されていません。** テストネットにはロールアップがあり、2026年12月11日時点で 30 件が一覧に表示され、そのうち 27 件がアクティブで、ファイナライズされたバッチを持つ SNARK ロールアップも含まれます。**ZK 決済（`defi` プロファイル、`defi-rollup` テンプレート、すべての `zk` ロールアップ）は本番利用の準備ができていません:** STARK の鍵とバッチは v3.2.8 以降拒否され、テンプレートのデモ回路はチェーンの証明チェックを通過しません（[ZK / STARK と出金](/rollups/zk-stark-withdrawals)を参照）。より実績のある選択肢は `optimistic` 決済（`qledger-v1`）です。

メインネット（**`qorechain-vladi`**、EVM チェーン ID **9801**。2026年6月7日に初回ローンチ。現行チェーンの最初のブロックは 2026年6月29日）は、2026年12月22日からチェーンバージョン **v3.3.0** で稼働しています（高さ 4,881,500 でガバナンス提案 22 により適用。v3.2.10 は 2026年12月9日に高さ 4,653,500 で緊急（expedited）提案 21 により適用。v3.2.9 は 2026年11月26日に高さ 4,420,000 で提案 18 により適用済み。v3.2.8 は 2026年11月18日に高さ 4,273,000 で提案 17 により、v3.2.7 は 2026年11月12日に高さ 4,164,600 で提案 16 により、v3.2.6 は 2026年11月4日に高さ 4,020,000 で提案 15 により、v3.2.5 は 2026年10月29日に高さ 3,906,833 で提案 14 により、v3.2.4 は 2026年10月23日に高さ 3,742,566 で提案 13 により適用）。テストネット（**`qorechain-diana`**、EVM チェーン ID **9800**）は 2026年12月8日から **v3.3.0** で稼働しています（高さ 11,529,500。v3.2.10 は 11月24日に高さ 10,654,800 で、v3.2.9 は 11月20日に、v3.2.8 は 11月12日に到達。v3.2.4 は 2026年10月19日、v3.2.5 は 10月26日、v3.2.6 は 10月27日、v3.2.7 は 11月6日に到達）。v3.2.5 がロールアップに与える変更は[チェーン v3.2.5 の挙動](#v325)に、v3.2.8 の変更は[v3.2.8 の RDK](/rollups/rdk-v328)にまとめており、どちらも両方のネットワークに適用されます。v3.2.3 と v3.2.4 の間で挙動が変わった箇所では、このセクションでどちらのリリースが適用されるかを示します。すべてのデプロイはまずテストネットで検証し、各ページのステータスに関する注記を読んでください。いくつかの機能（ZK 決済、Celestia データ可用性、QCAI Copilot、メインネットでのクロス VM 呼び出し、決済レシート）は、現時点では本番利用の準備ができていないか、エンドツーエンドで利用できません。
:::

## 革新点 {#innovations}

* **ポスト量子決済レシート。** バッチの状態アンカーは、ロールアップ作成者の登録済み鍵によって ML-DSA-87 で署名されます。`verifySettlementReceipt` は、レシートのすべてのフィールド（ロールアップ、レイヤー、バッチルート、そしてアンカー: 状態ルート、レイヤーの高さ、メインチェーンの高さ、アンカー時刻、バリデータセットのハッシュ、トランザクション数、証明、署名）をチェーンから読み直します。検証鍵はチェーンから取得され、レシートからは決して取得されません。レシートは、クエリするネットワークを指定していなければなりません。未知のレシートバージョンや ML-DSA-87 以外のアルゴリズムは、読み取りの前に拒否されます。署名のみのチェックが有効と報告されることはありません。アンカーのメッセージには、チェーン v3.2.2 の高さより下で使われる第一の形式と、それ以降で使われる（チェーン ID も束縛する）第二の形式があり、どちらを使うかはアンカーの高さによって決まります。[決済レシート](/rollups/settlement-receipts)を参照してください。
* **2 種類の鍵導出によるハイブリッド署名。** トランザクションは secp256k1 と ML-DSA-87 で署名されます。ポスト量子鍵は、ニーモニックから正規の方法（`qorechain:pqc:v1|`、アドレス、ニーモニックに対する SHAKE-256）とレガシーな方法の両方で導出され、クライアントはチェーンがそのアカウントに登録している鍵を使用します。Python、Go、Rust、Java のクライアントは 0.8.0 から、CLI は 0.7.1 からハイブリッド署名を行います。それ以前は TypeScript クライアントだけが対応していました。
* **正規のトランジションルート。** `batchTransitionRoot` は、チェーンがオプティミスティックバッチを判定する際の正確な状態ルートを計算します（メインネットが現在適用している形式は、前の状態ルート、データハッシュ、トランザクション数に対する SHAKE-256 コミットメントです。`transitionRootVersionFor` は接続先ネットワークが適用する形式を選択します）。`fraudProof` はそこから 64 バイトの証明を構築します。どちらも、チェーン自身のコードが生成したベクターに対してテストされています。
* **チェーンが構築するとおりに構築される出金証明。** `withdrawalsTree`（0.7.0、5 言語すべて）は、バッチの出金ルートとすべての証明をチェーンとまったく同じように構築します。リーフの位置は出金インデックスで、ノードは SHAKE-256 でハッシュされ、チェーン v3.2.5 のバッチはチェーン ID も含む第二の形式のリーフを使います。チェーン自身のコードが生成したベクターに対してテストされており、そのベクターのすべての証明がチェーンの検証器に受理されています。`qorollup withdraw` は、その結果がバッチのオンチェーンの `withdrawals_root` と一致しない場合、手数料を支払う前に拒否します。
* **チェーンと同一のチャレンジウィンドウ。** `batchChallengeWindow` は、チェーンと同じ方法でバッチのウィンドウを計算し（時間ベース: ブロックタイムが提出時刻にウィンドウを加えた値を下回る間は開いています。古いバッチでは、提出高さからのブロック数でウィンドウを 6 で割った値）、ローカルの時計ではなく RPC `/status` から読み取ったチェーンの先頭に対して判定します。[ウォッチタワー](/rollups/watchtower)とヘルスモニターがこれを使用します。0.7.0 以降、`getRollupHealth` は、チェーンの順序どおりのファイナリティ（v3.2.5、両ネットワーク、[チェーン v3.2.5 の挙動](#v325)を参照）がバッチを保留している場合に `heldBackBy` も報告し、`qorollup watchtower --canonical` は、チャレンジが成功するバッチを報告します。
* **手数料を支払う前のチェック。** キットは、`^[a-z0-9][a-z0-9._-]{2,63}$` に合致しないロールアップ ID、`uqor` 以外の出金、金額がゼロの出金、32 バイトの 64 階層を超える証明を持つ出金、無効な bech32 アドレスを指定する出金、空でも正確に 32 バイトでもない出金ルート、チェーンが拒否するロールアップの停止（v3.2.5 以降）を拒否します。また、ロールアップを読み取れる場合は、データ可用性が `native` または `both` のロールアップでデータハッシュを指定するバッチも拒否します。これらはいずれも、そのままでは手数料が消費された後にチェーンによって拒否されます。
* **クロス VM のコールデータとライブチェック。** `encodeCrossVmCalldata` は `executeCrossVMCall(uint8,string,bytes)`（セレクタ `0x3c11078c`、プリコンパイル `0x...0901`）のコールデータを構築し、`isCrossVmPrecompileActive` はそのプリコンパイルがネットワーク上で有効かどうかを読み取ります。0.7.0 以降、`getCrossVmParams`、`crossVmTargetReady`、`decodeCrossVmResult`、`decodeRevertReason` が、チェーン v3.2.5 の許可リストと応答形式（両ネットワーク）に対応します。[マルチ VM](/rollups/multi-vm)を参照してください。
* **5 つの言語に共通する 1 組のテストベクター。** TypeScript、Python、Go、Rust、Java のパッケージは、同じゴールデンフィクスチャに対してチェックされています（Go パッケージには 100 件、Rust には 77 件、Java には 75 件のユニットテストがあります）。

## 使い方 {#how-to-use}

読み取りには鍵も資金も不要です。以下のスニペットは、公開テストネット（`qorechain-diana`）の稼働中の `rdk` モジュールパラメータとロールアップ一覧を読み取るもので、2026年10月27日に公開済みパッケージから実行しました（これらの実行は 0.7.0 を使用しました。現在のバージョンは 0.10.0 です。0.8.0 は Python、Go、Rust、Java のクライアントにハイブリッド署名を追加しましたが、ここに示した読み取り呼び出しは変わりません。ただし、スニペットは 0.8.0 以降では再実行していません）。いずれもテストネットのパラメータ（ロールアップ最大数 200、最小ステーク 10,000 QOR、作成時バーン率 0.01、デフォルトのチャレンジウィンドウ 3,600 秒、DA ブロブの最大サイズ 2,097,152 バイト、ブロブ保持期間 432,000 ブロック、1 ブロックあたり最大 10 バッチ）と `0 rollups` を出力しました。

### TypeScript（検証済み）

```bash
npm install @qorechain/rdk
```

```ts
import { createRdkClient } from "@qorechain/rdk";

// Public testnet (chain id qorechain-diana).
const rdk = createRdkClient({
  network: "testnet",
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// Read the live rdk module parameters and the registered rollups.
const params = await rdk.params();
const rollups = await rdk.rest.listRollups();
console.log(rdk.network.chainId, params, `${rollups.length} rollups`);
```

`mainnet` と `testnet` のプリセットには公開の `qore.host` エンドポイントがすでに組み込まれているため、`createRdkClient({ network: "testnet" })` は `endpoints` フィールドなしでも動作します。上記では、検証したスニペットがそれを渡していたため記載しています。Node 20 以降で実行してください（検証には Node 26 を使用しました）。

### Python（検証済み）

```bash
pip install qorechain-rdk
```

```python
from qorrdk import create_rdk_client

# Public testnet (chain id qorechain-diana).
rdk = create_rdk_client(network="testnet", endpoints={"rest": "https://api-testnet.qore.host"})

# Read the live rdk module parameters and the registered rollups.
params = rdk.params()
rollups = rdk.rest.list_rollups()
print(rdk.network.chain_id, params, f"{len(rollups)} rollups")
```

Python 3.10 以降。`qorechain-rdk` は `qorechain-pqc` に依存し、これが `liboqs-python` を取り込むため `liboqs` ライブラリが必要です。インストールされていないマシンでは、最初のインポート時にビルドされます（git、CMake、C コンパイラが必要です）。新規の仮想環境で Python 3.12 を使って検証しました。

### Go（検証済み）

```bash
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
```

```go
package main

import (
	"context"
	"fmt"

	rdk "github.com/qorechain/qorechain-rdk/packages/go"
)

func main() {
	// Public testnet (chain id qorechain-diana).
	client := rdk.NewRdkClient(rdk.RdkClientOptions{
		Network:   "testnet",
		Endpoints: &rdk.Endpoints{Rest: "https://api-testnet.qore.host"},
	})
	ctx := context.Background()
	// Read the live rdk module parameters and the registered rollups.
	params, err := client.Params(ctx)
	if err != nil {
		panic(err)
	}
	rollups, _ := client.Rest.ListRollups(ctx)
	fmt.Printf("%s %+v %d rollups\n", client.Network.ChainID, params, len(rollups))
}
```

Go 1.26 で検証し、モジュールは Go プロキシから取得しました。

### Rust（検証済み）

```bash
cargo add qorechain-rdk
```

```rust
use qorechain_rdk::client::{RdkClient, RdkClientOptions};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Public testnet (chain id qorechain-diana).
    let rdk = RdkClient::new(RdkClientOptions {
        rest_url: Some("https://api-testnet.qore.host".into()),
        ..Default::default()
    });

    // Read the live rdk module parameters and the registered rollups.
    let params = rdk.params()?;
    let rollups = rdk.rest.list_rollups()?;
    println!("{} {:?} {} rollups", rdk.network.chain_id, params, rollups.len());
    Ok(())
}
```

ライブラリ名は `qorechain_rdk` です。Rust 1.95 で検証し、crates.io に対してビルドしました。

### Java（検証済み）

```kotlin
// build.gradle.kts
implementation("io.github.qorechain:qorechain-rdk:0.9.1")
```

```java
import io.github.qorechain.rdk.client.RdkClient;
import io.github.qorechain.rdk.client.Views.ParamsView;
import io.github.qorechain.rdk.config.Networks;

public class RdkQuickstart {
    public static void main(String[] args) {
        // Public testnet (chain id qorechain-diana).
        RdkClient.Options options = new RdkClient.Options();
        options.network = "testnet";
        options.endpoints = new Networks.Endpoints();
        options.endpoints.rest = "https://api-testnet.qore.host";
        RdkClient rdk = new RdkClient(options);

        // Read the live rdk module parameters and the registered rollups.
        ParamsView params = rdk.params();
        int rollups = rdk.rest.listRollups().size();
        System.out.println(rdk.network.chainId + " maxRollups=" + params.maxRollups
                + " minStakeForRollup=" + params.minStakeForRollup + " " + rollups + " rollups");
    }
}
```

Java 21 以降（0.8.0 から。0.7.1 以前は JDK 17 で動作しました）。JDK 21 と、Maven Central から解決する Gradle 9.6 で検証しました。ファイル名は `RdkQuickstart.java` にする必要があります。Maven Central は 0.7.0、0.7.1、0.8.0 を提供しています（2026年10月31日に確認）。

### コマンドライン（検証済み）

```bash
npm install -g @qorechain/rdk-cli
qorollup --version
qorollup params --network testnet
```

`qorollup --version` はインストールされているバージョンを出力し（テスト実行では `0.7.0`）、`qorollup params --network testnet` は稼働中のモジュールパラメータを出力します。**これは 0.6.2 から動作します。** 0.6.1 以前のリリースは、npm からインストールすると終了コード 0 で何も出力しませんでした。検証では、空のプロジェクトに `@qorechain/rdk-cli@0.7.0` をインストールし、`node_modules/.bin/qorollup` 経由で実行しました。グローバルインストールと `npx` も同じ bin リンクを使用します。Node 20 以降が必要です。

### プロジェクトのスキャフォールド（検証済み）

```bash
npx create-qorechain-rollup my-rollup --template nft-rollup --network testnet --yes
cd my-rollup && npm run doctor
```

テンプレートは `defi-rollup`、`gaming-rollup`、`nft-rollup`、`enterprise-rollup`、`custom-rollup`、`multivm-rollup` です。スキャフォールドされたプロジェクトは `@qorechain/rdk` `^0.10.0` に依存します（0.9.x では `^0.9.0`、0.8.0 では `^0.8.0`、それより前は `^0.7.0`）。0.6.1 のスキャフォルダーで `nft-rollup` をスキャフォールドして生成されたプロジェクトの `npm run doctor` は、テストネットに対して成功しました（REST に到達可能、パラメータを読み取り可能、ネットワークは `qorechain-diana`。Celestia データ可用性と署名者の欠如について警告が出ます）。`defi-rollup` をスキャフォールドして `npm run typecheck` を実行した場合も、2026年10月27日に現行リリースで再び成功しました。**まだ `defi-rollup` を使ってロールアップを起動しないでください**（[制限](#limits)を参照）。ロールアップを作成してバッチを提出するには、[ロールアップのデプロイ](/rollups/deploying-a-rollup)に従ってください。トランザクションには登録済みのポスト量子鍵が必要で、RDK では TypeScript クライアントに `pqcKeypair` を渡す必要があります。

## アクセス方法 {#how-to-access}

**ネットワークとエンドポイント。** RDK は 2 つのネットワークの公開エンドポイントと通信します。`mainnet` と `testnet` のプリセットにはそれらがすでに組み込まれています。

| ネットワーク | チェーン ID | EVM チェーン ID | REST エンドポイント | チェーンバージョン |
| ------- | -------- | ------------ | ------------- | ------------- |
| メインネット | `qorechain-vladi` | 9801 | `https://api.qore.host` | v3.3.0 |
| テストネット | `qorechain-diana` | 9800 | `https://api-testnet.qore.host` | v3.3.0 |

どちらのネットワークも RDK クエリ（`/qorechain/rdk/v1/...`）を REST、gRPC、CLI で提供しているため、`rdk.params()` のような読み取りはどちらに対しても機能します。テストネットは独自のパラメータを持つステージングネットワークです。デフォルトのチャレンジウィンドウはテストネットで 3,600 秒、メインネットで 604,800 秒、存在できるロールアップはテストネットで最大 200、メインネットで 100、マルチレイヤーモジュールが許可するサイドチェーンレイヤーはテストネットで 64、メインネットで 10 です（2026年10月27日に確認）。対象とするネットワークの `GET /qorechain/rdk/v1/params` を読み取ってください。

**ロールアップを作成するための前提条件。**

| 要件 | 詳細 |
| ----------- | ------- |
| **資金のあるアカウント** | ステーク、レイヤーステーク、手数料に十分な QOR を持つアカウント。 |
| **エスクローされるステーク** | ロールアップの作成により、`min_stake_for_rollup`、つまり両ネットワークで **10,000 QOR** がエスクローされます。作成時に**ステークの 1 %（100 QOR）がバーンされ**、残りはエスクローに留まり、ロールアップが停止されたときに返還されます。 |
| **レイヤーステーク** | 作成時には、ロールアップのレイヤーもマルチレイヤーモジュールに登録されます（最小ステーク 1,000 QOR）。レイヤーを登録できない場合でもロールアップは作成されますが、実際のレイヤーを持たないため、そのバッチはアンカーできず、レシートも発行できません。 |
| **登録済みのポスト量子鍵** | アカウントに登録された ML-DSA-87 鍵。従来型の鍵のみで署名されたネイティブレーンのトランザクションは拒否されます。新しいアカウントは、ほかの何よりも先に、専用のトランザクションでポスト量子鍵を登録する必要があります。RDK クライアントはこの登録を代わりに行い、RDK 0.10.0 からは所有証明が付きます（[RDK 0.10.0 と v3.3.0](/rollups/rdk-v330) を参照）。 |
| **手数料** | 手数料の下限はガス 1 単位あたり 0.1 uqor です。ガスリミットと手数料は一緒に設定してください。 |
| **ツール** | CLI とスキャフォールダーには Node 20 以降。Python クライアントには Python 3.10 以降（`liboqs` 付き、上記参照）。Java（RDK 0.8.0 から）には Java 21 以降。Go モジュールは `github.com/qorechain/qorechain-rdk/packages/go`。 |

状態の読み取りには、これらは一切不要です。ダッシュボードからロールアップをリクエストする（リクエストフォームであり、オンチェーントランザクションではありません）か、チェーン CLI で作成することもできます。完全なフロー、CLI コマンド、TypeScript の署名パスについては[ロールアップのデプロイ](/rollups/deploying-a-rollup)を参照してください。

### チェーン v3.2.5 の挙動: 両ネットワークで稼働中 {#v325}

チェーン v3.2.5 は、メインネット（2026年10月29日に高さ 3,906,833 で適用、ガバナンス提案 14）とテストネット（2026年10月26日から）で稼働しています。両ネットワークとも v3.3.0 で稼働しており、どちらにも v3.2.5 が含まれます。RDK 0.7.0 以降は両方に対応しています。これらのルールは両方のネットワークに適用されます。メインネットではまだロールアップが作成されていない（`GET /qorechain/rdk/v1/rollups` は空のリストを返しました。2026年11月4日）ため、以下のルールはこのリリースのルールであり、メインネットの稼働中のロールアップではまだ実際に試されていません。ロールアップ開発者向けの内容は次のとおりです。

| 挙動 | 両ネットワーク（v3.2.5 以降） |
| --------- | -------------------------------- |
| チャレンジを解決できる主体 | 任意のアカウント |
| 不正が認められた後 | そのバッチと、それ以降の未確定のバッチはすべて拒否される。シーケンサーは、最後の正常なルートから同じインデックスで再提出する |
| ファイナリティの順序 | バッチはインデックス順に確定する |
| 保留中のオプティミスティックバッチ | ロールアップあたり最大 4,096 |
| ロールアップの停止 | 最新のバッチが `submitted` または `challenged` の間は拒否される。停止したロールアップはスロットを解放する |
| `withdrawals_root` | 空か、ちょうど 32 バイト。第二の形式の出金リーフはチェーン ID を含む |
| クロス VM ブリッジ | `GET /qorechain/crossvm/v1/params` が許可リスト（`bridge_allowed_targets`: メインネットでは空で、2026年11月4日に再確認。テストネットでは10月30日の時点で空で、11月4日には 3 つの CosmWasm ターゲットがありました）を返す。プリコンパイルは `abi.encode(bytes)` を返し、`Error(string)` で拒否する |
| クロス VM プリコンパイル `0x...0901` | テストネットでは許可リスト付きで有効（レビュー済みの CosmWasm コントラクトへの呼び出しを 2026年11月7日に `eth_call` でテスト）。メインネットでは有効ではない |

チェーン v3.2.6 は両ネットワークで稼働しています（メインネットは2026年11月4日から、高さ 4,020,000、提案 15）。ロールアップ向けには、このリリースはバッチビューに `withdrawals_bound`（バッチの出金がそのバッチに結び付けられているかどうか）を追加します。また、ロールアップの決済方法を変えない IBC と可観測性の変更も加わります。新しいフィールドを示せるメインネットのロールアップは存在しないため、これはリリースノートに基づく記述であり、観測したものではありません。

### チェーン v3.2.7：両ネットワーク {#v327}

テストネットは、2026年11月6日からチェーン v3.2.7（高さ 9,594,600、ガバナンスにより適用）で稼働し、11月12日に v3.2.8 に移行しました。メインネットは 2026年11月12日に v3.2.7（高さ 4,164,600、ガバナンス提案 16）を適用し、11月18日に v3.2.8 に移行しました。以下の確認は 2026年11月7日にテストネットで行ったもので、メインネットでは繰り返しておらず、メインネットについてはリリースのスイッチのみが分かっています。ロールアップについては次のとおりです。

* **ZK 検証鍵メッセージ。** テストネットは `MsgSetVerificationKey` と `MsgUpdateVerificationKey` を受け付けました（空のメッセージでシミュレートしたトランザクションは、メッセージタイプの解決を通過し、空のアドレスフィールドで失敗しました。メインネットは、v3.2.7 を適用する前の 11 月 7 日には、同じメッセージに対して「unable to resolve type URL」と答えていました）。検証鍵メッセージは 2026年11月12日からメインネットで有効です。リリースノートには、登録された鍵のない ZK バッチは手数料が支払われる前に拒否されると書かれています。当時テストネットにはロールアップが存在せず（`GET /qorechain/rdk/v1/rollups` は空のリストを返しました）、メインネットでも 2026年11月12日に `GET /qorechain/rdk/v1/rollups` は空のリストを返したため、鍵は登録されておらず、ZK バッチも検証されていません。RDK 0.8.0 にはこれらのメッセージのビルダーがありません。
* **クロス VM プリコンパイル `0x...0901`。** テストネットでは、ガバナンスの許可リスト付きで有効です（2026年12月11日時点で QoreChain Native コントラクト 8 件と SVM プログラム 1 件（System プログラム）。ガバナンスによって変わります。[テストネットの許可リスト](/developer-guide/cross-vm-interoperability#testnet-allowlist)を参照）。2026年11月7日、読み取り専用の `eth_call` は許可リストにあるコントラクトに到達し、それ以外のターゲットには拒否されました（詳細は[マルチ VM](/rollups/multi-vm#tested-testnet)）。メインネットでは、v3.3.0 でも、ガバナンスが開放するまで、プリコンパイルとクロス VM 呼び出しはオフのままです（クロス VM 呼び出しメッセージは、2026年12月11日に確認した時点で停止されていました）。

### 現在存在するもの {#what-exists-today}

| | ステータス |
|---|---|
| 登録済みのロールアップ | メインネット: なし。テストネット: 一覧に 30 件、うちアクティブ 27 件（2026年12月11日） |
| `x/rdk` モジュールとそのパラメータ | 両方のネットワークにデプロイ済み。`qorechaind query rdk config` で確認できます |
| RDK クエリ | 両方のネットワークで CLI、gRPC、REST（`/qorechain/rdk/v1/...`）経由で提供されているため、TypeScript の `rdk.params()` のような REST ベースの読み取りはメインネットに対しても機能します |
| 決済アンカー | メインネット: なし。テストネットにはアンカー済みのレイヤーがあります（2026年12月11日）。v3.2.2 以降、バッチは `anchor_signature` を持つことができ、その場合は同じトランザクション内で `x/multilayer` にアンカーされます。持たない場合、バッチはアンカーされないまま決済されます。TypeScript の RDK（0.6.0 以降）は、クライアントがハイブリッド署名を行い、かつロールアップの作成者である場合にこのフィールドを送信します。Python、Go、Rust、Java のクライアントは 0.8.0 からハイブリッド署名を行いますが、送信しません（Python で確認済み） |
| `x/multilayer` に登録されたロールアップレイヤー | メインネット: なし。テストネット: あり |
| ZK 決済 | テストネットでは SNARK バッチがファイナライズされています。メインネットに ZK ロールアップはありません。STARK は v3.2.8 以降拒否されます。本番利用の準備はできていません |
| 出金 | v3.2.3 以降、ロールアップごとのエスクロー台帳から支払われます（[ZK / STARK と出金](/rollups/zk-stark-withdrawals)を参照）。メインネットにはロールアップが存在しないため、そこではまだ行われていません |

より低レベルなモジュールリファレンス（モジュールパラメータ、ライフサイクルの内部仕様、バーン統合、マルチレイヤーアンカリング）については、アーキテクチャセクションの **[Rollup Development Kit](/architecture/rollup-development-kit)** ページを参照してください。本ロールアップセクションは開発者向けのハウツーです。

## 公開場所 {#where-published}

レジストリのバージョンは 2026年12月11日に確認しました。すべてのパッケージは Apache-2.0 です。

RDK 0.9.0(2026年11月12日)はチェーン v3.2.8 に対応します(テストネットでは2026年11月12日から、メインネットでは2026年11月18日から)。ロールアップのデータ投稿、ベースドシーケンシング、不正証明付きの qledger-v1 オプティミスティックロールアップ、プライベートロールアップ、正準な ZK 入力に対応し、STARK 決済は一時停止されています。[GitHub のリリースノート](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.9.0)を参照してください。RDK 0.9.1(2026年11月25日)は修正リリースです。ラッパー(authz または group)経由で投稿された `qledger-v1` のエントリーが読み戻されるようになりました。[リリースノート](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.9.1)を参照してください。RDK 0.10.0 はチェーン v3.3.0 に対応します(所有証明付きの鍵登録、デフォルト手数料、ベースドロールアップのバッチ報酬、クロスVMコールバックエンコーダー)。[RDK 0.10.0 と v3.3.0](/rollups/rdk-v330) とその[リリースノート](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0)を参照してください。

| レジストリ | パッケージ | 現在のバージョン | リンク |
| -------- | ------- | --------------- | ---- |
| npm | `@qorechain/rdk`（TypeScript クライアント） | 0.10.0 | [npmjs.com](https://www.npmjs.com/package/@qorechain/rdk) |
| npm | `@qorechain/rdk-cli`（`qorollup`） | 0.10.0 | [npmjs.com](https://www.npmjs.com/package/@qorechain/rdk-cli) |
| npm | `create-qorechain-rollup`（スキャフォールダー） | 0.10.0 | [npmjs.com](https://www.npmjs.com/package/create-qorechain-rollup) |
| PyPI | `qorechain-rdk`（インポート名 `qorrdk`） | 0.10.0 | [pypi.org](https://pypi.org/project/qorechain-rdk/) |
| crates.io | `qorechain-rdk`（ライブラリ `qorechain_rdk`） | 0.10.0 | [crates.io](https://crates.io/crates/qorechain-rdk) |
| Go モジュールプロキシ | `github.com/qorechain/qorechain-rdk/packages/go` | v0.10.0 | [pkg.go.dev](https://pkg.go.dev/github.com/qorechain/qorechain-rdk/packages/go) |
| Maven Central | `io.github.qorechain:qorechain-rdk` | 0.9.1（0.10.0 は1月初旬） | [central.sonatype.com](https://central.sonatype.com/artifact/io.github.qorechain/qorechain-rdk) |

Maven Central は、以前のバージョンに加えて 0.7.0、0.7.1、0.8.0、0.9.0、0.9.1 を提供しています(0.10.0 の Maven Central の Java は1月初旬から)。Go プロキシの `@latest` は新しいタグに遅れることがあるため、Go のバージョンは固定してください。ソースは [github.com/qorechain/qorechain-rdk](https://github.com/qorechain/qorechain-rdk) で公開されており、リリースノートは [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0)、[v0.9.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.9.0)（および [v0.8.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.8.0)、[v0.7.1](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.7.1)）、キット自身のドキュメントは [qorechain.github.io/qorechain-rdk](https://qorechain.github.io/qorechain-rdk/) にあります。TypeScript パッケージは `@qorechain/sdk` `^0.10.0`（0.7.0 から。0.6.x は `^0.9.0` を使用。Python、Go、Rust、Java のパッケージは 0.8.0 から対応する QoreChain SDK 0.10.x を使用）と `@qorechain/evm` `^0.8.0` に依存し、Python パッケージは `qorechain-pqc` 0.2.x に依存します。チェーンの `x/rdk` モジュールのロジック自体は、公開キットには含まれません。

## 制限と既知の問題 {#limits}

* **ZK 決済は本番利用の準備ができていません。** これには `defi` プロファイル、`defi-rollup` テンプレート、`zk` 決済で作成されたすべてのロールアップが含まれます。テストネットでは SNARK バッチがファイナライズされていますが、メインネットに ZK ロールアップは存在せず、STARK は v3.2.8 以降拒否され、登録された鍵のない ZK バッチは拒否されます。RDK 0.10.0 には検証鍵のビルダー（`setVerificationKey`）があります。より実績のある選択肢は `optimistic` 決済です（[ZK / STARK と出金](/rollups/zk-stark-withdrawals)を参照）。
* **メインネットにはロールアップが存在しません。** テストネットにはロールアップがあります。このページでは、すべてのクライアントの経路をそれらに対して実行してはいません。
* **ハイブリッド署名にはポスト量子鍵が必要です。** RDK 0.8.0 からは、5 つのクライアントすべてがポスト量子キーペアを渡した場合にハイブリッドで署名し、`qorollup` のトランザクションコマンド（`create`、`pause`、`resume`、`stop`、`withdraw`）は 0.7.1 から同様です。鍵がない場合や以前のバージョンでは、トランザクションは従来型のみとなり、どちらのネットワークも拒否します。このページのためにロールアップのトランザクションは送信していません。アンカー付きのバッチを送信できるのは TypeScript クライアントだけです。
* **(a) `qorollup` CLI は、0.6.1 以前では npm からインストールすると何も出力しませんでした。** これは **0.6.2 で修正されています**。`npm i -g @qorechain/rdk-cli` の後、`qorollup ...` は動作し、`qorollup --version` は 0.6.2 を出力します。
* **(b) 出金の Merkle ヘルパーは、0.6.2 以前ではデフォルトで SHA-256 を使用していましたが、チェーンは SHAKE-256 を使用します。** それらのデフォルトで構築した証明は、オンチェーンで一度も検証に通りませんでした。**0.7.0 で修正されています。** `withdrawalsTree` はチェーンとまったく同じツリーを構築し、チェーン自身の検証器と照合して確認されています（[リーフとノードのエンコーディング](/rollups/zk-stark-withdrawals#leaf-and-node-encoding)を参照）。アップグレードしてください。SHA-256 のデフォルトに依存していたコードは、今後は `hash` を明示的に渡す必要があります。
* **(c) `buildDaBlob` は、0.6.2 以前では SHA-256 でハッシュしていましたが、チェーンのブロブコミットメントは SHAKE-256 です。** **0.7.0 で修正され**、そのコミットメントはチェーンのものになりました。v3.2.8 以降に `dataHash` で指定できる値については、[データ可用性](/rollups/data-availability)を参照してください。
* **(d) `defi` テンプレートのデモ回路は検証できません。** これは `snarkjs` の乗算器であり、チェーンは BLS12-381 上の Groth16 を、その回路が公開しない公開入力に対して検査するため、独自の回路が必要です。
* **任意のアカウントがチャレンジを解決できます（v3.2.5 以降、両ネットワーク）。** チェーンは不正証明自体を検証します。v3.2.5 より前は、解決を提出できるのはロールアップの作成者だけでした（[チェーン v3.2.5 の挙動](#v325)と [Optimistic](#optimistic)を参照）。
* **ライブネットワークでは使用できないもの:** Celestia データ可用性（未実装）、[QCAI ロールアップ・コパイロット](/rollups/qcai-copilot)（そのアドバイザリサービスは公開メインネットエンドポイントにありません）、メインネットでのクロス VM 呼び出し（`0x...0901` のプリコンパイルはメインネットでは有効ではありません。テストネットでは許可リスト付きで有効で、2026年11月7日に `eth_call` でテストしました）、共有シーケンサーセット（チェーンには共有シーケンサーの名簿がありません）、`suggest-profile`（固定のフォールバックとして `defi` を返します）。
* **バージョンに関する注記。** すべてに 0.10.0 を使用してください（Java は1月初旬まで 0.9.1。0.7.0 以前は、ネットワークが受け付ける `qorollup` のトランザクションを送信できず、0.8.0 より前は Python、Go、Rust、Java のクライアントがトランザクションを一切送信できません）。0.6.2 以前は、オンチェーンで一度も検証に通らない出金証明を構築し、0.6.1 以前は npm からインストールすると `qorollup` が何も出力しません。0.5.0 以前は、レシート、ウォッチタワー、クロス VM コールデータに使用すべきではありません。各リリースの変更点の全一覧は [RDK 0.8.0：変更点と制限](/rollups/deploying-a-rollup#rdk-050-limits)にあります。

---

## リファレンス: ロールアップの構成要素 {#reference}

### RDK が提供するもの

RDK を通じて作成されたロールアップは、4 つの設定可能な要素をまとめています。

| 要素 | 制御する内容 | 選択肢 |
| ------- | ---------------- | ------- |
| **決済モード** | ロールアップの状態遷移が QoreChain 上でどのように検証・確定されるか | `optimistic`、`zk`、`based`、`sovereign` |
| **証明システム** | 決済を裏付ける暗号学的または経済的メカニズム | `fraud`、`snark`、`stark`、`none` |
| **シーケンサーモード** | 決済前にトランザクションを並べる主体 | `dedicated`、`shared`、`based` |
| **データ可用性** | 誰もが状態を再構築できるようトランザクションデータを公開する場所 | `native`、`celestia`、`both` |

各ロールアップは一意の `rollup-id` で登録され、QOR によるステークボンドに裏付けられ、ライフサイクルステータス（`pending`、`active`、`paused`、`stopped`）が割り当てられます。作成とライフサイクルの完全なフローについては **[ロールアップのデプロイ](/rollups/deploying-a-rollup)** を参照してください。

### QoreChain 固有の機能とそのステータス

どのロールアップキットにも共通する基本機能に加えて、RDK は QoreChain のレイヤー1を軸に構築された 3 つの機能と、ウォッチタワーの自動チャレンジャーを備えています。ステータスはそれぞれ異なり、現在動作するものは表に記載しています。

| 機能 | 内容 |
| ---------- | ------------ |
| **[決済レシート](/rollups/settlement-receipts)** | 決済アンカーを、ポスト量子（ML-DSA-87 / Dilithium-5）署名を持つ持ち運び可能なレシートにまとめます。初期段階: アンカーはテストネットに存在しますが、メインネットにはありません。レシートはチェーンの状態と照合して確認する必要がある主張であり、0.7.0 の検証機能は、フィールドごとにその確認を行います。 |
| **[QCAI ロールアップ・コパイロット](/rollups/qcai-copilot)** | 単一ロールアップ向けの読み取り専用アドバイザリヘルパー（手数料見積もり、レコメンデーション、不正調査）。参照するアドバイザリサービスは、まだ公開エンドポイントでは提供されていません。 |
| **[マルチ VM のクロス VM 呼び出し](/rollups/multi-vm)** | クロス VM プリコンパイル（`0x...0901`）を通じて EVM から QoreChain Native への呼び出しをエンコードするためのツール。このプリコンパイルはメインネットでは有効ではなく（そこでは呼び出しは何も行いません）、テストネットでは許可リスト付きで有効です（2026年11月7日に `eth_call` でテスト）。0.6.0 以降のエンコーダーは、チェーンがデコードするレイアウトと一致します。 |
| **[ウォッチタワー](/rollups/watchtower)** | オプティミスティックロールアップ向けの自動チャレンジャーフレームワークで、新しいバッチとチャレンジウィンドウの締め切りを検出し、あなたの正当性述語に反する無効なバッチにチャレンジします。両方のネットワークが提供する REST 経由で読み取ります。0.6.0 以降は、各バッチのウィンドウをチェーンと同じ方法で判定します（以降のリリースでもそれは維持されます）。 |

詳細な根拠とコードサンプルについては **[Why QoreChain RDK](/rollups/why)** を参照してください。

### 4 つの決済パラダイム {#settlement-paradigms}

QoreChain RDK は、信頼の前提、ファイナリティの特性、証明要件がそれぞれ異なる 4 つの決済モードをサポートします。決済モードと証明システムの組み合わせはオンチェーンで検証され、互換性のない組み合わせは作成時に拒否されます。以下の図は各決済モードとその有効な証明システムの対応を示しています。

```mermaid
flowchart TD
    S["Settlement mode"]
    S --> O["optimistic"]
    S --> Z["zk"]
    S --> BA["based"]
    S --> SV["sovereign"]
    O --> OF["fraud<br/>(required)"]
    Z --> ZS["snark or stark"]
    BA --> BN["none<br/>(required)"]
    SV --> SN["none<br/>(required)"]
```

#### Optimistic（オプティミスティック） {#optimistic}

オプティミスティックロールアップは、提出されたバッチをデフォルトで有効とみなし、紛争解決には**不正証明（fraud proof）**を利用します。

* **証明システム**: `fraud`（インタラクティブな不正証明）。
* **シーケンサー**: 新しいオプティミスティックロールアップ（v3.2.8 以降）は `qledger-v1` を実行し、`based` でなければなりません。それ以前に作成されたロールアップは `dedicated` または `shared` のままです。
* **ファイナリティ**: 設定可能なチャレンジウィンドウが成功したチャレンジなしに終了するまで遅延します。
* **紛争**: 誰でもウィンドウ内に、ボンドと不正証明を提出して、提出されたバッチにチャレンジできます。チャレンジによりバッチは凍結され、v3.2.5 以降（両ネットワーク）は任意のアカウントが解決できます（v3.2.5 より前はロールアップの作成者のみでした）。チェーン自体が証明を検証します。不正が認められるとバッチは拒否されてチャレンジャーに報酬が支払われ、チャレンジが却下されるとバッチは `submitted` に戻ります。v3.2.5 以降、不正が認められると、それ以降の未確定のバッチもすべて拒否され、シーケンサーは最後の正常なルートから同じインデックスで再提出します（[チェーン v3.2.5 の挙動](#v325)を参照）。[ロールアップのデプロイ](/rollups/deploying-a-rollup#challenge-a-batch-optimistic-rollups)を参照してください。
* **ウィンドウの長さ**: デフォルトのウィンドウはメインネットで 604,800「秒」です（モジュールの `default_challenge_window`。テストネットのデフォルトは 3,600 秒で、2026年10月27日に読み取ったものです。ロールアップは独自の値を設定できます）。**v3.2.4 より前（メインネットでは高さ 3,742,566 より前）** では、チェーンはこれを 1 ブロックあたり固定 6 秒でブロック数に換算します。つまり **100,800 ブロック**です。実際の経過時間は実際のブロックタイムに従います（メインネットの現在の約 4.8 秒のブロックでは約 5.6 日）。したがって、日数ではなくブロック数で計画してください。**v3.2.4 以降**では、アップグレード高さ以降に提出されたバッチは、ブロックタイムの秒数で測定されるウィンドウ（丸 7 日）になります。それ以前のバッチはブロック数のルールのままです。アップグレード高さは、テストネットでは 8,337,253（2026年10月19日以降）、メインネットでは 3,742,566（2026年10月23日）です。

#### ZK（ゼロ知識） {#zk}

ZK ロールアップは各バッチに暗号学的な正当性証明を付与し、再実行なしに状態遷移の正しさを証明します。

* **証明システム**: `snark`（簡潔な証明）。`stark` は定義されていますが、その鍵とバッチは v3.2.8 以降拒否されます。
* **シーケンサー**: `dedicated` または `shared`。
* **ファイナリティ**: 有効な証明の検証時。チャレンジウィンドウは不要です。
* **成熟度**: SNARK バッチは、ロールアップとともに保存された検証鍵に対してオンチェーンで検証されます（BLS12-381 上の Groth16。メッセージはチェーン v3.2.7 以降メインネットで有効）。テストネットではファイナライズされた実績がありますが、メインネットに ZK ロールアップは存在しません。ZK 決済は本番利用の準備ができていないものとして扱ってください。**[ZK / STARK と出金](/rollups/zk-stark-withdrawals)** を参照してください。

#### Based（ベースド） {#based}

ベースドロールアップはトランザクションのシーケンシングを QoreChain（L1）のプロポーザーに委任し、ホストチェーンのライブネスと検閲耐性を継承します。

* **証明システム**: `none`（L1 プロポーザーが順序の真実の源）。
* **シーケンサー**: `based`（必須、オンチェーン検証によって強制される）。
* **ファイナリティ**: ホストチェーンの確定に追従します。
* **トレードオフ**: QoreChain のバリデータがシーケンシングを担うため運用モデルは最もシンプルですが、専用シーケンサーによるレイテンシ制御は失われます。
* **現在のステータス**: v3.2.8 以降、ベースドシーケンシングは両方のネットワークで稼働しています。チェーンがロールアップの投稿を順序付け、各バッチがそれを順に消費します。誰がバッチを提出できるかはロールアップによって異なります（[ベースドシーケンシング](/rollups/rdk-v328#based-sequencing)を参照）。`based` 決済のロールアップでは、ロールアップのシーケンサーのみが提出します。

#### Sovereign（ソブリン） {#sovereign}

ソブリンロールアップは独自のコンセンサスを運用し、自己シーケンシングを行います。検証可能性のために状態を QoreChain にアンカーしますが、ファイナリティについてはホストチェーンに依存しません。

* **証明システム**: `none`。
* **シーケンサー**: ロールアップによる自己管理。
* **ファイナリティ**: 独立。ロールアップ自身のコンセンサスによって決定されます。
* **状態アンカリング**: 状態ルートは透明性のために QoreChain に投稿されますが、ホストチェーンはそれを強制しません。

### 証明システムの互換性

決済モードは、どの証明システムが有効かを制約します。これらの組み合わせはロールアップ作成時に強制されます。

| 決済モード | `fraud` | `snark` | `stark` | `none` |
| --------------- | :-----: | :-----: | :-----: | :----: |
| **optimistic**  | 必須 | - | - | - |
| **zk**          | - | 対応 | v3.2.8 以降は拒否 | - |
| **based**       | - | - | - | 必須 |
| **sovereign**   | - | - | - | 必須 |

### シーケンサーモード {#sequencer-modes}

シーケンサーは、決済前にロールアップブロック内でトランザクションを並べる主体を決定します。

| モード | 誰がシーケンシングするか | 備考 |
| ---- | ------------- | ----- |
| **`dedicated`** | 単一の指定されたオペレーターアドレス | レイテンシが最も低いが、ライブネスと公正な順序付けについてオペレーターへの信頼が必要 |
| **`shared`** | 共有シーケンサーセット | 順序付けがセット全体に分散し、調整オーバーヘッドがやや高い |
| **`based`** | QoreChain への取り込み順 | v3.2.8 以降、チェーンはロールアップの inbox に各投稿を順番どおりに保持する。`based` 決済と `qledger-v1` には必須 |

:::note 現在強制されているもの
誰がバッチを提出できるかはロールアップによって異なります。`qledger-v1` ロールアップでは、サブミッターボンド（1,000 QOR）を保有するアカウントであれば誰でも提出できます。ベースドの `zk` Groth16 ロールアップでは、どのアカウントでも提出できます。それ以外の場合は設定されたシーケンサー、設定がなければ作成者が提出します。[ベースドシーケンシング](/rollups/rdk-v328#based-sequencing)を参照してください。チェーンは共有シーケンサーの名簿を認めないため、`shared` は設定に記録されるだけです。
:::

### パラダイムの選び方

| こんな場合には... | 検討すべきもの |
| -------------- | -------- |
| QoreChain バリデータがシーケンシングを行う、最もシンプルな運用構成を望む | **based** |
| 暗号学的な保証による高速なファイナリティを望む（本番利用の準備はできていません） | **zk**（`snark`） |
| 経済的な紛争解決を伴う、実績のあるモデルを望む | **optimistic**（`fraud`） |
| 独自のコンセンサスによる完全な独立性を望みつつ、検証可能性のためにアンカーしたい | **sovereign** |

どこから始めればよいか分からない場合は、RDK が一般的なアプリケーションカテゴリ向けにこれらの選択をまとめた**プリセットプロファイル**を提供しています。**[プリセットプロファイル](/rollups/preset-profiles)** を参照してください。`suggest-profile` ヘルパーもありますが、現在は固定の `defi` フォールバックを返します（そして `defi` はまだ使用できません）ので、プロファイルの表から選んでください。

## 関連ページ

* [ロールアップのデプロイ](/rollups/deploying-a-rollup): CLI または TypeScript RDK からロールアップを起動する。
* [プリセットプロファイル](/rollups/preset-profiles): 一般的なアプリケーションカテゴリ向けのバンドル。
* [データ可用性](/rollups/data-availability): ネイティブ DA ルーターとブロブストレージ。
* [ZK / STARK 出金](/rollups/zk-stark-withdrawals): 証明に裏付けられた出金フロー。
* [決済レシート](/rollups/settlement-receipts)、[ウォッチタワー](/rollups/watchtower)、[マルチ VM](/rollups/multi-vm)、[Why QoreChain RDK](/rollups/why)。
