---
slug: /developer-guide/cross-vm-callback
title: استدعاءات عبر الأنوية الافتراضية مع رد نداء
sidebar_label: استدعاءات عبر الأنوية الافتراضية مع رد نداء
---

# استدعاءات عبر الأنوية الافتراضية مع رد نداء

يستدعي عقد Solidity عقدًا في QoreChain Native أو برنامج SVM عبر precompile جسر CrossVM على العنوان `0x0000000000000000000000000000000000000901`. ومنذ v3.3.0 صار لهذا الـ precompile نقطة دخول ثانية هي `executeCrossVMCallWithCallback`، للعقود التي تريد أن يستطيع الطرف الآخر استدعاءها مرة أخرى أثناء المعاملة نفسها. تبيّن هذه الصفحة متى تستخدمها، وكيف تبني الحمولة، وعقدًا وسكربتًا جُرّبا على شبكة الاختبار.

## أين هو يعمل {#where-live}

| الشبكة | الحالة |
| --- | --- |
| شبكة الاختبار `qorechain-diana` (v3.3.0) | تعمل الآن. الـ precompile `0x0901` نشط ويجيب. فُحص في 21 ديسمبر 2026 بمعاملة حقيقية (أدناه). |
| الشبكة الرئيسية `qorechain-vladi` | تأتي الدالة في v3.3.0 (طُبّق عند الارتفاع 4,881,500). وتبقى الاستدعاءات عبر الأنوية الافتراضية من EVM مغلقة على الشبكة الرئيسية إلى أن تصوّت الحوكمة تصويتات منفصلة: الـ precompile `0x0901` غير نشط وقائمة السماح للجسر فارغة عند الترقية. مدمج في v3.3.0 ويُفتح على الشبكة الرئيسية خطوةً خطوة عبر الحوكمة. |

## الدالتان {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

تأخذ الدالتان الوسائط نفسها وتعيدان النتيجة نفسها. قيمة `targetVM` هي `1` لعقد QoreChain Native و`2` لبرنامج SVM. المحدِّدات هي أول أربعة بايتات من تجزئة Keccak-256 لكل توقيع؛ وقد أُعيد حساب الاثنين لهذه الصفحة.

الفرق قاعدة واحدة:

* <strong>`executeCrossVMCall`</strong>: يُعلَّق العقد المستدعي أثناء تنفيذ الاستدعاء. ولا يستطيع أي شيء يُبلَغ عبر الجسر الدخول إليه من جديد.
* <strong>`executeCrossVMCallWithCallback`</strong>: يقول العقد المستدعي، باختياره هذا المحدِّد، إنه يمكن الدخول إليه من جديد. عندئذ يستطيع عقد QoreChain Native أو برنامج SVM الذي يصل إليه الاستدعاء أن يستدعيه من جديد، بوصفه تشغيل EVM متداخلًا داخل المعاملة نفسها. ومن الاستخدامات المعتادة رد نداء المبادلة (swap) ورد نداء القرض الخاطف (flash loan).

### لماذا ينبغي للعقود أن تختارها صراحةً {#why}

الاختيار يتم بشيفرة العقد نفسه، وليس بمستدعيه أبدًا. العقد الذي يمرّر اختيار `targetVM` أو الدالة من مستدعيه إلى `executeCrossVMCall` لا يصبح قابلًا لإعادة الدخول أبدًا، أيًّا كان ما يمرّره المستدعي.

الطريقة القديمة لطلب رد النداء، وهي ضبط البت `0x80` في `targetVM` (أي `0x81` أو `0x82`) على `executeCrossVMCall`، مرفوضة: تجيب شبكة الاختبار `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` (استدعاء للقراءة فقط في 21 ديسمبر 2026). استخدم المحدِّد الجديد بدلًا منها.

### القواعد التي ما زالت تنطبق على رد النداء {#rules}

رد النداء تشغيل EVM متداخل بكل قواعد إعادة الدخول:

* تنطبق قائمة السماح للجسر وقاطع الدائرة؛
* يجب أن تسمح نافذة EVM للحساب المستدعي بالمعاملات؛
* عمق التداخل محدود بـ 4، مع إطار واحد عبر الأنوية الافتراضية لكل عقد؛
* لا يستطيع تشغيل متداخل أن يدمّر نفسه (self-destruct)؛
* يرى رد النداء التخزين الذي كتبه المستدعي قبل استدعاء الجسر، فيصمد قفل إعادة الدخول المضبوط قبل الاستدعاء، ويرى المستدعي ما كتبه رد النداء عند عودة الاستدعاء، كما يحدث بعد أي استدعاء معاد الدخول على Ethereum؛
* تظهر سجلات التشغيل المتداخل في إيصال المعاملة.

