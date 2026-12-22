---
slug: /sdk/quickstart
title: Quickstart
sidebar_label: Quickstart
sidebar_position: 3
---

# Quickstart

From zero to a sent transaction. This page uses the TypeScript SDK
(`@qorechain/sdk`); short connect-and-read snippets for Python, Go, and Rust
follow at the end.

## 1. Connect

`createClient()` resolves a network and composes the read clients, a fee helper,
and a lazy signing entrypoint. It targets the public testnet
(`qorechain-diana`) by default, on the public endpoints (this changed in SDK
0.12.0: earlier releases defaulted to **localhost** and needed `endpoints`). Pass
`endpoints` to use your own node, or select `localnet` for a node on your machine.
The public endpoints are listed in the
[network reference](/sdk/reference/network#public-endpoints).

```ts
import { createClient } from "@qorechain/sdk";

// Testnet (chain id "qorechain-diana"), public testnet endpoints (SDK 0.12.0+).
const client = createClient();

// A node on this machine (chain id "qorechain-devnet", localhost ports).
const local = createClient({ network: "localnet" });

// Your own node: override any endpoint, the rest keep the preset's values.
const remote = createClient({
  endpoints: {
    rest: "https://lcd.my-node.example",   // Native REST (LCD)
    rpc: "https://rpc.my-node.example",    // consensus RPC (for signing)
  },
});
```

Mainnet (chain id `qorechain-vladi`) is live. Select it; the preset carries the
public mainnet endpoints. The call below spells them out, which an SDK before
0.12.0 needs:

```ts
const main = createClient({
  network: "mainnet",
  endpoints: {
    rest: "https://api.qore.host",
    rpc: "https://rpc.qore.host",
    evmRpc: "https://evm.qore.host",
  },
});
```

## 2. Derive an account

A single mnemonic derives native (`qor1…`), EVM (`0x…`), and SVM (base58)
accounts via independent derivation paths.

```ts
import {
  generateMnemonic,
  deriveNativeAccount,
} from "@qorechain/sdk";

const mnemonic = generateMnemonic(); // 12 words (pass 256 for 24 words)

const native = await deriveNativeAccount(mnemonic);
console.log(native.address); // "qor1..."  (Native secp256k1, coin type 118)
```

Since 0.6.0 you can instead derive a **unified eth-native account** — one
`eth_secp256k1` key rendered as all three addresses (`qor1…`, `0x…`, SVM
base58) with one shared balance:

```ts
import { deriveUnifiedAccount } from "@qorechain/sdk";

const unified = await deriveUnifiedAccount(mnemonic);
console.log(unified.cosmos); // "qor1..."
console.log(unified.evm);    // "0x..."
console.log(unified.svm);    // base58 (same 20 bytes + 12 zero bytes)
```

See [Accounts & PQC signing](/sdk/concepts/accounts-pqc) for EVM/SVM derivation,
unified accounts, and the full derivation table.

## 3. Read a balance

```ts
// Native bank balances over REST.
const balances = await client.rest.getAllBalances(native.address);

// Any REST route works through the typed escape hatch, for example the burn
// statistics.
const burn = await client.rest.getBurnStats();
```

`client.qor` (the typed `qor_` JSON-RPC calls) does not work on the public mainnet
EVM endpoint, which returns `-32601` (method not found); on 29 November 2026 the
public testnet endpoint served the namespace. Read through REST for anything that has
to work on both networks. See
[the `qor_` namespace](/api-reference/json-rpc-qor_-namespace).

## 4. Send a QOR transfer {#send-qor}

On mainnet and testnet every Native-path transaction must carry the **hybrid**
(classical secp256k1 plus ML-DSA-87) signature, and the account's ML-DSA-87 key
must be **registered on-chain first**. Registration is explicit: there is no
auto-registration on the first transaction. A transaction signed classically only
is refused by the live networks, so give the transaction client the account's
ML-DSA-87 keypair and it signs every transaction hybrid. The two steps below need
**SDK 0.9.0 or later** (0.16.2 is current) and a funded account:

```bash
npm i @qorechain/sdk
```

### 4a. Register your post-quantum key (once)

The account pays the fee: the 2,592-byte key needs a gas limit of about 600,000.
`ensurePqcRegistered` reads the key status over REST first (`rest`), so it skips the
transaction when the key is already registered, and it throws
`PqcKeyMismatchError` without sending anything when the account holds a *different*
key (a second registration is refused **after the fee is taken**). Registration is
the one classical-signed transaction the chain accepts from an account without a
key, so the hybrid client sends it classically by itself. Once the network has
applied v3.2.3 (both networks have), the helper also attaches the proof of
possession (required for every new registration on both networks from v3.3.0; optional before). The chain refuses weak, degenerate or reused keys; a key from
`derivePqcCanonical` is fine.

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  ensurePqcRegistered,
} from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
const RPC = "https://rpc-testnet.qore.host";

