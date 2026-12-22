---
slug: /developer-guide/svm-development
title: SVM開発
sidebar_label: SVM開発
sidebar_position: 4
---

# SVM開発

QoreChainには**Solana Virtual Machine (SVM)**実行環境が組み込まれており、開発者は使い慣れたSolanaツールを使ってSBF/BPFプログラムをデプロイ・実行できます。SVMモジュールは**ポート8899**でSolana互換のJSON-RPCインターフェースを公開しており、これは`qorechaind start`によって自動的に起動されます(以下の[JSON-RPCサーバー](#json-rpc-server)を参照)。

:::note
以下のコマンドは、<strong>`qorechain-vladi`</strong>メインネット(2026年6月7日に初回ローンチ、現行チェーンの最初のブロックは2026年6月29日)を使用しており、このネットワークは2026年12月22日からノードリリース**v3.3.0**で動作します(ガバナンス提案22、ブロック高4,881,500。2026年12月9日からv3.2.10、緊急ガバナンス提案21、ブロック高4,653,500。2026年11月26日からv3.2.9、ガバナンス提案18、ブロック高4,420,000。2026年11月18日からv3.2.8、2026年11月12日からv3.2.7、2026年11月4日からv3.2.6、2026年10月29日からv3.2.5、2026年10月23日からv3.2.4)。テストネット(v3.3.0で動作。2026年12月8日から。v3.2.10は11月24日から、v3.2.9は11月20日から、v3.2.8は11月12日から、v3.2.4は2026年10月19日から)の場合は`--chain-id qorechain-diana`に置き換えてください。**SVMトランザクションはテストネットでは開放されており**(ガバナンス提案37)、**メインネットではオフ**です。そのため、このページの`tx svm`コマンドが成功するのはテストネットのみです。テストネットの完全な手順については[テストネット上の SVM(v3.2.9)](/developer-guide/svm-testnet-v329)を参照してください。
:::

---

:::note SVMレーンのステータス
**`qorechain-diana`** テストネットでは、SVMレーンはガバナンス提案37(2026年11月12日)以降**開放**されており、リリースv3.2.9はSolanaワイヤトランザクションとSVMウィンドウを追加しました。[テストネット上の SVM](/developer-guide/svm-testnet-v329)を参照してください。**`qorechain-vladi`** メインネットでは、レーンは**オフ**です。そこでの`x/svm`トランザクションはすべて`code 11, "SVM module is disabled"`を返します。構築を始める前に`GET /qorechain/svm/v1/params`を読み取り、`enabled`を確認してください。
:::

## 概要

`x/svm`モジュールは以下を提供します:

* **ネイティブQORをファーストクラスのSVMアセットとして** — アカウントの統合残高がlamports単位で参照できます
* SBF/BPFプログラムのデプロイと実行
* データアカウントの作成と管理
* Solana互換のJSON-RPCエンドポイント
* QoreChainとSolanaのアドレス形式間の双方向アドレスマッピング
* コンピュートバジェットの計測とレントベースのストレージ経済性

---

## SVMインターフェース上のネイティブQOR {#native-qor}

チェインバージョン**v3.1.82**以降、SVMインターフェースは独立したサンドボックス残高ではなく、ファーストクラスのネイティブQORインターフェースです。アカウントが持つ単一の統合残高——Cosmosインターフェースでは`uqor`として、EVMでは18桁小数のweiとして参照できるのと同じ資金——が、SVM側では**lamports**(9桁小数)として表示されます:

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** はアカウントのネイティブQOR残高(lamports単位)を返します。
* **`getSignaturesForAddress`** は、あるアドレスに関わるトランザクション履歴を返します——標準的なSolanaツールによる入金検知に利用できます。
* **System Programによる送金はネイティブQORを移動します** — Solanaスタイルの送金命令は、Cosmosの`MsgSend`やEVMの送金と同じ資金を移動させます。
* **SVMアドレス形式** — アカウントのSVMアドレスは、20バイトのアカウントバイト列を32バイトになるよう右側にパディングし、base58エンコードしたものです。3つのアドレス形式(`qor1...`、`0x...`、base58)はすべて同じアカウントを指します。

**リリース v3.2.8(テストネットでは 2026年11月12日から、メインネットでは 2026年11月18日から)。** このアップグレードにより、`qorechain-diana` の SVM レーンが閉じられました(SVM の書き込みは失敗し、`MsgRegisterSVMPQCKey` は拒否され、SVM JSON-RPC はパブリックなチェーン ID で書き込みメソッドを拒否しました)。これはガバナンス提案 37 がそこで再び開放するまで続きました。メインネットではレーンはオフです(`enabled` は `false`、2026年11月29日に確認)。クライアントは、SVM のアクションを提示する前に、SVM モジュールのパラメータ(`enabled`)からレーンの状態を読み取ってください。

パブリックエンドポイント(`https://svm.qore.host`、`https://svm-testnet.qore.host`)は読み取りに応答します。ゲートウェイは、リレイヤー鍵が設定されている場合にのみ`sendTransaction`をリレーします。公開ゲートウェイを使わずにテストネットで送信する方法(運搬用トランザクションを自分で送信するか、ポート8899で自分のノードを運用する)については、[テストネット上の SVM](/developer-guide/svm-testnet-v329#relay)を参照してください。メインネットではレーンはオフです。

---

## JSON-RPCサーバー {#json-rpc-server}

Solana互換のJSON-RPCサーバーは**`qorechaind start`によって起動**され、**デフォルトで有効**になっています。`app.toml`内の`[svm-rpc]`セクションで設定します:

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

デフォルトは`enable = true`、`address = "127.0.0.1:8899"`なので、起動したばかりのノードはすでにポート8899でSolana JSON-RPCインターフェースを提供しています——`@solana/web3.js`は追加設定なしで`http://127.0.0.1:8899`に接続できます。`getVersion`は`1.18.0-qorechain`を返し、`getBalance` / `getAccountInfo`はオンチェーンの実際のSVMアカウントを返します。

| プロパティ    | 値                        |
| ------------- | ------------------------- |
| デフォルトURL | `http://127.0.0.1:8899`   |
| 有効化        | デフォルトで有効           |
| 起動元        | `qorechaind start`        |
| 互換性        | Solana JSON-RPC(サブセット）|
| `getVersion`  | `1.18.0-qorechain`        |

### サポートされているメソッド

| メソッド                            | 説明                                       |
| ----------------------------------- | ----------------------------------------- |
| `getAccountInfo`                    | アカウントデータとlamport残高を取得        |
| `getBalance`                        | アカウント残高をlamports単位(ネイティブQOR)で取得 |
| `getSignaturesForAddress`           | あるアドレスのトランザクション履歴         |
| `getSlot`                           | 現在のスロット番号                         |
| `getMinimumBalanceForRentExemption` | 指定したデータサイズに対する最低残高       |
| `getVersion`                        | SVMランタイムのバージョン情報              |
| `getHealth`                         | SVMエンドポイントのヘルスチェック          |
| `getGenesisHash`                    | クラスターのジェネシスハッシュ(v3.2.7 以降。テストネットは 2026年11月6日から、メインネットは 2026年11月12日から。base58) |

v3.2.9 以降、サーバーはより広い Solana メソッド群も実装しています。[JSON-RPC Solana 互換](/api-reference/json-rpc-solana-compatible)を参照してください。

**クラスター識別情報(v3.2.7)。** Wallet Standard に従うウォレットには、安定したクラスター識別情報が必要です。リリース v3.2.7(テストネットでは 2026年11月6日から、メインネットでは 2026年11月12日から)以降、ノードはクラスターのジェネシスハッシュと Wallet Standard のチェーン ID を提供します。2026年11月7日のテストネットでは、`GET /qorechain/svm/v1/cluster_info` が `chain_id` として `qorechain-diana`、`genesis_hash`、`caip2_chain_id`(`solana:` に続けてジェネシスハッシュの先頭32文字)、`execution_enabled` として `false` を返し、`https://svm-testnet.qore.host` の `getGenesisHash` も同じジェネシスハッシュを返しました。このハッシュはチェーン ID から導出されたもので、実際の Solana クラスターのものではありません。その時点では SVM の実行は両ネットワークでオフでした。現在はテストネットでは開放されており、メインネットではオフです。この経路自体はクラスターを識別するだけです。2026年11月12日に、メインネットの同じ経路は `200` を返し、`chain_id` は `qorechain-vladi`、独自のジェネシスハッシュ、`execution_enabled` は `false` でした。

---

## プログラムのデプロイと操作

:::info
**最新のSBF実行。** SVM実行エンジンは**solana-sbpf 0.21.1**へと刷新されており、現行のSolanaツールチェーン(**platform-tools v1.53 / agave 4.x**)でコンパイルされたばかりのSBFプログラムは、QoreChain上で**デプロイと実行の両方**が可能です——実行はデプロイのみでなく完全にサポートされています。`cargo build-sbf --arch v0`または`--arch v3`のいずれでビルドしたプログラムもサポートされます。
:::

1. **SBFプログラムをデプロイする** — 現行のplatform-tools(v1.53 / agave 4.x)を使ってSolanaプログラムをSBF共有オブジェクトにコンパイルし、QoreChainにデプロイします:

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   このレーンが有効なネットワークでは、すべての`tx svm`コマンドはCosmosレーンのトランザクションです。`qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>`で`tx.json`に署名してブロードキャストし、明示的なガス上限を設定して、手数料はガス量 × 0.1 uqor以上にしてください。トランザクションのレスポンスには、base58形式の**プログラムID**が含まれます。

2. **命令を実行する** — 命令データを指定してオンチェーンのBPFプログラムを呼び出します:

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | パラメータ           | 形式               | 説明                            |
   | ------------------- | ----------------- | ------------------------------ |
   | `program-id-base58` | Base58文字列        | デプロイ済みプログラムのアドレス   |
   | `data-hex`          | 16進エンコードされたバイト列 | シリアライズされた命令データ  |

3. **データアカウントを作成する** — プログラムは状態を保存するためにアカウントを必要とすることがよくあります。サイズとオーナーを指定してアカウントを作成します:

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | パラメータ      | 説明                                                |
   | -------------- | -------------------------------------------------- |
   | `owner-base58` | このアカウントを所有するプログラム(base58)          |
   | `space`        | データフィールドのサイズ(バイト単位)                 |
   | `lamports`     | 初期残高(レント免除の最低額を満たす必要があります)    |

   指定サイズに対するレント免除の最低残高を照会します:

   ```bash
   # RPC: getMinimumBalanceForRentExemption
   curl -X POST http://localhost:8899 \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getMinimumBalanceForRentExemption",
       "params": [1024]
     }'
   ```

4. **@solana/web3.jsを使う** — Solana JavaScript SDKは、QoreChainのSVMエンドポイントに対してそのまま動作します:

   ```javascript
   import { Connection, PublicKey } from "@solana/web3.js";

   const connection = new Connection("http://127.0.0.1:8899");

   // Check health
   const health = await connection.getHealth();
   console.log("SVM health:", health);

   // Get slot
   const slot = await connection.getSlot();
   console.log("Current slot:", slot);

   // Get account info
   const pubkey = new PublicKey("YourBase58ProgramId...");
   const accountInfo = await connection.getAccountInfo(pubkey);
   console.log("Account data:", accountInfo);

   // Get balance
   const balance = await connection.getBalance(pubkey);
   console.log("Balance (lamports):", balance);
   ```

---

## アドレスマッピング

QoreChainは、ネイティブBech32アドレス(`qor1...`)とSolanaスタイルのbase58アドレスとの間で**双方向のアドレスマッピング**を維持しています:

| 方向             | 例                                                        |
| ---------------- | ---------------------------------------------------------- |
| ネイティブ → SVM  | `qor1abc...xyz`は決定論的なbase58アドレスにマッピングされます |
| SVM → ネイティブ  | base58形式のプログラムアドレスは対応する`qor1...`に逆マッピングされます |

このマッピングは決定論的であり、`x/svm`モジュールによって管理されます。両方の表現は、同一の基盤となるアカウントを指します。

---

## レントモデル

SVMモジュールは、状態の肥大化を防ぐために**レントベースのストレージモデル**を採用しています:

| パラメータ                  | 値         |
| -------------------------- | ---------- |
| 1バイトあたり年間lamports    | `3,480`    |
| レント免除乗数               | `2.0`      |
| 徴収頻度                    | 各エポック  |

* 少なくとも `(data_size + 128) * 3480 * 2` lamports を保有するアカウントは**レント免除**となり(128 バイトはアカウントヘッダーです)、決して課金されません。
* レント免除しきい値を**下回る**アカウントは、各エポックでレントが課金されます。残高がゼロに達すると、そのアカウントは削除されます。

:::info
**ベストプラクティス:** 予期しないアカウント削除を避けるため、データアカウントには常にレント免除の最低額を上回る資金を入れておいてください。
:::

---

## コンピュートバジェット

各命令の実行は、コンピュートユニットで計測されます:

| パラメータ                                | 値          |
| ---------------------------------------- | ----------- |
| 命令あたりの最大コンピュートユニット         | `1,400,000` |
| 最大CPI(クロスプログラム呼び出し)深度      | `4`         |
| 最大プログラムサイズ                       | `10 MB`     |
| 最大アカウントデータサイズ                  | `10 MB`     |

コンピュートバジェットを超過したプログラムは停止され、トランザクションはリバートされます。

---

## パラメータまとめ

| パラメータ                    | 値           |
| --------------------------- | ------------ |
| `max_program_size`          | 10 MB        |
| `max_account_data_size`     | 10 MB        |
| `compute_budget_max`        | 1,400,000 CU |
| `max_cpi_depth`             | 4            |
| `lamports_per_byte_year`    | 3,480        |
| `rent_exemption_multiplier` | 2.0          |
| JSON-RPCポート               | 8899         |

---

## クロスVM相互運用性

SVMプログラムが EVM や QoreChain Native コントラクトを呼び出せるのは、ガバナンスの一覧にある場合のみです(テストネット、v3.3.0 から)。2026年12月11日時点で一覧にあるものはありませんでした。逆方向、つまり SVM プログラム<strong>への</strong>呼び出しは、テストネットにのみ存在します。

* EVM のコントラクトまたはアカウントから、`0x0901` ブリッジプリコンパイルを通じて、ガバナンスの許可リストにあるプログラムへ([EVM から SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)を参照)。
* 20 バイトアドレスを持つ QoreChain Native アカウントから、`MsgCrossVMCall` を使って。

v3.3.0 以降、QoreChain Native コントラクトは `MsgCrossVMCall` で SVM も呼び出せます(テストネット)。メインネットではクロスVM呼び出しは一切行えず、SVMレーンはオフです。全体の表とルールについては、[誰が何を呼び出せるか](/developer-guide/cross-vm-interoperability#who-can-call-what)を参照してください。

---

## 次のステップ

* [クロスVM相互運用性](/developer-guide/cross-vm-interoperability#who-can-call-what)：SVM への呼び出しを含め、どのクロスVM呼び出しが存在するか
* [EVM開発](/developer-guide/evm-development) — QoreChain上のSolidityスマートコントラクト
* [QoreChain Native開発](/developer-guide/cosmwasm-development) — Rustベースのwasmコントラクト
