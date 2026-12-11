---
slug: /sdk/guides/cross-vm
title: Cross-VM Guide
sidebar_label: Cross-VM
sidebar_position: 4
---

# Cross-VM guide

QoreChain runs **EVM, SVM, and QoreChain Native side by side**, and the `x/crossvm`
module lets a caller on one of them call code on another. Not every direction exists:
see [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what). The SDK
provides a high-level `createCrossVMClient` helper to build, sign, and broadcast
these calls, including packing several into **one transaction**, plus typed read
helpers to track message state. Calls initiated *from inside the EVM* run on-chain via
the **cross-VM bridge precompile** in `@qorechain/evm`.

:::caution What works today
- On **mainnet** no cross-VM call can be made: `MsgCrossVMCall` is switched off by the
  chain's circuit breaker
  (`GET /cosmos/circuit/v1/disable_list` lists `/qorechain.crossvm.v1.MsgCrossVMCall`),
  the EVM bridge precompile is not active (see
  [EVM Precompiles](/developer-guide/evm-precompiles#network-status)), the bridge
  allowlist is empty and the SVM lane is closed (checked 29 November 2026).
- On the **testnet** the message is enabled, the precompile is active with an allowlist
  and the SVM lane is open. A native 20-byte account can call QoreChain Native, EVM and
  SVM. A QoreChain Native contract can call the EVM but **not** the SVM, and SVM
  programs cannot call the other VMs. An SVM call with this message must be the
  account's own message (not sent under an authz grant) and cannot carry funds.
- QoreChain Native upload and instantiate are permissioned (and there are no contracts
  on mainnet; instantiate is open on the testnet).
- The public gateways serve the REST routes that the typed read helpers below call. The
  helpers were not run against them for this page; the typed query client
  (`connectQueryClients(rpc).crossvm`) reads over the consensus RPC.
- Like every Native-path transaction, a cross-VM call must carry the hybrid
  signature: connect the signing client with the account's keypair
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 or later) so the cross-VM client signs
  hybrid (see [Accounts & PQC signing](/sdk/concepts/accounts-pqc#hybrid-signing)).
  Releases before 0.9.0 sign it classically and the public networks refuse it.
:::

## Unified cross-VM calls

`createCrossVMClient` wraps `MsgCrossVMCall` (type URL
`/qorechain.crossvm.v1.MsgCrossVMCall`) so you never hand-build a `{ typeUrl,
value }` or encode a payload yourself. The client's sender is the connected
`TxClient`'s address; `sourceVm` defaults to `"evm"`, or to `"cosmwasm"` when the target is the EVM (SDK
0.15.0; set it yourself on earlier releases for an EVM target).

```ts
import { createClient, createCrossVMClient } from "@qorechain/sdk";

const client = createClient({ network: "testnet", endpoints: { rpc, rest } });
const tx = await client.connectTx(signer, { pqcKeypair }); // hybrid-signed (SDK 0.9.0)
const xvm = createCrossVMClient(tx);

// Call an EVM contract from a native account — the payload is ABI-encoded.
const { messageId, result } = await xvm.call({
  sourceVm: "cosmwasm",
  targetVm: "evm",
  targetContract: "0xToken",
  evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 1n] },
});
```

`VMType` is one of `"evm" | "cosmwasm" | "svm"` (also exported as the `VM_TYPES`
array).

### Per-VM payload encoding

Pick exactly **one** payload shape per call:

| Shape | Encoding |
|---|---|
| `{ payload: Uint8Array \| Hex }` | raw bytes, passed through unchanged |
| `{ evm: { abi, functionName, args } }` | ABI-encoded with viem's `encodeFunctionData` (selector + args) |
| `{ cosmwasm: object }` | `JSON.stringify` then UTF-8 bytes (the QoreChain Native execute-msg convention) |
| `{ svm: { data: Uint8Array \| Hex } }` | raw bytes (an SVM instruction blob) |

For an SVM target, `svm.data` is the encoded instruction itself and the SDK passes it through unchanged. Build it as: the number of accounts (8 bytes, big-endian), then for each account its 32-byte address and one flag byte (1 signer, 2 writable), then the length of the instruction data (8 bytes, big-endian) and the data. See [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

The EVM path lazily imports `viem`, so the optional `viem` peer is only needed
when you actually use an `{ evm: ... }` payload.

### Build-only (offline)

`buildCall` returns the `EncodeObject` without broadcasting — handy for
inspection, batching by hand, or signing elsewhere. (EVM payloads are
ABI-encoded asynchronously, so for those use `call`/`callAtomic`, or pre-encode
and pass `{ payload }`.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## Several calls in one transaction

`callAtomic` packs multiple `MsgCrossVMCall` messages into **one transaction
body** under a single signature. With the default synchronous calls they all land
together or not at all (queued `async` calls are not atomic across blocks). Each call
must be a direction the sender is allowed to make, see
[Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what). The example
calls the EVM and QoreChain Native from a native account:

```ts
const { messageIds, result } = await xvm.callAtomic([
  {
    targetVm: "evm",
    targetContract: "0xToken",
    evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 2n] },
  },
  { targetVm: "cosmwasm", targetContract: "qor1c...", cosmwasm: { ping: {} } },
]);
```

## Reading a message back

`getMessage` reads a cross-VM message by id, preferring the typed query client
and falling back to the `qor_getCrossVMMessage` JSON-RPC method (which the public
mainnet EVM endpoint does not serve). Give it the typed query client, which reads over the
consensus RPC:

```ts
import { connectQueryClients } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const queries = connectQueryClients(rpcClient);
const reader = createCrossVMClient(tx, { query: queries.crossvm });

const msg = await reader.getMessage(messageId);

// Module parameters and the pending queue, over the same typed client:
const params = await queries.crossvm.params();
const pending = await queries.crossvm.pendingMessages();
```

## Reading cross-VM message state

`@qorechain/sdk` exports typed REST wrappers over `x/crossvm`. They call
`/qorechain/crossvm/v1/{message/{id},pending,params}`, which the public gateways
`api.qore.host` and `api-testnet.qore.host` serve. The wrappers were not run against
them for this page; if one fails, use `connectQueryClients` above.

```ts
import {
  createClient,
  getCrossVmMessage,
  getPendingCrossVmMessages,
  getCrossVmParams,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// A single message by id.
const msg = await getCrossVmMessage(client.rest, messageId);

// Pending messages. On a network running v3.2.8 or later the route is paginated
// (at most 100 per page) and `payload_hex` is cut to 1,024 bytes in the list:
// read the full payload with getCrossVmMessage.
const pending = await getPendingCrossVmMessages(client.rest);

// Module parameters.
const params = await getCrossVmParams(client.rest);
```

These return typed shapes: `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse`, and `CrossVmParamsResponse`.

You can also read a message through the `qor_` JSON-RPC namespace, on a node that
serves it:

> **Testnet only on the public endpoints:** on 29 November 2026 the public testnet EVM endpoint served the `qor_` namespace and the public mainnet EVM endpoint returned `-32601` (method not found). See [the `qor_` namespace](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## The EVM bridge precompile

Calls from the EVM execute on-chain through the cross-VM bridge precompile,
exposed in `@qorechain/evm`:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **Not active on mainnet; active on the testnet.** The cross-VM bridge
> precompile is not in mainnet's active list, so a call to `0x…0901` there returns
> empty data and routes nothing. The testnet's list holds it (read 7 November 2026);
> on 7 November 2026 a read-only `eth_call` to it reached a contract on the allowlist and was refused ("is not allowlisted") for any other target. See
> [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).

Where it is active (the testnet today), a Solidity contract (or viem) calls the
precompile at that address to run an allowlisted QoreChain Native contract or SVM
program in the same transaction (see
[EVM to SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). See the [EVM guide](/sdk/guides/evm) for the full precompile list.
