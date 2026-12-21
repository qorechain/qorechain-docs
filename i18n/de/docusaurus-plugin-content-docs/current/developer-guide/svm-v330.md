---
slug: /developer-guide/svm-v330
title: "SVM in v3.3.0: Solana-Tools, Anchor und Cross-VM-Richtungen"
sidebar_label: SVM in v3.3.0
sidebar_position: 12
---

# SVM in v3.3.0: Solana-Tools, Anchor und Cross-VM-Richtungen

Release **v3.3.0** bringt die SVM-Lane (die Lane, die Solana-Programme ausführt) und alle Cross-VM-Richtungen zwischen der EVM, der SVM und QoreChain Native. Diese Seite sagt, was v3.3.0 für Entwickler ändert, die Solana-Tools verwenden, welche Teile Sie heute nutzen können und welche im Mainnet nicht offen sind.

Sie wiederholt nicht die Schritt-für-Schritt-Anleitung. Für den Schlüsselnachweis, die Fenster-Befehle, Deploy und Aufruf lesen Sie [SVM im Testnet (v3.2.9)](/developer-guide/svm-testnet-v329). Diese Seite ergänzt die Fakten zu v3.3.0, die jetzt geltende Gebühr, was am 21. Dezember 2026 getestet wurde, und eine Karte von Solana zu EVM und Native.

## Wo es live ist {#status}

| Netzwerk | Zustand der SVM-Lane |
| ------- | --------------------- |
| Testnet `qorechain-diana` (v3.3.0) | **Jetzt live.** `GET /qorechain/svm/v1/params` lieferte am 21. Dezember 2026 `enabled: true` und `deploy_mode: PERMISSIONLESS` |
| Mainnet `qorechain-vladi` | **Geschlossen.** Dieselbe Abfrage lieferte am 21. Dezember 2026, vor dem Upgrade, `enabled: false`. Die Lane ist in v3.3.0 eingebaut und **startet im Mainnet mit dem Upgrade geschlossen**. Sie öffnet im Mainnet Schritt für Schritt per Governance, mit getrennten Abstimmungen. Ein Datum ist nicht festgelegt |

Alles Folgende, was Sie ausführen können, läuft gegen das Testnet. Planen Sie keinen Mainnet-Start um die SVM, bis eine Governance-Abstimmung sie geöffnet hat, und lesen Sie zuerst die Live-Parameter:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

Die erste Antwort (Testnet, 21. Dezember 2026) hatte `enabled` `true`, `deploy_mode` `PERMISSIONLESS`, `max_cpi` `4`, `max_program_size` und `max_account_data_size` beide `10485760` (10 MiB) und `compute_budget_max` `1400000`. Die zweite (Mainnet) hatte `enabled` `false`.

## Was v3.3.0 für SVM-Entwickler ändert {#changes}

