---
slug: /introduction/what-is-qorechain
title: Was ist QoreChain?
sidebar_label: Was ist QoreChain?
sidebar_position: 1
---

# Was ist QoreChain?

QoreChain ist die erste Layer-1-Blockchain, die von Beginn an mit Post-Quanten-Kryptografie, KI-nativer Transaktionsverarbeitung und einer Triple-VM-Laufzeitumgebung gebaut wurde, die EVM-, QoreChain Native- (die CosmWasm-Laufzeitumgebung) und SVM-Programme auf einer einzigen Chain ausführt. Anstatt Quantenresistenz nachträglich in ein bestehendes Protokoll einzubauen, wurde QoreChain von Grund auf so konzipiert, dass es die Kontoautorisierung um Post-Quanten-Schutz ergänzt und gleichzeitig die Entwicklererfahrung und Interoperabilität liefert, die man von einer modernen Allzweck-Blockchain erwartet.

Das Mainnet (`qorechain-vladi`, EVM-Chain-ID **9801**) wurde erstmals am 7. Juni 2026 öffentlich gestartet; die Chain wurde später neu gestartet, und Block 1 der aktuellen Chain ist auf den 29. Juni 2026 datiert. Es läuft seit dem 22. Dezember 2026 in Chain-Version **v3.3.0** (bei Höhe 4.881.500 durch Governance-Vorschlag 22 angewendet; v3.2.10 ab dem 9. Dezember bei Höhe 4.653.500, Vorschlag 21). Ein öffentliches Testnet (`qorechain-diana`, EVM-Chain-ID **9800**, auf v3.3.0 seit dem 8. Dezember 2026) läuft parallel für Staging- und Integrationstests. Der native Token ist **QOR** (Anzeige) / **uqor** (Basis, 10^6), mit den Bech32-Präfixen `qor` für Konten und `qorvaloper` für Validatoren. Die Chain ist auf dem Cosmos SDK v0.53 aufgebaut.

## Kerninnovationen

### 1. Post-Quanten-Kryptografie

