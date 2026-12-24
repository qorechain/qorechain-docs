---
slug: /developer-guide/node-operators-v330
title: "Einen Node mit v3.3.0 betreiben"
sidebar_label: Node-Betreiber v3.3.0
sidebar_position: 10
---

# Einen Node mit v3.3.0 betreiben

Das Release **v3.3.0** ändert für Node-Betreiber fünf Dinge: das Upgrade selbst (eine neue Binärdatei und ein neuer Ordner `lib/`), eine zweite Validator-Schlüsseldatei für den Post-Quanten-Konsens, einen hybriden Post-Quanten-p2p-Handshake, eine Post-Quanten-Vertrauenswurzel für State Sync und ein Limit für sehr große Antworten von `tx_search` und `block_search`. Diese Seite listet die Schritte der Reihe nach und die Fehler, die Sie vermeiden sollten.

**Wo es läuft.** Das Testnet `qorechain-diana` führt v3.3.0 seit dem 8. Dezember 2026 aus (Höhe 11,529,500). Im Mainnet `qorechain-vladi` wurde v3.3.0 bei Höhe **4,881,500** angewendet (Di. 22. Dezember 2026, 09:50 UTC, Governance-Vorschlag 22; v3.2.10 lief dort ab dem 9. Dezember bei Höhe 4,653,500, Vorschlag 21). Es ändern sich keine Guthaben, Adressen, Denom (`uqor`, 6 Dezimalstellen) oder Chain-ID, und es wird nichts migriert. Für das gesamte Release siehe [Upgrade auf v3.3.0](/developer-guide/upgrade-v330). Für die frühere Node-Checkliste siehe [Node-Betreiber v3.2.8](/developer-guide/node-operators-v328).

## Die Schritte im Überblick {#steps}

