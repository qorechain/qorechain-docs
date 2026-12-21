---
slug: /developer-guide/svm-v330
title: "SVM في v3.3.0: أدوات Solana و Anchor والاتجاهات عبر الأنوية الافتراضية"
sidebar_label: SVM في v3.3.0
sidebar_position: 12
---

# SVM في v3.3.0: أدوات Solana و Anchor والاتجاهات عبر الأنوية الافتراضية

يحمل الإصدار <strong>v3.3.0</strong> مسار SVM (المسار الذي يشغّل برامج Solana) وجميع الاتجاهات عبر الأنوية الافتراضية بين EVM وSVM وQoreChain Native. تبيّن هذه الصفحة ما الذي يغيّره v3.3.0 للمطوّر الذي يستخدم أدوات Solana، وأي الأجزاء يمكنك استخدامها اليوم، وأيها غير مفتوح على الشبكة الرئيسية.

ولا تكرر الصفحة الدليل خطوةً بخطوة. لإثبات المفتاح وأوامر النافذة والنشر والاستدعاء، اقرأ [SVM على شبكة الاختبار (v3.2.9)](/developer-guide/svm-testnet-v329). وتضيف هذه الصفحة حقائق v3.3.0، والرسم المطبَّق الآن، وما اختُبر في 21 ديسمبر 2026، وخريطة من Solana إلى EVM وNative.

## أين هو يعمل {#status}

| الشبكة | حالة مسار SVM |
| ------- | --------------------- |
| شبكة الاختبار `qorechain-diana` (v3.3.0) | <strong>يعمل الآن.</strong> أعاد `GET /qorechain/svm/v1/params` القيمتين `enabled: true` و`deploy_mode: PERMISSIONLESS` في 21 ديسمبر 2026 |
| الشبكة الرئيسية `qorechain-vladi` | <strong>مغلق.</strong> أعاد الاستعلام نفسه `enabled: false` في 21 ديسمبر 2026، قبل الترقية. المسار مدمج في v3.3.0 و<strong>يبدأ مغلقًا على الشبكة الرئيسية عند الترقية</strong>. ويُفتح على الشبكة الرئيسية خطوةً خطوة عبر الحوكمة، بتصويتات منفصلة. ولم يُحدَّد تاريخ |

كل ما يمكنك تشغيله أدناه يُشغَّل على شبكة الاختبار. لا تخطط لإطلاق على الشبكة الرئيسية حول SVM إلى أن يفتحه تصويت حوكمة، واقرأ المعلمات الحية أولًا:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

في الإجابة الأولى (شبكة الاختبار، 21 ديسمبر 2026) كانت `enabled` تساوي `true`، و`deploy_mode` تساوي `PERMISSIONLESS`، و`max_cpi` تساوي `4`، و`max_program_size` و`max_account_data_size` كلتاهما `10485760` (10 MiB)، و`compute_budget_max` تساوي `1400000`. وفي الثانية (الشبكة الرئيسية) كانت `enabled` تساوي `false`.

## ما الذي يغيّره v3.3.0 لمطوّري SVM {#changes}

