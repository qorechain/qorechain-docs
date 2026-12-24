---
slug: /appendix/networks
title: Netzwerke
sidebar_label: Netzwerke
sidebar_position: 4
---

# Netzwerke

Eine konsolidierte Referenz für die QoreChain-Netzwerke — Chain-Identifikatoren, EVM-Chain-IDs, Token-Denomination, Adresspräfixe, öffentliche Endpunkte und Standard-Service-Ports.

## Netzwerke auf einen Blick

| | Mainnet | Testnet |
|---|---|---|
| **Status** | Live | Aktives Testnet |
| **Cosmos-Chain-ID** | `qorechain-vladi` | `qorechain-diana` |
| **EVM-Chain-ID (EIP-155)** | **9801** (hex `0x2649`) | **9800** (hex `0x2648`) |
| **Live seit** | Erster öffentlicher Start am 7. Juni 2026. Die Chain wurde später neu gestartet: Block 1 der aktuellen Chain ist vom 29. Juni 2026, 17:03 UTC | 1. Juli 2026 (seitdem durchgehend; kein Reset) |
| **Chain-Version** | v3.3.0 (angewendet bei Höhe 4.881.500, 22. Dezember 2026, Governance-Vorschlag 22). v3.2.10 wurde bei Höhe 4.653.500 am 9. Dezember 2026 angewendet (beschleunigter Governance-Vorschlag 21), v3.2.9 wurde bei Höhe 4.420.000 am 26. November 2026 angewendet (Vorschlag 18), v3.2.8 bei Höhe 4.273.000 am 18. November 2026 (Vorschlag 17), v3.2.7 bei Höhe 4.164.600 am 12. November 2026 (Vorschlag 16), v3.2.6 bei Höhe 4.020.000 am 4. November 2026 (Vorschlag 15), v3.2.5 bei Höhe 3.906.833 am 29. Oktober 2026, v3.2.4 bei Höhe 3.742.566 am 23. Oktober 2026 und v3.2.3 bei Höhe 3.662.051 am 20. Oktober 2026 | v3.3.0 (angewendet bei Höhe 11.529.500, 8. Dezember 2026, per beschleunigtem Testnet-Governance-Vorschlag 73; das Testnet hat es zuerst übernommen, das Mainnet folgte am 22. Dezember 2026). v3.2.10 wurde bei Höhe 10.654.800 am 24. November 2026 angewendet (Vorschlag 43), v3.2.9 bei Höhe 10.424.000 am 20. November 2026 (Vorschlag 39), v3.2.8 bei Höhe 9.929.500 am 12. November 2026, v3.2.7 bei Höhe 9.594.600 am 6. November, v3.2.6 bei Höhe 8.970.638 am 27. Oktober, v3.2.5 bei 8.890.800 am 26. Oktober und v3.2.4 bei 8.337.253 am 19. Oktober |
| **Blockzeit (gemessener Durchschnitt)** | etwa 4,8 s | etwa 1,5 s |
| **Blocksignaturen der Validatoren** | Ed25519, und ab Block 4.924.700 (24. Dezember 2026) zusätzlich ML-DSA-65; ab diesem Block verpflichtend | Ed25519, und ab Block 11.572.700 (9. Dezember 2026) zusätzlich eine verpflichtende ML-DSA-65-Signatur |
| **Release-Manifest** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **Framework** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **Minimaler Gaspreis** | `0.1uqor` | `0.1uqor` |
| **Testtoken** | Keine | Fest-Token fUSD, fETH und fBTC (ohne Wert; siehe [Faucet](/dashboard/faucet#fest-tokens)) |
| **Verbindungsanleitung** | [Verbindung zum Mainnet](/getting-started/connecting-to-mainnet) | [Verbindung zum Testnet](/getting-started/connecting-to-testnet) |

Beide Manifeste sind die maßgebliche Quelle für das Release, das ein neuer Node ausführen sollte. Beide Netzwerke erhalten koordinierte Upgrades über die Governance, daher enthält jedes Manifest die `upgradeHeight` seines aktuellen Releases und eine `minCompatible`-Version. Ein neuer Node benötigt auf beiden Netzwerken v3.3.0, mit dem Bundle, das im Manifest des jeweiligen Netzwerks genannt ist. Am 22. Dezember 2026 gelesen, hatte das Mainnet-Manifest `version` 3.3.0, `minCompatible` 3.2.10, `upgradeHeight` 4881500 und das Bundle `qorechaind-v3.3.0-linux-amd64.tar.gz` (109.615.585 Bytes, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`); das Testnet-Manifest (ebenfalls am 22. Dezember 2026 gelesen) hatte `version` und `minCompatible` 3.3.0, `upgradeHeight` 11529500 und das Bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 Bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Das Testnet erhält jedes Release zuerst, daher muss ein Node, der einem der beiden Netzwerke beitritt, weiterhin seinem eigenen Manifest folgen. Ein Node, der noch auf v3.2.10 war, hielt auf Mainnet-Höhe 4.881.500 mit `UPGRADE "v3.3.0" NEEDED` an. Frühere Messungen: Am 11. Dezember 2026 hatte das Mainnet-Manifest `version` 3.2.10, `minCompatible` 3.2.9, `upgradeHeight` 4653500 und das Bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111.889.348 Bytes, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`); am 29. November 2026 nannte das Mainnet-Manifest `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111.751.202 Bytes, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000) und das Testnet-Manifest `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 Bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800); am 19. November 2026 nannte das Mainnet-Manifest das Bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 Bytes, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000); am 12. November 2026 hatte es `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` genannt (99.472.930 Bytes, `upgradeHeight` 4164600), dasselbe Bundle, das das Testnet-Manifest am 7. November 2026 nannte, als das Testnet v3.2.7 ausführte. Lesen Sie den aktuellen Bundle-Namen und die Prüfsumme aus dem Manifest, und siehe [Verbindung zum Testnet](/getting-started/connecting-to-testnet). Kopieren Sie niemals eine Binärdatei zwischen den Netzwerken.

