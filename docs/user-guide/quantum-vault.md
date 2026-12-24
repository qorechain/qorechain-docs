---
slug: /user-guide/quantum-vault
title: Quantum Vault
sidebar_label: Quantum Vault
---

# Quantum Vault

The Quantum Vault is a safe for assets on QoreChain. Your account is already protected by a post-quantum hybrid key. A vault adds two things on top of that key: time and separation. Coins in a vault never leave at once. Every withdrawal waits a delay that you chose, during which you (or anyone watching for you) can see it and cancel it. A second, offline key can freeze the vault or sweep everything to a safe address if the account key is lost or stolen.

:::note Where it is live
**Testnet (`qorechain-diana`): live now.** Governance proposal 75 passed on 11 December 2026 and vault creation is open. On 20 December 2026 at 22:34 UTC, `GET /qorechain/qvault/v1/params` on the public testnet API returned `creation_enabled: true`.

**Mainnet (`qorechain-vladi`): built into v3.3.0, opening on mainnet step by step through governance.** Vault creation is closed on mainnet at the upgrade and opens only after a separate governance vote. On 20 December 2026 at 22:34 UTC, before the upgrade, the same route on the mainnet API answered `501 Not Implemented`, because the module was not in the running version yet. Mainnet has run v3.3.0 since 22 December 2026 (height 4,881,500, governance proposal 22) and vault creation is closed there (`creation_enabled` is `false`, read 22 December 2026). Read `creation_enabled` on the params route to see the current state.
:::

---

## What is new about it {#innovations}

* **Two independent post-quantum families.** The owner key is the normal hybrid account key (ML-DSA-87, a lattice scheme, plus secp256k1). The recovery key is SLH-DSA-SHA2-128s (FIPS 205), a hash-based scheme that rests on different mathematics. Breaking one family is not enough to take the coins.
* **Delayed withdrawals that the owner can cancel.** A withdrawal is a request first. It matures after your delay (1 hour to 30 days, 2 days by default) and then pays only the destination fixed in the request.
* **Address book with a shorter delay.** Addresses you list in advance can use a shorter delay (at least 1 hour), with optional daily limits per asset.
* **Instant freeze.** The owner key or the recovery key can freeze the vault at once.
* **Recovery sweep.** The offline recovery key moves everything in one step to a recovery address that was fixed in the policy when the vault was set up.
* **Optional second factor.** A second SLH-DSA key can be required for large withdrawals (above a threshold you set per asset) or for every owner action.
* **A ledger no one else can touch.** Vault coins sit in a module account with one ledger per vault. No other module, no virtual machine lane (EVM, SVM, QoreChain Native), no IBC path, no cross-VM call, no authz grant and no plain transfer can move them. Owner actions only count as top-level messages of a transaction, never when wrapped in another message or called by a contract.
* **Governance cannot move your coins.** Governance can change parameters inside fixed limits, pause new withdrawal requests, and lengthen the delay of pending items by at most 7 days per incident. It has no message that moves, unlocks or redirects a vault's coins, and a pause never stops recovery.

---

## How it works {#how-it-works}

1. **Make the keys.** Your account key is the owner key. Create the recovery key offline with `qorechaind tx qvault slhdsa-keygen`, and write down the backup. Add a second factor key if you want one.
2. **Create the vault.** You choose a tier (Personal, Business or Institutional), the withdrawal delay, an optional address book and daily limits, the second factor mode, and the recovery address. You sign with your hybrid account key.
3. **Deposit.** The owner (or a depositor listed in the policy) deposits coins with a deposit message. A plain transfer to the vault module is refused by the chain.
4. **Request a withdrawal.** You name the asset, amount and destination. The chain records a pending item and returns its `pending_id` and `executable_at`.
5. **Wait.** A pending item matures only when both conditions hold: the real time `executable_at` has passed and the block height `executable_height` has been reached. After a halt of the chain, a minimum number of new blocks must still pass before a request can execute. Plan for the real delay.
6. **Cancel or let it run.** If the request is yours, do nothing. If it is not yours, cancel it or freeze the vault. The owner key or the recovery key can do either.
7. **Execute.** After maturity anyone can send the execute message (a watcher can do it for you). The coins go to the destination fixed in step 4 and nowhere else.

