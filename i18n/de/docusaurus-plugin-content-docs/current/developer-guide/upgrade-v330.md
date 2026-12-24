---
title: "Mainnet-Upgrade auf v3.3.0"
---

# Mainnet-Upgrade auf v3.3.0

Das Mainnet `qorechain-vladi` läuft seit 2026-12-22 mit v3.3.0, angewendet auf Höhe 4,881,500 durch Governance-Vorschlag 22. Das Testnet `qorechain-diana` führt es seit dem 8. Dezember 2026 aus. Diese Seite listet auf, was Nutzer, Entwickler, Börsen und Node-Betreiber ändern müssen.

## Was pro Netzwerk live ist {#status}

| Funktion | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Hybride ML-DSA-87-Kontosignaturen (Native-Lane) | erforderlich | erforderlich |
| ML-DSA-65-Validatorsignaturen neben Ed25519 | live ab Block 4.924.700, siehe [Validatoren](#validators) | live |
| Post-Quanten-Node-Verbindungen | zwischen v3.3.0-Nodes | zwischen v3.3.0-Nodes |
| SVM | geschlossen | offen |
| Erstellung von Quantum Vaults | geschlossen | offen |
| Cross-VM-Aufrufe | für Nutzer nicht offen | offen, innerhalb der [Regeln](/developer-guide/cross-vm-interoperability#who-can-call-what) |
| Gas in USDT bezahlt | aus | aus |
| Ausgehende Bridge-Transfers und gewrapptes QOR | aus | aus |

Eine Funktion, die im Mainnet als geschlossen oder aus markiert ist, ist in der Node-Software enthalten, kann aber nicht genutzt werden. Sie öffnet sich nur, wenn die Governance es beschließt.

## Für alle, die Transaktionen senden {#users}

**Das Registrieren eines Post-Quanten-Schlüssels braucht einen Besitznachweis.** Ein fehlender Besitznachweis wird abgelehnt, bevor er in einen Block gelangt, daher wird keine Gebühr berechnet. Ein ungültiger Nachweis, der in einen Block gelangt, wird mit `pqc`-Code 231 abgelehnt, und die Gebühr wird berechnet. Der alte Befehl `register-key`, der keinen Nachweis tragen kann, wird abgelehnt. Konten, die bereits einen Schlüssel haben, sind nicht betroffen.

- QoreX: Aktualisieren Sie auf die neueste Version, bevor Sie ein neues Konto registrieren.
- CLI: `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- TypeScript-SDK 0.9.0 und später: `ensurePqcRegistered` hängt den Nachweis an. Mit `@qorechain/wallet-adapter` verwenden Sie 0.6.2 oder später, mit `@qorechain/chain-bridge` 0.2.3 oder später.

Ein Konto ohne Schlüssel, das ohne die hybride Signatur sendet, erhält `pqc`-Code 8. Ein Konto mit Schlüssel, das dies tut, erhält Code 20. Siehe [Ablehnungscodes](/developer-guide/post-quantum-signing#pqc-codes). Jeder Fall, Schritt für Schritt: [Post-Quanten-Schlüssel registrieren und nachweisen](/developer-guide/key-registration).

**Reihenfolge beim Signieren.** Die ML-DSA-87-Signatur deckt den Body ohne die Post-Quanten-Erweiterung ab. Die klassische Signatur deckt den endgültigen Body ab, Erweiterung eingeschlossen. Ein Schlüssel wird nie automatisch aus der Erweiterung registriert.

**Das Rotieren eines Schlüssels widerruft Berechtigungen.** Ab v3.3.0 widerruft das Rotieren Ihres Post-Quanten-Schlüssels auch jeden Authz-Grant und jede Gebührenerlaubnis, die das Konto erteilt hat, sowie jeden verknüpften Schlüssel.

**MetaMask-verknüpfte Konten.** Ein bloßer Digest wird abgelehnt (Code 11): Der Client muss die lesbare Form signieren. Verknüpfte Konten sind im Mainnet derzeit abgeschaltet. Verwenden Sie im Testnet SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 oder später.

## Für EVM-Entwickler {#evm}

**Gas-Cap pro Transaktion.** Er beträgt 16.777.216 (2^24, wie in EIP-7825), zuvor 30.000.000. Eine Transaktion darüber wird abgelehnt, teilen Sie große Batches also auf. Den geltenden Wert lesen Sie unter `GET /qorechain/pqc/v1/evm_limits`.

**Inaktive Precompiles.** Ein Aufruf eines Precompiles, das nicht aktiv ist, liefert leere Daten und gilt als Erfolg. Lesen Sie eine leere Antwort nicht als Ergebnis. Im Mainnet ist beim Upgrade keines der statischen Precompiles aktiv. Jedes öffnet sich nur durch einen späteren Governance-Vorschlag.

**Callbacks über VMs hinweg.** Ein Contract, der zurückgerufen werden will, ruft `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` auf (Selektor `0xe152b7a0`). Das Setzen des Bits `0x80` auf dem alten Selektor funktioniert nicht: `0x81` und `0x82` werden abgelehnt. Cross-VM-Aufrufe sind im Mainnet für Nutzer nicht offen, daher gilt dies heute für das Testnet.

**SVM-Payload.** Bei einem SVM-Ziel listet der Payload die Konten und dann die Daten auf. Siehe [den Aufbau und ein funktionierendes Beispiel](/developer-guide/cross-vm-interoperability#svm-payload).

## Für Börsen, Explorer und Indexer {#indexers}

**Suchlimit.** `tx_search` und `block_search` liefern einen Fehler, wenn eine Abfrage mehr als 100.000 Treffer ergibt:

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

Fragen Sie nach Höhenbereich ab, was auch deutlich schneller ist:

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

Auf Ihrem eigenen Node ist das Limit `max_search_matches` unter `[rpc]` in `config.toml`.

**State Sync.** Ein neuer Node, der State Sync verwendet, muss zusätzlich `trust_pq_hash` setzen, sobald der Post-Quanten-Konsens aktiv ist. Das gilt in beiden Netzwerken. Wie er gelesen wird, steht unter [Einen Node betreiben](/developer-guide/running-a-node#fast-bootstrap).

## Für Validatoren und Node-Betreiber {#validators}

Jeder Node führt ab der Upgrade-Höhe v3.3.0 aus: Validatoren, Sentries, RPC-, Archive- und Börsen-Nodes.

1. Ersetzen Sie beim Halt die Binärdatei und kopieren Sie den gesamten Ordner `lib/` aus dem Bundle im [Release-Manifest](/getting-started/connecting-to-mainnet).
2. Ein Validator braucht einen zweiten Konsensschlüssel, ML-DSA-65, in `config/priv_validator_pq_key.json`. Der Node erzeugt ihn beim Start, wenn er fehlt. Um ihn vorab zu erzeugen, führen Sie `qorechaind tx pqc gen-consensus-key` aus.
3. Sichern Sie die Datei wie `priv_validator_key.json`. Nach der Aktivierung kann ein Validator ohne sie nicht signieren.
4. Registrieren Sie ihn nach dem Upgrade: `qorechaind tx pqc register-consensus-key --from <operator-key>`. Mit `--generate-only` kann die Transaktion dort signiert werden, wo der Operatorschlüssel liegt.
5. Prüfen Sie `qorechaind query pqc consensus-status`, bis die Liste `missing` leer ist.

**Wann Post-Quanten-Signaturen beginnen.** Frühestens 43.200 Blöcke nach der Upgrade-Höhe, und nur wenn die gesamte gebondete Stimmkraft einen registrierten Schlüssel hat. Bis dahin werden Blöcke wie bisher signiert. Ein Validator ohne Schlüssel wird inhaftiert, sobald er aktiv ist.

Im Mainnet ist die Aktivierungshöhe 4.924.700 (24. Dezember 2026). Seit diesem Block muss jede Validatorstimme eine gültige Ed25519- und eine gültige ML-DSA-65-Signatur tragen, und rein klassische Stimmen werden abgelehnt.

**Node-Verbindungen.** Zwei v3.3.0-Nodes verbinden sich mit einem Post-Quanten-Austausch; mit einem älteren Node verbinden sie sich klassisch, solange `allow_classical_peers = true` unter `[p2p]` gilt (der Standard). Sobald Ihr gesamter Node-Satz v3.3.0 ausführt, setzen Sie es auf Validatoren und Sentries auf `false` und starten Sie neu. Eine Konfigurationsdatei aus einem früheren Release hat keine solche Zeile: Fügen Sie sie hinzu.

## Das Upgrade-Fenster {#window}

- Die Chain hält an der Upgrade-Höhe an und erzeugt keine Blöcke, bis genügend Validatoren das neue Release ausführen. RPC-, REST- und EVM-Endpunkte können hängen bleiben oder Fehler liefern.
- Senden Sie nicht automatisch erneut. Suchen Sie die Transaktion zuerst über ihren Hash, damit nichts doppelt gesendet wird.
- Der erste Aufruf eines CosmWasm-Contracts nach dem Upgrade ist langsamer, weil der Node den Contract erneut kompiliert.
- Dienste, die nach Zeitplan laufen (Auszahlungen, Relayer, Faucets), pausieren Sie am besten während des Halts.
