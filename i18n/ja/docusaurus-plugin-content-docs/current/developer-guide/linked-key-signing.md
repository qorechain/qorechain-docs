---
slug: /developer-guide/linked-key-signing
title: "連携キー: 読み取り可能な承認とEIP-712"
sidebar_label: 連携キーの署名
---

# 連携キー: 読み取り可能な承認とEIP-712

<strong>連携キー</strong>とは、QoreChainアカウントの所有者がそのアカウントに連携させたウォレットの鍵（たとえばMetaMaskやPhantom）です。この鍵は、権限セット、有効期限、支出ルールの範囲内でアカウントから支出できます。モジュール自体については[アカウント抽象化](/developer-guide/account-abstraction)を参照してください。

<strong>v3.3.0</strong>以降、MetaMask形式の連携キー（20バイトのEthereumアドレス）は、不透明な32バイトのダイジェストに署名しなくなりました。何が承認されるのかを示す<strong>読み取り可能なテキスト</strong>、または同じフィールドを持つ<strong>EIP-712の型付きデータ</strong>に署名します。ダイジェストそのものへの署名は、codespace `abstractaccount`、コード`11`で拒否されます。

:::danger メインネットではアブストラクトアカウントは無効です
2026年12月20日の確認: `GET https://api.qore.host/qorechain/abstractaccount/v1/config`は`qorechain-vladi`メインネットで`enabled: false`を返し、v3.3.0のアップグレードでもこれは変わりません。モジュールを有効にできるのはガバナンスの決定だけです。`qorechain-diana`テストネットでは同じルートが`enabled: true`を返し、テストネットは数週間にわたってv3.3.0で稼働しています。以下の内容はすべて今日からテストネットで試せます。メインネットでは、ガバナンスがモジュールを有効にした後にのみ適用されます。
:::

## 変更の理由

ブラウザウォレットは、32バイトのダイジェストを16進文字列として表示します。悪意のあるサイトがユーザーにそれへ署名させ、その後キーの支出ルールの範囲内で連携アカウントから支出する可能性がありました。読み取り可能なテキストに署名することで、操作内容、受取人、金額、ノンスがユーザーの目の前に示されます。

## どこで何が稼働しているか

| 項目 | テストネット`qorechain-diana`（v3.3.0） | メインネット`qorechain-vladi` |
| --- | --- | --- |
| アブストラクトアカウント | オン（`enabled: true`） | オフ（`enabled: false`）、ガバナンスのみで変更 |
| プロトコル機能`aa-eth-sign-typed`（20バイトのEthereumアドレスキーが読み取り可能なテキストまたはEIP-712に署名） | 有効 | v3.3.0のアップグレードでオンになる（アップグレード前はまだ一覧にない） |
| プロトコル機能`aa-ed25519-sign-readable`（Phantom、ed25519） | 一覧にあり、<strong>ステージ済み、未有効</strong> | 未稼働 |
| 33バイトのsecp256k1キー | ダイジェストに署名 | ダイジェストに署名 |

スイッチは自分で読み取れます:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

2026年12月20日、テストネットは`aa-eth-sign-typed`について`enabled: true, staged: false`、`aa-ed25519-sign-readable`について`enabled: false, staged: true`と答えました。メインネットの一覧には`aa-eth-sign-typed`がまだ含まれておらず、これはアップグレード前の状態です。

## キーはどの形式に署名するか

| 連携キー | 形式 |
| --- | --- |
| 20バイトのEthereumアドレス（MetaMask） | `personal_sign`による読み取り可能なテキスト、または`eth_signTypedData_v4`によるEIP-712の型付きデータ。ダイジェストそのものには署名しない |
| ed25519（Phantom） | 現時点ではダイジェストそのもの。ed25519向けの読み取り可能なテキスト（UTF-8テキストに対する`signMessage`）はv3.3.0に組み込まれていますが、そのスイッチはステージ済みなので稼働していません。 |
| 33バイトのsecp256k1 | ダイジェストそのもの |

