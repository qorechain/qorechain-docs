---
slug: /developer-guide/linked-key-signing
title: "المفاتيح المرتبطة: التفويض المقروء و EIP-712"
sidebar_label: توقيع المفتاح المرتبط
---

# المفاتيح المرتبطة: التفويض المقروء و EIP-712

<strong>المفتاح المرتبط</strong> هو مفتاح محفظة (مثل MetaMask أو Phantom) ربطه مالك حساب في QoreChain بذلك الحساب، فيستطيع المفتاح الإنفاق منه ضمن مجموعة صلاحيات وتاريخ انتهاء وقاعدة إنفاق. انظر [تجريد الحسابات](/developer-guide/account-abstraction) للاطلاع على الوحدة نفسها.

ابتداءً من <strong>v3.3.0</strong>، لم يعد المفتاح المرتبط على نمط MetaMask (عنوان Ethereum من 20 بايت) يوقّع خلاصة معتمة من 32 بايت. بل يوقّع <strong>نصًا مقروءًا</strong> يبيّن ما الذي يجري تفويضه، أو الحقول نفسها بوصفها <strong>بيانات مطبوعة بنمط EIP-712</strong>. وتُرفض الخلاصة المجردة بفضاء الترميز `abstractaccount` والرمز `11`.

:::danger الحسابات المجرَّدة مطفأة على الشبكة الرئيسية
فُحص في 20 ديسمبر 2026: يعيد `GET https://api.qore.host/qorechain/abstractaccount/v1/config` القيمة `enabled: false` على الشبكة الرئيسية `qorechain-vladi`، ولا تغيّر ترقية v3.3.0 ذلك. لا تستطيع تشغيل الوحدة إلا قرار حوكمة. وعلى شبكة الاختبار `qorechain-diana` يعيد المسار نفسه `enabled: true`، وتعمل شبكة الاختبار بالإصدار v3.3.0 منذ أسابيع. يمكن تجربة كل ما يلي على شبكة الاختبار اليوم؛ وعلى الشبكة الرئيسية لا ينطبق إلا بعد أن تفعّل الحوكمة الوحدة.
:::

## لماذا تغيّر الأمر

تعرض محفظة المتصفح الخلاصة ذات الـ 32 بايت سلسلةً سداسية عشرية. وكان بإمكان موقع خبيث أن يطلب من المستخدم توقيع واحدة ثم ينفق من الحساب المرتبط حتى حد قاعدة إنفاق المفتاح. أما توقيع نص مقروء فيضع الإجراء والمستلم والمبلغ و nonce أمام المستخدم.

## ما الذي يعمل وأين

| البند | شبكة الاختبار `qorechain-diana` (v3.3.0) | الشبكة الرئيسية `qorechain-vladi` |
| --- | --- | --- |
| الحسابات المجرَّدة | مفعّلة (`enabled: true`) | مطفأة (`enabled: false`)، بالحوكمة فقط |
| ميزة البروتوكول `aa-eth-sign-typed` (مفاتيح عناوين Ethereum ذات 20 بايت توقّع نصًا مقروءًا أو EIP-712) | مفعّلة | تُفعَّل بترقية v3.3.0 (غير مدرجة بعد قبل الترقية) |
| ميزة البروتوكول `aa-ed25519-sign-readable` (Phantom، ed25519) | مدرجة، <strong>مجهّزة وغير مفعّلة</strong> | غير حية |
| مفتاح secp256k1 من 33 بايت | يوقّع الخلاصة | يوقّع الخلاصة |

اقرأ المفاتيح بنفسك:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

في 20 ديسمبر 2026 أجابت شبكة الاختبار عن `aa-eth-sign-typed`: `enabled: true, staged: false`، وعن `aa-ed25519-sign-readable`: `enabled: false, staged: true`. ولم تكن قائمة الشبكة الرئيسية تحتوي بعد على `aa-eth-sign-typed`، وهذه هي الحالة قبل الترقية.

## بأي صيغة يوقّع المفتاح؟

| المفتاح المرتبط | الصيغة |
| --- | --- |
| عنوان Ethereum من 20 بايت (MetaMask) | نص مقروء مع `personal_sign`، أو بيانات EIP-712 المطبوعة مع `eth_signTypedData_v4`؛ ولا يوقّع الخلاصة المجردة أبدًا |
| ed25519 (Phantom) | الخلاصة المجردة اليوم. النص المقروء لـ ed25519 (`signMessage` على نص UTF-8) مدمج في v3.3.0 لكن مفتاحه مجهّز، فهو غير حي. |
| secp256k1 من 33 بايت | الخلاصة المجردة |

