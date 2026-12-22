---
slug: /developer-guide/node-operators-v328
title: "Operatori di nodo: checklist v3.2.8"
sidebar_label: Operatori di nodo v3.2.8
sidebar_position: 11
---

# Operatori di nodo: checklist v3.2.8

:::note Le reti eseguono release più recenti
La mainnet `qorechain-vladi` esegue la **v3.3.0** dal 22 dicembre 2026 (altezza 4.881.500, proposta di governance 22; la v3.2.10 dal 9 dicembre 2026, altezza 4.653.500, proposta di governance accelerata 21) e la testnet `qorechain-diana` esegue la **v3.3.0** dall'8 dicembre 2026 (altezza 11.529.500, proposta di testnet accelerata 73). Un nodo che si unisce ora installa la release indicata dal [manifest](#manifest): v3.3.0 su entrambe le reti. Le impostazioni di questa pagina sono state introdotte dalla v3.2.8.
:::

La release **v3.2.8** è arrivata sulla testnet `qorechain-diana` il 12 novembre 2026 (altezza 9,929,500) e sulla mainnet `qorechain-vladi` il 18 novembre 2026 (altezza 4,273,000, proposta di governance 17). La mainnet aveva eseguito la v3.2.7 dal 12 novembre 2026 (altezza 4,164,600, proposta di governance 16). Tutto ciò che è in questa pagina vale anche per un nodo mainnet; gli esempi usano gli endpoint della testnet, salvo diversa indicazione.

Questa pagina è l'elenco breve di ciò che un operatore di nodo controlla e cambia per la v3.2.8: le librerie condivise nel bundle, le impostazioni del runtime dei contratti, i nuovi valori predefiniti di `app.toml`, una nuova route REST e i passaggi per aggiornare un nodo che è ancora sulla v3.2.7. Per la guida completa al nodo, vedi [Esecuzione di un nodo](/developer-guide/running-a-node).

**Perché è importante.** La v3.2.8 esegue gli smart contract su una nuova libreria di runtime dei contratti e addebita la memoria e il caricamento del codice che una chiamata a un contratto usa. Un nodo che tiene la vecchia cartella delle librerie, o che gira con poca memoria per i contratti, non si avvia o resta indietro. Il resto della checklist è un piccolo lavoro di configurazione.

## 1. Copia l'intera cartella `lib/` {#lib-folder}

Dalla v3.2.8 il bundle di release contiene `qorechaind` e una cartella `lib/`. Il bundle v3.2.8 ha quattro librerie condivise:

| Libreria | Ruolo |
| --- | --- |
| `libqorepqc.so` | Verifica delle firme post-quantistiche |
| `libqoresvm.so` | Runtime SVM |
| `libwasmvm.x86_64.so` | Libreria di runtime dei contratti upstream |
| `libwasmvmqore_v1.x86_64.so` | Novità della v3.2.8: la libreria di runtime dei contratti di QoreChain |

Copia l'**intera cartella**, non i singoli file. Una riga `COPY lib/ ...` in un Dockerfile o un `cp -r lib/* ...` su un host bare-metal continua a funzionare quando una release successiva aggiunge una libreria; un elenco di file con nome no.

```bash
# mainnet bundle; on the testnet use the bundle its manifest names
tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz
sudo cp qorechaind /usr/local/bin/qorechaind
sudo cp -r lib/. /opt/qorechain/lib/
```

Prima di sostituire con una release più recente, puoi controllare una copia predisposta come utente del nodo con `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs` (v3.2.9 e successive). Sostituisci `qorechaind` e l'intera cartella `lib/`; lo stato del nodo viene mantenuto.

Punta il loader alla cartella in cui hai copiato (la voce `LD_LIBRARY_PATH` o `ld.so.conf.d` che già usi) e riavvia. I comandi sopra sono un modello; usa i percorsi della tua installazione.

## 2. Cache di memoria dei contratti: almeno 256 MiB {#memory-cache}

Il runtime dei contratti tiene in memoria i contratti compilati. In `app.toml`, l'impostazione `memory_cache_size` della sezione `[wasm]` deve essere di **256 MiB o più**:

```toml
[wasm]
memory_cache_size = 256
```

Un valore inferiore a 256 viene portato a 256 all'avvio del nodo, e il nodo registra un avviso. Pianifica la memoria aggiuntiva sulle macchine piccole.