キー連携メッセージ（「QoreChain authenticator link v1」、[アカウント抽象化](/developer-guide/account-abstraction#link-text)を参照）はすでに読み取り可能で、変更はありません。

## ネットワークにどの形式が必要か尋ねる

ウォレットやdAppは推測してはいけません。`@qorechain/sdk`（0.16.1）の`resolveAuthorizationForm`はプロトコル機能を読み取り、キーに対して`"readable"`または`"digest"`を返します。ネットワークに問い合わせできない場合は`ProtocolFeaturesUnavailableError`を投げます。

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

2026年12月20日のテストネットでの、この3回の呼び出しの出力は`readable`、`digest`、`digest`でした。ウォレットビルダー（`buildMetaMaskExecuteCosmos`、`buildMetaMaskExecuteEvm`）は`rest`オプションを受け取って代わりに問い合わせるか、明示的な`authorizationForm: "readable" | "digest"`を受け取ります。

## 読み取り可能なテキスト

行は1つの`\n`で連結され、末尾の改行はなく、UTF-8です:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

ダイジェストは、チェーンがこれまで常に検証してきたものと同じです（チェーン、アカウント、キー、完全な呼び出しデータ、ノンスに紐づけられます）。詳細行はウォレットが表示する内容です。チェーンはメッセージからテキストを再構築してその署名を検証するため、すべての値がメッセージと完全に一致していなければなりません。

| レーン（メッセージ） | `action` | 詳細行 |
| --- | --- | --- |
| ネイティブ（`MsgExecuteCosmos`） | `send` | `to`、`amount`（正規形のコイン文字列）、`nonce` |
| EVM（`MsgExecuteEVM`） | `evm call`。`to`が空の場合は`evm deploy` | `to`（0xアドレス、または`none (contract creation)`）、`<QOR> QOR (<wei> wei)`形式の`value`、`data`（`none`、または`<n> bytes, starts 0x<first four bytes>`）、`gas limit`、`nonce` |

MetaMaskのキーは`personal_sign`（テキストに対するEIP-191）、65バイトの署名で署名します。

### EIP-712形式

`eth_signTypedData_v4`向けの型付きデータとして、同じフィールドを使います:

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "name", "type": "string" },
      { "name": "version", "type": "string" }
    ],
    "QoreChainAuthorization": [
      { "name": "action", "type": "string" },
      { "name": "chain", "type": "string" },
      { "name": "account", "type": "string" },
      { "name": "details", "type": "string" },
      { "name": "digest", "type": "bytes32" }
    ]
  },
  "primaryType": "QoreChainAuthorization",
  "domain": { "name": "QoreChain", "version": "1" },
  "message": {
    "action": "send",
    "chain": "qorechain-diana",
    "account": "qor1...",
    "details": "to: qor1...\namount: 1500000uqor\nnonce: 4",
    "digest": "0x..."
  }
}
```

`details`は詳細行を`\n`で連結したものです。ドメインには`chainId`がないため、MetaMaskは接続中のどのネットワークでも署名します。チェーンIDはメッセージのフィールドです。

## 実践例: 送金のテキストを組み立てる

このスクリプトは`MsgExecuteCosmos`による送金のテキストを組み立てます。署名も資金も不要です。`@qorechain/sdk` 0.16.1の`authorizationText`とビューヘルパーを使います。

```ts
import { authorizationText, cosmosAuthorizationView, cosmosAuthSignBytes } from "@qorechain/sdk";

const chainId = "qorechain-diana";
const account = "qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"; // the account the key is linked to
const pubkey = new Uint8Array(20).fill(0xab);                   // the linked 20-byte address
const to = "qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q";

