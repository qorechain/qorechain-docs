---
slug: /developer-guide/cross-vm-callback
title: Cross-VM Calls with a Callback
sidebar_label: Cross-VM Calls with a Callback
---

# Cross-VM Calls with a Callback

A Solidity contract calls a QoreChain Native contract or an SVM program through the CrossVM bridge precompile at `0x0000000000000000000000000000000000000901`. From v3.3.0 the precompile has a second entry point, `executeCrossVMCallWithCallback`, for contracts that want the other side to be able to call them back during the same transaction. This page shows when to use it, how to build the payload, and a contract and a script that were run on the testnet.

## Where it is live {#where-live}

| Network | Status |
| --- | --- |
| Testnet `qorechain-diana` (v3.3.0) | Live now. The precompile `0x0901` is active and answers. Checked 21 December 2026 with a real transaction (below). |
| Mainnet `qorechain-vladi` | The function ships in v3.3.0 (applied at height 4,881,500). Cross-VM calls from the EVM stay closed on mainnet until separate governance votes: the precompile `0x0901` is not active and the bridge allowlist is empty at the upgrade. Built into v3.3.0, opening on mainnet step by step through governance. |

## The two functions {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

Both take the same arguments and return the same result. `targetVM` is `1` for a QoreChain Native contract and `2` for an SVM program. The selectors are the first four bytes of the Keccak-256 hash of each signature; both were recomputed for this page.

The difference is one rule:

* **`executeCrossVMCall`**: the calling contract is suspended while the call runs. Nothing reached through the bridge can enter it again.
* **`executeCrossVMCallWithCallback`**: the calling contract says, by choosing this selector, that it can be entered again. A QoreChain Native contract or an SVM program that the call reaches may then call it back, as a nested EVM run inside the same transaction. Typical uses are a swap callback or a flash-loan callback.

### Why contracts should choose it explicitly {#why}

The choice is made by the contract's own code, never by its caller. A contract that forwards a caller's `targetVM` or method choice to `executeCrossVMCall` never becomes re-enterable, whatever the caller passes.

The old way of asking for a callback, setting bit `0x80` in `targetVM` (so `0x81` or `0x82`) on `executeCrossVMCall`, is refused: the testnet answers `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` (read-only call on 21 December 2026). Use the new selector instead.

### Rules that still apply to a callback {#rules}

A callback is a nested EVM run with every rule of re-entry:

* the bridge allowlist and the circuit breaker apply;
* the calling account's EVM window must admit the transactions;
* the nesting depth is limited to 4, with one cross-VM frame per contract;
* a nested run cannot self-destruct;
* the callback sees the storage the caller wrote before the bridge call, so a reentrancy lock set before the call holds, and the caller sees what the callback wrote when the call returns, as after any re-entrant call on Ethereum;
* logs of the nested run appear in the transaction receipt.

Write the contract as you would for any external call on Ethereum: update your state first, hold a lock, and do not assume the world is unchanged after the call.

## Payload by target {#payload}

### QoreChain Native target {#payload-native}

