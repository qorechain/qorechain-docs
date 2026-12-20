---
slug: /user-guide/bridging-assets
title: Assets bridgen
sidebar_label: Assets bridgen
sidebar_position: 5
---

# Assets bridgen

Diese Anleitung beschreibt, wie der Transfer von Assets zwischen QoreChain und anderen Blockchain-Netzwerken gedacht ist. Die Interoperabilitätsschicht von QoreChain ist um **37 Chain-Konfigurationen** (36 externe Chains plus Injective, erreichbar über IBC) und bis zu **8 IBC-Gegenparteien** für Chains im Cosmos-Ökosystem aufgebaut.

:::caution Auf keinem der beiden Netzwerke live
Das Bridge-Modul ist auf Mainnet und Testnet bereitgestellt, aber **keine Bridge-Route ist aktiv**: Alle 37 Chain-Konfigurationen haben den Status `pending`, ohne gesetzten Bridge-Vertrag, und es wurde nie eine Bridge-Operation erstellt. Das Mainnet hat keinen Bridge-Validator und keinen IBC-Kanal. Im Testnet sind drei Bridge-Validatoren zu Testzwecken registriert und zehn ICS-20-Kanäle zu öffentlichen Testnetzwerken offen (siehe [IBC](#ibc-test-channel)). Alles Folgende beschreibt das beabsichtigte Design. Senden Sie keine Assets in der Erwartung, dass sie gebridgt werden. Die aktuelle Statustabelle finden Sie unter [Bridge-Architektur](/architecture/bridge-architecture).
:::

:::note
Die folgenden Befehle verwenden das **`qorechain-diana`**-Testnet (EVM-Chain-ID **9800**, Chain-Version **v3.3.0** seit dem 8. Dezember 2026, nach v3.2.10 ab dem 24. November). Das Mainnet (**`qorechain-vladi`**, EVM-Chain-ID **9801**) läuft mit Chain-Version **v3.2.10** (seit dem 9. Dezember 2026, Höhe 4.653.500, Governance-Vorschlag 21; v3.2.9 ab dem 26. November, v3.2.8 ab dem 18. November). Ersetze die Mainnet-Chain-ID und die Endpunkte anhand der Seite **Verbindung zum Mainnet**, sobald eine Route aktiviert ist. Status geprüft am 11. Dezember 2026: Alle 37 Chain-Konfigurationen sind auf beiden Netzwerken `pending`.
:::

---

## Status mit v3.3.0 {#status-v330}

Die QCB-Bridge ist in v3.3.0 eingebaut und öffnet sich im Mainnet schrittweise per Governance. Sie nutzt die eigenen Light Clients von QoreChain für Ethereum, Base, BNB Chain und Solana und verlangt ein Post-Quantum-Attestierungskomitee. Im Mainnet ist sie beim Upgrade geschlossen; eingehende Einzahlungen öffnen zuerst, ausgehende Überweisungen und wQOR bleiben bis nach einem externen Audit aus. Im Testnet, geprüft am 20. Dezember 2026, ist die Software live, drei Bridge-Validatoren sind zu Testzwecken registriert, und alle vier Routen stehen weiterhin auf `pending` mit geschlossenen Einzahlungen. Lesen Sie [QCB: QoreChain Bridge mit eigenen Light Clients](/developer-guide/qcb-bridge), wie sie funktioniert. Einige Zahlen und Schritte weiter unten auf dieser Seite stammen aus dem früheren Entwurf und werden durch diese Seite ersetzt.

---

## Verbindungsübersicht

QoreChain ist darauf ausgelegt, zwei Bridging-Protokolle bereitzustellen:

| Protokoll                                 | Verbindungen        | Anwendungsfall                                                                 |
| ---------------------------------------- | ------------------ | ------------------------------------------------------------------------ |
| **IBC** (Inter-Blockchain Communication) | bis zu 8 Kanäle (keiner im Mainnet) | Native Interoperabilität mit IBC-fähigen Chains                          |
| **QCB** (QoreChain Bridge)               | 37 Konfigurationen (alle pending) | Cross-Chain-Transfers mit Nicht-IBC-Netzwerken über PQC-gesicherte Attestierungen |

Eine vollständige Auflistung aller Chain-Konfigurationen findet sich auf der Seite **Bridge-Architektur**. Diese Anleitung konzentriert sich darauf, wie ein Bridge-Transfer gedacht ist.

---

## IBC

IBC ist Teil des Designs (Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). Das Mainnet hat keinen IBC-Kanal oder IBC-Client, sodass es dort nichts zu transferieren gibt. Das Testnet hat zehn offene ICS-20-Kanäle zu öffentlichen Testnetzwerken: Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora und ixo (geprüft am 11. Dezember 2026).

### IBC-Ergänzungen in v3.2.6 {#ibc-testnet-v326}

Drei IBC-Funktionen kamen mit v3.2.6: im Testnet seit dem 27. Oktober 2026, im Mainnet seit dem 4. November 2026, wo der Governance-Vorschlag 15 sie als Protokollfunktionen aktiviert hat (die Liste im Mainnet unter `/qorechain/pqc/v1/protocol_features` zeigt `ibc-rate-limit`, `ibc-packet-forward` und `ibc-wasm-light-client` als aktiviert, und `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` antwortete bei der Prüfung am 4. November 2026 mit `200` und einer leeren Liste). Aktiviert heißt nicht in Gebrauch: Das Mainnet hat weiterhin keinen IBC-Client und keinen Kanal, und die folgenden Einstellungen werden später durch eigene Governance-Abstimmungen gesetzt:

* **IBC-Ratenlimit.** Die Governance kann ein Kontingent pro Kanal für IBC-Transfers festlegen (ein ganzer Prozentsatz des Angebots pro Fenster von Stunden). Es ist **nicht automatisch**: Eine leere Menge bedeutet unbegrenzt. Das Mainnet hat keine Limits; das Testnet begrenzt QOR auf jedem seiner Kanäle auf 1 % des Angebots pro 24 Stunden. Ein weitergeleitetes Paket wird auf beiden Kanälen angerechnet, und eine Rückerstattung gibt das Kontingent zurück. Dies ist getrennt von den Bridge-Circuit-Breakern, die unter [Sicherheitsmodell](#security-model) beschrieben sind.
* **Packet Forwarding.** Ein Transfer, der über IBC v1 eintrifft, kann ein Memo der Form `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` tragen, um an eine andere Chain weitergesendet zu werden, mit Rückerstattung an den Absender, wenn ein Hop fehlschlägt. Es gibt keine Wiederholungen, und ein Hop läuft standardmäßig nach 10 Minuten ab. Ein Token, der bei der Ankunft in einen ERC-20 umgewandelt wird, kann nicht weitergeleitet werden.
* **08-wasm-Light-Clients.** Das Speichern, Migrieren und Entfernen eines Wasm-Light-Client-Binaries ist nur der Autorität vorbehalten, und die erlaubten Client-Typen enthalten nur den Standard-Client, bis die Governance `08-wasm` hinzufügt.

Lesen Sie die Limits mit `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` (am 11. Dezember 2026 `{"rate_limits":[]}` im Mainnet und ein `uqor`-Limit pro Kanal im Testnet).

**Welches Netzwerk was hat (geprüft am 11. Dezember 2026).**

| | Mainnet `qorechain-vladi` (jetzt v3.2.10) | Testnet `qorechain-diana` (jetzt v3.3.0) |
|---|---|---|
| ICS-20-Transfer (IBC v1) | Eingebaut, aber kein Kanal ist offen | Eingebaut, zehn Kanäle sind offen |
| IBC-Ratenlimit | Aktiviert, keine Limits gesetzt (Abfrage antwortet mit `200`, leere Liste) | Ein QOR-Limit von 1 % pro 24 Stunden auf jedem Kanal |
| Packet Forwarding | Als Protokollfunktion aktiviert; kein Kanal, über den weitergeleitet werden könnte | Verfügbar (nur IBC v1) |
| 08-wasm-Light-Clients | Als Protokollfunktion aktiviert; Prüfsummenliste leer, kein Wasm-Client, bis die Governance `08-wasm` erlaubt | Nachrichtensatz vorhanden, es kann kein Wasm-Client erstellt werden, bis die Governance `08-wasm` erlaubt |

### Die Testkanäle im Testnet {#ibc-test-channel}

Das Testnet hat zehn offene Transfer-Kanäle, `channel-0` bis `channel-9` (Port `transfer`, Version `ics20-1`). Die Beispiele unten verwenden `channel-0`, dessen Gegenpartei das Cosmos-Hub-Testnet ist (Chain-ID `provider`, Kanal `channel-600`). Die aktuellen Kanäle und Denoms lesen Sie mit:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

Um auf dem Testkanal zu senden, erstellen Sie den Transfer und fügen Sie dann die hybride Signatur hinzu, wie bei jeder anderen Transaktion auf der nativen Lane:

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Dies sind Kanäle zwischen Testnetzwerken; die Token haben keinen Wert. Für die Zustellung eines Pakets muss ein Relayer für den Kanal laufen. Sie können mit [QORel](/qorel/overview) einen eigenen betreiben; dieses Handbuch verspricht keinen von QoreChain betriebenen Relayer-Dienst, daher kann ein Transfer ausstehend bleiben. Verwenden Sie die obigen Befehle nicht im Mainnet: Das Mainnet hat keinen offenen Kanal, und die Transaktion würde fehlschlagen.

---

## QCB-Bridge-Endpunkte

Die QoreChain Bridge soll sich mit externen Chains aus mehreren Ökosystem-Typen verbinden. Eine repräsentative Auswahl der geplanten Verbindungen (jede davon ist heute `pending`):

| Chain     | Chain-Typ |
| --------- | ---------- |
| Ethereum  | EVM        |
| BSC       | EVM        |
| Solana    | Solana     |
| Avalanche | EVM        |
| Polygon   | EVM        |
| Arbitrum  | EVM        |
| TON       | TON        |
| Sui       | Sui Move   |
| Optimism  | EVM        |
| Base      | EVM        |
| Aptos     | Aptos      |
| Bitcoin   | Bitcoin    |
| NEAR      | NEAR       |
| Cardano   | Cardano    |
| Polkadot  | Polkadot   |
| Tezos     | Tezos      |
| Tron      | Tron       |

Es wird keine Asset-Liste veröffentlicht: Die Chain-Konfigurationen enthalten noch kein Asset-Register. Die vollständige Liste der Chain-Konfigurationen finden Sie auf der Seite **Bridge-Architektur**.

---

## Einzahlungsablauf (externe Chain zu QoreChain)

Die vorgesehene Abfolge für eine Einzahlung von einer externen Chain in QoreChain:

1. **Lock (Sperren)** — Tokens werden auf der externen Chain gesperrt, indem sie an den QCB-Bridge-Vertrag bzw. die Bridge-Adresse gesendet werden.
2. **Attestierung** — Bridge-Validatoren beobachten die Sperr-Transaktion und erzeugen PQC-signierte Attestierungen.
3. **Schwellenwert** — Sobald **7 von 10** Validator-Attestierungen vorliegen, finalisiert die Bridge die Einzahlung.
4. **Mint (Prägen)** — Die entsprechenden gewrappten Tokens werden auf QoreChain geprägt und deiner `qor1...`-Adresse gutgeschrieben.

Es gibt keinen vom Nutzer auszuführenden Befehl „Einzahlung starten": Du sperrst auf der externen Chain, und die Attestierungen der Bridge-Validatoren schreiben deinem Konto den Betrag gut. (Der Chain-Befehl `qorechaind tx bridge deposit` schreibt eine bereits attestierte Einzahlung gut und benötigt Signaturen der Bridge-Validatoren; er ist nicht der Weg, auf dem ein Nutzer eine Einzahlung beginnt.)

---

## Auszahlungsablauf (QoreChain zu externer Chain)

Die vorgesehene Abfolge für eine Auszahlung von QoreChain zu einer externen Chain:

1. **Burn (Verbrennen)** — Die gewrappten Tokens werden auf QoreChain verbrannt.
2. **Attestierung** — Bridge-Validatoren beobachten den Burn-Vorgang und erzeugen PQC-signierte Attestierungen.
3. **Schwellenwert** — Sobald **7 von 10** Attestierungen vorliegen, wird die Auszahlung finalisiert.
4. **Unlock (Freigabe)** — Die ursprünglichen Tokens werden auf der externen Chain an die angegebene Zieladresse freigegeben.

**CLI-Befehl** (heute blockiert: Keine Chain ist aktiv, daher würde die Transaktion abgelehnt):

```bash
# 1. Build the unsigned transaction
qorechaind tx bridge withdraw [destination-chain] [destination-address] [asset] [amount] \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 300000 --fees 30000uqor \
  --generate-only > withdraw.json

# 2. Attach the post-quantum co-signature and broadcast
qorechaind tx pqc cosign withdraw.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Jede Transaktion auf der Native-Lane benötigt die hybride Post-Quanten-Mitsignatur und eine Gebühr von mindestens 0,1 uqor pro Gas-Einheit; siehe [Erste Transaktion](/getting-started/first-transaction).

---

## Sicherheitsmodell {#security-model}

Die QoreChain Bridge soll durch mehrere Verteidigungsebenen abgesichert werden:

| Mechanismus                    | Beschreibung                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **7-von-10-PQC-Multisig**     | Jede Bridge-Operation erfordert Attestierungen von mindestens 7 der 10 Bridge-Validatoren, die jeweils post-quanten-kryptografische Signaturen verwenden. |
| **24-Stunden-Challenge-Periode** | Transfers oberhalb des Schwellenwerts für große Transfers (100.000 QOR) durchlaufen ein 24-Stunden-Challenge-Fenster, in dem Validatoren oder Beobachter betrügerische Transaktionen melden können. |
| **Circuit Breaker**         | Für die QCB-Bridge vorgesehen: Automatisierte Begrenzer stoppen Bridge-Operationen, wenn ein ungewöhnliches Volumen oder verdächtige Muster erkannt werden, und die Operationen werden nach manueller Prüfung wieder aufgenommen. Sie gelten für die QCB-Bridge, nicht für IBC; das IBC-Ratenlimit existiert in beiden Netzwerken und wird per Governance gesetzt. Das Mainnet hat keine Limits und keinen Kanal; das Testnet begrenzt QOR auf jedem Kanal auf 1 % des Angebots pro 24 Stunden. |

---

## Bridge-Status abfragen

So liest du den Zustand der Bridge:

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
qorechaind query bridge validators
qorechaind query bridge operations
qorechaind query bridge operation [id]
```

Dieselben Daten sind über REST unter `/qorechain/bridge/v1/` verfügbar (siehe [Bridge-Architektur](/architecture/bridge-architecture#rest-api-endpoints)).

---

## Tipps

* Stelle immer sicher, dass das Format der Zieladresse zur Ziel-Chain passt (z. B. `0x...` für EVM-Chains, Base58 für Solana).
* Große Transfers (über 100.000 QOR) sollen die 24-Stunden-Challenge-Periode automatisch auslösen.
* Bridge-Gebühren werden über den `bridge_fee`-Burn-Kanal verbrannt (siehe [Token-Operationen](/user-guide/token-operations)).
