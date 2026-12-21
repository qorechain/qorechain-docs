---
slug: /developer-guide/svm-v330
title: "SVM in v3.3.0: strumenti Solana, Anchor e direzioni cross-VM"
sidebar_label: SVM in v3.3.0
sidebar_position: 12
---

# SVM in v3.3.0: strumenti Solana, Anchor e direzioni cross-VM

La release **v3.3.0** porta la lane SVM (la lane che esegue programmi Solana) e tutte le direzioni cross-VM tra EVM, SVM e QoreChain Native. Questa pagina dice che cosa v3.3.0 cambia per uno sviluppatore che usa strumenti Solana, quali parti si possono usare oggi e quali non sono aperte sulla mainnet.

Non ripete la guida passo passo. Per la prova della chiave, i comandi della finestra, il deploy e la chiamata, leggi [SVM sulla testnet (v3.2.9)](/developer-guide/svm-testnet-v329). Questa pagina aggiunge i fatti di v3.3.0, la commissione che si applica ora, che cosa è stato testato il 21 dicembre 2026 e una mappa da Solana a EVM e Native.

## Dove è attivo {#status}

| Rete | Stato della lane SVM |
| ------- | --------------------- |
| Testnet `qorechain-diana` (v3.3.0) | **Attiva ora.** `GET /qorechain/svm/v1/params` ha restituito `enabled: true` e `deploy_mode: PERMISSIONLESS` il 21 dicembre 2026 |
| Mainnet `qorechain-vladi` | **Chiusa.** La stessa query ha restituito `enabled: false` il 21 dicembre 2026, prima dell'aggiornamento. La lane è integrata in v3.3.0 e **parte chiusa sulla mainnet all'aggiornamento**. Si apre sulla mainnet passo dopo passo tramite la governance, con voti separati. Nessuna data è fissata |

Tutto ciò che segue e che puoi eseguire è eseguito sulla testnet. Non pianificare un lancio sulla mainnet attorno all'SVM finché un voto di governance non l'ha aperta, e leggi prima i parametri live:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

La prima risposta (testnet, 21 dicembre 2026) aveva `enabled` `true`, `deploy_mode` `PERMISSIONLESS`, `max_cpi` `4`, `max_program_size` e `max_account_data_size` entrambi `10485760` (10 MiB), e `compute_budget_max` `1400000`. La seconda (mainnet) aveva `enabled` `false`.

## Cosa cambia v3.3.0 per gli sviluppatori SVM {#changes}

