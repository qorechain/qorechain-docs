---
slug: /sdk/install
title: التثبيت
sidebar_label: التثبيت
sidebar_position: 2
---

# التثبيت

ثبّت حزمة SDK الخاصة بلغتك. إن النواة المكتوبة بلغة TypeScript‏ (`@qorechain/sdk`)،
ومحوّلا EVM وSVM‏ (`@qorechain/evm` و`@qorechain/svm`)، وعدّة React‏
(`@qorechain/react`)، وعملاء Python وGo وRust وJava جميعها
**منشورة** في سجلّاتها مع تكافؤ كامل مع السلسلة الأصلية (رسائل منمّطة الأنواع،
والاستعلامات، ودورة حياة المعاملة، ومعاملات PQC الهجينة، واشتراكات
WebSocket). الإصدار الحالي هو **0.17.1**، ونُشر في 23 ديسمبر 2026؛
وJava SDK بالإصدار **0.16.1** (17 ديسمبر 2026)، ويأتي Java 0.16.2 و0.17.0 و0.17.1 بعد
1 يناير 2027 (جرى التحقق مقابل السجلات في 23 ديسمبر 2026):

| السجل | الحزمة | الإصدار |
| --- | --- | --- |
| npm | `@qorechain/sdk` و`@qorechain/react` و`@qorechain/evm` و`@qorechain/svm` و`create-qorechain-dapp` | 0.17.1 |
| PyPI | `qorechain-sdk` (الاستيراد `qorsdk`) | 0.17.1 |
| crates.io | `qorechain-sdk` (الاستيراد `qorechain`) | 0.17.1 |
| وكيل وحدات Go | `github.com/qorechain/qorechain-sdk/packages/go` | v0.17.1 |
| Maven Central | `io.github.qorechain:qorechain-sdk` | 0.16.1 (JDK 17 أو أحدث) |

