---
slug: /developer-guide/cosmwasm-development
title: QoreChain Native開発
sidebar_label: QoreChain Native開発
sidebar_position: 3
---

# QoreChain Native開発

QoreChainは**QoreChain Native**スマートコントラクトをサポートしています。QoreChain Nativeは、QoreChainが自身の**CosmWasm**ランタイムにつけた名称で、開発者は標準のCosmWasmライブラリ（`cosmwasm-std`）を使ってRustで安全かつサンドボックス化されたプログラムを記述し、WebAssemblyへコンパイルします。QoreChain Nativeコントラクトは、QoreChainのトリプルVMアーキテクチャの中でEVMおよびSVMプログラムと並行して実行されます。

:::note
以下のコマンドは、メインネット<strong>`qorechain-vladi`</strong>（2026年6月7日に初回ローンチ、現行チェーンの最初のブロックは2026年6月29日。2026年12月22日からノードリリース**v3.3.0**を実行。ガバナンス提案22、高さ4,881,500。2026年12月9日からv3.2.10、緊急ガバナンス提案21、高さ4,653,500。2026年11月26日からv3.2.9、ガバナンス提案18、高さ4,420,000。2026年11月18日からv3.2.8、2026年11月12日からv3.2.7、2026年11月4日からv3.2.6、2026年10月29日からv3.2.5、2026年10月23日からv3.2.4）を対象としています。テストネット（v3.3.0を実行、2026年12月8日から。v3.2.10は11月24日から、v3.2.9は11月20日から、v3.2.8は11月12日から、v3.2.4は2026年10月19日から）の場合は `--chain-id qorechain-diana` に置き換えてください。
:::

:::caution コードのアップロードとインスタンス化にはメインネットで明示的な権限が必要です。テストネットは異なります
本稿執筆時点（2026年10月27日に確認）で、`code_upload_access` と `instantiate_default_permission` は**メインネット**で両方とも**`Nobody`**に設定されています。つまり、QoreChain Nativeが基盤とするランタイムであるCosmWasmに対する業界全体のセキュリティ勧告に従い、`MsgStoreCode` と `MsgInstantiateContract` は任意のアカウントに開放されていません。**`qorechain-diana` テストネット**では設定が異なります。`code_upload_access` は引き続き `Nobody` です（コードはガバナンスを通じてのみ保存されます）が、`instantiate_default_permission` は2026年10月27日にテストネットのガバナンスによって**`Everybody`**に設定されたため、保存済みコードのパーミッションが許可していれば、どのアカウントでもそのコードをインスタンス化できます。以下の手順を成功させるには、事前にガバナンスによってアカウント（または特定のアドレスリスト）にアップロード/インスタンス化の権限を付与してもらう必要があります。これはまさにガバナンスによって変更され得る種類の設定であるため、まず現行のパラメータを確認してください（メインネットには現在、保存済みのコントラクトコードが一切ありません）。

```bash
qorechaind query wasm params
# or: curl -s https://api.qore.host/cosmwasm/wasm/v1/codes/params  (substitute api-testnet.qore.host for testnet)
```

チェーンのサーキットブレーカーも、メッセージタイプをネットワーク全体で無効化します（`qorechaind query circuit disabled-list`）。**メインネット**では `MsgStoreCode`、`MsgInstantiateContract`、`MsgInstantiateContract2` がリストに含まれているため、権限を引き上げるだけでは足りず、これらのエントリが解除されるまで実行できません。**テストネット**ではリストに含まれるのは `MsgStoreCode` のみです。インスタンス化は開放されており、アップロードは開放されていません。

**テストネット: ガバナンスが保存した審査済みコントラクト。** テストネットでは一般のアカウントがコードをアップロードできないため、ガバナンスが誰でもインスタンス化できる審査済みコントラクト5つを保存しました（`instantiate_permission` は `Everybody`）。cw20-base（トークン）、cw721-base（NFTコレクション）、cw4-group、cw3-fixed-multisig、そして小さなカウンターコントラクトです。本稿執筆時点では、この順にコードID 859から863で、`GET /cosmwasm/wasm/v1/code` の一覧に作成者をガバナンスモジュールアカウントとして表示され、`data_hash` で識別されます。IDはハードコードせず、ライブの一覧から読み取ってください。これらはテストネットにのみ存在します。メインネットには保存済みコードがありません。

この制限は、既にインスタンス化済みのコントラクトには影響しません — 既存のコントラクトに対する `execute` と `query` は、この設定にかかわらず通常どおり動作します。
:::

