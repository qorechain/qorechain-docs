---
slug: /developer-guide/cross-vm-interoperability
title: Cross-VM Interoperability
sidebar_label: Cross-VM Interoperability
sidebar_position: 5
---

# Cross-VM Interoperability

QoreChain esegue tre macchine virtuali: EVM, QoreChain Native (il runtime CosmWasm) e SVM. Il modulo `x/crossvm` e la precompile del bridge CrossVM permettono a un chiamante su una di esse di chiamare codice su un'altra. Non tutte le direzioni esistono, e la risposta è diversa tra le due reti, quindi parti dalla tabella qui sotto.

## Chi può chiamare cosa {#who-can-call-what}

**Mainnet `qorechain-vladi` (release v3.3.0):** non è possibile effettuare alcuna chiamata cross-VM. I percorsi di chiamata sono integrati nella v3.3.0 e si aprono sulla mainnet passo dopo passo tramite la governance; nessuno è ancora aperto. `MsgCrossVMCall` è disattivato dal circuit breaker, la precompile del bridge CrossVM non è attiva, l'allowlist del bridge è vuota e la lane SVM è chiusa (verificato per la prima volta l'11 dicembre 2026 sulla v3.2.10, ancora chiusa dopo l'applicazione della v3.3.0 il 22 dicembre 2026).