* **Eine Solana-Signatur kostet 0.05 QOR.** Die tragende Transaktion einer Solana-Signatur wird mit 500,000 Gas bepreist, das sind 0.05 QOR beim Mindest-Gaspreis der Chain von 0.1 uqor pro Gas. `getFeeForMessage` lieferte am 21. Dezember 2026 50,000,000 Lamports für einen Transfer mit einer Signatur. Auf QoreChain ist 1 "SOL" auf dem Bildschirm 1 QOR. Vor v3.3.0 betrug diese Gebühr 0.045 QOR.
* **Cross-VM-Richtungen sind an.** Im Testnet kann ein QoreChain-Native-Contract ein SVM-Programm aufrufen, ein SVM-Programm kann die EVM oder einen Native-Contract aufrufen (nur wenn die Governance es listet), und die EVM-Bridge kann den Aufrufer zurückrufen. Siehe [Cross-VM-Richtungen](#crossvm).
* **Limits für SVM-Wertflüsse existieren.** Die Parameter dafür sind im Testnet vorhanden und auf `0` gesetzt, das heißt aus. Siehe [Guardians und Limits](#guardians).
* **Deploy-Richtlinie.** Die Testnet-Lane hat einen Deploy-Modus. Dort ist er `PERMISSIONLESS` (jeder darf deployen). Im Mainnet öffnet die Lane mit dem Modus, den die Governance in der Öffnungsabstimmung setzt.
* **Maximale Tiefe von Programmaufrufen (CPI): 4.** Der Live-Parameter `max_cpi` ist in beiden Netzwerken 4.

## Solana-Tools verbinden {#connect}

Der SVM-Endpoint ist `https://svm-testnet.qore.host`. Richten Sie die Solana-Kommandozeile darauf:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Verwenden Sie eine eigene Config-Datei (`solana -C <file>`), wenn Sie auch an Solana selbst arbeiten, damit Ihre normalen Einstellungen unberührt bleiben.

### Getestete Methoden {#methods}

Diese Aufrufe wurden am 21. Dezember 2026 an `https://svm-testnet.qore.host` gesendet und lieferten eine normale Antwort:

| Methode | Gesehene Antwort |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, mit der Chain-ID `qorechain-diana` und dem Genesis-Hash |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | die Chain-Höhe (12,210,197 beim ersten Aufruf). Ein Slot ist ein Block |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | ein Base58-Blockhash und `lastValidBlockHeight` 150 Blöcke voraus |
| `getBalance` | in Lamports; für das System-Programm war es 1 |
| `getAccountInfo` (base64) | der Account des System-Programms, `executable` true |
| `getMinimumBalanceForRentExemption` | 8,017,920 Lamports für 1,024 Bytes |
| `getRecentPrioritizationFees` | ein Eintrag mit Gebühr 0 |
| `getFeeForMessage` | 50,000,000 Lamports für einen Transfer mit einer Signatur |
| `simulateTransaction` | die echte Gebühr, Logs und verbrauchte Einheiten, mit einem Anchor-Programm ebenso wie mit dem System-Programm |
| `getTransaction` | `null` für eine Signatur, die die Chain nicht kennt |
| eine unbekannte Methode | Fehler `-32601`, `method not found` |

Die Solana-Kommandozeile funktionierte auch mit `solana program show`, `solana program show --buffers`, `solana program dump` und `solana balance`. Die gesamte Methodenliste steht unter [Solana-kompatibles JSON-RPC](/api-reference/json-rpc-solana-compatible). Methoden, die in der Tabelle oben nicht aufgeführt sind, wurden in diesem Durchlauf nicht getestet. Die Seite behauptet nicht mehr Kompatibilität als die Tabelle.

### Eine Transaktion senden {#send}

Der **öffentliche Endpoint relayt Solana-Transaktionen**: `sendTransaction` auf `https://svm-testnet.qore.host` wird angenommen, sobald der Signaturschlüssel ein offenes Fenster hat (siehe unten). Am 21. Dezember 2026 schickte der Betreiber des Endpoints Test-Transfers mit der Solana-Kommandozeile hindurch, und sie wurden mit der tragenden Transaktion `MsgSolanaTransaction` mit Code 0 finalisiert (zum Beispiel die Solana-Signatur `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, Slot 12,240,642). Früher am selben Tag hatte einer der beiden Nodes hinter dem Endpoint keinen Relayer-Schlüssel und antwortete `-32603` (`this node relays no Solana transactions`); das wurde behoben, und falls Sie diese Antwort je sehen, senden Sie die Anfrage erneut. Sie können auch von der Kommandozeile aus relayen oder ein eigenes Gateway betreiben, wie unter [Senden ohne das öffentliche Gateway](/developer-guide/svm-testnet-v329#relay) erklärt.

Was die Kommandozeilen-Relay-Route braucht, gemessen am 21. Dezember 2026:

* Carrier-Gas: `--gas 500000 --fees 50000uqor` trug einen Transfer mit einer Signatur (399,312 Gas verbraucht). `--gas 400000` ging das Gas aus.
* Ein Carrier, der mehr als 500,000 Gas braucht, etwa die Deploy-Instruktion eines Programms, braucht, dass die Solana-Transaktion eine höhere Gebühr signiert, weil der Carrier nicht mehr kosten kann als das, was die Solana-Transaktion signiert hat. `solana program deploy ... --with-compute-unit-price 30000000000` tat das. Sein Carrier verbrauchte 1,054,047 Gas. Der Fehler des Gateways nennt den genauen zu setzenden Preis, siehe [Gebühren](/developer-guide/svm-testnet-v329#fees).

### Das Autorisierungsfenster und der Schlüsselnachweis {#window}

Ein Solana-Schlüssel handelt für Ihr QoreChain-Konto nur innerhalb eines Fensters, das Sie mit Ihrem Post-Quanten-Schlüssel öffnen. v3.3.0 ändert nichts an den Fensterregeln von v3.2.9: Blöcke 1 bis 17,280, Transaktionen 1 bis 1,000, ein Wertlimit, bis zu 16 aufgeführte Programme und ein Schlüsselnachweis, den der Solana-Schlüssel selbst signiert. Der Nachweistext und die Befehle stehen unter [SVM im Testnet](/developer-guide/svm-testnet-v329#step-proof).

Gesehen am 21. Dezember 2026:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` gefolgt von `tx pqc cosign` öffnete ein Fenster (Transaktion `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, Höhe 12,210,249). Das Fenster las sich zurück mit `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000 (uqor).
* Ein zweites Fenster für denselben Schlüssel zu öffnen funktionierte, und der Befehl las die nächste Nonce selbst (`key_proof_nonce` war nach dem ersten Fenster `1`). Das neue Fenster ersetzt das alte.
* Das Fenster zählt die Gebühr jeder zugelassenen Transaktion. Ein Deploy von etwa 130 Schreibtransaktionen zu je 0.05 QOR verbrauchte ein 10-QOR-Fenster innerhalb eines Deploys, planen Sie also den Wert für die Schreibvorgänge, die Rent und die Transfers.
* Ein Fenster braucht einen registrierten Post-Quanten-Schlüssel. Siehe [Schlüsselregistrierung](/developer-guide/key-registration).

Aus einem Wallet nutzen: **Phantom und andere Wallet-Standard-Wallets wurden in diesem Durchlauf nicht getestet.** Ihr Wallet signiert eine Ed25519-Transaktion wie jede Solana-Transaktion, aber der Schlüssel muss zuerst ein offenes Fenster haben.

## Ein Anchor-Programm deployen {#anchor}

Am 21. Dezember 2026 verwendete Toolchain: `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0 (Platform Tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build` erzeugte `target/deploy/hello.so` mit 127,816 Bytes. Die Programm-ID ist die in `declare_id!` und in `target/deploy/hello-keypair.json`.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

Warum diese Flags: `--skip-feature-verify`, weil das Tool sonst die ELF-Datei gegen ein Feature-Set von Solana selbst prüft, `--use-rpc`, damit die Bestätigung per HTTP abgefragt wird, `--with-compute-unit-price` für die große Deploy-Instruktion (siehe oben). Der Deployer-Schlüssel ist ein gewöhnlicher Solana-Schlüssel, den Sie wie in der Schritt-für-Schritt-Anleitung aus dem Fenster mit Mitteln ausgestattet haben.

Was im Testnet geschah (21. Dezember 2026), mit einem Wegwerf-Account:

| Element | Wert |
| ---- | ----- |
| Programm-ID | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| Größe | 127,816 Bytes, identisch zurückgelesen mit `solana program dump` |
| Schreibkosten | 0.05 QOR pro Schreibtransaktion; der Buffer brauchte etwa 130 Schreibvorgänge |
| Für die Programmdaten gehaltene Rent | 0.89080344 QOR (erstattbar, wenn das Programm geschlossen wird) |
| Deploy-Transaktion (Carrier) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, Höhe 12,211,146, Code 0, 1,054,047 Gas |
| Solana-Signatur des Deploys | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

Hinweise aus diesem Lauf:

* **Als ich das ausgeführt habe, relayte der öffentliche Endpoint noch nicht** (er relayt seit später am 21. Dezember 2026), daher ging jeder Schreibvorgang über ein kleines lokales Gateway, das jede signierte Transaktion an das Kommandozeilen-Relay übergab (`tx svm solana-tx`, dann `tx pqc cosign`). Das ist ein Testaufbau von mir, keine Produktfunktion. Ein normaler Aufbau betreibt ein Gateway mit einem Relayer-Schlüssel, siehe den Link oben.
* **Schreibvorgänge können abgelehnt werden, wenn Sie sie schnell senden.** In meinem Lauf scheiterten einmal 37 von etwa 130 Schreibvorgängen, und `solana` gab die Buffer-Seed-Phrase aus, mit der man mit `--buffer` fortsetzt. Nach der Wiederherstellung des Buffer-Schlüssels und dem Fortsetzen ging der Deploy durch. Schreiben Sie zuerst den Buffer, prüfen Sie ihn, dann deployen Sie aus dem Buffer, wie die Schritt-für-Schritt-Anleitung sagt.
* **`anchor deploy` selbst wurde in diesem Durchlauf nicht ausgeführt.** Das Programm wurde mit `solana program deploy` deployt, was `anchor deploy` aufruft. Behandeln Sie `anchor deploy` hier als ungetestet.
* **Das Programm aufrufen:** Eine Simulation der Instruktion `initialize` des Templates ohne ihre Accounts führte das Programm aus und lieferte nach 1,920 Compute-Einheiten den Anchor-Fehler `AccountNotEnoughKeys` (3005). Das zeigt, dass das Programm geladen wurde und lief. Ein erfolgreicher Aufruf einer Instruktion mit den richtigen Accounts wurde in diesem Durchlauf **nicht** gemacht.

## Cross-VM-Richtungen {#crossvm}

Cross-VM-Aufrufe laufen in einer Transaktion. Scheitert irgendein Teilschritt, wird alles in dieser Transaktion zurückgerollt. Die Warteschlange (`async`) ist ein getrennter Pfad, siehe [Referenz der Cross-VM-Aufrufe](/developer-guide/cross-vm-reference). Das Nachrichtenlimit ist 65,536 Bytes, und ein eingereihter Aufruf läuft nach 100 Blöcken ab. Aufrufe sind nicht für jeden Contract offen: Die Governance-Allowlist `bridge_allowed_targets` entscheidet, welche Contracts und Programme die EVM-Bridge erreichen darf.

Gelesen im Testnet am 21. Dezember 2026:

* `GET /qorechain/crossvm/v1/params`: `enabled` `true`, acht `cosmwasm:`-Einträge und `svm:11111111111111111111111111111111` (das System-Programm) in `bridge_allowed_targets`, und **`svm_outbound_programs` leer**.
* Die Circuit-Breaker-Liste enthielt nur `/cosmwasm.wasm.v1.MsgStoreCode`, daher wurden `MsgCrossVMCall`, `MsgExecuteProgram` und `MsgSolanaTransaction` nicht gestoppt.
* Der EVM-Bridge-Precompile `0x0901` stand in der Liste der aktiven Precompiles. `0x0A01`, `0x0A02` und `0x0C01` waren ebenfalls aktiv.
* Alle Cross-VM-Protokollschalter von v3.3.0 lasen sich als an, einschließlich des Callback-Schalters und desjenigen, der es einem SVM-Programm erlaubt, Wert aus seiner eigenen Autorität zu zahlen.

| Richtung | Testnet (v3.3.0) | Mainnet beim Upgrade |
| --------- | ---------------- | ---------------------- |
| EVM-Account oder -Contract zu SVM, über `0x0901` | Verfügbar für Allowlist-Programme; ein Account ohne Code braucht ein EVM-Fenster und ein SVM-Fenster mit einem Bridge-Budget | Geschlossen: Beim Upgrade ist kein statischer Precompile aktiv, die Allowlist ist leer und die SVM-Lane ist geschlossen |
| EVM-Contract zu SVM mit Callback, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | Die Funktion existiert in v3.3.0, `targetVM` ist 1 (QoreChain Native) oder 2 (SVM). **In diesem Durchlauf nicht aufgerufen** | Die Funktion wird beim Upgrade ausgeliefert, aber sie wird über `0x0901` erreicht, das geschlossen ist, daher ist sie im Mainnet noch nicht nutzbar |
| Native-Account (20-Byte-Adresse) zu SVM, `MsgCrossVMCall` | Verfügbar, als eigene Nachricht des Accounts | Geschlossen (`MsgCrossVMCall` ist gestoppt, die SVM-Lane ist geschlossen) |
| QoreChain-Native-Contract zu SVM | Verfügbar; der Contract signiert auf der SVM-Seite als eine für ihn abgeleitete Adresse | Geschlossen mit der SVM-Lane |
| SVM-Programm zu EVM oder QoreChain Native | Nur für Programme, die die Governance in `svm_outbound_programs` listet; **am 21. Dezember 2026 war keines gelistet**, daher kann kein Programm | Geschlossen |

So wird der Aufruf aus einem SVM-Programm gemacht: Das Programm ruft per CPI das native Programm `QoreXVM111111111111111111111111111111111111` auf. Sein einziger Account ist eine PDA, für die das aufrufende Programm signiert. Ein Wallet-Signer wird dort nie akzeptiert. Höchstens 4 solcher Aufrufe pro Instruktion. Die Antwort des Ziels wird nicht an das Programm zurückgegeben, sie erscheint in Ereignissen. Diese Richtung wurde in diesem Durchlauf **nicht ausgeführt**, weil kein Programm gelistet ist.

Testlauf am 21. Dezember 2026: Ein `MsgCrossVMCall` von meinem Account an das Memo-Programm (`qorechaind tx crossvm call svm <program> --payload <hex>`) erreichte die SVM-Engine, und das Programm lehnte meinen Payload ab (`svm error 15: invalid instruction data`, Transaktion `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, Höhe 12,211,181). Der Payload eines Cross-VM-Aufrufs an ein SVM-Programm ist die Cross-VM-Instruktionskodierung (Accounts mit Signer- und Writable-Flags, dann die Instruktionsdaten), und ich habe rohen Text gesendet. Ein Aufruf mit korrekter Kodierung an das Memo-Programm war am 23. November 2026 erfolgreich (siehe [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability#who-can-call-what)). Ich habe ihn in diesem Durchlauf nicht wiederholt.

## Guardians und Limits {#guardians}

* **Guardians können einen Fluss stoppen. Nur die Governance kann ihn wieder öffnen.** Ein gestoppter Fluss ist ein Circuit-Breaker-Eintrag. Im Testnet hatte die Liste am 21. Dezember 2026 einen Eintrag (Contract-Upload), daher war kein SVM- oder Cross-VM-Fluss gestoppt. Ein Guardian-Stopp wurde in diesem Durchlauf nicht getestet.
* **Limits für SVM-Wertflüsse existieren und sind im Testnet aus.** Die Parameter `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor` und `max_account_outflow_share_bps` lasen sich im Testnet am 21. Dezember 2026 alle als `0`. `0` bedeutet, das Limit ist aus. Ein Wert über 0 schaltet es ein. Im Mainnet ist die Lane geschlossen, und die Governance setzt diese Limits, wenn sie die Lane öffnet.
* Die Verwahrungsparameter `max_custody_uqor`, `max_custody_hard_uqor` und `max_account_excess_uqor` haben im Testnet Werte ungleich null; lesen Sie die Live-Werte, bevor Sie sich darauf verlassen.

## Zustand im Mainnet {#mainnet}

* SVM-Lane: **geschlossen** (`enabled: false`). Sie ist Teil von v3.3.0 und startet mit dem Upgrade geschlossen. Sie öffnet Schritt für Schritt per Governance, mit getrennten Abstimmungen. Bis dahin werden `sendTransaction`, Deploys und jede SVM-Richtung von Cross-VM-Aufrufen abgelehnt.
* Cross-VM-Aufrufe in die SVM: geschlossen mit der Lane.
* `executeCrossVMCallWithCallback` wird mit dem Upgrade ausgeliefert; der Bridge-Precompile, über den es läuft, ist im Mainnet beim Upgrade nicht aktiv.
* Sonst ändert sich nichts: Guthaben, Adressen, die Denomination (`uqor`, 6 Dezimalstellen) und die Chain-ID bleiben gleich.

## In diesem Durchlauf nicht getestet {#not-tested}

* Phantom und andere Wallet-Standard-Wallets.
* `anchor deploy` (das Programm wurde mit `solana program deploy` deployt).
* Ein erfolgreicher Aufruf einer Instruktion des deployten Anchor-Programms.
* `executeCrossVMCallWithCallback` und EVM zu SVM über `0x0901` unter v3.3.0.
* SVM zu EVM und SVM zu QoreChain Native (kein Programm ist gelistet).
* Ein Guardian-Stopp und ein Limit über 0.

## Siehe auch {#see-also}

* [SVM im Testnet (v3.2.9)](/developer-guide/svm-testnet-v329): die vollständige Anleitung, Schlüsselnachweis, Fenster, Fehler.
* [SVM-Lane (v3.2.8)](/developer-guide/svm-lane-v328): Lane-Zustand, Rent und Verwahrungslimits.
* [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability) und [Referenz der Cross-VM-Aufrufe](/developer-guide/cross-vm-reference).
* [Upgrade auf v3.3.0](/developer-guide/upgrade-v330).
* [Post-Quanten-Signieren](/developer-guide/post-quantum-signing) und [Schlüsselregistrierung](/developer-guide/key-registration).