`targetContract` is the contract's bech32 address (`qor1...`) as a string. `payload` is the contract's JSON execute message as UTF-8 bytes. Funds attached to the call are covered in [the value attached](#value).

### SVM target {#payload-svm}

`targetContract` is the program as the allowlist lists it (for example the System program `11111111111111111111111111111111`). `payload` is one instruction with its accounts, packed as:

1. the number of accounts, 8 bytes big-endian;
2. for each account, its 32-byte address followed by one flag byte (`1` signer, `2` writable, `3` both);
3. the length of the instruction data, 8 bytes big-endian;
4. the instruction data.

Only the calling contract's own SVM address may be marked as a signer. A payload with bytes after the data is refused. On the testnet (21 December 2026), two malformed payloads sent to the System program (`0x00`, and a count of zero followed by a bad length) were refused with `svm error 15: invalid instruction data`. A successful SVM call through this selector was not run for this page; see [EVM to SVM](/developer-guide/cross-vm-interoperability#evm-to-svm) for the windows an account without code needs and a transaction that succeeded with the older selector.

## Who may be called {#allowlist}

Not every contract can call every contract. The precompile reaches only targets that governance has put on the bridge allowlist. Read it live:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

On 21 December 2026 the testnet list held eight QoreChain Native contracts (`cosmwasm:qor1...`) and the System program (`svm:11111111111111111111111111111111`). A target not on the list is refused. On mainnet the list is empty at the upgrade.

## The value attached {#value}

A plain call carries no funds. On the testnet from v3.3.0, QOR sent with a call to a QoreChain Native target becomes the call's funds, in whole `uqor` only (the `MsgCrossVMCall` message path takes `--funds`; see [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability)). The example below sends none, and no call with value was run for this page.

## The result {#result}

The precompile returns the target's reply as `abi.encode(bytes)`, so the Solidity interface declares `returns (bytes memory)` and the compiler decodes it. For a QoreChain Native target the bytes are the `data` field of the contract's response. The target used below answers with a JSON record, which the contract stored and the script decoded:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender` is the calling contract, shown as its `qor1...` address. A refused or failed call reverts with an `Error(string)` reason, and a revert anywhere in the EVM transaction undoes what the other side did.

## Synchronous and queued calls {#queued}

The precompile path is synchronous and atomic: everything happens in your transaction. A call made with the `MsgCrossVMCall` message and the `async` flag takes a separate path: it is queued and runs in a later block, so it is not atomic and cannot call you back in the same transaction. Its limits: a message payload of at most 65,536 bytes (`max_message_size`) and a timeout of 100 blocks (`queue_timeout_blocks`), after which an unprocessed message is marked timed out. Read both from `GET /qorechain/crossvm/v1/params`. See [Message Lifecycle](/developer-guide/cross-vm-interoperability#message-lifecycle).

## Example contract {#contract}

This contract records a note in a QoreChain Native contract. It sets a lock and updates its state before the call. It compiled with Solidity 0.8.24 (Foundry `forge build`, 21 December 2026) and was deployed and called on the testnet.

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

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

The target is the `qday-receipts` contract on the testnet, whose execute message is `{"record":{"note":"..."}}` (1 to 140 characters). It does not call back into the EVM, so this run shows the call and the result, not a callback itself. A callback needs a target that calls the EVM; none of the allowlisted contracts does, and uploading code is governance-only on the testnet, so a full callback round trip was **not tested** for this page.

## Run it on the testnet {#run}

The EVM lane admits a transaction only from an account that has a registered post-quantum key and an open EVM window. Follow [Registering and Proving Your Post-Quantum Key](/developer-guide/key-registration) and [the EVM window](/developer-guide/evm-development#evm-window) first. For this test the window was opened with `qorechaind tx pqc open-evm-window 7200 30 100qor`. Use a throwaway key with a few QOR; testnet QOR has no value. EVM chain ID `9800`, RPC `https://evm-testnet.qore.host`.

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

With ethers.js, the calldata for the bridge call itself is built from the signature:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### What happened on the testnet (21 December 2026) {#evidence}

| Step | Result |
| --- | --- |
| Deploy | Contract `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, transaction `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, height 12,210,446, gas used 698,768 |
| `record` | Transaction `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, height 12,210,466, status success. `calls()` read 1 and `lastResult()` held the JSON record shown above |
| `eth_estimateGas` for `record` | 1,012,798 gas |
| Old selector with `targetVM` 129 | Refused with `unsupported target VM type 129` |

## Setting the gas limit {#gas}

A cross-VM call runs a second VM inside your transaction, so measure it:

1. Call `eth_estimateGas` (`cast estimate`) with the same arguments.
2. Set the gas limit to the estimate plus a margin. Above, an estimate of 1,012,798 was sent with 1,250,000, about 23% more.
3. Stay at or below the transaction gas cap, **16,777,216** from v3.3.0 (see [Gas limits](/developer-guide/evm-development#gas-limits)).
4. Remember the fee rule: the fee is charged on the larger of the gas used and half of the gas limit you set. The `record` transaction above, with a limit of 1,250,000, reported gas used 625,000, which is exactly half of the limit. A limit that is much too high costs you that half.

## Limits {#limits}

* Mainnet: the precompile is not active at the upgrade; the allowlist is empty. Nothing on this page works on mainnet until governance opens it.
* A target must be on the allowlist; governance decides which.
* A full callback round trip, a call with attached value and a successful SVM call through the callback selector were not run for this page.
* `eth_estimateGas` is a simulation. A call that depends on the next block's state can use more gas when it runs.
