---
slug: /appendix/faq
title: Întrebări frecvente
sidebar_label: Întrebări frecvente
sidebar_position: 5
---

# Întrebări frecvente

Întrebări generale despre QoreChain, cu răspunsuri din documentație. Fiecare răspuns trimite către pagina de referință pentru detalii complete. Pentru întrebări specifice SDK-ului, vezi [Întrebări frecvente SDK](/sdk/faq).

### Este mainnet-ul live?

Da. Mainnet-ul QoreChain (lanțul `qorechain-vladi`, EVM chain ID 9801) este live (lansat public prima dată la 7 iunie 2026; lanțul a fost ulterior repornit, iar blocul 1 al lanțului actual este datat 29 iunie 2026). Rulează versiunea v3.3.0 (aplicată la înălțimea 4.881.500 pe 22 decembrie 2026 prin propunerea de guvernanță 22; v3.2.10 fusese aplicată la înălțimea 4.653.500 pe 9 decembrie 2026 prin propunerea de guvernanță expedited 21; v3.2.9 fusese aplicată la înălțimea 4.420.000 pe 26 noiembrie 2026, prin propunerea 18). Testnet-ul, `qorechain-diana`, rulează v3.3.0 din 8 decembrie 2026 (înălțimea 11.529.500; v3.2.10 din 24 noiembrie, la înălțimea 10.654.800). Vezi [Rețele](/appendix/networks) și [Conectarea la mainnet](/getting-started/connecting-to-mainnet).

### Care sunt chain ID-urile și EVM chain ID-urile?

Mainnet-ul este lanțul Cosmos `qorechain-vladi` cu EVM chain ID **9801** (hex `0x2649`); testnet-ul este `qorechain-diana` cu EVM chain ID **9800** (hex `0x2648`). Vezi [Rețele](/appendix/networks) pentru tabelul complet.

### Cum sunt distribuite comisioanele de tranzacție?

