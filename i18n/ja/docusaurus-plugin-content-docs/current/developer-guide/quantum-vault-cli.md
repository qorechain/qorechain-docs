---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: CLI ウォークスルーとリファレンス"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: CLI ウォークスルーとリファレンス {#top}

Quantum Vault は、コインを遅延の向こう側に保管します。出金はすべてリクエストとなり、あなたが選んだ遅延時間だけ待機します。その間に、あなた(またはウォッチタワー)がそれを確認し、止めることができます。オフラインで保管した第二の鍵があれば、ボールト全体を固定のアドレスへ即座にスイープできます。このページはコマンドライン向けガイドです。ボールトのライフサイクルの順にすべてのコマンドを説明し、続けてクエリ、REST ルート、メッセージ、イベント、エラーコード、ダイジェスト形式、ウォッチタワー用スクリプト、トラブルシューティング表を示します。

ボールトとは何か、何から守り、何から守らないのかについては、先にコンセプトのページをお読みください: [Quantum Vault](/user-guide/quantum-vault)。

:::note 提供状況
- **テストネット `qorechain-diana`:** 現在稼働中です。ボールトの作成は開放されています(テストネットのガバナンス投票で開放)。遅延は実時間で、最短 1 時間です。
- **メインネット `qorechain-vladi`:** v3.3.0 に組み込まれており、ガバナンスを通じて段階的にメインネットで開放されます。アップグレード時点ではボールトの作成は閉じたままで、別のガバナンス投票で有効化されるまで開きません。
:::

:::caution 制限事項(率直に)
- コインが QoreChain を離れた後は保護されません。自分で管理していないアドレスへの出金や、他のチェーンへの転送は、実行された時点で最終です。
- オーナー鍵とリカバリー鍵の両方を失うと、ボールトにアクセスできなくなります。
- このボールトは内部レビューのみを受けています。外部監査はまだありません。
- 保険ではなく、カストディサービスでもありません。鍵はあなた自身が保持します。
:::

## このページの検証方法 {#how-tested}

