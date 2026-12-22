---
slug: /getting-started/first-transaction
title: المعاملة الأولى
sidebar_label: المعاملة الأولى
sidebar_position: 5
---

# المعاملة الأولى

يرشدك هذا الدليل خلال إرسال رموز QOR، والاستعلام عن المعاملات، والتفاعل مع QoreChain عبر واجهاتها الأصلية و EVM و SVM.

:::note
تستخدم الأوامر أدناه شبكة **`qorechain-diana`** للاختبار (معرّف سلسلة EVM **9800**). الشبكة الرئيسية (**`qorechain-vladi`**، معرّف سلسلة EVM **9801**) أُطلقت أول مرة في 7 يونيو 2026 (أول كتلة في السلسلة الحالية في 29 يونيو 2026) وتشغّل الإصدار v3.3.0 منذ 22 ديسمبر 2026 (وتعمل شبكة الاختبار بالإصدار v3.3.0 منذ 8 ديسمبر 2026). استبدل معرّف سلسلة الشبكة الرئيسية ونقاط النهاية من صفحة **الاتصال بالشبكة الرئيسية** عند إجراء المعاملات على الشبكة الرئيسية.
:::

## التحقق من رصيدك

قبل إرسال الرموز، تحقّق من رصيد حسابك:

```bash
qorechaind query bank balances qor1youraddress... --output json
```

تتضمّن الاستجابة جميع فئات الرموز التي يحتفظ بها الحساب. تُعرض أرصدة QOR بوحدة `uqor` (ميكرو-QOR)، حيث **1 QOR = 1,000,000 uqor**.

## إرسال QOR {#send-qor}