أما رسالة ربط المفتاح ("QoreChain authenticator link v1"، انظر [تجريد الحسابات](/developer-guide/account-abstraction#link-text)) فكانت مقروءة أصلًا ولا تتغير.

## اسأل الشبكة عن الصيغة التي تريدها

لا ينبغي للمحفظة أو الـ dApp أن تخمّن. تقرأ `resolveAuthorizationForm` في `@qorechain/sdk` (0.16.1) ميزات البروتوكول وتجيب `"readable"` أو `"digest"` لمفتاح ما. وترمي `ProtocolFeaturesUnavailableError` إن تعذّر سؤال الشبكة.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

مخرجات هذه الاستدعاءات الثلاثة على شبكة الاختبار في 20 ديسمبر 2026: `readable` و`digest` و`digest`. وتقبل بُناة المحفظة (`buildMetaMaskExecuteCosmos` و`buildMetaMaskExecuteEvm`) الخيار `rest` وتسأل عنك، أو `authorizationForm: "readable" | "digest"` صريحًا.

## النص المقروء

تُوصل الأسطر بـ `\n` واحد، دون سطر جديد في النهاية، بترميز UTF-8:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

الخلاصة هي نفسها التي كانت السلسلة تتحقق منها دائمًا (تربط السلسلة والحساب والمفتاح وبيانات الاستدعاء الكاملة و nonce). وأسطر التفاصيل هي ما تعرضه المحفظة. تعيد السلسلة بناء النص من الرسالة وتتحقق من التوقيع عليه، لذا يجب أن تطابق كل قيمة الرسالة تمامًا.

| المسار (الرسالة) | `action` | أسطر التفاصيل |
| --- | --- | --- |
| الأصلي (`MsgExecuteCosmos`) | `send` | `to` و`amount` (سلسلة عملات قانونية) و`nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`، أو `evm deploy` حين يكون `to` فارغًا | `to` (عنوان 0x، أو `none (contract creation)`)، و`value` بصيغة `<QOR> QOR (<wei> wei)`، و`data` (`none`، أو `<n> bytes, starts 0x<first four bytes>`)، و`gas limit`، و`nonce` |

يوقّعه مفتاح MetaMask بـ `personal_sign` (EIP-191 على النص)، توقيع من 65 بايت.

### صيغة EIP-712

الحقول نفسها بيانات مطبوعة لـ `eth_signTypedData_v4`:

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

`details` هي أسطر التفاصيل موصولة بـ `\n`. ولا يحتوي النطاق على `chainId`، فيوقّعه MetaMask على أي شبكة متصل بها؛ ومعرّف السلسلة حقل في الرسالة.

## مثال عملي: ابنِ النص لعملية إرسال

يبني هذا السكربت النص لعملية إرسال `MsgExecuteCosmos`. لا يحتاج إلى توقيع ولا إلى أموال. ويستخدم `authorizationText` ومساعدات العرض من `@qorechain/sdk` 0.16.1.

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

المخرجات الحقيقية (شُغّل في 20 ديسمبر 2026)، وهي بالضبط ما يعرضه MetaMask للمستخدم:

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

أما لإرسال EVM بقيمة 1.5 QOR (`evmAuthorizationView` مع `evmAuthSignBytesV2`، حد الغاز 100000، nonce 0، دون بيانات استدعاء) فالنص هو:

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

## التوقيع والإرسال

1. اقرأ تسلسل المفتاح: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. اسأل الشبكة عن الصيغة (`resolveAuthorizationForm`).
3. ابنِ الخلاصة، ثم النص (أو البيانات المطبوعة) من القيم نفسها، واعرضه.
4. وقّع بالمحفظة وضع التوقيع في الرسالة. مع SDK، تنفّذ `buildMetaMaskExecuteCosmos` و`buildMetaMaskExecuteEvm` الخطوات من 2 إلى 4 بـ `personal_sign`؛ أما في EIP-712 فوقّع البيانات المطبوعة بنفسك ومرّر التوقيع إلى `executeCosmosMsg` أو `executeEvmMsg`.
5. يغلّف مُرحِّل (relayer) الرسالة في معاملته الخاصة الموقَّعة هجينًا ويبثّها. انظر [تجريد الحسابات](/developer-guide/account-abstraction#execute-messages).

دعم العملاء، كما ورد في إصدار SDK (لم يُشغَّل لهذه الصفحة سوى مساعدات TypeScript أعلاه): توقّع `@qorechain/sdk` 0.16.1 و`@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos` و`buildMetaMaskExecuteEvm`) الصيغة المقروءة؛ وفي حزم SDK الأخرى بُناة نصوص وفحص للقراءة (Python: `cosmos_authorization_text` و`evm_authorization_text` و`authorization_is_readable`؛ Go: `authenticator.AuthorizationIsReadable`؛ Rust: `authorization::authorization_is_readable`؛ Java: `Authorization.isReadable`).

## nonce لكل مفتاح

الـ `nonce` هو <strong>تسلسل مصادِق المفتاح المرتبط</strong> للحساب، وتحتفظ به الوحدة. وهو <strong>ليس</strong> nonce الحساب في EVM (`eth_getTransactionCount`) وليس تسلسل حساب Cosmos. يبدأ من 0 ويتقدم مع كل تفويض مقبول، بما فيه تفويض يفشل بعد قبول التوقيع. اقرأه من `auth_nonce` قبل كل توقيع.

## الأخطاء

فضاء الترميز `abstractaccount`:

| الرمز | المعنى | ما العمل |
| --- | --- | --- |
| `5` | تجاوز حد الإنفاق | انتظر يوم UTC التالي، أو ارفع القاعدة |
| `6` | انتهت صلاحية المصادِق | اربط المفتاح من جديد |
| `8` | قاعدة إنفاق غير صالحة | صحّح القاعدة |
| `9` | الوحدة معطّلة (الشبكة الرئيسية) | المفاتيح المرتبطة غير متاحة على هذه الشبكة |
| `10` | الصلاحية مرفوضة | المفتاح يفتقر إلى الصلاحية، أو الرسالة رسالة إدارة مفاتيح |
| `11` | عدم تطابق ربط الإعادة | nonce قديم، <strong>أو</strong> توقيع على الخلاصة المجردة حيث تُطلب الصيغة المقروءة. أعد قراءة nonce، واسأل `resolveAuthorizationForm`، ووقّع من جديد |
| `21` | قاطع الدائرة أوقف الرسالة | انتظر إلى أن يُرفع |

يعود الفشل بعد قبول التوقيع بالرمز 0 مع `success=false` والحدث `abstractaccount_execution_failed`. انظر [تجريد الحسابات](/developer-guide/account-abstraction#link-execution-result).

## ما الذي اختُبر

شُغّل على شبكة الاختبار (`qorechain-diana`، v3.3.0) في 20 ديسمبر 2026 باستخدام `@qorechain/sdk` 0.16.1 ومحفظة `ethers` للتجربة بوصفها مفتاحًا على نمط MetaMask. وكان مالك الحساب هو المُرحِّل أيضًا. كان للمفتاح المرتبط الصلاحيتان `send` و`evm`، وانتهاء بعد 3 ساعات، وقاعدة إنفاق (1,000,000 uqor لكل معاملة، و5,000,000 uqor يوميًا، و`uqor` فقط). رُبط كل مفتاح بـ `linkAuthenticatorMsgs`.

| الخطوة | النتيجة |
| --- | --- |
| إعداد الوحدة، وقائمة ميزات البروتوكول، و`resolveAuthorizationForm`، وباني النص | كما هو موضح أعلاه |
| ربط المفتاح (القاعدة والمصادِق في معاملة واحدة يوقّعها المالك) | الرمز 0، الارتفاع 12,210,309، التجزئة `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`، توقيع على <strong>الخلاصة المجردة</strong> (nonce 0) | رُفضت أثناء المحاكاة، قبل أي كتلة: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. ويحمل الخطأ النص المسجَّل لـ `abstractaccount` الرمز 11. وبقي nonce المفتاح عند 0. |
| `MsgExecuteCosmos`، نص مقروء مع `personal_sign` (nonce 0، 1000 uqor) | الرمز 0، `success: true`، الارتفاع 12,210,312، التجزئة `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`، بيانات EIP-712 المطبوعة (nonce 1، 1000 uqor) | الرمز 0، `success: true`، الارتفاع 12,210,314، التجزئة `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`، نص مقروء (nonce 2، 0.000001 QOR، حد الغاز 100000) | الرمز 0، `success: true`، 21,000 غاز EVM، الارتفاع 12,210,317، التجزئة `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

قرئ nonce المفتاح 0 ثم 1 ثم 2 ثم 3 بعد عمليات التنفيذ الثلاث المقبولة، ولم يتحرك عند الخلاصة المجردة المرفوضة. وهذا يؤكد أنه تسلسل لكل مفتاح وليس nonce الخاص بـ EVM.

<strong>لم يُختبر:</strong> مسار EVM مع EIP-712 (لم يُشغَّل مع البيانات المطبوعة إلا مسار Cosmos)، وحساب مُرحِّل منفصل (كان المالك والمُرحِّل الحساب نفسه)، وإلغاء المفتاح (ينتهي بعد 3 ساعات)، وصيغة ed25519 المقروءة غير الحية. ولم تُشغَّل مساعدات Python وGo وRust وJava.