اكتب العقد كما تكتبه لأي استدعاء خارجي على Ethereum: حدّث حالتك أولًا، واحتفظ بقفل، ولا تفترض أن العالم لم يتغير بعد الاستدعاء.

## الحمولة بحسب الهدف {#payload}

### هدف QoreChain Native {#payload-native}

`targetContract` هو عنوان العقد بصيغة bech32 (`qor1...`) سلسلةً نصية. و`payload` هي رسالة التنفيذ JSON للعقد بايتات UTF-8. وتُعالَج الأموال المرفقة بالاستدعاء في [القيمة المرفقة](#value).

### هدف SVM {#payload-svm}

`targetContract` هو البرنامج كما تسرده قائمة السماح (مثل برنامج System: `11111111111111111111111111111111`). و`payload` تعليمة واحدة مع حساباتها، مجمّعة هكذا:

1. عدد الحسابات، 8 بايتات big-endian؛
2. لكل حساب، عنوانه من 32 بايت يتبعه بايت علامة واحد (`1` موقِّع، `2` قابل للكتابة، `3` كلاهما)؛
3. طول بيانات التعليمة، 8 بايتات big-endian؛
4. بيانات التعليمة.

لا يجوز تعليم أي حساب موقِّعًا إلا عنوان SVM الخاص بالعقد المستدعي. وتُرفض الحمولة التي تتبع بياناتها بايتات إضافية. على شبكة الاختبار (21 ديسمبر 2026) رُفضت حمولتان مشوّهتان أُرسلتا إلى برنامج System (`0x00`، وعدد صفر يتبعه طول سيئ) بالرسالة `svm error 15: invalid instruction data`. ولم يُشغَّل لهذه الصفحة استدعاء SVM ناجح عبر هذا المحدِّد؛ انظر [EVM إلى SVM](/developer-guide/cross-vm-interoperability#evm-to-svm) لمعرفة النوافذ التي يحتاجها حساب بلا شيفرة ومعاملة نجحت بالمحدِّد الأقدم.

## من يجوز استدعاؤه {#allowlist}

ليس كل عقد يستطيع استدعاء كل عقد. لا يصل الـ precompile إلا إلى الأهداف التي وضعتها الحوكمة في قائمة السماح للجسر. اقرأها حيّة:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

في 21 ديسمبر 2026 احتوت قائمة شبكة الاختبار على ثمانية عقود QoreChain Native (`cosmwasm:qor1...`) وبرنامج System (`svm:11111111111111111111111111111111`). ويُرفض أي هدف غير مدرج في القائمة. وعلى الشبكة الرئيسية تكون القائمة فارغة عند الترقية.

## القيمة المرفقة {#value}

الاستدعاء العادي لا يحمل أموالًا. على شبكة الاختبار منذ v3.3.0، يصبح QOR المرسَل مع استدعاء إلى هدف QoreChain Native أموال الاستدعاء، بوحدات `uqor` كاملة فقط (يقبل مسار الرسالة `MsgCrossVMCall` الخيار `--funds`؛ انظر [قابلية التشغيل البيني عبر الأنوية الافتراضية](/developer-guide/cross-vm-interoperability)). والمثال أدناه لا يرسل شيئًا، ولم يُشغَّل لهذه الصفحة أي استدعاء بقيمة.

## النتيجة {#result}

يعيد الـ precompile رد الهدف بصيغة `abi.encode(bytes)`، لذلك تعلن واجهة Solidity `returns (bytes memory)` ويفكّ المترجِم الترميز. وفي هدف QoreChain Native تكون البايتات حقل `data` من رد العقد. يجيب الهدف المستخدم أدناه بسجل JSON، خزّنه العقد وفكّه السكربت:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender` هو العقد المستدعي، معروضًا بعنوانه `qor1...`. والاستدعاء المرفوض أو الفاشل يرتد مع سبب `Error(string)`، وأي ارتداد في أي موضع من معاملة EVM يلغي ما فعله الطرف الآخر.

## الاستدعاءات المتزامنة والمصطفّة {#queued}

مسار الـ precompile متزامن وذرّي: كل شيء يحدث في معاملتك. أما الاستدعاء الذي يُجرى بالرسالة `MsgCrossVMCall` مع العلم `async` فيسلك مسارًا منفصلًا: يُوضع في طابور ويُشغَّل في كتلة لاحقة، فهو غير ذرّي ولا يستطيع استدعاءك مرة أخرى في المعاملة نفسها. حدوده: حمولة رسالة لا تزيد على 65,536 بايت (`max_message_size`) ومهلة 100 كتلة (`queue_timeout_blocks`)، وبعدها تُعلَّم الرسالة غير المعالَجة بأنها انتهت مهلتها. اقرأ الاثنين من `GET /qorechain/crossvm/v1/params`. انظر [دورة حياة الرسالة](/developer-guide/cross-vm-interoperability#message-lifecycle).

## عقد مثال {#contract}

يسجّل هذا العقد ملاحظة في عقد QoreChain Native. وهو يضبط قفلًا ويحدّث حالته قبل الاستدعاء. جرى تصريفه بـ Solidity 0.8.24 (Foundry `forge build`، 21 ديسمبر 2026) ونُشر واستُدعي على شبكة الاختبار.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

الهدف هو عقد `qday-receipts` على شبكة الاختبار، ورسالة تنفيذه `{"record":{"note":"..."}}` (من 1 إلى 140 حرفًا). وهو لا يستدعي EVM من جديد، فيبيّن هذا التشغيل الاستدعاء والنتيجة، لا رد النداء نفسه. يحتاج رد النداء إلى هدف يستدعي EVM؛ ولا يفعل ذلك أي من العقود المدرجة في قائمة السماح، ورفع الشيفرة بالحوكمة فقط على شبكة الاختبار، ولذلك <strong>لم تُختبر</strong> لهذه الصفحة رحلة رد نداء كاملة.

## شغّله على شبكة الاختبار {#run}

لا يقبل مسار EVM معاملة إلا من حساب له مفتاح ما بعد كمومي مسجَّل ونافذة EVM مفتوحة. اتبع [تسجيل مفتاحك ما بعد الكمومي وإثباته](/developer-guide/key-registration) و[نافذة EVM](/developer-guide/evm-development#evm-window) أولًا. في هذا الاختبار فُتحت النافذة بـ `qorechaind tx pqc open-evm-window 7200 30 100qor`. استخدم مفتاحًا للتجربة مع بضعة QOR؛ فالـ QOR على شبكة الاختبار بلا قيمة. معرّف سلسلة EVM `9800`، وRPC هو `https://evm-testnet.qore.host`.

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

مع ethers.js تُبنى بيانات الاستدعاء لاستدعاء الجسر نفسه من التوقيع:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### ما جرى على شبكة الاختبار (21 ديسمبر 2026) {#evidence}

| الخطوة | النتيجة |
| --- | --- |
| النشر | العقد `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`، المعاملة `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`، الارتفاع 12,210,446، الغاز المستخدم 698,768 |
| `record` | المعاملة `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`، الارتفاع 12,210,466، الحالة نجاح. قرأت `calls()` القيمة 1 وحملت `lastResult()` سجل JSON الموضح أعلاه |
| `eth_estimateGas` لـ `record` | 1,012,798 غاز |
| المحدِّد القديم مع `targetVM` 129 | رُفض بالرسالة `unsupported target VM type 129` |

## ضبط حد الغاز {#gas}

يشغّل الاستدعاء عبر الأنوية الافتراضية نواة افتراضية ثانية داخل معاملتك، فقِسه:

1. استدعِ `eth_estimateGas` (`cast estimate`) بالوسائط نفسها.
2. اضبط حد الغاز على التقدير مضافًا إليه هامش. في ما سبق أُرسل تقدير 1,012,798 مع 1,250,000، أي أكثر بنحو 23%.
3. ابقَ عند سقف غاز المعاملة أو دونه، وهو <strong>16,777,216</strong> منذ v3.3.0 (انظر [حدود الغاز](/developer-guide/evm-development#gas-limits)).
4. تذكّر قاعدة الرسوم: تُحتسب الرسوم على الأكبر بين الغاز المستخدم ونصف حد الغاز الذي ضبطته. معاملة `record` أعلاه، بحد 1,250,000، أبلغت عن غاز مستخدم 625,000، وهو بالضبط نصف الحد. والحد المرتفع جدًا يكلّفك ذلك النصف.

## الحدود {#limits}

* الشبكة الرئيسية: الـ precompile غير نشط عند الترقية؛ وقائمة السماح فارغة. لا شيء في هذه الصفحة يعمل على الشبكة الرئيسية إلى أن تفتحه الحوكمة.
* يجب أن يكون الهدف في قائمة السماح؛ والحوكمة هي التي تقرر.
* لم تُشغَّل لهذه الصفحة رحلة رد نداء كاملة، ولا استدعاء بقيمة مرفقة، ولا استدعاء SVM ناجح عبر محدِّد رد النداء.
* `eth_estimateGas` محاكاة. والاستدعاء الذي يعتمد على حالة الكتلة التالية قد يستهلك غازًا أكثر عند تشغيله.
