---
slug: /qorel/monitoring
title: Monitorizarea QORel
sidebar_label: Monitorizare
sidebar_position: 7
---

# Monitorizare

Un relayer care se oprește fără zgomot lasă pachete în așteptare, deci trebuie supravegheat. Această pagină listează ce expune QORel (telemetrie Prometheus, un endpoint REST opțional, loguri și comenzi) și pentru ce să configurați alerte. Este destinată operatorilor care rulează un relayer pentru un canal la care țin.

## Inovații {#innovations}

- **O verificare scriptabilă a stării cheii post-cuantice.** `qorel keys pqc-status` afișează un obiect JSON al cărui câmp `ready_to_relay` este `true` doar când cheia este înregistrată în lanț și se potrivește cu cheia locală. O alertă pe acest câmp prinde o cheie lipsă sau schimbată înainte ca relayer-ul să fie refuzat.
- **Eșecuri care nu opresc în tăcere relay-ul.** Worker-ii de pachete continuă să ruleze și reîncearcă la fiecare interval de golire după o încercare eșuată de relay sau de golire, deci o limitare scurtă de rată apare ca avertismente în log și nu ca un canal blocat.
- **O verificare înainte de trimitere, cu motiv.** Când verificarea dinaintea trimiterii refuză o tranzacție (cheie neînregistrată, cheie diferită, versiune necunoscută a octeților de semnat), nu se trimite nimic, iar motivul este înregistrat în log și afișat de `qorel health-check`.

## Cum se folosește {#how-to-use}

### Telemetrie {#telemetry}

Activați-o în configurație:

```toml
[telemetry]
enabled = true
host = '127.0.0.1'
port = 3001
```

Metricile sunt servite în format Prometheus la `http://127.0.0.1:3001/metrics`. Sunt metricile Hermes; Prometheus afișează contoarele cu sufixul `_total`. Cele care merită reprezentate grafic:

| Metrică | De ce |
|---|---|
| `workers` | Numărul de worker-i activi pe tip; o scădere înseamnă că un worker s-a oprit. |
| `backlog_size`, `backlog_oldest_sequence` | Pachetele care așteaptă pe un canal și cea mai veche secvență încă în așteptare. |
| `wallet_balance` | Soldul relayer-ului pe fiecare lanț. |
| `receive_packets_confirmed`, `acknowledgment_packets_confirmed`, `timeout_packets_confirmed` | Pachetele transmise. O linie plată în timp ce backlog-ul crește indică o blocare. |
| `client_updates_submitted`, `client_misbehaviours_submitted` | Întreținerea clienților light și rapoartele de comportament necorespunzător. |
| `broadcast_errors`, `simulate_errors` | Tranzacții care au fost refuzate sau a căror simulare a eșuat. |
| `ws_reconnect` | Reconectări WebSocket; multe la rând indică un endpoint instabil. |
| `tx_latency_submitted`, `tx_latency_confirmed` | Cât durează tranzacțiile. |

