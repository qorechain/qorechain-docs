---
slug: /developer-guide/svm-v330
title: "SVM în v3.3.0: unelte Solana, Anchor și direcții cross-VM"
sidebar_label: SVM în v3.3.0
sidebar_position: 12
---

# SVM în v3.3.0: unelte Solana, Anchor și direcții cross-VM

Versiunea **v3.3.0** include lane-ul SVM (lane-ul care rulează programe Solana) și toate direcțiile cross-VM dintre EVM, SVM și QoreChain Native. Această pagină spune ce schimbă v3.3.0 pentru un dezvoltator care folosește unelte Solana, ce părți poți folosi astăzi și ce părți nu sunt deschise pe mainnet.

Nu repetă ghidul pas cu pas. Pentru dovada cheii, comenzile ferestrei, implementare și apel, citește [SVM pe testnet (v3.2.9)](/developer-guide/svm-testnet-v329). Această pagină adaugă faptele v3.3.0, comisionul care se aplică acum, ce a fost testat la 21 decembrie 2026 și o hartă Solana către EVM și Native.

## Unde este activ {#status}

| Rețea | Starea lane-ului SVM |
| ------- | --------------------- |
| Testnet `qorechain-diana` (v3.3.0) | **Activ acum.** `GET /qorechain/svm/v1/params` a returnat `enabled: true` și `deploy_mode: PERMISSIONLESS` la 21 decembrie 2026 |
| Mainnet `qorechain-vladi` | **Închis.** Aceeași interogare a returnat `enabled: false` la 21 decembrie 2026, înainte de upgrade. Lane-ul este inclus în v3.3.0 și **pornește închis pe mainnet la upgrade**. Se deschide pe mainnet pas cu pas prin guvernanță, cu voturi separate. Nu este stabilită nicio dată |

Tot ce se poate rula mai jos este rulat pe testnet. Nu planifica o lansare pe mainnet în jurul SVM până când un vot de guvernanță l-a deschis și citește mai întâi parametrii live:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

Primul răspuns (testnet, 21 decembrie 2026) a avut `enabled` `true`, `deploy_mode` `PERMISSIONLESS`, `max_cpi` `4`, `max_program_size` și `max_account_data_size` ambele `10485760` (10 MiB) și `compute_budget_max` `1400000`. Al doilea (mainnet) a avut `enabled` `false`.

## Ce schimbă v3.3.0 pentru dezvoltatorii SVM {#changes}

