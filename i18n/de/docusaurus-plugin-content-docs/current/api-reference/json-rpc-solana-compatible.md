---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Solana-kompatibel
sidebar_label: JSON-RPC — Solana-kompatibel
sidebar_position: 4
---

# JSON-RPC — Solana-kompatibel

QoreChain bietet über seine SVM-Runtime (Solana Virtual Machine) eine Solana-kompatible JSON-RPC-Schnittstelle, die es bestehenden Solana-Tools und -SDKs ermöglicht, nativ mit QoreChain zu interagieren.

:::caution SVM-Transaktionen: im Mainnet geschlossen, im Testnet offen
Im Mainnet `qorechain-vladi` ist die SVM-Lane **geschlossen**: `GET /qorechain/svm/v1/params` zeigte am 29. November 2026 `enabled` `false`, und eine `x/svm`-Transaktion wird mit `code 11, "SVM module is disabled"` abgewiesen, auch über Ihren eigenen Node. Lesende Methoden in der Tabelle unten (z. B. `getBalance`, `getAccountInfo`) antworten an den öffentlichen Endpunkten. Im Testnet `qorechain-diana` ist die Lane **offen** (`enabled` `true`, gleiches Datum). Wie Sie Solana-Transaktionen mit Release v3.2.9 und neuer senden, einschließlich `sendTransaction`, ist unter [SVM im Testnet](/developer-guide/svm-testnet-v329) beschrieben.
:::

## Verbindung

| Transport | Adresse |
| --------- | ------------------------- |
| HTTP (eigener Node) | `http://127.0.0.1:8899`   |
| HTTPS (öffentlich, Mainnet, nur lesend) | `https://svm.qore.host` |
| HTTPS (öffentlich, Testnet) | `https://svm-testnet.qore.host` |

Der JSON-RPC-Server wird **durch `qorechaind start` gestartet** und ist **standardmäßig aktiviert**, lauscht auf `127.0.0.1:8899`. Er wird über einen `[svm-rpc]`-Abschnitt in `app.toml` konfiguriert (`enable` + `address`). Ein frisch gestarteter Node bedient diese Schnittstelle bereits — es ist kein zusätzlicher Prozess erforderlich. Der öffentliche Mainnet-Endpunkt ist **nur lesend**.

