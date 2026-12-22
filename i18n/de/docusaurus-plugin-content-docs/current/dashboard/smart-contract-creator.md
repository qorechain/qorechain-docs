---
slug: /dashboard/smart-contract-creator
title: Contract Studio
sidebar_label: Contract Studio
sidebar_position: 6
---

# Contract Studio

**Contract Studio** (Seitenleiste **Build**) ist ein Ablauf mit drei Schritten: **Describe**, **Audit** und **Deploy**. Du beschreibst in natürlicher Sprache, was du möchtest, **QCAIA**, der KI-Assistent von QoreChain, schreibt den Contract, du lässt ihn prüfen und deployst ihn dann oder lädst den Quellcode herunter. Es ersetzt die bisher getrennten Einträge Smart Contract Creator und Contract Auditor. Es richtet sich an Entwickler, die einen ersten Entwurf für einen Token, eine NFT-Kollektion, einen Vault oder ein Multisig möchten, oder einen Contract in einer Sprache, die sie nicht täglich schreiben, und die ihn anschließend selbst prüfen, testen und deployen.

## Wo welcher Contract laufen kann {#availability}

Die Tabelle **Where it can run** oben im Studio wird live aus jedem Netzwerk gelesen. Stand der Abfrage vom 22. Dezember 2026:

| Contract-Typ | Mainnet | Testnet |
| --- | --- | --- |
| EVM (Solidity) | Verfügbar | Verfügbar |
| QoreChain Native (CosmWasm) | Opens after governance vote | Testnet, nur von der Governance genehmigte Codes |
| SVM (Solana-Programme) | Opens after governance vote | Testnet |
| Andere Chains | Nur Generieren und Prüfen | Nur Generieren und Prüfen |

Eine Zelle mit **Opens after governance vote** bedeutet, dass dieses Netzwerk diese Lane noch nicht geöffnet hat. Du kannst den Code trotzdem generieren, prüfen und herunterladen.

:::tip Immer überprüfen und testen
Generierter Code ist ein guter Ausgangspunkt, aber kein Ersatz für eine Überprüfung. Lies den Contract, teste ihn im [Testnet](/getting-started/connecting-to-testnet) und lasse ihn durch den [Audit-Schritt](/dashboard/contract-auditor) laufen, bevor du etwas Wertvolles deployst.
:::

## Innovationen {#innovations}

