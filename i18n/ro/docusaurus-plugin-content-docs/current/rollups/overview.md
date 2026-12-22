---
slug: /rollups/overview
title: Prezentare generală a rollup-urilor
sidebar_label: Prezentare generală
sidebar_position: 1
---

# Prezentare generală a rollup-urilor

**Rollup Development Kit (RDK)** de la QoreChain este un set de biblioteci client (TypeScript, Python, Go, Rust și Java), un instrument de linie de comandă pentru operatori și șabloane de pornire pentru construirea de rollup-uri specifice aplicațiilor, care se decontează pe QoreChain prin modulul on-chain `x/rdk`. Cu el configurați un rollup, construiți și semnați tranzacțiile acestuia, citiți starea lui, urmăriți ferestrele sale de contestare, emiteți și verificați chitanțe de decontare și asamblați apeluri cross-VM și dovezi de retragere. Fiecare rollup este un mediu de execuție independent, cu propriul timp de bloc, propria mașină virtuală, propriul model de comisioane și propria secvențiere, moștenind în același timp securitatea, criptografia post-cuantică și disponibilitatea datelor QoreChain. Această pagină este pentru dezvoltatorii care vor să lanseze sau să opereze un rollup și pentru oricine decide dacă RDK se potrivește aplicației sale.

:::caution Capabilitate în stadiu incipient
RDK este implementat pe ambele rețele. **Niciun rollup nu a fost creat pe mainnet.** Testnet-ul are rollup-uri: 30 erau listate la 11 decembrie 2026, dintre care 27 active, inclusiv rollup-uri SNARK cu batch-uri finalizate. **Decontarea ZK (profilul `defi`, șablonul `defi-rollup` și orice rollup `zk`) nu este pregătită pentru producție:** cheile și batch-urile STARK sunt refuzate din v3.2.8, iar circuitul demonstrativ al șablonului nu trece verificarea dovezii de către lanț (vezi [ZK / STARK & Withdrawals](/rollups/zk-stark-withdrawals)). Decontarea `optimistic` (`qledger-v1`) este opțiunea mai exersată.