يُرسل حساب QoreChain على مسار Cosmos بـ **توقيع هجين**: توقيع secp256k1 الكلاسيكي بالإضافة إلى توقيع ML-DSA-87 (Dilithium-5). يتم رفض أمر `qorechaind tx bank send ... -y` العادي، لذا تُبنى الحوالة غير موقَّعة ثم تُوقَّع توقيعًا مشتركًا. تحتاج إلى مفتاح ما بعد كمومي مسجَّل على حسابك مرة واحدة (انظر [سجّل مفتاحك ما بعد الكمومي](#register-pqc-key) أدناه)، وإلى ملف `qorechaind` الثنائي الرسمي للإصدار من [download.qore.host](https://download.qore.host) (فالملف الثنائي المبني من الشجرة المصدرية العامة لا يستطيع إنشاء توقيع Dilithium أو تطبيقه).

```bash
# 1. Build the unsigned transaction (the fee is fixed here, because cosign signs the fee in this file)
qorechaind tx bank send mykey qor1recipient... 1000000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --generate-only > tx.json

# 2. Add the ML-DSA-87 signature and broadcast
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

يرسل هذا **1 QOR** (1,000,000 uqor) إلى عنوان المستلم، مع دفع رسوم قدرها 60,000 uqor (0.06 QOR). الحد الأدنى للشبكة هو **0.1 uqor لكل وحدة غاز**، لذا يجب ألا تقل الرسوم عن حد الغاز مضروبًا في 0.1: فـ `--gas 400000` يتطلب `--fees 40000uqor` أو أكثر. تدفع الأمثلة 0.15 uqor لكل وحدة غاز (`--fees 60000uqor`): فمنذ v3.2.8 يرتّب الـ mempool المعاملات بحسب الرسوم لكل وحدة غاز، لذا تنتظر الحوالة التي تدفع الحد الأدنى بالضبط خلف غيرها عندما تكون الكتل مزدحمة. تستهلك الحوالة الموقَّعة هجينيًا عادةً ما بين 160,000 و240,000 وحدة غاز لأن التوقيع يضيف نحو 4.7 كيلوبايت إلى المعاملة. يسأل `cosign` العقدة عن صيغة البايتات الموقَّعة التي تتحقق منها الشبكة، لذا يعمل الأمر نفسه على الشبكتين.

### سجّل مفتاحك ما بعد الكمومي {#register-pqc-key}

يُسجَّل المفتاح ما بعد الكمومي **صراحةً**، مرة واحدة لكل حساب. لا تسجّله السلسلة نيابةً عنك عند أول معاملة. ويجوز توقيع معاملة التسجيل نفسها (وكذلك ترحيل المفتاح) بالمفتاح الكلاسيكي وحده كي يتمكن الحساب الجديد كليًا من البدء:

```bash
# generate the ML-DSA-87 key (stored under ~/.qorechaind/pqc/mypqc.dilithium, mode 0600, not encrypted)
qorechaind tx pqc gen-key mypqc

# register the printed public key for your account, with a proof of possession
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

يسمّي `--pqc-key` المفتاح المحلي الناتج من `gen-key` أو `recover-key`، وتستخدمه واجهة سطر الأوامر لإرفاق **إثبات حيازة**. يعمل هذا الأمر على الشبكتين (منذ v3.2.3). ومن v3.3.0 (شبكة الاختبار منذ 8 ديسمبر 2026، والشبكة الرئيسية من الارتفاع 4,881,500) تشترط الشبكتان الإثبات: يُرفض التسجيل بدونه قبل دخوله كتلة، فلا تُحتسب رسوم، ويُرفض الإثبات غير الصالح الذي يصل إلى كتلة بالرمز 231 في `pqc` وتُحتسب الرسوم. ولا يستطيع الأمر القديم `tx pqc register-key` حمل إثبات، لذا ترفضه الشبكتان. أما الحساب الذي لديه مفتاح مسجَّل بالفعل فلا يحتاج إلى أي إجراء. ومنذ v3.2.3 ترفض السلسلة أيضًا المفاتيح الضعيفة والمنحلّة والمستخدمة سابقًا.

احتفظ بنسخة احتياطية من ملف مفتاح PQC بعناية مماثلة لعبارة الاسترداد؛ إذ يمكن إعادة اشتقاقه من العبارة باستخدام `qorechaind tx pqc recover-key`. يتولى [QoreX](/qorex/overview) و QoreChain SDK تسجيل المفتاح نيابةً عنك. راجع [إعداد المحفظة](/getting-started/wallet-setup) للاطّلاع على التدفق الهجين الكامل.

:::caution تتطلّب تحويلات Cosmos توقيع PQC هجينًا
في مسار Cosmos، إعداد الشبكة هو `hybrid_signature_mode = required` (على الشبكتين). يتم **رفض** المعاملة الكلاسيكية فقط. لإنتاج التوقيع الهجين خارج واجهة سطر الأوامر، تقوم مكتبة [**qorechain-pqc**](/developer-guide/post-quantum-signing) مفتوحة المصدر (`hybridSignBytes`) و QoreChain SDK بالمكافئ في الشيفرة.
:::

بعد قبول المعاملة الموقَّعة توقيعًا مشتركًا، تُعيد واجهة سطر الأوامر تجزئة المعاملة.

## المعاملة الأولى لحساب جديد {#first-tx-pqc}

ابتداءً من الإصدار **v3.2.8** (على شبكة الاختبار منذ 12 نوفمبر 2026، وعلى الشبكة الرئيسية منذ 18 نوفمبر 2026) يجب أن تكون أول معاملة لحساب جديد **تسجيل مفتاحه ما بعد الكمومي**، موقَّعًا بالمفتاح الكلاسيكي وحده: `MsgRegisterPQCKey` (V1) أو `MsgRegisterPQCKeyV2`. ومن v3.3.0 إثبات الحيازة مطلوب على الشبكتين (الشبكة الرئيسية من الارتفاع 4,881,500)، لذا يُقبل V2 فقط؛ وقبل v3.3.0 كان اختياريًا على الشبكة الرئيسية. وتُرفقه الخطوات أدناه، ويُسجَّل المفتاح المُثبَت بوصفه `possession_proven` (وهو ما قد تشترطه العقود، انظر [إثبات الحيازة](/architecture/post-quantum-security#proof-of-possession)). أي معاملة أولى أخرى من حساب لا مفتاح مسجَّل له تُرفض. ينطبق هذا على حساب جديد مُوّل لكنه لم يرسل شيئًا قط؛ أما الحساب الذي لديه مفتاح مسجَّل فلا يتأثر.

**لماذا يهم هذا.** كل معاملة لاحقة في مسار Cosmos تُوقَّع توقيعًا هجينًا (secp256k1 مع ML-DSA-87)، ولا تستطيع السلسلة التحقق من جزء ML-DSA-87 إلا مقابل مفتاح تعرفه أصلًا. والتسجيل هو المعاملة الوحيدة التي لا تستطيع حمل هذا التوقيع بعد، فهي المعاملة الوحيدة التي تقبلها السلسلة بتوقيع كلاسيكي وحده، ويجب أن تأتي أولًا. إذا أرسلت تحويلًا أو تفويضًا أو استدعاء عقد قبل التسجيل تُرفض المعاملة وتسجّل أولًا.

### سجّل المفتاح

في واجهة سطر الأوامر استخدم `register-key-v2` تمامًا كما في [سجّل مفتاحك ما بعد الكمومي](#register-pqc-key) أعلاه (يجب توليد المفتاح أولًا بـ `qorechaind tx pqc gen-key mypqc`):

```bash
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

مع TypeScript SDK (الإصدار 0.9.0 أو أحدث) تقرأ `ensurePqcRegistered` حالة المفتاح أولًا، وتتخطى المعاملة إذا كان مفتاحك مسجَّلًا أصلًا، وتُرفق إثبات الحيازة، وترسل التسجيل بتوقيع كلاسيكي من تلقاء نفسها:

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  ensurePqcRegistered,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host", rpc: "https://rpc-testnet.qore.host" },
});
const account = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const tx = await client.connectTx(signer, { pqcKeypair });

const res = await ensurePqcRegistered(tx, {
  pqcKeypair,
  rest: client.network.endpoints.rest,
  fee: { amount: [{ denom: "uqor", amount: "90000" }], gas: "600000" },
});
console.log(res.alreadyRegistered ? "already registered" : res.txHash);
```

إذا كنت تحتاج الرسالة فقط (مثلًا لتضمينها في جسم معاملتك الخاص) فإن `buildRegisterPqcKeyMsg(sender, { pqcKeypair, ecdsaPubkey, proofOfPossession })` تعيد `MsgRegisterPQCKeyV2` من دون إرسالها.

لدى بقية الـ SDK المساعد المتساوي القوة (idempotent) نفسه، وكلها تقرأ حالة المفتاح عبر REST أولًا ولا تسجّل أبدًا بلا فحص:

| اللغة | المساعد |
| --- | --- |
| Python | `qorsdk.pqc_dx.ensure_pqc_registered(account=..., pqc_keypair=..., chain_id=..., account_number=..., sequence=..., rest_url=..., fee=...)` |
| Go | `pqcdx.New(pqcdx.Signer{...}, pqcdx.Options{}).EnsurePQCRegistered(pqcdx.RegisterOptions{})` |
| Rust | `PqcDx::ensure_pqc_registered().await` |
| Java | `PqcDx.ensurePqcRegistered(signer, broadcaster, qor, new PqcDx.EnsureOptions())` |

للإعداد الكامل للموقِّع في كل لغة راجع مرجع الـ SDK لتلك اللغة. يحتاج التسجيل إلى أن يملك الحساب QOR كافيًا لدفع الرسم، فموّل الحساب الجديد قبل التسجيل.

**جُرِّب على شبكة الاختبار.** في 12 نوفمبر 2026 (الإصدار v3.2.8) أرسل حساب eth-native جديد يملك 500 QOR التسجيل أولًا (SDK 0.13.0، بتوقيع كلاسيكي، مع إثبات الحيازة): الرمز 0، والغاز المستخدم 299,233 تحت حد 600,000 ورسم 90,000 uqor. ثم استخدم أول تحويل له بتوقيع هجين 187,494 غاز تحت حد 400,000 (الرسم 60,000 uqor). وأظهرت قراءة المعاملة من `GET /cosmos/tx/v1beta1/txs/{hash}` الرمز 0، والامتداد `/qorechain.pqc.v1.PQCHybridSignature` الحامل لتوقيع ML-DSA-87 بحجم 4,627 بايت، والحدثين `pqc_verify` (`hybrid_mode=required`) و`pqc_hybrid_verify` (`status=verified`). أما القاعدة القائلة إن التسجيل يجب أن يكون أول معاملة فقد أُخذت من فريق السلسلة؛ ولم تُجرَّب معاملة أولى من نوع آخر.

### قدّر الرسوم مع احتساب التوقيع

يضيف التوقيع الهجين نحو **4.7 كيلوبايت** إلى المعاملة، وتتقاضى السلسلة **رسوم تحقّق** مقابله، لذا تكون الرسوم المقدَّرة من نسخة غير موقّعة أو موقّعة كلاسيكيًا أقل من اللازم. حاكِ المعاملة مع تضمين التوقيع الهجين، أو دع حزمة SDK تقوم بذلك: الرسوم الافتراضية في عميل TypeScript هي `"auto"`، وهي تحاكي المعاملة الهجينة وتضبط حدّ الغاز من النتيجة.

```ts
import { toBase } from "@qorechain/sdk";

// "auto" is the default: the client simulates the hybrid transaction itself.
await tx.bankSend("qor1recipientaddress...", [{ denom: "uqor", amount: toBase("1.5") }]);
```

| المعاملة | الغاز المعتاد | مثال على الرسوم بسعر 0.15 uqor لكل وحدة غاز |
| --- | --- | --- |
| تحويل بتوقيع هجين | نحو 160,000 إلى 240,000 | من 24,000 إلى 36,000 uqor |
| تسجيل المفتاح | نحو 600,000 (حدّ يجب ضبطه) | 90,000 uqor |

**اختُبر على شبكة الاختبار.** في 12 نوفمبر 2026 (الإصدار v3.2.8) أرسل حساب جديد أصيل من نوع eth برصيد 500 QOR معاملة التسجيل أولًا (SDK 0.13.0، بتوقيع كلاسيكي، مع إثبات الحيازة): الرمز 0، وغاز مستخدم 299,233 ضمن حدّ 600,000، ورسوم 90,000 uqor. ثم استخدم أول تحويل له بتوقيع هجين 187,494 من الغاز ضمن حدّ 400,000 (الرسوم 60,000 uqor). وعند قراءة المعاملة من `GET /cosmos/tx/v1beta1/txs/{hash}` ظهر الرمز 0، وامتداد `/qorechain.pqc.v1.PQCHybridSignature` الذي يحمل توقيع ML-DSA-87 بحجم 4,627 بايتًا، والحدثان `pqc_verify` (`hybrid_mode=required`) و`pqc_hybrid_verify` (`status=verified`). أما قاعدة أن يكون التسجيل هو المعاملة الأولى فقد أُخذت من فريق السلسلة؛ ولم تُجرَّب معاملة أولى من نوع آخر.

الحدّ الأدنى للشبكة هو 0.1 uqor لكل وحدة غاز؛ ومنذ v3.2.8 يرتّب mempool المعاملات حسب الرسوم لكل وحدة غاز، لذا فإن دفع مبلغ يزيد قليلًا على الحدّ الأدنى يمنع المعاملة من الانتظار خلف غيرها عندما تكون الكتل مزدحمة.

### ما الذي تراه إذا تخطّيت التسجيل

| ما تراه | معناه | ما العمل |
| --- | --- | --- |
| رفض يفيد بأن الحساب ليس له مفتاح PQC مسجَّل أو يجب أن يتضمّن توقيعًا هجينًا (الوحدة `pqc`، الرمز 8؛ وتُبلغ عنه حزمة SDK بـ `pqc_key_required`) | لا يملك الحساب مفتاحًا مسجَّلًا بعد | سجّل المفتاح كما ورد أعلاه ثم أعد الإرسال |
| رفض التسجيل بوصفه `already registered` (الوحدة `pqc`، الرمز 7) | يملك الحساب مفتاحًا بالفعل | لا شيء مطلوب؛ اقرأ التسجيل عبر `GET /qorechain/pqc/v1/account/{address}` أو استخدم `ensurePqcRegistered` (يرمي `PqcKeyMismatchError` إذا كان المفتاح مختلفًا) |

راجع أيضًا [البدء السريع لحزمة SDK](/sdk/quickstart) و[التوقيع ما بعد الكمّي](/developer-guide/post-quantum-signing) و[إعداد المحفظة](/getting-started/wallet-setup).

## الاستعلام عن المعاملة

ابحث عن معاملة مكتملة عبر تجزئتها:

```bash
qorechaind query tx <txhash>
```

يتضمّن الإخراج حالة المعاملة، والغاز المستخدم، وارتفاع الكتلة، وجميع الأحداث المنبعثة أثناء التنفيذ.

لإخراج JSON:

```bash
qorechaind query tx <txhash> --output json
```

## استخدام JSON-RPC (EVM)

تعرض بيئة تنفيذ EVM في QoreChain واجهة JSON-RPC قياسية لإيثريوم على المنفذ `8545`.

:::caution تحتاج معاملات EVM إلى نافذة تفويض
لا يزال التوقيع القياسي لإيثريوم (MetaMask، ethers.js، ...) يعمل دون تعديل، لكن منذ v3.2.0 لا يقبل مسار EVM معاملة إلا من حساب لديه **مفتاح ما بعد كمومي مسجَّل** و**نافذة تفويض EVM مفتوحة**. افتح واحدة أولًا (وهي معاملة على مسار Cosmos، موقَّعة بمفتاح ML-DSA الخاص بك) — انظر [نافذة تفويض EVM](#evm-window) أدناه. بدونها تردّ العقدة بـ `no open EVM authorisation window`. قراءة الحالة (`eth_blockNumber` و`eth_getBalance` و`eth_call` و`eth_estimateGas`) لا تحتاج إلى نافذة.
:::

### الحصول على رقم أحدث كتلة

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_blockNumber",
    "params": [],
    "id": 1
  }' | jq '.result'
```

### الحصول على رصيد حساب

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getBalance",
    "params": ["0xYourEVMAddress", "latest"],
    "id": 1
  }' | jq '.result'
```

يُعاد الرصيد كقيمة مُرمّزة بالنظام الست عشري بأصغر فئة.

### نافذة تفويض EVM {#evm-window}

منذ إصدار السلسلة **v3.2.0** (الشبكة الرئيسية عند الارتفاع 2,981,742، 25 سبتمبر 2026؛ الشبكة التجريبية عند الارتفاع 5,920,000) لا يقبل مسار EVM معاملة إلا من حساب

1. لديه **مفتاح ما بعد كمومي مسجَّل** (ML-DSA-87)، و
2. لديه **نافذة تفويض EVM مفتوحة** ما زال فيها متّسع للمعاملة.

**نوع المفتاح: مفتاح Ethereum أو مفتاح مرتبط.** يحتاج مسار EVM إلى حساب مفتاحه من نوع `eth_secp256k1` (نوع مفتاح Ethereum، نوع العملة 60)، لأن عنوان EVM لحساب `qor1…` هو بايتات الحساب العشرون، ولا يوقّع لذلك العنوان إلا مفتاح `eth_secp256k1`. أما الحساب المنشأ بالإعدادات الافتراضية (`qorechaind keys add <name>`، نوع المفتاح `secp256k1`، نوع العملة 118، وهو أيضًا الحساب الافتراضي في QoreX) فلا يستطيع إرسال معاملات EVM إطلاقًا: إذ يقع رصيده عند عنوان EVM لا يستطيع أي توقيع Ethereum إنتاجه، فلا تحقق النافذة المفتوحة عليه شيئًا، وتفشل معاملات EVM الخاصة به بالخطأ `insufficient funds`. أمواله آمنة ومعاملات Cosmos الخاصة به تعمل. لمسار EVM إما أن تنشئ الحساب بالأمر `qorechaind keys add <name> --key-type eth_secp256k1 --coin-type 60` (في QoreX: **Add an Ethereum account (coin 60)**)، أو أن تحتفظ بحساب `secp256k1` وتدع مفتاحًا مرتبطًا يتصرّف نيابةً عنه عبر `MsgExecuteEVM` (انظر [الإنفاق عبر مفتاح مرتبط](/developer-guide/account-abstraction#execute-messages)؛ وحدة الحساب المجرَّد مفعّلة اليوم على شبكة الاختبار فقط).

كل ما عدا ذلك في مسار EVM لم يتغيّر: تواصل التوقيع باستخدام MetaMask أو ethers.js أو Hardhat أو Foundry، وتعمل `eth_estimateGas` وسائر عمليات المحاكاة دون نافذة. ويُحتسب نشر العقود كأي معاملة EVM أخرى، لذا تلزم نافذة قبل النشر.

**لماذا نافذة؟** تُنتج المحفظة القياسية توقيع secp256k1 واحدًا على معاملة إيثريوم ولا تمنح التطبيقات أي وسيلة لإرفاق توقيع ثانٍ ما بعد كمومي. لذلك يسبق التفويض ما بعد الكمومي المعاملةَ: تفتح نافذة محدودة بمعاملة عادية على مسار Cosmos، وهي تحمل توقيع ML-DSA الخاص بك، ثم يقبل مسار EVM المعاملات التي تغطيها هذه النافذة. لا يمكن للمفتاح الكلاسيكي وحده أن يفتح نافذة أبدًا، لذا فإن المفتاح الكلاسيكي المسروق لا يستطيع التصرف على مسار EVM إلا ضمن ما تسمح به نافذة مفتوحة بالفعل. يعمل ذلك مثل الموافقة (approval): فوِّض عددًا محدودًا من المعاملات ومبلغًا محدودًا من QOR الأصلي لمدة محدودة، ثم تعامل كالمعتاد. ولا تحدّ النافذة مقادير الرموز ولا الموافقات التي يحملها عقد بالفعل.

**ما الذي تحدّه النافذة.** تُطبَّق ثلاثة حدود في آنٍ واحد؛ وأيها نفد أولًا أغلق النافذة.

| الحد | المعنى | النطاق المسموح |
| --- | --- | --- |
| `blocks` | المدة التي تبقى فيها النافذة مفتوحة، محسوبة من الكتلة التي تفتحها | 1 – 17,280 |
| `max-txs` | عدد معاملات EVM التي تقبلها | 1 – 1,000 |
| `max-value` | إجمالي التدفق الخارج الذي تقبله، بوحدة uqor: القيمة المحوَّلة **زائد** الحد الأقصى للرسوم التي يمكن أن تدفعها كل معاملة (حد الغاز × سقف الرسوم)، مقرَّبًا إلى الأعلى | أكبر من 0 |

* 17,280 كتلة تعادل نحو 23 ساعة على الشبكة الرئيسية (نحو 4.8 ثانية لكل كتلة) ونحو 7 ساعات على الشبكة التجريبية (نحو 1.5 ثانية لكل كتلة).
* المعاملة التي تُقبل ثم تفشل تستهلك مع ذلك حصتها من الخانات والقيمة.
* فتح نافذة جديدة **يستبدل** السابقة؛ ويبدأ الاستهلاك من الصفر مجددًا.
* تقبل واجهة سطر الأوامر `max-value` بوحدة `uqor` أو `qor` (`1000qor` = 1,000,000,000 uqor).
* يحتسب حد القيمة QOR الأصلي فقط: فتحويل الرموز أو الموافقة أو أي استدعاء عقد آخر يحمل قيمة صفرًا. ويضيّق النطاق (أدناه) المستلمين الذين تقبلهم النافذة؛ لكنه لا يحدّ مقادير الرموز.

**الخطوة 1 — سجّل مفتاحك ما بعد الكمومي** (مرة واحدة): انظر [سجّل مفتاحك ما بعد الكمومي](#register-pqc-key) أعلاه.

**الخطوة 2 — افتح نافذة.** فتح النافذة معاملة على مسار Cosmos، لذا تُنتَج غير موقَّعة ثم تُوقَّع توقيعًا مشتركًا:

```bash
# at most 1000 QOR in total, at most 20 transactions, for 7,200 blocks (about 9.6 hours on mainnet)
qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json

qorechaind tx pqc cosign window.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**تضييق النطاق (v3.2.3 وما بعده).** تقيّد راياتان اختياريتان ما تقبله النافذة المفتوحة: تقبل `--native-only` تحويلات QOR الأصلية البسيطة فقط (دون بيانات استدعاء، ودون إنشاء عقد، ودون مستلم يحمل شيفرة)، وتقبل `--allowed-targets 0xAAA...,0xBBB...` المعاملات الموجَّهة إلى أولئك المستلمين فقط (16 مستلمًا كحد أقصى؛ ويُرفض حينئذ إنشاء العقود). على سبيل المثال:

```bash
qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json
```

يحدّ `--allowed-targets` من **أي** العقود والرموز يجوز للنافذة أن تلمسها، لا من **المقدار**. فالرمز المدرج يقبل أي مقدار منه، بما في ذلك `approve`، ويمكن للعقد المدرج أن ينقل كل ما تسمح به شيفرته وموافقاته القائمة، لذا لا تدرج عقود المُمرِّر أو الموجِّه العامة. وتحدّ النافذة معاملات مسار EVM فقط (الموقَّعة بتوقيع كلاسيكي)؛ أما رسائل Cosmos الموقَّعة بتوقيع PQC الهجين، مثل استدعاءات cross-VM وauthz، فخارجها.

على الشبكة الرئيسية، استهلك فتح النافذة نحو 180,000 وحدة غاز. وفي [QoreX](/qorex/security-and-recovery#evm-window) تكون هذه الخطوة هي **الإعدادات ← الأمان ← نافذة وصول EVM** (التطبيق) أو زر **نافذة وصول EVM** (الإضافة). يزيد فتح النافذة قيمة nonce لحسابك، لذا افتحها **قبل** أن تجهّز معاملة EVM في محفظتك.

**الخطوة 3 — تحقق مما تبقى:**

```bash
qorechaind query pqc evm-window qor1youraddress...
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/evm_window/qor1youraddress...
```

لا تفشل استجابة REST أبدًا لعنوان ليس لديه نافذة؛ بل تُعيد `found: false`. الحقول هي `found` و`live` و`opened_height` و`expiry_height` و`max_txs` و`used_txs` و`max_value` و`used_value` و`remaining_blocks` و`remaining_txs` و`remaining_value` (أعداد صحيحة بوحدة uqor، تُعاد كسلاسل نصية). على الشبكة الرئيسية استخدم `https://api.qore.host`.

**الخطوة 4 — استخدم مسار EVM كالمعتاد.** أرسل من MetaMask أو أدواتك كالمعتاد. تستهلك كل معاملة خانة معاملة واحدة و(القيمة + الحد الأقصى للرسوم) من النافذة.

**أغلق النافذة مبكرًا.** إذا اشتبهت في اختراق مفتاحك الكلاسيكي، فأغلق النافذة؛ وما ظلّت تقبله يُرفض ابتداءً من الكتلة التالية. ويُلغي الإغلاق أيضًا أي موافقة معلّقة على تفويض EIP-7702 (منذ v3.2.2؛ فالمعاملة من النوع 4 التي تغيّر شيفرة حساب لا تُقبل إلا بعد موافقة `authorize-evm-delegation` ما بعد كمومية):

```bash
qorechaind tx pqc close-evm-window --from mykey --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor --generate-only > close.json
qorechaind tx pqc cosign close.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**الأخطاء**

| ما تراه | المعنى | ما يجب فعله |
| --- | --- | --- |
| `no open EVM authorisation window; open one with MsgOpenEVMWindow ...` (الوحدة `pqc`، الرمز 26) | لا توجد نافذة لهذا الحساب | الخطوة 2 |
| `... has no registered post-quantum key; the EVM lane requires one` (الرمز 26 على مسار EVM؛ والرمز 28 إذا حاولت فتح نافذة) | لم يُسجَّل مفتاح ML-DSA | الخطوة 1 |
| `the EVM authorisation window for ... does not admit this transaction (remaining: ...)` (الرمز 27) | منتهية أو مستنفدة؛ وتُظهر الرسالة أي حد تحديدًا | افتح نافذة جديدة |
| `invalid EVM authorisation window` (الرمز 28) | حدود خارج النطاق (`blocks` من 1 إلى 17,280، و`max-txs` من 1 إلى 1,000، و`max-value` > 0). ابتداءً من v3.2.9 ترفض العقدة مثل هذه المعاملة عند دخولها مجمّع الذاكرة، فلا يُحتسب شيء؛ وقبل v3.2.9 كانت الحدود تُفحص عند التنفيذ فقط، فكانت المعاملة تُدرج في كتلة وتُحتسب رسومها | صحّح المعاملات |

من الشيفرة، يمكن لـ QoreChain SDK و`@qorechain/wallet-adapter` تركيب رسائل الفتح والإغلاق وقراءة حالة النافذة؛ انظر [توثيق SDK](/sdk/overview).

تنطبق النافذة على مسار EVM فقط. معاملات مسار Cosmos تحمل التوقيع الهجين في كل معاملة أصلًا، وإذا لم تفتح نافذة قط فإن معاملات EVM الخاصة بك تُرفض بينما لا يتغيّر أي شيء آخر.

## استخدام SVM RPC

تعرض بيئة تنفيذ SVM في QoreChain واجهة RPC متوافقة مع سولانا على المنفذ `8899`. مسار معاملات SVM مغلق على الشبكة الرئيسية، لذا فإن طرق القراءة هذه هي الجزء الذي يمكنك استخدامه هناك. أما على شبكة الاختبار فالمسار مفتوح؛ ولإرسال المعاملات انظر [SVM على شبكة الاختبار](/developer-guide/svm-testnet-v329).

### الحصول على الفتحة الحالية

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getSlot",
    "id": 1
  }' | jq '.result'
```

### الحصول على رصيد حساب

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["YourSVMPublicKey"],
    "id": 1
  }' | jq '.result'
```

## أنماط واجهة سطر الأوامر الشائعة

عند العمل مع واجهة سطر أوامر `qorechaind`، تُستخدم هذه الرايات بشكل متكرر:

| الراية               | الوصف                   | مثال                        |
| ------------------ | ----------------------------- | ------------------------------ |
| `--chain-id`       | يحدّد السلسلة المستهدفة    | `--chain-id qorechain-diana`   |
| `--fees`           | رسوم المعاملة بوحدة uqor (حد الغاز × 0.1 على الأقل) | `--fees 40000uqor`  |
| `--from`           | اسم مفتاح التوقيع أو العنوان   | `--from mykey`                 |
| `--output`         | تنسيق الاستجابة               | `--output json`                |
| `--node`           | نقطة نهاية RPC للاتصال بها    | `--node tcp://localhost:26657` |
| `--gas`            | حدّ الغاز للمعاملة | `--gas 400000` (أو `--gas auto`) |
| `--gas-adjustment` | مضاعف للغاز المُقدّر  | `--gas-adjustment 1.5`         |
| `--gas-prices`     | سعر الغاز بدلًا من `--fees` | `--gas-prices 0.1uqor`         |
| `--generate-only`  | يطبع المعاملة غير الموقَّعة (مطلوب قبل `tx pqc cosign`) | `--generate-only` |
| `-y`               | تخطّي مطالبة التأكيد      | `-y`                           |

### مثال: أمر كامل مع جميع الرايات الشائعة

```bash
qorechaind tx bank send mykey qor1recipient... 500000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --node tcp://localhost:26657 \
  --output json \
  --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

## الخطوات التالية

الآن وقد أرسلت معاملتك الأولى، استكشف المزيد ممّا تقدّمه QoreChain:

* **التخزين والتفويض** — قم بتخزين QOR للمساعدة في تأمين الشبكة واحصل على مكافآت التخزين
* **جسر الأصول** — انقل الأصول عبر السلاسل
* **تطوير EVM** — انشر عقود Solidity الذكية على QoreChain
