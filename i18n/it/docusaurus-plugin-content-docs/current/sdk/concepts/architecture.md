---
slug: /sdk/concepts/architecture
title: Architettura & Concetti
sidebar_label: Architettura
sidebar_position: 1
---

# Architettura & concetti

QoreChain è una singola chain Layer 1 che esegue tre virtual machine per smart contract
affiancate, con account condivisi e un token condiviso.

## Il modello triple-VM

| VM | Contratti | Superficie client nell'SDK |
| --- | --- | --- |
| **QoreChain Native** | Contratti Rust/Wasm (il runtime CosmWasm) | `client.cosmwasm()` e gli helper `queryContractSmart` / `execute` in `@qorechain/sdk` |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm` (un adapter viem) |
| **SVM** | Programmi Solana | `@qorechain/svm` (un adapter `@solana/web3.js`) |

Il layer nativo (Cosmos) gestisce i bank transfer, lo staking, la governance e il
modulo `x/crossvm` che instrada i messaggi tra i runtime.

## Superfici di lettura

L'SDK comunica con un nodo attraverso diversi endpoint:

- **Cosmos REST (LCD)** — saldi bank, info account, query dei moduli.
- **Consensus RPC** — usato per firmare/trasmettere transazioni native e per
  il read client QoreChain Native.
- **EVM JSON-RPC** — chiamate standard `eth_*`, `net_*`, `web3_*` e `txpool_*` sugli
  endpoint pubblici. Il namespace QoreChain `qor_*` non è servito sull'endpoint mainnet pubblico, e la testnet serve l'intero namespace dalla v3.2.9 (prima serviva solo `qor_getKEMKey`; vedi
  sotto). I precompile EVM `pqcVerify` (`0x0A01`) e `pqcKeyStatus` (`0x0A02`)
  sono attivi solo sulla testnet; nessuno è attivo sulla mainnet (l'attivazione
  richiede una decisione di governance, senza una data). Vedi
  [Precompile EVM](/developer-guide/evm-precompiles#network-status).
- **SVM JSON-RPC**: RPC compatibile con Solana per il runtime SVM. Le letture funzionano
  sugli endpoint pubblici. La lane SVM è chiusa sulla mainnet e aperta sulla testnet (vedi
  [SVM sulla testnet](/developer-guide/svm-testnet-v329)).

Sui nodi che lo abilitano, il namespace JSON-RPC `qor_*` espone letture specifiche
di QoreChain come tokenomics, stato delle chiavi PQC, modalità di firma ibrida,
messaggi cross-VM e statistiche di rete. In TypeScript questi sono metodi
tipizzati su `client.qor` (`QorClient`); la stessa superficie esiste negli SDK
Python, Go e Rust. Sugli endpoint pubblici usa invece le route REST (ad esempio
`GET /qorechain/pqc/v1/account/{address}` per lo stato delle chiavi PQC e
`GET /qorechain/burn/v1/stats` per le statistiche di burn).

> **Solo testnet sugli endpoint pubblici:** il 29 novembre 2026 l'endpoint EVM pubblico della testnet serviva il namespace `qor_` e l'endpoint EVM pubblico della mainnet restituiva `-32601` (metodo non trovato). Vedi [il namespace `qor_`](/api-reference/json-rpc-qor_-namespace).

## Token & denominazioni

- Token di visualizzazione: **QOR**.
- Denominazione base: **uqor**, con **10^6** unità base per QOR.

Esegui sempre i calcoli monetari in unità base. L'SDK fornisce conversioni esatte così non
perdi mai precisione a causa della virgola mobile:

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> Nota: il runtime EVM rappresenta QOR con 18 decimali (la convenzione EVM),
> che è distinta dalla base Cosmos `uqor` di 10^6. Il client `@qorechain/evm`
> usa per default 18 decimali per la visualizzazione. Verifica il valore per la tua
> rete di destinazione.

## Indirizzi

Lo stesso materiale di chiave può essere espresso in tre formati di indirizzo:

- **native** — bech32 con il prefisso `qor` (`qor1…`), i validator usano
  `qorvaloper`.
- **EVM** — `0x…`, con checksum EIP-55.
- **SVM** — base58 della chiave pubblica ed25519.

Vedi [Account & firma PQC](/sdk/concepts/accounts-pqc) per i percorsi di derivazione.

## Cross-VM

Il modulo `x/crossvm` di QoreChain permette a un chiamante su una VM di eseguire codice su un'altra, solo in
alcune direzioni e solo sulla testnet; vedi
[Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what). Le chiamate dall'EVM
vengono eseguite on-chain attraverso il **precompile del bridge cross-VM** (`@qorechain/evm`; attivo
sulla testnet con una allowlist, non attivo sulla mainnet), e l'SDK fornisce helper di
lettura REST tipizzati (`getCrossVmMessage`, `getPendingCrossVmMessages`,
`getCrossVmParams`) più `client.qor.getCrossVmMessage(...)` per tracciare lo stato dei messaggi.
L'endpoint EVM pubblico della mainnet non serve le chiamate `qor_` su cui si basa `client.qor`;
`connectQueryClients(rpc).crossvm` legge i messaggi tramite l'RPC di consenso. Vedi la
[guida cross-VM](/sdk/guides/cross-vm).
