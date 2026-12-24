---
slug: /getting-started/connecting-to-testnet
title: Conectarea la rețeaua de test
sidebar_label: Conectarea la rețeaua de test
sidebar_position: 4
---

# Conectarea la rețeaua de test

Alăturați-vă rețelei de test active QoreChain Diana configurând nodul cu fișierul genesis, partenerii și setările de rețea corecte.

:::note
Această pagină acoperă rețeaua de test **`qorechain-diana`** (ID-ul EVM al chain-ului **9800**). Rețeaua principală (**`qorechain-vladi`**, ID-ul EVM al chain-ului **9801**; lansată prima dată pe 7 iunie 2026; primul bloc al lanțului curent pe 29 iunie 2026) rulează versiunea **v3.3.0** din 22 decembrie 2026 și are propria pagină dedicată **Conectarea la rețeaua principală**, cu genesis, parteneri și detalii de conectare separate. Rețeaua de test a primit-o prima: rulează **v3.3.0** din 8 decembrie 2026 (înălțimea 11,529,500), după v3.2.10 din 24 noiembrie (a rulat v3.2.9 din 20 noiembrie, v3.2.8 din 12 noiembrie, v3.2.7 din 6 noiembrie și v3.2.6 din 27 octombrie); manifestul său de lansare se află la [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json).
:::

## Puncte finale publice

Dacă aveți nevoie doar să **interogați rețeaua de test sau să difuzați tranzacții**, folosiți punctele finale publice:

| Serviciu | URL |
|---|---|
| RPC de consens | `https://rpc-testnet.qore.host` (WebSocket: `wss://rpc-testnet.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm-testnet.qore.host` (ID chain `9800`) |
| EVM WebSocket | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (compatibil Solana) | `https://svm-testnet.qore.host` |
| Explorator de blocuri | [explore.qore.network](https://explore.qore.network) (comutați pe Testnet) |

QOR pentru rețeaua de test este disponibil din [Faucetul din Dashboard](/dashboard/faucet), care poate trimite și [tokenurile de test Fest](/dashboard/faucet#fest-tokens) (fUSD, fETH, fBTC; fără valoare), valabile doar pe rețeaua de test.

Există un singur EVM JSON-RPC public pentru rețeaua de test. Pentru a verifica independent rezultatele, rulați propriul nod: vezi [întrebările frecvente](/appendix/faq#testnet-second-evm-rpc).

Gazdele publice sunt partajate și au limite (rata cererilor, dimensiuni SVM RPC, filtre EVM); `eth_call` și estimarea gazului merg prin gazda EVM JSON-RPC. Vezi [Limite pe punctele finale publice](/appendix/networks#public-limits).

---

## Instalare

Sursa canonică de adevăr pentru binarul curent al rețelei de test, genesis, parteneri și punctul de încredere pentru state-sync este **manifestul rețelei de test**, reîmprospătat în timp real la `https://download.qore.host/testnet/latest.json`. Are aceeași structură ca manifestul rețelei principale, deci pașii de instalare sunt aceiași — descărcați-l și folosiți valorile din el, în loc să fixați în cod o versiune sau o sumă de control:

```bash
curl -s https://download.qore.host/testnet/latest.json -o latest.json
jq -r '.version, .minCompatible, .upgradeHeight' latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib

qorechaind init my-node --chain-id qorechain-diana
```

Rețeaua de test primește upgrade-uri coordonate prin propuneri de guvernanță, așa că manifestul său conține un `upgradeHeight`, iar `minCompatible` este egal cu versiunea curentă. Un nod care se alătură acum are nevoie de versiunea din manifest, care este **v3.3.0** (înălțimea 11,529,500, propunerea accelerată de guvernanță 73 a testnet-ului, 8 decembrie 2026). Citit la 11 decembrie 2026, manifestul avea `version` 3.3.0, `minCompatible` 3.3.0 și `upgradeHeight` 11529500, iar binarul său era `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109,289,458 octeți, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Copiați întregul folder `lib/` al pachetului și citiți `version`, `minCompatible`, `upgradeHeight` și numele pachetului, dimensiunea și sha256 din manifest. Pe 29 noiembrie 2026 (v3.2.10) manifestul arăta `version` 3.2.10, `minCompatible` 3.2.10 și `upgradeHeight` 10654800, iar binarul său era `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111,890,694 octeți, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`). Pe 12 noiembrie 2026 (v3.2.8) manifestul arăta `version` 3.2.8, `minCompatible` 3.2.8 și `upgradeHeight` 9929500, iar binarul său era `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107,091,599 octeți, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Pentru referință, pe 7 noiembrie 2026 (v3.2.7) manifestul arăta `version` 3.2.7, `minCompatible` 3.2.7 și `upgradeHeight` 9594600, iar binarul său era `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 octeți, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Păstrați ceasul sistemului sincronizat prin NTP.

**Nod aflat încă pe v3.2.7.** Se oprește la înălțimea 9,929,500. Înlocuiți `qorechaind` și copiați întregul folder `lib/` din pachetul v3.2.8 (adaugă o bibliotecă lângă cele existente), apoi porniți-l din nou: starea se păstrează și nu este nevoie de resincronizare.

| Versiune | Înălțime pe testnet | Data aplicării |
| --- | --- | --- |
| v3.2.2 | 6.905.034 | 2 octombrie 2026 |
| v3.2.3 | 8.003.746 | 15 octombrie 2026 |
| v3.2.4 | 8.337.253 | 19 octombrie 2026 |
| v3.2.5 | 8.890.800 | 26 octombrie 2026 |
| v3.2.6 | 8.970.638 | 27 octombrie 2026 (16:58 UTC) |
| v3.2.7 | 9,594,600 | 6 noiembrie 2026 (în jur de 15:00 UTC) |
| v3.2.8 | 9,929,500 | 12 noiembrie 2026 (în jur de 03:35 UTC) |
| v3.2.9 | 10,424,000 | 20 noiembrie 2026 (în jur de 08:58 UTC) |
| v3.2.10 | 10,654,800 | 24 noiembrie 2026 (în jurul orei 07:32 UTC) |
| v3.3.0 | 11,529,500 | 8 decembrie 2026 (în jurul 22:33 UTC) |

Rețeaua de test primește fiecare versiune înaintea mainnet-ului. Rețeaua principală a aplicat v3.2.4 la înălțimea 3.742.566, pe 23 octombrie 2026, v3.2.5 la înălțimea 3.906.833, pe 29 octombrie 2026 (propunerea de guvernanță 14), v3.2.6 la înălțimea 4.020.000, pe 4 noiembrie 2026 (propunerea de guvernanță 15), v3.2.7 la înălțimea 4.164.600, pe 12 noiembrie 2026 (propunerea de guvernanță 16), v3.2.8 la înălțimea 4.273.000, pe 18 noiembrie 2026 (propunerea de guvernanță 17), v3.2.9 la înălțimea 4.420.000, pe 26 noiembrie 2026 (propunerea de guvernanță 18), v3.2.10 la înălțimea 4.653.500, pe 9 decembrie 2026 (propunerea de guvernanță 21) și v3.3.0 la înălțimea 4.881.500, pe 22 decembrie 2026 (propunerea de guvernanță 22). Testnet-ul a primit v3.3.0 primul, pe 8 decembrie 2026. De la blocul 11,572,700 (9 decembrie 2026), un validator de testnet trebuie să semneze cu ML-DSA-65 alături de Ed25519; validatorii de mainnet trebuie să facă la fel de la blocul 4,924,700 (24 decembrie 2026). Manifestele sunt separate, așa că nu copiați niciodată un binar de pe o rețea pe cealaltă (adăugirile sunt listate în [Istoric versiuni](/appendix/version-history#v330)).

---

## Descărcarea fișierului genesis

Înlocuiți fișierul genesis local cu fișierul genesis oficial al rețelei de test, folosind URL-ul și SHA-256 din manifestul descărcat mai sus:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

Același fișier este servit în timp real și de chain-ul însuși:

```bash
curl -s https://rpc-testnet.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

Acest fișier definește starea inițială a rețelei de test Diana, inclusiv setul de validatori, alocările de token-uri și parametrii modulelor.

:::note Rețeaua de test se actualizează pe loc
Diana rulează continuu din 1 iulie 2026 și este actualizată prin propuneri de guvernanță, la fel ca rețeaua principală. Rețeaua de test este o rețea de staging și poate fi resetată fără preaviz: dacă nodul dumneavoastră nu se mai sincronizează, verificați manifestul și anunțurile de pe Discord, apoi descărcați din nou fișierul genesis și porniți dintr-un director de date nou. Sentry-ul public păstrează doar blocurile recente, așa că un nod nou ar trebui să folosească state-sync (mai jos) în loc să reia blocurile de la genesis.
:::

---

## Configurarea partenerilor

Citiți listele curente de parteneri și seed-uri din manifest, în loc să fixați în cod ID-uri de noduri și gazde:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Deschideți `~/.qorechaind/config/config.toml` și setați câmpurile `persistent_peers` (și `seeds`) la aceste valori:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Setați, de asemenea, pragul minim de comisioane în `~/.qorechaind/config/app.toml` (rețeaua de test folosește același preț minim de gas de **0.1uqor** ca rețeaua principală):

```toml
minimum-gas-prices = "0.1uqor"
```

### Setări recomandate

Un nod complet nu alege timpul de bloc — validatorii o fac (rețeaua de test produce în prezent un bloc aproximativ la fiecare 1,5 secunde). Lăsați timeout-urile de consens la valorile implicite, cu excepția cazului în care operați un validator și v-au fost date valori de către grupul de validatori. O setare utilă de mempool pentru un nod RPC public, în `config.toml`:

```toml
[mempool]
size = 5000
```

---

## Bootstrap rapid (State Sync)

Câmpul `stateSync` din manifest conține o pereche înălțime/hash de încredere, reîmprospătată periodic:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

Setați secțiunea `[statesync]` din `config.toml` cu aceste valori și cu `rpcServers` din manifest. Vedeți [Rularea unui nod](/developer-guide/running-a-node) pentru fluxul complet.

### Setați `trust_pq_hash` {#trust-pq-hash}

Pe testnet, state sync are nevoie și de `trust_pq_hash` în `[statesync]`: fără el, un nod nou refuză să pornească. Manifestul nu conține această valoare, iar scriptul public de alăturare nu o setează, așa că adăugați-o manual. Înălțimea de încredere trebuie să fie 11,572,700 sau ulterioară. Valoarea este formată din ultimii 32 de octeți ai `keys.binding` (base64 a 64 de octeți) din ruta `pq_commit` la înălțimea dumneavoastră de încredere, scriși ca 64 de caractere hexazecimale:

```bash
curl -s "https://rpc-testnet.qore.host/pq_commit?height=${TRUST_HEIGHT}" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<the 64 hex characters>"
```

Ruta și forma răspunsului său au fost citite de la endpoint-ul live la 11 decembrie 2026. Pentru această pagină nu a fost pornit un nod cu această valoare.

---

## Pornirea nodului

Lansați nodul pentru a începe sincronizarea cu rețeaua:

```bash
./qorechaind start
```

Nodul se conectează la parteneri și începe să descarce blocuri (de la genesis sau de la înălțimea de încredere dacă folosiți state-sync). Timpul inițial de sincronizare depinde de înălțimea curentă a chain-ului și de viteza rețelei dumneavoastră.

---

## Verificarea stării de sincronizare

Verificați dacă nodul dumneavoastră ajunge din urmă cel mai recent bloc:

```bash
curl localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — Nodul încă se sincronizează. Așteptați să ajungă din urmă.
* `false` — Nodul este complet sincronizat și procesează blocuri noi.

Puteți verifica, de asemenea, cea mai recentă înălțime de bloc:

```bash
curl localhost:26657/status | jq '.result.sync_info.latest_block_height'
```

---

## Monitorizare

QoreChain expune mai multe puncte finale pentru monitorizarea stării și performanței nodului.

### Metrici Prometheus

Metricile brute sunt disponibile la:

```
http://localhost:26660/metrics
```

Aceste metrici pot fi colectate de orice colector compatibil cu Prometheus.

### Tablouri de bord Grafana

Dacă rulați prin Docker Compose, Grafana este disponibilă la:

```
http://localhost:3001
```

La prima autentificare, setați-vă propriile credențiale atunci când vi se solicită — nu lăsați valorile implicite. Tablourile de bord preconfigurate afișează producția de blocuri, debitul tranzacțiilor, conexiunile între parteneri și utilizarea resurselor.

### Verificarea stării prin REST

API-ul REST oferă un punct final rapid de stare:

```
http://localhost:1317
```

---

## Referință porturi

| Port    | Protocol  | Descriere                                          |
| ------- | --------- | -------------------------------------------------- |
| `26657` | TCP       | RPC — interogarea și difuzarea tranzacțiilor       |
| `26656` | TCP       | P2P — comunicarea de rețea de la nod la nod        |
| `1317`  | HTTP      | API REST — interogarea stării chain-ului prin HTTP |
| `9090`  | gRPC      | API gRPC — acces programatic la chain              |
| `8545`  | HTTP      | EVM JSON-RPC — RPC compatibil cu Ethereum (ID chain `9800`) |
| `8546`  | WebSocket | EVM WebSocket — abonamente la evenimente EVM în timp real |
| `8899`  | HTTP      | SVM RPC: RPC compatibil cu Solana (lane-ul de tranzacții SVM este deschis pe testnet; vezi [SVM pe testnet](/developer-guide/svm-testnet-v329)) |
| `26660` | HTTP      | Punctul final pentru metrici Prometheus            |

---

## Pașii următori

* [Configurarea portofelului](/getting-started/wallet-setup) — Configurați un portofel pentru rețeaua de test
* [Prima dumneavoastră tranzacție](/getting-started/first-transaction) — Trimiteți primul transfer QOR