| Wann | Wer | Schritt |
| --- | --- | --- |
| Vor der Höhe | jeder Node | Bleiben Sie auf dem vorherigen Release (im Mainnet v3.2.10). Laden Sie das Paket v3.3.0 herunter, prüfen Sie seinen sha256, entpacken Sie es in einen Staging-Ordner und führen Sie dort `check-libs` aus. |
| Vor der Höhe | Validatoren | Sichern Sie `config/priv_validator_key.json` und, sobald sie existiert, `config/priv_validator_pq_key.json`. |
| Vor der Höhe | Börsen, Docker, neue Nodes | Entscheiden Sie die State-Sync-Einstellung (`trust_pq_hash` oder `allow_classical_only`), siehe [State Sync](#state-sync). |
| Bei der Höhe | jeder Node | Der Node hält mit `UPGRADE "v3.3.0" NEEDED` an. Ersetzen Sie `qorechaind` und den gesamten Ordner `lib/`, starten Sie neu. |
| Bei der Höhe | Cosmovisor-Nutzer | Legen Sie die Binärdatei und `lib/` vor der Höhe in den Upgrade-Ordner `v3.3.0`; der Wechsel erfolgt automatisch. |
| Danach, am selben Tag | jeder Node | `qorechaind check-libs` gibt `NATIVE_LIBS_OK` aus; der Node erzeugt oder verfolgt Blöcke; fügen Sie `allow_classical_peers` zu `config.toml` hinzu. |
| Danach | Validatoren | `tx pqc register-consensus-key --from <operator>`, dann `query pqc consensus-status` beobachten, bis `missing` leer ist. |
| Danach, wenn die Flotte auf v3.3.0 ist | Validatoren, dann Sentries | Setzen Sie `allow_classical_peers = false` in der unter [hybrides p2p](#hybrid-p2p) genannten Reihenfolge. |
| Jederzeit | Explorer, Börsen, Indexer | Fragen Sie `tx_search` mit einem Höhenbereich ab, siehe [RPC-Suche](#rpc-search). |

## 1. Die Binärdatei aktualisieren {#upgrade}

**Bleiben Sie bis zum Halt auf dem vorherigen Release.** Das Release ist ein koordiniertes Governance-Upgrade. Das Upgrade wird bei der Plan-Höhe von der Binärdatei angewendet, die dort läuft, ein Node behält also bis dahin sein altes Release. Im Mainnet hielt ein Node, der noch auf v3.2.10 war, bei Höhe 4,881,500 mit der Meldung `UPGRADE "v3.3.0" NEEDED` an. Das ist das beabsichtigte Verhalten. Beim Wechsel gibt es eine kurze Pause ohne Blöcke, und RPC-, REST-, EVM- und SVM-Endpunkte hängen oder antworten mit Fehlern. Dienste, die von Ihrem Node lesen, müssen das überstehen.

### Herunterladen und prüfen {#download}

| Paket | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

Das Manifest [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) nennt das amd64-Paket und seinen sha256 (`binary.url`, `binary.sha256`), die Upgrade-Höhe (`upgradeHeight`) und `minCompatible`. Gelesen am 22. Dezember 2026: Im Manifest ist `version` gleich `3.3.0`, `upgradeType` gleich `height`, `upgradeHeight` gleich 4,881,500 und `minCompatible` gleich `3.2.10`, und das Bundle hat 109,615,585 Bytes. Das Manifest listet nur das amd64-Paket; der arm64-sha256 oben ist der, der mit dem Release veröffentlicht wurde.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

Das Paket enthält `qorechaind` und einen Ordner `lib/` mit den gemeinsam genutzten Bibliotheken `libqorepqc`, `libqoresvm` und `libwasmvmqore_v1` (der Ordner kann in späteren Releases weitere Dateien erhalten). Prüfen Sie die bereitgestellte Kopie als Benutzer des Nodes, vor der Höhe, ohne den laufenden Node anzutasten (passen Sie den Pfad an den Ort an, an dem das Archiv entpackt wurde):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### Von Hand austauschen {#manual}

Ersetzen Sie nach dem Halt die Binärdatei **und den gesamten Ordner `lib/`** und starten Sie neu. Die Daten des Nodes bleiben erhalten.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

Die Pfade sind ein Muster: Verwenden Sie die Orte Ihrer eigenen Installation und dieselbe Einstellung für den Bibliothekspfad (`LD_LIBRARY_PATH` oder ein Eintrag in `ld.so.conf.d`), die Sie bereits nutzen.

### Cosmovisor-Layout {#cosmovisor}

Erstellen Sie mit Cosmovisor vor der Höhe den nach dem Plan benannten Upgrade-Ordner und legen Sie die Binärdatei und den Bibliotheksordner nebeneinander hinein, genau wie im Paket:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

Stellen Sie sicher, dass der Ordner `lib/` vom Prozess gefunden wird, den Cosmovisor startet (dieselbe Einstellung für den Bibliothekspfad wie für das aktuelle Release, zeigend auf das `lib/` des Upgrades). Führen Sie `check-libs` vor der Höhe einmal aus diesem Ordner aus.

### Nach dem Neustart {#after-restart}

1. `qorechaind check-libs` gibt `NATIVE_LIBS_OK` aus.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` gibt die Höhe zurück (`0` bedeutet, noch nicht angewendet).
3. `GET /status` am RPC zeigt eine steigende Höhe.

## 2. Validatoren: die Post-Quanten-Schlüsseldatei {#validator-key}

Ab v3.3.0 hat ein Validator neben seiner klassischen eine zweite Schlüsseldatei: `config/priv_validator_pq_key.json` (ML-DSA-65). Sie signiert die Post-Quanten-Hälfte jeder Blockstimme, sobald der Post-Quanten-Konsens aktiv ist.

- **Sichern Sie sie wie `priv_validator_key.json`**, an denselben Orten, sobald sie existiert. Nach der Aktivierung kann ein Validator ohne sie nicht signieren.
- Ein Node, der einen klassischen Schlüssel hat, aber **keine Post-Quanten-Schlüsseldatei, weigert sich zu starten.** Stellen Sie die Sicherung wieder her.
- Nur wenn es keine Sicherung gibt: Starten Sie den Node **einmal von Hand** mit `--pqc-generate-new-key` und registrieren Sie dann den neuen Schlüssel (nächster Abschnitt). Setzen Sie dieses Flag nie in eine Service-Unit oder eine Umgebungsdatei: Es ist eine einmalige Aktion, und ein Node, der bei jedem Start einen neuen Schlüssel erzeugt, würde mit einem Schlüssel signieren, den die Chain nicht kennt.
- Ein vom Node abgelehnter Schlüssel wird nie gelöscht: Er wird nach `config/priv_validator_pq_key.refused-*.json` verschoben, und die Meldung nennt Ihnen das `mv`, das ihn zurücklegt.
- Sie können die Datei auch selbst erstellen: `qorechaind tx pqc gen-consensus-key` (es weigert sich, eine vorhandene Datei zu überschreiben).
- Ein Remote-Signer über tcp braucht `priv_validator_signer_id` am Node und `--node-id` bei `qore-pq-signer`; ein Unix-Socket wird bevorzugt. Der Remote-Signer wird mit dem Node ausgeliefert, im selben Release.

## 3. Post-Quanten-Konsens {#pq-consensus}

Ab der Aktivierung wird jeder Block zweimal signiert: mit dem klassischen Schlüssel des Validators (dem Commit, den Partner, Light Clients und IBC sehen, unverändert) und mit seinem ML-DSA-65-Schlüssel (einem zweiten Commit, der im Block als `pq_last_commit` mitgeführt wird).

### Den Konsensschlüssel registrieren {#register-consensus-key}

Führen Sie dies nach dem Upgrade auf dem Validator-Host aus. Das Operator-Konto muss die Gebühr bezahlen können.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

Liegt der Operator-Schlüssel auf einer anderen Maschine, erstellen Sie die Transaktion auf dem Validator-Host und signieren Sie sie dort, wo der Schlüssel ist:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

Beide Schlüssel signieren einen Nachweis, der die Chain, das Operator-Konto und den genauen Schlüssel bindet, sodass eine Registrierung nicht von jemand anderem kopiert werden kann. Eine Registrierung kostet 100,000 Gas für ihre beiden Nachweisprüfungen. Ein neuer Validator registriert seinen Schlüssel **vor** `create-validator`. `--pqc-key` benennt den eigenen Post-Quanten-Schlüssel des Operator-Kontos (erstellt mit `tx pqc gen-key`); es ist nicht der Konsensschlüssel des Validators. Führen Sie `qorechaind tx pqc cosign --help` für alle Flags aus.

### Den Status beobachten {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

Dieselben Daten über REST: `GET /qorechain/pqc/v1/consensus_status` und `GET /qorechain/pqc/v1/consensus_key/<cons-address>` (20-Byte-Hex oder valcons-Adresse). Der Status zeigt die Parameter (`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), den Zustand (`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power` und eine Liste `missing` der gebondeten Validatoren ohne Schlüssel. Die Aktivierung verlangt, dass `covered_power` gleich `bonded_power` ist.

Live-Beispiel, Testnet, gelesen am 20. Dezember 2026:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

An jenem Tag trug der Testnet-Block bei Höhe 12,210,257 ein `pq_last_commit` mit 4 Signaturen neben den 4 des klassischen `last_commit` (`GET /block` am RPC), und `GET /pq_commit?height=<h>` gab `required: true` mit `pq_enable_height` 11,572,700 und ein leeres `missing_pq_signatures` zurück. `key_change_min_blocks` zeigt dort `0`, was den Standardwert von 17,280 Blöcken bedeutet.

### Die Aktivierungsregel {#activation-rule}

- Die Aktivierung erfolgt frühestens **43,200 Blöcke nach der Plan-Höhe des Upgrades** (etwa 2,4 Tage) und **nur, wenn 100 % der gebondeten Power registrierte Schlüssel haben.** Bis dahin läuft die Chain wie zuvor, und die Engine protokolliert die fehlenden Validatoren.
- Eine abgelehnte Aktivierung bleibt ausstehend und wird beim ersten Block abgeschlossen, dessen Schlüsselsatz die Validatoren abdeckt. Die Governance kann `activation_height` verschieben.
- **Nach der Aktivierung** wird ein gebondeter Validator ohne Schlüssel am Ende eines Blocks gejailt (Ereignisgrund `in_set`), und das Erstellen oder Unjailen eines Validators braucht einen Schlüssel. Die Chain hält nur an, wenn Validatoren mit mehr als einem Drittel der Power nicht gleichzeitig signieren können.
- **Einen Schlüssel ändern:** Ein gebondeter Validator kann seinen Post-Quanten-Schlüssel höchstens einmal pro `key_change_min_blocks` ändern (17,280 Blöcke, etwa ein Tag; die Governance kann es senken). **Ein ersetzter Schlüssel kann nie wieder registriert werden.** Eine Rotation geht immer auf einen neuen Schlüssel, und eine ältere Sicherung des ersetzten Schlüssels ist danach nutzlos. Erstellen Sie den nächsten Schlüssel mit `gen-consensus-key --next` und registrieren Sie ihn mit `register-consensus-key --next`; der Node wechselt zwei Blöcke nach der Registrierung selbstständig.
- Nach der Aktivierung werden Beweise für Light-Client-Angriffe abgelehnt, sodass ein Light-Client-Angriff nicht mehr on-chain gemeldet werden kann. Doppeltes Signieren wird weiterhin über Beweise für doppelte Stimmen bestraft, wobei beide Stimmen Post-Quanten-verifiziert werden.

Hinweis zum Mainnet: Der Post-Quanten-Konsens ist aktiv. Die Aktivierungshöhe ist 4.924.700, und [Block 4.924.701](https://rpc.qore.host/block?height=4924701) (24. Dezember 2026, 19:38:13 UTC) ist der erste Block, der `pq_last_commit` trägt. Seit Block 4.924.700 muss jede Validatorstimme eine gültige Ed25519- und eine gültige ML-DSA-65-Signatur tragen, rein klassische Stimmen werden abgelehnt, und ein Block benötigt Post-Quanten-Signaturen von mehr als zwei Dritteln der Stimmkraft. In den ersten 216 Blöcken haben alle 8 Validatoren jeden Block mit beiden Schlüsseln signiert. Den aktuellen Stand lesen Sie unter [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status). Hinweis zum Testnet: Er ist auch im Testnet aktiv (siehe den Status oben).

## 4. Hybrides p2p {#hybrid-p2p}

Zwei Nodes mit v3.3.0 öffnen ihre verschlüsselte Verbindung mit einem hybriden Austausch (X25519 plus ML-KEM-768). Ein Node mit v3.3.0 und ein älterer Node verbinden sich mit dem klassischen Handshake, solange `allow_classical_peers` wahr ist, sodass ein früh oder spät startender Node nicht abgeschnitten wird, und ein Node kann mit v3.2.10 aus einem alten Snapshot bis zur Plan-Höhe per Block Sync nachziehen.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- **Eine von einem früheren Release geschriebene `config.toml` hat keine Zeile `allow_classical_peers`.** Dann gilt der Standardwert (true). Fügen Sie die Zeile unter `[p2p]` hinzu, um es zu steuern.
- `pq_peer_pins` listet Paare `node_id:fingerprint`. Ein angepinnter Peer ist immer hybrid und über seinen Post-Quanten-Node-Schlüssel authentifiziert. Jeder Node protokolliert seinen Fingerabdruck beim Start und behält ihn in `config/node_pq_key.json`. Pinnen Sie jeden Validator an seine Sentries und jeden Sentry an seinen Validator und an die anderen Sentries, und lassen Sie `pex = false` auf Validatoren.
- Downgrade-Schutz: Ein entferntes hybrides Angebot wird abgelehnt (`post-quantum handshake downgrade detected`). Das gilt gegen einen klassischen Angreifer. Gegen einen Angreifer, der den klassischen Austausch brechen kann, schützen nur `pq_peer_pins` oder `allow_classical_peers = false`. Öffentliche RPC- und Archiv-Nodes, die auf `true` bleiben, bleiben für einen Downgrade offen.
- Die Einstellung gilt prozessweit. Mit `false` wird auch ein tcp-Remote-Signer eines Drittanbieters ohne den hybriden Austausch abgelehnt; `qore-pq-signer` über tcp ist ausschließlich hybrid.

### Die sichere Reihenfolge {#p2p-order}

1. Aktualisieren Sie jeden Node und lassen Sie die Flotte sich auf v3.3.0 einpendeln.
2. Beobachten Sie das Prometheus-Gauge für klassische Peers (sein Name endet auf `p2p_classical_peers`) und die Protokollzeile `Peer connected with the classical handshake`.
3. **Zuerst die Validatoren, und nur wenn** dieses Gauge am Validator **0** ist **und** jeder seiner Sentries v3.3.0 ausführt. Ein Validator mit `pex = false`, dessen Sentries noch klassisch sind, endet ohne Peers, verpasst Blöcke und kann wegen Ausfallzeit gejailt werden.
4. Setzen Sie `allow_classical_peers = false` auf dem Validator und starten Sie ihn neu.
5. **Sentries zuletzt,** sobald die Validatoren dahinter fertig sind.
6. Öffentliche RPC- und Archiv-Nodes dürfen `true` bleiben, damit späte Nodes noch bis zur Plan-Höhe synchronisieren können.

**Rollback:** Setzen Sie `true` und starten Sie neu.

## 5. State Sync {#state-sync}

Ein neuer Node, der per State Sync beitritt, braucht eine Post-Quanten-Vertrauenswurzel, weil der klassische Light Client allein einen Post-Quanten-Commit nicht prüfen kann. In `config.toml`:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- **`trust_pq_hash`:** die zweite Hälfte (64 Hex-Zeichen) von `keys.binding` in der Antwort von `GET /pq_commit?height=<trust_height>`, gelesen von zwei Nodes, denen Sie vertrauen, wie `trust_hash`. Verwenden Sie eine `trust_height` bei oder nach der Aktivierungshöhe (Mainnet 4.924.700, Testnet 11.572.700).
- **`allow_classical_only = true`:** nur, solange das Netzwerk nie einen Post-Quanten-Konsens geplant hat. Ein Snapshot einer Chain, auf der er aktiv ist, wird mit dieser Einstellung abgelehnt.
- Ohne eine der beiden Einstellungen startet ein Node mit aktiviertem State Sync nicht. Beide zu setzen wird in einer von Hand bearbeiteten Datei abgelehnt.
- Docker: `docker-compose.node.yml` reicht `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY` und `TRUST_PERIOD` (Standard `168h0m0s`) an `join-network.sh` weiter. Sind sowohl `TRUST_PQ_HASH` als auch `ALLOW_CLASSICAL_ONLY` gesetzt, gewinnt die Post-Quanten-Wurzel. Siehe den [Börsenleitfaden](/developer-guide/exchange-integration#v330-node-settings).

## 6. Limits der RPC-Suche {#rpc-search}

`tx_search` und `block_search` lehnen nun eine Abfrage ab, die mehr als `max_search_matches` Transaktionen oder Blöcke trifft, bevor sie davon welche lesen. Der Standardwert ist **100,000** (`config.toml`, `[rpc]`; eine von einem früheren Release geschriebene `config.toml` behält diesen Standardwert ebenfalls). `0` hebt das Limit auf. Die Ablehnung im Testnet, gelesen am 20. Dezember 2026:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

Fragen Sie stattdessen per Höhenbereich ab. Das ist etwa 15-mal günstiger als eine Abfrage ohne Bereich, die 100,000 Ergebnisse trifft:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

Der Abfragetext ist `tx.height >= A AND tx.height <= B`, optional mit `AND message.sender='<address>'` oder einem anderen Ereignisfilter. Eine Abfrage der Kontohistorie (ein Hot Wallet), die weniger als 100,000 Transaktionen trifft, funktioniert ohne Bereich weiter. Verwenden Sie bei `block_search` `block.height >= A AND block.height <= B`; ein schmaler Bereich lieferte im Testnet Blöcke. Ein weites `block_search` wie `block.height>1` antwortete auf dem öffentlichen Testnet-Node nicht innerhalb von 60 Sekunden; verlassen Sie sich nicht auf weite `block_search`-Abfragen.

Weitere Node-Einstellungen:

| Einstellung | Wo | Standard | Bedeutung |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | Treffer darüber werden abgelehnt. 0 hebt es auf. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | Weitere Suchen warten auf einen Platz. 0 hebt es auf. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | Anzahl gleichzeitiger REST/gRPC-Transaktionssuchen; andere warten bis zu `tx-search-wait-timeout` (Standard 5 s), erhalten dann `ResourceExhausted` und können es erneut versuchen. Ein Wert von 0 oder weniger bedeutet den Standardwert. |

Die veröffentlichten Suchhelfer der SDKs akzeptieren einen Höhenbereich als zwei zusätzliche Bedingungen in der Ereignisabfrage: `tx.height>=A` und `tx.height<=B`.

## Fehler, die wir sehen (FAQ) {#faq}

**Der Node startet in einer Schleife neu, mit einer Meldung über eine fehlende Bibliothek oder eine falsche Bibliotheksversion.** Sie haben `qorechaind` ersetzt, aber den alten Ordner `lib/` behalten. Ersetzen Sie beides: den ganzen Ordner, nicht einzelne Dateien, und führen Sie dann `qorechaind check-libs` aus. Es muss `NATIVE_LIBS_OK` ausgeben.

**Der Validator weigert sich zu starten und spricht von `priv_validator_pq_key.json`.** Der Node hat einen klassischen Schlüssel, aber keine Post-Quanten-Schlüsseldatei. Stellen Sie `config/priv_validator_pq_key.json` aus Ihrer Sicherung wieder her. Nur wenn Sie keine Sicherung haben, starten Sie einmal von Hand mit `--pqc-generate-new-key` und führen dann `register-consensus-key` aus. Bis der Schlüssel registriert und aktiv ist, kann der Validator keine Post-Quanten-Stimmen signieren.

**Ich habe einen neuen Schlüssel registriert, und jetzt wird der alte abgelehnt.** Ein ersetzter Schlüssel kann nie wieder registriert werden, und Sie können einen Schlüssel nur einmal pro `key_change_min_blocks` ändern. Bewahren Sie die Sicherung des Schlüssels auf, der jetzt registriert ist, nicht eines älteren.

**Das Upgrade scheint bei der Höhe festzuhängen.** Das ist der Halt. Ein Node v3.2.10 hält mit `UPGRADE "v3.3.0" NEEDED` an, bis Sie die Binärdatei und `lib/` austauschen. Ein Node, der nach der Höhe auf v3.2.10 bleibt, ist nicht auf der Chain.

**Mein Validator hat alle Peers verloren, nachdem ich `allow_classical_peers = false` gesetzt habe.** Ein Sentry war noch auf v3.2.10 oder auf klassischen Peers, und der Validator (mit `pex = false`) hatte keinen anderen Weg. Setzen Sie den Wert zurück auf `true`, starten Sie neu, aktualisieren Sie die Sentries, prüfen Sie das Gauge für klassische Peers und versuchen Sie es dann erneut. Reihenfolge: zuerst die Validatoren, wenn ihre Sentries v3.3.0 ausführen, dann die Sentries.

**Ich habe die Einstellung gesetzt, aber nichts hat sich geändert.** Eine ältere `config.toml` hat keine Zeile `allow_classical_peers`. Fügen Sie sie unter `[p2p]` hinzu.

**Ein neuer Node weigert sich, mit aktiviertem State Sync zu starten.** Weder `trust_pq_hash` noch `allow_classical_only = true` ist gesetzt. Siehe [State Sync](#state-sync).

**`tx_search` gibt „more than 100000 transactions" zurück.** Fügen Sie der Abfrage `tx.height >= A AND tx.height <= B` hinzu oder erhöhen Sie `max_search_matches` auf einem Node, den Sie selbst betreiben.

**Der Validator wurde nach der Aktivierung gejailt.** Ein gebondeter Validator ohne registrierten Konsensschlüssel wird gejailt, sobald der Post-Quanten-Konsens aktiv ist. Registrieren Sie den Schlüssel, dann unjailen Sie (`tx slashing unjail`; auch das Unjailen braucht einen Schlüssel).

## Grenzen {#limits}

- Der Post-Quanten-Konsens betrifft die Blocksignaturen der Validatoren. Der klassische Commit, den Light Clients und IBC sehen, ist unverändert, und IBC, Bridges, Relayer oder Verbindungen von Partnern werden dadurch nicht post-quantensicher.
- Hybrides p2p schützt vor einem Angriff, bei dem die Verbindung aufgezeichnet und später entschlüsselt wird. Es authentifiziert einen nicht angepinnten Peer nicht über seine Node-ID hinaus.
- Diese Seite behandelt nicht die Funktionen, die in v3.3.0 eingebaut sind, sich im Mainnet aber schrittweise per Governance öffnen (die Solana-kompatible Lane, die QCB-Bridge, der Quantum Vault, IBC über QORel, USDT-Gas und zusätzliche EVM-Precompiles). Sie sind im Testnet jetzt live. Sie ändern nichts an den obigen Schritten.
- Für diese Seite nicht getestet: das arm64-Paket (Prüfsumme aus dem Release übernommen, die Datei selbst wurde nicht heruntergeladen), ein Cosmovisor-Upgrade, `register-consensus-key` gegen einen laufenden Validator und das Senden der Transaktionen für den Konsensschlüssel (das tun Validatoren; die Befehlshilfe wurde mit dem Release-Build v3.3.0 geprüft).
