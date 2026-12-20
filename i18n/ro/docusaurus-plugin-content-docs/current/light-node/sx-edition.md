---
slug: /light-node/sx-edition
title: Ediția SX (Daemon Server)
sidebar_label: Ediția SX
sidebar_position: 2
---

# Ediția SX — Daemon Server

Ediția **SX (Server eXperience)** este light node-ul headless: un daemon plus un CLI complet de administrare, construit pentru servere și automatizare. Binarul este `lightnode-sx`. Versiunile light node-ului au o linie proprie, separată de versiunea lanțului: canalele ambelor rețele poartă versiunea **3.1.14** (13 noiembrie 2026). Această pagină indică unde o funcție necesită 3.1.11 sau o versiune ulterioară.

## Instalare {#install}

Binarele precompilate sunt calea cea mai simplă. Clientul light node este un singur binar static de aproximativ 13 MB, fără biblioteci native de instalat: există build-uri pentru Linux (amd64, arm64), macOS (Intel, Apple Silicon) și Windows (amd64, arm64) pentru ambele ediții, în total 12 binare per release. Nodul își semnează singur tranzacțiile, așa că nu este nevoie de nimic altceva (în special, de niciun `qorechaind`) pentru a înregistra și rula un nod.

**Verifică suma de control (checksum) înainte de a-l rula.** Manifestul de release de la `https://download.qore.host/<net>/lightnode/latest.json` conține un `sha256` pentru fiecare binar, un `checksums.url` care indică un fișier `SHA256SUMS` pentru întregul release și `checksums.sha256` al acelui fișier. Verifică ceea ce ai descărcat: este diferența dintre a rula binarul care a fost construit și a rula orice a ajuns la acel URL. Ia versiunea din manifest, iar binarul și `SHA256SUMS` al lui din aceeași cale versionată:

```bash
NET=mainnet            # or testnet
V=$(curl -fsS https://download.qore.host/$NET/lightnode/latest.json | jq -r .version)   # 3.1.14 on both networks today
F=lightnode-sx-linux-amd64   # see the artifact list in latest.json
curl -fsSLO https://download.qore.host/$NET/lightnode/v$V/$F
curl -fsSLO https://download.qore.host/$NET/lightnode/v$V/SHA256SUMS
grep " $F\$" SHA256SUMS | sha256sum -c -    # macOS: shasum -a 256 -c -
chmod +x $F
```

Folosește `SHA256SUMS` versionat (`.../v$V/SHA256SUMS`) împreună cu binarul versionat. `.../lightnode/SHA256SUMS` neversionat aparține manifestului și poate rămâne în urmă câteva ore după un release nou, așa că un binar versionat verificat cu el poate eșua.

Pe Windows, compară rezultatul `certutil -hashfile lightnode-sx-<platform>.exe SHA256` cu valoarea din manifest. Ambele manifeste acceptă 3.1.9 și versiunile ulterioare (`minCompatible: 3.1.9`). Sursa este publică la `github.com/qorechain/qorechain-lightnode` (Apache 2.0). Un build Android este atașat release-ului GitHub ca previzualizare; nu se înregistrează și nu câștigă recompense.

De asemenea, poți construi binarul din sursă sau îl poți rula cu Docker.

### Construire din sursă

Light node-ul necesită **Go 1.26.1**. Criptografia sa post-cuantică este o implementare pur Go (fără CGO, fără bibliotecă nativă), astfel încât compilarea încrucișată pentru oricare dintre cele șase platforme suportate funcționează la fel ca pentru orice alt binar Go:

```bash
go build -o build/lightnode-sx ./cmd/lightnode-sx/
```

