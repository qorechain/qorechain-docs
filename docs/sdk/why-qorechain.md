---
slug: /sdk/why
title: Why QoreChain SDK
sidebar_label: Why QoreChain SDK
sidebar_position: 2
---

# Why QoreChain SDK

The QoreChain SDK gives you everything a modern multi-chain SDK does — typed
messages for every module, typed queries, accounts for three VMs from one
mnemonic, auto-gas, error decoding, subscriptions, wallets, and a React kit.

But five capabilities are **only possible on QoreChain**, because they are built
on protocol features no other Layer 1 has: on-chain AI, three co-resident VMs
with a native bridge, mandatory post-quantum cryptography, one 20-byte identity
across all three VM lanes, and PQC-safe delegated spending for external wallet
keys. These are the reasons to build here.

---

## 1. AI pre-flight risk scoring

**Scan a transaction with on-chain AI before you broadcast it** (requires the AI
precompiles to be active on the target network, which they are not on the public
networks yet).

QoreChain builds AI risk analysis into EVM precompiles. The SDK calls them for
you and returns gas plus a risk/anomaly verdict in a single call, so a wallet or
dApp can warn (or block) *before* signing. The AI precompiles are **not active
yet** on mainnet or testnet (see
[EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status)).

```ts
import { createEvmClient, simulateWithRiskScore } from "@qorechain/evm";

const { publicClient } = await createEvmClient({ endpoints: { evmRpc } });

const preflight = await simulateWithRiskScore(publicClient, {
  from: account.address,
  to: contractAddress,
  data: calldata,
  value: 0n,
});

console.log(preflight.gas);            // estimated gas
console.log(preflight.risk.level);     // on-chain risk level
console.log(preflight.anomaly.flagged);// anomalous pattern?
if (!preflight.safe) {
  // advisory verdict — set your own policy
  console.warn("Transaction flagged by on-chain AI risk scoring");
}
```

**Why it's different:** the scoring is designed to run *inside the chain* as a
deterministic precompile (`aiRiskScore` at `0x…0B01`, `aiAnomalyCheck` at
`0x…0B02`), not as an off-chain service. Until those precompiles are activated, the
helpers above throw on the public networks (`returned no data ("0x")`; the testnet's
active precompiles do not include these two). See
[AI pre-flight](/sdk/guides/ai-preflight).

---

## 2. Cross-VM calls from one SDK interface

**Build calls from one VM into another, and batch several into one transaction.**

QoreChain runs QoreChain Native, EVM, and SVM contracts on the same chain with a native
cross-VM bridge. The SDK exposes one interface for `MsgCrossVMCall` and can pack
several such calls into a single transaction signed once. Not every direction exists:
on the testnet the allowed ones are listed in
[Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what), and on
mainnet no cross-VM call can be made.

```ts
import { connectQueryClients, createCrossVMClient } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const crossVM = createCrossVMClient(tx, { query: connectQueryClients(rpcClient).crossvm });

// Call an EVM contract from a native account (payload ABI-encoded for you).
await crossVM.call({
  targetVm: "evm",
  targetContract: "0xToken…",
  evm: { abi, functionName: "transfer", args: [recipient, amount] },
});

// One signature, two calls, one transaction (testnet, from a native 20-byte account).
await crossVM.callAtomic([
  { targetVm: "evm", targetContract: "0x…", evm: { abi, functionName: "approve", args } },
  { targetVm: "cosmwasm", targetContract: "qor1…", cosmwasm: { swap: {} } },
]);
```

**Why it's different:** QoreChain runs three co-resident VMs with a native bridge
module (`crossvm`, plus the `CrossVMBridge` precompile, which is not active on mainnet
and is active on the testnet with an allowlist), so one SDK interface covers the
bridge. Today the reach of a call depends on the network, the caller and the target:
on mainnet `MsgCrossVMCall` is switched off, the SVM lane is closed and the precompile
is not active; on the testnet follow [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).
QoreChain Native upload and instantiate are permissioned (instantiate is open on the
testnet). See [Cross-VM calls](/sdk/guides/cross-vm).

---

## 3. Hybrid signing by default

**Register a signer's ML-DSA-87 key in one call.**

QoreChain enforces hybrid post-quantum signatures (ML-DSA-87 + classical) at the
protocol level. The SDK makes adopting them a one-liner: check, register, and
migrate to hybrid signing — with a React badge that shows whether an address has a registered key.