A few rules that matter:

* **Policy changes.** Stricter changes (a longer delay, a smaller address book, lower limits) apply at once, and a longer delay also applies to what is already pending. Looser changes wait the vault's delay, like a withdrawal, and can be cancelled. With a second factor key, every policy change needs its signature.
* **Policy must always set an address-book delay.** The policy field `allowlist_delay_seconds` must be set (between the minimum delay of 3,600 seconds and `delay_seconds`) even when the address book is empty.
* **Unfreeze.** The recovery key unfreezes at once. The owner key unfreezes only after the vault's delay, so a thief with the owner key cannot unfreeze and drain quickly.
* **Owner change.** The recovery key can start a change of owner. It waits at least 7 days, and at least the withdrawal delay plus one day. The current owner can see and stop it.
* **Quantum emergency.** If a break of the classical part of signatures is suspected, guardians set by governance can switch vaults into a post-quantum-only mode. Owner actions then need the second factor signature, and a vault without one acts only through its recovery key. A guardian switch ends by itself after 7 days (a parameter), and governance can end it sooner. The recovery key keeps working throughout.

The commands, policy file format, signing digests and error codes are in the [Quantum Vault CLI guide](/developer-guide/quantum-vault-cli). Transactions are hybrid signed like every other message: see [Post-quantum signing](/developer-guide/post-quantum-signing).

---

## What each attack gets the attacker {#threats}

| Situation | What the attacker can do | What stops them |
|---|---|---|
| Your wallet (owner) key is stolen | Request a withdrawal or a policy change. A withdrawal or a looser policy waits the delay, so coins cannot move at once. | You see the pending item and cancel it, freeze the vault or use the recovery key. Treat a policy change you did not make as seriously as a withdrawal. If you also lose the key, the recovery key sweeps everything to the recovery address. |
| Your recovery key is stolen | Freeze or cancel. Sweep to the recovery address that is fixed in the policy, not to an address the thief picks. Start an owner change. | The sweep destination was fixed in advance. You cancel an owner change with your owner key (with the second factor signature if the vault has one). A second factor key adds a further barrier. |
| The lattice family (ML-DSA) is broken | The owner key could be forged. | An action that needs the second factor (SLH-DSA) still needs it, and the recovery key is hash-based. Delays still apply. |
| The hash-based family (SLH-DSA) is broken | The recovery or second factor signature could be forged. | The owner key is a different family. The destination of a sweep is still fixed in the policy. Delays still apply. |
| A malicious destination in a request | None after the fact: the destination is fixed when the request is made. | The delay lets you read the destination and cancel. An address book with a shorter delay lets you pre-approve your own addresses. |
| You lose the owner key | You cannot act as owner. | The recovery key sweeps to the recovery address, or starts an owner change to a new key. |
| Governance | Change parameters inside fixed limits, pause new requests, lengthen pending delays by at most 7 days per incident. | It has no message that moves, unlocks or redirects coins, and its address is refused on every vault action. A pause never blocks recovery. |
| A compromised dApp or contract | Cannot act for you: owner actions count only as top-level messages, never through authz, a contract, a cross-VM call or another module. | Vault coins cannot be moved by any other module or VM lane. A dApp can still ask you to sign a bad request, so read what you sign. |