* **O semnătură Solana costă 0.05 QOR.** Tranzacția purtătoare a unei semnături Solana este evaluată la 500,000 de gaz, adică 0.05 QOR la prețul minim al gazului al lanțului de 0.1 uqor pe unitate de gaz. `getFeeForMessage` a returnat 50,000,000 de lamports pentru un transfer cu o semnătură la 21 decembrie 2026. Pe QoreChain, 1 „SOL” pe ecran este 1 QOR. Înainte de v3.3.0 acest comision era 0.045 QOR.
* **Direcțiile cross-VM sunt pornite.** Pe testnet, un contract QoreChain Native poate apela un program SVM, un program SVM poate apela EVM sau un contract Native (doar dacă guvernanța îl listează), iar puntea EVM poate apela înapoi apelantul. Vezi [Direcții cross-VM](#crossvm).
* **Există limite pentru fluxurile de valoare SVM.** Parametrii lor sunt pe testnet și setați la `0`, ceea ce înseamnă oprit. Vezi [Gardieni și limite](#guardians).
* **Politica de implementare.** Lane-ul testnet-ului are un mod de implementare. Acolo este `PERMISSIONLESS` (oricine poate implementa). Pe mainnet, lane-ul se deschide cu modul pe care îl setează guvernanța în votul de deschidere.
* **Adâncimea maximă a apelurilor între programe (CPI): 4.** Parametrul live `max_cpi` este 4 pe ambele rețele.

## Conectarea uneltelor Solana {#connect}

Endpoint-ul SVM este `https://svm-testnet.qore.host`. Îndreaptă linia de comandă Solana către el:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Folosește un fișier de configurare separat (`solana -C <file>`) dacă lucrezi și pe Solana propriu-zis, ca setările tale obișnuite să rămână neatinse.

### Metode testate {#methods}

Aceste apeluri au fost trimise la `https://svm-testnet.qore.host` la 21 decembrie 2026 și au returnat un răspuns normal:

| Metodă | Răspuns observat |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, cu id-ul lanțului `qorechain-diana` și hash-ul genesis |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | înălțimea lanțului (12,210,197 la primul apel). Un slot este un bloc |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | un blockhash base58 și `lastValidBlockHeight` cu 150 de blocuri înainte |
| `getBalance` | în lamports; pentru programul System a fost 1 |
| `getAccountInfo` (base64) | contul programului System, `executable` true |
| `getMinimumBalanceForRentExemption` | 8,017,920 de lamports pentru 1,024 de octeți |
| `getRecentPrioritizationFees` | o intrare cu comisionul 0 |
| `getFeeForMessage` | 50,000,000 de lamports pentru un transfer cu o semnătură |
| `simulateTransaction` | comisionul real, log-urile și unitățile consumate, atât cu un program Anchor, cât și cu programul System |
| `getTransaction` | `null` pentru o semnătură pe care lanțul nu o cunoaște |
| o metodă necunoscută | eroarea `-32601`, `method not found` |

Linia de comandă Solana a funcționat și prin `solana program show`, `solana program show --buffers`, `solana program dump` și `solana balance`. Lista completă a metodelor este la [Solana-Compatible JSON-RPC](/api-reference/json-rpc-solana-compatible). Metodele care nu apar în tabelul de mai sus nu au fost testate în această trecere. Pagina nu pretinde mai multă compatibilitate decât tabelul.

### Trimiterea unei tranzacții {#send}

**Endpoint-ul public retransmite tranzacții Solana**: `sendTransaction` pe `https://svm-testnet.qore.host` este acceptat odată ce cheia de semnare are o fereastră deschisă (vezi mai jos). La 21 decembrie 2026, operatorul endpoint-ului a trimis prin el transferuri de test cu linia de comandă Solana și acestea au fost finalizate cu tranzacția purtătoare `MsgSolanaTransaction` la codul 0 (de exemplu semnătura Solana `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, slotul 12,240,642). Mai devreme în aceeași zi, unul dintre cele două noduri din spatele endpoint-ului nu avea cheie de relayer și răspundea `-32603` (`this node relays no Solana transactions`). Aceasta a fost remediată, iar dacă vezi vreodată acest răspuns, trimite din nou cererea. Poți retransmite și din linia de comandă sau poți rula propriul gateway, așa cum este explicat în [Trimiterea fără gateway-ul public](/developer-guide/svm-testnet-v329#relay).

De ce are nevoie ruta de relay din linia de comandă, așa cum s-a măsurat la 21 decembrie 2026:

* Gaz purtător: `--gas 500000 --fees 50000uqor` a purtat un transfer cu o semnătură (399,312 de gaz folosit). `--gas 400000` a rămas fără gaz.
* Un purtător care are nevoie de mai mult de 500,000 de gaz, cum este instrucțiunea de implementare a unui program, cere ca tranzacția Solana să semneze un comision mai mare, deoarece purtătorul nu poate costa mai mult decât a semnat tranzacția Solana. `solana program deploy ... --with-compute-unit-price 30000000000` a făcut asta. Purtătorul său a folosit 1,054,047 de gaz. Eroarea gateway-ului indică prețul exact de setat, vezi [Comisioane](/developer-guide/svm-testnet-v329#fees).

### Fereastra de autorizare și dovada cheii {#window}

O cheie Solana acționează pentru contul tău QoreChain doar în interiorul unei ferestre pe care o deschizi cu cheia ta post-cuantică. v3.3.0 nu schimbă nicio regulă a ferestrei din v3.2.9: blocuri de la 1 la 17,280, tranzacții de la 1 la 1,000, o limită de valoare, până la 16 programe listate și o dovadă a cheii pe care cheia Solana o semnează singură. Textul dovezii și comenzile sunt în [SVM pe testnet](/developer-guide/svm-testnet-v329#step-proof).

Observat la 21 decembrie 2026:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` urmată de `tx pqc cosign` a deschis o fereastră (tranzacția `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, înălțimea 12,210,249). Fereastra a fost citită înapoi cu `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000 (uqor).
* Deschiderea unei a doua ferestre pentru aceeași cheie a funcționat, iar comanda a citit singură următorul nonce (`key_proof_nonce` era `1` după prima fereastră). Noua fereastră o înlocuiește pe cea veche.
* Fereastra numără comisionul fiecărei tranzacții admise. O implementare de aproximativ 130 de tranzacții de scriere la 0.05 QOR fiecare a consumat o fereastră de 10 QOR într-o singură implementare, deci planifică valoarea pentru scrieri, rent și transferuri.
* O fereastră are nevoie de o cheie post-cuantică înregistrată. Vezi [Key Registration](/developer-guide/key-registration).

Folosirea dintr-un wallet: **Phantom și alte wallet-uri Wallet Standard nu au fost testate în această trecere.** Wallet-ul tău semnează o tranzacție Ed25519 ca orice tranzacție Solana, dar cheia trebuie să aibă mai întâi o fereastră deschisă.

## Implementarea unui program Anchor {#anchor}

Toolchain folosit la 21 decembrie 2026: `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0 (platform tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build` a produs `target/deploy/hello.so` de 127,816 de octeți. Id-ul programului este cel din `declare_id!` și din `target/deploy/hello-keypair.json`.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

De ce aceste flag-uri: `--skip-feature-verify` pentru că altfel unealta verifică ELF-ul față de un set de funcționalități ale Solana însăși, `--use-rpc` ca confirmarea să fie interogată prin HTTP, `--with-compute-unit-price` pentru instrucțiunea mare de implementare (vezi mai sus). Cheia de implementare este o cheie Solana obișnuită pe care ai alimentat-o din fereastră, ca în ghidul pas cu pas.

Ce s-a întâmplat pe testnet (21 decembrie 2026), cu un cont de unică folosință:

| Element | Valoare |
| ---- | ----- |
| Id-ul programului | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| Dimensiune | 127,816 de octeți, citit înapoi identic cu `solana program dump` |
| Cost de scriere | 0.05 QOR per tranzacție de scriere; buffer-ul a necesitat aproximativ 130 de scrieri |
| Rent reținut pentru datele programului | 0.89080344 QOR (rambursabil când programul este închis) |
| Tranzacția de implementare (purtător) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, înălțimea 12,211,146, cod 0, 1,054,047 de gaz |
| Semnătura Solana a implementării | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

Note din această rulare:

* **Când am rulat acest test, endpoint-ul public încă nu retransmitea** (retransmite începând mai târziu în ziua de 21 decembrie 2026), deci fiecare scriere a trecut printr-un mic gateway local care a predat fiecare tranzacție semnată relay-ului din linia de comandă (`tx svm solana-tx`, apoi `tx pqc cosign`). Aceasta este o configurație de test a mea, nu o funcționalitate de produs. O configurație normală rulează un gateway cu o cheie de relayer, vezi linkul de mai sus.
* **Scrierile pot fi refuzate când le trimiți repede.** 37 din aproximativ 130 de scrieri au eșuat o dată în rularea mea, iar `solana` a afișat fraza seed a buffer-ului pentru a relua cu `--buffer`. După recuperarea cheii buffer-ului și reluare, implementarea a trecut. Scrie mai întâi buffer-ul, verifică-l, apoi implementează din buffer, așa cum spune ghidul pas cu pas.
* **`anchor deploy` în sine nu a fost rulat în această trecere.** Programul a fost implementat cu `solana program deploy`, pe care îl apelează `anchor deploy`. Consideră `anchor deploy` netestat aici.
* **Apelarea programului:** o simulare a instrucțiunii `initialize` din șablon, fără conturile ei, a rulat programul și a returnat eroarea Anchor `AccountNotEnoughKeys` (3005), după 1,920 de unități de calcul. Asta arată că programul s-a încărcat și a rulat. Un apel reușit al unei instrucțiuni cu conturile corecte **nu** a fost făcut în această trecere.

## Direcții cross-VM {#crossvm}

Apelurile cross-VM rulează într-o singură tranzacție. Dacă orice etapă eșuează, tot ce s-a făcut în acea tranzacție este anulat. Coada (`async`) este o cale separată, vezi [Cross-VM Calls Reference](/developer-guide/cross-vm-reference). Limita mesajului este 65,536 de octeți, iar un apel pus la coadă expiră după 100 de blocuri. Apelurile nu sunt deschise pentru orice contract: lista de permisiuni de guvernanță `bridge_allowed_targets` decide la ce contracte și programe poate ajunge puntea EVM.

Citit pe testnet la 21 decembrie 2026:

* `GET /qorechain/crossvm/v1/params`: `enabled` `true`, opt intrări `cosmwasm:` și `svm:11111111111111111111111111111111` (programul System) în `bridge_allowed_targets`, și **`svm_outbound_programs` gol**.
* Lista circuit breaker-ului conținea doar `/cosmwasm.wasm.v1.MsgStoreCode`, deci `MsgCrossVMCall`, `MsgExecuteProgram` și `MsgSolanaTransaction` nu erau oprite.
* Precompilarea punții EVM `0x0901` era în lista precompilărilor active. Și `0x0A01`, `0x0A02` și `0x0C01` erau active.
* Toate comutatoarele de protocol cross-VM din v3.3.0 se citeau ca pornite, inclusiv comutatorul pentru callback și cel care permite unui program SVM să plătească valoare din propria autoritate.

| Direcție | Testnet (v3.3.0) | Mainnet la upgrade |
| --------- | ---------------- | ---------------------- |
| Cont EVM sau contract către SVM, prin `0x0901` | Disponibilă pentru programe din lista de permisiuni; un cont fără cod are nevoie de o fereastră EVM și de o fereastră SVM cu buget de punte | Închisă: nicio precompilare statică nu este activă la upgrade, lista de permisiuni este goală, iar lane-ul SVM este închis |
| Contract EVM către SVM cu callback, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | Funcția există în v3.3.0, `targetVM` este 1 (QoreChain Native) sau 2 (SVM). **Nu a fost apelată în această trecere** | Funcția este inclusă la upgrade, dar se ajunge la ea prin `0x0901`, care este închisă, deci nu poate fi folosită încă pe mainnet |
| Cont Native (adresă de 20 de octeți) către SVM, `MsgCrossVMCall` | Disponibilă, ca mesaj propriu al contului | Închisă (`MsgCrossVMCall` este oprit, lane-ul SVM este închis) |
| Contract QoreChain Native către SVM | Disponibilă; contractul semnează pe partea SVM ca o adresă derivată pentru el | Închisă odată cu lane-ul SVM |
| Program SVM către EVM sau QoreChain Native | Doar pentru programele pe care guvernanța le listează în `svm_outbound_programs`; **niciunul nu era listat la 21 decembrie 2026**, deci niciun program nu poate | Închisă |

Cum se face apelul dintr-un program SVM: programul invocă programul nativ `QoreXVM111111111111111111111111111111111111` prin CPI. Singurul lui cont este un PDA pentru care programul apelant semnează. Un signer de wallet nu este niciodată acceptat acolo. Cel mult 4 astfel de apeluri per instrucțiune. Răspunsul țintei nu este returnat programului, apare în evenimente. Această direcție **nu a fost rulată** în această trecere, deoarece niciun program nu este listat.

Rulare de test la 21 decembrie 2026: un `MsgCrossVMCall` din contul meu către programul Memo (`qorechaind tx crossvm call svm <program> --payload <hex>`) a ajuns la motorul SVM, iar programul a refuzat payload-ul meu (`svm error 15: invalid instruction data`, tranzacția `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, înălțimea 12,211,181). Payload-ul unui apel cross-VM către un program SVM este codificarea instrucțiunii cross-VM (conturi cu flag-uri signer și writable, apoi datele instrucțiunii), iar eu am trimis text brut. Un apel cu codificare corectă către programul Memo a reușit la 23 noiembrie 2026 (vezi [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability#who-can-call-what)). Nu l-am repetat în această trecere.

## Gardieni și limite {#guardians}

* **Gardienii pot opri un flux. Doar guvernanța îl poate redeschide.** Un flux oprit este o intrare de circuit breaker. Pe testnet, lista avea o intrare la 21 decembrie 2026 (încărcarea de contracte), deci niciun flux SVM sau cross-VM nu era oprit. O oprire de gardian nu a fost testată în această trecere.
* **Există limite pentru fluxurile de valoare SVM și sunt oprite pe testnet.** Parametrii `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor` și `max_account_outflow_share_bps` se citeau toți `0` pe testnet la 21 decembrie 2026. `0` înseamnă că limita este oprită. O valoare peste 0 o pornește. Pe mainnet lane-ul este închis, iar guvernanța setează aceste limite când deschide lane-ul.
* Parametrii de custodie `max_custody_uqor`, `max_custody_hard_uqor` și `max_account_excess_uqor` au valori nenule pe testnet; citește valorile live înainte să te bazezi pe ele.

## Starea pe mainnet {#mainnet}

* Lane-ul SVM: **închis** (`enabled: false`). Face parte din v3.3.0 și pornește închis la upgrade. Se deschide pas cu pas prin guvernanță, cu voturi separate. Până atunci, `sendTransaction`, implementările și fiecare direcție SVM a apelurilor cross-VM sunt refuzate.
* Apelurile cross-VM către SVM: închise odată cu lane-ul.
* `executeCrossVMCallWithCallback` este inclusă la upgrade; precompilarea punții prin care trece nu este activă pe mainnet la upgrade.
* Nimic altceva nu se schimbă: soldurile, adresele, denominația (`uqor`, 6 zecimale) și id-ul lanțului rămân aceleași.

## Netestat în această trecere {#not-tested}

* Phantom și alte wallet-uri Wallet Standard.
* `anchor deploy` (programul a fost implementat cu `solana program deploy`).
* Un apel reușit al unei instrucțiuni a programului Anchor implementat.
* `executeCrossVMCallWithCallback` și EVM către SVM prin `0x0901` sub v3.3.0.
* SVM către EVM și SVM către QoreChain Native (niciun program nu este listat).
* O oprire de gardian și o limită peste 0.

## Vezi și {#see-also}

* [SVM pe testnet (v3.2.9)](/developer-guide/svm-testnet-v329): ghidul complet, dovada cheii, fereastra, erori.
* [SVM Lane (v3.2.8)](/developer-guide/svm-lane-v328): starea lane-ului, rent și limite de custodie.
* [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability) și [Cross-VM Calls Reference](/developer-guide/cross-vm-reference).
* [Upgrade la v3.3.0](/developer-guide/upgrade-v330).
* [Post-Quantum Signing](/developer-guide/post-quantum-signing) și [Key Registration](/developer-guide/key-registration).
