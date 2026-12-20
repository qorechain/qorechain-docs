---
slug: /developer-guide/usdt-gas
title: "Paying Gas in USDT"
sidebar_label: Paying Gas in USDT
---

# Paying Gas in USDT {#usdt-gas}

QoreChain can accept a fee in a listed token other than QOR. The chain takes that token, and the QOR value of it pays the fee. The mechanism is the gas abstraction module. For USDT it is installed in v3.3.0 and **switched off**.

:::caution Status
**Paying gas in USDT is built into v3.3.0, opening on mainnet step by step through governance.** It is not live on mainnet. On the testnet the mechanism is live but USDT is not listed, so only `uqor` is accepted (read 20 December 2026). USDT can be listed only after governance lists the token and funds the conversion buffer.
:::

## How it works {#how}

1. The transaction carries a fee of exactly one coin. If its denom is `uqor` the normal fee path runs. If it is another denom, the conversion path runs.
2. The token must be on the governance-set list of accepted fee tokens. If not, the transaction is refused.
3. The chain values the fee in QOR using a rate set by governance, either a fixed rate that expires at a given height or a price taken from a QoreChain pool. A small governance-set margin applies, and a converted fee has to cover the same minimum gas price as a QOR fee.
4. The fee token goes into a module buffer (the float). The float pays the QOR value to the fee collector. Governance must fund the float, and the transaction is refused if the float cannot pay.
5. The transaction still needs the hybrid post-quantum signature, as every native-lane transaction does. See [Post-Quantum Signing](/developer-guide/post-quantum-signing).

This is a native-lane (Cosmos transaction) feature. Wallets that only send EVM transactions do not use it.

## Read the state {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (testnet base `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

What the testnet answered on 20 December 2026:

- `config`: `enabled` is `true`, and the accepted tokens contain only `uqor`.
- `conversion_rate?denom=uqor`: rate `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`, reason `not accepted for fee payment`.
- `float`: a balance of 5 `uqor`.

A wallet should read `conversion_rate` first. `usable` says whether the token can pay fees now, and `reason` says why not.

## Example when governance enables it {#example}

:::note Not a tested example
USDT is not listed on any network yet, so this example has not been run. The denom and amount are illustrations. Use the denom governance lists and the rate the query returns.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Estimate the gas by simulating, then choose a fee in the listed token that covers the QOR minimum after conversion, with some margin.

## Limits {#limits}

- Off on mainnet and not listed on the testnet. Nothing here can be used today.
- Which USDT is accepted is a governance choice. USDT from different bridge routes would be different denoms, not one fungible token.
- If the buffer is empty or the rate is unusable, a transaction paid in USDT is refused. Keep some QOR for fees.

Related: [QCB bridge](/developer-guide/qcb-bridge), [Chain Parameters](/appendix/chain-parameters).