Construiește din tag-ul de release pe care îl indică manifestul (`git checkout v3.1.14` astăzi). Aceasta produce `build/lightnode-sx`. Rulează-l direct sau copiază-l în `PATH`. Înainte de înregistrare, verifică rapid stiva de semnare post-cuantică cu [`selftest`](#verify-the-pqc-stack-selftest).

### Docker {#docker}

Imaginile publicate sunt publice și pot fi descărcate anonim: `ghcr.io/qorechain/qorechain-lightnode-sx` și `ghcr.io/qorechain/qorechain-lightnode-ux`, fiecare cu tag-urile `latest` și `v<version>` (de exemplu `v3.1.14`). Fișierul `docker-compose.yml` din ramura `main` a depozitului sursă le folosește și revine la construirea din sursă (`Dockerfile.sx`, `Dockerfile.ux`) când registrul nu este accesibil. Pentru a fixa un release, schimbă tag-ul `image:` din fișierul compose; pentru a construi în schimb dintr-un tag de release, rulează `git checkout v<version>` și apoi `docker compose build`. Cheile, configurația și volumul de date se păstrează când actualizezi.

```bash
git clone https://github.com/qorechain/qorechain-lightnode
cd qorechain-lightnode

export QORE_LIGHTNODE_KEYRING_PASSPHRASE='...'      # node keyring (node key + operator key)
export QORECHAIN_RPC_ADDR=https://rpc.qore.host     # testnet: https://rpc-testnet.qore.host

docker compose pull                    # fetches the released image

# Once: the same setup as outside Docker, written into the data volume.
docker compose run --rm lightnode-sx onboard
docker compose run --rm lightnode-sx keys add-operator --recover
docker compose run --rm lightnode-sx register --delegate-to qorvaloper1...

docker compose up -d lightnode-sx
docker compose run --rm lightnode-sx status
```

Păstrează `QORECHAIN_RPC_ADDR` exportat la fiecare comandă `docker compose`: suprascrie `rpc_addr` din configurație. Din 3.1.10, fișierul compose îl setează implicit la RPC-ul de mainnet `https://rpc.qore.host`, așa că un nod de testnet trebuie să exporte `https://rpc-testnet.qore.host`, altfel va urma mainnet-ul. Containerul SX persistă datele, inclusiv keyring-ul, într-un volum numit, montat la `/root/.qorechain-lightnode`.

Nodul semnează nativ în interiorul containerului, deci nu este nevoie de nimic altceva. Imaginea SX conține în continuare un `qorechaind` publicat oficial (v3.2.0, doar linux/amd64, verificat față de un digest fixat) pentru [alternativa `qorechaind`](/light-node/registration-and-licensing#pqc-cosigned-heartbeat-pipeline): `docker-compose.yml` montează `~/.qorechaind` (sau `QORECHAIND_HOME`) la `/root/.qorechaind` și transmite `QORE_LIGHTNODE_QORECHAIND_PASSPHRASE` pentru această cale. Un nod a cărui cheie de operator se află în propriul keyring nu folosește niciuna dintre ele.

## Actualizare {#updating}

- **Light node 3.1.11 și ulterior, în afara Docker.** La fiecare 6 ore nodul citește `https://download.qore.host/<net>/lightnode/latest.json` pentru propria rețea (mainnet pentru `qorechain-vladi`, testnet pentru `qorechain-diana`, nimic pentru alte lanțuri). Manifestul este doar un indiciu. Nodul instalează un release doar dacă toate acestea sunt adevărate:
  1. `v<version>/SHA256SUMS.sig` este o semnătură Ed25519 validă, făcută cu cheia de release inclusă în binar, peste rețea, versiune și conținutul `SHA256SUMS`;
  2. binarul, descărcat din calea versionată proprie a canalului (URL-urile din manifest nu sunt urmate), corespunde sumei sale de control semnate;
  3. noul binar rulează și raportează exact `v<version>`.

  Apoi păstrează binarul anterior ca `<name>.old` și repornește pe loc: același proces pe Linux și macOS (astfel încât un serviciu systemd rămâne activ), în timp ce pe Windows pornește noul binar și cel vechi se închide (setează serviciul să repornească la ieșire).
- **Setări.** `[update] mode = "auto"` (implicit, și pentru o configurație fără secțiune) anunță și instalează; `"notify"` doar anunță; `"off"` nu verifică. Manual: `lightnode-sx update --check`, apoi `lightnode-sx update`, apoi repornește nodul.
- **Cum vezi un anunț.** Nodul jurnalizează un release mai nou și îl servește în API-ul tabloului de bord local la `GET /api/update` (câmpuri `network`, `mode`, `current`, `latest`, `min_compatible`, `notes`, `update_available`, `mandatory`, `can_install`, `blocked`, `last_check`, `last_error`); tabloul de bord UX afișează un banner.
- **Container sau folder fără drept de scriere.** Nodul doar anunță: actualizează tu imaginea sau fișierul.
- **Light node 3.1.11 și ulterior** instalează singure versiunile noi în 6 ore de la publicare (verificat pe nodul de test de pe testnet).
- **Light node 3.1.10 și anterioare** nu se actualizează singure. Instalează 3.1.14 manual o dată: descarcă binarul versionat din calea manifestului (vezi [Instalare](#install)), verifică-l, înlocuiește fișierul și repornește. După aceea nodul urmează canalul său.
- **Docker.** Un nod Docker este notificat despre un release nou (în jurnal și la `GET /api/update`), dar nu se înlocuiește niciodată singur; descărcarea este actualizarea: `docker compose pull && docker compose up -d` (păstrează `QORECHAIN_RPC_ADDR` exportat). Alternativa este construirea din noul tag sursă.

### Actualizarea la următorul release {#updating-next-release}

- Light node 3.1.11 și ulterior instalează singure următorul release în 6 ore de la publicare, dacă `[update] mode` nu este `notify` sau `off`. Docker: trageți imaginea nouă și recreați containerul (`docker compose pull && docker compose up -d`). Versiunile mai vechi: instalați o dată manual, ca mai sus.
- **Aplicațiile firewall** care întreabă pentru fiecare program (de exemplu Little Snitch pe un Mac) pot bloca conexiunile unui nod actualizat până când noua versiune este permisă. Jurnalul repetă atunci `context deadline exceeded`. Permiteți noua versiune și verificați jurnalul după fiecare actualizare.
- Ce schimbă următorul release este listat în [Prezentare generală](/light-node/overview#next-release).

## Configurare {#configure}

Light node-ul citește un fișier de configurare TOML. Implicit, caută `config.toml` în directorul home (`~/.qorechain-lightnode/config.toml`). În mod normal nu scrii acest fișier manual — [expertul `onboard`](#first-run-onboard) îl creează pentru tine — dar este util să înțelegi opțiunile.

Doi indicatori (flags) persistenți se aplică fiecărei comenzi:

- `--config <path>` — indică un fișier de configurare într-o locație nestandard.
- `--home <dir>` — suprascrie directorul home folosit pentru date și chei (implicit `~/.qorechain-lightnode`).

Cele mai relevante opțiuni de configurare, la nivel de utilizare:

| Opțiune | Ce controlează |
| --- | --- |
| `chain_id` | Identificatorul rețelei (`qorechain-vladi` pe mainnet, `qorechain-diana` pe testnet). `onboard` îl citește de la endpoint-ul RPC; dacă endpoint-ul nu a putut fi accesat în timpul `onboard`, rămâne valoarea implicită `qorechain-diana` și trebuie să îl setezi tu. Tranzacțiile sunt semnate pentru acest lanț. |
| `rpc_addr` | Endpoint-ul RPC al lanțului la care se conectează daemon-ul. Lasă-l gol pentru a rula în **modul local-only**. |
| `primary_addr` / `witness_addrs` | Endpoint-ul RPC primar și endpoint-urile martor (witness) față de care headerul raportat de acesta este verificat prin corroborare — vezi [De ce să rulezi un light node](/light-node/overview#why-run-a-light-node). Cel puțin un martor distinct și accesibil este ceea ce mută valoarea `assurance` (jurnalizată la nivel debug) din `trusted-single-source` în `corroborated-across-sources`. |
| `trust_period` / `max_clock_drift` | Acceptate pentru compatibilitate, dar nefolosite în prezent. Încrederea în header provine din corroborarea primar/martor descrisă mai sus. |
| `data_dir` | Unde stochează nodul baza de date și headerele. |
| `keyring_backend` / `key_name` | Backend-ul keyring-ului (`file`, `os` sau `test`, doar pentru devneturi locale) și numele cheii post-cuantice cu care semnează nodul. `onboard` setează `key_name` la cheia pe care o creează (`validator`); `keys add-operator` îl schimbă în `operator-pqc` când derivă sau recuperează cheia din cuvintele contului. Backend-ul `file` necesită `QORE_LIGHTNODE_KEYRING_PASSPHRASE` în mediu. |
| `operator_address` | Contul căruia îi aparține acest nod (`qor1...`); validat la încărcare. `keys add-operator` îl completează. Necesar pentru `register`, `status` și heartbeat-uri. Vezi [Portofelul operatorului](#operator-wallet). |
| `api_addr` | Endpoint-ul REST. `onboard` îl scrie în `config.toml` (mainnet `https://api.qore.host`, testnet `https://api-testnet.qore.host`). Când este gol, este dedus din `rpc_addr` (portul 26657 devine 1317; gazdele `rpc.` și `rpc-testnet.` devin `api.` și `api-testnet.`; de exemplu `https://rpc-testnet.qore.host` dă `https://api-testnet.qore.host`), deci este necesar doar pentru endpoint-uri care nu urmează niciuna dintre aceste convenții. Până la 3.1.12 exista doar maparea `rpc.` la `api.`, așa că un nod de testnet cu `api_addr` gol putea răspunde „404 page not found” la licență, register și status; setează `api_addr` manual pe acele versiuni sau actualizează. |
| `[heartbeat]` | Activ implicit (`enabled`). `interval_blocks` (potrivește-l cu `heartbeat_interval` al lanțului, 1000), `check_interval` (implicit `60s`) și `gas` (implicit `300000`, plafonul pentru limita de gaz a unui heartbeat; cu semnarea nativă, taxa este de 0,25 uqor per unitate de gas). Din 3.1.13 nodul setează limita de gaz a fiecărui heartbeat la cât a folosit heartbeat-ul anterior plus 25%, rotunjit în sus la 1.000 de gaz și niciodată peste `gas`; primul heartbeat după pornire și primul după un refuz din lipsă de gaz folosesc plafonul. Măsurat pe testnet: limită 216.000, folosit 165.774, taxă 54.000 uqor (0,054 QOR) per heartbeat în loc de 75.000 uqor. Contul operatorului trebuie să dețină QOR cheltuibili peste stake-ul de 1.000 QOR pentru a plăti aceste taxe. Folosite doar de alternativa `qorechaind`: `fees` (implicit `50000uqor`), `qorechaind_path` (gol înseamnă `qorechaind` din `PATH`), `qorechaind_home` (gol înseamnă `~/.qorechaind`), `keyring_backend` și `key_name` (cheia `qorechaind` care conține contul de operator; implicit `key_name` de la nivelul superior). |
| `[delegation]` | `auto_claim` (dezactivat implicit: revendică recompensele acumulate ale light node-ului în contul operatorului prin semnatar; nodul nu re-deleagă niciodată de pe server), intervalul de verificare, recompensa minimă de revendicat, `rebalance_enabled` (activ implicit) și `min_reputation` (doar avertismente; nodul nu mută niciodată stake). Din 3.1.11, `rebalance_enabled` activează avertismente pentru un validator delegat care este jailed sau nu se află în setul activ și pentru stake-ul bonded sub `min_delegated_stake` (1,000 QOR); `min_reputation` (implicit `0.5`) se aplică acolo unde rețeaua servește scoruri de reputație per validator, ceea ce fac ambele rețele de la lanțul v3.2.6. `validators` și `split_weights` sunt acceptate, dar nu sunt folosite în prezent. |
| `[update]` | `mode`: `auto` (implicit, și când secțiunea lipsește), `notify` (doar anunță) sau `off`. Light node 3.1.11 și ulterior. Vezi [Actualizare](#updating). |
| `[telemetry]` | Dacă telemetria este activată și intervalele de reîmprospătare pentru validatori, rețea, punte (bridge) și tokenomică. |
| `[dashboard]` | API-ul tabloului de bord local. Ediția UX îl servește întotdeauna; ediția SX doar cu `enabled = true`. `bind_addr` (implicit `127.0.0.1:8420`) și `token` (când este setat, fiecare rută `/api` și `/ws` necesită `Authorization: Bearer <token>`). Vezi [Ediția UX](/light-node/ux-edition). |
| `log_level` / `log_format` | Nivelul de detaliere al jurnalizării (`debug`, `info`, `warn`, `error`) și formatul (`text` sau `json`). Chei de nivel superior: pune-le înainte de primul `[table]`. |

### Variabile de mediu {#environment-variables}

| Variabilă | Folosită pentru |
| --- | --- |
| `QORE_LIGHTNODE_KEYRING_PASSPHRASE` | Parola keyring-ului nodului (`keyring_backend = "file"`), care conține cheia post-cuantică a nodului și cheia contului de operator. Obligatorie pentru fiecare comandă care deschide keyring-ul și pentru `start`; nodul refuză una goală. |
| `QORE_LIGHTNODE_QORECHAIND_PASSPHRASE` | Doar pentru alternativa `qorechaind`: parola keyring-ului `qorechaind` care conține cheia operatorului; transmisă către `qorechaind` pe stdin, niciodată pe o linie de comandă. |
| `QORECHAIN_RPC_ADDR` | Suprascrie `rpc_addr` (și `primary_addr` când era egal cu `rpc_addr`). Setată de `docker-compose.yml`. |

:::note Endpoint-urile martor sunt validate la pornire
Un martor aflat pe aceeași gazdă cu endpoint-ul primar este refuzat — un endpoint compromis pur și simplu s-ar confirma pe sine, deci nu corroborează nimic. Un martor `http://` necriptat pe o gazdă la distanță este de asemenea refuzat, deoarece un atacator care poate rescrie acea conexiune poate răspunde ca oricare martor deodată; `http://` pe loopback este acceptabil. Îndreaptă martorii către endpoint-uri RPC în care ai motive independente să ai încredere.
:::

Valorile implicite de delegare activează alertele de stake și lasă `auto_claim` dezactivat; vezi [Recompense și Monitorizare](/light-node/rewards-and-monitoring) pentru ce anume fac acestea.

## Prima rulare: `onboard` {#first-run-onboard}

La prima lansare, `start` se va opri și te va îndruma spre expertul de onboarding dacă nu există încă niciun fișier de configurare. Setează mai întâi parola keyring-ului — `onboard` refuză să pornească fără ea, astfel încât nu generează niciodată o cheie pe care nu o poate stoca — apoi rulează expertul:

```bash
export QORE_LIGHTNODE_KEYRING_PASSPHRASE='choose-a-passphrase'
lightnode-sx onboard
```

`onboard` te ghidează prin configurare în patru pași:

1. **Auto-test PQC** — rulează întregul ciclu de test Dilithium-5 (aceleași verificări ca la [`selftest`](#verify-the-pqc-stack-selftest)). Dacă stiva PQC eșuează, expertul refuză să continue.
2. **Endpoint RPC al lanțului** — lipește URL-ul RPC al QoreChain (mainnet `https://rpc.qore.host`, testnet `https://rpc-testnet.qore.host`), sau lasă-l gol pentru a rula în **modul local-only**. Dacă furnizezi un URL, expertul îl testează în timp real și citește din el ID-ul lanțului.
3. **Cheia nodului** — expertul o numește „cheia privată a validatorului”, dar este propria cheie Dilithium-5 a light node-ului, nu o cheie de validator. Lipește o cheie privată Dilithium-5 codificată hex, sau tastează `g` (sau `generate`) pentru a genera o pereche de chei nouă pe acest nod.
4. **Salvare** — scrie `config.toml` (cu endpoint-ul și ID-ul lanțului) și stochează cheia în keyring sub numele `validator` (sau `validator-<hex>` dacă acel nume este ocupat), setând `key_name` la aceasta.

:::note Modul local-only
Dacă lași endpoint-ul gol, daemon-ul pornește în modul local-only: stiva PQC este exercitată complet, dar nodul nu sincronizează niciun lanț. Rerulează `onboard` odată ce endpoint-ul lanțului tău este pregătit, pentru a îndrepta nodul către el.
:::

`onboard` suprascrie întotdeauna configurația activă. Folosește `--config` pentru a scrie într-o cale nestandard, sau `--non-interactive` pentru a eșua rapid în loc să întrebe (util în CI).

:::caution Următorul pas: contul de operator
`onboard` nu știe care cont este al tău. Înainte să rulezi `register`, adaugă contul de operator cu [`keys add-operator`](#operator-wallet). Acesta completează `operator_address` pentru tine. Dacă endpoint-ul nu a putut fi accesat în timpul `onboard`, verifică și că `chain_id` din `config.toml` este `qorechain-vladi` (mainnet) sau `qorechain-diana` (testnet), și că `api_addr` este setat (`onboard` îl scrie; un nod de testnet pe 3.1.12 sau anterior cu `api_addr` gol poate răspunde „404 page not found”).
:::

## Rulare: `start`

Odată ce onboarding-ul a scris o configurație, pornește daemon-ul:

```bash
build/lightnode-sx start
```

Daemon-ul sincronizează headerele, urmărește delegările și servește telemetrie până este întrerupt. Dacă vrei intenționat să pornești fără un fișier de configurare (local-only, fără RPC de lanț), transmite `--skip-onboarding-check`.

## Verificarea stivei PQC: `selftest` {#verify-the-pqc-stack-selftest}

În orice moment poți confirma că stiva post-cuantică este funcțională:

```bash
lightnode-sx selftest
```

`selftest` rulează cinci verificări față de Dilithium-5 (ML-DSA-87) și se finalizează în mai puțin de o secundă:

1. **Generare chei** — generează o pereche de chei nouă.
2. **Semnare** — semnează un mesaj de test.
3. **Verificare (semnătură validă)** — confirmă că semnătura se verifică cu cheia publică corespunzătoare.
4. **Respinge semnătura alterată** — inversează un octet din semnătură; verificarea trebuie să o respingă.
5. **Respinge mesajul alterat** — inversează un octet din mesaj; verificarea trebuie să îl respingă.

Dacă vreo verificare eșuează, binarul iese cu cod diferit de zero și afișează informații de diagnostic. Acesta este exact testul pe care îl rulează expertul de onboarding ca prim pas, și este util pentru verificarea pre-implementare și pentru diagnosticele de suport.

## Portofelul operatorului {#operator-wallet}

Cheia Dilithium-5 a nodului **nu** este un portofel. Pe QoreChain, o cheie post-cuantică se atașează unui cont; nu creează unul. De aceea `keys list` nu arată nicio adresă pentru ea. **Adresa operatorului** tău este un cont obișnuit `qor1…` care deține licența și stake-ul, plătește taxele și primește recompensele light node-ului. Trebuie să fie un cont ale cărui cuvinte de recuperare le deții (propriile cuvinte, Keplr sau `qorechaind`); un cont dedicat este cel mai bun. Un portofel custodial din Dashboard nu poate rula un nod decât dacă îi exporți seed-ul. Vezi [Contul operatorului](/light-node/registration-and-licensing#operator-account).

Stochează cheia contului de operator în keyring-ul nodului:

```bash
# The account the licence is for: type its recovery words, then Enter
lightnode-sx keys add-operator --recover

# Or create a new account; its 24 words are shown once
lightnode-sx keys add-operator
```

`keys add-operator`:

- derivă cheia contului din cuvinte exact cum o fac `qorechaind` și Keplr (`m/44'/118'/0'/0/0`), o stochează în keyring ca `operator` și scrie contul în `operator_address` din `config.toml`. Dacă `operator_address` este deja setat la un alt cont, refuză;
- alege cheia post-cuantică cu care semnează nodul, o stochează ca `operator-pqc` și setează `key_name` la aceasta. Dacă contul are deja o cheie post-cuantică — de obicei înregistrată de un portofel din aceleași cuvinte — acea cheie este reconstruită din cuvinte (derivările wallet-adapter și Dashboard, aceleași ca `qorechaind tx pqc recover-key`). Dacă contul nu are niciuna, o cheie este derivată din cuvinte, astfel încât cuvintele restaurează și cheia nodului. Dacă cheia înregistrată a contului este deja cheia curentă a nodului, acea cheie este păstrată. Dacă cheia contului nu poate fi reprodusă din cuvinte, comanda refuză și recomandă un cont dedicat;
- indică de unde vine licența pentru rețeaua folosită: o achiziție din Dashboard pe mainnet, cererea gratuită self-service pe testnet;
- fără `--recover`, creează un cont nou și îi afișează cele 24 de cuvinte o singură dată. Notează-le; sunt singura copie de rezervă. Alimentează contul și cumpără licența pentru adresa lui înainte de înregistrare.

Parola keyring-ului (`QORE_LIGHTNODE_KEYRING_PASSPHRASE`) protejează această cheie, la fel ca pe cheia nodului. Apoi înregistrează:

```bash
lightnode-sx register --delegate-to qorvaloper1...
```

`register` verifică licența, atașează cheia post-cuantică dacă contul nu o are deja, delegă stake-ul lipsă doar dacă numești un validator cu `--delegate-to` și înregistrează nodul; fiecare pas este confirmat într-un bloc înainte de următorul. Vezi [Înregistrare și Licențiere](/light-node/registration-and-licensing) pentru detalii și pentru alternativa `register --print`, destinată operatorilor care păstrează cheia contului într-un keyring `qorechaind`.

## Protecții adăugate în 3.1.14 {#protections-3114}

- **Importul cheii nu apare în lista de procese.** `keys import <name>` citește cheia privată hex de la intrarea standard sau din `--key-file <file>`. O cheie tastată ca al doilea argument este refuzată. `--unsafe-argv` restabilește vechea formă, cu un avertisment.
- **Keystore-ul se scrie atomic.** `keystore/keys.enc` este înlocuit dintr-o singură mișcare, iar versiunea anterioară se păstrează ca `keystore/keys.enc.bak`. După configurare, fă o copie de siguranță a lui `keys.enc` (sau a cuvintelor de recuperare) în afara mașinii.
- **Auto-revendicare limitată.** Nodul verifică cel mult la fiecare 10 minute (un `compound_interval` mai mic este ridicat la `10m`) și trimite cel mult o revendicare la fiecare 6 ore.
- **Conexiuni limitate la dashboard.** WebSocket-ul dashboard-ului acceptă cel mult 32 de conexiuni.
- **Răspunsuri limitate de la lanț.** Fiecare răspuns REST de la lanț este plafonat la 4 MiB. La pornire, nodul avertizează dacă `api_addr` este `http://` simplu către altă mașină: folosește `https://`.

## Comenzi de administrare

CLI-ul SX include comenzi pentru inspectarea stării nodului și gestionarea cheilor. Începând cu 3.1.7, binarul UX (`lightnode-ux`) are aceleași comenzi.

| Comandă | Scop |
| --- | --- |
| `onboard` | Expert interactiv pentru prima rulare. |
| `start` | Rulează daemon-ul. |
| `selftest` | Rulează auto-testul PQC. |
| `status` | Afișează starea nodului și a sincronizării clientului light (ID-ul lanțului, ultima înălțime, starea de recuperare/catch-up) plus liniile `Signer` (nativ sau `qorechaind`), `Operator`, `Licence` și `Registration`. |
| `keys create <name>` | Creează o cheie de nod Dilithium-5 nouă și afișează cheia ei publică. |
| `keys list` | Listează cheile din keyring (nume, tip, adresă dacă există, cheie publică). |
| `keys show <name>` | Afișează tipul unei chei și cheia publică completă. |
| `keys import <name> [--key-file <file>]` | Importă o cheie privată codificată hex. De la 3.1.14 cheia este citită de la intrarea standard sau din `--key-file <file>`. O cheie dată ca al doilea argument este refuzată, pentru că ar apărea în lista de procese și în istoricul shell-ului; `--unsafe-argv` restabilește vechea formă, cu un avertisment. |
| `keys export <name> [--out <file>]` | Exportă o cheie privată în format hex. `--out` scrie fișierul pe care îl citește `qorechaind --pqc-key` (fără linie nouă la final, mod 0600). |
| `keys add-operator [--recover]` | Stochează cheia contului de operator (nouă sau recuperată din cuvintele sale, citite de la intrarea standard) și alege cheia post-cuantică; completează `operator_address`. Vezi [Portofelul operatorului](#operator-wallet). |
| `register [--delegate-to <qorvaloper>] [--print]` | Înregistrează nodul pe lanț: cheia post-cuantică, stake-ul lipsă, înregistrarea, fiecare confirmată într-un bloc. `--print` afișează în schimb comenzile `qorechaind` — vezi [Înregistrare și Licențiere](/light-node/registration-and-licensing). |
| `validators` | Listează validatorii cu stake activ (bonded). |
| `delegation` | Afișează delegările contului de operator, așa cum sunt reflectate în baza de date locală de daemon-ul în funcțiune. |
| `rewards` | Afișează recompensele de staking în așteptare ale contului de operator (nu recompensele light node-ului; vezi [Recompense și Monitorizare](/light-node/rewards-and-monitoring#how-rewards-work)). |
| `network` | Afișează telemetria rețelei (headere sincronizate recent) din baza de date locală. |
| `update [--check]` | Light node 3.1.11 și ulterior. `--check` spune dacă există un release mai nou; fără el, verifică, instalează și păstrează binarul anterior ca `<name>.old`. Repornește nodul după aceea. Vezi [Actualizare](#updating). |
| `version` | Afișează versiunea binarului. |

Pentru detalii despre staking, recompense și monitorizare, vezi [Recompense și Monitorizare](/light-node/rewards-and-monitoring). Pentru înregistrarea on-chain, vezi [Înregistrare și Licențiere](/light-node/registration-and-licensing).
