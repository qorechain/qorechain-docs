---
slug: /developer-guide/kem-keys
title: ML-KEM 鍵レジストリ
sidebar_label: ML-KEM 鍵レジストリ
---

# ML-KEM 鍵レジストリ {#kem-registry}

ML-KEM 鍵レジストリを使うと、アカウントは 1 つの<strong>公開暗号化鍵</strong>をオンチェーンに公開できます。誰でもそれを読み取り、そのアカウント宛てにデータを暗号化できます。対応する秘密鍵の保持者だけが、そのデータを読めます。

チェーンが保存するのは公開鍵のみです。秘密鍵はあなたの手元に残ります。

## 用途 {#purpose}

* 他の人は、先に鍵を尋ねるための別経路を使わずに、あなたのアカウント宛てにデータを暗号化できます。
* [QoreSeal](#qoreseal) パッケージで作られたアプリは、これを使って ML-KEM-1024 でアカウント宛てに暗号化します。
* この鍵は署名鍵では<strong>ありません</strong>。アカウントは引き続き ML-DSA-87 鍵で署名します（[ポスト量子署名](/developer-guide/post-quantum-signing)を参照）。

## 稼働状況 {#liveness}

| 部分 | メインネット（`qorechain-vladi`） | テストネット（`qorechain-diana`） |
| --- | --- | --- |
| アカウントごとに 1 つの鍵を登録、置き換え、削除（`pqc-kem-registry`） | 稼働中。この機能は、v3.3.0 アップグレード前の 2026年12月21日に確認した時点で、すでに有効でした。 | 稼働中 |
| マルチシグアカウントによる鍵の保持（`pqc-multisig-kem-key`） | v3.3.0 アップグレードとともに稼働（2026年12月21日に確認した時点では、メインネットで未有効） | 稼働中 |

両方を自分で確認してください:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

`pqc-kem-registry` と `pqc-multisig-kem-key` が `"enabled":true` になっているか確認します。

## 仕組み {#how}

各アカウントが公開できる鍵は最大 1 つです。操作は 3 つあります。

| 操作 | メッセージ | 効果 |
| --- | --- | --- |
| 公開 | `MsgRegisterKEMKey` | 鍵を保存します。 |
| 置き換え | もう一度 `MsgRegisterKEMKey` | 公開済みの鍵を置き換えます。レスポンスは `replaced: true` になります。 |
| 取り下げ | `MsgRemoveKEMKey` | 鍵を削除し、新しい送信者がそれを見つけられなくなります。 |

取り下げても、すでにその鍵宛てに暗号化されたデータがあなたに読めなくなるわけではありません。秘密鍵の保持者は引き続きそれを読めます。

どちらのメッセージも、アカウントの<strong>ハイブリッド署名</strong>（従来の secp256k1 と ML-DSA-87）が必要です。アカウントは、登録済みのポスト量子署名鍵をすでに持っている必要があります（[鍵の登録](/developer-guide/key-registration)を参照）。鍵を持たないアカウントは KEM 鍵を公開できません。

## メッセージのフィールド {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| フィールド | 型 | 意味 |
| --- | --- | --- |
| `sender` | string | アカウントのアドレス（bech32）。 |
| `algorithm_id` | uint32 | 鍵カプセル化アルゴリズム。ML-KEM-1024 は `2` です。 |
| `public_key` | bytes | FIPS 203 のエンコードそのままのカプセル化鍵。ML-KEM-1024 では 1,568 バイト。 |

レスポンスにはフィールドが 1 つあります。`replaced`（bool）で、以前の鍵が置き換えられたかどうかを示します。

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| フィールド | 型 | 意味 |
| --- | --- | --- |
| `sender` | string | アカウントのアドレス（bech32）。 |

## 鍵のサイズと検証 {#validation}

ML-KEM-1024 の公開鍵は <strong>1,568 バイト</strong>です。チェーンは、サイズの誤った鍵、空の鍵、弱い鍵を拒否します。署名アルゴリズムの ID も拒否されます。署名鍵は `register-key-v2` を通します。

## CLI の使い方 {#cli}

以下のコマンドは `qorechaind tx pqc --help` と各コマンド自身のヘルプによるものです。以下の登録と削除のフローは、未署名トランザクションまで確認されています（[テスト内容](#tested)を参照）。

1. 鍵ペアを生成します。秘密鍵は `<home>/pqc/<name>.mlkem1024`（モード 0600）に、公開鍵はその隣に `<name>.mlkem1024.pub` として書き込まれます。コマンドは公開鍵を 16 進数で表示し、既存の鍵の上書きは拒否します。

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   秘密鍵をバックアップしてください。失うと、公開した鍵宛てに暗号化されたすべてのものにアクセスできなくなります。

2. 登録を未署名トランザクションとして作成し、`cosign` でハイブリッド署名を追加してブロードキャストします。`--pqc-key` は、`tx pqc gen-key` で作成したあなたの ML-DSA-87 鍵の名前です。

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key` は、`--kem-key` の代わりに公開鍵を 16 進数の引数として受け取ることもできます。フラグ `--algorithm` のデフォルトは `mlkem1024` です。

3. 読み戻します（任意のアドレス、署名不要）:

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. 鍵を置き換えるには、新しい名前で新しいペアを生成し、手順 2 をもう一度実行します。

5. 取り下げるには:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

通常の（従来方式のみの）署名のトランザクションを送っても機能しません。どちらのメッセージもハイブリッド署名が必要で、鍵を持たないアカウントが送信できる登録専用のセットには含まれていません。

## 鍵の読み取り（クエリ） {#query}

同じ回答を 4 つの方法で取得できます。アドレスは bech32（`qor1...`）または `0x` 16 進数です。

| インターフェース | リクエスト |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC（EVM エンドポイント） | アドレスを唯一のパラメータとする `qor_getKEMKey` |

何も公開していないアドレスについての、テストネットでの REST:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

鍵がある場合、回答は `found: true` と、`address`、`algorithm_id`、`algorithm_name`、`public_key`（REST では base64）、`registered_height`（現在の鍵を公開した登録のブロック高。置き換えるとリセットされます）を持つ `key` オブジェクトになります。不正な形式のアドレスは HTTP 400 を返します。

JSON-RPC メソッドは EVM エンドポイントで応答し、鍵は `0x` 16 進数で返ります:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## マルチシグアカウント {#multisig}

ポスト量子マルチシグアカウントも KEM 鍵を 1 つ保持できます。プロトコル機能は `pqc-multisig-kem-key` です。同じ 2 つのメッセージを使い、マルチシグ自身の k-of-n 署名で署名します。従来レイヤーで少なくとも k 人、ポスト量子レイヤーで少なくとも k 人のメンバーが必要で、両レイヤーで同じメンバーでなければなりません。メンバー 1 人だけでは、鍵を公開、置き換え、取り下げることはできません。マルチシグは、先に `tx pqc multisig-register` でポスト量子メンバーセットを登録しておく必要があります。

CLI の手順は `qorechaind tx pqc` のマルチシグフローです。

1. マルチシグからメッセージを作成します: `register-kem-key --kem-key <name> --from <multisig> --generate-only`。
2. 各ポスト量子メンバーが `multisig-sign` を実行し、署名を `multisig-combine` で結合します。
3. 従来方式のメンバーがそれぞれ `multisig-classical-sign` を実行し、`multisig-assemble` が結果をブロードキャストします。

これらのコマンドは CLI のヘルプにあります。KEM メッセージに対するこの手順は、テストネットでは<strong>実行されていません</strong>（[テスト内容](#tested)を参照）。

信頼モデル: チェーンは、しきい値がどの鍵を公開したかを記録します。復号を分割することはできません。ML-KEM の秘密鍵は 1 つで、それを保持する人が、マルチシグ宛てに暗号化されたすべてを読めます。その秘密をどう保持するか（単一のカストディアン、シェア、しきい値サービス）はメンバーが決めます。送信者は、マルチシグ宛てに暗号化したデータは、その秘密の保持者が読めるものと考えてください。カストディが変わるときは、しきい値が新しい鍵を公開します。古い鍵宛てに暗号化されたデータは、その保持者が引き続き読めます。

## ガスと手数料 {#gas}

どちらのメッセージも通常のトランザクションです。CLI のデフォルトのガス上限は 200,000 で、手数料は通常のガス価格ルールに従います（[チェーンパラメータ](/appendix/chain-parameters)を参照）。2026年12月21日にテストネットで、ハイブリッド署名付きで使用されたガス: 登録 247,040、置き換え 253,670、削除 168,208（署名検証を含みます）。あなたのアカウントでの見積もりには `--gas auto` または `--dry-run` を使ってください。

## エラー {#errors}

コードスペースは `pqc` です。以下は、モジュールのエラー登録に基づく、KEM メッセージが返しうるコードです。コード 252 と 253 は、シミュレーション時の拒否としてテストネットで確認されました（[テスト内容](#tested)を参照）。それ以外は発生させていません。

| コード | メッセージ | 条件 |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | `pqc-kem-registry` 機能がオフです。 |
| 251 | invalid KEM public key | サイズが誤っている、空、または弱い鍵です。 |
| 252 | no KEM key published for this account | 何も公開されていない状態での `MsgRemoveKEMKey`。 |
| 253 | this KEM key is already published for this account | 同じ鍵をもう一度公開した場合。 |
| 254 | publishing a KEM key needs a registered post-quantum signature key | 送信者が署名鍵を持っていません（または `pqc-multisig-kem-key` 以前のマルチシグ）。 |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | マルチシグの KEM メッセージが、両レイヤーで k 人のメンバーに署名されていません。 |

authz の付与内ではメッセージも拒否されます。鍵を管理できるのはアカウント自身だけです。

## TypeScript から {#sdk}

`@qorechain/sdk` 0.16.1 を使用（アカウントの鍵はあらかじめ登録済みである必要があります。たとえば `ensurePqcRegistered` で）:

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` のデフォルトは ML-KEM-1024 で、送信前に鍵を検証します。他の SDK 言語にも同じメッセージと読み取りヘルパーがあります（Python `qorsdk.kem.fetch_kem_key`、Go `messages.NewRegisterKEMKey`、Rust `msg::pqc::register_kem_key`、Java `KemRegistry.registerKemKey`）。マルチシグの場合は、`sender` にマルチシグアカウントを設定した同じメッセージを使い、マルチ署名者のハイブリッド経路で署名します。

## dApp 向け: 鍵を見つけて暗号化する {#dapps}

1. REST 経路または `qor_getKEMKey` で受信者の鍵を読み取ります。`found` が false なら、受信者は公開していません。
2. `public_key`（REST では base64、JSON-RPC では `0x` 16 進数）をバイト列にデコードします。長さが 1,568 であることを確認します。
3. それに対してカプセル化し、32 バイトの共有秘密を対称暗号の鍵として使います。暗号文（1,568 バイト）をメッセージとともに送ります。
4. 受信者は秘密鍵でデカプセル化し、同じ共有秘密を得ます。

2026年12月21日に実行した、`@qorechain/pqc` 0.2.5 によるローカルの例:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

共有秘密は鍵であり、メッセージではありません。送信しないでください。適切な鍵導出を使って、そこから暗号鍵を導出してください。

### QoreSeal {#qoreseal}

`@qorechain/qoreseal`（確認時点で npm のバージョンは 0.2.1）がこれを代行します。ML-KEM-1024 と X25519 のハイブリッドモード、複数受信者のエンベロープ、レジストリを読むヘルパー（`@qorechain/qoreseal/network`）を備えます。2026年12月21日に実行した、ローカルでの seal と open の往復:

```js
import { generateSealKeys, open, recipientOf, seal } from "@qorechain/qoreseal";

const keys = generateSealKeys();
const envelope = seal({
  chainId: "qorechain-diana",
  purpose: "chat",
  recipients: [recipientOf(keys)],
  plaintext: new TextEncoder().encode("hello"),
});
const out = open({ chainId: "qorechain-diana", purpose: "chat", envelope, keys });
// new TextDecoder().decode(out) === "hello"
```

機密になるのはペイロードのみです。アドレス、金額、タイミング、サイズは公開のままです。このパッケージは、その構成が 1.0 より前に外部レビューを控えていると明記しています。依存する前に README を読んでください。

## QoreX 1.2.9: ML-KEM 鍵ウィンドウ {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9（iOS と Android のアプリ）、0.4.9（Chrome と Firefox の拡張機能）、1.8.6（Safari）では、アカウントの ML-KEM-1024 鍵を公開、置き換え、取り下げできます。ML-KEM 鍵レジストリは v3.2.5 からメインネットで稼働しています。マルチシグアカウントは v3.3.0 から KEM 鍵を保持できます。[QoreX 1.2.9 の新機能](/qorex/whats-new-129)も参照してください。

この鍵は公開暗号化鍵です。他の人はこれを使って、所有者だけが開けられるデータをアカウントに送ります。何にも署名せず、資金を動かすこともできません。

### QoreX が鍵を作る方法 {#qorex-derivation}

QoreX は鍵をリカバリーフレーズから作るため、秘密はどこにも保存されず、別個のバックアップも不要です。QoreX が使うルールは次のとおりです:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` はアカウントのアドレスのバイト列です（`qor1` アドレスを bech32 デコードしたバイト列で、テキストではありません）。
* BIP-39 シードは、リカバリーフレーズの標準的なシードです（フレーズは正規形: NFKD、単一のスペース、小文字）。パスフレーズは空です。
* `generation` は最初の鍵では 0 で、置き換えるたびに 1 ずつ増えます。オンチェーンには保存されません。読み取り側は世代 0 から 63 を再計算し、公開された鍵と一致するものを採用します。
* レベルは ML-KEM-1024（アルゴリズム ID `2`）、公開鍵は 1,568 バイトです。

<strong>テストベクタ。</strong>公開されている BIP-39 のテスト用フレーズ（単語 `abandon` を 23 回、続いて `art`、パスフレーズは空）と、その最初のネイティブアカウント `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza`（コインタイプ 118、パス `m/44'/118'/0'/0/0`）では、次のようになります:

| 世代 | `seed64` の先頭 16 バイト | 公開鍵の先頭 16 バイト | 1,568 バイトの公開鍵の SHA-256 |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

このフレーズは実際のアカウントには決して使わないでください。2026年12月21日に `@noble/hashes`、`@scure/bip39`、`@noble/post-quantum`（`ml_kem1024.keygen(seed64)`）で再現しました:

```js
import { shake256 } from "@noble/hashes/sha3.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToSeedSync } from "@scure/bip39";
import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { bech32 } from "@scure/base";

const phrase = Array(23).fill("abandon").concat(["art"]).join(" ");
const addr = bech32.fromWords(bech32.decode("qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza").words);
const bip39Seed = mnemonicToSeedSync(phrase, "");

for (const generation of [0, 1]) {
  const gen = new Uint8Array(4);
  new DataView(gen.buffer).setUint32(0, generation, false); // big-endian
  const input = Buffer.concat([
    Buffer.from("qorechain-kem-v1"), Buffer.from([addr.length]), Buffer.from(addr), gen, Buffer.from(bip39Seed),
  ]);
  const seed64 = shake256(input, { dkLen: 64 });
  const { publicKey } = ml_kem1024.keygen(seed64);
  console.log(generation, Buffer.from(sha256(publicKey)).toString("hex"));
}
```

これは QoreX のルールです。他のツールは現時点では異なる方法で鍵を導出する場合があり、他のツールで作った鍵は同じ鍵ではありません。QoreX の外で同じ鍵が必要な場合は、QoreX の復旧フロー（同じリカバリーフレーズを QoreX で復元する）を使うか、上のルールに正確に従ってください。

### 公開、置き換え、取り下げ {#qorex-flow}

拡張機能では、ホーム画面から <strong>Encryption key (ML-KEM)</strong> を開きます。アプリでは <strong>Security</strong> 画面を開きます。アカウントのポスト量子鍵が登録されていると、鍵のセクションが表示されます。この画面は鍵について説明し、ネットワークを読み取ります。

1. <strong>公開。</strong>鍵がないとき、画面には「No encryption key is published for this account.」と表示されます。<strong>Publish key</strong> をタップします。ボタンは <strong>Tap again to confirm</strong> に変わります。2 回目のタップで署名して送信します。アプリは Face ID または指紋も求めます。

   ![鍵が公開されていない拡張機能の画面](/img/qorex/qorex-kem-1-no-key.png)

   ![最初のタップ後の同じ画面。Tap again to confirm が表示されている](/img/qorex/qorex-kem-2-confirm.png)

2. <strong>完了。</strong>画面に「Published. Network fee: X.」と表示されます。続いて、鍵が公開されたことがブロック高とともに表示され、<strong>Replace key</strong> と <strong>Withdraw key</strong> が表示されます。テストネットでの測定では、公開には約 0.048 QOR かかります。

   ![公開後の拡張機能の画面](/img/qorex/qorex-kem-3-published.png)

3. <strong>置き換え。</strong>次の鍵（次の世代）を公開します。同じく 2 回のタップです。

4. <strong>取り下げ。</strong>レジストリから鍵を削除します。QoreX は「Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase.」と表示します。

   ![取り下げ後の拡張機能の画面](/img/qorex/qorex-kem-4-withdrawn.png)

スクリーンショットはテストネット上の拡張機能のものです（オレンジのバナーはテストトークンを示します）。

アカウントが、このリカバリーフレーズで作られていない ML-KEM 鍵を保持している場合、拡張機能は次のように表示します: 「This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours.」

ML-KEM 鍵が公開されたままの状態でポスト量子署名鍵をローテーションすると、QoreX は次のように表示します: 「Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too.」

### エラー {#qorex-errors}

エラーはテキストの下に表示され、何も送信されません。該当するのは、手数料用の QOR がない場合（「This account has no QOR on this network yet, so it cannot pay the network fee.」）、ネットワークに接続できない場合、またはネットワークがメッセージを拒否した場合（平易な言葉で表示されます）です。

### QoreX 1.2.9 の制限 {#qorex-limits}

* Ledger とマルチシグのアカウントには、1.2.9 では ML-KEM の画面がありません。
* 取り下げても、すでに古い鍵宛てに送られたデータが読めなくなるわけではありません。リカバリーフレーズで引き続き開けます。

## 制限 {#limits}

* アカウントごとに鍵は 1 つです。新しい登録は古いものを置き換えます。
* チェーンが保存するのは公開鍵のみです。失われた秘密鍵を復元することはできません。
* 鍵を取り下げても、すでにその鍵宛てに暗号化されたデータは保護されません。
* 鍵は、所有者が復号できることの証明ではありません。使えない鍵を公開したアカウントは、自分が受信できなくなるだけです。
* 暗号化が保護するのはペイロードのみです。誰が誰と、いつ、どれだけ通信したかはオンチェーンで見えたままです。

## テスト内容 {#tested}

2026年12月21日、テストネット `qorechain-diana` で、資金のあるテストアカウントから:

* `gen-kem-key` による鍵ペアの生成（公開鍵 1,568 バイト。同じ名前での 2 回目の実行は上書きを拒否）。`--generate-only` で作成した未署名の `register-kem-key` と `remove-kem-key` のトランザクション。
* TypeScript SDK（ハイブリッド）で署名: ブロック高 12,210,268 での登録（tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`）、クエリは鍵を返しました。ブロック高 12,210,270 で 2 つ目の鍵に置き換え（tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`）、クエリは 2 つ目の鍵を返しました。ブロック高 12,210,273 で削除（tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`）。
* 同じ鍵をもう一度公開した場合と、何も公開されていない状態での削除は、コード 253 と 252 のメッセージで拒否されました。
* REST、CLI、`qor_getKEMKey` による読み取り。両ネットワークでのプロトコル機能の読み取り。ローカルの `@qorechain/pqc` と `@qorechain/qoreseal` の例。

未テスト: これらのメッセージに対する CLI の `cosign` ブロードキャスト経路、マルチシグのフロー、エラーコード 250、251、254、360。
