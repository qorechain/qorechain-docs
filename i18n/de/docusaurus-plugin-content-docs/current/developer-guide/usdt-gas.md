---
slug: /developer-guide/usdt-gas
title: "Gas in USDT bezahlen"
sidebar_label: Gas in USDT bezahlen
---

# Gas in USDT bezahlen {#usdt-gas}

QoreChain kann eine Gebühr in einem gelisteten Token außer QOR annehmen. Die Chain nimmt diesen Token, und der QOR-Wert davon bezahlt die Gebühr. Der Mechanismus ist das Gas-Abstraktionsmodul. Für USDT ist es in v3.3.0 installiert und **ausgeschaltet**.

:::caution Status
**Das Bezahlen von Gas in USDT ist in v3.3.0 eingebaut und öffnet sich im Mainnet schrittweise per Governance.** Es ist im Mainnet nicht live. Im Testnet ist der Mechanismus live, aber USDT ist nicht gelistet, daher wird nur `uqor` akzeptiert (gelesen am 20. Dezember 2026). USDT kann erst gelistet werden, nachdem die Governance den Token listet und den Umwandlungspuffer füllt.
:::

## So funktioniert es {#how}

1. Die Transaktion trägt eine Gebühr aus genau einer Münze. Ist ihre Denom `uqor`, läuft der normale Gebührenpfad. Ist es eine andere Denom, läuft der Umwandlungspfad.
2. Der Token muss auf der von der Governance festgelegten Liste akzeptierter Gebühren-Token stehen. Andernfalls wird die Transaktion abgelehnt.
3. Die Chain bewertet die Gebühr in QOR mit einem von der Governance gesetzten Kurs, entweder einem festen Kurs, der bei einer bestimmten Höhe abläuft, oder einem Preis aus einem QoreChain-Pool. Es gilt eine kleine, von der Governance gesetzte Marge, und eine umgewandelte Gebühr muss denselben minimalen Gaspreis decken wie eine QOR-Gebühr.
4. Der Gebühren-Token geht in einen Modulpuffer (den Float). Der Float zahlt den QOR-Wert an den Gebühreneinzieher. Die Governance muss den Float füllen, und die Transaktion wird abgelehnt, wenn der Float nicht zahlen kann.
5. Die Transaktion braucht weiterhin die hybride Post-Quanten-Signatur, wie jede Transaktion der nativen Lane. Siehe [Post-Quanten-Signierung](/developer-guide/post-quantum-signing).

Dies ist eine Funktion der nativen Lane (Cosmos-Transaktion). Wallets, die nur EVM-Transaktionen senden, nutzen sie nicht.

## Den Zustand lesen {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (Testnet-Basis `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

Was das Testnet am 20. Dezember 2026 antwortete:

- `config`: `enabled` ist `true`, und die akzeptierten Token enthalten nur `uqor`.
- `conversion_rate?denom=uqor`: Kurs `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`, Grund `not accepted for fee payment`.
- `float`: ein Guthaben von 5 `uqor`.

Eine Wallet sollte zuerst `conversion_rate` lesen. `usable` sagt, ob der Token jetzt Gebühren bezahlen kann, und `reason` sagt, warum nicht.

## Beispiel, wenn die Governance es aktiviert {#example}

:::note Kein getestetes Beispiel
USDT ist in keinem Netzwerk bisher gelistet, daher wurde dieses Beispiel nicht ausgeführt. Denom und Betrag sind Illustrationen. Verwenden Sie die Denom, die die Governance listet, und den Kurs, den die Abfrage liefert.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Schätzen Sie das Gas per Simulation und wählen Sie dann eine Gebühr im gelisteten Token, die nach der Umwandlung das QOR-Minimum mit etwas Spielraum deckt.

## Grenzen {#limits}

- Im Mainnet aus und im Testnet nicht gelistet. Heute ist hier nichts nutzbar.
- Welches USDT akzeptiert wird, ist eine Entscheidung der Governance. USDT über verschiedene Bridge-Routen wären verschiedene Denoms, kein einzelner fungibler Token.
- Ist der Puffer leer oder der Kurs nicht nutzbar, wird eine in USDT bezahlte Transaktion abgelehnt. Halten Sie etwas QOR für Gebühren bereit.

Siehe auch: [QCB-Bridge](/developer-guide/qcb-bridge), [Chain-Parameter](/appendix/chain-parameters).