## 3. La directory dei contratti ora è `<home>/wasm` {#wasm-directory}

Il codice dei contratti compilato ora risiede in `<home>/wasm`, dove `<home>` è la directory con cui avvii il nodo (`--home`). Un nodo il cui codice dei contratti è ancora nella vecchia posizione continua a usarla e registra un avviso. Puoi spostare la cartella quando ti è comodo; prima ferma il nodo.

## 4. Nuovi valori predefiniti di `app.toml` {#app-toml-defaults}

Un nodo inizializzato con la v3.2.8 scrive questi valori predefiniti. I file `app.toml` esistenti **non vengono riscritti**, quindi un nodo aggiornato mantiene i vecchi valori finché non li cambi.

| Impostazione | Nuovo valore predefinito | Cosa fa |
| --- | --- | --- |
| `simulation_gas_limit` | `50000000` | Limite di gas per le transazioni simulate su questo nodo. I wallet e gli SDK simulano prima di inviare, e il limite alto permette di simulare grandi chiamate a contratti |
| Namespace `api` di JSON-RPC | `eth,net,web3` | Il namespace `txpool` non è servito per impostazione predefinita, perché pubblica le transazioni in sospeso del nodo. Aggiungi `txpool` tu stesso solo se ti serve |

```toml
simulation_gas_limit = 50000000

[json-rpc]
api = "eth,net,web3"
```

## 5. Limite di gas delle query {#query-gas-limit}

Le query sui contratti girano sotto un limite di gas locale al nodo che la sezione `[wasm]` di `app.toml` controlla. Il team della chain consiglia di impostarlo a `0` (nessun limite) sui validatori:

```toml
[wasm]
query_gas_limit = 0
```

Questa impostazione cambia solo ciò che il tuo nodo risponde alle query sui contratti; non cambia ciò che un blocco deve contenere. È la raccomandazione del team della chain per i validatori; un nodo che serve query pubbliche può preferire un limite finito.

## 6. Nuova route: `GET /qorechain/svm/v1/params` {#svm-params}