Mainnetul (**`qorechain-vladi`**, EVM chain ID **9801**; lansat prima dată pe 7 iunie 2026; primul bloc al lanțului curent pe 29 iunie 2026) rulează versiunea lanțului **v3.3.0** din 22 decembrie 2026 (aplicată la înălțimea 4.881.500 prin propunerea de guvernanță 22; v3.2.10 a fost aplicată la înălțimea 4.653.500 pe 9 decembrie 2026 prin propunerea accelerată 21; v3.2.9 fusese aplicată la înălțimea 4.420.000 pe 26 noiembrie 2026 prin propunerea 18; v3.2.8 la înălțimea 4.273.000 pe 18 noiembrie 2026 prin propunerea 17; v3.2.7 la înălțimea 4.164.600 pe 12 noiembrie 2026 prin propunerea 16; v3.2.6 la înălțimea 4.020.000 pe 4 noiembrie 2026 prin propunerea 15; v3.2.5 la înălțimea 3.906.833 pe 29 octombrie 2026 prin propunerea 14, iar v3.2.4 la înălțimea 3.742.566 pe 23 octombrie 2026, propunerea 13); testnetul (**`qorechain-diana`**, EVM chain ID **9800**) rulează **v3.3.0** din 8 decembrie 2026 (înălțimea 11.529.500; v3.2.10 a ajuns pe el la 24 noiembrie, înălțimea 10.654.800, v3.2.9 la 20 noiembrie și v3.2.8 la 12 noiembrie; v3.2.4 a ajuns pe el la 19 octombrie 2026, v3.2.5 la 26 octombrie, v3.2.6 la 27 octombrie, v3.2.7 la 6 noiembrie). Ce schimbă v3.2.5 pentru rollup-uri este listat la [comportamentul lanțului v3.2.5](#v325), iar ce schimbă v3.2.8 este în [RDK pe v3.2.8](/rollups/rdk-v328); ambele se aplică pe ambele rețele. Acolo unde comportamentul s-a schimbat între v3.2.3 și v3.2.4, această secțiune spune care versiune se aplică. Validați fiecare implementare mai întâi pe testnet și citiți notele de stare de pe fiecare pagină: mai multe capabilități (decontarea ZK, disponibilitatea datelor Celestia, QCAI Copilot, apelurile cross-VM pe mainnet, chitanțele de decontare) nu sunt pregătite pentru producție sau nu pot fi folosite astăzi cap-coadă.
:::

## Inovații {#innovations}

* **Chitanțe de decontare post-cuantice.** Ancora de stare a unui batch este semnată cu ML-DSA-87 de cheia înregistrată a creatorului rollup-ului. `verifySettlementReceipt` recitește din lanț fiecare câmp al chitanței (rollup, strat, rădăcina batch-ului și ancora: rădăcina de stare, înălțimea stratului, înălțimea Main Chain, timpul ancorei, hash-ul setului de validatori, numărul de tranzacții, dovada, semnătura). Cheia de verificare vine din lanț și niciodată din chitanță; chitanța trebuie să indice rețeaua pe care o interogați; o versiune necunoscută de chitanță sau un algoritm diferit de ML-DSA-87 este refuzat înainte de orice citire; iar o verificare doar a semnăturii nu este niciodată raportată ca validă. Mesajul ancorei are o primă formă sub înălțimea lanțului v3.2.2 și o a doua formă, care leagă și chain id-ul, de la ea încolo; versiunea este aleasă după înălțimea ancorei. Consultați [Settlement receipts](/rollups/settlement-receipts).
* **Semnare hibridă cu două derivări de chei.** Tranzacțiile sunt semnate cu secp256k1 plus ML-DSA-87. Cheia post-cuantică este derivată din mnemonic atât în maniera canonică (SHAKE-256 peste `qorechain:pqc:v1|`, adresa și mnemonicul), cât și în maniera veche (legacy), iar clientul folosește cheia pe care lanțul a înregistrat-o pentru cont. Clienții Python, Go, Rust și Java semnează hibrid de la 0.8.0, iar CLI-ul de la 0.7.1; înainte de aceste versiuni, doar clientul TypeScript o făcea.
* **Dovezi de retragere construite așa cum le construiește lanțul.** `withdrawalsTree` (0.7.0, în toate cele cinci limbaje) construiește rădăcina retragerilor unui batch și fiecare dovadă exact ca lanțul: poziția frunzei este indexul retragerii, nodurile sunt hash-uite cu SHAKE-256, iar batch-urile de la lanțul v3.2.5 folosesc frunze de a doua formă, care numesc și chain id-ul. Este testat cu vectori produși de codul propriu al lanțului, iar fiecare dovadă din acei vectori este acceptată de verificatorul lanțului. `qorollup withdraw` refuză înainte de plata unui comision când rezultatul său nu este `withdrawals_root` on-chain al batch-ului.
* **Rădăcină canonică de tranziție.** `batchTransitionRoot` calculează exact rădăcina de stare după care lanțul judecă un batch optimist (forma pe care o aplică astăzi mainnet-ul este un angajament SHAKE-256 al rădăcinii de stare anterioare, al hash-ului de date și al numărului de tranzacții; `transitionRootVersionFor` alege forma pe care o aplică rețeaua conectată), iar `fraudProof` construiește din ea dovada de 64 de octeți. Ambele au fost testate cu vectori generați de codul propriu al lanțului.
* **Ferestre de contestare exacte ca în lanț.** `batchChallengeWindow` calculează fereastra unui batch așa cum o face lanțul (bazată pe timp: deschisă cât timp timpul blocului este sub timpul trimiterii plus fereastra; pentru batch-urile mai vechi, fereastra împărțită la șase, în blocuri, de la înălțimea trimiterii) și o judecă față de vârful lanțului citit din RPC `/status`, nu față de ceasul local. [Watchtower](/rollups/watchtower) și monitorul de stare o folosesc. De la 0.7.0, `getRollupHealth` raportează și `heldBackBy` când finalitatea în ordine a lanțului (v3.2.5, ambele rețele, consultați [comportamentul lanțului v3.2.5](#v325)) ține un batch în urmă, iar `qorollup watchtower --canonical` raportează batch-urile pe care o contestare le-ar câștiga.
* **Verificări înainte de plata oricărui comision.** Kitul refuză un id de rollup în afara `^[a-z0-9][a-z0-9._-]{2,63}$`; o retragere care nu este în `uqor`, are suma zero, poartă o dovadă mai adâncă de 64 de niveluri de câte 32 de octeți sau indică o adresă bech32 invalidă; o rădăcină a retragerilor care nu este goală sau de exact 32 de octeți; o oprire de rollup pe care lanțul o va refuza (v3.2.5 și ulterior); și, atunci când poate citi rollup-ul, un batch care indică un hash de date pe un rollup cu disponibilitatea datelor `native` sau `both`. Fiecare dintre acestea ar fi altfel refuzată de lanț după ce comisionul a fost cheltuit.
* **Calldata cross-VM și o verificare live.** `encodeCrossVmCalldata` construiește calldata pentru `executeCrossVMCall(uint8,string,bytes)` (selector `0x3c11078c`, precompilare `0x...0901`), iar `isCrossVmPrecompileActive` citește dacă precompilarea este activă pe rețea. De la 0.7.0, `getCrossVmParams`, `crossVmTargetReady`, `decodeCrossVmResult` și `decodeRevertReason` acoperă lista de permisiuni și formatele de răspuns din lanțul v3.2.5 (ambele rețele). Consultați [Multi-VM](/rollups/multi-vm).
* **Un singur set de vectori de test pentru cinci limbaje.** Pachetele TypeScript, Python, Go, Rust și Java sunt verificate față de același fixture de referință (pachetul Go are 100 de teste unitare, Rust 77 și Java 75).

## Cum se folosește {#how-to-use}

Citirile nu necesită nicio cheie și niciun fond. Fragmentele de mai jos citesc parametrii live ai modulului `rdk` și lista de rollup-uri de pe testnetul public (`qorechain-diana`) și au fost rulate la 27 octombrie 2026 din pachetele publicate (aceste rulări au folosit 0.7.0; versiunea curentă este 0.10.0; 0.8.0 a adăugat semnarea hibridă clienților Python, Go, Rust și Java și lasă neschimbate apelurile de citire arătate aici, dar fragmentele nu au fost rulate din nou cu ea). Fiecare a afișat parametrii testnetului (maximum 200 de rollup-uri, stake minim 10.000 QOR, rată de burn la creare 0,01, fereastră de contestare implicită 3.600 de secunde, dimensiune maximă a blob-ului DA 2.097.152 de octeți, retenția blob-urilor 432.000 de blocuri, maximum 10 batch-uri per bloc) și `0 rollups`.

### TypeScript (testat)

```bash
npm install @qorechain/rdk
```

```ts
import { createRdkClient } from "@qorechain/rdk";

// Public testnet (chain id qorechain-diana).
const rdk = createRdkClient({
  network: "testnet",
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// Read the live rdk module parameters and the registered rollups.
const params = await rdk.params();
const rollups = await rdk.rest.listRollups();
console.log(rdk.network.chainId, params, `${rollups.length} rollups`);
```

Preseturile `mainnet` și `testnet` includ deja endpoint-urile publice `qore.host`, așa că `createRdkClient({ network: "testnet" })` funcționează fără câmpul `endpoints`; el este arătat mai sus pentru că fragmentul testat l-a transmis. Rulați cu Node 20 sau mai nou (testul a folosit Node 26).

### Python (testat)

```bash
pip install qorechain-rdk
```

```python
from qorrdk import create_rdk_client

# Public testnet (chain id qorechain-diana).
rdk = create_rdk_client(network="testnet", endpoints={"rest": "https://api-testnet.qore.host"})

# Read the live rdk module parameters and the registered rollups.
params = rdk.params()
rollups = rdk.rest.list_rollups()
print(rdk.network.chain_id, params, f"{len(rollups)} rollups")
```

Python 3.10 sau mai nou. `qorechain-rdk` depinde de `qorechain-pqc`, care aduce `liboqs-python` și are nevoie de biblioteca `liboqs`; pe o mașină fără ea, prima importare o construiește (sunt necesare git, CMake și un compilator C). Testat într-un mediu virtual nou, pe Python 3.12.

### Go (testat)

```bash
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
```

```go
package main

import (
	"context"
	"fmt"

	rdk "github.com/qorechain/qorechain-rdk/packages/go"
)

func main() {
	// Public testnet (chain id qorechain-diana).
	client := rdk.NewRdkClient(rdk.RdkClientOptions{
		Network:   "testnet",
		Endpoints: &rdk.Endpoints{Rest: "https://api-testnet.qore.host"},
	})
	ctx := context.Background()
	// Read the live rdk module parameters and the registered rollups.
	params, err := client.Params(ctx)
	if err != nil {
		panic(err)
	}
	rollups, _ := client.Rest.ListRollups(ctx)
	fmt.Printf("%s %+v %d rollups\n", client.Network.ChainID, params, len(rollups))
}
```

Testat cu Go 1.26, cu modulul preluat de pe proxy-ul Go.

### Rust (testat)

```bash
cargo add qorechain-rdk
```

```rust
use qorechain_rdk::client::{RdkClient, RdkClientOptions};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Public testnet (chain id qorechain-diana).
    let rdk = RdkClient::new(RdkClientOptions {
        rest_url: Some("https://api-testnet.qore.host".into()),
        ..Default::default()
    });

    // Read the live rdk module parameters and the registered rollups.
    let params = rdk.params()?;
    let rollups = rdk.rest.list_rollups()?;
    println!("{} {:?} {} rollups", rdk.network.chain_id, params, rollups.len());
    Ok(())
}
```

Biblioteca este `qorechain_rdk`. Testat cu Rust 1.95, construit pe baza crates.io.

### Java (testat)

```kotlin
// build.gradle.kts
implementation("io.github.qorechain:qorechain-rdk:0.9.1")
```

```java
import io.github.qorechain.rdk.client.RdkClient;
import io.github.qorechain.rdk.client.Views.ParamsView;
import io.github.qorechain.rdk.config.Networks;

public class RdkQuickstart {
    public static void main(String[] args) {
        // Public testnet (chain id qorechain-diana).
        RdkClient.Options options = new RdkClient.Options();
        options.network = "testnet";
        options.endpoints = new Networks.Endpoints();
        options.endpoints.rest = "https://api-testnet.qore.host";
        RdkClient rdk = new RdkClient(options);

        // Read the live rdk module parameters and the registered rollups.
        ParamsView params = rdk.params();
        int rollups = rdk.rest.listRollups().size();
        System.out.println(rdk.network.chainId + " maxRollups=" + params.maxRollups
                + " minStakeForRollup=" + params.minStakeForRollup + " " + rollups + " rollups");
    }
}
```

Java 21 sau mai nou de la 0.8.0 (0.7.1 și versiunile anterioare rulau pe JDK 17); testat cu JDK 21 și Gradle 9.6, rezolvând dependențele din Maven Central. Fișierul trebuie să se numească `RdkQuickstart.java`. Maven Central servește 0.7.0, 0.7.1 și 0.8.0 (verificat la 31 octombrie 2026).

### Linie de comandă (testat)

```bash
npm install -g @qorechain/rdk-cli
qorollup --version
qorollup params --network testnet
```

`qorollup --version` afișează versiunea instalată (`0.7.0` în rularea de test), iar `qorollup params --network testnet` afișează parametrii live ai modulului. **Aceasta funcționează de la 0.6.2.** Versiunile 0.6.1 și anterioare se încheiau cu codul 0 și nu afișau nimic când erau instalate din npm. Testul a instalat `@qorechain/rdk-cli@0.7.0` într-un proiect gol și l-a rulat prin `node_modules/.bin/qorollup`; o instalare globală și `npx` folosesc aceeași legătură bin. Este necesar Node 20 sau mai nou.

### Crearea scheletului unui proiect (testat)

```bash
npx create-qorechain-rollup my-rollup --template nft-rollup --network testnet --yes
cd my-rollup && npm run doctor
```

Șabloanele sunt `defi-rollup`, `gaming-rollup`, `nft-rollup`, `enterprise-rollup`, `custom-rollup` și `multivm-rollup`. Proiectul generat depinde de `@qorechain/rdk` `^0.10.0` (`^0.9.0` în 0.9.x, `^0.8.0` în 0.8.0, `^0.7.0` înainte). Generarea `nft-rollup` cu generatorul 0.6.1 a produs un proiect al cărui `npm run doctor` a trecut față de testnet (REST accesibil, parametri citibili, rețeaua `qorechain-diana`; avertizează despre disponibilitatea datelor Celestia și despre lipsa unui semnatar); generarea `defi-rollup` și rularea `npm run typecheck` au trecut din nou la 27 octombrie 2026 cu versiunea curentă. **Nu folosiți încă `defi-rollup` pentru a lansa un rollup** (consultați [Limite](#limits)). Pentru a crea un rollup și a trimite batch-uri, urmați [Deploying a Rollup](/rollups/deploying-a-rollup); tranzacțiile necesită o cheie post-cuantică înregistrată și, în RDK, clientul TypeScript căruia i se oferă un `pqcKeypair`.

## Cum se accesează {#how-to-access}

**Rețele și endpoint-uri.** RDK comunică cu endpoint-urile publice ale celor două rețele; preseturile `mainnet` și `testnet` le includ deja.

| Rețea | Chain id | EVM chain ID | Endpoint REST | Versiunea lanțului |
| ------- | -------- | ------------ | ------------- | ------------- |
| Mainnet | `qorechain-vladi` | 9801 | `https://api.qore.host` | v3.3.0 |
| Testnet | `qorechain-diana` | 9800 | `https://api-testnet.qore.host` | v3.3.0 |

Ambele rețele servesc interogările RDK (`/qorechain/rdk/v1/...`) prin REST, gRPC și CLI, deci citiri precum `rdk.params()` funcționează pe oricare dintre ele. Testnetul este o rețea de staging cu proprii parametri: fereastra de contestare implicită este de 3.600 de secunde pe testnet și 604.800 pe mainnet, pe testnet pot exista cel mult 200 de rollup-uri, iar pe mainnet 100, iar modulul multilayer permite 64 de straturi sidechain pe testnet și 10 pe mainnet (verificat la 27 octombrie 2026). Citiți `GET /qorechain/rdk/v1/params` pe rețeaua țintă.

**Cerințe pentru crearea unui rollup.**

| Cerință | Detalii |
| ----------- | ------- |
| **Cont alimentat** | Un cont cu suficient QOR pentru stake, stake-ul stratului și comisioane. |
| **Stake în escrow** | Crearea unui rollup blochează în escrow `min_stake_for_rollup`, **10.000 QOR** pe ambele rețele. **1 % din stake (100 QOR) este ars (burn)** la creare; restul rămâne în escrow și este returnat când rollup-ul este oprit. |
| **Stake-ul stratului** | Crearea înregistrează și stratul rollup-ului în modulul multilayer (stake minim 1.000 QOR). Dacă stratul nu poate fi înregistrat, rollup-ul este totuși creat, dar nu are un strat real, deci batch-urile sale nu pot fi ancorate și nu se pot emite chitanțe. |
| **Cheie post-cuantică înregistrată** | O cheie ML-DSA-87 înregistrată pentru cont. Tranzacțiile pe lane-ul nativ semnate doar cu cheia clasică sunt refuzate. Un cont nou trebuie să își înregistreze cheia post-cuantică într-o tranzacție separată, înaintea oricărei alte tranzacții; clienții RDK fac această înregistrare pentru tine, cu o dovadă de posesie începând cu RDK 0.10.0 (vezi [RDK 0.10.0 și v3.3.0](/rollups/rdk-v330)). |
| **Comisioane** | Pragul minim al comisionului este 0,1 uqor per unitate de gaz; setați împreună limita de gaz și comisionul. |
| **Unelte** | Node 20 sau mai nou pentru CLI și scaffolder; Python 3.10 sau mai nou (cu `liboqs`, vezi mai sus) pentru clientul Python; Java 21 sau mai nou pentru Java (de la RDK 0.8.0); modulul Go `github.com/qorechain/qorechain-rdk/packages/go`. |

Citirea stării nu are nevoie de niciuna dintre acestea. Puteți și să solicitați un rollup prin Dashboard (un formular de cerere, nu o tranzacție on-chain) sau să creați unul cu CLI-ul lanțului; consultați [Deploying a Rollup](/rollups/deploying-a-rollup) pentru fluxul complet, comenzile CLI și calea de semnare TypeScript.

### Comportamentul lanțului v3.2.5: activ pe ambele rețele {#v325}

Lanțul v3.2.5 este activ pe mainnet (aplicat la înălțimea 3.906.833 pe 29 octombrie 2026, propunerea de guvernanță 14) și pe testnet (din 26 octombrie 2026). Ambele rețele rulează v3.3.0 și îl includ. RDK 0.7.0 și ulterior le acceptă pe ambele. Aceste reguli se aplică pe ambele rețele; niciun rollup nu a fost creat încă pe mainnet (`GET /qorechain/rdk/v1/rollups` a returnat o listă goală pe 4 noiembrie 2026), deci regulile de mai jos sunt regulile versiunii și nu au fost încă exercitate de un rollup live de pe mainnet. Pentru un dezvoltator de rollup-uri:

| Comportament | Ambele rețele (v3.2.5 și ulterior) |
| --------- | -------------------------------- |
| Cine poate rezolva o contestare | Orice cont |
| După o fraudă confirmată | Batch-ul și fiecare batch nefinalizat ulterior sunt respinse; secvențiatorul retrimite de la ultima rădăcină bună, sub aceiași indecși |
| Ordinea finalității | Batch-urile se finalizează în ordinea indexului |
| Batch-uri optimiste în așteptare | Cel mult 4.096 per rollup |
| Oprirea unui rollup | Refuzată cât timp ultimul batch este `submitted` sau `challenged`; un rollup oprit își eliberează locul |
| `withdrawals_root` | Gol sau de exact 32 de octeți; frunzele retragerilor de a doua formă numesc chain id-ul |
| Puntea cross-VM | `GET /qorechain/crossvm/v1/params` servește lista de permisiuni (`bridge_allowed_targets`: goală pe mainnet, verificată din nou pe 4 noiembrie 2026; pe testnet era goală pe 30 octombrie și conținea trei ținte CosmWasm pe 4 noiembrie); precompilarea returnează `abi.encode(bytes)` și refuză cu `Error(string)` |
| Precompilarea cross-VM `0x...0901` | Activă pe testnet, cu o listă de permisiuni (un apel către un contract CosmWasm verificat a fost testat la 7 noiembrie 2026 cu `eth_call`); inactivă pe mainnet |

Lanțul v3.2.6 este activ pe ambele rețele (pe mainnet din 4 noiembrie 2026, înălțimea 4.020.000, propunerea 15). Pentru rollup-uri, versiunea adaugă `withdrawals_bound` în vizualizarea batch-ului (dacă retragerile unui batch sunt legate de el); adaugă și modificări IBC și de observabilitate care nu schimbă modul în care se decontează un rollup. Nu există niciun rollup pe mainnet care să arate câmpul nou, deci este afirmat din notele de lansare, nu observat.

### Lanțul v3.2.7: ambele rețele {#v327}

Testnet-ul a rulat lanțul v3.2.7 din 6 noiembrie 2026 (înălțimea 9,594,600, aplicat prin guvernanță) și a trecut la v3.2.8 pe 12 noiembrie. Mainnet-ul a aplicat v3.2.7 pe 12 noiembrie 2026 (înălțimea 4,164,600, propunerea de guvernanță 16) și a trecut la v3.2.8 pe 18 noiembrie. Verificările de mai jos au fost făcute pe testnet pe 7 noiembrie 2026; nu au fost repetate pe mainnet, unde se cunosc doar comutatoarele versiunii. Pentru rollup-uri:

* **Mesaje de cheie de verificare ZK.** Testnet-ul a acceptat `MsgSetVerificationKey` și `MsgUpdateVerificationKey` (o tranzacție simulată cu un mesaj gol a trecut de rezolvarea tipului de mesaj și a eșuat pe câmpul de adresă gol; mainnet-ul a răspuns „unable to resolve type URL" pentru același mesaj pe 7 noiembrie, înainte să aplice v3.2.7). Mesajele de cheie de verificare sunt activate pe mainnet din 12 noiembrie 2026. Notele de lansare spun că un batch ZK fără cheie înregistrată este refuzat înainte de plata taxei. Pe testnet nu exista niciun rollup la acel moment (`GET /qorechain/rdk/v1/rollups` a returnat o listă goală), iar `GET /qorechain/rdk/v1/rollups` a returnat o listă goală și pe mainnet pe 12 noiembrie 2026, deci nicio cheie nu a fost înregistrată și niciun batch ZK nu a fost verificat. RDK 0.8.0 nu are un builder pentru aceste mesaje.
* **Precompilarea cross-VM `0x...0901`.** Activă pe testnet, cu o listă de permisiuni a guvernanței (la 11 decembrie 2026, opt contracte QoreChain Native și un program SVM, programul System; se schimbă prin guvernanță, vezi [Lista de permisiuni pe testnet](/developer-guide/cross-vm-interoperability#testnet-allowlist)). La 7 noiembrie 2026, un `eth_call` doar-citire a ajuns la un contract din listă și a fost refuzat pentru orice altă țintă (detalii în [Multi-VM](/rollups/multi-vm#tested-testnet)). Pe mainnet precompilarea și apelurile cross-VM rămân oprite, inclusiv pe v3.3.0, până când guvernanța le deschide (mesajul de apel cross-VM era în pauză la verificarea din 11 decembrie 2026).

### Ce există astăzi {#what-exists-today}

| | Stare |
|---|---|
| Rollup-uri înregistrate | Mainnet: niciunul. Testnet: 30 listate, 27 active (11 decembrie 2026) |
| Modulul `x/rdk` și parametrii săi | Implementat pe ambele rețele; citiți-i cu `qorechaind query rdk config` |
| Interogări RDK | Disponibile pe ambele rețele prin CLI, gRPC și REST (`/qorechain/rdk/v1/...`), deci citirile bazate pe REST, precum `rdk.params()` din TypeScript, funcționează pe mainnet |
| Ancore de decontare | Mainnet: niciuna. Testnet-ul are straturi ancorate (11 decembrie 2026). Începând cu v3.2.2, un batch poate purta un `anchor_signature` și este atunci ancorat în `x/multilayer` în aceeași tranzacție; fără el, batch-ul se decontează neancorat. RDK TypeScript (0.6.0 și ulterior) trimite câmpul când clientul său semnează hibrid și este creatorul rollup-ului; clienții Python, Go, Rust și Java semnează hibrid de la 0.8.0, dar nu îl trimit (verificat pentru Python) |
| Straturi de rollup înregistrate în `x/multilayer` | Mainnet: niciunul. Testnet: da |
| Decontare ZK | Batch-uri SNARK au fost finalizate pe testnet; niciun rollup ZK pe mainnet. STARK este refuzat din v3.2.8. Nu este pregătită pentru producție |
| Retrageri | Plătite dintr-un registru de escrow per rollup începând cu v3.2.3 (vezi [ZK / STARK și retrageri](/rollups/zk-stark-withdrawals)); niciuna nu a fost făcută pe mainnet, deoarece nu există niciun rollup acolo |

Pentru referința de nivel inferior a modulului (parametrii modulului, mecanismele interne ale ciclului de viață, integrarea burn și ancorarea multistrat) consultați pagina **[Rollup Development Kit](/architecture/rollup-development-kit)** din secțiunea Arhitectură. Această secțiune Rollups este ghidul practic orientat către dezvoltatori.

## Unde este publicat {#where-published}

Versiuni verificate pe registre la 11 decembrie 2026. Toate pachetele sunt Apache-2.0.

RDK 0.9.0 (12 noiembrie 2026) suportă lanțul v3.2.8 (pe testnet din 12 noiembrie 2026, pe mainnet din 18 noiembrie 2026): postarea datelor rollup-ului, secvențiere based, rollup-uri optimistic qledger-v1 cu dovezi de fraudă, rollup-uri private, intrări ZK canonice; settlement-ul STARK este în pauză. Vezi [notele de lansare pe GitHub](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.9.0). RDK 0.9.1 (25 noiembrie 2026) este o versiune de corecții: intrările `qledger-v1` postate printr-un wrapper (authz sau group) sunt citite înapoi; vezi [notele de lansare](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.9.1). RDK 0.10.0 suportă lanțul v3.3.0 (înregistrarea cheii cu dovadă de posesie, comisioane implicite, recompense de batch pentru rollup-urile based, encoder-ul de callback cross-VM); vezi [RDK 0.10.0 și v3.3.0](/rollups/rdk-v330) și [notele sale de lansare](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

| Registru | Pachet | Versiunea curentă | Link |
| -------- | ------- | --------------- | ---- |
| npm | `@qorechain/rdk` (client TypeScript) | 0.10.0 | [npmjs.com](https://www.npmjs.com/package/@qorechain/rdk) |
| npm | `@qorechain/rdk-cli` (`qorollup`) | 0.10.0 | [npmjs.com](https://www.npmjs.com/package/@qorechain/rdk-cli) |
| npm | `create-qorechain-rollup` (scaffolder) | 0.10.0 | [npmjs.com](https://www.npmjs.com/package/create-qorechain-rollup) |
| PyPI | `qorechain-rdk` (import `qorrdk`) | 0.10.0 | [pypi.org](https://pypi.org/project/qorechain-rdk/) |
| crates.io | `qorechain-rdk` (biblioteca `qorechain_rdk`) | 0.10.0 | [crates.io](https://crates.io/crates/qorechain-rdk) |
| Go module proxy | `github.com/qorechain/qorechain-rdk/packages/go` | v0.10.0 | [pkg.go.dev](https://pkg.go.dev/github.com/qorechain/qorechain-rdk/packages/go) |
| Maven Central | `io.github.qorechain:qorechain-rdk` | 0.9.1 (0.10.0 vine la începutul lui ianuarie) | [central.sonatype.com](https://central.sonatype.com/artifact/io.github.qorechain/qorechain-rdk) |

Maven Central servește 0.7.0, 0.7.1, 0.8.0, 0.9.0 și 0.9.1, precum și versiunile anterioare (Java pe Maven Central de la începutul lui ianuarie pentru 0.10.0), iar `@latest` al proxy-ului Go poate rămâne în urma unui tag nou, așa că fixați versiunea Go. Sursa este publică la [github.com/qorechain/qorechain-rdk](https://github.com/qorechain/qorechain-rdk), notele de lansare sunt la [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0), [v0.9.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.9.0) (și [v0.8.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.8.0), [v0.7.1](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.7.1)), iar documentația proprie a kitului este la [qorechain.github.io/qorechain-rdk](https://qorechain.github.io/qorechain-rdk/). Pachetul TypeScript depinde de `@qorechain/sdk` `^0.10.0` (de la 0.7.0; 0.6.x folosea `^0.9.0`; pachetele Python, Go, Rust și Java folosesc de la 0.8.0 QoreChain SDK 0.10.x corespunzător) și `@qorechain/evm` `^0.8.0`, iar pachetul Python de `qorechain-pqc` 0.2.x. Logica modulului `x/rdk` al lanțului nu face parte din kitul public.

## Limite și probleme cunoscute {#limits}

* **Decontarea ZK nu este pregătită pentru producție.** Aceasta include profilul `defi`, șablonul `defi-rollup` și orice rollup creat cu decontare `zk`. Batch-uri SNARK au fost finalizate pe testnet, niciun rollup ZK nu există pe mainnet, STARK este refuzat din v3.2.8, iar un batch ZK fără cheie înregistrată este refuzat. RDK 0.10.0 are un builder pentru cheia de verificare (`setVerificationKey`). Decontarea `optimistic` este opțiunea mai exersată (consultați [ZK / STARK și retrageri](/rollups/zk-stark-withdrawals)).
* **Niciun rollup nu există pe mainnet.** Testnet-ul are rollup-uri; această pagină nu a exersat fiecare cale a clienților pe ele.
* **Semnarea hibridă are nevoie de cheia dvs. post-cuantică.** De la RDK 0.8.0, toți cei cinci clienți semnează hibrid când primesc un keypair post-cuantic, iar comenzile de tranzacție `qorollup` (`create`, `pause`, `resume`, `stop`, `withdraw`) o fac de la 0.7.1; fără cheie, sau pe versiuni anterioare, o tranzacție este doar clasică și ambele rețele o refuză. Nicio tranzacție de rollup nu a fost trimisă pentru această pagină. Batch-urile ancorate sunt trimise doar de clientul TypeScript.
* **(a) CLI-ul `qorollup` nu afișa nimic când era instalat din npm în 0.6.1 și anterioare.** Aceasta este **remediată în 0.6.2**: după `npm i -g @qorechain/rdk-cli`, `qorollup ...` funcționează, iar `qorollup --version` afișează 0.6.2.
* **(b) Helperii Merkle pentru retrageri foloseau implicit SHA-256 în 0.6.2 și anterioare, în timp ce lanțul folosește SHAKE-256.** O dovadă construită cu acele valori implicite nu s-a verificat niciodată pe lanț. **Remediat în 0.7.0:** `withdrawalsTree` construiește arborele exact al lanțului și a fost verificat față de propriul verificator al lanțului (consultați [Leaf and node encoding](/rollups/zk-stark-withdrawals#leaf-and-node-encoding)). Faceți upgrade; codul care se baza pe valorile implicite SHA-256 trebuie acum să transmită explicit `hash`.
* **(c) `buildDaBlob` făcea hash cu SHA-256 în 0.6.2 și anterioare, în timp ce angajamentul blob-ului din lanț este SHAKE-256.** **Remediat în 0.7.0**, unde angajamentul său este cel al lanțului. Pentru ce poate indica `dataHash` din v3.2.8, consultați [Data Availability](/rollups/data-availability).
* **(d) Circuitul demonstrativ al șablonului `defi` nu poate verifica.** Este un multiplicator `snarkjs`, iar lanțul verifică Groth16 peste BLS12-381 față de intrări publice pe care acel circuit nu le expune, așa că aveți nevoie de propriul circuit.
* **Orice cont poate rezolva o contestare (v3.2.5 și ulterior, ambele rețele).** Lanțul verifică el însuși dovada de fraudă; înainte de v3.2.5, doar creatorul rollup-ului putea transmite rezoluția (consultați [comportamentul lanțului v3.2.5](#v325) și [Optimistic](#optimistic)).
* **Nu pot fi folosite pe rețelele live:** disponibilitatea datelor Celestia (neimplementată), [QCAI Rollup Copilot](/rollups/qcai-copilot) (serviciile sale consultative nu sunt pe endpoint-urile publice de mainnet), apelurile cross-VM pe mainnet (precompilarea de la `0x...0901` nu este activă pe mainnet; pe testnet este activă cu o listă de permisiuni, testată cu `eth_call` pe 7 noiembrie 2026), seturile de secvențiatori partajați (lanțul nu are un roster de secvențiatori partajați) și `suggest-profile` (returnează `defi` ca fallback fix).
* **Note de versiune.** Folosiți 0.10.0 pentru tot (Java: 0.9.1 până la începutul lui ianuarie; 0.7.0 și anterioare nu pot trimite tranzacții `qorollup` acceptate de rețele, iar înainte de 0.8.0 clienții Python, Go, Rust și Java nu pot trimite nicio tranzacție): 0.6.2 și anterioare construiesc dovezi de retragere care nu se verifică niciodată pe lanț, iar 0.6.1 și anterioare nu afișează nimic din `qorollup` când sunt instalate din npm. 0.5.0 și anterioare nu trebuie folosite pentru chitanțe, Watchtower sau calldata cross-VM. Lista completă a ceea ce a schimbat fiecare versiune este în [RDK 0.8.0: modificări și limite](/rollups/deploying-a-rollup#rdk-050-limits).

---

## Referință: din ce este alcătuit un rollup {#reference}

### Ce vă oferă RDK

Un rollup creat prin RDK grupează patru aspecte configurabile:

| Aspect | Ce controlează | Opțiuni |
| ------- | ---------------- | ------- |
| **Modul de decontare** | Cum sunt verificate și finalizate pe QoreChain tranzițiile de stare ale rollup-ului | `optimistic`, `zk`, `based`, `sovereign` |
| **Sistemul de dovezi** | Mecanismul criptografic sau economic care susține decontarea | `fraud`, `snark`, `stark`, `none` |
| **Modul de secvențiere** | Cine ordonează tranzacțiile înainte de a fi decontate | `dedicated`, `shared`, `based` |
| **Disponibilitatea datelor** | Unde sunt publicate datele tranzacțiilor, astfel încât oricine să poată reconstrui starea | `native`, `celestia`, `both` |

Fiecare rollup este înregistrat cu un `rollup-id` unic, susținut de o garanție de stake (stake bond) în QOR și primește un statut de ciclu de viață (`pending`, `active`, `paused`, `stopped`). Consultați **[Deploying a Rollup](/rollups/deploying-a-rollup)** pentru fluxul complet de creare și ciclu de viață.

### Capabilități specifice QoreChain și starea lor

Dincolo de elementele standard ale oricărui kit de rollup, RDK include trei capabilități construite în jurul Layer 1-ului QoreChain, plus un auto-contestatar de tip watchtower. Starea lor diferă; tabelul spune ce funcționează astăzi.

| Capabilitate | Ce face |
| ---------- | ------------ |
| **[Settlement receipts](/rollups/settlement-receipts)** | Împachetează o ancoră de decontare ca o chitanță portabilă care poartă o semnătură post-cuantică (ML-DSA-87 / Dilithium-5). Stadiu incipient: există ancore pe testnet, dar niciuna pe mainnet; o chitanță este o afirmație care trebuie verificată față de starea lanțului, ceea ce face verificatorul din 0.7.0, câmp cu câmp. |
| **[QCAI Rollup Copilot](/rollups/qcai-copilot)** | Un ajutor consultativ read-only pentru un singur rollup (estimare de comisioane, recomandări, investigații de fraudă). Serviciile consultative pe care le citește nu sunt încă expuse pe endpoint-urile publice. |
| **[Multi-VM cross-VM calls](/rollups/multi-vm)** | Unelte pentru codificarea unui apel EVM către QoreChain Native prin precompilarea cross-VM (`0x...0901`). Precompilarea nu este activă pe mainnet (un apel nu face nimic acolo) și este activă pe testnet cu o listă de permisiuni (testată cu `eth_call` pe 7 noiembrie 2026); encoderul începând cu 0.6.0 corespunde structurii pe care o decodifică lanțul. |
| **[Watchtower](/rollups/watchtower)** | Un cadru de auto-contestare pentru rollup-uri optimiste, care semnalează batch-urile noi și termenele ferestrei de contestare și contestă batch-urile invalide pe baza predicatului vostru de validitate. Citește prin REST, pe care îl servesc ambele rețele; de la 0.6.0 judecă fereastra fiecărui batch la fel ca lanțul (versiunile ulterioare păstrează acest comportament). |

Consultați **[Why QoreChain RDK](/rollups/why)** pentru argumentația completă și exemple de cod.

### Cele patru paradigme de decontare {#settlement-paradigms}

QoreChain RDK acceptă patru moduri de decontare distincte, fiecare cu ipoteze de încredere, caracteristici de finalitate și cerințe de dovezi diferite. Combinația dintre modul de decontare și sistemul de dovezi este validată on-chain, iar o pereche incompatibilă este respinsă la creare. Diagrama asociază fiecare mod de decontare cu sistemul de dovezi valid corespunzător.

```mermaid
flowchart TD
    S["Settlement mode"]
    S --> O["optimistic"]
    S --> Z["zk"]
    S --> BA["based"]
    S --> SV["sovereign"]
    O --> OF["fraud<br/>(required)"]
    Z --> ZS["snark or stark"]
    BA --> BN["none<br/>(required)"]
    SV --> SN["none<br/>(required)"]
```

#### Optimistic {#optimistic}

Rollup-urile optimiste presupun implicit că batch-urile trimise sunt valide și se bazează pe **dovezi de fraudă** pentru soluționarea disputelor.

* **Sistem de dovezi**: `fraud` (dovezi de fraudă interactive).
* **Secvențiator**: rollup-urile optimistic noi (v3.2.8 și ulterior) rulează `qledger-v1` și trebuie să fie `based`; rollup-urile create mai devreme păstrează `dedicated` sau `shared`.
* **Finalitate**: Întârziată până când o fereastră de contestare configurabilă expiră fără nicio contestare reușită.
* **Dispute**: Oricine poate contesta un batch trimis, în interiorul ferestrei, depunând o garanție (bond) și o dovadă de fraudă. O contestare îngheață batch-ul; de la v3.2.5 (ambele rețele) o poate rezolva apoi orice cont, în timp ce înainte de v3.2.5 o putea rezolva doar creatorul rollup-ului. Lanțul verifică el însuși dovada: fraudă confirmată respinge batch-ul și îl plătește pe contestatar, o contestare respinsă readuce batch-ul la `submitted`. De la v3.2.5, o fraudă confirmată respinge și fiecare batch nefinalizat ulterior, pe care secvențiatorul îl retrimite de la ultima rădăcină bună, sub aceiași indecși (consultați [comportamentul lanțului v3.2.5](#v325)). Consultați [Deploying a Rollup](/rollups/deploying-a-rollup#challenge-a-batch-optimistic-rollups).
* **Lungimea ferestrei**: fereastra implicită este de 604.800 de „secunde” pe mainnet (`default_challenge_window` al modulului; implicitul testnet-ului este de 3.600 de secunde, citit la 27 octombrie 2026, iar un rollup își poate seta propria valoare). **Înainte de v3.2.4 (pe mainnet, înainte de înălțimea 3.742.566)** lanțul le convertește în blocuri la un raport fix de 6 secunde per bloc, adică **100.800 de blocuri**, deci timpul real scurs urmează timpul efectiv al blocurilor (aproximativ 5,6 zile la blocurile actuale de ≈4,8 s de pe mainnet); planificați în blocuri, nu în zile. **De la v3.2.4**, un batch trimis de la înălțimea upgrade-ului încolo primește o fereastră măsurată în secunde de timp de bloc (7 zile întregi); batch-urile anterioare păstrează regula numărului de blocuri. Înălțimea upgrade-ului este 8.337.253 pe testnet (din 19 octombrie 2026) și 3.742.566 pe mainnet (23 octombrie 2026).

#### ZK (Zero-Knowledge) {#zk}

Rollup-urile ZK atașează fiecărui batch o dovadă criptografică de validitate, demonstrând corectitudinea tranziției de stare fără re-execuție.

* **Sistem de dovezi**: `snark` (dovezi succinte). `stark` este definit, dar cheile și batch-urile sale sunt refuzate din v3.2.8.
* **Secvențiator**: `dedicated` sau `shared`.
* **Finalitate**: La verificarea unei dovezi valide, fără fereastră de contestare.
* **Maturitate**: Batch-urile SNARK sunt verificate on-chain (Groth16 peste BLS12-381) față de o cheie de verificare stocată împreună cu rollup-ul (mesaje activate pe mainnet din lanțul v3.2.7). Au fost finalizate pe testnet; niciun rollup ZK nu există pe mainnet. Tratați decontarea ZK ca nefiind pregătită pentru producție. Consultați **[ZK / STARK & Withdrawals](/rollups/zk-stark-withdrawals)**.

#### Based {#based}

Rollup-urile de tip based deleagă secvențierea tranzacțiilor către proponenții QoreChain (L1), moștenind liveness-ul și rezistența la cenzură ale lanțului gazdă.

* **Sistem de dovezi**: `none` (proponenții L1 sunt sursa de adevăr pentru ordonare).
* **Secvențiator**: `based` (obligatoriu, impus prin validare on-chain).
* **Finalitate**: Urmează confirmarea lanțului gazdă.
* **Compromis**: Cel mai simplu model operațional, întrucât validatorii QoreChain se ocupă de secvențiere, cu prețul renunțării la controlul latenței oferit de un secvențiator dedicat.
* **Starea de astăzi**: de la v3.2.8, based sequencing este activ pe ambele rețele: lanțul ordonează postările rollup-ului și fiecare batch le consumă în ordine. Cine poate trimite batch-uri depinde de rollup (consultați [Based sequencing](/rollups/rdk-v328#based-sequencing)); pe un rollup cu decontare `based`, doar secvențiatorul rollup-ului trimite.

#### Sovereign {#sovereign}

Rollup-urile suverane rulează propriul consens și se auto-secvențiază. Ele își ancorează starea pe QoreChain pentru verificabilitate, dar nu depind de lanțul gazdă pentru finalitate.

* **Sistem de dovezi**: `none`.
* **Secvențiator**: gestionat autonom de rollup.
* **Finalitate**: Independentă, determinată de consensul propriu al rollup-ului.
* **Ancorarea stării**: Rădăcinile de stare sunt publicate pe QoreChain pentru transparență, dar lanțul gazdă nu le impune.

### Compatibilitatea sistemelor de dovezi

Modul de decontare restrânge sistemele de dovezi valide. Aceste perechi sunt impuse la crearea unui rollup.

| Mod de decontare | `fraud` | `snark` | `stark` | `none` |
| --------------- | :-----: | :-----: | :-----: | :----: |
| **optimistic**  | Obligatoriu | - | - | - |
| **zk**          | - | Acceptat | Refuzat din v3.2.8 | - |
| **based**       | - | - | - | Obligatoriu |
| **sovereign**   | - | - | - | Obligatoriu |

### Modurile de secvențiere {#sequencer-modes}

Secvențiatorul determină cine ordonează tranzacțiile în interiorul unui bloc de rollup înainte de decontare.

| Mod | Cine secvențiază | Observații |
| ---- | ------------- | ----- |
| **`dedicated`** | O singură adresă de operator desemnată | Latență minimă; necesită încredere în operator pentru liveness și ordonare corectă |
| **`shared`** | Un set de secvențiatori partajat | Ordonare distribuită în cadrul setului; supracost de coordonare ușor mai mare |
| **`based`** | Ordinea includerii pe QoreChain | Din v3.2.8, lanțul păstrează fiecare postare în inbox-ul rollup-ului, în ordine; obligatoriu pentru decontarea `based` și pentru `qledger-v1` |

:::note Ce este impus astăzi
Cine poate trimite un batch depinde de rollup. Pe un rollup `qledger-v1`, orice cont care deține un bond de submitter (1,000 QOR) poate trimite; pe un rollup `zk` Groth16 based, orice cont poate; altfel, secvențiatorul configurat sau, când nu este setat niciunul, creatorul. Consultați [Based sequencing](/rollups/rdk-v328#based-sequencing). Lanțul nu admite un roster de secvențiatori partajați, așa că `shared` este înregistrat doar în configurație.
:::

### Alegerea unei paradigme

| Dacă doriți... | Luați în considerare |
| -------------- | -------- |
| Cea mai simplă configurație operațională, cu validatorii QoreChain realizând secvențierea | **based** |
| Finalitate rapidă cu garanții criptografice (nu este pregătită pentru producție) | **zk** (`snark`) |
| Un model bine înțeles, cu soluționare economică a disputelor | **optimistic** (`fraud`) |
| Independență totală cu propriul consens, ancorat pentru verificabilitate | **sovereign** |

Nu știți de unde să începeți? RDK include **profiluri preset** care grupează aceste alegeri pentru categorii de aplicații uzuale; consultați **[Preset Profiles](/rollups/preset-profiles)**. Există un ajutor `suggest-profile`, dar în prezent returnează un fallback fix `defi` (iar `defi` nu poate fi folosit încă), deci alegeți din tabelul de profiluri.

## Pagini conexe

* [Deploying a Rollup](/rollups/deploying-a-rollup): lansați un rollup din CLI sau din RDK-ul TypeScript.
* [Preset Profiles](/rollups/preset-profiles): pachete gata configurate pentru categorii de aplicații uzuale.
* [Data Availability](/rollups/data-availability): routerul nativ de DA și stocarea blob-urilor.
* [ZK / STARK Withdrawals](/rollups/zk-stark-withdrawals): fluxuri de retragere susținute de dovezi.
* [Settlement receipts](/rollups/settlement-receipts), [Watchtower](/rollups/watchtower), [Multi-VM](/rollups/multi-vm) și [Why QoreChain RDK](/rollups/why).
