---
slug: /developer-tools/scaffolders-and-cli
title: مولّدات المشاريع وأداة qorollup CLI
sidebar_label: المولّدات وCLI
sidebar_position: 21
---

# مولّدات المشاريع وأداة `qorollup` CLI

تنقل ثلاث أدوات سطر أوامر مشروع QoreChain من الصفر إلى نقطة بداية مكتوبة الأنواع وقابلة للبناء. وهي موجّهة لمطوري التطبيقات (dApps) ومشغّلي rollup الذين يعملون بـ Node.js:

* **`create-qorechain-dapp`** (0.16.2، الذي يحمل أيضًا إصلاحات القوالب في 0.13.1) يولّد تطبيقًا لامركزيًا من أحد سبعة قوالب، مبنيًا على [QoreChain SDK](/sdk/overview). أربعة من السبعة (`foundry` و`hardhat` و`viem-wagmi` و`cosmwasm`) تنتمي إلى [مجموعة أدوات مطوري السلسلة](/developer-tools/chain-dev-sdk).
* **`create-qorechain-rollup`** (0.10.0) يولّد مشروع rollup من أحد ستة قوالب، مبنيًا على [حزمة تطوير Rollup](/rollups/overview) بلغة TypeScript.
* **`qorollup`**، أمر الحزمة `@qorechain/rdk-cli` (0.10.0)، هو سطر أوامر المشغّل: فحوص ما قبل التشغيل، وإنشاء rollup ومراقبته، وقراءة المعاملات الحية.

تعكس الصفحة الحزم المنشورة كما ثُبّتت من npm في 27 أكتوبر 2026، وحزمة `create-qorechain-dapp` ‏0.12.0 كما ثُبّتت في 4 نوفمبر 2026؛ والإصدار الحالي هو 0.16.2 (npm، 22 ديسمبر 2026). ومنذ 0.16.0 يفتح قالبا `foundry` و`hardhat` نافذة EVM للعناوين المذكورة في `QORE_WINDOW_TARGETS` عند ضبطه، وإلا فنافذة بلا نطاق (وهو ما يحتاجه النشر). تأتي تغييرات القوالب في 0.13.1 الموصوفة أدناه من ملاحظات إصدار الحزمة، لا من تشغيل تثبيت جديد، ويحملها 0.14.0. الأدلة المفاهيمية هي [نشر Rollup](/rollups/deploying-a-rollup) و[مرجع SDK CLI](/sdk/reference/cli).

## الابتكارات {#innovations}

* **توليد غير تفاعلي لأنظمة CI.** لكل سؤال علَم مقابل: `--template` و`--network` و`--package-manager` و`--yes` (قبول القيم الافتراضية) و`--no-install`. يستطيع خط إنتاج توليد مشروع وبناءه بأمر واحد ودون طرفية.
* **القوالب مثبَّتة على الحزم الحالية.** تعتمد قوالب dApp على `@qorechain/sdk` ‏`^0.16.2` (وقوالب EVM أيضًا على `@qorechain/evm` ‏`^0.16.2`) وقوالب rollup على `@qorechain/rdk` ‏`^0.10.0`. كان مولّد سابق (0.8.0) يكتب نطاقات تُحَلّ إلى SDK لا يستطيع التوقيع للشبكات الحية؛ ولا يحدث ذلك مع المولّد الحالي.
* **قوالب rollup تُرمّز إعدادًا صالحًا لكل حالة استخدام.** يضبط كل قالب rollup توليفة من التسوية والمُسلسِل (sequencer) وإتاحة البيانات والغاز والآلة الافتراضية تقبلها مصفوفة التوافق في RDK، ويطبع المولّد الرهان الحي وحرق الإنشاء قبل أن تنشئ أي شيء.
* **أمر ما قبل التشغيل يسمّي ما هو مفقود.** يفحص `qorollup doctor` (و`npm run doctor` داخل قالب rollup) أن نقطة REST تردّ، وأن معاملات الوحدة قابلة للقراءة، وأن نقطة النهاية هي الشبكة التي طلبتها، وأن موقّعًا مُعدّ، ويطبع سطرًا واحدًا لكل فحص. وداخل القالب يتحقق أيضًا من إعداد rollup مقابل مصفوفة التوافق.
* **توقيع هجين موصول في القوالب.** تتصل قوالب rollup عبر `signer.ts` صغير يشتق مفتاح ML-DSA-87 للحساب من عبارتك الاسترجاعية (أو يأخذ بذرة مع مفتاح خاص خام) ويوقّع توقيعًا هجينًا، وهو ما تشترطه الشبكات على مسار Native. ويفعل قالب dApp ‏`rollup-app` الشيء نفسه ويعمل كتجربة جافة ما لم تضبط `QORE_BROADCAST=1`.
* **تجارب جافة.** يتحقق `qorollup create ... --dry-run` من الإعداد، ويطبع الرهان والحرق، ويذكر أنه كان سيرسل `MsgCreateRollup` دون بث.
* **مخرجات مقروءة آليًا.** يطبع `qorollup ... --json` بصيغة JSON للسكربتات.