This table describes what the protocol does. It is not a guarantee that no loss is possible (see [Limits](#limits)).

---

## Keys and backup {#keys}

| Key | Kind | Where it lives | What it does |
|---|---|---|---|
| Owner key | Your normal QoreChain account (hybrid ML-DSA-87 and secp256k1) | Your wallet | Creates the vault, deposits, requests withdrawals, cancels, freezes, changes policy |
| Recovery key | SLH-DSA-SHA2-128s (FIPS 205), 32 byte public key | Offline: paper, hardware, a second device. Never in a hot wallet. | Sweeps everything at once to the recovery address, cancels, freezes, unfreezes, starts an owner change |
| Second factor key (optional) | SLH-DSA-SHA2-128s, a different key from the recovery key | A second device | Co-signs large withdrawals (or all owner actions) and every policy change |

Advice:

* The recovery key is the one thing to protect most. Generate it offline, write it down, and store the backup away from your wallet.
* Make a second copy of the backup in a different place. If you lose both the owner key and the recovery key, nobody can help you, including us.
* Set the recovery address to a wallet you control that is not the owner account, ideally a cold one.
* Keep the recovery key separate from the key of the recovery address.
* Test the recovery key once right after creating the vault by signing a digest with it, before you put real value in.
* Never paste a recovery key or a mnemonic into a website, a chat or a support ticket.

---

## What a vault holds {#assets}

* **Today the vault holds QOR (`uqor`).** The chain accepts other asset classes in principle (`ibc/`, `qcb/` and `erc20:` denominations), but only those that governance has given a reference price. On 20 December 2026 only `uqor` had one on the testnet, so only `uqor` can be deposited there.
* Whether and when other assets are added is a governance decision, not a promise.

---

## Limits of the module {#module-limits}

* Up to 20 vaults per owner.
* Up to 16 pending items per vault.
* Up to 32 different assets per vault.
* Withdrawal delay: 1 hour to 30 days (2 days by default). Owner change delay: at least 7 days.
* The three tiers (Personal, Business, Institutional) differ in the on-chain parameters that apply to them, for example how many addresses the address book holds (20, 100 and 500 on the testnet on 20 December 2026). The tier names are the ones the CLI takes: `personal`, `business`, `institutional`. Read `GET /qorechain/qvault/v1/params` on the network you use for the current values.

---

## Limits you should know {#limits}

* **Protection ends when coins leave QoreChain.** A vault protects coins while they are in it. Once a withdrawal executes and the coins go elsewhere (another account, another chain, an exchange), the vault no longer protects them.
* **Losing both the owner key and the recovery key loses access.** There is no reset, and no one can restore a vault for you.
* **Internal reviews only.** The vault has had internal reviews. It has not had an external audit yet.
* **Not insurance.** Nothing compensates you for a loss.
* **Not custody.** You hold the keys. QoreChain does not hold or manage your coins for you.
* A delay protects you only if somebody looks. Watch your vault (see the CLI guide) or use a watcher.
* Beta. Parameters, including which assets are accepted, can change through governance.

---

## FAQ {#faq}

**Do I need a vault to be safe?**
No. Every QoreChain account already uses a post-quantum hybrid key. A vault is for coins you want to keep longer, with a delay and a second key.

**Can I make a withdrawal faster?**
Only by changing the policy (which waits the delay if it loosens), or through the address book, whose delay can be as short as 1 hour. You cannot skip the delay.

**Why did my pending item not execute although the time has passed?**
Both the time and a minimum block height must be reached. Check `executable_at` and `executable_height` on the pending item and wait the real delay.

**Why does the vault refuse my policy file?**
A common cause is a missing `allowlist_delay_seconds`. It must be set between 3,600 and `delay_seconds` even with an empty address book. Another is an owner change delay below the withdrawal delay plus one day.

**Who can execute a matured withdrawal?**
Anyone. The coins still go only to the destination fixed in the request.

**Can governance take my coins?**
No. Governance has no message that moves, unlocks or redirects vault coins. It can pause new requests and lengthen pending delays by at most 7 days per incident. A pause never blocks recovery.

**Does a vault protect me if the chain is attacked?**
It protects against the cases in the [threat table](#threats). It does not turn a risk into a certainty. Read [Limits](#limits).

**Where can I try it?**
On the testnet, with test QOR. See the [Quantum Vault CLI guide](/developer-guide/quantum-vault-cli). Delays are real time (one hour at least), so plan a session accordingly.

**Is it live on mainnet?**
It is built into v3.3.0 and opens on mainnet step by step through governance. Creation is closed at the upgrade. Check `creation_enabled` on the mainnet params route.