QoreChain verwendet das NIST-standardisierte ML-DSA-87 (Dilithium-5) für digitale Signaturen, ML-KEM-1024 für die Schlüsselkapselung und SHAKE-256 als Standard-Hash für die Commitments, die QoreChain selbst erzeugt und prüft. Hybridsignaturen sind nun auf dem Cosmos-Transaktionspfad **standardmäßig erforderlich**: Jede Transaktion auf dem Cosmos-Pfad muss eine Dilithium-5-Signatur (ML-DSA-87) als Transaktionserweiterung *neben* der klassischen secp256k1-Signatur (ECDSA) tragen. Ausschließlich klassische Cosmos-Transaktionen werden abgelehnt — der Downgrade-Pfad ist geschlossen (nur Genesis-Gentxs, Transaktionen zur PQC-Schlüsselregistrierung/-migration und ein Unjail von einem Operator-Konto ohne registrierten Schlüssel sind ausgenommen). Die EVM-Lane behält die Standardsignatur `eth_secp256k1`, sodass Ethereum-Tooling unverändert signiert, doch seit v3.2.0 wird eine EVM-Transaktion nur von einem Konto zugelassen, das einen registrierten ML-DSA-87-Schlüssel und ein offenes **EVM-Autorisierungsfenster** besitzt — eine begrenzte Berechtigung, die mit einer post-quanten-signierten Nachricht der Cosmos-Lane geöffnet wird (siehe [EVM-Autorisierungsfenster](/getting-started/first-transaction#evm-window)). Ein klassischer Schlüssel allein kann auf der EVM-Lane keine Gelder mehr bewegen. Ein Konto ist erst dann post-quanten-geschützt, wenn es seinen ML-DSA-87-Schlüssel registriert hat; diese erste Registrierung wird allein mit dem klassischen Schlüssel signiert (der dokumentierte Bootstrap), registrieren Sie ihn also, bevor das Konto nennenswerte Gelder hält. Drei governance-gesteuerte Durchsetzungsmodi (disabled, optional, required) bleiben verfügbar, aber der aktuelle Netzwerkstandard ist **required**. Ein Framework für Algorithmus-Agilität stellt sicher, dass Signaturschemata über Governance-Vorschläge aktualisiert werden können, wenn sich kryptografische Standards weiterentwickeln.

### 2. KI-native Verarbeitung

**PRISM** (Policy-driven Reinforcement-learning for Intelligent State Machines) ist eine On-Chain-Reinforcement-Learning-Schicht — ein Festkomma-PPO-Policy-Netzwerk mit 73,733 Parametern und Schutzschalter-Sicherheitsgrenzen —, die in den Block-Lebenszyklus eingebaut ist. Sie läuft derzeit im Beobachtungsmodus: Die Live-Netzwerke zeichnen alle 10 Blöcke Beobachtungen und Belohnungen auf, und es ist keine trainierte Policy geladen, sodass heute kein Konsensparameter von ihr abgestimmt wird. Statistische Isolation-Forest-Anomalieerkennung und mehrdimensionale Risikobewertung bewerten jede Transaktion in der Ante-Handler-Kette und kennzeichnen betrügerische Muster vor der Ausführung. Ein Gebührenschätzer schlägt Gebühren anhand der Netzwerkbedingungen vor; er ändert die Basisgebühr nicht. Sämtliche KI-Inferenz on-chain ist darauf ausgelegt, über Validatoren hinweg vollständig deterministisch zu sein — identische Eingaben erzeugen identische Ausgaben, ohne Abhängigkeit von externen Orakeln.

### 3. Triple-VM-Laufzeitumgebung

QoreChain ist die einzige Layer-1, die nativ drei virtuelle Maschinen innerhalb eines Konsenses ausführt:

* **EVM** — Vollständige Ethereum-Kompatibilität mit EIP-1559-Gaspreisbildung und JSON-RPC auf Port 8545. Stellen Sie Solidity-Verträge mit Standard-Tooling (Hardhat, Foundry, Remix) bereit.
* **QoreChain Native** — WebAssembly-Smart-Contracts in Rust geschrieben, mit vollständiger Lebenszyklusunterstützung (instantiate, execute, query, migrate).
* **SVM** — BPF-Programmbereitstellung und -ausführung mit einem Solana-kompatiblen JSON-RPC-Server auf Port 8899. Lesezugriffe funktionieren mit Solana-Clients in beiden Netzwerken; Transaktionen sind nur im Testnet offen (siehe [SVM im Testnet](/developer-guide/svm-testnet-v329)).

Cross-VM-Aufrufe ermöglichen den Laufzeitumgebungen die Kommunikation, aber nicht in jede Richtung. Im Testnet rufen EVM-Contracts und -Konten QoreChain Native und SVM über das CrossVM-Bridge-Precompile innerhalb einer Allowlist der Governance auf (Aufrufe in die SVM benötigen bei einem Konto ohne Code eine weitere Autorisierung), native Konten rufen alle drei mit `MsgCrossVMCall` auf, und QoreChain-Native-Contracts rufen die EVM auf. Ab v3.3.0 im Testnet können QoreChain-Native-Contracts auch die SVM aufrufen, und SVM-Programme können die anderen beiden nur aufrufen, wenn die Governance sie auflistet (am 11. Dezember 2026 war keines aufgeführt). Siehe [Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what). Im Mainnet kann heute kein Cross-VM-Aufruf ausgeführt werden: Die SVM-Lane ist geschlossen, kein EVM-Precompile ist aktiv und die Cross-VM-Aufrufnachricht ist abgeschaltet, und der QoreChain-Native-Code-Upload sowie die Instanziierung sind dort deaktiviert. Im Testnet ist die SVM-Lane offen, der QoreChain-Native-Code-Upload läuft über die Governance, und vier EVM-Precompiles sind aktiv.

### 4. Tokenomics mit begrenzter Emission

Die Burn-Engine definiert **vierzehn Burn-Quellen** (Gasgebühren, Vertragserstellung, KI-Servicegebühren, Bridge-Gebühren, Treasury-Rückkauf, fehlgeschlagene Transaktionen, xQORE-Strafen, automatisierter Rückkauf, der TGE-Burn, Rollup-Erstellung, Meilensteine der Transaktionsanzahl, AMM, Strafen für vorzeitiges Staking-Entsperren und Rollup-Slashing), die ein zentrales Burn-Buchhaltungsmodul speisen; im Mainnet haben bisher nur die Quellen Gasgebühren, fehlgeschlagene Transaktionen und Strafen für vorzeitiges Staking-Entsperren Burns verzeichnet. Alles, was in den Fee Collector fließt, wird aufgeteilt: **37 % an Validatoren, 30 % dauerhaft verbrannt, 20 % an die Treasury, 10 % an Staker und 3 % an Light Nodes**. Die Aufteilung gilt gleichermaßen für Transaktionsgebühren und für die Epochen-Emission. Dies sind die Anteile im Mainnet; das Testnet verwendet derzeit andere (lesen Sie `/qorechain/burn/v1/params`). Das xQORE-Governance-Staking-Design ermöglicht es Nutzern, QOR für doppeltes Governance-Gewicht zu sperren, wobei Strafen für vorzeitigen Ausstieg an die verbleibenden Inhaber umverteilt werden; die Lock- und Unlock-Transaktionen sind in den Live-Netzwerken noch nicht angebunden.

QOR hat einen **endlichen Angebotspfad**: **4,420,000,000 QOR** zu Genesis (4,500,000,000 QOR waren die geplante Zuteilung; ihre Burn Reserve von 80,000,000 QOR wurde nie geprägt), Staking-Emission, die unter einer **harten kumulativen Obergrenze von 590,000,000 QOR** geprägt wird, und die Burn-Engine, die Token dauerhaft entfernt. Das Modul `x/inflation` prägt pro Epoche von 43,200 Blöcken einen festen Betrag (seit dem Governance-Vorschlag 10 im Oktober 2026 86,000 QOR), bis die Obergrenze erreicht ist; danach stammen die Belohnungen allein aus Transaktionsgebühren. Siehe [Tokenomics](/architecture/tokenomics#supply-and-emission) für die Live-Zahlen und den Zeitplan.

### 5. Cross-Chain-Konnektivität

QoreChain ist darauf ausgelegt, sich über zwei komplementäre Protokolle mit einer breiten Palette von Blockchain-Ökosystemen zu verbinden: natives IBC und die QoreChain Bridge (QCB). Die Bridge-Schicht definiert **37 Chain-Konfigurationen (36 externe Chains plus Injective, erreicht über IBC)** und bis zu **8 IBC-Gegenparteien**. Die Cross-Chain-Schicht ist **auf keinem der beiden Netzwerke live**: Alle 37 Chain-Konfigurationen haben den Status `pending`, und das Mainnet hat keinen IBC-Kanal. Das Testnet hat zehn offene ICS-20-Kanäle zu anderen Testnetzwerken, darunter die Testnetze von Cosmos Hub, Osmosis, Injective, Akash und Celestia (geprüft am 11. Dezember 2026). Die nachstehenden Zahlen beschreiben die angestrebte Abdeckung.

* **Bis zu 8 IBC-Gegenparteien** — Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon und Injective. Vorkonfigurierte Relayer-Templates mit Client-Updates, Fehlverhaltenserkennung und automatischer Paketbereinigung.
* **37 QCB-Chain-Konfigurationen (36 externe Chains plus Injective über IBC)** — jeder Endpunkt ist so konzipiert, dass er typspezifische Adressvalidierung, konfigurierbare Bestätigungstiefe, Schutzschalter-Volumenobergrenzen und PQC-signierte Validator-Attestierungen enthält. Die angestrebten externen Chains sind:
  * **Baseline (10):** Ethereum, Solana, TON, BSC, Avalanche, Polygon, Arbitrum, Optimism, Base, Sui
  * **EVM-Familie (14):** zkSync Era, Linea, Scroll, Blast, Mantle, Hyperliquid, Berachain, Sonic, Sei, Monad, Plasma, Filecoin FVM, Cronos, Kaia
  * **Nicht-EVM (5):** Starknet, XRP Ledger, Stellar, Hedera, Algorand
  * **Ausstehend (7):** NEAR, Bitcoin, Cardano, Polkadot, Tezos, Tron, Aptos

Die Architektur erstreckt sich über jeden wichtigen Chain-Typ — EVM, Solana (SVM), Move-basiert (Sui, Aptos), Cosmos/IBC, UTXO und andere Nicht-EVM-Familien — um eine breite Interoperabilität über das Ökosystem hinweg zu bieten.

### 6. Rollup Development Kit

Das Modul `x/rdk` ist ein protokollnatives Framework zur Bereitstellung anwendungsspezifischer Rollups direkt auf der QoreChain-Host-Chain. Rollup-Unterstützung wird als Host-Chain-Framework bereitgestellt; konkrete Bereitstellungsaussagen sollten als angestrebte Fähigkeiten behandelt werden. Vier Settlement-Paradigmen werden unterstützt:

* **Optimistic** — Betrugsbeweise mit einem 7-tägigen Challenge-Fenster, automatisch finalisiert durch EndBlocker.
* **ZK (Zero-Knowledge)** — SNARK-Beweise mit sofortiger Finalität bei Verifizierung (STARK-Settlement wird seit v3.2.8 abgelehnt; ZK-Settlement ist nicht produktionsreif).
* **Based** — L1-sequenzierte Transaktionen mit Finalität in etwa 2 Host-Blöcken.
* **Sovereign** — Unabhängige Chains, die QoreChain ausschließlich für Data Availability nutzen.

Fünf voreingestellte Profile (**defi, gaming, nft, enterprise, custom**) ermöglichen eine Ein-Klick-Bereitstellung mit vorkonfigurierten Settlement-Modi, Blockzeiten, VM-Auswahlen, DA-Backends und Gas-Modellen. Ein nativer DA-Router bietet SHAKE-256-committed Blob-Speicher mit konfigurierbarer Aufbewahrung und automatischem Pruning. Das PRISM-Konsensmodul bietet beratende Methoden für die KI-unterstützte Rollup-Konfiguration. Im Mainnet existiert kein Rollup (geprüft am 11. Dezember 2026); das Testnet hat Rollups.

### 7. Account- und Gas-Abstraktion

Smart Accounts mit drei programmierbaren Typen (Multisig, soziale Wiederherstellung, sessionbasiert) unterstützen Session-Keys mit granularen Berechtigungen und Ablauf, kontospezifische Ausgaberegeln und Denom-Allowlists. Dies ermöglicht Wallet-UX-Muster, die mit Standardkonten unmöglich sind: dApp-Session-Keys für Mobilgeräte, soziale Wiederherstellung als erstklassiger Kontotyp und programmierbare Ausgabelimits für verknüpfte Schlüssel (Ausgaberegeln binden nur Authenticators und Session-Keys, nicht den eigenen Schlüssel des Eigentümers). Die Funktionen für Smart Accounts und verknüpfte Wallets sind implementiert, aber im **Mainnet abgeschaltet** (`abstractaccount.enabled = false`) und im Testnet aktiviert (prüfen Sie `GET /qorechain/abstractaccount/v1/config`). Die Gas-Abstraktion soll es Nutzern ermöglichen, Gebühren in einem akzeptierten nicht-nativen Token zu bezahlen (zum Beispiel `ibc/USDC` oder `ibc/ATOM`); die live akzeptierte Token-Liste enthält nur `uqor`: Kein IBC-Token wird für Gebühren akzeptiert, daher werden Gebühren in QOR bezahlt.

## Ökosystem

QoreChain wird mit **48 Genesis-Modulen, davon 20 QoreChain-spezifisch,** ausgeliefert und deckt Sicherheit (pqc), KI (ai, reputation, rlconsensus), Konsens (qca), virtuelle Maschinen (svm, crossvm), Tokenomics (burn, xqore, inflation), Liquidität (amm), Lizenzierung (license), Bridges (bridge, babylon, multilayer), Governance-Erweiterungen (abstractaccount, fairblock, gasabstraction), Rollups (rdk) und Light Nodes (lightnode) ab; spätere Upgrades fügten `x/stakingtier` hinzu. Zu den jüngsten Ergänzungen gehören `x/amm` für AMM / On-Chain-Liquidität und `x/license` für Chain-Lizenzierung. Die Chain folgt einer Open-Core-Architektur — das Kern-Repository ist Open Source, einige Erweiterungen sind es nicht.

## Verwandt

* [Architekturüberblick](/introduction/architecture-overview) — wie die Schichten von Anfang bis Ende zusammenpassen.
* [Hauptfunktionen](/introduction/key-features) — die Funktionshighlights auf einen Blick.
* [PRISM Consensus Engine](/architecture/prism-consensus-engine) — der KI-unterstützte Konsens im Kern.
* [Tokenomics](/architecture/tokenomics) — QOR-Angebot, Burns, Rebases und Emissionen.
* [Schnellstart](/getting-started/quickstart) — starten Sie einen lokalen Knoten und beginnen Sie zu entwickeln.