لا يوجد 0.11.0 لـ Python أو Rust أو Go أو Java: فقد كان لحزم npm إصدار 0.11.0 في
29 أكتوبر 2026 (مجموعة أدوات مطوري السلسلة، انظر أدناه) وانتقلت كل لغة
من 0.10.0 إلى 0.12.0 معًا. وتبعه 0.13.0 في 11 نوفمبر 2026 و0.14.0 في 12 نوفمبر 2026 في كل لغة، ثم
0.15.0 و0.15.1 بعدهما (انظر [ما الذي يغيّره 0.15.0 و0.15.1](#whats-new-0150))،
ثم 0.16.0 و0.16.1 و0.16.2 (انظر [ما الذي تغيّره الإصدارات من 0.16.0 إلى 0.16.2](#whats-new-0160))،
و0.17.0 و0.17.1 في 23 ديسمبر 2026 (انظر [ما الذي يغيّره 0.17.0](#whats-new-0170)
و[ما الذي يغيّره 0.17.1](#whats-new-0171)).

اختر لغتك أدناه.

## ملاحظات الترقية {#upgrade}

:::danger استخدم SDK 0.8.1 أو أحدث على الشبكات الحيّة
تتحقّق الشبكتان العامتان من صيغة **sign-bytes الهجينة v2** (الموسومة بالنطاق
والمرتبطة بمعرّف السلسلة) وترفضان الصيغة القديمة بالرمز `pqc` رقم 21.
كل إصدار من الـ SDK قبل **0.8.0** يوقّع الصيغة القديمة، أمّا **0.8.0** فتبحث عن
التحوّل تحت اسم واحد فقط من اسمَي الترقية اللذين استخدمتهما الشبكتان (سجّلته
الشبكة الرئيسية باسم `v3.2.0`، والشبكة التجريبية باسم `v3.1.98` ثم لاحقًا `v3.2.0`)،
ولذلك توقّع الصيغة الخاطئة على الشبكة الرئيسية. استخدم الإصدار الحالي (أو **0.8.1** على
الأقل) في كل لغة؛ ويلزم **0.8.2 أو أحدث** لفتح
[نافذة تفويض EVM](/sdk/guides/evm#evm-window). تقبل البُناة الهجينة خيار
`signBytesVersion` (`"auto"` | `"v1"` | `"v2"`)؛ و`"auto"` يسأل الشبكة
ولذلك يحتاج إلى نقطة نهاية REST (`rest`) على
`qorechain-vladi` / `qorechain-diana`: فهو يرمي خطأً بدلًا من التخمين. انظر
[أي صيغة لبايتات التوقيع؟](/sdk/concepts/accounts-pqc#sign-bytes-versions).
لم تتغير الصيغة في إصدار السلسلة v3.2.3 ولا v3.2.4 (يعمل v3.2.4 على الشبكة التجريبية منذ 19 أكتوبر 2026 وعلى الشبكة الرئيسية منذ 23 أكتوبر 2026؛ ولم يغيّر v3.2.5 ولا v3.2.6 شيئًا هنا؛ وعملت الشبكة الرئيسية بالإصدار v3.2.7 من 12 نوفمبر 2026 وبالإصدار v3.2.8 من 18 نوفمبر، وبالإصدار v3.2.9 من 26 نوفمبر، وبالإصدار v3.2.10 من 9 ديسمبر، وتعمل بالإصدار v3.3.0 منذ 22 ديسمبر 2026):
فـ `"auto"` يحلّ إلى v2 على الشبكتين، لأن كلتيهما طبّقت الترقية التي انتقلت إلى هذه الصيغة.
:::

## ما الذي يغيّره 0.17.0 {#whats-new-0170}

يتوفر 0.17.0 (23 ديسمبر 2026) في TypeScript وPython وGo وRust. أما Java SDK على
Maven Central فبالإصدار 0.16.1؛ ويأتي Java 0.16.2 و0.17.0 و0.17.1 بعد 1 يناير 2027.

**تغيير في السلوك (TypeScript فقط).** أصبح الفحص المستقل
`structureProbeVerifiesMlDsa87` يعطي من جديد الإجابة نفسها التي تعطيها السلسلة
وحزم SDK الأخرى لكل مفتاح، مع أي إصدار مثبَّت من `@qorechain/pqc`. ولتحقيق ذلك
صار `@qorechain/sdk` يعتمد الآن على `@noble/post-quantum` مباشرةً. فحوص المفاتيح
التي تُجرى عند التسجيل والتدوير والتحقق لم تتغير، ولا تتغير Python وGo وRust
وJava.

**الجديد في 0.17.0:**

- [قاعدتا اشتقاق مفتاح ML-DSA-87 الرسميتان](/sdk/concepts/accounts-pqc#pqc-derivation-rules)،
  قاعدة العبارة وقاعدة المسار، بلغات SDK الخمس كلها.
- مُحلِّل مفاتيح (`resolvePqcKey` و`resolvePqcKeyOffline`) يحدد أي قاعدة وأي جيل
  أنتجا المفتاح المسجَّل، مع ذاكرة مؤقتة اختيارية.
- مساعِدات التدوير التالي (`nextPqcKeyRotation` و`derivePqcNextRotation`).
- أسماء ثانية لفحص بنية المفتاح، مطابقة لـ `@qorechain/qoresign` ولروابط
  `qorechain-pqc`: في TypeScript وJava ‏`keyStructureProbeSignature` و
  `keyStructureProbeVerifies` و`keyStructureProbeMlDsa87` و
  `keyStructureProbeVerifiesMlDsa87`؛ وفي Go ‏`pqc.KeyStructureProbeSignature` و
  `KeyStructureProbeVerifies` و`KeyStructureProbeMLDSA87` و
  `KeyStructureProbeVerifiesMLDSA87`؛ وفي Python وRust
  `key_structure_probe_signature` و`key_structure_probe_verifies` و
  `key_structure_probe_mldsa87` و`key_structure_probe_verifies_mldsa87`. وهي
  أسماء بديلة لدوال `structureProbe` التي تبقى الأسماء الرئيسية.

### ما الذي يغيّره 0.17.1 {#whats-new-0171}

يتوفر 0.17.1 (23 ديسمبر 2026) في TypeScript وPython وGo وRust؛ ويحصل عليه Java SDK
بعد 1 يناير 2027. وهو يصلح قاعدتَي المفاتيح والمُحلِّل المُضافة في 0.17.0.

**تغييرات في السلوك. اقرأها قبل الترقية من 0.17.0.**

- **نوع خطأ جديد `pqc_account_index_mismatch`.** يحل محل
  `pqc_key_not_found` عندما لا يتطابق شيء ولا يأتي العنوان من العبارة عند فهرس
  الحساب الذي مرّرته. وهو نوع فرعي من خطأ عدم العثور، لذا يظل الكود الذي يلتقط
  ذلك النوع يعمل. أما الكود الذي يقارن سلسلة النوع فيجب أن يقبل القيمة الجديدة
  أيضًا. راجع [العثور على المفتاح](/sdk/concepts/accounts-pqc#pqc-key-resolver).
- **لا تُجرَّب قاعدة المسار إلا لعنوان `m/44'/118'/0'/0/i`**، بصيغة Cosmos أو
  بالصيغة على نمط eth. ولم تعد تُجرَّب لعناوين أخرى، مثل عنوان eth الأصلي
  `m/44'/60'/0'/0/i`.
- **يضم ترتيب البحث 100 مُدخلة** (كان يضم 68).
- **مفتاح الكتابة الخام عند الجيل `n` صار يُدوَّر الآن إلى الجيل `n` من قاعدة
  العبارة.** أما المفتاح القديم فما زال يُدوَّر إلى الجيل 0 من قاعدة العبارة.

**تم إصلاحه.** صار المُحلِّل يعثر أيضًا على مفاتيح الكتابة الخام في الأجيال من 1
إلى 32 (كان يجرّب الجيل 0 فقط).

## ما الذي تغيّره الإصدارات من 0.16.0 إلى 0.16.2 {#whats-new-0160}

يضيف 0.16.0 (15 ديسمبر 2026) دعم العميل لسلسلة v3.2.9 وv3.2.10
ولعدة موقِّعين ما بعد الكمّي في معاملة واحدة. ويفحص 0.16.1 (17 ديسمبر 2026)
السلسلة والعناوين قبل التوقيع ويضيف إثبات الحيازة لمفتاح
سُجّل سابقًا. ويضيف 0.16.2 (22 ديسمبر 2026) دعم العميل لسلسلة
**v3.3.0**، التي تشغّلها الشبكتان العامتان. ويتوقف Java SDK على Maven Central عند
0.16.1، لذا لا يتضمن بعد عناصر 0.16.2؛ وهي تصل مع Java 0.16.2
بعد 1 يناير 2027.

**تغييرات في السلوك يجب التصرف بشأنها.** الأسماء أدناه بصيغة TypeScript؛ وللغات
الأخرى ما يقابلها.

| منذ | ما الذي تغيّر | ما يجب فعله |
| --- | --- | --- |
| 0.16.0 | فتح نافذة EVM يحتاج إلى نطاق | مرّر `nativeOnly` أو `allowedTargets` غير فارغة؛ والنافذة بلا نطاق تحتاج إلى `unscoped: true` صريحة |
| 0.16.0 | تحتاج `buildMetaMaskExecuteEvm` و`buildMetaMaskExecuteCosmos` إلى معرفة الصيغة التي تتحقق منها الشبكة | مرّر `rest` أو `authorizationForm` |
| 0.16.0 | سقف غاز EVM المستخدم عندما لا تُسأل الشبكة هو 16,777,216 | أبقِ حدود غاز EVM ضمنه |
| 0.16.0 | تقرأ الحسابات الموحّدة العبارة بصيغة قانونية واحدة؛ ويُرفض فهرس عنوان قيمته 2^31 أو أكثر | إذا كان مفتاح PQC قد سُجّل من كتابة أخرى للعبارة، فدوّره (`rotatePqcKeyMsgFromRawSpelling`) |
| 0.16.1 | يُطلق التوقيع عبر `connectTx` أو `TxClient` الخطأ `ChainIdMismatchError` عندما تُبلغ العقدة عن سلسلة أخرى | على شبكة محلية مرّر `chainId` أو `checkChainId: false` |
| 0.16.1 | يجب أن تكون محفظة EVM على سلسلة EVM الخاصة بالشبكة (9801 أو 9800)، وإلا أُطلق `EvmChainMismatchError` | دع المحفظة تبدّل الشبكة؛ و`allowAnyChain: true` تعيد السلوك القديم |
| 0.16.1 | مساعِدات العناوين صارمة: 20 بايتًا والبادئة `qor` حيث يُنتظر حساب؛ ويُرفض bech32 المختلط حالة الأحرف | تحقق من العناوين قبل بناء الرسالة |
| 0.16.1 | للخطأ `Error` في Rust متغيرات جديدة؛ وتقديرات الرسوم في Go وRust لا تقبل إلا عددًا صحيحًا موجبًا محدودًا | أضف أذرع `match` الجديدة |
| 0.16.2 | تحمل المعاملة توقيعًا واحدًا ما بعد الكمّي على الأكثر: ترفض بُناة الموقِّعين المتعددين الموقِّعين الذين لديهم مفتاحان مختلفان أو أكثر | أرسل معاملة واحدة لكل موقِّع ما بعد الكمّي، أو استخدم حساب توقيع متعدد ما بعد الكمّي |
| 0.16.2 | يرسل البث مع الانتظار مرة واحدة ثم يبحث عن المعاملة بتجزئتها؛ ويحمل `tx_inclusion_timeout` التجزئة | ابحث عن التجزئة لاحقًا؛ ولا ترسل المعاملة مرة أخرى |
| 0.16.2 | المحاكاة المرفوضة تُطلق خطأ المعاملة المفكوك ترميزه مع النوع والـ codespace والرمز | طابِق على النوع، لا على نص الخطأ ولا على صنف الخطأ في cosmjs. أما `broadcast()` منخفضة المستوى في Python و`broadcast` في Rust فما زالتا تعيدان رفض CheckTx بوصفه إجابة: مرّر `raise_on_refusal=True` أو استدعِ `broadcast_checked` |
| 0.16.2 | البحث عن معاملات يطابق أكثر من 100,000 معاملة يُطلق `search_too_many_matches` | مرّر نطاق ارتفاعات |
| 0.16.2 | ترفض مرمِّزات `executeCrossVMCall` قيمة targetVM التي ضُبط فيها البت 0x80 | استخدم `executeCrossVMCallWithCallback` |
| 0.16.2 | بناء تسجيل مع إثبات حيازة يحتاج إلى معرّف السلسلة | مرّر `chainId` |
| 0.16.2 | تستخدم `directSignerFromPrivateKey` البادئة `qor` افتراضيًا | مرّر البادئة إذا كنت تعتمد على `cosmos` |
| 0.16.2 | للخطأ `Error` في Rust متغير جديد هو `Error::Kind` | أضف ذراع `match` |
| 0.16.2 | تُرفض المفاتيح العامة لـ ML-DSA-87 وML-DSA-65 وML-KEM-1024 ذات البنية غير الصالحة قبل إرسال أي شيء | لا شيء للمفاتيح الناتجة عن توليد مفاتيح عادي |

**الجديد في 0.16.2:**

- ثابت خطة الترقية `CHAIN_UPGRADE_V3_3_0`.
- `executeCrossVMCallWithCallback` (المُحدِّد `0xe152b7a0`؛ قيمة targetVM 1 هي
  CosmWasm، و2 هي SVM). لا يستجيب precompile الجسر `0x0901` إلا بعد أن
  تفتحه الحوكمة؛ ويبقى على الشبكة الرئيسية مغلقًا حتى ذلك الحين.
- البحث عن المعاملات بنطاق الارتفاعات (`searchTxsByHeightRange`،
  `iterateTxsByHeightWindows`).
- مساعِدات البث مرة واحدة والانتظار بحسب التجزئة (`broadcastTxBytesAndWait`،
  `txHashOf`، `TxInclusionTimeoutError`).
- `EvmGasCapExceededError` و`estimateEvmGas`: السقف هو 16,777,216 غاز.
- تفويضات المفاتيح المرتبطة بصيغة EIP-712 (`authorizationTypedData`،
  `authorizationTypedDataHash`).
- فحص لبنية المفتاح، `hasWeakKeyStructure`: تُرفض المفاتيح الضعيفة.
- أنواع أخطاء مثل `pqc_single_hybrid_extension` و
  `pqc_possession_already_proven` و`pqc_key_in_use` و`pqc_key_invalid_length`
  و`evm_gas_cap_exceeded`.

وأضاف 0.16.0 و0.16.1 أيضًا البُناة الهجينة لموقِّعين متعددين
(`buildMultiSignerHybridTx`)، وبُناة نافذة SVM وجسر QCB، ومرمِّزات استدعاء
EVM إلى SVM الخاصة بـ v3.2.10، وتفويضات مقروءة للمفاتيح المرتبطة و
`ensurePqcPossessionProven`.

## ما الذي يغيّره 0.15.0 و0.15.1 {#whats-new-0150}

الإصدار SDK 0.15.0 (19 نوفمبر 2026؛ وحزم npm في 9 ديسمبر 2026) إصدار إصلاح
وتقوية في اللغات الخمس جميعها:

- تُختار صيغة sign-bytes وإثبات الحيازة عند التسجيل من مفاتيح تبديل ميزات
  البروتوكول أولًا.
- يُسوّي الاشتقاق القانوني لمفتاح PQC العبارة الاسترجاعية ويرفض غير الصالحة منها.
  وفي Rust تعيد `derive_pqc_canonical` قيمة `Result` (تغيير كاسر للتوافق).
- تضبط الاستدعاءات عبر الآلات الافتراضية الآلة المصدر الافتراضية ضبطًا صحيحًا.
- تُغلق الاشتراكات بشكل نظيف.
- يوقّع المثالان `send-qor` و`cross-vm-call` توقيعًا هجينًا.

ويصلح 0.15.1 (24 نوفمبر 2026، لـ Go وJava فقط) تسوية العبارة الاسترجاعية في Go
وفك ترميز Base58 في Java.

## ما الذي يغيّره الإصدار 0.14.0 {#whats-new-0140}

الإصدار SDK 0.14.0 (12 نوفمبر 2026) إصدار واحد لكل اللغات: TypeScript وPython
وGo وRust وJava، مع `@qorechain/react` و`@qorechain/evm` و`@qorechain/svm` و
`create-qorechain-dapp` (الذي يحمل أيضًا إصلاحات القوالب في 0.13.1). وهو يضيف دعم العميل
لسلسلة **v3.2.8**. تسري القواعد الجديدة على الشبكة متى شغّلت v3.2.8:
تعمل شبكة الاختبار `qorechain-diana` بها منذ 12 نوفمبر 2026، والشبكة الرئيسية منذ
18 نوفمبر 2026 (الارتفاع 4,273,000، مقترح الحوكمة 17).
وعلى الشبكات الأقدم تبقى الحقول الجديدة اختيارية.

| المجال | في 0.14.0 |
| --- | --- |
| ربط مفتاح | يحتاج إلى إثبات حيازة. تحمل البُناة والموقِّعات لـ ed25519 وsecp256k1 وEIP-191 (`personal_sign`) رسالة ربط نصية صريحة تسمّي السلسلة والحساب والمخطط والمفتاح. وترفض مُركِّبات التسجيل الإثبات الفارغ |
| المفاتيح التي تنقل قيمة | المفتاح ذو الصلاحية `send` أو `evm` أو `deploy` أو `svm` أو `all` يحتاج إلى أن تقيّد أول قاعدة إنفاق مفعّلة في الحساب كل فئة عملة. ومساعد يبني تحديث قاعدة الإنفاق والربط زوجًا في معاملة واحدة يوقّعها المالك، ويفحص القاعدة |
| معاملات الحوكمة | تحتاج مُركِّبات `MsgUpdateParams` لوحدات crossvm وsvm وrdk إلى كل الحقول (فالسلسلة تستبدل المعاملات دفعة واحدة). ومساعدات جديدة تبني التحديث من المعاملات الحالية المقروءة من الشبكة. ويرفض مُركِّب svm القيمة `enabled` ما دام السقف الصلب للحفظ 0 |
| استعلام cross-VM المعلّق | يعيد الاستعلام المقسَّم إلى صفحات الآن كل الصفحات |
| نتائج التنفيذ | يمكن أن تفشل `MsgExecuteEVM` و`MsgExecuteCosmos` بـ `success=false` داخل معاملة بالرمز 0 (ويُستهلك الـ nonce). ومساعدات جديدة تفك ترميز الاستجابات وسبب الفشل، وتُطلق خطأً عند فشل التنفيذ |
| استدعاءات cross-VM غير المتزامنة | تقبل `async_gas_limit` و`async_max_factor` |
| نطاق نافذة EVM | حقول جديدة `validators` و`staking_validators` و`ibc_receivers` |
| الغاز | تُرفض معاملات EVM فوق `tx_max_gas` الخاص بالشبكة (المقروء من `evm_limits`: 16,777,216 على الشبكتين؛ وكان على الشبكة الرئيسية 30,000,000 حتى v3.3.0 في 22 ديسمبر 2026) ومعاملات Cosmos فوق 50,000,000 قبل التوقيع. وتحصل معاملات CosmWasm وcross-VM على ما لا يقل عن 1.3 ضعف الغاز المحاكى ولا تحصل أبدًا على قيمة احتياطية ثابتة |
| الحد الأدنى لسعر الغاز | مساعدات اختيارية تقرأ الحد الأدنى لسعر الغاز في الشبكة؛ وسعر الغاز الافتراضي لم يتغير |
| Protos | الشيفرة المولَّدة في اللغات الخمس تتبع v3.2.8 |

وجانب المحفظة من التغيير نفسه موجود في
[`@qorechain/wallet-adapter` 0.6.0](/developer-tools/wallet-adapter#whats-new-060).

## ما الذي يغيّره الإصدار 0.13.0 {#whats-new-0130}

الإصدار SDK 0.13.0 (11 نوفمبر 2026) إصدار واحد لكل اللغات: TypeScript وPython
وGo وRust وJava، مع `@qorechain/react` و`@qorechain/evm` و`@qorechain/svm` و
`create-qorechain-dapp`. وفيه تغيير كاسر واحد في مساعد الحساب على مسار البذرة.
الحسابات المشتقة من عبارة ذاكرية دون تغيير، وكذلك صيغة التوقيع الهجين وسلوك
السلسلة: تبقى المعاملة المبنية بـ 0.12.0 صالحة.

**تغيير كاسر.** مساعدات مسار البذرة `unifiedAccountFromSeed` (TypeScript)، و
`unified_account_from_seed` (Python وRust)، و`unified.UnifiedAccountFromSeed` (Go)، و
`UnifiedAccounts.unifiedAccountFromSeed` (Java) تحتاج الآن إلى واحد بالضبط من
مدخلين: رمز استرداد `QRC1`، أو سر PQC مستقل من 32 بايتًا. ويُشتق مفتاح ML-DSA-87 من
هذا السر الثاني. وإذا استُدعي المساعد دون خيار، أو مع أكثر من واحد، أطلق خطأ.

الخيار `legacySeedDerivation` (في Python `legacy_seed_derivation=True`، وفي Go
`LegacySeedDerivation`، وفي Rust `SeedPqcOptions::legacy_seed_derivation()`، وفي Java
`SeedPqcOptions.legacy()`) اختياري صريح. استخدمه فقط لاسترداد مفتاح PQC لحساب
أُنشئ قبل 0.13.0 كي تدوّره بـ `MsgRotatePQCKey`؛ وهو ليس للحسابات الجديدة.

| المجال | في 0.13.0 |
| --- | --- |
| مساعدات مسار البذرة | تحتاج رمز استرداد `QRC1` أو سر PQC مستقلًا من 32 بايتًا (واحدًا بالضبط)؛ ودون خيار، أو مع أكثر من واحد، يُطلق خطأ. الحسابات المشتقة من عبارة ذاكرية دون تغيير |
| `legacySeedDerivation` | اختياري صريح، فقط لاسترداد مفتاح PQC لحساب أُنشئ قبل 0.13.0 كي يمكن تدويره بـ `MsgRotatePQCKey` |
| رموز الاسترداد `QRC1` | أُضيفت في كل لغة: `generatePqcRecoveryCode` و`isValidRecoveryCode` و`normalizeRecoveryCode` و`pqcKeyFromRecoveryCode` و`pqcRecoveryCodeFromSecret` (بصيغة snake_case في Python وRust؛ وفي Go `GeneratePQCRecoveryCode` و`IsValidRecoveryCode` و`PQCKeyFromRecoveryCode` و`PQCRecoveryCodeFromSecret`) |
| `migrateToHybrid` | تُبلغ عن `keyVerified` |
| القوالب | يطبع `pnpm window recovery-code` رمزًا جديدًا. ومع `PRIVATE_KEY` يقرأ `pnpm window` المتغير `QORE_PQC_RECOVERY_CODE` ويتوقف برسالة إن كان مفقودًا؛ ومع `QORE_MNEMONIC` لا يتغير شيء. تعتمد قوالب Foundry وHardhat على `^0.13.0` |
| إصدار بايتات التوقيع `"auto"` | يقرأ أولًا ميزة البروتوكول `pqc-sign-bytes-v2` من `/qorechain/pqc/v1/protocol_features`، ولا يعود إلى خطط الترقية المطبّقة إلا إذا فشلت هذه القراءة |
| `getPqcStatus` / `get_pqc_status` | تُطلق خطأ عندما تخلو إجابة العقدة من علم التسجيل، بدل الإبلاغ بـ "غير مسجّل" |
| Python | يحلّل رموز نتيجة المعاملة وحقلي `found` و`live` في نافذة EVM بصرامة؛ وتعدّ `wait_for_tx` الإجابة الخالية من `tx_response` أو `txhash` معلّقة بعد |

**خيارات مسار البذرة في كل لغة**. مرّر واحدًا بالضبط من الثلاثة:

| اللغة | الاستدعاء | رمز الاسترداد | سر مستقل من 32 بايتًا | المفتاح الأقدم، للاسترداد فقط |
| --- | --- | --- | --- | --- |
| TypeScript | `unifiedAccountFromSeed(seed32, opts)` | `{ recoveryCode }` (سلسلة `"QRC1-..."`) | `{ pqcSecret }` (مصفوفة `Uint8Array` من 32 بايتًا، مستقلة عن `seed32`) | `{ legacySeedDerivation: true }` |
| Python | `unified_account_from_seed(seed32, ...)` | `recovery_code=...` | `pqc_secret=...` | `legacy_seed_derivation=True` |
| Go | `unified.UnifiedAccountFromSeed(seed32, opts)` | `unified.SeedPQCOptions{RecoveryCode: ...}` | `unified.SeedPQCOptions{PQCSecret: ...}` | `unified.SeedPQCOptions{LegacySeedDerivation: true}` |
| Rust | `unified_account_from_seed(seed32, opts)` | `SeedPqcOptions::recovery_code(code)` | `SeedPqcOptions::pqc_secret(secret32)` | `SeedPqcOptions::legacy_seed_derivation()` |
| Java | `UnifiedAccounts.unifiedAccountFromSeed(seed32, opts)` | `SeedPqcOptions.withRecoveryCode(code)` | `SeedPqcOptions.withPqcSecret(secret32)` | `SeedPqcOptions.legacy()` |

خيارات Python تُمرَّر بالاسم فقط. يعطي `pqcSecret` المفتاح نفسه الذي يعطيه رمز الاسترداد المصنوع منه بـ `pqcRecoveryCodeFromSecret(secret32)`. ويتوفر في TypeScript أيضًا `pqcKeyFromRecoveryCode(code, qor1)`.

**الترحيل (TypeScript).** أنشئ رمز استرداد مرة واحدة واحفظه بعيدًا عن البذرة:

```ts
import { generatePqcRecoveryCode, unifiedAccountFromSeed } from "@qorechain/sdk";

const recoveryCode = generatePqcRecoveryCode(); // once; store it apart from the seed
const account = unifiedAccountFromSeed(seed32, { recoveryCode });
```

الحساب الذي سجّل مفتاح PQC الخاص به مع 0.12 أو أقدم يحمّل المفتاح القديم بـ
`{ legacySeedDerivation: true }` ويدوّره بـ `rotatePqcKeyMsg`:

```ts
const old = unifiedAccountFromSeed(seed32, { legacySeedDerivation: true });
// rotate it with rotatePqcKeyMsg, then use { recoveryCode } from then on
```

احتفظ برمز الاسترداد: رمز مختلف يعطي مفتاحًا مختلفًا.

## ما الذي يضيفه الإصدار 0.12.0 {#whats-new-0120}

الإصدار SDK 0.12.0 هو إصدار العميل للسلسلة **v3.2.5**، التي طبّقتها الشبكة الرئيسية عند
الارتفاع 3,906,833 في 29 أكتوبر 2026 (وطبّقتها الشبكة التجريبية في 26 أكتوبر). وقد عملت
الشبكة الرئيسية بالإصدار v3.2.6 من 4 نوفمبر، وبالإصدار v3.2.7 من 12 نوفمبر، وبالإصدار v3.2.8 من 18 نوفمبر، وبالإصدار v3.2.9 من 26 نوفمبر، وبالإصدار v3.2.10 من 9 ديسمبر، وتعمل بالإصدار v3.3.0 منذ 22 ديسمبر؛ وعملت الشبكة التجريبية بالإصدار v3.2.6 من 27 أكتوبر، وبالإصدار v3.2.7 من 6 نوفمبر، وبالإصدار v3.2.8 من 12 نوفمبر، وبالإصدار v3.2.9 من 20 نوفمبر، وبالإصدار v3.2.10 من 24 نوفمبر، وتعمل بالإصدار v3.3.0 منذ 8 ديسمبر؛ ولم
تتغير صيغة التوقيع الهجين ولا العناوين ولا المنازل العشرية ولا الـ memo، فتبقى المعاملة
المبنية بالإصدار 0.10.0 صالحة. وتنتقل TypeScript وPython وGo وRust وJava
كلها إلى 0.12.0، مع `@qorechain/react` و`@qorechain/evm` و`@qorechain/svm`
و`create-qorechain-dapp`. جرى التحقق من الإصدار في كل لغة بإرسال bank هجين
على الشبكة التجريبية وبتسجيل مفتاح KEM وقراءته وإزالته هناك،
إضافة إلى قراءات على الشبكة الرئيسية.

| المجال | في 0.12.0 |
| --- | --- |
| نقاط النهاية العامة افتراضيًا | تشير الإعدادات المسبقة `mainnet` و`testnet` الآن إلى نقاط النهاية العامة (REST وRPC الإجماع وEVM JSON-RPC على الشبكتين، إضافة إلى EVM WebSocket على الشبكة التجريبية) بدلًا من localhost. لذا فإن `createClient()` المجرّد يتصل بالشبكة التجريبية العامة. انظر [الشبكة ونقاط النهاية](/sdk/reference/network#public-endpoints) |
| الإعداد المسبق `localnet` | منافذ localhost التي كانت كل الإعدادات المسبقة تستخدمها قبل 0.12.0، ومعرّف السلسلة `qorechain-devnet`. اختره بـ `createClient({ network: "localnet" })` للإبقاء على السلوك القديم |
| غاز دقيق للمعاملات الهجينة | على شبكة طبّقت v3.2.5 تكون الرسوم `"auto"` لمعاملة native هجينة هي `ceil(simulated x 1.02) + 2000`، لأن المحاكاة صارت تحتسب التحقق ما بعد الكمّي بنفسها. يطلب إرسال bank هجين نحو 171,600 غاز بدلًا من نحو 289,000، وتنخفض الرسوم معه. تحتفظ الشبكات الأقدم والمعاملات الكلاسيكية وحالة فشل جلب الخطة بالقاعدة السابقة؛ والمضاعف الذي تمرّره يحلّ محل أي من القاعدتين. `exactHybridGas` (ومكافئاتها في كل لغة) و`estimateGasDetails` في TypeScript (تبلّغ عن المحاكاة وحدّ الغاز والقاعدة التي حدّدته). وأضيف مسار الغاز التلقائي إلى Java |
| سجل مفاتيح ML-KEM-1024 | ينشر الحساب مفتاح تغليف ML-KEM-1024 واحدًا (الخوارزمية 2، ‏1,568 بايت) ليشفّر إليه أي شخص: `msg.pqc.registerKemKey` و`msg.pqc.removeKemKey` (يُفحص المفتاح أولًا: الحجم، وكل معامل أصغر من 3329، وألا يكون كله أصفارًا)، و`validateKemPublicKey`، والقراءة `fetchKemKey` للمسار `/qorechain/pqc/v1/kem/{address}` (بصيغة bech32 أو `0x`). تحتاج الرسالتان إلى التوقيع الهجين. يستجيب المسار على الشبكة الرئيسية وعلى الشبكة التجريبية. لا تشفّر الـ SDK: للحمولات المختومة انظر [QoreSeal](/developer-tools/qoreseal) |
| الحسابات المجرّدة | قراءات قواعد الإنفاق المخزَّنة لحساب ومفاتيحه المرتبطة (بما فيها الملغاة)، و`MsgUpdateConfig` (رسالة الحوكمة التي تبدّل الوحدة)، و`authenticators_count` في عرض الحساب |
| فحوص قواعد الإنفاق | تُفحص القواعد كما تفحصها السلسلة: يجب أن يحدد denom من النوع `erc20/` أو `erc721/` أو `erc1155/` عنوان عقد بصيغة `0x`. وتُسمّى الرموز 8 (قاعدة إنفاق غير صالحة) و9 (الوحدة معطّلة) في `abstractaccount` |
| معاملات الحوكمة | الرسالة `MsgUpdateParams` الخاصة بـ cross-VM (بما فيها عقود CosmWasm التي يجوز لـ precompile جسر EVM استدعاؤها) و`MsgUpdateParams` الخاصة بالـ rollup، وتُفحص كل منهما مقابل حدود السلسلة قبل التوقيع. وتحمل قراءة معاملات cross-VM الحقل `bridge_allowed_targets` |
| ثابت الترقية والـ protos | `CHAIN_UPGRADE_V3_2_5`؛ وتعريفات protobuf متزامنة مع السلسلة v3.2.5 |
| مجموعة أدوات مطوري السلسلة | من 0.11.0 (npm فقط) وهي مشمولة في 0.12.0: تصدّر `@qorechain/evm` سلسلتي viem ‏`qorechain` (‏9801) و`qorechainTestnet` (‏9800) ومساعدات نافذة تفويض EVM (`evmWindowStatus` و`openEvmWindowMessage`، وهي متاحة أيضًا باسم `@qorechain/evm/window` بدون viem). وفي `create-qorechain-dapp` قوالب `foundry` و`hardhat` و`viem-wagmi` و`cosmwasm`. وفي `@qorechain/react` المكوّن `PqcStatusBadge` (وتبقى أسماء `QuantumSafeBadge` القديمة أسماء بديلة مهجورة) |
| إصلاحات | كانت `@qorechain/svm` المعطاة نقاط نهاية بلا `svmRpc` تستخدم localhost؛ وهي الآن تذكر أن نقطة النهاية غير مضبوطة. ويوجّه توليد شيفرة Python الاستيرادات بين protos الخاصة بـ QoreChain إلى داخل الحزمة |

**تغيير في السلوك يجب فحصه عند الترقية.** إذا كانت شيفرتك تعتمد على القيمة
الافتراضية localhost، فاختر `localnet` أو مرّر `endpoints`. نقاط نهاية الشبكة
التجريبية العامة محدودة المعدل لكل IP، لذا ينبغي أن تشغّل حركة الإنتاج عقدتها
الخاصة أو تستخدمها. لا يضبط أي إعداد مسبق نقطة gRPC ولا نقطة SVM على الشبكات العامة، وليس للشبكة الرئيسية EVM WebSocket عام: والشيفرة التي تحتاج
إلى إحداها تفشل بخطأ يسمّي نقطة النهاية المطلوب تمريرها، بدلًا من الرجوع
إلى localhost. وفي Rust صارت نقاط النهاية الاختيارية `Option<String>`؛ وفي Python وGo
وJava تكون نقطة النهاية غير المضبوطة `None` وسلسلة فارغة و`null` على التوالي.

لا تُبلغ العقد عن إصدار ملفها التنفيذي. لاكتشاف ميزة، اسأل `isUpgradeApplied`
عن كل اسم ترقية يجلبها، أو اقرأ `.version` من
`https://download.qore.host/<net>/latest.json`.

## ما الذي أضافه الإصدار 0.10.0 {#whats-new-0100}

الإصدار SDK 0.10.0 هو إصدار العميل للسلسلة **v3.2.4**، التي طبّقتها الشبكة الرئيسية عند
الارتفاع 3,742,566 في 23 أكتوبر 2026 (وطبّقتها الشبكة التجريبية عند الارتفاع 8,337,253
في 19 أكتوبر). لم تتغير صيغة التوقيع ولا العناوين ولا المنازل العشرية ولا الـ memo
ولا الرسوم، وتبقى المعاملة المبنية بالإصدار 0.9.0 صالحة. جرى التحقق من الإصدار في
كل لغة بمعاملات حقيقية على الشبكة التجريبية. ولم يكن فيه بُناة لأي شيء استُحدث بعد
v3.2.4؛ وجاءت إضافات v3.2.5 مع [0.12.0](#whats-new-0120). وتعمل الشبكة الرئيسية
بالإصدار v3.2.7 من 12 نوفمبر 2026 (الارتفاع 4,164,600، مقترح الحوكمة 16؛ وقبله v3.2.6 منذ 4 نوفمبر عند الارتفاع 4,020,000؛ وقبله v3.2.5
منذ 29 أكتوبر عند الارتفاع 3,906,833)، وعملت بالإصدار v3.2.8 من 18 نوفمبر 2026 (الارتفاع 4,273,000، المقترح 17)، وبالإصدار v3.2.9 من 26 نوفمبر 2026 (الارتفاع 4,420,000، المقترح 18)، وعملت بالإصدار v3.2.10 من 9 ديسمبر 2026 (الارتفاع 4,653,500، المقترح 21)، وتعمل بالإصدار v3.3.0 منذ 22 ديسمبر 2026 (الارتفاع 4,881,500، المقترح 22)؛ وقد بُني 0.10.0 لـ v3.2.4 ولم تتغير صيغة التوقيع
حتى v3.2.7. وقد طبّقت الشبكة التجريبية v3.2.5 وv3.2.6 في 26 و27
أكتوبر 2026، وv3.2.7 في 6 نوفمبر وv3.2.8 في 12 نوفمبر وv3.2.9 في 20 نوفمبر وv3.2.10 في 24 نوفمبر وv3.3.0 في 8 ديسمبر (ليس في أي إصدار من SDK أدوات بناء لرسائل v3.2.7، وهي على الشبكة الرئيسية منذ 12 نوفمبر 2026). ما جاء به 0.10.0
(وكله ما زال في الإصدار الحالي):

| المجال | في 0.10.0 |
| --- | --- |
| طبقات الرهن (`x/stakingtier`) | الملحّنات `lockDelegation` (بفحوص السلسلة نفسها: مدة 3 أو 6 أو 12 شهرًا ومبلغ موجب صحيح) و`unlockEarly` و`claimBonus` و`updateParams`؛ وقراءات لمعاملات الوحدة وأقفال الحامل وصندوق المكافأة (`fetchStakingTierParams` و`fetchStakingLocks` و`fetchStakingTierPool`)؛ ورموز أخطاء الوحدة. وما تفعله الوحدة موصوف في [التفويض والحصص](/user-guide/staking-and-delegation) |
| nonce الموثِّق | تقرأ `fetchAuthNonce({ rest, address, pubkey })` التسلسل الذي يجب أن يوقّعه مفتاح مرتبط لاحقًا في `MsgExecuteEVM` / `MsgExecuteCosmos` من `/qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`، بدلًا من تتبّعه يدويًا. تقدّم الشبكتان المسار؛ أما وحدة `abstractaccount` نفسها فمطفأة على الشبكة الرئيسية (ومفعَّلة على شبكة الاختبار)، لذا يُرفض الإنفاق على الشبكة الرئيسية قبل فحص أي nonce |
| مفاتيح تبديل ميزات البروتوكول | تقرأ `fetchProtocolFeatures` و`isProtocolFeatureEnabled` أي قواعد إجماع تفرضها الشبكة، بالاسم، من `/qorechain/pqc/v1/protocol_features` (تقدّمه الشبكتان). والشبكة الأقدم من v3.2.4 لا تقدّم المسار؛ استخدم `isUpgradeApplied` هناك |
| `possessionProven` | تبيّن حالة PQC ما إذا سُجّل مفتاح الحساب بإثبات حيازة |
| `ibcTimeoutTimestamp(seconds)` | مهلة IBC مطلقة بالوحدة التي تأخذها `MsgTransfer` (نانوثانية Unix). مهل IBC أوقات مطلقة؛ وحزم IBC v2 تأخذ ثواني Unix مطلقة، وتُرفض القيمة النسبية هناك بعد اقتطاع الرسوم. لا توجد قناة IBC مفتوحة على الشبكة الرئيسية (جرى التحقق في 27 أكتوبر 2026) |
| ثابت الترقية والـ protos | ‏`CHAIN_UPGRADE_V3_2_4`؛ وتعريفات protobuf متزامنة مع السلسلة v3.2.4 (حقول جديدة في تسجيل مُصدِّق الجسر والعقدة الخفيفة واستعلامات الـ rollup) |
| `ensurePqcRegistered` | كانت تعدّ حالةً بلا مفتاح عام مطابقةً؛ وهي الآن تقرأ المفتاح عبر `rest` وتقارنه. وإذا لم يتوفر مصدر لقراءته، تُبلغ النتيجة `keyVerified: false` بدلًا من الادعاء بأن المفتاح للمستدعي |
| الرفض أثناء محاكاة الرسوم | الرفض الذي تعيده السلسلة نصًا فقط (مثل "no bonus to claim") يُسمّى الآن من أوصاف الأخطاء المسجَّلة في السلسلة في كل لغة: `decodeTxError` (TypeScript) و`SimulationRefusedError` (Python) و`tx.DecodeRefusalText` (Go) و`tx::decode_refusal_text` (Rust) و`TxError.decode` (Java) |

انتقل `@qorechain/react` و`create-qorechain-dapp` إلى 0.10.0 معه؛ وكلاهما
على 0.17.1 الآن.

## ما الذي أضافه الإصدار 0.9.0 {#whats-new-090}

كان الإصدار SDK 0.9.0 إصدار العميل للسلسلة **v3.2.2** و**v3.2.3** (طبّقتهما الشبكة
الرئيسية عند الارتفاعين 3,556,788 و3,662,051؛ وعملت الشبكة الرئيسية بالإصدار v3.2.4 من 23 أكتوبر 2026 (الارتفاع 3,742,566) وبالإصدار v3.2.5 من 29 أكتوبر وعملت بالإصدار v3.2.6 منذ 4 نوفمبر وبالإصدار v3.2.7 من 12 نوفمبر 2026، وعملت بالإصدار v3.2.8 من 18 نوفمبر، وبالإصدار v3.2.9 من 26 نوفمبر، وبالإصدار v3.2.10 من 9 ديسمبر، وتعمل بالإصدار v3.3.0 منذ 22 ديسمبر 2026، وتعمل الشبكة التجريبية بالإصدار v3.2.4 أو أحدث منذ 19 أكتوبر 2026).
لم تتغير صيغة التوقيع ولا العناوين ولا المنازل العشرية ولا الـ memo ولا الرسوم، لذا
فصيغة sign-bytes الهجينة v2 التي يوقّعها 0.8.1 وما بعده لا تزال الصيغة الصحيحة.
الجديد:

| المجال | في 0.9.0 (وما بعده) |
| --- | --- |
| `TxClient` الهجين (TypeScript) | مرّر زوج مفاتيح الحساب: `client.connectTx(signer, { pqcKeypair })` أو `TxClient.connect({ …, pqcKeypair, rest })`. عندئذٍ تُوقَّع كل معاملة توقيعًا هجينًا ويحاكي `fee: "auto"` المعاملة الهجينة نفسها؛ أما تسجيل المفتاح المجرّد فيبقى كلاسيكيًا (مسار التهيئة الأولية في السلسلة). تستخدمه `bankSend` وعملاء SDK الخاصون بـ rollup وmultilayer وcross-VM. وبدون زوج مفاتيح لا يتغير شيء |
| مفتاح PQC قابل للاسترداد | `derivePqcCanonical(address, mnemonic)` ومكافئاتها في كل لغة (انظر [التوقيع الهجين](/sdk/guides/quantum-safe#canonical-derivation)) |
| `ensurePqcRegistered` | تقرأ حالة المفتاح عبر REST أولًا (`rest`)، وترفض التسجيل عندما لا تستطيع التحديد، وترمي `PqcKeyMismatchError` عندما يحمل الحساب مفتاحًا مختلفًا بالفعل، وتعدّ رفض السلسلة بعبارة «مسجَّل بالفعل» نجاحًا. ابتداءً من السلسلة v3.2.3 توقّع **إثبات الحيازة** وترفقه بنفسها؛ وقبل v3.2.3 تترك الحقل فارغًا |
| نوافذ EVM المحدّدة النطاق | يقبل `openEvmWindowMsg` الوسيطين `nativeOnly` و`allowedTargets` (16 كحد أقصى، دون تكرار)؛ وتقرأ `fetchEvmWindow` كليهما (انظر [دليل EVM](/sdk/guides/evm#evm-window)) |
| موافقة EIP-7702 | `authorizeEvmDelegationMsg` و`clearEvmDelegationMsg` و`fetchEvmDelegationConsent` و`evmDelegationTupleNonce` و`classifyEvmDelegationRejection` |
| سلامة المفاتيح | ترفض بُناة التسجيل `classical_only` والمفتاح الفارغ ومفتاح ML-DSA-87 المنحلّ، وهي أمور ترفضها السلسلة ابتداءً من v3.2.3. تُصدَّر `signProofOfPossession` / `verifyProofOfPossession`؛ وترسل `migratePqcKeyHybrid` الرسالة `MsgMigratePQCKey` الموقَّعة توقيعًا هجينًا التي تحتاجها الحسابات ذات المفاتيح ابتداءً من v3.2.3 |
| ملخّص الحساب المجرَّد v2 | `evmAuthSignBytesV2` (يربط حدّ غاز الاستدعاء) و`resolveEvmAuthDigestVersion`. وحدة `abstractaccount` معطَّلة على الشبكة الرئيسية (ومفعَّلة على شبكة الاختبار)، لذا هذا للرجوع فقط على الشبكة الرئيسية |
| اكتشاف الترقية | `isUpgradeApplied` و`requireUpgradeApplied`: لا تُضبط الحقول الاختيارية الجديدة إلا بعد أن يُبلغ `applied_plan` عن الإصدار، لأن العقدة التي لم تطبّق إصدارًا ترفض المعاملة بأكملها عند ضبط أحد الحقول الجديدة لذلك الإصدار |
| فكّ ترميز الأخطاء | يحتفظ الفشل داخل كتلة بالـ codespace الخاص به (مثل `pqc` 231 لا `sdk_231`)؛ وتُفكَّك `rate_limited` ورموز التفويض؛ وتقرأ `decodeTxError` سجلَّ الخطأ المُطلَق أو رسالته |
| قواعد الإنفاق | تعمل `validateSpendingRules` داخل بُناة `MsgUpdateSpendingRules` وترفض قاعدة لا تقيّد شيئًا |
| إصلاحات | مسار حساب PQC هو المفرد `/qorechain/pqc/v1/account/{address}` في كل SDK (وفي `client.rest.getPqcAccount` و`isPqcRegistered` و`getPqcStatus` عند تمرير العميل المركَّب)؛ ويطابق `VERSION` المُصدَّر الحزمة؛ ويتوقف عميلا Go وRust اللذان ينشئهما الـ SDK عند انتهاء المهلة بدل التعليق؛ وتعتمد قوالب `create-qorechain-dapp` على الإصدار الذي تُشحن معه |

الاشتقاق القديم لـ PQC للمفاتيح الجديدة (`derivePqcLegacy`، `"bridge"`) مهجور:
فهو غير مرتبط بالحساب، لذا ستعطي عبارة استذكارية واحدة مفتاحًا واحدًا لكل
حساب. ترفضه أدوات التدوير المساعدة بوصفه المفتاح **الجديد**؛ أما الاسترداد من
مفتاح قديم قائم أو التدوير بعيدًا عنه فما زال يعمل.

## الإصدارات السابقة للإصدار 0.9.0 {#before-090}

إذا كنت على 0.8.x فهو لا يزال يوقّع الصيغة التي تتحقق منها الشبكتان ويعمل على
الشبكة الرئيسية والشبكة التجريبية قبل v3.3.0؛ ومن v3.3.0 ترفض الشبكتان التسجيل الأول لمفتاح لا يحمل
إثبات حيازة، لذا سجّل باستخدام 0.9.0 أو أحدث، أو باستخدام CLI. هذه هي الحدود التي أزالها 0.9.0،
وبعضها يكلّف رسومًا إن لم تعرفها:

| الإصدار السابق للإصدار 0.9.0 | الحل البديل |
| --- | --- |
| لا توجد بُناة لإثبات الحيازة ولا للنوافذ المحدّدة النطاق ولا لموافقة EIP-7702 | استخدم `qorechaind tx pqc register-key-v2 … --pqc-key <name>`، و`open-evm-window --native-only` / `--allowed-targets`، و`authorize-evm-delegation` / `clear-evm-delegation` (انظر [نافذة تفويض EVM](/getting-started/first-transaction#evm-window)، [تفويضات EIP-7702](/architecture/post-quantum-security#eip-7702)) |
| كانت `ensurePqcRegistered` دون `status` تبثّ التسجيل دون تحقق، وتُبلغ عن النجاح عندما يكون مفتاح مختلف مسجَّلًا | يُرفض التسجيل الثاني لحساب يحمل مفتاحًا بالفعل **بعد اقتطاع الرسوم**. اقرأ `GET /qorechain/pqc/v1/account/{address}` أولًا ومرّر `status: { registered: found }` |
| `client.rest.getPqcAccount` و`isPqcRegistered` و`getPqcStatus` | كانت تستدعي مسارًا بصيغة الجمع `/accounts/` أو مساحة الأسماء `qor_`، وهما لم تكن نقاط النهاية العامة تخدمهما حينها (HTTP 501، `-32601`). اقرأ مسار REST بصيغة المفرد أعلاه |
| كانت `TxClient` / `bankSend` وعملاء rollup وmultilayer وcross-VM توقّع توقيعًا كلاسيكيًا فقط | ترفض الشبكتان ذلك لأي حساب له مفتاح. أرسل عبر `signAndBroadcastHybrid` |
| فقدت المعاملات الفاشلة داخل الكتلة الـ codespace الخاص بها | اقرأ المعاملة من `GET /cosmos/tx/v1beta1/txs/{hash}` |
| كان الثابت المُصدَّر `VERSION` في 0.8.3 يُبلغ عن `0.8.0` | اقرأ الإصدار المثبَّت من `package.json` |
| ثبّت `create-qorechain-dapp` 0.8.0 الحزمتين `@qorechain/sdk` / `@qorechain/evm` على `^0.3.0` (علامة الإقحام caret على إصدار 0.x تبقى داخل 0.3) | شغّل `npm i @qorechain/sdk@latest` بعد التهيئة |
| كان `@qorechain/react` 0.8.x يترك حالة المفتاح المسجَّل غير قابلة للقراءة على نقاط النهاية العامة | استخدم `@qorechain/react` 0.9.0 أو أحدث |

:::caution إصلاحات أقدم
أصلح إصدار SDK **0.6.1** خللًا حرجًا على مستوى الإجماع: كان امتداد جسم المعاملة
`/qorechain.pqc.v1.PQCHybridSignature` يُسلسل بصيغة JSON
داخل `Any.value` **وترفضه السلسلة عند CheckTx**. المعاملات الهجينة (PQC +
كلاسيكية) المبنية بإصدار SDK ‏≤ 0.6.0 تُرفض على السلسلة. وقد أزال الإصدار **0.8.0**
مساعِدات الحساب القائمة على توقيعات المحافظ (انظر
[الحسابات وتوقيع PQC](/sdk/concepts/accounts-pqc#phantom)).
:::

## TypeScript

الحزمة الأساسية:

```bash
npm i @qorechain/sdk
```

تستهدف Node.js 20 فما فوق وتأتي مزوّدة بـ ESM وCommonJS وتعريفات الأنواع.
وتستورد أمثلة المعاملات الهجينة في هذه الوثائق أيضًا `StargateClient` من
`@cosmjs/stargate` (`npm i @cosmjs/stargate`).

### محوّل EVM

`@qorechain/evm` هو محوّل خفيف وآمن الأنواع فوق [viem](https://viem.sh).
تُعد viem **اعتمادية نظيرة (peer dependency)** — ثبّتها معه:

```bash
npm i @qorechain/evm viem
```

منشور على npm بالإصدار `0.17.1`. يصدّر سلسلتي viem ‏`qorechain` (معرّف السلسلة 9801) و`qorechainTestnet` (‏9800) ومساعدات [نافذة تفويض EVM](/sdk/guides/evm#evm-window).

### محوّل SVM

`@qorechain/svm` هو محوّل خفيف فوق
[`@solana/web3.js`](https://solana.com/docs/clients/javascript)، وهي
**اعتمادية نظيرة**:

```bash
npm i @qorechain/svm @solana/web3.js
```

منشور على npm بالإصدار `0.17.1`.

### عدّة React

`@qorechain/react` هي طبقة React الرسمية فوق `@qorechain/sdk` — مزوّد
(provider)، وخطافات (hooks)، ومكوّنا `ConnectButton` / `PqcStatusBadge`.
تُعد `react` (‏>=18) اعتمادية نظيرة:

```bash
npm i @qorechain/react
```

منشورة على npm بالإصدار `0.17.1`؛ وتعتمد على `@qorechain/sdk` ‏`^0.17.1`. انظر [دليل عدّة React](/sdk/guides/react).

### أداة التهيئة (Scaffolder)

تقوم `create-qorechain-dapp` (على npm، الإصدار `0.17.1`) بتهيئة تطبيق dApp جاهز للتشغيل:

```bash
npm create qorechain-dapp@latest my-dapp
```

تعتمد ملفات `package.json` المُولَّدة على إصدار SDK الذي تُشحن معه أداة التهيئة
(`@qorechain/sdk` ‏`^0.17.1`؛ وتستخدم قوالب EVM الحزمة `@qorechain/evm` ‏`^0.17.1`). غيّر الإصدار 0.13.1 القوالب فقط وتحمل الإصدارات اللاحقة تلك الإصلاحات؛ راجع [أدوات التوليد وCLI](/developer-tools/scaffolders-and-cli#template-fixes-0131). وفيها أيضًا قوالب `foundry` و`hardhat` و`viem-wagmi` و`cosmwasm` لأعمال العقود.
كتب الإصدار 0.8.0 من أداة التهيئة نطاقات `^0.3.0`، وهي على إصدار 0.x تبقى
داخل 0.3 ولا تستطيع التوقيع للشبكات الحيّة؛ فإذا هيّأت بالإصدار 0.8.0 فشغّل
`npm i @qorechain/sdk@latest`. انظر [مرجع CLI](/sdk/reference/cli).

## Python

```bash
pip install qorechain-sdk
```

تتطلب Python 3.10 فما فوق. تأتي الحزمة مزوّدة بتلميحات الأنواع وعلامة `py.typed`.

> تُثبَّت التوزيعة باسم `qorechain-sdk` (منشورة على PyPI بالإصدار `0.17.1`)
> لكنها **تُستورد باسم `qorsdk`**:
>
> ```python
> import qorsdk
> ```

## Go

```bash
go get github.com/qorechain/qorechain-sdk/packages/go/...
```

تتطلب Go 1.23 فما فوق. استورد الحزم الفرعية التي تحتاجها، على سبيل المثال:

```go
import (
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/client"
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/accounts"
)
```

منشورة كوحدة Go مستقلة بذاتها (الوسم `packages/go/v0.17.1`). ثبّت الإصدار
صراحةً: `go get github.com/qorechain/qorechain-sdk/packages/go@v0.17.1`.

## Rust

```bash
cargo add qorechain-sdk
```

أو، لتتبّع رأس المستودع (repository head):

```toml
[dependencies]
qorechain-sdk = { git = "https://github.com/qorechain/qorechain-sdk" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

تتطلب Rust 1.74 فما فوق. عملاء القراءة غير متزامنين (Tokio). تُستورد الحزمة (crate) باسم
`qorechain`‏ (`use qorechain;`).

> منشورة على crates.io باسم `qorechain-sdk` (0.17.1)؛ يقوم الأمر `cargo add qorechain-sdk`
> بتثبيت أحدث إصدار.

## Java

Maven‏ (`pom.xml`):

```xml
<dependency>
  <groupId>io.github.qorechain</groupId>
  <artifactId>qorechain-sdk</artifactId>
  <version>0.16.1</version>
</dependency>
```

أو Gradle:

```groovy
implementation 'io.github.qorechain:qorechain-sdk:0.16.1'
```

> منشورة على Maven Central باسم `io.github.qorechain:qorechain-sdk` (0.16.1 هو الإصدار الحالي؛ ويأتي 0.16.2 و0.17.0 و0.17.1 بعد 1 يناير 2027). ويحتاج JDK 17 أو أحدث. لا يحتوي Central على إصدار
> 0.8.0 أو 0.8.1، لذا استخدم على الشبكات الحيّة 0.8.2 أو أحدث. وكان 0.9.1 إصدارًا
> خاصًا بـ Java فقط نقل Bouncy Castle من 1.80 إلى 1.85 دون تغيير في واجهة API.

## الحزم ذات الصلة {#related-packages}

| الحزمة | الغرض | الإصدار |
| --- | --- | --- |
| `@qorechain/wallet-adapter` | مساعِدات من جانب المحفظة: إنشاء المحافظ (`generateQoreWallet`)، والتوقيع الهجين بـ `eth_secp256k1` (`signHybridEth`، `QoreChainSigner`)، وتسجيل شبكة MetaMask (`addQoreEvmToWallet`)، وبُناة رسائل المصادِقين ونافذة EVM (نطاق نافذة EVM مطلوب منذ 0.6.2)، وملخّص v2 للحساب المجرَّد. ومنذ 0.6.2 تبني `registerPqcKeyMsg` تسجيل المفتاح مع إثبات حيازته. الاعتماديات النظيرة: `@cosmjs/proto-signing` و`@cosmjs/stargate` ‏`^0.32` (يستخدم SDK الإصدار 0.39 من cosmjs، لذا يؤدي تثبيت الاثنين في مشروع واحد إلى أن يُبلغ npm عن تعارض في الاعتماديات النظيرة، `ERESOLVE`؛ أبقِهما في مشروعين منفصلين أو مرّر `--legacy-peer-deps`) | 0.6.4 |
| `@qorechain/chain-bridge` | عامل (worker) من جانب الخادم للأنظمة الخلفية: يشتق مفتاح PQC، ويوقّع هجينًا ويبثّ (`sendTokens` و`registerPqc` وغيرهما). مرّر `cosmosRest`: فمعه يحمل التسجيل إثبات الحيازة متى طبّقت الشبكة v3.2.3 (تشترطه الشبكتان لكل تسجيل جديد من v3.3.0)، ويُفحص أي رفض يبدو متعلقًا بـ PQC مقابل السلسلة قبل أي إعادة تسجيل (يثير مفتاح مسجَّل مختلف الخطأ `pqc_key_mismatch` بدلًا من دفع رسوم تسجيل ثانٍ) | 0.2.5 |
| `@qorechain/pqc` | بدائيات ML-DSA / ML-KEM / SHAKE-256 المطابقة للمعايير فقط و`hybridSignBytes` (انظر [التوقيع ما بعد الكمّي](/developer-guide/post-quantum-signing))؛ وهي متاحة أيضًا على PyPI وcrates.io وMaven Central ووكيل Go (Go `v0.2.6`)؛ وMaven Central بالإصدار 0.2.5 | 0.2.6 |
| `@qorechain/handles` | حلّ `@handle` الموثَّق (`HandleClient`): أنت تقدّم المفتاح العام للسجل ومخزن التثبيت، وتثبّت العنوان بعد أن يراه المستخدم؛ ولا تثبّت الحزمة شيئًا من تلقاء نفسها. انظر [جسر السلسلة والـ handles](/developer-tools/chain-bridge#handles) | 0.1.0 |
| `@qorechain/connect` | **مهجورة على npm ولم تعد تُصان؛ لا تستخدمها في أي عمل جديد. استخدم [`@qorechain/wallet-adapter`](/developer-tools/wallet-adapter) بدلًا منها (بدائل الاتصال بـ QoreX في [نظرة عامة على أدوات المطورين](/developer-tools/overview#group-connect)).** موصِّل واحد لمحافظ EVM وCosmos وSVM، مبني على محوّل المحفظة (نطاق اعتماديته النظيرة هو `@qorechain/wallet-adapter` ‏`^0.2.1`، الذي لا يشمل 0.6.x). وهو لا يفتح [نافذة تفويض EVM](/sdk/guides/evm#evm-window)، لذا يُرفض أي إرسال EVM عبره إلى أن يكون للحساب مفتاح مسجّل ونافذة مفتوحة | 0.2.1 |
| `@qorechain/rdk` | عميل Rollup Development Kit (انظر [Rollups](/rollups/why)). ابتداءً من 0.7.0 يعتمد على `@qorechain/sdk` ‏`^0.10.0` و`@qorechain/evm` ‏`^0.8.0` (جرى التحقق على npm في 4 نوفمبر 2026). وعلامة caret على إصدار 0.x تبقى داخل ذلك الإصدار الفرعي، لذا يحصل التطبيق الذي يستخدم SDK 0.17.1 على نسخة SDK 0.10.x ثانية متداخلة من أجل العدّة؛ أبقِ الاثنتين منفصلتين (لا تمرّر عميلًا من نسخة إلى أخرى) إلى أن ينتقل إصدار من العدّة إلى SDK حالي. يوقّع هجينًا فقط عندما تمرّر `pqcKeypair`؛ وتعمل القراءات بدونه. وهو منشور أيضًا باسم `qorechain-rdk` على PyPI وcrates.io وMaven Central، وكوحدة Go (ثبّت `@v0.10.0`)؛ ومنذ 0.8.0 توقّع هذه العملاء الأربعة توقيعًا هجينًا أيضًا (كانت الإصدارات السابقة توقّع توقيعًا كلاسيكيًا فقط؛ ويحتاج Java إلى Java 21؛ ويبقى Java على Maven Central عند 0.9.1 حتى أوائل يناير). انظر [RDK 0.8.0: التغييرات والحدود](/rollups/deploying-a-rollup#rdk-050-limits) و[RDK 0.10.0 وv3.3.0](/rollups/rdk-v330) | 0.10.0 |
| `@qorechain/rdk-cli` | واجهة CLI للمشغّلين `qorollup` الخاصة بـ RDK. منذ 0.7.1 توقّع أوامر معاملاتها (`create` و`pause` و`resume` و`stop` و`withdraw`) توقيعًا هجينًا (كان 0.7.0 وما قبله يوقّع توقيعًا كلاسيكيًا فقط وترفضه الشبكتان)؛ وعند تثبيتها من npm تعمل ويطبع `--version` الإصدار المثبَّت (كان 0.6.1 وما قبله لا يطبع شيئًا) | 0.10.0 |
| `@qorechain/qoreseal` | QoreSeal: تشفير حمولة إلى مفاتيح ML-KEM-1024 التي تنشرها الحسابات في سجل KEM (يسجّل SDK 0.12.0 وما بعده المفاتيح ويقرؤها؛ ويتولى QoreSeal التشفير). متاحة أيضًا على PyPI (`qorechain-qoreseal`؛ عجلات macOS وLinux وWindows) وcrates.io وMaven Central (0.2.1؛ `io.github.qorechain:qoreseal` و`qoreseal-android`؛ ويحتاج مستهلكو Kotlin إلى Kotlin 2.3 أو أحدث) ووكيل وحدات Go (`github.com/qorechain/qoreseal/go`، ‏Go `v0.2.2`) وكحزمة Swift. انظر [QoreSeal](/developer-tools/qoreseal) | 0.2.2 |
| `@qorechain/asset-kit` | Asset Kit: أدوات لرموز الأصول الواقعية ذات الأذونات على محرك EVM، مع عملاء بلغات TypeScript وPython وJava وGo وعقود Solidity (`forge install qorechain/qorechain-asset-kit@v0.1.0`). ترخيص Apache-2.0، عدا سكربتات واختبارات ERC-3643 (GPL-3.0-or-later). الوحدات الأصلية التي يصفها مقترح، وليست مبنية. وهي أيضًا `qorechain-asset-kit` على PyPI و`io.github.qorechain:asset-kit` على Maven Central. انظر [Asset Kit](/developer-tools/asset-kit) | 0.1.0 |
| `@qorechain/qoresign` | QoreSign: توقيع المحافظ والواجهات الخلفية، و`inspectTransaction` لفحص طبقة ما بعد الكمّي في معاملة مثبَّتة. متاحة أيضًا على PyPI وcrates.io وMaven Central (بالإصدار 0.3.1 هناك). انظر [QoreSign](/qoresign/overview) | 0.3.2 |
| `create-qorechain-rollup` | أداة تهيئة بدايات الـ rollup؛ تعتمد قوالبها على `@qorechain/rdk` ‏`^0.10.0` وتوقّع هجينًا حين تستطيع استخلاص مفتاحك ما بعد الكمّي من `QORE_MNEMONIC` أو `QORE_PQC_SEED_HEX` | 0.10.0 |

## التالي

تابع إلى [البدء السريع](/sdk/quickstart) للاتصال وقراءة الحالة على السلسلة.