:::note
Seit Chain-Version **v3.1.82** liefert die SVM-Schnittstelle das native **QOR-Guthaben** des Accounts — dasselbe vereinheitlichte Guthaben, das auch über die Cosmos- und EVM-Schnittstellen sichtbar ist — angegeben in **Lamports** (9 Dezimalstellen; **1 uqor = 1.000 Lamports**). Siehe [Natives QOR auf der SVM-Schnittstelle](/developer-guide/svm-development#native-qor).
:::

---

## Methoden

| Methode                              | Parameter               | Beschreibung                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey` (Base58-String) | Liefert Account-Daten, Owner, Lamports und Executable-Flag     |
| `getBalance`                        | `pubkey` (Base58-String) | Liefert das native QOR-Guthaben in Lamports für den angegebenen Public Key |
| `getSignaturesForAddress`           | `address` (Base58-String) | Liefert Transaktionssignaturen, die die Adresse betreffen (Einzahlungserkennung) |
| `getSlot`                           | keine                     | Liefert die aktuelle Slot-Nummer                                |
| `getMinimumBalanceForRentExemption` | `dataLength` (Integer)   | Liefert das Mindestguthaben für Rent-Befreiung bei gegebener Datengröße |
| `getVersion`                        | keine                     | Liefert die Node-Softwareversion                              |
| `getHealth`                         | keine                     | Liefert den Health-Status des Nodes (`"ok"`, falls gesund)                 |
| `getBlockHeight`                    | keine                     | Liefert die aktuelle Blockhöhe                                 |
| `getLatestBlockhash`                | keine                     | Liefert einen aktuellen Blockhash und `lastValidBlockHeight`   |
| `getRecentBlockhash`                | keine                     | Legacy-Form von `getLatestBlockhash`                           |
| `getFeeForMessage`                  | `message` (base64)       | Liefert die Gebühr für eine Nachricht (Lamports)               |
| `getMultipleAccounts`               | `pubkeys` (Array)        | Liefert mehrere Accounts in einem Aufruf                       |
| `getProgramAccounts`                | `programId` (base58)     | Liefert die Accounts, die einem Programm gehören               |
| `getTokenAccountsByOwner`           | `owner`, Filter          | Liefert die Token-Accounts eines Owners                        |
| `getTokenAccountsByDelegate`        | `delegate`, Filter       | Liefert die Token-Accounts eines Delegates                     |

Diese Tabelle und die folgenden Prüfungen stammen aus der Zeit vor Release v3.2.9; zu den Transaktionsmethoden des Testnets siehe [SVM im Testnet](/developer-guide/svm-testnet-v329). Bei diesen Prüfungen lieferten Methoden außerhalb dieser Liste, wie `getEpochInfo`, `-32601 method not found` (geprüft gegen `https://svm.qore.host` und `https://svm-testnet.qore.host`, 23. Oktober 2026, und `getEpochInfo` am 7. November 2026 erneut im Testnet). **Testnet, v3.2.7:** `getGenesisHash` wird beantwortet (es lieferte am 7. November 2026 `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj`), und `getVersion` meldet zusätzlich `qorechain-chain-id`, `qorechain-cluster` (die Wallet-Standard-Chain-ID, `solana:` gefolgt von den ersten 32 Zeichen des Genesis-Hashs) und `qorechain-genesis-hash`. Dieselbe Identität wird über REST unter `GET /qorechain/svm/v1/cluster_info` bereitgestellt (siehe [REST-/gRPC-Endpunkte](/api-reference/rest-grpc-endpoints#svm-cluster-info)). Im Mainnet (v3.2.6) antwortet `getGenesisHash` weiterhin mit `-32601`, und `getVersion` enthält nur `solana-core` und `feature-set` (geprüft am 7. November 2026). Im Mainnet bleibt die SVM-Lane abgeschaltet: Dort lässt diese Identität eine Wallet den Cluster erkennen, sie aktiviert keine Transaktionen. Seit v3.2.2 müssen Base58-Adressen in den RPC- und gRPC-Abfragen kanonisch und in der Länge begrenzt sein; eine fehlerhafte wird abgewiesen. `getTransaction` wird akzeptiert, antwortet derzeit aber mit einem Envelope ohne `result`-Feld, verlassen Sie sich daher nicht darauf. Der von `getSlot` gemeldete Slot folgt der Blockhöhe der Chain.

---

## Antwortformat

Alle Antworten folgen der JSON-RPC-2.0-Spezifikation. Antworten, die sich auf On-Chain-Zustand beziehen, enthalten ein `context`-Objekt mit dem aktuellen `slot`:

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

## Beispiele

### getAccountInfo

**Anfrage:**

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

**Antwort:**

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

**Anfrage:**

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

**Antwort:**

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

**Anfrage:**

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

**Antwort:**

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

Der Versionsstring `1.18.0-qorechain` zeigt die Kompatibilität mit der Solana-1.18.0-RPC-Schnittstelle an, die auf der QoreChain-SVM-Runtime läuft.

---

## @solana/web3.js-Integration

Bestehende Solana-Anwendungen können sich mit QoreChain verbinden, indem das `Connection`-Objekt auf den lokalen SVM-Endpunkt zeigt:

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

## Hinweise

- **Adressformat**: SVM-Accounts verwenden Base58-kodierte Public Keys (Standard-Solana-Format), nicht das `qor1`-Bech32-Präfix der nativen Cosmos-SDK-Module.
- **Cross-VM-Aufrufe**: Aufrufe zwischen den Runtimes laufen über das Modul `x/crossvm` und existieren nur in manche Richtungen; siehe [Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what). Ein nativer `MsgCrossVMCall` in die SVM kann keine Gelder mitführen. Siehe die [Transaktionsbefehle](/cli-reference/transaction-commands#crossvm) für die `crossvm call`-Syntax. Im Mainnet ist die SVM-Lane geschlossen und `MsgCrossVMCall` abgeschaltet, daher kann dort kein Cross-VM-Aufruf ausgeführt werden.
- **Programm-Deployment**: BPF-Programme werden über die CLI (`qorechaind tx svm deploy-program`) oder programmatisch über die SVM-Runtime deployt.
- **Compute-Budget**: Die SVM-Runtime erzwingt standardmäßig ein Compute-Budget von 1.400.000 Compute-Einheiten pro Transaktion. Dies ist über Modulparameter konfigurierbar.
