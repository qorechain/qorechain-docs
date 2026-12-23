---
slug: /sdk/concepts/accounts-pqc
title: الحسابات وتوقيع PQC
sidebar_label: الحسابات و PQC
sidebar_position: 2
---

# الحسابات وتوقيع PQC

تُشتق حسابات QoreChain من عبارة استرجاع (mnemonic) واحدة وفق BIP-39. يوجد
نموذجان للحسابات، وكلاهما مدعوم بالكامل:

- **الاشتقاق الهرمي (HD) لكل مسار (النموذج القديم/الافتراضي)** — تُنتج عبارة
  الاسترجاع نفسها حسابًا أصليًا (coin type 118) وحساب EVM (coin type 60)
  وحساب SVM (coin type 501) عبر مسارات اشتقاق مستقلة. ثلاثة مفاتيح، ثلاثة
  عناوين.
- **الحسابات الموحّدة eth-native** (SDK 0.6.0، الشبكة v3.1.83) — مفتاح
  `eth_secp256k1` واحد هو هوية واحدة من 20 بايت تُعرض بجميع ترميزات العناوين
  الثلاثة، مع رصيد واحد مشترك. راجع
  [الحسابات الموحّدة](#unified-accounts).

## الاشتقاق الهرمي HD (النموذج القديم/الافتراضي، coin type 118)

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

يتم التحقق من صحة عبارة الاسترجاع (الكلمات **و** مجموع التحقق checksum) قبل
اشتقاق أي مفتاح، لذا فإن أي خطأ إملائي يُطلق استثناءً بدلًا من إنتاج حساب خاطئ
بصمت. يمكنك التحقق صراحةً باستخدام `validateMnemonic(mnemonic)`.

### مخططات الاشتقاق

| النوع | المنحنى | المسار | العنوان |
| --- | --- | --- | --- |
| native | secp256k1 | `m/44'/118'/0'/0/{i}` | bech32 بالبادئة `qor` لقيمة `ripemd160(sha256(pubkey))` |
| evm | secp256k1 | `m/44'/60'/0'/0/{i}` | `0x` + `keccak256(pubkey)[-20:]`، وفق EIP-55 |
| svm | ed25519 | `m/44'/501'/{i}'/0'` | ترميز base58 للمفتاح العام ذي 32 بايت |

مرِّر فهرس حساب لاشتقاق حسابات إضافية. في TypeScript:

```ts
const second = await deriveNativeAccount(mnemonic, { accountIndex: 1 });
```

في Python/Go/Rust يكون الفهرس وسيطًا موضعيًا
(`derive_native_account(mnemonic, 1)` / `DeriveNativeAccount(mnemonic, 1)` /
`derive_native_account(&mnemonic, 1)`).

### ملاحظة حول اختبارات الإجابة المعروفة

مخططات الاشتقاق حتمية (deterministic) ومغطاة باختبارات الإجابة المعروفة
(known-answer tests) عبر جميع حزم SDK الأربع، لذا تُنتج عبارة الاسترجاع نفسها
عناوين متطابقة في TypeScript وPython وGo وRust. وهذا يتيح لك الاشتقاق بلغة
والتحقق بلغة أخرى.

> هذا الاشتقاق لكل مسار (`deriveNativeAccount` عند coin type 118، إضافةً إلى
> `deriveEvmAccount` / `deriveSvmAccount`) هو النموذج **القديم/الافتراضي**
> ويبقى مدعومًا ودون تغيير. أما الحسابات الموحّدة أدناه فهي نموذج هوية إضافي
> اختياري.

## الحسابات الموحّدة (eth-native) {#unified-accounts}

منذ SDK ‏**0.6.0** (الشبكة v3.1.83)، تشتق
`deriveUnifiedAccount(mnemonic, index = 0)` مفتاح `eth_secp256k1` واحدًا على
مسار Ethereum الهرمي `m/44'/60'/0'/0/{index}`، وتكون بايتات عنوانه العشرون
(`keccak256(pubkey)[12:]`) هي الهوية نفسها معروضة بثلاث طرق:

| المسار | الترميز |
| --- | --- |
| Native | bech32 بالبادئة `qor` ‏(`qor1…`) |
| EVM | `0x` + ترميز سداسي عشري بمجموع تحقق مختلط الحالة وفق EIP-55 |
| SVM | ترميز base58 للبايتات العشرين مع حشو 12 بايت صفرية على اليمين (32 بايت) |

الإيداع إلى **أي** من العناوين الثلاثة يصل إلى رصيد **واحد**، والمفتاح الواحد
هو الموقِّع على مساري Native وEVM (على مسار EVM داخل
[نافذة تفويض](/sdk/guides/evm#evm-window)). ومسار SVM مغلق على
الشبكة الرئيسية، لذا فإن SVM للقراءة فقط هناك؛ أما على شبكة الاختبار فهو مفتوح، ولا يتصرف مفتاح
Solana ‏(ed25519) باسم الحساب إلا داخل
[نافذة SVM](/developer-guide/svm-testnet-v329#window):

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

تقوم `unifiedAccountFromSeed(seed32, { recoveryCode })` بالأمر نفسه انطلاقًا من مفتاح
خاص secp256k1 خام من 32 بايت. منذ SDK 0.13.0 يحتاج مسار البذرة إلى واحد بالضبط من
اثنين: رمز استرداد `QRC1` (`generatePqcRecoveryCode()`، يُنشأ مرة واحدة ويُحفظ
بعيدًا عن البذرة) أو سر PQC مستقل من 32 بايتًا؛ ويُشتق مفتاح ML-DSA-87 من هذا
المدخل الثاني، ورمز مختلف يعطي مفتاحًا مختلفًا. ومع عدم تمرير أي خيار، أو أكثر من
واحد، يُطلق الاستدعاء خطأ. أما الحساب الذي سُجّل مفتاح PQC الخاص به مع 0.12 أو
أقدم فيحمّل ذلك المفتاح بـ `{ legacySeedDerivation: true }` (في Python
`legacy_seed_derivation=True`، وفي Go `LegacySeedDerivation`، وفي Rust
`SeedPqcOptions::legacy_seed_derivation()`، وفي Java `SeedPqcOptions.legacy()`) كي
يمكن تدويره بـ `MsgRotatePQCKey`؛ ولا تستخدم هذا الخيار للحسابات الجديدة. أما
الحسابات المشتقة من عبارة ذاكرية فدون تغيير. راجع
[ما الذي يغيّره 0.13.0](/sdk/install#whats-new-0130).

### اشتقاق بذرة PQC

يُشتق زوج مفاتيح ML-DSA-87 الخاص بالحساب بشكل حتمي و**مرتبط بالعنوان**:

```text
pqcSeed = shake256("qorechain:pqc:v1|" + cosmosAddress + "|" + mnemonic, 32)
```

وبذلك يمكن استرجاعه من `{ address, mnemonic }` وهو متطابق عبر جميع حزم SDK
اللغوية الخاصة بـ QoreChain. (بالنسبة إلى `unifiedAccountFromSeed` قبل 0.13.0، كانت خانة
عبارة الاسترجاع هي `"seed:" + hex(seed32)`؛ ومنذ 0.13.0 يشتق مسار البذرة المفتاح من رمز الاسترداد أو سر PQC بدلًا من ذلك، انظر أعلاه.) منذ SDK 0.8.3 تقوم
`derivePqcCanonical(account, mnemonic)` أولًا بتحويل `account` إلى صيغته
`qor1…` بأحرف صغيرة (`canonicalAccount`)، لذا فإن عنوان bech32 بأحرف كبيرة أو
صيغة `0x` للحساب نفسه تُنتج المفتاح نفسه.
لكل لغة الدالة نفسها (Python `derive_pqc_canonical`، وGo
`authenticator.DerivePQCCanonical`، وRust `try_derive_pqc_canonical`، وJava
`Authenticator.derivePqcCanonical`؛ راجع
[الجدول في دليل التوقيع الهجين](/sdk/guides/quantum-safe#canonical-derivation))،
ويعطي `{ address, mnemonic }` نفسه المفتاح نفسه في جميعها (جرى التحقق من
TypeScript وPython وGo وRust في أكتوبر 2026).

هذا هو الجيل 0 من قاعدة العبارة، وهو المفتاح الذي يسجّله الحساب الجديد. أما
الحساب الذي دُوِّر مفتاحه، أو أنشأته محفظة تستخدم قاعدة المسار، فله مفتاح مسجَّل
مختلف: راجع
[قاعدتَي الاشتقاق](#pqc-derivation-rules).

### الإرسال على مسار Native باستخدام مفتاح eth

يوقّع الحساب الموحّد معاملات مسار Native بمخطط `eth_secp256k1`: التوقيع
الكلاسيكي هو secp256k1 على **keccak256** لبايتات SignDoc (وليس sha256)،
ويستخدم المفتاح العام في `SignerInfo` عنوان النوع (type URL)
`/cosmos.evm.crypto.v1.ethsecp256k1.PubKey`. أما المسار الهجين
(`signHybridEth`، أو `EthNativeSigner` مع قيمته الافتراضية
`signMode: "hybrid"`) فيُرفق إضافةً إلى ذلك امتداد `PQCHybridSignature` الخاص
بـ ML-DSA-87، وهو مطلوب على الشبكات الحية.

يلزم أمران قبل أول إرسال هجين. أولًا، يجب **تسجيل** مفتاح ML-DSA-87 الخاص
بالحساب (مرة واحدة). التسجيل هو المعاملة الوحيدة الموقَّعة كلاسيكيًا
والمعفاة من متطلب التوقيع الهجين: وقِّعها باستخدام `signMode: "classical"`.
إن `publicKey` الخاص بالحساب سلسلة سداسية عشرية بالبادئة `0x`، لذا فك ترميزها
إلى بايتات لاستخدامها في `ecdsaPubkey`. ثانيًا، مرِّر `rest` إلى الموقِّع
ليتمكن من سؤال الشبكة عن [صيغة بايتات التوقيع](#sign-bytes-versions) التي
تتحقق منها (وعلى `qorechain-vladi` و`qorechain-diana` يرمي خطأ بدلًا من
التخمين). يتطلب SDK 0.8.1 أو أحدث (و0.9.0 لدوال إثبات الحيازة المساعدة)، و`npm i @cosmjs/stargate`:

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

لمزيد من التحكم منخفض المستوى، تُعيد `signHybridEth(params)` /
`signClassicalEth(params)` بايتات `TxRaw` المُجمّعة ومخرجات التوقيع، بينما
تقرأ `accountAuthInfo(baseAccount)` قيمتي `account_number` / `sequence` من
`BaseAccount` بصيغة protobuf يستخدم مفتاحه العام على السلسلة عنوان النوع
`eth_secp256k1` (أما حساب REST بصيغة JSON فتجب مواءمة حقوله أولًا، كما تفعل
`authInfo` أعلاه).

:::caution قم بالترقية إلى SDK 0.6.1+ للمعاملات الهجينة
أصلح إصدار SDK ‏**0.6.1** خطأ ترميز حرجًا على مستوى الإجماع: كان امتداد
جسم المعاملة `/qorechain.pqc.v1.PQCHybridSignature` يُسلسل بصيغة JSON داخل
`Any.value`، وكانت السلسلة **ترفض تلك المعاملات عند CheckTx** (خطأ تحليل
المعاملة). أصبح الآن مرمَّزًا بصيغة protobuf (تبدأ قيمة الامتداد بـ `0x08`)
في اللغات الخمس جميعها. أي معاملة هجينة — بما في ذلك مسار eth-native —
مبنية بإصدار SDK ‏≤ 0.6.0 تُرفض على السلسلة: قم بالترقية إلى 0.6.1 أو أحدث.
:::

### Phantom والمحافظ الخارجية الأخرى {#phantom}

:::danger أُزيلت في SDK 0.8.0
تضمّنت إصدارات SDK من 0.6.0 إلى 0.7.0 الدالتين `connectPhantomUnified()` و`unifiedAccountFromPhantomSignature()` (أُزيلتا في 0.8.0؛ وفي Python وRust: `unified_account_from_phantom_signature`، وفي Go: `unified.UnifiedAccountFromPhantomSignature`، وفي Java: `UnifiedAccounts.unifiedAccountFromPhantomSignature`)، وكانتا تشتقان مفتاح الإنفاق للحساب من توقيع Phantom على الرسالة الثابتة `QoreChain unified account derivation v1` متبوعة بالمفتاح العام للمحفظة بصيغة base58.
توقيع ed25519 حتمي، وأي موقع ويب يستطيع أن يطلب من المحفظة توقيع الرسالة نفسها، لذا يستطيع كل من حصل على ذلك التوقيع يومًا إعادة بناء مفتاحي secp256k1 وML-DSA للحساب. الدالتان الآن ترميان خطأ.

إذا أنشأت حسابًا بهذه الطريقة فاعتبره مخترقًا الآن: أنشئ حسابًا جديدًا من عبارة استرجاع (mnemonic)، وانقل الأموال إليه، ثم اربط Phantom بالحساب الجديد كمُصادِق (انظر أدناه). لا يمكن إصلاح الحساب القديم، لأن عنوانه مرتبط بالمفتاح المكشوف، وتدوير مفتاح PQC لا يستبدل إلا النصف ما بعد الكمّي. استخدم SDK 0.8.2 أو أحدث.
:::

لتمكين مفتاح Phantom (أو MetaMask) من الإنفاق من حساب، استخدم **مسارات المُصادِقات**: سجّل مفتاح المحفظة عبر `MsgRegisterAuthenticator`، ثم أنفق من حساب PQC القياسي عبر `MsgExecuteCosmos` / `MsgExecuteEVM` ضمن صلاحية و`SpendingRule`. يحتفظ الحساب بمفاتيحه المشتقة من عبارة الاسترجاع، ويمكن إلغاء مفتاح المحفظة في أي وقت. انظر [المُصادِقات والإنفاق المفوَّض](/sdk/guides/authenticators). لاحظ أن وحدة `abstractaccount` التي توفّر هذه المسارات معطّلة على الشبكة الرئيسية (يُظهر `GET /qorechain/abstractaccount/v1/config` القيمة `enabled: false`؛ وهي مفعَّلة على شبكة الاختبار)، لذا لا يمكن ربط مفتاح محفظة على الشبكة الرئيسية بعد؛ وإلى أن يصبح ذلك ممكنًا استخدم حساب عبارة الاسترجاع الجديد مباشرة.

## التشفير ما بعد الكمومي (PQC)

تدعم QoreChain توقيعات **ML-DSA-87** ‏(Dilithium-5، معيار FIPS 204). وتتيح
حزمة SDK هذه العمليات الأولية (primitives) مباشرةً.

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

تتيح لك ثوابت الأطوال المُصدَّرة (`ML_DSA_87_PUBLIC_KEY_LENGTH`،
`ML_DSA_87_SECRET_KEY_LENGTH`، `ML_DSA_87_SIGNATURE_LENGTH`،
`ML_DSA_87_SEED_LENGTH`) التحقق من أحجام المخازن المؤقتة.

> في الأساس، تأتي عمليات PQC الأولية من مكتبة [**qorechain-pqc**](/developer-guide/post-quantum-signing) — المكتبة مفتوحة المصدر المعتمدة على المعايير فقط، والتي تغلّف تطبيقات FIPS-204/203/202 المدققة خلف واجهة برمجية واحدة متسقة بست لغات (JavaScript/TypeScript وRust وGo وC وPython وJava). استخدمها مباشرةً عندما تحتاج إلى العمليات الأولية الخام أو تأطير `hybridSignBytes` خارج SDK.

### المُوقِّعون القابلون للتوصيل

من أجل قابلية التركيب، توفر حزمة SDK تجريدًا `Signer` إضافةً إلى تطبيقَي
`PqcSigner` و`HybridSigner`، ونوع `SignatureMode` (`"classical" | "pqc" |
"hybrid"`). استخدم هذه العناصر
عندما تريد دمج توقيع PQC في تدفقك الخاص بدلًا من استدعاء العمليات الأولية
مباشرةً.

## التوقيع الهجين {#hybrid-signing}

تحمل المعاملة **الهجينة** توقيع secp256k1 كلاسيكيًا وتوقيع ML-DSA-87 معًا،
فتبقى صالحة في ظل التحقق الكلاسيكي مع اكتسابها حماية ما بعد كمومية. وينتقل
الجزء ما بعد الكمومي كامتداد `PQCHybridSignature` على المعاملة.

:::caution التوقيع الهجين مطلوب على مسار Native
اعتبارًا من إصدار السلسلة **v3.2.0** (تعمل الشبكتان بالإصدار v3.3.0)،
الإعداد الافتراضي للشبكة هو
`hybrid_signature_mode = required` مع `allow_classical_fallback = false`.
التوقيع الهجين عبر `buildHybridTx` / `signAndBroadcastHybrid` (مرِّر `rest`)،
أو `signHybridEth` / `EthNativeSigner` للحسابات الموحّدة eth-native، **إلزامي**
لمعاملات مسار Native؛ وتُرفض المعاملات الكلاسيكية فقط على مسار Native على
السلسلة. أما معاملات EVM فهي مسار منفصل، لكنها منذ v3.2.0 لا تُقبل إلا من
حساب لديه مفتاح ML-DSA-87 مسجَّل و[نافذة تفويض](/sdk/guides/evm#evm-window)
مفتوحة.
:::

:::caution المعاملات الهجينة بإصدار SDK ‏≤ 0.6.0 مرفوضة
أصلح إصدار 0.6.1 ترميز امتداد `PQCHybridSignature` ‏(من JSON إلى protobuf،
حرج على مستوى الإجماع). المعاملات الهجينة المبنية بإصدار SDK ‏0.6.0 أو أقدم
تفشل عند CheckTx بخطأ تحليل المعاملة — قم بالترقية إلى 0.6.1 أو أحدث.
:::

أداة البناء الشاملة لحساب من نوع coin type 118 هي `signAndBroadcastHybrid`
(أو `buildHybridTx` للبناء دون بث). وتحتاج إلى الموقِّع الكلاسيكي، وزوج مفاتيح
ML-DSA-87 الخاص بالحساب، ورقم الحساب والتسلسل (sequence)، و`rest`.
بالنسبة إلى حساب من نوع coin type 118 في TypeScript، أقصر مسار هو `TxClient`
الهجين (SDK 0.9.0): مرِّر زوج المفاتيح عند الاتصال فتُوقَّع كل معاملة توقيعًا
هجينًا، مع `fee: "auto"` الذي يحاكي المعاملة الهجينة نفسها (أما التسجيل وحده
فيبقى كلاسيكيًا):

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

للتحكم الصريح في الرسوم ورقم الحساب والتسلسل، استخدم `signAndBroadcastHybrid`
(SDK 0.8.1 أو أحدث، و`npm i @cosmjs/stargate`):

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

### المتطلب المسبق على السلسلة

قبل أن تجتاز المعاملة الهجينة تحقق PQC، يجب **تسجيل** المفتاح العام PQC الخاص
بالموقّع عبر `MsgRegisterPQCKeyV2` (موقَّعة كلاسيكيًا ومعفاة من التوقيع
الهجين لحساب لا يملك مفتاحًا بعد). وتقوم بذلك الدالتان
`ensurePqcRegistered` / `buildRegisterPqcKeyMsg` في SDK، أو الأمر
`qorechaind tx pqc
register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`
(حيث `<name>` هو المفتاح المحلي الناتج من `gen-key` أو `recover-key`؛ ويعمل الأمر
منذ v3.2.3)، أو محفظة QoreChain. والأمر الأقدم `tx pqc register-key` قديم
ولا يستطيع حمل إثبات حيازة، لذا ترفضه الشبكتان من v3.3.0. أما `includePqcPublicKey: true` فتضمّن
المفتاح في الامتداد فقط؛ وهي **لا** تسجّله، والسلسلة لا تسجّل مفتاحًا عند أول
استخدام. منذ الإصدار v3.2.3 ترفض السلسلة المفاتيح الضعيفة والمنحلّة والمُعاد
استخدامها، وتقبل إثبات حيازة (proof of possession)، وكان اختياريًا حتى v3.3.0 وهو مطلوب
لكل تسجيل جديد على الشبكتين من v3.3.0 (يُرفض الإثبات المفقود قبل دخوله كتلة، فلا تُخصم رسوم؛ والإثبات غير الصالح في كتلة هو الرمز 231 في `pqc` وتُخصم الرسوم؛ راجع
[قواعد سلامة المفاتيح](/architecture/post-quantum-security#key-integrity))؛
وفي SDK 0.9.0 تُرفق `ensurePqcRegistered` الإثبات تلقائيًا متى طبّقت الشبكة v3.2.3، وتُصدَّر
`signProofOfPossession` / `verifyProofOfPossession` لعمليات التسجيل المبنية يدويًا؛ أما أدوات
البناء في 0.8.x فتسجّل دون إثبات، وهذا قبلته الشبكتان قبل v3.3.0 وترفضانه من v3.3.0.

### أي صيغة لبايتات التوقيع؟ {#sign-bytes-versions}

يُوقَّع النصف ML-DSA-87 من المعاملة الهجينة على إحدى صيغتين للبايتات، وتتحقق
الشبكة من صيغة واحدة فقط عند أي ارتفاع:

```text
v1: BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
v2: "qorechain-pqc-hybrid-v2" ‖ BE64(len chainId) ‖ chainId ‖ BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
```

`B0` هو جسم المعاملة دون امتداد PQC، و`A` هي بايتات `AuthInfo`.
تتحقق كل من `qorechain-vladi` و`qorechain-diana` من الصيغة **v2**. سُجّل التبديل
تحت اسم الترقية `v3.2.0` على الشبكة الرئيسية وتحت `v3.1.98` (ثم
`v3.2.0`) على الشبكة التجريبية. يقرأ العميل أولًا ميزة البروتوكول `pqc-sign-bytes-v2`
على المسار `GET /qorechain/pqc/v1/protocol_features`. وفقط عندما تتعذر قراءة ذلك المسار
يستعلم `GET /cosmos/upgrade/v1beta1/applied_plan/{name}` عن **كلا** الاسمين ويستخدم v2 إذا
كان ارتفاع أي منهما أكبر من الصفر (يعمل SDK 0.13.0 وما بعده بهذه الطريقة). تفعل حزمة SDK ذلك نيابةً عنك: يقبل كل
مُنشئ هجين المعامل
`signBytesVersion` (القيمة الافتراضية `"auto"`، أو `"v1"` / `"v2"`)، وتتطلب
`"auto"` عنوان REST الخاص بالشبكة (`rest`) على هاتين السلسلتين: فهي ترمي خطأ
بدلًا من التخمين. وتعيد المسارات عالية المستوى الحل وتعيد المحاولة مرة واحدة
عندما ترفض السلسلة التوقيع برمز `pqc` رقم 21. في اختبارات الوحدة مرِّر
`signBytesVersion` صراحةً حتى لا يعتمد الاختبار على عقدة حية. راجع أيضًا
[استكشاف الأخطاء: الرمز 21](/developer-guide/post-quantum-signing#code-21).

### عقد المعاملة الهجينة (نظرة عالية المستوى)

يُحسب توقيع ML-DSA-87 أولًا، على بايتات التوقيع الهجينة (متن المعاملة **من دون**
امتداد PQC)، ويُرفق بوصفه امتداد `PQCHybridSignature`. ثم يُجرى التوقيع
الكلاسيكي على بايتات التوقيع القياسية للمتن النهائي، **بما فيه** الامتداد.
تُصدَّر أدوات المستوى الأدنى
(`encodeHybridExtension`، `attachHybridExtension`،
`buildHybridSignatureExtension`، `HYBRID_SIG_TYPE_URL`) وأدوات البناء
الشاملة (`buildHybridTx`، `signAndBroadcastHybrid`) للاستخدام المتقدم.

> إرسال المعاملات الهجينة هو المسار المطلوب على الشبكة الحية لمعاملات
> cosmos. أما العمليات الأولية المحلية للتوقيع/التحقق وأدوات بناء المعاملات
> فمتاحة اليوم.

## قاعدتا اشتقاق مفتاح ML-DSA {#pqc-derivation-rules}

منذ SDK **0.17.0** توجد قاعدتان رسميتان تشتقان مفتاح ML-DSA-87 للحساب من عبارة
الاسترجاع الخاصة به. وتحصل عليهما Java مع Java 0.17.0 بعد 1 يناير 2027. ويصحّح SDK **0.17.1** طريقة تطبيق القاعدتين (راجع
[ما الذي يغيّره 0.17.1](/sdk/install#whats-new-0171))، ويصف هذا القسم
0.17.1؛ وتحصل Java على هذه الإصلاحات مع Java 0.17.1. في
القاعدتين كلتيهما، `address` هو عنوان `qor1` للحساب بأحرف صغيرة (ويُقرأ عنوان
`0x` بصيغته `qor1`)، و`n` هو الجيل مكتوبًا بالنظام العشري.

**القاعدة 1، قاعدة العبارة**، مخصّصة للمحافظ التي تحتفظ بكلمات العبارة.
و`phrase` هي الصيغة القانونية وفق BIP-39 (أحرف صغيرة ومسافات مفردة).

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

الجيل 0 هو المفتاح القانوني المذكور أعلاه (`derivePqcCanonical`). وتُستخدم
الأجيال من 1 إلى 32 للتدوير.

**القاعدة 2، قاعدة المسار**، مخصّصة للمحافظ التي تحصل على عُقد BIP-32 دون
العبارة أبدًا.

```text
node = BIP-32 secp256k1 node m/44'/118'/0'/20561'/i'   (i = account index, BIP-39 seed with an empty passphrase)
seed = SHAKE-256("qorechain:pqc:path:v1|" + address + "|" + n + "|" || private key of the node, 32)
n    = 0..32
```

تعني `||` أن بايتات النص تتبعها البايتات الـ 32 للمفتاح الخاص للعقدة.

القاعدة 2 معرَّفة فقط لعنوان المفتاح الكلاسيكي
`m/44'/118'/0'/0/i`، بصيغة Cosmos أو بالصيغة على نمط eth. ولا يجرّبها المُحلِّل
لأي عنوان آخر، مثل عنوان eth الأصلي `m/44'/60'/0'/0/i`.
أما `derivePqcPathRule` ومكافئاتها فما زالت تشتق مفتاحًا لأي عنوان تعطيه
إياها.

### العثور على المفتاح الذي يستخدمه الحساب {#pqc-key-resolver}

لا تفترض الجيل 0 لحساب موجود. تقرأ `resolvePqcKey` المفتاح المسجَّل من
`GET /qorechain/pqc/v1/account/{address}` وتُرجع القاعدة والجيل وزوج المفاتيح
المطابق له.

```ts
import { resolvePqcKey } from "@qorechain/sdk";

const { rule, generation, keypair } = await resolvePqcKey(address, phrase, {
  accountIndex: 0, // the index the address was derived at (default 0)
  rest: "https://api.qore.host",
});
```

تُجرَّب المرشحات بهذا الترتيب، وعددها الإجمالي 100:

1. القاعدة 1، الجيل 0؛
2. القاعدة 1، الأجيال من 1 إلى 32؛
3. القاعدة 2، الأجيال من 0 إلى 32، فقط عندما يكون العنوان هو عنوان
   `m/44'/118'/0'/0/i` (بصيغة Cosmos أو على نمط eth) عند
   `accountIndex` المعطى؛
4. المفتاح القديم، `SHAKE-256` للعبارة كما هي مخزَّنة؛
5. مفاتيح الكتابة الخام، الأجيال من 0 إلى 32: صيغ القاعدة 1 على العبارة
   كما كُتبت تمامًا، فقط عندما لا تكون تلك الكتابة قانونية أصلًا.

في مفتاح الكتابة الخام، يكون `phrase` أدناه هو النص تمامًا كما هو مخزَّن:

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

النوعان الأخيران يُتعرَّف عليهما فقط ولا يُنشآن أبدًا، ويحتاجان إلى عبارة BIP-39
صالحة. وإذا كان المفتاح العام المسجَّل لديك بالفعل، فإن
`resolvePqcKeyOffline(address, phrase, registeredPublicKey)` تجري البحث نفسه دون
الشبكة.

لا يستخدم المُحلِّل إلا `accountIndex` الذي تمرّره (الافتراضي 0). وهو لا يبحث في
فهارس أخرى، لذا مرّر الفهرس الذي اشتُق العنوان عنده. ويمكن للمحفظة التي لا تعرفه
أن تجرّب بنفسها نطاقًا من الفهارس (مثلًا من 0 إلى 99).

عندما لا يتطابق شيء، يُطلق الاستدعاء خطأ عدم العثور. **لا توقّع.**

| النوع | متى |
| --- | --- |
| `pqc_key_not_found`، بسبب `not-registered` | لا مفتاح للحساب. |
| `pqc_key_not_found`، بسبب `no-match` | مفتاح مسجَّل لكن لا يساويه أي مرشح. |
| `pqc_account_index_mismatch`، بسبب `no-match` | لا يتطابق أي مرشح، والعنوان ليس عنوان `m/44'/118'/0'/0/i` (بصيغة Cosmos أو على نمط eth) ولا عنوان eth الأصلي `m/44'/60'/0'/0/i` عند `accountIndex` المعطى. وفي العادة يكون الفهرس خاطئًا، أو تكون العبارة لحساب آخر. |

النوع الثالث نوع فرعي من خطأ عدم العثور، لذا يظل الكود الذي يلتقط ذلك النوع
يلتقطه. أما الكود الذي يقارن سلسلة النوع بـ `pqc_key_not_found` فيجب أن يقبل
أيضًا `pqc_account_index_mismatch`. ولا يحتاج الفحص إلى أي استدعاء شبكة إضافي.
ويُبلَّغ عن فشل الشبكة أو HTTP بوصفه خطأ مختلفًا، لا بوصفه `not-registered`
أبدًا.

يتذكّر خيار `cache` الاختياري القاعدة والجيل المطابقين لكل عنوان. ولا يحتفظ
بمادة المفاتيح أبدًا. ويصلح `Map` في TypeScript. وإذا تغيّر المفتاح على السلسلة،
تُحذف المُدخلة ويُجرى البحث الكامل من جديد.

### التدوير إلى الجيل التالي {#pqc-next-rotation}

تعطي `nextPqcKeyRotation` القاعدة والجيل التاليين، وتشتق
`derivePqcNextRotation` زوج مفاتيحه أيضًا. ويبقى التدوير ضمن قاعدة المفتاح
الحالي. أما مفتاح الكتابة الخام عند الجيل `n` فينتقل إلى القاعدة 1 الجيل `n`،
وينتقل المفتاح القديم إلى القاعدة 1 الجيل 0.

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

الجيل 32 هو الأخير. وبعده يُطلق الاستدعاء `pqc_generation_exhausted`. لا يوجد
التفاف إلى البداية: انقل الأموال إلى حساب جديد. ويلغي التدوير أيضًا الصلاحيات
المفوَّضة (v3.3.0): راجع
[المفتاح غير مطابق](/developer-guide/key-registration#mismatch).

### الأسماء في كل لغة {#pqc-rule-names}

| اللغة | القواعد | المُحلِّل | التدوير التالي |
| --- | --- | --- | --- |
| TypeScript | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |
| Python | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_async`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Go (الحزمة `authenticator`) | `DerivePQCPhraseRule`, `DerivePQCPathRule`, `DerivePQCPathRuleFromNodeKey`, `PQCPathRuleNodeKey`, `DerivePQCKeyByRule` | `ResolvePQCKey`, `ResolvePQCKeyOffline` | `NextPQCKeyRotation`, `DerivePQCNextRotation` |
| Rust | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Java (ابتداءً من 0.17.0، الصنف `PqcRules`) | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |

### العبارة نفسها، محافظ مختلفة {#pqc-wallet-accounts}

تختار القواعد أعلاه المفتاح ما بعد الكمّي لعنوان واحد. أما العنوان نفسه فيأتي من
المفتاح الكلاسيكي. حسابات Cosmos متطابقة في كل محفظة. وقد تختلف حسابات
eth-native: إذ يشتقها SDK وQoreX على `m/44'/60'/0'/0/i`، بينما تستخدم بعض
الموقِّعات القائمة على المسار، مثل المحافظ العتادية، `m/44'/118'/0'/0/i` مع عنوان
بأسلوب eth. ويعطي ذلك حسابًا مختلفًا للعبارة نفسها، لا يمكن نقله إلى QoreX أو
SDK.

## تدوير مفتاح PQC

منذ SDK 0.7.0 يمكن للحساب تدوير مفتاح ML-DSA-87 الخاص به إلى مفتاح جديد
بنفس **الخوارزمية** — بما يشمل الترحيل القانوني لمفتاح قديم من نوع
`shake256(mnemonic)` إلى المفتاح المرتبط بالعنوان
`shake256("qorechain:pqc:v1|addr|mnemonic")` — عبر
`rotatePqcKeyMsgFromMnemonic` (يوقّع كلا المفتاحين بايتات التدوير توقيعًا
مزدوجًا). راجع [تدوير المفاتيح](/sdk/guides/authenticators#key-rotation) في
دليل المُصادِقين للاطلاع على مثال كامل. وللتدوير من جيل إلى الجيل التالي، راجع
[التدوير إلى الجيل التالي](#pqc-next-rotation).

## معرِّفات الخوارزميات

تُصدِّر حزمة SDK معرِّفات الخوارزميات وأدوات مساعدة للعمل على مستوى
البروتوكول: `AlgorithmUnspecified` و`AlgorithmDilithium5`
و`AlgorithmMLKEM1024` و`algorithmName(id)` و`isSignatureAlgorithm(id)`.
