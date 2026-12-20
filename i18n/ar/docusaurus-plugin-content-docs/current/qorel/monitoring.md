---
slug: /qorel/monitoring
title: مراقبة QORel
sidebar_label: المراقبة
sidebar_position: 7
---

# المراقبة

المُرحِّل الذي يتوقف بصمت يترك حزمًا معلّقة، لذا ينبغي مراقبته. تسرد هذه الصفحة ما يوفره QORel (قياس Prometheus عن بُعد، ونقطة REST اختيارية، والسجلات، والأوامر) وما ينبغي التنبيه عليه. وهي موجّهة إلى المشغّلين الذين يديرون مُرحِّلًا لقناة تهمّهم.

## الابتكارات {#innovations}

- **فحص لحالة مفتاح PQC يمكن برمجته.** يطبع `qorel keys pqc-status` كائن JSON يكون حقله `ready_to_relay` هو `true` فقط عندما يكون المفتاح مسجّلًا في السلسلة ومطابقًا للمفتاح المحلي. والتنبيه على هذا الحقل يكشف مفتاحًا مفقودًا أو متغيرًا قبل أن يُرفض المُرحِّل.
- **إخفاقات لا توقف الترحيل بصمت.** يواصل عمّال الحزم العمل ويعيدون المحاولة عند كل فترة مسح بعد فشل محاولة ترحيل أو مسح، فيظهر تحديد المعدل العابر في صورة تحذيرات في السجل لا في صورة قناة عالقة.
- **فحص قبل الإرسال مع ذكر السبب.** عندما يرفض فحص ما قبل الإرسال معاملة (مفتاح غير مسجّل، أو عدم تطابق المفتاح، أو إصدار sign-bytes غير معروف) لا يُرسل شيء، ويُسجَّل السبب ويعرضه `qorel health-check`.

## كيفية الاستخدام {#how-to-use}

### القياس عن بُعد {#telemetry}

فعّله في ملف الإعدادات:

```toml
[telemetry]
enabled = true
host = '127.0.0.1'
port = 3001
```

تُقدَّم المقاييس بصيغة Prometheus على العنوان `http://127.0.0.1:3001/metrics`. وهي مقاييس Hermes؛ ويعرض Prometheus العدّادات بلاحقة `_total`. والمقاييس التي تستحق الرسم البياني:

| المقياس | السبب |
|---|---|
| `workers` | عدد العمّال العاملين حسب النوع؛ والانخفاض يعني أن عاملًا توقف. |
| `backlog_size`, `backlog_oldest_sequence` | الحزم المنتظرة على قناة وأقدم تسلسل لا يزال ينتظر. |
| `wallet_balance` | رصيد المُرحِّل على كل سلسلة. |
| `receive_packets_confirmed`, `acknowledgment_packets_confirmed`, `timeout_packets_confirmed` | الحزم التي رُحّلت. الخط المسطّح بينما يتزايد المتأخر يعني توقفًا. |
| `client_updates_submitted`, `client_misbehaviours_submitted` | صيانة العميل الخفيف وبلاغات سوء السلوك. |
| `broadcast_errors`, `simulate_errors` | المعاملات التي رُفضت أو فشلت محاكاتها. |
| `ws_reconnect` | إعادات اتصال WebSocket؛ وكثرتها المتتالية تشير إلى نقطة نهاية غير مستقرة. |
| `tx_latency_submitted`, `tx_latency_confirmed` | المدة التي تستغرقها المعاملات. |

