---
slug: /appendix/networks
title: Reti
sidebar_label: Reti
sidebar_position: 4
---

# Reti

Un riferimento consolidato per le reti QoreChain — identificatori di chain, chain ID EVM, denominazione del token, prefissi degli indirizzi, endpoint pubblici e porte di servizio standard.

## Le reti in sintesi

| | Mainnet | Testnet |
|---|---|---|
| **Stato** | Attiva | Testnet attiva |
| **Chain ID Cosmos** | `qorechain-vladi` | `qorechain-diana` |
| **Chain ID EVM (EIP-155)** | **9801** (esadecimale `0x2649`) | **9800** (esadecimale `0x2648`) |
| **Attiva dal** | Primo lancio pubblico il 7 giugno 2026. La chain è stata poi riavviata: il blocco 1 della chain attuale è del 29 giugno 2026, alle 17:03 UTC | 1 luglio 2026 (in continuo da allora; nessun reset) |
| **Versione della chain** | v3.3.0 (applicata all'altezza 4.881.500, 22 dicembre 2026, proposta di governance 22). La v3.2.10 è stata applicata all'altezza 4.653.500 il 9 dicembre 2026 (proposta di governance accelerata 21), la v3.2.9 è stata applicata all'altezza 4.420.000 il 26 novembre 2026 (proposta 18), la v3.2.8 all'altezza 4.273.000 il 18 novembre 2026 (proposta 17), la v3.2.7 all'altezza 4.164.600 il 12 novembre 2026 (proposta 16), la v3.2.6 all'altezza 4.020.000 il 4 novembre 2026 (proposta 15), la v3.2.5 all'altezza 3.906.833 il 29 ottobre 2026, la v3.2.4 all'altezza 3.742.566 il 23 ottobre 2026 e la v3.2.3 all'altezza 3.662.051 il 20 ottobre 2026 | v3.3.0 (applicata all'altezza 11.529.500, 8 dicembre 2026, dalla proposta di governance accelerata 73 della testnet; la testnet l'ha ricevuta per prima, la mainnet l'ha seguita il 22 dicembre 2026). La v3.2.10 è stata applicata all'altezza 10.654.800 il 24 novembre 2026 (proposta 43), la v3.2.9 all'altezza 10.424.000 il 20 novembre 2026 (proposta 39), la v3.2.8 all'altezza 9.929.500 il 12 novembre 2026, la v3.2.7 all'altezza 9.594.600 il 6 novembre, la v3.2.6 all'altezza 8.970.638 il 27 ottobre, la v3.2.5 a 8.890.800 il 26 ottobre e la v3.2.4 a 8.337.253 il 19 ottobre |
| **Tempo di blocco (media misurata)** | circa 4,8 s | circa 1,5 s |
| **Firme dei blocchi dei validatori** | Ed25519 e, accanto, ML-DSA-65 dal blocco 4.924.700 (24 dicembre 2026); obbligatoria da quel blocco | Ed25519 e, dal blocco 11.572.700 (9 dicembre 2026), una firma ML-DSA-65 obbligatoria accanto |
| **Manifest di rilascio** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **Framework** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **Prezzo minimo del gas** | `0.1uqor` | `0.1uqor` |
| **Token di test** | Nessuno | Token Fest fUSD, fETH e fBTC (senza valore; vedi [Faucet](/dashboard/faucet#fest-tokens)) |
| **Guida alla connessione** | [Connessione alla Mainnet](/getting-started/connecting-to-mainnet) | [Connessione alla Testnet](/getting-started/connecting-to-testnet) |

Entrambi i manifest sono la fonte di verità per la release che un nodo nuovo deve eseguire. Entrambe le reti ricevono upgrade coordinati tramite la governance, quindi ogni manifest riporta l'`upgradeHeight` della propria release corrente e una versione `minCompatible`. Un nodo nuovo ha bisogno della v3.3.0 su entrambe le reti, con il bundle indicato nel manifest di ciascuna rete. Letto il 22 dicembre 2026, il manifest della mainnet aveva `version` 3.3.0, `minCompatible` 3.2.10, `upgradeHeight` 4881500 e il bundle `qorechaind-v3.3.0-linux-amd64.tar.gz` (109.615.585 byte, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`); il manifest della testnet (letto anch'esso il 22 dicembre 2026) aveva `version` e `minCompatible` 3.3.0, `upgradeHeight` 11529500 e il bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 byte, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). La testnet riceve ogni release per prima, quindi un nodo che si unisce a una qualsiasi delle due reti deve continuare a seguire il proprio manifest. Un nodo ancora sulla v3.2.10 si è fermato all'altezza 4.881.500 della mainnet con `UPGRADE "v3.3.0" NEEDED`. Letture precedenti: l'11 dicembre 2026 il manifest della mainnet aveva `version` 3.2.10, `minCompatible` 3.2.9, `upgradeHeight` 4653500 e il bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111.889.348 byte, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`); il 29 novembre 2026 il manifest della mainnet indicava `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111.751.202 byte, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000) e il manifest della testnet `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 byte, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800); il 19 novembre 2026 il manifest della mainnet indicava il bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 byte, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000); il 12 novembre 2026 aveva indicato `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 byte, `upgradeHeight` 4164600), lo stesso bundle indicato dal manifest della testnet il 7 novembre 2026, mentre la testnet eseguiva la v3.2.7. Leggi il nome e il checksum correnti del bundle dal manifest e vedi [Connessione alla testnet](/getting-started/connecting-to-testnet). Non copiare mai un binario da una rete all'altra.

