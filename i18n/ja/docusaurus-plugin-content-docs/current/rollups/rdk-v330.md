---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 と v3.3.0"
sidebar_label: "v3.3.0 向け RDK"
sidebar_position: 12
---

# RDK 0.10.0 と v3.3.0

QoreChain v3.3.0 は、RDK でロールアップを構築する方にとって4つの点を変更します。新しいアカウントは、何よりも先に所有証明(proof of possession)付きでポスト量子鍵を登録します。手数料はすべてのキットでデフォルトが用意されます。based ロールアップは、バッチ報酬を prover と proposer に支払えます。Solidity コントラクトは、VM をまたいだコールバックを要求できます。RDK 0.10.0 は、この4つすべてに対応するキットのリリースです。このページでは、何が変わったか、どう使うか、各項目がどこで稼働しているかを説明します。

:::note v3.3.0 の稼働状況

* <strong>メインネット `qorechain-vladi`</strong>: v3.3.0 は高さ 4,881,500 で適用されます(ガバナンスによるアップグレード)。所有証明、ハイブリッド署名、クロス VM コールバック関数はこのアップグレードに含まれます。
* <strong>テストネット `qorechain-diana`</strong>: v3.3.0 は数週間前から稼働しており、このページの確認は 2026年12月21日 にここから読み取ったものです。
* <strong>メインネットでのクロス VM コール</strong>: v3.3.0 に組み込まれており、ガバナンスを通じて段階的にメインネットで開放されます。[コールバック付きクロス VM コール](#callback)を参照してください。

:::

## 変更点の概要 {#at-a-glance}

| 項目 | v3.3.0 以降の動作 |
| --- | --- |
| 鍵の登録 | 新しいアカウントが送れるのは、所有証明を含む `MsgRegisterPQCKeyV2` のみです。キットは、最初の実際のトランザクションの前に、これを単独のトランザクションとして送信します。 |
| 拒否 | 新しい、またはより明確なコード: pqc 8、pqc 20、pqc 231、sdk 13。 |
| 手数料 | 最低ガス価格はガス1あたり 0.1 uqor です。手数料を指定しない呼び出しは、キットがシミュレーションして価格を決めます。 |
| バッチ報酬 | based ロールアップは、バッチが提出される前にそのバッチへコミットしたアカウントに、データ手数料の一部を支払えます。 |
| クロス VM コールバック | `executeCrossVMCallWithCallback(uint8,string,bytes)`、セレクタ `0xe152b7a0`。 |
| 鍵の検査 | キットはすべてゼロのポスト量子鍵をローカルで拒否し、チェーンもすべてゼロの鍵を拒否します(弱い鍵は拒否されます)。 |

## RDK 0.10.0 のインストール {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| 言語 | パッケージ | 0.10.0 の状況 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | 公開済み |
| Python | `qorechain-rdk` | 公開済み |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | 公開済み（`v0.10.0`） |
| Rust | `qorechain-rdk` | 公開済み |
| Java | `io.github.qorechain:qorechain-rdk` | 0.9.1 は現在 Maven Central にあります。0.10.0 は1月初旬 |

2026年12月22日にレジストリで確認しました。上記の Java の行は、0.10.0 が Maven Central に公開されて(1月初旬)から初めて 0.10.0 をインストールします。それまでは 0.9.1 を使用してください。v3.3.0 向けのキットには、0.10.x 系の SDK(TypeScript では `^0.10.0`)と `qorechain-pqc` 0.2.x が必要です。`create-qorechain-rollup` 0.10.0 が作成するプロジェクトは、`@qorechain/rdk` の `^0.10.0` に依存します。リリースノートは [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0) にあります。

## 最初に所有証明付きで鍵を登録する {#registration}

v3.3.0 以降、ポスト量子鍵を持たないアカウントが送れるのは `MsgRegisterPQCKeyV2` だけです。これには所有証明(その鍵自身によるチェーン ID とアカウントへの署名)が含まれます。鍵が登録されるまで、そのアカウントからの他のメッセージはすべて拒否されます。キットがこれを代行します。アカウントにチェーン上の鍵がない場合、所有証明付きの登録を作成して単独のトランザクションとして送信し、その後で最初の実際のトランザクションを送信します。すでに登録済みの鍵は、そのまま使われます。

完全なフロー、証明の形式、エラーごとの手順は、鍵登録ガイドにあります: [鍵登録](/developer-guide/key-registration)。署名のルールは[ポスト量子署名](/developer-guide/post-quantum-signing)にあります。

遭遇する可能性のある拒否と、その正確な意味:

| コード | 意味 | 対処 |
| --- | --- | --- |
| pqc 231 | 所有証明がないか、検証に通りません。証明がない場合は CheckTx で拒否され、手数料は課金されません。無効な証明がブロックに入った場合は手数料がかかります。 | 登録する鍵で、チェーン ID とアカウントに対する証明に署名してください。 |
| pqc 8 | アカウントにはまだポスト量子鍵がないため、送れるのは鍵登録のみです(チェーンは "classical fallback not allowed" と表示します)。取り込み前に拒否され、手数料はかかりません。 | 先に鍵を登録してください。 |
| pqc 20 | アカウントは鍵を持っているため、すべてのトランザクションにハイブリッド署名が必要です(チェーンは "hybrid PQC signature required" と表示します)。取り込み前に拒否され、手数料はかかりません。 | ポスト量子鍵と従来型の鍵の両方で署名してください。 |
| sdk 13 | 手数料が最低ガス価格(ガス1あたり 0.1 uqor)を下回っています。取り込み前に拒否され、課金はありません。 | 手数料を引き上げるか、キットに価格を決めさせてください。 |
| pqc 7 | 鍵はすでに登録されています。チェーン上の鍵がそのアカウント自身のものであれば受け入れられます。そうでない場合は `MsgRotatePQCKey` を使ってください。 | 何もしないか、意図的にローテーションしてください。 |

すべてのキットは、シミュレーション時の拒否を、コード、種別、メッセージ、ヒントにデコードします。シミュレーションが拒否された場合、何も送信されません。

## デフォルトの手数料 {#fees}

チェーンは、ガス1あたり 0.1 uqor の最低ガス価格を強制します。これは両ネットワークのノード設定です。テストネットでは、`GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` が 2026年12月21日 に `minimum_gas_price` として `0.100000000000000000uqor` を返しました。値をハードコードせず、使用するノードから読み取ってください。

呼び出しで手数料を指定しない場合、5つのキットすべてが同じ動作をします。

1. トランザクションをシミュレーションします。
2. 推定ガスに 1.4 を掛けた量を、最低ガス価格で支払います。
3. ノードが推定値を返さない場合は、200000 ガスにフォールバックします。これは不足することが多く(ハイブリッドのデポジットにはより多く必要です)、トランザクションはガス切れになり、手数料は支払われたままになります。シミュレーションが使えない場合は、手数料を自分で指定してください。

TypeScript では `fee: "auto"` がこれにあたり、デフォルトです。Python、Go、Rust、Java は 0.10.0 で同じ動作を獲得しました。独自の手数料を渡すこともできます。

ロールアップモジュールには独自のパラメータがあり、公開されています。ライブで読み取ってください: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`。これには、投稿データのバイトあたり手数料、最低提出者ボンド、下記のバッチ報酬設定が含まれます。

## based ロールアップのバッチ報酬 {#batch-rewards}

based ロールアップとは、チェーンがトランザクションの順序を決めるロールアップです([v3.2.8 の RDK](/rollups/rdk-v328)を参照)。v3.3.0 以降、このようなロールアップは、それを消費するバッチのために、すべての投稿のデータ手数料の一部を保持します。prover の取り分は zk ロールアップの prover に、proposer の取り分はそれ以外のロールアップの proposer に支払われます。

テストネットでは、2026年12月21日 に `GET /qorechain/rdk/v1/params` が次を返しました。

| パラメータ | 読み取った値 | 意味 |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | prover の取り分(ベーシスポイント、10%)。 |
| `proposer_reward_bps` | 1000 | proposer の取り分(ベーシスポイント、10%)。 |
| `batch_rewards_off` | false | 報酬は有効です。 |
| `batch_reward_commit_ttl_blocks` | 1200 | コミットメントが失効するまでのブロック数。 |

これらをハードコードしないでください。使用するノードから読み取ってください。`batch_rewards_off` が true の場合、チェーンは報酬メッセージを rdk 56 で拒否します。

### 仕組み {#batch-rewards-flow}

1. <strong>コミット。</strong> 報酬を受け取りたいアカウントが `MsgCommitBatchReward` を送信します。コミットメントは、チェーン ID、バッチの全内容、そのアカウント自身のアドレスにわたります。
2. <strong>提出。</strong> 後のブロックで、`reward_to` をそのアカウントに設定してバッチを提出します。チェーンは、提出されたバッチに対してコミットメントを検証します。
3. <strong>支払い。</strong> バッチがファイナルになると、報酬は `reward_to` に支払われます。
4. <strong>必要なら請求。</strong> `reward_to` なしで提出されたバッチは、ファイナルになった後、コミットしたアカウントが `MsgClaimBatchReward` で1回だけ請求します。

コミットメントには、2つのルールが同時に適用されます。

* 次のバッチインデックスから15先まで(next から next+15)のバッチインデックスを指定しなければなりません。
* `batch_reward_commit_ttl_blocks` ブロック後に失効します。値は params から読み取ってください。失効したコミットメントは、ブロックごとに数件ずつ削除されます。

コミットメントはバッチの内容を対象としているため、メモリプールで待機中のバッチをコピーしてその報酬を奪うことは誰にもできません。誰もコミットしなかったバッチは通常どおり決済され、誰にも支払われません。

| コード | 意味 | 対処 |
| --- | --- | --- |
| rdk 56 | この高さではバッチ報酬が有効ではありません。 | ネットワークが有効にするまで待ってください。 |
| rdk 57 | バッチ報酬のコミットメントが無効です。 | 前のブロックで、最大15先までのインデックスに対して、実際に提出されるとおりのバッチにコミットしてください。 |
| rdk 58 | 受取人が提出時に確定しており、バッチがファイナルのため、報酬を請求できません。 | 請求できるのはコミットしたアカウントのみで、1回だけ、かつ提出時に受取人が指定されなかった場合に限ります。 |

## 最小限の例 {#examples}

0.10.0 キットでの呼び出しの形を示します。同じフローは 2026年12月20日にテストネットで、5つの言語すべての 0.10.0 ビルドを使って実行しました([テストネットでの実行](#evidence)を参照)。

TypeScript、まず所有証明付きの鍵登録、次に `rewardTo` 付きのバッチ:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

ニーモニックとポスト量子鍵は、ソースファイルではなく、環境変数またはキーストアに保管してください。

## コールバック付きクロス VM コール {#callback}

クロス VM コールの後にコールバックを受ける必要があるコントラクトは、通常の `executeCrossVMCall` の代わりに `executeCrossVMCallWithCallback(uint8,string,bytes)`(セレクタ `0xe152b7a0`)を使います。引数と戻り値は同じです。このようなコントラクトは、再入されることを前提に書かなければなりません。通常のコールは変更ありません。TypeScript では、`encodeCrossVmCalldata({ ..., callback: true })` でエンコードします。コールバックを要求するために、ターゲット VM のビット 0x80 を設定してはいけません。チェーンはそのターゲットを拒否します。

稼働状況: テストネットでは現在稼働中です。メインネットでは v3.3.0 に組み込まれており、ガバナンスを通じて段階的に開放されます。実行済みのトランザクション付きの完全なコントラクトガイドは、[コールバック付きクロス VM コール](/developer-guide/cross-vm-callback)です。通常のコール向けの RDK ヘルパーは [Multi-VM](/rollups/multi-vm) にあります。

## 0.10.0 のその他の内容 {#also}

* <strong>安全な再送</strong>: ブロードキャスト結果が不明な場合(`checkBeforeResend`)、キットは再送の前にトランザクションを検索します。
* <strong>ロールアップ作成のバーン</strong>: キットはバーンイベントを両方の形式で読み取ります。メインネットの高さ 4,881,500 以降、イベントには `rollup_id` が含まれます。それより古いブロックには含まれません。
* <strong>決済レシート</strong>: まだファイナルになっていないバッチ向けです。[決済レシート](/rollups/settlement-receipts)を参照してください。

## テストネットでの実行 {#evidence}

テストネット `qorechain-diana` で 2026年12月20日に、所有証明付きの鍵登録を 0.10.0 ビルドで5つの言語すべてで実行しました。登録と最初のデポジットは、それぞれコード 0 を返しました(ハッシュの先頭と末尾、ブロック高):

| 言語 | 登録 | デポジット |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

`reward_to` 付きのバッチがコミットされ(E10FF1E3…5826 @12,210,203)、提出され(B432759C…8408 @12,210,207)、報酬の請求は 7577 uqor でした。ロールアップ作成時のバーン(7D7AFC7B…8DEC @12,210,182)には `rollup_id` が含まれます。Java の実行は 0.10.0 ビルドを使用しました。Maven Central のリリースは1月初旬に続きます。

## 制限事項 {#limits}

* Maven Central の Java は、1月初旬まで 0.9.1 のままです。バージョンに依存する前に、レジストリを確認してください。
* バッチ報酬は、ロールアップが based であること、およびネットワークで有効になっていること(`batch_rewards_off` が false)に依存します。
* クロス VM コールは、まだメインネットで開放されていません。
