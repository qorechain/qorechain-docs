---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 وv3.3.0"
sidebar_label: "RDK لإصدار v3.3.0"
sidebar_position: 12
---

# RDK 0.10.0 وv3.3.0

يغيّر إصدار QoreChain v3.3.0 أربعة أمور لمن يبنون الـ rollups بواسطة RDK: الحساب الجديد يسجّل مفتاحه المقاوم للحوسبة الكمومية مع إثبات الحيازة (proof of possession) قبل أي شيء آخر، وللرسوم قيمة افتراضية في كل عدة، ويمكن للـ rollups القائمة على الأساس (based rollups) أن تدفع مكافآت الدفعات لمقدّمي الإثباتات والمقترحين، ويمكن لعقد Solidity أن يطلب استدعاءً راجعًا عبر الأجهزة الافتراضية. وRDK 0.10.0 هو إصدار العدة الذي يدعم الأمور الأربعة. تبيّن هذه الصفحة ما الذي تغيّر وكيف يُستخدم وأين يعمل كل جزء.

:::note أين يعمل v3.3.0

* <strong>الشبكة الرئيسية `qorechain-vladi`</strong>: طُبّق v3.3.0 عند الارتفاع 4,881,500 (ترقية بالحوكمة). إثبات الحيازة والتوقيع الهجين ودالة الاستدعاء الراجع عبر الأجهزة الافتراضية جزء من تلك الترقية.
* <strong>شبكة الاختبار `qorechain-diana`</strong>: يعمل v3.3.0 عليها منذ أسابيع، وقد قُرئت الفحوصات في هذه الصفحة منها في 21 ديسمبر 2026.
* <strong>الاستدعاءات عبر الأجهزة الافتراضية على الشبكة الرئيسية</strong>: مضمّنة في v3.3.0، وتُفتح على الشبكة الرئيسية خطوة بخطوة عبر الحوكمة. انظر [Cross-VM calls with a callback](#callback).

:::

## ما الذي تغيّر في لمحة {#at-a-glance}

| المجال | السلوك ابتداءً من v3.3.0 |
| --- | --- |
| تسجيل المفتاح | يجوز لحساب جديد أن يرسل `MsgRegisterPQCKeyV2` فقط، وهي تحمل إثبات حيازة. ترسلها العدد في معاملة مستقلة قبل أول معاملة فعلية. |
| حالات الرفض | رموز جديدة أو أوضح: pqc 8 وpqc 20 وpqc 231 وsdk 13. |
| الرسوم | الحد الأدنى لسعر الغاز هو 0.1 uqor لكل وحدة غاز. أي استدعاء لا يحدد رسمًا يُحاكى وتسعّره العدة. |
| مكافآت الدفعات | يمكن لـ rollup قائم على الأساس أن يدفع حصة من رسوم البيانات للحساب الذي التزم بدفعة قبل تقديمها. |
| الاستدعاء الراجع عبر الأجهزة الافتراضية | `executeCrossVMCallWithCallback(uint8,string,bytes)`، المحدِّد `0xe152b7a0`. |
| فحوصات المفاتيح | ترفض العدة محليًا مفتاحًا مقاومًا للحوسبة الكمومية كله أصفار، وترفض السلسلة أيضًا مفتاحًا كله أصفار (تُرفض المفاتيح الضعيفة). |

## تثبيت RDK 0.10.0 {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| اللغة | الحزمة | حالة 0.10.0 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk` و`@qorechain/rdk-cli` و`create-qorechain-rollup` | منشور |
| Python | `qorechain-rdk` | منشور |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | منشور (`v0.10.0`) |
| Rust | `qorechain-rdk` | منشور |
| Java | `io.github.qorechain:qorechain-rdk` | الإصدار 0.9.1 على Maven Central الآن؛ ويصدر 0.10.0 في أوائل يناير |

جرى التحقق من السجلات في 22 ديسمبر 2026. يثبّت سطر Java أعلاه الإصدار 0.10.0 فقط حين يصبح على Maven Central (أوائل يناير)؛ وإلى ذلك الحين استخدم 0.9.1. تحتاج العُدد الخاصة بـ v3.3.0 إلى SDK من سلسلة 0.10.x (في TypeScript هو `^0.10.0`) وإلى `qorechain-pqc` 0.2.x. المشاريع التي ينشئها `create-qorechain-rollup` 0.10.0 تعتمد على `@qorechain/rdk` بالنطاق `^0.10.0`. ملاحظات الإصدار على [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

## سجّل المفتاح أولًا مع إثبات الحيازة {#registration}

ابتداءً من v3.3.0 لا يجوز لحساب بلا مفتاح مقاوم للحوسبة الكمومية أن يرسل إلا شيئًا واحدًا: `MsgRegisterPQCKeyV2`، وهي تحمل إثبات حيازة (توقيع المفتاح نفسه على معرّف السلسلة والحساب). أي رسالة أخرى من ذلك الحساب تُرفض إلى أن يُسجَّل المفتاح. تقوم العدد بذلك عنك: حين لا يكون للحساب مفتاح على السلسلة، تبني التسجيل مع إثباته وترسله في معاملة مستقلة، ثم ترسل أول معاملة فعلية لك. أما المفتاح المسجَّل أصلًا فيُستخدم كما هو.

دليل تسجيل المفاتيح فيه التدفق الكامل وصيغة الإثبات وشرح كل خطأ: [Key registration](/developer-guide/key-registration). وقواعد التوقيع في [Post-quantum signing](/developer-guide/post-quantum-signing).

حالات الرفض التي قد تصادفها، بمعناها الدقيق:

| الرمز | المعنى | ما العمل |
| --- | --- | --- |
| pqc 231 | إثبات الحيازة مفقود أو لا يتحقق. الإثبات المفقود يُرفض في CheckTx دون خصم رسم؛ أما الإثبات غير الصالح الذي يصل إلى كتلة فيُخصم عنه الرسم. | وقّع الإثبات بالمفتاح الذي يجري تسجيله، على معرّف السلسلة والحساب. |
| pqc 8 | ليس للحساب مفتاح مقاوم للحوسبة الكمومية بعد، فلا يجوز له إلا إرسال تسجيل مفتاحه (تقول السلسلة "classical fallback not allowed"). يُرفض قبل التضمين، دون رسم. | سجّل المفتاح أولًا. |
| pqc 20 | للحساب مفتاح، فكل معاملة تحتاج التوقيع الهجين (تقول السلسلة "hybrid PQC signature required"). يُرفض قبل التضمين، دون رسم. | وقّع بالمفتاحين معًا: المقاوم للحوسبة الكمومية والكلاسيكي. |
| sdk 13 | الرسم أقل من الحد الأدنى لسعر الغاز وهو 0.1 uqor لكل وحدة غاز. يُرفض قبل التضمين، ولا يُخصم شيء. | ارفع الرسم، أو دع العدة تسعّره. |
| pqc 7 | المفتاح مسجَّل أصلًا. يُقبل إذا كان المفتاح على السلسلة هو مفتاح الحساب نفسه؛ وإلا استخدم `MsgRotatePQCKey`. | لا شيء، أو دوّر المفتاح عن قصد. |

تفكّ كل عدة الرفض عند المحاكاة إلى رمز ونوع ورسالة وتلميح. لا يُرسل شيء إذا رُفضت المحاكاة.

## الرسوم الافتراضية {#fees}

تفرض السلسلة حدًا أدنى لسعر الغاز هو 0.1 uqor لكل وحدة غاز. وهو إعداد في العقدة على الشبكتين. على شبكة الاختبار، أعاد `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` القيمة `minimum_gas_price` `0.100000000000000000uqor` في 21 ديسمبر 2026. اقرأه من العقدة التي تستخدمها بدل تثبيته في الشيفرة.

حين لا يحدد الاستدعاء رسمًا، تفعل العدد الخمس الشيء نفسه:

1. تحاكي المعاملة.
2. تدفع الغاز المقدَّر مضروبًا في 1.4، بالحد الأدنى لسعر الغاز.
3. إذا لم تعطِ العقدة تقديرًا، ترجع إلى 200000 وحدة غاز. وهذا كثيرًا ما يكون قليلًا (الإيداع الهجين يحتاج أكثر)، فتنفد المعاملة من الغاز ويُدفع الرسم مع ذلك. حدّد رسمًا بنفسك حين تتعذر المحاكاة.

في TypeScript هذا هو `fee: "auto"`، وهو الافتراضي. وقد اكتسبت Python وGo وRust وJava السلوك نفسه في 0.10.0. ويمكنك مع ذلك تمرير رسم من اختيارك.

لوحدة الـ rollup معاملاتها الخاصة، وهي علنية. اقرأها مباشرة: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. وتشمل رسم البيانات المنشورة لكل بايت والحد الأدنى لوديعة مقدّم الدفعات (submitter bond) وإعدادات مكافآت الدفعات أدناه.

## مكافآت الدفعات للـ rollups القائمة على الأساس {#batch-rewards}

الـ rollup القائم على الأساس هو الذي تُرتّب السلسلة معاملاته (انظر [RDK on v3.2.8](/rollups/rdk-v328)). ابتداءً من v3.3.0 يحتفظ مثل هذا الـ rollup بجزء من رسم البيانات في كل منشور للدفعات التي تستهلكه. تذهب حصة مقدّم الإثبات إلى مقدّم إثبات في zk rollup. وتذهب حصة المقترح إلى المقترح في أي rollup آخر.

على شبكة الاختبار، أعاد `GET /qorechain/rdk/v1/params` ما يلي في 21 ديسمبر 2026:

| المعامل | القيمة المقروءة | المعنى |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | حصة مقدّم الإثبات بالنقاط الأساسية (10%). |
| `proposer_reward_bps` | 1000 | حصة المقترح بالنقاط الأساسية (10%). |
| `batch_rewards_off` | false | المكافآت مفعّلة. |
| `batch_reward_commit_ttl_blocks` | 1200 | عدد الكتل قبل انتهاء صلاحية الالتزام. |

لا تثبّت هذه القيم في الشيفرة. اقرأها من العقدة التي تستخدمها. إذا كانت `batch_rewards_off` تساوي true، ترفض السلسلة رسائل المكافآت بالرمز rdk 56.

### كيف تعمل {#batch-rewards-flow}

1. <strong>الالتزام.</strong> يرسل الحساب الذي يريد أن يُدفع له `MsgCommitBatchReward`، مع التزام على معرّف السلسلة والمحتوى الكامل للدفعة وعنوانه هو.
2. <strong>التقديم.</strong> في كتلة لاحقة تُقدَّم الدفعة مع ضبط `reward_to` على ذلك الحساب. تتحقق السلسلة من الالتزام مقابل الدفعة كما قُدّمت.
3. <strong>الدفع.</strong> حين تصبح الدفعة نهائية، تذهب المكافأة إلى `reward_to`.
4. <strong>المطالبة عند الحاجة.</strong> الدفعة المقدَّمة دون `reward_to` تُطالَب مرة واحدة، بعد أن تصبح نهائية، عبر `MsgClaimBatchReward` من الحساب الملتزِم.

تنطبق قاعدتان على الالتزام في آن واحد:

* يجب أن يسمّي فهرس دفعة من الفهرس التالي حتى 15 فهرسًا بعده (من next إلى next+15)؛
* تنتهي صلاحيته بعد `batch_reward_commit_ttl_blocks` كتلة، وتُقرأ من المعاملات. الالتزامات المنتهية تُقلَّم بضعة التزامات في كل كتلة.

ولأن الالتزام يغطي محتوى الدفعة، لا يستطيع أحد نسخ دفعة تنتظر في الـ mempool وأخذ مكافأتها. والدفعة التي لم يلتزم بها أحد تُسوّى كالمعتاد ولا تدفع لأحد.

| الرمز | المعنى | ما العمل |
| --- | --- | --- |
| rdk 56 | مكافآت الدفعات غير مفعّلة عند هذا الارتفاع. | انتظر حتى تفعّلها الشبكة. |
| rdk 57 | التزام مكافأة دفعة غير صالح. | التزم في كتلة أبكر، على فهرس لا يزيد على 15 أمامًا، وعلى الدفعة تمامًا كما ستُقدَّم. |
| rdk 58 | لا يمكن المطالبة بالمكافأة، لأن المستفيد رُبط عند التقديم وأصبحت الدفعة نهائية. | يطالب الحساب الملتزِم فقط، مرة واحدة، وفقط حين لا يسمّي التقديم مستفيدًا. |

## أمثلة دنيا {#examples}

تُظهر هذه الأمثلة شكل الاستدعاء مع عُدد 0.10.0. شُغّل التدفق نفسه على شبكة الاختبار في 20 ديسمبر 2026 ببناء 0.10.0 في اللغات الخمس كلها (راجع [التشغيل على شبكة الاختبار](#evidence)).

TypeScript، تسجيل المفتاح مع إثباته أولًا، ثم دفعة مع `rewardTo`:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

احتفظ بعبارة المفتاح (mnemonic) والمفتاح المقاوم للحوسبة الكمومية في متغيرات بيئة أو في مخزن مفاتيح، ولا تضعهما أبدًا في ملف الشيفرة.

## الاستدعاءات عبر الأجهزة الافتراضية مع استدعاء راجع {#callback}

العقد الذي يجب أن يُستدعى راجعًا بعد استدعاء عبر الأجهزة الافتراضية يستخدم `executeCrossVMCallWithCallback(uint8,string,bytes)` (المحدِّد `0xe152b7a0`) بدل `executeCrossVMCall` العادية. الوسائط والجواب كما هما. ويجب أن يُكتب مثل هذا العقد ليتحمّل إعادة الدخول (reentrancy). أما الاستدعاء العادي فلم يتغيّر. في TypeScript رمّزه بـ `encodeCrossVmCalldata({ ..., callback: true })`. لا تضبط أبدًا البت 0x80 على الجهاز الافتراضي الهدف لطلب استدعاء راجع: السلسلة ترفض ذلك الهدف.

أين يعمل: على شبكة الاختبار الآن. وعلى الشبكة الرئيسية هو مضمّن في v3.3.0 ويُفتح خطوة بخطوة عبر الحوكمة. دليل العقد الكامل، مع معاملة جرى تشغيلها، هو [Cross-VM calls with a callback](/developer-guide/cross-vm-callback). ومساعدات RDK للاستدعاءات العادية في [Multi-VM](/rollups/multi-vm).

## وأيضًا في 0.10.0 {#also}

* <strong>إعادة إرسال آمنة</strong> بعد نتيجة بث مجهولة (`checkBeforeResend`): تبحث العدة عن المعاملة قبل أن ترسل مرة أخرى.
* <strong>حرق إنشاء الـ rollup</strong>: تقرأ العدة حدث الحرق بالصيغتين. ابتداءً من ارتفاع الشبكة الرئيسية 4,881,500 يحمل الحدث `rollup_id`؛ أما الكتل الأقدم فلا.
* <strong>إيصالات التسوية</strong> للدفعات التي لم تصبح نهائية بعد. انظر [Settlement receipts](/rollups/settlement-receipts).

## التشغيل على شبكة الاختبار {#evidence}

على شبكة الاختبار `qorechain-diana`، في 20 ديسمبر 2026، شُغّل تسجيل المفتاح مع الإثبات في اللغات الخمس كلها ببناء 0.10.0. أعاد التسجيل والإيداع الأول كلٌّ منهما الرمز 0 (بادئة الهاش ولاحقته، وارتفاع الكتلة):

| اللغة | التسجيل | الإيداع |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

أُودعت دفعة (commit) مع `reward_to` (E10FF1E3…5826 @12,210,203) وأُرسلت (B432759C…8408 @12,210,207)، مع مطالبة بمكافأة قدرها 7577 uqor. وتحمل معاملة حرق إنشاء الـ rollup (7D7AFC7B…8DEC @12,210,182) الحقل `rollup_id`. استخدم تشغيل Java بناء 0.10.0؛ ويصدر Maven Central في أوائل يناير.

## الحدود {#limits}

* يبقى Java على Maven Central عند 0.9.1 حتى أوائل يناير. تحقق من السجل قبل أن تعتمد على إصدار.
* تعتمد مكافآت الدفعات على كون الـ rollup قائمًا على الأساس، وعلى تفعيلها في الشبكة (`batch_rewards_off` تساوي false).
* الاستدعاءات عبر الأجهزة الافتراضية غير مفتوحة على الشبكة الرئيسية بعد.
