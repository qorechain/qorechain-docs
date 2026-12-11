---
slug: /qcaia/examples
title: أمثلة على QCAIA
sidebar_label: أمثلة
sidebar_position: 4
---

# أمثلة على QCAIA

فيما يلي بعض الأمثلة العملية على طرح أسئلة على QCAIA ونوع الإجابة التي يقدمها. تستخدم الأسئلة صيغة `/ask` الخاصة بـ Discord؛ أما على Telegram فيمكنك طرح السؤال نفسه عن طريق الإشارة إلى **`@QCAIA_Bot`** أو QoreChain (راجع [Telegram](/qcaia/telegram)).

هذه الإجابات **توضيحية** — وهي إعادة صياغة قصيرة وبلغة بسيطة لوثائق QoreChain العامة. ستختلف الصياغة الفعلية لـ QCAIA، كما أنه في مرحلة **التجربة (beta)**.

## المثال 1 — الجسر

**أنت تسأل:**

```
/ask How does QoreChain's bridge work?
```

**يجيب QCAIA:**

> صُمّم جسر QoreChain لنقل الأصول بين QoreChain والشبكات الأخرى، وهو يجمع بين تحويلات QCB وبروتوكول IBC. وهو ليس قيد التشغيل بعد: فجميع تهيئات السلاسل لا تزال معلّقة ولا توجد قناة IBC على الشبكة الرئيسية (ولشبكة الاختبار قنوات اختبار إلى شبكات اختبار أخرى). للاطلاع على التصميم الكامل، راجع وثائق الجسر.

_تعرّف على المزيد: [بنية الجسر](/architecture/bridge-architecture)._

## المثال 2 — PRISM

**أنت تسأل:**

```
/ask What is PRISM?
```

**يجيب QCAIA:**

> PRISM هو طبقة التحسين القائمة على التعلّم المعزّز في QoreChain، وقد صُمّم لضبط معاملات الشبكة مع تغيّر الظروف. وهو يعمل اليوم في وضع المراقبة: فهو يسجّل الملاحظات لكن لم تُحمَّل بعد أي سياسة مدرَّبة. يمكنك قراءة الشرح المعمّق في وثائق PRISM.

_تعرّف على المزيد: [محرك الإجماع PRISM](/architecture/prism-consensus-engine)._

## المثال 3 — توزيع الرسوم

**أنت تسأل:**

```
/ask What is the QOR fee distribution?
```

**يجيب QCAIA:**

> تُقسَّم رسوم المعاملات على QoreChain بين عدة وجهات: 37% / 30% / 20% / 10% / 3%. وهذا يوزّع القيمة على الأشخاص والوظائف التي تُبقي الشبكة قيد التشغيل. راجع وثائق اقتصاد الرمز للاطلاع على تفصيل كل حصة.

## المثال 4 — تعدد اللغات (الإسبانية)

يقوم QCAIA تلقائياً بترجمة الأسئلة غير الإنجليزية، والإجابة عنها، ثم الرد. وفيما يلي مثال بالإسبانية:

**أنت تسأل:**

```
/ask ¿Qué es QoreChain?
```

**يجيب QCAIA:**

> QoreChain es una blockchain de capa 1 con seguridad post-cuántica, un motor de IA (QCAI) y el motor de consenso PRISM. Está diseñada para ser rápida, segura y preparada para el futuro.

ينطبق الأمر نفسه على Telegram — فقط اكتب سؤالك بلغتك مع الإشارة إلى **`@QCAIA_Bot`** أو QoreChain.

## المثال 5 — تعريف سريع

**أنت تسأل:**

```
/about
```

**يجيب QCAIA:**

> أنا QCAIA، مساعد QoreChain الذكي (beta). اسألني عن تقنية QoreChain واقتصاد رمزها وفريقها ومنظومتها على Discord أو Telegram. جرّب `/ask` متبوعاً بسؤالك، أو استخدم `/tokenomics` للحصول على ملخص سريع عن QOR.

---

هل أنت مستعد لتجربته بنفسك؟ انضم إلى [Discord](/qcaia/discord) أو [Telegram](/qcaia/telegram) واطرح على QCAIA سؤالاً.