## طريقة الاستخدام {#how-to-use}

### توليد dApp {#create-dapp}

```bash
# interactive
npm create qorechain-dapp my-dapp
# non-interactive
npx create-qorechain-dapp my-dapp --template fullstack-web --network testnet --package-manager npm --yes
```

| القالب | ما يولّده | السكربتات |
| --- | --- | --- |
| `evm-solidity` | عقد Solidity ‏`Counter` مع أثر مُجمَّع مسبقًا، وسكربت viem ينشره ويستدعيه باستخدام `@qorechain/evm`. الملفات: `contracts/Counter.sol` و`contracts/Counter.artifact.ts` و`scripts/deploy.ts` و`.env`. شغّله بـ `pnpm run deploy` (وليس `pnpm deploy`، فهو أمر pnpm مختلف)؛ يقرأ `.env`، ويشرح README القالب فتح نافذة EVM قبل النشر. | `deploy` |
| `fullstack-web` | صفحة Vite وReact وTypeScript تقرأ أرصدة عنوان (ونظرة عامة على الاقتصاد الرمزي) باستخدام `@qorechain/sdk`. الملفات: `index.html` و`src/App.tsx` و`src/main.tsx` و`vite.config.ts` و`.env`. منذ 0.13.1 يمر REST عبر وكيل Vite باسم `/lcd`. | `dev` و`build` و`preview` و`typecheck` |
| `rollup-app` | سكربت Node يستخدم `createRollupClient` و`createMultilayerClient` من SDK لبناء رسائل rollup والسلسلة الجانبية أو سلسلة الدفع. الملفات: `src/index.ts` والإعدادات المعتادة. تجربة جافة افتراضيًا. | `start` و`typecheck` |
| `foundry` و`hardhat` و`viem-wagmi` و`cosmwasm` | قوالب مجموعة أدوات مطوري السلسلة: مشروع Foundry، ومشروع Hardhat 3 وviem (كلاهما مع مساعد `pnpm window` لنافذة تفويض EVM؛ ومنذ 0.13.0 يطبع `pnpm window recovery-code` رمز استرداد جديدًا، ومع ضبط `PRIVATE_KEY` يقرأ `pnpm window` المتغير `QORE_PQC_RECOVERY_CODE` ويتوقف برسالة إن كان مفقودًا؛ ومع `QORE_MNEMONIC` لا يتغير شيء)، وتطبيق dApp بـ wagmi وRainbowKit مع محفظة QoreX، ورمز CW20 على QoreChain Native. التفاصيل والسكربتات والحدود: [مجموعة أدوات مطوري السلسلة](/developer-tools/chain-dev-sdk#templates). | راجع تلك الصفحة |

| العلَم | المعنى |
| --- | --- |
| `-t, --template <name>` | `evm-solidity` أو `fullstack-web` أو `rollup-app` أو `foundry` أو `hardhat` أو `viem-wagmi` أو `cosmwasm` |
| `--network <name>` | `testnet` أو `mainnet`؛ يكتب نقاط النهاية العامة لتلك الشبكة في ملف `.env` المولَّد (منذ 0.13.1) |
| `--package-manager <pm>` | `pnpm` أو `npm` أو `yarn` |
| `-y, --yes` | تخطّي الأسئلة واستخدام القيم الافتراضية |
| `--no-install` | عدم تثبيت الاعتماديات |
| `--local` | إعادة كتابة اعتماديات `@qorechain/*` إلى روابط محلية في المستودع الأحادي لـ SDK (لمساهمي SDK) |
| `-h, --help`, `-v, --version` | المساعدة، الإصدار |

### تغييرات القوالب في 0.13.1 {#template-fixes-0131}

كان الإصدار 0.13.1 (12 نوفمبر 2026) تحديثًا للقوالب فقط؛ وبقيت حزم SDK على 0.13.0. يحمل SDK 0.14.0 إصلاحات القوالب هذه. من ملاحظات إصدار الحزمة:

* يكتب `--network` نقاط النهاية العامة للشبكة المختارة في ملف `.env` المولَّد.
* يصل `fullstack-web` و`viem-wagmi` إلى REST عبر وكيل Vite باسم `/lcd`، لأن REST العام لا يرسل ترويسات CORS. أثناء التطوير يستدعي كود المتصفح `/lcd/...`.
* `evm-solidity`: شغّل سكربت النشر بـ `pnpm run deploy` (أما `pnpm deploy` وحده فهو أمر pnpm مختلف). يقرأ `.env`، ويشرح README كيفية فتح نافذة EVM قبل النشر.
* يثبّت `viem-wagmi` الحزمة viem على `~2.53.1`.
* يذكر README الخاص بـ `hardhat` انتظار نحو 10 ثوانٍ بعد فتح نافذة قبل أول معاملة.

مثال مُختبَر (من مركز المطورين؛ شُغّل في 27 أكتوبر 2026 في مجلد فارغ، مع `npx` من سجل npm العام): يولّد قالب الويب ويبنيه. الملاحَظ: `Done! Created my-dapp` و`vite build` ناجح. يطبع البناء تحذيرًا بحجم الحزمة، وهو غير ضار.

```bash
npx -y create-qorechain-dapp my-dapp --template fullstack-web --network testnet --package-manager npm --yes
cd my-dapp && npm run build
```

قبل تشغيل تطبيق الويب، افتح ملف `.env` المولَّد: يشير إلى `http://localhost:1317` و`http://localhost:8545`، فاضبط `VITE_QORE_REST_URL` على `https://api-testnet.qore.host` (أو `https://api.qore.host` للشبكة الرئيسية) و`VITE_QORE_EVM_RPC_URL` على `https://evm-testnet.qore.host` (أو `https://evm.qore.host`).

### توليد مشروع rollup {#create-rollup}

```bash
npm create qorechain-rollup my-rollup
# non-interactive
npx create-qorechain-rollup my-rollup --template defi-rollup --network testnet --package-manager npm --yes
```

| القالب | الملف التعريفي | التسوية / المُسلسِل / DA / الغاز / الآلة الافتراضية | ملفات إضافية |
| --- | --- | --- | --- |
| `defi-rollup` | defi | zk-SNARK، مخصّص، أصلي، EIP-1559، EVM | مُثبِت مرجعي (`src/prover.ts`) ودائرة تجريبية تحت `circuits/` |
| `gaming-rollup` | gaming | قائم على الأساس (based)، based، أصلي، غاز ثابت، آلة افتراضية مخصّصة | لا شيء |
| `nft-rollup` | nft | تفاؤلي، مخصّص، QoreChain Native، مع مسار طعن | `src/challenge.ts` |
| `enterprise-rollup` | enterprise | based، based، أصلي، غاز مدعوم، EVM | لا شيء |
| `custom-rollup` | custom | مضبوط بالكامل، كل حقل موثَّق | لا شيء |
| `multivm-rollup` | multivm | rollup على EVM يستدعي عقود QoreChain Native عبر precompile الاستدعاء بين الآلات الافتراضية | `contracts/CrossVmCaller.sol` و`src/crossvm-call.ts` |

يحتوي كل قالب على `rollup.config.ts` (الإعداد) و`src/client.ts` و`src/signer.ts` و`src/create.ts` و`src/submit-batch.ts` و`src/query-status.ts` و`src/doctor.ts` و`src/status.ts` و`.env` و`.env.example` وملف README و`.github/workflows/deploy.yml`. السكربتات: `create` و`submit-batch` و`query-status` و`doctor` و`status` و`typecheck`. تُشرح الملفات التعريفية المسبقة في [الإعدادات المسبقة](/rollups/preset-profiles).

الخيارات هي نفسها في مولّد dApp، مع أسماء القوالب الستة أعلاه. القالب `multivm-rollup` يظهر في `--help` لكنه غير مذكور في README الحزمة، الذي يذكر خمسة.

مثال مُختبَر (مركز المطورين، 27 أكتوبر 2026، `npx` من npm في مجلد فارغ). الملاحَظ: `Created my-rollup (defi-rollup template)` ونجاح `tsc --noEmit`. أُعيد التوليد نفسه و`npm run typecheck` مع 0.6.2 في اليوم نفسه، بالنتيجة نفسها.

```bash
npx -y create-qorechain-rollup my-rollup --template defi-rollup --network testnet --package-manager npm --yes
cd my-rollup && npm run typecheck
```

الخطوات التالية كما يطبعها المولّد: `npm install`، ثم ملء مفتاح المشغّل في `.env`، ثم `npm run doctor`، ثم `npm run create`، ثم `npm run query-status`. يحتوي `.env` المولَّد أصلًا على نقاط نهاية الشبكة التجريبية العامة (`https://api-testnet.qore.host` و`https://rpc-testnet.qore.host` و`https://evm-testnet.qore.host`) وحقول مفاتيح فارغة: `QORE_MNEMONIC` أو `QORE_OPERATOR_PRIVATE_KEY_HEX` (مع `QORE_PQC_SEED_HEX` لبذرة ما بعد الكم). لا تُودع ذلك الملف في المستودع أبدًا.

### أداة `qorollup` CLI {#qorollup}

```bash
npm install -g @qorechain/rdk-cli
qorollup --version          # prints the installed version (0.10.0 is current)
qorollup doctor --network testnet
```

يمكنك أيضًا تشغيلها دون تثبيت: `npx @qorechain/rdk-cli doctor`.

| الأمر | ما يفعله |
| --- | --- |
| `doctor` | فحص ما قبل التشغيل: نقاط النهاية ومعاملات الوحدة وتطابق الشبكة والموقّع والرصيد والإعداد |
| `params` | يطبع معاملات الوحدة الحية |
| `create --rollup-id <id>` | ينشئ rollup (`--profile` و`--stake-uqor` و`--dry-run`) |
| `status <id>`، `watch <id>` | الحالة والصحة، أو عرض حي (`--interval <ms>`) |
| `advise <id>` | نصيحة من QCAI Copilot (راجع [QCAI Copilot](/rollups/qcai-copilot)) |
| `suggest "<use case>"` | يقترح ملفًا تعريفيًا لحالة استخدام |
| `receipt <id> <batch>` | يبني إيصال تسوية (`--verify` و`--out <file>`)، راجع [إيصالات التسوية](/rollups/settlement-receipts) |
| `watchtower <id>` | إطار الطعن لـ rollup التفاؤلية، راجع [برج المراقبة](/rollups/watchtower) |
| `pause`، `resume`، `stop <id>` | انتقالات دورة الحياة (للمنشئ فقط) |
| `keygen` | يولّد مفتاح مشغّل (عبارة استرجاعية وعنوان) |
| `manifest export`، `manifest import` | تصدير بيان rollup أو استيراده |
| `withdraw --file <json>` | يجمّع عملية سحب ويرسلها (`--dry-run`) |
| `faucet <address>` | يطلب أموال الشبكة التجريبية (يتطلب `QORE_FAUCET_URL`) |

الأعلام العامة: `--network testnet|mainnet` (الافتراضي testnet) و`--rest` و`--rpc` و`--evm-rpc` (تجاوز نقاط النهاية، أو `QORE_REST_URL` و`QORE_RPC_URL` و`QORE_EVM_RPC_URL`) و`--mnemonic` أو `--key` (أو `QORE_MNEMONIC` و`QORE_OPERATOR_PRIVATE_KEY_HEX`) و`--profile defi|gaming|nft|enterprise|custom` و`--json` و`-y, --yes` و`-h, --help` و`-v, --version`.

**`doctor`.** شغّله قبل أي شيء يرسل معاملة. المخرجات الملاحَظة في 27 أكتوبر 2026 مع 0.6.2 ودون ضبط موقّع، على الشبكة التجريبية (طبعت الشبكة الرئيسية الشيء نفسه، مع `qorechain-vladi` و`https://api.qore.host`؛ تطبع الأداة شرطات طويلة، معروضة هنا كواصلات عادية):

```text
Preflight (testnet - qorechain-diana):
✓ REST endpoint reachable - https://api-testnet.qore.host
✓ Module parameters readable - min stake 10000 QOR, burn 1%
✓ Network matches expectation - client is testnet (qorechain-diana)
! Signer configured - no signer (Set QORE_OPERATOR_PRIVATE_KEY_HEX or QORE_MNEMONIC to create/operate.)
All checks passed.
```

السطر الذي يبدأ بـ `!` تحذير ولا يُفشل التشغيل؛ وغياب الموقّع مشكلة فقط حين تريد إنشاء rollup أو تشغيله. ينتهي الأمر بالرمز 0 حين لا يفشل أي فحص.

**مثال مُختبَر.** من مركز المطورين: قراءة معاملات الوحدة الحية دون مفتاح. فشل على 0.6.1 (لم يطبع الأمر شيئًا وانتهى بالرمز 0) وأُعيد تشغيله على 0.6.2:

```bash
npx -y @qorechain/rdk-cli params --network testnet --rest https://api-testnet.qore.host
```

الملاحَظ مع 0.6.2 عبر `npx` وعبر تثبيت عام وعبر الرابط المحلي `node_modules/.bin/qorollup` (ومع 0.7.0 عبر الرابط المحلي، حيث طبع `qorollup --version` القيمة 0.7.0): تُطبع معاملات الوحدة (الحد الأقصى للـ rollups 200، الحد الأدنى للرهان 10000 QOR، حرق الإنشاء 1%، نافذة الطعن 3600 ث، الحد الأقصى لـ blob إتاحة البيانات 2,097,152 بايت، الاحتفاظ بالـ blobs 432,000 كتلة، الحد الأقصى للدفعات لكل كتلة 10). وتجربة جافة لعملية إنشاء، لوحظت أيضًا:

```bash
qorollup create --rollup-id my-roll --profile defi --dry-run --network testnet
# Create rollup "my-roll" (profile defi, zk/evm)
# Stake 10000 QOR - burned on creation: 100 QOR
# Dry run OK - would submit MsgCreateRollup (no broadcast).
```

## طريقة الوصول {#how-to-access}

* **المتطلبات المسبقة.** Node.js 20 أو أحدث ومدير حزم. تكتب المولّدات ملفات، وما لم تمرّر `--no-install` فإنها تثبّت الاعتماديات، لذا تحتاج إلى وصول شبكي إلى سجل npm. عملاء RDK بلغات Python وRust وGo وJava مكتبات وليس لها مولّد؛ راجع [نشر Rollup](/rollups/deploying-a-rollup).
* **الشبكات ونقاط النهاية.** الشبكة الرئيسية `qorechain-vladi` (معرّف سلسلة EVM ‏9801): ‏REST ‏`https://api.qore.host`، ‏RPC ‏`https://rpc.qore.host`، ‏EVM ‏`https://evm.qore.host`. الشبكة التجريبية `qorechain-diana` (معرّف السلسلة 9800): المضيفات نفسها مع `-testnet` بعد التسمية الأولى، مثل `https://api-testnet.qore.host`. قراءة البيانات و`doctor` و`params` و`suggest` و`--dry-run` لا تحتاج إلى حساب.
* **الحسابات والمفاتيح.** أي شيء يرسل معاملة يحتاج إلى حساب مشغّل ممول وعبارته الاسترجاعية أو مفتاحه الخاص، يُزوَّد عبر متغيرات البيئة أو الأعلام، ولا يُودَع في المستودع أبدًا. إنشاء rollup يحتاج إلى الحد الأدنى من الرهان (10,000 QOR على الشبكتين، قُرئ حيًا في 27 أكتوبر 2026)، يُحرق منه 1% عند الإنشاء. يُنشئ `qorollup keygen` مفتاحًا جديدًا؛ وعلى الشبكة التجريبية تأتي أموال الاختبار من [صنبور Dashboard](/dashboard/faucet)، أو من `qorollup faucet` مع ضبط `QORE_FAUCET_URL`.
* **التوقيع الهجين.** معاملات مسار Native تحتاج إلى توقيع secp256k1 مع توقيع ML-DSA-87. تشتق القوالب مفتاح ما بعد الكم من عبارتك الاسترجاعية؛ أما أوامر المعاملات في `qorollup` فلا تفعل (انظر الحدود أدناه).
* **التكاليف.** الأدوات مجانية (Apache-2.0). على السلسلة، الحد الأدنى للرسوم 0.1 uqor لكل وحدة غاز؛ وينطبق على الإنشاء رهان rollup والحرق المذكوران أعلاه.

## أين نُشرت {#where-published}

| السجل | الحزمة | الإصدار | الرابط |
| --- | --- | --- | --- |
| npm | `create-qorechain-dapp` (الأمر `create-qorechain-dapp`) | 0.16.2 | https://www.npmjs.com/package/create-qorechain-dapp |
| npm | `create-qorechain-rollup` (الأمر `create-qorechain-rollup`) | 0.10.0 | https://www.npmjs.com/package/create-qorechain-rollup |
| npm | `@qorechain/rdk-cli` (الأمر `qorollup`) | 0.10.0 | https://www.npmjs.com/package/@qorechain/rdk-cli |
| npm | `@qorechain/rdk` (المكتبة التي تستخدمها القوالب) | 0.10.0 | https://www.npmjs.com/package/@qorechain/rdk |

المصدر: https://github.com/qorechain/qorechain-sdk/tree/main/cli (مولّد dApp) وhttps://github.com/qorechain/qorechain-rdk/tree/main/cli (مولّد rollup) وhttps://github.com/qorechain/qorechain-rdk/tree/main/packages/rdk-cli (`qorollup`). إصدار RDK 0.9.0 منشور أيضًا على PyPI وcrates.io وMaven Central ووكيل وحدات Go (جرى التحقق في 12 نوفمبر 2026). وجميعها Apache-2.0.

## الحدود والمشكلات المعروفة {#limits}

* **الخيار `--network mainnet` لم يغيّر الملفات المولَّدة في تشغيل اختباري (0.10.0 و0.12.0).** تقول ملاحظات إصدار 0.13.1 إن `--network` يكتب الآن نقاط النهاية العامة للشبكة المختارة في `.env`؛ ولم يُعاد اختبار ذلك هنا، فتحقق من الملف بعد التوليد. في 27 أكتوبر 2026 وُلّد `fullstack-web` و`custom-rollup` مع `--network mainnet`؛ وظل `.env` المولَّد يحمل نقاط نهاية localhost (dApp) أو `QORE_NETWORK=testnet` مع نقاط نهاية الشبكة التجريبية (rollup)، وأنشأ `App.tsx` الخاص بـ dApp عميلًا من نوع `testnet`. وفي 4 نوفمبر 2026 تصرّف `create-qorechain-dapp` ‏0.12.0 على النحو نفسه مع `evm-solidity` و`fullstack-web` و`rollup-app`. اضبط الشبكة ونقاط النهاية بنفسك في `.env`، وفي `src/App.tsx` لقالب الويب.
* **لا يوجد أي rollup على الشبكة الرئيسية** (جرى التحقق في 11 ديسمبر 2026)؛ أما شبكة الاختبار ففيها rollups. ولم تُجرَّب مسارات معاملات أدوات rollup على rollup حي لأجل هذه الصفحة. تحقق من كل شيء على الشبكة التجريبية أولًا، واقرأ [RDK 0.8.0: التغييرات والحدود](/rollups/deploying-a-rollup#rdk-050-limits).
* **قالب `defi-rollup` لا يستطيع تسوية دفعة.** تسوية ZK لا يمارسها هذا القالب، ودائرته التجريبية لا تجتاز فحص الإثبات في السلسلة. ابتداءً من 0.7.0 يتوقف القالب قبل الإرسال، فلا ينفق بعد الآن رسومًا على دفعة ترفضها السلسلة دائمًا. استخدم قالبًا بتسوية `optimistic` إلى أن يتغير ذلك (راجع [ZK وSTARK وعمليات السحب](/rollups/zk-stark-withdrawals)).
* **قالب `multivm-rollup` يعتمد على شيء غير مفعَّل.** precompile الاستدعاء بين الآلات الافتراضية على `0x0000000000000000000000000000000000000901` غير مفعَّل على الشبكة الرئيسية، لذا لا يفعل الاستدعاء من عقد شيئًا هناك؛ وعلى شبكة الاختبار هو مفعّل مع قائمة سماح (اختُبر استدعاء `eth_call` للقراءة فقط في 7 نوفمبر 2026)؛ ويتحقق القالب من ذلك وعقده مكتوب ليتراجع (revert) بدلًا من أن يفشل بصمت (راجع [متعدد الأجهزة الافتراضية](/rollups/multi-vm)).
* **أوامر المعاملات في `qorollup` تحتاج إلى مفتاح ما بعد الكم (0.7.1 وما بعده).** تُوقّع `create` و`pause` و`resume` و`stop` و`withdraw` توقيعًا هجينًا (ML-DSA-87 + secp256k1) كما تتطلب الشبكتان، باستخدام مفتاح مُستخرج من `--mnemonic` / `QORE_MNEMONIC` ومطابَق مع السلسلة، أو `--pqc-seed` / `QORE_PQC_SEED_HEX` مع `--key`؛ وبدون ذلك يرفض الأمر الإرسال. في 0.7.0 وما قبله كانت هذه الأوامر توقّع توقيعًا كلاسيكيًا فقط وكانت الشبكتان ترفض كل واحدة منها؛ قم بالترقية، أو استخدم مشروعًا مولَّدًا (سكربتاته توقّع توقيعًا هجينًا)، أو RDK بلغة TypeScript مع `pqcKeypair`، أو CLI السلسلة. أما القراءات و`doctor` و`params` و`receipt` و`--dry-run` فلم تكن تحتاج إلى مفتاح قط. ولم تُختبَر هذه الأوامر على rollup حي لأجل هذه الصفحة.
* **بعض مساعدات `qorollup` ليس لديها ما تتحدث إليه بعد.** طبع `advise` مقابل الشبكة التجريبية في 27 أكتوبر "advisory unavailable" لأسطح الرسوم والشبكة والاحتيال ووكيل RL (ردّت العقدة بـ 501 أو "method does not exist") ولـ rollup غير موجود. وأعاد `suggest` ملفًا تعريفيًا مع `source: fallback`، مما يدل على استخدام القائمة الافتراضية المضمّنة بدلًا من خدمة المساعد. اقرأ التحذيرات.
* **`rollup-app` لا يبثّ إلا حين تطلب.** يعمل كتجربة جافة افتراضيًا؛ ومع `QORE_BROADCAST=1` يسجّل مفتاح ML-DSA-87 للحساب مرة واحدة ويوقّع توقيعًا هجينًا. قيم rollup النموذجية فيه توضيحية: خذ أسماء الملفات التعريفية الحقيقية والرهان من [الإعدادات المسبقة](/rollups/preset-profiles).
* **`fullstack-web` يعرض خطأ على زر الاقتصاد الرمزي.** تستدعي تلك اللوحة دالة JSON-RPC من نوع `qor_` لا تقدّمها نقطة نهاية EVM العامة على الشبكة الرئيسية (تقدّم نقطة نهاية شبكة الاختبار فضاء الأسماء؛ ولم تُعَد تجربة اللوحة هناك)؛ أما البحث عن الرصيد فيعمل. استبدلها بقراءة REST مثل `client.rest.getBurnStats()`.
* **`evm-solidity` يحتاج إلى أكثر من حساب ممول.** إرسال معاملة EVM على QoreChain يحتاج أيضًا إلى مفتاح ML-DSA-87 مسجَّل ونافذة تفويض EVM مفتوحة، تُعدّ من مسار Native (راجع [دليل EVM](/developer-guide/evm-development#evm-window)). لم يُشغَّل سكربت `deploy` الخاص بالقالب على شبكة حية من أجل هذه الصفحة.
* **`create-qorechain-dapp --version` يطبع `0.5.1`** مع أن الحزمة المثبَّتة كانت 0.12.0 (جرى التحقق في 27 أكتوبر 2026 مع 0.10.0 ومرة أخرى في 4 نوفمبر 2026 مع 0.12.0). اقرأ الإصدار من `package.json` أو من السجل.
* **ملفات README الخاصة بالحزم قديمة.** يذكر README الخاص بـ `create-qorechain-dapp` قالبين وREADME الخاص بـ `create-qorechain-rollup` خمسة (جرى التحقق في 27 أكتوبر 2026)؛ بينما يعرض `--help` سبعة وستة. ثق بـ `--help`.
* **الإصدارات قبل 0.6.2 لا تعمل من npm.** طبع `qorollup` ‏0.6.1 وما قبله، مثبَّتًا عبر npm بأي طريقة، لا شيء وانتهى بالرمز 0، وطبع `--version` القيمة `0.4.1`. إذا اضطررت للبقاء على 0.6.1 فشغّل `node node_modules/@qorechain/rdk-cli/dist/index.js <command>`؛ وإلا فقم بالترقية.
* **نسخ الاعتماديات (RDK 0.6.x، وRDK 0.8.0 أو أحدث إلى جانب SDK 0.12.0 أو أحدث).** يعتمد `@qorechain/rdk` ‏0.6.2 وما قبله على `@qorechain/sdk` ‏`^0.9.0`، لذا فإن مشروعًا ثبّت أيضًا SDK 0.10.0 كان يحمل نسخة SDK 0.9.x ثانية متداخلة. ابتداءً من 0.7.0 تعتمد المجموعة على `@qorechain/sdk` ‏`^0.10.0` وتشارك نسخة واحدة مع تطبيق على SDK 0.10.x. **أما تطبيق على SDK 0.12.0 يثبّت أيضًا `@qorechain/rdk` ‏0.8.0 فما زال يحصل على نسخة متداخلة من SDK 0.10.0** (ومن `@qorechain/evm` ‏0.8.0)، لأن نطاق caret على إصدار 0.x لا يأخذ الإصدارات الفرعية الأحدث (جرى التحقق بـ `npm ls` في 4 نوفمبر 2026). وكان RDK 0.9.1 لا يزال يعتمد على `@qorechain/sdk` `^0.10.0` (قُرئ في 11 ديسمبر 2026)، ويُبقي 0.10.0 على نطاق 0.10.x، فينطبق الأمر نفسه إلى جانب SDK 0.15.0. أبقِ استدعاءات SDK واستدعاءات RDK في وحدات منفصلة، أو مرّر الكائنات بينها كبيانات خام.
