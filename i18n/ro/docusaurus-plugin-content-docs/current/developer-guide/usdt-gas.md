---
slug: /developer-guide/usdt-gas
title: "Plata gazului în USDT"
sidebar_label: Plata gazului în USDT
---

# Plata gazului în USDT {#usdt-gas}

QoreChain poate accepta un comision într-un token listat, altul decât QOR. Lanțul ia acel token, iar valoarea lui în QOR plătește comisionul. Mecanismul este modulul de abstractizare a gazului. Pentru USDT este instalat în v3.3.0 și **oprit**.

:::caution Stare
**Plata gazului în USDT este inclusă în v3.3.0 și se deschide pe mainnet pas cu pas prin guvernanță.** Nu este activă pe mainnet. Pe testnet mecanismul este activ, dar USDT nu este listat, așa că se acceptă doar `uqor` (citit la 20 decembrie 2026). USDT poate fi listat doar după ce guvernanța listează tokenul și alimentează bufferul de conversie.
:::

## Cum funcționează {#how}

1. Tranzacția poartă un comision de exact o monedă. Dacă denom-ul ei este `uqor`, rulează calea normală de comision. Dacă este alt denom, rulează calea de conversie.
2. Tokenul trebuie să fie pe lista de tokenuri de comision acceptate, stabilită prin guvernanță. Dacă nu, tranzacția este refuzată.
3. Lanțul evaluează comisionul în QOR cu un curs stabilit prin guvernanță, fie un curs fix care expiră la o anumită înălțime, fie un preț luat dintr-un pool QoreChain. Se aplică o mică marjă stabilită prin guvernanță, iar un comision convertit trebuie să acopere același preț minim de gaz ca un comision în QOR.
4. Tokenul de comision intră într-un buffer al modulului (float-ul). Float-ul plătește valoarea în QOR către colectorul de comisioane. Guvernanța trebuie să alimenteze float-ul, iar tranzacția este refuzată dacă float-ul nu poate plăti.
5. Tranzacția are în continuare nevoie de semnătura hibridă post-cuantică, ca orice tranzacție de pe lane-ul nativ. Vezi [Semnare post-cuantică](/developer-guide/post-quantum-signing).

Aceasta este o funcționalitate a lane-ului nativ (tranzacții Cosmos). Portofelele care trimit doar tranzacții EVM nu o folosesc.

## Citiți starea {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (baza testnet `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

Ce a răspuns testnet-ul la 20 decembrie 2026:

- `config`: `enabled` este `true`, iar tokenurile acceptate conțin doar `uqor`.
- `conversion_rate?denom=uqor`: curs `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`, motivul `not accepted for fee payment`.
- `float`: un sold de 5 `uqor`.

Un portofel trebuie să citească mai întâi `conversion_rate`. `usable` spune dacă tokenul poate plăti comisioane acum, iar `reason` spune de ce nu.

## Exemplu când guvernanța îl activează {#example}

:::note Exemplu netestat
USDT nu este listat încă pe nicio rețea, așa că acest exemplu nu a fost rulat. Denom-ul și suma sunt ilustrații. Folosiți denom-ul listat de guvernanță și cursul pe care îl întoarce interogarea.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Estimați gazul prin simulare, apoi alegeți un comision în tokenul listat care acoperă minimul în QOR după conversie, cu o marjă.

## Limite {#limits}

- Oprit pe mainnet și nelistat pe testnet. Nimic de aici nu poate fi folosit astăzi.
- Ce USDT se acceptă este o alegere de guvernanță. USDT venit pe rute de bridge diferite ar fi denom-uri diferite, nu un singur token fungibil.
- Dacă bufferul este gol sau cursul este inutilizabil, o tranzacție plătită în USDT este refuzată. Păstrați ceva QOR pentru comisioane.

Vezi și: [Bridge QCB](/developer-guide/qcb-bridge), [Parametrii lanțului](/appendix/chain-parameters).
