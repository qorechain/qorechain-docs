---
slug: /developer-guide/recovery-envelope
title: QoreChain Recovery Envelope v1
sidebar_label: Recovery Envelope v1
---

# QoreChain Recovery Envelope، الإصدار 1

صيغة محايدة تجاه المحفظة للاسترداد الاجتماعي الآمن كمّيًا. يُقسَّم مفتاح الاسترداد الخاص بالمالك بين الحرّاس (guardians)، ويُختم كل جزء لحارس باستخدام ML-KEM-1024. أما المُرحِّل (relay) الذي ينقل الأظرف (envelopes) فلا يرى سوى النص المشفّر. يمكن لأي محفظة QoreChain تتبع هذا المستند أن تعمل حارسًا لمستخدمي أي محفظة أخرى تتبعه.

الإصدار 1 لا يتغير أبدًا. أي تغيير يحصل على تسميات جديدة وإصدار جديد. تسميات KDF أدناه هي سلاسل بايتات ثابتة في الإصدار 1، وتبقى كما هي حرفيًا في كل المحافظ.

## العمليات الأساسية {#primitives}
- SHAKE-256 (FIPS 202)، وطول المخرجات محدد عند كل استخدام.
- AES-256-GCM، متجه IV بطول 12 بايت، ووسم بطول 16 بايت يُلحق بالنص المشفّر (تخطيط WebCrypto)، بلا AAD.
- ML-KEM-1024 (FIPS 203): المفتاح العام 1568 B، النص المشفّر 1568 B، السر المشترك 32 B.
- مشاركة الأسرار لشامير (Shamir) على GF(2^8)، وكثير حدود AES هو 0x11B، بايتًا ببايت. فهرس الجزء x = 1..n (بايت واحد، 1..255)؛ وبايتات y بطول السر نفسه. المعامل 0 هو بايت السر؛ وتتم إعادة البناء بطريقة لاغرانج عند x = 0.
- الترميز على الشبكة: base64 (القياسي، مع الحشو) لكل حقل بايتات.

## الإعداد (جهاز المالك) {#setup}
1. RK = 32 بايتًا عشوائيًا (مفتاح الاسترداد).
2. الكتلة (Blob): iv = 12 بايتًا عشوائيًا؛ ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. تقسيم RK بنظام t من n (`2 <= t <= n`، `n >= 2`، `n <= 255`).
4. commitSalt = 16 بايتًا عشوائيًا. لكل جزء i: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. لكل حارس g يملك المفتاح العام ML-KEM-1024 المسمى pk_g ويحتفظ بالجزء i:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 بايتًا عشوائيًا؛ sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. مسح RK و ss.

JSON الخاص بـ RecoveryBlob: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. يحتفظ المالك بالكتلة. ويحتفظ المُرحِّل بالأظرف ولا يملك أي جزء بصيغة واضحة أبدًا.

## الاسترداد {#recovery}
1. ينشئ الجهاز المستردّ زوج مفاتيح جلسة مؤقتًا من نوع ML-KEM-1024 ويعرض SAS = sessionFingerprint(sessionPk):
   d = SHAKE-256(sessionPk, 8)؛ n = قيمة u32 بترتيب big-endian من d[0..4]؛ SAS = "AAA-BBB-CCC" حيث AAA = floor(n/1e6) mod 1000 و BBB = floor(n/1e3) mod 1000 و CCC = n mod 1000، وكل منها مُمَلّأ بالأصفار إلى 3 خانات.
2. يتحقق كل حارس من SAS الذي يقرؤه المالك عبر قناة أخرى، ثم يفتح ظرفه (بالـ KDF نفسها، والتسمية "guardian-envelope")، ويعيد ختم الجزء إلى sessionPk:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - iv جديد؛ sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. يفتح الجهاز كل SealedShare ويتجاهل أي جزء لا يطابق التزامه (commitment) أو يتكرر فهرسه. وعند توفر عدد من الأجزاء الصالحة لا يقل عن العتبة يدمجها ثم يفك تشفير الكتلة. ويمثل وسم GCM الفحص الأخير.
4. ينبغي للمحافظ إضافة قفل زمني (مثلًا 48 ساعة) والسماح للمالك بإلغاء طلب الاسترداد خلاله.

