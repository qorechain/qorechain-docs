---
slug: /appendix/version-history
title: Versionshistorie
sidebar_label: Versionshistorie
sidebar_position: 3
---

# Versionshistorie

Öffentliche Versionshistorie für QoreChain. Das Mainnet **`qorechain-vladi`** (EVM-Chain-ID **9801**, erstmals gestartet am 7. Juni 2026; erster Block der aktuellen Chain am 29. Juni 2026) läuft mit **v3.3.0** (per beschleunigtem Governance-Vorschlag 22 bei Höhe 4.881.500 am 22. Dezember 2026 angewendet; siehe [v3.3.0](#v330)). Das vorherige Release v3.2.10 wurde bei Höhe 4.653.500 am 9. Dezember 2026 per Vorschlag 21 angewendet, v3.2.9 wurde bei Höhe 4.420.000 am 26. November 2026 per Vorschlag 18 angewendet, v3.2.8 wurde bei Höhe 4.273.000 am 18. November 2026 per Vorschlag 17 angewendet, v3.2.7 bei Höhe 4.164.600 am 12. November 2026 per Vorschlag 16, v3.2.6 bei Höhe 4.020.000 am 4. November 2026, v3.2.5 bei Höhe 3.906.833 am 29. Oktober 2026, v3.2.4 bei Höhe 3.742.566 am 23. Oktober 2026 und v3.2.3 bei Höhe 3.662.051 am 20. Oktober 2026). Das Testnet **`qorechain-diana`** (EVM-Chain-ID **9800**) läuft seit dem 8. Dezember 2026 mit **v3.3.0** (per beschleunigtem Testnet-Governance-Vorschlag 73 bei Höhe 11.529.500 angewendet; siehe [v3.3.0](#v330)). Davor lief das Testnet ab dem 24. November 2026 mit v3.2.10 (Höhe 10.654.800), ab dem 20. November 2026 mit v3.2.9 (Höhe 10.424.000; siehe [v3.2.9](#v329)) und ab dem 12. November 2026 mit v3.2.8 (Höhe 9.929.500; siehe [v3.2.8](#v328)); v3.2.4 erreichte es bei Höhe 8.337.253 (19. Oktober 2026), v3.2.5 bei Höhe 8.890.800 (26. Oktober 2026), v3.2.6 bei Höhe 8.970.638 (27. Oktober 2026) und v3.2.7 bei Höhe 9.594.600 (6. November 2026, siehe [v3.2.7](#v327)).

:::note
Die folgenden Einträge sind Zusammenfassungen der wichtigsten Funktionen auf hoher Ebene. Frühere `v1.x`-Einträge werden als historische Aufzeichnung der Testnet-Releaselinie vor dem Mainnet beibehalten. Das Release-Manifest ([Verbindung zum Mainnet](/getting-started/connecting-to-mainnet)) wird separat vom Taggen freigegeben und kann einem Tag zeitlich etwas hinterherhinken — prüfen Sie es direkt, um zu sehen, was eine frische Installation tatsächlich herunterlädt.
:::

## Mainnet-Governance-Zeitleiste {#governance-timeline}

Mainnet-Governance-Vorschläge auf der laufenden Chain seit dem 14. Oktober 2026. Die Vorschläge 7 bis 14, 16, 17, 19, 21 und 22 waren beschleunigt (Abstimmungszeitraum von einem Tag); die Vorschläge 15, 18 und 20 nutzten den normalen Abstimmungszeitraum von zwei Tagen. Fünfzehn wurden mit allen abstimmenden gebundenen Stakes dafür verabschiedet; Vorschlag 20 wurde abgelehnt. Die vollständige Liste steht unter `GET /cosmos/gov/v1/proposals` auf `https://api.qore.host`.

| Vorschlag | Was er bewirkt | Abstimmung | Ergebnis |
| --- | --- | --- | --- |
| 7 | Wendet v3.2.2 bei Höhe 3.556.788 an | 14.–15. Oktober 2026 (endet 21:24 UTC) | Verabschiedet; angewendet am 16. Oktober 2026 |
| 8 | Gibt die Light-Node-Reserve (3.156.983,796395 QOR) an die Foundation frei | 18.–19. Oktober 2026 (endet 19:15 UTC) | Verabschiedet |
| 9 | Gibt den gestrandeten Staker-Anteil (6.693.045,921330 QOR) an die Foundation frei | 18.–19. Oktober 2026 (endet 19:15 UTC) | Verabschiedet |
| 10 | Emission: setzt die feste Emission auf 86.000 QOR pro Epoche und die kumulative Obergrenze auf 590.000.000 QOR (Epochenlänge unverändert; die erste Epoche mit 86.000 QOR beginnt bei Block 3.672.000) | 18.–19. Oktober 2026 (endet 19:15 UTC) | Verabschiedet |
| 11 | Wendet v3.2.3 bei Höhe 3.662.051 an | 18.–19. Oktober 2026 (endet 19:15 UTC) | Verabschiedet; angewendet am 20. Oktober 2026 |
| 12 | Gibt den korrigierten gestrandeten Staker-Anteil (3.807.496,785528 QOR, bei der v3.2.3-Höhe neu berechnet) an die Foundation frei | 20. Oktober 2026 20:01 UTC bis 21. Oktober 2026 20:01 UTC | Verabschiedet |
| 13 | Koordiniertes Upgrade auf v3.2.4 bei Höhe 3.742.566: optionales zeitgesperrtes Staking, Light-Node-Belohnungsgrenze ab der Registrierung gezählt, ein Besitz-Flag für Post-Quanten-Schlüssel, Besitznachweis für Bridge-Validatoren, das RDK-Challenge-Fenster in Blockzeit und node-lokale Härtung | 20. Oktober 2026 21:18 UTC bis 21. Oktober 2026 21:18 UTC | Verabschiedet; angewendet am 23. Oktober 2026 bei Höhe 3.742.566 |
| 14 | Koordiniertes Upgrade auf v3.2.5 (Build 2) bei Höhe 3.906.833 (die Nodes blieben bis zu dieser Höhe auf v3.2.4, hielten dort an und starten mit v3.2.5 neu; die Transaktionssignierung bleibt unverändert). Der Inhalt steht unter [v3.2.5](#v325) | 27. Oktober 2026 00:29 UTC bis 28. Oktober 2026 00:29 UTC | Verabschiedet; am 29. Oktober 2026 bei Höhe 3.906.833 angewendet |
| 15 | Koordiniertes Upgrade auf v3.2.6 (Build 3) bei Höhe 4.020.000 (die Nodes blieben bis zu dieser Höhe auf v3.2.5, hielten dort an und starteten mit v3.2.6 neu; die Transaktionssignierung bleibt unverändert). Der Inhalt steht unter [v3.2.6](#v326) | 1. November 2026 21:36 UTC bis 3. November 2026 21:36 UTC | Verabschiedet; am 4. November 2026 bei Höhe 4.020.000 angewendet |
| 16 | Koordiniertes Upgrade auf v3.2.7 (Build 3) bei Höhe 4.164.600 (die Nodes blieben bis zu dieser Höhe auf v3.2.6, hielten dort an und starteten mit v3.2.7 neu; die Transaktionssignierung bleibt unverändert). Der Inhalt steht unter [v3.2.7](#v327) | 9. November 2026 23:08 UTC bis 10. November 2026 23:08 UTC | Verabschiedet; am 12. November 2026 bei Höhe 4.164.600 angewendet |
| 17 | Koordiniertes Upgrade auf v3.2.8 (Build 3) bei Höhe 4.273.000 (die Nodes blieben bis zu dieser Höhe auf v3.2.7, hielten dort an und starteten mit v3.2.8 neu; die Transaktionssignierung bleibt unverändert). Der Inhalt steht unter [v3.2.8](#v328) | 15. November 2026 20:23 UTC bis 16. November 2026 20:23 UTC | Verabschiedet; am 18. November 2026 bei Höhe 4.273.000 angewendet |
| 18 | Koordiniertes Upgrade auf v3.2.9 bei Höhe 4.420.000. Der Inhalt ist unter [v3.2.9](#v329) aufgeführt | 24. November 2026 18:15 UTC bis 26. November 2026 18:15 UTC | Angenommen; am 26. November 2026 bei Höhe 4.420.000 angewendet |
| 19 | Setzt ein Block-Gaslimit von 500.000.000 (zuvor war das Limit unbegrenzt) | 5. Dezember 2026 21:53 UTC bis 6. Dezember 2026 21:53 UTC | Verabschiedet |
| 20 | Koordiniertes Upgrade auf v3.2.10 bei Höhe 4.652.000 | 6. Dezember 2026 01:20 UTC bis 8. Dezember 2026 01:20 UTC | Abgelehnt (es wurden keine Stimmen abgegeben) |
| 21 | Koordiniertes Upgrade auf v3.2.10 bei Höhe 4.653.500. Der Inhalt ist unter [v3.2.10](#v3210) aufgeführt | 8. Dezember 2026 09:45 UTC bis 9. Dezember 2026 09:45 UTC | Verabschiedet; am 9. Dezember 2026 bei Höhe 4.653.500 angewendet |
| 22 | Koordiniertes Upgrade auf v3.3.0 bei Höhe 4.881.500. Der Inhalt ist unter [v3.3.0](#v330) aufgeführt | 20. Dezember 2026 21:47 UTC bis 21. Dezember 2026 21:47 UTC | Verabschiedet; am 22. Dezember 2026 bei Höhe 4.881.500 angewendet |

Siehe [Tokenomics](/architecture/tokenomics#stranded-and-reserve) dazu, was die Freigaben bedeuten, und [Governance](/user-guide/governance) dazu, wie man abstimmt.

---

## Post-Quanten-Blocksignaturen im Mainnet (24. Dezember 2026) {#pq-consensus-mainnet}

Kein neues Release: Dies ist der Post-Quanten-Konsens von [v3.3.0](#v330), der im Mainnet `qorechain-vladi` wirksam wird.

* **Aktivierung.** Aktivierungshöhe 4.924.700. Ab dort signiert jeder Validator neben Ed25519 auch mit ML-DSA-65. Die Signaturen für Block H stehen in Block H+1, in `pq_last_commit`, sodass [Block 4.924.701](https://rpc.qore.host/block?height=4924701) (19:38:13 UTC) der erste Block ist, der sie trägt.
* **Verpflichtend ab der Aktivierung.** Seit Block 4.924.700 muss jede Validatorstimme eine gültige Ed25519- und eine gültige ML-DSA-65-Signatur tragen, und rein klassische Stimmen werden abgelehnt. Ein Block benötigt Post-Quanten-Signaturen von mehr als zwei Dritteln der Stimmkraft.
* **Beobachtet.** In den ersten 216 Blöcken haben alle 8 Validatoren jeden Block mit beiden Schlüsseln signiert. Registrierte Schlüssel und etwaige fehlende Validatoren sind unter [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status) aufgeführt.
* **Umfang.** Dies betrifft die Blocksignaturen der Validatoren. Der klassische Commit, den Light Clients und IBC sehen, ist unverändert, und IBC, Bridges, Relayer oder Verbindungen von Partnern werden dadurch nicht post-quantensicher.
* **State Sync.** Ein neuer Mainnet-Node, der State Sync verwendet, muss `trust_pq_hash` setzen. Siehe [Einen Node betreiben](/developer-guide/running-a-node#fast-bootstrap).

---

## v3.3.0: Post-Quanten-Signaturen der Validatoren (Mainnet und Testnet) {#v330}

v3.3.0 läuft seit dem 8. Dezember 2026 im Testnet `qorechain-diana` und seit dem 22. Dezember 2026 im Mainnet `qorechain-vladi`.

Testnet: per beschleunigtem Testnet-Governance-Vorschlag 73 bei Höhe 11.529.500 am 8. Dezember 2026 angewendet (Blockzeit etwa 22:33 UTC). Das Testnet-Manifest (`https://download.qore.host/testnet/latest.json`, gelesen am 11. Dezember 2026) setzt `version` und `minCompatible` auf 3.3.0 und `upgradeHeight` auf 11529500, mit dem Bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 Bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`).

* **Validatorsignaturen.** Ab Block 11.572.700 (9. Dezember 2026, 15:56 UTC) muss jeder Validator neben Ed25519 auch mit ML-DSA-65 signieren. Das Mainnet folgte am 24. Dezember 2026, siehe [Post-Quanten-Blocksignaturen im Mainnet](#pq-consensus-mainnet).
* **Cross-VM-Aufrufe.** Ein QoreChain-Native-Contract kann in die SVM aufrufen, ein über `0x0901` erreichter Contract kann zurück in die EVM aufrufen, QOR kann an einen Bridge-Aufruf in einen QoreChain-Native-Contract angehängt werden, und von der Governance aufgelistete SVM-Programme können die anderen Lanes aufrufen (am 11. Dezember 2026 war keines aufgelistet). Siehe [Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what).
* **State Sync.** Ein neuer Node, der State Sync verwendet, muss zusätzlich `trust_pq_hash` setzen. Siehe [Verbindung zum Testnet](/getting-started/connecting-to-testnet#trust-pq-hash).
* **Schlüsselregistrierung.** Eine erstmalige Registrierung eines Post-Quanten-Schlüssels ohne Besitznachweis wird abgelehnt (`pqc`-Code 231, keine Gebühr). Verwenden Sie `tx pqc register-key-v2` mit `--pqc-key`.
* **Limits und Gebühren.** Das EVM-Gas-Cap pro Transaktion beträgt 16.777.216 (Mainnet: 30.000.000), und die SVM-Basisgebühr beträgt 0.05 QOR pro Signatur (Mainnet: 0.045 QOR).

---

## v3.2.10: Cross-VM-Aufrufe von der EVM in die SVM (Mainnet und Testnet) {#v3210}

:::note Im Mainnet und Testnet live
v3.2.10 erreichte das Testnet `qorechain-diana` am 24. November 2026 und das Mainnet `qorechain-vladi` am 9. Dezember 2026. Im Mainnet bleiben die SVM-Lane und Cross-VM-Aufrufe aus, sodass der Pfad von der EVM zur SVM dort nicht genutzt werden kann.
:::

Mainnet: per beschleunigtem Governance-Vorschlag 21 bei Höhe 4.653.500 am 9. Dezember 2026 angewendet (Blockzeit etwa 17:43 UTC). Ein früherer Vorschlag für dasselbe Release bei Höhe 4.652.000 (Vorschlag 20) wurde abgelehnt. Das Mainnet-Manifest (`https://download.qore.host/mainnet/latest.json`, gelesen am 11. Dezember 2026) setzt `version` auf 3.2.10, `minCompatible` auf 3.2.9 und `upgradeHeight` auf 4653500, mit dem Bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111.889.348 Bytes, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`). Node-Betreiber ersetzen `qorechaind` und den gesamten Ordner `lib/`; der State bleibt erhalten. `qorechaind check-libs` prüft einen vorbereiteten Node.

Testnet: per beschleunigtem Testnet-Governance-Vorschlag 43 bei Höhe 10.654.800 am 24. November 2026 angewendet (Blockzeit etwa 07:32 UTC). Das am 29. November 2026 gelesene Testnet-Manifest setzte `version` und `minCompatible` auf 3.2.10 und `upgradeHeight` auf 10654800, mit dem Bundle `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 Bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`).

* **Härtung.** Das Upgrade aktiviert eine Protokollhärtung für die Registrierung und Verifizierung von Post-Quanten-Schlüsseln, Rollup-Auszahlungen und -Daten, Limits abstrakter Konten, Gas Abstraction, den EVM-Mindestgaspreis und den Cross-VM-Pfad zur SVM-Lane, korrigiert die Darstellung von IBC-Rate-Limit-Vorschlägen über REST und ergänzt ein node-lokales Timeout für die Transaktionsprüfung. Das Gas für bestehende Transaktionsarten bleibt unverändert.
* **EVM zu SVM.** Ein EVM-Contract oder -Konto kann über die `0x0901`-Bridge ein SVM-Programm auf der Allowlist der Governance in derselben Transaktion aufrufen. Ein Konto ohne Code benötigt sowohl ein EVM-Fenster als auch ein SVM-Fenster mit einem Bridge-Budget. Siehe [EVM zu SVM](/developer-guide/cross-vm-interoperability#evm-to-svm).
* **Wer was aufrufen kann.** Die vorhandenen Richtungen zwischen den drei virtuellen Maschinen sind unter [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability#who-can-call-what) aufgeführt. In v3.2.10 kann ein QoreChain-Native-Contract nicht in die SVM aufrufen, und SVM-Programme rufen keine der anderen beiden Lanes auf.

---

## v3.2.9: Solana-Wire-Transaktionen, SVM-Autorisierungsfenster, Listen in der Fensterabfrage, Cross-VM-Regeln für die SVM (Mainnet und Testnet) {#v329}

:::note Im Mainnet und Testnet live
v3.2.9 lief zuerst ab dem 20. November 2026 im Testnet `qorechain-diana` und läuft seit dem 26. November 2026 im Mainnet `qorechain-vladi`. Im Mainnet bleibt die Solana-kompatible Lane aus, Cross-VM-Aufrufe bleiben pausiert und der Contract-Upload bleibt allein der Governance vorbehalten; die folgenden Punkte, die diese benötigen, sind dort daher nicht nutzbar. Die Listen in der Fensterabfrage funktionieren in beiden Netzwerken.
:::

**Release-Schwerpunkt:** Die Solana-kompatible Lane im Testnet nimmt die Transaktionen an, die eine Solana-Wallet signiert, ein Konto kann einen Solana-Schlüssel für eine begrenzte Nutzung autorisieren, die EVM-Fensterabfrage liefert den gesamten Geltungsbereich, und die Cross-VM-Aufrufe in die SVM folgen denselben Regeln wie die Aufrufe in die EVM.

Testnet: per Governance-Vorschlag 39 auf Höhe 10.424.000 am 20. November 2026 angewendet (Blockzeit etwa 08:58 UTC; am 22. November 2026 gegen die Live-Testnet-REST geprüft, wobei der Vorschlag als verabschiedet mit allen abstimmenden gebundenen Stakes dafür angezeigt wurde). Mainnet: per Governance-Vorschlag 18 auf Höhe 4.420.000 am 26. November 2026 angewendet (Blockzeit etwa 18:38 UTC). Das Mainnet-Manifest (`https://download.qore.host/mainnet/latest.json`, gelesen am 29. November 2026) setzt `version` und `minCompatible` auf 3.2.9 und `upgradeHeight` auf 4420000, mit dem Bundle `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111.751.202 Bytes, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`). Das Gas für bestehende Transaktionsarten bleibt unverändert. Node-Betreiber kopieren wie bei v3.2.8 den gesamten Ordner `lib/` des Release-Bundles.

* **Solana-Wire-Transaktionen.** Eine von einer Solana-Wallet signierte Transaktion wird on-chain in `MsgSolanaTransaction` transportiert. Die Chain prüft jede Solana-Signatur, den aktuellen Blockhash und den Fee Payer, führt die Anweisungen der Reihe nach und in einem Schritt aus und lehnt eine Signatur ab, die sie schon gesehen hat. Die Nachricht läuft nur als Top-Level-Nachricht einer eigenen, sie tragenden Transaktion: Unter authz und wenn ein Contract sie auslöst, wird sie abgelehnt. Das Solana-kompatible JSON-RPC eines Nodes nimmt eine signierte Transaktion über `sendTransaction` an und signiert und sendet die tragende Transaktion für Sie, wenn ein Relayer-Schlüssel gesetzt ist. Zum Kommandozeilen-Relay siehe [SVM im Testnet](/developer-guide/svm-testnet-v329#relay).
* **Gebührengrenze der tragenden Transaktion.** Die Gebühr der Transaktion, die eine Solana-Transaktion trägt, muss in QOR bezahlt werden und von dem gedeckt sein, was die darin enthaltenen Solana-Transaktionen zahlen. Eine tragende Transaktion, deren Gebühr nicht gedeckt ist, wird abgelehnt, bevor etwas übernommen wird.
* **SVM-Autorisierungsfenster mit Schlüsselnachweis.** `MsgOpenSVMWindow` und `MsgCloseSVMWindow` lassen ein Konto mit einem Post-Quanten-Schlüssel einen Solana-Schlüssel für eine begrenzte Zahl von Blöcken, Transaktionen und QOR autorisieren, optional beschränkt auf aufgelistete Programme. Das Öffnen eines Fensters braucht einen Nachweis, dass Sie den Solana-Schlüssel besitzen (Feld 7, `svm_key_proof`). Zwei optionale Felder setzen ein eigenes Budget für Ausführungen, die unter einem authz-Grant in Ihrem Namen gesendet werden (`on_behalf_max_txs`, `on_behalf_max_value`); lassen Sie sie weg, werden solche Ausführungen abgelehnt. Token-Beträge zählen nicht zum Wertlimit des Fensters, und ein Fenster ohne Programmliste lehnt dauerhafte Token-Freigaben wie das Genehmigen eines Delegierten ab.
* **Geltungsbereichslisten in der EVM-Fensterabfrage.** In beiden Netzwerken liefert die Fensterabfrage (`GET /qorechain/pqc/v1/evm_window/{address}` und die passende gRPC- und Kommandozeilenabfrage) nun die drei Listen, mit denen ein Fenster geöffnet wurde: `validators` (Feld 14), `staking_validators` (Feld 15) und `ibc_receivers` (Feld 16). Vor v3.2.9 lieferte das Zurücklesen nur `allowed_targets`. Siehe [EVM-Fenster-Referenz](/developer-guide/evm-window-reference#window-query-lists).
* **Alle `qor_`-JSON-RPC-Methoden bereitgestellt.** Die übrigen 25 Methoden des `qor_`-Namespace (jede auf der [qor_-Namespace-Seite](/api-reference/json-rpc-qor_-namespace) aufgeführte Methode außer `qor_getKEMKey`, die schon bereitgestellt war) antworten auf dem öffentlichen Testnet-EVM-Endpunkt. Am 22. November 2026 lieferte dort keiner der 26 Namen method-not-found. Am 29. November 2026 lieferte der öffentliche Mainnet-EVM-Endpunkt für alle 26 method-not-found.
* **Cross-VM-Regeln für die SVM.** Senden Sie SVM-Nachrichten als Top-Level-Nachrichten der Transaktion. Eine `MsgExecuteProgram`, die in eine authz-Ausführung mit dem Konto selbst als Grantee eingewickelt ist, gilt als im Namen des Kontos gesendet und braucht dann ein Fenster mit einem On-Behalf-Budget. Ein `MsgCrossVMCall` in die SVM, den ein anderes Konto in Ihrem Namen sendet, wird abgelehnt; erteilen Sie stattdessen einen Grant für `MsgExecuteProgram`. Ein fehlgeschlagener Aufruf in die SVM meldet `svm execution failed` mit dem Code und einer kurzen Beschreibung, und Rückgabedaten sind die des aufgerufenen Programms selbst.
* **Adressen in neuen Nachrichten.** Jeder in v3.2.9 neue Nachrichtentyp lehnt eine Bech32-Adresse ab, die nicht in ihrer kanonischen Kleinbuchstabenform vorliegt.
* **Relay-Limits.** Eine über ein Gateway gesendete Solana-Transaktion zählt gegen ihren Fee Payer: standardmäßig 600 pro 30 Blöcke (etwa eine Minute). Ein großes Programm-Deploy von einem Schlüssel kann das überschreiten; schreiben Sie zuerst den Programmpuffer, warten Sie eine Minute und deployen Sie aus dem Puffer.

---

## v3.2.8: Contract-Gebühren, Gas-Obergrenzen, EVM-Fenster-Optionen, asynchroner Cross-VM-Escrow, RDK-Beweise (Mainnet und Testnet) {#v328}

:::note Live im Mainnet und im Testnet
v3.2.8 läuft seit dem 12. November 2026 im Testnet `qorechain-diana` und seit dem 18. November 2026 im Mainnet `qorechain-vladi`. Punkte, die von einer Nachricht abhängen, die der Mainnet-Circuit-Breaker weiterhin pausiert (Contract-Upload und -Instanziierung, Cross-VM-Aufrufe und die übrigen pausierten Nachrichten, aufgeführt unter [Chain-Parameter](/appendix/chain-parameters#circuit-breaker)), bleiben im Mainnet vorerst pausiert, und die Solana-kompatible Spur bleibt dort ausgeschaltet.
:::

**Release-Schwerpunkt:** Smart-Contract-Gebühren, die der tatsächlichen Arbeit folgen, Gas-Obergrenzen pro Transaktion, optionale Listen für EVM-Autorisierungsfenster, ein mit Escrow abgesicherter und begrenzter asynchroner Cross-VM-Aufruf, ein umfassenderes Rollup Development Kit, strengere Abstract Accounts und die Solana-kompatible Spur, die im Testnet geschlossen ist.

Testnet: per Governance-Vorschlag 36 auf Höhe 9.929.500 am 12. November 2026 angewendet (die Nodes hielten gegen 03:35 UTC an und liefen um 03:37 UTC alle mit v3.2.8); Mainnet: per Governance-Vorschlag 17 auf Höhe 4.273.000 am 18. November 2026 angewendet (Blockzeit etwa 15:01 UTC). Das Mainnet-Manifest (`https://download.qore.host/mainnet/latest.json`, am 19. November 2026 gelesen) setzt `version` auf 3.2.8, `minCompatible` auf 3.2.7 und `upgradeHeight` auf 4273000, mit dem Bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 Bytes, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Am 19. November 2026 meldete das Mainnet 30.000.000 Gas pro EVM-Transaktion und 16.384 Bytes Precompile-Eingabe.

* **Smart-Contract-Gebühren entsprechen der tatsächlichen Arbeit.** Die Ausführung von CosmWasm, Uploads, das Laden von Code und der Speicher werden bepreist. Es gibt ein Contract-Budget pro Block und eine Auslastungsbepreisung, die nur steigt, wenn die Blöcke voll sind. Schätzen Sie Gas immer per Simulation. Siehe [CosmWasm im SDK](/sdk/guides/cosmwasm#gas).
* **Gas-Obergrenzen.** 50.000.000 pro Cosmos-Transaktion und 30.000.000 pro EVM-Transaktion (`GET /qorechain/pqc/v1/evm_limits`).
* **EVM-Autorisierungsfenster.** Ein Fenster kann optionale Listen von Validatoren, Staking-Validatoren und IBC-Empfängern tragen. Eingebaute Cosmos-Contracts, die über ein Fenster erreichbar sind, sind auf eine kurze sichere Liste beschränkt. Signaturen, die ein Contract On-Chain prüft (Permits, EIP-712), setzen voraus, dass der prüfende Contract im Fenster steht. Das Rotieren oder erneute Registrieren eines Schlüssels schließt das Fenster. Siehe [EVM-Fenster-Optionen](/developer-guide/evm-development#evm-window-v328).
* **Asynchrone Cross-VM-Aufrufe.** Ein asynchroner Aufruf hält einen erstattbaren Escrow, nimmt `async_gas_limit` und `async_max_factor` entgegen und ist auf 100 ausstehende Aufrufe pro Absender begrenzt; die Abfrage der ausstehenden Aufrufe ist paginiert. Siehe [Asynchrone Aufrufe](/developer-guide/cross-vm-interoperability#async-calls).
* **RDK.** Datenveröffentlichung, Based Sequencing, optimistische `qledger-v1`-Rollups mit Fraud Proofs (ein Fraud Proof verbrennt die Hälfte der geslashten Bond und zahlt die Hälfte an den Herausforderer) und private Rollups mit ML-KEM-1024-Umschlägen. Das STARK-Settlement ist bis zum nächsten Release pausiert. SNARK-Eingaben werden modulo dem BLS12-381-Körper reduziert, wo die Chain sie festlegt.
* **Abstract Accounts.** Das Verknüpfen eines Schlüssels erfordert einen Besitznachweis, und Schlüssel, die Werte bewegen können, brauchen eine Ausgabenregel. Eine fehlgeschlagene Ausführung wird als fehlgeschlagen gemeldet.
* **Solana-kompatible Spur im Testnet geschlossen,** bis eine Governance-Abstimmung sie wieder öffnet (Testnet-Governance-Vorschlag 37 hat sie am 12. November 2026 wieder geöffnet). Im Mainnet bleibt die Spur aus, und ihre öffentlichen Endpunkte sind dort nur lesbar.
* **Node-Betreiber.** Kopieren Sie den gesamten Ordner `lib/` des Release-Bundles (er fügt neben den vorhandenen eine Contract-Runtime-Bibliothek hinzu) und halten Sie den Contract-Speicher-Cache bei mindestens 256 MiB. Neue Route: `GET /qorechain/svm/v1/params`.
* **Clients.** Gas per Simulation für Contracts ist unter [CosmWasm im SDK](/sdk/guides/cosmwasm#gas) beschrieben, Fenster-Optionen unter [EVM-Fenster-Optionen](/developer-guide/evm-development#evm-window-v328) und asynchrone Aufrufe unter [Asynchrone Aufrufe](/developer-guide/cross-vm-interoperability#async-calls).

---

## v3.2.7: Post-Quanten-Multisig, textuelles Signieren, Staking-APR-Routen, aktive Cross-VM-Brücke (Mainnet und Testnet) {#v327}

:::note Live im Mainnet seit dem 12. November 2026
v3.2.7 läuft seit dem 6. November 2026 im Testnet und seit dem 12. November 2026 im Mainnet. **Mainnet: per Governance-Vorschlag 16 bei Höhe 4.164.600 am 12. November 2026 angewendet** (die Blöcke liefen gegen 15:01 UTC wieder; alle 10 Nodes führen denselben Build aus, und alle 8 Validatoren haben signiert). Das Mainnet-Manifest (`https://download.qore.host/mainnet/latest.json`) setzt `version` und `minCompatible` auf 3.2.7 und `upgradeHeight` auf 4164600, mit dem Bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 Bytes, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Bei dieser Höhe wurden elf Protokollschalter eingeschaltet (`evm-window-used-event`, `pqc-multisig`, `pqc-verify-gas-calibrated`, `rdk-zk-verification-key`, `svm-addr-canonical-identity`, `svm-addr-map-canonical`, `crossvm-panic-contained`, `crossvm-address-shapes`, `evm-precompile-call-limit-exact`, `evm-internal-gas-accounting` und `evm-selfdestruct-staking-guard`), und das Mainnet listet nun 101 Protokoll-Features. Am 12. November 2026 auf `https://api.qore.host` geprüft: `GET /qorechain/pqc/v1/multisig/{address}`, `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` und `GET /qorechain/svm/v1/cluster_info` antworteten mit `200`, und `POST /qorechain/pqc/v1/textual_sign_doc` wurde bereitgestellt (ein leerer Body ergab `400`). Im Mainnet weiterhin abgeschaltet: die SVM-Lane, der Cross-VM-Aufruf sowie CosmWasm-Upload und -Instanziierung. Die Hinweise zu den einzelnen Punkten unten, die am 7. November 2026 im Testnet gelesen wurden, behalten dieses Datum.
:::

**Release-Schwerpunkt:** Im Testnet hat der Governance-Vorschlag 33 v3.2.7 (Build 3) bei Höhe **9.594.600** am 6. November 2026 (gegen 15:00 UTC) angewendet. Das Testnet-Manifest (`https://download.qore.host/testnet/latest.json`) setzt `version` und `minCompatible` auf 3.2.7 und `upgradeHeight` auf 9594600, mit dem Bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 Bytes, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Ein Node, der noch auf v3.2.6 läuft, hält bei dieser Höhe an: Ersetzen Sie `qorechaind` und die gemeinsamen Bibliotheken und starten Sie ihn neu; der State bleibt erhalten, und ein Resync ist nicht nötig. Signaturformat (Sign-Bytes v2), Adressen, Dezimalstellen und Gebühren bleiben unverändert.

* **Hybrider Post-Quanten-k-aus-n-Multisig.** Eine neue Nachricht, `/qorechain.pqc.v1.MsgRegisterPQCMultisig`, registriert einen Multisig, dessen Post-Quanten-Menge den Mitgliedern und Schlüsseln des aktuellen klassischen Multisigs des Kontos folgt. `GET /qorechain/pqc/v1/multisig/{address}` liest ihn (`{"found":false,"multisig":null}` für ein Konto ohne Multisig; geprüft am 7. November 2026). Im Testnet ist noch kein Multisig registriert, daher wurde die Nachricht nicht on-chain gesehen.
* **Textuelles Signieren für Hardware-Wallets.** SIGN_MODE_TEXTUAL funktioniert mit der Post-Quanten-Erweiterung. `qorechaind tx pqc cosign` unterstützt es, und Web-Wallets können das zu signierende Dokument mit `POST /qorechain/pqc/v1/textual_sign_doc` erstellen (geprüft am 7. November 2026: es lieferte das Dokument und seine Screens für eine Test-Überweisung). Siehe [REST-/gRPC-Endpunkte](/api-reference/rest-grpc-endpoints#pqc-multisig-textual).
* **Gas für die Post-Quanten-Verifikation kalibriert.** Das Gas, das für die Prüfung einer Post-Quanten-Signatur berechnet wird, wird nun aus Messungen statt aus einer Schätzung festgelegt.
* **Staking-APR-Routen.** `GET /qorechain/stakingtier/v1/apr`, `/apr/{delegator}` und `/pool` melden den Basissatz und die Tier-Boni (gelesen am 7. November 2026). Die Sätze sind Auslesewerte der letzten Abrechnung: **nicht garantiert** und kein Versprechen irgendeiner Rendite.
* **RDK: Verification Keys für ZK-Rollups.** Ein ZK-Rollup kann seinen Verification Key registrieren (`MsgSetVerificationKey`, später `MsgUpdateVerificationKey`), und ein ZK-Batch für ein Rollup ohne Key wird abgelehnt, bevor die Gebühr bezahlt wird. ZK Settlement bleibt auf das Testnet beschränkt und ist nicht im Mainnet. Im Testnet ist kein ZK-Rollup registriert, und keine REST-Route liest einen Key, daher wurde dies hier nicht Ende-zu-Ende ausgeführt.
* **EVM-Fenster-Event.** Eine EVM-Transaktion, die das Autorisierungsfenster verbraucht, emittiert `pqc_evm_window_used` (Attribute `address`, `evm_address`, `window_open_height`, `used_txs`, `used_value`, `tx_value` und `source`). Am 7. November 2026 wurden im Testnet elf solche Transaktionen indiziert.
* **SVM-Cluster-Identität.** `GET /qorechain/svm/v1/cluster_info` und der SVM-JSON-RPC (`getGenesisHash`, zusätzliche Felder in `getVersion`) melden den Genesis-Hash und die Wallet-Standard-Chain-ID des Clusters. SVM bleibt aus (`execution_enabled` ist `false`, und `MsgExecuteProgram` ist weiterhin durch den Circuit Breaker abgeschaltet).
* **Cross-VM-Brücke im Testnet aktiv.** Der Precompile der Brücke von EVM zu QoreChain Native unter `0x0000000000000000000000000000000000000901` steht in der aktiven Precompile-Liste des Testnets (Testnet-Governance-Vorschlag 32, 3. November 2026) mit einer Allowlist aus drei geprüften `cosmwasm:`-Contracts und wurde nach dem Upgrade mit `eth_call` getestet (7. November 2026). Seine ABI ist `executeCrossVMCall(uint8,string,bytes)` (Selektor `0x3c11078c`). Ein Aufruf mit VM-Typ 1 und einem Ziel außerhalb der Allowlist wird mit `is not allowlisted` abgelehnt; ein Ziel auf der Allowlist wird erreicht (der Aufruf scheitert dann im Contract, wenn die Payload nicht verstanden wird); andere VM-Typen als 1 werden abgelehnt (`only 1 (CosmWasm) is reachable`). Im Mainnet bleiben `0x0901` und Cross-VM-Aufrufe auch nach dem v3.2.7-Upgrade aus (Circuit Breaker), bis zu einer gesonderten Governance-Entscheidung.
* **Node-lokale Teile.** Textuelles Signieren und die Abfrage des textuellen Sign-Dokuments, die Staking-APR-Abfragen, die SVM-Route `cluster_info`, die erc20-Kommandozeilenkorrekturen und lesbare Quittungen für zurückgerollte EVM-Transaktionen sind im v3.2.7-Binary enthalten und haben keinen Protokollschalter, sodass sie seit dem 12. November 2026 im Mainnet verfügbar sind.
* **JSON-RPC.** `eth_getBlockByNumber`, `eth_getBlockReceipts` und `eth_feeHistory` sind zuverlässiger, auch für Blöcke, die eine fehlgeschlagene EVM-Transaktion enthalten.
* **Auf keinem der beiden Netzwerke war mit diesem Release ein Precompile unter `0x08xx` aktiv**; die aktive Liste des Testnets war `0x0901`, `0x0A01`, `0x0A02` und `0x0C01`, die des Mainnets war leer.
* **Clients.** Dieses Handbuch dokumentiert keine Builder für die neuen v3.2.7-Nachrichten (Multisig-Registrierung, textuelles Signieren, Verification Keys) in den öffentlichen SDK- oder RDK-Clients; setzen Sie sie nicht voraus.

---

<a id="testnet-v326"></a>

## v3.2.6: Abfragerouten, IBC-Ratenlimits und Weiterleitung, Live-PRISM-Werte (Mainnet) {#v326}

**Release-Schwerpunkt:** Das Mainnet-Release vom 4. bis 12. November 2026 (v3.2.7 hat es abgelöst; das Testnet läuft seit dem 12. November 2026 mit [v3.2.8](#v328)). Der Governance-Vorschlag 15 hat es auf dem Mainnet bei Höhe **4.020.000** am 4. November 2026 (gegen 14:45 UTC) angewendet: Die Nodes blieben bis zu diesem Block auf v3.2.5, hielten dort an und starteten mit v3.2.6 neu. Das Testnet `qorechain-diana` hat es zuerst übernommen, per Testnet-Governance-Vorschlag 28 bei Höhe 8.970.638 (27. Oktober 2026, 16:58 UTC). Das Mainnet-Manifest setzte damals `version` und `minCompatible` auf 3.2.6 mit `upgradeHeight` 4020000, sodass ein Node, der dem Mainnet beitrat, damals v3.2.6 benötigte (neue Nodes folgen jetzt dem v3.2.7-Manifest). Signaturformat (Sign-Bytes v2), Adressen, Dezimalstellen, Memos und Gebühren bleiben unverändert.

* **Neue Leseroutes, jetzt auf dem Mainnet bereitgestellt.** Am 4. November 2026 auf dem Mainnet geprüft: `GET /qorechain/pqc/v1/params`, der vollständige Satz der PRISM-Abfragen (`x/rlconsensus`) unter `/qorechain/rlconsensus/v1/` (`agent`, `params`, `observation`, `reward`, `policy`, `applied_params`, `last_action`), die Reputationsrouten unter `/qorechain/reputation/v1/` (`params`, `validators` und `validator/{address}`) sowie die IBC-v2-Client-Routen `/ibc/core/client/v2/config/{client_id}` und `/ibc/core/client/v2/counterparty_info/{client_id}`. Alle antworteten auf `https://api.qore.host` mit HTTP 200, außer `counterparty_info`, das für einen Client ohne Gegenseite mit 404 antwortet (das Mainnet hat noch keinen IBC-Client). Vor v3.2.6 antwortete das Mainnet auf diesen Routen mit 501. Die AMM-Routen unter `/qorechain/amm/v1/` antworten auf beiden Netzwerken. Siehe [REST-/gRPC-Referenz](/api-reference/rest-grpc-endpoints).
* **PRISM bleibt auf dem Mainnet im Beobachtungsmodus.** Die neuen Routen zeigen den Mainnet-Agenten, wie er war: konservativer Modus, keine Policy-Gewichte geladen, kein Schritt gemacht (`current_epoch` und `total_steps` standen am 4. November 2026 auf `0`), und die vier PRISM-Steuernachrichten sind weiterhin durch den Circuit Breaker abgeschaltet. Im Testnet läuft der Agent im Schattenmodus (per Testnet-Governance-Vorschlag 29 gesetzt): Er beobachtet alle 10 Blöcke und hält eine vorgeschlagene Aktion fest, ohne einen Wert zu ändern. Siehe [PRISM](/architecture/prism-consensus-engine).
* **Live-PRISM-Werte in der EVM.** Der Precompile `rlConsensusParams` (Adresse `0x0000000000000000000000000000000000000c01`) liefert nun die angewendeten Werte des Moduls statt fester Zahlen. Auf dem Mainnet ist kein EVM-Precompile aktiv (die Liste der aktiven ist weiterhin leer); die Änderung wirkt dort also erst, wenn die Governance ihn aktiviert; auf dem Testnet ist er aktiv.
* **Undelegierung gesperrten Stakes früher abgelehnt.** Ein Node lehnt eine Undelegierung oder Redelegierung von durch die Stufe gesperrtem Stake ab, bevor sie den Mempool erreicht, sodass sie keine Gebühr kostet; eine abgelehnte Transaktionssimulation behält den Fehlercode des Moduls im Antworttext, und binäre gRPC-Metadaten werden nicht mehr als REST-Trailer gesendet.
* **RDK.** Batch-Abfragen erhalten ein Feld `withdrawals_bound`.
* **IBC-Ratenlimit.** Ein Ratenlimiter pro Channel für IBC-Transfers: Die Kontingente sind ein ganzzahliger Prozentsatz des Angebots pro Fenster von Stunden. **Die Governance legt die Limits fest; nichts geschieht automatisch, und heute sind keine Limits gesetzt** (eine leere Menge bedeutet unbegrenzt). Ein weitergeleitetes Paket wird auf beiden Channels belastet, und eine Rückerstattung gibt das Kontingent zurück. Das Mainnet hat noch keinen IBC-Channel.
* **IBC-Paketweiterleitung.** Ein eingehender IBC-v1-Transfer kann ein `forward`-Memo (Empfänger, Port, Channel) tragen, das ihn an einen anderen Channel weiterschickt, mit Rückerstattung an den Absender, falls ein Hop fehlschlägt. Es gibt keine Wiederholungen, und das Standard-Timeout pro Hop beträgt 10 Minuten; ein Token, das bei der Ankunft in ein ERC-20 umgewandelt wird, kann nicht weitergeleitet werden.
* **08-wasm-Light-Clients.** Die 08-wasm-Light-Client-Nachrichten (Client-Binary speichern, migrieren und entfernen) wurden hinzugefügt, nur für die Autorität. Die zulässigen Client-Typen enthalten weiterhin nur den Standard-Client (`07-tendermint` im Mainnet), sodass kein wasm-Light-Client erstellt werden kann, bis die Governance `08-wasm` hinzufügt.
* **Fest-Testtoken (nur Testnet).** Drei ERC-20-Verträge, die für das Builder-Fest bereitgestellt wurden, wurden per Testnet-Governance (Vorschlag 26) als Bank-Denominationen registriert: fUSD (6 Dezimalstellen), fETH (18) und fBTC (8). Es sind reine Testnet-Testtoken ohne Wert und existieren im Mainnet nicht. Siehe [Faucet](/dashboard/faucet#fest-tokens).

---

## v3.2.5: Native Schlüsselregistry, Governance-gesteuerte Cross-VM und Verträge, offene RDK-Challenges (Mainnet) {#v325}

**Release-Schwerpunkt:** Das Mainnet-Release vom 29. Oktober bis 4. November 2026 (v3.2.6 hat es abgelöst). Der Governance-Vorschlag 14 hat es auf dem Mainnet bei Höhe **3.906.833** am 29. Oktober 2026 (gegen 16:04 UTC) angewendet: Die Nodes blieben bis zu diesem Block auf v3.2.4, hielten dort an und starteten mit v3.2.5 neu, und die Transaktionssignierung bleibt unverändert. Das Testnet `qorechain-diana` hat es zuerst übernommen, per Testnet-Governance-Vorschlag 15 bei Höhe 8.890.800 (26. Oktober 2026); das Testnet ist am 27. Oktober auf v3.2.6 weitergezogen. Solange v3.2.5 aktuell war, setzte das Mainnet-Manifest `minCompatible` auf 3.2.5; jetzt ist es 3.2.6 (siehe [v3.2.6](#v326)). Das Upgrade aktiviert seine Protokollfunktionen bei der Upgrade-Höhe (83 sind auf dem Mainnet aktiviert, aufgelistet unter `GET /qorechain/pqc/v1/protocol_features`). **Dieses Upgrade aktiviert keinen EVM-Precompile**: Jeder braucht seine eigene Governance-Abstimmung, und die Liste der aktiven statischen Precompiles auf dem Mainnet ist weiterhin leer.

* **Native ML-KEM-Schlüsselregistry.** Ein Konto kann einen Post-Quanten-Verschlüsselungsschlüssel (ML-KEM) auf der Chain registrieren, damit andere ihn anhand der Adresse nachschlagen können.
* **Abstrakte Konten unter Governance.** Die Governance steuert die Konfiguration abstrakter Konten, und Ausgaberegeln werden strenger geprüft: Eine Regel, die nichts begrenzt, wird abgelehnt, und ein leerer oder ausschließlich aus Nullen bestehender Limiteintrag hebt die echten Limits nicht mehr auf. Smart Accounts sind auf dem Mainnet weiterhin abgeschaltet (`enabled` ist `false`).
* **Cross-VM-Aufrufe unter Governance.** Die Allowlist der Verträge, die die Cross-VM-Brücke aufrufen darf, wird von der Governance verwaltet und unter `GET /qorechain/crossvm/v1/params` bereitgestellt (vor v3.2.5 antwortete das Mainnet mit 501). Der Cross-VM-Aufruf hat ein kanonisches Antwortformat (`abi.encode(bytes)`, bei Ablehnung `Error(string)`), läuft atomar mit begrenzter Ausführung, und abgeschlossene Einträge werden bereinigt. Die Allowlist ist leer, der Cross-VM-Precompile `0x...0901` ist nicht aktiv, und `MsgCrossVMCall` ist weiterhin durch den Circuit Breaker abgeschaltet, sodass auf dem Mainnet noch nichts VM-übergreifend aufrufen kann.
* **Governance-gesteuertes CosmWasm-Deployment.** Der Vertrags-Upload bleibt der Governance vorbehalten; die Instanziierung genehmigten Codes ist der vorgesehene Weg. Auf dem Mainnet ist die Instanziierung weiterhin durch den Circuit Breaker abgeschaltet, und die Standard-Instanziierungsberechtigung ist weiterhin `Nobody`.
* **RDK-Settlement.** Rollup-Batches werden der Reihe nach abgerechnet, jedes Konto kann eine Challenge auflösen (die Chain prüft den Fraud Proof selbst), Abhebungen werden in Fraud Proofs eingebunden, und die RDK-Parameter sind per Governance änderbar und unter `GET /qorechain/rdk/v1/params` bereitgestellt. Siehe [Verhalten von Chain v3.2.5 für Rollups](/rollups/overview#v325). Auf dem Mainnet wurde noch kein Rollup erstellt.
* **Beschleunigte Vorschläge behalten ihre Stimmen.** Ein beschleunigter Vorschlag, der seine kurze Auszählung nicht besteht und in einen regulären Vorschlag umgewandelt wird, behält die bereits abgegebenen Stimmen.
* **EVM-Precompile-Regeln.** Precompile-Aufrufe sind auf das EVM-Autorisierungsfenster beschränkt, und der Circuit Breaker gilt für sie.
* **Post-Quanten-Verifikation wird einmal pro Unterzeichner berechnet**, und **exakter Simulations-Gas**: Das Gas, das eine Transaktionssimulation meldet, entspricht nun dem, was die Transaktion verbraucht.
* **Client-Unterstützung.** SDK 0.12.0 (30. Oktober 2026, alle fünf Sprachen) ist das Client-Release für diese Version: exaktes Gas für hybride Transaktionen, Builder und Lesezugriff für die ML-KEM-Schlüsselregistry, Lesezugriffe auf Abstract Accounts und die öffentlichen Endpunkte als Standardwerte der Presets. Siehe [Was 0.12.0 ergänzt](/sdk/install#whats-new-0120).
* **Härtung** aus zwei Sicherheitsaudits, die die Solana-kompatible (SVM-)Lane, Cross-VM, Rollups und die Gebührenbepreisung abdecken: In anderen Token bezahlte Gebühren werden aus dem richtigen Pooltyp bepreist, die Verbrennung bei einer fehlgeschlagenen Transaktion verwendet die umgerechnete Gebühr, und SVM-Deployments, Ausführung und Compute sind begrenzt.

## v3.2.4 — Light-Node-Registrierungsfenster und optionales zeitgesperrtes Staking

**Release-Schwerpunkt:** Das Mainnet-Release vom 23. Oktober bis 29. Oktober 2026. Es lief zuerst auf dem Testnet `qorechain-diana`: Der Testnet-Governance-Vorschlag 13 hat es bei Höhe **8.337.253** angewendet (19. Oktober 2026). Auf dem Mainnet hat der Governance-Vorschlag 13 es bei Höhe **3.742.566** am 23. Oktober 2026 angewendet: Die Nodes blieben bis zu diesem Block auf v3.2.3, hielten dort an und starteten mit v3.2.4 neu, und die Transaktionssignierung bleibt unverändert. Jede der folgenden Funktionen ist auf dem Mainnet und auf dem Testnet live.

* **Light-Node-Registrierungsfenster.** Die Belohnungsgrenze eines Light-Nodes beginnt zum späteren Zeitpunkt aus der vorherigen Abrechnung und der eigenen Registrierung des Nodes, sodass eine neue Registrierung keinen aufgelaufenen Betrag aus der Zeit vor ihrem Beitritt erhält.
* **Optionales zeitgesperrtes Staking (`x/stakingtier`, ein neues Modul).** Ein Delegator kann einen Teil einer Delegation für 3, 6 oder 12 Monate sperren; der gesperrte Teil kann weder undelegiert noch redelegiert werden, und eine vorzeitige Entsperrung ist mit einer Strafe möglich, die verbrannt wird. Die Mindestsperre beträgt 10 QOR. Siehe [Staking und Delegation](/user-guide/staking-and-delegation#time-locked-staking).
* **Neuer Emissionsmodus.** `x/inflation` erhält einen dritten Emissionsmodus, `target_apy`, mit einem Parameter `target_apy_bps` (`0` auf beiden Netzwerken; der auf dem Mainnet geltende Modus ist weiterhin `fixed`). Die Änderung des Emissionsmodus eines Netzwerks ist eine eigene Governance-Entscheidung; der geltende Modus wird unter `/qorechain/inflation/v1/params` angezeigt.
* **`possession_proven`-Flag** bei Post-Quanten-Kontodatensätzen; der Besitznachweis für Kontoschlüssel bleibt optional.
* **Besitznachweis für Bridge-Validatoren.** Die Registrierung eines Bridge-Validators erfordert einen Besitznachweis und einen Schlüssel, den kein anderer Bridge-Validator verwendet.
* **RDK-Challenge-Fenster in Blockzeit.** Das optimistische Challenge-Fenster wird in Blockzeit gezählt statt in einer daraus abgeleiteten Blockanzahl.
* **Node-lokale Härtung** (Grenzen für JSON-RPC-Anfragen, State-Sync-Chunk-Budget, Vorabprüfungen bei der Schlüsselregistrierung) und neue Abfragen (`protocol_features`, `auth_nonce` sowie die zusätzlichen Felder des Light-Node-Belohnungspools wie `monthly_cap_active`).

## v3.2.3 — Zweiter Oktober-Sicherheitsblock

**Release-Schwerpunkt:** Der zweite Härtungsblock im Oktober, auf dem Mainnet per Governance-Vorschlag 11 bei Höhe **3.662.051** angewendet (20. Oktober 2026, 16:01 UTC); zuvor auf dem Testnet bei Höhe 8.003.746 angewendet (15. Oktober). Das Upgrade schaltet bei dieser Höhe 52 Protokollfunktionen frei; Signaturformat, Adressen, Dezimalstellen, Memos und Gebühren bleiben unverändert.

* **Integrität von Post-Quanten-Schlüsseln.** Schwache, degenerierte und bereits verwendete Schlüssel werden bei der Registrierung abgelehnt; die Pflege von Hybridschlüsseln wird verschärft; Nachrichten zur Verwaltung von Post-Quanten-Schlüsseln können nicht mehr über authz ausgeführt werden; ein Konto kann seinen letzten Signaturalgorithmus nicht entfernen. Die Registrierung (`MsgRegisterPQCKeyV2`, `tx pqc register-key-v2 ... --pqc-key <name>`) akzeptiert einen **optionalen Besitznachweis**, der geprüft wird, wenn er vorhanden ist.
* **Eingegrenzte EVM-Fenster.** `MsgOpenEVMWindow` nimmt die optionalen Felder `native_only` (nur einfache native QOR-Überweisungen) und `allowed_targets` (bis zu 16 Empfänger) entgegen, die ein Fenster einschränken. Siehe [EVM-Autorisierungsfenster](/getting-started/first-transaction#evm-window).
* **Rollup-Escrow-Ledger** für das RDK, eine **atomare Cross-VM-Queue** mit gehärteten Precompiles und **kanonische Stake-Autorisierung**.
* **Vesting-Erstellung nur für sich selbst.** Die Erstellung eines Vesting-Kontos kann nur das eigene Konto des Erstellers finanzieren (die drei Vesting-Nachrichten bleiben außerdem über den Circuit Breaker abgeschaltet).
* **Korrekturen an der Ökonomie.** Das Emissionsjahr wird aus der Epochenlänge abgeleitet; die AMM-End-Block-Arbeit ist begrenzt; Burn-Einträge werden bereinigt; der erfasste gestrandete Staker-Anteil wurde bei der Upgrade-Höhe von 0 auf 3.807.496,79 QOR neu berechnet (siehe [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Monatliche Grenze für Light-Nodes.** Die Belohnungsgrenze pro Node wird nun pro Monat angegeben: 2.000 QOR pro Node und 30 Tage, anteilig nach Blockzeit und Uptime.
* **Per Governance änderbare Lizenzautorität.** Eine neue `MsgUpdateAuthority` lässt die Governance die Autorität ersetzen, die Lizenzen vergibt.
* **Öffentliche Builds verweigern öffentliche Netzwerke.** Ein Binary, das aus dem öffentlichen Quellbaum gebaut wurde, stoppt, wenn es auf ein Live-Netzwerk zeigt.
* **Neue Leserouten.** Die Parameter und der Epochendatensatz von `x/inflation` werden auf dem Mainnet über REST bereitgestellt (`/qorechain/inflation/v1/params`, `/epoch_info`).

## v3.2.2 — Abhängigkeits-Update und erster Oktober-Sicherheitsblock (Mainnet)

**Release-Schwerpunkt:** Ein koordiniertes Upgrade, auf dem Mainnet per Governance-Vorschlag 7 bei Höhe **3.556.788** angewendet (16. Oktober 2026, 17:59 UTC); auf dem Testnet bei Höhe 6.905.034 angewendet (2. Oktober). Das Signaturformat bleibt unverändert.

* **Abhängigkeiten.** Cosmos SDK v0.53.8, Konsensus-Engine v0.38.26 und ibc-go v10.7.
* **26 Protokollfunktionen** werden bei der Upgrade-Höhe aktiv, darunter: EIP-7702-Delegation erfordert eine Post-Quanten-Zustimmung (`MsgAuthorizeEVMDelegation`, aufgehoben durch `MsgClearEVMDelegation` oder `MsgCloseEVMWindow`); Multisig-Grenzen werden in der Blockausführung durchgesetzt; die Validator-Zulassung wird auf jedem Pfad geprüft; AMM-Integritätsprüfungen; Modulkonten können nicht über die EVM beansprucht werden; Transaktionen vor EIP-155 werden abgelehnt; die Post-Quanten-Schlüsselregistrierung validiert den klassischen Schlüssel; die Nachricht für RDK- und Multilayer-Anker wechselt zu einer zweiten Form (v2); und der Burn-Kanal für fehlgeschlagene Transaktionen wird angewendet.

## v3.2.1 — Node-Härtung

**Release-Schwerpunkt:** Ein node-lokales Sicherheitsrelease für das Mainnet (14. Oktober 2026): **keine Upgrade-Höhe, keine Konsensänderung und keine Governance-Abstimmung**. Nodes auf v3.2.0 folgen der Chain weiter.

* Härtet die Ressourcenlimits der öffentlichen API, begrenzt das EVM-JSON-RPC und den Mempool und verbreitet per Gossip die übernommenen EVM-Transaktionen.
* Pinnt die EVM-Chain-ID in der Node-Konfiguration und gleicht sie mit der Cosmos-Chain-ID ab; Betreiber müssen `evm-chain-id = 9801` in `app.toml` setzen (ein anderer Wert wird als Fehler protokolliert).
* Aktualisiert die Abhängigkeit der Konsensus-Engine; halten Sie die Systemuhr per NTP synchron (eine Abweichung von mehr als 60 Sekunden stoppt den Node).
* Für jeden Betreiber empfohlen; `minCompatible` im Mainnet-Manifest war zu diesem Zeitpunkt 3.2.0.

v3.2.1 wurde Node für Node angewendet und hat keine Upgrade-Höhe; es wurde auf dem Mainnet durch v3.2.2 (16. Oktober), v3.2.3 (20. Oktober), v3.2.4 (23. Oktober), v3.2.5 (29. Oktober), v3.2.6 (4. November) und v3.2.7 (12. November) abgelöst.

## v3.2.0 — EVM-Autorisierungsfenster und Buchhaltungskorrekturen

**Release-Schwerpunkt:** Die Post-Quanten-Anforderung auf jeder Lane wahr machen und zwei Buchhaltungslücken schließen. Auf dem Mainnet per Governance-Proposal #6 bei Höhe **2.981.742** angewendet (25. September 2026, 12:07 UTC); auf dem Testnet bei Höhe 5.920.000 angewendet.

* **EVM-Autorisierungsfenster (breaking für EVM-Wallets).** Eine EVM-Transaktion wird nun nur noch von einem Konto zugelassen, das einen registrierten ML-DSA-87-Schlüssel **und** ein offenes Fenster hat. Das Fenster wird mit einer Cosmos-Lane-Nachricht (`MsgOpenEVMWindow`, mit einer hybriden ML-DSA-87-Signatur (FIPS 204)) geöffnet und begrenzt durch Blöcke (≤ 17.280), Transaktionen (≤ 1.000) und den Gesamtwert (übertragener Wert plus maximale Gebühr jeder Transaktion); `MsgCloseEVMWindow` widerruft es. Die standardmäßige Ethereum-Signierung bleibt innerhalb eines Fensters unverändert. Die EVM-Lane, die auf dem Mainnet seit dem 16. September über den Circuit Breaker abgeschaltet war, wurde im selben Block wieder geöffnet, in dem die Regel in Kraft trat. Siehe [EVM-Autorisierungsfenster](/getting-started/first-transaction#evm-window).
* **Hybridsignatur v2.** Post-Quanten-Signaturen laufen nun über domänengetaggte, chain-gebundene Sign-Bytes; die erste Form wird ab der Upgrade-Höhe abgelehnt. Clients prüfen die angewendeten Upgrade-Pläne des Nodes, um die Form zu wählen; die CLI (`--sign-bytes auto`), das SDK 0.8.x und der wallet-adapter 0.2.x tun dies. Schlüsselmigrations- und Bridge-Attestierungs-Payloads wurden auf dasselbe Schema umgestellt. Siehe [Post-Quanten-Sicherheit](/architecture/post-quantum-security#sign-bytes-v2).
* **Staker-Anteil ausgezahlt.** Der 10-%-Staker-Anteil der Gebührenaufteilung wurde dort hinterlegt, wo er keinen Anspruch deckte; ab diesem Upgrade wird er als normale Staking-Belohnung ausgezahlt. Der bereits aufgelaufene Betrag (6.693.045,92 QOR auf dem Mainnet) ist On-Chain erfasst (`GET /qorechain/burn/v1/stranded_rewards`) und konnte nur per Governance-Abstimmung bewegt werden (`MsgReleaseStrandedRewards`); die Governance hat ihn im Oktober 2026 freigegeben (siehe die [Governance-Zeitleiste](#governance-timeline) und [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Belohnungsreserve für Light-Nodes.** Der 3-%-Light-Node-Anteil, der aufgelaufen ist, während kein Node berechtigt war (3.156.009,33 QOR auf dem Mainnet), wird als Reserve erfasst (`GET /qorechain/lightnode/v1/reward_pool`), von der Verteilung ausgeschlossen und nur per Governance bewegbar (im Oktober 2026 freigegeben); die Verteilung zahlt danach nur, was seit dem vorherigen Lauf aufgelaufen ist, begrenzt pro Node. Die Light-Node-Registrierung war bei diesem Release noch geschlossen und ist seitdem geöffnet (siehe [Light Node](/light-node/overview#reward-program-status)).
* **Transaktionslimit pro Sender** wird nun durchgesetzt (600 Transaktionen pro 30 Blöcke pro Sender, damit Relayer arbeiten können).
* **Versionsübersicht des Upgrade-Moduls** listet nun jedes Modul (48) auf und behebt eine Lücke, die spätere Migrationen beeinträchtigt hätte.
* Außerdem: Bridge-Modulkonto und Attestierungs-Payloads gehärtet, vorgeschlagene Blöcke werden validiert, Rollup-Settlement auf den Sequencer des Rollups beschränkt mit Escrow pro Rollup und einem wirksamen Burn bei der Erstellung, Multilayer-Creator-Stake bei der Registrierung gesperrt und bei der Stilllegung zurückgegeben, das `enabled`-Flag des Smart-Accounts auf jedem Pfad durchgesetzt sowie Validator-Zulassungs- und Vesting-Erstellungspfade für Authz-Verschachtelung geschlossen.

## v3.1.96 + v3.1.97 — Sperrung des QoreChain Native-Zugriffs

**Release-Schwerpunkt:** Schließung des permissionless Contract-Uploads und der Instanziierung, im Anschluss an eine branchenweite Sicherheitswarnung für CosmWasm, die Runtime, auf der QoreChain Native aufbaut.

* **Contract-Upload und -Instanziierung erfordern nun eine explizite Berechtigung.** `code_upload_access` und `instantiate_default_permission` sind sowohl auf dem Mainnet als auch auf dem Testnet auf `Nobody` gesetzt — verifiziert live, unabhängig davon, welchen der beiden Tags ein gegebener Node ausführt, da es sich um einen On-Chain-Parameter handelt und nicht um etwas, das nur von den neueren Binaries erzwungen wird. Siehe [QoreChain Native-Entwicklung](/developer-guide/cosmwasm-development) dafür, was das für Sie bedeutet, wenn Sie einen Contract entwickeln. Bereits instanziierte Contracts sind davon nicht betroffen — `execute` und `query` funktionieren wie zuvor. Auf beiden Netzwerken sind außerdem die drei QoreChain Native-Nachrichten für Upload und Instanziierung über den Circuit Breaker abgeschaltet.
* **Position-Independent (PIE) Release-Builds**, gemäß der Härtungsvorgabe derselben Warnung, sodass die Speicheradresse, die ein Exploit erraten müsste, pro Prozess randomisiert wird. Dynamisch gelinkte Binaries benötigten dafür nur ein einziges Build-Flag; verifiziert als nicht konsensbrechend.

## v3.1.95 — Cosmos-EVM-Härtung

**Release-Schwerpunkt:** Rollierendes Sicherheitsupdate für die EVM-Guthaben-Buchhaltungsbibliothek.

* **Overflow-Härtung** — Ein EVM-Guthaben-Update-Pfad schlägt nun bei einer extremen Overflow-Bedingung sicher fehl, statt stillschweigend zu wrappen. Ausgeliefert als rollierendes, nicht konsensbrechendes Update — es war weder eine Governance-Abstimmung noch ein koordinierter Halt-Height erforderlich.

## v3.1.94 — Härtung der Emissionsobergrenze und administrativer Nachrichten

**Release-Schwerpunkt:** Die Staking-Belohnungs-Emission an die tatsächlichen Netzwerkbedingungen anpassen und die Autorisierungsprüfungen bei privilegierten administrativen Nachrichten verschärfen.

* **Emissionsobergrenze** — Ein Governance-Proposal, das mit vollständiger Unterstützung des gebundenen Stakes verabschiedet und bei Height 2.122.074 (26. August 2026) angewendet wurde, ersetzte den ursprünglichen abklingenden Emissionsplan durch einen festen Betrag pro Epoche unter einer harten, kumulativen Obergrenze. Der ursprüngliche Plan war auf ein deutlich reiferes, vollständig gebundenes Netzwerk kalibriert; gemessen am tatsächlich gebundenen Stake zahlte er weit schneller aus als beabsichtigt. Der Betrag pro Epoche und die Obergrenze wurden am 19. Oktober 2026 durch Governance-Vorschlag 10 angehoben. Siehe [Tokenomics](/architecture/tokenomics#staking-reward-schedule) für die aktuellen Zahlen.
* **Härtung administrativer Nachrichten** — Eine Reihe privilegierter, autoritätsgesteuerter administrativer Nachrichten überprüft ihren Signierer nun gegen die eigene Adresse des Governance-Moduls, statt einem in der Nachricht selbst mitgeführten Wert zu vertrauen.
* Enthält außerdem den Node-Onboarding-Zuverlässigkeits-Fix aus v3.1.92, für jeden Node, der direkt auf diese Version aktualisiert.

## v3.1.92 — Zuverlässigkeit der Node-Synchronisation

**Release-Schwerpunkt:** Zuverlässigeres Node-Onboarding aus Snapshots und dem veröffentlichten Chain-Archiv.

* **Fix für Snapshot- und Archiv-Synchronisation** — Ein Problem wurde behoben, bei dem ein Node, der aus einem State-Sync-Snapshot oder dem veröffentlichten Chain-Archiv wiederhergestellt wurde, die Synchronisation über bestimmte historische Blöcke hinaus nicht abschließen konnte. Das Onboarding über beide Wege funktioniert nun zuverlässig.

## v3.1.90 — Uptime-Erfassung für Light-Nodes

**Release-Schwerpunkt:** Die für die Belohnungsberechtigung von Light-Nodes gemessene Uptime wird nun konsistent über die Zeit akkumuliert.

* **Vorwärts akkumulierende Uptime** — Die belohnungsrelevante Uptime eines Light-Nodes wird nun berechnet, indem die erwartete Heartbeat-Anzahl ab dem Zeitpunkt der eigenen Registrierung vorwärts akkumuliert wird — jeweils mit dem zu diesem Zeitpunkt geltenden Heartbeat-Intervall — statt die gesamte Historie unter dem aktuell geltenden Intervall neu zu berechnen. Eine Governance-Änderung des Heartbeat-Intervalls wirkt sich somit nur auf die Zukunft aus und bewertet die vergangene Leistung eines Nodes niemals rückwirkend neu.

## v3.1.86 — Absicherung der Validator-Wiederherstellung

**Release-Schwerpunkt:** Ein Validator kann nicht mehr dauerhaft davon ausgeschlossen werden, sich aus einem Downtime-Jail zu befreien.

* **Fix für Jail-Sperre** — Ein Validator-Operator-Konto ohne registrierten Post-Quanten-Schlüssel kann nun `MsgUnjail` immer einreichen, um sich aus einem Downtime-Jail zu befreien — auch wenn die Durchsetzung hybrider Signaturen auf „erforderlich“ gesetzt ist und der klassische Fallback deaktiviert wurde. Zuvor hatte ein solches Konto keinen Weg zur Wiederherstellung, da das Unjailing selbst das Senden einer Transaktion erforderte, die dem Konto verwehrt war.
* **State-Sync-Snapshots** — Die Snapshot-Erzeugung ist netzwerkweit aktiviert, sodass neue Validatoren und Full Nodes per State Sync statt per vollständigem historischem Replay schnell beitreten können.

## v3.1.85 — Delegiertes Ausgeben über verknüpfte Wallets

**Release-Schwerpunkt:** Ein verknüpfter externer Wallet-Schlüssel (Phantom, MetaMask) kann nun vom einen kanonischen Post-Quanten-Konto **ausgeben** — unter Least-Privilege-Berechtigungen, Ausgabenlimits und sofortigem Widerruf.

* **Authenticator-Ausführungspfade** — Zwei neue Nachrichten erlauben es einem registrierten Authenticator, Überweisungen vom kanonischen Konto zu autorisieren, ohne dass der Kontoinhaber anwesend ist: **`MsgExecuteEVM`** (ein EVM-Aufruf/-Transfer von der `0x…`-Adresse des Kontos) und **`MsgExecuteCosmos`** (eine Native-Lane-Bank-Überweisung). Ein **Relayer** reicht die Hülle ein und bezahlt sie — seine eigene hybride PQC-Signatur erfüllt die Transaktionsanforderungen —, während die Signatur des Authenticators über domänengetrennte, replay-gebundene Sign-Bytes die Autorisierung darstellt. Der externe Schlüssel benötigt niemals eine ML-DSA-Mitsignatur.
* **MetaMask als Authenticator** — secp256k1-Authenticatoren können nun über ihre **20-Byte-Ethereum-Adresse** registriert und via **EIP-191 `personal_sign`** verifiziert werden (zusätzlich zur 33-Byte-komprimierten Schlüsselform), sodass ein Standard-MetaMask-Konto verknüpft werden und unter Limits ausgeben kann.
* **Durchsetzung auf allen drei Lanes** — Berechtigungsbereiche und **SpendingRule**-Wertlimits (Pro-Transaktion- + Tageslimits) werden auf der Native-, EVM- und SVM-Lane durchgesetzt; Schlüsselverwaltungsnachrichten sind niemals delegierbar. Eindeutige Fehlercodes lassen Wallets die richtige Meldung anzeigen: `5` Ausgabenlimit überschritten, `6` Authenticator abgelaufen, `10` Berechtigung verweigert, `11` Replay abgelehnt.
* **Abfrage des Berechtigungsschemas** — `GET /qorechain/abstractaccount/v1/permission_schema` (auch gRPC/CLI) liefert die kanonische Berechtigungstaxonomie (11 Berechtigungen), die Zuordnung Nachricht→Berechtigung sowie die Liste nicht delegierbarer Nachrichten, sodass Wallets Bereiche validieren können, ohne sie hart zu codieren.
* **PQC-Schlüsselrotation im selben Algorithmus** — Die neue **`MsgRotatePQCKey`** rotiert den ML-DSA-87-Schlüssel eines Kontos innerhalb desselben Algorithmus (doppelt signiert vom alten und neuen Schlüssel) und ermöglicht so die Migration legacy-abgeleiteter Schlüssel zur kanonischen adressgebundenen Ableitung sowie die Stilllegung eines kompromittierten Schlüssels. Neue CLI: `tx pqc rotate-key` und `tx pqc recover-key` (deterministische Schlüsselwiederherstellung aus einer Mnemonic).
* **Root-Key-Transaktionen unverändert** — Die Änderungen sind additiv; normale Wallet- und Börsenabläufe bleiben unverändert. Node-Betreiber müssen bis zur Netzwerk-Upgrade-Höhe auf **v3.1.85** wechseln.
* **Aktueller Status** — Die Smart-Account- und Linked-Wallet-Funktionen sind implementiert, aber im **Mainnet abgeschaltet** (`abstractaccount.enabled = false`) und im Testnet aktiviert (geprüft am 27. Oktober 2026); im Mainnet wird ab v3.2.0 jeder Authenticator-Pfad abgelehnt, solange das Flag aus ist. Prüfen Sie `GET /qorechain/abstractaccount/v1/config`, bevor Sie einen Verknüpfungsablauf anbieten.

## v3.1.84 — Authenticator-Berechtigungen & Ausgabenlimits

**Release-Schwerpunkt:** Das Berechtigungsmodell hinter dem delegierten Ausgeben.

* **Kanonische Berechtigungstaxonomie** — Elf Berechtigungen (`all`, `send`, `delegate`, `withdraw`, `vote`, `evm`, `wasm`, `svm`, `amm`, `ibc`, `deploy`) mit einer Fail-Closed-Zuordnung Nachricht→Berechtigung: Ein nicht zugeordneter Nachrichtentyp wird verweigert, und Schlüsselverwaltungsnachrichten können niemals delegiert werden.
* **Durchsetzung der SpendingRule** — Pro-Transaktion- und Pro-Tag-Ausgabenlimits (UTC) mit Listen erlaubter Denoms werden durchgesetzt und pro Paar (Konto, Authenticator) erfasst.
* **Autorisierung der SVM-Lane** — Aktionen, die durch einen Schlüssel eines fremden Schemas (z. B. Phantom ed25519) auf der SVM-Lane autorisiert werden, laufen über dasselbe zentrale Autorisierungs-Gate.

## v3.1.83 — Vereinheitlichte Kontosignierung über alle drei Schnittstellen

**Release-Schwerpunkt:** Ein Schlüssel, ein Konto — eine einzige einheitliche Identität, die nun auf den Cosmos-, EVM- und SVM-Schnittstellen **signieren** kann, nicht nur ein Guthaben halten.

* **Ein Schlüssel signiert auf jeder Lane** — Ein eth-nativ erstelltes Konto (Adresse = Keccak seines öffentlichen secp256k1-Schlüssels) signiert nun Cosmos-Lane-Transaktionen zusätzlich zu EVM-Transaktionen mit dem `eth_secp256k1`-Schema. Seine `qor1…`-Form (Cosmos), seine `0x…`-Form (EVM) und seine Solana-VM-Form (base58) sind eine einzige 20-Byte-Identität, die sowohl **ein Guthaben hält** als auch **auf allen drei Lanes ausgibt** — einschließlich Post-Quanten-hybrider (ML-DSA-87) Cosmos-Transaktionen.
* **Post-Quanten-Signierung unverändert** — Das vereinheitlichte Konto registriert weiterhin seinen ML-DSA-87-Schlüssel und trägt die vom Chain geforderte FIPS-204-Hybridsignatur; der klassische Teil ist `eth_secp256k1` (Keccak) statt des coinType-118-Schemas. Bestehende coinType-118-Konten sind davon nicht betroffen.
* **Konsensneutrales Rolling Upgrade** — Ausgeliefert als Rolling-Binary-Upgrade auf beiden Netzwerken **ohne Re-Genesis und ohne Chain-Halt**. Kontoguthaben, -historie und Genesis bleiben unverändert.
* **Client-Tooling** — `@qorechain/wallet-adapter` 0.1.5 fügt eth-native Cosmos-Signierung (`signClassicalEth` / `signHybridEth`), einheitliche 3-Adressen-Generierung sowie `walletFromSeed` hinzu (Ableitung des kanonischen Kontos aus jedem 32-Byte-Seed — z. B. einer Phantom-Signatur); `@qorechain/chain-bridge` erhält einen `eth_secp256k1`-Signierpfad.

:::caution Node-Betreiber — Upgrade erforderlich
Full Nodes müssen **v3.1.83+** ausführen. Ein Node vor 3.1.83 kann eine eth-native (`eth_secp256k1`) Transaktion nicht dekodieren und stoppt die Synchronisation, sobald eine solche in einem Block erscheint. Laden Sie das aktuelle Bundle von [download.qore.host](https://download.qore.host) herunter.
:::

## v3.1.82 — Natives QOR auf SVM live + Integrator-Enablement

**Release-Schwerpunkt:** Die native SVM-QOR-Vereinheitlichung läuft auf beiden Netzwerken, plus alles, was eine Börse oder ein Integrator zur Anbindung benötigt.

* **Vereinheitlichtes natives QOR-Guthaben live auf allen drei Schnittstellen** — Die SVM-Vereinheitlichung (v3.1.81) ist bestätigt live auf Mainnet und Testnet: Dasselbe Konto hält ein Guthaben, sichtbar als `uqor` (6 Dezimalstellen) auf Cosmos, im wei-Stil mit 18 Dezimalstellen auf der EVM und in Lamports (9 Dezimalstellen; 1 uqor = 1.000 Lamports) auf der Solana-kompatiblen Schnittstelle.
* **Verifizierte öffentliche Endpunkte** — Öffentliche HTTPS-Endpunkte für Konsens-RPC, REST, EVM-JSON-RPC und SVM-JSON-RPC auf beiden Netzwerken, plus der öffentliche [Block-Explorer](https://explore.qore.network). Siehe [Netzwerke](/appendix/networks).
* **Downloads** — Versionierte Node-Binary-Bundles, das Mainnet-Genesis sowie aktuelle Chain-Data-Snapshots (mit SHA-256-Prüfsummen) veröffentlicht unter [download.qore.host](https://download.qore.host).
* **Deterministische Post-Quanten-Signierung im gesamten Client-Stack** — `@qorechain/pqc` 0.1.1 signiert ML-DSA-87 deterministisch (FIPS-204 §3.4) in allen sechs Sprachanbindungen, passend zu dem, was die Chain akzeptiert; `@qorechain/wallet-adapter` 0.1.2 baut darauf für hybride Transaktionssignierung auf.
* **Integrator-Leitfaden** — Neuer [Leitfaden für Börsen & Integratoren](/developer-guide/exchange-integration) zu Einzahlungen, Auszahlungen und Node-Betrieb über die drei Schnittstellen hinweg.

## v3.1.81 — SVM-Native-QOR-Vereinheitlichung

**Release-Schwerpunkt:** Natives QOR als erstklassiger Vermögenswert auf der Solana-kompatiblen Schnittstelle.

* **Natives QOR auf SVM** — Die SVM-Runtime stellt nun das native QOR-Guthaben des Kontos direkt dar (in Lamports), statt ein separates, nur für SVM geltendes Guthaben zu führen. `getBalance` und `getSignaturesForAddress` arbeiten gegen natives Kapital, und System-Program-Transfers bewegen natives QOR.
* **SVM-Adresszuordnung** — Die SVM-Adresse eines Kontos wird aus dessen 20 Kontobytes abgeleitet (rechts auf 32 Bytes aufgefüllt, base58-kodiert), sodass die Cosmos-, EVM- und SVM-Adressen eines Schlüssels auf dasselbe Guthaben verweisen.

## v3.1.80 — Multilayer-State-Anchor-Abfragen

**Release-Schwerpunkt:** Lesbare, offline verifizierbare Settlement-Anker für Rollups.

* **Anker-Leseabfragen** — Der `x/multilayer`-Abfragedienst stellt nun `Anchor` (der aktuellste State-Anchor eines Layers) und `Anchors` (die Anker-Historie eines Layers) bereit, sodass Clients den Settlement-Anker eines Layers abrufen und unabhängig verifizieren können.
* **REST-Gateway für Multilayer** — Jede Multilayer-Abfrage (`params`, `layers`, `layers/{layer_id}`, `anchor/{layer_id}`, `anchors/{layer_id}`, `routing-stats`) steht nun zusätzlich zu gRPC auch über REST zur Verfügung.
* **ML-DSA-87-Settlement-Belege freigeschaltet** — Jeder Anker trägt eine **ML-DSA-87 (Dilithium-5)**-Signatur über seine kanonischen Felder und bildet damit die On-Chain-Grundlage für die offline verifizierbaren Settlement-Belege des Rollup Development Kit.

## v3.1.79 — Automatische Validator-Bereitstellung für Bridge-Netzwerke

**Release-Schwerpunkt:** Schlüsselfertige Teilnahme an verbundenen Netzwerken für lizenzierte Validatoren.

* **Netzwerktreiber-Framework** — Ein deklaratives Treiber-Framework lässt für einen QoreChain-Validator, der die passende `validator_<chain>`- (oder `qcb_bridge`-)Lizenz besitzt, den zugehörigen externen Netzwerk-Client auf demselben Node unter QoreChain-Orchestrierung bereitstellen, konfigurieren und ausführen — erst nach Aktivierung der Lizenz.
* **Treiber für alle 37 Bridge-Netzwerke** — Die Abdeckung umfasst jedes verbundene Netzwerk, klassifiziert nach Teilnahmemodell (permissionless Validator, gedeckelt/gewählt/Zulassung, L2-Full-Node und nicht stakende Trust-List-Rollen). Externer Netzwerk-Stake und Signaturschlüssel bleiben pro Netzwerk vom Betreiber gestellt; QoreChain liefert das Framework und das erzwungene Lizenz-Gate.

## v3.1.78 — Bereitschaft vor dem Deploy

**Release-Schwerpunkt:** Wallets, Bridges, IBC und Lizenzierung funktionieren bereits beim Start — ohne Governance nach dem Deploy.

* **Trustless Bridge-Aktivierung nach dem Deploy** — Ein `bridge_admin`-Schlüssel (oder Inhaber einer `qcb_bridge`-Lizenz) kann die Bridge jeder verbundenen Chain mit einer einzigen signierten Transaktion aktivieren (`tx bridge update-chain-config` / `set-verifier-bootstrap`) — mit Festlegung von Vertragsadresse, Bestätigungen, Architektur, Status, dem aktiven Verifier und der Vertrauenswurzel des Verifiers — ganz ohne Governance-Proposal oder Chain-Upgrade.
* **Lizenz-Gate für Validator-Netzwerke** — Der Orchestrator erzwingt nun (fail-closed) die `validator_<chain>`- / `qcb_bridge`-Lizenz, bevor ein externer Netzwerk-Client gestartet wird.
* **Wallet-Integrationspakete** — `@qorechain/wallet-adapter` und `@qorechain/connect` auf npm veröffentlicht (v0.1.0), mit Ein-Klick-MetaMask-Netzwerkregistrierung (EIP-3085, **18 Dezimalstellen** für natives QOR auf der EVM-Rail) und Keplr-Gaspreiskonfiguration.
* **Schlüsselfertiger IBC-Relayer** — Fertig einsetzbare Relayer-Konfiguration und Channel-Bootstrap-Tooling für die acht IBC-Gegenparteien, sodass Channels nach dem Deploy ohne individuelle Einrichtung starten.

## v3.1.77 — Bridge- & Burn-REST-Endpunkte

**Release-Schwerpunkt:** Nur lesender REST-Zugriff für Cross-Chain- und Supply-Module.

* **Bridge-REST-Endpunkte** — Nur lesende HTTP-Abfrageendpunkte für das Bridge-Modul, die den Bridge-Status zusätzlich zu gRPC über Standard-REST bereitstellen.
* **Burn-REST-Endpunkte** — Nur lesende HTTP-Abfrageendpunkte für das Burn-Modul, wodurch Gebührenverteilungs- und Supply-Daten über Standard-REST abfragbar werden.

## v3.1.76 — Modernisierung der SVM-Toolchain

**Release-Schwerpunkt:** Auffrischung der Solana-Virtual-Machine-Kompatibilität.

* **Unterstützung für Programme der aktuellen Toolchain** — Die SVM-Ausführung wurde modernisiert, sodass mit der aktuellen Solana-Toolchain erstellte Programme auf der QoreChain-SVM-Runtime laufen.

## v3.1.75 — SVM-JSON-RPC standardmäßig aktiv

**Release-Schwerpunkt:** Solana-kompatible RPC sofort einsatzbereit.

* **Solana-kompatibles JSON-RPC** — Der SVM-JSON-RPC-Server ist nun standardmäßig aktiviert (Port **8899**) und startet automatisch mit dem Node, wodurch eine Solana-kompatible RPC-Schnittstelle für SVM-Tooling bereitgestellt wird.

## v3.1.74 — Voreingestellte Rollup-Profile

**Release-Schwerpunkt:** Benutzerfreundlichkeit und Settlement des Rollup Development Kit.

* **Anwendung voreingestellter Profile** — Die Rollup-Erstellung wendet nun das voreingestellte Profil (DeFi, Gaming, NFT, Enterprise oder vollständig benutzerdefiniert) an, sodass neue Rollups sinnvolle Standardwerte für ihren Anwendungsfall erben.
* **Optimistisches Settlement** — Der optimistische Settlement-Pfad (Batch-Einreichung und Challenge) ist Ende-zu-Ende funktionsfähig.

## v3.1.73 — Post-Quanten-Hash-Basislinie

**Release-Schwerpunkt:** Vervollständigung der standardmäßigen Post-Quanten-Kryptografie-Basislinie.

* **SHAKE-256 als Standard-Hash** — SHAKE-256 (SHA-3-Familie) wird als Standard-Anwendungs-Hash übernommen und vervollständigt damit die Standard-Post-Quanten-Basislinie aus **ML-DSA-87 (Dilithium-5)**-Signaturen, **ML-KEM-1024**-Schlüsseleinkapselung und **SHAKE-256**-Hashing.

## v3.1.72 — Stabilität & Wartung

**Release-Schwerpunkt:** Routinemäßige Stabilitäts- und Build-Pipeline-Wartung.

* **Stabilitätsverbesserungen** — Interne Wartung an Stabilität, Abhängigkeiten und Build-Pipeline ohne nach außen sichtbare Verhaltensänderungen.

## v3.1.71 — Standardmäßig erzwungene PQC-Hybridsignaturen

**Release-Schwerpunkt:** Post-Quanten-Sicherheit standardmäßig aktiviert auf dem Cosmos-Transaktionspfad.

* **Hybridsignaturen standardmäßig erforderlich** — Post-Quanten-Hybridsignaturen werden nun standardmäßig auf dem Cosmos-Transaktionspfad erzwungen: Jede Transaktion trägt eine Post-Quanten-**ML-DSA-87 (Dilithium-5)**-Signatur zusätzlich zur klassischen **secp256k1**-Signatur.
* **Governance-gesteuerte Durchsetzung** — Der Durchsetzungsmodus bleibt governance-gesteuert, wobei der Standard auf **erforderlich** gesetzt ist.

## v3.1.70 — Produktionshärtung

**Release-Schwerpunkt:** Produktionshärtung und Konsensoptimierung für das laufende Mainnet.

* **PRISM-Konsensoptimierung** — Fortlaufende Verbesserungen der PRISM-Reinforcement-Learning-Optimierungsschicht für adaptive Parameteranpassung unter Live-Netzwerkbedingungen, mit Circuit-Breaker-Sicherheitskontrollen.
* **Leistung und Stabilität** — Durchsatz-, Latenz- und Ressourcennutzungsverbesserungen bei Validatoren und Full Nodes.
* **Operatives Tooling** — Verbesserte Überwachungs-, Abfrage- und Node-Betriebsergonomie für Mainnet-Betreiber.
* **Abstimmung mit Tokenomics v2.1** — Gebührenverteilung und Emissionsmechanik abgestimmt auf das Wirtschaftsmodell mit endlicher, gedeckelter Emission (später durch die Emissionsobergrenze von v3.1.94 verfeinert).

## v3.0.0 — Mainnet-Genesis

**Release-Schwerpunkt:** Mainnet-Start und Token-Generation-Event.

* **Mainnet-Start.** Das QoreChain-Mainnet (`qorechain-vladi`, EVM-Chain-ID 9801) ging erstmals am **7. Juni 2026** öffentlich an den Start, mit dem Token-Generation-Event (TGE) bei Genesis. Die Chain wurde später neu gestartet: Der erste Block der aktuellen Chain `qorechain-vladi` ist vom **29. Juni 2026** (17:03 UTC).
* **Fünfteilige Gebührenaufteilung** — Verteilung der Protokollgebühren auf Validatoren, Burn, Treasury, Staker und Light-Nodes (**37 / 30 / 20 / 10 / 3**), mit einem eigenen Anteil für Light-Nodes.
* **On-Chain-AMM** — Natives Automated-Market-Maker-Modul (`x/amm`) für On-Chain-Liquiditätspools und Swaps.
* **Chain-Lizenzierung** — On-Chain-Lizenzmodul (`x/license`) zur Registrierung und Verwaltung von Protokoll-Berechtigungen.
* **Gehärtete Settlement-Paradigmen** — RDK-Settlement-Modi finalisiert als optimistisch, zk, based und sovereign.

## v1.4.0 — Erweiterung vor dem Mainnet

**Release-Schwerpunkt:** Cross-Chain-Abdeckung und Release-Candidate-Stabilisierung vor dem Mainnet.

* **Erweiterte Cross-Chain-Abdeckung** — Zusätzliche IBC- und Bridge-Konnektivität zu einer breiteren Palette externer Netzwerke.
* **Light-Node-Teilnahme** — Einführung von Light-Nodes und der Grundlage für deren Gebührenanteil-Belohnungen.
* **Release-Candidate-Härtung** — Umfangreiche Tests, Audits und Stabilisierung über alle Kernmodule hinweg als Vorbereitung auf die Mainnet-Genesis.

## v1.3.0 — Rollup Development Kit

**Release-Schwerpunkt:** Native Rollup-Infrastruktur für Sovereign- und Shared-Security-Rollup-Deployments.

* **x/rdk-Modul** — Vollständiges Rollup Development Kit mit vier Settlement-Paradigmen: optimistisch, zk, based und sovereign
* **5 voreingestellte Profile** — Vorkonfigurierte Rollup-Vorlagen für DeFi, Gaming, NFT, Enterprise und vollständig benutzerdefinierte Anwendungsfälle
* **Native Datenverfügbarkeit** — On-Chain-DA-Layer mit Blob-Speicherung, Aufbewahrungsverwaltung und Pruning-Lebenszyklus
* **EndBlocker-Auto-Finalisierung** — Automatische Batch-Finalisierung, sobald das Challenge-Fenster abläuft, ohne Eingriff des Betreibers
* **KI-gestützte Profilauswahl** — `suggest-profile`-Abfrage, die basierend auf dem vorgesehenen Anwendungsfall eine optimale Rollup-Konfiguration empfiehlt
* **Multilayer-Integration** — Rollups registrieren sich als Layer in der Multilayer-Architektur und erben Routing-, Anker- und Challenge-Mechanik
* **Bank-Escrow-Lebenszyklus** — Der Operator-Stake wird während des Rollup-Betriebs in Escrow gehalten und bei sauberem Shutdown freigegeben oder bei Slashing verwirkt

## v1.2.0 — IBC & Bridges

**Release-Schwerpunkt:** Cross-Chain-Konnektivität und erweiterte Kontoabstraktionen.

* *(Entworfen; die Cross-Chain-Schicht steht noch aus — siehe [Bridge-Architektur](/architecture/bridge-architecture).)* **25 Cross-Chain-Verbindungen** — 8 IBC-Channels und 17 QoreChain-Bridge-(QCB)-Verbindungen zu externen Netzwerken
* **x/babylon-Modul** — BTC-Restaking-Integration, die es Bitcoin-Haltern ermöglicht, an der QoreChain-Staking-Sicherheit teilzunehmen
* **x/abstractaccount-Modul** — Smart-Account-Framework mit programmierbaren Ausgabenregeln, Session-Keys und benutzerdefinierter Authentifizierungslogik
* **x/fairblock-Modul** — Threshold Identity-Based Encryption (tIBE) für MEV-resistente Transaktionsverschlüsselung
* **x/gasabstraction-Modul** — Design für Multi-Token-Gasbezahlung mit Unterstützung für natives QOR, IBC-gebrücktes USDC und IBC-gebrücktes ATOM (es ist noch kein IBC-Channel geöffnet)
* **5-Lane-TX-Priorisierung** — Lane-Definitionen für die Priorisierung des Blockplatzes (nur Konfiguration; vom Live-Mempool nicht durchgesetzt)
* **IBC-Relayer-Konfigurationen** — Vorkonfigurierte Relayer-Einrichtungen für alle unterstützten IBC-Channels
* **Bridge-zu-Burn-Integration** — Bridge-Gebühren werden über die Gebührenverteilung des Burn-Moduls geleitet

## v1.1.0 — PQC-Hybridsignaturen

**Release-Schwerpunkt:** Post-Quanten-kryptografische Sicherheit und Algorithmus-Agilität.

* **Duale secp256k1-(ECDSA-) + ML-DSA-87-Signaturen** — Jede Transaktion trägt sowohl eine klassische als auch eine Post-Quanten-Signatur, verifiziert in der AnteHandler-Kette
* **3 Durchsetzungsmodi** — Konfigurierbare Durchsetzung von Hybridsignaturen: aus (Modus 0), permissiv (Modus 1, PQC optional), verpflichtend (Modus 2, PQC erforderlich)
* **Schlüsselregistrierung** — Frühe Builds registrierten bei der ersten Hybridtransaktion automatisch einen PQC-Public-Key; dieses Verhalten wurde entfernt, und ein Schlüssel wird nun ausdrücklich mit `MsgRegisterPQCKeyV2` registriert (siehe [Erste Transaktion](/getting-started/first-transaction#register-pqc-key))
* **SHAKE-256-Hash-Grundlage** — Alle PQC-bezogenen Hashing-Operationen verwenden SHAKE-256 (SHA-3-Familie) für die Adressableitung
* **TEE-Attestierungsschnittstellen** — Unterstützung für Trusted-Execution-Environment-Attestierung zum Nachweis der Integrität der PQC-Schlüsselerzeugung
* **Framework für Algorithmus-Agilität** — Pluggable Algorithmus-Registry, die es erlaubt, künftige PQC-Algorithmen per Governance ohne Chain-Upgrade hinzuzufügen

## v1.0.0 — Genesis (Tokenomics-Engine)

**Release-Schwerpunkt:** Erster Protokollstart mit vollständigen Tokenomics, Multi-VM-Ausführung und KI-gestütztem Betrieb.

* **x/burn-Modul** — Mehrkanaliger Gebühren-Burn-Mechanismus mit vierteiliger Verteilung auf Validatoren, Burn, Treasury und Staker
* **x/xqore-Modul** — Governance-Staking-Derivat mit gestaffelten Strafen für vorzeitige Entsperrung und PvP-Rebase-Umverteilung
* **x/inflation-Modul** — Epochenbasierte Emission mit jährlichem Rückgang (in v3.1.94 durch einen festen Betrag pro Epoche unter einer harten kumulativen Obergrenze ersetzt)
* **PRISM-Konsensschicht** — Reinforcement-Learning-Optimierung (PPO) für dynamische Chain-Parameteranpassung mit Circuit-Breaker-Sicherheitskontrollen
* **Triple-Pool-CPoS** — Composite Proof-of-Stake mit RPoS-, DPoS- und PoS-Validator-Pools, gewichtet nach Reputationswerten (in `x/qca` implementiert; noch nicht in die Blockproduktion eingebunden)
* **QDRW-Governance** — Stimmrechtsformel Quadratic Delegation with Reputation Weighting (implementiert; auf den Live-Netzwerken deaktiviert)
* **EVM- + QoreChain Native- + SVM-Runtimes** — Drei gleichzeitige Ausführungsumgebungen: die QoreChain-EVM-Engine, QoreChain Native-Smart-Contracts und die Solana Virtual Machine
* **Cross-VM-Bridge** — Nachrichtenübermittlung und Asset-Transfers zwischen EVM-, QoreChain Native- und SVM-Runtimes innerhalb eines einzigen Blocks
* **Post-Quanten-Kryptografie** — ML-DSA-87-Signierung, gestützt auf eine leistungsstarke PQC-Bibliothek
* **QCAI** — On-Chain-heuristische Analyse mit optionalem Off-Chain-Sidecar für Betrugserkennung, Gebührenschätzung und Netzwerkoptimierung
* **Containerisiertes Deployment** — Vollständiges Multi-Validator-Testnet-Deployment mit Sidecar-Dienst und Block-Indexer
* **Block-Indexer** — Block-Listener mit persistenter Speicherung für historische Abfragen und Analysen