## Endpoint pubblici {#public-endpoints}

Tutti gli endpoint pubblici sono serviti tramite HTTPS.

| Servizio | Mainnet | Testnet |
|---|---|---|
| RPC di consenso | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| WebSocket di consenso | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| Cosmos REST (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| JSON-RPC EVM | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| WebSocket EVM | — | `wss://evm-ws-testnet.qore.host` |
| JSON-RPC SVM (compatibile Solana) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| Esploratore di blocchi | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (passare a Testnet) |
| Download (binario / genesis / snapshot) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
L'endpoint SVM pubblico della mainnet è in **sola lettura**. Per le transazioni SVM sulla testnet, vedi [SVM sulla testnet](/developer-guide/svm-testnet-v329). Per carichi di lavoro intensivi o di produzione, esegui il tuo nodo — vedi [Eseguire un nodo](/developer-guide/running-a-node). Non esistono né un endpoint gRPC nativo pubblico (gli host REST rispondono in gRPC-web; vedi [Endpoint REST / gRPC](/api-reference/rest-grpc-endpoints)) né un WebSocket EVM pubblico sulla mainnet. Sugli endpoint EVM pubblici, `eth_getLogs` accetta al massimo 10.000 blocchi per query e `txpool_content` è disabilitato (un nodo self-hosted serve il namespace completo); vedi [Namespace eth_](/api-reference/json-rpc-eth_-namespace).
:::

### Cronologia sull'RPC di consenso pubblico {#rpc-history}

I nodi RPC di consenso pubblici conservano una cronologia limitata e il loro indice di blocchi e transazioni parte da dove il nodo che risponde ha iniziato a indicizzare l'ultima volta (per un nodo ricostruito con state sync, l'altezza dello state sync), non dal blocco 1. `/status` riporta `earliest_block_height`, e `/block` sotto quell'altezza risponde con un errore esplicito "not available". `/block_search` e `/tx_search` no: una query per altezze inferiori all'inizio dell'indice restituisce `total_count` `0` senza errori. Un risultato di ricerca vuoto da un RPC pubblico non dimostra quindi che a quelle altezze non sia successo nulla. Sulla testnet l'indice parte oggi diversi milioni di blocchi dopo il genesis. Per la cronologia completa, interroga un nodo archivio che gestisci tu (con `pruning = "nothing"` e l'indicizzatore delle transazioni attivo fin dal genesis) oppure usa il block explorer.

:::tip
Se uno script riceve `403 Forbidden` da un endpoint pubblico, imposta un header `User-Agent` esplicito (l'agent `urllib` predefinito di Python è bloccato; i client `requests`, `curl`, Node e Go funzionano così come sono).
:::

:::caution Lane delle transazioni SVM chiusa sulla mainnet, aperta sulla testnet
Su `qorechain-vladi` la lane di esecuzione SVM è **chiusa** (il 29 novembre 2026 `GET /qorechain/svm/v1/params` mostrava `enabled` `false`). Questo include l'invio tramite il tuo stesso nodo, quindi lì usa le interfacce Cosmos o EVM. Su `qorechain-diana` la lane è **aperta** (`enabled` `true`). Vedi [Sviluppo SVM](/developer-guide/svm-development) e [SVM sulla testnet](/developer-guide/svm-testnet-v329).
:::

## Limiti sugli endpoint pubblici {#public-limits}

Gli host pubblici sono condivisi, quindi hanno dei limiti. Rispettali, oppure esegui un nodo tuo (vedi [Eseguire un nodo](/developer-guide/running-a-node)) per un uso più intensivo.

- **Frequenza delle richieste.** Gli host della testnet accettano 1.200 richieste ogni 60 secondi da un singolo indirizzo IP; oltre questa soglia l'indirizzo viene bloccato per 60 secondi.
- **SVM JSON-RPC.** `getSignaturesForAddress` restituisce al massimo 1.000 voci per chiamata, un batch contiene al massimo 100 richieste e il corpo di una richiesta è al massimo di 1 MB.
- **Filtri EVM.** Un client può mantenere al massimo 16 filtri. Il limite è conteggiato per utente su entrambe le reti (sulla mainnet dall'aggiornamento v3.2.8 del 18 novembre 2026).
- **Esecuzione EVM tramite JSON-RPC.** Per chiamare un contratto senza inviare una transazione, o per stimare il gas, usa `eth_call` e `eth_estimateGas` sull'host EVM JSON-RPC (`evm.qore.host`, `evm-testnet.qore.host`). Le route REST sotto `/cosmos/evm/vm/v1/` per `eth_call`, `estimate_gas` e il tracing, e le relative forme gRPC-web, non sono disponibili sugli endpoint pubblici e rispondono 403. Anche le API di debug e trace non sono offerte sugli endpoint pubblici: esegui un nodo tuo per usarle. La simulazione delle transazioni Cosmos (`/cosmos/tx/v1beta1/simulate`) resta disponibile, quindi i wallet che stimano il gas tramite simulazione, Keplr incluso, continuano a funzionare.

## Token e indirizzi

| Voce | Valore |
|---|---|
| **Denominazione di visualizzazione** | QOR |
| **Denominazione base** | uqor (1 QOR = 10⁶ uqor) |
| **Decimali per interfaccia** | Cosmos **6** (`uqor`) · EVM **18** (in stile wei; 1 uqor = 10¹² wei) · SVM **9** (lamports; 1 uqor = 1.000 lamports) |
| **Coin type HD (BIP-44)** | `118` |
| **Prefisso Bech32 degli account** | `qor` (es. `qor1...`) |
| **Prefisso Bech32 dei validatori** | `qorvaloper` (es. `qorvaloper1...`) |

Le tre interfacce espongono **un unico saldo QOR nativo unificato**: la stessa chiave controlla gli stessi fondi nelle sue forme di indirizzo `qor1...` (Cosmos), `0x...` (EVM) e base58 (SVM).

## Porte standard

Queste sono le porte di servizio standard esposte da un nodo QoreChain che esegui tu stesso.

| Servizio | Porta |
|---|---|
| RPC Cosmos | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| JSON-RPC EVM | 8545 |
| JSON-RPC EVM (WebSocket) | 8546 |
| JSON-RPC SVM (compatibile Solana) | 8899 |
| Metriche Prometheus | 26660 |

## Endpoint e accesso

- Per la connessione del nodo, i peer, il genesis e gli snapshot, segui [Connessione alla Mainnet](/getting-started/connecting-to-mainnet) o [Connessione alla Testnet](/getting-started/connecting-to-testnet).
- Per l'accesso programmatico da un'applicazione, usa il [QoreChain SDK](/sdk/overview), che risolve automaticamente la configurazione di rete.
- L'**esploratore di blocchi** pubblico è disponibile su [explore.qore.network](https://explore.qore.network); la Dashboard su [dashboard.qorechain.io](https://dashboard.qorechain.io) include la propria vista esploratore, e il **Faucet** della testnet è raggiungibile da lì (vedi [Faucet della Dashboard](/dashboard/faucet)).
- Questa documentazione è pubblicata su [docs.qorechain.io](https://docs.qorechain.io).

## Aggiungere a MetaMask

Per aggiungere una rete QoreChain a un portafoglio EVM come MetaMask, usa i chain ID EVM indicati sopra — **9801** per la mainnet con `https://evm.qore.host` e **9800** per la testnet con `https://evm-testnet.qore.host` — con `https://explore.qore.network` come URL dell'esploratore di blocchi. Vedi [Configurazione del portafoglio](/getting-started/wallet-setup) per la procedura passo passo.

## Correlati

* [Connessione alla Mainnet](/getting-started/connecting-to-mainnet) — unisciti alla rete live `qorechain-vladi`.
* [Connessione alla Testnet](/getting-started/connecting-to-testnet) — unisciti alla testnet Diana.
* [Guida per exchange e integratori](/developer-guide/exchange-integration) — depositi, prelievi e operazioni del nodo per gli integratori.
* [Parametri della chain](/appendix/chain-parameters) — configurazione canonica della chain.
* [Panoramica dell'SDK](/sdk/overview) — risolvi la configurazione di rete dal codice.