- <strong>テストネット `qorechain-diana`、2026 年 12 月 20 日:</strong> 実際の遅延(`delay_seconds` と `allowlist_delay_seconds` は 1 時間)でボールトのライフサイクル全体を実行しました。トランザクションハッシュと高さは[テストネットでの実行](#testnet-run)にあります。メインネットで作成が開放されれば、コマンドは同じように動作します。
- <strong>ローカル devnet</strong>(v3.3.0 ビルド、最小遅延 60 秒、チェーン ID `qorechain-vault330dev`): 同じコマンドに加え、オーナーローテーションの開始とキャンセルを高速に実行しました。以下で「devnet」と記した出力はここから取得したものです。
- 未実施: 第二要素鍵の経路、ガーディアンのコマンド、完了したオーナーローテーション(稼働中のネットワークでは 7 日以上の待機)。これらはコマンドのヘルプとメッセージ定義に基づいて記述しています。

## 始める前に {#before}

1. リリース版の `qorechaind` バイナリ(ポスト量子署名機能を含む)を使用してください。公開ソースからビルドしたものでは、ハイブリッド署名を行えません。[Post-Quantum Signing](/developer-guide/post-quantum-signing)を参照してください。
2. ポスト量子鍵を一度だけ登録します: [Key Registration](/developer-guide/key-registration)。登録しないと、ボールトのメッセージは一切受理されません。
3. アカウントに QOR をチャージします。ボールトの作成と各出金リクエストには、ガバナンスが定める手数料が QOR で課されます。開始前に `query qvault params`(フィールド `tiers`)で現在の値を確認してください。このページでは値を繰り返しません。

### 署名: ボールトのトランザクションはすべてハイブリッド {#signing}

`--generate-only` でトランザクションを組み立て、`tx pqc cosign` で署名します。以下のすべてのコマンドで使うパターンです。

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

ボールトのメッセージで観測されたガスは約 150,000 から 225,000 でしたので、`--gas 600000` で十分な余裕があります。手数料の下限は 1 ガスあたり 0.1 uqor です。

`-b sync` では、`code 0` はトランザクションが受け付けられたことを意味するだけです。結果は `qorechaind query tx <hash> --node $NODE` で確認できます。

このページの以降では、`SIGN` はこの 2 つのステップを指します。アカウントの署名が不要なコマンド(`query` コマンド、`slhdsa-keygen`、`slhdsa-sign`)は、そのまま実行します。

:::note SDK
TypeScript SDK(`@qorechain/sdk` 0.16.1)にはまだ Quantum Vault のメッセージがなく、`@qorechain/pqc` 0.2.5 にもボールトのダイジェスト用ヘルパーがありません。ここに示すとおり、CLI または REST を使用してください。
:::

クエリには `--node` を使います(`--chain-id` ではありません)。

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. リカバリー鍵を作る(オフライン) {#recovery-key}

リカバリー鍵は SLH-DSA-SHA2-128s 鍵(FIPS 205)です。信頼できるマシン、できればオフラインのマシンで作成し、ボールトを作る前にバックアップしてください。

:::caution
ウォレットと同じコンピューターにある復旧鍵ファイルは、盗んだ者に両方の鍵を与えてしまいます。実際の運用では、復旧鍵はオフラインに置くべきです。
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

このコマンドは鍵ペアを `recovery.key` に書き込み(モード 0600、このビルドでは 255 バイト)、公開鍵(32 バイト、16 進 64 文字)だけを表示します。ファイルには秘密鍵が入っています。アップロードしたり、どこかに貼り付けたりしないでください。第二要素鍵が必要な場合は、同じ方法で別のファイルをもう 1 つ作成します。

## 2. ポリシーファイルと create-vault {#create}

ボールトは、protobuf JSON のポリシーから作成します。鍵は base64、64 ビット整数は文字列です。

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

リカバリー公開鍵の 16 進を base64 に変換するには:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### ポリシーのフィールド {#policy-fields}

| フィールド | 型 | 意味 |
| --- | --- | --- |
| `allowed_denoms` | 文字列のリスト | ボールトが受け入れ、払い出す denom。空の場合: モジュールが受け入れるすべての denom。 |
| `delay_seconds` | int64 文字列 | 通常の出金が待機する時間。 |
| `allowlist` | アドレスのリスト | アドレス帳。これらのアドレスへの出金は、代わりに `allowlist_delay_seconds` だけ待機します。 |
| `allowlist_delay_seconds` | int64 文字列 | `allowlist` が空でも必須です。モジュールの最小遅延から `delay_seconds` までの範囲でなければなりません。 |
| `daily_limits` | コインのリスト | 24 時間のウィンドウ内で denom ごとに出ていく量の上限。出金が実行された時点で計上されます。記載のない denom には上限がありません。 |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF`、`SECOND_FACTOR_ABOVE_THRESHOLD`、`SECOND_FACTOR_ALWAYS` のいずれか。 |
| `second_factor_thresholds` | コインのリスト | しきい値超過モード用: ある denom のしきい値を超える出金、または記載のない denom の任意の額の出金には、第二要素が必要です。 |
| `second_factor_pubkey` | base64 バイト列 | SLH-DSA-SHA2-128s 公開鍵(32 バイト)。リカバリー鍵とは別のものにします。モードがオフでない限り必須です。 |
| `recovery_pubkey` | base64 バイト列 | SLH-DSA-SHA2-128s 公開鍵(32 バイト)。オフラインで保管します。 |
| `recovery_address` | アドレス | リカバリースイープの送信先にできる唯一のアドレス。 |
| `owner_rotation_delay_seconds` | int64 文字列 | オーナーローテーションが待機する時間。`delay_seconds` に 86,400 を加えた値以上、かつモジュールの最小値以上でなければなりません。 |
| `depositors` | アドレスのリスト | オーナー以外に入金できる人。空の場合: オーナーのみ。追加は緩和にあたります。 |

作成時に検査されるルール(以下の 3 つの失敗は devnet で再現しました):

- `allowlist_delay_seconds` が範囲外、または未指定: `invalid vault policy: allowlist delay must be 60..delay seconds`(60 は devnet の最小値で、テストネットでは 3600 と表示されます)。
- 第二要素鍵がないのに第二要素モードを指定: `invalid vault policy: a second factor mode needs a second factor key`。
- ローテーション遅延が出金遅延に 1 日を加えた値より短い: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`。

このビルドでは、これらのポリシーの失敗は、登録されたコード 7 ではなく、そのテキストとともにコード 1 で返ります。

`recovery_address` のウォレットが受け取ったものを動かすには、そのウォレット自身のポスト量子鍵が必要です。その鍵は、`tx pqc gen-key` ではなく `tx pqc recover-key` を使ってウォレットの復旧フレーズから作成してください（フレーズは stdin から読み込まれます）。`gen-key` は、そのファイルの中にしか存在しないランダムな鍵を作るため、ウォレットをフレーズから復元できず、スイープされたコインが動かせなくなります。

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

その後、`mnemonic.txt` を削除してください。次に、アカウントにまだ鍵がなければ登録します（[鍵の登録](/developer-guide/key-registration)を参照）。

### 作成 {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

結果: コード 0 と `qvault_created` イベント。ID は次のように読み取ります。

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

新しいボールトは `status: VAULT_STATUS_ACTIVE`、`nonce: 0`、`recovery_nonce: 0`、空の `balance` を持ちます。オーナーあたりの上限: 20 ボールト。

## 3. 入金 {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

入金できるのは、オーナーまたは登録された入金者だけです。第三者はコード 33 で拒否されます(devnet での実行: `only the owner or a depositor listed in the policy may deposit`)。ボールトのモジュールアドレスへの通常のバンク送金はチェーンに拒否されます。ボールトにコインを入れられるのは `deposit` だけです。

## 4. 出金をリクエストする {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

ポリシーが第二要素を求める場合は、`--second-factor-sig sf.sig` を追加します([ダイジェスト](#digest)を参照)。

リクエストではコインは動きません。保留アイテムが作られます。次のように読み取ります。

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

<strong>保留 ID は全ボールトを通じてグローバル</strong>です。ボールトごとの連番ではありません。テストネットでは、新しいボールトの最初のアイテムの ID が 28 でした。ID は必ず `query qvault pending` から取得してください。`executable_at` は秒単位の Unix 時間、`executable_height` はブロック高です。<strong>両方が経過して</strong>初めて、アイテムは実行できます。高さの条件は、遅延をブロックあたりの時間下限(デフォルトは 5 秒、params の `seconds_per_block_floor`)で割ったものなので、チェーンが速く進んでも待機時間は短縮されません。

## 5. 実行(誰でも可能) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

アイテムが成熟する前は、コード 12 で拒否されます(devnet での実行)。

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

`executable_at` と `executable_height` の両方が経過した後は、どのアカウントでも実行できます。コインは宛先に送られます。その後 `query qvault vault 1` を実行すると、残高が減っています。ID とボールト ID の両方が一致している必要があり、組み合わせが違うとコード 11 になります。誰でも実行できるのは意図的な設計で、ウォッチタワーが最後のステップを代行できます。

## 6. キャンセル {#cancel}

オーナーは、オーナー鍵でキャンセルします。

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

リカバリー署名があれば、誰でもキャンセルできます。ダイジェストを取得し、オフラインで署名して、任意のアカウントから送信します。

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

その後 `query qvault vault 1` を実行すると、`recovery_nonce: 1` になっています。署名は一度しか使えません。再送信すると失敗します(devnet での実行では、アイテムがすでになく、コード 11、`pending item not found` でした)。

## 7. フリーズとアンフリーズ {#freeze}

```bash
SIGN qvault freeze 1
```

フリーズされたボールト(`VAULT_STATUS_FROZEN`)では、何も実行されません。フリーズ中の新しい出金リクエストは、コード 10 で拒否されます(`the vault is frozen: vault status does not allow this action`)。

解除する方法は 2 つあります。

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

どちらの経路も devnet で実行しました。(a) ではアイテムが実行された時点で、(b) では即座に、ステータスが `VAULT_STATUS_ACTIVE` に戻りました。

## 8. ポリシーの更新 {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- <strong>厳格化は即座に適用されます。</strong>たとえば、出金遅延を長くする場合です。devnet での実行では、遅延を 60 秒から 120 秒に引き上げ、1 日ルールを満たすようローテーション遅延も引き上げました。直後の `query qvault vault 1` で新しい値が確認できました。
- <strong>緩和は待機します。</strong>遅延を元に戻すと、種別 `PENDING_KIND_POLICY_CHANGE` の保留アイテムが作られました。これは、その時点で有効な遅延(古い、長い方)が経過した後にのみ実行されました。早すぎる `execute` はコード 12 になり、成熟後のものは成功しました。有効な遅延は常に適用され、リクエスト時点から数えます。
- 入金者の追加は緩和にあたります。第二要素の変更には、ボールトがその鍵を持っている場合、第二要素の署名(`--second-factor-sig`)が必要です。

## 9. オーナーローテーション {#rotate-owner}

ローテーションは、ボールトを新しいオーナーに移します。開始するのはオーナー鍵ではなく<strong>リカバリー鍵</strong>で、ポリシーの `owner_rotation_delay_seconds`(稼働中のネットワークでは 7 日以上。常に出金遅延に 1 日を加えた値以上)だけ待機します。

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

現在のオーナーは、待機中にオーナー鍵だけで(ボールトが第二要素を持つ場合は第二要素を併用して)ローテーションを止められます: `SIGN qvault cancel 1 <pending-id>`。ローテーションと同時またはそれ以前に成熟したオーナーの出金が保留のままの場合、その出金が実行されるまで、ローテーションはコード 34 で拒否されます。

devnet(ローテーション遅延 86,460 秒)では、開始とオーナーによるキャンセルを実行しました。保留アイテムの種別は `PENDING_KIND_OWNER_ROTATION` で、`executable_at` は約 86,400 秒先でした。完了したローテーション(稼働中のネットワークでは 7 日以上の待機)はテストネットでは実行していません。ここではコマンドのヘルプに基づいて説明しています。

## 10. リカバー(今すぐすべてをスイープ) {#recover}

リカバリー鍵は、ボールト内のすべてのコインを `recovery_address` に即座にスイープし、保留中のものをすべてキャンセルします。オーナー鍵が漏えいした可能性があるときに使います。

スイープする前に、`recovery_address` のウォレットに、そのフレーズから復元できるポスト量子鍵があることを確認してください。[ポリシーのフィールド](#policy-fields)を参照してください。

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

トランザクションはどのアカウントからでも送信できます。承認するのは署名です。devnet では、ボールトの残高が `[]` になり、リカバリーアドレスが全残高を受け取り、`recovery_nonce` が 3 から 4 に進み、`qvault_recover_sweep` イベントが発行されました。同じ署名を再送信すると、コード 8、`recovery signature does not verify: invalid SLH-DSA signature` で失敗しました。

リカバリー署名は事前に作成して保管しておけます。署名はボールトの `recovery_nonce` に紐づいており、オーナー鍵だけの操作ではこのノンスは変わりません。署名は、リカバリー鍵の署名が消費されるまで有効です。

## 11. 手数料の精算とクローズ {#settle-close}

ボールトには、ガバナンスが定める手数料が課されます。次の 2 つのコマンドは devnet で実行しました。金額はここでは示しません(パラメータを参照してください)。

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` は手数料を発生させて課金します。`--pay-owed` を付けると、ボールトにまだ未払いの分をあなたのアカウントから支払います。
- `close` が使えるのは、空で保留中のものがないボールトだけです。コインが入っているボールトでは、コード 27 で拒否されます(`vault is not empty or has pending items`)。空でも手数料が未払いのボールトでは、コード 22 で拒否され、メッセージで先に `settle-fees --pay-owed` を実行するよう案内されます。その後、`close` が成功し、ステータスは `VAULT_STATUS_CLOSED` になりました。
- ボールトの未払い手数料が猶予期間を過ぎている間は、入金はコード 22 で拒否されます。

## 12. クエリ {#queries}

すべて `--node` と `-o json` を取ります。

| コマンド | 返すもの |
| --- | --- |
| `query qvault params` | モジュールパラメータ、モジュールが有効かどうか、有効な遅延延長 |
| `query qvault vault 1` | ポリシー、ステータス、残高、`nonce`、`recovery_nonce`、`pending_count` を含む 1 つのボールト |
| `query qvault vaults-by-owner ADDRESS` | オーナーのボールト(`--limit`、`--page`、`--page-key`) |
| `query qvault pending 1` | ボールトの保留アイテム |
| `query qvault maturing` | 全ボールトの保留アイテムを、成熟の早い順に(`--before UNIX_TIME`、`--limit`)。ウォッチタワーのフィード |
| `query qvault digest 1 ACTION` | SLH-DSA 鍵が署名する 32 バイト([ダイジェスト](#digest)を参照) |
| `query qvault total-held` | 全ボールトの保有総額、その参照値、グローバル上限 |

クライアントにとって重要な `params` のフィールド(テストネット、2026 年 12 月 20 日に取得): `creation_enabled`、`requests_paused`、`pq_only_emergency`、`min_delay_seconds` 3600、`max_delay_seconds` 2592000(30 日)、`default_delay_seconds` 172800(2 日)、`min_owner_rotation_delay_seconds` 604800(7 日)、`max_vaults_per_owner` 20、`max_pending_per_vault` 16、`max_denoms_per_vault` 32、`accepted_denom_prefixes` `uqor`、`ibc/`、`qcb/`、`erc20:`。denom が受け入れられるのは、ガバナンスがその参照価格を設定している場合に限られます。その日付の時点では、参照価格があったのは `uqor` だけでした。

## 13. REST ルート {#rest}

以下のルートはすべて、2026 年 12 月 20 日にテストネットの REST(`https://api-testnet.qore.host`)でデータを返しました。

| ルート | 対応するもの |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing`(ページング: `pagination.limit`、`pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

ダイジェストのルートは、アクションを<strong>番号</strong>で受け取り、該当する場合は `recovery_key=true` を加えて、ダイジェストを base64 で返します。

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

その他のクエリパラメータ: `amount`、`destination`(出金)、`pending_id`(キャンセル)、`new_owner`(ローテーション)、`policy_json`(ポリシー変更)。上の base64 は、同じリクエストに対して CLI が表示した 16 進と同じ値にデコードされます。アクション番号:

| 番号 | アクション | CLI 名 |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. ダイジェスト {#digest}

SLH-DSA 鍵がトランザクションに署名することはありません。署名するのは、チェーンが 1 つのボールトの 1 つのアクションを 1 つのノンスで計算した、32 バイトのダイジェストです。`digest` クエリで取得し、署名して、署名ファイルをコマンドに渡します。

- <strong>どの鍵か。</strong>回答の `signer_key` が、ダイジェストが `recovery` 鍵用か `second-factor` 鍵用かを示します。`cancel`、`freeze`、`unfreeze` では、リカバリー鍵用には `--recovery-key`(REST: `recovery_key=true`)を付けます。付けないと、第二要素用のダイジェストが返ります。`recover` と `rotate-owner` は常にリカバリー鍵を使います。
- <strong>何に紐づくか。</strong>ダイジェストは SHA-256 で、次の内容を対象にします: 固定のドメイン文字列、チェーン ID、鍵の役割、ボールト ID、その鍵のノンス、アクション番号、アクションのペイロード(出金なら金額と宛先、キャンセルなら保留 ID、ローテーションなら新しいオーナー、ポリシー変更なら新しいポリシー)。可変部分はそれぞれ長さ接頭辞が付きます。チェーン ID、役割、ボールト、ノンス、アクションがすべて含まれているため、あるアクション、ボールト、チェーン、鍵のための署名が、別のものに対して有効になることはありません。
- <strong>ノンス。</strong>リカバリー鍵には専用のカウンター `recovery_nonce` があります。第二要素鍵には `nonce` があります。カウンターが進むのは、その鍵の署名が使われたときだけです。オーナー鍵だけで行うアクションはどちらも動かさないため、保管してある署名を無効にすることはありません。
- <strong>クエリを使う。</strong>ペイロードのエンコードはチェーンの役割です。ダイジェストはクエリで計算し、回答の `chain_id` が送信先のネットワークであることを確認してください。
- <strong>署名。</strong>SLH-DSA-SHA2-128s、pure モード、空のコンテキスト。公開鍵 32 バイト、署名 7,856 バイト。`slhdsa-sign` は署名を 16 進で書き出します: 15,712 文字のファイルです。

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. メッセージとイベント {#messages-events}

メッセージの type URL は接頭辞 `/qorechain.qvault.v1.` を持ちます。

| メッセージ | 送信者 | CLI |
| --- | --- | --- |
| `MsgCreateVault` | オーナー | `create-vault` |
| `MsgDeposit` | オーナーまたは登録された入金者 | `deposit` |
| `MsgRequestWithdrawal` | オーナー | `request-withdrawal` |
| `MsgExecutePending` | 誰でも | `execute` |
| `MsgCancelPending` | オーナー、またはリカバリー署名を持つ誰でも | `cancel` |
| `MsgFreeze` | オーナー、またはリカバリー署名を持つ誰でも | `freeze` |
| `MsgUnfreeze` | オーナー(待機あり)、またはリカバリー署名を持つ誰でも(即時) | `unfreeze` |
| `MsgRecoverSweep` | リカバリー署名を持つ誰でも | `recover` |
| `MsgRotateOwner` | リカバリー署名を持つ誰でも | `rotate-owner` |
| `MsgUpdatePolicy` | オーナー | `update-policy` |
| `MsgSettleFees` | 誰でも | `settle-fees` |
| `MsgCloseVault` | オーナー | `close` |

オーナーのアクションは、トランザクションのトップレベルのメッセージとしてのみ有効です。authz、コントラクト、クロス VM 呼び出し、グループ提案を経由して送ると、拒否されます(コード 6)。ガバナンスにはパラメータ用と保留アイテムを遅らせるためのメッセージがありますが、ボールトのコインを動かしたり、ロック解除したり、転送先を変更したりできるものはありません。

イベント(種別と主な属性)。すべての保留アイテムには、ボールト、ID、種別、成熟時刻が付くため、ウォッチタワーはイベントだけで動作できます。

| イベント | 発行されるタイミング |
| --- | --- |
| `qvault_created` | ボールトが作成されたとき(`vault_id`、`owner`、`tier`) |
| `qvault_deposit` | 入金があったとき |
| `qvault_pending_created` | リクエストが待機に入ったとき(`vault_id`、`pending_id`、`kind`、`amount`、`destination`、`executable_at`、`executable_height`、`requested_by`) |
| `qvault_pending_executed` | 保留アイテムが実行されたとき(`vault_id`、`pending_id`、`kind`、`amount`、`signer`) |
| `qvault_pending_cancelled` | 保留アイテムがキャンセルされたとき(`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | ステータスの変更 |
| `qvault_recover_sweep` | スイープ(`vault_id`、`amount`、`recovery_address`、`signer`) |
| `qvault_policy_updated` | ポリシー変更が適用されたとき(`applied`) |
| `qvault_fees_charged` | ボールトに手数料が課されたとき |
| `qvault_closed` | ボールトがクローズされたとき |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | ガバナンスとガーディアンのイベント |

トランザクションのイベントは、たとえば `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` で検索できます(この形式は devnet で使用しました)。

## 16. エラーコード {#errors}

コードスペースは `qvault` です。コードが振り直されることはありません。「seen」と記した行は、このページのための実行で実際に発生したものです。

| コード | 意味 | Seen |
| --- | --- | --- |
| 2 | Quantum vault が有効になっていません | |
| 3 | ボールトの作成が無効です | |
| 4 | ボールトが見つかりません | yes |
| 5 | このボールトに対する権限がありません | yes (a stranger cancelling) |
| 6 | オーナーのアクションは、トランザクション自身のトップレベルのメッセージでなければなりません | |
| 7 | 無効なボールトポリシー(このビルドでは同じテキストでコード 1 が返りました) | code 1 |
| 8 | 無効な SLH-DSA 署名 | yes (replayed recovery signature) |
| 9 | 第二要素の署名が必要です | |
| 10 | ボールトのステータスがこのアクションを許可していません | yes (request while frozen) |
| 11 | 保留アイテムが見つかりません | yes |
| 12 | 保留アイテムが成熟していません | yes |
| 13 | このボールトの保留アイテムが多すぎます | |
| 14 | このオーナーのボールトが多すぎます | |
| 15 | その denom はボールトに受け入れられません | yes |
| 16 | ボールト上限に達しました | |
| 17 | グローバルなボールト上限に達しました | |
| 18 | ボールトの残高が不足しています | yes |
| 19 | 日次上限に達しました | |
| 20 | 新しいボールトのリクエストは一時停止中です | |
| 21 | 手数料の denom は受け入れられません | |
| 22 | ボールトの手数料が延滞中です。支払われるまで入金は拒否されます(`close` も止まります) | yes |
| 23 | 無効なボールトパラメータ | |
| 24 | ガバナンス権限が必要です | |
| 25 | ガーディアンが必要です | |
| 26 | インシデント ID はすでに使用済みです | |
| 27 | ボールトが空でないか、保留アイテムがあります | yes |
| 28 | Quantum emergency: SLH-DSA 署名が必要です | |
| 29 | 無効なボールトリクエスト | |
| 30 | ボールト内の denom が多すぎます | |
| 31 | ボールトモジュールの外での、ボールトモジュールアカウントとの間の送金 | |
| 32 | このアドレスはボールトのコインを受け取れません(モジュールまたはブロック済みアカウント) | |
| 33 | 入金できるのはオーナーまたは登録された入金者だけです | yes |
| 34 | このローテーションと同時またはそれ以前に成熟したオーナーの出金が、まだ保留中です | |
| 35 | Quantum emergency はすでにオンです | |
| 36 | ガーディアンが開始した緊急事態が最近終了しました | |

## 17. ウォッチタワー {#watchtower}

ウォッチタワーはあなたのボールトを監視し、何かが待機しているときに知らせてくれるので、キャンセルやフリーズができます。このスクリプトは、上記の REST ルートと Python 標準ライブラリだけを使います。`maturing` フィードを読み、あなた自身のボールトのアイテムだけを残し、アイテムごとに 2 回通知します: 最初に現れたときと、成熟したときです。`alert()` は、スマートフォン、チャット、メールへの通知に置き換えてください。

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

実行方法:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

devnet での実行(5 秒ごとにポーリング、遅延 60 秒で 50 QOR の出金をリクエスト):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

テストネットに対しては、ボールトを持たないアドレスで同じスクリプトを問題なく実行できました(通知もエラーもなし)。注意事項:

- 通知は、あなたが行動するためのきっかけです。キャンセルやフリーズにはオーナー鍵(または保管してあるリカバリー署名)が必要なので、すばやく署名できる手段を用意しておいてください。
- 成熟したアイテムをウォッチタワーに実行させたい場合は、資金のあるアカウントから `qorechaind tx qvault execute` を呼び出す処理を追加します。実行は誰にでも開かれています。
- 遅延の長い保留アイテムは、長い警告時間を与えます。最も短い遅延に合わせて十分な頻度でポーリングしてください。

## 18. テストネットとローカル devnet の違い {#live-vs-local}

| | テストネット(稼働中) | ローカル devnet |
| --- | --- | --- |
| 最小遅延 | 3,600 seconds | 60 seconds |
| オーナーローテーションの最小遅延 | 604,800 seconds | 60 seconds |
| デフォルトの遅延 | 172,800 seconds | 120 seconds |
| ダイジェストのチェーン ID | `qorechain-diana` | `qorechain-vault330dev` |
| 保留アイテム ID | ボールトを通じてグローバル(この実行の最初のアイテム: 28) | こちらもグローバル(最初のボールトだったため、ボールトごとのように見えただけ) |
| ブロック | 約 5 秒ごと。3,600 秒の遅延に対し、`executable_height` はリクエストの約 704 ブロック後でした | より速いブロック |
| 作成手数料 | ガバナンスが定める作成手数料を QOR で支払い | 同じルール |
| ポリシーエラー | devnet ビルドではテキスト `invalid vault policy: ...` とともにコード 1。テストネットでは再テストしていません | コード 1 |

メインネットでは、ガバナンスによって作成が開放された時点で、同じパラメータが適用されます。使用するネットワークの `query qvault params` を読み直してください。この表の数値に頼らないでください。

## 19. テストネットでの実行 {#testnet-run}

1 つのボールト(ID 6、Personal ティア、オーナーはテストアカウント、リカバリーアドレスは 2 つ目のテストアカウント)、ポリシー: `delay_seconds` 3600、`allowlist_delay_seconds` 3600、`owner_rotation_delay_seconds` 604800、第二要素オフ。2026 年 12 月 20 日に実行しました。ハッシュは完全な形で、高さはブロック高です。

| ステップ | 高さ | コード | トランザクションハッシュ |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal`(アイテム 28、5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal`(アイテム 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal`(アイテム 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1`(誤ったアイテム ID) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` 厳格化(日次上限を追加): 即時適用 | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` 緩和(上限を削除): アイテム 31 が待機 | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| フリーズ中の `request-withdrawal` | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: 即時 | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| 再度 `freeze 6` | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| オーナーによる `unfreeze 6`(アイテム 32 が待機) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| 早すぎる `execute 6 28` | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| オーナーによる `cancel 6 29` | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig`(署名ファイル 15,712 バイト) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32`(アンフリーズ、1 時間後) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28`(出金) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31`(ポリシー変更、日次上限が解除) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| 同じ署名での `recover 6` | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

この実行からわかること:

- アイテム 28、29、30 は、それぞれのリクエストの 1 時間後に成熟しました(`executable_at` 1797810772、1797810778、1797810782)。早すぎる実行はコード 12 で拒否されます(`matures at 1797810772 (height 12211642): pending item has not matured`)。
- 最初のキャンセル試行のうち 2 回は、誤ったアイテム ID(1 と 2。ID がボールトごとにやり直されると想定して記述)を使い、コード 11 で失敗しました。表に失敗した行があるのはそのためで、ID はグローバルです。
- リカバリー署名によるキャンセルと、リカバリー署名によるアンフリーズは、それぞれ `recovery_nonce` を 1 つ進めました。リカバリースイープはノンス 2 を使い、3 に進めました。同じ署名を再送するとコード 8 になりました。
- スイープの後、ボールトの残高は空になり、リカバリーアドレスがスイープされたコインを保有していました。その後、精算とクローズがこの順に成功し、ボールトは `VAULT_STATUS_CLOSED` で終了しました。
- オーナーローテーションはテストネットでは実行していません(7 日の待機)。devnet では、リカバリー鍵による開始とオーナーによるキャンセルを実行しました。

## 20. トラブルシューティング {#troubleshooting}

| 症状 | 原因 | 対処 |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` が未指定か範囲外です。許可リストが空でも必須です | モジュールの最小遅延から `delay_seconds` の範囲内で設定する |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | 新しい `delay_seconds` に対してローテーション遅延が短すぎます | `owner_rotation_delay_seconds` を引き上げる |
| `invalid vault policy: a second factor mode needs a second factor key` | モードがオンなのに `second_factor_pubkey` がありません | 鍵を追加するか、`SECOND_FACTOR_OFF` に設定する |
| `execute` でコード 12 | 成熟していません。`executable_at` と `executable_height` の両方が経過する必要があります | 待つ。両方を `query qvault pending` で確認する |
| コード 10 | ボールトがフリーズされています | アンフリーズする(リカバリー署名、またはオーナーで遅延を待つ) |
| `recover` または `cancel` でコード 8 | 署名が別のノンス、アクション、ボールト、チェーン向けに作られたか、すでに使用済みです | 新しいダイジェストを取得し、署名し直す |
| `cancel` または `execute` でコード 11 | アイテムがすでに実行またはキャンセルされています | `query qvault pending` を確認する |
| `deposit` または `close` でコード 22 | ボールトに未払いの手数料があります | `settle-fees 1 --pay-owed` |
| `close` でコード 27 | ボールトにまだコインがあるか、保留アイテムがあります | 出金またはリカバーし、保留アイテムを待ってから、クローズする |
| コード 33 | 入金者が許可されていません | オーナーを使うか、オーナーに入金者を追加してもらう(緩和にあたり、遅延を待つ) |
| コード 5 | 署名者がオーナーではなく、リカバリー署名も送られていません | オーナーのアカウントから送信するか、`--recovery-sig` を追加する |
| コード 6 | ボールトのアクションが authz、コントラクト、クロス VM 呼び出しで包まれています | トップレベルのメッセージとして送る |
| `query qvault` コマンドで `unknown flag: --chain-id` | クエリは `--node` を取ります | `--chain-id` を外す |
| ボールトの検査より前にトランザクションが拒否される | ポスト量子鍵が未登録、またはハイブリッド署名がありません | [Key Registration](/developer-guide/key-registration)と[Post-Quantum Signing](/developer-guide/post-quantum-signing)を参照 |
| 資金不足で作成が拒否される | 作成手数料は署名者から QOR で支払われます | アカウントにチャージする。現在の手数料は `params` を参照 |
| REST のダイジェストが `ParseInt` エラーを返す | ルートは名前ではなくアクション番号を必要とします | `action=4` を使う。[表](#rest)を参照 |

関連ページ: [Quantum Vault](/user-guide/quantum-vault)、[Key Registration](/developer-guide/key-registration)、[Post-Quantum Signing](/developer-guide/post-quantum-signing)、[Chain Parameters](/appendix/chain-parameters)。
