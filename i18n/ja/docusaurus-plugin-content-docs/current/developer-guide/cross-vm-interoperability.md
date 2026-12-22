---
slug: /developer-guide/cross-vm-interoperability
title: クロス VM 相互運用性
sidebar_label: クロス VM 相互運用性
sidebar_position: 5
---

# クロス VM 相互運用性

QoreChain は 3 つの仮想マシンを実行します: EVM、QoreChain Native（CosmWasm ランタイム）、SVM です。`x/crossvm` モジュールと CrossVM ブリッジプリコンパイルにより、そのうちの 1 つの上の呼び出し元が別のものの上のコードを呼び出せます。すべての方向が存在するわけではなく、2 つのネットワークで答えが異なるため、まず下の表を確認してください。

## 誰が何を呼び出せるか {#who-can-call-what}

**メインネット `qorechain-vladi`（リリース v3.3.0）:** クロス VM 呼び出しは一切行えません。呼び出しパスは v3.3.0 に組み込まれており、ガバナンスを通じて段階的にメインネットで開放されますが、まだどれも開放されていません。`MsgCrossVMCall` はサーキットブレーカーによって無効化され、CrossVM ブリッジプリコンパイルは有効ではなく、ブリッジの許可リストは空で、SVM レーンは閉鎖されています（2026 年 12 月 11 日に v3.2.10 で最初に確認。2026 年 12 月 22 日に v3.3.0 が適用された後も閉鎖されたままです）。

**テストネット `qorechain-diana`（リリース v3.3.0、2026 年 12 月 8 日から）:** v3.3.0 で追加された方向にはその旨を記載しています。これらは 2026 年 12 月 11 日にリリースのルールと稼働中の機能スイッチから読み取ったもので、このページのためにそれらを通じたトランザクションは送信していません。

| 呼び出し元 | QoreChain Native へ | EVM へ | SVM へ |
| ------ | ------------------- | ------ | ------ |
| EVM コントラクト | 可。プリコンパイル `0x0901` 経由、許可リストのコントラクト | 同一レーン | 可。`0x0901` 経由、許可リストのプログラム |
| EVM アカウント | 可。`0x0901` 経由、許可リストのコントラクト | 同一レーン | 可。`0x0901` 経由、許可リストのプログラム。EVM ウィンドウと SVM ウィンドウの<strong>両方</strong>が必要 |
| ネイティブアカウント（20 バイトアドレス） | 可。`MsgCrossVMCall` を使用 | 可。`MsgCrossVMCall` を使用 | 可。`MsgCrossVMCall` を使用 |
| QoreChain Native コントラクト | 同一レーン | 可。`MsgCrossVMCall` を使用 | 可。`MsgCrossVMCall` を使用（v3.3.0 から） |
| SVM プログラム | ガバナンスの一覧にあるプログラムのみ（v3.3.0 から）。**一覧にあるものはなし** | QoreChain Native と同じ | 同一レーン |

* **ガバナンスの許可リストはプリコンパイルに適用されます。** EVM レーンが `0x0901` を通じて到達できる範囲を制限します。自身の `MsgCrossVMCall` に署名するアカウントは、このリストによる制限を受けません。
* **QoreChain Native コントラクトは v3.3.0 から SVM を呼び出せます。** SVM 側では、そのコントラクトのために導出されたアドレスとして署名し、それ以外のアドレスとしては署名しません。
* **SVM プログラムが他の 2 つのレーンを呼び出せるのは、ガバナンスが** `svm_outbound_programs` **に記載した場合のみです。** 2026 年 12 月 11 日時点で一覧は空だったため、呼び出せる SVM プログラムはありませんでした。ブリッジには、SVM へのキュー経由のパスはありません。
* <strong>SVM へのネイティブ呼び出し</strong>は、アカウント自身のメッセージでなければなりません。別のアカウントが authz の付与の下で送信した場合は拒否されます。資金は運べず、SVM レーンまたはそのメッセージがサーキットブレーカーによって無効化されている間は拒否されます。2026 年 11 月 23 日にテストネットで確認: Memo プログラムへの呼び出し（トランザクション `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`、高さ 10,632,139、code 0）。
* **再入。** テストネットの v3.3.0 以降、`0x0901` を通じて到達された QoreChain Native コントラクトは、EVM に呼び戻せます。それより前のリリースでは、1 つの呼び出しチェーンの中で EVM に入れるのは一度だけでした。呼び出し元自身のレーンへの呼び出しは拒否されます。