* <strong>توقيع Solana واحد يكلّف 0.05 QOR.</strong> المعاملة الحاملة لتوقيع Solana واحد مسعَّرة بـ 500,000 غاز، أي 0.05 QOR بالحد الأدنى لسعر الغاز في السلسلة وهو 0.1 uqor للغاز. أعادت `getFeeForMessage` القيمة 50,000,000 lamports لتحويل بتوقيع واحد في 21 ديسمبر 2026. وفي QoreChain يساوي 1 "SOL" على الشاشة 1 QOR. وقبل v3.3.0 كان هذا الرسم 0.045 QOR.
* <strong>الاتجاهات عبر الأنوية الافتراضية مفعّلة.</strong> على شبكة الاختبار، يستطيع عقد QoreChain Native استدعاء برنامج SVM، ويستطيع برنامج SVM استدعاء EVM أو عقد Native (إذا أدرجته الحوكمة فقط)، ويستطيع جسر EVM الاستدعاء من جديد نحو المستدعي. انظر [الاتجاهات عبر الأنوية الافتراضية](#crossvm).
* <strong>توجد حدود على تدفقات قيمة SVM.</strong> معلماتها موجودة على شبكة الاختبار ومضبوطة على `0`، أي مطفأة. انظر [الأوصياء والحدود](#guardians).
* <strong>سياسة النشر.</strong> لمسار شبكة الاختبار وضع نشر. وهو `PERMISSIONLESS` هناك (يستطيع أي أحد النشر). وعلى الشبكة الرئيسية يُفتح المسار بالوضع الذي تضبطه الحوكمة في تصويت الفتح.
* <strong>أقصى عمق لاستدعاءات البرامج (CPI): 4.</strong> المعلمة الحية `max_cpi` تساوي 4 على الشبكتين.

## ربط أدوات Solana {#connect}

نقطة SVM هي `https://svm-testnet.qore.host`. وجّه سطر أوامر Solana إليها:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

استخدم ملف إعداد منفصلًا (`solana -C <file>`) إن كنت تعمل أيضًا على Solana نفسها، حتى تبقى إعداداتك المعتادة دون مساس.

### الدوال المختبرة {#methods}

أُرسلت هذه الاستدعاءات إلى `https://svm-testnet.qore.host` في 21 ديسمبر 2026 وأعادت إجابة عادية:

| الدالة | الإجابة المرئية |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`، مع معرّف السلسلة `qorechain-diana` وتجزئة التكوين الأولي |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | ارتفاع السلسلة (12,210,197 عند الاستدعاء الأول). الفتحة الواحدة كتلة واحدة |
| `getEpochInfo` | `slotsInEpoch` يساوي 432,000 |
| `getLatestBlockhash` | blockhash بصيغة base58 و`lastValidBlockHeight` أمامه بـ 150 كتلة |
| `getBalance` | بوحدات lamports؛ وكان لبرنامج System القيمة 1 |
| `getAccountInfo` (base64) | حساب برنامج System، و`executable` تساوي true |
| `getMinimumBalanceForRentExemption` | 8,017,920 lamports لـ 1,024 بايت |
| `getRecentPrioritizationFees` | إدخال واحد برسم 0 |
| `getFeeForMessage` | 50,000,000 lamports لتحويل بتوقيع واحد |
| `simulateTransaction` | الرسم الحقيقي والسجلات والوحدات المستهلكة، مع برنامج Anchor وكذلك مع برنامج System |
| `getTransaction` | `null` لتوقيع لا تعرفه السلسلة |
| دالة غير معروفة | الخطأ `-32601`، `method not found` |

وعمل سطر أوامر Solana أيضًا عبر `solana program show` و`solana program show --buffers` و`solana program dump` و`solana balance`. قائمة الدوال كاملة في [JSON-RPC المتوافق مع Solana](/api-reference/json-rpc-solana-compatible). ولم تُختبر في هذه الجولة الدوال غير المدرجة في الجدول أعلاه. ولا تدّعي الصفحة توافقًا أكثر مما في الجدول.

### إرسال معاملة {#send}

<strong>تمرّر النقطة العامة معاملات Solana</strong>: تُقبل `sendTransaction` على `https://svm-testnet.qore.host` متى كان لمفتاح التوقيع نافذة مفتوحة (انظر أدناه). في 21 ديسمبر 2026 أرسل مشغّل النقطة تحويلات اختبارية عبرها بسطر أوامر Solana، واكتملت نهائيتها مع المعاملة الحاملة `MsgSolanaTransaction` بالرمز 0 (مثلًا توقيع Solana `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`، الفتحة 12,240,642). وقبل ذلك في اليوم نفسه لم يكن لإحدى العقدتين خلف النقطة مفتاح مُمرِّر وأجابت بـ `-32603` (`this node relays no Solana transactions`)؛ وقد أُصلح ذلك، وإن رأيت هذه الإجابة فأعد إرسال الطلب. ويمكنك أيضًا التمرير من سطر الأوامر أو تشغيل بوابتك الخاصة، كما هو موضح في [الإرسال دون البوابة العامة](/developer-guide/svm-testnet-v329#relay).

ما يحتاجه مسار المُمرِّر عبر سطر الأوامر، كما قيس في 21 ديسمبر 2026:

* غاز الحامل: حمل `--gas 500000 --fees 50000uqor` تحويلًا بتوقيع واحد (استُخدم 399,312 غاز). ونفد الغاز مع `--gas 400000`.
* الحامل الذي يحتاج إلى أكثر من 500,000 غاز، مثل تعليمة النشر لبرنامج، يحتاج إلى أن توقّع معاملة Solana رسمًا أعلى، لأن الحامل لا يستطيع أن يكلّف أكثر مما وقّعته معاملة Solana. وقد فعل ذلك `solana program deploy ... --with-compute-unit-price 30000000000`. واستخدم حامله 1,054,047 غاز. ويذكر خطأ البوابة السعر الدقيق الواجب ضبطه، انظر [الرسوم](/developer-guide/svm-testnet-v329#fees).

### نافذة التفويض وإثبات المفتاح {#window}

لا يعمل مفتاح Solana نيابةً عن حسابك في QoreChain إلا داخل نافذة تفتحها بمفتاحك ما بعد الكمومي. لا يغيّر v3.3.0 أيًّا من قواعد النافذة في v3.2.9: الكتل من 1 إلى 17,280، والمعاملات من 1 إلى 1,000، وحد قيمة، وما يصل إلى 16 برنامجًا مدرجًا، وإثبات مفتاح يوقّعه مفتاح Solana بنفسه. نص الإثبات والأوامر في [SVM على شبكة الاختبار](/developer-guide/svm-testnet-v329#step-proof).

ما شوهد في 21 ديسمبر 2026:

* فتح `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` متبوعًا بـ `tx pqc cosign` نافذة (المعاملة `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`، الارتفاع 12,210,249). وقُرئت النافذة بـ `live` تساوي `true` و`key_proven` تساوي `true` و`max_txs` تساوي 10 و`max_value` تساوي 10,000,000 (uqor).
* نجح فتح نافذة ثانية للمفتاح نفسه، وقرأ الأمر nonce التالي بنفسه (كانت `key_proof_nonce` تساوي `1` بعد النافذة الأولى). والنافذة الجديدة تحل محل القديمة.
* تحتسب النافذة رسم كل معاملة مقبولة. فنشر نحو 130 معاملة كتابة بـ 0.05 QOR لكل منها استنفد نافذة بـ 10 QOR في نشر واحد، لذا خطّط للقيمة اللازمة للكتابات والإيجار والتحويلات.
* تحتاج النافذة إلى مفتاح ما بعد كمومي مسجَّل. انظر [تسجيل المفتاح](/developer-guide/key-registration).

للاستخدام من محفظة: <strong>لم تُختبر Phantom ولا محافظ Wallet Standard الأخرى في هذه الجولة.</strong> توقّع محفظتك معاملة Ed25519 كأي معاملة Solana، لكن يجب أن تكون للمفتاح نافذة مفتوحة أولًا.

## نشر برنامج Anchor {#anchor}

سلسلة الأدوات المستخدمة في 21 ديسمبر 2026: `solana-cli` 4.0.2 و`anchor-cli` 1.2.2 و`cargo-build-sbf` 4.0.0 (platform tools v1.53) و`rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

أنتج `anchor build` الملف `target/deploy/hello.so` بحجم 127,816 بايت. ومعرّف البرنامج هو الوارد في `declare_id!` وفي `target/deploy/hello-keypair.json`.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

سبب هذه الأعلام: `--skip-feature-verify` لأن الأداة تفحص خلاف ذلك ملف ELF مقابل مجموعة ميزات Solana نفسها، و`--use-rpc` ليستعلم التأكيد عبر HTTP، و`--with-compute-unit-price` لتعليمة النشر الكبيرة (انظر أعلاه). ومفتاح النشر مفتاح Solana عادي موّلته من النافذة، كما في الدليل خطوةً بخطوة.

ما حدث على شبكة الاختبار (21 ديسمبر 2026)، بحساب للتجربة:

| البند | القيمة |
| ---- | ----- |
| معرّف البرنامج | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| الحجم | 127,816 بايت، قُرئ مطابقًا بـ `solana program dump` |
| تكلفة الكتابة | 0.05 QOR لكل معاملة كتابة؛ واستغرقت المخزن المؤقت نحو 130 كتابة |
| الإيجار المحتجز لبيانات البرنامج | 0.89080344 QOR (يُسترد عند إغلاق البرنامج) |
| معاملة النشر (الحامل) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`، الارتفاع 12,211,146، الرمز 0، 1,054,047 غاز |
| توقيع Solana للنشر | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`، `Last Deployed In Slot: 12211146`، `Data Length: 127816` |

ملاحظات من هذا التشغيل:

* <strong>حين أجريت هذا التشغيل لم تكن النقطة العامة تمرّر بعد</strong> (وهي تمرّر منذ وقت لاحق من 21 ديسمبر 2026)، لذا مرّت كل كتابة عبر بوابة محلية صغيرة سلّمت كل معاملة موقَّعة إلى مُمرِّر سطر الأوامر (`tx svm solana-tx`، ثم `tx pqc cosign`). وهذا إعداد اختبار من عندي، وليس ميزة منتج. أما الإعداد العادي فيشغّل بوابة بمفتاح مُمرِّر، انظر الرابط أعلاه.
* <strong>قد تُرفض الكتابات حين ترسلها بسرعة.</strong> فشلت 37 من نحو 130 كتابة مرة واحدة في تشغيلي، وطبعت `solana` عبارة بذرة المخزن المؤقت لاستئناف العمل بـ `--buffer`. وبعد استعادة مفتاح المخزن المؤقت واستئناف العمل مرّ النشر. اكتب المخزن المؤقت أولًا، وافحصه، ثم انشر منه، كما يقول الدليل خطوةً بخطوة.
* <strong>لم يُشغَّل `anchor deploy` نفسه في هذه الجولة.</strong> نُشر البرنامج بـ `solana program deploy`، وهو ما يستدعيه `anchor deploy`. اعتبر `anchor deploy` غير مختبر هنا.
* <strong>استدعاء البرنامج:</strong> شغّلت محاكاة تعليمة `initialize` في القالب بلا حساباتها البرنامج وأعادت خطأ Anchor `AccountNotEnoughKeys` (3005)، بعد 1,920 وحدة حوسبة. وهذا يبيّن أن البرنامج حُمّل ونُفّذ. أما استدعاء ناجح لتعليمة بالحسابات الصحيحة فلم يُجرَ في هذه الجولة.

## الاتجاهات عبر الأنوية الافتراضية {#crossvm}

تعمل الاستدعاءات عبر الأنوية الافتراضية في معاملة واحدة. وإذا فشلت أي مرحلة، يُلغى كل ما في تلك المعاملة. أما الطابور (`async`) فمسار منفصل، انظر [مرجع الاستدعاءات عبر الأنوية الافتراضية](/developer-guide/cross-vm-reference). حد الرسالة 65,536 بايت وتنتهي مهلة الاستدعاء المصطف بعد 100 كتلة. والاستدعاءات غير مفتوحة لكل عقد: فقائمة سماح الحوكمة `bridge_allowed_targets` هي التي تقرر أي العقود والبرامج يستطيع جسر EVM بلوغها.

قُرئ على شبكة الاختبار في 21 ديسمبر 2026:

* `GET /qorechain/crossvm/v1/params`: `enabled` تساوي `true`، وثمانية إدخالات `cosmwasm:` و`svm:11111111111111111111111111111111` (برنامج System) في `bridge_allowed_targets`، و<strong>`svm_outbound_programs` فارغة</strong>.
* لم تحتوِ قائمة قاطع الدائرة إلا على `/cosmwasm.wasm.v1.MsgStoreCode`، فلم تكن `MsgCrossVMCall` و`MsgExecuteProgram` و`MsgSolanaTransaction` موقوفة.
* كان precompile جسر EVM `0x0901` في قائمة الـ precompile النشطة. وكانت `0x0A01` و`0x0A02` و`0x0C01` نشطة أيضًا.
* جميع مفاتيح البروتوكول عبر الأنوية الافتراضية في v3.3.0 قُرئت مفعّلة، بما فيها مفتاح رد النداء والمفتاح الذي يتيح لبرنامج SVM دفع قيمة من سلطته الخاصة.

| الاتجاه | شبكة الاختبار (v3.3.0) | الشبكة الرئيسية عند الترقية |
| --------- | ---------------- | ---------------------- |
| حساب EVM أو عقد إلى SVM، عبر `0x0901` | متاح للبرامج المدرجة في قائمة السماح؛ ويحتاج حساب بلا شيفرة إلى نافذة EVM ونافذة SVM بميزانية جسر | مغلق: لا يوجد precompile ثابت نشط عند الترقية، وقائمة السماح فارغة ومسار SVM مغلق |
| عقد EVM إلى SVM مع رد نداء، `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | الدالة موجودة في v3.3.0، و`targetVM` تساوي 1 (QoreChain Native) أو 2 (SVM). <strong>لم تُستدعَ في هذه الجولة</strong> | تأتي الدالة عند الترقية، لكن الوصول إليها عبر `0x0901` وهو مغلق، فلا يمكن استخدامها على الشبكة الرئيسية بعد |
| حساب Native (عنوان من 20 بايت) إلى SVM، `MsgCrossVMCall` | متاح، بوصفه رسالة الحساب نفسه | مغلق (`MsgCrossVMCall` موقوفة، ومسار SVM مغلق) |
| عقد QoreChain Native إلى SVM | متاح؛ يوقّع العقد على جانب SVM بعنوان مشتق له | مغلق مع مسار SVM |
| برنامج SVM إلى EVM أو QoreChain Native | فقط للبرامج التي تدرجها الحوكمة في `svm_outbound_programs`؛ <strong>لم يُدرَج أي برنامج في 21 ديسمبر 2026</strong>، فلا يستطيع أي برنامج | مغلق |

كيف يجري الاستدعاء من برنامج SVM: يستدعي البرنامج البرنامج الأصلي `QoreXVM111111111111111111111111111111111111` عبر CPI. وحسابه الوحيد هو PDA يوقّع له البرنامج المستدعي. ولا يُقبل هناك موقِّع محفظة أبدًا. وبحد أقصى 4 استدعاءات من هذا النوع لكل تعليمة. ولا يُعاد رد الهدف إلى البرنامج، بل يظهر في الأحداث. هذا الاتجاه <strong>لم يُشغَّل</strong> في هذه الجولة، لأنه لا يوجد برنامج مدرج.

تجربة جرت في 21 ديسمبر 2026: وصلت `MsgCrossVMCall` من حسابي إلى برنامج Memo (`qorechaind tx crossvm call svm <program> --payload <hex>`) إلى محرك SVM ورفض البرنامج حمولتي (`svm error 15: invalid instruction data`، المعاملة `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`، الارتفاع 12,211,181). حمولة الاستدعاء عبر الأنوية الافتراضية إلى برنامج SVM هي ترميز التعليمة عبر الأنوية الافتراضية (حسابات مع علامات الموقِّع والقابل للكتابة، ثم بيانات التعليمة)، وأنا أرسلت نصًا خامًا. ونجح في 23 نوفمبر 2026 استدعاء بترميز صحيح إلى برنامج Memo (انظر [قابلية التشغيل البيني عبر الأنوية الافتراضية](/developer-guide/cross-vm-interoperability#who-can-call-what)). ولم أكرره في هذه الجولة.

## الأوصياء والحدود {#guardians}

* <strong>يستطيع الأوصياء إيقاف تدفق. ولا تستطيع إعادة فتحه إلا الحوكمة.</strong> التدفق الموقوف إدخال في قاطع الدائرة. وعلى شبكة الاختبار كان في القائمة إدخال واحد في 21 ديسمبر 2026 (رفع العقود)، فلم يكن أي تدفق SVM أو عبر الأنوية الافتراضية موقوفًا. ولم يُختبر إيقاف وصي في هذه الجولة.
* <strong>توجد حدود على تدفقات قيمة SVM وهي مطفأة على شبكة الاختبار.</strong> المعلمات `max_tx_gross_debit_uqor` و`max_signer_window_debit_uqor` و`signer_window_blocks` و`max_chain_custody_outflow_uqor` و`custody_outflow_window_blocks` و`svm_window_max_value_cap_uqor` و`max_account_outflow_share_bps` كلها قُرئت `0` على شبكة الاختبار في 21 ديسمبر 2026. و`0` تعني أن الحد مطفأ. وأي قيمة فوق 0 تشغّله. وعلى الشبكة الرئيسية المسار مغلق، وتضبط الحوكمة هذه الحدود حين تفتح المسار.
* معلمات الحضانة `max_custody_uqor` و`max_custody_hard_uqor` و`max_account_excess_uqor` لها قيم غير صفرية على شبكة الاختبار؛ فاقرأ القيم الحية قبل أن تعتمد عليها.

## الحالة على الشبكة الرئيسية {#mainnet}

* مسار SVM: <strong>مغلق</strong> (`enabled: false`). وهو جزء من v3.3.0 ويبدأ مغلقًا عند الترقية. ويُفتح خطوةً خطوة عبر الحوكمة، بتصويتات منفصلة. وإلى ذلك الحين تُرفض `sendTransaction` وعمليات النشر وكل اتجاه SVM في الاستدعاءات عبر الأنوية الافتراضية.
* الاستدعاءات عبر الأنوية الافتراضية إلى SVM: مغلقة مع المسار.
* تأتي `executeCrossVMCallWithCallback` عند الترقية؛ أما precompile الجسر الذي تمر عبره فغير نشط على الشبكة الرئيسية عند الترقية.
* لا شيء آخر يتغير: الأرصدة والعناوين والوحدة (`uqor`، 6 خانات عشرية) ومعرّف السلسلة تبقى كما هي.

## ما لم يُختبر في هذه الجولة {#not-tested}

* Phantom ومحافظ Wallet Standard الأخرى.
* `anchor deploy` (نُشر البرنامج بـ `solana program deploy`).
* استدعاء ناجح لتعليمة من برنامج Anchor المنشور.
* `executeCrossVMCallWithCallback` و EVM إلى SVM عبر `0x0901` تحت v3.3.0.
* SVM إلى EVM و SVM إلى QoreChain Native (لا يوجد برنامج مدرج).
* إيقاف وصي وحد فوق 0.

## انظر أيضًا {#see-also}

* [SVM على شبكة الاختبار (v3.2.9)](/developer-guide/svm-testnet-v329): الشرح الكامل وإثبات المفتاح والنافذة والأخطاء.
* [مسار SVM (v3.2.8)](/developer-guide/svm-lane-v328): حالة المسار والإيجار وحدود الحضانة.
* [قابلية التشغيل البيني عبر الأنوية الافتراضية](/developer-guide/cross-vm-interoperability) و[مرجع الاستدعاءات عبر الأنوية الافتراضية](/developer-guide/cross-vm-reference).
* [الترقية إلى v3.3.0](/developer-guide/upgrade-v330).
* [التوقيع ما بعد الكمومي](/developer-guide/post-quantum-signing) و[تسجيل المفتاح](/developer-guide/key-registration).