- **Eine Generierung ohne Konto.** Ein erstmaliger Besucher kann einmal generieren und sieht den gesamten Contract. Das ist pro Besucher und durch ein globales Tageslimit begrenzt. Ein Ergebnis aus dem kostenlosen Versuch hat kein **Deploy** und kein funktionierendes **Edit**; die Seite bietet danach **Create a free account** an.
- **Eine kostenlose Generierung pro UTC-Tag bei Anmeldung.** Die erste Generierung jedes UTC-Tages ist auf beiden Netzwerken kostenlos. Danach wird auf dem Testnet jede Generierung in Test-QOR aus deiner Test-Wallet bezahlt, nach einem Dialog „Confirm Contract Generation", der die „Generation Cost" anzeigt. Auf dem Mainnet hält das Dashboard keine Schlüssel, daher werden weitere Generierungen bis zum nächsten UTC-Tag abgelehnt.
- **Startvorlagen, die alles ausfüllen.** **Token**, **NFT collection**, **Locked vault** und **2-of-3 multisig** füllen jeweils eine vollständige Beschreibung aus, setzen das Ziel auf QoreChain und wählen eine Vorlage aus. Die Vorlagen „PQC Token" und „PQC NFT" beschreiben Contracts für Konten, die mit ML-DSA-87 signieren.
- **17 Ziel-Blockchains,** jede mit eigenen Vorlagen plus „Custom (describe in prompt)": QoreChain, Cosmos, Ethereum, Solana, Avalanche, NEAR, Polygon, BSC, TON, Cardano, Polkadot, Tezos, Arbitrum, Optimism, Sui, Aptos und Tron.
- **Non-Custodial-Deployment auf dem Mainnet-EVM.** Das Dashboard kompiliert den Contract und liefert **unsignierte** Deployment-Daten zurück. Deine Wallet signiert und sendet sie, und das Dashboard erfasst die Adresse anschließend. Die Wallet benötigt einen registrierten Post-Quanten-Schlüssel und ein offenes EVM-Fenster, was die **QoreX-Browsererweiterung** bereitstellt, wenn du zustimmst (siehe [unten](#deploy-mainnet)).
- **Genehmigte QoreChain-Native-Contracts auf dem Testnet.** Während des Testnet-Fests werden Contract-Uploads über die Governance geprüft, daher wird der generierte Code nicht hochgeladen. Du instanziierst einen genehmigten Contract, wobei die Liste live von der Chain gelesen wird: CW20-Token (cw20-base), NFT-Kollektion (cw721-base), Mitgliedergruppe (cw4-group), Multisig (cw3-fixed-multisig) und Counter-Beispiel (qore-counter). Die Instantiate-Nachricht ist vorausgefüllt und bearbeitbar.
- **Compile-Feedback im Dialog.** Fehler werden inline angezeigt, der Dialog fragt Konstruktor-Argumente ab, die er nicht ableiten kann, und Token-Felder werden aus dem Code oder der Beschreibung vorausgelesen.
- **Standardmäßig privat, forkbar, wenn öffentlich.** Der Eigentümer schaltet zwischen **Public** und **Private** um; ein Nicht-Eigentümer eines öffentlichen Contracts kann ihn **forken**.

## Verwendung {#how-to-use}

### Einen Contract generieren

1. Öffne **Contract Studio**. Du beginnst beim Schritt **Describe**.
2. **Starte mit einem Beispiel oder beschreibe deinen eigenen Contract.** Wähle unter „Or start from an example:" eine Startvorlage oder schreibe deine eigene Beschreibung in **Contract Description**. Je präziser du bist, desto besser das Ergebnis.
3. Wähle die **Target Blockchain**. Die Sprache und die Kategorie werden darunter angezeigt („Language: ... | Category: ..."). Beim Wechseln der Chain wird automatisch die erste Vorlage dieser Chain gewählt; wähle also bei **Contract Type** selbst **Custom (describe in prompt)**, wenn allein deine Beschreibung das Ergebnis bestimmen soll.
4. Nur bei Anmeldung: Wähle einen **Generation Tier** (Standard oder Premium). Premium ist auf dem Mainnet nicht verfügbar.
5. Wähle **Generate Smart Contract**. Bei Anmeldung folgt ein Dialog „Confirm Contract Generation" (er zeigt die „Generation Cost" und den Status „kostenlos heute"). Das Ergebnis trägt die Kennzeichnung „Generated by QCAIA Standard".

### Das Ergebnis überprüfen

Der Contract wird in einer Ansicht mit Syntaxhervorhebung mit diesen Aktionen angezeigt:

- **Audit this contract**, was dich zum [Audit-Schritt](/dashboard/contract-auditor) bringt,
- **Deploy** (im Schritt **Deploy**),
- **Edit Now**,
- **Download File** (im richtigen Format für die gewählte Chain),
- **Copy Code**.

Details und die von dir verwendete Eingabe stehen auf der eigenen Seite des Contracts (siehe unten), nicht im Ergebnis.

### Die Contract-Seite

Jeder gespeicherte Contract hat eine Seite unter `/smart-contract-creator/<id>` mit Copy, **Public / Private**, Download, Edit oder Fork, einer Statistikzeile (Created, Lines, Size, Gen Time, Tokens, AI Model), dem „Generation Prompt" und „Download from Cloud" (der Link läuft nach 24 Stunden ab). Zum Öffnen einer Contract-Seite ist eine Anmeldung nötig, auch bei einem öffentlichen Contract.

Die **Edit**-Seite bietet **Save Changes** (Eigentümer) oder **Save as New Contract** (beim Forken) sowie **Deploy**. Eine Aktion **Export PDF** gibt es in der Contract-Liste in deinem Profil, nicht im Ergebnis.

### Deinen Contract deployen {#deploy}

Deploy ist der dritte Schritt des Studios; ein gespeicherter Contract kann auch von seiner Edit-Seite aus deployt werden. Ein Audit wird empfohlen, du kannst aber **Skip the audit** wählen. Audit und Deploy erfordern eine Anmeldung. Der Dialog zeigt ein Banner „Target: TESTNET ... 9800" oder „Target: MAINNET ... 9801".

#### Auf dem Mainnet (EVM), non-custodial {#deploy-mainnet}

Das Dashboard hält niemals deine Schlüssel und signiert niemals in deinem Namen.

1. Öffne bei Kopfzeile auf **Mainnet** den Schritt **Deploy** (oder wähle **Deploy** bei einem gespeicherten Contract) für einen Contract, der auf dem QoreChain-EVM läuft.
2. Verwende die **QoreX-Browsererweiterung**. Wenn du dem Deployment zustimmst, hält sie deinen ML-DSA-87-Schlüssel und öffnet das EVM-Autorisierungsfenster selbst. Die QoreX-Telefon-App kann aus diesem Dialog noch nicht deployen.
3. Jede EVM-Transaktion auf QoreChain benötigt einen registrierten ML-DSA-87-Schlüssel und ein aktives EVM-Autorisierungsfenster für den Absender. Eine andere injizierte Wallet wie MetaMask kann die Post-Quanten-Signatur nicht hinzufügen; sie funktioniert daher nur, wenn das Konto bereits beides hat, mit einem Fenster, das das Erstellen von Contracts erlaubt. Andernfalls lehnt das Dashboard ab, bevor irgendetwas signiert wird (siehe [Senden mit MetaMask](/dashboard/wallet#send-metamask)).
4. Warte auf „Confirm in your wallet..." und überprüfe Netzwerk, Gas und Daten. Das Gas-Limit liegt nie über `tx_max_gas` der Chain (16,777,216 seit v3.3.0); ein Contract, der mehr benötigt, kann nicht in einer einzigen Transaktion deployt werden.
5. Sobald sie bestätigt ist, erfasst das Dashboard die Contract-Adresse bei deinen gespeicherten Contracts.

Auf dem Mainnet sind Deployments für QoreChain Native und SVM nicht geöffnet: Das Studio zeigt **Opens after governance vote**, und du kannst den Quellcode herunterladen.

#### Auf dem Testnet, mit einem Klick {#deploy-testnet}

- **EVM:** Wähle **Deploy to Testnet**. Die Test-Wallet des Dashboards signiert und übermittelt das Deployment; bei Erfolg erscheint „Deployed on Testnet". Iteriere mit [Faucet](/dashboard/faucet)-Tokens, bevor du auf das Mainnet gehst.
- **QoreChain Native:** Während des Testnet-Fests werden Contract-Uploads über die Governance geprüft, daher instanziierst du statt des Uploads deines generierten Codes einen genehmigten Contract. Im Dialog:
  1. Wähle einen **Approved contract**. Die Liste wird live von der Chain gelesen und bietet derzeit CW20-Token (cw20-base), NFT-Kollektion (cw721-base), Mitgliedergruppe (cw4-group), Multisig (cw3-fixed-multisig) und Counter-Beispiel (qore-counter).
  2. Prüfe die **Instantiate message (JSON)**. Sie wird aus deinen Token-Feldern vorausgefüllt und ist bearbeitbar; ein genehmigter Code, den das Dashboard nicht erkennt, erscheint mit einer leeren Nachricht.
  3. Setze das **Label \***, und wähle dann **Instantiate on Testnet**. Es wird mit deiner Test-Wallet signiert, und das Ergebnis zeigt die Contract-Adresse und die Transaktion.
  
  Eigene Contracts gehen an das QoreChain-EVM (Solidity). Wo der Code-Upload per Governance entschieden wird, bietet das Studio außerdem **Propose this code**, das deine kompilierte `.wasm`-Datei als Governance-Vorschlag mit einer Kaution einreicht.
- **SVM:** Im Schritt **Deploy** wird ein Solana-Programm in der Cloud kompiliert (etwa 1 bis 2 Minuten) und auf die SVM-Lane des Testnets deployt.
- Ein Contract, der für eine andere EVM-Chain geschrieben wurde (Polygon, BSC, Arbitrum und so weiter), wird auf dem QoreChain-EVM deployt, nicht im eigenen Netzwerk dieser Chain; Contracts für andere Nicht-EVM-Chains können nur generiert, geprüft und heruntergeladen werden.

**Minimales Beispiel (Testnet):** Wähle **Token**, **Generate Smart Contract**, bestätige, **Audit this contract** oder springe zu **Deploy**, wähle „CW20 token (cw20-base)", Label `my-token`, **Instantiate on Testnet**.

### Teilen und wiederverwenden

Contracts sind **standardmäßig privat**. Als Eigentümer setzt du einen Contract auf **Public**, damit andere angemeldete Nutzer ihn öffnen und forken können, und zurück auf **Private**, um ihn zurückzuziehen. **Fork** kopiert einen öffentlichen Contract in dein Konto, damit du von dort aus weiterarbeiten kannst.

## Zugang {#how-to-access}

- **URL:** [dashboard.qorechain.io/smart-contract-creator](https://dashboard.qorechain.io/smart-contract-creator) (auch **Create Smart Contract** auf der Startseite). Die Adresse `/audit` öffnet jetzt den Schritt Audit: `/smart-contract-creator?step=audit`.
- **Konto:** Die Landingpage und eine kostenlose Generierung funktionieren ohne Konto. Alles andere (weitere Generierungen, gespeicherte Contracts, die Contract- und Edit-Seiten, Deploy) erfordert eine Anmeldung; siehe [Anmelden](/dashboard/overview#sign-in).
- **Netzwerk:** Die Generierung funktioniert auf beiden. Testnet-Deployments nutzen deine Dashboard-Test-Wallet; Mainnet-EVM-Deployments nutzen deine eigene Wallet.
- **Kosten:** Die erste Generierung jedes UTC-Tages ist kostenlos. Danach werden Testnet-Generierungen in Test-QOR bezahlt; Mainnet-Generierungen warten auf den nächsten UTC-Tag. Deployments zahlen Netzwerk-Gas.

## Wo veröffentlicht {#where-published}

| Oberfläche | Adresse | Netzwerke |
| --- | --- | --- |
| Contract Studio und gespeicherte Contracts | `dashboard.qorechain.io/smart-contract-creator` | Generierung auf beiden Netzwerken |
| EVM-Deployment | Schritt Deploy und Edit-Seite | Testnet mit einem Klick; Mainnet aus deiner eigenen Wallet |
| QoreChain-Native-Deployment | Schritt Deploy und Edit-Seite | Testnet, genehmigte Codes; Mainnet nach einer Governance-Abstimmung |
| SVM-Deployment | Schritt Deploy und Edit-Seite | Testnet; Mainnet nach einer Governance-Abstimmung |

## Grenzen und bekannte Probleme {#limits}

- **Nicht angeboten:** QoreChain-Native- und SVM-Deployments auf dem Mainnet, bis die Governance sie öffnet, Deployments in die öffentlichen Netzwerke anderer Chains, Deployments aus der QoreX-Telefon-App und Premium auf dem Mainnet.
- **Testnet-Native-Deployments** instanziieren nur von der Governance genehmigte Codes; dein generierter Quellcode wird nicht hochgeladen.
- **Ergebnisse aus dem kostenlosen Versuch** haben kein Deploy und kein Edit.
- **Überprüfe alles,** bevor du deployst; generierter Code kann Fehler enthalten.

## Verwandt

- [Contract Studio: Audit](/dashboard/contract-auditor) - führe eine Sicherheitsanalyse für einen Contract durch.
- [EVM-Entwicklung](/developer-guide/evm-development) - Contracts in die Laufzeitumgebungen von QoreChain deployen.
- [CosmWasm-Entwicklung](/developer-guide/cosmwasm-development) - die QoreChain-Native-Laufzeitumgebung.
