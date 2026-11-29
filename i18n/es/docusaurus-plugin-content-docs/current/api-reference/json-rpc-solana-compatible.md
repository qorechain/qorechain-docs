---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Compatible con Solana
sidebar_label: JSON-RPC — Compatible con Solana
sidebar_position: 4
---

# JSON-RPC — Compatible con Solana

QoreChain proporciona una interfaz JSON-RPC compatible con Solana a través de su entorno de ejecución SVM (Solana Virtual Machine), lo que permite que las herramientas y los SDK existentes de Solana interactúen con QoreChain de forma nativa.

:::caution Transacciones SVM: cerradas en la mainnet, abiertas en la testnet
En la mainnet `qorechain-vladi` el lane SVM está **cerrado**: `GET /qorechain/svm/v1/params` mostraba `enabled` `false` el 29 de noviembre de 2026, y una transacción `x/svm` se rechaza con `code 11, "SVM module is disabled"`, también a través de tu propio nodo. Los métodos de tipo lectura de la tabla siguiente (p. ej. `getBalance`, `getAccountInfo`) responden en los endpoints públicos. En la testnet `qorechain-diana` el lane está **abierto** (`enabled` `true`, misma fecha). Cómo enviar transacciones Solana con la versión v3.2.9 y posteriores, incluido `sendTransaction`, se describe en [SVM en la testnet](/developer-guide/svm-testnet-v329).
:::

## Conexión

| Transporte | Dirección |
| --------- | ------------------------- |
| HTTP (nodo propio) | `http://127.0.0.1:8899`   |
| HTTPS (público, mainnet, solo lectura) | `https://svm.qore.host` |
| HTTPS (público, testnet) | `https://svm-testnet.qore.host` |

El servidor JSON-RPC es **iniciado por `qorechaind start`** y está **habilitado por defecto**, escuchando en `127.0.0.1:8899`. Se configura mediante una sección `[svm-rpc]` en `app.toml` (`enable` + `address`). Un nodo recién iniciado ya sirve esta interfaz — no se requiere ningún proceso adicional. El endpoint público de la mainnet es de **solo lectura**.

