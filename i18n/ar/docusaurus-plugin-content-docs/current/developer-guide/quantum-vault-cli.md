---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: شرح سطر الأوامر والمرجع"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: شرح سطر الأوامر والمرجع {#top}

يحتفظ Quantum Vault بالعملات خلف مهلة زمنية. كل عملية سحب هي طلب ينتظر المهلة التي اخترتها، وخلال هذا الوقت يمكنك (أو برج مراقبة) رؤيته وإيقافه. ويستطيع مفتاح ثانٍ، محفوظ دون اتصال بالإنترنت، أن يكنس الخزنة إلى عنوان ثابت فوراً. هذه الصفحة هي دليل سطر الأوامر: كل أمر بحسب ترتيب حياة الخزنة، ثم الاستعلامات ومسارات REST والرسائل والأحداث ورموز الأخطاء وصيغة الملخص (digest) ونص برج المراقبة وجدول استكشاف الأخطاء.

لمعرفة ما هي الخزنة وممّ تحمي وممّ لا تحمي، اقرأ صفحة المفاهيم أولاً: [Quantum Vault](/user-guide/quantum-vault).

:::note أين يعمل
- <strong>الشبكة التجريبية `qorechain-diana`:</strong> تعمل الآن. إنشاء الخزائن مفتوح (فُتح بتصويت حوكمة على الشبكة التجريبية). المهل بالوقت الحقيقي، وحدها الأدنى ساعة واحدة.
- <strong>الشبكة الرئيسية `qorechain-vladi`:</strong> مدمجة في الإصدار v3.3.0، وتُفتح على الشبكة الرئيسية خطوة بخطوة عبر الحوكمة. عند الترقية يبقى إنشاء الخزائن مغلقاً إلى أن يشغّله تصويت حوكمة منفصل.
:::

:::caution حدود مذكورة بوضوح
- لا تكون العملات محمية بعد أن تغادر QoreChain. السحب إلى عنوان لا تتحكم به، أو إلى سلسلة أخرى، نهائي بمجرد تنفيذه.
- فقدان مفتاح المالك ومفتاح الاسترداد معاً يعني فقدان الوصول إلى الخزنة.
- خضعت الخزنة لمراجعات داخلية فقط. لا يوجد تدقيق خارجي حتى الآن.
- ليست تأميناً، وليست خدمة حفظ: أنت من يملك المفاتيح.
:::

## كيف اختُبرت هذه الصفحة {#how-tested}

