---
slug: /architecture/ai-engine
title: Motor AI
sidebar_label: Motor AI
sidebar_position: 4
---

# Motor AI

QoreChain integrează capabilități AI la mai multe niveluri ale stivei de protocol prin modulul `x/ai`. Stratul on-chain oferă analiză deterministă bazată pe euristici, potrivită pentru operațiuni critice pentru consens, în timp ce un sidecar off-chain extinde capabilitățile cu modele de învățare profundă pentru consiliere și instrumente pentru dezvoltatori.

## Arhitectură pe trei straturi

Motorul QCAI (QoreChain AI) operează pe trei straturi:

| Strat                 | Domeniu                                                  | Execuție                | Determinist |
| --------------------- | ------------------------------------------------------ | ------------------------ | ------------- |
| **Nivel consens**   | Producția de blocuri, ajustarea parametrilor                     | On-chain (x/rlconsensus) — în prezent doar observare | Da           |
| **Nivel rețea**     | Rutarea tranzacțiilor, detectarea fraudei, optimizarea taxelor | On-chain (x/ai)          | Da           |
| **Nivel aplicație** | Generarea de contracte, auditarea, analiza profundă            | Off-chain (sidecar)      | Nu            |

Nivelul de consens este documentat separat în [Motorul de consens PRISM](/architecture/prism-consensus-engine). Această pagină acoperă nivelurile de rețea și de aplicație.

:::note Ce este aplicat pe rețelele live (verificat la 23 octombrie 2026, când mainnet-ul și testnetul erau amândouă pe v3.2.4; testnetul a trecut la v3.2.6 pe 27 octombrie 2026, la v3.2.7 pe 6 noiembrie 2026 și la v3.2.8 pe 12 noiembrie 2026; mainnet-ul a trecut la v3.2.6 pe 4 noiembrie 2026, la v3.2.7 pe 12 noiembrie 2026, la v3.2.8 pe 18 noiembrie 2026 și la v3.2.9 pe 26 noiembrie 2026; testnetul a trecut la v3.2.9 pe 20 noiembrie 2026 și la v3.2.10 pe 24 noiembrie 2026; mainnet-ul a trecut la v3.2.10 pe 9 decembrie 2026 și la v3.3.0 pe 22 decembrie 2026, iar testnetul la v3.3.0 pe 8 decembrie 2026)
Două părți din `x/ai` acționează astăzi asupra tranzacțiilor, atât pe lane-ul Cosmos, cât și pe lane-ul EVM:

* O **limită de rată per expeditor**. Limita live este de **600 de tranzacții pe minut per expeditor** (`max_tx_per_minute`; lane-ul EVM are propria limită opțională, care nu este setată, deci se aplică aceeași valoare). „Minutul” este numărat pe o fereastră fixă de blocuri, nu pe timpul real al ceasului, deoarece înălțimea blocului este singurul ceas pe care îl împărtășesc toți validatorii. Unui expeditor aflat la limită i se refuză tranzacțiile următoare până când cele mai vechi ies din fereastră. Limita este aplicată pe lane-ul Cosmos începând cu v3.2.0 și pe ambele lane-uri începând cu v3.2.2.
* Un **scor de anomalie** pentru fiecare tranzacție. `anomaly_action` live este `flag`: un scor ridicat emite un eveniment `ai_anomaly_check` și numără tranzacția ca marcată, dar nu o refuză. Refuzul pe baza scorului este o setare de guvernanță care nu este activată.

Tot restul de pe această pagină (routerul, pipeline-ul de fraudă pe șase straturi, optimizatorul de taxe, optimizatorul de rețea, sidecar-ul) descrie analiză și consiliere: nimic din toate acestea nu schimbă ce tranzacții acceptă lanțul, iar pipeline-ul pe șase straturi nu este apelat din calea tranzacției. Citiți setările live cu `qorechaind query ai config` și contoarele cu `qorechaind query ai stats`.
:::

## Router de tranzacții

Routerul îmbunătățit cu AI selectează validatorii și rutele optime pentru fiecare tranzacție folosind scorare multi-factor ponderată.

### Formula de optimizare

```
OptimalRoute = argmin_r( alpha * Latency(r) + beta * Cost(r) + gamma * Security(r)^-1 )
```