---

:::note
以下のエンドポイントはローカルノードをデフォルトとします。メインネットでは **`qorechain-vladi`** の RPC エンドポイント（Cosmos RPC **26657**、EVM JSON-RPC **8545**）を使用してください。テストネットは **`qorechain-diana`** です。
:::

---

## パス {#paths}

| パス | 呼び出し元と呼び出し先 | タイミング | メカニズム |
| ---- | ----------- | ------ | --------- |
| **プリコンパイル** | EVM から QoreChain Native または SVM | 同一トランザクション | `0x0000...0901` のプリコンパイル（テストネットのみ） |
| **メッセージ（デフォルト）** | 上の表のとおり、ネイティブアカウントと QoreChain Native コントラクト | 同一トランザクション | `MsgCrossVMCall`。失敗するとトランザクション全体がリバートされます |
| **メッセージ（キュー）** | `async` を指定した `MsgCrossVMCall`。EVM ブリッジから SVM へは利用不可 | 次のブロック（またはそれ以降） | メッセージはキューで待機します |

---

## 同期パス（EVM から QoreChain Native） {#synchronous-path-evm-to-qorechain-native}

同期パスは、アドレス `0x0000000000000000000000000000000000000901` にある EVM **プリコンパイル**を使用します。Solidity コントラクトが QoreChain Native コントラクトを呼び出し、同一トランザクション内でレスポンスを受け取れるように設計されています。

:::warning メインネットでは有効ではありません。テストネットでは許可リスト付きで有効です
CrossVM ブリッジのプリコンパイルは `qorechain-vladi` では<strong>有効ではありません</strong>。そこでは `0x…0901` への呼び出しは成功し、空のデータを返します。`qorechain-diana` では `active_static_precompiles` のリストに含まれています。このプリコンパイルは `STATICCALL` を拒否し、入れ子の呼び出しのガスを呼び出し元フレームのガスから差し引いて記録するため、EVM の revert は相手側の変更も取り消します。また、許可リストにある対象にのみ到達し、クロス VM のサーキットブレーカーに従います。ガバナンス提案で有効リストに追加されたネットワークでのみ動作し、現在それはテストネットだけです。v3.3.0 を実行しているメインネットでは、ガバナンスが開放するまで、プリコンパイルとクロス VM 呼び出しは無効のままです。以下の例はノードがデコードする形式です。テストネットでは許可リストの範囲内で呼び出せます(次のセクション)。[EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status) を参照してください。
:::

### Solidity の例

