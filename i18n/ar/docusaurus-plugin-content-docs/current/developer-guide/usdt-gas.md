---
slug: /developer-guide/usdt-gas
title: "دفع الغاز بعملة USDT"
sidebar_label: دفع الغاز بعملة USDT
---

# دفع الغاز بعملة USDT {#usdt-gas}

يمكن لـ QoreChain أن تقبل رسمًا بعملة مدرجة غير QOR. تأخذ السلسلة تلك العملة، وتدفع قيمتها بـ QOR الرسم. الآلية هي وحدة تجريد الغاز. وبالنسبة إلى USDT فهي مثبّتة في v3.3.0 و<strong>معطلة</strong>.

:::caution الحالة
<strong>دفع الغاز بعملة USDT مضمّن في v3.3.0 ويُفتح على الشبكة الرئيسية خطوة بخطوة عبر الحوكمة.</strong> وهو غير مفعّل على الشبكة الرئيسية. على شبكة الاختبار الآلية مفعّلة لكن USDT غير مدرجة، فلا يُقبل إلا `uqor` (قراءة بتاريخ 20 ديسمبر 2026). لا يمكن إدراج USDT إلا بعد أن تدرج الحوكمة العملة وتموّل مخزن التحويل.
:::

## كيف تعمل {#how}

1. تحمل المعاملة رسمًا من عملة واحدة بالضبط. إذا كانت فئتها `uqor` يجري مسار الرسوم العادي. وإذا كانت فئة أخرى يجري مسار التحويل.
2. يجب أن تكون العملة في قائمة عملات الرسوم المقبولة التي تحددها الحوكمة. وإلا رُفضت المعاملة.
3. تقدّر السلسلة قيمة الرسم بـ QOR بسعر تحدده الحوكمة، إما سعر ثابت ينتهي عند ارتفاع معين، أو سعر مأخوذ من مجمّع (pool) في QoreChain. ويُطبَّق هامش صغير تحدده الحوكمة، ويجب أن يغطي الرسم المحوَّل الحد الأدنى لسعر الغاز نفسه المطلوب لرسم بـ QOR.
4. تدخل عملة الرسم في مخزن مؤقت للوحدة (float). ويدفع المخزن قيمة QOR إلى جامع الرسوم. يجب أن تموّل الحوكمة المخزن، وتُرفض المعاملة إذا عجز المخزن عن الدفع.
5. ما زالت المعاملة تحتاج إلى التوقيع الهجين ما بعد الكمومي، كما في كل معاملة على المسار الأصلي. انظر [التوقيع ما بعد الكمومي](/developer-guide/post-quantum-signing).

هذه ميزة للمسار الأصلي (معاملات Cosmos). والمحافظ التي ترسل معاملات EVM فقط لا تستخدمها.

## قراءة الحالة {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (قاعدة شبكة الاختبار `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

ما أجابت به شبكة الاختبار في 20 ديسمبر 2026:

- `config`: قيمة `enabled` هي `true`، والعملات المقبولة تحتوي `uqor` فقط.
- `conversion_rate?denom=uqor`: السعر `1.0`، و`usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`، والسبب `not accepted for fee payment`.
- `float`: رصيد 5 `uqor`.

ينبغي للمحفظة أن تقرأ `conversion_rate` أولًا. يبيّن `usable` ما إذا كانت العملة تستطيع دفع الرسوم الآن، ويبيّن `reason` سبب عدم ذلك.

## مثال عند تفعيلها بالحوكمة {#example}

:::note مثال غير مختبر
USDT غير مدرجة على أي شبكة بعد، لذا لم يُشغَّل هذا المثال. الفئة والمبلغ للتوضيح فقط. استخدم الفئة التي تدرجها الحوكمة والسعر الذي يعيده الاستعلام.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

قدّر الغاز بالمحاكاة، ثم اختر رسمًا بالعملة المدرجة يغطي الحد الأدنى بـ QOR بعد التحويل، مع هامش.

## الحدود {#limits}

- معطلة على الشبكة الرئيسية وغير مدرجة على شبكة الاختبار. لا شيء هنا يمكن استخدامه اليوم.
- تحدد الحوكمة أي USDT يُقبل. فعملات USDT القادمة من مسارات جسر مختلفة تكون فئات مختلفة، لا رمزًا واحدًا قابلًا للاستبدال.
- إذا كان المخزن فارغًا أو السعر غير صالح للاستخدام، تُرفض المعاملة المدفوعة بـ USDT. احتفظ ببعض QOR للرسوم.

ذات صلة: [جسر QCB](/developer-guide/qcb-bridge)، [معاملات السلسلة](/appendix/chain-parameters).
