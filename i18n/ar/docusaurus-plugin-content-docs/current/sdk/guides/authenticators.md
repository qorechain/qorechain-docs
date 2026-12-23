---
slug: /sdk/guides/authenticators
title: الموثِّقات والإنفاق المفوَّض
sidebar_label: الموثِّقات
sidebar_position: 8
---

# الموثِّقات والإنفاق المفوَّض

تتيح **مسارات الموثِّقات** (SDK 0.7.0، السلسلة **v3.1.85**) لمفتاح خارجي
مرتبط — مفتاح **ed25519** من Phantom، أو مفتاح **secp256k1** من MetaMask / EVM —
الإنفاق من الحساب القانوني الوحيد **المُلزَم بـ PQC** وفق شروط قائمة على الحد
الأدنى من الامتيازات، ومحدودة الإنفاق، وقابلة للإلغاء، **دون أن يُنتج المفتاح
الخارجي أبدًا توقيعًا مشتركًا بخوارزمية ML-DSA**.

هذه الصفحة هي نظير SDK لوحدة
[تجريد الحسابات](/developer-guide/account-abstraction) على مستوى السلسلة.

:::danger غير متاح على الشبكة الرئيسية
وحدة `x/abstractaccount` **معطَّلة** على `qorechain-vladi` (الشبكة الرئيسية):
يُرجع `GET /qorechain/abstractaccount/v1/config` القيمة `"enabled": false`.
ابتداءً من السلسلة v3.2.0 يُفرَض هذا العَلَم على كل مسار (إنشاء حساب مجرَّد،
وربط موثِّق، وكلٍّ من `MsgExecuteEVM` / `MsgExecuteCosmos`)، وترفضها السلسلة
بالرسالة `abstract account module is disabled` (الرمز 9). ولا يستطيع حساب عادي
تفعيلها: إذ لا تتغير إعدادات الوحدة إلا عبر مقترح حوكمة (`MsgUpdateConfig`). وعلى شبكة الاختبار `qorechain-diana` أرجع المسار نفسه
`"enabled": true` في 27 أكتوبر 2026، لذا يمكن تجربة التدفقات أدناه هناك. لا تبنِ
تدفق مفتاح مرتبط أو إنفاق مفوَّض للشبكة الرئيسية قبل تفعيل الوحدة فيها،
وتحقَّق من هذا العَلَم على الشبكة التي تستهدفها قبل عرض أي تدفق من هذا النوع.
:::

## نموذج المُرحِّل (relayer)

يقوم **المُرحِّل** بإرسال المعاملة ودفع الرسوم. توقيع المُرحِّل الهجين الخاص به
(كلاسيكي + ML-DSA-87) يُلبّي متطلبات معالج ante على الغلاف، وبالتالي لا حاجة
لتوقيع PQC الخاص بالحساب القانوني على السلسلة. التفويض بدلاً من ذلك هو توقيع
المفتاح المرتبط على ملخّص **sign-bytes** مفصولٍ حسب النطاق ومقيَّدٍ ضد إعادة
التشغيل.

```text
 Phantom / MetaMask key            Relayer (pays fees)             Chain
 ─────────────────────            ───────────────────            ─────
 sign(authSignBytes)  ──────────▶ wrap in Msg, sign envelope ──▶ verify authenticator sig
                                                                  check permission + rule
                                                                  spend FROM canonical account
```

