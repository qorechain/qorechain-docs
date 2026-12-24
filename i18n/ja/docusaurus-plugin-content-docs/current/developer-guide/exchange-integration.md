---
slug: /developer-guide/exchange-integration
title: 取引所・インテグレーター向けガイド
sidebar_label: 取引所統合
sidebar_position: 11
---

# 取引所・インテグレーター向けガイド

取引所、カストディアン、決済インテグレーターが QOR を上場し、入金と出金を処理するために必要なすべて — インターフェースの選択、安全な入金検知、そして出金の署名について解説します。

:::note
本ガイドは **`qorechain-vladi`** メインネット(初回ローンチは2026年6月7日、現行チェーンの最初のブロックは2026年6月29日。ノードリリース **v3.3.0**、2026年12月22日にガバナンス提案 22 によりブロック高 4,881,500 で適用。その前の v3.2.10 は2026年12月9日に緊急ガバナンス提案 21 によりブロック高 4,653,500 で、v3.2.9 は2026年11月26日にブロック高 4,420,000 で、v3.2.8 は2026年11月18日にブロック高 4,273,000 で、v3.2.7 は2026年11月12日にブロック高 4,164,600 で、v3.2.6 は2026年11月4日にブロック高 4,020,000 で、v3.2.5 は2026年10月29日にブロック高 3,906,833 で、v3.2.4 は2026年10月23日にブロック高 3,742,566 で、v3.2.3 は2026年10月20日にブロック高 3,662,051 で適用)を対象としています。まず **`qorechain-diana`** テストネットでフロー全体をリハーサルしてください。テストネットは 2026 年 12 月 8 日から **v3.3.0** を実行しており(v3.2.10 は 11 月 24 日から、v3.2.9 は 11 月 20 日から、v3.2.8 は 11 月 12 日から、v3.2.7 は 11 月 6 日から、v3.2.6 は 10 月 27 日から、v3.2.5 は 2026 年 10 月 26 日に適用)、2026 年 10 月 19 日から v3.2.4 を実行しているため、以下に挙げる v3.2.2 から v3.2.4 の変更は両ネットワークに適用されます(両ネットワークのエンドポイントは [ネットワーク](/appendix/networks#public-endpoints) に記載されています)。自前のフルノードを運用する場合は、ダウンロードマニフェストが推奨するリリースに保ち、その `minCompatible`(メインネットは **3.2.10**(マニフェストの `version` は 3.3.0)、テストネットは **3.3.0**。メインネットは 2026 年 12 月 22 日に確認)を決して下回らないようにしてください。古いノードはチェーンのアップグレードに追従できず、アップグレード高で停止します。詳しくは [ノードの運用](/developer-guide/running-a-node#upgrades) を参照してください。

**v3.2.2 と v3.2.3 でインテグレーターにとって変わったこと**(署名フォーマット、アドレス、小数点桁数、メモ、手数料はいずれも変更ありません):

* **保護されていない(EIP-155 以前の)Ethereum トランザクションは、メンプールでもブロック実行でも拒否されます**(v3.2.2)。入金者のウォレットはチェーン ID 付きで署名する必要があります。現行のウォレットはすべてそうしています。
* **モジュールアカウントは EVM 経由で取得できません**(v3.2.2)。モジュールアカウントのアドレスを入金アドレスや出金アドレスとして使用しないでください。
* **ベスティングアカウントは署名者自身に対してのみ作成できます**(v3.2.3)。3 つのベスティング作成メッセージは、現在メインネットのサーキットブレーカーのリストにも入っています。
* **アカウントが鍵を持つと、PQC 鍵メッセージにはハイブリッド署名が必要です**(v3.2.3): [ポスト量子署名](/developer-guide/post-quantum-signing#key-integrity) を参照してください。ホットウォレットの鍵は、早い段階で一度だけ登録してください。
* **EVM ウィンドウにはスコープを設定できます**(v3.2.3): 通常の QOR だけを送るホットウォレットは `native_only` ウィンドウを開けます。[EVM 開発](/developer-guide/evm-development#evm-window) を参照してください。

**v3.2.4 でインテグレーターにとって変わること**(テストネットでは 2026 年 10 月 19 日から、メインネットでは 2026 年 10 月 23 日から)。トランザクションの署名、アドレス、小数点桁数、メモ、手数料は変更ありません。また、入金の検知方法や、出金の署名・ブロードキャスト方法も変わりません。

* **任意のステーキングロック(新モジュール `x/stakingtier`)。** 委任者は、委任の一部を 3 か月、6 か月、または 12 か月ロックできます(最小ロックは 10 QOR、委任者あたり未解除のロックは最大 16 件)。ロックを作成しないアカウントには何も起こりません。ロックが開いている間、その金額は、いかなる経路(通常のトランザクション、`authz`、グループ、コントラクト)でも**委任解除も再委任もできません**。ロックを早期に終了すると、ロックされたステークからペナルティがバーンされます。したがって、顧客の資金をステークするカストディアンは、返却が必要になる可能性のある部分をロックしないでください。パラメーターは `GET /qorechain/stakingtier/v1/params` で読み取れます。
* **新しいバーンソース `staking_tier_penalty`** が、早期のロック解除が行われるとバーン統計に現れます。バーンソースを列挙する供給量照合ジョブは、未知のソース名を受け入れるようにしてください。
* 自前で運用するノード向けの**ノードローカルの JSON-RPC 制限**: 256 KiB を超えるリクエストボディは拒否されます(HTTP 413)。同時に処理されるリクエストは最大 256 件で、それを超えると HTTP 503 が返されます。また、4 を超えるトピック位置、1 つの位置に 1000 を超える候補、または 1000 を超えるアドレスを持つ `eth_getLogs` または `eth_newFilter` のフィルターは拒否されます。制限は `app.toml` の `[json-rpc]` セクションで設定できます([ノードの運用](/developer-guide/running-a-node#exposing-endpoints-for-integration) を参照)。長いアドレスリストで `eth_getLogs` をポーリングする入金スキャナーは、リストを分割してください。
* **重複した鍵登録は、手数料が支払われる前に拒否されます。** v3.2.4 を実行するノードは、アカウントがすでに登録している公開鍵とまったく同じものを含む `MsgRegisterPQCKeyV2` を、ブロードキャスト時に、チェーンが返したはずのエラー(PQC コード 7、アカウントはすでに存在)で拒否し、手数料も課しません。後述の推奨どおり、ホットウォレットの鍵を登録する前に `GET /qorechain/pqc/v1/account/{address}` を確認してください。
* **所有フラグ。** アカウントレコードに `possession_proven` フィールドが加わり、登録時に所有証明が検証されたかどうかを示します。誰が送受信できるかは変わりません。[ポスト量子署名](/developer-guide/post-quantum-signing#proof-of-possession) を参照してください。

**テストネット限定: `qorechain-diana` 上のその他のデノミネーション(v3.2.8)。** テストネットには `uqor` 以外も存在します。ERC-20 トークンペアとして登録され、`erc20:<EIP-55 0x address>` という名前のバンクデノムとして公開される 3 つのテストトークン(fUSD、fETH、fBTC)に加え、その他の ERC-20 テストトークンと IBC テストトークンです。これらは価値のないテストトークンで、メインネットにはこれらのいずれもありません(そのバンク供給量は `uqor` のみです)。テストネットで入金スキャナーをリハーサルする場合は、デノムをキーの一部として扱い、後述のルールを守ってください。`uqor` のみを計上し、それ以外のデノムはすべて拒否します。`erc20:` デノムは**大文字小文字を区別します**(アドレスを小文字にした表記は、別の未知のデノムです)。また、`MsgConvertERC20` で ERC-20 残高をバンクコインに変換するには、送信者を `qor1` bech32 アドレスで指定する必要があります。詳細と 3 つのコントラクトアドレス: [EVM 開発](/developer-guide/evm-development#fest-tokens)。
:::

## 統合パスの選択 {#choosing-a-path}

QoreChain は、**単一の統合ネイティブ QOR 残高**を 3 つのインターフェースを通じて公開する単一のチェーンです。**同じ秘密鍵が同じ資金を管理**しており、Cosmos(`qor1...`)、EVM(`0x...`)、SVM(base58)の各アドレスで利用できます — 自社のスタックに合ったインターフェースを選択してください。

| | **A) Cosmos(ネイティブ)** | **B) EVM** | **C) SVM(Solana VM)** |
|---|---|---|---|
| アドレス | `qor1...`(bech32) | `0x...`(Ethereum) | Solana base58(同一の鍵) |
| 小数点桁数(ネイティブ QOR) | **6**(`uqor`) | **18**(wei 方式) | **9**(lamports; 1 uqor = 1,000 lamports) |
| ツーリング | Cosmos SDK / CosmJS | **標準的な Ethereum**(ethers/web3、MetaMask) | `@solana/web3.js` |
| 出金の署名 | **ハイブリッド PQC が必須**(ML-DSA-87 + secp256k1) | **標準の secp256k1 / EIP-155。ただし、開いている PQC 認可ウィンドウ内に限る**(登録済みの ML-DSA 鍵 + ハイブリッド署名された Cosmos メッセージで開かれたウィンドウ) | Cosmos tx またはノード上での送信経由(レーンはメインネットでは閉鎖) |
| メモ / タグ対応 | **あり**(共有アドレス + メモ) | なし(ユーザーごとに 1 アドレス) | なし(ユーザーごとに 1 アドレス) |
| 入金検知 | `MsgSend` イベントをスキャン | `eth_getBlockByNumber` でブロックをスキャン | `getBalance` / `getSignaturesForAddress` |
| 最適な用途 | Cosmos ネイティブのプラットフォーム | **既存の EVM 統合を持つプラットフォーム** | Solana ツーリングのプラットフォーム |

**推奨:** 出金には<strong>パス A(Cosmos)</strong>を使用してください。これはネイティブルートであり、メモベースの共有入金アドレスを備えています。v3.2.0 以降、EVM レーン(パス B)でも、登録済みの ML-DSA-87 鍵と、開かれた上限付きの **EVM 認可ウィンドウ**が必要になり、このウィンドウはハイブリッド署名された Cosmos レーンのメッセージでしか開けません。そのため、EVM の出金レールにはパス A と同じポスト量子署名スタックに**加えて**ウィンドウ管理が必要です([パス B](#path-b-evm) と [EVM 認可ウィンドウ](/developer-guide/evm-development#evm-window) を参照)。パス B は、標準的な Ethereum ツーリングによる**入金検知**には引き続き適しています。パス C(SVM)はネイティブ QOR インターフェースですが、**そのトランザクションレーンはメインネットでは閉鎖されています**([パス C](#path-c-svm) を参照)。メインネットでは、パス A、または入金検知にはパス B を使用してください。

3 つのインターフェースは**相互排他ではありません** — 同じ鍵の `0x` 形式、`qor1` 形式、SVM 形式のいずれに送られた資金も、同一の残高です。

## ノードの運用 {#node}

本番環境の統合では、サードパーティのエンドポイントではなく、**自前の同期済みノード**に対して入金を検証すべきです。[メインネットへの接続](/getting-started/connecting-to-mainnet) に従ってください — ビルド済みバイナリバンドル(SHA-256 チェックサム付き)、ジェネシス、公開ピア、手数料フロア(`0.1uqor`)、高速ブートストラップのためのステートシンクを網羅しています（公開されているメインネットのスナップショットは 2026 年 8 月 21 日のものであるため、ステートシンクを推奨します）。非バリデータのフルノードの運用にライセンスは不要です。

QoreChain は**即時ファイナリティ**(リオーグなし)を備えているため、**1 確認で確定**です。1〜2 ブロック待てば十分な運用マージンが得られます。

### v3.3.0 のノード設定 {#v330-node-settings}

メインネットは 2026 年 12 月 22 日に高さ 4,881,500 で v3.3.0 を適用しました(ガバナンス提案 22)。自前のノードを運用する取引所にとって重要な設定は 3 つあります。ノード運用の完全なガイドは[v3.3.0 でのノード運用](/developer-guide/node-operators-v330)です。

* <strong>検索の上限。</strong>`tx_search` と `block_search` は、一致する結果が `max_search_matches`(`config.toml` の `[rpc]`、デフォルト 100,000。0 で無効)を超えるクエリを拒否します。入金のスキャナーやアカウント履歴のクエリには、高さの範囲 `tx.height >= A AND tx.height <= B` を加えてください。範囲なしで 100,000 件に一致するクエリに比べて、約 15 倍低コストです。2026 年 12 月 20 日にテストネットで読み取った結果: `tx.height>0` はエラー `the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)` を返し、10 ブロックの範囲ではそのトランザクションが返ります。ノード側では、`tx-search-max-concurrent`(`app.toml` の `[qorechain]`、デフォルト 2)が、同時に実行される REST と gRPC のトランザクション検索の数を制限します。
* <strong>ステートシンクにはポスト量子の信頼の起点が必要です。</strong>`[statesync]` に `trust_pq_hash`(`GET /pq_commit?height=<trust_height>` の `keys.binding` の後半 64 桁の 16 進数。信頼できる 2 つのノードから読み取ります)を設定するか、ネットワークがポスト量子コンセンサスを一度もスケジュールしていない間に限り `allow_classical_only = true` を設定します。どちらもない場合、ノードは起動しません。メインネットとテストネットはいずれもポスト量子コンセンサスが有効なので、`trust_pq_hash` を設定し、メインネットでは信頼する高さを 4,924,700 以降にしてください。
* <strong>Docker。</strong>`docker-compose.node.yml` は、同じ選択のために `TRUST_PQ_HASH` と `ALLOW_CLASSICAL_ONLY`(`1` を設定)を受け取り、ライトクライアントの信頼期間のために `TRUST_PERIOD`(デフォルト `168h0m0s`)を受け取ります。`TRUST_PQ_HASH` と `ALLOW_CLASSICAL_ONLY` の両方が設定されている場合は、ポスト量子の起点が優先されます。

## パス A — Cosmos(ネイティブ) {#path-a-cosmos}

REST のベース URL: `https://api.qore.host`(または自ノード上の `http://localhost:1317`)。

### 入金の監視

```bash
# latest height
curl -s https://rpc.qore.host/status | jq -r .result.sync_info.latest_block_height

# all txs in a height (deposit scanning)
curl -s "https://api.qore.host/cosmos/tx/v1beta1/txs/block/{HEIGHT}" | jq '.txs'

# incoming transfers to an address
curl -s "https://api.qore.host/cosmos/tx/v1beta1/txs?query=transfer.recipient='qor1...'&limit=50" | jq '.tx_responses[].txhash'

# balance (uqor — divide by 1e6 for QOR)
curl -s "https://api.qore.host/cosmos/bank/v1beta1/balances/qor1.../by_denom?denom=uqor" | jq -r .balance.amount
```

### 偽入金対策チェックリスト {#anti-fake-deposit}

以下の**すべて**が成立する場合に**のみ**入金を計上してください:

1. **`tx_response.code == 0`** — トランザクションが成功していること。失敗した tx は決して計上しないでください。
2. メッセージが **`/cosmos.bank.v1beta1.MsgSend`**(または `MsgMultiSend` の output)であること — コントラクト呼び出しや他のモジュールではないこと。
3. **`to_address`** が自社の入金アドレスと一致し、(共有アドレスモデルの場合)**`memo`** がユーザーと一致すること。
4. **`denom == "uqor"`** であり、`amount` が計上する金額であること(uqor → QOR には ÷ 10⁶)。`erc20:...` や `ibc/...` の denom を含め、それ以外の denom は拒否してください(テストネットにはそのような denom があります。メインネットには現在ありませんが、このルールがそれに依存してはなりません)。
5. tx が**コミット済みブロック**に含まれていること(`height` が存在し、最新のコミット済み高さ以下であること)。ファイナリティは即時 — 1 確認で確定です。マージンとして 1〜2 ブロック待ってください。
6. **transfer イベント**(`coin_received` / `coin_spent`)から金額を再計算し、メッセージの金額と突合すること — 単一のフィールドやメモだけを決して信用しないでください。
7. tx ハッシュの存在を、**自前の**同期済みノードに対して `GET /cosmos/tx/v1beta1/txs/{hash}` で確認すること。

### 出金 — ハイブリッド PQC 署名 {#cosmos-withdrawals}

メインネットは cosmos トランザクションに**ポスト量子署名**を強制しています(`allow_classical_fallback = false`)。すべての出金には**ハイブリッド署名** — ML-DSA-87(Dilithium-5、FIPS-204)**に加えて** secp256k1 — が必要です。入金にはこれは**不要**です(チェーンを監視するだけです)。

署名ライブラリは [**`@qorechain/wallet-adapter`**](https://github.com/qorechain/qorechain-wallet-adapter)(npm)で、FIPS-204 プリミティブのために `@qorechain/pqc` を取り込みます:

```bash
npm i @qorechain/wallet-adapter @qorechain/pqc @cosmjs/proto-signing@0.32 @cosmjs/stargate@0.32 cosmjs-types@0.9.0
# pin the cosmjs packages to 0.32 (the adapter's peer range) and cosmjs-types to 0.9.x — 0.10 breaks the subpath imports the adapter uses
```

署名は(`qorechaind tx pqc cosign` を反映した)**2 ステップ**のフローです:

**ステップ 1 — ホットウォレットごとに 1 回だけ: ML-DSA-87 鍵を登録します。** この単一の登録トランザクションは**クラシカル署名**です(まだ鍵を持たないアカウントに対するブートストラップ免除。鍵が存在した後は、以降の鍵メッセージはすべてハイブリッド署名が必要です): メッセージは `/qorechain.pqc.v1.MsgRegisterPQCKeyV2` で、内容は `{sender, public_key, algorithm_id: 1, key_type: "hybrid"}` と `proof_of_possession` です。`proof_of_possession` は、v3.3.0 以降は両ネットワークで必須です（メインネットでは高さ 4,881,500 から。これがない登録はブロックに入る前に拒否され、手数料はかかりません。ブロックに含まれた無効な証明は `pqc` コード 231 で、手数料がかかります）。[所有証明](/developer-guide/post-quantum-signing#proof-of-possession)を参照してください。ML-DSA 鍵は既存のシークレットから復元可能なように決定論的に導出してください — 例: `seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + mnemonic)`、次に `mldsa.keygen(seed)` — そしてシードをホットウォレット鍵と併せて保管してください。登録は明示的に行うものです。ハイブリッドトランザクションが初めて現れたときに鍵が自動的に登録されることはなく、トランザクションに埋め込まれた鍵は登録されたことになりません。チェーンは `classical_only` の鍵と、ポスト量子保護をまったく提供しない鍵を拒否し(コード 230)、任意の所有証明が添付されている場合はそれを検証します(CLI: `qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`。`@qorechain/sdk` 0.9.0 以降は、ネットワークが v3.2.3 を適用した後は `ensurePqcRegistered` を通じて自動的に所有証明を添付し、`@qorechain/wallet-adapter` 0.6.1 は構築しないため、テストネットでは自分で追加してください)。ガスは明示的に設定してください(2,592 バイトの鍵にはデフォルトの 200,000 を超えるガスが必要です。CLI では `--gas 600000`、コードではガスリミット 600,000、手数料は少なくとも gas × 0.1 uqor、つまり 60,000 uqor を使用してください)。

**ステップ 2 — 以降のすべての出金: `MsgSend` をハイブリッド署名します。** アダプターは通常の secp256k1 `signDirect` の*前に* ML-DSA-87 署名を tx-body 拡張に組み込むため、既存の署名器はそのまま使えます:

```js
import { QoreChainSigner } from "@qorechain/wallet-adapter";
import { MsgSend } from "cosmjs-types/cosmos/bank/v1beta1/tx.js";

// pqc = { publicKey, secretKey } from mldsa.keygen(seed)
// accountNumber + sequence from the auth query
const signer = new QoreChainSigner({ wallet, chainId: "qorechain-vladi",
  rest: "https://api.qore.host",   // used to pick the network's hybrid sign-bytes form (required on mainnet and testnet)
  address, pubkeySecp256k1, accountNumber, pqc });
const txBytes = await signer.signHybrid({
  messages: [{ typeUrl: "/cosmos.bank.v1beta1.MsgSend",
    value: MsgSend.encode(MsgSend.fromPartial({ fromAddress, toAddress,
      amount: [{ denom: "uqor", amount: "1000000" }] })).finish() }],
  fee: { amount: [{ denom: "uqor", amount: "40000" }], gasLimit: 400000n },
  sequence });
```

署名済みバイト列をブロードキャストします:

```bash
curl -s -X POST https://api.qore.host/cosmos/tx/v1beta1/txs \
  -H 'Content-Type: application/json' \
  -d '{"tx_bytes":"<base64-signed-tx>","mode":"BROADCAST_MODE_SYNC"}' | jq .tx_response.code
# 0 => accepted into the mempool
# code 20 "hybrid PQC signature required" => the transaction carries no PQC extension
#   (a classical-only transaction is refused; only the key registration itself is exempt)
# code 21 => the PQC half did not verify (wrong key or sign-bytes form), see the troubleshooting link below
```

その後、`GET /cosmos/tx/v1beta1/txs/{hash}` を、`code == 0` でブロックに現れるまでポーリングしてください。

HSM や別言語のカスタム署名器の場合は、スタンドアロンの [**`qorechain-pqc`**](/developer-guide/post-quantum-signing) FIPS-204 ライブラリ(npm、PyPI、crates.io、Maven Central、Go)を使用し、同じ拡張を組み立ててください。チェーンは hedged か決定論的かにかかわらず、有効な FIPS-204 ML-DSA-87 署名をすべて受け入れます。決定論的に署名する(FIPS-204 §3.4、ライブラリのデフォルト)と、署名と tx ハッシュが再現可能になります。[決定論的署名](/developer-guide/post-quantum-signing#deterministic-signing) を参照し、ハイブリッドトランザクションが拒否された場合は [コード 21 のトラブルシューティング](/developer-guide/post-quantum-signing#code-21) を参照してください。

### サーバーサイドの代替手段: `@qorechain/chain-bridge` {#chain-bridge}

完全にサーバーサイドで動作するホットウォレットワーカー(ブラウザウォレット不使用)向けに、**`@qorechain/chain-bridge`**(npm)はフロー全体 — 鍵導出、ハイブリッド署名、ブロードキャスト — を 1 回の呼び出しにまとめます。純粋な JavaScript(ネイティブアドオンなし)で、サーバーレスワーカーに適しています:

```js
import { ChainBridge } from "@qorechain/chain-bridge";

const bridge = new ChainBridge({
  cosmosRpc: "https://rpc.qore.host",       // or your own node
  cosmosRest: "https://api.qore.host",      // used to pick the network's hybrid sign-bytes form (required on mainnet and testnet)
  chainId: "qorechain-vladi",
  signerMnemonic: process.env.HOT_WALLET_MNEMONIC,  // from your secrets manager
});

// One call: derives the canonical ML-DSA-87 key, hybrid-signs the MsgSend, and broadcasts.
// Amounts are in uqor (6 decimals). Register the key beforehand with bridge.registerPqc({ mnemonic }).
const { txHash } = await bridge.sendTokens({
  to: "qor1recipient...",
  amountUqor: "1000000",   // 1 QOR
});
```

アカウントにまだ登録済みの鍵がない場合、ライブラリ自身が明示的な `MsgRegisterPQCKeyV2` トランザクションを送信して 1 回リトライします。これはライブラリの動作であり、チェーンの動作ではないため、ホットウォレットのレールでは、最初の出金の前に鍵を事前に登録し、確認(`GET /qorechain/pqc/v1/account/{address}`)しておくべきです。`chain-bridge` 0.2.3 以降では、`cosmosRest` を設定していれば、ネットワークが v3.2.3 を適用した後は登録に所有証明が付き、再登録の前にライブラリがチェーンを読み取ります。アカウントがすでに、ニーモニックの正規の鍵でもレガシー鍵でもない鍵を保持している場合は、`pqc_key_mismatch` をスローし、何も送信しません(重複した登録は手数料がかかり、拒否されます)。`chain-bridge`(≥0.1.1)は、スタックの他の部分と同じ正規のアドレス紐付け PQC 導出 — `SHAKE-256("qorechain:pqc:v1|address|mnemonic")` — を使用するため、鍵はニーモニックから `qorechaind tx pqc recover-key` で復元できます。旧ツーリングで登録されたアカウントは自動的に処理され(レガシー鍵フォールバック)、[`MsgRotatePQCKey`](/developer-guide/post-quantum-signing#key-rotation) で正規の鍵へ一度だけ移行できます。

## パス B — EVM {#path-b-evm}

`https://evm.qore.host`(チェーン ID **9801**)または自ノードのポート 8545 に対する標準的な Ethereum 統合です。

* **小数点桁数:** ネイティブ QOR は EVM レール上では **18 桁**です(1 uqor = 10¹² wei)。これを誤ると入金が 10¹² 倍の係数で誤計上されます。
* **入金:** `eth_getBlockByNumber` でブロックをスキャンし、自社アドレスへのネイティブ送金を検出します。`eth_getTransactionReceipt`(`status == 0x1`)で確認してください。入金者自身の EVM トランザクションにもウィンドウのルールが適用されるため、アカウントに登録済みの鍵も開いているウィンドウもないユーザーは、EVM レーンから入金を送ることができず(代わりに Cosmos レーンを使用できます)、チェーン ID なしで署名されたトランザクション(EIP-155 以前)は完全に拒否されます。ウィンドウにはスコープを設定できる(`native_only`、`allowed_targets`)ため、受理された入金は常にネイティブ送金か、ウィンドウが許可する呼び出しです。それでも、想定に頼らずレシートを読んでください。
* **出金:** 標準の secp256k1 / EIP-155 署名。**ただし、登録済みの ML-DSA-87 鍵と開いている EVM 認可ウィンドウを持つアカウントからに限ります**(v3.2.0 以降。[EVM 認可ウィンドウ](/developer-guide/evm-development#evm-window) と、[はじめてのトランザクション](/getting-started/first-transaction#evm-window) のウォークスルーを参照)。ウィンドウ外のトランザクションは拒否されます(codespace `pqc`、コード 26、27 または 28)。ウィンドウはハイブリッド署名された Cosmos レーンのトランザクションで開く必要があるため、パス B でもポスト量子署名の必要性はなくなりません。`max-value` は、ウィンドウ内で予定しているすべての出金の金額に最大手数料(ガスリミット × ガスあたりの最大手数料)を加えた額をまかなえるように設定し(通常の QOR だけを送るホットウォレットの場合は、開くときに `--native-only` を追加してください)、ホットウォレットがバッチの途中で枯渇しないよう `GET /qorechain/pqc/v1/evm_window/{address}` を監視してください。ウィンドウを開くとアカウントの sequence(EVM nonce でもあります)が進むため、nonce はウィンドウが開いた後に読み取ってください。
* **偽入金対策:** レシートのステータスを検証し、移動した value が(インデックスしていない ERC-20 イベントではなく)**ネイティブ**送金であることを確認し、自前のノードに対して照合してください。
* **アドレスのマッピング:** `0x` アドレスと `qor1` アドレスは同一アカウントの 2 つのエンコーディングであり、資金は共有されます。[EVM 開発](/developer-guide/evm-development) を参照してください。

## パス C — SVM(Solana 互換) {#path-c-svm}

:::caution SVM レーンはメインネットでは閉鎖されています
SVM トランザクションレーンは**メインネットでは閉鎖されています**（SVM パラメータで `enabled` が `false`。2026 年 11 月 29 日に確認）。このレーンへのトランザクションは `code 11, "SVM module is disabled"` を返します。テストネットでは開放されているので、そこで試すことができます。レーンが閉鎖されている間は、パス C 上にメインネットの入出金レールを構築**しないでください**。代わりに **パス A(Cosmos)** または **パス B(EVM)** を使用してください。読み取り系エンドポイント(例: `getBalance`)は引き続き応答する場合がありますが、レーンが閉鎖されている間は、SVM に対してメインネットの入金検知や出金フローを構築しないでください。現在の状態は `GET /qorechain/svm/v1/params` で確認してください。
:::

v3.1.82 以降、SVM インターフェースは**ネイティブ QOR** を提供します([SVM インターフェース上のネイティブ QOR](/developer-guide/svm-development#native-qor) を参照):

* **残高:** `getBalance` は lamports を返します(QOR には ÷ 10⁹; 1 uqor = 1,000 lamports)。
* **入金:** `getSignaturesForAddress` でアドレスのトランザクション履歴を取得できます。System Program の送金がネイティブ QOR を移動させます。
* パブリックメインネットのエンドポイント(`https://svm.qore.host`)は**読み取り専用**です。テストネットでの送信については、[テストネットの SVM](/developer-guide/svm-testnet-v329#relay)を参照してください。

## フローの概要 {#flow-summary}

| 操作 | パス | 署名は必要? |
|---|---|---|
| **入金**(ユーザー → プラットフォーム) | 同期済みノードで自社アドレスへの送金を監視(Cosmos ではメモも) | 不要 — 監視のみ |
| **出金**(プラットフォーム → ユーザー) | 送金を組み立て、オフラインで署名し、ブロードキャスト | Cosmos: ハイブリッド PQC · EVM: PQC 認可ウィンドウ内での標準の secp256k1 |
| **残高 / スイープ** | REST / EVM / SVM の残高照会 + 送金 | スイープ時のみ署名 |

## 関連ページ

* [メインネットへの接続](/getting-started/connecting-to-mainnet) — ノードのセットアップ、ダウンロード、スナップショット
* [ノードの運用](/developer-guide/running-a-node) — デプロイ、プルーニング、インデックス作成
* [ポスト量子署名](/developer-guide/post-quantum-signing) — ハイブリッド出金を支える FIPS-204 ライブラリ
* [ネットワーク](/appendix/networks) — チェーン ID、エンドポイント、インターフェースごとの小数点桁数