* **Una firma Solana costa 0.05 QOR.** La transazione portante di una firma Solana è prezzata a 500,000 gas, cioè 0.05 QOR al prezzo minimo del gas della chain di 0.1 uqor per gas. `getFeeForMessage` ha restituito 50,000,000 lamport per un trasferimento con una firma il 21 dicembre 2026. Su QoreChain 1 "SOL" sullo schermo è 1 QOR. Prima di v3.3.0 questa commissione era 0.045 QOR.
* **Le direzioni cross-VM sono attive.** Sulla testnet, un contratto QoreChain Native può chiamare un programma SVM, un programma SVM può chiamare l'EVM o un contratto Native (solo se la governance lo elenca), e il bridge EVM può richiamare il chiamante. Vedi [Direzioni cross-VM](#crossvm).
* **Esistono limiti sui flussi di valore SVM.** I parametri relativi sono sulla testnet e impostati a `0`, che significa disattivati. Vedi [Guardiani e limiti](#guardians).
* **Politica di deploy.** La lane della testnet ha una modalità di deploy. Lì è `PERMISSIONLESS` (chiunque può fare il deploy). Sulla mainnet, la lane si apre con la modalità che la governance imposta nel voto di apertura.
* **Profondità massima delle chiamate tra programmi (CPI): 4.** Il parametro live `max_cpi` è 4 su entrambe le reti.

## Collegare gli strumenti Solana {#connect}

L'endpoint SVM è `https://svm-testnet.qore.host`. Punta la riga di comando di Solana su di esso:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Usa un file di configurazione separato (`solana -C <file>`) se lavori anche su Solana stessa, così le tue impostazioni normali restano intatte.

### Metodi testati {#methods}

Queste chiamate sono state inviate a `https://svm-testnet.qore.host` il 21 dicembre 2026 e hanno restituito una risposta normale:

| Metodo | Risposta vista |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, con l'id della chain `qorechain-diana` e l'hash di genesi |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | l'altezza della chain (12,210,197 alla prima chiamata). Uno slot è un blocco |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | un blockhash base58 e `lastValidBlockHeight` 150 blocchi più avanti |
| `getBalance` | in lamport; per il programma System era 1 |
| `getAccountInfo` (base64) | l'account del programma System, `executable` true |
| `getMinimumBalanceForRentExemption` | 8,017,920 lamport per 1,024 byte |
| `getRecentPrioritizationFees` | una voce con commissione 0 |
| `getFeeForMessage` | 50,000,000 lamport per un trasferimento con una firma |
| `simulateTransaction` | la commissione reale, i log e le unità consumate, sia con un programma Anchor sia con il programma System |
| `getTransaction` | `null` per una firma che la chain non conosce |
| un metodo sconosciuto | errore `-32601`, `method not found` |

La riga di comando di Solana ha funzionato anche con `solana program show`, `solana program show --buffers`, `solana program dump` e `solana balance`. L'elenco completo dei metodi è in [JSON-RPC compatibile con Solana](/api-reference/json-rpc-solana-compatible). I metodi non elencati nella tabella sopra non sono stati testati in questo passaggio. La pagina non dichiara più compatibilità di quella della tabella.

### Inviare una transazione {#send}

L'**endpoint pubblico inoltra le transazioni Solana**: `sendTransaction` su `https://svm-testnet.qore.host` viene accettato una volta che la chiave di firma ha una finestra aperta (vedi sotto). Il 21 dicembre 2026 l'operatore dell'endpoint ha inviato transfer di prova attraverso di esso con la riga di comando Solana e sono stati finalizzati con la transazione carrier `MsgSolanaTransaction` con codice 0 (per esempio la firma Solana `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, slot 12,240,642). Prima, lo stesso giorno, uno dei due nodi dietro l'endpoint non aveva una chiave relayer e rispondeva `-32603` (`this node relays no Solana transactions`); è stato corretto, e se dovessi mai vedere questa risposta, invia di nuovo la richiesta. Puoi anche fare da relay dalla riga di comando o eseguire un tuo gateway, come spiegato in [Inviare senza il gateway pubblico](/developer-guide/svm-testnet-v329#relay).

Cosa richiede la route con relay da riga di comando, come misurato il 21 dicembre 2026:

* Gas del carrier: `--gas 500000 --fees 50000uqor` ha trasportato un trasferimento con una firma (399,312 gas usati). `--gas 400000` ha esaurito il gas.
* Un carrier che richiede più di 500,000 gas, come l'istruzione di deploy di un programma, richiede che la transazione Solana firmi una commissione più alta, perché il carrier non può costare più di quanto la transazione Solana ha firmato. `solana program deploy ... --with-compute-unit-price 30000000000` lo ha fatto. Il suo carrier ha usato 1,054,047 gas. L'errore del gateway indica il prezzo esatto da impostare, vedi [Commissioni](/developer-guide/svm-testnet-v329#fees).

### La finestra di autorizzazione e la prova della chiave {#window}

Una chiave Solana agisce per il tuo account QoreChain solo dentro una finestra che apri con la tua chiave post-quantistica. v3.3.0 non cambia nessuna delle regole della finestra di v3.2.9: blocchi da 1 a 17,280, transazioni da 1 a 1,000, un limite di valore, fino a 16 programmi elencati, e una prova della chiave che la chiave Solana firma da sé. Il testo della prova e i comandi sono in [SVM sulla testnet](/developer-guide/svm-testnet-v329#step-proof).

Visto il 21 dicembre 2026:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` seguito da `tx pqc cosign` ha aperto una finestra (transazione `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, altezza 12,210,249). La finestra è stata riletta con `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000 (uqor).
* Aprire una seconda finestra per la stessa chiave ha funzionato e il comando ha letto da sé il nonce successivo (`key_proof_nonce` era `1` dopo la prima finestra). La nuova finestra sostituisce la vecchia.
* La finestra conteggia la commissione di ogni transazione ammessa. Un deploy di circa 130 transazioni di scrittura a 0.05 QOR ciascuna ha esaurito una finestra da 10 QOR in un solo deploy, quindi pianifica il valore per le scritture, la rent e i trasferimenti.
* Una finestra richiede una chiave post-quantistica registrata. Vedi [Registrazione della chiave](/developer-guide/key-registration).

Usarlo da un wallet: **Phantom e altri wallet Wallet Standard non sono stati testati in questo passaggio.** Il tuo wallet firma una transazione Ed25519 come qualsiasi transazione Solana, ma la chiave deve prima avere una finestra aperta.

## Fare il deploy di un programma Anchor {#anchor}

Toolchain usata il 21 dicembre 2026: `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0 (platform tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build` ha prodotto `target/deploy/hello.so` di 127,816 byte. L'id del programma è quello in `declare_id!` e in `target/deploy/hello-keypair.json`.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

Perché questi flag: `--skip-feature-verify` perché altrimenti lo strumento controlla l'ELF rispetto a un insieme di funzioni di Solana stessa, `--use-rpc` perché la conferma venga interrogata via HTTP, `--with-compute-unit-price` per la grande istruzione di deploy (vedi sopra). La chiave del deployer è una normale chiave Solana che hai finanziato dalla finestra, come nella guida passo passo.

Cosa è successo sulla testnet (21 dicembre 2026), con un account usa e getta:

| Voce | Valore |
| ---- | ----- |
| Id del programma | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| Dimensione | 127,816 byte, riletti identici con `solana program dump` |
| Costo di scrittura | 0.05 QOR per transazione di scrittura; il buffer ha richiesto circa 130 scritture |
| Rent trattenuta per i dati del programma | 0.89080344 QOR (rimborsabile quando il programma viene chiuso) |
| Transazione di deploy (carrier) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, altezza 12,211,146, codice 0, 1,054,047 gas |
| Firma Solana del deploy | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

Note da questa esecuzione:

* **Quando ho eseguito questa prova, l'endpoint pubblico non faceva ancora da relay** (lo fa dal tardo 21 dicembre 2026), quindi ogni scrittura è passata da un piccolo gateway locale che consegnava ogni transazione firmata al relay da riga di comando (`tx svm solana-tx`, poi `tx pqc cosign`). È una configurazione di test mia, non una funzione del prodotto. Una configurazione normale esegue un gateway con una chiave relayer, vedi il link sopra.
* **Le scritture possono essere rifiutate se le invii in fretta.** 37 su circa 130 scritture sono fallite una volta nella mia esecuzione e `solana` ha stampato la seed phrase del buffer con cui riprendere con `--buffer`. Dopo aver recuperato la chiave del buffer e ripreso, il deploy è andato a buon fine. Scrivi prima il buffer, controllalo, poi fai il deploy dal buffer, come dice la guida passo passo.
* **`anchor deploy` in sé non è stato eseguito in questo passaggio.** Il programma è stato distribuito con `solana program deploy`, che è ciò che `anchor deploy` richiama. Considera `anchor deploy` non testato qui.
* **Chiamare il programma:** una simulazione dell'istruzione `initialize` del template senza i suoi account ha eseguito il programma e restituito l'errore Anchor `AccountNotEnoughKeys` (3005), dopo 1,920 compute unit. Questo mostra che il programma è stato caricato ed eseguito. Una chiamata riuscita di un'istruzione con gli account giusti **non** è stata fatta in questo passaggio.

## Direzioni cross-VM {#crossvm}

Le chiamate cross-VM vengono eseguite in un'unica transazione. Se una qualsiasi tappa fallisce, tutto in quella transazione viene annullato. La coda (`async`) è un percorso separato, vedi [Riferimento delle chiamate cross-VM](/developer-guide/cross-vm-reference). Il limite del messaggio è 65,536 byte e una chiamata in coda scade dopo 100 blocchi. Le chiamate non sono aperte a ogni contratto: la allowlist di governance `bridge_allowed_targets` decide quali contratti e programmi il bridge EVM può raggiungere.

Letto sulla testnet il 21 dicembre 2026:

* `GET /qorechain/crossvm/v1/params`: `enabled` `true`, otto voci `cosmwasm:` e `svm:11111111111111111111111111111111` (il programma System) in `bridge_allowed_targets`, e **`svm_outbound_programs` vuoto**.
* L'elenco del circuit breaker conteneva solo `/cosmwasm.wasm.v1.MsgStoreCode`, quindi `MsgCrossVMCall`, `MsgExecuteProgram` e `MsgSolanaTransaction` non erano fermati.
* Il precompile del bridge EVM `0x0901` era nell'elenco dei precompile attivi. Erano attivi anche `0x0A01`, `0x0A02` e `0x0C01`.
* Tutti gli interruttori di protocollo cross-VM di v3.3.0 risultavano attivi, compreso quello del callback e quello che permette a un programma SVM di pagare valore dalla propria authority.

| Direzione | Testnet (v3.3.0) | Mainnet all'aggiornamento |
| --------- | ---------------- | ---------------------- |
| Account o contratto EVM verso SVM, tramite `0x0901` | Disponibile per i programmi nella allowlist; un account senza codice richiede una finestra EVM e una finestra SVM con un budget di bridge | Chiusa: nessun precompile statico è attivo all'aggiornamento, la allowlist è vuota e la lane SVM è chiusa |
| Contratto EVM verso SVM con callback, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | La funzione esiste in v3.3.0, `targetVM` è 1 (QoreChain Native) o 2 (SVM). **Non chiamata in questo passaggio** | La funzione è inclusa all'aggiornamento, ma si raggiunge tramite `0x0901`, che è chiuso, quindi non si può ancora usare sulla mainnet |
| Account Native (indirizzo di 20 byte) verso SVM, `MsgCrossVMCall` | Disponibile, come messaggio proprio dell'account | Chiusa (`MsgCrossVMCall` è fermato, la lane SVM è chiusa) |
| Contratto QoreChain Native verso SVM | Disponibile; il contratto firma sul lato SVM come indirizzo derivato per lui | Chiusa con la lane SVM |
| Programma SVM verso EVM o QoreChain Native | Solo per i programmi che la governance elenca in `svm_outbound_programs`; **nessuno era elencato il 21 dicembre 2026**, quindi nessun programma può | Chiusa |

Come si fa la chiamata da un programma SVM: il programma invoca il programma nativo `QoreXVM111111111111111111111111111111111111` tramite CPI. Il suo unico account è un PDA per il quale il programma chiamante firma. Un firmatario di wallet non è mai accettato lì. Al massimo 4 chiamate di questo tipo per istruzione. La risposta della destinazione non viene restituita al programma, compare negli eventi. Questa direzione **non è stata eseguita** in questo passaggio, perché nessun programma è elencato.

Esecuzione di test del 21 dicembre 2026: un `MsgCrossVMCall` dal mio account al programma Memo (`qorechaind tx crossvm call svm <program> --payload <hex>`) ha raggiunto il motore SVM e il programma ha rifiutato il mio payload (`svm error 15: invalid instruction data`, transazione `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, altezza 12,211,181). Il payload di una chiamata cross-VM a un programma SVM è la codifica di istruzione cross-VM (account con flag signer e writable, poi i dati dell'istruzione), e io ho inviato testo grezzo. Una chiamata con una codifica corretta al programma Memo è riuscita il 23 novembre 2026 (vedi [Interoperabilità Cross-VM](/developer-guide/cross-vm-interoperability#who-can-call-what)). Non l'ho ripetuta in questo passaggio.

## Guardiani e limiti {#guardians}

* **I guardiani possono fermare un flusso. Solo la governance può riaprirlo.** Un flusso fermato è una voce del circuit breaker. Sulla testnet l'elenco aveva una voce il 21 dicembre 2026 (caricamento di contratti), quindi nessun flusso SVM o cross-VM era fermato. Uno stop da guardiano non è stato testato in questo passaggio.
* **I limiti sui flussi di valore SVM esistono e sono disattivati sulla testnet.** I parametri `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor` e `max_account_outflow_share_bps` risultavano tutti `0` sulla testnet il 21 dicembre 2026. `0` significa limite disattivato. Un valore sopra 0 lo attiva. Sulla mainnet la lane è chiusa, e la governance imposta questi limiti quando apre la lane.
* I parametri di custodia `max_custody_uqor`, `max_custody_hard_uqor` e `max_account_excess_uqor` hanno valori diversi da zero sulla testnet; leggi i valori live prima di farci affidamento.

## Stato sulla mainnet {#mainnet}

* Lane SVM: **chiusa** (`enabled: false`). Fa parte di v3.3.0 e parte chiusa all'aggiornamento. Si apre passo dopo passo tramite la governance, con voti separati. Fino ad allora, `sendTransaction`, i deploy e ogni direzione SVM delle chiamate cross-VM sono rifiutati.
* Chiamate cross-VM verso l'SVM: chiuse con la lane.
* `executeCrossVMCallWithCallback` è incluso all'aggiornamento; il precompile del bridge attraverso cui passa non è attivo sulla mainnet all'aggiornamento.
* Nient'altro cambia: saldi, indirizzi, la denominazione (`uqor`, 6 decimali) e l'id della chain restano gli stessi.

## Non testato in questo passaggio {#not-tested}

* Phantom e altri wallet Wallet Standard.
* `anchor deploy` (il programma è stato distribuito con `solana program deploy`).
* Una chiamata riuscita di un'istruzione del programma Anchor distribuito.
* `executeCrossVMCallWithCallback` ed EVM verso SVM tramite `0x0901` sotto v3.3.0.
* SVM verso EVM e SVM verso QoreChain Native (nessun programma è elencato).
* Uno stop da guardiano e un limite sopra 0.

## Vedi anche {#see-also}

* [SVM sulla testnet (v3.2.9)](/developer-guide/svm-testnet-v329): la guida completa, prova della chiave, finestra, errori.
* [Lane SVM (v3.2.8)](/developer-guide/svm-lane-v328): stato della lane, rent e limiti di custodia.
* [Interoperabilità Cross-VM](/developer-guide/cross-vm-interoperability) e [Riferimento delle chiamate cross-VM](/developer-guide/cross-vm-reference).
* [Aggiornamento a v3.3.0](/developer-guide/upgrade-v330).
* [Firma post-quantistica](/developer-guide/post-quantum-signing) e [Registrazione della chiave](/developer-guide/key-registration).
