---
slug: /qorex/my-money
title: "My money"
sidebar_label: My money
---

# My money

**My money** is a hub in the QoreX app (iPhone and Android, from **1.2.6**) for planning what you do with your funds: savings goals, a calendar of what unlocks and what is due, payment reminders, splitting an expense, a monthly summary, watched wallets, alerts and help with a payment that does not show up. Open it from **Settings**, or from the **My money** card under your assets on the home screen. The browser and Safari extensions do not have it.

## Innovations {#innovations}

- **Planning that stays on the phone.** Goals, reminders and summaries are kept on your device. No server learns your goals, or when and whom you plan to pay.
- **Goals that never move coins.** A savings goal is a label on a balance you already hold. QoreX warns you before a payment would use money you set aside.
- **Reminders that cannot pay by themselves.** A reminder only fills the send form. You review the payment and confirm it with your biometrics, as for any other send.
- **"Paid" means the chain says so.** A reminder or a split share counts as paid only when QoreX finds the matching payment on chain.
- **Reminders scheduled by the phone itself.** No push server is involved, and an alert never shows an amount or an address on the lock screen.
- **Other wallets without their keys.** You can watch an address and see its balance. QoreX holds no key for it and cannot send from it.
- **Fixed checks for a missing payment.** The help screen asks a few questions, reads the network and gives a plain answer. It is not an AI assistant.

## How to use {#how-to-use}

### Savings goals {#goals}

Create a goal with a name, an asset from your portfolio, a target amount and, if you want, a date. **Set aside** and **Take back** only change the label: the money stays in your account and can still be sent. Progress counts no more than your real balance, and QoreX tells you when the balance holds less than you set aside. When a payment would use money set aside, the Send review names the goals affected. It does not block the payment.

### Money calendar {#calendar}

The next three months, day by day: unstaking that completes, stake locks that end, vesting unlocks, your payment reminders and goal dates. Unstaking with no known completion time is listed as **Date not known yet**. If something could not be read from the network, the calendar says that items may be missing.

### Payment reminders {#reminders}

Set a payment to a `qor1…` address or an @handle: once, every week or every month, at a time you choose. A monthly day that a short month does not have falls on its last day. When a payment is due:

- **Pay now** fills the send form. You review and confirm it yourself.
- **I paid it** marks it paid only when your history shows a matching payment.
- You can also skip one, pause the reminder or delete it. At most three missed payments are offered.

QoreX never pays on its own.

### Split an expense {#split}

Enter what you paid and who shares it, with equal or custom shares, with or without a share of your own. After one biometric prompt, QoreX makes one signed [payment request](/qorex/send-and-receive#payment-requests) link in QOR for each person. A link leaves your phone only when you share it. **Check payments** reads the chain to see who has paid.

### Monthly summary {#summary}

For the account in use: what you received and sent, the fees you paid, staking rewards, what you staked, the number of transactions and the failed ones (a failed transaction still costs its fee). The summary covers **QoreChain only** and reads up to 300 history entries. If the history does not reach the start of a month, the month is marked incomplete.

### Watched wallets {#watched}

Add an address to see its balance with no key imported: a `qor1…` address, a `0x…` address on the EVM networks QoreX includes, a Solana address, or a Cosmos Hub, Osmosis or Celestia address. You see the network's own coin and the tokens QoreX includes. A balance that cannot be read is shown as not available, never as zero.

### Alerts {#alerts}

Turn each kind on or off: funds unlocked, payment reminders and goal dates (a day before). Your phone schedules them itself. An iPhone holds up to 60 of them at a time. On Android an alert can arrive late, and QoreX sets them again after the phone restarts, using the permission to run at start-up. Alerts for incoming QOR are the separate [push notifications](/qorex/send-and-receive#home-extras).

### Help with a payment {#payment-help}

Choose **I sent money and they don't see it** or **I'm waiting for money and don't see it**. Give the transaction hash or pick a recent payment, and the address you were given if you have it. QoreX checks the network and says what it found, for example that the payment went through, went to a different address, failed (with the reason), is not on chain yet or could not be read, with a link to the explorer.

## What it reads from the network {#data}

My money adds no server of its own. The calendar, the summary, split checks and payment help read from the QoreChain endpoints the app already uses. A watched address is sent to the public service of its network to read its balance, as your own addresses are. An @handle in a reminder is looked up in the @handle registry. See [What QoreX sends over the network](/qorex/overview#data-and-privacy).

## How to access and where it is published {#how-to-access}

My money is part of the free QoreX app, version 1.2.6 and later, from the App Store and Google Play. See [Which version is live where](/qorex/overview#versions).

## Limits {#limits}

- App only. The browser and Safari extensions do not have My money.
- A savings goal does not lock or move funds.
- Reminders do not pay anything. If you do not open and confirm a payment, nothing is sent.
- The monthly summary does not include other networks.
- Goals, reminders and watched wallets are kept on the device. Your recovery phrase does not restore them.
- Removing the active wallet or deleting the account clears its reminders from the phone.
