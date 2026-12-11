---
slug: /sdk/guides/cross-vm
title: دليل Cross-VM
sidebar_label: Cross-VM
sidebar_position: 4
---

# دليل Cross-VM

تشغّل QoreChain **EVM وSVM وQoreChain Native جنبًا إلى جنب**، وتتيح وحدة `x/crossvm`
لمستدعٍ على إحداها استدعاء شيفرة على أخرى. ليست كل الاتجاهات موجودة:
انظر [من يستطيع استدعاء ماذا](/developer-guide/cross-vm-interoperability#who-can-call-what). يوفّر الـ SDK
مساعِدًا عالي المستوى هو `createCrossVMClient` لبناء هذه الاستدعاءات وتوقيعها وبثها،
بما في ذلك تجميع عدة استدعاءات في **معاملة واحدة**،
بالإضافة إلى مساعِدات قراءة مُنمَّطة لتتبع حالة الرسالة. وتجري الاستدعاءات
المُنطلقة *من داخل EVM* على السلسلة عبر **precompile جسر cross-VM**
في `@qorechain/evm`.

:::caution ما الذي يعمل اليوم
- على **الشبكة الرئيسية** لا يمكن إجراء أي استدعاء cross-VM: `MsgCrossVMCall` معطَّلة بواسطة
  قاطع الدائرة الخاص بالسلسلة
  (يسرد `GET /cosmos/circuit/v1/disable_list` الرسالة `/qorechain.crossvm.v1.MsgCrossVMCall`)،
  وprecompile جسر EVM غير فعّال (انظر
  [EVM Precompiles](/developer-guide/evm-precompiles#network-status))، وقائمة سماح
  الجسر فارغة، ومسار SVM مغلق (جرى التحقق في 29 نوفمبر 2026).
- على **شبكة الاختبار** الرسالة مفعّلة، والـ precompile نشط مع قائمة سماح،
  ومسار SVM مفتوح. يستطيع حساب أصلي من 20 بايت استدعاء QoreChain Native وEVM
  وSVM. ويستطيع عقد QoreChain Native استدعاء EVM لكن **ليس** SVM، ولا تستطيع برامج
  SVM استدعاء الآلات الأخرى. ويجب أن يكون استدعاء SVM بهذه الرسالة رسالة الحساب
  نفسه (لا تُرسل بموجب تفويض authz) ولا يمكنه حمل أموال.
- رفع عقود QoreChain Native وإنشاء نسخ منها خاضعان لصلاحيات (ولا توجد عقود
  على الشبكة الرئيسية؛ وإنشاء النسخ مفتوح على شبكة الاختبار).
- تقدّم البوابات العامة مسارات REST التي تستدعيها مساعِدات القراءة المُنمَّطة أدناه. ولم
  تُشغَّل المساعِدات عليها لأجل هذه الصفحة؛ أما عميل الاستعلام المُنمَّط
  (`connectQueryClients(rpc).crossvm`) فيقرأ عبر RPC الإجماع.
- مثل كل معاملة على المسار الأصلي (Native)، يجب أن تحمل استدعاءات cross-VM التوقيع
  الهجين: صِل عميل التوقيع بزوج مفاتيح الحساب
  (`client.connectTx(signer, { pqcKeypair })`، SDK 0.9.0 أو أحدث) كي يوقّع عميل cross-VM
  توقيعًا هجينًا (انظر [الحسابات وتوقيع PQC](/sdk/concepts/accounts-pqc#hybrid-signing)).
  وتوقّعها الإصدارات السابقة لـ 0.9.0 توقيعًا كلاسيكيًا وترفضها الشبكات العامة.
:::

## استدعاءات cross-VM موحّدة

تلفّ `createCrossVMClient` الرسالة `MsgCrossVMCall` (عنوان النوع
`/qorechain.crossvm.v1.MsgCrossVMCall`) كي لا تضطر أبدًا إلى بناء `{ typeUrl,
value }` يدويًا أو ترميز حمولة بنفسك. مُرسِل العميل هو عنوان
`TxClient` المتصل؛ وتكون قيمة `sourceVm` الافتراضية `"evm"`، أو `"cosmwasm"` عندما يكون الهدف هو EVM (SDK
0.15.0؛ واضبطها بنفسك في الإصدارات الأقدم لهدف EVM).

```ts
import { createClient, createCrossVMClient } from "@qorechain/sdk";

const client = createClient({ network: "testnet", endpoints: { rpc, rest } });
const tx = await client.connectTx(signer, { pqcKeypair }); // hybrid-signed (SDK 0.9.0)
const xvm = createCrossVMClient(tx);

// Call an EVM contract from a native account — the payload is ABI-encoded.
const { messageId, result } = await xvm.call({
  sourceVm: "cosmwasm",
  targetVm: "evm",
  targetContract: "0xToken",
  evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 1n] },
});
```

`VMType` هو واحد من `"evm" | "cosmwasm" | "svm"` (يُصدَّر أيضًا كمصفوفة `VM_TYPES`).

### ترميز الحمولة لكل VM

اختر **شكل حمولة واحدًا** بالضبط لكل استدعاء:

| الشكل | الترميز |
|---|---|
| `{ payload: Uint8Array \| Hex }` | بايتات خام، تُمرَّر كما هي دون تغيير |
| `{ evm: { abi, functionName, args } }` | مُرمَّز بـ ABI باستخدام `encodeFunctionData` من viem (المحدِّد + الوسائط) |
| `{ cosmwasm: object }` | `JSON.stringify` ثم بايتات UTF-8 (اصطلاح execute-msg في QoreChain Native) |
| `{ svm: { data: Uint8Array \| Hex } }` | بايتات خام (كتلة تعليمة SVM) |

عند استهداف SVM يكون `svm.data` هو التعليمة المرمَّزة نفسها، وتمرّرها حزمة SDK كما هي. ابنِها كالتالي: عدد الحسابات (8 بايتات، big-endian)، ثم لكل حساب عنوانه المكوَّن من 32 بايتًا وبايت أعلام واحد (1 موقّع، 2 قابل للكتابة)، ثم طول بيانات التعليمة (8 بايتات، big-endian) ثم البيانات. راجع [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

يستورد مسار EVM `viem` بشكل كسول (lazily)، لذا فإن النظير الاختياري `viem`
مطلوب فقط عندما تستخدم فعليًا حمولة `{ evm: ... }`.

### البناء فقط (دون اتصال)

تُرجِع `buildCall` كائن `EncodeObject` دون بثّ — مفيد
للفحص، أو التجميع يدويًا، أو التوقيع في مكان آخر. (تُرمَّز حمولات EVM
بـ ABI بشكل غير متزامن، لذا استخدم لها `call`/`callAtomic`، أو رمّز مسبقًا
ومرّر `{ payload }`.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## عدة استدعاءات في معاملة واحدة

تجمع `callAtomic` عدة رسائل `MsgCrossVMCall` في **جسم معاملة واحد**
تحت توقيع واحد. ومع الاستدعاءات المتزامنة الافتراضية تنجح جميعها
معًا أو لا تنجح إطلاقًا (الاستدعاءات المصطفّة `async` ليست ذرّية عبر الكتل). ويجب أن يكون كل استدعاء
في اتجاه يُسمح للمرسِل بإجرائه، انظر
[من يستطيع استدعاء ماذا](/developer-guide/cross-vm-interoperability#who-can-call-what). يستدعي المثال
EVM وQoreChain Native من حساب أصلي:

```ts
const { messageIds, result } = await xvm.callAtomic([
  {
    targetVm: "evm",
    targetContract: "0xToken",
    evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 2n] },
  },
  { targetVm: "cosmwasm", targetContract: "qor1c...", cosmwasm: { ping: {} } },
]);
```

## قراءة رسالة مرة أخرى

تقرأ `getMessage` رسالة cross-VM حسب المعرّف، مع تفضيل عميل الاستعلام المُنمَّط
والرجوع إلى طريقة JSON-RPC المسمّاة `qor_getCrossVMMessage` (التي لا تخدمها نقطة
نهاية EVM العامة على الشبكة الرئيسية). مرّر لها عميل الاستعلام المُنمَّط، الذي يقرأ عبر RPC الإجماع:

```ts
import { connectQueryClients } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const queries = connectQueryClients(rpcClient);
const reader = createCrossVMClient(tx, { query: queries.crossvm });

const msg = await reader.getMessage(messageId);

// Module parameters and the pending queue, over the same typed client:
const params = await queries.crossvm.params();
const pending = await queries.crossvm.pendingMessages();
```

## قراءة حالة رسائل cross-VM

يُصدِّر `@qorechain/sdk` أغلفة REST مُنمَّطة فوق `x/crossvm`. وهي تستدعي
`/qorechain/crossvm/v1/{message/{id},pending,params}`، التي تقدّمها البوابتان العامتان
`api.qore.host` و`api-testnet.qore.host`. ولم تُشغَّل الأغلفة عليهما
لأجل هذه الصفحة؛ فإن فشل أحدها فاستخدم `connectQueryClients` أعلاه.

```ts
import {
  createClient,
  getCrossVmMessage,
  getPendingCrossVmMessages,
  getCrossVmParams,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// A single message by id.
const msg = await getCrossVmMessage(client.rest, messageId);

// Pending messages. On a network running v3.2.8 or later the route is paginated
// (at most 100 per page) and `payload_hex` is cut to 1,024 bytes in the list:
// read the full payload with getCrossVmMessage.
const pending = await getPendingCrossVmMessages(client.rest);

// Module parameters.
const params = await getCrossVmParams(client.rest);
```

تُرجِع هذه أشكالًا مُنمَّطة: `CrossVmMessage` و`CrossVmMessageResponse` و
`PendingCrossVmMessagesResponse` و`CrossVmParamsResponse`.

يمكنك أيضًا قراءة رسالة عبر مساحة الأسماء `qor_` في JSON-RPC، على عقدة
تخدمها:

> **على نقاط النهاية العامة، لشبكة الاختبار فقط:** في 29 نوفمبر 2026 قدّمت نقطة نهاية EVM العامة على شبكة الاختبار مساحة الأسماء `qor_`، وأرجعت نقطة نهاية EVM العامة على الشبكة الرئيسية `-32601` (الطريقة غير موجودة). انظر [مساحة الأسماء `qor_`](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## precompile جسر EVM

تُنفَّذ الاستدعاءات من EVM على السلسلة عبر precompile جسر cross-VM،
المكشوف في `@qorechain/evm`:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **غير فعّال على الشبكة الرئيسية؛ ونشط على شبكة الاختبار.** إن precompile جسر cross-VM
> غير مدرج في القائمة الفعّالة للشبكة الرئيسية، ولذلك يعيد أي استدعاء إلى `0x…0901` هناك
> بيانات فارغة ولا يوجّه شيئًا. وتحتويه قائمة شبكة الاختبار (قراءة 7 نوفمبر 2026)؛
> وفي 7 نوفمبر 2026 بلغ استدعاء `eth_call` للقراءة فقط إليه عقدًا مدرجًا في قائمة السماح، ورُفض لأي هدف آخر ("is not allowlisted"). انظر
> [EVM Precompiles: حالة الشبكة](/developer-guide/evm-precompiles#network-status).

حيثما يكون فعّالًا (شبكة الاختبار اليوم)، يستدعي عقد Solidity (أو viem) الـ precompile
عند ذلك العنوان لتشغيل عقد QoreChain Native أو برنامج SVM مدرج في قائمة السماح في
المعاملة نفسها (انظر
[EVM إلى SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). راجع [دليل EVM](/sdk/guides/evm) للحصول على قائمة precompiles الكاملة.