:::caution `tx pqc cosign` で署名します
メインネットとテストネットでは、Cosmosレーンのすべてのトランザクションにハイブリッドのポスト量子署名が必要です。そのため、このページの `tx` コマンドは記載のままではブロードキャストされません。これらは `--generate-only > tx.json` でトランザクションを構築します。その後、`qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` で署名してブロードキャストしてください（[ダウンロードマニフェスト](/developer-guide/running-a-node#fetch-the-manifest)のリリースバイナリには署名機能が含まれていますが、公開ソースからのビルドには含まれていません）。ネットワークの手数料下限は**ガス1単位あたり0.1 uqor**で、これが `--gas-prices 0.1uqor` の意味です。ハイブリッド署名はシミュレーションに含まれない約47,000ガスを追加するため、`1.5` の調整を行っています。（v3.2.7 以降、テストネットでは 2026年11月6日から、メインネットでは 2026年11月12日から、ポスト量子の検証コストは固定の 2,000 ガスです。）[ポスト量子署名](/developer-guide/post-quantum-signing)を参照してください。
:::

---

## 前提条件

| 依存関係                      | バージョン         | 用途                            |
| -------------------------- | ------------- | ------------------------------ |
| **Rust**                   | 最新の安定版 | コントラクトのコンパイル           |
| **wasm32-unknown-unknown** | ターゲット        | WebAssemblyコンパイルターゲット |
| **cargo-generate**         | 最新版          | プロジェクトの雛形生成            |
| **cosmwasm-std**           | 1.5以上          | CosmWasm標準ライブラリ      |

Wasmターゲットをインストールします。

```bash
rustup target add wasm32-unknown-unknown
```

---

## コントラクトのライフサイクル

QoreChain Nativeコントラクトは、**Build（ビルド）**、**Store（保存）**、**Instantiate（インスタンス化）**、**Execute（実行）**、**Query（クエリ）**という5段階のライフサイクルに従います。

1. **Build** — コントラクトを最適化されたWebAssemblyにコンパイルします。

   ```bash
   cd my-contract

   # Standard build
   cargo build --release --target wasm32-unknown-unknown

   # Optimized build (recommended for deployment)
   docker run --rm -v "$(pwd)":/code \
     cosmwasm/rust-optimizer:0.15.0
   ```

   最適化された `.wasm` ファイルは `artifacts/` ディレクトリに出力されます。

2. **Store** — コンパイル済みコントラクトをチェーンにアップロードします。

   ```bash
   qorechaind tx wasm store contract.wasm \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   トランザクションが確定したら（上記のとおり `tx pqc cosign` で `tx.json` に署名してブロードキャストします）、保存されたコードIDを照会します。

   ```bash
   qorechaind query wasm list-code
   ```

3. **Instantiate** — 保存済みのコードIDから新しいコントラクトインスタンスを作成します。

   ```bash
   qorechaind tx wasm instantiate <code-id> \
     '{"count": 0, "owner": "qor1..."}' \
     --label "my-counter-contract" \
     --from mykey \
     --no-admin \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   | フラグ                | 説明                                    |
   | ------------------- | ---------------------------------------------- |
   | `<code-id>`         | 保存トランザクションから返される数値ID |
   | `--label`           | このインスタンスの人間が読めるラベル         |
   | `--no-admin`        | 管理者アドレスなし（コントラクトは不変になります）       |
   | `--admin <address>` | コントラクトを移行できる管理者を設定します      |

   コントラクトアドレスを取得します。

   ```bash
   qorechaind query wasm list-contract-by-code <code-id>
   ```

4. **Execute** — コントラクトのexecuteエントリーポイントを呼び出し、状態を変更します。

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"increment": {}}' \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   資金を添付して実行します。

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"deposit": {}}' \
     --amount 1000000uqor \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

5. **Query** — トランザクションを送信せずにコントラクトの状態を読み取ります。

   ```bash
   qorechaind query wasm contract-state smart <contract-addr> \
     '{"get_count": {}}'
   ```

   クエリのレスポンスはJSONで返されます。

---

## ガスとアップロードの上限(v3.2.8) {#gas-and-limits}

リリース v3.2.8 以降(テストネットは2026年11月12日から、メインネットは2026年11月18日から):

