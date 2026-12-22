---
slug: /developer-guide/cross-vm-interoperability
title: Cross-VM Interoperability
sidebar_label: Cross-VM Interoperability
sidebar_position: 5
---

# Cross-VM Interoperability

QoreChain runs three virtual machines: EVM, QoreChain Native (the CosmWasm runtime) and SVM. The `x/crossvm` module and the CrossVM bridge precompile let a caller on one of them call code on another. Not every direction exists, and the answer differs between the two networks, so start with the table below.

## Who can call what {#who-can-call-what}

**Mainnet `qorechain-vladi` (release v3.3.0):** no cross-VM call can be made. The call paths are built into v3.3.0 and open on mainnet step by step through governance; none is open yet. `MsgCrossVMCall` is switched off by the circuit breaker, the CrossVM bridge precompile is not active, the bridge allowlist is empty and the SVM lane is closed (first checked 11 December 2026 on v3.2.10, still closed after v3.3.0 was applied on 22 December 2026).

**Testnet `qorechain-diana` (release v3.3.0, since 8 December 2026):** the directions added by v3.3.0 are marked. They were read from the release rules and the live feature switches on 11 December 2026, and no transaction was sent through them for this page.

| Caller | To QoreChain Native | To EVM | To SVM |
| ------ | ------------------- | ------ | ------ |
| EVM contract | Yes, through the precompile `0x0901`, allowlisted contracts | Same lane | Yes, through `0x0901`, allowlisted programs |
| EVM account | Yes, through `0x0901`, allowlisted contracts | Same lane | Yes, through `0x0901`, allowlisted programs, with an EVM window **and** an SVM window |
| Native account (20-byte address) | Yes, with `MsgCrossVMCall` | Yes, with `MsgCrossVMCall` | Yes, with `MsgCrossVMCall` |
| QoreChain Native contract | Same lane | Yes, with `MsgCrossVMCall` | Yes, with `MsgCrossVMCall` (from v3.3.0) |
| SVM program | Only programs listed by governance (from v3.3.0); **none listed** | Same as for QoreChain Native | Same lane |

* **The governance allowlist applies to the precompile.** It bounds what the EVM lane can reach through `0x0901`. An account that signs its own `MsgCrossVMCall` is not limited by that list.
* **A QoreChain Native contract can call into the SVM from v3.3.0.** It signs on the SVM side as an address derived for that contract, and as nothing else.
* **SVM programs call the other two lanes only if governance lists them** in `svm_outbound_programs`. On 11 December 2026 the list was empty, so no SVM program could. The bridge has no queued path into the SVM.
* **A native call into the SVM** must be the account's own message: it is refused when another account sends it under an authz grant. It cannot carry funds, and it is refused while the SVM lane or its messages are switched off by the circuit breaker. Seen on the testnet on 23 November 2026: a call into the Memo program (transaction `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, height 10,632,139, code 0).
* **Re-entry.** From v3.3.0 on the testnet, a QoreChain Native contract reached through `0x0901` can call back into the EVM; before that release the EVM could be entered only once in a call chain. A call into the caller's own lane is refused.

---

:::note
The endpoints below default to a local node. On mainnet, use the **`qorechain-vladi`** RPC endpoints (Cosmos RPC **26657**, EVM JSON-RPC **8545**); the testnet is **`qorechain-diana`**.
:::

---

## Paths {#paths}

| Path | From and to | Timing | Mechanism |
| ---- | ----------- | ------ | --------- |
| **Precompile** | EVM to QoreChain Native or SVM | Same transaction | Precompile at `0x0000...0901` (testnet only) |
| **Message, default** | Native accounts and QoreChain Native contracts, as in the table above | Same transaction | `MsgCrossVMCall`; a failure reverts the whole transaction |
| **Message, queued** | `MsgCrossVMCall` with `async` set; not available from the EVM bridge into the SVM | Next block (or later) | The message waits in the queue |

---

## Synchronous Path (EVM to QoreChain Native) {#synchronous-path-evm-to-qorechain-native}

The synchronous path uses an EVM **precompile** at address `0x0000000000000000000000000000000000000901`. It is designed to let Solidity contracts call QoreChain Native contracts and receive a response within the same transaction.