const digest = cosmosAuthSignBytes({ chainId, account, pubkey, to, amount: "1500000uqor", nonce: 4 });
const view = cosmosAuthorizationView({ to, amount: "1500000uqor", nonce: 4 });
console.log(authorizationText({ view, chainId, account, digest }));
```

実際の出力（2026年12月20日に実行）で、これがまさにMetaMaskがユーザーに表示する内容です:

```text
QoreChain authorization v1
action: send
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q
amount: 1500000uqor
nonce: 4
digest: 0x175676412947958b4b4a1cdd8a31e7285a0f115a31021053e36673b627b5f68d
```

1.5 QORのEVM送金（`evmAuthSignBytesV2`を伴う`evmAuthorizationView`、ガスリミット100000、ノンス0、呼び出しデータなし）の場合、テキストは次のとおりです:

```text
QoreChain authorization v1
action: evm call
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: 0x00000000000000000000000000000000000000c1
value: 1.5 QOR (1500000000000000000 wei)
data: none
gas limit: 100000
nonce: 0
digest: 0x07ad48e0435ed93d50de5598df10adcdf5490a3ec25d577599587edfd1f019f7
```

## 署名と送信

1. キーのシーケンスを読み取ります: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`。
2. ネットワークに形式を尋ねます（`resolveAuthorizationForm`）。
3. ダイジェストを組み立て、次に同じ値からテキスト（または型付きデータ）を組み立てて、表示します。
4. ウォレットで署名し、署名をメッセージに入れます。SDKでは、`buildMetaMaskExecuteCosmos`と`buildMetaMaskExecuteEvm`が`personal_sign`で手順2から4を行います。EIP-712の場合は、型付きデータに自分で署名し、その署名を`executeCosmosMsg`または`executeEvmMsg`に渡します。
5. リレイヤーがメッセージを自分のハイブリッド署名付きトランザクションで包み、ブロードキャストします。[アカウント抽象化](/developer-guide/account-abstraction#execute-messages)を参照してください。

クライアントのサポート状況（SDKのリリースによる報告で、上記のTypeScriptヘルパーを除きこのページのために実行したものではありません）: `@qorechain/sdk` 0.16.1と`@qorechain/wallet-adapter` 0.6.3（`buildMetaMaskExecuteCosmos`、`buildMetaMaskExecuteEvm`）は読み取り可能な形式で署名します。他のSDKにはテキストビルダーと読み取り可能かどうかのチェックがあります（Pythonの`cosmos_authorization_text`、`evm_authorization_text`、`authorization_is_readable`、Goの`authenticator.AuthorizationIsReadable`、Rustの`authorization::authorization_is_readable`、Javaの`Authorization.isReadable`）。

## キーごとのノンス

`nonce`は、モジュールが保持する、そのアカウントに対する<strong>連携キーのオーセンティケーターシーケンス</strong>です。アカウントのEVMノンス（`eth_getTransactionCount`）でも、Cosmosのアカウントシーケンスでもありません。0から始まり、署名が受け入れられた後に失敗したものを含め、受け入れられた承認ごとに進みます。署名のたびに、事前に`auth_nonce`から読み取ってください。

## エラー

Codespace `abstractaccount`:

| コード | 意味 | 対処 |
| --- | --- | --- |
| `5` | 支出上限超過 | 次のUTC日まで待つか、ルールを引き上げる |
| `6` | オーセンティケーターの期限切れ | キーを再度連携する |
| `8` | 無効な支出ルール | ルールを修正する |
| `9` | モジュール無効（メインネット） | このネットワークでは連携キーは利用できない |
| `10` | 権限なし | キーにその権限がない、またはメッセージがキー管理メッセージである |
| `11` | リプレイバインディングの不一致 | 古いノンス、<strong>または</strong>読み取り可能な形式が必要な箇所でダイジェストそのものに署名した。ノンスを読み直し、`resolveAuthorizationForm`で確認して、再署名する |
| `21` | サーキットブレーカーがメッセージを停止した | 解除されるまで待つ |

署名が受け入れられた後の失敗は、コード0、`success=false`、イベント`abstractaccount_execution_failed`として返されます。[アカウント抽象化](/developer-guide/account-abstraction#link-execution-result)を参照してください。

## テスト内容

2026年12月20日、テストネット（`qorechain-diana`、v3.3.0）で、`@qorechain/sdk` 0.16.1と、MetaMask形式のキーとして使い捨ての`ethers`ウォレットを用いて実行しました。アカウント所有者がリレイヤーも兼ねました。連携キーの権限は`send`と`evm`、有効期限は3時間、支出ルールは（1トランザクションあたり1,000,000 uqor、1日あたり5,000,000 uqor、`uqor`のみ）でした。各キーは`linkAuthenticatorMsgs`で連携しました。

| ステップ | 結果 |
| --- | --- |
| モジュール設定、プロトコル機能リスト、`resolveAuthorizationForm`、テキストビルダー | 上記のとおり |
| キーの連携（ルールとオーセンティケーターを所有者署名の1トランザクションで） | コード0、高さ12,210,309、ハッシュ`44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`、<strong>ダイジェストそのもの</strong>への署名（ノンス0） | ブロックに入る前のシミュレーション中に拒否: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`。エラーには`abstractaccount`コード11の登録済みテキストが付きます。キーのノンスは0のままでした。 |
| `MsgExecuteCosmos`、`personal_sign`による読み取り可能なテキスト（ノンス0、1000 uqor） | コード0、`success: true`、高さ12,210,312、ハッシュ`3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`、EIP-712の型付きデータ（ノンス1、1000 uqor） | コード0、`success: true`、高さ12,210,314、ハッシュ`B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`、読み取り可能なテキスト（ノンス2、0.000001 QOR、ガスリミット100000） | コード0、`success: true`、EVMガス21,000、高さ12,210,317、ハッシュ`64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

受け入れられた3回の実行の後、キーのノンスは0、1、2、そして3と読み取れ、拒否されたダイジェストでは動きませんでした。これにより、それがEVMノンスではなくキーごとのシーケンスであることが確認できます。

<strong>未テスト:</strong>EIP-712によるEVMレーン（型付きデータで実行したのはCosmosレーンのみ）、別個のリレイヤーアカウント（所有者とリレイヤーは同じアカウント）、キーの失効（3時間後に期限切れ）、そして稼働していないed25519の読み取り可能な形式。Python、Go、Rust、Javaのヘルパーは実行していません。
