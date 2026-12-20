---
slug: /developer-guide/linked-key-signing
title: "Linked Keys: Readable Authorization and EIP-712"
sidebar_label: Linked Key Signing
---

# Linked Keys: Readable Authorization and EIP-712

A **linked key** is a wallet key (for example MetaMask or Phantom) that the owner of a QoreChain account has linked to that account, so the key can spend from it within a permission set, an expiry and a spending rule. See [Account Abstraction](/developer-guide/account-abstraction) for the module itself.

From **v3.3.0**, a MetaMask-style linked key (a 20-byte Ethereum address) no longer signs an opaque 32-byte digest. It signs a **readable text** that says what is being authorised, or the same fields as **EIP-712 typed data**. A bare digest is refused with codespace `abstractaccount`, code `11`.

:::danger Abstract accounts are off on mainnet
Checked 20 December 2026: `GET https://api.qore.host/qorechain/abstractaccount/v1/config` returns `enabled: false` on the `qorechain-vladi` mainnet, and the v3.3.0 upgrade does not change that. Only a governance decision can switch the module on. On the `qorechain-diana` testnet the same route returns `enabled: true`, and the testnet has run v3.3.0 for weeks. Everything below can be tried on the testnet today; on mainnet it applies only once governance enables the module.
:::

## Why it changed

A browser wallet shows a 32-byte digest as a hex string. A malicious site could ask a user to sign one and then spend from the linked account up to the key's spending rule. Signing readable text puts the action, the recipient, the amount and the nonce in front of the user.

## What is live where

| Item | Testnet `qorechain-diana` (v3.3.0) | Mainnet `qorechain-vladi` |
| --- | --- | --- |
| Abstract accounts | on (`enabled: true`) | off (`enabled: false`), by governance only |
| Protocol feature `aa-eth-sign-typed` (20-byte Ethereum address keys sign readable text or EIP-712) | enabled | switched on by the v3.3.0 upgrade (not listed yet before the upgrade) |
| Protocol feature `aa-ed25519-sign-readable` (Phantom, ed25519) | listed, **staged, not enabled** | not live |
| 33-byte secp256k1 key | signs the digest | signs the digest |

Read the switches yourself:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

On 20 December 2026 the testnet answered `aa-eth-sign-typed`: `enabled: true, staged: false`, and `aa-ed25519-sign-readable`: `enabled: false, staged: true`. The mainnet list did not yet contain `aa-eth-sign-typed`, which is the state before the upgrade.

## Which form does a key sign?

| Linked key | Form |
| --- | --- |
| 20-byte Ethereum address (MetaMask) | readable text with `personal_sign`, or EIP-712 typed data with `eth_signTypedData_v4`; never the bare digest |
| ed25519 (Phantom) | the bare digest today. The readable text for ed25519 (`signMessage` over the UTF-8 text) is built into v3.3.0 but its switch is staged, so it is not live. |
| 33-byte secp256k1 | the bare digest |