ノードは、プリコンパイルの入力を、4 バイトのセレクターと、それに続く `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` の ABI エンコードされた引数としてデコードします(セレクターは `0x3c11078c`)。ターゲットが同じトランザクション内でコールバックできるようにしたいコントラクトは、代わりに `executeCrossVMCallWithCallback(uint8,string,bytes)`(セレクター `0xe152b7a0`、引数と結果は同じ)を使用します。旧セレクターで `targetVM` にビット `0x80`(`0x81`、`0x82`)を立てると拒否されます。[コールバック付きのクロス VM 呼び出し](/developer-guide/cross-vm-callback)を参照してください。`targetVM` は、QoreChain Native コントラクトの場合は `1`、SVM プログラムの場合は `2` です(テストネット。[EVM から SVM](#evm-to-svm) を参照)。`0` は EVM で、ブリッジはこれをターゲットとして拒否します。QoreChain Native ターゲットの場合、`targetContract` はコントラクトの bech32 アドレスを文字列にしたもので、`payload` はコントラクトの execute メッセージを UTF-8 の JSON バイト列にしたものです。v3.2.5 以降、プリコンパイルはターゲットの応答を `abi.encode(bytes)` として返します。`abi.decode(ret, (bytes))` でデコードしてください。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CrossVMCaller {
    address constant CROSSVM = 0x0000000000000000000000000000000000000901;
    uint8 constant TARGET_QORECHAIN_NATIVE = 1;

    function callQoreChainNative(string calldata contractAddr, bytes calldata executeMsg)
        external
        returns (bytes memory)
    {
        bytes memory data = abi.encodeWithSignature(
            "executeCrossVMCall(uint8,string,bytes)",
            TARGET_QORECHAIN_NATIVE,
            contractAddr,
            executeMsg
        );
        (bool ok, bytes memory ret) = CROSSVM.call(data);
        require(ok, "cross-VM call failed");
        // While the precompile is not active, the call succeeds with empty data
        // and nothing executes; treat an empty reply as a failure.
        require(ret.length > 0, "cross-VM precompile not active or empty reply");
        return abi.decode(ret, (bytes));
    }
}
```

これはノードがデコードするレイアウトであり、`@qorechain/rdk` のエンコーダーが構築するレイアウトと同じです。上記のコントラクトは、[マルチ VM](/rollups/multi-vm) のスターターと一致します。v3.3.0 より前は、プリコンパイルを通じて資金を添付することはできません。テストネットでは v3.3.0 から、QoreChain Native ターゲットへの呼び出しとともに送った QOR がその呼び出しの資金になります（整数の uqor のみ）(`MsgCrossVMCall` のメッセージパスは `--funds` を受け付けます)。プリコンパイルがメインネットでは有効ではないため、このサンプルは現在メインネットでは何も実行できません。テストネットでは、次に説明する許可リストの範囲内で動作します。サンプルのコントラクト自体はこのページのためにデプロイしておらず、以下の呼び出しは `eth_call` で直接行いました。

プリコンパイルが有効な場所では、プリコンパイルが QoreChain Native コントラクトを即座に実行して結果を返します。(`@qorechain/rdk` のヘルパー `encodeCrossVmCalldata`(0.6.0 から利用可能)が calldata を構築します。[マルチ VM](/rollups/multi-vm) を参照してください。)ガスコスト：**基本 50,000 + 入力 1 バイトあたり 4 + 実行コスト**。

---

### テストネットの許可リスト {#testnet-allowlist}

`qorechain-diana` では、プリコンパイルはブリッジの許可リストにあるターゲットにのみ到達します。この許可リストはテストネットのガバナンスが管理します。`GET /qorechain/crossvm/v1/params` は、それらを `bridge_allowed_targets` に列挙します。QoreChain Native コントラクトは `cosmwasm:qor1...`、SVM プログラムは `svm:<program>` の形式です。このリストはガバナンス提案によって変わるため、ライブで読み取ってください。2026 年 12 月 11 日時点では、QoreChain Native コントラクト 8 件と SVM プログラム 1 件（System プログラム `svm:11111111111111111111111111111111`）が含まれていました。

2026 年 11 月 7 日に、`executeCrossVMCall(1, target, 0x7b7d)` を使って `0x…0901` に対する読み取り専用の `eth_call` を 2 回実行しました。2 つの結果は次のとおりです。

* **許可リスト外のターゲット:** `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted` でリバートします。
* **許可リスト内のターゲット:** 呼び出しはコントラクトに到達します（空の `{}` メッセージに対して、ノードはコントラクト自身のエラー `Error parsing into type cw20::msg::Cw20ExecuteMsg` を報告します）。

メインネットでは、プリコンパイル（`0x…0901`）とクロス VM 呼び出しは**オフ**のままで、許可リストは空です。

### EVM から SVM（テストネット） {#evm-to-svm}

v3.2.10 以降、テストネット上の EVM のコントラクトやアカウントは、`targetVM` を `2` にして `0x0901` を通じ、許可リストにある SVM プログラムを呼び出せます。

* **呼び出し方。** value を付けない通常の `CALL` です。`STATICCALL` と `DELEGATECALL` は拒否されます。呼び出しは同じトランザクション内で実行され、EVM のリバートは SVM 側への影響も取り消します。
* **SVM 側の署名者。** コントラクトは自身の正規の SVM アドレスとして動作し、署名者として指定できるのはそのアドレスだけです。
* **コードを持たないアカウント**（EIP-7702 デリゲーションを持つものを含みます）には、`0x0901` を列挙した [EVM ウィンドウ](/developer-guide/evm-window-reference)と、そのプログラムを許可しブリッジ予算を持つ [SVM ウィンドウ](/developer-guide/svm-testnet-v329)の両方が必要です。ブリッジ予算は、アカウントが SVM ウィンドウを自分で開くときに設定します（`--bridge-max-txs` と `--bridge-max-value` を指定した `qorechaind tx pqc open-svm-window`）。予算なしで開いたウィンドウや、v3.2.10 より前に開いたウィンドウには、ブリッジ予算がありません。代理実行（on-behalf）の予算がこれに使われることはありません。
* **プログラムの固定。** 許可リストのエントリは、ガバナンスだけがプログラムをアップグレードできる場合を除き、プログラムのコードハッシュとデプロイスロットを固定します。レガシー ABI を使うプログラムは拒否されます。
* **手数料。** 成功した呼び出しは、EVM のガスに加えて、SVM の定額手数料（デフォルトで 1,400 uqor）と応答に対するバイト単位の料金を支払います。
* **サーキットブレーカー。** `MsgCrossVMCall`、`MsgExecuteProgram`、`MsgSolanaTransaction` のいずれかが無効化されている間、呼び出しは拒否されます。

テストネットで確認した例: コントラクトから、トランザクション `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584`（高さ 10,657,956）。両方のウィンドウを持つアカウントから、トランザクション `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba`（高さ 10,657,933）。

### v3.2.7 でクロス VM 呼び出しに加わる変更 {#v327}

これらは 2026 年 11 月 6 日からテストネットで、2026 年 11 月 12 日からメインネットで適用されています（メインネットではクロス VM 呼び出し自体がオフのままなので、オンに切り替えた場合にのみ関係します）。

* ターゲット VM で失敗した呼び出しは、きれいに失敗するようになりました。それはその呼び出しだけの失敗であり、キューは次のメッセージに進みます。
* 不正な形式のターゲットは、送信時にコードスペース `crossvm` のコード 5 で拒否されます。
* クロス VM 呼び出しは、EVM プリコンパイルのアドレスをターゲットにできなくなりました。

## メッセージパス（`MsgCrossVMCall`）

ネイティブアカウントと QoreChain Native コントラクトは、`MsgCrossVMCall` メッセージでクロス VM 呼び出しを行います。チェーンは送信者から送信元レーンを判断するため、メッセージにはターゲット VM、ターゲットコントラクト、ペイロード、および任意の資金のみが含まれます。デフォルトでは、呼び出しはトランザクション内で即座に実行され、ターゲットが失敗するとトランザクション全体がリバートされます。`async` フラグを指定すると、メッセージは代わりにキューに入れられ、後のブロックでモジュールのエンドブロックキュー処理によって処理されます（下記のライフサイクルを参照）。前述のとおり、このメッセージはメインネットでは無効化されています。

### CLI

`tx crossvm call` は、ターゲット VM（`evm`、`cosmwasm`、または `svm`）とターゲットコントラクトを位置引数として受け取り、ペイロードは 16 進で指定します。CLI は送信元 VM を尋ねません。チェーンが状態から呼び出し元のレーンを導出し、宣言されたフィールドは無視します（CLI はメッセージ自身の検証を通すためにプレースホルダーを埋めます）。

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

その他のフラグ：`--funds <coins>`（QoreChain Native ターゲットのみ）と、呼び出しを即時実行せずキューに入れる `--async`。`tx.json` は `tx pqc cosign` で署名してブロードキャストします（[ポスト量子署名](/developer-guide/post-quantum-signing)を参照）。手数料の下限はガス 1 単位あたり 0.1 uqor です。呼び出し元自身のレーンへの呼び出しは拒否されます（v3.2.3 以降）。存在する呼び出し方向については、[誰が何を呼び出せるか](#who-can-call-what)を参照してください。

:::caution メインネットでは無効です
`MsgCrossVMCall` は、メインネットではサーキットブレーカーによって無効化されているため、現時点ではこのコマンドは成功しません。（v3.2.3 より前のリリースバイナリは、送信元 VM が空のためメッセージ自身の検証を通過しないメッセージも構築していましたが、以降のバイナリでこれは修正されています。）テストネットではこのメッセージは有効で、SVM レーンも開放されています。ただし、[誰が何を呼び出せるか](#who-can-call-what)のルールの範囲内です。
:::

### SVM プログラムへのペイロード {#svm-payload}

`svm` ターゲットでは、ペイロードはそのままプログラムに渡されません。プログラムが使用できるアカウントを列挙し、その後に命令データが続きます。

| 部分 | サイズ |
| --- | --- |
| アカウント数 | 8 バイト、ビッグエンディアン |
| 各アカウント: アドレス、続いてフラグ（`1` は署名者、`2` は書き込み可能） | 32 + 1 バイト |
| データの長さ | 8 バイト、ビッグエンディアン |
| 命令データ | 長さが示すバイト数 |

アカウントなしでデータが `hello` の場合は、`0000000000000000` + `0000000000000005` + `68656c6c6f` になります。

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

このレイアウトに従わないペイロード（たとえば、データの長さが誤っている、またはバイトが余っている場合）は、コード 15（`invalid instruction data`）で拒否されます。

---

## メッセージのライフサイクル {#message-lifecycle}

キューに入ったすべてのクロス VM メッセージは、定義された一連の状態を遷移します。

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| 状態         | 説明                                               |
| ------------- | --------------------------------------------------------- |
| **Submitted** | メッセージがキューに受理された                           |
| **Pending**   | 次の EndBlocker パスでの実行を待機中            |
| **Executed**  | ターゲットコントラクトが正常に呼び出され、レスポンスが記録された    |
| **Failed**    | ターゲットコントラクトの実行がリバートされ、エラーが記録された        |
| **Timed Out** | メッセージが実行されずに `queue_timeout_blocks` を超過した |

v3.2.3 以降、失敗したキュー内の呼び出しは全体がロールバックされます。残るのはその `Failed` レコードのみで、失敗した QoreChain Native 呼び出しに添付された資金がコントラクトに移されることもなくなりました。モジュールが無効化されている間、または `MsgCrossVMCall` がサーキットブレーカーによって無効化されている間は、キューは**実行されません**。キュー内のメッセージは保留のままとなり、先にスイッチが解除されない限りタイムアウト時に失効します。

### CosmWasm への非同期呼び出し(v3.2.8) {#async-calls}

リリース v3.2.8 以降(両ネットワーク。メインネットでは `MsgCrossVMCall` は当面一時停止中です)、CosmWasm への非同期呼び出しは前払いされ、上限付きでキューに入ります。

| `MsgCrossVMCall` のフィールド | 意味 |
| ---------------------- | ------- |
| `async_gas_limit` (8)  | キューに入れた呼び出しのために予約するコントラクトのガス単位(デフォルト 500,000) |
| `async_max_factor` (9) | 受け入れる混雑係数の上限(デフォルト 4 倍)。適用中の係数がこれを超えている場合、呼び出しは拒否されます |

- **エスクロー。** 送信者は、ガス単位 x 係数 x ガス価格をエスクローアカウントに前払いします。デフォルトでは 500,000 x 4 x 0.1 uqor、約 0.2 QOR です。呼び出しが使わなかった分は、実行時に返金されます。
- **キュースロット手数料。** 呼び出しをキューに入れる際、少額のスロット手数料も支払います。
- **送信者ごとに保留中の呼び出しは最大 100 件。** 1 件が完了またはタイムアウトするまで、それ以上の呼び出しは拒否されます。
- **失敗した呼び出しにも課金されます。** 失敗した呼び出しも、実行した処理の分は支払います。
- **重い呼び出し:** 大きなコードをロードするコントラクトでは、`async_gas_limit` と `async_max_factor` を引き上げてください。cw721 規模のコントラクトは、ブロック内の初回呼び出しではデフォルトに収まりません。
- **コードから。** SDK 0.14.0 は、各言語で両方のフィールドを受け付けます(TypeScript: `asyncGasLimit` と `asyncMaxFactor`。`validateCrossVmAsyncGas` がそれらを検査します。`asyncMaxFactor` は百万分率で、1,000,000 が 1 倍です)。また、ページング付きの保留中クエリのすべてのページを返します。これはテストネットで実行していません。

---

## パラメータ

| パラメータ              | 値        | 説明                                    |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | モジュールレベルのスイッチ（呼び出しメッセージ自体は、メインネットでは別途無効化されています） |
| `max_message_size`     | 65,536 バイト | メッセージあたりの最大ペイロードサイズ               |
| `max_queue_size`       | 1,000        | キュー内の保留中メッセージの最大数          |
| `queue_timeout_blocks` | 100          | 未処理メッセージがタイムアウトするまでのブロック数 |

---

## イベント

`x/crossvm` モジュールは次のイベントを発行します。

| イベント              | 属性                                                          | 説明                           |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | 新しいクロス VM メッセージが送信された        |
| `crossvm_response` | `message_id`, `status`、呼び出しが失敗した場合は `error`              | メッセージが実行された（成功または失敗） |
| `crossvm_timeout`  | `message_id`                                                        | メッセージが実行されずに失効した     |

WebSocket 経由でイベントを購読します。

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## メッセージの照会

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# 保留中のメッセージを一覧表示(v3.2.8 以降は最大 100 件の 1 ページ。続きは next key で取得)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **公開エンドポイントではテストネットのみ:** 2026 年 11 月 29 日、公開テストネットの EVM エンドポイントは `qor_` 名前空間を提供し、公開メインネットの EVM エンドポイントは `-32601`（メソッドが見つかりません）を返しました。[`qor_` 名前空間](/api-reference/json-rpc-qor_-namespace)を参照してください。

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getCrossVMMessage",
    "params": ["<message-id>"],
    "id": 1
  }'
```

### レスポンス形式

```json
{
  "message_id": "crossvm-00000042",
  "source_vm": "cosmwasm",
  "target_vm": "evm",
  "target_contract": "0x1234...abcd",
  "sender": "qor1sender...",
  "payload": "...",
  "status": "executed",
  "result": "0x...",
  "created_height": 12345,
  "executed_height": 12346
}
```

---

## 設計上の考慮事項

<strong>アトミック性:</strong> 同期呼び出しはアトミックです。いずれかの側が失敗すると、トランザクション全体がリバートされます。プリコンパイル経由の呼び出しは EVM フレームとともにジャーナルに記録されるため、呼び出し元コントラクトでのリバートは QoreChain Native または SVM 側も取り消します。プリコンパイルはテストネットでのみ有効です。非同期呼び出しはブロックをまたいでアトミックでは**ありません**。`Failed` および `Timed Out` の状態を適切に処理できるようコントラクトを設計してください。

**順序付け:** キュー内のメッセージは、各 EndBlocker パス内で FIFO で処理されます。異なるソース VM をまたぐ順序付けは保証されません。

**ペイロードのエンコーディング:** ペイロード形式はターゲット VM に依存します。

* **EVM ターゲット:** ABI エンコードされた関数呼び出し
* **QoreChain Native ターゲット:** JSON エンコードされた実行メッセージ
* **SVM ターゲット:** アカウントを伴う命令を次の順にパックしたもの。アカウント数（8 バイト、ビッグエンディアン）、続いて各アカウントの 32 バイトアドレスと 1 バイトのフラグ（1 が署名者、2 が書き込み可能）、次に命令データの長さ（8 バイト、ビッグエンディアン）とデータ。署名者として指定できるのは呼び出し元自身の SVM アドレスだけで、末尾の余分なバイトは拒否されます。

---

## 次のステップ

* [EVM プリコンパイル](/developer-guide/evm-precompiles) — 同期 CrossVM プリコンパイルの状況と、その他の計画中のプリコンパイル
* [EVM 開発](/developer-guide/evm-development) — QoreChain 上での Solidity 開発
* [QoreChain Native 開発](/developer-guide/cosmwasm-development) — Rust/Wasm コントラクト開発
* [SVM 開発](/developer-guide/svm-development) — BPF プログラムのデプロイ