Hermes documentează setul complet în [ghidul său de telemetrie](https://hermes.informal.systems/documentation/telemetry/operators.html). Listener-ul este pe `127.0.0.1` în configurația exemplu; puneți scraper-ul Prometheus pe aceeași gazdă sau schimbați `host` în mod deliberat.

### Pentru ce să configurați alerte {#alerts}

| Ce | Unde |
|---|---|
| Procesul rulează | Endpoint-ul de telemetrie răspunde |
| Pachete și confirmări (acknowledgements) în așteptare pe canalele dumneavoastră | `qorel query packet pending --chain <id> --port transfer --channel <channel>` |
| Soldul relayer-ului pe fiecare lanț | `qorel keys balance --chain <id>`, sau `wallet_balance` |
| Starea cheii post-cuantice | `qorel keys pqc-status` raportează `ready_to_relay: true` |
| Timp rămas până la expirarea unui client | Perioada de încredere minus vârsta ultimei stări de consens a clientului, pe ambele părți ale fiecărui canal; vezi [Timp rămas până la expirarea unui client](#client-expiry) |
| Erori | `broadcast_errors` și `simulate_errors` în creștere |

O verificare mică a stării cheii, potrivită pentru cron sau un agent de monitorizare:

```bash
qorel --json keys pqc-status --chain qorechain-diana | jq -e '.result.ready_to_relay == true'
```

Se încheie cu cod diferit de zero când cheia nu este în stare bună.

### Timp rămas până la expirarea unui client {#client-expiry}

QORel reîmprospătează un client la o treime din perioada lui de încredere (trusting period). Dacă reîmprospătarea se oprește, clientul expiră după ce perioada de încredere a trecut, iar canalul se oprește odată cu el. Nu este suficient să urmăriți vârsta ultimei actualizări, deoarece perioada de încredere diferă de la un client la altul. Urmăriți timpul rămas:

```text
time left = trusting period - (now - timestamp of the client's latest consensus state)
```

Alerte recomandate:

1. **Mai puțin de jumătate din perioada de încredere rămasă.** Reîmprospătarea s-a oprit.
2. **Mai puțin de 6 ore rămase.** Reîmprospătați manual acum: `qorel update client --host-chain <chain> --client <client>`.
3. **Un client care nu poate fi citit.** Tratați o citire eșuată ca pe o alertă, astfel încât un eșec silențios al sondei să nu ascundă un client care expiră.

Numărați ambele părți ale fiecărui canal: clientul de pe QoreChain și clientul de pe lanțul partener. Fiecare parte este citită de la endpoint-ul REST propriu al acelui lanț.

O verificare funcțională față de REST public. Citește starea clientului (`trusting_period` și `latest_height`) din `/ibc/core/client/v1/client_states/{client}`, apoi timestamp-ul stării de consens la acea înălțime, și se încheie cu cod diferit de zero când se aplică o alertă sau o citire eșuează:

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

Pentru a găsi clientul unui canal, citiți-l din canal (aici `channel-0`, canalul de test Cosmos Hub), apoi rulați scriptul pe id-ul de client returnat:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels/channel-0/ports/transfer/client_state | jq -r '.identified_client_state.client_id'
./client-left.sh https://api-testnet.qore.host 07-tendermint-0
```

Ieșirea pe testnet-ul QoreChain, citită la 20 decembrie 2026, ora 22:40 UTC:

```text
07-tendermint-0
client=07-tendermint-0 trusting_period=1209600s last_update=2026-12-20T22:38:26.913417381Z left=1209455s (335h)
OK
```

Perioada de încredere a acestui client este de 14 zile (1.209.600 s), iar clientul fusese reîmprospătat cu două minute mai devreme. Rulați același script cu endpoint-ul REST al lanțului partener și id-ul clientului de pe partea partenerului pentru a acoperi cealaltă jumătate. Doar partea QoreChain a fost rulată pentru această pagină.

### Loguri {#logs}

`log_level = 'info'` în `[global]` este valoarea implicită. Cu pachetul systemd, logurile merg în journal:

```bash
journalctl -u qorel -f
```

O linie de log care începe cu `post-quantum sign bytes` apare când QORel citește versiunea octeților de semnat din lanț și aceasta se schimbă. Avertismentele despre răspunsuri `429` de la un endpoint înseamnă că endpoint-ul limitează rata; QORel reîncearcă.

### Endpoint REST {#rest}

Serverul REST opțional (`[rest]` în configurație, portul 3000 în exemplu, dezactivat implicit) expune starea relayer-ului pentru inspecție. Lăsați-l legat la `127.0.0.1`.

### Verificări manuale {#by-hand}

```bash
qorel health-check
qorel keys pqc-status --chain qorechain-diana
qorel query packet pending --chain qorechain-diana --port transfer --channel channel-0
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
```

## Cum se accesează {#how-to-access}

- Telemetria și REST sunt locale gazdei relayer-ului; ambele sunt în afara rețelei publice, cu excepția cazului în care le expuneți.
- Comenzile `qorel` citesc același fișier de configurare ca relayer-ul.
- Endpoint-ul REST public pentru testnet-ul QoreChain (`https://api-testnet.qore.host`) arată starea canalelor și a urmelor de token; vezi [Conectarea la Testnet](/getting-started/connecting-to-testnet).

## Unde este publicat {#where-published}

Monitorizarea face parte din binarul `qorel`; nu există nimic separat de instalat. Sursa și ghidul de telemetrie Hermes: [qorechain/QORel](https://github.com/qorechain/QORel), [hermes.informal.systems](https://hermes.informal.systems).

## Limite și probleme cunoscute {#limits}

- **Fără dashboard găzduit.** QORel nu include dashboard-uri sau reguli de alertă; construiți-le pornind de la metricile de mai sus.
- **Numele metricilor sunt cele din Hermes.** QORel nu adaugă metrici post-cuantice în 0.1.0; folosiți `keys pqc-status` pentru acea stare.
- **Limitările de rată sunt normale pe endpoint-urile publice.** Configurați alerte pentru un backlog susținut, nu pentru avertismente `429` izolate.
- **Doar testnet.** Nimic din toate acestea nu a fost rulat pe un canal de mainnet.