```ts
import { ensurePqcRegistered, migrateToHybrid } from "@qorechain/sdk";

// Registers the signer's ML-DSA-87 key on-chain unless the chain already has it:
// it reads the status over REST first and never registers blind.
const rest = "https://api.qore.host";
const { alreadyRegistered, txHash } = await ensurePqcRegistered(tx, { pqcKeypair, rest });

// Switch the signing path to hybrid (classical + post-quantum).
const hybrid = await migrateToHybrid(tx, { pqcKeypair, rest });
await hybrid.signAndBroadcastHybrid({
  registry, signer, messages, fee, chainId, accountNumber, sequence,
  rest: "https://api.qore.host", // resolves the v1/v2 PQC sign-bytes form
  transport,
});
```

```tsx
import { PqcStatusBadge } from "@qorechain/react";

// Shows a status badge when the address has a registered PQC key
// (read over REST, so it works on the public endpoints from `@qorechain/react` 0.9.0 and later).
<PqcStatusBadge address={account.address} />
```

**Why it matters:** post-quantum cryptography is native and mandatory on
QoreChain's Native path, not an experiment, and the SDK reduces adopting it to a
register call plus a hybrid send path. Registration is explicit: there is no
auto-registration on the first transaction. See
[Hybrid signing](/sdk/guides/quantum-safe).

---

## 4. Unified eth-native accounts — one key, three addresses, one balance

**One `eth_secp256k1` key is one 20-byte identity on all three lanes.** (SDK
0.6.0, chain v3.1.83.) The SVM transaction lane is closed on mainnet and open on the
testnet, and the EVM lane needs an
[authorization window](/sdk/guides/evm#evm-window); the shared balance and
address mapping hold regardless.

```ts
import { deriveUnifiedAccount } from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);
account.cosmos; // "qor1…"  bech32 — Native lane
account.evm;    // "0x…"    EIP-55 — EVM lane
account.svm;    // base58   — SVM lane (same 20 bytes + 12 zero bytes)
// A deposit to ANY of the three lands in ONE balance,
// and the same key signs on the Native (signHybridEth) and EVM lanes.
```

**Why it's unique:** on multi-VM setups elsewhere, each runtime has its own
account space and funds get stranded per-lane. QoreChain renders one 20-byte
identity three ways with one shared balance — a wallet never "has funds on one
lane but not another". An external wallet such as Phantom can be linked to that identity as a
limited authenticator ([Authenticators](/sdk/guides/authenticators)). See
[Unified accounts](/sdk/concepts/accounts-pqc#unified-accounts).

---

## 5. Authenticator lanes — delegated spending without giving up PQC

**A linked Phantom or MetaMask key spends from the canonical PQC-required
account, under limits, via a relayer.** (SDK 0.7.0, chain v3.1.85.)

:::caution Not available on mainnet yet
The `abstractaccount` module is switched off on `qorechain-vladi`
(`GET /qorechain/abstractaccount/v1/config` returns `"enabled": false`), and from
chain v3.2.0 that flag is enforced on every path, so on mainnet a key cannot be
linked and the lanes below cannot be used. The module is enabled on the
`qorechain-diana` testnet (checked 27 October 2026). See the
[Authenticators guide](/sdk/guides/authenticators).
:::

```ts
import { buildPhantomExecuteCosmos } from "@qorechain/sdk";

// The Phantom key signs a domain-separated digest; a relayer pays fees and
// broadcasts. The external key NEVER produces an ML-DSA co-signature.
const msg = await buildPhantomExecuteCosmos({
  wallet: window.solana,
  relayer: relayerAddress,
  chainId: "qorechain-vladi",
  account: canonicalAccount, // the PQC-required owner
  to: recipient,
  amount: "100uqor",
  nonce, // per-authenticator sequence
});
```

**Why it matters:** once the module is enabled, every spend by a linked key is bounded by an on-chain permission taxonomy,
`SpendingRule` limits, and an expiry — least-privilege and revocable — while
the account itself stays post-quantum protected. See
[Authenticators & delegated spending](/sdk/guides/authenticators).

---

## Everything else, too

Beyond the five differentiators, the SDK covers the full chain surface across
**TypeScript, Python, Go, Rust, and Java**: typed composers for every module
(including sidechains/paychains via `multilayer` and rollups via `rdk`), typed
queries, the tx lifecycle, subscriptions, browser wallets, and the
[`@qorechain/react`](/sdk/guides/react) hooks kit.

Ready to build? Start with the [Quickstart](/sdk/quickstart).
