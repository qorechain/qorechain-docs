---
slug: /developer-guide/svm-development
title: SVM Development
sidebar_label: SVM Development
sidebar_position: 4
---

# SVM Development

QoreChain includes a **Solana Virtual Machine (SVM)** execution environment, allowing developers to deploy and execute SBF/BPF programs using familiar Solana tooling. The SVM module exposes a Solana-compatible JSON-RPC interface on **port 8899**, which `qorechaind start` launches automatically (see [JSON-RPC Server](#json-rpc-server) below).

:::note
The commands below use the **`qorechain-vladi`** mainnet (first launched 7 June 2026; first block of the current chain 29 June 2026), which runs node release **v3.3.0** since 22 December 2026 (governance proposal 22, height 4,881,500; v3.2.10 since 9 December 2026, expedited governance proposal 21, height 4,653,500; v3.2.9 since 26 November 2026, governance proposal 18, height 4,420,000; v3.2.8 since 18 November 2026; v3.2.7 since 12 November 2026; v3.2.6 since 4 November 2026; v3.2.5 since 29 October 2026, v3.2.4 since 23 October 2026). Substitute `--chain-id qorechain-diana` for the testnet, which runs v3.3.0 (since 8 December 2026; v3.2.10 from 24 November, v3.2.9 from 20 November, v3.2.8 from 12 November, v3.2.4 since 19 October 2026). **SVM transactions are open on the testnet** (governance proposal 37) and **off on mainnet**, so the `tx svm` commands on this page can succeed on the testnet only; for the full testnet walkthrough see [SVM on the Testnet (v3.2.9)](/developer-guide/svm-testnet-v329).
:::

---

:::note SVM lane status
On the **`qorechain-diana`** testnet the SVM lane is **open** since governance proposal 37 (12 November 2026), and release v3.2.9 added Solana wire transactions and SVM windows: see [SVM on the Testnet](/developer-guide/svm-testnet-v329). On the **`qorechain-vladi`** mainnet the lane is **off**: any `x/svm` transaction there returns `code 11, "SVM module is disabled"`. Read `GET /qorechain/svm/v1/params` and check `enabled` before you build.
:::

## Overview

The `x/svm` module provides:

* **Native QOR as a first-class SVM asset** — the account's unified balance, visible in lamports
* SBF/BPF program deployment and execution
* Data account creation and management
* A Solana-compatible JSON-RPC endpoint
* Bidirectional address mapping between QoreChain and Solana address formats
* Compute budget metering and rent-based storage economics

---

## Native QOR on the SVM Interface {#native-qor}

As of chain version **v3.1.82**, the SVM interface is a **first-class native-QOR interface**, not a separate sandbox balance. The account's one unified balance — the same funds visible as `uqor` on the Cosmos interface and as 18-decimal wei on the EVM — appears on the SVM side in **lamports** (9 decimals):

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** return the account's native QOR (in lamports).
* **`getSignaturesForAddress`** returns the transaction history touching an address — usable for deposit detection with standard Solana tooling.
* **System Program transfers move native QOR** — a Solana-style transfer instruction moves the same funds a Cosmos `MsgSend` or an EVM transfer would.
* **SVM address form** — an account's SVM address is its 20 account bytes right-padded to 32 bytes and base58-encoded. All three address forms (`qor1...`, `0x...`, base58) refer to the same account.

**Release v3.2.8 (testnet since 12 November 2026, mainnet since 18 November 2026).** The upgrade closed the SVM lane on `qorechain-diana` (SVM writes failed, `MsgRegisterSVMPQCKey` was refused, and the SVM JSON-RPC refused write methods on the public chain ids) until governance proposal 37 reopened it there. On mainnet the lane is off (`enabled` `false`, checked on 29 November 2026). Clients should read the lane state from the SVM module parameters (`enabled`) before offering SVM actions.

The public endpoints (`https://svm.qore.host`, `https://svm-testnet.qore.host`) serve reads. A gateway relays `sendTransaction` only when it has a relayer key set. For the ways to submit on the testnet without the public gateway (send the carrying transaction yourself, or run your own node on port 8899), see [SVM on the Testnet](/developer-guide/svm-testnet-v329#relay). On mainnet the lane is off.

---

## JSON-RPC Server {#json-rpc-server}

The Solana-compatible JSON-RPC server is **started by `qorechaind start`** and is **enabled by default**. It is configured through a `[svm-rpc]` section in `app.toml`:

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

The defaults are `enable = true` and `address = "127.0.0.1:8899"`, so a freshly started node already serves the Solana JSON-RPC interface on port 8899 — `@solana/web3.js` connects at `http://127.0.0.1:8899` with no extra setup. `getVersion` reports `1.18.0-qorechain`, and `getBalance` / `getAccountInfo` return live on-chain SVM accounts.

| Property      | Value                     |
| ------------- | ------------------------- |
| Default URL   | `http://127.0.0.1:8899`   |
| Enabled       | Yes, by default           |
| Started by    | `qorechaind start`        |
| Compatibility | Solana JSON-RPC (subset)  |
| `getVersion`  | `1.18.0-qorechain`        |

### Supported Methods

| Method                              | Description                               |
| ----------------------------------- | ----------------------------------------- |
| `getAccountInfo`                    | Retrieve account data and lamport balance |
| `getBalance`                        | Get account balance in lamports (native QOR) |
| `getSignaturesForAddress`           | Transaction history for an address        |
| `getSlot`                           | Current slot number                       |
| `getMinimumBalanceForRentExemption` | Minimum balance for a given data size     |
| `getVersion`                        | SVM runtime version info                  |
| `getHealth`                         | Health check for the SVM endpoint         |
| `getGenesisHash`                    | Genesis hash of the cluster (since v3.2.7: testnet from 6 November 2026, mainnet from 12 November 2026; base58) |

From v3.2.9 the server also implements the wider Solana method set; see [JSON-RPC Solana-compatible](/api-reference/json-rpc-solana-compatible).

**Cluster identity (v3.2.7).** Wallets that follow the Wallet Standard need a stable cluster identity. From release v3.2.7 (testnet since 6 November 2026, mainnet since 12 November 2026) the node serves the cluster's genesis hash and its Wallet Standard chain id. On the testnet on 7 November 2026, `GET /qorechain/svm/v1/cluster_info` answered with `chain_id` `qorechain-diana`, a `genesis_hash`, a `caip2_chain_id` (`solana:` followed by the first 32 characters of the genesis hash) and `execution_enabled` `false`, and `getGenesisHash` on `https://svm-testnet.qore.host` returned the same genesis hash. The hash is derived from the chain id, not from a real Solana cluster. At that date SVM execution was off on both networks; today it is open on the testnet and off on mainnet. The route itself only identifies the cluster. On 12 November 2026 the same route on mainnet answered `200` with `chain_id` `qorechain-vladi`, its own genesis hash and `execution_enabled` `false`.

---

## Deploying and Interacting with Programs

:::info
**Modern SBF execution.** The SVM execution engine has been modernized onto **solana-sbpf 0.21.1**, so freshly-compiled SBF programs from the current Solana toolchain (**platform-tools v1.53 / agave 4.x**) both **deploy and run** on QoreChain — execution is fully supported, not deploy-only. Programs built with either `cargo build-sbf --arch v0` or `--arch v3` are supported.
:::

1. **Deploy an SBF Program** — Compile your Solana program to an SBF shared object with the current platform-tools (v1.53 / agave 4.x), then deploy it to QoreChain:

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   On a network where the lane is enabled, every `tx svm` command is a Cosmos-lane transaction: sign and broadcast `tx.json` with `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>`, and set an explicit gas limit with a fee of at least gas × 0.1 uqor. The transaction response includes the **program ID** in base58 format.

2. **Execute an Instruction** — Call an on-chain BPF program with instruction data:

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parameter           | Format            | Description                    |
   | ------------------- | ----------------- | ------------------------------ |
   | `program-id-base58` | Base58 string     | The deployed program's address |
   | `data-hex`          | Hex-encoded bytes | Serialized instruction data    |

3. **Create a Data Account** — Programs often need accounts to store state. Create one with a specified size and owner:

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parameter      | Description                                        |
   | -------------- | -------------------------------------------------- |
   | `owner-base58` | The program that owns this account (base58)        |
   | `space`        | Size of the data field in bytes                    |
   | `lamports`     | Initial balance (must meet rent exemption minimum) |

   Query the minimum rent-exempt balance for a given size:

   ```bash
   # RPC: getMinimumBalanceForRentExemption
   curl -X POST http://localhost:8899 \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getMinimumBalanceForRentExemption",
       "params": [1024]
     }'
   ```

4. **Using @solana/web3.js** — The Solana JavaScript SDK works directly with the QoreChain SVM endpoint:

   ```javascript
   import { Connection, PublicKey } from "@solana/web3.js";

   const connection = new Connection("http://127.0.0.1:8899");

   // Check health
   const health = await connection.getHealth();
   console.log("SVM health:", health);

   // Get slot
   const slot = await connection.getSlot();
   console.log("Current slot:", slot);

   // Get account info
   const pubkey = new PublicKey("YourBase58ProgramId...");
   const accountInfo = await connection.getAccountInfo(pubkey);
   console.log("Account data:", accountInfo);

   // Get balance
   const balance = await connection.getBalance(pubkey);
   console.log("Balance (lamports):", balance);
   ```

---

## Address Mapping

QoreChain maintains a **bidirectional address mapping** between native Bech32 addresses (`qor1...`) and Solana-style base58 addresses:

| Direction     | Example                                                    |
| ------------- | ---------------------------------------------------------- |
| Native to SVM | `qor1abc...xyz` maps to a deterministic base58 address     |
| SVM to Native | Base58 program addresses map back to `qor1...` equivalents |

The mapping is deterministic and managed by the `x/svm` module. Both representations refer to the same underlying account.

---

## Rent Model

The SVM module uses a **rent-based storage model** to prevent state bloat:

| Parameter                  | Value      |
| -------------------------- | ---------- |
| Lamports per byte per year | `3,480`    |
| Rent exemption multiplier  | `2.0`      |
| Collection frequency       | Each epoch |

* Accounts holding at least `(data_size + 128) * 3480 * 2` lamports are **rent-exempt** (128 bytes is the account header) and are never charged.
* Accounts **below** the rent-exemption threshold are charged rent each epoch. If the balance reaches zero, the account is purged.

:::info
**Best practice:** Always fund data accounts above the rent-exemption minimum to avoid unexpected account deletion.
:::

---

## Compute Budget

Each instruction execution is metered with compute units:

| Parameter                                | Value       |
| ---------------------------------------- | ----------- |
| Max compute units per instruction        | `1,400,000` |
| Max CPI (cross-program invocation) depth | `4`         |
| Max program size                         | `10 MB`     |
| Max account data size                    | `10 MB`     |

Programs that exceed the compute budget are halted and the transaction is reverted.

---

## Parameters Summary

| Parameter                   | Value        |
| --------------------------- | ------------ |
| `max_program_size`          | 10 MB        |
| `max_account_data_size`     | 10 MB        |
| `compute_budget_max`        | 1,400,000 CU |
| `max_cpi_depth`             | 4            |
| `lamports_per_byte_year`    | 3,480        |
| `rent_exemption_multiplier` | 2.0          |
| JSON-RPC port               | 8899         |

---

## Cross-VM Interoperability

SVM programs call the EVM or QoreChain Native contracts only if governance lists them (testnet, from v3.3.0); on 11 December 2026 none was listed. Calls in the other direction, **into** an SVM program, exist on the testnet only:

* an EVM contract or account, through the `0x0901` bridge precompile, to a program on the governance allowlist (see [EVM to SVM](/developer-guide/cross-vm-interoperability#evm-to-svm));
* a QoreChain Native account with a 20-byte address, with `MsgCrossVMCall`.

From v3.3.0 a QoreChain Native contract can also call into the SVM with `MsgCrossVMCall` (testnet). On mainnet no cross-VM call can be made and the SVM lane is off. See [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what) for the full table and the rules.

---

## Next Steps

* [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability#who-can-call-what) — Which cross-VM calls exist, including calls into the SVM
* [EVM Development](/developer-guide/evm-development) — Solidity smart contracts on QoreChain
* [QoreChain Native Development](/developer-guide/cosmwasm-development) — Rust-based WebAssembly contracts
