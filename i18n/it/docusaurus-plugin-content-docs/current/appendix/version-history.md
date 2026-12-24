---
slug: /appendix/version-history
title: Cronologia delle Versioni
sidebar_label: Cronologia delle Versioni
sidebar_position: 3
---

# Cronologia delle Versioni

Cronologia pubblica delle versioni di QoreChain. La mainnet **`qorechain-vladi`** (chain ID EVM **9801**; lanciata per la prima volta il 7 giugno 2026; primo blocco della chain attuale il 29 giugno 2026) esegue la **v3.3.0** (applicata dalla proposta di governance accelerata 22 all'altezza 4.881.500 il 22 dicembre 2026; vedi [v3.3.0](#v330)). La release precedente, la v3.2.10, è stata applicata all'altezza 4.653.500 il 9 dicembre 2026 dalla proposta 21, la v3.2.9 è stata applicata all'altezza 4.420.000 il 26 novembre 2026 dalla proposta 18, la v3.2.8 all'altezza 4.273.000 il 18 novembre 2026 dalla proposta 17, la v3.2.7 all'altezza 4.164.600 il 12 novembre 2026 dalla proposta 16, la v3.2.6 all'altezza 4.020.000 il 4 novembre 2026, la v3.2.5 all'altezza 3.906.833 il 29 ottobre 2026, la v3.2.4 all'altezza 3.742.566 il 23 ottobre 2026 e la v3.2.3 all'altezza 3.662.051 il 20 ottobre 2026. La testnet **`qorechain-diana`** (chain ID EVM **9800**) esegue la **v3.3.0** dall'8 dicembre 2026 (applicata dalla proposta di governance accelerata 73 della testnet all'altezza 11.529.500; vedi [v3.3.0](#v330)). Prima la testnet ha eseguito la v3.2.10 dal 24 novembre 2026 (altezza 10.654.800), la v3.2.9 dal 20 novembre 2026 (altezza 10.424.000; vedi [v3.2.9](#v329)) e la v3.2.8 dal 12 novembre 2026 (altezza 9.929.500; vedi [v3.2.8](#v328)); la v3.2.4 l'ha raggiunta all'altezza 8.337.253 (19 ottobre 2026), la v3.2.5 all'altezza 8.890.800 (26 ottobre 2026), la v3.2.6 all'altezza 8.970.638 (27 ottobre 2026) e la v3.2.7 all'altezza 9.594.600 (6 novembre 2026, vedi [v3.2.7](#v327)).

:::note
Le voci riportate di seguito sono riepiloghi di alto livello delle funzionalità. Le voci `v1.x` più datate sono conservate come registro storico della linea di release testnet che ha preceduto la mainnet. Il manifest di release ([Connessione alla Mainnet](/getting-started/connecting-to-mainnet)) viene promosso separatamente dal tagging e può essere in ritardo rispetto a un tag di un certo periodo — verificalo direttamente per sapere cosa scarica realmente una nuova installazione.
:::

## Cronologia della governance della mainnet {#governance-timeline}

Proposte di governance della mainnet sulla chain in esecuzione dal 14 ottobre 2026. Le proposte da 7 a 14, la 16, la 17, la 19, la 21 e la 22 erano accelerate (periodo di votazione di un giorno); le proposte 15, 18 e 20 hanno usato il normale periodo di votazione di due giorni. Quindici sono passate con tutto lo stake bonded votante a favore; la proposta 20 è stata respinta. L'elenco completo è disponibile su `GET /cosmos/gov/v1/proposals` all'indirizzo `https://api.qore.host`.

| Proposta | Cosa fa | Votazione | Esito |
| --- | --- | --- | --- |
| 7 | Applica la v3.2.2 all'altezza 3.556.788 | 14–15 ottobre 2026 (termina alle 21:24 UTC) | Approvata; applicata il 16 ottobre 2026 |
| 8 | Rilascia la riserva dei light node (3.156.983,796395 QOR) alla fondazione | 18–19 ottobre 2026 (termina alle 19:15 UTC) | Approvata |
| 9 | Rilascia la quota degli staker rimasta bloccata (6.693.045,921330 QOR) alla fondazione | 18–19 ottobre 2026 (termina alle 19:15 UTC) | Approvata |
| 10 | Emissione: imposta l'emissione fissa a 86.000 QOR per epoca e il cap cumulativo a 590.000.000 QOR (durata dell'epoca invariata; la prima epoca da 86.000 QOR inizia al blocco 3.672.000) | 18–19 ottobre 2026 (termina alle 19:15 UTC) | Approvata |
| 11 | Applica la v3.2.3 all'altezza 3.662.051 | 18–19 ottobre 2026 (termina alle 19:15 UTC) | Approvata; applicata il 20 ottobre 2026 |
| 12 | Rilascia alla fondazione la quota corretta degli staker rimasta bloccata (3.807.496,785528 QOR, ricalcolata all'altezza della v3.2.3) | dal 20 ottobre 2026 alle 20:01 UTC al 21 ottobre 2026 alle 20:01 UTC | Approvata |
| 13 | Upgrade coordinato alla v3.2.4 all'altezza 3.742.566: staking opzionale con blocco temporale, limite di ricompensa dei light node contato dalla registrazione, un flag di possesso per le chiavi post-quantistiche, prova di possesso per i validatori del bridge, la finestra di challenge dell'RDK in tempo di blocco e hardening locale al nodo | dal 20 ottobre 2026 alle 21:18 UTC al 21 ottobre 2026 alle 21:18 UTC | Approvata; applicata il 23 ottobre 2026 all'altezza 3.742.566 |
| 14 | Upgrade coordinato alla v3.2.5 (build 2) all'altezza 3.906.833 (i nodi sono rimasti sulla v3.2.4 fino a quell'altezza, si sono fermati lì e sono ripartiti sulla v3.2.5; la firma delle transazioni non cambia). Il contenuto è elencato in [v3.2.5](#v325) | dal 27 ottobre 2026 alle 00:29 UTC al 28 ottobre 2026 alle 00:29 UTC | Approvata; applicata il 29 ottobre 2026 all'altezza 3.906.833 |
| 15 | Upgrade coordinato alla v3.2.6 (build 3) all'altezza 4.020.000 (i nodi sono rimasti sulla v3.2.5 fino a quell'altezza, si sono fermati lì e sono ripartiti sulla v3.2.6; la firma delle transazioni non cambia). Il contenuto è elencato in [v3.2.6](#v326) | dal 1 novembre 2026 alle 21:36 UTC al 3 novembre 2026 alle 21:36 UTC | Approvata; applicata il 4 novembre 2026 all'altezza 4.020.000 |
| 16 | Upgrade coordinato alla v3.2.7 (build 3) all'altezza 4.164.600 (i nodi sono rimasti sulla v3.2.6 fino a quell'altezza, si sono fermati lì e sono ripartiti sulla v3.2.7; la firma delle transazioni non cambia). Il contenuto è elencato in [v3.2.7](#v327) | dal 9 novembre 2026 alle 23:08 UTC al 10 novembre 2026 alle 23:08 UTC | Approvata; applicata il 12 novembre 2026 all'altezza 4.164.600 |
| 17 | Upgrade coordinato alla v3.2.8 (build 3) all'altezza 4.273.000 (i nodi sono rimasti sulla v3.2.7 fino a quell'altezza, si sono fermati lì e sono ripartiti sulla v3.2.8; la firma delle transazioni non cambia). Il contenuto è elencato in [v3.2.8](#v328) | dal 15 novembre 2026 alle 20:23 UTC al 16 novembre 2026 alle 20:23 UTC | Approvata; applicata il 18 novembre 2026 all'altezza 4.273.000 |
| 18 | Upgrade coordinato alla v3.2.9 all'altezza 4.420.000. Il contenuto è elencato in [v3.2.9](#v329) | dal 24 novembre 2026 alle 18:15 UTC al 26 novembre 2026 alle 18:15 UTC | Approvata; applicata il 26 novembre 2026 all'altezza 4.420.000 |
| 19 | Imposta un limite di gas per blocco di 500.000.000 (in precedenza il limite era illimitato) | dal 5 dicembre 2026 alle 21:53 UTC al 6 dicembre 2026 alle 21:53 UTC | Approvata |
| 20 | Upgrade coordinato alla v3.2.10 all'altezza 4.652.000 | dal 6 dicembre 2026 alle 01:20 UTC all'8 dicembre 2026 alle 01:20 UTC | Respinta (non è stato espresso alcun voto) |
| 21 | Upgrade coordinato alla v3.2.10 all'altezza 4.653.500. Il contenuto è elencato in [v3.2.10](#v3210) | dall'8 dicembre 2026 alle 09:45 UTC al 9 dicembre 2026 alle 09:45 UTC | Approvata; applicata il 9 dicembre 2026 all'altezza 4.653.500 |
| 22 | Upgrade coordinato alla v3.3.0 all'altezza 4.881.500. Il contenuto è elencato in [v3.3.0](#v330) | dal 20 dicembre 2026 alle 21:47 UTC al 21 dicembre 2026 alle 21:47 UTC | Approvata; applicata il 22 dicembre 2026 all'altezza 4.881.500 |

Vedi [Tokenomics](/architecture/tokenomics#stranded-and-reserve) per il significato delle release e [Governance](/user-guide/governance) per come votare.

---

## Firme dei blocchi post-quantistiche sulla mainnet (24 dicembre 2026) {#pq-consensus-mainnet}

Nessuna nuova release: è il consenso post-quantistico della [v3.3.0](#v330) che entra in vigore sulla mainnet `qorechain-vladi`.

* **Attivazione.** Altezza di attivazione 4.924.700. Da lì ogni validatore firma con ML-DSA-65 accanto a Ed25519. Le firme del blocco H sono contenute nel blocco H+1, in `pq_last_commit`, quindi il [blocco 4.924.701](https://rpc.qore.host/block?height=4924701) (19:38:13 UTC) è il primo blocco che le contiene.
* **Obbligatorio dall'attivazione.** Dal blocco 4.924.700 ogni voto di validatore deve portare una firma Ed25519 valida e una firma ML-DSA-65 valida, e i voti solo classici vengono rifiutati. Un blocco richiede firme post-quantistiche di oltre due terzi del voting power.
* **Osservato.** Nei primi 216 blocchi tutti gli 8 validatori hanno firmato ogni blocco con entrambe le chiavi. Le chiavi registrate e gli eventuali validatori mancanti sono elencati in [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status).
* **Ambito.** Questo riguarda le firme dei blocchi dei validatori. Il commit classico che vedono i light client e IBC è invariato, e ciò non rende post-quantistici IBC, i bridge, i relayer o le connessioni dei partner.
* **State sync.** Un nuovo nodo mainnet che usa lo state sync deve impostare `trust_pq_hash`. Vedi [Esecuzione di un nodo](/developer-guide/running-a-node#fast-bootstrap).

---

## v3.3.0: Firme post-quantistiche dei validatori (mainnet e testnet) {#v330}

La v3.3.0 gira sulla testnet `qorechain-diana` dall'8 dicembre 2026 e sulla mainnet `qorechain-vladi` dal 22 dicembre 2026.

Testnet: applicata dalla proposta di governance accelerata 73 della testnet all'altezza 11.529.500 l'8 dicembre 2026 (ora del blocco circa 22:33 UTC). Il manifest della testnet (`https://download.qore.host/testnet/latest.json`, letto l'11 dicembre 2026) imposta `version` e `minCompatible` a 3.3.0 e `upgradeHeight` a 11529500, con il bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 byte, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`).

* **Firme dei validatori.** Dal blocco 11.572.700 (9 dicembre 2026, 15:56 UTC) ogni validatore deve firmare con ML-DSA-65 accanto a Ed25519. La mainnet ha seguito il 24 dicembre 2026, vedi [firme dei blocchi post-quantistiche sulla mainnet](#pq-consensus-mainnet).
* **Chiamate cross-VM.** Un contratto QoreChain Native può chiamare l'SVM, un contratto raggiunto tramite `0x0901` può richiamare l'EVM, si possono allegare QOR a una chiamata bridge verso un contratto QoreChain Native e i programmi SVM elencati dalla governance possono chiamare le altre lane (nessuno elencato all'11 dicembre 2026). Vedi [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what).
* **State sync.** Un nuovo nodo che usa lo state sync deve impostare anche `trust_pq_hash`. Vedi [Connessione alla testnet](/getting-started/connecting-to-testnet#trust-pq-hash).
* **Registrazione delle chiavi.** Una prima registrazione di chiave post-quantistica senza prova di possesso viene rifiutata (codice `pqc` 231, nessuna commissione). Usa `tx pqc register-key-v2` con `--pqc-key`.
* **Limiti e commissioni.** Il limite di gas EVM per transazione è 16.777.216 (mainnet: 30.000.000) e la base fee SVM è di 0,05 QOR per firma (mainnet: 0,045 QOR).

---

## v3.2.10: Chiamate cross-VM dall'EVM verso l'SVM (mainnet e testnet) {#v3210}

:::note Attiva su mainnet e testnet
La v3.2.10 ha raggiunto la testnet `qorechain-diana` il 24 novembre 2026 e la mainnet `qorechain-vladi` il 9 dicembre 2026. Sulla mainnet la lane SVM e le chiamate cross-VM restano disattivate, quindi lì il percorso da EVM a SVM non può essere usato.
:::

Mainnet: applicata dalla proposta di governance accelerata 21 all'altezza 4.653.500 il 9 dicembre 2026 (ora del blocco circa 17:43 UTC). Una proposta precedente per la stessa release all'altezza 4.652.000 (proposta 20) è stata respinta. Il manifest della mainnet (`https://download.qore.host/mainnet/latest.json`, letto l'11 dicembre 2026) imposta `version` 3.2.10, `minCompatible` 3.2.9 e `upgradeHeight` 4653500, con il bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111.889.348 byte, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`). Gli operatori di nodo sostituiscono `qorechaind` e l'intera cartella `lib/`; lo stato viene mantenuto. `qorechaind check-libs` verifica un nodo predisposto.

Testnet: applicata dalla proposta di governance accelerata 43 della testnet all'altezza 10.654.800 il 24 novembre 2026 (ora del blocco circa 07:32 UTC). Il manifest della testnet, letto il 29 novembre 2026, impostava `version` e `minCompatible` a 3.2.10 e `upgradeHeight` a 10654800, con il bundle `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 byte, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`).

* **Hardening.** L'upgrade attiva l'hardening del protocollo per la registrazione e la verifica delle chiavi post-quantistiche, i prelievi e i dati dei rollup, i limiti degli abstract account, la gas abstraction, il prezzo minimo del gas EVM e il percorso cross-VM verso la lane SVM, corregge il modo in cui le proposte di rate limit IBC vengono mostrate via REST e aggiunge un timeout locale al nodo per il controllo delle transazioni. Il gas per i tipi di transazione esistenti non cambia.
* **Da EVM a SVM.** Un contratto o un account EVM può chiamare un programma SVM presente nell'allowlist della governance tramite il bridge `0x0901`, nella stessa transazione. Un account senza codice ha bisogno sia di una finestra EVM sia di una finestra SVM con un budget bridge. Vedi [Da EVM a SVM](/developer-guide/cross-vm-interoperability#evm-to-svm).
* **Chi può chiamare cosa.** Le direzioni esistenti tra le tre macchine virtuali sono elencate in [Interoperabilità Cross-VM](/developer-guide/cross-vm-interoperability#who-can-call-what). Nella v3.2.10 un contratto QoreChain Native non può chiamare l'SVM, e i programmi SVM non effettuano chiamate verso le altre due lane.

---

## v3.2.9: Transazioni wire Solana, finestra di autorizzazione SVM, liste di ambito nella query della finestra, regole cross-VM per l'SVM (mainnet e testnet) {#v329}

:::note Attiva su mainnet e testnet
La v3.2.9 ha girato prima sulla testnet `qorechain-diana` dal 20 novembre 2026 e gira sulla mainnet `qorechain-vladi` dal 26 novembre 2026. Sulla mainnet la lane compatibile con Solana resta spenta, le chiamate cross-VM restano in pausa e il caricamento dei contratti resta solo tramite governance, quindi le voci seguenti che ne hanno bisogno lì non sono utilizzabili. Le liste di ambito nella query della finestra funzionano su entrambe le reti.
:::

**Obiettivo della release:** La lane compatibile con Solana sulla testnet accetta le transazioni firmate da un wallet Solana, un account può autorizzare una chiave Solana per un uso limitato, la query della finestra EVM restituisce l'intero ambito e le chiamate cross-VM verso l'SVM seguono le stesse regole delle chiamate verso l'EVM.

Testnet: applicata dalla proposta di governance 39 all'altezza 10.424.000 il 20 novembre 2026 (ora del blocco circa 08:58 UTC; verificato sulla REST live della testnet il 22 novembre 2026, quando la proposta risultava approvata con tutto lo stake bonded votante a favore). Mainnet: applicata dalla proposta di governance 18 all'altezza 4.420.000 il 26 novembre 2026 (ora del blocco circa 18:38 UTC). Il manifest della mainnet (`https://download.qore.host/mainnet/latest.json`, letto il 29 novembre 2026) imposta `version` e `minCompatible` a 3.2.9 e `upgradeHeight` a 4420000, con il bundle `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111.751.202 byte, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`). Il gas dei tipi di transazione esistenti non cambia. Gli operatori dei nodi copiano l'intera cartella `lib/` del bundle della release, come per la v3.2.8.

* **Transazioni wire Solana.** Una transazione firmata da un wallet Solana viene trasportata on-chain in `MsgSolanaTransaction`. La chain controlla ogni firma Solana, il blockhash recente e il fee payer, esegue le istruzioni in ordine e in un unico passaggio, e rifiuta una firma già vista. Il messaggio funziona solo come messaggio di primo livello di una propria transazione di trasporto: viene rifiutato sotto authz e quando un contratto lo invia. Il JSON-RPC compatibile con Solana di un nodo accetta una transazione firmata tramite `sendTransaction` e firma e invia per te la transazione di trasporto quando ha una chiave relayer impostata. Vedi [SVM sulla testnet](/developer-guide/svm-testnet-v329#relay) per il relay da riga di comando.
* **Limite sulla commissione della transazione di trasporto.** La commissione della transazione che trasporta una transazione Solana deve essere pagata in QOR e deve essere coperta da ciò che pagano le transazioni Solana al suo interno. Una transazione di trasporto la cui commissione non è coperta viene rifiutata prima che venga conservato qualsiasi effetto.
* **Finestra di autorizzazione SVM con prova della chiave.** `MsgOpenSVMWindow` e `MsgCloseSVMWindow` permettono a un account che ha una chiave post-quantistica di autorizzare una chiave Solana per un numero limitato di blocchi, transazioni e QOR, facoltativamente limitata a programmi elencati. Aprire una finestra richiede una prova che possiedi la chiave Solana (campo 7, `svm_key_proof`). Due campi facoltativi impostano un budget separato per le esecuzioni inviate a tuo nome con una concessione authz (`on_behalf_max_txs`, `on_behalf_max_value`); se li ometti, tali esecuzioni vengono rifiutate. Gli importi di token non contano nel limite di valore della finestra, e una finestra senza elenco di programmi rifiuta le concessioni di token durature, come l'approvazione di un delegato.
* **Liste di ambito nella query della finestra EVM.** Su entrambe le reti la query della finestra (`GET /qorechain/pqc/v1/evm_window/{address}` e la corrispondente query gRPC e da riga di comando) ora restituisce le tre liste con cui è stata aperta una finestra: `validators` (campo 14), `staking_validators` (campo 15) e `ibc_receivers` (campo 16). Prima della v3.2.9 la lettura restituiva solo `allowed_targets`. Vedi [Riferimento della finestra EVM](/developer-guide/evm-window-reference#window-query-lists).
* **Tutti i metodi JSON-RPC `qor_` serviti.** Gli altri 25 metodi del namespace `qor_` (ogni metodo elencato nella [pagina del namespace qor_](/api-reference/json-rpc-qor_-namespace) tranne `qor_getKEMKey`, già servito) rispondono sull'endpoint EVM pubblico della testnet. Il 22 novembre 2026 nessuno dei 26 nomi vi ha restituito method-not-found. Il 29 novembre 2026 l'endpoint EVM pubblico della mainnet ha restituito method-not-found per tutti e 26.
* **Regole cross-VM per l'SVM.** Invia i messaggi SVM come messaggi di primo livello della transazione. Un `MsgExecuteProgram` incapsulato in un'esecuzione authz con l'account stesso come grantee conta come inviato per conto dell'account e richiede allora una finestra con un budget on-behalf. Un `MsgCrossVMCall` verso l'SVM inviato a tuo nome da un altro account viene rifiutato; concedi invece `MsgExecuteProgram`. Una chiamata fallita verso l'SVM riporta `svm execution failed` con il codice e una breve descrizione, e i dati di ritorno sono quelli del programma chiamato.
* **Indirizzi nei nuovi messaggi.** Ogni tipo di messaggio nuovo nella v3.2.9 rifiuta un indirizzo bech32 che non sia nella sua forma canonica in minuscolo.
* **Limiti del relay.** Una transazione Solana inviata tramite un gateway viene contata sul suo fee payer: 600 ogni 30 blocchi (circa un minuto) con l'impostazione predefinita. Un deploy di programma di grandi dimensioni da una sola chiave può superarla; scrivi prima il buffer del programma, attendi un minuto ed esegui il deploy dal buffer.

---

## v3.2.8: Commissioni dei contratti, limiti di gas, opzioni della finestra EVM, escrow cross-VM asincrono, prove RDK (mainnet e testnet) {#v328}

:::note Attiva su mainnet e testnet
La v3.2.8 gira sulla testnet `qorechain-diana` dal 12 novembre 2026 e sulla mainnet `qorechain-vladi` dal 18 novembre 2026. Le voci che dipendono da un messaggio che il circuit breaker della mainnet sospende ancora (caricamento e istanziazione dei contratti, chiamate cross-VM e gli altri messaggi sospesi elencati in [Parametri della chain](/appendix/chain-parameters#circuit-breaker)) restano per ora sospese sulla mainnet, e la lane compatibile con Solana vi resta disattivata.
:::

**Focus della release:** commissioni degli smart contract che seguono il lavoro reale, limiti di gas per transazione, liste opzionali per la finestra di autorizzazione EVM, una chiamata cross-VM asincrona con escrow e con limiti, un Rollup Development Kit più completo, account astratti più rigorosi e la lane compatibile con Solana chiusa sulla testnet.

Testnet: applicata dalla proposta di governance 36 all'altezza 9.929.500 il 12 novembre 2026 (i nodi si sono fermati verso le 03:35 UTC e alle 03:37 UTC giravano tutti la v3.2.8); mainnet: applicata dalla proposta di governance 17 all'altezza 4.273.000 il 18 novembre 2026 (orario del blocco intorno alle 15:01 UTC). Il manifest della mainnet (`https://download.qore.host/mainnet/latest.json`, letto il 19 novembre 2026) imposta `version` a 3.2.8, `minCompatible` a 3.2.7 e `upgradeHeight` a 4273000, con il bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 byte, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Il 19 novembre 2026 la mainnet riportava 30.000.000 di gas per transazione EVM e 16.384 byte di input per le precompile.

* **Le commissioni degli smart contract rispecchiano il lavoro reale.** L'esecuzione CosmWasm, i caricamenti, il caricamento del codice e la memoria hanno un prezzo. Esiste un budget di contratti per blocco e un prezzo di congestione che sale solo quando i blocchi sono pieni. Stima sempre il gas con la simulazione. Vedi [CosmWasm nell'SDK](/sdk/guides/cosmwasm#gas).
* **Limiti di gas.** 50.000.000 per transazione Cosmos e 30.000.000 per transazione EVM (`GET /qorechain/pqc/v1/evm_limits`).
* **Finestre di autorizzazione EVM.** Una finestra può contenere liste opzionali di validator, validator di staking e destinatari IBC. I contratti Cosmos integrati raggiungibili tramite una finestra sono limitati a un breve elenco sicuro. Le firme che un contratto verifica on-chain (permit, EIP-712) richiedono che il contratto verificatore sia nella finestra. Ruotare o ri-registrare una chiave chiude la finestra. Vedi [Opzioni della finestra EVM](/developer-guide/evm-development#evm-window-v328).
* **Chiamate cross-VM asincrone.** Una chiamata asincrona trattiene un escrow rimborsabile, accetta `async_gas_limit` e `async_max_factor`, ed è limitata a 100 chiamate in sospeso per mittente; la query delle chiamate in sospeso è paginata. Vedi [Chiamate asincrone](/developer-guide/cross-vm-interoperability#async-calls).
* **RDK.** Pubblicazione dei dati, sequencing basato, rollup ottimistici `qledger-v1` con fraud proof (una fraud proof brucia metà della cauzione sottoposta a slashing e ne paga metà allo sfidante) e rollup privati con envelope ML-KEM-1024. Il regolamento STARK è in pausa fino alla prossima release. Gli input SNARK sono ridotti modulo il campo BLS12-381 dove la chain li fissa.
* **Account astratti.** Collegare una chiave richiede una prova di possesso, e le chiavi che possono spostare valore richiedono una regola di spesa. Un'esecuzione fallita viene riportata come fallita.
* **Lane compatibile con Solana chiusa sulla testnet** finché un voto di governance non la riapre (la proposta 37 della governance della testnet l'ha riaperta il 12 novembre 2026). Sulla mainnet la lane resta disattivata e i suoi endpoint pubblici sono in sola lettura.
* **Operatori di nodi.** Copia l'intera cartella `lib/` del bundle della release (aggiunge una libreria di runtime dei contratti accanto a quelle esistenti) e mantieni la cache di memoria dei contratti a 256 MiB o più. Nuova route: `GET /qorechain/svm/v1/params`.
* **Client.** Il gas tramite simulazione per i contratti è trattato in [CosmWasm nell'SDK](/sdk/guides/cosmwasm#gas), le opzioni della finestra in [Opzioni della finestra EVM](/developer-guide/evm-development#evm-window-v328) e le chiamate asincrone in [Chiamate asincrone](/developer-guide/cross-vm-interoperability#async-calls).

---

## v3.2.7: Multisig post-quantistico, firma textual, route APR dello staking, bridge cross-VM attivo (mainnet e testnet) {#v327}

:::note Attiva sulla mainnet dal 12 novembre 2026
La v3.2.7 gira sulla testnet dal 6 novembre 2026 e sulla mainnet dal 12 novembre 2026. **Mainnet: applicata dalla proposta di governance 16 all'altezza 4.164.600 il 12 novembre 2026** (i blocchi sono ripresi verso le 15:01 UTC; tutti i 10 nodi eseguono la stessa build e tutti gli 8 validator firmavano). Il manifest della mainnet (`https://download.qore.host/mainnet/latest.json`) imposta `version` e `minCompatible` a 3.2.7 e `upgradeHeight` a 4164600, con il bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 byte, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). A quell'altezza si sono attivati undici interruttori di protocollo (`evm-window-used-event`, `pqc-multisig`, `pqc-verify-gas-calibrated`, `rdk-zk-verification-key`, `svm-addr-canonical-identity`, `svm-addr-map-canonical`, `crossvm-panic-contained`, `crossvm-address-shapes`, `evm-precompile-call-limit-exact`, `evm-internal-gas-accounting` e `evm-selfdestruct-staking-guard`), e la mainnet ora elenca 101 funzionalità di protocollo. Verificato su `https://api.qore.host` il 12 novembre 2026: `GET /qorechain/pqc/v1/multisig/{address}`, `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` e `GET /qorechain/svm/v1/cluster_info` hanno risposto `200`, e `POST /qorechain/pqc/v1/textual_sign_doc` era instradata (un corpo vuoto ha restituito `400`). Ancora disattivati sulla mainnet: la lane SVM, la chiamata cross-VM e il caricamento e l'istanziazione di CosmWasm. Le note per singola voce qui sotto, lette sulla testnet il 7 novembre 2026, mantengono quella data.
:::

**Focus della release:** sulla testnet, la proposta di governance 33 ha applicato la v3.2.7 (build 3) all'altezza **9.594.600** il 6 novembre 2026 (circa alle 15:00 UTC). Il manifest della testnet (`https://download.qore.host/testnet/latest.json`) imposta `version` e `minCompatible` a 3.2.7 e `upgradeHeight` a 9594600, con il bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 byte, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Un nodo ancora sulla v3.2.6 si ferma a quell'altezza: sostituisci `qorechaind` e le librerie condivise e riavvialo; lo stato viene conservato e non serve alcuna risincronizzazione. Il formato di firma (sign-bytes v2), gli indirizzi, i decimali e le fee non cambiano.

* **Multisig ibrido k-di-n post-quantistico.** Un nuovo messaggio, `/qorechain.pqc.v1.MsgRegisterPQCMultisig`, registra un multisig il cui insieme post-quantistico segue i membri e le chiavi del multisig classico corrente dell'account. `GET /qorechain/pqc/v1/multisig/{address}` lo legge (`{"found":false,"multisig":null}` per un account che non ne ha uno; verificato il 7 novembre 2026). Sulla testnet non è ancora registrato alcun multisig, quindi il messaggio non è stato visto on-chain.
* **Firma textual per i wallet hardware.** SIGN_MODE_TEXTUAL funziona con l'estensione post-quantistica. `qorechaind tx pqc cosign` la supporta, e i wallet web possono costruire il documento da firmare con `POST /qorechain/pqc/v1/textual_sign_doc` (verificato il 7 novembre 2026: ha restituito il documento e le sue schermate per un trasferimento di prova). Vedi [Endpoint REST / gRPC](/api-reference/rest-grpc-endpoints#pqc-multisig-textual).
* **Gas di verifica post-quantistica calibrato.** Il gas addebitato per verificare una firma post-quantistica ora è impostato da misurazioni invece che da una stima.
* **Route APR dello staking.** `GET /qorechain/stakingtier/v1/apr`, `/apr/{delegator}` e `/pool` riportano il tasso base e i bonus dei livelli (letto il 7 novembre 2026). I tassi sono letture dell'ultimo settlement: **non garantiti**, e non sono una promessa di alcun rendimento.
* **RDK: chiavi di verifica per i rollup ZK.** Un rollup ZK può registrare la propria chiave di verifica (`MsgSetVerificationKey`, poi `MsgUpdateVerificationKey`), e un batch ZK per un rollup senza chiave viene rifiutato prima che la commissione sia pagata. Il regolamento ZK resta solo testnet e non è sulla mainnet. Sulla testnet non è registrato alcun rollup ZK e nessuna route REST legge una chiave, quindi questo non è stato provato end to end qui.
* **Evento della finestra EVM.** Una transazione EVM che consuma la finestra di autorizzazione emette `pqc_evm_window_used` (attributi `address`, `evm_address`, `window_open_height`, `used_txs`, `used_value`, `tx_value` e `source`). Il 7 novembre 2026 sulla testnet erano indicizzate undici transazioni di questo tipo.
* **Identità del cluster SVM.** `GET /qorechain/svm/v1/cluster_info` e il JSON-RPC SVM (`getGenesisHash`, campi aggiuntivi in `getVersion`) riportano l'hash di genesi del cluster e il chain id del Wallet Standard. SVM resta disattivata (`execution_enabled` è `false`, e `MsgExecuteProgram` è ancora disattivato dal circuit breaker).
* **Bridge cross-VM attivo sulla testnet.** Il precompile del bridge da EVM a QoreChain Native a `0x0000000000000000000000000000000000000901` è nell'elenco dei precompile attivi della testnet (proposta di governance 32 della testnet, 3 novembre 2026) con un'allowlist di tre contratti `cosmwasm:` verificati, ed è stato testato dopo l'upgrade con `eth_call` (7 novembre 2026). Il suo ABI è `executeCrossVMCall(uint8,string,bytes)` (selettore `0x3c11078c`). Una chiamata con tipo di VM 1 e una destinazione fuori dall'allowlist viene rifiutata con `is not allowlisted`; una destinazione presente nell'allowlist viene raggiunta (la chiamata poi fallisce dentro il contratto quando il payload non è uno che comprende); i tipi di VM diversi da 1 vengono rifiutati (`only 1 (CosmWasm) is reachable`). Sulla mainnet `0x0901` e le chiamate cross-VM restano disattivati (circuit breaker) dopo l'upgrade alla v3.2.7, fino a una decisione di governance separata.
* **JSON-RPC.** `eth_getBlockByNumber`, `eth_getBlockReceipts` e `eth_feeHistory` sono più affidabili, anche per i blocchi che contengono una transazione EVM fallita.
* **Nessun precompile a `0x08xx` era attivo** su nessuna delle due reti in quella release; l'elenco attivo della testnet era `0x0901`, `0x0A01`, `0x0A02` e `0x0C01`, quello della mainnet era vuoto.
* **Parti locali al nodo.** La firma textual e la query del documento di firma textual, le query APR dello staking, la route SVM `cluster_info`, le correzioni della riga di comando erc20 e le ricevute leggibili per le transazioni EVM annullate sono nel binario v3.2.7 e non hanno alcun interruttore di protocollo, quindi sono disponibili sulla mainnet dal 12 novembre 2026.
* **Client.** Questo manuale non documenta i builder dei nuovi messaggi della v3.2.7 (registrazione del multisig, firma textual, chiavi di verifica) nei client SDK o RDK pubblici; non darli per scontati.

---

<a id="testnet-v326"></a>

## v3.2.6: Route di query, limiti di frequenza e inoltro IBC, valori PRISM live (mainnet) {#v326}

**Focus della release:** la release della mainnet dal 4 al 12 novembre 2026 (l'ha sostituita la v3.2.7; la testnet esegue la [v3.2.8](#v328) dal 12 novembre 2026). La proposta di governance 15 l'ha applicata sulla mainnet all'altezza **4.020.000** il 4 novembre 2026 (circa alle 14:45 UTC): i nodi sono rimasti sulla v3.2.5 fino a quel blocco, si sono fermati lì e sono ripartiti sulla v3.2.6. La testnet `qorechain-diana` l'ha ricevuta per prima, con la proposta di governance della testnet 28 all'altezza 8.970.638 (27 ottobre 2026, 16:58 UTC). All'epoca il manifest della mainnet impostava `version` e `minCompatible` a 3.2.6 con `upgradeHeight` 4020000, quindi un nodo che si univa alla mainnet allora aveva bisogno della v3.2.6 (i nodi nuovi ora seguono il manifest v3.2.7). Il formato di firma (sign-bytes v2), gli indirizzi, i decimali, i memo e le fee non cambiano.

* **Nuove route di lettura, ora servite sulla mainnet.** Verificate sulla mainnet il 4 novembre 2026: `GET /qorechain/pqc/v1/params`, l'intero insieme di query PRISM (`x/rlconsensus`) sotto `/qorechain/rlconsensus/v1/` (`agent`, `params`, `observation`, `reward`, `policy`, `applied_params`, `last_action`), le route reputation sotto `/qorechain/reputation/v1/` (`params`, `validators` e `validator/{address}`) e le route del client IBC v2 `/ibc/core/client/v2/config/{client_id}` e `/ibc/core/client/v2/counterparty_info/{client_id}`. Tutte hanno risposto HTTP 200 su `https://api.qore.host`, tranne `counterparty_info`, che risponde 404 per un client senza controparte (la mainnet non ha ancora alcun client IBC). Prima della v3.2.6 la mainnet rispondeva 501 su queste route. Le route dell'AMM sotto `/qorechain/amm/v1/` rispondono su entrambe le reti. Vedi [Riferimento REST / gRPC](/api-reference/rest-grpc-endpoints).
* **PRISM sulla mainnet resta in modalità osservazione.** Le nuove route mostrano l'agente della mainnet così com'era: modalità conservative, nessun peso di policy caricato, nessun passo compiuto (`current_epoch` e `total_steps` valevano `0` il 4 novembre 2026), e i quattro messaggi di controllo di PRISM sono ancora disattivati dal circuit breaker. Sulla testnet l'agente funziona in modalità shadow (impostata dalla proposta di governance della testnet 29): osserva ogni 10 blocchi e registra un'azione proposta senza modificare alcun valore. Vedi [PRISM](/architecture/prism-consensus-engine).
* **Valori PRISM live nell'EVM.** Il precompile `rlConsensusParams` (indirizzo `0x0000000000000000000000000000000000000c01`) ora restituisce i valori applicati dal modulo anziché numeri fissi. Sulla mainnet non è attivo alcun precompile EVM (l'elenco degli attivi è ancora vuoto), quindi lì ha effetto solo quando la governance lo attiva; sulla testnet è attivo.
* **Undelegazione dello stake bloccato rifiutata prima.** Un nodo rifiuta un'undelegazione o una ridelegazione di stake bloccato per tier prima che raggiunga il mempool, quindi non costa alcuna fee; la simulazione di una transazione rifiutata mantiene il codice di errore del modulo nel corpo della risposta, e i metadati gRPC binari non vengono più inviati come trailer REST.
* **RDK.** Le query dei batch acquisiscono un campo `withdrawals_bound`.
* **Limite di frequenza IBC.** Un limitatore di frequenza per canale per i trasferimenti IBC: le quote sono una percentuale intera dell'offerta per finestra di ore. **I limiti li fissa la governance; nulla è automatico e oggi non è impostato alcun limite** (un insieme vuoto significa nessun limite). Un pacchetto inoltrato viene addebitato su entrambi i canali e un rimborso restituisce la quota. La mainnet non ha ancora alcun canale IBC.
* **Inoltro dei pacchetti IBC.** Un trasferimento IBC v1 in ingresso può portare un memo `forward` (destinatario, porta, canale) che lo invia a un altro canale, con rimborso al mittente se un salto fallisce. Non ci sono ritentativi e il timeout predefinito per salto è di 10 minuti; un token che all'arrivo si converte in un ERC-20 non può essere inoltrato.
* **Light client 08-wasm.** Sono aggiunti i messaggi dei light client 08-wasm (archiviare, migrare e rimuovere il binario di un client), riservati all'autorità. I tipi di client consentiti contengono ancora solo il client standard (`07-tendermint` sulla mainnet), quindi non si può creare alcun light client wasm finché la governance non aggiunge `08-wasm`.
* **Token di test del Fest (solo testnet).** Tre contratti ERC-20 distribuiti per il builder fest sono stati registrati dalla governance della testnet (proposta 26) come denominazioni bank: fUSD (6 decimali), fETH (18) e fBTC (8). Sono token di test solo testnet, senza valore, e non esistono sulla mainnet. Vedi [Faucet](/dashboard/faucet#fest-tokens).

---

## v3.2.5: Registro nativo delle chiavi, cross-VM e contratti governati, sfide RDK aperte (mainnet) {#v325}

**Focus della release:** la release della mainnet dal 29 ottobre al 4 novembre 2026 (la v3.2.6 l'ha sostituita). La proposta di governance 14 l'ha applicata sulla mainnet all'altezza **3.906.833** il 29 ottobre 2026 (circa alle 16:04 UTC): i nodi sono rimasti sulla v3.2.4 fino a quel blocco, si sono fermati lì e sono ripartiti sulla v3.2.5, e la firma delle transazioni non cambia. La testnet `qorechain-diana` l'ha ricevuta per prima, con la proposta di governance della testnet 15 all'altezza 8.890.800 (26 ottobre 2026); la testnet è passata alla v3.2.6 il 27 ottobre. Finché la v3.2.5 è stata quella corrente, il manifest della mainnet impostava `minCompatible` a 3.2.5; ora è 3.2.6 (vedi [v3.2.6](#v326)). L'upgrade abilita le sue funzionalità di protocollo all'altezza di upgrade (83 sono abilitate sulla mainnet, elencate in `GET /qorechain/pqc/v1/protocol_features`). **Questo upgrade non attiva alcun precompile EVM**: ognuno richiede un proprio voto di governance, e l'elenco dei precompile statici attivi sulla mainnet è ancora vuoto.

* **Registro nativo delle chiavi ML-KEM.** Un account può registrare sulla chain una chiave di cifratura post-quantistica (ML-KEM) in modo che altri possano cercarla per indirizzo.
* **Account astratti sotto governance.** La governance controlla la configurazione degli account astratti e le regole di spesa vengono verificate in modo più rigoroso: una regola che non limita nulla viene rifiutata, e una voce di limite vuota o tutta a zero non rimuove più i limiti reali. Gli smart account sono ancora disattivati sulla mainnet (`enabled` è `false`).
* **Chiamate cross-VM sotto governance.** L'allowlist dei contratti che il bridge cross-VM può chiamare è gestita dalla governance ed è servita da `GET /qorechain/crossvm/v1/params` (prima della v3.2.5 la mainnet rispondeva 501). La chiamata cross-VM ha un formato di risposta canonico (`abi.encode(bytes)`, con `Error(string)` in caso di rifiuto), viene eseguita in modo atomico con esecuzione limitata, e le voci concluse vengono eliminate. L'allowlist è vuota, il precompile cross-VM `0x...0901` non è attivo e `MsgCrossVMCall` è ancora disattivato dal circuit breaker, quindi sulla mainnet per ora nulla può chiamare tra VM diverse.
* **Deployment CosmWasm governato.** Il caricamento dei contratti resta riservato alla governance; l'istanziazione di codice approvato è il percorso previsto. Sulla mainnet l'istanziazione è ancora disattivata dal circuit breaker e il permesso di istanziazione predefinito è ancora `Nobody`.
* **Settlement RDK.** I batch dei rollup eseguono il settlement in ordine, qualsiasi account può risolvere una contestazione (la chain verifica da sé la fraud proof), i prelievi sono legati nelle fraud proof e i parametri RDK sono governabili e serviti da `GET /qorechain/rdk/v1/params`. Vedi [comportamento della chain v3.2.5 per i rollup](/rollups/overview#v325). Sulla mainnet non è ancora stato creato alcun rollup.
* **Le proposte accelerate mantengono i loro voti.** Una proposta accelerata che non supera il breve conteggio e si converte in proposta ordinaria mantiene i voti già espressi.
* **Regole dei precompile EVM.** Le chiamate ai precompile sono limitate dalla finestra di autorizzazione EVM, e il circuit breaker si applica anche a esse.
* **Verifica post-quantistica addebitata una sola volta per firmatario**, e **gas di simulazione esatto**: il gas che la simulazione di una transazione riporta ora corrisponde a quello che la transazione usa.
* **Supporto client.** L'SDK 0.12.0 (30 ottobre 2026, tutti e cinque i linguaggi) è la release client per questa versione: gas esatto per le transazioni ibride, builder e lettura del registro delle chiavi ML-KEM, letture degli abstract account e gli endpoint pubblici come predefiniti dei preset. Vedi [Cosa aggiunge la 0.12.0](/sdk/install#whats-new-0120).
* **Hardening** da due audit di sicurezza, che riguardano la lane compatibile con Solana (SVM), il cross-VM, i rollup e la determinazione delle fee: le fee pagate in altri token sono calcolate dal tipo corretto di pool, il burn su una transazione fallita usa la fee convertita, e i deployment, l'esecuzione e il calcolo SVM sono limitati.

## v3.2.4 — Finestra di registrazione dei light node e staking opzionale con blocco temporale

**Focus della release:** la release della mainnet dal 23 al 29 ottobre 2026. È stata eseguita prima sulla testnet `qorechain-diana`: la proposta di governance della testnet 13 l'ha applicata all'altezza **8.337.253** (19 ottobre 2026). Sulla mainnet la proposta di governance 13 l'ha applicata all'altezza **3.742.566** il 23 ottobre 2026: i nodi sono rimasti sulla v3.2.3 fino a quel blocco, si sono fermati lì e sono ripartiti sulla v3.2.4, e la firma delle transazioni non cambia. Ogni funzionalità qui sotto è attiva sulla mainnet e sulla testnet.

* **Finestra di registrazione dei light node.** Il limite di ricompensa di un light node parte dal più recente tra il settlement precedente e la registrazione del nodo stesso, così una nuova registrazione non incassa un importo accumulato prima del suo ingresso.
* **Staking opzionale con blocco temporale (`x/stakingtier`, un nuovo modulo).** Un delegante può bloccare una parte di una delega per 3, 6 o 12 mesi; la parte bloccata non può essere undelegata né ridelegata, e uno sblocco anticipato è consentito con una penalità che viene bruciata. Il blocco minimo è di 10 QOR. Vedi [Staking e delega](/user-guide/staking-and-delegation#time-locked-staking).
* **Nuova modalità di emissione.** `x/inflation` acquisisce una terza modalità di emissione, `target_apy`, con un parametro `target_apy_bps` (`0` su entrambe le reti; la modalità in vigore sulla mainnet è ancora `fixed`). Cambiare la modalità di emissione di una rete è una decisione di governance separata; la modalità in vigore è mostrata in `/qorechain/inflation/v1/params`.
* **Flag `possession_proven`** sui record degli account post-quantistici; la prova di possesso per le chiavi degli account resta opzionale.
* **Prova di possesso dei validatori del bridge.** La registrazione di un validatore del bridge richiede una prova di possesso e una chiave che nessun altro validatore del bridge utilizzi.
* **Finestra di challenge dell'RDK in tempo di blocco.** La finestra di challenge ottimistica è contata in tempo di blocco anziché in un numero di blocchi da esso derivato.
* **Hardening locale al nodo** (limiti alle richieste JSON-RPC, budget dei chunk di state-sync, pre-controlli sulla registrazione delle chiavi) e nuove query (`protocol_features`, `auth_nonce` e i campi aggiuntivi del pool di ricompense dei light node, come `monthly_cap_active`).

## v3.2.3 — Secondo batch di sicurezza di ottobre

**Focus della release:** il secondo batch di hardening di ottobre, applicato sulla mainnet dalla proposta di governance 11 all'altezza **3.662.051** (20 ottobre 2026, 16:01 UTC); applicato in precedenza sulla testnet all'altezza 8.003.746 (15 ottobre). L'upgrade attiva 52 funzionalità del protocollo a quell'altezza; formato di firma, indirizzi, decimali, memo e fee restano invariati.

* **Integrità delle chiavi post-quantistiche.** Chiavi deboli, degeneri e già utilizzate vengono rifiutate alla registrazione; la manutenzione delle chiavi ibride è irrigidita; i messaggi di gestione delle chiavi post-quantistiche non possono più essere eseguiti tramite authz; un account non può rimuovere il proprio ultimo algoritmo di firma. La registrazione (`MsgRegisterPQCKeyV2`, `tx pqc register-key-v2 ... --pqc-key <name>`) accetta una **prova di possesso opzionale**, verificata quando presente.
* **Finestre EVM con ambito limitato.** `MsgOpenEVMWindow` accetta i campi opzionali `native_only` (solo trasferimenti semplici di QOR nativo) e `allowed_targets` (fino a 16 destinatari) che restringono una finestra. Vedi [Finestra di autorizzazione EVM](/getting-started/first-transaction#evm-window).
* **Ledger di escrow dei rollup** per l'RDK, una **coda cross-VM atomica** con hardening dei precompile e **autorizzazione canonica dello stake**.
* **Creazione del vesting solo verso sé stessi.** La creazione di un account di vesting può finanziare solo l'account del creatore (i tre messaggi di vesting restano inoltre disattivati sul circuit breaker).
* **Correzioni economiche.** L'anno di emissione è derivato dalla durata dell'epoca; il lavoro di end-block dell'AMM è limitato; i record di burn vengono potati; la quota degli staker rimasta bloccata registrata è stata ricalcolata all'altezza dell'upgrade da 0 a 3.807.496,79 QOR (vedi [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Limite mensile dei light node.** Il limite di ricompensa per nodo è ora espresso su base mensile: 2.000 QOR per nodo ogni 30 giorni, in proporzione al tempo di blocco e all'uptime.
* **Authority delle licenze governabile.** Un nuovo `MsgUpdateAuthority` consente alla governance di sostituire l'authority che concede le licenze.
* **Le build pubbliche rifiutano le reti pubbliche.** Un binario compilato dall'albero dei sorgenti pubblico si arresta se viene puntato a una rete live.
* **Nuove route di lettura.** I parametri e il record di epoca di `x/inflation` sono serviti via REST sulla mainnet (`/qorechain/inflation/v1/params`, `/epoch_info`).

## v3.2.2 — Aggiornamento delle dipendenze e primo batch di sicurezza di ottobre (mainnet)

**Focus della release:** un upgrade coordinato applicato sulla mainnet dalla proposta di governance 7 all'altezza **3.556.788** (16 ottobre 2026, 17:59 UTC); applicato sulla testnet all'altezza 6.905.034 (2 ottobre). Il formato di firma è invariato.

* **Dipendenze.** Cosmos SDK v0.53.8, motore di consenso v0.38.26 e ibc-go v10.7.
* **26 funzionalità del protocollo** si attivano all'altezza di upgrade, tra cui: la delega EIP-7702 richiede un consenso post-quantistico (`MsgAuthorizeEVMDelegation`, annullato da `MsgClearEVMDelegation` o `MsgCloseEVMWindow`); i limiti dei multisig sono applicati nell'esecuzione dei blocchi; l'ammissione dei validatori è controllata su ogni percorso; controlli di integrità dell'AMM; gli account di modulo non possono essere rivendicati tramite l'EVM; le transazioni pre-EIP-155 vengono rifiutate; la registrazione delle chiavi post-quantistiche convalida la chiave classica; il messaggio di anchor dell'RDK e del multilayer passa a una seconda forma (v2); e viene applicato il canale di burn delle transazioni fallite.

## v3.2.1 — Hardening dei nodi

**Focus della release:** una release di sicurezza locale al nodo per la mainnet (14 ottobre 2026): **nessuna altezza di upgrade, nessuna modifica del consenso e nessuna votazione di governance**. I nodi sulla v3.2.0 continuano a seguire la chain.

* Irrigidisce i limiti di risorse dell'API pubblica, pone dei limiti all'EVM JSON-RPC e al mempool, e propaga via gossip le transazioni EVM promosse.
* Fissa l'EVM chain ID nella configurazione del nodo e lo confronta con il chain ID di Cosmos; gli operatori devono impostare `evm-chain-id = 9801` in `app.toml` (un valore diverso viene registrato nei log come errore).
* Aggiorna la dipendenza del motore di consenso; mantieni l'orologio di sistema sincronizzato via NTP (uno scostamento superiore a 60 secondi arresta il nodo).
* Consigliata a ogni operatore; `minCompatible` nel manifest della mainnet era 3.2.0 all'epoca.

La v3.2.1 è stata applicata nodo per nodo e non ha un'altezza di upgrade; è stata superata sulla mainnet dalla v3.2.2 (16 ottobre), dalla v3.2.3 (20 ottobre), dalla v3.2.4 (23 ottobre), dalla v3.2.5 (29 ottobre), dalla v3.2.6 (4 novembre) e dalla v3.2.7 (12 novembre).

## v3.2.0 — Finestra di autorizzazione EVM e correzioni contabili

**Focus della release:** rendere il requisito post-quantistico effettivo su ogni corsia e chiudere due lacune contabili. Applicata sulla mainnet dalla proposta di governance n. 6 all'altezza **2.981.742** (25 settembre 2026, 12:07 UTC); applicata sulla testnet all'altezza 5.920.000.

* **Finestra di autorizzazione EVM (breaking per i wallet EVM).** Una transazione EVM è ora ammessa solo da un account che abbia una chiave ML-DSA-87 registrata **e** una finestra aperta. La finestra viene aperta con un messaggio della corsia Cosmos (`MsgOpenEVMWindow`, con una firma ibrida ML-DSA-87 (FIPS 204)) ed è limitata da blocchi (≤ 17.280), transazioni (≤ 1.000) e valore totale (valore trasferito più la fee massima di ciascuna transazione); `MsgCloseEVMWindow` la revoca. La firma Ethereum standard resta invariata all'interno di una finestra. La corsia EVM, che era stata disattivata sulla mainnet tramite il circuit breaker dal 16 settembre, è stata riaperta nello stesso blocco in cui la regola è entrata in vigore. Vedi [Finestra di autorizzazione EVM](/getting-started/first-transaction#evm-window).
* **Firma ibrida v2.** Le firme post-quantistiche sono ora calcolate su sign-bytes con tag di dominio e vincolati alla chain; la prima forma viene rifiutata dall'altezza di upgrade. I client consultano i piani di upgrade applicati del nodo per scegliere la forma; la CLI (`--sign-bytes auto`), l'SDK 0.8.x e wallet-adapter 0.2.x lo fanno. I payload di migrazione delle chiavi e di attestazione del bridge sono passati allo stesso schema. Vedi [Sicurezza post-quantistica](/architecture/post-quantum-security#sign-bytes-v2).
* **Quota degli staker pagata.** La quota del 10 % degli staker nella ripartizione delle fee veniva depositata dove non copriva alcun credito; da questo upgrade viene pagata come normale ricompensa di staking. L'importo già accumulato (6.693.045,92 QOR sulla mainnet) è registrato on-chain (`GET /qorechain/burn/v1/stranded_rewards`) e poteva essere spostato solo da un voto di governance (`MsgReleaseStrandedRewards`); la governance lo ha rilasciato a ottobre 2026 (vedi la [cronologia della governance](#governance-timeline) e [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Riserva delle ricompense dei light node.** La quota del 3 % dei light node accumulata mentre nessun nodo era idoneo (3.156.009,33 QOR sulla mainnet) è registrata come riserva (`GET /qorechain/lightnode/v1/reward_pool`), esclusa dalla distribuzione e spostabile solo dalla governance (rilasciata a ottobre 2026); in seguito la distribuzione paga solo quanto accumulato dall'esecuzione precedente, con un limite per nodo. La registrazione dei light node era ancora chiusa con questa release e da allora è stata aperta (vedi [Light Node](/light-node/overview#reward-program-status)).
* **Il limite di transazioni per mittente** è ora applicato (600 transazioni ogni 30 blocchi per mittente, in modo che i relayer possano operare).
* **La mappa delle versioni dei moduli dell'upgrade** ora elenca tutti i moduli (48), correggendo una lacuna che avrebbe interessato le migrazioni successive.
* Inoltre: account di modulo del bridge e payload di attestazione rafforzati, blocchi proposti convalidati, settlement dei rollup limitato al sequencer del rollup con escrow per rollup e un burn di creazione effettivo, stake del creatore multilayer bloccato alla registrazione e restituito alla dismissione, flag `enabled` dello smart account applicato su ogni percorso, e percorsi di ammissione dei validatori e di creazione del vesting chiusi all'annidamento authz.

## v3.1.96 + v3.1.97 — Blocco degli accessi QoreChain Native

**Focus della release:** chiudere l'upload e l'istanziazione permissionless del codice contratto, a seguito di un advisory di sicurezza a livello di settore per CosmWasm, il runtime su cui si basa QoreChain Native.

* **L'upload e l'istanziazione dei contratti richiedono ora un permesso esplicito.** `code_upload_access` e `instantiate_default_permission` sono impostati su `Nobody` sia su mainnet sia su testnet — verificato live, indipendentemente da quale dei due tag un dato nodo stia eseguendo, poiché si tratta di un parametro on-chain e non di qualcosa che solo i binari più recenti applicano. Vedi [Sviluppo QoreChain Native](/developer-guide/cosmwasm-development) per capire cosa significa questo se stai sviluppando un contratto. I contratti già istanziati non sono interessati — `execute` e `query` funzionano come prima. Su entrambe le reti i tre messaggi QoreChain Native di upload e istanziazione sono inoltre disattivati sul circuit breaker.
* **Build di release a indirizzo di posizione indipendente (PIE)**, secondo le linee guida di hardening dello stesso advisory, così l'indirizzo di memoria che un exploit dovrebbe indovinare viene randomizzato per ogni processo. I binari con linking dinamico hanno richiesto un solo flag di build; verificato che non rompe lo stato.

## v3.1.95 — Hardening EVM Cosmos

**Focus della release:** aggiornamento di sicurezza rolling alla libreria di contabilità dei saldi EVM.

* **Hardening dell'overflow** — Un percorso di aggiornamento dei saldi EVM ora fallisce in modo sicuro invece di eseguire un wrap silenzioso in una condizione di overflow estremo. Distribuito come aggiornamento rolling che non rompe il consenso — non è stata richiesta alcuna votazione di governance né un halt coordinato ad una determinata altezza.

## v3.1.94 — Cap di emissione e hardening dei messaggi amministrativi

**Focus della release:** allineare l'emissione delle ricompense di staking alle reali condizioni della rete, e irrigidire i controlli di autorizzazione sui messaggi amministrativi privilegiati.

* **Cap di emissione** — Una proposta di governance, approvata con il pieno supporto dello stake bonded e applicata all'altezza 2.122.074 (26 agosto 2026), ha sostituito il programma di emissione a decadimento originale con un importo fisso per epoca sotto un cap cumulativo rigido. Il programma originale era stato calibrato per una rete molto più matura e completamente bonded; rispetto allo stake bonded reale stava erogando molto più velocemente del previsto. L'importo per epoca e il cap sono stati aumentati dalla proposta di governance 10 il 19 ottobre 2026. Vedi [Tokenomics](/architecture/tokenomics#staking-reward-schedule) per i numeri attuali.
* **Hardening dei messaggi amministrativi** — Un insieme di messaggi amministrativi privilegiati, protetti da authority, ora verifica il firmatario rispetto all'indirizzo proprio del modulo di governance, invece di fidarsi di un valore trasportato nel messaggio stesso.
* Include inoltre la correzione di affidabilità dell'onboarding dei nodi della v3.1.92, per qualsiasi nodo che effettui l'upgrade direttamente a questa release.

## v3.1.92 — Affidabilità della sincronizzazione dei nodi

**Focus della release:** onboarding dei nodi più affidabile da snapshot e dall'archivio della chain pubblicato.

* **Correzione della sincronizzazione da snapshot e archivio** — Risolto un problema per cui un nodo che si ripristinava da uno snapshot di state-sync o dall'archivio della chain pubblicato poteva non riuscire a completare la sincronizzazione oltre determinati blocchi storici. L'onboarding tramite entrambi i percorsi ora si completa in modo affidabile.

## v3.1.90 — Conteggio dell'uptime dei light node

**Focus della release:** l'uptime misurato per l'idoneità alle ricompense dei light node ora si accumula in modo coerente nel tempo.

* **Uptime ad accumulo progressivo** — L'uptime rilevante per l'idoneità alle ricompense di un light node viene ora calcolato accumulando in avanti il numero atteso di heartbeat a partire dalla sua registrazione, in base all'intervallo di heartbeat in vigore in ciascun momento, anziché ricalcolando l'intera cronologia secondo l'intervallo attualmente in vigore. Una modifica di governance all'intervallo di heartbeat influisce quindi sull'uptime solo da quel momento in avanti, e non rivaluta mai retroattivamente le prestazioni passate di un nodo.

## v3.1.86 — Salvaguardia del recupero dei validatori

**Focus della release:** un validatore non può più restare bloccato in modo permanente nel recupero da una jail per downtime.

* **Correzione del blocco da jail** — Un account operatore di validatore senza chiave post-quantistica registrata può ora sempre inviare `MsgUnjail` per recuperare da una jail per downtime, anche quando l'enforcement delle firme ibride è impostato su required con il fallback classico disabilitato. In precedenza, un simile account non aveva alcun percorso di recupero, poiché l'unjailing stesso richiedeva l'invio di una transazione che gli era impedito di inviare.
* **Snapshot di state-sync** — La generazione di snapshot è abilitata su tutta la rete, permettendo a nuovi validatori e full node di unirsi rapidamente tramite state sync invece che tramite un replay storico completo.

## v3.1.85 — Spesa delegata tramite wallet collegati

**Focus della release:** una chiave di wallet esterno collegata (Phantom, MetaMask) può ora **spendere** dall'unico account canonico post-quantistico — con permessi a privilegio minimo, limiti di spesa e revoca istantanea.

* **Corsie di esecuzione per authenticator** — Due nuovi messaggi permettono a un authenticator registrato di autorizzare trasferimenti dall'account canonico senza la presenza del titolare dell'account: **`MsgExecuteEVM`** (una chiamata/trasferimento EVM dall'indirizzo `0x…` dell'account) e **`MsgExecuteCosmos`** (un invio bank sulla corsia Native). Un **relayer** invia e paga l'envelope — la sua firma ibrida PQC soddisfa i requisiti della transazione — mentre la firma dell'authenticator su sign bytes con separazione di dominio e protezione anti-replay costituisce l'autorizzazione. La chiave esterna non necessita mai di una co-firma ML-DSA.
* **MetaMask come authenticator** — Gli authenticator secp256k1 possono ora essere registrati tramite il loro **indirizzo Ethereum a 20 byte** e verificati via **EIP-191 `personal_sign`** (oltre alla forma a chiave compressa da 33 byte), così un normale account MetaMask può essere collegato e spendere entro i limiti.
* **Enforcement su tutte e tre le corsie** — Gli scope dei permessi e i limiti di valore **SpendingRule** (per transazione + massimali giornalieri) sono applicati sulle corsie Native, EVM e SVM; i messaggi di gestione delle chiavi non sono mai delegabili. Codici di errore distinti consentono ai wallet di mostrare il messaggio corretto: `5` limite di spesa superato, `6` authenticator scaduto, `10` permesso negato, `11` replay rifiutato.
* **Query dello schema dei permessi** — `GET /qorechain/abstractaccount/v1/permission_schema` (anche gRPC/CLI) restituisce la tassonomia canonica dei permessi (11 permessi), la mappa messaggio→permesso e l'elenco dei messaggi non delegabili, così i wallet convalidano gli scope senza hardcoding.
* **Rotazione della chiave PQC nello stesso algoritmo** — Il nuovo **`MsgRotatePQCKey`** ruota la chiave ML-DSA-87 di un account all'interno dello stesso algoritmo (con doppia firma della vecchia e della nuova chiave), consentendo la migrazione delle chiavi con derivazione legacy alla derivazione canonica vincolata all'indirizzo e il ritiro di una chiave compromessa. Nuovi comandi CLI: `tx pqc rotate-key` e `tx pqc recover-key` (recupero deterministico della chiave da una mnemonica).
* **Transazioni con chiave root invariate** — Le modifiche sono additive; i normali flussi di wallet ed exchange restano invariati. Gli operatori di nodi devono trovarsi sulla **v3.1.85** entro l'altezza di upgrade della rete.
* **Stato attuale** — Le funzionalità di smart account e di wallet collegato sono implementate ma **disattivate sulla mainnet** (`abstractaccount.enabled = false`) e attivate sulla testnet (verificato il 27 ottobre 2026); sulla mainnet, dalla v3.2.0 ogni percorso degli authenticator viene rifiutato finché il flag è disattivato. Controlla `GET /qorechain/abstractaccount/v1/config` prima di proporre un flusso di collegamento.

## v3.1.84 — Permessi degli authenticator e limiti di spesa

**Focus della release:** il modello di permessi alla base della spesa delegata.

* **Tassonomia canonica dei permessi** — Undici permessi (`all`, `send`, `delegate`, `withdraw`, `vote`, `evm`, `wasm`, `svm`, `amm`, `ibc`, `deploy`) con una mappa messaggio→permesso fail-closed: un tipo di messaggio non mappato viene negato, e i messaggi di gestione delle chiavi non possono mai essere delegati.
* **Enforcement delle SpendingRule** — Massimali di spesa per transazione e giornalieri (UTC) con elenchi di denom consentiti, applicati e registrati per ciascuna coppia (account, authenticator).
* **Autorizzazione sulla corsia SVM** — Le azioni autorizzate da una chiave a schema esterno (ad es. Phantom ed25519) sulla corsia SVM passano attraverso lo stesso gate di autorizzazione centrale.

## v3.1.83 — Firma con account unificato su tutte e tre le interfacce

**Focus della release:** una chiave, un account — un'unica identità unificata che ora può **firmare**, e non soltanto detenere un saldo, sulle interfacce Cosmos, EVM e SVM.

* **Una chiave firma su ogni corsia** — Un account creato eth-native (indirizzo = keccak della sua chiave pubblica secp256k1) ora firma anche le transazioni della corsia Cosmos con lo schema `eth_secp256k1`, oltre alle transazioni EVM. Le sue forme `qor1…` (Cosmos), `0x…` (EVM) e Solana-VM (base58) sono un'unica identità a 20 byte che **detiene un solo saldo** e **spende su tutte e tre le corsie** — incluse le transazioni Cosmos ibride post-quantistiche (ML-DSA-87).
* **Firma post-quantistica invariata** — L'account unificato continua a registrare la propria chiave ML-DSA-87 e a includere la firma ibrida FIPS-204 richiesta dalla chain; la parte classica è `eth_secp256k1` (keccak) invece dello schema coinType-118. Gli account coinType-118 esistenti non sono interessati.
* **Rolling upgrade neutro rispetto al consenso** — Distribuito come rolling upgrade del binario su entrambe le reti, **senza re-genesis e senza halt della chain**. Saldi degli account, storico e genesis restano invariati.
* **Tooling client** — `@qorechain/wallet-adapter` 0.1.5 aggiunge la firma Cosmos eth-native (`signClassicalEth` / `signHybridEth`), la generazione unificata dei 3 indirizzi e `walletFromSeed` (deriva l'account canonico da un qualunque seed di 32 byte — ad es. una firma Phantom); `@qorechain/chain-bridge` acquisisce un percorso di firma `eth_secp256k1`.

:::caution Operatori di nodi — upgrade obbligatorio
I full node devono eseguire la **v3.1.83+**. Un nodo precedente alla 3.1.83 non è in grado di decodificare una transazione eth-native (`eth_secp256k1`) e smetterà di sincronizzarsi non appena una di esse compare in un blocco. Scarica il bundle corrente da [download.qore.host](https://download.qore.host).
:::

## v3.1.82 — QOR nativo su SVM live + abilitazione degli integratori

**Focus della release:** l'unificazione del QOR nativo su SVM in esecuzione su entrambe le reti, più tutto ciò che serve a un exchange o a un integratore per connettersi.

* **Saldo QOR nativo unificato live su tutte e tre le interfacce** — L'unificazione SVM (v3.1.81) è confermata live su mainnet e testnet: lo stesso account detiene un unico saldo visibile come `uqor` (6 decimali) su Cosmos, in stile wei a 18 decimali sull'EVM e in lamports (9 decimali; 1 uqor = 1.000 lamports) sull'interfaccia compatibile con Solana.
* **Endpoint pubblici verificati** — Endpoint HTTPS pubblici per RPC di consenso, REST, JSON-RPC EVM e JSON-RPC SVM su entrambe le reti, oltre al [block explorer](https://explore.qore.network) pubblico. Vedi [Reti](/appendix/networks).
* **Download** — Bundle versionati dei binari dei nodi, la genesis della mainnet e snapshot aggiornati dei dati della chain (con checksum SHA-256) pubblicati su [download.qore.host](https://download.qore.host).
* **Firma post-quantistica deterministica in tutto lo stack client** — `@qorechain/pqc` 0.1.1 firma ML-DSA-87 in modo deterministico (FIPS-204 §3.4) in tutti e sei i binding di linguaggio, in linea con ciò che la chain accetta; `@qorechain/wallet-adapter` 0.1.2 vi si appoggia per la firma delle transazioni ibride.
* **Guida per integratori** — Nuova [Guida per exchange e integratori](/developer-guide/exchange-integration) che copre depositi, prelievi e operazioni dei nodi sulle tre interfacce.

## v3.1.81 — Unificazione del QOR nativo su SVM

**Focus della release:** il QOR nativo come asset di prima classe sull'interfaccia compatibile con Solana.

* **QOR nativo su SVM** — Il runtime SVM ora espone direttamente il saldo QOR nativo dell'account (in lamports), invece di tracciare un saldo separato riservato all'SVM. `getBalance` e `getSignaturesForAddress` operano sui fondi nativi, e i trasferimenti del System Program muovono QOR nativo.
* **Mappatura degli indirizzi SVM** — L'indirizzo SVM di un account è derivato dai suoi 20 byte di account (riempiti a destra fino a 32 byte, codificati in base58), così gli indirizzi Cosmos, EVM e SVM di una stessa chiave fanno riferimento agli stessi fondi.

## v3.1.80 — Query degli anchor di stato multilayer

**Focus della release:** anchor di settlement leggibili e verificabili offline per i rollup.

* **Query di lettura degli anchor** — Il servizio di query `x/multilayer` ora espone `Anchor` (l'anchor di stato più recente per un layer) e `Anchors` (lo storico degli anchor di un layer), così i client possono recuperare l'anchor di settlement di un layer e verificarlo in modo indipendente.
* **Gateway REST per multilayer** — Ogni query multilayer (`params`, `layers`, `layers/{layer_id}`, `anchor/{layer_id}`, `anchors/{layer_id}`, `routing-stats`) è ora disponibile via REST oltre che via gRPC.
* **Ricevute di settlement ML-DSA-87 sbloccate** — Ogni anchor include una firma **ML-DSA-87 (Dilithium-5)** sui suoi campi canonici, fornendo la base on-chain per la verifica offline delle ricevute di settlement del Rollup Development Kit.

## v3.1.79 — Auto-provisioning dei validatori per le reti bridge

**Focus della release:** partecipazione chiavi in mano sulle reti connesse per i validatori con licenza.

* **Framework di driver di rete** — Un framework di driver dichiarativo consente a un validatore QoreChain in possesso della licenza `validator_<chain>` (o `qcb_bridge`) pertinente di avere il client della rete esterna corrispondente provisionato, configurato ed eseguito sullo stesso nodo sotto l'orchestrazione di QoreChain — solo dopo l'attivazione della licenza.
* **Driver per tutte le 37 reti bridge** — La copertura si estende a ogni rete connessa, classificata per modello di partecipazione (validatore permissionless, con cap/elezione/ammissione, full-node L2 e ruoli non-staking/trust-list). Lo stake e le chiavi di firma della rete esterna restano forniti dall'operatore per ciascuna rete; QoreChain fornisce il framework e il gate di licenza applicato.

## v3.1.78 — Prontezza pre-deploy

**Focus della release:** wallet, bridge, IBC e licensing tutti funzionanti al lancio — senza governance post-deploy.

* **Attivazione trustless dei bridge post-deploy** — Una chiave `bridge_admin` (o un titolare della licenza `qcb_bridge`) può attivare il bridge di qualsiasi chain connessa con un'unica transazione firmata (`tx bridge update-chain-config` / `set-verifier-bootstrap`) — impostando indirizzo del contratto, conferme, architettura, stato, il verifier attivo e la trust root del verifier — senza proposta di governance né upgrade della chain.
* **Gate di licenza per le reti dei validatori** — L'orchestratore ora applica (fail-closed) la licenza `validator_<chain>` / `qcb_bridge` prima di avviare qualsiasi client di rete esterna.
* **Pacchetti di integrazione wallet** — `@qorechain/wallet-adapter` e `@qorechain/connect` pubblicati su npm (v0.1.0), con registrazione della rete su MetaMask in una sola chiamata (EIP-3085, QOR nativo a **18 decimali** sul binario EVM) e configurazione del gas price per Keplr.
* **Relayer IBC chiavi in mano** — Configurazione del relayer pronta all'uso e tooling di bootstrap dei canali per le otto controparti IBC, così i canali si attivano post-deploy senza configurazioni ad hoc.

## v3.1.77 — Endpoint REST per bridge e burn

**Focus della release:** accesso REST in sola lettura per i moduli cross-chain e di supply.

* **Endpoint REST del bridge** — Endpoint di query HTTP in sola lettura per il modulo bridge, che espongono lo stato del bridge via REST standard oltre che via gRPC.
* **Endpoint REST del burn** — Endpoint di query HTTP in sola lettura per il modulo burn, che rendono interrogabili via REST standard i dati di distribuzione delle fee e di supply.

## v3.1.76 — Modernizzazione della toolchain SVM

**Focus della release:** aggiornamento della compatibilità con la Solana Virtual Machine.

* **Supporto ai programmi con toolchain corrente** — Esecuzione SVM modernizzata affinché i programmi compilati con la toolchain Solana corrente girino sul runtime SVM di QoreChain.

## v3.1.75 — JSON-RPC SVM di default

**Focus della release:** RPC compatibile con Solana pronto all'uso.

* **JSON-RPC compatibile con Solana** — Il server JSON-RPC SVM è ora abilitato di default (porta **8899**) e avviato automaticamente con il nodo, fornendo un'interfaccia RPC compatibile con Solana per il tooling SVM.

## v3.1.74 — Preset di profilo per i rollup

**Focus della release:** usabilità e settlement del Rollup Development Kit.

* **Applicazione dei preset di profilo** — La creazione di un rollup ora applica il preset del profilo selezionato (DeFi, gaming, NFT, enterprise o completamente custom), così i nuovi rollup ereditano default sensati per il loro caso d'uso.
* **Settlement ottimistico** — Il percorso di settlement ottimistico (invio dei batch e challenge) è operativo end-to-end.

## v3.1.73 — Baseline di hash post-quantistica

**Focus della release:** completamento della baseline crittografica post-quantistica di default.

* **SHAKE-256 come hash di default** — SHAKE-256 (famiglia SHA-3) è adottato come hash applicativo di default, completando la baseline post-quantistica di default composta da firme **ML-DSA-87 (Dilithium-5)**, incapsulamento di chiave **ML-KEM-1024** e hashing **SHAKE-256**.

## v3.1.72 — Stabilità e manutenzione

**Focus della release:** manutenzione ordinaria di stabilità e della pipeline di build.

* **Miglioramenti di stabilità** — Manutenzione interna di stabilità, dipendenze e pipeline di build, senza cambiamenti di comportamento visibili all'esterno.

## v3.1.71 — Firme ibride PQC applicate di default

**Focus della release:** sicurezza post-quantistica attiva di default sul percorso di transazione Cosmos.

* **Firme ibride richieste di default** — Le firme ibride post-quantistiche sono ora applicate di default sul percorso di transazione Cosmos: ogni transazione include una firma post-quantistica **ML-DSA-87 (Dilithium-5)** accanto alla firma classica **secp256k1**.
* **Enforcement controllato dalla governance** — La modalità di enforcement resta controllata dalla governance, con il default impostato su **required**.

## v3.1.70 — Hardening di produzione

**Focus della release:** hardening di produzione e ottimizzazione del consenso per la mainnet live.

* **Ottimizzazione del consenso PRISM** — Miglioramenti continui al layer di ottimizzazione a reinforcement learning PRISM per il tuning adattivo dei parametri in condizioni di rete live, con controlli di sicurezza a circuit-breaker.
* **Prestazioni e stabilità** — Affinamenti di throughput, latenza e utilizzo delle risorse su validatori e full node.
* **Tooling operativo** — Miglioramenti a monitoraggio, query ed ergonomia operativa dei nodi per gli operatori mainnet.
* **Allineamento a Tokenomics v2.1** — Distribuzione delle fee e meccaniche di emissione allineate al modello economico a supply fissa ed emissione finita (in seguito affinato dal cap di emissione della v3.1.94).

## v3.0.0 — Genesis della mainnet

**Focus della release:** lancio della mainnet ed evento di generazione del token.

* **Lancio della mainnet.** La mainnet QoreChain (`qorechain-vladi`, chain ID EVM 9801) è stata lanciata pubblicamente per la prima volta il **7 giugno 2026**, con il token generation event (TGE) alla genesis. La chain è stata poi riavviata: il primo blocco della chain `qorechain-vladi` attuale è del **29 giugno 2026** (17:03 UTC).
* **Ripartizione delle fee a cinque vie** — Distribuzione delle fee di protocollo tra validatori, burn, treasury, staker e light node (**37 / 30 / 20 / 10 / 3**), con l'aggiunta di una quota dedicata ai light node.
* **AMM on-chain** — Modulo nativo di automated market maker (`x/amm`) per pool di liquidità e swap on-chain.
* **Licensing on-chain** — Modulo di licenze on-chain (`x/license`) per registrare e gestire i diritti di protocollo.
* **Paradigmi di settlement consolidati** — Le modalità di settlement dell'RDK finalizzate come optimistic, zk, based e sovereign.

## v1.4.0 — Espansione pre-mainnet

**Focus della release:** copertura cross-chain e stabilizzazione della release candidate in vista della mainnet.

* **Copertura cross-chain estesa** — Connettività IBC e bridge aggiuntiva verso un insieme più ampio di reti esterne.
* **Partecipazione dei light node** — Introdotti i light node e le fondamenta per le loro ricompense da quota di fee.
* **Hardening della release candidate** — Test estensivi, audit e stabilizzazione di tutti i moduli core in preparazione della genesis della mainnet.

## v1.3.0 — Rollup Development Kit

**Focus della release:** infrastruttura nativa per rollup per deployment di rollup sovrani e a sicurezza condivisa.

* **Modulo x/rdk** — Rollup Development Kit completo con quattro paradigmi di settlement: optimistic, zk, based e sovereign
* **5 profili preset** — Template di rollup preconfigurati per casi d'uso DeFi, gaming, NFT, enterprise e completamente custom
* **Data availability nativa** — Layer di DA on-chain con archiviazione blob, gestione della retention e ciclo di vita del pruning
* **Auto-finalizzazione via EndBlocker** — Finalizzazione automatica dei batch alla scadenza della finestra di challenge, senza alcun intervento dell'operatore
* **Selezione del profilo assistita da AI** — Query `suggest-profile` che raccomanda una configurazione ottimale del rollup in base al caso d'uso previsto
* **Integrazione multilayer** — I rollup si registrano come layer nell'architettura multilayer, ereditando le meccaniche di routing, anchoring e challenge
* **Ciclo di vita dell'escrow bancario** — Lo stake dell'operatore è tenuto in escrow durante l'operatività del rollup e rilasciato allo spegnimento pulito o confiscato in caso di slashing

## v1.2.0 — IBC e bridge

**Focus della release:** connettività cross-chain e astrazioni avanzate degli account.

* *(Progettato; il layer cross-chain è ancora in sospeso — vedi [Architettura del bridge](/architecture/bridge-architecture).)* **25 connessioni cross-chain** — 8 canali IBC e 17 connessioni QoreChain Bridge (QCB) verso reti esterne
* **Modulo x/babylon** — Integrazione di restaking BTC che consente ai detentori di Bitcoin di partecipare alla sicurezza dello staking di QoreChain
* **Modulo x/abstractaccount** — Framework di smart account con regole di spesa programmabili, session key e logica di autenticazione personalizzata
* **Modulo x/fairblock** — Threshold Identity-Based Encryption (tIBE) per la cifratura delle transazioni resistente al MEV
* **Modulo x/gasabstraction** — Progetto del pagamento del gas multi-token con supporto per QOR nativo, USDC via bridge IBC e ATOM via bridge IBC (nessun canale IBC è ancora aperto)
* **Prioritizzazione delle TX a 5 corsie** — Definizioni delle corsie per la prioritizzazione dello spazio nei blocchi (solo configurazione; non applicata dal mempool live)
* **Configurazioni di relayer IBC** — Setup di relayer preconfigurati per tutti i canali IBC supportati
* **Integrazione bridge-burn** — Le fee dei bridge sono instradate attraverso la distribuzione delle fee del modulo burn

## v1.1.0 — Firme ibride PQC

**Focus della release:** sicurezza crittografica post-quantistica e agilità algoritmica.

* **Doppie firme secp256k1 (ECDSA) + ML-DSA-87** — Ogni transazione include sia una firma classica sia una post-quantistica, verificate nella catena dell'AnteHandler
* **3 modalità di enforcement** — Enforcement configurabile delle firme ibride: off (modalità 0), permissive (modalità 1, PQC opzionale), mandatory (modalità 2, PQC obbligatoria)
* **Registrazione della chiave** — Le prime build registravano automaticamente una chiave pubblica PQC alla prima transazione ibrida; quel comportamento è stato rimosso e ora una chiave si registra esplicitamente con `MsgRegisterPQCKeyV2` (vedi [Prima transazione](/getting-started/first-transaction#register-pqc-key))
* **Fondamento di hash SHAKE-256** — Tutte le operazioni di hashing legate alla PQC usano SHAKE-256 (famiglia SHA-3) per la derivazione degli indirizzi
* **Interfacce di attestazione TEE** — Supporto all'attestazione in Trusted Execution Environment per dimostrare l'integrità della generazione delle chiavi PQC
* **Framework di agilità algoritmica** — Registro di algoritmi pluggable che consente di aggiungere futuri algoritmi PQC tramite governance senza upgrade della chain

## v1.0.0 — Genesis (motore di tokenomics)

**Focus della release:** lancio iniziale del protocollo con tokenomics completa, esecuzione multi-VM e operazioni assistite da AI.

* **Modulo x/burn** — Meccanismo di burn delle fee multicanale con distribuzione a quattro vie tra validatori, burn, treasury e staker
* **Modulo x/xqore** — Derivato di staking di governance con penalità di sblocco anticipato a livelli e redistribuzione del rebase in modalità PvP
* **Modulo x/inflation** — Emissione basata su epoche con decadimento annuale (sostituita nella v3.1.94 da un importo fisso per epoca sotto un cap cumulativo rigido)
* **Layer di consenso PRISM** — Ottimizzazione a reinforcement learning (PPO) per il tuning dinamico dei parametri della chain con controlli di sicurezza a circuit-breaker
* **CPoS a triplo pool** — Composite Proof-of-Stake con pool di validatori RPoS, DPoS e PoS ponderati per punteggio di reputazione (implementato in `x/qca`; non ancora collegato alla produzione dei blocchi)
* **Governance QDRW** — Formula del potere di voto Quadratic Delegation with Reputation Weighting (implementata; disabilitata sulle reti live)
* **Runtime EVM + QoreChain Native + SVM** — Tre ambienti di esecuzione concorrenti: il QoreChain EVM Engine, gli smart contract QoreChain Native e la Solana Virtual Machine
* **Bridge cross-VM** — Passaggio di messaggi e trasferimenti di asset tra i runtime EVM, QoreChain Native e SVM all'interno di un singolo blocco
* **Crittografia post-quantistica** — Firma ML-DSA-87 basata su una libreria PQC ad alte prestazioni
* **QCAI** — Analisi euristica on-chain con sidecar off-chain opzionale per rilevamento delle frodi, stima delle fee e ottimizzazione della rete
* **Deployment containerizzato** — Deployment completo di testnet multi-validatore con servizio sidecar e block indexer
* **Block indexer** — Listener dei blocchi con archiviazione persistente per query storiche e analytics
