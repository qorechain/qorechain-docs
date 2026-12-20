---
slug: /developer-guide/kem-keys
title: سجل مفاتيح ML-KEM
sidebar_label: سجل مفاتيح ML-KEM
---

# سجل مفاتيح ML-KEM {#kem-registry}

يتيح سجل مفاتيح ML-KEM للحساب أن ينشر <strong>مفتاح تشفير عامًا</strong> واحدًا على السلسلة. يستطيع أي شخص قراءته وتشفير البيانات إلى الحساب. ولا يقرأ تلك البيانات إلا حائز المفتاح السري المطابق.

تخزّن السلسلة المفتاح العام فقط. ويبقى المفتاح السري عندك.

## فيمَ يُستخدم {#purpose}

* يستطيع الآخرون تشفير البيانات إلى حسابك دون قناة جانبية لطلب مفتاح منك أولًا.
* تستخدمه التطبيقات المبنية على حزمة [QoreSeal](#qoreseal) للتشفير إلى حساب بـ ML-KEM-1024.
* المفتاح <strong>ليس</strong> مفتاح توقيع. يواصل حسابك التوقيع بمفتاح ML-DSA-87 (انظر [التوقيع ما بعد الكمومي](/developer-guide/post-quantum-signing)).

## أين هو مفعّل {#liveness}

| الجزء | الشبكة الرئيسية (`qorechain-vladi`) | شبكة الاختبار (`qorechain-diana`) |
| --- | --- | --- |
| تسجيل مفتاح واحد لكل حساب أو استبداله أو إزالته (`pqc-kem-registry`) | مفعّل. كانت الميزة مفعّلة بالفعل عند القراءة في 21 ديسمبر 2026، قبل ترقية v3.3.0. | مفعّل |
| حسابات multisig التي تحمل مفتاحًا (`pqc-multisig-kem-key`) | مفعّل مع ترقية v3.3.0 (لم تكن مفعّلة على الشبكة الرئيسية عند القراءة في 21 ديسمبر 2026) | مفعّل |

تحقق من الاثنين بنفسك:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

ابحث عن `pqc-kem-registry` و`pqc-multisig-kem-key` مع `"enabled":true`.

## كيف يعمل {#how}

لكل حساب مفتاح منشور واحد على الأكثر. ثلاثة إجراءات:

| الإجراء | الرسالة | الأثر |
| --- | --- | --- |
| نشر | `MsgRegisterKEMKey` | يخزّن المفتاح. |
| استبدال | `MsgRegisterKEMKey` مرة أخرى | يستبدل المفتاح المنشور. تحمل الاستجابة `replaced: true`. |
| سحب | `MsgRemoveKEMKey` | يزيل المفتاح، فلا يستطيع المرسلون الجدد إيجاده. |

السحب لا يجعل البيانات التي شُفّرت إلى المفتاح من قبل غير مقروءة لك. من يحمل المفتاح السري يستطيع قراءتها.

تتطلب الرسالتان <strong>التوقيع الهجين</strong> للحساب (secp256k1 الكلاسيكي مع ML-DSA-87). ويجب أن يكون لدى الحساب مفتاح توقيع ما بعد كمومي مسجل بالفعل (انظر [تسجيل المفاتيح](/developer-guide/key-registration)). الحساب الذي لا مفتاح له لا يستطيع نشر مفتاح KEM.

## حقول الرسالة {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| الحقل | النوع | المعنى |
| --- | --- | --- |
| `sender` | string | عنوان الحساب (bech32). |
| `algorithm_id` | uint32 | خوارزمية تغليف المفتاح. ML-KEM-1024 هي `2`. |
| `public_key` | bytes | مفتاح التغليف كما يرمّزه FIPS 203 تمامًا. 1,568 بايت لـ ML-KEM-1024. |

للاستجابة حقل واحد، `replaced` (bool): هل استُبدل مفتاح سابق.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| الحقل | النوع | المعنى |
| --- | --- | --- |
| `sender` | string | عنوان الحساب (bech32). |

## حجم المفتاح والفحوص {#validation}

مفتاح ML-KEM-1024 العام <strong>1,568 بايت</strong>. ترفض السلسلة مفتاحًا بحجم خاطئ، ومفتاحًا فارغًا، والمفاتيح الضعيفة. ويُرفض أيضًا معرّف خوارزمية توقيع: فمفاتيح التوقيع تمر عبر `register-key-v2`.

## استخدام سطر الأوامر {#cli}

الأوامر أدناه مأخوذة من `qorechaind tx pqc --help` ومن مساعدة كل أمر. وفُحصت تدفقات التسجيل والإزالة أدناه حتى المعاملة غير الموقّعة (انظر [ما الذي اختُبر](#tested)).

1. أنشئ زوج مفاتيح. يُكتب المفتاح السري في `<home>/pqc/<name>.mlkem1024` (الصلاحية 0600) والمفتاح العام بجانبه باسم `<name>.mlkem1024.pub`. يطبع الأمر المفتاح العام بصيغة hex ويرفض الكتابة فوق مفتاح موجود.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   انسخ المفتاح السري احتياطيًا. فقدانه يعني فقدان الوصول إلى كل ما شُفّر إلى المفتاح المنشور.

2. ابنِ التسجيل كمعاملة غير موقّعة، ثم أضف التوقيع الهجين بـ `cosign` وأذِعها. `--pqc-key` هو اسم مفتاح ML-DSA-87 الذي أنشأته بـ `tx pqc gen-key`.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   يقبل `register-kem-key` أيضًا المفتاح العام كوسيط hex بدل `--kem-key`. والعَلَم `--algorithm` افتراضيه `mlkem1024`.

3. اقرأه من جديد (أي عنوان، دون توقيع):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. لاستبدال المفتاح، أنشئ زوجًا جديدًا باسم جديد ونفّذ الخطوة 2 مرة أخرى.

5. لسحبه:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

إرسال معاملة عادية موقّعة كلاسيكيًا فقط لا يعمل: تتطلب الرسالتان التوقيع الهجين، وليستا ضمن المجموعة الخاصة بالتسجيل فقط التي يجوز لحساب بلا مفتاح إرسالها.

## قراءة مفتاح (استعلام) {#query}

الإجابة نفسها متاحة بأربع طرق. العنوان bech32 (`qor1...`) أو hex بصيغة `0x`.

| الواجهة | الطلب |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| سطر الأوامر | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (نقطة EVM) | `qor_getKEMKey` مع العنوان معاملًا وحيدًا |

REST على شبكة الاختبار، لعنوان لم ينشر شيئًا:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

حين يوجد مفتاح تكون الإجابة `found: true` وكائن `key` فيه `address` و`algorithm_id` و`algorithm_name` و`public_key` (base64 في REST) و`registered_height` (ارتفاع التسجيل الذي نشر المفتاح الحالي؛ والاستبدال يعيد ضبطه). العنوان المشوّه يعيد HTTP 400.

تجيب طريقة JSON-RPC على نقطة EVM بالمفتاح بصيغة hex بـ `0x`:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## حسابات multisig {#multisig}

يمكن لحساب multisig ما بعد كمومي أن يحمل مفتاح KEM واحدًا أيضًا. ميزة البروتوكول هي `pqc-multisig-kem-key`. تُستخدم الرسالتان نفسهما، موقّعتين بتوقيع k من n الخاص بالـ multisig: k أعضاء على الأقل في الطبقة الكلاسيكية وk على الأقل في الطبقة ما بعد الكمومية، والأعضاء أنفسهم في الطبقتين. لا يستطيع عضو واحد أن ينشر المفتاح أو يستبدله أو يسحبه. ويجب أن تكون مجموعة أعضاء الـ multisig ما بعد الكمومية مسجلة أولًا بـ `tx pqc multisig-register`.

خطوات سطر الأوامر هي تدفق multisig في `qorechaind tx pqc`:

1. ابنِ الرسالة من الـ multisig: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. ينفّذ كل عضو ما بعد كمومي `multisig-sign`، وتُضمّ التواقيع بـ `multisig-combine`.
3. ينفّذ الأعضاء الكلاسيكيون كل منهم `multisig-classical-sign`، ويذيع `multisig-assemble` النتيجة.

هذه الأوامر موجودة في مساعدة سطر الأوامر. وهذا التسلسل لرسالة KEM <strong>لم يُشغَّل</strong> على شبكة الاختبار (انظر [ما الذي اختُبر](#tested)).

نموذج الثقة: تسجل السلسلة أي مفتاح نشرته العتبة. ولا تستطيع تقسيم فك التشفير. لدى ML-KEM مفتاح سري واحد، ومن يحمله يقرأ كل ما شُفّر إلى الـ multisig. يقرر الأعضاء كيف يُحفظ ذلك السر (أمين واحد، أو حصص، أو خدمة عتبة). وعلى المرسلين أن يعدّوا البيانات المشفّرة إلى multisig مقروءة لمن يحمل ذلك السر. وعند تغيّر الحفظ تنشر العتبة مفتاحًا جديدًا. وتبقى البيانات المشفّرة إلى المفتاح القديم مقروءة لحامله.

## الغاز والرسوم {#gas}

الرسالتان معاملتان عاديتان. حد الغاز الافتراضي في سطر الأوامر 200,000 وتتبع الرسوم قواعد سعر الغاز العادية (انظر [معاملات السلسلة](/appendix/chain-parameters)). الغاز المستخدم على شبكة الاختبار في 21 ديسمبر 2026، مع توقيع هجين: التسجيل 247,040، والاستبدال 253,670، والإزالة 168,208 (تشمل فحص التوقيع). استخدم `--gas auto` أو `--dry-run` للتقدير لحسابك.

## الأخطاء {#errors}

مساحة الشيفرة `pqc`. هذه هي الرموز التي قد تعيدها رسالة KEM، من تسجيلات أخطاء الوحدة. شوهد الرمزان 252 و253 على شبكة الاختبار كرفض عند المحاكاة (انظر [ما الذي اختُبر](#tested))؛ ولم تُستثر الأخرى.

| الرمز | الرسالة | متى |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | ميزة `pqc-kem-registry` معطلة. |
| 251 | invalid KEM public key | حجم خاطئ، أو فارغ، أو مفتاح ضعيف. |
| 252 | no KEM key published for this account | `MsgRemoveKEMKey` دون مفتاح منشور. |
| 253 | this KEM key is already published for this account | نشر المفتاح نفسه مرة أخرى. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | لا مفتاح توقيع للمرسل (أو هو multisig قبل `pqc-multisig-kem-key`). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | رسالة KEM الخاصة بـ multisig لم يوقّعها k أعضاء في الطبقتين. |

وتُرفض الرسالة أيضًا داخل منحة authz: الحساب نفسه وحده يتولى مفتاحه.

## من TypeScript {#sdk}

مع `@qorechain/sdk` 0.16.1 (يجب أن يكون مفتاح الحساب مسجلًا بالفعل، مثلًا بـ `ensurePqcRegistered`):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

يستخدم `registerKemKey` ML-KEM-1024 افتراضيًا ويفحص المفتاح قبل الإرسال. وفي لغات SDK الأخرى الرسائل نفسها ومساعد قراءة (Python `qorsdk.kem.fetch_kem_key`، وGo `messages.NewRegisterKEMKey`، وRust `msg::pqc::register_kem_key`، وJava `KemRegistry.registerKemKey`). ولحساب multisig استخدم الرسالة نفسها مع `sender` هو حساب الـ multisig، موقّعة عبر مسار التوقيع الهجين متعدد الموقّعين.

## للتطبيقات اللامركزية: ابحث عن مفتاح وشفّر إليه {#dapps}

1. اقرأ مفتاح المستلم بمسار REST أو `qor_getKEMKey`. إذا كانت `found` تساوي false فالمستلم لم ينشر مفتاحًا.
2. فُكّ ترميز `public_key` (base64 في REST، hex بـ `0x` في JSON-RPC) إلى بايتات. تحقق من أن الطول 1,568.
3. غلّف إليه، ثم استخدم السر المشترك ذا 32 بايت مفتاحًا للتشفير المتماثل. أرسل النص المشفّر (1,568 بايت) مع رسالتك.
4. يفك المستلم التغليف بالمفتاح السري ويحصل على السر المشترك نفسه.

مثال محلي مع `@qorechain/pqc` 0.2.5، شُغّل في 21 ديسمبر 2026:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

السر المشترك مفتاح لا رسالة. لا ترسله، واشتق منه مفتاح التشفير باشتقاق مفاتيح سليم.

### QoreSeal {#qoreseal}

تؤدي `@qorechain/qoreseal` (الإصدار 0.2.1 على npm عند الفحص) هذا عنك: ML-KEM-1024 مع وضع هجين مع X25519، ومظاريف متعددة المستلمين، ومساعدات لقراءة السجل (`@qorechain/qoreseal/network`). جولة محلية للختم والفتح، شُغّلت في 21 ديسمبر 2026:

```js
import { generateSealKeys, open, recipientOf, seal } from "@qorechain/qoreseal";

const keys = generateSealKeys();
const envelope = seal({
  chainId: "qorechain-diana",
  purpose: "chat",
  recipients: [recipientOf(keys)],
  plaintext: new TextEncoder().encode("hello"),
});
const out = open({ chainId: "qorechain-diana", purpose: "chat", envelope, keys });
// new TextDecoder().decode(out) === "hello"
```

الحمولة وحدها هي السرية. تبقى العناوين والمبالغ والتوقيت والأحجام علنية. وتذكر الحزمة أن بنيتها بانتظار مراجعة خارجية قبل 1.0. اقرأ ملف README الخاص بها قبل أن تعتمد عليها.

## QoreX 1.2.9: نافذة مفتاح ML-KEM {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

يستطيع QoreX 1.2.9 (تطبيق iOS وAndroid)، و0.4.9 (إضافة Chrome وFirefox)، و1.8.6 (Safari) نشر مفتاح ML-KEM-1024 لحسابك واستبداله وسحبه. سجل مفاتيح ML-KEM مفعّل على الشبكة الرئيسية منذ v3.2.5؛ ويمكن لحسابات multisig أن تحمل مفتاح KEM ابتداءً من v3.3.0. انظر أيضًا [ما الجديد في QoreX 1.2.9](/qorex/whats-new-129).

المفتاح مفتاح تشفير عام. يستخدمه الآخرون ليرسلوا إلى الحساب بيانات لا يفتحها إلا مالكه. هو لا يوقّع شيئًا ولا يستطيع نقل الأموال.

### كيف ينشئ QoreX المفتاح {#qorex-derivation}

ينشئ QoreX المفتاح من عبارة الاسترداد، فلا يُخزَّن أي سر في أي مكان ولا حاجة إلى نسخة احتياطية منفصلة. هذه هي القاعدة التي يستخدمها QoreX:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` هي بايتات عنوان الحساب (البايتات المفكوك ترميزها من bech32 للعنوان `qor1`، لا النص).
* بذرة BIP-39 هي البذرة القياسية لعبارة الاسترداد (العبارة بصيغتها القانونية: NFKD، مسافات مفردة، أحرف صغيرة)، مع عبارة مرور فارغة.
* `generation` تساوي 0 للمفتاح الأول وتزيد بواحد عند كل استبدال. لا تُخزَّن على السلسلة. يعيد القارئ حساب الأجيال من 0 إلى 63 ويحتفظ بالتي تساوي المفتاح المنشور.
* المستوى ML-KEM-1024 (معرّف الخوارزمية `2`)، والمفتاح العام 1,568 بايت.

<strong>متجه اختبار.</strong> عبارة اختبار BIP-39 العامة (الكلمة `abandon` 23 مرة، ثم `art`، وعبارة مرور فارغة) مع أول حساب أصلي لها، `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (نوع العملة 118، المسار `m/44'/118'/0'/0/0`)، تعطي:

| الجيل | أول 16 بايت من `seed64` | أول 16 بايت من المفتاح العام | SHA-256 للمفتاح العام ذي 1,568 بايت |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

لا تستخدم هذه العبارة أبدًا لحساب حقيقي. أُعيد إنتاجه في 21 ديسمبر 2026 بـ `@noble/hashes` و`@scure/bip39` و`@noble/post-quantum` (`ml_kem1024.keygen(seed64)`):

```js
import { shake256 } from "@noble/hashes/sha3.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToSeedSync } from "@scure/bip39";
import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { bech32 } from "@scure/base";

const phrase = Array(23).fill("abandon").concat(["art"]).join(" ");
const addr = bech32.fromWords(bech32.decode("qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza").words);
const bip39Seed = mnemonicToSeedSync(phrase, "");

for (const generation of [0, 1]) {
  const gen = new Uint8Array(4);
  new DataView(gen.buffer).setUint32(0, generation, false); // big-endian
  const input = Buffer.concat([
    Buffer.from("qorechain-kem-v1"), Buffer.from([addr.length]), Buffer.from(addr), gen, Buffer.from(bip39Seed),
  ]);
  const seed64 = shake256(input, { dkLen: 64 });
  const { publicKey } = ml_kem1024.keygen(seed64);
  console.log(generation, Buffer.from(sha256(publicKey)).toString("hex"));
}
```

هذه قاعدة QoreX. قد تشتق أدوات أخرى المفاتيح بطريقة مختلفة اليوم، فالمفتاح الذي تنشئه أداة أخرى ليس المفتاح نفسه. وإذا احتجت المفتاح نفسه خارج QoreX، فاستخدم مسار الاسترداد في QoreX (استعد عبارة الاسترداد نفسها في QoreX) أو اتبع القاعدة أعلاه حرفيًا.

### النشر والاستبدال والسحب {#qorex-flow}

في الإضافة، افتح <strong>Encryption key (ML-KEM)</strong> من الشاشة الرئيسية. وفي التطبيق افتح شاشة <strong>Security</strong>؛ ويظهر قسم المفتاح عندما يكون مفتاح الحساب ما بعد الكمومي مسجلًا. تشرح الشاشة المفتاح وتقرأ الشبكة.

1. <strong>النشر.</strong> دون مفتاح، تقول الشاشة "No encryption key is published for this account." اضغط <strong>Publish key</strong>. يتحول الزر إلى <strong>Tap again to confirm</strong>. الضغطة الثانية توقّع وترسل. ويطلب التطبيق أيضًا Face ID أو بصمة إصبعك.

   ![شاشة الإضافة دون مفتاح منشور](/img/qorex/qorex-kem-1-no-key.png)

   ![الشاشة نفسها بعد الضغطة الأولى، تعرض Tap again to confirm](/img/qorex/qorex-kem-2-confirm.png)

2. <strong>تم.</strong> تقول الشاشة "Published. Network fee: X." ثم تقول إن المفتاح منشور، مع ارتفاع الكتلة، وتعرض <strong>Replace key</strong> و<strong>Withdraw key</strong>. بحسب القياس على شبكة الاختبار، يكلّف النشر نحو 0.048 QOR.

   ![شاشة الإضافة بعد النشر](/img/qorex/qorex-kem-3-published.png)

3. <strong>الاستبدال.</strong> ينشر المفتاح التالي (الجيل التالي). الضغطتان نفسهما.

4. <strong>السحب.</strong> يزيل المفتاح من السجل. يقول QoreX "Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase."

   ![شاشة الإضافة بعد السحب](/img/qorex/qorex-kem-4-withdrawn.png)

لقطات الشاشة من الإضافة على شبكة الاختبار (يشير الشريط البرتقالي إلى رموز اختبار).

إذا كان الحساب يحمل مفتاح ML-KEM لم تنشئه عبارة الاسترداد هذه، تقول الإضافة: "This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."

وإذا دوّرت مفتاح توقيعك ما بعد الكمومي بينما مفتاح ML-KEM ما زال منشورًا، يقول QoreX: "Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."

### الأخطاء {#qorex-errors}

تظهر الأخطاء تحت النص ولا يُرسل شيء. الحالات: لا QOR للرسم ("This account has no QOR on this network yet, so it cannot pay the network fee.")، أو تعذر الوصول إلى الشبكة، أو رفض الشبكة للرسالة (يظهر بكلمات واضحة).

### الحدود في QoreX 1.2.9 {#qorex-limits}

* لا توجد شاشة ML-KEM لحسابات Ledger وmultisig في 1.2.9.
* السحب لا يجعل البيانات المرسلة بالفعل إلى المفتاح القديم غير مقروءة: ما زالت عبارة الاسترداد تفتحها.

## الحدود {#limits}

* مفتاح واحد لكل حساب. التسجيل الجديد يستبدل القديم.
* تخزّن السلسلة المفتاح العام فقط. ولا تستطيع استرداد مفتاح سري ضائع.
* سحب مفتاح لا يحمي البيانات المشفّرة إليه من قبل.
* المفتاح ليس دليلًا على أن مالكه يستطيع فك التشفير: الحساب الذي ينشر مفتاحًا لا يستطيع استخدامه لا يمنع إلا نفسه من الاستلام.
* التشفير يحمي الحمولة فقط. من يتحدث إلى من، ومتى، وكم، يبقى مرئيًا على السلسلة.

## ما الذي اختُبر {#tested}

في 21 ديسمبر 2026، على شبكة الاختبار `qorechain-diana`، من حساب اختبار ممول:

* إنشاء زوج مفاتيح بـ `gen-kem-key` (المفتاح العام 1,568 بايت؛ والتشغيل الثاني بالاسم نفسه يرفض الكتابة فوقه). وبُنيت معاملتا `register-kem-key` و`remove-kem-key` غير الموقّعتين بـ `--generate-only`.
* التوقيع بـ TypeScript SDK (هجين): التسجيل عند الارتفاع 12,210,268 (المعاملة `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`)، وأعاد الاستعلام المفتاح، والاستبدال بمفتاح ثانٍ عند الارتفاع 12,210,270 (المعاملة `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`)، وأعاد الاستعلام المفتاح الثاني، والإزالة عند الارتفاع 12,210,273 (المعاملة `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* رُفض نشر المفتاح نفسه مرة أخرى، والإزالة دون مفتاح منشور، برسالتي الرمزين 253 و252.
* قراءات REST وسطر الأوامر و`qor_getKEMKey`؛ وقراءات ميزات البروتوكول على الشبكتين؛ والأمثلة المحلية لـ `@qorechain/pqc` و`@qorechain/qoreseal`.

لم يُختبر: مسار إذاعة `cosign` عبر سطر الأوامر لهاتين الرسالتين، وتدفق multisig، ورموز الأخطاء 250 و251 و254 و360.