- **実行ガスの価格が見直されます。** ブロック内で最初にそのコントラクトコードを呼び出すときはロードコストがかかります(cw20 の転送は、ブロック内の初回で約 533,000 ガス、2 回目以降は約 84,000 ガス)。呼び出しのセットアップとメモリの拡張にも課金され、混雑係数により価格が 1 倍からデフォルトで最大 20 倍まで変動します。必ずシミュレーションを行い、少なくとも 30% を上乗せしてください。コントラクト呼び出しのガスをハードコードしないでください。[コントラクト呼び出しのガス](/sdk/guides/cosmwasm#gas)を参照してください。
- **アップロードには上限があり、引き続きガバナンスで管理されます。** まずアクセス権が確認され、メンポールは許可された送信者からのアップロードのみを受け付けます。アップロードでは、宣言したサイズに応じたガスを事前に支払います(cw20 で約 990 万ガス、cw721 で約 2,280 万ガス)。モジュールの関数は最大 4,096 個、コンパイル後は最大 32 MiB で、浮動小数点命令はアップロード時と、すでに保存されているコードの呼び出し時の両方で拒否されます。

---

## よく使うクエリ

```bash
# List all stored code
qorechaind query wasm list-code

# List all instances of a specific code ID
qorechaind query wasm list-contract-by-code <code-id>

# Get contract info (code ID, admin, label)
qorechaind query wasm contract <contract-addr>

# Get raw contract state by key
qorechaind query wasm contract-state raw <contract-addr> <key-hex>

# Get full contract state (all keys)
qorechaind query wasm contract-state all <contract-addr>

# Get contract history (instantiate/migrate events)
qorechaind query wasm contract-history <contract-addr>
```

---

## コントラクト構造

典型的なQoreChain Nativeコントラクトには、3つのエントリーポイントがあります。

```rust
use cosmwasm_std::{
    entry_point, Binary, Deps, DepsMut, Env, MessageInfo,
    Response, StdResult,
};

#[entry_point]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    msg: InstantiateMsg,
) -> StdResult<Response> {
    // Initialize contract state
    Ok(Response::new().add_attribute("method", "instantiate"))
}

#[entry_point]
pub fn execute(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    msg: ExecuteMsg,
) -> StdResult<Response> {
    // Handle state-changing operations
    Ok(Response::new().add_attribute("method", "execute"))
}

#[entry_point]
pub fn query(
    deps: Deps,
    _env: Env,
    msg: QueryMsg,
) -> StdResult<Binary> {
    // Handle read-only queries
    Ok(Binary::default())
}
```

---

## クロスVM呼び出し

QoreChain Native コントラクトは、自身を送信者とする `MsgCrossVMCall` チェーンメッセージをディスパッチすることで、<strong>EVM</strong> を同期（デフォルト）またはキュー経由で呼び出せます。[QoreChain Native コントラクトから EVM コントラクトへ](/developer-guide/cross-vm-reference#wasm-to-evm)を参照してください。このための専用のコントラクト側バインディングはありません（コントラクトが発行できるカスタムの `QoreChainMsg` メッセージは存在しません）。QoreChain Native コントラクトは、v3.3.0（テストネット）から <strong>SVM</strong> も呼び出せます。v3.2.3 以降、呼び出し元自身のレーンへの呼び出しは拒否され、失敗したキュー内の呼び出しは副作用を一切残しません。v3.3.0 以降、`0x0901` ブリッジを通じて到達されたコントラクト自身は、EVM に呼び戻せます。すべての方向については、[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照してください。

:::caution クロスVM呼び出しはメインネットで無効化されています
`MsgCrossVMCall` はメインネットのサーキットブレーカーのリストに含まれており（`qorechaind query circuit disabled-list`）、SVMレーンもそこではオフのため、メインネットではクロスVM呼び出しを行うことはできません（2026年11月29日に確認）。テストネットでは呼び出しメッセージは有効です。
:::

---

## モジュール連携

QoreChain Nativeコントラクトは、標準的なメッセージパッシングを通じてCosmos SDKモジュールと連携できます。

```rust
// Send native tokens via the bank module
let send_msg = BankMsg::Send {
    to_address: "qor1recipient...".to_string(),
    amount: vec![Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    }],
};

// Delegate to a validator via the staking module
let delegate_msg = StakingMsg::Delegate {
    validator: "qorvaloper1...".to_string(),
    amount: Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    },
};
```

---

## コントラクトの移行

コントラクトが `--admin` アドレス付きでインスタンス化されていた場合、管理者はそれを新しいコードIDに移行できます。

```bash
qorechaind tx wasm migrate <contract-addr> <new-code-id> \
  '{"migrate_msg": {}}' \
  --from admin-key \
  --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
  --generate-only > tx.json
```

これにより、既存のコントラクト状態を保持したまま、新しいコードの `migrate` エントリーポイントが呼び出されます。

---

## 次のステップ

* [クロスVM相互運用性](/developer-guide/cross-vm-interoperability#who-can-call-what)：QoreChain Native から EVM への呼び出しを含め、どのクロスVM呼び出しが存在するか
* [SVM開発](/developer-guide/svm-development) — QoreChain上にBPFプログラムをデプロイする
* [EVMプリコンパイル](/developer-guide/evm-precompiles) — Solidityプリコンパイルのリファレンス（メインネットで有効なものはなく、テストネットの有効リストには4つあります）
