---
slug: /developer-guide/node-operators-v330
title: "تشغيل عقدة على v3.3.0"
sidebar_label: مشغّلو العقد v3.3.0
sidebar_position: 10
---

# تشغيل عقدة على v3.3.0

يغيّر الإصدار <strong>v3.3.0</strong> ما يفعله مشغّل العقدة في خمسة مواضع: الترقية نفسها (ملف تنفيذي جديد ومجلد `lib/` جديد)، وملف مفتاح ثانٍ للمدقق للإجماع ما بعد الكمومي، ومصافحة p2p هجينة ما بعد كمومية، وجذر ثقة ما بعد كمومي لمزامنة الحالة، وحد على إجابات `tx_search` و`block_search` الكبيرة جدًا. تسرد هذه الصفحة الخطوات بالترتيب والأخطاء التي ينبغي تجنبها.

<strong>أين يعمل.</strong> تشغّل شبكة الاختبار `qorechain-diana` الإصدار v3.3.0 منذ 8 ديسمبر 2026 (الارتفاع 11,529,500). وعلى الشبكة الرئيسية `qorechain-vladi` طُبّق v3.3.0 عند الارتفاع <strong>4,881,500</strong> (الثلاثاء 22 ديسمبر 2026، 09:50 بالتوقيت العالمي، مقترح الحوكمة 22؛ وعمل v3.2.10 هناك منذ 9 ديسمبر عند الارتفاع 4,653,500، المقترح 21). لا تتغير الأرصدة ولا العناوين ولا الفئة (`uqor`، 6 منازل عشرية) ولا معرّف السلسلة، ولا يُنقل أي شيء. للإصدار كاملًا انظر [الترقية إلى v3.3.0](/developer-guide/upgrade-v330). وللقائمة السابقة للعقد انظر [مشغّلو العقد v3.2.8](/developer-guide/node-operators-v328).

## الخطوات في لمحة {#steps}