- <strong>الشبكة التجريبية `qorechain-diana`، 20 ديسمبر 2026:</strong> جرى تشغيل دورة حياة كاملة لخزنة بمهل حقيقية (ساعة واحدة لكل من `delay_seconds` و`allowlist_delay_seconds`). تجد تجزئات المعاملات والارتفاعات في [تشغيل الشبكة التجريبية](#testnet-run). تعمل الأوامر بالطريقة نفسها على الشبكة الرئيسية متى فُتح الإنشاء فيها.
- <strong>شبكة devnet محلية</strong> (إصدار v3.3.0، حد أدنى للمهلة 60 ثانية، معرّف السلسلة `qorechain-vault330dev`): الأوامر نفسها، إضافة إلى بدء تدوير المالك وإلغائه، جرت بسرعة. المخرجات المعلَّمة "devnet" أدناه مصدرها هذه الشبكة.
- لم يُختبر: مسار مفتاح العامل الثاني، وأوامر الوصي (guardian)، وتدوير مالك مكتمل (الانتظار 7 أيام أو أكثر على الشبكات الحية). هذه الأجزاء موصوفة من مساعدة الأوامر وتعريفات الرسائل.

## قبل أن تبدأ {#before}

1. استخدم الملف التنفيذي `qorechaind` الرسمي (فيه موقّع ما بعد الكم). البناء من المصدر العام لا يستطيع توقيع التوقيع الهجين. راجع [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. سجّل مفتاحك لما بعد الكم مرة واحدة: [Key Registration](/developer-guide/key-registration). بدون ذلك لا تُقبل أي رسالة خزنة.
3. موّل الحساب بـ QOR. إنشاء الخزنة وكل طلب سحب يفرضان رسماً تحدده الحوكمة ويُدفع بـ QOR. اقرأ القيم الحالية من `query qvault params` (الحقل `tiers`) قبل أن تبدأ؛ هذه الصفحة لا تكررها.

### التوقيع: كل معاملة خزنة هجينة {#signing}

ابنِ المعاملة بالخيار `--generate-only`، ثم وقّعها بالأمر `tx pqc cosign`. هذا هو النمط المستخدم لكل أمر أدناه:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

كان الغاز الملحوظ لرسالة خزنة نحو 150,000 إلى 225,000، لذا فإن `--gas 600000` يترك هامشاً. الحد الأدنى للرسوم هو 0.1 uqor لكل وحدة غاز.

مع `-b sync`، تعني `code 0` فقط أن المعاملة استُلمت. ويعرض `qorechaind query tx <hash> --node $NODE` النتيجة.

في بقية هذه الصفحة، تعني `SIGN` هاتين الخطوتين. الأوامر التي لا تحتاج توقيعاً من حسابك (أوامر `query` و`slhdsa-keygen` و`slhdsa-sign`) تُنفَّذ كما هي.

:::note SDK
لا تحتوي حزمة TypeScript SDK (`@qorechain/sdk` 0.16.1) على رسائل Quantum Vault بعد، ولا تحتوي `@qorechain/pqc` 0.2.5 على مساعد لملخص الخزنة. استخدم سطر الأوامر أو REST كما هو موضح هنا.
:::

تستخدم الاستعلامات `--node` (وليس `--chain-id`):

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. أنشئ مفتاح الاسترداد (دون اتصال) {#recovery-key}

مفتاح الاسترداد هو مفتاح SLH-DSA-SHA2-128s (معيار FIPS 205). أنشئه على جهاز تثق به، ويفضّل أن يكون دون اتصال، واحتفظ بنسخة احتياطية منه قبل إنشاء الخزنة.

:::caution
وجود ملف مفتاح الاسترداد على الحاسوب نفسه الذي فيه المحفظة يمنح السارق المفتاحين معًا. للاستخدام الحقيقي مكان مفتاح الاسترداد دون اتصال.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

يكتب الأمر زوج المفاتيح في `recovery.key` (الصلاحيات 0600، و255 بايت في هذا البناء) ويطبع المفتاح العام فقط: 32 بايت، أي 64 رمزاً سداسياً عشرياً. يحتوي الملف على السر. لا ترفعه أبداً ولا تلصقه في أي مكان. إذا أردت مفتاح عامل ثانٍ، فأنشئ ملفاً ثانياً مختلفاً بالطريقة نفسها.

## 2. ملف السياسة وcreate-vault {#create}

تُنشأ الخزنة من سياسة بصيغة protobuf JSON. المفاتيح بصيغة base64. الأعداد الصحيحة ذات 64 بت تُكتب نصوصاً.

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

حوّل المفتاح العام للاسترداد من الصيغة السداسية العشرية إلى base64 بهذا الأمر:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### حقول السياسة {#policy-fields}

| الحقل | النوع | المعنى |
| --- | --- | --- |
| `allowed_denoms` | قائمة نصوص | ما تقبله الخزنة وتصرفه. فارغة: أي denom يقبله الموديول. |
| `delay_seconds` | نص int64 | مدة انتظار السحب العادي. |
| `allowlist` | قائمة عناوين | دفتر عناوين. السحب إلى هذه العناوين ينتظر `allowlist_delay_seconds` بدلاً من ذلك. |
| `allowlist_delay_seconds` | نص int64 | مطلوب حتى لو كانت `allowlist` فارغة. يجب أن يكون من الحد الأدنى للمهلة في الموديول وحتى `delay_seconds`. |
| `daily_limits` | قائمة عملات | سقف ما يخرج لكل denom في نافذة 24 ساعة، ويُحتسب عند تنفيذ السحب. الـ denom غير المدرج بلا حد. |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF` أو `SECOND_FACTOR_ABOVE_THRESHOLD` أو `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | قائمة عملات | لوضع "فوق العتبة": السحب الذي يتجاوز عتبة denom معين، أو بأي مبلغ من denom غير مدرج، يحتاج العامل الثاني. |
| `second_factor_pubkey` | بايتات base64 | مفتاح عام SLH-DSA-SHA2-128s (32 بايت)، يختلف عن مفتاح الاسترداد. مطلوب ما لم يكن الوضع معطلاً. |
| `recovery_pubkey` | بايتات base64 | مفتاح عام SLH-DSA-SHA2-128s (32 بايت)، يُحفظ دون اتصال. |
| `recovery_address` | عنوان | المكان الوحيد الذي يمكن أن يرسل إليه كنس الاسترداد. |
| `owner_rotation_delay_seconds` | نص int64 | مدة انتظار تدوير المالك. يجب ألا تقل عن `delay_seconds` زائد 86,400، ولا عن الحد الأدنى في الموديول. |
| `depositors` | قائمة عناوين | من يحق له الإيداع إلى جانب المالك. فارغة: المالك فقط. إضافة واحد منهم تُعد تخفيفاً. |

القواعد التي تُفحص عند الإنشاء (الإخفاقات الثلاثة أدناه نُتجت على devnet):

- `allowlist_delay_seconds` خارج النطاق أو غير موجود: `invalid vault policy: allowlist delay must be 60..delay seconds` (60 هو الحد الأدنى في devnet؛ وعلى الشبكة التجريبية يظهر في النص 3600).
- وضع عامل ثانٍ بلا مفتاح عامل ثانٍ: `invalid vault policy: a second factor mode needs a second factor key`.
- مهلة تدوير أقل من مهلة السحب زائد يوم واحد: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

في هذا البناء، تعود إخفاقات السياسة هذه برمز 1 مع ذلك النص (وليس بالرمز المسجَّل 7).

تحتاج المحفظة في `recovery_address` إلى مفتاحها ما بعد الكمومي الخاص كي تنقل أي شيء تستلمه. أنشئ ذلك المفتاح من عبارة الاسترداد الخاصة بها بالأمر `tx pqc recover-key` (تُقرأ العبارة من stdin)، لا بالأمر `tx pqc gen-key`. فالأمر `gen-key` ينشئ مفتاحًا عشوائيًا لا يوجد إلا في ملفه، ولذلك لا يمكن استعادة المحفظة من عبارتها وتَعلق العملات المكنوسة.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

احذف `mnemonic.txt` بعد ذلك. ثم سجّل المفتاح إن لم يكن للحساب مفتاح بعد (انظر [تسجيل المفتاح](/developer-guide/key-registration)).

### الإنشاء {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

النتيجة: الرمز 0، وحدث `qvault_created`. اقرأ المعرّف:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

للخزنة الجديدة `status: VAULT_STATUS_ACTIVE` و`nonce: 0` و`recovery_nonce: 0` و`balance` فارغ. الحد لكل مالك: 20 خزنة.

## 3. الإيداع {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

يستطيع الإيداع المالك أو مودِع مدرج فقط. يُرفض طرف ثالث بالرمز 33 (تشغيل devnet: `only the owner or a depositor listed in the policy may deposit`). التحويل العادي عبر bank إلى عنوان موديول الخزنة ترفضه السلسلة؛ فقط `deposit` يضع العملات في الخزنة.

## 4. اطلب سحباً {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

إذا كانت السياسة تطلب العامل الثاني، أضف `--second-factor-sig sf.sig` (راجع [الملخصات](#digest)).

الطلب لا يحرك العملات. إنه ينشئ عنصراً معلقاً. اقرأه:

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

<strong>معرّفات العناصر المعلقة عامة عبر كل الخزائن</strong>، وليست مرقمة لكل خزنة على حدة: أول عنصر في خزنة جديدة على الشبكة التجريبية كان معرّفه 28. خذ المعرّف دائماً من `query qvault pending`. `executable_at` وقت Unix بالثواني. `executable_height` ارتفاع كتلة. <strong>يجب أن يمر الاثنان معاً</strong> قبل تنفيذ العنصر. قاعدة الارتفاع هي المهلة مقسومة على حد أدنى لزمن الكتلة (5 ثوانٍ افتراضياً، `seconds_per_block_floor` في المعاملات)، لذا فإن سلسلة تعمل بسرعة لا تستطيع تقصير الانتظار.

## 5. التنفيذ (يستطيعه أي شخص) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

قبل أن ينضج العنصر يُرفض هذا بالرمز 12 (تشغيل devnet):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

بعد أن يمر كل من `executable_at` و`executable_height`، يستطيع أي حساب التنفيذ. تذهب العملات إلى الوجهة. ويُظهر `query qvault vault 1` لاحقاً الرصيد منقوصاً. يجب أن يتطابق المعرّف ومعرّف الخزنة معاً: الزوج الخاطئ يعطي الرمز 11. كون التنفيذ متاحاً للجميع مقصود: يستطيع برج المراقبة تنفيذ الخطوة الأخيرة نيابة عنك.

## 6. الإلغاء {#cancel}

يلغي المالك بمفتاح المالك:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

يستطيع أي شخص الإلغاء بتوقيع استرداد. احصل على الملخص، ووقّعه دون اتصال، ثم أرسله من أي حساب:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

بعدها يُظهر `query qvault vault 1` القيمة `recovery_nonce: 1`. التوقيع يُستخدم مرة واحدة. إعادة إرساله تفشل (في تشغيل devnet كان العنصر قد اختفى: الرمز 11، `pending item not found`).

## 7. التجميد وفك التجميد {#freeze}

```bash
SIGN qvault freeze 1
```

الخزنة المجمدة (`VAULT_STATUS_FROZEN`) لا تنفذ شيئاً. طلب سحب جديد أثناء التجميد يُرفض بالرمز 10 (`the vault is frozen: vault status does not allow this action`).

هناك طريقتان للخروج:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

جُرّب المساران على devnet: بعد (أ) عادت الحالة إلى `VAULT_STATUS_ACTIVE` عند تنفيذ العنصر، وبعد (ب) عادت فوراً.

## 8. تحديث السياسة {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- <strong>التشديد يسري فوراً.</strong> مثل مهلة سحب أطول. في تشغيل devnet رُفعت المهلة من 60 إلى 120 ثانية، مع رفع مهلة التدوير للحفاظ على قاعدة اليوم الواحد، وأظهر `query qvault vault 1` التالي القيم الجديدة.
- <strong>التخفيف ينتظر.</strong> خفض المهلة مجدداً أنشأ عنصراً معلقاً من النوع `PENDING_KIND_POLICY_CHANGE`. ولم يُنفَّذ إلا بعد مرور المهلة السارية (القديمة الأطول): تنفيذ مبكر أعطى الرمز 12، والتنفيذ بعد النضج نجح. المهلة السارية تُطبَّق دائماً، وتُحتسب من لحظة الطلب.
- إضافة مودِع تُعد تخفيفاً. وتغيير العامل الثاني يحتاج توقيع العامل الثاني (`--second-factor-sig`) عندما يكون للخزنة هذا المفتاح.

## 9. تدوير المالك {#rotate-owner}

ينقل التدوير الخزنة إلى مالك جديد. يبدأ <strong>بمفتاح الاسترداد</strong>، وليس بمفتاح المالك، وينتظر `owner_rotation_delay_seconds` من السياسة (7 أيام على الأقل على الشبكات الحية؛ وهو دائماً لا يقل عن مهلة السحب زائد يوم).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

يستطيع المالك الحالي إيقافه أثناء الانتظار بمفتاح المالك وحده (أو بالعامل الثاني عندما يكون للخزنة عامل ثانٍ): `SIGN qvault cancel 1 <pending-id>`. إذا كان هناك سحب للمالك نضج في وقت لا يتجاوز وقت التدوير ولا يزال معلقاً، يُرفض التدوير بالرمز 34 إلى أن يُنفَّذ ذلك السحب.

على devnet (مهلة التدوير 86,460 ثانية) جُرّب البدء وإلغاء المالك: كان للعنصر المعلق النوع `PENDING_KIND_OWNER_ROTATION` و`executable_at` بعد نحو 86,400 ثانية. أما التدوير المكتمل (انتظار 7 أيام أو أكثر على الشبكات الحية) فلم يُشغَّل على الشبكة التجريبية؛ وهو موصوف هنا من مساعدة الأوامر.

## 10. الاسترداد (كنس كل شيء الآن) {#recover}

يكنس مفتاح الاسترداد كل عملة في الخزنة إلى `recovery_address` فوراً ويلغي كل ما هو معلق. استخدمه عندما يكون مفتاح المالك قد تعرض للاختراق.

قبل الكنس، تحقق من أن المحفظة في `recovery_address` لها مفتاح ما بعد كمومي يمكنك استعادته من عبارتها: انظر [حقول السياسة](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

يستطيع أي حساب إرسال المعاملة؛ والتوقيع هو ما يمنحها الصلاحية. على devnet صار رصيد الخزنة `[]`، واستلم عنوان الاسترداد الرصيد كله، وانتقل `recovery_nonce` من 3 إلى 4، وصدر حدث `qvault_recover_sweep`. وفشل إرسال التوقيع نفسه مرة أخرى بالرمز 8، `recovery signature does not verify: invalid SLH-DSA signature`.

يمكن إنشاء توقيعات الاسترداد مسبقاً وتخزينها: فهي ترتبط بـ `recovery_nonce` للخزنة، ولا شيء يفعله مفتاح المالك وحده يغيّر هذا العدّاد. يبقى التوقيع صالحاً إلى أن يُستهلك توقيع لمفتاح الاسترداد.

## 11. تسوية الرسوم والإغلاق {#settle-close}

تُفرض على الخزنة الرسوم التي تحددها الحوكمة. جُرّب هذان الأمران على devnet؛ والمبالغ غير معروضة هنا (اقرأ المعاملات لمعرفتها).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- يقوم `settle-fees` باحتساب الرسم وتحصيله. ومع `--pay-owed` يدفع أيضاً من حسابك ما لا تزال الخزنة مدينة به.
- يعمل `close` فقط على خزنة فارغة بلا عناصر معلقة. على خزنة فيها عملات يُرفض بالرمز 27 (`vault is not empty or has pending items`). وعلى خزنة فارغة لا تزال عليها رسوم يُرفض بالرمز 22 وتطلب الرسالة منك تشغيل `settle-fees --pay-owed` أولاً. بعد ذلك نجح `close` وصارت الحالة `VAULT_STATUS_CLOSED`.
- تُرفض الإيداعات بالرمز 22 ما دامت رسوم الخزنة المستحقة قد تجاوزت فترة السماح.

## 12. الاستعلامات {#queries}

كلها تأخذ `--node` و`-o json`.

| الأمر | ما يعيده |
| --- | --- |
| `query qvault params` | معاملات الموديول، وهل الموديول مفعّل، وتمديد المهلة الساري |
| `query qvault vault 1` | خزنة واحدة مع سياستها وحالتها ورصيدها و`nonce` و`recovery_nonce` و`pending_count` |
| `query qvault vaults-by-owner ADDRESS` | خزائن المالك (`--limit` و`--page` و`--page-key`) |
| `query qvault pending 1` | العناصر المعلقة في خزنة |
| `query qvault maturing` | العناصر المعلقة في كل الخزائن، الأقدم نضجاً أولاً (`--before UNIX_TIME` و`--limit`). هو مصدر بيانات برج المراقبة |
| `query qvault digest 1 ACTION` | البايتات الـ 32 التي يوقّعها مفتاح SLH-DSA (راجع [الملخص](#digest)) |
| `query qvault total-held` | ما تحتفظ به كل الخزائن معاً، وقيمته المرجعية، والسقف العام |

حقول `params` التي تهم العميل (الشبكة التجريبية، قُرئت في 20 ديسمبر 2026): `creation_enabled` و`requests_paused` و`pq_only_emergency` و`min_delay_seconds` 3600 و`max_delay_seconds` 2592000 (30 يوماً) و`default_delay_seconds` 172800 (يومان) و`min_owner_rotation_delay_seconds` 604800 (7 أيام) و`max_vaults_per_owner` 20 و`max_pending_per_vault` 16 و`max_denoms_per_vault` 32 و`accepted_denom_prefixes` هي `uqor` و`ibc/` و`qcb/` و`erc20:`. ولا يُقبل denom أيضاً إلا إذا حددت الحوكمة له سعراً مرجعياً؛ وفي ذلك التاريخ كان لـ `uqor` وحده سعر.

## 13. مسارات REST {#rest}

أعاد كل مسار أدناه بيانات على REST الشبكة التجريبية (`https://api-testnet.qore.host`) في 20 ديسمبر 2026.

| المسار | يماثل |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (التصفح: `pagination.limit` و`pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

يأخذ مسار الملخص الإجراء <strong>برقمه</strong>، مع `recovery_key=true` حيث ينطبق، ويعيد الملخص بصيغة base64:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

معاملات الاستعلام الأخرى: `amount` و`destination` (للسحب) و`pending_id` (للإلغاء) و`new_owner` (للتدوير) و`policy_json` (لتغيير السياسة). تُفك صيغة base64 أعلاه إلى الصيغة السداسية العشرية نفسها التي طبعها سطر الأوامر للطلب نفسه. أرقام الإجراءات:

| الرقم | الإجراء | اسم الأمر في CLI |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. الملخص (digest) {#digest}

لا يوقّع مفتاح SLH-DSA معاملة أبداً. إنه يوقّع ملخصاً من 32 بايت تحسبه السلسلة لإجراء واحد على خزنة واحدة عند عدّاد واحد (nonce). احصل عليه من استعلام `digest`، ووقّعه، ومرّر ملف التوقيع إلى الأمر.

- <strong>أي مفتاح.</strong> يخبرك `signer_key` في الإجابة هل الملخص لمفتاح `recovery` أم لمفتاح `second-factor`. بالنسبة إلى `cancel` و`freeze` و`unfreeze`، أضف `--recovery-key` (في REST: `recovery_key=true`) لمفتاح الاسترداد؛ وبدونه تحصل على ملخص العامل الثاني. أما `recover` و`rotate-owner` فيستخدمان مفتاح الاسترداد دائماً.
- <strong>ما الذي يرتبط به.</strong> الملخص هو SHA-256 على: نص نطاق ثابت، ومعرّف السلسلة، ودور المفتاح، ومعرّف الخزنة، وعدّاد المفتاح، ورقم الإجراء، وحمولة الإجراء (المبلغ والوجهة للسحب، ومعرّف العنصر المعلق للإلغاء، والمالك الجديد للتدوير، والسياسة الجديدة لتغيير السياسة). كل جزء متغير مسبوق بطوله. ولأن معرّف السلسلة والدور والخزنة والعدّاد والإجراء كلها داخل الملخص، فإن توقيعاً لإجراء أو خزنة أو سلسلة أو مفتاح لا يصلح لغيره أبداً.
- <strong>العدّادات.</strong> لمفتاح الاسترداد عدّاده الخاص، `recovery_nonce`. ولمفتاح العامل الثاني `nonce`. لا يتحرك العدّاد إلا عند استخدام توقيع ذلك المفتاح. الإجراءات التي تستخدم مفتاح المالك وحده لا تحرك أياً منهما، لذا لا تستطيع إبطال توقيع مخزَّن.
- <strong>استخدم الاستعلام.</strong> ترميز الحمولات مسؤولية السلسلة. احسب الملخص بالاستعلام، وتأكد أن `chain_id` في الإجابة هو الشبكة التي تنوي الإرسال إليها.
- <strong>التوقيع.</strong> SLH-DSA-SHA2-128s، الوضع النقي (pure)، وسياق فارغ. المفتاح العام 32 بايت، والتوقيع 7,856 بايت. يكتب `slhdsa-sign` التوقيع بصيغة سداسية عشرية: ملف من 15,712 حرفاً.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. الرسائل والأحداث {#messages-events}

لعناوين أنواع الرسائل (type URLs) البادئة `/qorechain.qvault.v1.`:

| الرسالة | يرسلها | أمر CLI |
| --- | --- | --- |
| `MsgCreateVault` | المالك | `create-vault` |
| `MsgDeposit` | المالك أو مودِع مدرج | `deposit` |
| `MsgRequestWithdrawal` | المالك | `request-withdrawal` |
| `MsgExecutePending` | أي شخص | `execute` |
| `MsgCancelPending` | المالك، أو أي شخص معه توقيع استرداد | `cancel` |
| `MsgFreeze` | المالك، أو أي شخص معه توقيع استرداد | `freeze` |
| `MsgUnfreeze` | المالك (ينتظر)، أو أي شخص معه توقيع استرداد (فوراً) | `unfreeze` |
| `MsgRecoverSweep` | أي شخص معه توقيع استرداد | `recover` |
| `MsgRotateOwner` | أي شخص معه توقيع استرداد | `rotate-owner` |
| `MsgUpdatePolicy` | المالك | `update-policy` |
| `MsgSettleFees` | أي شخص | `settle-fees` |
| `MsgCloseVault` | المالك | `close` |

لا تُحتسب إجراءات المالك إلا إذا كانت رسائل من المستوى الأعلى في المعاملة. وإذا أُرسلت عبر authz أو عقد أو استدعاء عبر الآلات الافتراضية (cross-VM) أو مقترح مجموعة، فإنها تُرفض (الرمز 6). للحوكمة رسائل للمعاملات ولتأخير العناصر المعلقة؛ ولا واحدة منها تستطيع تحريك عملات خزنة أو فتحها أو إعادة توجيهها.

الأحداث (النوع، ثم أهم السمات). يحمل كل عنصر معلق خزنته ومعرّفه ونوعه ووقت نضجه، لذا يستطيع برج المراقبة العمل بالأحداث وحدها.

| الحدث | يصدر عندما |
| --- | --- |
| `qvault_created` | تُنشأ خزنة (`vault_id` و`owner` و`tier`) |
| `qvault_deposit` | يحدث إيداع |
| `qvault_pending_created` | ينتظر طلب (`vault_id` و`pending_id` و`kind` و`amount` و`destination` و`executable_at` و`executable_height` و`requested_by`) |
| `qvault_pending_executed` | يُنفَّذ عنصر معلق (`vault_id` و`pending_id` و`kind` و`amount` و`signer`) |
| `qvault_pending_cancelled` | يُلغى عنصر معلق (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | تتغير الحالة |
| `qvault_recover_sweep` | يحدث كنس (`vault_id` و`amount` و`recovery_address` و`signer`) |
| `qvault_policy_updated` | يُطبَّق تغيير سياسة (`applied`) |
| `qvault_fees_charged` | يُحصَّل رسم من الخزنة |
| `qvault_closed` | تُغلق خزنة |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | أحداث الحوكمة والوصي |

ابحث في أحداث معاملة مثلاً بـ `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` (استُخدمت هذه الصيغة على devnet).

## 16. رموز الأخطاء {#errors}

الـ codespace هو `qvault`. لا تُعاد ترقيم الرموز أبداً. الصفوف المعلَّمة "seen" نُتجت في التشغيلات الخاصة بهذه الصفحة.

| الرمز | المعنى | Seen |
| --- | --- | --- |
| 2 | Quantum vault غير مفعّل | |
| 3 | إنشاء الخزائن معطل | |
| 4 | الخزنة غير موجودة | yes |
| 5 | غير مخوَّل لهذه الخزنة | yes (غريب يحاول الإلغاء) |
| 6 | يجب أن تكون إجراءات المالك رسائل من المستوى الأعلى في المعاملة نفسها | |
| 7 | سياسة خزنة غير صالحة (أعاد هذا البناء الرمز 1 بالنص نفسه) | code 1 |
| 8 | توقيع SLH-DSA غير صالح | yes (توقيع استرداد أُعيد إرساله) |
| 9 | مطلوب توقيع العامل الثاني | |
| 10 | حالة الخزنة لا تسمح بهذا الإجراء | yes (طلب أثناء التجميد) |
| 11 | العنصر المعلق غير موجود | yes |
| 12 | العنصر المعلق لم ينضج بعد | yes |
| 13 | عناصر معلقة أكثر من اللازم في هذه الخزنة | |
| 14 | خزائن أكثر من اللازم لهذا المالك | |
| 15 | الـ denom غير مقبول في الخزنة | yes |
| 16 | بلغت الخزنة سقفها | |
| 17 | بلغ السقف العام للخزائن | |
| 18 | رصيد الخزنة غير كافٍ | yes |
| 19 | بلغ الحد اليومي | |
| 20 | طلبات الخزائن الجديدة متوقفة مؤقتاً | |
| 21 | denom الرسوم غير مقبول | |
| 22 | رسوم الخزنة متأخرة؛ تُرفض الإيداعات إلى أن تُدفع (وهي توقف `close` أيضاً) | yes |
| 23 | معاملات الخزنة غير صالحة | |
| 24 | مطلوب سلطة الحوكمة | |
| 25 | مطلوب الوصي (guardian) | |
| 26 | معرّف الحادثة مستخدم من قبل | |
| 27 | الخزنة ليست فارغة أو فيها عناصر معلقة | yes |
| 28 | طوارئ كمّية: مطلوب توقيع SLH-DSA | |
| 29 | طلب خزنة غير صالح | |
| 30 | denoms أكثر من اللازم في الخزنة | |
| 31 | تحويل من حساب موديول الخزنة أو إليه خارج موديول الخزنة | |
| 32 | العنوان لا يستطيع استلام عملات الخزنة (حساب موديول أو محظور) | |
| 33 | يحق للمالك أو مودِع مدرج فقط الإيداع | yes |
| 34 | لا يزال معلقاً سحب للمالك نضج في وقت لا يتجاوز وقت هذا التدوير | |
| 35 | حالة الطوارئ الكمّية مفعّلة أصلاً | |
| 36 | انتهت قبل وقت قصير حالة طوارئ بدأها الوصي | |

## 17. برج مراقبة {#watchtower}

يراقب برج المراقبة خزائنك ويخبرك عندما يكون شيء ما في الانتظار، لتتمكن من الإلغاء أو التجميد. يستخدم هذا النص مسارات REST أعلاه ومكتبة Python القياسية فقط. يقرأ مصدر `maturing`، ويحتفظ بعناصر خزائنك أنت، وينبّه مرتين لكل عنصر: عند ظهوره أول مرة وعند نضجه. استبدل `alert()` برسالة إلى هاتفك أو محادثتك أو بريدك.

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

شغّله:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

تشغيل devnet (استعلام كل 5 ثوانٍ، وطلب سحب 50 QOR بمهلة 60 ثانية):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

وعلى الشبكة التجريبية، عمل النص نفسه بسلاسة مع عنوان بلا خزائن (لا تنبيهات ولا أخطاء). ملاحظات:

- التنبيه دعوة لك للتصرف. الإلغاء أو التجميد يحتاجان مفتاح المالك (أو توقيع استرداد مخزَّناً)، فاحتفظ بطريقة للتوقيع بسرعة.
- إذا أردت أن ينفّذ البرج أيضاً العناصر الناضجة، فأضف استدعاء `qorechaind tx qvault execute` من حساب ممول. التنفيذ مفتوح للجميع.
- العنصر المعلق ذو المهلة الطويلة يمنح إنذاراً طويلاً. استعلم بوتيرة كافية لأقصر مهلة لديك.

## 18. ما الذي يختلف بين الشبكة التجريبية وdevnet المحلية {#live-vs-local}

| | الشبكة التجريبية (حية) | devnet محلية |
| --- | --- | --- |
| الحد الأدنى للمهلة | 3,600 ثانية | 60 ثانية |
| الحد الأدنى لمهلة تدوير المالك | 604,800 ثانية | 60 ثانية |
| المهلة الافتراضية | 172,800 ثانية | 120 ثانية |
| معرّف السلسلة في الملخصات | `qorechain-diana` | `qorechain-vault330dev` |
| معرّفات العناصر المعلقة | عامة عبر الخزائن (أول عنصر في التشغيل: 28) | عامة أيضاً (بدت لكل خزنة لأنها كانت أول خزنة فقط) |
| الكتل | نحو 5 ثوانٍ لكل كتلة؛ كان `executable_height` بعد الطلب بنحو 704 كتلة لمهلة 3,600 ثانية | كتل أسرع |
| رسم الإنشاء | رسم إنشاء تحدده الحوكمة، يُدفع بـ QOR | القاعدة نفسها |
| أخطاء السياسة | الرمز 1 مع النص `invalid vault policy: ...` في بناء devnet؛ ولم تُعد تجربتها على الشبكة التجريبية | الرمز 1 |

تنطبق المعاملات نفسها على الشبكة الرئيسية متى فتحت الحوكمة الإنشاء. أعد قراءة `query qvault params` للشبكة التي تستخدمها؛ ولا تعتمد على الأرقام في هذا الجدول.

## 19. تشغيل الشبكة التجريبية {#testnet-run}

خزنة واحدة (المعرّف 6، فئة Personal، المالك حساب اختبار، وعنوان الاسترداد حساب اختبار ثانٍ)، والسياسة: `delay_seconds` 3600 و`allowlist_delay_seconds` 3600 و`owner_rotation_delay_seconds` 604800، والعامل الثاني معطل. جرى التشغيل في 20 ديسمبر 2026. التجزئات كاملة؛ والارتفاعات هي ارتفاعات الكتل.

| الخطوة | الارتفاع | الرمز | تجزئة المعاملة |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (العنصر 28، 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (العنصر 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (العنصر 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (معرّف عنصر خاطئ) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` تشديد (إضافة حد يومي): يُطبَّق فوراً | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` تخفيف (إزالته): العنصر 31 ينتظر | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` أثناء التجميد | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: فوراً | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` مرة أخرى | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` من المالك (العنصر 32 ينتظر) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` مبكراً جداً | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` من المالك | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (ملف التوقيع 15,712 بايت) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (فك التجميد، بعد ساعة واحدة) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (سحب) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (تغيير السياسة، زال الحد اليومي) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` بالتوقيع نفسه | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

ما يبيّنه هذا:

- نضجت العناصر 28 و29 و30 بعد ساعة من كل طلب (`executable_at` هي 1797810772 و1797810778 و1797810782). التنفيذ المبكر يُرفض بالرمز 12 (`matures at 1797810772 (height 12211642): pending item has not matured`).
- استخدمت محاولتان من أولى محاولات الإلغاء معرّفي عنصرين خاطئين (1 و2، كُتبا كما لو أن المعرّفات تبدأ من جديد لكل خزنة) وفشلتا بالرمز 11. ولهذا يحتوي الجدول على صفوف فاشلة: المعرّفات عامة.
- حرّك كل من الإلغاء بتوقيع الاسترداد وفك التجميد بتوقيع الاسترداد `recovery_nonce` بمقدار واحد. استخدم كنس الاسترداد العدّاد 2 ونقله إلى 3؛ وأعطى التوقيع نفسه عند إعادته الرمز 8.
- بعد الكنس صار رصيد الخزنة فارغاً وحمل عنوان الاسترداد العملات المكنوسة؛ ثم عملت التسوية والإغلاق بهذا الترتيب، وانتهت الخزنة بالحالة `VAULT_STATUS_CLOSED`.
- لم يُشغَّل تدوير المالك على الشبكة التجريبية (انتظار 7 أيام). وعلى devnet جُرّب البدء بمفتاح الاسترداد وإلغاء المالك.

## 20. استكشاف الأخطاء {#troubleshooting}

| العَرَض | السبب | الحل |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` غير موجود أو خارج النطاق. وهو مطلوب حتى مع قائمة سماح فارغة | اضبطه بين الحد الأدنى للمهلة في الموديول و`delay_seconds` |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | مهلة التدوير قصيرة جداً بالنسبة إلى `delay_seconds` الجديد | ارفع `owner_rotation_delay_seconds` |
| `invalid vault policy: a second factor mode needs a second factor key` | الوضع مفعّل و`second_factor_pubkey` غير موجود | أضف المفتاح أو اضبط `SECOND_FACTOR_OFF` |
| الرمز 12 عند `execute` | لم ينضج. يجب أن يمر كل من `executable_at` و`executable_height` | انتظر؛ واقرأ كليهما من `query qvault pending` |
| الرمز 10 | الخزنة مجمدة | فك التجميد (بتوقيع استرداد، أو بالمالك مع انتظار المهلة) |
| الرمز 8 عند `recover` أو `cancel` | صُنع التوقيع لعدّاد أو إجراء أو خزنة أو سلسلة أخرى، أو سبق استخدامه | احصل على ملخص جديد ووقّعه مجدداً |
| الرمز 11 عند `cancel` أو `execute` | العنصر نُفّذ أو أُلغي من قبل | اقرأ `query qvault pending` |
| الرمز 22 عند `deposit` أو `close` | على الخزنة رسوم مستحقة | `settle-fees 1 --pay-owed` |
| الرمز 27 عند `close` | لا تزال الخزنة تحتوي عملات أو عناصر معلقة | اسحب أو استرد، وانتظر العناصر المعلقة، ثم أغلق |
| الرمز 33 | المودِع غير مسموح له | استخدم المالك، أو اجعل المالك يضيف المودِع (تخفيف، ينتظر المهلة) |
| الرمز 5 | الموقّع ليس المالك ولم يرسل توقيع استرداد | أرسل من حساب المالك، أو أضف `--recovery-sig` |
| الرمز 6 | إجراء الخزنة مغلّف في authz أو عقد أو استدعاء cross-VM | أرسله كرسالة من المستوى الأعلى |
| `unknown flag: --chain-id` في أمر `query qvault` | الاستعلامات تأخذ `--node` | أزل `--chain-id` |
| رُفضت المعاملة قبل أي فحص للخزنة | لا يوجد مفتاح ما بعد الكم مسجَّل، أو لا يوجد توقيع هجين | راجع [Key Registration](/developer-guide/key-registration) و[Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| رُفض الإنشاء لنقص الأموال | رسم الإنشاء يُدفع بـ QOR من حساب الموقّع | موّل الحساب؛ واقرأ `params` لمعرفة الرسم الحالي |
| ملخص REST يعيد خطأ `ParseInt` | المسار يحتاج رقم الإجراء وليس اسمه | استخدم `action=4`، راجع [الجدول](#rest) |

انظر أيضاً: [Quantum Vault](/user-guide/quantum-vault) و[Key Registration](/developer-guide/key-registration) و[Post-Quantum Signing](/developer-guide/post-quantum-signing) و[Chain Parameters](/appendix/chain-parameters).