يوثّق Hermes المجموعة الكاملة في [دليل القياس عن بُعد](https://hermes.informal.systems/documentation/telemetry/operators.html). والمستمع على `127.0.0.1` في ملف الإعدادات النموذجي؛ فضع أداة Prometheus التي تجمع المقاييس على المضيف نفسه أو غيّر `host` عن قصد.

### ما الذي ينبغي التنبيه عليه {#alerts}

| ماذا | أين |
|---|---|
| العملية تعمل | نقطة القياس عن بُعد تردّ |
| الحزم والإقرارات المعلّقة على قنواتك | `qorel query packet pending --chain <id> --port transfer --channel <channel>` |
| رصيد المُرحِّل على كل سلسلة | `qorel keys balance --chain <id>`، أو `wallet_balance` |
| جاهزية مفتاح PQC | يبلّغ `qorel keys pqc-status` عن `ready_to_relay: true` |
| الوقت المتبقي قبل انتهاء صلاحية العميل | فترة الثقة مطروحًا منها عمر أحدث حالة إجماع للعميل، على جانبي كل قناة؛ انظر [الوقت المتبقي قبل انتهاء صلاحية العميل](#client-expiry) |
| الأخطاء | ارتفاع `broadcast_errors` و`simulate_errors` |

فحص صغير لحالة المفتاح، مناسب لـ cron أو لوكيل مراقبة:

```bash
qorel --json keys pqc-status --chain qorechain-diana | jq -e '.result.ready_to_relay == true'
```

يخرج برمز غير صفري عندما لا يكون المفتاح جاهزًا.

### الوقت المتبقي قبل انتهاء صلاحية العميل {#client-expiry}

يحدّث QORel العميل عند ثلث فترة الثقة (trusting period) الخاصة به. وإذا توقف التحديث، تنتهي صلاحية العميل بمجرد انقضاء فترة الثقة، وتتوقف القناة معه. ولا تكفي مراقبة عمر آخر تحديث، لأن فترة الثقة تختلف من عميل إلى آخر. راقب الوقت المتبقي:

```text
time left = trusting period - (now - timestamp of the client's latest consensus state)
```

التنبيهات الموصى بها:

1. **أقل من نصف فترة الثقة متبقٍ.** توقف التحديث.
2. **أقل من 6 ساعات متبقية.** حدّث يدويًا الآن: `qorel update client --host-chain <chain> --client <client>`.
3. **عميل لا يمكن قراءته.** عامل فشل القراءة تنبيهًا، حتى لا يخفي فشل صامت في الفحص عميلًا تقترب نهايته.

احسب جانبي كل قناة: العميل على QoreChain والعميل على السلسلة الشريكة. ويُقرأ كل جانب من نقطة REST الخاصة بتلك السلسلة.

فحص عملي على REST العام. يقرأ حالة العميل (`trusting_period` و`latest_height`) من `/ibc/core/client/v1/client_states/{client}`، ثم الطابع الزمني لحالة الإجماع عند ذلك الارتفاع، ويخرج برمز غير صفري عندما ينطبق تنبيه أو تفشل قراءة:

```bash
#!/usr/bin/env bash
# usage: client-left.sh <rest-url> <client-id>
set -euo pipefail
API="$1"; CLIENT="$2"
cs=$(curl -sf "$API/ibc/core/client/v1/client_states/$CLIENT") || { echo "UNREADABLE client state"; exit 2; }
trusting=$(echo "$cs" | jq -r '.client_state.trusting_period' | tr -d s)
rev=$(echo "$cs" | jq -r '.client_state.latest_height.revision_number')
h=$(echo "$cs" | jq -r '.client_state.latest_height.revision_height')
ts=$(curl -sf "$API/ibc/core/client/v1/consensus_states/$CLIENT/revision/$rev/height/$h" | jq -r '.consensus_state.timestamp') || { echo "UNREADABLE consensus state"; exit 2; }
last=$(python3 -c "import sys,datetime;print(int(datetime.datetime.fromisoformat(sys.argv[1].split('.')[0].rstrip('Z')).replace(tzinfo=datetime.timezone.utc).timestamp()))" "$ts")
now=$(date -u +%s)
left=$(( trusting - (now - last) ))
echo "client=$CLIENT trusting_period=${trusting}s last_update=$ts left=${left}s ($((left/3600))h)"
if   [ "$left" -lt 21600 ];           then echo "ALERT: less than 6 hours left"; exit 1
elif [ "$left" -lt $((trusting/2)) ]; then echo "WARN: less than half the trusting period left"; exit 1
else echo OK; fi
```

لإيجاد عميل قناة، اقرأه من القناة (هنا `channel-0`، قناة اختبار Cosmos Hub)، ثم شغّل النص على معرّف العميل الذي تعيده:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels/channel-0/ports/transfer/client_state | jq -r '.identified_client_state.client_id'
./client-left.sh https://api-testnet.qore.host 07-tendermint-0
```

المخرجات على شبكة اختبار QoreChain، قُرئت في 20 ديسمبر 2026 الساعة 22:40 UTC:

```text
07-tendermint-0
client=07-tendermint-0 trusting_period=1209600s last_update=2026-12-20T22:38:26.913417381Z left=1209455s (335h)
OK
```

فترة الثقة لهذا العميل 14 يومًا (1,209,600 ثانية)، وقد حُدِّث قبل دقيقتين. شغّل النص نفسه مع نقطة REST الخاصة بالسلسلة الشريكة ومعرّف العميل من جانبها لتغطية النصف الآخر. وقد شُغّل جانب QoreChain فقط لهذه الصفحة.

### السجلات {#logs}

القيمة `log_level = 'info'` في `[global]` هي الافتراضية. ومع حزمة systemd تذهب السجلات إلى journal:

```bash
journalctl -u qorel -f
```

يظهر سطر سجل يبدأ بـ `post-quantum sign bytes` عندما يقرأ QORel إصدار sign-bytes من السلسلة ويتغير. والتحذيرات حول ردود `429` من نقطة نهاية تعني أن النقطة تحدّ من المعدل؛ ويعيد QORel المحاولة.

### نقطة REST {#rest}

يعرض خادم REST الاختياري (`[rest]` في ملف الإعدادات، المنفذ 3000 في المثال، ومعطّل افتراضيًا) حالة المُرحِّل للاطلاع عليها. أبقِه مرتبطًا بالعنوان `127.0.0.1`.

### فحوص يدوية {#by-hand}

```bash
qorel health-check
qorel keys pqc-status --chain qorechain-diana
qorel query packet pending --chain qorechain-diana --port transfer --channel channel-0
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
```

## كيفية الوصول {#how-to-access}

- القياس عن بُعد وREST محليان على مضيف المُرحِّل؛ وكلاهما خارج الشبكة العامة ما لم تعرضهما.
- تقرأ أوامر `qorel` ملف الإعدادات نفسه الذي يقرؤه المُرحِّل.
- نقطة REST العامة لشبكة اختبار QoreChain (`https://api-testnet.qore.host`) تعرض حالة القناة وتتبّع الرموز؛ راجع [الاتصال بشبكة الاختبار](/getting-started/connecting-to-testnet).

## أين يُنشر {#where-published}

المراقبة جزء من الملف التنفيذي `qorel`؛ ولا يوجد شيء منفصل لتثبيته. المصدر ودليل القياس عن بُعد في Hermes: [qorechain/QORel](https://github.com/qorechain/QORel)، [hermes.informal.systems](https://hermes.informal.systems).

## الحدود والمشكلات المعروفة {#limits}

- **لا توجد لوحة معلومات مستضافة.** لا يوفر QORel لوحات معلومات ولا قواعد تنبيه؛ ابنِها من المقاييس أعلاه.
- **أسماء المقاييس هي أسماء Hermes.** لا يضيف QORel في الإصدار 0.1.0 أي مقاييس ما بعد كمومية؛ استخدم `keys pqc-status` لمعرفة تلك الحالة.
- **تحديد المعدل أمر طبيعي على نقاط النهاية العامة.** نبّه على تراكم مستمر لا على تحذيرات `429` المفردة.
- **شبكة الاختبار فقط.** لم يُشغَّل أي شيء هنا على قناة في الشبكة الرئيسية.