:::warning Not active on mainnet; active on the testnet with an allowlist
The CrossVM bridge precompile is **not active** on `qorechain-vladi`: a call to `0x…0901` there succeeds and returns empty data. On `qorechain-diana` it is in the `active_static_precompiles` list. The precompile refuses a `STATICCALL`, meters its nested call against the calling frame's gas and journals it so an EVM revert also undoes the other side, reaches only allowlisted targets, and honours the cross-VM circuit breaker. It only runs where a governance proposal has added it to the active list, which is the case on the testnet only. On mainnet, which runs v3.3.0, the precompile and cross-VM calls stay off until governance opens them. The example below is the layout the node decodes; on the testnet it can be called within the allowlist (next section). See [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
:::

### Solidity Example

The node decodes the precompile's input as a 4-byte selector followed by the ABI-encoded arguments of `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (selector `0x3c11078c`). A contract that wants the target to be able to call it back during the same transaction uses `executeCrossVMCallWithCallback(uint8,string,bytes)` (selector `0xe152b7a0`, same arguments and result) instead; setting bit `0x80` on `targetVM` with the old selector (`0x81`, `0x82`) is refused. See [Cross-VM Calls with a Callback](/developer-guide/cross-vm-callback). `targetVM` is `1` for a QoreChain Native contract and `2` for an SVM program (testnet, see [EVM to SVM](#evm-to-svm)); `0` is the EVM, which the bridge refuses as a target. For a QoreChain Native target, `targetContract` is the contract's bech32 address as a string and `payload` is the contract's execute message as UTF-8 JSON bytes. Since v3.2.5 the precompile returns the target's reply as `abi.encode(bytes)`; decode it with `abi.decode(ret, (bytes))`.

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

This is the layout the node decodes; it is the same layout the `@qorechain/rdk` encoder builds, and the contract above matches the starter in [Multi-VM](/rollups/multi-vm). Until v3.3.0 funds cannot be attached through the precompile; on the testnet, from v3.3.0, QOR sent with a call to a QoreChain Native target becomes the call's funds (whole uqor only) (the `MsgCrossVMCall` message path takes `--funds`). The sample cannot do anything on mainnet today, because the precompile is not active there. On the testnet it works within the allowlist described next; the sample contract itself was not deployed for this page, the call below was made directly with `eth_call`.

Where the precompile is active, it executes the QoreChain Native contract immediately and returns the result. (The `@qorechain/rdk` helper `encodeCrossVmCalldata`, available from 0.6.0, builds the calldata; see [Multi-VM](/rollups/multi-vm).) Gas cost: **50,000 base + 4 per input byte + execution cost**.

### Testnet allowlist {#testnet-allowlist}

On `qorechain-diana` the precompile reaches only targets on the bridge allowlist, which testnet governance maintains. `GET /qorechain/crossvm/v1/params` lists them in `bridge_allowed_targets`: QoreChain Native contracts as `cosmwasm:qor1...` and SVM programs as `svm:<program>`. The list changes with governance proposals, so read it live. On 11 December 2026 it held eight QoreChain Native contracts and one SVM program, the System program (`svm:11111111111111111111111111111111`).

Two read-only `eth_call` requests to `0x…0901` with `executeCrossVMCall(1, target, 0x7b7d)`, run on 7 November 2026, show the two outcomes:

* **Target outside the allowlist:** reverts with `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted`.
* **Target on the allowlist:** the call reaches the contract (the node reports the contract's own error for the empty `{}` message: `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

On mainnet the precompile (`0x…0901`) and cross-VM calls stay **off**, and the allowlist is empty.

### EVM to SVM (testnet) {#evm-to-svm}

Since v3.2.10 an EVM contract or account on the testnet can call an allowlisted SVM program through `0x0901` with `targetVM` `2`.

* **How to call.** A plain `CALL`, with no value; `STATICCALL` and `DELEGATECALL` are refused. The call runs in the same transaction, and an EVM revert undoes its effect on the SVM side.
* **Who signs on the SVM side.** A contract acts as its own canonical SVM address and may mark only that address as a signer.
* **An account without code** (including one with an EIP-7702 delegation) needs both an [EVM window](/developer-guide/evm-window-reference) that lists `0x0901` and an [SVM window](/developer-guide/svm-testnet-v329) that admits the program and has a bridge budget. The bridge budget is set when the account opens the SVM window itself (`qorechaind tx pqc open-svm-window` with `--bridge-max-txs` and `--bridge-max-value`); a window opened without one, or before v3.2.10, has none. The on-behalf budget is never used for it.
* **Program pins.** An allowlist entry pins the program's code hash and deployment slot, unless only governance can upgrade the program. Programs that use the legacy ABI are refused.
* **Fees.** A successful call pays the SVM flat fee (1,400 uqor by default) and a per-byte charge for the answer, on top of EVM gas.
* **Circuit breaker.** The call is refused while `MsgCrossVMCall`, `MsgExecuteProgram` or `MsgSolanaTransaction` is switched off.

Seen on the testnet: from a contract, transaction `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584` (height 10,657,956); from an account with both windows, transaction `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba` (height 10,657,933).

### What v3.2.7 changes for cross-VM calls {#v327}

These apply on the testnet since 6 November 2026 and on mainnet since 12 November 2026 (the cross-VM call itself stays off on mainnet, so on mainnet they matter only if it is switched on):

* A call that fails in the target VM now fails cleanly: it is that call's failure and the queue goes on with the next message.
* Malformed targets are refused at submit time with code 5 in codespace `crossvm`.
* A cross-VM call can no longer target an EVM precompile address.

---

## Message Path (`MsgCrossVMCall`)

Native accounts and QoreChain Native contracts make cross-VM calls with the `MsgCrossVMCall` message. The chain works out the source lane from the sender, so the message carries only the target VM, the target contract, the payload and optional funds. By default the call executes immediately within the transaction, and the whole transaction reverts if the target fails. With the `async` flag the message is queued instead and handled by the module's end-block queue pass in a later block (see the lifecycle below). As noted above, this message is switched off on mainnet.

### CLI

`tx crossvm call` takes the target VM (`evm`, `cosmwasm` or `svm`) and the target contract as positional arguments, with the payload as hex. The CLI does not ask for the source VM: the chain derives the caller's lane from state and ignores the declared field (the CLI fills in a placeholder so the message passes its own validation):

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

Other flags: `--funds <coins>` (QoreChain Native targets only) and `--async` to queue the call instead of executing it now. Sign and broadcast `tx.json` with `tx pqc cosign` (see [Post-Quantum Signing](/developer-guide/post-quantum-signing)); the fee floor is 0.1 uqor per gas. A call into the caller's own lane is refused (since v3.2.3). For the directions that exist, see [Who can call what](#who-can-call-what).

### Payload for an SVM program {#svm-payload}

For the `svm` target the payload is not passed to the program as it stands. It lists the accounts the program may use, then the instruction data:

| Part | Size |
| --- | --- |
| Number of accounts | 8 bytes, big-endian |
| For each account: address, then flags (`1` signer, `2` writable) | 32 + 1 bytes |
| Length of the data | 8 bytes, big-endian |
| Instruction data | as many bytes as the length says |

No accounts and the data `hello` give `0000000000000000` + `0000000000000005` + `68656c6c6f`:

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

A payload that does not follow this layout, for example with a wrong data length or bytes left over, is refused with code 15 (`invalid instruction data`).

:::caution Disabled on mainnet
`MsgCrossVMCall` is switched off on mainnet by the circuit breaker, so the command cannot succeed there today. (Release binaries before v3.2.3 also built a message that failed its own validation because the source VM was empty; later binaries fix that.) On the testnet the message is enabled and the SVM lane is open, within the rules in [Who can call what](#who-can-call-what).
:::

---

## Message Lifecycle {#message-lifecycle}

Every queued cross-VM message transitions through a defined set of states:

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| State         | Description                                               |
| ------------- | --------------------------------------------------------- |
| **Submitted** | Message accepted into the queue                           |
| **Pending**   | Awaiting execution in the next EndBlocker pass            |
| **Executed**  | Target contract called successfully; response recorded    |
| **Failed**    | Target contract execution reverted; error recorded        |
| **Timed Out** | Message exceeded `queue_timeout_blocks` without execution |

Since v3.2.3 a queued call that fails is rolled back as a whole: only its `Failed` record remains, and the funds attached to a failed QoreChain Native call are no longer moved into the contract. While the module is disabled, or `MsgCrossVMCall` is switched off by the circuit breaker, the queue is **not executed**: queued messages stay pending and expire at their timeout unless the switch is lifted first.

### Async calls into CosmWasm (v3.2.8) {#async-calls}

From release v3.2.8 (on both networks; on mainnet `MsgCrossVMCall` is paused for now) an asynchronous call into CosmWasm is prepaid and queued with limits:

| `MsgCrossVMCall` field | Meaning |
| ---------------------- | ------- |
| `async_gas_limit` (8)  | Contract gas units you reserve for the queued call (default 500,000) |
| `async_max_factor` (9) | The highest congestion factor you accept for it (default 4x); the call is refused if the factor in force is above it |

- **Escrow.** The sender prepays gas units x factor x gas price into an escrow account. At the defaults that is 500,000 x 4 x 0.1 uqor, about 0.2 QOR. What the call does not use is refunded when it runs.
- **Queue-slot fee.** Queueing a call also pays a small slot fee.
- **At most 100 pending calls per sender.** A further call is refused until one finishes or times out.
- **Failed calls are charged.** A call that fails still pays for the work done.
- **Heavy calls:** raise `async_gas_limit` and `async_max_factor` for contracts that load large code; a cw721-size contract does not fit the defaults on its first call in a block.
- **From code.** SDK 0.14.0 takes both fields in each language (TypeScript: `asyncGasLimit` and `asyncMaxFactor`, with `validateCrossVmAsyncGas` checking them; `asyncMaxFactor` is in millionths, so 1,000,000 is 1x). It also returns every page of the paged pending query. This has not been run on the testnet.

---

## Parameters

| Parameter              | Value        | Description                                    |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | Module-level switch (the call message itself is separately switched off on mainnet) |
| `max_message_size`     | 65,536 bytes | Maximum payload size per message               |
| `max_queue_size`       | 1,000        | Maximum pending messages in the queue          |
| `queue_timeout_blocks` | 100          | Blocks before an unprocessed message times out |

---

## Events

The `x/crossvm` module emits the following events:

| Event              | Attributes                                                          | Description                           |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | New cross-VM message submitted        |
| `crossvm_response` | `message_id`, `status`, and `error` on a failed call              | Message executed (success or failure) |
| `crossvm_timeout`  | `message_id`                                                        | Message expired without execution     |

Subscribe to events via WebSocket:

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## Querying Messages

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# List pending messages (from v3.2.8 one page of at most 100; follow the next key for more)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **Testnet only on the public endpoints:** on 29 November 2026 the public testnet EVM endpoint served the `qor_` namespace and the public mainnet EVM endpoint returned `-32601` (method not found). See [the `qor_` namespace](/api-reference/json-rpc-qor_-namespace).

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

### Response Format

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

## Design Considerations

**Atomicity:** A synchronous call is atomic: if either side fails, the entire transaction reverts. A call through the precompile is journaled with the EVM frame, so a revert in the calling contract also undoes the QoreChain Native or SVM side; the precompile is active on the testnet only. Asynchronous calls are **not atomic** across blocks; design your contracts to handle the `Failed` and `Timed Out` states gracefully.

**Ordering:** Messages in the queue are processed FIFO within each EndBlocker pass. There is no guaranteed ordering across different source VMs.

**Payload encoding:** The payload format depends on the target VM:

* **EVM targets:** ABI-encoded function calls
* **QoreChain Native targets:** JSON-encoded execute messages
* **SVM targets:** an instruction with its accounts, packed as: the number of accounts (8 bytes, big-endian), then for each account its 32-byte address and one flag byte (1 signer, 2 writable), then the length of the instruction data (8 bytes, big-endian) and the data. Only the caller's own SVM address may be marked as a signer, and trailing bytes are refused.

---

## Next Steps

* [EVM Precompiles](/developer-guide/evm-precompiles) — Status of the synchronous CrossVM precompile and the other planned precompiles
* [EVM Development](/developer-guide/evm-development) — Solidity development on QoreChain
* [QoreChain Native Development](/developer-guide/cosmwasm-development) — Rust/Wasm contract development
* [SVM Development](/developer-guide/svm-development) — BPF program deployment
