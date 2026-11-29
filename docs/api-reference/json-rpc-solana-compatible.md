---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Solana-Compatible
sidebar_label: JSON-RPC — Solana-Compatible
sidebar_position: 4
---

# JSON-RPC — Solana-Compatible

QoreChain provides a Solana-compatible JSON-RPC interface through its SVM (Solana Virtual Machine) runtime, enabling existing Solana tooling and SDKs to interact with QoreChain natively.

:::caution SVM transactions: closed on mainnet, open on the testnet
On the `qorechain-vladi` mainnet the SVM lane is **closed**: `GET /qorechain/svm/v1/params` showed `enabled` `false` on 29 November 2026, and an `x/svm` transaction is refused with `code 11, "SVM module is disabled"`, including through your own node. Read-style methods in the table below (e.g. `getBalance`, `getAccountInfo`) respond on the public endpoints. On the `qorechain-diana` testnet the lane is **open** (`enabled` `true`, same date). How to send Solana transactions with release v3.2.9 and later, including `sendTransaction`, is described in [SVM on the Testnet](/developer-guide/svm-testnet-v329).
:::

## Connection

| Transport | Address |
| --------- | ------------------------- |
| HTTP (own node) | `http://127.0.0.1:8899`   |
| HTTPS (public, mainnet, read-only) | `https://svm.qore.host` |
| HTTPS (public, testnet) | `https://svm-testnet.qore.host` |

The JSON-RPC server is **started by `qorechaind start`** and is **enabled by default**, listening on `127.0.0.1:8899`. It is configured via a `[svm-rpc]` section in `app.toml` (`enable` + `address`). A freshly started node already serves this interface — no extra process is required. The public mainnet endpoint is **read-only**.

:::note
As of chain version **v3.1.82**, the SVM interface serves the account's **native QOR balance** — the same unified funds visible on the Cosmos and EVM interfaces — denominated in **lamports** (9 decimals; **1 uqor = 1,000 lamports**). See [Native QOR on the SVM Interface](/developer-guide/svm-development#native-qor).
:::

---

## Methods

| Method                              | Parameters               | Description                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey` (base58 string) | Returns account data, owner, lamports, and executable flag     |
| `getBalance`                        | `pubkey` (base58 string) | Returns the native-QOR balance in lamports for the given public key |
| `getSignaturesForAddress`           | `address` (base58 string) | Returns transaction signatures involving the address (deposit detection) |
| `getSlot`                           | none                     | Returns the current slot number                                |
| `getMinimumBalanceForRentExemption` | `dataLength` (integer)   | Returns the minimum balance for rent exemption given data size |
| `getVersion`                        | none                     | Returns the node software version                              |
| `getHealth`                         | none                     | Returns node health status (`"ok"` if healthy)                 |
| `getBlockHeight`                    | none                     | Returns the current block height                               |
| `getLatestBlockhash`                | none                     | Returns a recent blockhash and `lastValidBlockHeight`          |
| `getRecentBlockhash`                | none                     | Legacy form of `getLatestBlockhash`                            |
| `getFeeForMessage`                  | `message` (base64)       | Returns the fee for a message (lamports)                       |
| `getMultipleAccounts`               | `pubkeys` (array)        | Returns several accounts in one call                           |
| `getProgramAccounts`                | `programId` (base58)     | Returns the accounts owned by a program                        |
| `getTokenAccountsByOwner`           | `owner`, filter          | Returns token accounts for an owner                            |
| `getTokenAccountsByDelegate`        | `delegate`, filter       | Returns token accounts for a delegate                          |

This table and the checks below pre-date release v3.2.9; for the testnet transaction methods see [SVM on the Testnet](/developer-guide/svm-testnet-v329). In those checks, methods outside this list, such as `getEpochInfo`, returned `-32601 method not found` (checked against `https://svm.qore.host` and `https://svm-testnet.qore.host`, 23 October 2026, and `getEpochInfo` again on the testnet on 7 November 2026). **Testnet, v3.2.7:** `getGenesisHash` is answered (it returned `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` on 7 November 2026) and `getVersion` also reports `qorechain-chain-id`, `qorechain-cluster` (the Wallet Standard chain id, `solana:` followed by the first 32 characters of the genesis hash) and `qorechain-genesis-hash`. The same identity is served over REST at `GET /qorechain/svm/v1/cluster_info` (see [REST / gRPC Endpoints](/api-reference/rest-grpc-endpoints#svm-cluster-info)). On mainnet (v3.2.6) `getGenesisHash` still answers `-32601` and `getVersion` has only `solana-core` and `feature-set` (checked 7 November 2026). On mainnet the SVM lane stays switched off: there, this identity lets a wallet recognise the cluster, it does not enable transactions. Since v3.2.2 base58 addresses in the RPC and gRPC queries must be canonical and bounded in length; a malformed one is refused. `getTransaction` is accepted but currently answers with an envelope that has no `result` field, so do not rely on it. The slot reported by `getSlot` tracks the chain's block height.

---

## Response Format

All responses follow the JSON-RPC 2.0 specification. Responses that reference on-chain state include a `context` object with the current `slot`:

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

## Examples

### getAccountInfo

**Request:**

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

**Response:**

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

**Request:**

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

**Response:**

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

**Request:**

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

**Response:**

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

The version string `1.18.0-qorechain` indicates compatibility with the Solana 1.18.0 RPC interface running on the QoreChain SVM runtime.

---

## @solana/web3.js Integration

Existing Solana applications can connect to QoreChain by pointing the `Connection` object to the local SVM endpoint:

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

## Notes

- **Address format**: SVM accounts use base58-encoded public keys (standard Solana format), not the `qor1` Bech32 prefix used by the native Cosmos SDK modules.
- **Cross-VM calls**: Calls between the runtimes go through the `x/crossvm` module and exist in some directions only; see [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what). A native `MsgCrossVMCall` into the SVM cannot carry funds. See [Transaction Commands](/cli-reference/transaction-commands#crossvm) for `crossvm call` syntax. On mainnet the SVM lane is closed and `MsgCrossVMCall` is switched off, so no cross-VM call can be made there.
- **Program deployment**: Deploy BPF programs via the CLI (`qorechaind tx svm deploy-program`) or programmatically through the SVM runtime.
- **Compute budget**: The SVM runtime enforces a compute budget of 1,400,000 compute units per transaction by default. This is configurable via module parameters.
