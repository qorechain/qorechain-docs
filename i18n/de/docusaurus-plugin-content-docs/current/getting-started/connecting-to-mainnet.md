---
slug: /getting-started/connecting-to-mainnet
title: Verbindung zum Mainnet
sidebar_label: Verbindung zum Mainnet
sidebar_position: 3
---

# Verbindung zum Mainnet

Treten Sie dem live laufenden QoreChain-Vladi-Mainnet bei, indem Sie Ihren Node mit der offiziellen Genesis-Datei, den Peers und den Netzwerkeinstellungen konfigurieren.

:::note
Diese Seite behandelt das **`qorechain-vladi`**-Mainnet (EVM-Chain-ID **9801**, hexadezimal `0x2649`), erstmals am 7. Juni 2026 gestartet; der erste Block der aktuellen Chain datiert vom 29. Juni 2026. Es läuft seit dem **22. Dezember 2026** mit dem Release **v3.3.0** auf Cosmos SDK v0.53 (angewendet auf Höhe **4.881.500**, Blockzeit 09:50:19 UTC, durch den Governance-Vorschlag 22; v3.2.10 lief ab dem 9. Dezember 2026, angewendet auf Höhe 4.653.500 durch den beschleunigten Governance-Vorschlag 21, und v3.2.9 ab dem 26. November 2026 auf Höhe 4.420.000). Für das **`qorechain-diana`**-Testnet (EVM-Chain-ID **9800**) siehe [Verbindung zum Testnet](/getting-started/connecting-to-testnet) und proben Sie dort Ihr Setup, bevor Sie live gehen.
:::

## Öffentliche Endpunkte

Wenn Sie lediglich **die Chain abfragen oder Transaktionen broadcasten** möchten, benötigen Sie keinen eigenen Node — die öffentlichen Endpunkte sind:

| Dienst | URL |
|---|---|
| Konsensus-RPC | `https://rpc.qore.host` (WebSocket: `wss://rpc.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` (Chain-ID `9801`) |
| SVM JSON-RPC (nur lesend) | `https://svm.qore.host` |
| Block-Explorer | [explore.qore.network](https://explore.qore.network) |

Für hohe Lasten oder Produktions-Workloads (Börsen, Indexer) betreiben Sie einen eigenen Node, wie unten beschrieben.

Die öffentlichen Hosts werden gemeinsam genutzt und unterliegen Limits (Anfragerate, SVM-RPC-Größen, EVM-Filter); `eth_call` und die Gasschätzung laufen über den EVM-JSON-RPC-Host. Siehe [Limits der öffentlichen Endpunkte](/appendix/networks#public-limits).

---

## Installation

Installieren Sie das `qorechaind`-Binary entweder aus dem offiziellen vorkompilierten Bundle oder durch Kompilieren aus dem Quellcode.

### Vorkompiliertes Binary-Bundle (linux/amd64)

Die maßgebliche Quelle für das aktuelle Binary ist das **Mainnet-Manifest**, eine JSON-Datei, die live unter `https://download.qore.host/mainnet/latest.json` aktualisiert wird. Sie enthält die aktuelle Binary-URL und den SHA-256-Wert, die aktuelle Genesis-URL/den SHA-256-Wert/die Größe, die aktuellen Peers und Seeds, den P2P-Port, einen State-Sync-Vertrauenspunkt sowie die minimal kompatible Chain-Version. Rufen Sie sie ab und verwenden Sie ihre Werte, anstatt eine Binary-Version oder Prüfsumme in Ihren Installationsskripten fest zu hinterlegen — diese veralten, sobald ein neues Release erscheint:

```bash
curl -s https://download.qore.host/mainnet/latest.json -o latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib
```

Bevor Sie einen Node starten oder austauschen, prüfen Sie das entpackte Release mit `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs`, ausgeführt als der Benutzer des Nodes. Ersetzen Sie bei einem Upgrade `qorechaind` und den gesamten Ordner `lib/`; der Zustand bleibt erhalten.

Das Bundle enthält `qorechaind` sowie die benötigten Shared Libraries (`libqorepqc.so`, `libqoresvm.so`, `libwasmvm.x86_64.so` und, ab v3.2.8, `libwasmvmqore_v1.x86_64.so`). Kopieren Sie das gesamte Verzeichnis `lib/`, nicht einzelne Dateien.

:::caution Halten Sie Ihren Node aktuell — v3.2.3, dann v3.2.4
Full Nodes müssen dem live laufenden Release des Netzwerks folgen — installieren Sie stets das Binary, auf das das Manifest verweist, und pinnen Sie kein altes fest. Ein Node, der jetzt beitritt, benötigt **v3.3.0**. Das aktuelle Manifest (gelesen am 22. Dezember 2026) ist **v3.3.0** mit `minCompatible` **3.2.10** und `upgradeHeight` **4.881.500**: Das Mainnet hat v3.3.0 dort am 22. Dezember 2026 über den Governance-Vorschlag 22 angewendet (Blockzeit 09:50:19 UTC), und ein Node, der noch auf v3.2.10 war, hielt bei dieser Höhe mit `UPGRADE "v3.3.0" NEEDED` an, bis er mit dem neuen Binary neu gestartet wurde. Das Bundle ist `qorechaind-v3.3.0-linux-amd64.tar.gz` (109.615.585 Bytes, SHA-256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`). Kopieren Sie das gesamte Verzeichnis `lib/` des Bundles, nicht Datei für Datei. Zu einem früheren Upgrade: Ein Node, der noch auf v3.2.7 läuft und v3.2.8 verpasst hat, hält bei Höhe 4.273.000 mit `UPGRADE "v3.2.8" NEEDED` an, und ein Node, der über diese Höhe synchronisiert, installiert das v3.2.8-Bundle (mit seinem gesamten Verzeichnis `lib/`) und startet neu (der Zustand bleibt erhalten). Frühere Governance-Upgrades im Mainnet waren **v3.1.94** bei Höhe 2.122.074 (die Emissions-Obergrenze), **v3.2.0** bei Höhe 2.981.742 (das EVM-Autorisierungsfenster und die v2-Hybridsignatur-Bytes), **v3.2.2** bei Höhe 3.556.788 (16. Oktober 2026, Vorschlag 7), **v3.2.3** bei Höhe 3.662.051 (20. Oktober 2026, Vorschlag 11), **v3.2.4** bei Höhe 3.742.566 (23. Oktober 2026, Vorschlag 13), **v3.2.5** bei Höhe 3.906.833 (29. Oktober 2026, Vorschlag 14), **v3.2.6** bei Höhe 4.020.000 (4. November 2026, Vorschlag 15), **v3.2.7** bei Höhe 4.164.600 (12. November 2026, Vorschlag 16), **v3.2.8** bei Höhe 4.273.000 (18. November 2026, Vorschlag 17), **v3.2.9** bei Höhe 4.420.000 (26. November 2026, Vorschlag 18), **v3.2.10** bei Höhe 4.653.500 (9. Dezember 2026, Vorschlag 21) und **v3.3.0** bei Höhe 4.881.500 (22. Dezember 2026, Vorschlag 22). v3.2.1 war ein node-lokales Release ohne Höhe. Die Transaktionssignierung blieb in v3.2.6 unverändert; v3.2.7 ergänzt den Textual-Signiermodus als zusätzliche Option. Ein Node, der frisch beitritt, benötigt das v3.3.0-Binary, das das Manifest nennt; bevorzugen Sie State Sync (unten) gegenüber einem Replay ab Genesis. Der veröffentlichte Chain-Daten-Snapshot liegt vor allen diesen Upgrade-Höhen, ein daraus wiederhergestellter Node muss sie daher replayen.

Setzen Sie `evm-chain-id = 9801` in `app.toml` (ein anderer Wert wird als Fehler protokolliert) und halten Sie die Systemuhr per NTP synchron: Ein Node hält an, wenn seine Uhr um mehr als 60 Sekunden abweicht. Prüfen Sie stets die Felder `"version"` und `"minCompatible"` des Manifests, bevor Sie `binary.url` vertrauen — das Manifest wird bewusst schrittweise ausgerollt (zuerst Testnet, dann Mainnet nach einer Bewährungsphase). Signaturformat, Adressen, Dezimalstellen, Memos und Gebühren haben sich in v3.2.3 oder v3.2.4 nicht geändert.

Das Testnet (`qorechain-diana`) läuft ebenfalls mit v3.3.0 (das Testnet hat v3.2.9 am 20. November 2026, v3.2.10 am 24. November 2026 und v3.3.0 am 8. Dezember 2026 angewendet; das Mainnet hat v3.2.10 am 9. Dezember 2026 und v3.3.0 am 22. Dezember 2026 angewendet). Kopieren Sie niemals ein Binary von einem Netzwerk ins andere: Folgen Sie stets dem Manifest des Netzwerks, das Sie betreiben.
:::

Wenn ein koordiniertes Upgrade angesetzt ist, nennt der Vorschlagstext die Höhe und weist Sie an, bis dahin auf dem vorherigen Release zu bleiben: Der Node hält bei dieser Höhe an, und Sie starten ihn mit dem neuen Binary neu. Lesen Sie den `status` des Vorschlags (`curl -s https://api.qore.host/cosmos/gov/v1/proposals/<id>`) sowie die Felder `version` und `upgradeHeight` des [Mainnet-Manifests](https://download.qore.host/mainnet/latest.json), bevor Sie ein Binary austauschen, und installieren Sie ein Upgrade-Binary niemals vor seiner Höhe: Ein Node, der es früh trägt, hält ebenfalls an. Am 12. November 2026 war kein Upgrade-Plan gesetzt (`curl -s https://api.qore.host/cosmos/upgrade/v1beta1/current_plan` lieferte `"plan": null`). Das letzte Upgrade, der Governance-Vorschlag 22, hat **v3.3.0** auf Höhe **4.881.500** am 22. Dezember 2026 angewendet (das davor, der beschleunigte Vorschlag 21, hat v3.2.10 auf Höhe 4.653.500 am 9. Dezember 2026 angewendet); das Manifest oben ist die maßgebliche Quelle dafür, was ein frischer Node installiert.

### Aus dem Quellcode kompilieren (nur für die Entwicklung)

```bash
git clone https://github.com/qorechain/qorechain-core.git
cd qorechain-core
CGO_ENABLED=1 go build -o qorechaind ./cmd/qorechaind/
```

Dies erzeugt das Community-Binary mit Stub-Keepern und ohne Post-Quantum-Signierer; es kann weder den Konsenszustand der Netzwerke reproduzieren noch hybrid-signierte Transaktionen erstellen. Um einen Node im Mainnet zu betreiben, installieren Sie das oben genannte Release-Binary. Die vollständigen Voraussetzungen (Go 1.26+, CGO, native Bibliotheken) finden Sie unter [Building from Source](/developer-guide/building-from-source).

### Node initialisieren

```bash
qorechaind init my-node --chain-id qorechain-vladi
```

Dies erstellt die Standard-Konfigurations- und Datenverzeichnisse unter `~/.qorechaind/`.

---

## Genesis herunterladen

Ersetzen Sie Ihre lokale Genesis-Datei durch die offizielle Mainnet-Genesis, unter Verwendung der URL und des SHA-256-Werts aus dem oben abgerufenen Manifest:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

Dieselbe Datei wird auch live von der Chain selbst ausgeliefert — Sie können den Download dagegen gegenprüfen:

```bash
curl -s https://rpc.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

Diese Datei definiert den Anfangszustand des Vladi-Mainnets, einschließlich des Genesis-Validator-Sets, der Token-Zuteilungen (TGE bei Genesis) und der Modulparameter.

---

## Peers konfigurieren

Bearbeiten Sie Ihre Node-Konfiguration, um sich mit den öffentlichen Mainnet-Sentry-Nodes zu verbinden. Lesen Sie die aktuellen Peer- und Seed-Listen aus dem Manifest, anstatt Node-IDs und Hosts fest zu hinterlegen — diese rotieren:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Öffnen Sie `~/.qorechaind/config/config.toml` und setzen Sie die Felder `persistent_peers` (und `seeds`) auf diese Werte:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Setzen Sie außerdem den minimalen Gaspreis in `~/.qorechaind/config/app.toml` (die Gebührenuntergrenze des Netzwerks beträgt **0.1uqor**):

```toml
minimum-gas-prices = "0.1uqor"
```

### Empfohlene Einstellungen

Ein Full Node legt die Blockzeit nicht fest — das tun die Validatoren (das Mainnet erzeugt derzeit etwa alle 4,8 Sekunden einen Block). Belassen Sie die Konsensus-Timeouts bei ihren Standardwerten, es sei denn, Sie betreiben einen Validator und haben von der Validatorengruppe Werte erhalten. Eine nützliche Mempool-Einstellung für einen öffentlichen RPC-Node in `config.toml`:

```toml
[mempool]
size = 5000
```

---

## Schneller Bootstrap (Snapshot oder State Sync)

Die Synchronisation ab Genesis kann lange dauern. Das Feld `stateSync` des Manifests enthält ein stündlich aktualisiertes Paar aus Vertrauenshöhe und -hash — verwenden Sie es, um State Sync zu konfigurieren, anstatt eine Höhe manuell nachzuschlagen:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

Ein neuer Node benötigt außerdem `trust_pq_hash` in `[statesync]`, weil das Mainnet ab Block 4.924.700 Post-Quanten-Blocksignaturen hat. Das Manifest enthält ihn nicht, und die Trust Height muss 4.924.700 oder höher sein: siehe [Einen Node betreiben](/developer-guide/running-a-node#fast-bootstrap).

Setzen Sie anschließend den Abschnitt `[statesync]` von `config.toml` mit diesen Werten — den vollständigen Ablauf, einschließlich eines manuellen, RPC-basierten Fallbacks, falls Sie einen Vertrauenspunkt selbst ableiten müssen, finden Sie unter [Running a Node](/developer-guide/running-a-node).

Ein Chain-Daten-Snapshot ist ebenfalls im Manifest aufgeführt (`snapshot.url`, `snapshot.sha256`, `snapshot.height`). Lesen Sie die Werte aus dem Manifest, anstatt einen Dateinamen oder eine Höhe fest zu hinterlegen, da ein neuer Snapshot den alten ablöst. Der Snapshot ist groß (zig Gigabyte) und wurde, wie im Oktober 2026 veröffentlicht, bei Höhe 1.966.629 (21. August 2026) erstellt — vor jeder oben aufgeführten Upgrade-Höhe —, sodass ein daraus wiederhergestellter Node diese Upgrades replayen muss; State Sync ist in der Regel schneller und vermeidet das:

```bash
SNAPSHOT_URL=$(jq -r .snapshot.url latest.json)
SNAPSHOT_SHA256=$(jq -r .snapshot.sha256 latest.json)

curl -fsSL "$SNAPSHOT_URL" -o snapshot.tar.gz
echo "${SNAPSHOT_SHA256}  snapshot.tar.gz" | sha256sum -c -

tar xzf snapshot.tar.gz -C ~/.qorechaind/
```

---

## Node starten

Starten Sie Ihren Node, um mit der Synchronisation mit dem Netzwerk zu beginnen:

```bash
qorechaind start --minimum-gas-prices=0.1uqor
```

Der Node verbindet sich mit Peers und beginnt, Blöcke herunterzuladen (ab Genesis oder ab der Snapshot-Höhe, falls Sie einen Snapshot eingespielt haben).

---

## Synchronisationsstatus prüfen

Überprüfen Sie, ob Ihr Node zum neuesten Block aufholt:

```bash
curl localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — Der Node synchronisiert noch. Warten Sie, bis er aufgeholt hat.
* `false` — Der Node ist vollständig synchronisiert und verarbeitet neue Blöcke.

Sie können auch die aktuelle Blockhöhe prüfen:

```bash
curl localhost:26657/status | jq '.result.sync_info.latest_block_height'
```

Bestätigen Sie, dass Sie im richtigen Netzwerk sind — das Feld `network` sollte `qorechain-vladi` melden:

```bash
curl localhost:26657/status | jq '.result.node_info.network'
```

---

## Monitoring

QoreChain stellt mehrere Endpunkte zur Überwachung von Node-Gesundheit und -Leistung bereit.

### Prometheus-Metriken

Rohmetriken sind verfügbar unter:

```
http://localhost:26660/metrics
```

Diese Metriken können von jedem Prometheus-kompatiblen Collector gescrapt werden.

### Grafana-Dashboards

Beim Betrieb über Docker Compose ist Grafana verfügbar unter:

```
http://localhost:3001
```

Legen Sie beim ersten Login eigene Zugangsdaten fest, wenn Sie dazu aufgefordert werden — belassen Sie es nicht bei den Standardwerten. Vorkonfigurierte Dashboards zeigen Blockproduktion, Transaktionsdurchsatz, Peer-Verbindungen und Ressourcennutzung an.

### REST-Health-Check

Die REST-API bietet einen schnellen Status-Endpunkt:

```
http://localhost:1317
```

---

## Port-Referenz

| Port    | Protokoll | Beschreibung                                             |
| ------- | --------- | ------------------------------------------------------- |
| `26657` | TCP       | RPC — Transaktionen abfragen und broadcasten             |
| `26656` | TCP       | P2P — Peer-to-Peer-Netzwerkkommunikation                 |
| `1317`  | HTTP      | REST-API — Chain-Zustand per HTTP abfragen               |
| `9090`  | gRPC      | gRPC-API — programmatischer Chain-Zugriff                |
| `8545`  | HTTP      | EVM JSON-RPC — Ethereum-kompatibles RPC (Chain-ID `9801`) |
| `8546`  | WebSocket | EVM WebSocket — EVM-Event-Abonnements in Echtzeit        |
| `8899`  | HTTP      | SVM RPC: Solana-kompatibles RPC (nur lesend; die SVM-Transaktionsspur ist im Mainnet geschlossen) |
| `26660` | HTTP      | Prometheus-Metriken-Endpunkt                              |

---

## Netzwerk-Fakten

| Feld              | Wert                                    |
| ----------------- | ---------------------------------------- |
| Chain-ID          | `qorechain-vladi`                        |
| EVM-Chain-ID      | `9801` (hexadezimal `0x2649`)            |
| Chain-Version     | v3.3.0 (angewendet bei Höhe 4.881.500 am 22. Dezember 2026) |
| Live seit         | Erstmals am 7. Juni 2026 gestartet; erster Block der aktuellen Chain am 29. Juni 2026 |
| Blockzeit         | etwa 4,8 Sekunden (gemessener Durchschnitt) |
| Token             | QOR (`uqor`, 10^6 Mikroeinheiten = 1 QOR) |
| Minimaler Gaspreis | `0.1uqor`                                |
| Account-Präfix    | `qor`                                    |
| Validator-Präfix  | `qorvaloper`                             |
| SDK               | Cosmos SDK v0.53                         |

---

## Nächste Schritte

* [Running a Node](/developer-guide/running-a-node) — Einen Full/RPC-Node für Börsen und Integratoren betreiben
* [Exchange & Integrator Guide](/developer-guide/exchange-integration) — Einzahlungen, Auszahlungen und Monitoring
* [Running a Validator](/developer-guide/running-a-validator) — Einen Validator erstellen und betreiben
* [Wallet Setup](/getting-started/wallet-setup) — Eine Wallet für das Mainnet konfigurieren
* [Your First Transaction](/getting-started/first-transaction) — Ihre erste QOR-Überweisung senden
* [Verbindung zum Testnet](/getting-started/connecting-to-testnet) — Dem Diana-Testnet zum kostenlosen Testen beitreten
* [Networks](/appendix/networks) — Chain-IDs, Ports und die vollständige Netzwerk-Referenz