Pe mainnet, comisioanele colectate sunt împărțite **37% validatorilor, 30% arse, 20% trezoreriei comunitare, 10% stakerilor și 3% nodurilor light**. Împărțirea se aplică întregii sume din colectorul de comisioane, care include și emisia epocii. Testnet-ul folosește în prezent alte cote (40 validatori, 10 ardere, 20 trezorerie, 12 stakeri, 3 noduri light, 15 dezvoltatori, citite la 11 decembrie 2026). Vezi [Tokenomics](/architecture/tokenomics#fee-distribution).

### Ce este PRISM?

PRISM este stratul de optimizare prin învățare prin întărire integrat în QoreChain Consensus Engine. Observă metricile rețelei și propune ajustări deterministe ale parametrilor de consens sub controale de siguranță de tip întrerupător de circuit. Astăzi rulează în mod de observare: nu este încărcată nicio politică antrenată, așa că nu modifică niciun parametru. Vezi [PRISM Consensus Engine](/architecture/prism-consensus-engine).

### Este bridge-ul cross-chain live?

Nu. Modulul de bridge este implementat, dar toate cele 37 de configurații de lanț sunt în așteptare și nu a fost creată nicio operațiune de bridge. Mainnet-ul nu are niciun validator de bridge și niciun canal IBC. Testnet-ul are trei validatori de bridge înregistrați pentru testare și zece canale de transfer ICS-20 deschise către rețele de test publice (verificat la 11 decembrie 2026). Bridge-ul este conceput în jurul a 37 de configurații de lanț și până la 8 contrapărți IBC; tratați aceste ținte ca intenție de design. Vezi [Arhitectura bridge-ului](/architecture/bridge-architecture).

### Cum conectez un portofel?

Folosiți portofelul oficial [QoreX](/qorex/overview) sau adăugați o rețea QoreChain la un portofel EVM folosind EVM chain ID-urile (9801 mainnet, 9800 testnet). Vezi [Configurarea portofelului](/getting-started/wallet-setup).

### Cum obțin tokenuri de testnet?

Folosiți faucet-ul de testnet din Dashboard. Vezi [Faucet Dashboard](/dashboard/faucet) și [Conectarea la testnet](/getting-started/connecting-to-testnet).

### Ce sunt fUSD, fETH și fBTC?

Tokenuri de test disponibile doar pe testnet (FestUSD, FestETH și FestBTC, cu 6, 18 și 8 zecimale), create pentru builder fest. Nu au nicio valoare, nu există pe mainnet și sunt păstrate ca monede bank, cu denominațiile sensibile la majuscule `erc20:<contract address>`. Faucet-ul de testnet le poate trimite împreună cu un claim de QOR. Vezi [Tokenuri de test Fest](/dashboard/faucet#fest-tokens).

### Cum rulez un nod, un validator sau un nod light?

Pentru un nod complet, vezi [Rularea unui nod](/developer-guide/running-a-node). Pentru un validator, vezi [Rularea unui validator](/developer-guide/running-a-validator). Pentru un nod light, vezi [Nod light](/light-node/overview); înregistrarea pentru programul de recompense al nodurilor light este deschisă și condiționată de licență, iar la 11 decembrie 2026 erau înregistrate patru noduri light pe fiecare rețea, dintre care trei active pe mainnet ([stare](/light-node/overview#reward-program-status)).

### Ce schemă de semnătură folosește QoreChain?

QoreChain folosește o schemă hibridă post-cuantică care combină **secp256k1 (ECDSA)** clasic cu **ML-DSA-87 (Dilithium-5)** post-cuantic. Această schemă hibridă este obligatorie implicit pe calea de tranzacții Cosmos, cu modul de aplicare controlat prin guvernanță. Pe banda EVM semnătura rămâne secp256k1, iar un cont trebuie să dețină în plus o cheie ML-DSA înregistrată și o fereastră de autorizare deschisă (începând cu v3.2.0). Un cont este protejat post-cuantic abia după ce și-a înregistrat cheia ML-DSA-87; prima înregistrare este semnată doar cu cheia clasică (bootstrap-ul documentat), așa că înregistrați-o înainte ca contul să dețină fonduri semnificative. Vezi [Securitate post-cuantică](/architecture/post-quantum-security).

Semnarea blocurilor este separată. Pe mainnet, de la blocul 4,924,700 (24 decembrie 2026), fiecare validator semnează cu ML-DSA-65 alături de Ed25519. De la acel bloc, fiecare vot de validator trebuie să poarte o semnătură Ed25519 validă și o semnătură ML-DSA-65 validă, iar voturile doar clasice sunt refuzate. Un bloc are nevoie de semnături post-cuantice de la mai mult de două treimi din puterea de vot. Semnăturile pentru blocul H sunt purtate în blocul H+1, în `pq_last_commit`, așa că [blocul 4,924,701](https://rpc.qore.host/block?height=4924701) (24 decembrie 2026, 19:38:13 UTC) este primul bloc care le poartă. Pe testnet, semnăturile de bloc ML-DSA-65 sunt active de la blocul 11,572,700 (9 decembrie 2026). Aceasta privește doar semnăturile de bloc ale validatorilor: commit-ul clasic pe care îl văd clienții ușori și IBC este neschimbat.

### De ce este refuzată tranzacția mea EVM cu „no open EVM authorisation window"?

Începând cu v3.2.0, banda EVM admite o tranzacție doar de la un cont care are o cheie post-cuantică înregistrată și o fereastră de autorizare deschisă. Deschide o fereastră cu o tranzacție pe banda Cosmos cu semnătură hibridă ML-DSA-87 (FIPS 204), apoi reîncearcă. Vezi [Fereastra de autorizare EVM](/getting-started/first-transaction#evm-window).

### Câți validatori are mainnet-ul?

Opt validatori bonded la 11 decembrie 2026, cu aproximativ 68,3 milioane de QOR bonded (setul activ poate cuprinde până la 100). Testnet-ul are patru. Citiți setul live la `GET /cosmos/staking/v1beta1/validators` pe `https://api.qore.host`.

### Ce timp de bloc ar trebui să mă aștept?

Aproximativ 4,8 secunde pe mainnet și aproximativ 1,5 secunde pe testnet (medii măsurate, 11 decembrie 2026). Timpul de bloc este stabilit de configurația nodurilor validatorilor.

### Este xQORE disponibil?

Încă nu. Modulul de contabilitate există, dar tranzacțiile de blocare și deblocare nu sunt conectate la rețelele live. Vezi [Tokenomics](/architecture/tokenomics#x-xqore).

### Este oferta de QOR fixă?

Oferta la genesis a fost de 4.420.000.000 QOR. Emisia de staking este bătută sub un plafon cumulativ strict de 590.000.000 QOR (86.000 QOR per epocă începând cu propunerea de guvernanță 10, octombrie 2026), iar arderile elimină definitiv tokenuri. Vezi [Tokenomics](/architecture/tokenomics#supply-and-emission).

### Cum construiesc un rollup?

Folosiți QoreChain Rollup Development Kit. Vezi [Rollup-uri](/rollups/overview) și referința de arhitectură [Rollup Development Kit](/architecture/rollup-development-kit).

### Cum construiesc un dApp?

Folosiți [QoreChain SDK](/sdk/overview), SDK-ul public pentru construirea de aplicații pe QoreChain în mediile sale de execuție EVM, SVM și QoreChain Native.

### Unde pot pune întrebări?

Botul comunitar QCAIA răspunde la întrebări pe Discord ([discord.gg/qorechain](https://discord.gg/qorechain)) și Telegram ([t.me/QoreChainCommunity](https://t.me/QoreChainCommunity)). Vezi [Botul comunitar QCAIA](/qcaia/overview).


### Există un al doilea EVM RPC pentru testnet, operat independent? {#testnet-second-evm-rpc}

Nu în prezent. `https://evm-testnet.qore.host` este singurul EVM JSON-RPC public pentru `qorechain-diana`, iar punctele finale publice ale testnet-ului sunt rulate de echipa QoreChain. Compararea lor verifică interfețe diferite, nu operatori independenți.

Pentru o verificare cu adevărat independentă, rulați propriul nod de testnet cu JSON-RPC activat și interogați-l direct. Pagina [Conectarea la rețeaua de test](/getting-started/connecting-to-testnet) are binarul, genesis-ul, partenerii și state sync. Folosiți state sync: sentry-ul public păstrează doar blocurile recente.

Pentru verificări încrucișate rapide puteți folosi RPC-ul de consens `https://rpc-testnet.qore.host` (blocuri, tranzacții după hash), REST `https://api-testnet.qore.host` (conturi, solduri, starea modulelor), EVM WebSocket `wss://evm-ws-testnet.qore.host` și exploratorul de la [explore.qore.network](https://explore.qore.network), comutat pe Testnet.

### Ce se întâmplă dacă deschid o fereastră EVM nouă în timp ce alta este încă activă? {#new-evm-window}

Fereastra nouă o înlocuiește pe cea activă, așa că nu trebuie să o închideți mai întâi pe cea veche. Un cont are o singură fereastră la un moment dat.

Fereastra nouă începe cu `usedTxs` și `usedValue` la zero. Expirarea, `maxTxs` și `maxValue` ale ei vin doar din noul mesaj. Nimic nu se transferă din fereastra veche.

Și domeniul este înlocuit în întregime. Dacă noul mesaj listează `allowed_targets`, fereastra permite doar tranzacții către acele adrese și refuză crearea de contracte, așa că terminați implementările înainte de a deschide o astfel de fereastră. Dacă noul mesaj nu are o listă, fereastra nouă nu are niciuna, chiar dacă cea veche avea una. După difuzare, verificați rezultatul cu interogarea ferestrei EVM sau în evenimentul `pqc_evm_window_opened`. Vezi [Referință fereastră EVM](/developer-guide/evm-window-reference).

### Cum fac ca al meu contract CosmWasm să fie stocat și permis pentru apeluri între VM-uri pe testnet? {#testnet-cosmwasm-allowlist}

Pe testnet, încărcarea codului CosmWasm trece prin guvernanță. Trimiteți o propunere care deschide încărcarea codului, stochează codul dumneavoastră și închide la loc încărcarea, în aceeași formă ca propunerile anterioare care au trecut (de exemplu 27 și 50). Publicați sursa, un build reproductibil și sha256-ul fișierului wasm, ca alții să îl poată verifica. O propunere obișnuită cere un depozit de 10 QOR și are un vot de 4 ore. Una accelerată cere 50 QOR, are un vot de 1 oră și are nevoie de o pondere mai mare a voturilor pentru.

După ce codul este stocat și contractul este instanțiat, o a doua propunere îl adaugă în lista de permisiuni între VM-uri (`bridge_allowed_targets`, cu o fixare în `bridge_target_pins`), cum a făcut propunerea 40. Un contract cu un alt admin decât guvernanța trebuie fixat. Acea propunere înlocuiește toți parametrii modulului, așa că copiați valorile curente de la `https://api-testnet.qore.host/qorechain/crossvm/v1/params` și adăugați intrarea dumneavoastră. Contractul trebuie să existe deja când se execută propunerea.

Postați numărul propunerii în canalul builderilor din fest când o trimiteți, ca validatorii de testnet să o poată analiza și vota înainte de încheierea votului. Pașii compleți, cu fișierele și comenzile exacte, sunt în [Propuneri de guvernanță pentru contracte](/developer-guide/governance-proposals-contracts).

## Resurse conexe

* [Rețele](/appendix/networks) — referință pentru chain ID-uri, porturi și endpoint-uri.
* [Ce este QoreChain](/introduction/what-is-qorechain) — prezentarea generală a platformei.
* [Botul comunitar QCAIA](/qcaia/overview) — pune întrebări pe Discord și Telegram.
