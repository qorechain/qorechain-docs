---
slug: /sdk/concepts/accounts-pqc
title: アカウントとPQC署名
sidebar_label: アカウントとPQC
sidebar_position: 2
---

# アカウントとPQC署名

QoreChainのアカウントは、単一のBIP-39ニーモニックから導出されます。アカウントモデルには2種類あり、どちらも完全にサポートされています。

- **レーンごとのHD導出(レガシー/デフォルト)** — 同じニーモニックから、ネイティブ(コインタイプ118)、EVM(コインタイプ60)、SVM(コインタイプ501)の各アカウントが、それぞれ独立した導出パスを介して生成されます。3つの鍵、3つのアドレスです。
- **統一eth-nativeアカウント**(SDK 0.6.0、チェーンv3.1.83) — 1つの`eth_secp256k1`鍵が、1つの20バイトのアイデンティティとして3種類すべてのアドレスエンコーディングで表現され、残高も1つに共有されます。[統一アカウント](#unified-accounts)を参照してください。

## HD導出(レガシー/デフォルト、コインタイプ118)

```ts
import {
  generateMnemonic,
  validateMnemonic,
  deriveNativeAccount,
  deriveEvmAccount,
  deriveSvmAccount,
} from "@qorechain/sdk";

const mnemonic = generateMnemonic(); // 12 words; pass 256 for 24 words

const native = await deriveNativeAccount(mnemonic);
console.log(native.address); // "qor1..."  (secp256k1, bech32)

const evm = await deriveEvmAccount(mnemonic);
console.log(evm.address); // "0x..."   (EIP-55 checksummed)

const svm = await deriveSvmAccount(mnemonic);
console.log(svm.address); // base58 ed25519 public key
```

ニーモニックは、鍵が導出される前に(単語とチェックサムの両方が)検証されるため、タイプミスがあった場合は誤ったアカウントを黙って生成するのではなくエラーになります。`validateMnemonic(mnemonic)`で明示的に検証することもできます。

### 導出方式

| タイプ | 曲線 | パス | アドレス |
| --- | --- | --- | --- |
| native | secp256k1 | `m/44'/118'/0'/0/{i}` | `ripemd160(sha256(pubkey))`のbech32(`qor`) |
| evm | secp256k1 | `m/44'/60'/0'/0/{i}` | `0x` + `keccak256(pubkey)[-20:]`、EIP-55 |
| svm | ed25519 | `m/44'/501'/{i}'/0'` | 32バイト公開鍵のbase58 |

アカウントインデックスを渡すことで、追加のアカウントを導出できます。TypeScriptの場合。

```ts
const second = await deriveNativeAccount(mnemonic, { accountIndex: 1 });
```

Python/Go/Rustでは、インデックスは位置引数です
(`derive_native_account(mnemonic, 1)` / `DeriveNativeAccount(mnemonic, 1)` /
`derive_native_account(&mnemonic, 1)`)。

### 既知回答テストに関する注記

これらの導出方式は決定論的であり、4つすべてのSDKにわたる既知回答テスト(known-answer tests)でカバーされているため、同じニーモニックはTypeScript、Python、Go、Rustのいずれでも同一のアドレスを生成します。これにより、ある言語で導出し、別の言語で検証することができます。

> このレーンごとの導出(コインタイプ118での`deriveNativeAccount`、および
> `deriveEvmAccount` / `deriveSvmAccount`)は**レガシー/デフォルト**モデルであり、
> 引き続きサポートされ、変更はありません。以下の統一アカウントは追加の、
> オプトインのアイデンティティモデルです。

## 統一アカウント(eth-native) {#unified-accounts}

SDK **0.6.0**(チェーンv3.1.83)以降、`deriveUnifiedAccount(mnemonic, index = 0)`は、
EthereumのHDパス`m/44'/60'/0'/0/{index}`上に1つの`eth_secp256k1`鍵を導出し、
その20バイトのアドレス(`keccak256(pubkey)[12:]`)は同一のアイデンティティを
3通りの方法で表現します。

| レーン | エンコーディング |
| --- | --- |
| Native | `qor`プレフィックスのbech32(`qor1…`) |
| EVM | `0x` + EIP-55混在ケースチェックサム16進 |
| SVM | 20バイトを12個のゼロバイトで右パディングした(32バイト)base58 |

3つのレーンの**いずれか**への入金は**1つの**残高に反映され、その1つの鍵が
Native レーンと EVM レーンでの署名者になります(EVMレーンでは[認可ウィンドウ](/sdk/guides/evm#evm-window)の
内側で)。SVMレーンはメインネットでは閉鎖されているため、そこではSVMは読み取り専用です。
テストネットでは開放されており、Solana(ed25519)鍵がアカウントの代わりに動作できるのは
[SVM ウィンドウ](/developer-guide/svm-testnet-v329#window)の内側のみです:

```ts
import {
  deriveUnifiedAccount,
  qoreAddresses,
  addressesFrom20,
} from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);

account.cosmos;       // "qor1…"   bech32, Native lane
account.evm;          // "0x…"     EIP-55 hex, EVM lane
account.svm;          // "<base58>" 32-byte SVM address (addr20 + 12 zero bytes)
account.addressBytes; // the raw 20 bytes shared by all three
account.publicKey;    // "0x…" hex string of the 33-byte compressed secp256k1 key
account.privateKey;   // "0x…" hex string (a secret: never log or commit it)
account.pqc;          // { publicKey, secretKey } — ML-DSA-87, derived below

// Decode any ONE encoding into all three:
const all = qoreAddresses({ evm: account.evm });
all.cosmos; // qor1…
all.svm;    // base58

// or straight from the raw 20 bytes:
const same = addressesFrom20(account.addressBytes);
```

`unifiedAccountFromSeed(seed32, { recoveryCode })`は、生の32バイトsecp256k1秘密鍵から同じ処理を行います。
SDK 0.13.0以降、シードパスには、`QRC1`のリカバリーコード(`generatePqcRecoveryCode()`で一度だけ作成し、
シードとは別に保管します)または独立した32バイトのPQCシークレットの、ちょうど1つが必要です。
ML-DSA-87鍵はこの2つ目の入力から導出され、別のコードを使うと別の鍵になります。
オプションなし、または2つ以上を渡すと、呼び出しはエラーになります。0.12以前でPQC鍵を登録した
アカウントは、`MsgRotatePQCKey`でローテーションできるように、`{ legacySeedDerivation: true }`で
その鍵を読み込みます(Pythonは`legacy_seed_derivation=True`、Goは`LegacySeedDerivation`、Rustは
`SeedPqcOptions::legacy_seed_derivation()`、Javaは`SeedPqcOptions.legacy()`)。新しいアカウントには
このオプションを使わないでください。ニーモニックから導出したアカウントは変わりません。
[0.13.0の変更点](/sdk/install#whats-new-0130)を参照してください。

### PQCシード導出

アカウントのML-DSA-87鍵ペアは決定論的に導出され、**アドレスに紐付けられます**。

```text
pqcSeed = shake256("qorechain:pqc:v1|" + cosmosAddress + "|" + mnemonic, 32)
```

これにより`{ address, mnemonic }`から復元可能であり、QoreChainの全言語SDKで同一です。
(0.13.0より前の`unifiedAccountFromSeed`では、ニーモニックの位置には`"seed:" + hex(seed32)`が入っていました。0.13.0以降のシードパスは、代わりにリカバリーコードまたはPQCシークレットから鍵を導出します。上記を参照してください。)
SDK 0.8.3以降、`derivePqcCanonical(account, mnemonic)`は、まず`account`を小文字の
`qor1…`形式(`canonicalAccount`)に解決するため、大文字のbech32や同じアカウントの
`0x`形式でも同じ鍵が得られます。
どの言語にも同じ関数があり(Python `derive_pqc_canonical`、Go
`authenticator.DerivePQCCanonical`、Rust `try_derive_pqc_canonical`、Java
`Authenticator.derivePqcCanonical`。[ハイブリッド署名ガイドの表](/sdk/guides/quantum-safe#canonical-derivation)を参照)、
同じ`{ address, mnemonic }`からは、そのすべてで同じ鍵が得られます
(2026年10月にTypeScript、Python、Go、Rustで確認済み)。

これはフレーズルールの世代 0 で、新しいアカウントが登録する鍵です。鍵をローテーションした
アカウントや、パスルールを使うウォレットで作成されたアカウントには、別の鍵が登録されています。
[2 つの導出ルール](#pqc-derivation-rules)を参照してください。

### eth鍵によるNativeレーンでの送金

統一アカウントは、`eth_secp256k1`方式でNativeパスのトランザクションに署名します。
古典的な署名は、SignDocバイト列の(sha256ではなく)**keccak256**に対するsecp256k1署名であり、
`SignerInfo`の公開鍵は型URL`/cosmos.evm.crypto.v1.ethsecp256k1.PubKey`を使用します。
ハイブリッドパス(`signHybridEth`、またはデフォルトの`signMode: "hybrid"`を持つ`EthNativeSigner`)は
さらに、ML-DSA-87の`PQCHybridSignature`拡張を付加します。これは稼働中のネットワークでは
必須です。

最初のハイブリッド送金の前に、2つのことが必要です。1つ目は、アカウントのML-DSA-87鍵を
(1回だけ)**登録**しておくことです。登録は、古典署名で行われるハイブリッド免除の唯一の
トランザクションです。`signMode: "classical"`で署名してください。アカウントの`publicKey`は
`0x`で始まる16進文字列なので、`ecdsaPubkey`用にバイト列へデコードします。2つ目は、署名者に
`rest`を渡して、ネットワークがどの[署名対象バイト列の形式](#sign-bytes-versions)を検証するかを
問い合わせられるようにすることです(`qorechain-vladi`と`qorechain-diana`では、推測せずに
例外を投げます)。SDK 0.8.1以降(所有証明ヘルパーには0.9.0)と`npm i @cosmjs/stargate`が必要です。

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  createClient,
  deriveUnifiedAccount,
  EthNativeSigner,
  buildRegisterPqcKeyMsg,
  signProofOfPossession,
  toBase,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";
const CHAIN_ID = "qorechain-vladi";

const client = createClient({ network: "mainnet", endpoints: { rest: REST, rpc: RPC } });
const transport = await StargateClient.connect(RPC);
const account = await deriveUnifiedAccount(mnemonic);

// The REST account record carries the number and sequence (the account must
// exist, that is, have received funds).
async function authInfo() {
  const { account: base } = await client.rest.get<{
    account: { account_number: string; sequence: string };
  }>(`/cosmos/auth/v1beta1/accounts/${account.cosmos}`);
  return { accountNumber: BigInt(base.account_number), sequence: BigInt(base.sequence) };
}

// 1) Register the ML-DSA-87 key once (classical-signed, exempt from the hybrid rule).
const classical = new EthNativeSigner(account, { signMode: "classical" });
await classical.signAndBroadcast(transport, {
  chainId: CHAIN_ID,
  ...(await authInfo()),
  messages: [
    buildRegisterPqcKeyMsg(account.cosmos, {
      pqcKeypair: account.pqc,
      ecdsaPubkey: Uint8Array.from(Buffer.from(account.publicKey.slice(2), "hex")),
      // Since v3.2.3 (SDK 0.9.0+) the new key signs a proof that its owner holds the
      // secret. Required for every new registration on both networks from v3.3.0
      // (optional before). Leave it out on a network that has not applied v3.2.3, because an older
      // node refuses the whole transaction when the field is set.
      proofOfPossession: signProofOfPossession({
        chainId: CHAIN_ID,
        account: account.cosmos,
        keypair: account.pqc,
      }),
    }),
  ],
  fee: { amount: [{ denom: "uqor", amount: "60000" }], gas: "600000" }, // the 2,592-byte key needs about 600k gas
});

// 2) Send with the hybrid signature (the default signMode).
const signer = new EthNativeSigner(account, { rest: REST });
const res = await signer.bankSend(
  transport,
  "qor1recipient…",
  [{ denom: "uqor", amount: toBase("1.5") }],
  {
    chainId: CHAIN_ID,
    ...(await authInfo()),
    fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" }, // 0.1 uqor per gas is the floor
  },
);
console.log(res.transactionHash);
```

より低レベルの制御が必要な場合、`signHybridEth(params)` / `signClassicalEth(params)`は
組み立て済みの`TxRaw`バイト列と署名アーティファクトを返し、`accountAuthInfo(baseAccount)`は
オンチェーンの公開鍵が`eth_secp256k1`型URLを使用しているprotobufの`BaseAccount`から
`account_number` / `sequence`を読み取ります(REST JSONのアカウントは、上の`authInfo`のように、
先にフィールドをマッピングする必要があります)。

:::caution ハイブリッドトランザクションにはSDK 0.6.1以降が必要です
SDK **0.6.1**は、コンセンサスに関わる重大なエンコーディングのバグを修正しました。
`/qorechain.pqc.v1.PQCHybridSignature`のtx-body拡張がJSONとして`Any.value`に
シリアライズされており、チェーンは**CheckTxの段階でそれらのトランザクションを
拒否していました**(txパースエラー)。現在は5つすべての言語でprotobufエンコーディング
(拡張値は`0x08`で始まる)になっています。SDK 0.6.0以前でビルドされたハイブリッド
トランザクション(eth-nativeレーンを含む)はすべてオンチェーンで拒否されます。
0.6.1以降にアップグレードしてください。
:::

### Phantom とその他の外部ウォレット {#phantom}

:::danger SDK 0.8.0 で削除
SDK 0.6.0 から 0.7.0 には `connectPhantomUnified()` と `unifiedAccountFromPhantomSignature()`（0.8.0 で削除。Python と Rust: `unified_account_from_phantom_signature`、Go: `unified.UnifiedAccountFromPhantomSignature`、Java: `UnifiedAccounts.unifiedAccountFromPhantomSignature`）が含まれていました。これらは、固定メッセージ `QoreChain unified account derivation v1` とウォレットの base58 公開鍵に対する Phantom の署名から、アカウントの支払い鍵を導出していました。
ed25519 署名は決定論的であり、どの Web サイトでもウォレットに同じメッセージへの署名を求めることができます。そのため、その署名を一度でも入手した者は、アカウントの secp256k1 鍵と ML-DSA 鍵を再構築できます。両関数は現在、例外を投げます。

この方法でアカウントを作成した場合は、ただちに侵害されたものとして扱ってください。新しいニーモニックのアカウントを作成して資金を移し、その後 Phantom を新しいアカウントにオーセンティケーターとしてリンクしてください（下記）。古いアカウントは修復できません。アドレスが漏洩した鍵に結び付いており、PQC 鍵のローテーションはポスト量子の部分しか置き換えないためです。SDK 0.8.2 以降を使用してください。
:::

Phantom（または MetaMask）の鍵にアカウントから支払わせるには、**オーセンティケーターレーン**を使います。ウォレットの鍵を `MsgRegisterAuthenticator` で登録し、権限と `SpendingRule` の範囲内で `MsgExecuteCosmos` / `MsgExecuteEVM` を通じて正規の PQC アカウントから支払います。アカウントはニーモニックから導出した自身の鍵を保持し、ウォレットの鍵はいつでも取り消せます。[オーセンティケーターと委任支払い](/sdk/guides/authenticators)を参照してください。 なお、これらのレーンを提供する `abstractaccount` モジュールはメインネットでは無効になっているため（`GET /qorechain/abstractaccount/v1/config` は `enabled: false` を返します。テストネットでは有効です）、メインネットではウォレットの鍵はまだリンクできません。それまでは新しいニーモニックのアカウントを直接使用してください。

## ポスト量子暗号(PQC)

QoreChainは**ML-DSA-87**(Dilithium-5、FIPS 204)署名をサポートしています。SDKは
このプリミティブを直接公開しています。

```ts
import {
  generatePqcKeypair,
  pqcSign,
  pqcVerify,
  ML_DSA_87_PUBLIC_KEY_LENGTH,
  ML_DSA_87_SIGNATURE_LENGTH,
} from "@qorechain/sdk";

const keypair = generatePqcKeypair();
const message = new TextEncoder().encode("hello");

const signature = pqcSign(keypair.secretKey, message);
const ok = pqcVerify(keypair.publicKey, message, signature);
```

エクスポートされている長さ定数(`ML_DSA_87_PUBLIC_KEY_LENGTH`、
`ML_DSA_87_SECRET_KEY_LENGTH`、`ML_DSA_87_SIGNATURE_LENGTH`、
`ML_DSA_87_SEED_LENGTH`)を使うと、バッファサイズを検証できます。

> 内部的には、PQCプリミティブは[**qorechain-pqc**](/developer-guide/post-quantum-signing) — 監査済みのFIPS-204/203/202実装を6言語(JavaScript/TypeScript、Rust、Go、C、Python、Java)にわたり一貫したAPIでラップした、オープンソースかつ標準準拠のライブラリ — に由来します。SDKの外でプリミティブそのものや`hybridSignBytes`のフレーミングが必要な場合は、これを直接利用してください。

### プラガブルな署名者(Signer)

構成のために、SDKは`Signer`抽象化と、それを実装した`PqcSigner`および
`HybridSigner`、そして`SignatureMode`型(`"classical" | "pqc" | "hybrid"`)を
提供します。プリミティブを直接呼び出すのではなく、PQC署名を独自のフローに
組み込みたい場合はこれらを使用してください。

## ハイブリッド署名 {#hybrid-signing}

**ハイブリッド**トランザクションは、古典的なsecp256k1署名とML-DSA-87署名の
両方を持つため、古典的な検証の下でも有効なまま、ポスト量子保護を得られます。
ポスト量子部分は、トランザクションの`PQCHybridSignature`拡張として運ばれます。

:::caution Nativeパスではハイブリッド署名が必須です
チェーンバージョン**v3.2.0**(両ネットワークがv3.3.0で稼働)以降、
ネットワークのデフォルトは`hybrid_signature_mode = required`、
`allow_classical_fallback = false`です。`buildHybridTx` / `signAndBroadcastHybrid`
(`rest`を渡す)によるハイブリッド署名 — または統一eth-nativeアカウント向けの
`signHybridEth` / `EthNativeSigner` — は、Nativeパスのトランザクションで**必須**です。
古典署名のみのNativeトランザクションはオンチェーンで拒否されます。EVMトランザクションは
別のレーンですが、v3.2.0以降は、ML-DSA-87鍵が登録済みで、かつ
[認可ウィンドウ](/sdk/guides/evm#evm-window)が開いているアカウントからのみ受け付けられます。
:::

:::caution SDK 0.6.0以下のハイブリッドトランザクションは拒否されます
0.6.1リリースは、`PQCHybridSignature`拡張のエンコーディング(JSON→protobuf、
コンセンサスに関わる重大な変更)を修正しました。SDK 0.6.0以前でビルドされた
ハイブリッドトランザクションは、CheckTxの段階でtxパースエラーとして失敗します —
0.6.1以降にアップグレードしてください。
:::

コインタイプ118のアカウント向けのエンドツーエンドのビルダーは`signAndBroadcastHybrid`
(ブロードキャストせずに構築のみ行う場合は`buildHybridTx`)です。これには、古典署名者、
アカウントのML-DSA-87鍵ペア、アカウント番号とシーケンス、そして`rest`が必要です。
TypeScriptでのコインタイプ118のアカウントにとって最短の経路は、ハイブリッドの
`TxClient`(SDK 0.9.0)です。接続時に鍵ペアを渡すと、すべてのトランザクションが
ハイブリッドで署名され、`fee: "auto"`はハイブリッドトランザクション自体を
シミュレートします(登録だけは古典署名のままです)。

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  toBase,
} from "@qorechain/sdk";

const client = createClient({
  network: "mainnet",
  endpoints: { rest: "https://api.qore.host", rpc: "https://rpc.qore.host", evmRpc: "https://evm.qore.host" },
});
const account = await deriveNativeAccount(mnemonic);                  // coin type 118
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);     // the key registered on-chain

const tx = await client.connectTx(signer, { pqcKeypair });            // signs every transaction hybrid
await tx.bankSend("qor1recipient…", [{ denom: "uqor", amount: toBase("1.5") }]);
```

手数料、アカウント番号、シーケンスを明示的に制御するには、
`signAndBroadcastHybrid`を使用します(SDK 0.8.1以降、`npm i @cosmjs/stargate`)。

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  signAndBroadcastHybrid,
  qorechainRegistry,
  MSG_SEND_TYPE_URL,
  toBase,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";

const account = await deriveNativeAccount(mnemonic);                  // coin type 118
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);     // the key registered on-chain
const transport = await StargateClient.connect(RPC);
const info = await transport.getSequence(account.address);            // { accountNumber, sequence }

const result = await signAndBroadcastHybrid({
  registry: qorechainRegistry(),
  signer,
  pqcKeypair,
  messages: [
    {
      typeUrl: MSG_SEND_TYPE_URL,
      value: {
        fromAddress: account.address,
        toAddress: "qor1recipient…",
        amount: [{ denom: "uqor", amount: toBase("1.5") }],
      },
    },
  ],
  fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" }, // 0.1 uqor per gas is the floor
  chainId: "qorechain-vladi",
  accountNumber: info.accountNumber,
  sequence: info.sequence,
  rest: REST,        // lets the SDK pick the v1/v2 PQC sign-bytes form
  transport,
});
```

### オンチェーンの前提条件

ハイブリッドトランザクションがPQC検証されるためには、あらかじめ署名者のPQC公開鍵を
`MsgRegisterPQCKeyV2`(古典署名で行い、ハイブリッド免除)で**登録**しておく必要があります。
SDKの`ensurePqcRegistered` / `buildRegisterPqcKeyMsg`、`qorechaind tx pqc
register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`
(`<name>`は`gen-key`または`recover-key`のローカル鍵です。このコマンドはv3.2.3から
動作します)、またはQoreChainウォレットがこれを行います。以前の`tx pqc register-key`
コマンドはレガシーで所有証明を添付できないため、v3.3.0 以降は両ネットワークがこれを
拒否します。`includePqcPublicKey: true`は
鍵を拡張に埋め込むだけで、鍵を登録するものでは**ありません**。チェーンも初回使用時に
鍵を登録することはありません。v3.2.3以降、チェーンは弱い鍵、縮退した鍵、再利用された鍵を
拒否し、所有証明を受け付けます。所有証明は v3.3.0 まで任意で、v3.3.0 以降は両ネットワークですべての新規登録に
必須です(証明がない場合はブロックに入る前に拒否されるため手数料は徴収されず、ブロックに含まれた無効な証明は `pqc`コード231 で手数料がかかります。[鍵の完全性ルール](/architecture/post-quantum-security#key-integrity)を参照)。
SDK 0.9.0では、ネットワークがv3.2.3を適用すると`ensurePqcRegistered`が自動的に証明を付加し、
`signProofOfPossession` / `verifyProofOfPossession`は手作業で構築する登録向けにエクスポートされています。
0.8.xのビルダーは証明なしで登録します。これは v3.3.0 より前は両ネットワークで受け付けられていましたが、
v3.3.0 以降は拒否されます。

### どの署名対象バイト列形式か? {#sign-bytes-versions}

ハイブリッドトランザクションのML-DSA-87部分は、2つのバイト列形式のいずれかに対して
署名され、ネットワークはどの高さでもちょうど1つだけを検証します。

```text
v1: BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
v2: "qorechain-pqc-hybrid-v2" ‖ BE64(len chainId) ‖ chainId ‖ BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
```

`B0`はPQC拡張を除いたトランザクションボディ、`A`は`AuthInfo`のバイト列です。
`qorechain-vladi`と`qorechain-diana`はどちらも**v2**を検証します。この切り替えは、
メインネットではアップグレード名`v3.2.0`で、テストネットでは`v3.1.98`(その後`v3.2.0`)で
記録されています。クライアントは、まず
`GET /qorechain/pqc/v1/protocol_features`で`pqc-sign-bytes-v2`プロトコル機能を読み取ります。
このルートを読み取れない場合にのみ、**両方の**名前について
`GET /cosmos/upgrade/v1beta1/applied_plan/{name}`を問い合わせ、どちらかの高さが0より
大きければv2を使います(SDK 0.13.0以降はこの方法で動作します)。SDKはこれを自動で行います。すべてのハイブリッド
ビルダーは`signBytesVersion`(デフォルトは`"auto"`、または`"v1"` / `"v2"`)を受け取り、
この2つのチェーンでは`"auto"`にネットワークのREST URL(`rest`)が必要で、推測せずに
例外を投げます。高レベルのパスは、チェーンが`pqc`コード21で署名を拒否した場合に、
再解決して1回だけ再試行します。ユニットテストでは、テストが稼働中のノードに依存しない
よう、`signBytesVersion`を明示的に渡してください。
[コード21のトラブルシューティング](/developer-guide/post-quantum-signing#code-21)も
参照してください。

### ハイブリッドtxの契約(概要)

まず、ハイブリッドの署名対象バイト列(PQC拡張を<strong>含まない</strong>ボディ)に対して
ML-DSA-87署名が計算され、`PQCHybridSignature`拡張として付加されます。
その後、古典署名が、拡張を<strong>含む</strong>最終的なボディの標準の署名対象バイト列に
対して作られます。低レベルのヘルパー(`encodeHybridExtension`、
`attachHybridExtension`、`buildHybridSignatureExtension`、`HYBRID_SIG_TYPE_URL`)と、
エンドツーエンドのビルダー(`buildHybridTx`、`signAndBroadcastHybrid`)がエクスポート
されており、高度な用途に利用できます。

> ハイブリッドトランザクションの送信は、cosmosトランザクションについて稼働中のネットワークで
> 必須のパスです。ローカルでの署名/検証プリミティブとtx構築ヘルパーは、現時点で
> 利用可能です。

## 2 つの ML-DSA 鍵導出ルール {#pqc-derivation-rules}

SDK <strong>0.17.0</strong> 以降、アカウントのリカバリーフレーズから ML-DSA-87 鍵を導出する
公式ルールは 2 つあります。Java では2027年1月1日より後の Java 0.17.0 で利用できるようになります。
SDK <strong>0.17.1</strong> はルールの適用方法を修正しており（[0.17.1 の変更点](/sdk/install#whats-new-0171)を参照）、
このセクションは 0.17.1 について説明します。Java にはこれらの修正が Java 0.17.1 で入ります。
どちらのルールでも、`address` はアカウントの小文字の `qor1` アドレス（`0x` アドレスは
`qor1` 形式として読み取ります）、`n` は 10 進数で表した世代です。

<strong>ルール 1（フレーズルール）</strong>は、フレーズの単語を保持するウォレット向けです。
`phrase` は BIP-39 の正規の綴り（小文字、単語間は 1 つのスペース）です。

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

世代 0 は上記の正規の鍵（`derivePqcCanonical`）です。世代 1 から 32 はローテーションに使います。

<strong>ルール 2（パスルール）</strong>は、BIP-32 ノードは受け取るものの、フレーズは一切
受け取らないウォレット向けです。

```text
node = BIP-32 secp256k1 node m/44'/118'/0'/20561'/i'   (i = account index, BIP-39 seed with an empty passphrase)
seed = SHAKE-256("qorechain:pqc:path:v1|" + address + "|" + n + "|" || private key of the node, 32)
n    = 0..32
```

`||` は、テキストのバイト列の後にノードの秘密鍵の 32 バイトが続くことを意味します。

ルール 2 は、従来型の鍵 `m/44'/118'/0'/0/i` のアドレス（Cosmos 形式または eth 形式）に対してのみ
定義されています。リゾルバーは、eth-native の `m/44'/60'/0'/0/i` アドレスなど、ほかのアドレスに対しては
このルールを試しません。`derivePqcPathRule` とその相当関数は、どのアドレスを渡しても
引き続き鍵を導出します。

### アカウントが使っている鍵を特定する {#pqc-key-resolver}

既存のアカウントを世代 0 だと決めつけないでください。`resolvePqcKey` は
`GET /qorechain/pqc/v1/account/{address}` から登録済みの鍵を読み取り、それに一致する
ルール、世代、鍵ペアを返します。

```ts
import { resolvePqcKey } from "@qorechain/sdk";

const { rule, generation, keypair } = await resolvePqcKey(address, phrase, {
  accountIndex: 0, // the index the address was derived at (default 0)
  rest: "https://api.qore.host",
});
```

候補は次の順に、合計 100 件が試されます。

1. ルール 1、世代 0
2. ルール 1、世代 1 から 32
3. ルール 2、世代 0 から 32。アドレスが、指定した `accountIndex` の `m/44'/118'/0'/0/i`
   アドレス（Cosmos 形式または eth 形式）である場合のみ
4. レガシー鍵（保存されているとおりのフレーズの `SHAKE-256`）
5. 生の綴りの鍵（世代 0 から 32）: 入力されたそのままのフレーズに対するルール 1 の式。その綴りが
   まだ正規の形でない場合のみ

生の綴りの鍵では、下の `phrase` は保存されているとおりのテキストです。

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

最後の 2 種類は認識されるだけで作成されることはなく、有効な BIP-39 フレーズが必要です。
登録済みの公開鍵がすでに手元にある場合は、
`resolvePqcKeyOffline(address, phrase, registeredPublicKey)` がネットワークを使わずに
同じ検索を行います。

リゾルバーは、渡された `accountIndex`（既定は 0）だけを使います。ほかのインデックスは
検索しないため、アドレスを導出したときのインデックスを渡してください。それがわからない
ウォレットは、自分でインデックスの範囲（たとえば 0 から 99）を試してもかまいません。

どれにも一致しない場合、呼び出しは「見つからない」エラーを送出します。<strong>署名しないでください。</strong>

| 種類 | 条件 |
| --- | --- |
| `pqc_key_not_found`、理由 `not-registered` | アカウントに鍵がありません。 |
| `pqc_key_not_found`、理由 `no-match` | 鍵は登録されていますが、どの候補も一致しません。 |
| `pqc_account_index_mismatch`、理由 `no-match` | どの候補も一致せず、アドレスが、指定した `accountIndex` の `m/44'/118'/0'/0/i` アドレス（Cosmos 形式または eth 形式）でも eth-native の `m/44'/60'/0'/0/i` アドレスでもありません。通常はインデックスが間違っているか、フレーズが別のアカウントのものです。 |

3 つ目の種類は「見つからない」エラーのサブタイプなので、その型を捕捉するコードは引き続き
これを捕捉します。種類の文字列を `pqc_key_not_found` と比較するコードは、
`pqc_account_index_mismatch` も受け付ける必要があります。この確認に追加のネットワーク呼び出しは
必要ありません。ネットワークや HTTP の失敗は別のエラーとして報告され、`not-registered` になることは
ありません。

任意の `cache` オプションは、アドレスごとに一致したルールと世代を記憶します。鍵の素材を
保持することはありません。TypeScript では `Map` が使えます。チェーン上の鍵が変わっていた
場合は、そのエントリーが削除され、完全な検索が再実行されます。

### 次の世代へローテーションする {#pqc-next-rotation}

`nextPqcKeyRotation` は次のルールと世代を返し、`derivePqcNextRotation` はその鍵ペアも
導出します。ローテーションは現在の鍵のルール内にとどまります。世代 `n` の生の綴りの鍵は
ルール 1 の世代 `n` に移行し、レガシー鍵はルール 1 の世代 0 に移行します。

```ts
import {
  resolvePqcKey, derivePqcNextRotation, rotationSignBytes, rotatePqcKeyMsg, pqcSign,
} from "@qorechain/sdk";

// address is the lower-case qor1 form.
const current = await resolvePqcKey(address, phrase, { rest });
const next = derivePqcNextRotation(address, phrase, current);

const bytes = new TextEncoder().encode(
  rotationSignBytes(chainId, 1, address, current.keypair.publicKey, next.keypair.publicKey),
);
const msg = rotatePqcKeyMsg({
  sender: address,
  oldPublicKey: current.keypair.publicKey,
  newPublicKey: next.keypair.publicKey,
  oldSignature: pqcSign(current.keypair.secretKey, bytes),
  newSignature: pqcSign(next.keypair.secretKey, bytes),
});
// Broadcast msg from the account, hybrid-signed with current.keypair.
```

世代 32 が最後です。それを超えると、呼び出しは `pqc_generation_exhausted` を送出します。
最初の世代に戻ることはありません。資金を新しいアカウントに移してください。ローテーションは
委任した権限も取り消します（v3.3.0）。
[鍵が一致しない](/developer-guide/key-registration#mismatch)を参照してください。

### 各言語での名前 {#pqc-rule-names}

| 言語 | ルール | リゾルバー | 次のローテーション |
| --- | --- | --- | --- |
| TypeScript | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |
| Python | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_async`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Go（パッケージ `authenticator`） | `DerivePQCPhraseRule`, `DerivePQCPathRule`, `DerivePQCPathRuleFromNodeKey`, `PQCPathRuleNodeKey`, `DerivePQCKeyByRule` | `ResolvePQCKey`, `ResolvePQCKeyOffline` | `NextPQCKeyRotation`, `DerivePQCNextRotation` |
| Rust | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Java（0.17.0 から、クラス `PqcRules`） | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |

### 同じフレーズ、異なるウォレット {#pqc-wallet-accounts}

上記のルールは、1 つのアドレスのポスト量子鍵を選ぶものです。アドレス自体は従来型の鍵から
決まります。Cosmos 型のアカウントはどのウォレットでも同じです。eth-native アカウントは
異なる場合があります。SDK と QoreX は `m/44'/60'/0'/0/i` で導出しますが、ハードウェア
ウォレットなど一部のパスベースの署名者は、eth 形式のアドレスで `m/44'/118'/0'/0/i` を
使います。この場合、同じフレーズでも別のアカウントになり、QoreX や SDK へは持ち運べません。

## PQC鍵ローテーション

SDK 0.7.0以降、アカウントはML-DSA-87鍵を**同一アルゴリズム**の新しい鍵に
ローテーションできます — レガシーな`shake256(mnemonic)`鍵から、アドレスに
紐付いた`shake256("qorechain:pqc:v1|addr|mnemonic")`鍵へと正規に移行するもので、
`rotatePqcKeyMsgFromMnemonic`を介して行います(両方の鍵がローテーションバイト列に
二重署名します)。完全な例については、Authenticatorsガイドの
[鍵ローテーション](/sdk/guides/authenticators#key-rotation)を参照してください。ある世代から次の世代へのローテーションについては、
[次の世代へローテーションする](#pqc-next-rotation)を参照してください。

## アルゴリズム識別子

SDKは、プロトコルレベルの作業向けにアルゴリズムIDとヘルパーをエクスポートしています。
`AlgorithmUnspecified`、`AlgorithmDilithium5`、`AlgorithmMLKEM1024`、
`algorithmName(id)`、`isSignatureAlgorithm(id)`です。