The key-link message ("QoreChain authenticator link v1", see [Account Abstraction](/developer-guide/account-abstraction#link-text)) was already readable and does not change.

## Ask the network which form it wants

A wallet or dApp should not guess. `resolveAuthorizationForm` in `@qorechain/sdk` (0.16.1) reads the protocol features and answers `"readable"` or `"digest"` for a key. It throws `ProtocolFeaturesUnavailableError` if the network cannot be asked.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

Output of these three calls on the testnet, 20 December 2026: `readable`, `digest`, `digest`. The wallet builders (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) take a `rest` option and ask for you, or an explicit `authorizationForm: "readable" | "digest"`.

## The readable text

Lines are joined by one `\n`, with no trailing newline, UTF-8:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

The digest is the same one the chain always verified (it binds the chain, account, key, full call data and nonce). The detail lines are what the wallet displays. The chain rebuilds the text from the message and checks the signature over it, so every value must match the message exactly.

| Lane (message) | `action` | Detail lines |
| --- | --- | --- |
| Native (`MsgExecuteCosmos`) | `send` | `to`, `amount` (canonical coins string), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, or `evm deploy` when `to` is empty | `to` (the 0x address, or `none (contract creation)`), `value` as `<QOR> QOR (<wei> wei)`, `data` (`none`, or `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

The MetaMask key signs it with `personal_sign` (EIP-191 over the text), 65-byte signature.

### EIP-712 form

The same fields as typed data for `eth_signTypedData_v4`:

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "name", "type": "string" },
      { "name": "version", "type": "string" }
    ],
    "QoreChainAuthorization": [
      { "name": "action", "type": "string" },
      { "name": "chain", "type": "string" },
      { "name": "account", "type": "string" },
      { "name": "details", "type": "string" },
      { "name": "digest", "type": "bytes32" }
    ]
  },
  "primaryType": "QoreChainAuthorization",
  "domain": { "name": "QoreChain", "version": "1" },
  "message": {
    "action": "send",
    "chain": "qorechain-diana",
    "account": "qor1...",
    "details": "to: qor1...\namount: 1500000uqor\nnonce: 4",
    "digest": "0x..."
  }
}
```

`details` is the detail lines joined by `\n`. The domain has no `chainId`, so MetaMask signs it on any network it is connected to; the chain id is a message field.

## Worked example: build the text for a send

This script builds the text for a `MsgExecuteCosmos` send. It needs no signing and no funds. It uses `authorizationText` and the view helpers from `@qorechain/sdk` 0.16.1.

```ts
import { authorizationText, cosmosAuthorizationView, cosmosAuthSignBytes } from "@qorechain/sdk";

const chainId = "qorechain-diana";
const account = "qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"; // the account the key is linked to
const pubkey = new Uint8Array(20).fill(0xab);                   // the linked 20-byte address
const to = "qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q";

const digest = cosmosAuthSignBytes({ chainId, account, pubkey, to, amount: "1500000uqor", nonce: 4 });
const view = cosmosAuthorizationView({ to, amount: "1500000uqor", nonce: 4 });
console.log(authorizationText({ view, chainId, account, digest }));
```

Real output (run on 20 December 2026), which is exactly what MetaMask shows the user:

```text
QoreChain authorization v1
action: send
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q
amount: 1500000uqor
nonce: 4
digest: 0x175676412947958b4b4a1cdd8a31e7285a0f115a31021053e36673b627b5f68d
```

For an EVM send of 1.5 QOR (`evmAuthorizationView` with `evmAuthSignBytesV2`, gas limit 100000, nonce 0, no call data) the text is:

```text
QoreChain authorization v1
action: evm call
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: 0x00000000000000000000000000000000000000c1
value: 1.5 QOR (1500000000000000000 wei)
data: none
gas limit: 100000
nonce: 0
digest: 0x07ad48e0435ed93d50de5598df10adcdf5490a3ec25d577599587edfd1f019f7
```

## Signing and sending

1. Read the key's sequence: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. Ask the network for the form (`resolveAuthorizationForm`).
3. Build the digest, then the text (or typed data) from the same values, and show it.
4. Sign with the wallet and put the signature in the message. With the SDK, `buildMetaMaskExecuteCosmos` and `buildMetaMaskExecuteEvm` do steps 2 to 4 with `personal_sign`; for EIP-712, sign the typed data yourself and pass the signature to `executeCosmosMsg` or `executeEvmMsg`.
5. A relayer wraps the message in its own hybrid-signed transaction and broadcasts it. See [Account Abstraction](/developer-guide/account-abstraction#execute-messages).

Client support, as reported by the SDK release (not run for this page except the TypeScript helpers above): `@qorechain/sdk` 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) sign the readable form; the other SDKs have text builders and a readable check (Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable`; Go `authenticator.AuthorizationIsReadable`; Rust `authorization::authorization_is_readable`; Java `Authorization.isReadable`).

## Per-key nonce

The `nonce` is the **linked key's authenticator sequence** for the account, kept by the module. It is **not** the account's EVM nonce (`eth_getTransactionCount`) and not the Cosmos account sequence. It starts at 0 and advances with every accepted authorisation, including one that fails after the signature was accepted. Read it from `auth_nonce` before each signature.

## Errors

Codespace `abstractaccount`:

| Code | Meaning | What to do |
| --- | --- | --- |
| `5` | Spending limit exceeded | Wait for the next UTC day, or raise the rule |
| `6` | Authenticator expired | Link the key again |
| `8` | Invalid spending rule | Correct the rule |
| `9` | Module disabled (mainnet) | Linked keys are not available on this network |
| `10` | Permission denied | The key lacks the permission, or the message is a key-management message |
| `11` | Replay binding mismatch | Stale nonce, **or** a signature over the bare digest where the readable form is required. Re-read the nonce, ask `resolveAuthorizationForm`, sign again |
| `21` | Circuit breaker stopped the message | Wait until it is lifted |

A failure after the signature is accepted comes back as code 0 with `success=false` and the event `abstractaccount_execution_failed`. See [Account Abstraction](/developer-guide/account-abstraction#link-execution-result).

## What was tested

Run on the testnet (`qorechain-diana`, v3.3.0) on 20 December 2026 with `@qorechain/sdk` 0.16.1 and a throwaway `ethers` wallet as the MetaMask-style key. The account owner also acted as relayer. The linked key had the permissions `send` and `evm`, a 3-hour expiry, and a spending rule (per-transaction 1,000,000 uqor, daily 5,000,000 uqor, `uqor` only). Each key was linked with `linkAuthenticatorMsgs`.

| Step | Result |
| --- | --- |
| Module config, protocol feature list, `resolveAuthorizationForm`, text builder | as shown above |
| Link the key (rule and authenticator in one owner-signed transaction) | code 0, height 12,210,309, hash `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`, signature over the **bare digest** (nonce 0) | refused during simulation, before any block: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. The error carries the registered text for `abstractaccount` code 11. The key's nonce stayed at 0. |
| `MsgExecuteCosmos`, readable text with `personal_sign` (nonce 0, 1000 uqor) | code 0, `success: true`, height 12,210,312, hash `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`, EIP-712 typed data (nonce 1, 1000 uqor) | code 0, `success: true`, height 12,210,314, hash `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`, readable text (nonce 2, 0.000001 QOR, gas limit 100000) | code 0, `success: true`, 21,000 EVM gas, height 12,210,317, hash `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

The key's nonce read 0, 1, 2 and then 3 after the three accepted executions, and did not move on the refused digest. That confirms it is the per-key sequence and not the EVM nonce.

**Not tested:** the EVM lane with EIP-712 (only the Cosmos lane was run with typed data), a separate relayer account (owner and relayer were the same account), revoking the key (it expires after 3 hours), and the ed25519 readable form, which is not live. The Python, Go, Rust and Java helpers were not run.
