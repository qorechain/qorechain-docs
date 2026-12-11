---
slug: /appendix/networks
title: الشبكات
sidebar_label: الشبكات
sidebar_position: 4
---

# الشبكات

مرجع موحّد لشبكات QoreChain — معرّفات السلسلة، ومعرّفات سلسلة EVM، وفئة الرمز، وبادئات العناوين، ونقاط النهاية العامة، ومنافذ الخدمات القياسية.

## نظرة سريعة على الشبكات

| | الشبكة الرئيسية | شبكة الاختبار |
|---|---|---|
| **الحالة** | مباشرة | شبكة اختبار نشطة |
| **معرّف سلسلة Cosmos** | `qorechain-vladi` | `qorechain-diana` |
| **معرّف سلسلة EVM (EIP-155)** | **9801** (بالنظام الست عشري `0x2649`) | **9800** (بالنظام الست عشري `0x2648`) |
| **مباشرة منذ** | أول إطلاق عام في 7 يونيو 2026. أُعيد تشغيل السلسلة لاحقًا: الكتلة 1 من السلسلة الحالية بتاريخ 29 يونيو 2026 | 1 يوليو 2026 (مستمرة منذ ذلك الحين؛ دون إعادة ضبط) |
| **إصدار السلسلة** | v3.2.9 (طُبّق عند الارتفاع 4,420,000، في 26 نوفمبر 2026، مقترح الحوكمة 18). طُبّق v3.2.8 عند الارتفاع 4,273,000 في 18 نوفمبر 2026 (المقترح 17)، وطُبّق v3.2.7 عند الارتفاع 4,164,600 في 12 نوفمبر 2026 (المقترح 16) وv3.2.6 عند الارتفاع 4,020,000 في 4 نوفمبر 2026 (المقترح 15) وv3.2.5 عند الارتفاع 3,906,833 في 29 أكتوبر 2026 وv3.2.4 عند الارتفاع 3,742,566 في 23 أكتوبر 2026 وv3.2.3 عند الارتفاع 3,662,051 في 20 أكتوبر 2026 | v3.2.10 (طُبّق عند الارتفاع 10,654,800، في 24 نوفمبر 2026، بمقترح الحوكمة المعجَّل 43؛ على شبكة الاختبار فقط، بإصدار واحد أمام الشبكة الرئيسية). طُبّق v3.2.9 عند الارتفاع 10,424,000 في 20 نوفمبر 2026 (المقترح 39)، وطُبّق v3.2.8 عند الارتفاع 9,929,500 في 12 نوفمبر 2026، وv3.2.7 عند الارتفاع 9,594,600 في 6 نوفمبر، وv3.2.6 عند الارتفاع 8,970,638 في 27 أكتوبر، وv3.2.5 عند 8,890,800 في 26 أكتوبر، وv3.2.4 عند 8,337,253 في 19 أكتوبر |
| **زمن الكتلة (المتوسط المقاس)** | نحو 3.1 ثانية | نحو 1.3 ثانية |
| **ملف بيان الإصدار** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **إطار العمل** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **الحد الأدنى لسعر الغاز** | `0.1uqor` | `0.1uqor` |
| **رموز الاختبار** | لا توجد | رموز Fest وهي fUSD وfETH وfBTC (بلا قيمة؛ راجع [الصنبور](/dashboard/faucet#fest-tokens)) |
| **دليل الاتصال** | [الاتصال بالشبكة الرئيسية](/getting-started/connecting-to-mainnet) | [الاتصال بشبكة الاختبار](/getting-started/connecting-to-testnet) |

يُعدّ ملفا البيان المرجع المعتمد للإصدار الذي ينبغي أن تشغّله أي عقدة جديدة. تتلقى الشبكتان ترقيات منسّقة عبر الحوكمة، لذا يحمل كل ملف بيان قيمة `upgradeHeight` لإصداره الحالي وقيمة `minCompatible` لأدنى إصدار. تحتاج العقدة الجديدة إلى v3.2.9 على الشبكة الرئيسية وv3.2.10 على شبكة الاختبار. وعند القراءة في 29 نوفمبر 2026، كانت قيمتا `version` و`minCompatible` في ملف بيان الشبكة الرئيسية 3.2.9، و`upgradeHeight` 4420000، والحزمة `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111,751,202 بايت، sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`)؛ أما ملف بيان شبكة الاختبار فكانت فيه قيمتا `version` و`minCompatible` 3.2.10، و`upgradeHeight` 10654800، والحزمة `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111,890,694 بايت، sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`). تتلقى شبكة الاختبار كل إصدار أولًا، لذا يجب على العقدة التي تنضم إلى أي من الشبكتين أن تواصل اتباع ملف البيان الخاص بها. قراءات سابقة: في 19 نوفمبر 2026 سمّى ملف بيان الشبكة الرئيسية الحزمة `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107,091,599 بايت، sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`، و`upgradeHeight` هو 4273000)؛ وفي 12 نوفمبر 2026 كان قد سمّى `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 بايت، و`upgradeHeight` هو 4164600)، وهي الحزمة نفسها التي سمّاها ملف بيان شبكة الاختبار في 7 نوفمبر 2026 حين كانت شبكة الاختبار تعمل بالإصدار v3.2.7. اقرأ اسم الحزمة الحالي وقيمة sha256 من ملف البيان، وانظر [الاتصال بشبكة الاختبار](/getting-started/connecting-to-testnet). لا تنسخ أبدًا ملفًا تنفيذيًا بين الشبكتين.

## نقاط النهاية العامة {#public-endpoints}

تُقدَّم جميع نقاط النهاية العامة عبر HTTPS.

| الخدمة | الشبكة الرئيسية | شبكة الاختبار |
|---|---|---|
| RPC الإجماع | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| WebSocket الإجماع | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| Cosmos REST (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| EVM WebSocket | — | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (متوافق مع Solana) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| مستكشف الكتل | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (بدّل إلى شبكة الاختبار) |
| التنزيلات (الملف الثنائي / genesis / اللقطة) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
نقطة نهاية SVM العامة على الشبكة الرئيسية **للقراءة فقط**. لمعاملات SVM على شبكة الاختبار، انظر [SVM على شبكة الاختبار](/developer-guide/svm-testnet-v329). لأحمال العمل الكثيفة أو الإنتاجية، شغّل عقدتك الخاصة — راجع [تشغيل عقدة](/developer-guide/running-a-node). لا توجد نقطة نهاية gRPC عامة ولا WebSocket عام لـ EVM على الشبكة الرئيسية. على نقاط نهاية EVM العامة، يقبل `eth_getLogs` ما يصل إلى 10,000 كتلة كحد أقصى في كل استعلام، و`txpool_content` معطّل (تخدم العقدة المستضافة ذاتيًا فضاء الأسماء بالكامل)؛ راجع [فضاء أسماء eth_](/api-reference/json-rpc-eth_-namespace).
:::

:::tip
إذا تلقّى سكربت الخطأ `403 Forbidden` من نقطة نهاية عامة، فاضبط ترويسة `User-Agent` صراحةً (وكيل `urllib` الافتراضي في Python محظور؛ أما عملاء `requests` و`curl` وNode وGo فتعمل كما هي).
:::

:::caution مسار معاملات SVM مغلق على الشبكة الرئيسية ومفتوح على شبكة الاختبار
على `qorechain-vladi` مسار تنفيذ SVM **مغلق** (أظهر `GET /qorechain/svm/v1/params` القيمة `enabled` مساوية لـ `false` في 29 نوفمبر 2026). ويشمل ذلك الإرسال عبر عقدتك الخاصة، لذا استخدم واجهتَي Cosmos أو EVM هناك. وعلى `qorechain-diana` المسار **مفتوح** (`enabled` تساوي `true`). راجع [تطوير SVM](/developer-guide/svm-development) و[SVM على شبكة الاختبار](/developer-guide/svm-testnet-v329).
:::

## الحدود على نقاط النهاية العامة {#public-limits}

المضيفون العامون مشتركون ولذلك تسري عليهم حدود. التزم بها، أو شغّل عقدتك الخاصة (راجع [تشغيل عقدة](/developer-guide/running-a-node)) للاستخدام الأكبر.

- **معدل الطلبات.** تقبل مضيفات شبكة الاختبار 1,200 طلب كل 60 ثانية من عنوان IP واحد؛ وعند تجاوز ذلك يُحظر العنوان لمدة 60 ثانية.
- **SVM JSON-RPC.** يُرجع `getSignaturesForAddress` ما يصل إلى 1,000 إدخال كحد أقصى في كل استدعاء، وتحتوي الدفعة على 100 طلب كحد أقصى، ويبلغ حجم جسم الطلب 1 MB كحد أقصى.
- **مرشحات EVM.** يمكن للعميل الاحتفاظ بما يصل إلى 16 مرشحًا كحد أقصى. يُحتسب الحد لكل مستخدم على الشبكتين (على الشبكة الرئيسية منذ ترقية v3.2.8 في 18 نوفمبر 2026).
- **تنفيذ EVM عبر JSON-RPC.** لاستدعاء عقد دون إرسال معاملة، أو لتقدير الغاز، استخدم `eth_call` و`eth_estimateGas` على مضيف EVM JSON-RPC (`evm.qore.host` و`evm-testnet.qore.host`). مسارات REST الواقعة تحت `/cosmos/evm/vm/v1/` الخاصة بـ `eth_call` و`estimate_gas` والتتبع، وصيغها عبر gRPC-web، غير متاحة على نقاط النهاية العامة وتردّ بالخطأ 403. كما أن واجهات debug وtrace غير متوفرة على نقاط النهاية العامة: شغّل عقدتك الخاصة لاستخدامها. تبقى محاكاة معاملات Cosmos (`/cosmos/tx/v1beta1/simulate`) متاحة، ولذلك تستمر المحافظ التي تقدّر الغاز بالمحاكاة، ومنها Keplr، في العمل.

## الرمز والعناوين

| البند | القيمة |
|---|---|
| **فئة العرض** | QOR |
| **الفئة الأساسية** | uqor (1 QOR = 10⁶ uqor) |
| **المنازل العشرية حسب الواجهة** | Cosmos **6** (`uqor`) · EVM **18** (على نمط wei؛ 1 uqor = 10¹² wei) · SVM **9** (lamports؛ 1 uqor = 1,000 lamports) |
| **نوع عملة HD (BIP-44)** | `118` |
| **بادئة حسابات Bech32** | `qor` (مثلًا `qor1...`) |
| **بادئة المدقّقين Bech32** | `qorvaloper` (مثلًا `qorvaloper1...`) |

تعرض الواجهات الثلاث **رصيد QOR أصليًا موحّدًا واحدًا**: المفتاح نفسه يتحكم في الأموال نفسها عبر أشكال عناوينه `qor1...` (Cosmos) و`0x...` (EVM) وbase58 (SVM).

## المنافذ القياسية

هذه هي منافذ الخدمات القياسية التي تعرضها عقدة QoreChain تشغّلها بنفسك.

| الخدمة | المنفذ |
|---|---|
| Cosmos RPC | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| EVM JSON-RPC | 8545 |
| EVM JSON-RPC (WebSocket) | 8546 |
| SVM JSON-RPC (متوافق مع Solana) | 8899 |
| مقاييس Prometheus | 26660 |

## نقاط النهاية والوصول

- للاتصال بالعقد، والنظراء، وملف genesis، واللقطات، اتبع [الاتصال بالشبكة الرئيسية](/getting-started/connecting-to-mainnet) أو [الاتصال بشبكة الاختبار](/getting-started/connecting-to-testnet).
- للوصول البرمجي من تطبيق، استخدم [QoreChain SDK](/sdk/overview) الذي يحلّ إعدادات الشبكة نيابةً عنك.
- **مستكشف الكتل** العام متاح على [explore.qore.network](https://explore.qore.network)؛ وتتضمن لوحة التحكم على [dashboard.qorechain.io](https://dashboard.qorechain.io) عرض مستكشف خاصًا بها، ويمكن الوصول إلى **صنبور** شبكة الاختبار هناك (راجع [صنبور لوحة التحكم](/dashboard/faucet)).
- تُنشر هذه الوثائق على [docs.qorechain.io](https://docs.qorechain.io).

## الإضافة إلى MetaMask

لإضافة شبكة QoreChain إلى محفظة EVM مثل MetaMask، استخدم معرّفات سلسلة EVM أعلاه — **9801** للشبكة الرئيسية مع `https://evm.qore.host`، و**9800** لشبكة الاختبار مع `https://evm-testnet.qore.host` — مع `https://explore.qore.network` كعنوان URL لمستكشف الكتل. راجع [إعداد المحفظة](/getting-started/wallet-setup) للشرح خطوة بخطوة.

## ذات صلة

* [الاتصال بالشبكة الرئيسية](/getting-started/connecting-to-mainnet) — انضم إلى شبكة `qorechain-vladi` المباشرة.
* [الاتصال بشبكة الاختبار](/getting-started/connecting-to-testnet) — انضم إلى شبكة اختبار Diana.
* [دليل المنصات وجهات التكامل](/developer-guide/exchange-integration) — الإيداعات والسحوبات وعمليات العقد لجهات التكامل.
* [معلمات السلسلة](/appendix/chain-parameters) — إعدادات السلسلة المعتمدة.
* [نظرة عامة على SDK](/sdk/overview) — حلّ إعدادات الشبكة من الشيفرة.
