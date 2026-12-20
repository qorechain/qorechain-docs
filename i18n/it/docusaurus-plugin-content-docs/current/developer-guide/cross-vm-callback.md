---
slug: /developer-guide/cross-vm-callback
title: Chiamate cross-VM con callback
sidebar_label: Chiamate cross-VM con callback
---

# Chiamate cross-VM con callback

Un contratto Solidity chiama un contratto QoreChain Native o un programma SVM tramite il precompile del bridge CrossVM all'indirizzo `0x0000000000000000000000000000000000000901`. Da v3.3.0 il precompile ha un secondo punto di ingresso, `executeCrossVMCallWithCallback`, per i contratti che vogliono permettere all'altro lato di richiamarli durante la stessa transazione. Questa pagina mostra quando usarlo, come costruire il payload, e un contratto e uno script eseguiti sulla testnet.

## Dove è attivo {#where-live}

| Rete | Stato |
| --- | --- |
| Testnet `qorechain-diana` (v3.3.0) | Attivo ora. Il precompile `0x0901` è attivo e risponde. Verificato il 21 dicembre 2026 con una transazione reale (sotto). |
| Mainnet `qorechain-vladi` | La funzione è inclusa in v3.3.0 (applicata all'altezza 4,881,500). Le chiamate cross-VM dall'EVM restano chiuse sulla mainnet fino a voti di governance separati: il precompile `0x0901` non è attivo e la allowlist del bridge è vuota all'aggiornamento. Integrato in v3.3.0, si apre sulla mainnet passo dopo passo tramite la governance. |

## Le due funzioni {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

Entrambe prendono gli stessi argomenti e restituiscono lo stesso risultato. `targetVM` è `1` per un contratto QoreChain Native e `2` per un programma SVM. I selector sono i primi quattro byte dell'hash Keccak-256 di ciascuna firma; entrambi sono stati ricalcolati per questa pagina.

La differenza è una sola regola:

* **`executeCrossVMCall`**: il contratto chiamante è sospeso mentre la chiamata è in corso. Nulla di raggiunto tramite il bridge può rientrarvi.
* **`executeCrossVMCallWithCallback`**: il contratto chiamante dichiara, scegliendo questo selector, che può essere rientrato. Un contratto QoreChain Native o un programma SVM raggiunto dalla chiamata può allora richiamarlo, come esecuzione EVM annidata all'interno della stessa transazione. Usi tipici sono un callback di swap o un callback di flash loan.

### Perché i contratti dovrebbero sceglierla esplicitamente {#why}

La scelta è fatta dal codice del contratto stesso, mai da chi lo chiama. Un contratto che inoltra a `executeCrossVMCall` il `targetVM` o la scelta del metodo di un chiamante non diventa mai rientrabile, qualunque cosa passi il chiamante.

Il vecchio modo di chiedere un callback, impostare il bit `0x80` in `targetVM` (quindi `0x81` o `0x82`) su `executeCrossVMCall`, viene rifiutato: la testnet risponde `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` (chiamata di sola lettura del 21 dicembre 2026). Usa invece il nuovo selector.

### Regole che valgono ancora per un callback {#rules}

Un callback è un'esecuzione EVM annidata con tutte le regole del rientro:

* si applicano la allowlist del bridge e il circuit breaker;
* la finestra EVM dell'account chiamante deve ammettere le transazioni;
* la profondità di annidamento è limitata a 4, con un solo frame cross-VM per contratto;
* un'esecuzione annidata non può fare self-destruct;
* il callback vede lo storage che il chiamante ha scritto prima della chiamata al bridge, quindi un lock di reentrancy impostato prima della chiamata regge, e il chiamante vede ciò che il callback ha scritto quando la chiamata ritorna, come dopo qualsiasi chiamata rientrante su Ethereum;
* i log dell'esecuzione annidata compaiono nella ricevuta della transazione.

Scrivi il contratto come faresti per qualsiasi chiamata esterna su Ethereum: aggiorna prima il tuo stato, tieni un lock e non dare per scontato che il mondo sia invariato dopo la chiamata.

## Payload per destinazione {#payload}

### Destinazione QoreChain Native {#payload-native}

`targetContract` è l'indirizzo bech32 del contratto (`qor1...`) come stringa. `payload` è il messaggio execute JSON del contratto come byte UTF-8. I fondi allegati alla chiamata sono trattati in [il valore allegato](#value).

### Destinazione SVM {#payload-svm}

`targetContract` è il programma così come lo elenca la allowlist (per esempio il programma System `11111111111111111111111111111111`). `payload` è un'istruzione con i suoi account, impacchettata così:

1. il numero di account, 8 byte big-endian;
2. per ogni account, il suo indirizzo di 32 byte seguito da un byte di flag (`1` signer, `2` writable, `3` entrambi);
3. la lunghezza dei dati dell'istruzione, 8 byte big-endian;
4. i dati dell'istruzione.

Solo l'indirizzo SVM proprio del contratto chiamante può essere marcato come signer. Un payload con byte dopo i dati viene rifiutato. Sulla testnet (21 dicembre 2026), due payload malformati inviati al programma System (`0x00`, e un conteggio pari a zero seguito da una lunghezza errata) sono stati rifiutati con `svm error 15: invalid instruction data`. Una chiamata SVM riuscita con questo selector non è stata eseguita per questa pagina; vedi [EVM verso SVM](/developer-guide/cross-vm-interoperability#evm-to-svm) per le finestre che servono a un account senza codice e per una transazione riuscita con il selector precedente.

## Chi può essere chiamato {#allowlist}

Non ogni contratto può chiamare ogni contratto. Il precompile raggiunge solo le destinazioni che la governance ha inserito nella allowlist del bridge. Leggila live:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

Il 21 dicembre 2026 la lista della testnet conteneva otto contratti QoreChain Native (`cosmwasm:qor1...`) e il programma System (`svm:11111111111111111111111111111111`). Una destinazione non presente nella lista viene rifiutata. Sulla mainnet la lista è vuota all'aggiornamento.

## Il valore allegato {#value}

Una chiamata semplice non porta fondi. Sulla testnet da v3.3.0, il QOR inviato con una chiamata a una destinazione QoreChain Native diventa i fondi della chiamata, solo in `uqor` interi (il percorso del messaggio `MsgCrossVMCall` accetta `--funds`; vedi [Interoperabilità Cross-VM](/developer-guide/cross-vm-interoperability)). L'esempio qui sotto non ne invia, e nessuna chiamata con valore è stata eseguita per questa pagina.

## Il risultato {#result}

Il precompile restituisce la risposta della destinazione come `abi.encode(bytes)`, quindi l'interfaccia Solidity dichiara `returns (bytes memory)` e il compilatore la decodifica. Per una destinazione QoreChain Native i byte sono il campo `data` della risposta del contratto. La destinazione usata qui sotto risponde con un record JSON, che il contratto ha memorizzato e lo script ha decodificato:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender` è il contratto chiamante, mostrato con il suo indirizzo `qor1...`. Una chiamata rifiutata o fallita fa revert con un motivo `Error(string)`, e un revert in qualsiasi punto della transazione EVM annulla ciò che l'altro lato ha fatto.

## Chiamate sincrone e in coda {#queued}

Il percorso del precompile è sincrono e atomico: tutto avviene nella tua transazione. Una chiamata fatta con il messaggio `MsgCrossVMCall` e il flag `async` prende un percorso separato: viene messa in coda ed eseguita in un blocco successivo, quindi non è atomica e non può richiamarti nella stessa transazione. I suoi limiti: un payload del messaggio di al massimo 65,536 byte (`max_message_size`) e un timeout di 100 blocchi (`queue_timeout_blocks`), dopo il quale un messaggio non elaborato è marcato come scaduto. Leggi entrambi da `GET /qorechain/crossvm/v1/params`. Vedi [Ciclo di vita del messaggio](/developer-guide/cross-vm-interoperability#message-lifecycle).

## Contratto di esempio {#contract}

Questo contratto registra una nota in un contratto QoreChain Native. Imposta un lock e aggiorna il proprio stato prima della chiamata. È stato compilato con Solidity 0.8.24 (Foundry `forge build`, 21 dicembre 2026) e distribuito e chiamato sulla testnet.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // La chain può rientrare in questo contratto mentre la chiamata al bridge è in corso,
    // quindi ogni modifica di stato avviene prima della chiamata e il lock è mantenuto.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note non deve contenere virgolette doppie né backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

La destinazione è il contratto `qday-receipts` sulla testnet, il cui messaggio execute è `{"record":{"note":"..."}}` (da 1 a 140 caratteri). Non richiama l'EVM, quindi questa esecuzione mostra la chiamata e il risultato, non un callback vero e proprio. Un callback richiede una destinazione che chiami l'EVM; nessuno dei contratti nella allowlist lo fa, e il caricamento di codice è riservato alla governance sulla testnet, quindi un giro completo di callback **non è stato testato** per questa pagina.

## Eseguirlo sulla testnet {#run}

La lane EVM ammette una transazione solo da un account che abbia una chiave post-quantistica registrata e una finestra EVM aperta. Segui prima [Registrare e provare la tua chiave post-quantistica](/developer-guide/key-registration) e [la finestra EVM](/developer-guide/evm-development#evm-window). Per questo test la finestra è stata aperta con `qorechaind tx pqc open-evm-window 7200 30 100qor`. Usa una chiave usa e getta con pochi QOR; i QOR della testnet non hanno valore. Chain ID EVM `9800`, RPC `https://evm-testnet.qore.host`.

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

Con ethers.js, il calldata per la chiamata al bridge stessa si costruisce dalla firma:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### Cosa è successo sulla testnet (21 dicembre 2026) {#evidence}

| Passo | Risultato |
| --- | --- |
| Deploy | Contratto `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, transazione `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, altezza 12,210,446, gas usato 698,768 |
| `record` | Transazione `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, altezza 12,210,466, stato success. `calls()` ha letto 1 e `lastResult()` conteneva il record JSON mostrato sopra |
| `eth_estimateGas` per `record` | 1,012,798 gas |
| Vecchio selector con `targetVM` 129 | Rifiutato con `unsupported target VM type 129` |

## Impostare il gas limit {#gas}

Una chiamata cross-VM esegue una seconda VM dentro la tua transazione, quindi misurala:

1. Chiama `eth_estimateGas` (`cast estimate`) con gli stessi argomenti.
2. Imposta il gas limit pari alla stima più un margine. Sopra, una stima di 1,012,798 è stata inviata con 1,250,000, circa il 23% in più.
3. Resta al di sotto o al livello del tetto di gas per transazione, **16,777,216** da v3.3.0 (vedi [Limiti di gas](/developer-guide/evm-development#gas-limits)).
4. Ricorda la regola della commissione: la commissione è addebitata sul maggiore tra il gas usato e la metà del gas limit che imposti. La transazione `record` qui sopra, con un limite di 1,250,000, ha riportato gas usato 625,000, che è esattamente la metà del limite. Un limite molto troppo alto ti costa quella metà.

## Limiti {#limits}

* Mainnet: il precompile non è attivo all'aggiornamento; la allowlist è vuota. Nulla di quanto scritto in questa pagina funziona sulla mainnet finché la governance non lo apre.
* Una destinazione deve essere nella allowlist; decide la governance quali.
* Un giro completo di callback, una chiamata con valore allegato e una chiamata SVM riuscita tramite il selector con callback non sono stati eseguiti per questa pagina.
* `eth_estimateGas` è una simulazione. Una chiamata che dipende dallo stato del blocco successivo può usare più gas quando viene eseguita.