## Öffentliche Endpunkte {#public-endpoints}

Alle öffentlichen Endpunkte werden über HTTPS bereitgestellt.

| Dienst | Mainnet | Testnet |
|---|---|---|
| Konsens-RPC | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| Konsens-WebSocket | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| Cosmos REST (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| EVM WebSocket | — | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (Solana-kompatibel) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| Block-Explorer | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (auf Testnet umschalten) |
| Downloads (Binary / Genesis / Snapshot) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
Der öffentliche SVM-Endpunkt des Mainnets ist **nur lesend**. Zu SVM-Transaktionen im Testnet siehe [SVM im Testnet](/developer-guide/svm-testnet-v329). Für umfangreiche oder produktive Workloads sollten Sie einen eigenen Node betreiben — siehe [Betrieb eines Nodes](/developer-guide/running-a-node). Es gibt keinen öffentlichen nativen gRPC-Endpunkt (die REST-Hosts beantworten gRPC-web; siehe [REST-/gRPC-Endpunkte](/api-reference/rest-grpc-endpoints)) und keinen öffentlichen Mainnet-EVM-WebSocket. Auf den öffentlichen EVM-Endpunkten akzeptiert `eth_getLogs` höchstens 10.000 Blöcke pro Abfrage, und `txpool_content` ist deaktiviert (ein selbst betriebener Node stellt den vollständigen Namespace bereit); siehe [eth_-Namespace](/api-reference/json-rpc-eth_-namespace).
:::

### Verlauf auf dem öffentlichen Konsens-RPC {#rpc-history}

Die öffentlichen Konsens-RPC-Nodes halten einen begrenzten Verlauf vor, und ihr Block- und Transaktionsindex beginnt dort, wo der bereitstellende Node zuletzt mit der Indexierung begonnen hat (bei einem per State Sync neu aufgebauten Node ist das die State-Sync-Höhe), nicht bei Block 1. `/status` meldet `earliest_block_height`, und `/block` darunter antwortet mit einem ausdrücklichen Fehler „nicht verfügbar“. `/block_search` und `/tx_search` tun das nicht: Eine Abfrage für Höhen unterhalb des Indexbeginns liefert `total_count` `0` ohne Fehler. Ein leeres Suchergebnis eines öffentlichen RPC beweist daher nicht, dass auf diesen Höhen nichts geschehen ist. Im Testnet beginnt der Index derzeit mehrere Millionen Blöcke nach dem Genesis. Für den vollständigen Verlauf fragen Sie einen Archive-Node ab, den Sie selbst betreiben (mit `pruning = "nothing"` und dem Transaktionsindexer ab dem Genesis), oder nutzen Sie den Block-Explorer.

:::tip
Wenn ein Skript von einem öffentlichen Endpunkt `403 Forbidden` erhält, setzen Sie einen expliziten `User-Agent`-Header (der Standard-Agent von Pythons `urllib` wird blockiert; `requests`, `curl` sowie Node- und Go-Clients funktionieren unverändert).
:::

:::caution SVM-Transaktionspfad im Mainnet geschlossen, im Testnet offen
Auf `qorechain-vladi` ist der SVM-Ausführungspfad **geschlossen** (`GET /qorechain/svm/v1/params` zeigte am 29. November 2026 `enabled` `false`). Das schließt das Einreichen über Ihren eigenen Node ein; verwenden Sie dort daher die Cosmos- oder EVM-Schnittstellen. Auf `qorechain-diana` ist der Pfad **offen** (`enabled` `true`). Siehe [SVM-Entwicklung](/developer-guide/svm-development) und [SVM im Testnet](/developer-guide/svm-testnet-v329).
:::

## Limits der öffentlichen Endpunkte {#public-limits}

Die öffentlichen Hosts werden gemeinsam genutzt und unterliegen daher Limits. Arbeiten Sie innerhalb dieser Limits, oder betreiben Sie für höhere Lasten einen eigenen Node (siehe [Betrieb eines Nodes](/developer-guide/running-a-node)).

- **Anfragerate.** Die Testnet-Hosts akzeptieren 1.200 Anfragen pro 60 Sekunden von einer IP-Adresse; darüber hinaus wird die Adresse für 60 Sekunden gesperrt.
- **SVM-JSON-RPC.** `getSignaturesForAddress` liefert höchstens 1.000 Einträge pro Aufruf, ein Batch enthält höchstens 100 Anfragen, und ein Request-Body ist höchstens 1 MB groß.
- **EVM-Filter.** Ein Client kann höchstens 16 Filter gleichzeitig halten. Das Limit wird in beiden Netzwerken pro Nutzer gezählt (im Mainnet seit dem Upgrade v3.2.8 vom 18. November 2026).
- **EVM-Ausführung über JSON-RPC.** Um einen Contract ohne Transaktion aufzurufen oder Gas zu schätzen, verwenden Sie `eth_call` und `eth_estimateGas` auf dem EVM-JSON-RPC-Host (`evm.qore.host`, `evm-testnet.qore.host`). Die REST-Routen unter `/cosmos/evm/vm/v1/` für `eth_call`, `estimate_gas` und Tracing sowie ihre gRPC-web-Formen sind auf den öffentlichen Endpunkten nicht verfügbar und antworten mit 403. Auch die Debug- und Trace-APIs werden auf den öffentlichen Endpunkten nicht angeboten: Betreiben Sie dafür einen eigenen Node. Die Cosmos-Transaktionssimulation (`/cosmos/tx/v1beta1/simulate`) bleibt verfügbar, sodass Wallets, die Gas per Simulation schätzen, darunter Keplr, weiterhin funktionieren.

## Token und Adressen

| Element | Wert |
|---|---|
| **Anzeige-Denom** | QOR |
| **Basis-Denom** | uqor (1 QOR = 10⁶ uqor) |
| **Dezimalstellen nach Schnittstelle** | Cosmos **6** (`uqor`) · EVM **18** (wei-artig; 1 uqor = 10¹² wei) · SVM **9** (lamports; 1 uqor = 1.000 lamports) |
| **HD-Coin-Type (BIP-44)** | `118` |
| **Bech32-Kontopräfix** | `qor` (z. B. `qor1...`) |
| **Bech32-Validator-Präfix** | `qorvaloper` (z. B. `qorvaloper1...`) |

Die drei Schnittstellen stellen **ein einheitliches natives QOR-Guthaben** bereit: Derselbe Schlüssel kontrolliert dieselben Mittel unter seinen Adressformen `qor1...` (Cosmos), `0x...` (EVM) und base58 (SVM).

## Standard-Ports

Dies sind die Standard-Service-Ports, die ein selbst betriebener QoreChain-Node bereitstellt.

| Dienst | Port |
|---|---|
| Cosmos RPC | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| EVM JSON-RPC | 8545 |
| EVM JSON-RPC (WebSocket) | 8546 |
| SVM (Solana-kompatibel) JSON-RPC | 8899 |
| Prometheus-Metriken | 26660 |

## Endpunkte und Zugriff

- Für Node-Verbindung, Peers, Genesis und Snapshots folgen Sie [Verbindung zum Mainnet](/getting-started/connecting-to-mainnet) oder [Verbindung zum Testnet](/getting-started/connecting-to-testnet).
- Für den programmatischen Zugriff aus einer Anwendung verwenden Sie das [QoreChain SDK](/sdk/overview), das die Netzwerkkonfiguration für Sie auflöst.
- Der öffentliche **Block-Explorer** ist unter [explore.qore.network](https://explore.qore.network) erreichbar; das Dashboard unter [dashboard.qorechain.io](https://dashboard.qorechain.io) enthält eine eigene Explorer-Ansicht, und der Testnet-**Faucet** ist dort erreichbar (siehe [Dashboard-Faucet](/dashboard/faucet)).
- Diese Dokumentation wird unter [docs.qorechain.io](https://docs.qorechain.io) veröffentlicht.

## Zu MetaMask hinzufügen

Um ein QoreChain-Netzwerk zu einem EVM-Wallet wie MetaMask hinzuzufügen, verwenden Sie die obigen EVM-Chain-IDs — **9801** für das Mainnet mit `https://evm.qore.host` und **9800** für das Testnet mit `https://evm-testnet.qore.host` — mit `https://explore.qore.network` als Block-Explorer-URL. Siehe [Wallet-Einrichtung](/getting-started/wallet-setup) für die Schritt-für-Schritt-Anleitung.

## Verwandte Themen

* [Verbindung zum Mainnet](/getting-started/connecting-to-mainnet) — dem laufenden `qorechain-vladi`-Netzwerk beitreten.
* [Verbindung zum Testnet](/getting-started/connecting-to-testnet) — dem Diana-Testnet beitreten.
* [Exchange- & Integrator-Leitfaden](/developer-guide/exchange-integration) — Einzahlungen, Auszahlungen und Node-Betrieb für Integratoren.
* [Chain-Parameter](/appendix/chain-parameters) — kanonische Chain-Konfiguration.
* [SDK-Überblick](/sdk/overview) — Netzwerkkonfiguration aus dem Code auflösen.