| Pondere   | Simbol | Implicit | Descriere                                                                      |
| -------- | ------ | ------- | -------------------------------------------------------------------------------- |
| Latență  | alpha  | 0.4     | Timp de răspuns normalizat (0=cel mai bun, 1=cel mai prost). 0ms se mapează la 0.0, 1000ms se mapează la 1.0. |
| Cost     | beta   | 0.3     | Procentul de încărcare curentă ca proxy pentru cost.                                     |
| Securitate | gamma  | 0.3     | Inversul scorului de reputație. O reputație mai mare produce un scor mai mic (mai bun).    |

Routerul menține un **cache de metrici** (TTL implicit: 30 de secunde) cu date de performanță per validator, incluzând latența medie, procentul de uptime, procentul de încărcare și scorul de reputație. Când metricile din cache nu sunt disponibile, sistemul revine la routerul euristic.

### Încrederea în rutare

Încrederea scalează cu numărul de validatori care au metrici disponibile:

| Validatori cu metrici | Încredere |
| ----------------------- | ---------- |
| >= 10                   | 0.95       |
| >= 5                    | 0.85       |
| >= 2                    | 0.75       |
| 1                       | 0.60       |

## Detectarea fraudei

Detectorul de fraudă implementează o **pipeline de detectare pe șase straturi** care analizează fiecare tranzacție comparativ cu istoricul recent folosind metode statistice.

### Straturi de detectare

| Strat | Detector                | Metodă                                                                | Prag de declanșare                                          |
| ----- | ----------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| 1     | **Isolation Forest**    | Z-score statistic pe caracteristicile de sumă, gaz și frecvență a expeditorului | Scor de anomalie > 0.7                                        |
| 2     | **Sequence Analyzer**   | Detectează tipare alternante de trimitere/primire (wash trading)              | > 3 transferuri alternante între aceeași pereche                |
| 3     | **Sybil Detector**      | Urmărește noile adrese unice; semnalează vârfuri de expeditori noi               | > 30% din tranzacțiile recente provenind de la adrese noi            |
| 4     | **DDoS Detector**       | Monitorizează frecvența tranzacțiilor per expeditor                             | > 100 de tranzacții pe minut de la un singur expeditor         |
| 5     | **Flash Loan Detector** | Identifică tipare împrumut-manipulare-rambursare în cadrul unui singur bloc     | >= 3 tranzacții în același bloc cu variație a sumei > 10x |
| 6     | **Exploit Detector**    | Semnalează consum anormal de gaz în apelurile de contract                       | > de 5x gazul mediu pentru același tip de tranzacție         |

### Clasificarea amenințărilor

| Interval de încredere | Nivel de amenințare |
| ---------------- | ------------ |
| >= 0.9           | Critic     |
| >= 0.7           | Ridicat         |
| >= 0.5           | Mediu       |
| >= 0.3           | Scăzut          |
| &lt; 0.3         | Niciunul         |

### Acțiuni de răspuns

| Nivel de amenințare | Încredere | Acțiune                                                       |
| ------------ | ---------- | ------------------------------------------------------------ |
| Critic     | > 0.8      | `circuit_break` — Suspendă execuții specifice de contracte         |
| Critic     | &lt;= 0.8  | `rate_limit` — Reduce temporar acceptarea TX de la sursă  |
| Ridicat         | > 0.7      | `rate_limit`                                                 |
| Ridicat         | &lt;= 0.7  | `alert` — Emite un eveniment pentru validatori și operatori            |
| Mediu       | Oricare        | `alert`                                                      |
| Scăzut / Niciunul   | Oricare        | `allow`                                                      |

Când este declanșată o acțiune diferită de `allow`, pipeline-ul creează o înregistrare de investigație a fraudei cu un ID unic (format: `INV-{block_height}-{txhash}`, trunchiat la 48 de caractere). Pe rețelele live pipeline-ul nu este apelat din calea tranzacției (vezi nota de la începutul acestei pagini), așa că astăzi nu se produce nicio înregistrare de investigație și el nu setează niciun circuit breaker de contract.

## Optimizator de taxe

Optimizatorul de taxe prezice congestia rețelei și sugerează taxe optime pentru timpii de confirmare doriți, folosind urmărirea congestiei prin medie mobilă exponențială (EMA).

### Predicția congestiei

* **Factor de netezire EMA (alpha)**: 0.2
* **Fereastră de istoric**: 100 de blocuri
* **Analiză de tendință**: Compară cele mai recente 5 blocuri cu cele 5 blocuri anterioare pentru a detecta tendințe de congestie, apoi proiectează înainte cu o amortizare de 50%.

### Niveluri de urgență