المُرحِّل حساب **مختلف** عن المالك. أما الـ nonce الذي يوقّعه الموثِّق فهو التسلسل
الخاص بالمفتاح المرتبط نفسه، وتحتفظ به السلسلة (انظر [Nonces](#nonces))، وليس
nonce الخاص بـ EVM للحساب.

## المسارات الثلاثة

| المسار | الرسالة | Sign-bytes | ما يُنفَق |
| --- | --- | --- | --- |
| EVM | `MsgExecuteEVM` | `evmAuthSignBytes` | QOR أصلي / استدعاء EVM من عنوان الحساب `0x` |
| الأصلي (Native) | `MsgExecuteCosmos` | `cosmosAuthSignBytes` | QOR أصلي عبر `x/bank` من الحساب |
| تدوير المفتاح | `MsgRotatePQCKey` | `rotationSignBytes` | (يُدوِّر مفتاح PQC الخاص بالحساب) |

عناوين URL لأنواع الرسائل هي `/qorechain.abstractaccount.v1.MsgExecuteEVM`،
و`/qorechain.abstractaccount.v1.MsgExecuteCosmos`،
و`/qorechain.pqc.v1.MsgRotatePQCKey`.

## تسجيل موثِّق Phantom

ربط المفتاح يتم **بتوقيع المالك** (معاملة هجينة عادية من الحساب القانوني):
تُحدِّد `MsgRegisterAuthenticator` المفتاح (المخطط + بايتات المفتاح العام الخام)،
و`permissions` الممنوحة، وموعدًا نهائيًا للجلسة `expiryUnix`، وتحمل [إثبات الحيازة](#link-v328)
للمفتاح المرتبط. تُلحَق حدود الإنفاق بواسطة `SpendingRule` عبر `MsgUpdateSpendingRules`.
وتبني `linkAuthenticatorMsgs` ‏(SDK 0.14.0 أو أحدث) الرسالتين بالترتيب الذي تُرسلان به:

```ts
import { linkAuthenticatorMsgs, signAuthenticatorLinkPhantom } from "@qorechain/sdk";

// 1) The Phantom key signs the link message (Phantom signMessage).
const proof = await signAuthenticatorLinkPhantom({
  chainId: "qorechain-diana",
  account: canonicalAccount, // the PQC-required account ("qor1…")
  wallet: window.solana,
});

// 2) Build the spending rule and the link, in the order to send them.
const msgs = linkAuthenticatorMsgs({
  owner: canonicalAccount,
  chainId: "qorechain-diana",   // optional: checks the proof before anything is built
  scheme: proof.scheme,         // "ed25519" for Phantom
  pubkey: proof.pubkey,
  possessionProof: proof.possessionProof,
  permissions: ["send"],        // e.g. "send", "evm", "svm"; never "all" for a hot key
  expiryUnix: Math.floor(Date.now() / 1000) + 7 * 24 * 3600, // 7 days
  label: "phantom",
  // Replaces the account's rules wholesale: pass every rule to keep.
  spendingRules: [
    {
      id: "phantom-hot",
      perTxLimit: "1000000",    // ≤ 1 QOR per spend
      dailyLimit: "10000000",   // ≤ 10 QOR per day
      allowedDenoms: ["uqor"],
      enabled: true,
    },
  ],
});

// Sign `msgs` in ONE owner-signed hybrid transaction, for example with
// client.connectTx(ownerSigner, { pqcKeypair }) and tx.signAndBroadcast(msgs, "auto").
```

:::caution القاعدة لا تقيِّد المفتاح إلا إذا وُجدت
تستخدم السلسلة قاعدة الموثِّق نفسه إذا كانت مُعيَّنة و`enabled`؛ وإلا فأول قاعدة
`enabled` على الحساب. القاعدة المخزَّنة مع `enabled: false` تعني لا حد، وليست حدًّا
صفريًا. ومنذ سلسلة v3.2.8 يجب أن تكون لمفتاح ذي صلاحية `send` أو `evm` أو `deploy` أو `svm`
أو `all` قاعدة تقيِّد كل فئة عملة: فبدونها لا يمكن ربطه، ويُرفض مفتاح رُبط سابقًا
حين يحاول التصرف. ولا تحمل `MsgRegisterAuthenticator` أي قاعدة، لذا عيِّن قاعدة
الحساب عبر `MsgUpdateSpendingRules`، ولا
تسجِّل إلا الأذونات التي يحتاجها المفتاح. الحد يقيِّد الضرر الذي قد يُحدثه مفتاح
مرتبط؛ لكنه لا يغني عن إلغاء المفتاح. تقيّد قواعد الإنفاق المصادِقات ومفاتيح الجلسات فقط، لا مفتاح
المالك نفسه (وعلى مسار EVM يقيّد مفتاحَ المالك نافذةُ EVM).
:::

لتعطيل مفتاح فورًا، يبثّ المالك
`msg.abstractaccount.revokeAuthenticator({ owner, accountAddress, scheme,
pubkey })`.

### الربط منذ سلسلة v3.2.8 (SDK 0.14.0) {#link-v328}

منذ سلسلة v3.2.8 (شبكة الاختبار منذ 12 نوفمبر 2026، والشبكة الرئيسية منذ 18 نوفمبر 2026)
يُرفض التسجيل أعلاه ما لم يحمل **إثبات حيازة**: يوقّع المفتاح الذي يُربط رسالة
نصية صريحة تسمّي السلسلة والحساب والمخطط والمفتاح. والمفتاح ذو الصلاحية `send` أو `evm`
أو `deploy` أو `svm` أو `all` يحتاج أيضًا إلى أن تقيّد أول قاعدة إنفاق مفعّلة في
الحساب كل فئة عملة. يوفّر SDK 0.14.0 مساعدات للأمرين: فالمثال أعلاه يوقّع رسالة الربط باستخدام Phantom
(`signAuthenticatorLinkPhantom`)، وتبني `linkAuthenticatorMsgs` قاعدة الإنفاق والربط
لمعاملة واحدة يوقّعها المالك. وأمثلة الربط في هذه الصفحة تجتاز فحص الأنواع مقابل
SDK 0.15.0 ولم تُرسل إلى أي شبكة.

وفي SDK أيضًا `signAuthenticatorLinkEd25519` و`signAuthenticatorLinkSecp256k1` و
`signAuthenticatorLinkEip191` و`signAuthenticatorLinkMetaMask` لأنواع المفاتيح الأخرى،
وترفض مُركِّبات التسجيل الإثبات الفارغ. وعلى شبكة أقدم من v3.2.8 يبقى
الإثبات اختياريًا.

منذ v3.2.8 تعيد `MsgExecuteEVM` أو `MsgExecuteCosmos` المفوَّضة الفاشلة
`success=false` داخل معاملة بالرمز 0 وتستهلك الـ nonce مع ذلك. بعد بث المُرحِّل،
استدعِ `assertAuthenticatorExecutionsSucceeded(result, messages)`، أو
`decodeAuthenticatorExecutions` لقراءة نتيجة كل تنفيذ، حتى لا يُؤخذ التنفيذ الفاشل
على أنه نجاح.

## الإنفاق من Phantom (المسار الأصلي، عبر مُرحِّل)

بعد ربط المفتاح، يبني المتصفح رسالة `MsgExecuteCosmos` جاهزة للمُرحِّل:
تُعيد `buildPhantomExecuteCosmos` بناء الملخّص المفصول حسب النطاق، وتجعل
Phantom يوقّعه (`signMessage`)، وتُرجع الرسالة `{ typeUrl, value }`.

**المتصفح (مستخدم Phantom):**

```ts
import { buildPhantomExecuteCosmos } from "@qorechain/sdk";

// window.solana is a Phantom-style wallet: { publicKey, signMessage }.
const msgExecute = await buildPhantomExecuteCosmos({
  wallet: window.solana,
  relayer: relayerAddress,       // who will submit + pay fees
  chainId: "qorechain-vladi",
  account: canonicalAccount,     // the PQC-required owner
  to: recipient,                 // "qor1…"
  amount: "100uqor",             // single-coin amount string
  nonce,                         // the per-authenticator sequence for (account, pubkey)
});

// Ship `msgExecute` to your relayer service (it is already signed by Phantom):
await fetch("/api/relay", {
  method: "POST",
  body: JSON.stringify({
    typeUrl: msgExecute.typeUrl,
    value: {
      ...msgExecute.value,
      pubkey: Buffer.from(msgExecute.value.pubkey).toString("base64"),
      signature: Buffer.from(msgExecute.value.signature).toString("base64"),
      nonce: msgExecute.value.nonce.toString(),
    },
  }),
});
```

**الخادم (المُرحِّل):** يوقّع الغلاف بحسابه **الخاص** عبر المسار الهجين
(`signAndBroadcastHybrid`، مع تمرير `rest`) ويدفع الرسوم. يجب تسجيل مفتاح
ML-DSA-87 الخاص بالمُرحِّل، كأي حساب آخر. توقيع الموثِّق داخل الرسالة هو
التفويض بالإنفاق من حساب المالك.

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  signAndBroadcastHybrid,
  qorechainRegistry,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";

// The relayer's OWN account: a different account than the owner.
const mnemonic = process.env.RELAYER_MNEMONIC!;
const relayer = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(relayer.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(relayer.address, mnemonic);

const transport = await StargateClient.connect(RPC);
const info = await transport.getSequence(relayer.address);

// `msgExecute` is the message decoded from the request. The relayer pays fees.
const result = await signAndBroadcastHybrid({
  registry: qorechainRegistry(),
  signer,
  pqcKeypair,
  messages: [msgExecute],
  fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" },
  chainId: "qorechain-vladi",
  accountNumber: info.accountNumber,
  sequence: info.sequence,
  rest: REST,
  transport,
});
console.log(result.transactionHash);
```

توجد نسخة كاملة قابلة للتشغيل من البداية إلى النهاية (بمفتاح ed25519 محلي
يقوم مقام Phantom) في مثال
[`authenticator-spend`](https://github.com/qorechain/qorechain-sdk/tree/main/examples/authenticator-spend).

## الإنفاق من MetaMask (مسار EVM)

يُربَط مفتاح MetaMask بواسطة **عنوان ETH المكوَّن من 20 بايتًا** (المخطط
`secp256k1`)، ويفوِّض الإنفاق بتوقيع
`personal_sign` وفق EIP-191 بطول 65 بايتًا على النوع نفسه من الملخّص.

**1) المالك يربط عنوان MetaMask** (بتوقيع المالك، هجين):

```ts
import { linkAuthenticatorMsgs, signAuthenticatorLinkMetaMask } from "@qorechain/sdk";

const [ethAddress] = await window.ethereum.request({
  method: "eth_requestAccounts",
  params: [],
});

// The MetaMask key signs the link message (EIP-191 personal_sign).
const proof = await signAuthenticatorLinkMetaMask({
  chainId: "qorechain-diana",
  account: canonicalAccount,
  provider: window.ethereum,
  address: ethAddress,          // 0x-hex 20-byte address = the authenticator pubkey
});

const msgs = linkAuthenticatorMsgs({
  owner: canonicalAccount,
  chainId: "qorechain-diana",
  scheme: proof.scheme,         // "secp256k1"
  pubkey: proof.pubkey,         // the 20 address bytes
  possessionProof: proof.possessionProof,
  permissions: ["evm"],         // EVM lane only
  expiryUnix: Math.floor(Date.now() / 1000) + 24 * 3600, // 24 h session
  label: "metamask",
  // Replaces the account's rules wholesale: pass every rule to keep.
  spendingRules: [
    { id: "metamask-hot", enabled: true, perTxLimit: "1000000", allowedDenoms: ["uqor"] },
  ],
});
// broadcast `msgs` owner-signed (hybrid) in one transaction
```

**2) MetaMask يفوِّض تحويل EVM** — تبني `buildMetaMaskExecuteEvm` الملخّص،
وتطلب `personal_sign` ‏(EIP-191) من الموفِّر، وتُرجع رسالة `MsgExecuteEVM`
جاهزة للمُرحِّل:

```ts
import { buildMetaMaskExecuteEvm } from "@qorechain/sdk";

const msgExecute = await buildMetaMaskExecuteEvm({
  provider: window.ethereum,   // any EIP-1193 provider
  address: ethAddress,         // the linked 20-byte address (0x-hex)
  relayer: relayerAddress,
  chainId: "qorechain-vladi",
  account: canonicalAccount,   // the PQC-required owner
  to: "0xRecipient…",          // 0x-hex recipient
  value: "1000000000000000000",// decimal wei string (EVM lane: 18 decimals)
  gasLimit: 100000,
  nonce: authSequence,         // the linked key's authenticator sequence (see Nonces) — NOT the EVM nonce
  digestVersion: "v2",         // from chain v3.2.3 (see "Sign-bytes"); use resolveEvmAuthDigestVersion
});
// hand `msgExecute` to the relayer, exactly as in the Phantom flow
```

تعمل `buildMetaMaskExecuteCosmos` بالطريقة نفسها للمسار الأصلي
(`to: "qor1…"`، و`amount: "100uqor"`، و`nonce` = التسلسل الخاص بكل موثِّق).
وتوجد مُركِّبات منخفضة المستوى مطابقة — `executeEvmMsg`،
و`executeCosmosMsg`، و`registerEthAuthenticatorMsg`، و`revokeAuthenticatorMsg`،
و`rotatePqcKeyMsg` — إذا كنت تدير المفاتيح والتوقيعات بنفسك.

## Sign-bytes (بدقة البايت)

هناك دالتان مساعدتان للبايتات: `BE64(n)` عدد صحيح big-endian بطول 8 بايتات؛
و`LP(bytes)` تساوي `BE64(len) ‖ bytes` (مسبوقة بالطول).

**مسار EVM** — تُرجع
`evmAuthSignBytes({ chainId, account, pubkey, to, value, data, nonce })`
ملخّصًا بطول 32 بايتًا:

```text
sha256( "qorechain-evm-auth-v1"
        ‖ LP(chainId) ‖ LP(account) ‖ LP(pubkey)
        ‖ LP(to) ‖ LP(value) ‖ LP(data) ‖ BE64(nonce) )
```

`to` هو عنوان المستلم بصيغة `0x` السداسية عشرية، و`value` سلسلة wei العشرية،
و`data` بيانات الاستدعاء (calldata) الخام.

**مسار EVM، الصيغة v2 (السلسلة v3.2.3)** — تُلحق `evmAuthSignBytesV2({ …, gasLimit })`
حدَّ الغاز الخاص بالاستدعاء، بحيث لا يستطيع المُرحِّل إعادة استخدام توقيع صالح مع حد
آخر. تتحقق السلسلة من صيغة واحدة فقط في كل كتلة: v1 قبل ترقية v3.2.3، وv2 ابتداءً
منها. تُرجع `resolveEvmAuthDigestVersion({ rest })` القيمة `"v2"` متى طبّقت الشبكة
v3.2.3 والقيمة `"v1"` قبل ذلك، وتقبل `buildPhantomExecuteEvm` /
`buildMetaMaskExecuteEvm` الوسيط `digestVersion` (الافتراضي `"v1"`، لذا مرّر `"v2"`
على شبكة بالإصدار v3.2.3 أو أحدث). يجب أن يكون `gasLimit` غير صفري.

```text
sha256( "qorechain-evm-auth-v2"
        ‖ LP(chainId) ‖ LP(account) ‖ LP(pubkey)
        ‖ LP(to) ‖ LP(value) ‖ LP(data) ‖ BE64(nonce) ‖ BE64(gasLimit) )
```

**المسار الأصلي** — تُرجع
`cosmosAuthSignBytes({ chainId, account, pubkey, to, amount, nonce })`
ملخّصًا بطول 32 بايتًا:

```text
sha256( "qorechain-cosmos-auth-v1"
        ‖ LP(chainId) ‖ LP(account) ‖ LP(pubkey)
        ‖ LP(to) ‖ LP(amount) ‖ BE64(nonce) )
```

`amount` هي سلسلة العملة المفردة القانونية (مثل `100uqor`).

**التدوير** — تُرجع
`rotationSignBytes(chainId, algorithmId, account, oldPub, newPub)`
السلسلة النصية التي يوقّعها كلا المفتاحين (بترميز UTF-8 لها):

```text
qorechain-pqc-rotate-v1|<chainId>|<algorithmId>|<account>|<oldHex>|<newHex>
```

## Nonces {#nonces}

يستخدم كلا المسارين **التسلسل الخاص بكل موثِّق** للزوج `(account, pubkey)`: عدّاد
تحتفظ به السلسلة لكل مفتاح مرتبط، يبدأ من 0 ويزداد مع كل تنفيذ ناجح.

- `MsgExecuteEVM.nonce` هو هذا العدّاد، **وليس** nonce الخاص بـ EVM للحساب
  (`eth_getTransactionCount`).
- `MsgExecuteCosmos.nonce` هو عدّاد من النوع نفسه.

منذ السلسلة v3.2.4 (تقدّم الشبكتان المسار) وSDK 0.10.0 أو أحدث يمكنك قراءة العدّاد بدلًا
من تتبّعه: تستدعي `fetchAuthNonce({ rest, address, pubkey })` المسار
`GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}` وتعيد
`{ nonce, linked }`. المفتاح الذي لم ينفّذ قط يقرأ 0، ويُحتفظ بالعدّاد حتى لمفتاح
لم يعد مرتبطًا (ويبيّن `linked` أيهما). إرسال قيمة ليست هي العدّاد
الحالي لدى السلسلة يعني رفضًا بسبب إعادة التشغيل (الرمز 11 في `abstractaccount`،
انظر أدناه). ومع SDK أو سلسلة أقدم، تتبّعه لكل مفتاح مرتبط: القيمة 0 لمفتاح
جرى ربطه حديثًا، و+1 بعد كل تنفيذ تقبله السلسلة.

## قراءة القواعد المخزَّنة والمفاتيح المرتبطة {#reads}

ابتداءً من السلسلة v3.2.5 (SDK 0.12.0)، يمكن أن تسأل الشبكتان عمّا خزّنه حساب،
بدلًا من إعادة بنائه من المعاملات:

* تقرأ `fetchSpendingRules({ rest, address })` قواعد الإنفاق، على مستوى الحساب
  ولكل مفتاح مرتبط (`GET /qorechain/abstractaccount/v1/accounts/{address}/spending_rules`).
* تقرأ `fetchAuthenticators({ rest, address })` المفاتيح المرتبطة، بما فيها
  المفاتيح الملغاة (`.../accounts/{address}/authenticators`).
* `msg.abstractaccount.updateConfig` هي رسالة الحوكمة التي تضبط حدود الوحدة
  (الجهة المخوَّلة هي حساب وحدة الحوكمة، لذا لا يستطيع حساب عادي إرسالها).
  تفحص الـ SDK القيم قبل التوقيع.

تُفحص القواعد كما تفحصها السلسلة: يجب أن يحدد denom من النوع `erc20/` أو `erc721/`
أو `erc1155/` عنوان عقد بصيغة `0x`، وتُسمّى الرمزان 8 (قاعدة إنفاق غير صالحة)
و9 (الوحدة معطّلة) في الوحدة. وما زالت الوحدة مطفأة على الشبكة الرئيسية
ومفعّلة على شبكة الاختبار.

## مخطط الأذونات

تنشر السلسلة التصنيف القانوني لأذونات الموثِّقات حتى تتحقق العملاء من النطاقات
دون ترميز السلاسل النصية يدويًا، وتكتشف الانحراف عبر `schema_version`:

```ts
// REST (LCD):
const schema = await client.rest.getPermissionSchema();

schema.schema_version;      // bumps on any taxonomy/mapping change
schema.permissions;         // ["send", "evm", "svm", "all", ...]
schema.msg_permissions;     // { "/qorechain.abstractaccount.v1.MsgExecuteEVM": "evm", ... }
schema.key_management_msgs; // typeURLs NEVER delegable to a linked key
```

مسار REST هو `GET /qorechain/abstractaccount/v1/permission_schema`؛ ويعرض
عميل استعلام gRPC المكتوب بأنواع البيانات نفسها عبر
`clients.abstractaccount.permissionSchema()`. تخدم الوحدة أيضًا المسارات
`/config` و`/accounts` و`/accounts/{address}`.

## رموز الأخطاء

تُفكَّك حالات الفشل عبر `decodeTxError` مع حقل `kind` سهل الفهم:

| Codespace | الرمز | النوع (Kind) |
| --- | --- | --- |
| `abstractaccount` | 5 | `spending_limit_exceeded` |
| `abstractaccount` | 6 | `session_key_expired` |
| `abstractaccount` | 10 | `permission_denied` |
| `abstractaccount` | 11 | `authenticator_replay` |
| `pqc` | 21 | `hybrid_verify_failed` |

```ts
import { decodeTxError } from "@qorechain/sdk";

const decoded = decodeTxError({
  code: result.code,
  codespace: result.codespace,
  rawLog: result.rawLog,
});

switch (decoded.kind) {
  case "spending_limit_exceeded": // over the per-tx or daily SpendingRule
    break;
  case "session_key_expired":     // expiryUnix passed — re-register the key
    break;
  case "permission_denied":       // scope missing — check the permission_schema
    break;
  case "authenticator_replay":    // wrong nonce — refetch and re-sign
    break;
  case "hybrid_verify_failed":    // ML-DSA sig did not verify (see note below)
    break;
}
```

يعني `hybrid_verify_failed` أن توقيع ML-DSA-87 لم يتحقق. وليس السبب التوقيع
المُحوَّط (فالسلسلة تقبل توقيعات ML-DSA-87 المُحوَّطة والحتمية على حد سواء)؛ راجع
[استكشاف أخطاء الرمز 21](/developer-guide/post-quantum-signing#code-21). وهو أيضًا
ما تراه إذا قام إصدار SDK أقدم من 0.6.1 بترميز الامتداد الهجين بصيغة JSON
(قم بالترقية - انظر
[الحسابات وتوقيع PQC](/sdk/concepts/accounts-pqc#hybrid-signing)).

## تدوير المفاتيح {#key-rotation}

قم بتدوير مفتاح ML-DSA-87 الخاص بالحساب إلى مفتاح جديد من الخوارزمية
**نفسها** — على سبيل المثال ترحيل مفتاح قديم مشتق عبر جسر السلسلة
(`shake256(mnemonic)`) إلى المفتاح القانوني المرتبط بالعنوان
(`shake256("qorechain:pqc:v1|addr|mnemonic")`):

```ts
import { rotatePqcKeyMsgFromMnemonic, derivePqcLegacy } from "@qorechain/sdk";

const { msg, oldKeypair, newKeypair } = rotatePqcKeyMsgFromMnemonic({
  account,
  mnemonic,
  chainId: "qorechain-vladi",
  // oldDerivation: "bridge" (legacy), newDerivation: "adapter" (canonical) by default
});
// broadcast `msg` BY the account, cosigned (hybrid) with the OLD key —
// both keys dual-sign the rotation bytes (old proves ownership, new proves control).
```

تُعيد `derivePqcLegacy(mnemonic)` إنتاج زوج المفاتيح القديم بمفردها عند
الحاجة (مثلاً لمواصلة التوقيع إلى أن يكتمل التدوير على السلسلة).

تشمل هذه الدالة المساعدة المفتاح القانوني والمفتاح القديم ومفتاح الكتابة الخام. ولتدوير مفتاح إلى
جيله التالي (SDK 0.17.0)، راجع
[التدوير إلى الجيل التالي](/sdk/concepts/accounts-pqc#pqc-next-rotation).

## الخطوات التالية

- [الحسابات وتوقيع PQC](/sdk/concepts/accounts-pqc) — الحسابات الموحَّدة
  والتوقيع الهجين.
- [تجريد الحسابات](/developer-guide/account-abstraction) — الوحدة على مستوى
  السلسلة.
- مثال قابل للتشغيل:
  [`authenticator-spend`](https://github.com/qorechain/qorechain-sdk/tree/main/examples/authenticator-spend).
