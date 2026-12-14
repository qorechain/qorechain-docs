---
slug: /developer-guide/key-registration
title: Registering and Proving Your Post-Quantum Key
sidebar_label: Key Registration Guide
---

# Registering and Proving Your Post-Quantum Key

Every account that sends Cosmos-lane transactions needs one post-quantum (ML-DSA-87) key registered on chain. This page walks through every starting point: a new account, an account that already has a key, a vesting or multisig account, and a key that no longer matches. For how signing itself works, see [Post-Quantum Signing](/developer-guide/post-quantum-signing).

:::note Which network does what
**Proof of possession** (a signature by the new key, sent with the registration) is **required on the testnet** `qorechain-diana` (v3.3.0) and **optional on mainnet** `qorechain-vladi` (v3.2.10). Send it on both networks: it costs about 46,000 gas and the same command works everywhere.
:::

## Find your case {#find-your-case}

First look at what the chain holds for your address:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| What you see | What to do |
| --- | --- |
| No key registered | [Register your first key](#first-registration) |
| A key, and it is the one your wallet or key file holds | Nothing to register. See [prove it](#prove) if `possession_proven` is `false` |
| A key, but your wallet or tool derives a different one | [The key does not match](#mismatch) |

Registering a second time is never needed. A registration sent for an account that already has a key is refused (`pqc` code 7, or code 234 if it was signed classically). If the registered key is yours, treat that as success and carry on.

## Register your first key {#first-registration}

Before you start, the account needs a spendable QOR balance for the fee. At `--gas 600000` the minimum fee is 60000 uqor (0.06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

This first registration is the only Cosmos-lane transaction that is signed classically. From then on every Cosmos-lane transaction is hybrid-signed (`qorechaind tx pqc cosign`, or a wallet or SDK that does it for you).

**Back up the key.** A key made by `gen-key` is random and exists only in its file. If you want a key you can rebuild from your mnemonic, use `recover-key` instead of `gen-key` in step 1 (see [derivation and recovery](/developer-guide/post-quantum-signing#key-derivation)).

QoreX and the SDKs register for you. In the SDKs call `ensurePqcRegistered` (and its equivalents): it does nothing when your key is already registered and attaches the proof when it registers. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## Vesting and other accounts that start without a key {#keyless}

Vesting accounts and other accounts that were funded without ever sending a transaction have no registered key. **Their first transaction must be the key registration.** Anything else is refused with `pqc` code 8 (or code 20 if it carried a post-quantum signature that nothing can verify).

- The fee has to come from **spendable** coins. Coins still locked by a vesting schedule cannot pay fees. If the whole balance is locked, send the account a small amount of QOR first, then register.
- Register before you plan to delegate, unjail, claim or vote. On v3.3.0, `MsgUnjail` also needs a registered key: a jailed validator operator registers first, then unjails with a hybrid signature.

### Multisig accounts {#multisig}

Each member of the multisig first registers **its own** key from its own account, as above. Only then can the post-quantum member set of the multisig be registered. See [chain v3.2.7 multisig](/developer-guide/post-quantum-signing#v327).

## Prove a key registered without a proof (v3.3.0, testnet) {#prove}

Keys registered without a proof keep working. They show `possession_proven: false`. You can prove one without changing it:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

The command refuses to sign if the local key is not the registered one.

## The key does not match {#mismatch}

Your tool derives a key that differs from the registered one, and every hybrid transaction fails (`pqc` code 21, or a mismatch error from an SDK). **Do not register again.** Rotate from the old key to the new one. You need to be able to produce the old key.

| Why the key differs | Old key is | Way forward |
| --- | --- | --- |
| Registered by an old tool that derived from the mnemonic alone | the `bridge` derivation | Rotate with `--old-derivation bridge` (below) |
| Registered from a mnemonic typed with capital letters, extra spaces or full-width characters | derived from the phrase exactly as typed | Use the SDK helpers below; type the phrase the same way it was typed then |
| Registered from a random key file (`gen-key`) | in that file only | Sign with that file. Without it the key cannot be rebuilt |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Always name `--old-derivation` yourself (`bridge` or `adapter`).

**Mnemonic spelling.** The canonical form of a mnemonic is its words in lower case, separated by single spaces. The v3.3.0 `qorechaind` converts what you give it to that form, so it cannot rebuild a key that was derived from another spelling. The SDKs can, from `[SDK VERSIONS]`: `detectPqcDerivation` says which derivation produced the registered key (`canonical`, `raw-spelling`, `legacy` or `unknown`), and `rotatePqcKeyMsgFromRawSpelling` builds the rotation to the canonical key.

:::warning Rotating revokes your delegated permissions (v3.3.0)
When an account rotates its post-quantum key, **every authz grant and fee allowance it gave, and every linked key, is revoked in the same transaction** (testnet since v3.3.0). Note them before you rotate and set them up again afterwards. Rotating is not the same as unbonding: staked coins are not touched.
:::

## Refusals and what to do {#refusals}

| Refusal | What it means | Fix |
| --- | --- | --- |
| `pqc` 8 | No registered key, and the transaction has no post-quantum signature | [Register first](#first-registration) |
| `pqc` 20 | A registered key but no post-quantum signature; or a signature from an account with no key | Sign with `cosign` or a hybrid-capable wallet; if there is no key, register |
| `pqc` 21 | The post-quantum signature did not verify | See [troubleshooting code 21](/developer-guide/post-quantum-signing#code-21); if the key differs, [rotate](#mismatch) |
| `pqc` 231 | The proof of possession is missing or does not verify. A missing proof of possession is refused before it enters a block, so no fee is charged. An invalid proof that reaches a block is refused with `pqc` code 231 and the fee is charged. | Use `register-key-v2 ... --pqc-key <name>` with the same key, on the same chain and from the same account; update an SDK that sends no proof. Do not resend the same transaction |
| `pqc` 7 or 234 | The account already has a key | Nothing to register; if the key differs, [rotate](#mismatch) |
| `pqc` 232 | This account used that key before | Generate a new key; retired keys cannot come back |
| `abstractaccount` 11 | A linked browser-wallet key signed the wrong thing: a stale counter, or a bare digest where the network asks for the readable authorization (testnet, MetaMask keys) | Read the key's current counter and let the wallet builders ask the network (pass `rest`), then sign again |

## Related

- [Post-Quantum Signing](/developer-guide/post-quantum-signing)
- [Transaction Commands](/cli-reference/transaction-commands)
- [SDK Accounts & PQC signing](/sdk/concepts/accounts-pqc)