:::note
A partir de la versión de cadena **v3.1.82**, la interfaz SVM sirve el **saldo nativo de QOR** de la cuenta — los mismos fondos unificados visibles en las interfaces Cosmos y EVM — denominado en **lamports** (9 decimales; **1 uqor = 1,000 lamports**). Consulta [QOR nativo en la interfaz SVM](/developer-guide/svm-development#native-qor).
:::

---

## Métodos

| Método                              | Parámetros               | Descripción                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey` (cadena base58) | Devuelve los datos de la cuenta, el propietario, los lamports y el indicador executable     |
| `getBalance`                        | `pubkey` (cadena base58) | Devuelve el saldo de QOR nativo en lamports para la clave pública dada |
| `getSignaturesForAddress`           | `address` (cadena base58) | Devuelve las firmas de transacciones que involucran la dirección (detección de depósitos) |
| `getSlot`                           | ninguno                  | Devuelve el número de slot actual                                |
| `getMinimumBalanceForRentExemption` | `dataLength` (entero)    | Devuelve el saldo mínimo para la exención de renta según el tamaño de los datos |
| `getVersion`                        | ninguno                  | Devuelve la versión del software del nodo                              |
| `getHealth`                         | ninguno                  | Devuelve el estado de salud del nodo (`"ok"` si está sano)                 |
| `getBlockHeight`                    | ninguno                  | Devuelve la altura de bloque actual                            |
| `getLatestBlockhash`                | ninguno                  | Devuelve un blockhash reciente y `lastValidBlockHeight`        |
| `getRecentBlockhash`                | ninguno                  | Forma heredada de `getLatestBlockhash`                         |
| `getFeeForMessage`                  | `message` (base64)       | Devuelve la tarifa de un mensaje (lamports)                    |
| `getMultipleAccounts`               | `pubkeys` (array)        | Devuelve varias cuentas en una sola llamada                    |
| `getProgramAccounts`                | `programId` (base58)     | Devuelve las cuentas que pertenecen a un programa              |
| `getTokenAccountsByOwner`           | `owner`, filtro          | Devuelve las cuentas de token de un propietario                |
| `getTokenAccountsByDelegate`        | `delegate`, filtro       | Devuelve las cuentas de token de un delegado                   |

Esta tabla y las comprobaciones siguientes son anteriores a la versión v3.2.9; para los métodos de transacción de la testnet consulta [SVM en la testnet](/developer-guide/svm-testnet-v329). En esas comprobaciones, los métodos fuera de esta lista, como `getEpochInfo`, devolvieron `-32601 method not found` (comprobado contra `https://svm.qore.host` y `https://svm-testnet.qore.host`, 23 de octubre de 2026, y `getEpochInfo` de nuevo en la testnet el 7 de noviembre de 2026). **Testnet, v3.2.7:** `getGenesisHash` se responde (devolvió `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` el 7 de noviembre de 2026) y `getVersion` informa además de `qorechain-chain-id`, `qorechain-cluster` (el ID de cadena de Wallet Standard, `solana:` seguido de los primeros 32 caracteres del hash génesis) y `qorechain-genesis-hash`. La misma identidad se sirve por REST en `GET /qorechain/svm/v1/cluster_info` (consulte [Endpoints REST / gRPC](/api-reference/rest-grpc-endpoints#svm-cluster-info)). En la mainnet (v3.2.6) `getGenesisHash` sigue respondiendo `-32601` y `getVersion` solo tiene `solana-core` y `feature-set` (comprobado el 7 de noviembre de 2026). En la mainnet el lane SVM sigue desactivado: allí, esta identidad permite a una wallet reconocer el clúster, no habilita transacciones. Desde v3.2.2, las direcciones base58 en las consultas RPC y gRPC deben ser canónicas y de longitud acotada; una dirección mal formada se rechaza. `getTransaction` se acepta, pero actualmente responde con un sobre que no tiene el campo `result`, así que no cuentes con él. El slot que informa `getSlot` sigue la altura de bloque de la cadena.

---

## Formato de respuesta

Todas las respuestas siguen la especificación JSON-RPC 2.0. Las respuestas que hacen referencia al estado en cadena incluyen un objeto `context` con el `slot` actual:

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

## Ejemplos

### getAccountInfo

**Solicitud:**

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

**Respuesta:**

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

**Solicitud:**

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

**Respuesta:**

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

**Solicitud:**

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

**Respuesta:**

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

La cadena de versión `1.18.0-qorechain` indica compatibilidad con la interfaz RPC de Solana 1.18.0 ejecutándose sobre el entorno de ejecución SVM de QoreChain.

---

## Integración con @solana/web3.js

Las aplicaciones existentes de Solana pueden conectarse a QoreChain apuntando el objeto `Connection` al endpoint SVM local:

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

## Notas

- **Formato de direcciones**: las cuentas SVM usan claves públicas codificadas en base58 (formato estándar de Solana), no el prefijo Bech32 `qor1` utilizado por los módulos nativos del Cosmos SDK.
- **Llamadas cross-VM**: las llamadas entre los entornos de ejecución pasan por el módulo `x/crossvm` y solo existen en algunas direcciones; consulta [Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what). Un `MsgCrossVMCall` nativo hacia la SVM no puede transportar fondos. Consulta los [Comandos de transacción](/cli-reference/transaction-commands#crossvm) para la sintaxis de `crossvm call`. En la mainnet el lane SVM está cerrado y `MsgCrossVMCall` está desactivado, por lo que allí no se puede hacer ninguna llamada cross-VM.
- **Despliegue de programas**: despliega programas BPF mediante la CLI (`qorechaind tx svm deploy-program`) o de forma programática a través del entorno de ejecución SVM.
- **Presupuesto de cómputo**: el entorno de ejecución SVM aplica por defecto un presupuesto de cómputo de 1,400,000 unidades de cómputo por transacción. Esto es configurable mediante los parámetros del módulo.
