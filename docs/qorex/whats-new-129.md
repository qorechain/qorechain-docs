---
slug: /qorex/whats-new-129
title: QoreX 1.2.9
sidebar_label: What is new in 1.2.9
---

# QoreX 1.2.9 {#whats-new-129}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

These changes are in QoreX app 1.2.9 (iOS and Android), extension 0.4.9 (Chrome and Firefox) and Safari 1.8.6. They go with QoreChain v3.3.0.

## ML-KEM encryption key {#kem}

You can publish one public ML-KEM-1024 encryption key for your account, replace it, or withdraw it. Others use it to send you data that only you can open. It signs nothing and cannot move funds. The key is made from your recovery phrase, so there is no separate backup.

Steps, screens, errors and the derivation rule are on [ML-KEM Key Registry: QoreX 1.2.9](/developer-guide/kem-keys#qorex). The ML-KEM key registry has been live on mainnet since v3.2.5; multisig accounts can hold a KEM key from v3.3.0. Ledger and multisig accounts have no ML-KEM screen in 1.2.9.

## One-time key confirmation {#pop}

The network now asks for a proof of possession when a post-quantum key is registered (see [Key Registration](/developer-guide/key-registration)). New accounts prove it at registration. If your post-quantum key was registered before the network required this, QoreX confirms it for you, once, right before your next transaction, when the network turns the requirement on.

* The review screen shows it as a one-time key confirmation with its fee (0.0825 QOR, fixed 550,000 gas).
* It is a separate small transaction sent first. Then your own transaction goes.
* After that, nothing more is added. Accounts already confirmed, and new accounts, see nothing.
* If the confirmation is sent but not confirmed in time (for example during a network pause), QoreX says so and sends nothing else. The next try checks again.

## Readable authorizations for linked keys {#linked}

When a site asks a linked wallet key (Phantom-style or MetaMask-style, linked to a QoreChain account) to sign a "QoreChain authorization v1" text or its EIP-712 form, QoreX shows what it is: a spend authorization for that account on that network, within the key's limits, with the details from the text. It needs a second tap.

* If the site gave no details (permission only), QoreX adds that the site did not describe what it does.
* If the account is not one of this wallet's accounts, QoreX says so.
* An authorization for another network, or a text that starts like one but is not in the exact form, is refused before any window opens. A bare 32-byte digest is never signed.

Linked wallet keys (abstract accounts) are off on mainnet for now. This window is built in and opening through governance, so it does not apply to mainnet yet. See [Account Abstraction](/developer-guide/account-abstraction).
