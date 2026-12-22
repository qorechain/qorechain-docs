---
slug: /developer-guide/svm-development
title: تطوير SVM
sidebar_label: تطوير SVM
sidebar_position: 4
---

# تطوير SVM

تتضمن QoreChain بيئة تنفيذ **Solana Virtual Machine (SVM)**، تتيح للمطورين نشر وتنفيذ برامج SBF/BPF باستخدام أدوات Solana المألوفة. توفّر وحدة SVM واجهة JSON-RPC متوافقة مع Solana على **المنفذ 8899**، والتي يشغّلها أمر `qorechaind start` تلقائيًا (انظر [خادم JSON-RPC](#json-rpc-server) أدناه).

:::note
تستخدم الأوامر أدناه شبكة **`qorechain-vladi`** الرئيسية (التي أُطلقت أول مرة في 7 يونيو 2026؛ وأول كتلة في السلسلة الحالية في 29 يونيو 2026)، التي تشغّل إصدار العقدة **v3.3.0** منذ 22 ديسمبر 2026 (مقترح الحوكمة 22، الارتفاع 4,881,500؛ وv3.2.10 منذ 9 ديسمبر 2026، مقترح الحوكمة المعجَّل 21، الارتفاع 4,653,500؛ وv3.2.9 منذ 26 نوفمبر 2026، مقترح الحوكمة 18، الارتفاع 4,420,000؛ وv3.2.8 منذ 18 نوفمبر 2026؛ وv3.2.7 منذ 12 نوفمبر 2026؛ وv3.2.6 منذ 4 نوفمبر 2026؛ وv3.2.5 منذ 29 أكتوبر 2026، وv3.2.4 منذ 23 أكتوبر 2026). استبدل `--chain-id qorechain-diana` للشبكة التجريبية، التي تعمل بالإصدار v3.3.0 (منذ 8 ديسمبر 2026؛ وبالإصدار v3.2.10 منذ 24 نوفمبر، وبالإصدار v3.2.9 منذ 20 نوفمبر، وبالإصدار v3.2.8 منذ 12 نوفمبر، وبالإصدار v3.2.4 منذ 19 أكتوبر 2026). **معاملات SVM مفتوحة على شبكة الاختبار** (مقترح الحوكمة 37) و**معطّلة على الشبكة الرئيسية**، لذا يمكن أن تنجح أوامر `tx svm` في هذه الصفحة على شبكة الاختبار وحدها؛ وللاطلاع على الشرح الكامل لشبكة الاختبار انظر [SVM على شبكة الاختبار (v3.2.9)](/developer-guide/svm-testnet-v329).
:::

---

:::note حالة مسار SVM
على شبكة الاختبار **`qorechain-diana`** مسار SVM **مفتوح** منذ مقترح الحوكمة 37 (12 نوفمبر 2026)، وقد أضاف الإصدار v3.2.9 معاملات Solana بصيغتها الأصلية ونوافذ SVM: انظر [SVM على شبكة الاختبار](/developer-guide/svm-testnet-v329). أما على الشبكة الرئيسية **`qorechain-vladi`** فالمسار **معطّل**: أي معاملة `x/svm` هناك تُعيد `code 11, "SVM module is disabled"`. اقرأ `GET /qorechain/svm/v1/params` وتحقق من `enabled` قبل أن تبني.
:::

## نظرة عامة

توفّر وحدة `x/svm` ما يلي:

* **عملة QOR الأصلية كأصل من الدرجة الأولى على SVM** — الرصيد الموحّد للحساب، ظاهرًا باللامبورت (lamports)
* نشر وتنفيذ برامج SBF/BPF
* إنشاء وإدارة حسابات البيانات
* نقطة نهاية JSON-RPC متوافقة مع Solana
* تخطيط عناوين ثنائي الاتجاه بين تنسيقَي عناوين QoreChain وSolana
* قياس ميزانية الحوسبة واقتصاديات التخزين القائمة على الإيجار

---

## عملة QOR الأصلية على واجهة SVM {#native-qor}

اعتبارًا من إصدار السلسلة **v3.1.82**، أصبحت واجهة SVM **واجهة QOR أصلية من الدرجة الأولى**، وليست رصيدًا معزولًا منفصلًا. الرصيد الموحّد الواحد للحساب — نفس الأموال الظاهرة كـ `uqor` على واجهة Cosmos وكـ wei بـ 18 منزلة عشرية على واجهة EVM — يظهر على جانب SVM باللامبورت (9 منازل عشرية):

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** تُعيدان رصيد الحساب من QOR الأصلية (باللامبورت).
* **`getSignaturesForAddress`** تُعيد سجل المعاملات المرتبطة بعنوان — قابل للاستخدام لرصد الإيداعات باستخدام أدوات Solana القياسية.
* **تحويلات System Program تنقل عملة QOR الأصلية** — تعليمة تحويل بأسلوب Solana تنقل نفس الأموال التي كانت ستنقلها `MsgSend` على Cosmos أو تحويل على EVM.
* **صيغة عنوان SVM** — عنوان SVM الخاص بالحساب هو الـ 20 بايت الخاصة بالحساب، مكمَّلة يمينًا لتصبح 32 بايت ومُرمَّزة بـ base58. صيغ العناوين الثلاث كلها (`qor1...`، `0x...`، base58) تشير إلى الحساب ذاته.

**الإصدار v3.2.8 (شبكة الاختبار منذ 12 نوفمبر 2026، والشبكة الرئيسية منذ 18 نوفمبر 2026).** أغلقت الترقية مسار SVM على `qorechain-diana` (فشلت عمليات الكتابة في SVM، ورُفضت `MsgRegisterSVMPQCKey`، ورفض JSON-RPC الخاص بـ SVM طرق الكتابة على معرّفات السلسلة العامة) إلى أن أعاد مقترح الحوكمة 37 فتحه هناك. وعلى الشبكة الرئيسية المسار مطفأ (`enabled` تساوي `false`، جرى التحقق في 29 نوفمبر 2026). ينبغي للعملاء قراءة حالة المسار من معاملات وحدة SVM (`enabled`) قبل عرض إجراءات SVM.

النقاط العامة (`https://svm.qore.host`، `https://svm-testnet.qore.host`) تخدم القراءات. ولا ترحّل البوابة `sendTransaction` إلا حين يكون لها مفتاح relayer مضبوط. لطرق الإرسال على شبكة الاختبار دون البوابة العامة (أرسل المعاملة الحاملة بنفسك، أو شغّل عقدتك الخاصة على المنفذ 8899)، انظر [SVM على شبكة الاختبار](/developer-guide/svm-testnet-v329#relay). وعلى الشبكة الرئيسية المسار معطّل.

---

## خادم JSON-RPC {#json-rpc-server}

خادم JSON-RPC المتوافق مع Solana **يُشغَّل بواسطة `qorechaind start`** وهو **مُفعَّل افتراضيًا**. يُضبط عبر قسم `[svm-rpc]` في `app.toml`:

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

القيم الافتراضية هي `enable = true` و `address = "127.0.0.1:8899"`، لذا فإن عقدة شُغِّلت للتو تقدّم بالفعل واجهة Solana JSON-RPC على المنفذ 8899 — تتصل `@solana/web3.js` عبر `http://127.0.0.1:8899` دون أي إعداد إضافي. تُبلغ `getVersion` عن `1.18.0-qorechain`، وتُعيد `getBalance` / `getAccountInfo` حسابات SVM الفعلية الحيّة على السلسلة.

| الخاصية       | القيمة                     |
| ------------- | ------------------------- |
| العنوان الافتراضي   | `http://127.0.0.1:8899`   |
| مُفعَّل       | نعم، افتراضيًا           |
| يُشغَّل بواسطة    | `qorechaind start`        |
| التوافقية | Solana JSON-RPC (مجموعة فرعية)  |
| `getVersion`  | `1.18.0-qorechain`        |

### الطرق المدعومة

| الطريقة                              | الوصف                               |
| ----------------------------------- | ----------------------------------------- |
| `getAccountInfo`                    | استرجاع بيانات الحساب ورصيد اللامبورت |
| `getBalance`                        | الحصول على رصيد الحساب باللامبورت (عملة QOR الأصلية) |
| `getSignaturesForAddress`           | سجل المعاملات لعنوان ما        |
| `getSlot`                           | رقم الـ slot الحالي                       |
| `getMinimumBalanceForRentExemption` | الحد الأدنى للرصيد للإعفاء من الإيجار لحجم بيانات معيّن     |
| `getVersion`                        | معلومات إصدار وقت تشغيل SVM        |
| `getHealth`                         | فحص سلامة نقطة نهاية SVM         |
| `getGenesisHash`                    | genesis hash للكتلة (منذ v3.2.7: شبكة الاختبار من 6 نوفمبر 2026، والشبكة الرئيسية من 12 نوفمبر 2026؛ base58) |

ومن v3.2.9 ينفّذ الخادم أيضًا مجموعة طرق Solana الأوسع؛ انظر [JSON-RPC المتوافقة مع Solana](/api-reference/json-rpc-solana-compatible).

**هوية الكتلة (v3.2.7).** تحتاج المحافظ التي تتبع Wallet Standard إلى هوية كتلة ثابتة. ومن الإصدار v3.2.7 (على شبكة الاختبار منذ 6 نوفمبر 2026 وعلى الشبكة الرئيسية منذ 12 نوفمبر 2026) تخدم العقدة genesis hash الكتلة ومعرّف سلسلة Wallet Standard الخاص بها. وفي 7 نوفمبر 2026 على شبكة الاختبار ردّ `GET /qorechain/svm/v1/cluster_info` بالقيم `chain_id` `qorechain-diana` و`genesis_hash` و`caip2_chain_id` (`solana:` متبوعًا بأول 32 حرفًا من genesis hash) و`execution_enabled` `false`، وأعادت `getGenesisHash` على `https://svm-testnet.qore.host` الـ genesis hash نفسه. يُشتق الـ hash من معرّف السلسلة، لا من كتلة Solana حقيقية. وفي ذلك التاريخ كان تنفيذ SVM متوقفًا على الشبكتين؛ وهو اليوم مفتوح على شبكة الاختبار ومتوقف على الشبكة الرئيسية. أما المسار نفسه فلا يعدو تعريف الكتلة. وفي 12 نوفمبر 2026 ردّ المسار نفسه على الشبكة الرئيسية بالرمز `200` مع `chain_id` `qorechain-vladi` وgenesis hash خاص بها و`execution_enabled` `false`.

---

## نشر البرامج والتفاعل معها

:::info
**تنفيذ SBF حديث.** جرى تحديث محرك تنفيذ SVM ليعتمد على **solana-sbpf 0.21.1**، لذا فإن برامج SBF المُجمَّعة حديثًا من سلسلة أدوات Solana الحالية (**platform-tools v1.53 / agave 4.x**) **تُنشَر وتعمل** على QoreChain — التنفيذ مدعوم بالكامل، وليس مقتصرًا على النشر فقط. البرامج المبنية باستخدام إما `cargo build-sbf --arch v0` أو `--arch v3` مدعومة.
:::

1. **نشر برنامج SBF** — قم بتجميع برنامج Solana الخاص بك إلى كائن مشترك SBF باستخدام platform-tools الحالية (v1.53 / agave 4.x)، ثم انشره على QoreChain:

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   على شبكة يكون فيها المسار مفعَّلًا، فإن كل أمر `tx svm` هو معاملة على مسار Cosmos: وقِّع `tx.json` وابثّه باستخدام `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>`، وحدِّد حدًّا صريحًا للغاز مع رسوم لا تقل عن الغاز × 0.1 uqor. تتضمن استجابة المعاملة **معرّف البرنامج** بصيغة base58.

2. **تنفيذ تعليمة** — استدعِ برنامج BPF موجودًا على السلسلة ببيانات تعليمات:

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | المعامل           | الصيغة            | الوصف                    |
   | ------------------- | ----------------- | ------------------------------ |
   | `program-id-base58` | سلسلة base58     | عنوان البرنامج المنشور |
   | `data-hex`          | بايتات مُرمَّزة بالسداسي عشري | بيانات التعليمات المُسلسلة    |

3. **إنشاء حساب بيانات** — غالبًا ما تحتاج البرامج إلى حسابات لتخزين الحالة. أنشئ واحدًا بحجم ومالك محدَّدين:

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | المعامل      | الوصف                                        |
   | -------------- | -------------------------------------------------- |
   | `owner-base58` | البرنامج المالك لهذا الحساب (base58)        |
   | `space`        | حجم حقل البيانات بالبايت                    |
   | `lamports`     | الرصيد الابتدائي (يجب أن يفي بحد الإعفاء الأدنى من الإيجار) |

   استعلم عن الحد الأدنى للرصيد المُعفى من الإيجار لحجم معيّن:

   ```bash
   # RPC: getMinimumBalanceForRentExemption
   curl -X POST http://localhost:8899 \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getMinimumBalanceForRentExemption",
       "params": [1024]
     }'
   ```

4. **استخدام @solana/web3.js** — تعمل حزمة Solana JavaScript SDK مباشرةً مع نقطة نهاية QoreChain SVM:

   ```javascript
   import { Connection, PublicKey } from "@solana/web3.js";

   const connection = new Connection("http://127.0.0.1:8899");

   // Check health
   const health = await connection.getHealth();
   console.log("SVM health:", health);

   // Get slot
   const slot = await connection.getSlot();
   console.log("Current slot:", slot);

   // Get account info
   const pubkey = new PublicKey("YourBase58ProgramId...");
   const accountInfo = await connection.getAccountInfo(pubkey);
   console.log("Account data:", accountInfo);

   // Get balance
   const balance = await connection.getBalance(pubkey);
   console.log("Balance (lamports):", balance);
   ```

---

## تخطيط العناوين

تحافظ QoreChain على **تخطيط عناوين ثنائي الاتجاه** بين عناوين Bech32 الأصلية (`qor1...`) وعناوين base58 على طراز Solana:

| الاتجاه     | مثال                                                    |
| ------------- | ---------------------------------------------------------- |
| من الأصلي إلى SVM | `qor1abc...xyz` يُخطَّط إلى عنوان base58 حتمي     |
| من SVM إلى الأصلي | عناوين البرامج بصيغة base58 تُخطَّط عودةً إلى ما يعادلها بصيغة `qor1...` |

التخطيط حتمي وتديره وحدة `x/svm`. كلا التمثيلين يشيران إلى الحساب الأساسي ذاته.

---

## نموذج الإيجار

تستخدم وحدة SVM **نموذج تخزين قائم على الإيجار** لمنع تضخم الحالة:

| المعامل                  | القيمة      |
| -------------------------- | ---------- |
| لامبورت لكل بايت في السنة | `3,480`    |
| مضاعِف الإعفاء من الإيجار  | `2.0`      |
| تكرار التحصيل       | كل حقبة (epoch) |

* الحسابات التي تحمل `(data_size + 128) * 3480 * 2` لامبورت على الأقل تكون **معفاة من الإيجار** (128 بايتًا هي ترويسة الحساب) ولا تُحاسَب أبدًا.
* الحسابات **الأدنى** من حد الإعفاء من الإيجار تُحاسَب على الإيجار كل حقبة. إذا وصل الرصيد إلى صفر، يُحذَف الحساب.

:::info
**أفضل ممارسة:** موِّل حسابات البيانات دائمًا فوق الحد الأدنى للإعفاء من الإيجار لتجنّب حذف الحساب غير المتوقَّع.
:::

---

## ميزانية الحوسبة

يُقاس كل تنفيذ تعليمة بوحدات حوسبة:

| المعامل                                | القيمة       |
| ---------------------------------------- | ----------- |
| الحد الأقصى لوحدات الحوسبة لكل تعليمة        | `1,400,000` |
| الحد الأقصى لعمق CPI (الاستدعاء عبر البرامج) | `4`         |
| الحد الأقصى لحجم البرنامج         | `10 MB`     |
| الحد الأقصى لحجم بيانات الحساب    | `10 MB`     |

البرامج التي تتجاوز ميزانية الحوسبة تُوقَف وتُلغى المعاملة.

---

## ملخص المعاملات

| المعامل                   | القيمة        |
| --------------------------- | ------------ |
| `max_program_size`          | 10 MB        |
| `max_account_data_size`     | 10 MB        |
| `compute_budget_max`        | 1,400,000 CU |
| `max_cpi_depth`             | 4            |
| `lamports_per_byte_year`    | 3,480        |
| `rent_exemption_multiplier` | 2.0          |
| منفذ JSON-RPC               | 8899         |

---

## التشغيل البيني بين الآلات الافتراضية (Cross-VM)

لا تستدعي برامج SVM الـ EVM أو عقود QoreChain Native إلا إذا أدرجتها الحوكمة (شبكة الاختبار، من v3.3.0)؛ وفي 11 ديسمبر 2026 لم يكن أي منها مدرجًا. أما الاستدعاءات في الاتجاه الآخر، **إلى** برنامج SVM، فهي موجودة على شبكة الاختبار فقط:

* من عقد EVM أو حساب، عبر precompile جسر `0x0901`، إلى برنامج مدرج في قائمة سماح الحوكمة (انظر [EVM إلى SVM](/developer-guide/cross-vm-interoperability#evm-to-svm))؛
* من حساب QoreChain Native بعنوان من 20 بايت، بواسطة `MsgCrossVMCall`.

ومن v3.3.0 يستطيع عقد QoreChain Native أيضًا الاستدعاء إلى SVM بالرسالة `MsgCrossVMCall` (على شبكة الاختبار). وعلى الشبكة الرئيسية لا يمكن إجراء أي استدعاء بين الآلات الافتراضية ومسار SVM معطّل. انظر [من يستطيع استدعاء ماذا](/developer-guide/cross-vm-interoperability#who-can-call-what) للجدول الكامل والقواعد.

---

## الخطوات التالية

* [التشغيل البيني بين الآلات الافتراضية](/developer-guide/cross-vm-interoperability#who-can-call-what) — استدعاءات cross-VM الموجودة، ومنها الاستدعاءات إلى SVM
* [تطوير EVM](/developer-guide/evm-development) — عقود Solidity الذكية على QoreChain
* [تطوير QoreChain Native](/developer-guide/cosmwasm-development) — عقود WebAssembly المبنية بلغة Rust