**Testnet `qorechain-diana` (release v3.3.0, dall'8 dicembre 2026):** le direzioni aggiunte dalla v3.3.0 sono contrassegnate. Sono state lette dalle regole della release e dagli interruttori di funzionalità attivi l'11 dicembre 2026, e per questa pagina non è stata inviata alcuna transazione attraverso di esse.

| Chiamante | Verso QoreChain Native | Verso EVM | Verso SVM |
| ------ | ------------------- | ------ | ------ |
| Contratto EVM | Sì, tramite la precompile `0x0901`, contratti in allowlist | Stessa lane | Sì, tramite `0x0901`, programmi in allowlist |
| Account EVM | Sì, tramite `0x0901`, contratti in allowlist | Stessa lane | Sì, tramite `0x0901`, programmi in allowlist, con una finestra EVM **e** una finestra SVM |
| Account Native (indirizzo di 20 byte) | Sì, con `MsgCrossVMCall` | Sì, con `MsgCrossVMCall` | Sì, con `MsgCrossVMCall` |
| Contratto QoreChain Native | Stessa lane | Sì, con `MsgCrossVMCall` | Sì, con `MsgCrossVMCall` (dalla v3.3.0) |
| Programma SVM | Solo i programmi elencati dalla governance (dalla v3.3.0); **nessuno elencato** | Come per QoreChain Native | Stessa lane |

* **L'allowlist della governance si applica alla precompile.** Limita ciò che la lane EVM può raggiungere tramite `0x0901`. Un account che firma il proprio `MsgCrossVMCall` non è limitato da quell'elenco.
* **Un contratto QoreChain Native può chiamare l'SVM dalla v3.3.0.** Sul lato SVM firma come un indirizzo derivato per quel contratto, e come nient'altro.
* **I programmi SVM chiamano le altre due lane solo se la governance li elenca** in `svm_outbound_programs`. L'11 dicembre 2026 l'elenco era vuoto, quindi nessun programma SVM poteva farlo. Il bridge non ha un percorso in coda verso l'SVM.
* **Una chiamata nativa verso l'SVM** deve essere un messaggio dell'account stesso: viene rifiutata quando la invia un altro account con un'autorizzazione authz. Non può trasportare fondi, e viene rifiutata mentre la lane SVM o i suoi messaggi sono disattivati dal circuit breaker. Osservata sulla testnet il 23 novembre 2026: una chiamata al programma Memo (transazione `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, altezza 10.632.139, codice 0).
* **Rientro.** Dalla v3.3.0 sulla testnet, un contratto QoreChain Native raggiunto tramite `0x0901` può richiamare l'EVM; prima di quella release si poteva entrare nell'EVM una sola volta in una catena di chiamate. Una chiamata verso la lane del chiamante stesso viene rifiutata.

---

:::note
Gli endpoint seguenti utilizzano per impostazione predefinita un nodo locale. Sulla mainnet, usa gli endpoint RPC di **`qorechain-vladi`** (Cosmos RPC **26657**, EVM JSON-RPC **8545**); la testnet è **`qorechain-diana`**.
:::

---

## Percorsi {#paths}

| Percorso | Da e verso | Tempistica | Meccanismo |
| ---- | ----------- | ------ | --------- |
| **Precompile** | Da EVM a QoreChain Native o SVM | Stessa transazione | Precompile a `0x0000...0901` (solo testnet) |
| **Messaggio, predefinito** | Account Native e contratti QoreChain Native, come nella tabella sopra | Stessa transazione | `MsgCrossVMCall`; un fallimento annulla l'intera transazione |
| **Messaggio, in coda** | `MsgCrossVMCall` con `async` impostato; non disponibile dal bridge EVM verso l'SVM | Blocco successivo (o oltre) | Il messaggio attende nella coda |

---

## Percorso sincrono (EVM verso QoreChain Native) {#synchronous-path-evm-to-qorechain-native}

Il percorso sincrono utilizza una **precompile** EVM all'indirizzo `0x0000000000000000000000000000000000000901`. È progettata per consentire ai contratti Solidity di chiamare i contratti QoreChain Native e di ricevere una risposta all'interno della stessa transazione.

:::warning Non attiva sulla mainnet; attiva sulla testnet con un'allowlist
Il precompilato CrossVM bridge **non è attivo** su `qorechain-vladi`: lì una chiamata a `0x…0901` va a buon fine e restituisce dati vuoti. Su `qorechain-diana` è nell'elenco `active_static_precompiles`. Il precompilato rifiuta uno `STATICCALL`, addebita la chiamata annidata al gas del frame chiamante e la registra nel journal, così che un revert EVM annulli anche l'altro lato, raggiunge solo destinazioni presenti nella allowlist e rispetta il circuit breaker cross-VM. Funziona solo dove una proposta di governance lo ha aggiunto all'elenco attivo, cosa che avviene solo sulla testnet. Sulla mainnet, che esegue la v3.3.0, il precompilato e le chiamate cross-VM restano disattivati finché la governance non li apre. L'esempio seguente è il layout che il nodo decodifica; sulla testnet può essere chiamato nei limiti della allowlist (sezione successiva). Vedi [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
:::

### Esempio Solidity

Il nodo decodifica l'input della precompile come un selettore di 4 byte seguito dagli argomenti codificati ABI di `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (selettore `0x3c11078c`). Un contratto che vuole che la destinazione possa richiamarlo durante la stessa transazione usa invece `executeCrossVMCallWithCallback(uint8,string,bytes)` (selettore `0xe152b7a0`, stessi argomenti e stesso risultato); impostare il bit `0x80` su `targetVM` con il vecchio selettore (`0x81`, `0x82`) viene rifiutato. Vedi [Chiamate cross-VM con callback](/developer-guide/cross-vm-callback). `targetVM` è `1` per un contratto QoreChain Native e `2` per un programma SVM (testnet, vedi [Da EVM a SVM](#evm-to-svm)); `0` è la EVM, che il bridge rifiuta come destinazione. Per una destinazione QoreChain Native, `targetContract` è l'indirizzo bech32 del contratto come stringa, e `payload` è il messaggio execute del contratto come byte JSON UTF-8. Dalla v3.2.5 la precompile restituisce la risposta della destinazione come `abi.encode(bytes)`; decodificala con `abi.decode(ret, (bytes))`.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CrossVMCaller {
    address constant CROSSVM = 0x0000000000000000000000000000000000000901;
    uint8 constant TARGET_QORECHAIN_NATIVE = 1;

    function callQoreChainNative(string calldata contractAddr, bytes calldata executeMsg)
        external
        returns (bytes memory)
    {
        bytes memory data = abi.encodeWithSignature(
            "executeCrossVMCall(uint8,string,bytes)",
            TARGET_QORECHAIN_NATIVE,
            contractAddr,
            executeMsg
        );
        (bool ok, bytes memory ret) = CROSSVM.call(data);
        require(ok, "cross-VM call failed");
        // While the precompile is not active, the call succeeds with empty data
        // and nothing executes; treat an empty reply as a failure.
        require(ret.length > 0, "cross-VM precompile not active or empty reply");
        return abi.decode(ret, (bytes));
    }
}
```

Questo è il layout che il nodo decodifica; è lo stesso layout costruito dall'encoder di `@qorechain/rdk`, e il contratto qui sopra corrisponde allo starter in [Multi-VM](/rollups/multi-vm). Fino alla v3.3.0 i fondi non possono essere allegati tramite la precompile; sulla testnet, dalla v3.3.0, i QOR inviati con una chiamata a un target QoreChain Native diventano i fondi della chiamata (solo uqor interi) (il percorso del messaggio `MsgCrossVMCall` accetta `--funds`). L'esempio oggi non può fare nulla sulla mainnet, perché lì la precompile non è attiva. Sulla testnet funziona entro l'allowlist descritta di seguito; il contratto di esempio in sé non è stato distribuito per questa pagina, la chiamata qui sotto è stata fatta direttamente con `eth_call`.

Dove è attiva, la precompile esegue il contratto QoreChain Native immediatamente e restituisce il risultato. (L'helper `encodeCrossVmCalldata` di `@qorechain/rdk`, disponibile dalla 0.6.0, costruisce i calldata; vedi [Multi-VM](/rollups/multi-vm).) Costo del gas: **50.000 base + 4 per byte di input + costo di esecuzione**.

### Allowlist della testnet {#testnet-allowlist}

Su `qorechain-diana` la precompile raggiunge solo le destinazioni presenti nell'allowlist del bridge, mantenuta dalla governance della testnet. `GET /qorechain/crossvm/v1/params` le elenca in `bridge_allowed_targets`: i contratti QoreChain Native come `cosmwasm:qor1...` e i programmi SVM come `svm:<program>`. L'elenco cambia con le proposte di governance, quindi leggilo in tempo reale. L'11 dicembre 2026 conteneva otto contratti QoreChain Native e un programma SVM, il programma System (`svm:11111111111111111111111111111111`).

Due richieste `eth_call` in sola lettura a `0x…0901` con `executeCrossVMCall(1, target, 0x7b7d)`, eseguite il 7 novembre 2026, mostrano i due esiti:

* **Destinazione fuori dall'allowlist:** va in revert con `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted`.
* **Destinazione nell'allowlist:** la chiamata raggiunge il contratto (il nodo riporta l'errore del contratto stesso per il messaggio vuoto `{}`: `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

Sulla mainnet la precompile (`0x…0901`) e le chiamate cross-VM restano **disattivate**, e l'allowlist è vuota.

### Da EVM a SVM (testnet) {#evm-to-svm}

Dalla v3.2.10 un contratto o un account EVM sulla testnet può chiamare un programma SVM in allowlist tramite `0x0901` con `targetVM` `2`.

* **Come chiamare.** Una semplice `CALL`, senza valore; `STATICCALL` e `DELEGATECALL` vengono rifiutate. La chiamata viene eseguita nella stessa transazione, e un revert EVM ne annulla l'effetto sul lato SVM.
* **Chi firma sul lato SVM.** Un contratto agisce come il proprio indirizzo SVM canonico e può contrassegnare come firmatario solo quell'indirizzo.
* **Un account senza codice** (anche con una delega EIP-7702) ha bisogno sia di una [finestra EVM](/developer-guide/evm-window-reference) che elenchi `0x0901` sia di una [finestra SVM](/developer-guide/svm-testnet-v329) che ammetta il programma e abbia un budget bridge. Il budget bridge viene impostato quando l'account apre da sé la finestra SVM (`qorechaind tx pqc open-svm-window` con `--bridge-max-txs` e `--bridge-max-value`); una finestra aperta senza di esso, o prima della v3.2.10, non ne ha. Il budget per conto terzi (on-behalf) non viene mai usato a questo scopo.
* **Vincoli sui programmi.** Una voce dell'allowlist vincola l'hash del codice e lo slot di deployment del programma, a meno che solo la governance possa aggiornarlo. I programmi che usano l'ABI legacy vengono rifiutati.
* **Commissioni.** Una chiamata riuscita paga la commissione fissa SVM (1.400 uqor per impostazione predefinita) e un addebito per byte della risposta, oltre al gas EVM.
* **Circuit breaker.** La chiamata viene rifiutata mentre `MsgCrossVMCall`, `MsgExecuteProgram` o `MsgSolanaTransaction` è disattivato.

Osservata sulla testnet: da un contratto, transazione `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584` (altezza 10.657.956); da un account con entrambe le finestre, transazione `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba` (altezza 10.657.933).

### Cosa cambia la v3.2.7 per le chiamate cross-VM {#v327}

Si applicano sulla testnet dal 6 novembre 2026 e sulla mainnet dal 12 novembre 2026 (la chiamata cross-VM in sé resta disattivata sulla mainnet, quindi lì contano solo se viene attivata):

* Una chiamata che fallisce nella VM di destinazione ora fallisce in modo pulito: è il fallimento di quella chiamata e la coda prosegue con il messaggio successivo.
* Le destinazioni malformate vengono rifiutate al momento dell'invio con codice 5 nel codespace `crossvm`.
* Una chiamata cross-VM non può più avere come destinazione l'indirizzo di una precompile EVM.

---

## Percorso tramite messaggio (`MsgCrossVMCall`)

Gli account Native e i contratti QoreChain Native effettuano le chiamate cross-VM con il messaggio `MsgCrossVMCall`. La chain ricava la lane di origine dal mittente, quindi il messaggio contiene solo la VM di destinazione, il contratto di destinazione, il payload ed eventuali fondi. Per impostazione predefinita la chiamata viene eseguita immediatamente all'interno della transazione, e l'intera transazione viene annullata se la destinazione fallisce. Con il flag `async` il messaggio viene invece messo in coda e gestito dal passaggio sulla coda di fine blocco del modulo in un blocco successivo (vedi il ciclo di vita sotto). Come indicato sopra, questo messaggio è disattivato sulla mainnet.

### CLI

`tx crossvm call` accetta la VM di destinazione (`evm`, `cosmwasm` o `svm`) e il contratto di destinazione come argomenti posizionali, con il payload in esadecimale. La CLI non chiede la VM di origine: la chain ricava la lane del chiamante dallo stato e ignora il campo dichiarato (la CLI inserisce un segnaposto affinché il messaggio superi la propria validazione):

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

Altri flag: `--funds <coins>` (solo destinazioni QoreChain Native) e `--async` per mettere in coda la chiamata invece di eseguirla subito. Firma e trasmetti `tx.json` con `tx pqc cosign` (vedi [Firma Post-Quantistica](/developer-guide/post-quantum-signing)); il floor delle commissioni è 0.1 uqor per gas. Una chiamata verso la lane del chiamante stesso viene rifiutata (dalla v3.2.3). Per le direzioni esistenti, vedi [Chi può chiamare cosa](#who-can-call-what).

### Payload per un programma SVM {#svm-payload}

Per la destinazione `svm` il payload non viene passato al programma così com'è. Elenca gli account che il programma può usare, poi i dati dell'istruzione:

| Parte | Dimensione |
| --- | --- |
| Numero di account | 8 byte, big-endian |
| Per ogni account: indirizzo, poi flag (`1` firmatario, `2` scrivibile) | 32 + 1 byte |
| Lunghezza dei dati | 8 byte, big-endian |
| Dati dell'istruzione | tanti byte quanti indica la lunghezza |

Nessun account e i dati `hello` danno `0000000000000000` + `0000000000000005` + `68656c6c6f`:

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

Un payload che non rispetta questo formato, per esempio con una lunghezza dei dati errata o byte in eccesso, viene rifiutato con il codice 15 (`invalid instruction data`).

:::caution Disattivato sulla mainnet
`MsgCrossVMCall` è disattivato sulla mainnet dal circuit breaker, quindi oggi il comando non può riuscire lì. (Anche i binari di release precedenti alla v3.2.3 costruivano un messaggio che non superava la propria validazione perché la VM di origine era vuota; i binari successivi lo correggono.) Sulla testnet il messaggio è abilitato e la lane SVM è aperta, nel rispetto delle regole in [Chi può chiamare cosa](#who-can-call-what).
:::

---

## Ciclo di vita del messaggio {#message-lifecycle}

Ogni messaggio cross-VM in coda attraversa un insieme definito di stati:

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| Stato         | Descrizione                                               |
| ------------- | --------------------------------------------------------- |
| **Submitted** | Messaggio accettato nella coda                            |
| **Pending**   | In attesa di esecuzione nel passaggio successivo dell'EndBlocker |
| **Executed**  | Contratto target chiamato con successo; risposta registrata |
| **Failed**    | L'esecuzione del contratto target è stata annullata (revert); errore registrato |
| **Timed Out** | Il messaggio ha superato `queue_timeout_blocks` senza esecuzione |

Dalla v3.2.3 una chiamata in coda che fallisce viene annullata per intero: resta solo il suo record `Failed`, e i fondi allegati a una chiamata QoreChain Native fallita non vengono più spostati nel contratto. Mentre il modulo è disabilitato, o `MsgCrossVMCall` è disattivato dal circuit breaker, la coda **non viene eseguita**: i messaggi in coda restano in attesa e scadono al loro timeout, a meno che l'interruttore non venga prima riattivato.

### Chiamate asincrone verso CosmWasm (v3.2.8) {#async-calls}

Dalla release v3.2.8 (su entrambe le reti; sulla mainnet `MsgCrossVMCall` per ora è in pausa) una chiamata asincrona verso CosmWasm è prepagata e messa in coda con dei limiti:

| Campo di `MsgCrossVMCall` | Significato |
| ---------------------- | ------- |
| `async_gas_limit` (8)  | Unità di gas del contratto che riservi per la chiamata in coda (predefinito 500.000) |
| `async_max_factor` (9) | Il fattore di congestione massimo che accetti (predefinito 4x); la chiamata viene rifiutata se il fattore in vigore è superiore |

- **Escrow.** Il mittente prepaga unità di gas x fattore x prezzo del gas in un account di escrow. Con i valori predefiniti sono 500.000 x 4 x 0,1 uqor, circa 0,2 QOR. Ciò che la chiamata non usa viene rimborsato quando viene eseguita.
- **Commissione per lo slot in coda.** Mettere in coda una chiamata paga anche una piccola commissione di slot.
- **Al massimo 100 chiamate in attesa per mittente.** Un'ulteriore chiamata viene rifiutata finché una non termina o scade.
- **Le chiamate fallite vengono addebitate.** Una chiamata che fallisce paga comunque il lavoro svolto.
- **Chiamate pesanti:** aumenta `async_gas_limit` e `async_max_factor` per i contratti che caricano codice di grandi dimensioni; un contratto delle dimensioni di un cw721 non rientra nei valori predefiniti alla sua prima chiamata in un blocco.
- **Da codice.** L'SDK 0.14.0 accetta entrambi i campi in ogni linguaggio (TypeScript: `asyncGasLimit` e `asyncMaxFactor`, con `validateCrossVmAsyncGas` che li controlla; `asyncMaxFactor` è in milionesimi, quindi 1.000.000 vale 1x). Restituisce inoltre ogni pagina della query paginata delle chiamate in sospeso. Questo non è stato eseguito sulla testnet.

---

## Parametri

| Parametro              | Valore       | Descrizione                                    |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | Interruttore a livello di modulo (il messaggio di chiamata in sé è disattivato separatamente sulla mainnet) |
| `max_message_size`     | 65.536 byte  | Dimensione massima del payload per messaggio   |
| `max_queue_size`       | 1.000        | Numero massimo di messaggi in attesa nella coda |
| `queue_timeout_blocks` | 100          | Blocchi prima che un messaggio non elaborato vada in timeout |

---

## Eventi

Il modulo `x/crossvm` emette i seguenti eventi:

| Evento             | Attributi                                                          | Descrizione                           |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | Nuovo messaggio cross-VM inviato      |
| `crossvm_response` | `message_id`, `status`, e `error` in caso di chiamata fallita     | Messaggio eseguito (successo o fallimento) |
| `crossvm_timeout`  | `message_id`                                                        | Messaggio scaduto senza esecuzione    |

Sottoscrivi gli eventi via WebSocket:

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## Interrogazione dei messaggi

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# Elenca i messaggi in attesa (dalla v3.2.8 una pagina di al massimo 100; segui la next key per gli altri)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **Solo testnet sugli endpoint pubblici:** il 29 novembre 2026 l'endpoint EVM pubblico della testnet serviva il namespace `qor_` e l'endpoint EVM pubblico della mainnet restituiva `-32601` (metodo non trovato). Vedi [il namespace `qor_`](/api-reference/json-rpc-qor_-namespace).

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getCrossVMMessage",
    "params": ["<message-id>"],
    "id": 1
  }'
```

### Formato della risposta

```json
{
  "message_id": "crossvm-00000042",
  "source_vm": "cosmwasm",
  "target_vm": "evm",
  "target_contract": "0x1234...abcd",
  "sender": "qor1sender...",
  "payload": "...",
  "status": "executed",
  "result": "0x...",
  "created_height": 12345,
  "executed_height": 12346
}
```

---

## Considerazioni di progettazione

**Atomicità:** una chiamata sincrona è atomica: se una delle due parti fallisce, l'intera transazione viene annullata. Una chiamata tramite la precompile è registrata nel journal insieme al frame EVM, quindi un revert nel contratto chiamante annulla anche il lato QoreChain Native o SVM; la precompile è attiva solo sulla testnet. Le chiamate asincrone **non sono atomiche** tra blocchi diversi; progetta i tuoi contratti per gestire correttamente gli stati `Failed` e `Timed Out`.

**Ordinamento:** i messaggi nella coda vengono elaborati FIFO all'interno di ogni passaggio dell'EndBlocker. Non è garantito alcun ordinamento tra diverse VM di origine.

**Codifica del payload:** il formato del payload dipende dalla VM target:

* **Target EVM:** chiamate di funzione codificate in ABI
* **Target QoreChain Native:** messaggi execute codificati in JSON
* **Destinazioni SVM:** un'istruzione con i suoi account, impacchettata così: il numero di account (8 byte, big-endian), poi per ogni account il suo indirizzo di 32 byte e un byte di flag (1 firmatario, 2 scrivibile), poi la lunghezza dei dati dell'istruzione (8 byte, big-endian) e i dati. Solo l'indirizzo SVM del chiamante stesso può essere contrassegnato come firmatario, e i byte in eccesso in coda vengono rifiutati.

---

## Prossimi passi

* [Precompile EVM](/developer-guide/evm-precompiles) — Stato della precompile CrossVM sincrona e delle altre precompile previste
* [Sviluppo EVM](/developer-guide/evm-development) — Sviluppo Solidity su QoreChain
* [Sviluppo QoreChain Native](/developer-guide/cosmwasm-development) — Sviluppo di contratti Rust/Wasm
* [Sviluppo SVM](/developer-guide/svm-development) — Distribuzione di programmi BPF
