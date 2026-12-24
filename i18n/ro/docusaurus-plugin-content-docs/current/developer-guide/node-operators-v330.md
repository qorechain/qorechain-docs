---
slug: /developer-guide/node-operators-v330
title: "Operarea unui nod pe v3.3.0"
sidebar_label: Operatori de noduri v3.3.0
sidebar_position: 10
---

# Operarea unui nod pe v3.3.0

Versiunea **v3.3.0** schimbă ce face un operator de nod în cinci locuri: upgrade-ul în sine (un binar nou și un folder `lib/` nou), un al doilea fișier de chei de validator pentru consensul post-cuantic, un handshake p2p hibrid post-cuantic, o rădăcină de încredere post-cuantică pentru state sync și o limită pentru răspunsurile foarte mari la `tx_search` și `block_search`. Această pagină listează pașii în ordine și greșelile de evitat.

**Unde rulează.** Testnet-ul `qorechain-diana` rulează v3.3.0 din 8 decembrie 2026 (înălțimea 11,529,500). Pe mainnet `qorechain-vladi`, v3.3.0 a fost aplicată la înălțimea **4,881,500** (marți 22 decembrie 2026, 09:50 UTC, propunerea de guvernanță 22; v3.2.10 a rulat acolo din 9 decembrie la înălțimea 4,653,500, propunerea 21). Nu se schimbă niciun sold, nicio adresă, niciun denom (`uqor`, 6 zecimale) și niciun chain id, iar nimic nu este migrat. Pentru întreaga versiune vezi [Upgrade la v3.3.0](/developer-guide/upgrade-v330). Pentru lista de verificare anterioară a nodurilor vezi [Operatori de noduri v3.2.8](/developer-guide/node-operators-v328).

## Pașii pe scurt {#steps}