| Urgență  | Multiplicator de bază | Confirmare estimată |
| -------- | --------------- | ---------------------- |
| `fast`   | 2.0x            | 1-2 blocuri             |
| `normal` | 1.0x            | 3-5 blocuri             |
| `slow`   | 0.5x            | 6-10 blocuri            |

Taxa finală încorporează un **multiplicator de congestie** (1.0x la 0% congestie, până la 5.0x la 100% congestie) și o **primă de tendință** atunci când congestia prezisă depășește congestia curentă. Taxa minimă a estimatorului în sine este o constantă moștenită de 500 uqor; ea nu este expusă pe rețelele live, iar taxa pe care o tranzacție trebuie efectiv să o plătească este stabilită de pragul rețelei de 0.1 uqor per unitate de gaz (vezi [Prima tranzacție](/getting-started/first-transaction#send-qor)).

## Optimizator de rețea

Optimizatorul de rețea monitorizează continuu metricile de performanță și generează recomandări de parametri de guvernanță folosind o funcție de recompensă multi-obiectiv.

### Funcția de recompensă

```
R(s, a, s') = alpha * DeltaPerformance + beta * DeltaLatency + gamma * DeltaEnergy - delta * StabilityPenalty
```

| Pondere | Valoare | Obiectiv               |
| ------ | ----- | ----------------------- |
| alpha  | 0.35  | Îmbunătățirea performanței |
| beta   | 0.30  | Reducerea latenței       |
| gamma  | 0.15  | Economii de energie/resurse |
| delta  | 0.20  | Păstrarea stabilității  |

### Tipuri de recomandări

Optimizatorul generează recomandări pentru:

* **Limita de gaz pe bloc**: Crește când utilizarea > 80%, scade când &lt; 20%
* **Rata minimă de comision**: Scade când numărul de validatori este sub 5
* **Numărul maxim de validatori**: Crește când timpii de bloc sunt sănătoși și >= 10 validatori sunt activi
* **Ținta timpului de bloc**: Alertează când timpul mediu de bloc depășește 8 secunde

Fiecare recomandare include valoarea curentă, valoarea sugerată, impactul așteptat, scorul de încredere și raționamentul.

## Sidecar AI

Sidecar-ul QCAI extinde AI-ul on-chain cu modele de învățare profundă off-chain susținute de QCAI Backend. Sidecar-ul este opțional și nu este critic pentru consens și este accesat printr-o interfață gRPC internă.

### Capabilități

| Capabilitate              | Descriere                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------- |
| **Generarea de contracte** | Generează contracte inteligente din specificații în limbaj natural pe 17 platforme  |
| **Auditarea contractelor**   | Analiză profundă de securitate a codului contractelor inteligente                                       |
| **Analiză profundă a fraudei** | Investigație extinsă a fraudei folosind modele antrenate (suplimentează euristicile on-chain) |
| **Consiliere de rețea**      | Recomandări avansate de optimizare a parametrilor                                     |

### Modele

| Nume model    | Caz de utilizare                                             |
| ------------- | ---------------------------------------------------- |
| QCAI Fast     | Răspunsuri cu latență scăzută pentru estimarea taxelor și rutare |
| QCAI Balanced | Analiză mai profundă pentru auditare și investigarea fraudei |

Sidecar-ul rulează ca un serviciu off-chain independent, astfel încât sarcinile de învățare profundă să nu blocheze sau să influențeze niciodată execuția critică pentru consens.

## Precompilate EVM

Două contracte precompilate expun capabilitățile AI on-chain către contractele inteligente EVM:

| Precompilat       | Adresă  | Descriere                                                           |
| ---------------- | -------- | --------------------------------------------------------------------- |
| `aiRiskScore`    | `0x0B01` | Returnează un scor de risc (0-100) pentru o adresă sau un hash de tranzacție dat  |
| `aiAnomalyCheck` | `0x0B02` | Returnează un indicator boolean de anomalie și un scor de încredere pentru o tranzacție |

:::warning Încă inactiv
Aceste două precompilate **nu sunt active** pe mainnet (`qorechain-vladi`) și nici pe testnet (`qorechain-diana`), verificat la 27 octombrie 2026; un apel returnează date goale. (Alte patru precompilate QoreChain, puntea cross-VM, perechea PQC și parametrii PRISM, sunt active doar pe testnet; lista `active_static_precompiles` a mainnet-ului era încă goală la 11 decembrie 2026.) Vor fi activate abia după ce vor avea o cale de scorare read-only, în virgulă fixă. Vezi [Precompilate EVM: starea rețelelor](/developer-guide/evm-precompiles#network-status).
:::

**Important**: Precompilatele EVM folosesc **doar motorul euristic determinist**. Ele nu apelează niciodată sidecar-ul, asigurând că întreaga execuție EVM rămâne complet deterministă și reproductibilă. Începând cu v3.2.3, precompilatul de verificare a anomaliilor analizează o tranzacție fără a scrie în stare; celelalte întăriri ale precompilatelor din acea versiune (puntea CrossVM care refuză `STATICCALL`, care măsoară apelul imbricat din gazul cadrului apelant și care atinge doar ținte din lista de permise) se aplică oriunde precompilatul CrossVM este activ. La 11 decembrie 2026, lista `active_static_precompiles` este goală pe mainnet; pe testnet conține patru intrări (puntea CrossVM `0x…0901`, PQC Verify `0x…0A01`, PQC Key Status `0x…0A02` și PRISM Consensus Params `0x…0C01`), niciuna dintre ele nefiind un precompilat AI.

## Atestare TEE

Modulul AI definește interfețe pentru atestarea în **Mediu de Execuție de Încredere** (Trusted Execution Environment), permițând în viitor execuția verificabilă a modelelor AI în interiorul unor enclave hardware sigure.

### Platforme suportate

| Platformă    | Identificator | Descriere                                            |
| ----------- | ---------- | ------------------------------------------------------ |
| Intel SGX   | `sgx`      | Software Guard Extensions                              |
| Intel TDX   | `tdx`      | Trust Domain Extensions                                |
| AMD SEV-SNP | `sev-snp`  | Secure Encrypted Virtualization - Secure Nested Paging |
| ARM CCA     | `arm-cca`  | Confidential Compute Architecture                      |

### Fluxul de atestare

1. **Încarcă ponderile modelului** — Sidecar-ul încarcă ponderile modelului AI într-o enclavă TEE.
2. **Rulează inferența în interiorul enclavei** — Inferența rulează în memoria protejată a enclavei.
3. **Produce raportul de atestare** — Enclava produce un raport de atestare care leagă hash-ul modelului, hash-ul de intrare și hash-ul de ieșire.
4. **Verifică atestarea on-chain** — Validatorii verifică atestarea on-chain înainte de a accepta rezultatele inferenței.

Atestarea TEE se află în prezent în stadiul de specificație a interfeței; nu este implementată.

## Învățare federată

Modulul AI definește interfețe pentru coordonarea **învățării federate on-chain**, în care nodurile validatoare antrenează modele locale și trimit actualizări de gradient care sunt agregate într-un model global fără a partaja datele brute de antrenament.

### Metode de agregare

| Metodă     | Descriere                                                             |
| ---------- | ----------------------------------------------------------------------- |
| `fedavg`   | Federated Averaging — media ponderată a gradienților după numărul de eșantioane     |
| `fedprox`  | Federated Proximal — adaugă un termen proximal pentru a gestiona date eterogene  |
| `scaffold` | SCAFFOLD — folosește variabile de control pentru a corecta deriva clienților            |

### Ciclul de viață al rundei

```
Pending --> Training --> Aggregating --> Complete
                                    \-> Failed (timeout or insufficient participants)
```

Fiecare rundă este configurată cu participanți minimi/maximi, timeout, rată de învățare, normă de clipping a gradientului și un multiplicator opțional de zgomot pentru confidențialitate diferențială. Toate trimiterile de gradient sunt semnate cu semnături PQC (Dilithium-5).

Învățarea federată se află în prezent în stadiul de specificație a interfeței; nu este implementată.

## Interogări

`qorechaind query ai config` și `qorechaind query ai stats` (gRPC) sunt interogările modulului. Prin REST, ambele rețele servesc `/qorechain/ai/v1/config`, `/qorechain/ai/v1/stats` și `/qorechain/ai/v1/flagged/{tx_hash}`. Rutele `/ai/v1/...` pentru estimarea taxelor, investigațiile de fraudă, recomandările de rețea și circuit breaker-e nu sunt servite pe mainnet sau testnet.

## Conexe

* [Motorul de consens PRISM](/architecture/prism-consensus-engine) — stratul AI conceput pentru optimizarea consensului (în prezent doar observare).
* [Contract Studio](/dashboard/smart-contract-creator): generarea, auditul și implementarea de contracte asistate de AI în Dashboard.
* [Contract Studio: Audit](/dashboard/contract-auditor): revizuirea securității contractelor asistată de AI.
