---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Compatibile con Solana
sidebar_label: JSON-RPC — Compatibile con Solana
sidebar_position: 4
---

# JSON-RPC — Compatibile con Solana

QoreChain fornisce un'interfaccia JSON-RPC compatibile con Solana tramite il proprio runtime SVM (Solana Virtual Machine), consentendo agli strumenti e agli SDK Solana esistenti di interagire con QoreChain in modo nativo.

:::caution Transazioni SVM: chiuse sulla mainnet, aperte sulla testnet
Sulla mainnet `qorechain-vladi` la lane SVM è **chiusa**: il 29 novembre 2026 `GET /qorechain/svm/v1/params` mostrava `enabled` `false`, e una transazione `x/svm` viene rifiutata con `code 11, "SVM module is disabled"`, anche tramite il tuo nodo. I metodi in stile lettura elencati nella tabella sottostante (ad es. `getBalance`, `getAccountInfo`) rispondono sugli endpoint pubblici. Sulla testnet `qorechain-diana` la lane è **aperta** (`enabled` `true`, stessa data). Come inviare transazioni Solana con la release v3.2.9 e successive, incluso `sendTransaction`, è descritto in [SVM sulla testnet](/developer-guide/svm-testnet-v329).
:::

## Connessione

| Trasporto | Indirizzo |
| --------- | ------------------------- |
| HTTP (nodo proprio) | `http://127.0.0.1:8899`   |
| HTTPS (pubblico, mainnet, sola lettura) | `https://svm.qore.host` |
| HTTPS (pubblico, testnet) | `https://svm-testnet.qore.host` |

Il server JSON-RPC viene **avviato da `qorechaind start`** ed è **abilitato di default**, in ascolto su `127.0.0.1:8899`. Viene configurato tramite una sezione `[svm-rpc]` in `app.toml` (`enable` + `address`). Un nodo appena avviato serve già questa interfaccia — non è richiesto alcun processo aggiuntivo. L'endpoint pubblico della mainnet è **di sola lettura**.

:::note
A partire dalla versione della chain **v3.1.82**, l'interfaccia SVM espone il **saldo QOR nativo** dell'account — gli stessi fondi unificati visibili sulle interfacce Cosmos ed EVM — denominato in **lamport** (9 decimali; **1 uqor = 1.000 lamport**). Vedi [QOR nativo sull'interfaccia SVM](/developer-guide/svm-development#native-qor).
:::

---

## Metodi

| Metodo                              | Parametri               | Descrizione                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey` (stringa base58) | Restituisce i dati dell'account, il proprietario, i lamport e il flag eseguibile |
| `getBalance`                        | `pubkey` (stringa base58) | Restituisce il saldo QOR nativo in lamport per la chiave pubblica indicata |
| `getSignaturesForAddress`           | `address` (stringa base58) | Restituisce le firme delle transazioni che coinvolgono l'indirizzo (rilevamento depositi) |
| `getSlot`                           | nessuno                     | Restituisce il numero dello slot corrente                                |
| `getMinimumBalanceForRentExemption` | `dataLength` (intero)   | Restituisce il saldo minimo per l'esenzione dal rent in base alla dimensione dei dati |
| `getVersion`                        | nessuno                     | Restituisce la versione del software del nodo                              |
| `getHealth`                         | nessuno                     | Restituisce lo stato di salute del nodo (`"ok"` se in salute)                 |
| `getBlockHeight`                    | nessuno                     | Restituisce l'altezza del blocco corrente                                 |
| `getLatestBlockhash`                | nessuno                     | Restituisce un blockhash recente e `lastValidBlockHeight`                 |
| `getRecentBlockhash`                | nessuno                     | Forma legacy di `getLatestBlockhash`                                      |
| `getFeeForMessage`                  | `message` (base64)       | Restituisce la commissione per un messaggio (lamport)                     |
| `getMultipleAccounts`               | `pubkeys` (array)        | Restituisce più account in una sola chiamata                              |
| `getProgramAccounts`                | `programId` (base58)     | Restituisce gli account posseduti da un programma                         |
| `getTokenAccountsByOwner`           | `owner`, filtro          | Restituisce gli account token di un proprietario                          |
| `getTokenAccountsByDelegate`        | `delegate`, filtro       | Restituisce gli account token di un delegato                              |

Questa tabella e le verifiche seguenti precedono la release v3.2.9; per i metodi di transazione della testnet vedi [SVM sulla testnet](/developer-guide/svm-testnet-v329). In quelle verifiche, i metodi non presenti in questo elenco, come `getEpochInfo`, restituivano `-32601 method not found` (verificato su `https://svm.qore.host` e `https://svm-testnet.qore.host`, 23 ottobre 2026, e `getEpochInfo` di nuovo sulla testnet il 7 novembre 2026). **Testnet, v3.2.7:** `getGenesisHash` risponde (il 7 novembre 2026 ha restituito `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj`) e `getVersion` riporta anche `qorechain-chain-id`, `qorechain-cluster` (il chain id del Wallet Standard, `solana:` seguito dai primi 32 caratteri dell'hash di genesi) e `qorechain-genesis-hash`. La stessa identità è servita via REST su `GET /qorechain/svm/v1/cluster_info` (vedi [Endpoint REST / gRPC](/api-reference/rest-grpc-endpoints#svm-cluster-info)). Sulla mainnet (v3.2.6) `getGenesisHash` risponde ancora `-32601` e `getVersion` ha solo `solana-core` e `feature-set` (verificato il 7 novembre 2026). Sulla mainnet la lane SVM resta disattivata: lì, questa identità permette a un wallet di riconoscere il cluster, non abilita le transazioni. Dalla v3.2.2 gli indirizzi base58 nelle query RPC e gRPC devono essere canonici e di lunghezza limitata; uno malformato viene rifiutato. `getTransaction` viene accettato ma al momento risponde con una busta priva del campo `result`, quindi non fare affidamento su di esso. Lo slot riportato da `getSlot` segue l'altezza del blocco della chain.

---

## Formato della risposta

Tutte le risposte seguono la specifica JSON-RPC 2.0. Le risposte che fanno riferimento allo stato on-chain includono un oggetto `context` con lo `slot` corrente:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": { ... }
  }
}
```

---

## Esempi

### getAccountInfo

**Richiesta:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getAccountInfo",
    "params": [
      "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
      { "encoding": "base64" }
    ],
    "id": 1
  }'
```

