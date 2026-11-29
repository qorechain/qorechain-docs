---
slug: /sdk/concepts/architecture
title: Architektur & Konzepte
sidebar_label: Architektur
sidebar_position: 1
---

# Architektur & Konzepte

QoreChain ist eine einzelne Layer-1-Chain, die drei Smart-Contract-Virtual-
Machines nebeneinander betreibt, mit gemeinsamen Konten und einem gemeinsamen
Token.

## Das Triple-VM-Modell

| VM | Verträge | Client-Oberfläche im SDK |
| --- | --- | --- |
| **QoreChain Native** | Rust/Wasm-Verträge (die CosmWasm-Laufzeit) | `client.cosmwasm()` und die Helfer `queryContractSmart` / `execute` in `@qorechain/sdk` |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm` (ein viem-Adapter) |
| **SVM** | Solana-Programme | `@qorechain/svm` (ein `@solana/web3.js`-Adapter) |

Der native (Cosmos-)Layer übernimmt Bank-Transfers, Staking, Governance und das
`x/crossvm`-Modul, das Nachrichten zwischen den Laufzeiten routet.

## Lese-Oberflächen

Das SDK spricht über mehrere Endpunkte mit einem Node:

- **Cosmos REST (LCD)** — Bank-Guthaben, Konto-Informationen, Modul-Abfragen.
- **Consensus RPC** — für das Signieren/Broadcasten nativer Transaktionen und
  für den QoreChain Native-Lese-Client.
- **EVM JSON-RPC** — standardmäßige `eth_*`-, `net_*`-, `web3_*`- und
  `txpool_*`-Aufrufe auf den öffentlichen Endpunkten. Der QoreChain-`qor_*`-
  Namespace wird auf dem öffentlichen Mainnet-Endpunkt nicht bereitgestellt, und das Testnet stellt den gesamten Namespace ab v3.2.9 bereit (davor nur `qor_getKEMKey`; siehe unten). Die EVM-Precompiles
  `pqcVerify` (`0x0A01`) und `pqcKeyStatus` (`0x0A02`) sind nur auf dem Testnet
  aktiv; auf dem Mainnet ist keines aktiv (eine Aktivierung braucht eine
  Governance-Entscheidung, ohne Datum). Siehe
  [EVM-Precompiles](/developer-guide/evm-precompiles#network-status).
- **SVM JSON-RPC**: Solana-kompatibles RPC für die SVM-Laufzeit. Lesezugriffe
  funktionieren auf den öffentlichen Endpunkten. Die SVM-Lane ist im Mainnet geschlossen
  und im Testnet offen (siehe [SVM im Testnet](/developer-guide/svm-testnet-v329)).

Auf Nodes, die ihn aktivieren, macht der `qor_*`-JSON-RPC-Namespace
QoreChain-spezifische Lesevorgänge zugänglich, etwa Tokenomics,
PQC-Schlüsselstatus, Hybrid-Signatur-Modus, VM-übergreifende Nachrichten und
Netzwerkstatistiken. In TypeScript sind dies typisierte Methoden auf
`client.qor` (`QorClient`); dieselbe Oberfläche existiert in den Python-, Go- und
Rust-SDKs. Verwende gegen die öffentlichen Endpunkte stattdessen die REST-Routen
(zum Beispiel `GET /qorechain/pqc/v1/account/{address}` für den
PQC-Schlüsselstatus und `GET /qorechain/burn/v1/stats` für Burn-Statistiken).

> **Auf den öffentlichen Endpunkten nur im Testnet:** Am 29. November 2026 stellte der öffentliche Testnet-EVM-Endpunkt den Namespace `qor_` bereit, und der öffentliche Mainnet-EVM-Endpunkt lieferte `-32601` (Methode nicht gefunden). Siehe [den `qor_`-Namespace](/api-reference/json-rpc-qor_-namespace).

## Token & Denominationen

- Anzeige-Token: **QOR**.
- Basis-Denomination: **uqor**, mit **10^6** Basiseinheiten pro QOR.

Rechne mit Geld immer in Basiseinheiten. Das SDK bietet exakte Umrechnungen,
sodass du nie Präzision an Fließkomma verlierst:

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> Hinweis: Die EVM-Laufzeit stellt QOR mit 18 Dezimalstellen dar (die
> EVM-Konvention), was sich von der Cosmos-`uqor`-Basis von 10^6 unterscheidet.
> Der `@qorechain/evm`-Client verwendet für die Anzeige standardmäßig 18
> Dezimalstellen. Bestätige den Wert für dein Zielnetzwerk.

## Adressen

Dasselbe Schlüsselmaterial kann in drei Adressformaten ausgedrückt werden:

- **native** — bech32 mit dem Präfix `qor` (`qor1…`), Validatoren verwenden
  `qorvaloper`.
- **EVM** — `0x…`, EIP-55-checksummed.
- **SVM** — base58 des ed25519-Public-Keys.

Siehe [Konten & PQC-Signierung](/sdk/concepts/accounts-pqc) für die
Ableitungspfade.

## Cross-VM

Das `x/crossvm`-Modul von QoreChain erlaubt es einem Aufrufer auf einer VM, Code auf
einer anderen auszuführen, nur in manche Richtungen und nur im Testnet; siehe
[Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what). Aufrufe aus der
EVM laufen on-chain über das **Cross-VM-Bridge-Precompile** (`@qorechain/evm`; im
Testnet mit einer Allowlist aktiv, im Mainnet nicht aktiv), und das SDK bietet typisierte
REST-Lese-Helfer (`getCrossVmMessage`, `getPendingCrossVmMessages`,
`getCrossVmParams`) plus `client.qor.getCrossVmMessage(...)`, um den Nachrichtenstatus zu verfolgen.
Der öffentliche Mainnet-EVM-Endpunkt stellt die `qor_`-Aufrufe hinter `client.qor` nicht bereit;
`connectQueryClients(rpc).crossvm` liest Nachrichten über den Konsens-RPC. Siehe den
[Cross-VM-Leitfaden](/sdk/guides/cross-vm).
