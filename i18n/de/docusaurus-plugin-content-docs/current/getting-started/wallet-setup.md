---
slug: /getting-started/wallet-setup
title: Wallet-Einrichtung
sidebar_label: Wallet-Einrichtung
sidebar_position: 2
---

# Wallet-Einrichtung

QoreChain unterstützt mehrere Wallet-Typen über seine nativen, EVM- und SVM-Ausführungsumgebungen hinweg. Wählen Sie das Wallet, das zu Ihrem Anwendungsfall passt.

:::note
Die folgenden Werte gelten sowohl für das **`qorechain-vladi`**-Mainnet (EVM-Chain-ID **9801**, erstmals am 7. Juni 2026 gestartet; erster Block der aktuellen Chain am 29. Juni 2026; Release v3.2.10 seit dem 9. Dezember 2026) als auch für das **`qorechain-diana`**-Testnet (EVM-Chain-ID **9800**, Release v3.3.0 seit dem 8. Dezember 2026). Öffentliche Endpunkte für beide Netzwerke sind unter [Netzwerke](/appendix/networks#public-endpoints) aufgeführt.
:::

## QoreX (empfohlen) {#qorex}

**QoreX** ist das offizielle, nicht-verwahrende QoreChain-Wallet — eine mobile App (Android, iOS) und eine Browser-Erweiterung (Chrome, Firefox, Safari auf macOS). Es signiert jede Überweisung auf der Native-Lane mit der verpflichtenden hybriden Post-Quanten-Signatur, registriert Ihren Post-Quanten-Schlüssel für Sie, unterstützt Staking, @Handles und externe Netzwerke und lässt sich mit dem Dashboard koppeln. Außerdem öffnet es das [EVM-Autorisierungsfenster](/getting-started/first-transaction#evm-window), das MetaMask-Transaktionen benötigen. Beginnen Sie mit dem [QoreX-Leitfaden](/qorex/overview) und [Erste Schritte](/qorex/getting-started).

## Keplr Wallet

Keplr kann QoreChain als benutzerdefinierte Chain (unten) hinzufügen, um Guthaben anzuzeigen und auf der Native-Lane zu empfangen. Da QoreChain auf der Native-Lane eine Post-Quanten-Mitsignatur verlangt, senden, staken und stimmen Sie mit einem PQC-fähigen Wallet wie [QoreX](/qorex/overview) ab, statt allein mit Keplr.

### QoreChain als benutzerdefinierte Chain hinzufügen

Öffnen Sie Keplr, navigieren Sie zu **Settings > Add Custom Chain** und geben Sie Folgendes ein:

| Feld               | Mainnet                    | Testnet                          |
| ------------------ | -------------------------- | -------------------------------- |
| Chain-Name         | `QoreChain`                | `QoreChain Diana Testnet`        |
| Chain-ID           | `qorechain-vladi`          | `qorechain-diana`                |
| RPC-URL            | `https://rpc.qore.host`    | `https://rpc-testnet.qore.host`  |
| REST-URL           | `https://api.qore.host`    | `https://api-testnet.qore.host`  |
| Bech32-Präfix      | `qor`                      | `qor`                            |
| Coin-Denom         | `QOR`                      | `QOR`                            |
| Minimales Coin-Denom | `uqor`                   | `uqor`                           |
| Dezimalstellen     | `6`                        | `6`                              |
| Coin Type (BIP-44) | `118`                      | `118`                            |

Nach dem Hinzufügen der Chain generiert Keplr eine `qor1...`-Adresse für Ihr Konto.

:::caution Gaspreis-Untergrenze
Der minimale Gaspreis des Netzwerks beträgt **0.1uqor**. Wenn Sie die Gaspreis-Stufen von Keplr konfigurieren (z. B. über `suggestChain`), verwenden Sie Werte **von mindestens 0.1** (empfohlene Stufen niedrig/durchschnittlich/hoch: `0.1 / 0.15 / 0.25`) — Transaktionen, die unterhalb der Untergrenze signiert wurden, werden abgelehnt.
:::

## MetaMask (EVM)

MetaMask ermöglicht die Interaktion mit der EVM-Ausführungsumgebung von QoreChain — stellen Sie Solidity-Verträge bereit, verwalten Sie ERC-20-Token und nutzen Sie vertrautes Ethereum-Tooling.

### QoreChain als benutzerdefiniertes Netzwerk hinzufügen

Öffnen Sie MetaMask, navigieren Sie zu **Settings > Networks > Add Network** und geben Sie Folgendes ein:

| Feld               | Mainnet                   | Testnet                          |
| ------------------ | ------------------------- | -------------------------------- |
| Netzwerkname       | `QoreChain`               | `QoreChain Diana Testnet`        |
| RPC-URL            | `https://evm.qore.host`   | `https://evm-testnet.qore.host`  |
| Chain-ID           | `9801`                    | `9800`                           |
| Währungssymbol     | `QOR`                     | `QOR`                            |
| Block-Explorer-URL | `https://explore.qore.network` | `https://explore.qore.network` |

Natives QOR hat auf der EVM-Schnittstelle **18 Dezimalstellen** (wei-artig). Sobald Sie verbunden sind, können Sie MetaMask verwenden, um EVM-Transaktionen zu signieren, mit bereitgestellten Smart Contracts zu interagieren und ERC-20-Token auf QoreChain zu verwalten.

:::caution EVM / MetaMask benötigt einen PQC-Schlüssel und ein geöffnetes Fenster
MetaMask signiert weiterhin normal, doch die EVM-Lane lässt Transaktionen nur von einem Konto zu, das einen registrierten Post-Quanten-Schlüssel und ein geöffnetes **EVM-Autorisierungsfenster** hat (v3.2.0 und neuer). Registrieren Sie Ihren Schlüssel einmal und öffnen Sie vor einer Sitzung mit EVM-Aktivität ein Fenster — siehe [EVM-Autorisierungsfenster](/getting-started/first-transaction#evm-window). MetaMask kann das Fenster nicht selbst öffnen; öffnen Sie es in [QoreX](/qorex/security-and-recovery#evm-window) oder mit der CLI. Das Hinzufügen des Netzwerks zu MetaMask (oben) bleibt unverändert.
:::

### Netzwerkregistrierung mit einem Aufruf

Für dApps registriert das Paket **`@qorechain/wallet-adapter`** (auf npm veröffentlicht) QoreChain mit einem einzigen Aufruf im Wallet des Nutzers — es fordert MetaMask auf, das Netzwerk über EIP-3085 hinzuzufügen (mit dem korrekten nativen QOR mit **18 Dezimalstellen** auf der EVM-Schiene) — und stellt `qoreChainInfo` für den Keplr-Chain-Vorschlag bereit (einschließlich der Gaspreis-Stufe):

```bash
npm install @qorechain/wallet-adapter
```

```ts
import { addQoreEvmToWallet } from "@qorechain/wallet-adapter";

// pass the EIP-1193 provider and the network parameters (rpcUrl is required)
await addQoreEvmToWallet(window.ethereum, {
  evmChainId: 9801,                       // 9800 for the testnet
  rpcUrl: "https://evm.qore.host",        // https://evm-testnet.qore.host for the testnet
  explorerUrl: "https://explore.qore.network",
  testnet: false,                         // true for the testnet
});
```

## Ein Konto, drei Adressen (Unified Accounts) {#unified-accounts}

Seit Chain-Version **v3.1.83** ist ein QoreChain-Konto **eine 20-Byte-Identität mit drei Kodierungen**: `qor1…` (Native), `0x…` (EVM) und eine base58-Form (SVM). Es hält **ein Guthaben** und signiert — bei eth-nativen Konten — **auf allen drei Lanes mit einem einzigen Schlüssel**, einschließlich der erforderlichen hybriden Post-Quanten-Signatur auf dem nativen Pfad.

Erzeugen Sie ein Unified Wallet im Code mit `@qorechain/wallet-adapter`:

```js
import { generateQoreWallet } from "@qorechain/wallet-adapter";

const w = await generateQoreWallet();          // or walletFromMnemonic(mnemonic)
console.log(w.cosmos);                         // qor1...
console.log(w.evm);                            // 0x... (same identity)
console.log(w.svm);                            // base58 (same identity)
// Native-lane sends use signHybridEth (classical eth_secp256k1 + ML-DSA-87 hybrid); pass `rest` so the sign-bytes form is resolved.
```

Gelder, die an eine der drei Formen gesendet werden, landen im selben Guthaben.

## Verknüpfte Wallets: Phantom & MetaMask als Ausgabeschlüssel {#linked-wallets}

:::caution Im Mainnet abgeschaltet, im Testnet aktiviert
Smart-Account- und Linked-Wallet-Funktionen sind implementiert, aber im **Mainnet abgeschaltet** (`abstractaccount.enabled = false`): Das Registrieren eines Authenticators und das Ausführen über einen solchen werden dort abgelehnt, solange das Flag aus ist. Im **Testnet sind sie aktiviert** (`enabled = true`, geprüft am 27. Oktober 2026), sodass Sie dort einen Verknüpfungsablauf ausprobieren können. Prüfen Sie `GET /qorechain/abstractaccount/v1/config` auf dem Netzwerk, das Sie ansteuern, bevor Sie einen Verknüpfungsablauf anbieten. Der folgende Abschnitt beschreibt das vorgesehene Verhalten.
:::

:::note Solana-kompatible Spur im Testnet
Die Solana-kompatible Spur ist im Testnet seit dem Governance-Vorschlag 37 (12. November 2026) offen. Wallet-Unterstützung für Solana-artige Transaktionen gibt es noch nicht. Siehe [SVM im Testnet](/developer-guide/svm-testnet-v329), um sie von der Kommandozeile aus zu senden.
:::

Entworfen, damit Sie Ihren Root-Schlüssel nicht preisgeben müssen, um in einer dApp von einem QoreChain-Konto auszugeben (eingeführt in Chain-Version **v3.1.85**): Ein **Phantom**-Schlüssel (ed25519) oder ein **MetaMask**-Schlüssel (über seine Ethereum-Adresse, via `personal_sign`) kann **als Authenticator auf Ihrem Konto registriert werden** — mit eingegrenzten Berechtigungen, Ausgabelimits, einem Ablaufdatum und sofortiger Widerrufbarkeit — und anschließend Überweisungen autorisieren, die vom Backend der dApp weitergeleitet werden. Siehe [Linked Wallet Authenticators](/developer-guide/account-abstraction#authenticators) für das vollständige Modell samt Code sowie den [SDK-Authenticators-Leitfaden](/sdk/guides/authenticators) für End-to-End-Beispiele.

## Solana-Wallets (SVM)

:::caution SVM-Transaktionen: im Mainnet geschlossen, im Testnet offen
Die SVM-Ausführungs-Lane ist **im Mainnet geschlossen**, senden Sie daher keine Transaktionen über ein Solana-kompatibles Wallet an `qorechain-vladi`. Das Lesen von Guthaben und Slots funktioniert. Im **Testnet ist die Lane offen**; wie Sie dort Transaktionen im Solana-Format senden, steht unter [SVM im Testnet](/developer-guide/svm-testnet-v329). Den aktuellen Status finden Sie unter [SVM-Entwicklung](/developer-guide/svm-development).
:::

Die SVM-Ausführungsumgebung von QoreChain ist mit standardmäßigem Solana-Tooling kompatibel, und das **native QOR-Guthaben des Kontos ist direkt auf der SVM-Schnittstelle sichtbar** (in lamports, 9 Dezimalstellen; 1 uqor = 1.000 lamports). Verbinden Sie ein beliebiges Solana-kompatibles Wallet oder eine entsprechende Bibliothek.

### Verwendung von @solana/web3.js

```javascript
import { Connection } from "@solana/web3.js";

// Public mainnet endpoint, read-only (or http://localhost:8899 on your own node)
const connection = new Connection("https://svm.qore.host");
const slot = await connection.getSlot();
console.log("Current slot:", slot);
```

Der öffentliche SVM-Endpunkt des Mainnets ist **schreibgeschützt**. Zu SVM-Transaktionen im Testnet siehe [SVM im Testnet](/developer-guide/svm-testnet-v329) und [SVM-Entwicklung](/developer-guide/svm-development).

## PQC-fähige Wallets (auf dem Cosmos-Pfad erforderlich)

QoreChain erfordert hybride Post-Quanten-Kryptographie (PQC) auf dem Cosmos-Transaktionspfad. In den Live-Netzwerken lautet der Netzwerkstandard `hybrid_signature_mode = required` mit `allow_classical_fallback = false` — daher **muss jede Transaktion auf dem Cosmos-Pfad eine ML-DSA-87-Signatur (Dilithium-5) zusätzlich zur standardmäßigen secp256k1-Signatur (ECDSA) tragen**. Rein klassische Cosmos-Transaktionen von einem PQC-Konto werden abgelehnt.

:::caution Cosmos-Transaktionen erfordern die hybride PQC-Erweiterung
Das Senden einer rein klassischen Transaktion auf dem Cosmos-Pfad wird abgelehnt. Sie müssen die Dilithium-5-Signatur als `PQCHybridSignature`-Transaktionserweiterung anhängen. Standardmäßiges CosmJS-/Keplr-Tooling erzeugt diese Erweiterung nicht von selbst — verwenden Sie den CLI-Befehl `qorechaind tx pqc cosign`, das hybride Signieren des QoreChain SDK (siehe unten) oder, um sie selbst im Code zu erstellen, die Open-Source-Bibliothek [**qorechain-pqc**](/developer-guide/post-quantum-signing) (`hybridSignBytes`). Die einzigen Ausnahmen sind Genesis-Gentxs, Transaktionen zur PQC-Schlüsselregistrierung/-migration sowie ein Unjail von einem Operator-Konto, das keinen registrierten Schlüssel hat.
:::

### Funktionsweise

Wallets hängen eine ML-DSA-87-PQC-Signatur als Transaktionserweiterung zusätzlich zur standardmäßigen secp256k1-Signatur (ECDSA) an. Die PQC-Signatur deckt die Transaktion ohne die Erweiterung ab. Die klassische Signatur wird danach erstellt und deckt den endgültigen Transaktions-Body ab, Erweiterung eingeschlossen.

### Einen Dilithium-5-Schlüssel erzeugen

Erzeugen Sie einen Post-Quanten-Schlüssel für hybrides Signieren:

```bash
qorechaind tx pqc gen-key mypqc
```

Der Befehl nimmt einen Schlüsselnamen entgegen und speichert den Schlüssel unter `~/.qorechaind/pqc/<name>.dilithium` (Modus `0600`, nicht verschlüsselt). Er erfordert die offizielle `qorechaind`-Release-Binary.

### Schlüssel registrieren (einmalig) {#register-your-key}

Ein Post-Quanten-Schlüssel wird **explizit registriert**, einmal pro Konto, mit einer Schlüsselregistrierungs-Transaktion. Diese eine Transaktion (und die Schlüsselmigration) darf klassisch signiert werden, damit ein brandneues Konto sich bootstrappen kann; danach muss jede Transaktion auf der Cosmos-Lane die hybride Signatur tragen.

```bash
# register the public key printed by gen-key for your account, with a proof of possession
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --pqc-key mypqc --from mykey \
  --chain-id qorechain-vladi --gas 600000 --fees 90000uqor
```

`--pqc-key` benennt den lokalen Schlüssel aus `gen-key` oder `recover-key`, und die CLI verwendet ihn, um einen Besitznachweis anzuhängen. Dieser Befehl funktioniert in beiden Netzwerken (ab v3.2.3). Ab v3.3.0 (das Testnet seit dem 8. Dezember 2026, das Mainnet ab Höhe 4,881,500) lehnen beide Netzwerke eine Registrierung ohne den Nachweis ab (bevor sie in einen Block gelangt, es wird also keine Gebühr erhoben), sodass der ältere Befehl `tx pqc register-key`, der keinen mitführen kann, abgelehnt wird. Ein Konto, das bereits einen registrierten Schlüssel hat, muss nichts tun. Die Chain lehnt außerdem schwache, degenerierte oder bereits verwendete Schlüssel ab. Sichern Sie die PQC-Schlüsseldatei ebenso sorgfältig wie Ihre Mnemonic. (Ein Schlüssel lässt sich mit `qorechaind tx pqc recover-key` aus der Mnemonic neu ableiten und mit `tx pqc rotate-key` ersetzen.) QoreX und das QoreChain SDK registrieren den Schlüssel für Sie. Eine vollständige signierte Überweisung finden Sie unter [Erste Transaktion](/getting-started/first-transaction#register-pqc-key).

### Hybrides Signieren mit dem SDK

Das QoreChain SDK erzeugt konforme Cosmos-Lane-Transaktionen über `buildHybridTx`, wodurch die Dilithium-5-Erweiterung angehängt wird. Der Schlüssel des Kontos muss bereits registriert sein (siehe oben). Siehe [SDK Accounts & PQC-Signieren](/sdk/concepts/accounts-pqc).

### PQC-Modi

Die drei Durchsetzungsmodi bleiben governance-gesteuert; der **aktuelle Netzwerkstandard ist Required**:

| Modus                  | Beschreibung                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| **Disabled**           | Die PQC-Verifikation ist deaktiviert. Nur Standardsignaturen.                             |
| **Optional**           | Transaktionen können PQC-Signaturen enthalten. Falls vorhanden, werden sie verifiziert.   |
| **Required** (Standard) | Alle Transaktionen auf dem Cosmos-Pfad müssen eine gültige PQC-Signatur enthalten.       |

Der aktive Modus wird auf Chain-Ebene konfiguriert und kann über Governance aktualisiert werden.

:::caution EVM / MetaMask benötigt einen PQC-Schlüssel und ein geöffnetes Fenster
Der obige MetaMask-Ablauf (EVM) trägt die hybride Erweiterung nicht, doch seit v3.2.0 lässt die EVM-Lane Transaktionen nur von einem Konto mit registriertem Post-Quanten-Schlüssel und geöffnetem **EVM-Autorisierungsfenster** zu. Siehe [EVM-Autorisierungsfenster](/getting-started/first-transaction#evm-window).
:::

## CLI-Wallet

Die `qorechaind`-Binary enthält ein integriertes Schlüsselverwaltungssystem für die Nutzung über die Kommandozeile.

### Einen neuen Schlüssel erstellen

```bash
qorechaind keys add mykey
```

Dies erzeugt ein neues Schlüsselpaar und zeigt die Mnemonic-Phrase an. **Bewahren Sie die Mnemonic sicher auf** — sie ist die einzige Möglichkeit, diesen Schlüssel wiederherzustellen.

### Ihre Adresse anzeigen

```bash
qorechaind keys show mykey -a
```

Dies gibt Ihre `qor1...`-Bech32-Adresse aus.

### Alle Schlüssel auflisten

```bash
qorechaind keys list
```

### Einen vorhandenen Schlüssel importieren

```bash
qorechaind keys add mykey --recover
```

Sie werden aufgefordert, Ihre Mnemonic-Phrase einzugeben.

## Nächste Schritte

* [Ihre erste Transaktion](/getting-started/first-transaction) — Senden Sie QOR-Token mit Ihrem neuen Wallet
* [Verbindung zum Testnet](/getting-started/connecting-to-testnet) — Treten Sie dem laufenden Diana-Testnet bei
