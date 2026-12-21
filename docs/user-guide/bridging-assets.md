---
slug: /user-guide/bridging-assets
title: Bridging Assets
sidebar_label: Bridging Assets
sidebar_position: 5
---

# Bridging Assets

Assets can move between QoreChain and other networks in two ways: over **IBC**, for chains of the Cosmos ecosystem, and over **QCB**, the QoreChain Bridge, for Ethereum, Base, BNB Chain and Solana. This page explains where each stands today and how IBC works on the testnet. How QCB works is on its own page: [QCB: QoreChain Bridge with Own Light Clients](/developer-guide/qcb-bridge).

:::caution Not open on mainnet
Mainnet `qorechain-vladi` has **no open IBC channel and no open QCB route**. Both are built into v3.3.0 and open on mainnet step by step through governance. On the testnet `qorechain-diana` there are ten open ICS-20 channels to public test networks and four QCB routes that are still `pending` with deposits closed (checked 20 December 2026). Nothing on this page moves real value.
:::

:::note
The commands below use the **`qorechain-diana`** testnet (EVM chain ID **9800**). Mainnet is **`qorechain-vladi`** (EVM chain ID **9801**); both run v3.3.0. See [Networks](/appendix/networks) for the endpoints.
:::

---

## Connection Overview {#connection-overview}

| Protocol | For | Status |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Chains of the Cosmos ecosystem | Ten test channels on the testnet; none on mainnet |
| **QCB** (QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | Built into v3.3.0; routes `pending` on the testnet, closed on mainnet |

---

## IBC

IBC is part of the design (Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). Mainnet has no IBC channel or client, so there is nothing to transfer over there. The testnet has ten open ICS-20 channels to public test networks: Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora and ixo (checked 11 December 2026).

### IBC additions in v3.2.6 {#ibc-testnet-v326}

Three IBC features arrived with v3.2.6: on the testnet since 27 October 2026, on mainnet since 4 November 2026, where governance proposal 15 enabled them as protocol features (the mainnet list at `/qorechain/pqc/v1/protocol_features` shows `ibc-rate-limit`, `ibc-packet-forward` and `ibc-wasm-light-client` as enabled, and `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` answered `200` with an empty list when checked on 4 November 2026). Enabled does not mean in use: mainnet still has no IBC client or channel, and the settings below are set later by separate governance votes.

* **IBC rate limit.** Governance can set a per-channel quota for IBC transfers (a whole percent of supply per window of hours). It is **not automatic**: an empty set means unlimited. Mainnet has no limits; the testnet limits QOR to 1% of supply per 24 hours on each of its channels. A forwarded packet is charged on both channels and a refund returns the quota. This is separate from the bridge circuit breakers described under [Security Model](#security-model).
* **Packet forwarding.** A transfer arriving over IBC v1 can carry a memo of the form `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` to be sent on to another chain, with refunds to the sender if a hop fails. There are no retries and a hop times out after 10 minutes by default. A token that converts to an ERC-20 on arrival cannot be forwarded.
* **08-wasm light clients.** Storing, migrating and removing a wasm light-client binary are authority-only, and the allowed client types contain only the standard client until governance adds `08-wasm`.

Read the limits with `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` (on 11 December 2026 `{"rate_limits":[]}` on mainnet, and one `uqor` limit per channel on the testnet).

**Which network has what (checked 11 December 2026).**

| | Mainnet `qorechain-vladi` (v3.3.0) | Testnet `qorechain-diana` (v3.3.0) |
|---|---|---|
| ICS-20 transfer (IBC v1) | Built in, but no channel is open | Built in, ten channels open |
| IBC rate limit | Enabled, no limits set (query answers `200`, empty list) | A 1% per 24 hours QOR limit on each channel |
| Packet forwarding | Enabled as a protocol feature; no channel to forward over | Available (IBC v1 only) |
| 08-wasm light clients | Enabled as a protocol feature; checksum list empty, no wasm client until governance allows `08-wasm` | Message set present, no wasm client can be created until governance allows `08-wasm` |

### The test channels on the testnet {#ibc-test-channel}

The testnet has ten open transfer channels, `channel-0` to `channel-9` (port `transfer`, version `ics20-1`). The examples below use `channel-0`, whose counterparty is the Cosmos Hub testnet (chain ID `provider`, channel `channel-600`). Read the current channels and denoms with:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

To send on the test channel, build the transfer, then add the hybrid signature like any other native-lane transaction:

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

These are channels between test networks; the tokens have no value. Delivery of a packet needs a relayer running for the channel. You can run your own with [QORel](/qorel/overview); this manual does not promise a relayer service run by QoreChain, so a transfer can sit pending. Do not use the commands above on mainnet: mainnet has no open channel and the transaction would fail.

---

---

## QCB: where to read about it {#qcb}

QCB verifies the other chain with QoreChain's own light clients and requires a post-quantum attestation committee for every deposit. Inbound deposits open first; outbound transfers and wrapped QOR stay off until after an external audit. The full description, the user flow once a route opens and the safety features are on [QCB: QoreChain Bridge with Own Light Clients](/developer-guide/qcb-bridge). Architecture background: [Bridge Architecture](/architecture/bridge-architecture).

## Security {#security-model}

Safety limits, delays and the circuit breaker of the bridge are described on the [QCB page](/developer-guide/qcb-bridge). IBC has its own, separate rate limit set by governance (see [above](#ibc-testnet-v326)).

## Querying bridge status {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

The same data is available over REST under `/qorechain/bridge/v1/` (see [Bridge Architecture](/architecture/bridge-architecture#rest-api-endpoints)). Always read the live status before relying on a route: a route is usable only when its status is not `pending`.