const client = createClient({ endpoints: { rest: REST, rpc: RPC } });

const account = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");

// The address-bound ML-DSA-87 key, recoverable from { address, mnemonic }.
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);

// With the keypair, every transaction this client sends is signed hybrid.
const tx = await client.connectTx(signer, { pqcKeypair });

const res = await ensurePqcRegistered(tx, {
  pqcKeypair,
  rest: client.network.endpoints.rest, // reads the status first; never registers blind
  fee: { amount: [{ denom: "uqor", amount: "60000" }], gas: "600000" },
});
console.log(res.alreadyRegistered ? "already registered" : res.txHash);
```

### 4b. Send with a hybrid signature

`tx.bankSend` now signs hybrid. The fee defaults to `"auto"`: the client simulates
the hybrid transaction itself. On a network that has applied v3.2.5 (both have), SDK
0.12.0 sets the gas limit to `ceil(simulated x 1.02) + 2000`, because the simulation
already charges the post-quantum verification: a hybrid bank send asks for about
171,600 gas. On older networks, and with SDK 0.10.0 or earlier, the client adds the
gas of the post-quantum verification itself (about 289,000 for the same send). The network's minimum gas price is 0.1 uqor per
unit of gas (the client prices at 0.15). Use `toBase("1.5")` to convert QOR to base
`uqor`.

```ts
import { toBase } from "@qorechain/sdk";

const result = await tx.bankSend("qor1recipientaddress...", [
  { denom: "uqor", amount: toBase("1.5") },
]);
console.log(result.transactionHash);
```

`toBase("1.5")` returns `"1500000"` (QOR has 10^6 base `uqor` units). To send any
other message the same way, pass it to `tx.signAndBroadcast([message], "auto")`.
For explicit control over the fee, account number and sequence, use
`signAndBroadcastHybrid` (see
[Accounts & PQC signing](/sdk/concepts/accounts-pqc#hybrid-signing)).

:::info Unified accounts
For a unified eth-native account (`deriveUnifiedAccount`), use
`EthNativeSigner` instead; the registration and send samples are in
[Accounts & PQC signing](/sdk/concepts/accounts-pqc#hybrid-signing).
:::

:::note Without a keypair the client signs classically
`client.connectTx(signer)` without `pqcKeypair` signs classically only. The public
networks accept that for the key registration alone (an account with no key yet);
against a node that does not require the hybrid extension (a local dev node) it
also sends ordinary transfers. SDK versions before 0.9.0 have no hybrid
`TxClient`: send through `signAndBroadcastHybrid` (see
[Versions before 0.9.0](/sdk/install#before-090)).
:::

## Other languages: connect & read

These mirror the same network presets and read surface. They use the public
testnet endpoints; for mainnet pass `"mainnet"` and the mainnet URLs.

### Python

```python
from qorsdk import create_client

client = create_client(
    network="testnet",
    endpoints={
        "rest": "https://api-testnet.qore.host",
        "rpc": "https://rpc-testnet.qore.host",
        "evm_rpc": "https://evm-testnet.qore.host",
    },
)
print(client.network.chain_id)  # "qorechain-diana"

balances = client.rest.get_all_balances("qor1...")
burn = client.rest.get_burn_stats()
client.close()
```

### Go

```go
import (
    "fmt"

    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/client"
)

c, err := client.CreateClient(client.Options{
    Network: "testnet",
    Endpoints: client.EndpointOverrides{
        REST:   "https://api-testnet.qore.host",
        RPC:    "https://rpc-testnet.qore.host",
        EVMRPC: "https://evm-testnet.qore.host",
    },
})
if err != nil {
    panic(err)
}
fmt.Println(c.Network.ChainID) // qorechain-diana

balances, err := c.REST.GetAllBalances("qor1...")
burn, err := c.REST.GetBurnStats()
```

### Rust

```rust
use qorechain::ClientBuilder;

#[tokio::main]
async fn main() -> qorechain::Result<()> {
    let client = ClientBuilder::new()
        .network("testnet")
        .rest("https://api-testnet.qore.host")
        .rpc("https://rpc-testnet.qore.host")
        .evm_rpc("https://evm-testnet.qore.host")
        .build()?;
    let balances = client.rest.get_all_balances("qor1...").await?;
    let burn = client.rest.get_burn_stats().await?;
    let _ = (balances, burn);
    Ok(())
}
```

## Next

- [Guides](/sdk/guides/evm) — work with each VM (EVM, SVM, QoreChain Native, cross-VM).
- [Accounts & PQC signing](/sdk/concepts/accounts-pqc) — HD derivation, unified
  eth-native accounts, and post-quantum signing.
- [Authenticators & delegated spending](/sdk/guides/authenticators) — let a
  linked Phantom/MetaMask key spend via a relayer.
- [Network & endpoints reference](/sdk/reference/network).
- [Examples](/sdk/examples) — runnable snippets for each flow above.
