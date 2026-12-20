---
slug: /developer-guide/usdt-gas
title: "Pagare il gas in USDT"
sidebar_label: Pagare il gas in USDT
---

# Pagare il gas in USDT {#usdt-gas}

QoreChain può accettare una commissione in un token in elenco diverso da QOR. La chain prende quel token e il suo valore in QOR paga la commissione. Il meccanismo è il modulo di astrazione del gas. Per USDT è installato nella v3.3.0 e **spento**.

:::caution Stato
**Il pagamento del gas in USDT è integrato nella v3.3.0, con apertura graduale sulla mainnet tramite governance.** Non è attivo sulla mainnet. Sulla testnet il meccanismo è attivo ma USDT non è in elenco, quindi è accettato solo `uqor` (letto il 20 dicembre 2026). USDT può essere inserito in elenco solo dopo che la governance inserisce il token e finanzia il buffer di conversione.
:::

## Come funziona {#how}

1. La transazione porta una commissione di esattamente una moneta. Se il suo denom è `uqor` si segue il normale percorso delle commissioni. Se è un altro denom, si segue il percorso di conversione.
2. Il token deve essere nell'elenco dei token di commissione accettati, stabilito dalla governance. In caso contrario la transazione viene rifiutata.
3. La chain valuta la commissione in QOR usando un tasso fissato dalla governance, un tasso fisso che scade a una certa altezza oppure un prezzo preso da un pool di QoreChain. Si applica un piccolo margine stabilito dalla governance, e una commissione convertita deve coprire lo stesso prezzo minimo del gas di una commissione in QOR.
4. Il token di commissione va in un buffer del modulo (il float). Il float paga il valore in QOR al fee collector. La governance deve finanziare il float, e la transazione viene rifiutata se il float non può pagare.
5. La transazione richiede comunque la firma post-quantistica ibrida, come ogni transazione sulla lane nativa. Vedi [Firma post-quantistica](/developer-guide/post-quantum-signing).

È una funzionalità della lane nativa (transazioni Cosmos). I wallet che inviano solo transazioni EVM non la usano.

## Leggere lo stato {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (base della testnet `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

Cosa ha risposto la testnet il 20 dicembre 2026:

- `config`: `enabled` è `true` e i token accettati contengono solo `uqor`.
- `conversion_rate?denom=uqor`: tasso `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`, motivo `not accepted for fee payment`.
- `float`: un saldo di 5 `uqor`.

Un wallet dovrebbe leggere prima `conversion_rate`. `usable` dice se il token può pagare le commissioni ora, e `reason` dice perché no.

## Esempio quando la governance lo abilita {#example}

:::note Esempio non testato
USDT non è ancora in elenco su nessuna rete, quindi questo esempio non è stato eseguito. Il denom e l'importo sono illustrativi. Usa il denom che la governance inserisce in elenco e il tasso restituito dalla query.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Stima il gas con una simulazione, poi scegli una commissione nel token in elenco che copra il minimo in QOR dopo la conversione, con un po' di margine.

## Limiti {#limits}

- Spento sulla mainnet e non in elenco sulla testnet. Oggi nulla di tutto questo si può usare.
- Quale USDT sia accettato è una scelta della governance. USDT provenienti da percorsi di bridge diversi sarebbero denom diversi, non un unico token fungibile.
- Se il buffer è vuoto o il tasso non è utilizzabile, una transazione pagata in USDT viene rifiutata. Tieni un po' di QOR per le commissioni.

Correlati: [Bridge QCB](/developer-guide/qcb-bridge), [Parametri della chain](/appendix/chain-parameters).