| متى | من | الخطوة |
| --- | --- | --- |
| قبل الارتفاع | كل عقدة | ابقَ على الإصدار السابق (v3.2.10 على الشبكة الرئيسية). نزّل حزمة v3.3.0، وتحقق من sha256 الخاص بها، وفكّها في مجلد مؤقت، وشغّل `check-libs` هناك. |
| قبل الارتفاع | المدققون | انسخ احتياطيًا `config/priv_validator_key.json` وما إن يوجد `config/priv_validator_pq_key.json`. |
| قبل الارتفاع | البورصات وDocker والعقد الجديدة | قرّر إعداد مزامنة الحالة (`trust_pq_hash` أو `allow_classical_only`)، انظر [مزامنة الحالة](#state-sync). |
| عند الارتفاع | كل عقدة | تتوقف العقدة برسالة `UPGRADE "v3.3.0" NEEDED`. استبدل `qorechaind` ومجلد `lib/` كاملًا، ثم أعد التشغيل. |
| عند الارتفاع | مستخدمو cosmovisor | ضع الملف التنفيذي و`lib/` في مجلد ترقية `v3.3.0` قبل الارتفاع؛ والتبديل تلقائي. |
| بعده، في اليوم نفسه | كل عقدة | يطبع `qorechaind check-libs` القيمة `NATIVE_LIBS_OK`؛ وتنتج العقدة الكتل أو تتابعها؛ أضف `allow_classical_peers` إلى `config.toml`. |
| بعده | المدققون | `tx pqc register-consensus-key --from <operator>`، ثم راقب `query pqc consensus-status` حتى تفرغ قائمة `missing`. |
| بعده، حين يكون الأسطول على v3.3.0 | المدققون، ثم عقد الحراسة | اضبط `allow_classical_peers = false` بالترتيب المذكور في [p2p الهجين](#hybrid-p2p). |
| في أي وقت | المستكشفات والبورصات والمفهرسات | استعلم عن `tx_search` بنطاق ارتفاعات، انظر [بحث RPC](#rpc-search). |

## 1. ترقية الملف التنفيذي {#upgrade}

<strong>ابقَ على الإصدار السابق حتى التوقف.</strong> الإصدار ترقية حوكمة منسقة. تُطبَّق الترقية عند ارتفاع الخطة بواسطة الملف التنفيذي الذي يعمل هناك، فتُبقي العقدة إصدارها القديم يعمل حتى ذلك الحين. وعلى الشبكة الرئيسية توقفت عند الارتفاع 4,881,500 عقدة كانت ما زالت على v3.2.10 برسالة `UPGRADE "v3.3.0" NEEDED`. هذا هو السلوك المقصود. أثناء التبديل تحدث وقفة قصيرة بلا كتل، وتتعطل نقاط RPC وREST وEVM وSVM أو تجيب بأخطاء. على الخدمات التي تقرأ من عقدتك أن تتجاوز ذلك.

### التنزيل والتحقق {#download}

| الحزمة | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

يسمّي البيان [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) حزمة amd64 وقيمة sha256 الخاصة بها (`binary.url` و`binary.sha256`)، وارتفاع الترقية (`upgradeHeight`) و`minCompatible`. قُرئ في 22 ديسمبر 2026: قيمة `version` في البيان هي `3.3.0`، و`upgradeType` هي `height`، و`upgradeHeight` هي 4,881,500، و`minCompatible` هي `3.2.10`، وحجم الحزمة 109,615,585 بايت. يسرد البيان حزمة amd64 فقط؛ وقيمة sha256 لـ arm64 أعلاه هي المنشورة مع الإصدار.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

تحتوي الحزمة على `qorechaind` ومجلد `lib/` فيه المكتبات المشتركة `libqorepqc` و`libqoresvm` و`libwasmvmqore_v1` (قد يزيد المجلد ملفات في إصدارات لاحقة). افحص النسخة المؤقتة بصفتك مستخدم العقدة، قبل الارتفاع، دون المساس بالعقدة العاملة (عدّل المسار إلى حيث فُكّ الأرشيف):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### التبديل يدويًا {#manual}

بعد التوقف، استبدل الملف التنفيذي <strong>ومجلد `lib/` كاملًا</strong>، ثم أعد التشغيل. تبقى بيانات العقدة.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

المسارات مجرد نمط: استخدم مواقع تثبيتك، وإعداد مسار المكتبات نفسه (`LD_LIBRARY_PATH` أو مدخل في `ld.so.conf.d`) الذي تستخدمه بالفعل.

### بنية cosmovisor {#cosmovisor}

مع cosmovisor، أنشئ مجلد الترقية المسمى باسم الخطة قبل الارتفاع وضع فيه الملف التنفيذي ومجلد المكتبات جنبًا إلى جنب، تمامًا كما في الحزمة:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

تأكد من أن مجلد `lib/` تجده العملية التي يشغّلها cosmovisor (إعداد مسار المكتبات نفسه المستخدم للإصدار الحالي، موجّهًا إلى `lib/` الخاص بالترقية). شغّل `check-libs` مرة من ذلك المجلد قبل الارتفاع.

### بعد إعادة التشغيل {#after-restart}

1. يطبع `qorechaind check-libs` القيمة `NATIVE_LIBS_OK`.
2. يعيد `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` الارتفاع (`0` تعني أنها لم تُطبَّق بعد).
3. يُظهر `GET /status` على RPC ارتفاعًا في تزايد.

## 2. المدققون: ملف المفتاح ما بعد الكمومي {#validator-key}

ابتداءً من v3.3.0 يكون للمدقق ملف مفتاح ثانٍ إلى جانب ملفه الكلاسيكي: `config/priv_validator_pq_key.json` (ML-DSA-65). يوقّع النصف ما بعد الكمومي من كل تصويت على كتلة متى صار الإجماع ما بعد الكمومي نشطًا.

- <strong>انسخه احتياطيًا مثل `priv_validator_key.json`</strong>، في الأماكن نفسها، فور وجوده. بعد التفعيل لا يستطيع المدقق أن يوقّع بدونه.
- العقدة التي لها مفتاح كلاسيكي لكن <strong>بلا ملف مفتاح ما بعد كمومي ترفض البدء.</strong> استعد النسخة الاحتياطية.
- فقط إن لم توجد نسخة احتياطية: شغّل العقدة <strong>مرة واحدة، يدويًا،</strong> مع `--pqc-generate-new-key`، ثم سجّل المفتاح الجديد (القسم التالي). لا تضع هذا العَلَم أبدًا في ملف وحدة خدمة أو ملف بيئة: هو إجراء لمرة واحدة، والعقدة التي تنشئ مفتاحًا جديدًا عند كل بدء ستوقّع بمفتاح لا تعرفه السلسلة.
- لا يُحذف مفتاح رفضته العقدة أبدًا: يُنقل إلى `config/priv_validator_pq_key.refused-*.json` وتخبرك الرسالة بأمر `mv` الذي يعيده.
- يمكنك أيضًا إنشاء الملف بنفسك: `qorechaind tx pqc gen-consensus-key` (يرفض الكتابة فوق ملف موجود).
- يحتاج الموقّع البعيد عبر tcp إلى `priv_validator_signer_id` على العقدة و`--node-id` على `qore-pq-signer`؛ ويُفضَّل مقبس unix. يأتي الموقّع البعيد مع العقدة، في الإصدار نفسه.

## 3. إجماع ما بعد الكم {#pq-consensus}

منذ التفعيل توقَّع كل كتلة مرتين: بمفتاح المدقق الكلاسيكي (الالتزام الذي يراه الشركاء والعملاء الخفيفون وIBC، دون تغيير) وبمفتاحه ML-DSA-65 (التزام ثانٍ تحمله الكتلة باسم `pq_last_commit`).

### تسجيل مفتاح الإجماع {#register-consensus-key}

شغّل هذه الأوامر على مضيف المدقق، بعد الترقية. يجب أن يكون حساب المشغّل قادرًا على دفع الرسم.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

إذا كان مفتاح المشغّل على جهاز آخر، ابنِ المعاملة على مضيف المدقق ووقّعها حيث المفتاح:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

يوقّع المفتاحان إثباتًا يربط السلسلة وحساب المشغّل والمفتاح بعينه، فلا يستطيع أحد نسخ التسجيل. يكلّف التسجيل 100,000 وحدة غاز لفحصي الإثبات. يسجّل المدقق الجديد مفتاحه <strong>قبل</strong> `create-validator`. يسمّي `--pqc-key` مفتاح حساب المشغّل ما بعد الكمومي الخاص به (المُنشأ بـ `tx pqc gen-key`)؛ وهو ليس مفتاح إجماع المدقق. شغّل `qorechaind tx pqc cosign --help` لكل الأعلام.

### مراقبة الحالة {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

البيانات نفسها عبر REST: `GET /qorechain/pqc/v1/consensus_status` و`GET /qorechain/pqc/v1/consensus_key/<cons-address>` (عنوان hex من 20 بايت أو valcons). تعرض الحالة المعاملات (`activation_height` و`activation_grace_blocks` و`key_change_min_blocks`)، والحالة (`activated_height` و`enforced_height`)، و`registered_keys` و`bonded_power` و`covered_power` وقائمة `missing` للمدققين المرتبطين بلا مفتاح. يتطلب التفعيل أن يساوي `covered_power` القيمة `bonded_power`.

مثال حي، شبكة الاختبار، قراءة 20 ديسمبر 2026:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

في ذلك اليوم حملت كتلة شبكة الاختبار عند الارتفاع 12,210,257 قيمة `pq_last_commit` بأربعة توقيعات إلى جانب الأربعة في `last_commit` الكلاسيكي (`GET /block` على RPC)، وأعاد `GET /pq_commit?height=<h>` القيمة `required: true` مع `pq_enable_height` يساوي 11,572,700 و`missing_pq_signatures` فارغة. تُقرأ `key_change_min_blocks` هناك `0`، أي القيمة الافتراضية 17,280 كتلة.

### قاعدة التفعيل {#activation-rule}

- يأتي التفعيل بعد <strong>43,200 كتلة من ارتفاع خطة الترقية</strong> في أبكر تقدير (نحو 2.4 يوم) و<strong>فقط عندما تكون لدى 100% من القوة المرتبطة مفاتيح مسجلة.</strong> وإلى ذلك الحين تعمل السلسلة كما كانت ويسجل المحرك المدققين الناقصين.
- التفعيل المرفوض يبقى معلقًا ويكتمل عند أول كتلة تغطي مجموعة مفاتيحها المدققين. يمكن للحوكمة تحريك `activation_height`.
- <strong>بعد التفعيل</strong> يُسجن المدقق المرتبط بلا مفتاح في نهاية كتلة (سبب الحدث `in_set`)، ويحتاج إنشاء مدقق أو إلغاء سجنه إلى مفتاح. لا تتوقف السلسلة إلا إذا عجز مدققون يملكون أكثر من ثلث القوة عن التوقيع في وقت واحد.
- <strong>تغيير مفتاح:</strong> يستطيع المدقق المرتبط تغيير مفتاحه ما بعد الكمومي مرة واحدة على الأكثر لكل `key_change_min_blocks` (17,280 كتلة، نحو يوم؛ ويمكن للحوكمة خفضه). <strong>لا يمكن تسجيل مفتاح مستبدَل مرة أخرى أبدًا.</strong> يذهب التدوير دائمًا إلى مفتاح جديد، ولا فائدة بعد ذلك من نسخة احتياطية أقدم للمفتاح المستبدَل. أنشئ المفتاح التالي بـ `gen-consensus-key --next` وسجّله بـ `register-consensus-key --next`؛ وتتحول العقدة بنفسها بعد كتلتين من التسجيل.
- بعد التفعيل، يُرفض دليل هجوم العميل الخفيف، فلا يمكن بعدها الإبلاغ عن هجوم على عميل خفيف داخل السلسلة. ويبقى التوقيع المزدوج معاقَبًا عبر دليل التصويت المكرر، مع التحقق من كلا التصويتين ما بعد كموميًا.

ملاحظة الشبكة الرئيسية: الإجماع ما بعد الكمومي نشط. ارتفاع التفعيل 4,924,700، و[الكتلة 4,924,701](https://rpc.qore.host/block?height=4924701) (24 ديسمبر 2026، 19:38:13 UTC) هي أول كتلة تحمل `pq_last_commit`. ومنذ الكتلة 4,924,700 يجب أن يحمل كل تصويت للمدققين توقيع Ed25519 صالحًا وتوقيع ML-DSA-65 صالحًا، وتُرفض الأصوات الكلاسيكية وحدها، وتحتاج الكتلة إلى توقيعات ما بعد كمومية من أكثر من ثلثي قوة التصويت. وفي أول 216 كتلة وقّع المدققون الثمانية جميعًا كل كتلة بالمفتاحين. اقرأ الحالة الحالية في [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status). ملاحظة شبكة الاختبار: هو نشط أيضًا على شبكة الاختبار (انظر الحالة أعلاه).

## 4. p2p الهجين {#hybrid-p2p}

تفتح عقدتان على v3.3.0 اتصالهما المشفّر بتبادل هجين (X25519 مع ML-KEM-768). وتتصل عقدة v3.3.0 بعقدة أقدم بالمصافحة الكلاسيكية ما دامت `allow_classical_peers` تساوي true، فلا تُقطع عقدة بدأت مبكرًا أو متأخرًا، ويمكن لعقدة أن تزامن الكتل من لقطة قديمة مع v3.2.10 حتى ارتفاع الخطة.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- <strong>ملف `config.toml` كتبه إصدار سابق لا يحتوي سطر `allow_classical_peers`.</strong> فتُطبَّق القيمة الافتراضية (true). أضف السطر تحت `[p2p]` لتتحكم فيها.
- يسرد `pq_peer_pins` أزواج `node_id:fingerprint`. النظير المثبّت هجين دائمًا ويُصادَق عليه بمفتاح عقدته ما بعد الكمومي. تسجل كل عقدة بصمتها عند البدء وتحفظها في `config/node_pq_key.json`. ثبّت كل مدقق على عقد حراسته، وكل عقدة حراسة على مدققها وعلى عقد الحراسة الأخرى، وأبقِ `pex = false` على المدققين.
- الحماية من التراجع: يُرفض عرض هجين مجرَّد منه (`post-quantum handshake downgrade detected`). وهذا صحيح أمام مهاجم كلاسيكي. أما أمام مهاجم يستطيع كسر التبادل الكلاسيكي فلا يحمي إلا `pq_peer_pins` أو `allow_classical_peers = false`. تبقى عقد RPC العامة وعقد الأرشيف التي تُترك على `true` مفتوحة أمام التراجع.
- الإعداد على مستوى العملية كلها. مع `false` يُرفض كذلك موقّع tcp بعيد من طرف ثالث بلا التبادل الهجين؛ و`qore-pq-signer` عبر tcp هجين فقط.

### الترتيب الآمن {#p2p-order}

1. رقِّ كل العقد ودع الأسطول يستقر على v3.3.0.
2. راقب مقياس Prometheus للنظراء الكلاسيكيين (ينتهي اسمه بـ `p2p_classical_peers`) وسطر السجل `Peer connected with the classical handshake`.
3. <strong>المدققون أولًا، وفقط عندما</strong> يكون هذا المقياس <strong>0</strong> على المدقق <strong>وتكون</strong> كل عقد حراسته على v3.3.0. المدقق الذي له `pex = false` وعقد حراسته ما زالت كلاسيكية ينتهي بلا نظراء، ويفوّت كتلًا، وقد يُسجن للتوقف.
4. اضبط `allow_classical_peers = false` على المدقق وأعد تشغيله.
5. <strong>عقد الحراسة أخيرًا،</strong> بعد أن ينتهي المدققون خلفها.
6. يجوز أن تبقى عقد RPC العامة وعقد الأرشيف على `true` ليتمكن المتأخرون من المزامنة حتى ارتفاع الخطة.

<strong>التراجع:</strong> اضبطها على `true` وأعد التشغيل.

## 5. مزامنة الحالة {#state-sync}

تحتاج العقدة الجديدة التي تنضم بمزامنة الحالة إلى جذر ثقة ما بعد كمومي، لأن العميل الخفيف الكلاسيكي وحده لا يستطيع التحقق من التزام ما بعد كمومي. في `config.toml`:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- <strong>`trust_pq_hash`:</strong> النصف الثاني (64 رمز hex) من `keys.binding` في إجابة `GET /pq_commit?height=<trust_height>`، مقروءًا من عقدتين تثق بهما، مثل `trust_hash`. استخدم `trust_height` يساوي ارتفاع التفعيل أو يليه (الشبكة الرئيسية 4,924,700، شبكة الاختبار 11,572,700).
- <strong>`allow_classical_only = true`:</strong> فقط ما دامت الشبكة لم تجدول الإجماع ما بعد الكمومي قط. تُرفض في ظل هذا الإعداد لقطة من سلسلة هو فيها مفعّل.
- بدون أي من الإعدادين، لا تبدأ العقدة التي فُعّلت فيها مزامنة الحالة. ويُرفض ضبط الاثنين معًا في ملف عُدّل يدويًا.
- Docker: يمرر `docker-compose.node.yml` القيم `TRUST_PQ_HASH` و`ALLOW_CLASSICAL_ONLY` و`TRUST_PERIOD` (الافتراضي `168h0m0s`) إلى `join-network.sh`. وعند ضبط `TRUST_PQ_HASH` و`ALLOW_CLASSICAL_ONLY` معًا يغلب الجذر ما بعد الكمومي. انظر [دليل البورصات](/developer-guide/exchange-integration#v330-node-settings).

## 6. حدود بحث RPC {#rpc-search}

يرفض `tx_search` و`block_search` الآن أي استعلام يطابق أكثر من `max_search_matches` من المعاملات أو الكتل، قبل أن يقرأ أيًا منها. القيمة الافتراضية <strong>100,000</strong> (`config.toml`، قسم `[rpc]`؛ وملف `config.toml` كتبه إصدار سابق يحتفظ بهذه القيمة الافتراضية أيضًا). `0` تزيل الحد. الرفض على شبكة الاختبار، قراءة 20 ديسمبر 2026:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

استعلم بنطاق ارتفاعات بدلًا من ذلك. وهو أرخص بنحو 15 مرة من استعلام بلا نطاق يطابق 100,000 نتيجة:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

نص الاستعلام هو `tx.height >= A AND tx.height <= B`، ويمكن إضافة `AND message.sender='<address>'` أو مرشح حدث آخر. استعلام سجل حساب (محفظة ساخنة) يطابق أقل من 100,000 معاملة يبقى يعمل بلا نطاق. في `block_search` استخدم `block.height >= A AND block.height <= B`؛ وأعاد نطاق ضيق كتلًا على شبكة الاختبار. أما `block_search` واسع مثل `block.height>1` فلم يجب خلال 60 ثانية على عقدة شبكة الاختبار العامة؛ فلا تعتمد على استعلامات `block_search` الواسعة.

إعدادات أخرى للعقدة:

| الإعداد | أين | الافتراضي | المعنى |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | تُرفض المطابقات التي تفوق هذا. 0 تزيله. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | تنتظر عمليات البحث الإضافية فتحة. 0 تزيله. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | عدد عمليات بحث معاملات REST/gRPC في وقت واحد؛ وتنتظر الأخرى حتى `tx-search-wait-timeout` (الافتراضي 5 ثوان) ثم تتلقى `ResourceExhausted` ويمكنها إعادة المحاولة. القيمة 0 أو أقل تعني الافتراضي. |

تقبل أدوات البحث المنشورة في حزم SDK نطاق ارتفاعات كشرطين إضافيين في استعلام الأحداث: `tx.height>=A` و`tx.height<=B`.

## أخطاء نراها (أسئلة شائعة) {#faq}

<strong>تعيد العقدة التشغيل في حلقة مع رسالة عن مكتبة مفقودة أو إصدار مكتبة خاطئ.</strong> استبدلت `qorechaind` وتركت مجلد `lib/` القديم. استبدل الاثنين: المجلد كاملًا لا ملفات مفردة، ثم شغّل `qorechaind check-libs`. يجب أن يطبع `NATIVE_LIBS_OK`.

<strong>يرفض المدقق البدء ويتحدث عن `priv_validator_pq_key.json`.</strong> للعقدة مفتاح كلاسيكي لكن بلا ملف مفتاح ما بعد كمومي. استعد `config/priv_validator_pq_key.json` من نسختك الاحتياطية. فقط إن لم تكن لديك نسخة، شغّل مرة يدويًا مع `--pqc-generate-new-key` ثم نفّذ `register-consensus-key`. إلى أن يُسجَّل المفتاح ويصير نشطًا لا يستطيع المدقق توقيع أصوات ما بعد كمومية.

<strong>سجّلت مفتاحًا جديدًا والآن يُرفض القديم.</strong> لا يمكن تسجيل مفتاح مستبدَل مرة أخرى أبدًا، ويمكنك تغيير مفتاح مرة واحدة فقط لكل `key_change_min_blocks`. احتفظ بنسخة المفتاح المسجل الآن، لا بنسخة أقدم.

<strong>تبدو الترقية عالقة عند الارتفاع.</strong> هذا هو التوقف. تتوقف عقدة v3.2.10 برسالة `UPGRADE "v3.3.0" NEEDED` إلى أن تبدّل الملف التنفيذي و`lib/`. والعقدة التي تبقى على v3.2.10 بعد الارتفاع ليست على السلسلة.

<strong>فقد مدققي كل نظرائه بعد أن ضبطت `allow_classical_peers = false`.</strong> كانت إحدى عقد الحراسة ما زالت على v3.2.10 أو على نظراء كلاسيكيين، ولم يكن للمدقق (مع `pex = false`) طريق آخر. أعد القيمة إلى `true` وأعد التشغيل، ثم رقِّ عقد الحراسة، وافحص مقياس النظراء الكلاسيكيين، ثم حاول ثانية. الترتيب: المدققون أولًا حين تعمل عقد حراستهم على v3.3.0، ثم عقد الحراسة.

<strong>ضبطت الإعداد ولم يتغير شيء.</strong> ملف `config.toml` أقدم لا يحتوي سطر `allow_classical_peers`. أضفه تحت `[p2p]`.

<strong>ترفض عقدة جديدة البدء مع تفعيل مزامنة الحالة.</strong> لم يُضبط لا `trust_pq_hash` ولا `allow_classical_only = true`. انظر [مزامنة الحالة](#state-sync).

<strong>يعيد `tx_search` الرسالة "more than 100000 transactions".</strong> أضف `tx.height >= A AND tx.height <= B` إلى الاستعلام، أو ارفع `max_search_matches` على عقدة تشغّلها بنفسك.

<strong>سُجن المدقق بعد التفعيل.</strong> يُسجن المدقق المرتبط الذي لا مفتاح إجماع مسجلًا له متى صار الإجماع ما بعد الكمومي نشطًا. سجّل المفتاح، ثم ألغِ السجن (`tx slashing unjail`؛ وإلغاء السجن يحتاج مفتاحًا أيضًا).

## الحدود {#limits}

- يشمل الإجماع ما بعد الكمومي توقيعات كتل المدققين. أما الالتزام الكلاسيكي الذي يراه العملاء الخفيفون وIBC فلم يتغير، ولا يجعل ذلك IBC أو الجسور أو المُرحِّلات أو اتصالات الشركاء من نوع ما بعد الكم.
- يحمي p2p الهجين من هجوم التسجيل ثم فك التشفير لاحقًا على الاتصال. ولا يصادق على نظير غير مثبّت إلا بمعرّف عقدته.
- لا تغطي هذه الصفحة الميزات المضمّنة في v3.3.0 لكنها تُفتح على الشبكة الرئيسية خطوة بخطوة عبر الحوكمة (المسار المتوافق مع Solana، وجسر QCB، وQuantum Vault، وIBC عبر QORel، وغاز USDT، وprecompiles إضافية في EVM). وهي مفعّلة الآن على شبكة الاختبار. ولا تغيّر شيئًا في الخطوات أعلاه.
- لم يُختبر لهذه الصفحة: حزمة arm64 (أُخذ المجموع الاختباري من الإصدار، ولم يُنزَّل الملف نفسه)، وترقية cosmovisor، و`register-consensus-key` على مدقق عامل، وإرسال معاملات مفتاح الإجماع (يرسلها المدققون؛ وفُحصت مساعدة الأوامر على بنية إصدار v3.3.0).
