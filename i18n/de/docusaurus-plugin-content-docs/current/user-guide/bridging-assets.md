---
slug: /user-guide/bridging-assets
title: Assets überbrücken
sidebar_label: Assets überbrücken
sidebar_position: 5
---

# Assets überbrücken

Assets können auf zwei Wegen zwischen QoreChain und anderen Netzwerken wechseln: über **IBC** für Chains des Cosmos-Ökosystems und über **QCB**, die QoreChain Bridge, für Ethereum, Base, BNB Chain und Solana. Diese Seite erklärt, wo beide heute stehen und wie IBC im Testnet funktioniert. Wie QCB funktioniert, steht auf einer eigenen Seite: [QCB: QoreChain Bridge mit eigenen Light Clients](/developer-guide/qcb-bridge).

:::caution Im Mainnet nicht offen
Das Mainnet `qorechain-vladi` hat **keinen offenen IBC-Kanal und keine offene QCB-Route**. Beides ist in v3.3.0 eingebaut und wird im Mainnet Schritt für Schritt per Governance geöffnet. Im Testnet `qorechain-diana` gibt es zehn offene ICS-20-Kanäle zu öffentlichen Testnetzwerken und vier QCB-Routen, die noch `pending` sind, mit geschlossenen Einzahlungen (geprüft am 20. Dezember 2026). Nichts auf dieser Seite bewegt echten Wert.
:::

:::note
Die folgenden Befehle verwenden das Testnet **`qorechain-diana`** (EVM-Chain-ID **9800**). Das Mainnet ist **`qorechain-vladi`** (EVM-Chain-ID **9801**); beide laufen mit v3.3.0. Die Endpunkte finden Sie unter [Netzwerke](/appendix/networks).
:::

---

## Verbindungsübersicht {#connection-overview}

| Protokoll | Für | Status |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Chains des Cosmos-Ökosystems | Zehn Testkanäle im Testnet; keiner im Mainnet |
| **QCB** (QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | In v3.3.0 eingebaut; Routen im Testnet `pending`, im Mainnet geschlossen |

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

| | Mainnet `qorechain-vladi` (v3.3.0) | Testnet `qorechain-diana` (v3.3.0) |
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

---

## QCB: wo Sie darüber lesen {#qcb}

QCB verifiziert die andere Chain mit den eigenen Light Clients von QoreChain und verlangt für jede Einzahlung ein Attestierungskomitee mit Post-Quanten-Signaturen. Eingehende Einzahlungen öffnen zuerst; ausgehende Transfers und gewrapptes QOR bleiben bis nach einem externen Audit deaktiviert. Die vollständige Beschreibung, den Nutzerablauf nach der Öffnung einer Route und die Sicherheitsfunktionen finden Sie auf [QCB: QoreChain Bridge mit eigenen Light Clients](/developer-guide/qcb-bridge). Architektur-Hintergrund: [Bridge-Architektur](/architecture/bridge-architecture).

## Sicherheit {#security-model}

Sicherheitslimits, Verzögerungen und der Circuit Breaker der Bridge sind auf der [QCB-Seite](/developer-guide/qcb-bridge) beschrieben. IBC hat ein eigenes, separates Ratenlimit, das von der Governance gesetzt wird (siehe [oben](#ibc-testnet-v326)).

## Bridge-Status abfragen {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

Dieselben Daten sind über REST unter `/qorechain/bridge/v1/` verfügbar (siehe [Bridge-Architektur](/architecture/bridge-architecture#rest-api-endpoints)). Lesen Sie immer den aktuellen Status, bevor Sie sich auf eine Route verlassen: Eine Route ist nur nutzbar, wenn ihr Status nicht `pending` ist.