| Când | Cine | Pas |
| --- | --- | --- |
| Înainte de înălțime | fiecare nod | Rămâneți pe versiunea anterioară (v3.2.10 pe mainnet). Descărcați pachetul v3.3.0, verificați sha256, despachetați-l într-un folder de staging, rulați acolo `check-libs`. |
| Înainte de înălțime | validatori | Faceți o copie de rezervă a `config/priv_validator_key.json` și, după ce există, a `config/priv_validator_pq_key.json`. |
| Înainte de înălțime | exchange-uri, Docker, noduri noi | Decideți setarea state sync (`trust_pq_hash` sau `allow_classical_only`), vezi [state sync](#state-sync). |
| La înălțime | fiecare nod | Nodul se oprește cu `UPGRADE "v3.3.0" NEEDED`. Înlocuiți `qorechaind` și tot folderul `lib/`, reporniți. |
| La înălțime | utilizatori cosmovisor | Puneți binarul și `lib/` în folderul de upgrade `v3.3.0` înainte de înălțime; trecerea este automată. |
| După, în aceeași zi | fiecare nod | `qorechaind check-libs` afișează `NATIVE_LIBS_OK`; nodul produce sau urmărește blocuri; adăugați `allow_classical_peers` în `config.toml`. |
| După | validatori | `tx pqc register-consensus-key --from <operator>`, apoi urmăriți `query pqc consensus-status` până când `missing` este gol. |
| După, când flota este pe v3.3.0 | validatori, apoi sentry-uri | Setați `allow_classical_peers = false` în ordinea din [p2p hibrid](#hybrid-p2p). |
| Oricând | explorere, exchange-uri, indexatori | Interogați `tx_search` cu un interval de înălțimi, vezi [căutare RPC](#rpc-search). |

## 1. Actualizați binarul {#upgrade}

**Rămâneți pe versiunea anterioară până la oprire.** Versiunea este un upgrade coordonat prin guvernanță. Upgrade-ul este aplicat la înălțimea planului de binarul care rulează acolo, așa că un nod păstrează în funcțiune vechea versiune până atunci. Pe mainnet, la înălțimea 4,881,500, un nod rămas pe v3.2.10 s-a oprit cu mesajul `UPGRADE "v3.3.0" NEEDED`. Acesta este comportamentul intenționat. În timpul trecerii există o scurtă pauză fără blocuri, iar endpoint-urile RPC, REST, EVM și SVM se blochează sau răspund cu erori. Serviciile care citesc de la nodul dumneavoastră trebuie să treacă peste.

### Descărcați și verificați {#download}

| Pachet | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

Manifestul [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) numește pachetul amd64 și sha256 al lui (`binary.url`, `binary.sha256`), înălțimea upgrade-ului (`upgradeHeight`) și `minCompatible`. Citit la 22 decembrie 2026: `version` din manifest este `3.3.0`, `upgradeType` `height`, `upgradeHeight` 4,881,500 și `minCompatible` `3.2.10`, iar pachetul are 109,615,585 de octeți. Manifestul listează doar pachetul amd64; sha256 arm64 de mai sus este cel publicat odată cu versiunea.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

Pachetul conține `qorechaind` și un folder `lib/` cu bibliotecile partajate `libqorepqc`, `libqoresvm` și `libwasmvmqore_v1` (folderul poate primi fișiere noi în versiunile următoare). Verificați copia din staging ca utilizatorul nodului, înainte de înălțime, fără a atinge nodul care rulează (adaptați calea la locul unde s-a despachetat arhiva):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### Înlocuire manuală {#manual}

După oprire, înlocuiți binarul **și tot folderul `lib/`**, apoi reporniți. Datele nodului rămân.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

Căile sunt un model: folosiți locațiile propriei instalări și aceeași setare de cale a bibliotecilor (`LD_LIBRARY_PATH` sau o intrare `ld.so.conf.d`) pe care o folosiți deja.

### Structura pentru cosmovisor {#cosmovisor}

Cu cosmovisor, creați înainte de înălțime folderul de upgrade numit după plan și puneți în el binarul și folderul de biblioteci, unul lângă altul, exact ca în pachet:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

Asigurați-vă că folderul `lib/` este găsit de procesul pe care îl pornește cosmovisor (aceeași setare de cale a bibliotecilor ca pentru versiunea curentă, îndreptată spre `lib/` al upgrade-ului). Rulați o dată `check-libs` din acel folder înainte de înălțime.

### După repornire {#after-restart}

1. `qorechaind check-libs` afișează `NATIVE_LIBS_OK`.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` întoarce înălțimea (`0` înseamnă că încă nu s-a aplicat).
3. `GET /status` pe RPC arată înălțimea crescând.

## 2. Validatori: fișierul de chei post-cuantice {#validator-key}

Din v3.3.0 un validator are un al doilea fișier de chei lângă cel clasic: `config/priv_validator_pq_key.json` (ML-DSA-65). Acesta semnează jumătatea post-cuantică a fiecărui vot de bloc după ce consensul post-cuantic este activ.

- **Faceți-i copie de rezervă ca la `priv_validator_key.json`**, în aceleași locuri, imediat ce există. După activare, un validator nu poate semna fără el.
- Un nod care are o cheie clasică, dar **nu are fișierul de chei post-cuantice, refuză să pornească.** Restaurați copia de rezervă.
- Doar dacă nu există copie de rezervă: porniți nodul **o singură dată, manual,** cu `--pqc-generate-new-key`, apoi înregistrați noua cheie (secțiunea următoare). Nu puneți niciodată acest flag într-o unitate de serviciu sau într-un fișier de mediu: este o acțiune unică, iar un nod care creează o cheie nouă la fiecare pornire ar semna cu o cheie necunoscută lanțului.
- O cheie pe care nodul a refuzat-o nu este niciodată ștearsă: este mutată în `config/priv_validator_pq_key.refused-*.json`, iar mesajul vă spune comanda `mv` care o pune la loc.
- Puteți crea fișierul și singuri: `qorechaind tx pqc gen-consensus-key` (refuză să suprascrie un fișier existent).
- Un semnatar la distanță prin tcp are nevoie de `priv_validator_signer_id` pe nod și de `--node-id` pe `qore-pq-signer`; este preferat un socket unix. Semnatarul la distanță vine cu nodul, în aceeași versiune.

## 3. Consens post-cuantic {#pq-consensus}

De la activare, fiecare bloc este semnat de două ori: cu cheia clasică a validatorului (commit-ul pe care îl văd partenerii, light client-urile și IBC, neschimbat) și cu cheia lui ML-DSA-65 (un al doilea commit purtat în bloc ca `pq_last_commit`).

### Înregistrați cheia de consens {#register-consensus-key}

Rulați acestea pe gazda validatorului, după upgrade. Contul operatorului trebuie să poată plăti comisionul.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

Dacă cheia operatorului se află pe altă mașină, construiți tranzacția pe gazda validatorului și semnați-o acolo unde este cheia:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

Ambele chei semnează o dovadă care leagă lanțul, contul operatorului și cheia exactă, astfel că o înregistrare nu poate fi copiată de altcineva. O înregistrare costă 100,000 de gaz pentru cele două verificări de dovadă. Un validator nou își înregistrează cheia **înainte** de `create-validator`. `--pqc-key` numește propria cheie post-cuantică a contului operatorului (făcută cu `tx pqc gen-key`); nu este cheia de consens a validatorului. Rulați `qorechaind tx pqc cosign --help` pentru toate flag-urile.

### Urmăriți starea {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

Aceleași date prin REST: `GET /qorechain/pqc/v1/consensus_status` și `GET /qorechain/pqc/v1/consensus_key/<cons-address>` (hex de 20 de octeți sau adresă valcons). Starea arată parametrii (`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), starea (`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power` și o listă `missing` cu validatorii bonded fără cheie. Activarea cere ca `covered_power` să fie egal cu `bonded_power`.

Exemplu real, testnet, citit la 20 decembrie 2026:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

În acea zi, blocul de testnet de la înălțimea 12,210,257 purta un `pq_last_commit` cu 4 semnături lângă cele 4 ale `last_commit` clasic (`GET /block` pe RPC), iar `GET /pq_commit?height=<h>` a întors `required: true` cu `pq_enable_height` 11,572,700 și un `missing_pq_signatures` gol. `key_change_min_blocks` arată acolo `0`, ceea ce înseamnă implicitul de 17,280 de blocuri.

### Regula de activare {#activation-rule}

- Activarea vine cel mai devreme la **43,200 de blocuri după înălțimea planului de upgrade** (aproximativ 2.4 zile) și **doar când 100% din puterea bonded are chei înregistrate.** Până atunci lanțul funcționează ca înainte, iar motorul loghează validatorii lipsă.
- O activare refuzată rămâne în așteptare și se încheie la primul bloc al cărui set de chei acoperă validatorii. Guvernanța poate muta `activation_height`.
- **După activare**, un validator bonded fără cheie este jailed la sfârșitul unui bloc (motivul evenimentului `in_set`), iar crearea sau unjail-ul unui validator cere o cheie. Lanțul se oprește doar dacă validatorii care dețin mai mult de o treime din putere nu pot semna în același timp.
- **Schimbarea unei chei:** un validator bonded își poate schimba cheia post-cuantică cel mult o dată la `key_change_min_blocks` (17,280 de blocuri, aproximativ o zi; guvernanța o poate reduce). **O cheie înlocuită nu mai poate fi niciodată înregistrată.** O rotație merge întotdeauna la o cheie nouă, iar o copie de rezervă mai veche a cheii înlocuite este inutilă după aceea. Creați următoarea cheie cu `gen-consensus-key --next` și înregistrați-o cu `register-consensus-key --next`; nodul trece singur la ea la două blocuri după înregistrare.
- După activare, dovezile de atac asupra light client-ului sunt refuzate, deci un atac asupra light client-ului nu mai poate fi raportat on-chain. Semnarea dublă este pedepsită în continuare prin dovada de vot duplicat, cu ambele voturi verificate post-cuantic.

Notă mainnet: consensul post-cuantic este activ. Înălțimea de activare este 4,924,700, iar [blocul 4,924,701](https://rpc.qore.host/block?height=4924701) (24 decembrie 2026, 19:38:13 UTC) este primul bloc care poartă `pq_last_commit`. De la blocul 4,924,700, fiecare vot de validator trebuie să poarte o semnătură Ed25519 validă și o semnătură ML-DSA-65 validă, voturile doar clasice sunt refuzate, iar un bloc are nevoie de semnături post-cuantice de la mai mult de două treimi din puterea de vot. În primele 216 blocuri, toți cei 8 validatori au semnat fiecare bloc cu ambele chei. Citește starea curentă la [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status). Notă testnet: este activ și pe testnet (vezi starea de mai sus).

## 4. P2P hibrid {#hybrid-p2p}

Două noduri v3.3.0 își deschid conexiunea criptată cu un schimb hibrid (X25519 plus ML-KEM-768). Un nod v3.3.0 și un nod mai vechi se conectează cu handshake-ul clasic cât timp `allow_classical_peers` este true, așa că un nod care pornește mai devreme sau mai târziu nu este tăiat, iar un nod poate face block sync dintr-un snapshot vechi cu v3.2.10 până la înălțimea planului.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- **Un `config.toml` scris de o versiune anterioară nu are linia `allow_classical_peers`.** Se aplică atunci implicitul (true). Adăugați linia sub `[p2p]` ca să o controlați.
- `pq_peer_pins` listează perechi `node_id:fingerprint`. Un peer fixat este întotdeauna hibrid și autentificat prin cheia lui post-cuantică de nod. Fiecare nod își loghează amprenta la pornire și o păstrează în `config/node_pq_key.json`. Fixați fiecare validator la sentry-urile lui și fiecare sentry la validatorul lui și la celelalte sentry-uri, și păstrați `pex = false` pe validatori.
- Protecție la downgrade: o ofertă hibridă eliminată este refuzată (`post-quantum handshake downgrade detected`). Aceasta ține împotriva unui atacator clasic. Împotriva unui atacator care poate sparge schimbul clasic, protejează doar `pq_peer_pins` sau `allow_classical_peers = false`. Nodurile RPC publice și de arhivă lăsate pe `true` rămân deschise unui downgrade.
- Setarea este la nivel de proces. Cu `false`, este refuzat și un semnatar tcp la distanță terț fără schimbul hibrid; `qore-pq-signer` prin tcp este doar hibrid.

### Ordinea sigură {#p2p-order}

1. Actualizați fiecare nod și lăsați flota să se așeze pe v3.3.0.
2. Urmăriți gauge-ul Prometheus pentru peer-i clasici (numele lui se termină în `p2p_classical_peers`) și linia de log `Peer connected with the classical handshake`.
3. **Mai întâi validatorii, și doar când** acel gauge este **0** pe validator **și** fiecare dintre sentry-urile lui rulează v3.3.0. Un validator cu `pex = false` ale cărui sentry-uri sunt încă clasice rămâne fără peer-i, ratează blocuri și poate fi jailed pentru indisponibilitate.
4. Setați `allow_classical_peers = false` pe validator și reporniți-l.
5. **Sentry-urile la urmă,** după ce validatorii din spatele lor sunt gata.
6. Nodurile RPC publice și de arhivă pot rămâne pe `true`, ca nodurile întârziate să se poată sincroniza până la înălțimea planului.

**Rollback:** setați `true` și reporniți.

## 5. State sync {#state-sync}

Un nod nou care se alătură prin state sync are nevoie de o rădăcină de încredere post-cuantică, pentru că light client-ul clasic singur nu poate verifica un commit post-cuantic. În `config.toml`:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- **`trust_pq_hash`:** a doua jumătate (64 de caractere hex) din `keys.binding` în răspunsul la `GET /pq_commit?height=<trust_height>`, citită de la două noduri în care aveți încredere, ca `trust_hash`. Folosiți un `trust_height` la sau după înălțimea de activare (mainnet 4,924,700, testnet 11,572,700).
- **`allow_classical_only = true`:** doar cât timp rețeaua nu a programat niciodată consensul post-cuantic. Un snapshot al unui lanț unde acesta este activ este refuzat cu această setare.
- Fără niciuna dintre setări, un nod cu state sync activat nu pornește. Setarea ambelor este refuzată într-un fișier editat manual.
- Docker: `docker-compose.node.yml` transmite `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY` și `TRUST_PERIOD` (implicit `168h0m0s`) către `join-network.sh`. Când sunt setate și `TRUST_PQ_HASH`, și `ALLOW_CLASSICAL_ONLY`, câștigă rădăcina post-cuantică. Vezi [ghidul pentru exchange-uri](/developer-guide/exchange-integration#v330-node-settings).

## 6. Limite de căutare RPC {#rpc-search}

`tx_search` și `block_search` refuză acum o interogare care se potrivește cu mai mult de `max_search_matches` tranzacții sau blocuri, înainte să citească vreuna. Implicitul este **100,000** (`config.toml`, `[rpc]`; un `config.toml` scris de o versiune anterioară păstrează și el acest implicit). `0` elimină limita. Refuzul pe testnet, citit la 20 decembrie 2026:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

Interogați în schimb pe interval de înălțimi. Este de aproximativ 15 ori mai ieftin decât o interogare fără interval care se potrivește cu 100,000 de rezultate:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

Textul interogării este `tx.height >= A AND tx.height <= B`, opțional cu `AND message.sender='<address>'` sau alt filtru de eveniment. O interogare de istoric de cont (un hot wallet) care se potrivește cu mai puțin de 100,000 de tranzacții continuă să funcționeze fără interval. Pe `block_search`, folosiți `block.height >= A AND block.height <= B`; un interval îngust a întors blocuri pe testnet. Un `block_search` larg, precum `block.height>1`, nu a răspuns în 60 de secunde pe nodul public de testnet; nu vă bazați pe interogări largi la `block_search`.

Alte setări ale nodului:

| Setare | Unde | Implicit | Înțeles |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | Potrivirile peste această valoare sunt refuzate. 0 o elimină. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | Căutările următoare așteaptă un loc. 0 o elimină. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | Numărul de căutări de tranzacții REST/gRPC simultane; celelalte așteaptă până la `tx-search-wait-timeout` (implicit 5 s), apoi primesc `ResourceExhausted` și pot reîncerca. O valoare de 0 sau mai mică înseamnă implicitul. |

Funcțiile de căutare publicate de SDK-uri acceptă un interval de înălțimi ca două condiții suplimentare în interogarea de evenimente: `tx.height>=A` și `tx.height<=B`.

## Greșeli pe care le vedem (FAQ) {#faq}

**Nodul repornește în buclă cu un mesaj despre o bibliotecă lipsă sau o versiune greșită a bibliotecii.** Ați înlocuit `qorechaind`, dar ați lăsat vechiul folder `lib/`. Înlocuiți ambele: tot folderul, nu fișiere singure, apoi rulați `qorechaind check-libs`. Trebuie să afișeze `NATIVE_LIBS_OK`.

**Validatorul refuză să pornească și vorbește despre `priv_validator_pq_key.json`.** Nodul are o cheie clasică, dar nu are fișierul de chei post-cuantice. Restaurați `config/priv_validator_pq_key.json` din copia de rezervă. Doar dacă nu aveți copie de rezervă, porniți o dată manual cu `--pqc-generate-new-key` și apoi rulați `register-consensus-key`. Până când cheia este înregistrată și activă, validatorul nu poate semna voturi post-cuantice.

**Am înregistrat o cheie nouă și acum cea veche este refuzată.** O cheie înlocuită nu mai poate fi niciodată înregistrată, iar o cheie se poate schimba doar o dată la `key_change_min_blocks`. Păstrați copia de rezervă a cheii care este înregistrată acum, nu a uneia mai vechi.

**Upgrade-ul pare blocat la înălțime.** Aceasta este oprirea. Un nod v3.2.10 se oprește cu `UPGRADE "v3.3.0" NEEDED` până când înlocuiți binarul și `lib/`. Un nod care rămâne pe v3.2.10 după înălțime nu este pe lanț.

**Validatorul meu și-a pierdut toți peer-ii după ce am setat `allow_classical_peers = false`.** Un sentry era încă pe v3.2.10 sau pe peer-i clasici, iar validatorul (cu `pex = false`) nu avea altă rută. Puneți valoarea înapoi pe `true`, reporniți, actualizați sentry-urile, verificați gauge-ul de peer-i clasici, apoi încercați din nou. Ordine: mai întâi validatorii, când sentry-urile lor rulează v3.3.0, apoi sentry-urile.

**Am setat setarea, dar nu s-a schimbat nimic.** Un `config.toml` mai vechi nu are linia `allow_classical_peers`. Adăugați-o sub `[p2p]`.

**Un nod nou refuză să pornească cu state sync activat.** Nu este setat nici `trust_pq_hash`, nici `allow_classical_only = true`. Vezi [state sync](#state-sync).

**`tx_search` întoarce „more than 100000 transactions".** Adăugați `tx.height >= A AND tx.height <= B` la interogare sau măriți `max_search_matches` pe un nod pe care îl rulați dumneavoastră.

**Validatorul a fost jailed după activare.** Un validator bonded fără o cheie de consens înregistrată este jailed odată ce consensul post-cuantic este activ. Înregistrați cheia, apoi faceți unjail (`tx slashing unjail`; și unjail-ul cere o cheie).

## Limite {#limits}

- Consensul post-cuantic privește semnăturile de bloc ale validatorilor. Commit-ul clasic pe care îl văd clienții ușori și IBC este neschimbat, iar aceasta nu face post-cuantice conexiunile IBC, punțile, relayerii sau conexiunile partenerilor.
- P2P-ul hibrid protejează împotriva unui atac de tip înregistrare și decriptare ulterioară a conexiunii. Nu autentifică un peer nefixat dincolo de node id-ul lui.
- Această pagină nu acoperă funcționalitățile incluse în v3.3.0, dar deschise pe mainnet pas cu pas prin guvernanță (lane-ul compatibil Solana, bridge-ul QCB, Quantum Vault, IBC prin QORel, gazul în USDT și precompile-urile EVM suplimentare). Sunt active acum pe testnet. Nu schimbă nimic din pașii de mai sus.
- Netestat pentru această pagină: pachetul arm64 (suma de control luată din versiune, fișierul în sine nu a fost descărcat), un upgrade cosmovisor, `register-consensus-key` pe un validator în funcțiune și trimiterea tranzacțiilor cu cheia de consens (le trimit validatorii; ajutorul comenzilor a fost verificat pe build-ul de release v3.3.0).
