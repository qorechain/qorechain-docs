---
slug: /developer-guide/usdt-gas
title: "Pagar el gas en USDT"
sidebar_label: Pagar el gas en USDT
---

# Pagar el gas en USDT {#usdt-gas}

QoreChain puede aceptar una comisión en un token listado distinto de QOR. La cadena toma ese token, y el valor en QOR de este paga la comisión. El mecanismo es el módulo de abstracción de gas. Para USDT está instalado en v3.3.0 y **desactivado**.

:::caution Estado
**El pago del gas en USDT está integrado en v3.3.0 y se abre en la mainnet paso a paso mediante gobernanza.** No está en vivo en la mainnet. En la testnet el mecanismo está en vivo pero USDT no está listado, así que solo se acepta `uqor` (leído el 20 de diciembre de 2026). USDT solo puede listarse cuando la gobernanza liste el token y financie el búfer de conversión.
:::

## Cómo funciona {#how}

1. La transacción lleva una comisión de exactamente una moneda. Si su denom es `uqor`, se ejecuta la vía normal de comisiones. Si es otro denom, se ejecuta la vía de conversión.
2. El token debe estar en la lista de tokens de comisión aceptados fijada por la gobernanza. Si no, la transacción se rechaza.
3. La cadena valora la comisión en QOR con una tasa fijada por la gobernanza, ya sea una tasa fija que caduca en una altura dada o un precio tomado de un pool de QoreChain. Se aplica un pequeño margen fijado por la gobernanza, y una comisión convertida debe cubrir el mismo precio mínimo de gas que una comisión en QOR.
4. El token de comisión va a un búfer del módulo (el float). El float paga el valor en QOR al recaudador de comisiones. La gobernanza debe financiar el float, y la transacción se rechaza si el float no puede pagar.
5. La transacción sigue necesitando la firma poscuántica híbrida, como toda transacción del carril nativo. Consulta [Firma poscuántica](/developer-guide/post-quantum-signing).

Esta es una función del carril nativo (transacción Cosmos). Las wallets que solo envían transacciones EVM no la usan.

## Leer el estado {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (base de la testnet `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

Lo que respondió la testnet el 20 de diciembre de 2026:

- `config`: `enabled` es `true`, y los tokens aceptados contienen solo `uqor`.
- `conversion_rate?denom=uqor`: tasa `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`, motivo `not accepted for fee payment`.
- `float`: un saldo de 5 `uqor`.

Una wallet debe leer primero `conversion_rate`. `usable` indica si el token puede pagar comisiones ahora, y `reason` indica por qué no.

## Ejemplo cuando la gobernanza lo active {#example}

:::note Un ejemplo no probado
USDT todavía no está listado en ninguna red, así que este ejemplo no se ha ejecutado. El denom y el importe son ilustraciones. Usa el denom que liste la gobernanza y la tasa que devuelva la consulta.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Estima el gas simulando, y luego elige una comisión en el token listado que cubra el mínimo en QOR tras la conversión, con algo de margen.

## Límites {#limits}

- Desactivado en la mainnet y no listado en la testnet. Nada de esto puede usarse hoy.
- Qué USDT se acepta es una decisión de la gobernanza. El USDT de distintas rutas del puente serían denoms distintos, no un único token fungible.
- Si el búfer está vacío o la tasa no es utilizable, una transacción pagada en USDT se rechaza. Mantén algo de QOR para las comisiones.

Relacionado: [Puente QCB](/developer-guide/qcb-bridge), [Parámetros de la cadena](/appendix/chain-parameters).