**Risposta:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": {
      "data": ["AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "base64"],
      "executable": false,
      "lamports": 1000000000,
      "owner": "11111111111111111111111111111111",
      "rentEpoch": 0
    }
  }
}
```

### getBalance

**Richiesta:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T"],
    "id": 2
  }'
```

**Risposta:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": 1000000000
  }
}
```

### getVersion

**Richiesta:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getVersion",
    "params": [],
    "id": 3
  }'
```

**Risposta:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "solana-core": "1.18.0-qorechain",
    "feature-set": 0
  }
}
```

La stringa di versione `1.18.0-qorechain` indica la compatibilità con l'interfaccia RPC di Solana 1.18.0 in esecuzione sul runtime SVM di QoreChain.

---

## Integrazione con @solana/web3.js

Le applicazioni Solana esistenti possono connettersi a QoreChain puntando l'oggetto `Connection` all'endpoint SVM locale:

```javascript
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";

const connection = new Connection("http://127.0.0.1:8899", "confirmed");

// Check version
const version = await connection.getVersion();
console.log("Node version:", version["solana-core"]);

// Get balance
const pubkey = new PublicKey("4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T");
const balance = await connection.getBalance(pubkey);
console.log("Balance:", balance / LAMPORTS_PER_SOL);

// Get slot
const slot = await connection.getSlot();
console.log("Current slot:", slot);

// Get account info
const accountInfo = await connection.getAccountInfo(pubkey);
if (accountInfo) {
  console.log("Owner:", accountInfo.owner.toBase58());
  console.log("Executable:", accountInfo.executable);
  console.log("Data length:", accountInfo.data.length);
}
```

---

## Note

- **Formato degli indirizzi**: gli account SVM utilizzano chiavi pubbliche codificate in base58 (formato Solana standard), non il prefisso Bech32 `qor1` usato dai moduli nativi del Cosmos SDK.
- **Chiamate cross-VM**: le chiamate tra i runtime passano attraverso il modulo `x/crossvm` ed esistono solo in alcune direzioni; vedi [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what). Un `MsgCrossVMCall` nativo verso l'SVM non può trasportare fondi. Vedi i [Comandi di transazione](/cli-reference/transaction-commands#crossvm) per la sintassi di `crossvm call`. Sulla mainnet la lane SVM è chiusa e `MsgCrossVMCall` è disattivato, quindi lì non è possibile effettuare alcuna chiamata cross-VM.
- **Deploy dei programmi**: esegui il deploy dei programmi BPF tramite la CLI (`qorechaind tx svm deploy-program`) oppure programmaticamente tramite il runtime SVM.
- **Compute budget**: il runtime SVM applica per default un compute budget di 1.400.000 compute unit per transazione. È configurabile tramite i parametri del modulo.
