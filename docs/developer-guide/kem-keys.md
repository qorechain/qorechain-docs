---
slug: /developer-guide/kem-keys
title: ML-KEM Key Registry
sidebar_label: ML-KEM Key Registry
---

# ML-KEM Key Registry {#kem-registry}

The ML-KEM key registry lets an account publish one **public encryption key** on chain. Anyone can read it and encrypt data to the account. Only the holder of the matching secret key can read that data.

The chain stores the public key only. The secret key stays with you.

## What it is for {#purpose}

* Others can encrypt data to your account without a side channel to ask you for a key first.
* Apps built on the [QoreSeal](#qoreseal) package use it to encrypt to an account with ML-KEM-1024.
* The key is **not** a signing key. Your account keeps signing with its ML-DSA-87 key (see [Post-Quantum Signing](/developer-guide/post-quantum-signing)).

## Where it is live {#liveness}

| Part | Mainnet (`qorechain-vladi`) | Testnet (`qorechain-diana`) |
| --- | --- | --- |
| Register, replace, remove one key per account (`pqc-kem-registry`) | Live. The feature was already enabled when read on 21 Dec 2026, before the v3.3.0 upgrade. | Live |
| Multisig accounts holding a key (`pqc-multisig-kem-key`) | Live with the v3.3.0 upgrade (not enabled on mainnet when read on 21 Dec 2026) | Live |

Check both yourself:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

Look for `pqc-kem-registry` and `pqc-multisig-kem-key` with `"enabled":true`.

## How it works {#how}

Each account has at most one published key. Three actions:

| Action | Message | Effect |
| --- | --- | --- |
| Publish | `MsgRegisterKEMKey` | Stores the key. |
| Replace | `MsgRegisterKEMKey` again | Replaces the published key. The response has `replaced: true`. |
| Withdraw | `MsgRemoveKEMKey` | Removes the key, so new senders cannot find it. |

Withdrawing does not make data that was already encrypted to the key unreadable to you. Whoever holds the secret key can still read it.

Both messages need the account's **hybrid signature** (classical secp256k1 plus ML-DSA-87). The account must already hold a registered post-quantum signature key (see [Key Registration](/developer-guide/key-registration)). A keyless account cannot publish a KEM key.

## Message fields {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| Field | Type | Meaning |
| --- | --- | --- |
| `sender` | string | The account address (bech32). |
| `algorithm_id` | uint32 | The key-encapsulation algorithm. ML-KEM-1024 is `2`. |
| `public_key` | bytes | The encapsulation key exactly as FIPS 203 encodes it. 1,568 bytes for ML-KEM-1024. |

The response has one field, `replaced` (bool): whether an earlier key was replaced.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| Field | Type | Meaning |
| --- | --- | --- |
| `sender` | string | The account address (bech32). |

## Key size and checks {#validation}

An ML-KEM-1024 public key is **1,568 bytes**. The chain refuses a key of the wrong size, an empty key, and weak keys. A signature algorithm id is refused as well: signature keys go through `register-key-v2`.

## Using the CLI {#cli}

The commands below are from `qorechaind tx pqc --help` and each command's own help. The register and remove flows below were checked up to the unsigned transaction (see [What was tested](#tested)).

1. Generate a key pair. The secret key is written to `<home>/pqc/<name>.mlkem1024` (mode 0600) and the public key next to it as `<name>.mlkem1024.pub`. The command prints the public key as hex and refuses to overwrite an existing key.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   Back up the secret key. Losing it means losing access to everything encrypted to the published key.

2. Build the registration as an unsigned transaction, then add the hybrid signature with `cosign` and broadcast it. `--pqc-key` is the name of your ML-DSA-87 key made with `tx pqc gen-key`.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key` also accepts the public key as a hex argument instead of `--kem-key`. The flag `--algorithm` defaults to `mlkem1024`.

3. Read it back (any address, no signature needed):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. To replace the key, generate a new pair under a new name and run step 2 again.

5. To withdraw it:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

Sending a plain (classical-only) signed transaction does not work: both messages need the hybrid signature, and they are not part of the registration-only set a keyless account may send.

## Reading a key (query) {#query}

The same answer is available four ways. The address is bech32 (`qor1...`) or `0x` hex.

| Interface | Request |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (EVM endpoint) | `qor_getKEMKey` with the address as the one parameter |

REST on the testnet, for an address that has published nothing:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

When a key exists the answer is `found: true` and a `key` object with `address`, `algorithm_id`, `algorithm_name`, `public_key` (base64 in REST) and `registered_height` (the height of the registration that published the current key; a replacement resets it). A malformed address returns HTTP 400.

The JSON-RPC method answers on the EVM endpoint with the key as `0x` hex:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## Multisig accounts {#multisig}

A post-quantum multisig account can hold one KEM key too. The protocol feature is `pqc-multisig-kem-key`. The same two messages are used, signed by the multisig's own k-of-n signature: at least k members on the classical layer and at least k on the post-quantum layer, the same members on both. One member alone cannot publish, replace or withdraw the key. The multisig must first have its post-quantum member set registered with `tx pqc multisig-register`.

The CLI steps are the multisig flow of `qorechaind tx pqc`:

1. Build the message from the multisig: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. Each post-quantum member runs `multisig-sign`, and the signatures are joined with `multisig-combine`.
3. The classical members each run `multisig-classical-sign`, and `multisig-assemble` broadcasts the result.

These commands exist in the CLI help. This sequence for a KEM message was **not run** on the testnet (see [What was tested](#tested)).

Trust model: the chain records which key the threshold published. It cannot split decryption. ML-KEM has one secret key, and whoever holds it reads everything encrypted to the multisig. The members decide how that secret is held (one custodian, shares, or a threshold service). Senders should treat data encrypted to a multisig as readable by whoever holds that secret. When custody changes, the threshold publishes a new key. Data encrypted to the old key stays readable to its holder.

## Gas and fees {#gas}

Both messages are ordinary transactions. The CLI default gas limit is 200,000 and fees follow the normal gas price rules (see [Chain Parameters](/appendix/chain-parameters)). Gas used on the testnet on 21 Dec 2026, with a hybrid signature: register 247,040, replace 253,670, remove 168,208 (these include the signature check). Use `--gas auto` or `--dry-run` to estimate for your account.

## Errors {#errors}

Codespace `pqc`. These are the codes a KEM message can return, from the module's error registrations. Codes 252 and 253 were seen on the testnet as refusals at simulation (see [What was tested](#tested)); the others were not triggered.

| Code | Message | When |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | The `pqc-kem-registry` feature is off. |
| 251 | invalid KEM public key | Wrong size, empty, or a weak key. |
| 252 | no KEM key published for this account | `MsgRemoveKEMKey` with nothing published. |
| 253 | this KEM key is already published for this account | Publishing the same key again. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | The sender has no signature key (or is a multisig before `pqc-multisig-kem-key`). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | A multisig's KEM message is not signed by k members on both layers. |

A message is also refused inside an authz grant: only the account itself maintains its key.

## From TypeScript {#sdk}

With `@qorechain/sdk` 0.16.1 (the account's key must already be registered, for example with `ensurePqcRegistered`):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` defaults to ML-KEM-1024 and checks the key before sending. The other SDK languages have the same messages and a read helper (Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). For a multisig, use the same message with `sender` set to the multisig account, signed through the multi-signer hybrid path.

## For dApps: find a key and encrypt to it {#dapps}

1. Read the recipient's key with the REST route or `qor_getKEMKey`. If `found` is false, the recipient has not published one.
2. Decode `public_key` (base64 in REST, `0x` hex in JSON-RPC) to bytes. Check the length is 1,568.
3. Encapsulate to it, then use the 32-byte shared secret as the key of your symmetric cipher. Send the ciphertext (1,568 bytes) with your message.
4. The recipient decapsulates with the secret key and gets the same shared secret.

A local example with `@qorechain/pqc` 0.2.5, run on 21 Dec 2026:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

The shared secret is a key, not a message. Do not send it, and derive a cipher key from it with a proper key derivation.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal` (version 0.2.1 on npm when checked) does this for you: ML-KEM-1024 with an X25519 hybrid mode, multi-recipient envelopes, and helpers to read the registry (`@qorechain/qoreseal/network`). A local seal and open round trip, run on 21 Dec 2026:

```js
import { generateSealKeys, open, recipientOf, seal } from "@qorechain/qoreseal";

const keys = generateSealKeys();
const envelope = seal({
  chainId: "qorechain-diana",
  purpose: "chat",
  recipients: [recipientOf(keys)],
  plaintext: new TextEncoder().encode("hello"),
});
const out = open({ chainId: "qorechain-diana", purpose: "chat", envelope, keys });
// new TextDecoder().decode(out) === "hello"
```

Only the payload is confidential. Addresses, amounts, timing and sizes stay public. The package states its construction is pending external review before 1.0. Read its README before you rely on it.

## QoreX 1.2.9: ML-KEM key window {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9 (iOS and Android app), 0.4.9 (Chrome and Firefox extension) and 1.8.6 (Safari) can publish, replace and withdraw an ML-KEM-1024 key for your account. The ML-KEM key registry has been live on mainnet since v3.2.5; multisig accounts can hold a KEM key from v3.3.0. See also [What is new in QoreX 1.2.9](/qorex/whats-new-129).

The key is a public encryption key. Others use it to send the account data that only its owner can open. It signs nothing and cannot move funds.

### How QoreX makes the key {#qorex-derivation}

QoreX makes the key from your recovery phrase, so nothing secret is stored anywhere and there is no separate backup. This is the rule QoreX uses:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` is the account's address bytes (the bech32-decoded bytes of the `qor1` address, not the text).
* The BIP-39 seed is the standard seed of the recovery phrase (phrase in canonical form: NFKD, single spaces, lower case), with an empty passphrase.
* `generation` is 0 for the first key and goes up by one on each replace. It is not stored on chain. A reader recomputes generations 0 to 63 and keeps the one that equals the published key.
* The level is ML-KEM-1024 (algorithm id `2`), public key 1,568 bytes.

**Test vector.** The public BIP-39 test phrase (the word `abandon` 23 times, then `art`, empty passphrase) with its first native account, `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (coin type 118, path `m/44'/118'/0'/0/0`), gives:

| Generation | First 16 bytes of `seed64` | First 16 bytes of the public key | SHA-256 of the 1,568-byte public key |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

Never use this phrase for a real account. Reproduced on 21 December 2026 with `@noble/hashes`, `@scure/bip39` and `@noble/post-quantum` (`ml_kem1024.keygen(seed64)`):

```js
import { shake256 } from "@noble/hashes/sha3.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToSeedSync } from "@scure/bip39";
import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { bech32 } from "@scure/base";

const phrase = Array(23).fill("abandon").concat(["art"]).join(" ");
const addr = bech32.fromWords(bech32.decode("qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza").words);
const bip39Seed = mnemonicToSeedSync(phrase, "");

for (const generation of [0, 1]) {
  const gen = new Uint8Array(4);
  new DataView(gen.buffer).setUint32(0, generation, false); // big-endian
  const input = Buffer.concat([
    Buffer.from("qorechain-kem-v1"), Buffer.from([addr.length]), Buffer.from(addr), gen, Buffer.from(bip39Seed),
  ]);
  const seed64 = shake256(input, { dkLen: 64 });
  const { publicKey } = ml_kem1024.keygen(seed64);
  console.log(generation, Buffer.from(sha256(publicKey)).toString("hex"));
}
```

This is the QoreX rule. Other tools may derive keys differently today, so a key made by another tool is not the same key. If you need the same key outside QoreX, use QoreX's recovery flow (restore the same recovery phrase in QoreX) or follow the rule above exactly.

### Publish, replace, withdraw {#qorex-flow}

In the extension, open **Encryption key (ML-KEM)** from the home screen. In the app, open the **Security** screen; the key section shows when the account's post-quantum key is registered. The screen explains the key and reads the network.

1. **Publish.** With no key, the screen says "No encryption key is published for this account." Tap **Publish key**. The button turns into **Tap again to confirm**. The second tap signs and sends. The app also asks for Face ID or your fingerprint.

   ![The extension screen with no key published](/img/qorex/qorex-kem-1-no-key.png)

   ![The same screen after the first tap, showing Tap again to confirm](/img/qorex/qorex-kem-2-confirm.png)

2. **Done.** The screen says "Published. Network fee: X." It then says the key is published, with the block height, and offers **Replace key** and **Withdraw key**. Measured on the testnet, publishing costs about 0.048 QOR.

   ![The extension screen after publishing](/img/qorex/qorex-kem-3-published.png)

3. **Replace.** Publishes the next key (next generation). Same two taps.

4. **Withdraw.** Removes the key from the registry. QoreX says "Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase."

   ![The extension screen after withdrawing](/img/qorex/qorex-kem-4-withdrawn.png)

The screenshots are from the extension on the testnet (the orange banner marks test tokens).

If the account holds an ML-KEM key that this recovery phrase did not make, the extension says: "This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."

If you rotate your post-quantum signature key while an ML-KEM key is still published, QoreX says: "Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."

### Errors {#qorex-errors}

Errors show under the text and nothing is sent. The cases are: no QOR for the fee ("This account has no QOR on this network yet, so it cannot pay the network fee."), the network cannot be reached, or the network refuses the message (shown in plain words).

### Limits in QoreX 1.2.9 {#qorex-limits}

* Ledger and multisig accounts have no ML-KEM screen in 1.2.9.
* Withdrawing does not make data already sent to the old key unreadable: your recovery phrase can still open it.

## Limits {#limits}

* One key per account. A new registration replaces the old one.
* The chain stores the public key only. It cannot recover a lost secret key.
* Withdrawing a key does not protect data already encrypted to it.
* A key is not proof that its owner can decrypt: an account that publishes a key it cannot use only stops itself from receiving.
* Encryption protects the payload only. Who talks to whom, when, and how much stays visible on chain.

## What was tested {#tested}

On 21 Dec 2026, on the testnet `qorechain-diana`, from a funded test account:

* Key pair generation with `gen-kem-key` (public key 1,568 bytes; a second run with the same name refuses to overwrite). The unsigned `register-kem-key` and `remove-kem-key` transactions built with `--generate-only`.
* Signed with the TypeScript SDK (hybrid): register at height 12,210,268 (tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), query returned the key, replace with a second key at height 12,210,270 (tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), query returned the second key, remove at height 12,210,273 (tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* Publishing the same key again, and removing with nothing published, were refused with the messages of codes 253 and 252.
* REST, CLI and `qor_getKEMKey` reads; protocol feature reads on both networks; the local `@qorechain/pqc` and `@qorechain/qoreseal` examples.

Not tested: the CLI `cosign` broadcast path for these messages, the multisig flow, and error codes 250, 251, 254 and 360.
