---
slug: /developer-guide/qcb-bridge
title: "QCB: QoreChain Bridge with Own Light Clients"
sidebar_label: QCB Bridge
---

# QCB: QoreChain Bridge with Own Light Clients {#qcb}

QCB (QoreChain Bridge) moves assets between QoreChain and Ethereum, Base, BNB Chain and Solana. The assets it is built for are ETH, USDC, USDT, WBTC, BNB and SOL. On each of those chains a vault holds the deposited coins, and QoreChain issues a matching bridged token.

:::caution Status
**QCB is built into v3.3.0, opening on mainnet step by step through governance.** On mainnet it is closed at the upgrade: no route is open and no asset is listed until separate governance votes say so. It is **live on the testnet now** as software, but on the testnet too every route is still `pending` with deposits closed (see [Testnet state](#testnet-state)). Do not send coins to any address because someone told you it is a QCB vault. Check the governance page and the official bridge page, never a link from a chat.
:::

## What is different about QCB {#innovations}

- **QoreChain checks the other chain itself.** For the Ethereum route, QoreChain runs its own light client of Ethereum. It does not rely on a third party to say that a deposit happened.
- **A post-quantum committee is mandatory.** Every deposit must also be attested by a committee of bridge validators signing with ML-DSA-87. The minimum number of post-quantum signers is a chain setting, and it grows with the committee size.
- **Two kinds of proof must agree.** A deposit is credited only when the committee attestation and the route's independent proof both exist. If either is missing, the deposit waits. It is never let through.
- **External networks are an extra factor only.** A service such as Wormhole can be added to a route as an additional check. It can never replace the committee or the route's own proof.
- **Trust changes are slow on purpose.** See [Safety](#safety).

## The light clients {#light-clients}

| Route | How QoreChain verifies a deposit |
| --- | --- |
| Ethereum | A sync-committee light client with BLS12-381 signatures. The deposit receipt is proven with SSZ and Merkle proofs against a stored, finalized Ethereum header. |
| Base | Anchored to Ethereum through the OP stack: the deposit is proven against Base's settlement on Ethereum, read through the Ethereum light client. Base deposits are therefore slower than the others. |
| BNB Chain | A light client for BNB Chain's fast finality. |
| Solana | QoreChain's own vault program on Solana, bound by the same post-quantum attestation rules. |

How the Ethereum light client works:

1. QoreChain stores finalized Ethereum headers. Each one is accepted only when it carries enough signatures of Ethereum's sync committee.
2. Anyone may send a header update (`MsgUpdateEthLightClient`). The chain checks the signatures, so the sender is not trusted, and an update that does not move the chain forward is refused.
3. A deposit is proven against a stored header: the vault's deposit event must be inside a finalized block, and the amount, token, recipient and nonce must match what the committee attested.
4. If Ethereum schedules a fork the light client does not know, it stops accepting updates past that fork until a QoreChain release knows it. It waits instead of guessing.

For Base, BNB Chain and Solana this page only describes the design in outline. Read the live route data on the testnet (below) for what is configured.

## Safety {#safety}

- **Per-route limits.** Each asset has limits on a single transfer, per day and in total minted. On mainnet the bridge admin can only lower them; raising them past the governance ceiling takes a vote.
- **Timelocked vaults.** Releases from a vault pass a delay, during which guardians can cancel.
- **Delayed governance for trust changes.** Changes to routes, assets and committees are queued behind a timelock (`172800` seconds on the testnet, read 20 December 2026) and can be inspected while they wait (`qcb-pending-changes`). Bridge-admin changes that only tighten a setting are the exception.
- **Circuit breaker and guardians.** A guardian can stop a route at once. Only governance can reopen it.
- **Inbound first.** Deposits (bridging in) open first. **Outbound transfers and wQOR (QOR on other chains) are switched off on mainnet and open only by a governance vote after an external audit.** The bridge has had internal reviews only. It has not had an external audit.

## How a deposit will work {#deposit-flow}

This is the flow once a route is open. It is not open on mainnet today, and on the testnet no route is open (see below), so none of these steps was run end to end.

1. In a wallet on the source chain, call the route's vault deposit with the token, the amount and a `qor1...` recipient. The official bridge page or wallet builds this call for you.
2. Wait for finality on the source chain. Ethereum takes about 13 to 15 minutes. Base takes longer, because it waits for Base's settlement proof.
3. The committee attests the deposit, the route's own proof arrives, and a short challenge window passes.
4. The recipient receives a bridged token with the denom `qcb/<route>/<SYMBOL>`. In the denom, the route and the symbol are placeholders, for example the route `ethereum` and the symbol `USDC`.

A deposit moves from pending, to attested, to minted. If the recipient cannot receive funds (a module account), the deposit is marked `undeliverable` and governance can redirect it. If QoreChain pauses for an upgrade, a deposit is not lost: it is final on the source chain and is minted after the pause.

Withdrawing is `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]`, signed with the hybrid signature like any native-lane transaction. It is off on mainnet until governance opens it (see above). If the bridge cannot serve a withdrawal, the sender is refunded in full, fee included.

## Reading the bridge {#queries}

Commands (`qorechaind query bridge ...`) and REST routes (base `https://api-testnet.qore.host`; on mainnet the same paths on the mainnet API once QCB is queried there):

| What | CLI | REST |
| --- | --- | --- |
| Parameters | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| Routes | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| Assets of a route | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Ethereum light client | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| Changes waiting for their timelock | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| Withdrawals of a route | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| One deposit or withdrawal | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| Bridge validators | `validators` | `GET /qorechain/bridge/v1/validators` |

The `{id}` of a deposit is a hex string. Parameters such as fees and fee splits exist in the output; this page does not list them.

## Testnet state {#testnet-state}

Read live from `qorechain-diana` on 20 December 2026 (about 22:35 UTC, block 12,210,207, chain version v3.3.0):

- **Routes:** four routes exist (`ethereum`, `base`, `bsc`, `solana`, on the public test networks Sepolia, Base Sepolia, BSC testnet and Solana devnet). All four are `pending`, with `deposits_open` and `withdrawals_open` both `false`. Their committee lists are empty and no vault is set. **No route is open on the testnet.**
- **Assets:** the asset lists of the `ethereum` and `solana` routes are empty.
- **Bridge validators:** three bridge validators are registered for testing, each for all four routes.
- **Withdrawals:** none (the `ethereum` route's list is empty).
- **Pending changes:** none.
- **Ethereum light client:** `bootstrapped: true`, current period 1,445, finalized slot 11,839,296. That slot's time is 22:19 UTC, about 16 minutes before the read. That is the normal distance of a finalized header from Ethereum's head, so the client is level with Ethereum's finalized state.
- **Outbound and wQOR:** the testnet parameters have the outbound and wQOR switches on. They do nothing while every route is `pending` with withdrawals closed. On mainnet both are off.

## Where it is live {#where}

| | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| QCB software | Built into v3.3.0, opening step by step through governance | Live, routes `pending` (20 December 2026) |
| Routes and assets | Closed until governance votes | Four routes configured, none open |
| Outbound and wQOR | Off until governance votes, after an external audit | Switched on in parameters, no route open |

## Limits {#limits}

- No route is open on either network today. Everything under [How a deposit will work](#deposit-flow) is the design, not a tested transfer.
- An external audit has not happened. The bridge has had internal reviews only.
- Bridged tokens are claims on a vault on another chain. Their safety depends on that vault and on the rules above.
- This is not insurance, and the bridge does not protect assets once they have left QoreChain.

See also [Bridging Assets](/user-guide/bridging-assets), [Bridge Architecture](/architecture/bridge-architecture) and [Upgrade to v3.3.0](/developer-guide/upgrade-v330).