## مفاتيح الحرّاس {#guardian-keys}
يأتي المفتاح العام ML-KEM-1024 للحارس من سجل مفاتيح KEM في QoreChain: المفتاح الذي نشره حساب الحارس عبر MsgRegisterKEMKey (الاستعلام `/qorechain/pqc/v1/kem/{address}`). ويعمل مفتاح الحارس المتبادل مباشرة بين الأجهزة بالطريقة نفسها: فصيغة الظرف لا تعتمد على مصدر المفتاح.

## متجهات الاختبار {#test-vectors}
التغليف (encapsulation) في ML-KEM عشوائي (فالمكتبات لا تقبل أي رسالة مدخلة)، لذلك يُفحص طبقة KEM بدورة كاملة (round trip)، وتُفحص الطبقات التي فوقها بمدخلات ثابتة.

المدخلات: masterSeed = 0x11 x 64؛ RK = 0x22 x 32؛ Shamir بقيمة t = 2 و n = 3، وبايتات المعاملات من تسلسل البايتات c_k = (37k + 5) mod 256، حيث k = 0,1,2,... (تُؤخذ t-1 لكل بايت من السر، بالترتيب)؛ iv الكتلة = 0x33 x 12؛ commitSalt = 0x44 x 16؛ زوج مفاتيح الحارس = ML-KEM-1024.KeyGen(d||z = 0x55 x 64)؛ زوج مفاتيح الجلسة = KeyGen(0x88 x 64)؛ الأسرار المشتركة المعطاة ss_guardian = 0x66 x 32 و ss_session = 0x99 x 32؛ iv الظرف = 0x77 x 12 (لختم الجزء 1)؛ iv الجلسة = 0xaa x 12 (لختم الجزء 2).

- share 1: 27086d56bb9cc12a0f7055bee3c429127758bde6cb2c117a5f80e5ce331479a2
- share 2: 2876bcca0b45ff327886cc01bbf5344288d607b1eb3e4492d87db7e1004e9439
- share 3: 2d5cf3be92fb1c3a55d4bb9d7a133f72ddac9875023077caa5df700d1178cfb9
- commitment[1]: 18a18e05440702dce65dd4e7bce1f145fcccb16aa6db9609c199dea462f4813f
- blob ct||tag: 67d2d7fb643d677919fc8a6104c01c8334b07a9649a178e01bc639e78f9e136c9af9be46e02ac59556bc24e3c6bfaddb918cb898e78fac10aa4315c9a83f0b0b7b880273b7e0d7946c2e419912c0ac1f
- guardian-envelope key from ss_guardian: 8a75a92d40d2a7473ae49cd8650504da8df9f5724ff6b860f967964c4de7ed35
- sealed share 1 (ct||tag): bdc385224935b1db38e579a9d608ac6b53d336db48c4ae63a9c056bf8030ffab2b003d1d9ab939dab3eb9ff7b2da9bc2
- session-reseal key from ss_session: 63ee15c9aebecfa84b91859d52f68c8b7913d2bc51240d71ee0bd4267a64cf63
- session sealed share 2: 1f7dbfe1414a21d845a5681b51c70570a19b3bf0441061a51386ecacd3ab4e0165f8f6a4d803681aacf6687a2d2d4d60
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (يفحص معالجة بذرة KeyGen)
- SAS of the session public key: 440-798-035

ينبغي لأي تنفيذ مطابق أيضًا أن يختم بتغليف حقيقي إلى زوجي المفاتيح هذين، ويفتح الجزأين، ويتحقق من التزاميهما، ويعيد بناء masterSeed.