La v3.2.8 aggiunge una route in sola lettura per i parametri del modulo SVM. È servita dai nodi sulla v3.2.8 e successive (quindi da entrambe le reti) e risponde HTTP `501` su un nodo che esegue una release più vecchia. Il 29 novembre 2026 i parametri della mainnet mostravano `enabled` `false`: la lane SVM è spenta sulla mainnet. Sulla testnet è aperta.

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
```

Risposta dalla testnet il 12 novembre 2026:

```json
{"params":{"max_program_size":"10485760","max_account_data_size":"10485760","compute_budget_max":"1400000","lamports_per_byte":"3480","rent_exemption_multi":"2.000000000000000000","enabled":false,"svm_slot_offset":"0","default_sig_scheme":0,"max_cpi":4,"max_custody_uqor":"10000000000","max_custody_hard_uqor":"1000000000000","max_account_excess_uqor":"10000000000"}}
```

| Campo | Significato |
| --- | --- |
| `enabled` | Se la lane delle transazioni SVM è aperta. La risposta del 12 novembre qui sopra mostra `false`, letta prima che la proposta di governance 37 riaprisse la lane sulla testnet. È aperta sulla testnet e chiusa sulla mainnet |
| `max_program_size`, `max_account_data_size` | Limiti di dimensione in byte (10,485,760 ciascuno) |
| `compute_budget_max` | Il più grande budget di calcolo che una transazione può richiedere (1,400,000) |
| `lamports_per_byte`, `rent_exemption_multi` | Input del prezzo dello storage |
| `svm_slot_offset`, `default_sig_scheme`, `max_cpi` | Offset della numerazione degli slot, schema di firma predefinito e limite di profondità delle chiamate tra programmi |
| `max_custody_uqor`, `max_custody_hard_uqor`, `max_account_excess_uqor` | Limiti sui QOR nativi che un account SVM può detenere, in uqor |

Leggi `enabled` prima di mostrare un pulsante di invio SVM; vedi [Sviluppo SVM](/developer-guide/svm-development). La route `GET /qorechain/svm/v1/cluster_info` è una route separata che restituisce l'identità del cluster.

## 7. Controlla il manifest {#manifest}

Il manifest è la fonte di verità su quale binario installare:

```bash
curl -s https://download.qore.host/testnet/latest.json | jq '{version, minCompatible, upgradeType, upgradeHeight, binary: .binary.url}'
```

Letti il 22 dicembre 2026 (valori della testnet invariati dall'11 dicembre 2026), i due manifest indicavano:

| Campo | Testnet (`/testnet/latest.json`) | Mainnet (`/mainnet/latest.json`) |
| --- | --- | --- |
| `version` | `3.3.0` | `3.3.0` |
| `minCompatible` | `3.3.0` | `3.2.10` |
| `upgradeHeight` | `11529500` | `4881500` |
| Bundle | `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` | `qorechaind-v3.3.0-linux-amd64.tar.gz` |
| Dimensione in byte | 109,289,458 | 109,615,585 |
| SHA-256 | `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7` | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |

Il manifest live è la fonte di verità. Confronta `version` con `minCompatible` prima di fidarti di `binary.url`, e verifica l'archivio con lo `sha256` nello stesso file.

## 8. Aggiorna un nodo ancora sulla v3.2.7 {#upgrade-from-v327}

L'altezza di upgrade della v3.2.8 è passata su entrambe le reti (testnet 9,929,500; mainnet 4,273,000), quindi un nodo ancora sulla v3.2.7 si ferma a quell'altezza con `UPGRADE "v3.2.8" NEEDED`. Il suo stato viene mantenuto. Il manifest ora indica una release più recente, quindi un nodo così indietro deve attraversare altre altezze di upgrade dopo la v3.2.8: sulla testnet la v3.2.9 a 10,424,000, la v3.2.10 a 10,654,800 e la v3.3.0 a 11,529,500; sulla mainnet la v3.2.9 a 4,420,000, la v3.2.10 a 4,653,500 e la v3.3.0 a 4,881,500 (vedi [Upgrade](/developer-guide/running-a-node#upgrades)). I passaggi per l'altezza della v3.2.8 sono:

1. Procurati l'archivio v3.2.8 e verifica il suo SHA-256 (il bundle della mainnet era `qorechaind-v3.2.8-b3-linux-amd64.tar.gz`, 107,091,599 byte, SHA-256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`).
2. Ferma il nodo.
3. Sostituisci `qorechaind` e copia l'intera cartella `lib/` ([passaggio 1](#lib-folder)).
4. Controlla `[wasm] memory_cache_size` ([passaggio 2](#memory-cache)) e decidi su `simulation_gas_limit`, i namespace JSON-RPC e `query_gas_limit` ([passaggi 4 e 5](#app-toml-defaults)).
5. Avvia il nodo e osserva il log. Un avviso sulla directory dei contratti o sulla cache di memoria è atteso se non li hai cambiati.
6. Conferma che segua la chain:

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params | jq '.params.enabled'
```

Un nuovo nodo non ha bisogno di questi passaggi: parte dalla release indicata dal manifest della sua rete (v3.3.0 su entrambe le reti); vedi [Connessione alla testnet](/getting-started/connecting-to-testnet) per lo state sync e i peer, e [Esecuzione di un nodo](/developer-guide/running-a-node#upgrades) per la cronologia degli upgrade.

## Limiti ed errori

| Cosa vedi | Significato | Cosa fare |
| --- | --- | --- |
| `UPGRADE "v3.2.8" NEEDED` e il nodo si ferma all'altezza 9,929,500 (testnet) o 4,273,000 (mainnet) | Il nodo è ancora sul binario v3.2.7 | Sezione 8 |
| Errore di avvio su una libreria condivisa mancante | `lib/` non è stata copiata per intero, o il loader non punta ad essa | Sezione 1 |
| Avviso che `memory_cache_size` è stato aumentato | Il valore configurato è sotto i 256 MiB | Imposta 256 o più |
| Avviso sulla directory dei contratti | Il codice dei contratti è ancora nella vecchia posizione | Spostalo in `<home>/wasm` quando ti è comodo |
| `501` da `/qorechain/svm/v1/params` | Il nodo è precedente alla v3.2.8 | Aggiorna il nodo ([sezione 8](#upgrade-from-v327)) |

## Pagine correlate

* [Esecuzione di un nodo](/developer-guide/running-a-node), incluso [Runtime dei contratti nella v3.2.8](/developer-guide/running-a-node#v328-node)
* [Esecuzione di un validatore](/developer-guide/running-a-validator)
* [Connessione alla testnet](/getting-started/connecting-to-testnet)
* [Endpoint REST e gRPC](/api-reference/rest-grpc-endpoints)
