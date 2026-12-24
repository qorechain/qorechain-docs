---
slug: /getting-started/connecting-to-testnet
title: Verbindung zum Testnet
sidebar_label: Verbindung zum Testnet
sidebar_position: 4
---

# Verbindung zum Testnet

Treten Sie dem laufenden QoreChain-Diana-Testnet bei, indem Sie Ihren Node mit der korrekten Genesis-Datei, den richtigen Peers und Netzwerkeinstellungen konfigurieren.

:::note
Diese Seite behandelt das **`qorechain-diana`**-Testnet (EVM-Chain-ID **9800**). Das Mainnet (**`qorechain-vladi`**, EVM-Chain-ID **9801**; erstmals am 7. Juni 2026 gestartet; erster Block der aktuellen Chain am 29. Juni 2026) läuft seit dem 22. Dezember 2026 mit dem Release **v3.3.0** und hat eine eigene Seite **Verbindung zum Mainnet** mit separater Genesis, eigenen Peers und Verbindungsdetails. Das Testnet hat es zuerst übernommen: Es läuft seit dem 8. Dezember 2026 (Höhe 11.529.500) mit **v3.3.0**, nach v3.2.10 ab dem 24. November (v3.2.9 lief ab dem 20. November, v3.2.8 ab dem 12. November, v3.2.7 ab dem 6. November und v3.2.6 ab dem 27. Oktober); sein Release-Manifest finden Sie unter [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json).
:::

## Öffentliche Endpunkte

Wenn Sie lediglich **das Testnet abfragen oder Transaktionen broadcasten** möchten, verwenden Sie die öffentlichen Endpunkte:

| Dienst | URL |
|---|---|
| Konsens-RPC | `https://rpc-testnet.qore.host` (WebSocket: `wss://rpc-testnet.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm-testnet.qore.host` (Chain-ID `9800`) |
| EVM WebSocket | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (Solana-kompatibel) | `https://svm-testnet.qore.host` |
| Block-Explorer | [explore.qore.network](https://explore.qore.network) (auf Testnet umschalten) |

Testnet-QOR erhalten Sie über den [Dashboard-Faucet](/dashboard/faucet), der auch die reinen Testnet-[Fest-Testtoken](/dashboard/faucet#fest-tokens) (fUSD, fETH, fBTC; ohne Wert) senden kann.

Für das Testnet gibt es einen öffentlichen EVM JSON-RPC. Um Ergebnisse unabhängig zu prüfen, betreiben Sie Ihren eigenen Node: siehe [die FAQ](/appendix/faq#testnet-second-evm-rpc).

Die öffentlichen Hosts werden gemeinsam genutzt und unterliegen Limits (Anfragerate, SVM-RPC-Größen, EVM-Filter); `eth_call` und die Gasschätzung laufen über den EVM-JSON-RPC-Host. Siehe [Limits der öffentlichen Endpunkte](/appendix/networks#public-limits).

---

## Installation

Die maßgebliche Quelle für das aktuelle Testnet-Binary, die Genesis, die Peers und den State-Sync-Trust-Point ist das **Testnet-Manifest**, das live unter `https://download.qore.host/testnet/latest.json` aktualisiert wird. Es hat dasselbe Layout wie das Mainnet-Manifest, die Installationsschritte sind also dieselben — rufen Sie es ab und verwenden Sie dessen Werte, statt eine Version oder Prüfsumme fest zu codieren:

```bash
curl -s https://download.qore.host/testnet/latest.json -o latest.json
jq -r '.version, .minCompatible, .upgradeHeight' latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib

qorechaind init my-node --chain-id qorechain-diana
```

Das Testnet erhält koordinierte Upgrades über Governance-Vorschläge, daher enthält sein Manifest eine `upgradeHeight`, und `minCompatible` entspricht der aktuellen Version. Ein Node, der jetzt beitritt, benötigt das im Manifest genannte Release, nämlich **v3.3.0** (Höhe 11.529.500, beschleunigter Testnet-Governance-Vorschlag 73, 8. Dezember 2026). Am 11. Dezember 2026 gelesen, hatte das Manifest `version` 3.3.0, `minCompatible` 3.3.0 und `upgradeHeight` 11529500, und sein Binary war `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 Bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Kopieren Sie den gesamten Ordner `lib/` des Bundles und lesen Sie `version`, `minCompatible`, `upgradeHeight` sowie Bundle-Name, Größe und sha256 aus dem Manifest. Am 29. November 2026 (v3.2.10) lautete das Manifest `version` 3.2.10, `minCompatible` 3.2.10 und `upgradeHeight` 10654800, und sein Binary war `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 Bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`). Am 12. November 2026 (v3.2.8) lautete das Manifest `version` 3.2.8, `minCompatible` 3.2.8 und `upgradeHeight` 9929500, und sein Binary war `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 Bytes, SHA-256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Zur Orientierung: Am 7. November 2026 (v3.2.7) lautete das Manifest `version` 3.2.7, `minCompatible` 3.2.7 und `upgradeHeight` 9594600, und sein Binary war `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 Bytes, SHA-256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Halten Sie die Systemuhr per NTP synchronisiert.

**Node noch auf v3.2.7.** Er hält bei Höhe 9.929.500 an. Ersetzen Sie `qorechaind` und kopieren Sie den gesamten Ordner `lib/` aus dem v3.2.8-Bundle (er fügt eine Bibliothek neben den vorhandenen hinzu), starten Sie ihn dann neu: Der Zustand bleibt erhalten, ein erneuter Sync ist nicht nötig.

| Release | Testnet-Höhe | Angewendet am |
| --- | --- | --- |
| v3.2.2 | 6.905.034 | 2. Oktober 2026 |
| v3.2.3 | 8.003.746 | 15. Oktober 2026 |
| v3.2.4 | 8.337.253 | 19. Oktober 2026 |
| v3.2.5 | 8.890.800 | 26. Oktober 2026 |
| v3.2.6 | 8.970.638 | 27. Oktober 2026 (16:58 UTC) |
| v3.2.7 | 9.594.600 | 6. November 2026 (gegen 15:00 UTC) |
| v3.2.8 | 9.929.500 | 12. November 2026 (gegen 03:35 UTC) |
| v3.2.9 | 10.424.000 | 20. November 2026 (gegen 08:58 UTC) |
| v3.2.10 | 10.654.800 | 24. November 2026 (gegen 07:32 UTC) |
| v3.3.0 | 11.529.500 | 8. Dezember 2026 (gegen 22:33 UTC) |

Das Testnet übernimmt jedes Release vor dem Mainnet. Das Mainnet hat v3.2.4 am 23. Oktober 2026 bei Höhe 3.742.566, v3.2.5 am 29. Oktober 2026 bei Höhe 3.906.833 (Governance-Vorschlag 14), v3.2.6 am 4. November 2026 bei Höhe 4.020.000 (Governance-Vorschlag 15), v3.2.7 am 12. November 2026 bei Höhe 4.164.600 (Governance-Vorschlag 16), v3.2.8 bei Höhe 4.273.000 am 18. November 2026 (Governance-Vorschlag 17), v3.2.9 bei Höhe 4.420.000 am 26. November 2026 (Governance-Vorschlag 18), v3.2.10 bei Höhe 4.653.500 am 9. Dezember 2026 (Governance-Vorschlag 21) und v3.3.0 bei Höhe 4.881.500 am 22. Dezember 2026 (Governance-Vorschlag 22) angewendet. Das Testnet hat v3.3.0 zuerst übernommen, am 8. Dezember 2026. Ab Block 11.572.700 (9. Dezember 2026) muss ein Testnet-Validator neben Ed25519 auch mit ML-DSA-65 signieren; Für Mainnet-Validatoren gilt dasselbe ab Block 4.924.700 (24. Dezember 2026). Die Manifeste sind getrennt; kopieren Sie daher niemals ein Binary von einem Netzwerk ins andere (die Ergänzungen sind in der [Versionshistorie](/appendix/version-history#v330) aufgeführt).

---

## Genesis herunterladen

Ersetzen Sie Ihre lokale Genesis-Datei durch die offizielle Testnet-Genesis, und verwenden Sie dafür die URL und den SHA-256 aus dem oben abgerufenen Manifest:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

Dieselbe Datei wird auch live von der Chain selbst ausgeliefert:

```bash
curl -s https://rpc-testnet.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

Diese Datei definiert den Anfangszustand des Diana-Testnets, einschließlich des Validator-Sets, der Token-Zuteilungen und der Modulparameter.

:::note Das Testnet wird an Ort und Stelle aktualisiert
Diana läuft seit dem 1. Juli 2026 durchgehend und wird wie das Mainnet über Governance-Vorschläge aktualisiert. Das Testnet ist ein Staging-Netzwerk und kann ohne Vorankündigung zurückgesetzt werden: Wenn Ihr Node nicht mehr synchronisiert, prüfen Sie das Manifest und die Discord-Ankündigungen, laden Sie dann die Genesis erneut herunter und starten Sie mit einem frischen Datenverzeichnis. Der öffentliche Sentry behält nur aktuelle Blöcke, daher sollte ein neuer Node per State Sync (unten) starten, statt ab Genesis nachzuspielen.
:::

---

## Peers konfigurieren

Lesen Sie die aktuellen Peer- und Seed-Listen aus dem Manifest, statt Node-IDs und Hosts fest zu codieren:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Öffnen Sie `~/.qorechaind/config/config.toml` und setzen Sie die Felder `persistent_peers` (und `seeds`) auf diese Werte:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Setzen Sie außerdem die Gebührenuntergrenze in `~/.qorechaind/config/app.toml` (das Testnet verwendet denselben Mindest-Gaspreis von **0.1uqor** wie das Mainnet):

```toml
minimum-gas-prices = "0.1uqor"
```

### Empfohlene Einstellungen

Ein Full Node bestimmt die Blockzeit nicht selbst — das tun die Validatoren (das Testnet erzeugt derzeit etwa alle 1,5 Sekunden einen Block). Belassen Sie die Konsens-Timeouts bei ihren Standardwerten, es sei denn, Sie betreiben einen Validator und haben von der Validator-Gruppe Werte erhalten. Eine nützliche Mempool-Einstellung für einen öffentlichen RPC-Node, in der `config.toml`:

```toml
[mempool]
size = 5000
```

---

## Schneller Bootstrap (State Sync)

Das Feld `stateSync` des Manifests enthält ein regelmäßig aktualisiertes Trust-Height/Hash-Paar:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

Setzen Sie den Abschnitt `[statesync]` der `config.toml` mit diesen Werten und den `rpcServers` aus dem Manifest. Den vollständigen Ablauf finden Sie unter [Einen Node betreiben](/developer-guide/running-a-node).

### `trust_pq_hash` setzen {#trust-pq-hash}

Im Testnet benötigt State Sync außerdem `trust_pq_hash` in `[statesync]`: Ohne diesen Wert verweigert ein neuer Node den Start. Das Manifest enthält diesen Wert nicht, und das öffentliche Join-Skript setzt ihn nicht, fügen Sie ihn daher von Hand hinzu. Die Trust-Höhe muss 11.572.700 oder höher sein. Der Wert sind die letzten 32 Bytes von `keys.binding` (Base64 von 64 Bytes) aus der Route `pq_commit` bei Ihrer Trust-Höhe, geschrieben als 64 Hex-Zeichen:

```bash
curl -s "https://rpc-testnet.qore.host/pq_commit?height=${TRUST_HEIGHT}" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<the 64 hex characters>"
```

Die Route und die Form ihrer Antwort wurden am 11. Dezember 2026 vom Live-Endpunkt gelesen. Für diese Seite wurde kein Node mit dem Wert gestartet.

---

## Node starten

Starten Sie Ihren Node, um mit der Synchronisierung mit dem Netzwerk zu beginnen:

```bash
./qorechaind start
```

Der Node verbindet sich mit Peers und beginnt, Blöcke herunterzuladen (ab der Genesis oder ab der Trust-Height, wenn Sie State Sync verwenden). Die Dauer der initialen Synchronisierung hängt von der aktuellen Chain-Höhe und Ihrer Netzwerkgeschwindigkeit ab.

---

## Sync-Status prüfen

Überprüfen Sie, ob Ihr Node zum neuesten Block aufschließt:

```bash
curl localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — Der Node synchronisiert noch. Warten Sie, bis er aufgeholt hat.
* `false` — Der Node ist vollständig synchronisiert und verarbeitet neue Blöcke.

Sie können auch die aktuelle Blockhöhe prüfen:

```bash
curl localhost:26657/status | jq '.result.sync_info.latest_block_height'
```

---

## Monitoring

QoreChain stellt mehrere Endpunkte zur Überwachung von Node-Gesundheit und -Leistung bereit.

### Prometheus-Metriken

Rohmetriken sind verfügbar unter:

```
http://localhost:26660/metrics
```

Diese Metriken können von jedem Prometheus-kompatiblen Collector abgerufen (gescrapt) werden.

### Grafana-Dashboards

Bei Betrieb über Docker Compose ist Grafana verfügbar unter:

```
http://localhost:3001
```

Legen Sie beim ersten Login eigene Zugangsdaten fest, wenn Sie dazu aufgefordert werden — belassen Sie nicht die Standardwerte. Vorkonfigurierte Dashboards zeigen Blockproduktion, Transaktionsdurchsatz, Peer-Verbindungen und Ressourcennutzung an.

### REST-Health-Check

Die REST-API bietet einen schnellen Status-Endpunkt:

```
http://localhost:1317
```

---

## Port-Referenz

| Port    | Protokoll | Beschreibung                                       |
| ------- | --------- | -------------------------------------------------- |
| `26657` | TCP       | RPC — Transaktionen abfragen und broadcasten       |
| `26656` | TCP       | P2P — Peer-to-Peer-Netzwerkkommunikation           |
| `1317`  | HTTP      | REST-API — Chain-Zustand per HTTP abfragen         |
| `9090`  | gRPC      | gRPC-API — programmatischer Chain-Zugriff          |
| `8545`  | HTTP      | EVM JSON-RPC — Ethereum-kompatibles RPC (Chain-ID `9800`) |
| `8546`  | WebSocket | EVM WebSocket — EVM-Event-Abonnements in Echtzeit  |
| `8899`  | HTTP      | SVM RPC: Solana-kompatibles RPC (die SVM-Transaktions-Lane ist im Testnet offen; siehe [SVM im Testnet](/developer-guide/svm-testnet-v329)) |
| `26660` | HTTP      | Prometheus-Metriken-Endpunkt                       |

---

## Nächste Schritte

* [Wallet-Einrichtung](/getting-started/wallet-setup) — Konfigurieren Sie eine Wallet für das Testnet
* [Ihre erste Transaktion](/getting-started/first-transaction) — Senden Sie Ihre erste QOR-Überweisung
