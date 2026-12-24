---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: CLI-Anleitung und Referenz"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: CLI-Anleitung und Referenz {#top}

Ein Quantum Vault hält Coins hinter einer Verzögerung. Jede Auszahlung ist eine Anfrage, die die von Ihnen gewählte Verzögerung abwartet, und in dieser Zeit können Sie (oder ein Watchtower) sie sehen und stoppen. Ein zweiter Schlüssel, der offline aufbewahrt wird, kann den Vault sofort an eine feste Adresse leeren. Diese Seite ist die Kommandozeilen-Anleitung: jeder Befehl in der Reihenfolge des Lebens eines Vaults, dann die Abfragen, REST-Routen, Nachrichten, Events, Fehlercodes, das Digest-Format, ein Watchtower-Skript und eine Tabelle zur Fehlersuche.

Was ein Vault ist, wovor er schützt und wovor nicht, steht auf der Konzeptseite, die Sie zuerst lesen sollten: [Quantum Vault](/user-guide/quantum-vault).

:::note Wo es live ist
- **Testnet `qorechain-diana`:** jetzt live. Die Vault-Erstellung ist offen (per Governance-Abstimmung im Testnet geöffnet). Die Verzögerungen laufen in echter Zeit, mindestens 1 Stunde.
- **Mainnet `qorechain-vladi`:** in v3.3.0 enthalten, wird im Mainnet schrittweise per Governance geöffnet. Beim Upgrade bleibt die Vault-Erstellung geschlossen, bis eine separate Governance-Abstimmung sie einschaltet.
:::

:::caution Grenzen, offen benannt
- Coins sind nicht mehr geschützt, sobald sie QoreChain verlassen. Eine Auszahlung an eine Adresse, die Sie nicht kontrollieren, oder weiter zu einer anderen Chain ist nach der Ausführung endgültig.
- Wer beide Schlüssel verliert, den Owner-Schlüssel und den Recovery-Schlüssel, verliert den Zugriff auf den Vault.
- Der Vault hat bisher nur interne Prüfungen durchlaufen. Es gibt noch kein externes Audit.
- Er ist keine Versicherung und kein Verwahrdienst: Sie halten die Schlüssel.
:::

## Wie diese Seite getestet wurde {#how-tested}

- **Testnet `qorechain-diana`, 20. Dezember 2026:** Ein vollständiger Vault-Lebenszyklus wurde mit echten Verzögerungen durchlaufen (1 Stunde für `delay_seconds` und `allowlist_delay_seconds`). Transaktions-Hashes und Höhen stehen im [Testnet-Lauf](#testnet-run). Die Befehle verhalten sich im Mainnet gleich, sobald die Erstellung dort geöffnet ist.
- **Lokales Devnet** (Build v3.3.0, Mindestverzögerung 60 Sekunden, Chain-ID `qorechain-vault330dev`): dieselben Befehle, dazu Start und Abbruch der Owner-Rotation, schnell durchlaufen. Mit "Devnet" markierte Ausgaben unten stammen von dort.
- Nicht ausgeführt: der Pfad des Second-Factor-Schlüssels, die Guardian-Befehle und eine abgeschlossene Owner-Rotation (die Wartezeit beträgt in den Live-Netzen 7 Tage oder mehr). Diese sind anhand der Befehlshilfe und der Nachrichtendefinitionen beschrieben.

## Bevor Sie beginnen {#before}

1. Verwenden Sie die Release-Binärdatei `qorechaind` (sie enthält den Post-Quantum-Signierer). Ein Build aus dem öffentlichen Quellcode kann die Hybridsignatur nicht erzeugen. Siehe [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. Registrieren Sie Ihren Post-Quantum-Schlüssel einmalig: [Key Registration](/developer-guide/key-registration). Ohne ihn wird keine Vault-Nachricht akzeptiert.
3. Laden Sie das Konto mit QOR auf. Das Erstellen eines Vaults und jede Auszahlungsanfrage kosten eine von der Governance festgelegte Gebühr, bezahlt in QOR. Lesen Sie die aktuellen Werte vor dem Start mit `query qvault params` (Feld `tiers`); diese Seite wiederholt sie nicht.

### Signieren: jede Vault-Transaktion ist hybrid {#signing}

Erstellen Sie die Transaktion mit `--generate-only` und signieren Sie sie dann mit `tx pqc cosign`. Das Muster für jeden Befehl unten:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

Das beobachtete Gas für eine Vault-Nachricht lag bei etwa 150,000 bis 225,000, daher lässt `--gas 600000` Spielraum. Die Gebührenuntergrenze liegt bei 0.1 uqor pro Gaseinheit.

Mit `-b sync` bedeutet `code 0` nur, dass die Transaktion empfangen wurde. `qorechaind query tx <hash> --node $NODE` zeigt das Ergebnis.

Im Rest dieser Seite steht `SIGN` für diese beiden Schritte. Befehle, die keine Signatur Ihres Kontos brauchen (die `query`-Befehle, `slhdsa-keygen`, `slhdsa-sign`), werden direkt ausgeführt.

:::note SDK
Das TypeScript-SDK (`@qorechain/sdk` 0.16.1) hat noch keine Quantum-Vault-Nachrichten, und `@qorechain/pqc` 0.2.5 hat keinen Vault-Digest-Helfer. Verwenden Sie die CLI oder REST wie hier gezeigt.
:::

Abfragen verwenden `--node` (nicht `--chain-id`):

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. Den Recovery-Schlüssel erzeugen (offline) {#recovery-key}

Der Recovery-Schlüssel ist ein SLH-DSA-SHA2-128s-Schlüssel (FIPS 205). Erzeugen Sie ihn auf einer vertrauenswürdigen Maschine, am besten offline, und sichern Sie ihn, bevor Sie den Vault erstellen.

:::caution
Eine Recovery-Schlüsseldatei auf demselben Computer wie die Wallet gibt einem Dieb beide Schlüssel. Im echten Betrieb gehört der Recovery-Schlüssel offline.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

Der Befehl schreibt das Schlüsselpaar nach `recovery.key` (Modus 0600, in diesem Build 255 Bytes) und gibt nur den öffentlichen Schlüssel aus: 32 Bytes, 64 Hex-Zeichen. Die Datei enthält das Geheimnis. Laden Sie sie niemals hoch und fügen Sie sie nirgends ein. Wenn Sie einen Second-Factor-Schlüssel wollen, erzeugen Sie auf dieselbe Weise eine zweite, andere Datei.

## 2. Die Policy-Datei und create-vault {#create}

Ein Vault wird aus einer Policy in Protobuf-JSON erstellt. Schlüssel sind Base64. 64-Bit-Ganzzahlen sind Strings.

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

Den Recovery-Public-Key von Hex nach Base64 umwandeln Sie mit:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### Policy-Felder {#policy-fields}

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `allowed_denoms` | Liste von Strings | Was der Vault annimmt und freigibt. Leer: jedes Denom, das das Modul akzeptiert. |
| `delay_seconds` | int64-String | Wie lange eine gewöhnliche Auszahlung wartet. |
| `allowlist` | Liste von Adressen | Adressbuch. Auszahlungen an diese Adressen warten stattdessen `allowlist_delay_seconds`. |
| `allowlist_delay_seconds` | int64-String | Erforderlich, auch wenn `allowlist` leer ist. Muss zwischen der Mindestverzögerung des Moduls und `delay_seconds` liegen. |
| `daily_limits` | Liste von Coins | Obergrenze dessen, was pro Denom in einem 24-Stunden-Fenster den Vault verlässt, gezählt bei der Ausführung einer Auszahlung. Ein nicht aufgeführtes Denom hat kein Limit. |
| `second_factor_mode` | Enum | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` oder `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | Liste von Coins | Für den Modus above-threshold: Eine Auszahlung von mehr als dem Schwellenwert eines Denoms, oder von einer beliebigen Menge eines nicht aufgeführten Denoms, braucht den zweiten Faktor. |
| `second_factor_pubkey` | Base64-Bytes | SLH-DSA-SHA2-128s-Public-Key (32 Bytes), verschieden vom Recovery-Schlüssel. Erforderlich, außer der Modus ist off. |
| `recovery_pubkey` | Base64-Bytes | SLH-DSA-SHA2-128s-Public-Key (32 Bytes), offline aufbewahrt. |
| `recovery_address` | Adresse | Der einzige Ort, an den ein Recovery-Sweep senden kann. |
| `owner_rotation_delay_seconds` | int64-String | Wie lange eine Owner-Rotation wartet. Muss mindestens `delay_seconds` plus 86,400 betragen und mindestens dem Modulminimum entsprechen. |
| `depositors` | Liste von Adressen | Wer außer dem Owner einzahlen darf. Leer: nur der Owner. Eine Ergänzung ist eine Lockerung. |

Bei der Erstellung geprüfte Regeln (die drei Fehler unten wurden im Devnet erzeugt):

- `allowlist_delay_seconds` außerhalb des Bereichs oder fehlend: `invalid vault policy: allowlist delay must be 60..delay seconds` (60 ist das Devnet-Minimum; im Testnet zeigt der Text 3600).
- Ein Second-Factor-Modus ohne Second-Factor-Schlüssel: `invalid vault policy: a second factor mode needs a second factor key`.
- Eine Rotationsverzögerung unter der Auszahlungsverzögerung plus einem Tag: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

In diesem Build kommen diese Policy-Fehler als Code 1 mit diesem Text zurück (nicht als der registrierte Code 7).

Die Wallet unter `recovery_address` braucht einen eigenen Post-Quanten-Schlüssel, um etwas bewegen zu können, das sie empfängt. Erzeugen Sie diesen Schlüssel aus ihrer Wiederherstellungsphrase mit `tx pqc recover-key` (die Phrase wird von stdin gelesen), nicht mit `tx pqc gen-key`. `gen-key` erzeugt einen zufälligen Schlüssel, der nur in seiner Datei existiert, sodass sich die Wallet nicht aus ihrer Phrase wiederherstellen ließe und geleerte Coins feststecken würden.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

Löschen Sie `mnemonic.txt` danach. Registrieren Sie dann den Schlüssel, falls das Konto noch keinen hat (siehe [Schlüsselregistrierung](/developer-guide/key-registration)).

### Erstellen {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

Ergebnis: Code 0 und ein Event `qvault_created`. Lesen Sie die ID zurück:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

Ein neuer Vault hat `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0` und ein leeres `balance`. Limit pro Owner: 20 Vaults.

## 3. Einzahlen {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

Nur der Owner oder ein aufgeführter Einzahler kann einzahlen. Ein Dritter wird mit Code 33 abgewiesen (Devnet-Lauf: `only the owner or a depositor listed in the policy may deposit`). Eine einfache Bank-Überweisung an die Vault-Moduladresse wird von der Chain abgewiesen; nur `deposit` bringt Coins in einen Vault.

## 4. Eine Auszahlung anfragen {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

Wenn die Policy den zweiten Faktor verlangt, fügen Sie `--second-factor-sig sf.sig` hinzu (siehe [Digests](#digest)).

Die Anfrage bewegt keine Coins. Sie erzeugt ein ausstehendes Element. Lesen Sie es:

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

**Pending-IDs gelten global über alle Vaults**, sie werden nicht pro Vault nummeriert: Das erste Element eines neuen Vaults im Testnet hatte die ID 28. Entnehmen Sie die ID immer aus `query qvault pending`. `executable_at` ist eine Unix-Zeit in Sekunden. `executable_height` ist eine Blockhöhe. **Beide müssen erreicht sein**, bevor das Element ausgeführt wird. Die Höhenregel ist die Verzögerung geteilt durch eine Untergrenze der Blockzeit (standardmäßig 5 Sekunden, `seconds_per_block_floor` in den Parametern), sodass eine schnell laufende Chain die Wartezeit nicht verkürzen kann.

## 5. Ausführen (jeder kann) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

Bevor das Element gereift ist, wird dies mit Code 12 abgewiesen (Devnet-Lauf):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

Nachdem sowohl `executable_at` als auch `executable_height` erreicht sind, kann jedes Konto ausführen. Die Coins gehen an das Ziel. Ein späteres `query qvault vault 1` zeigt das verringerte Guthaben. Sowohl die ID als auch die Vault-ID müssen passen: Ein falsches Paar ergibt Code 11. Dass jeder ausführen kann, ist Absicht: Ein Watchtower kann den letzten Schritt für Sie übernehmen.

## 6. Abbrechen {#cancel}

Der Owner bricht mit dem Owner-Schlüssel ab:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

Jeder kann mit einer Recovery-Signatur abbrechen. Holen Sie den Digest, signieren Sie ihn offline und senden Sie dann mit einem beliebigen Konto:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

Danach zeigt `query qvault vault 1` `recovery_nonce: 1`. Eine Signatur ist einmalig verwendbar. Ein erneutes Senden schlägt fehl (im Devnet-Lauf war das Element bereits weg: Code 11, `pending item not found`).

## 7. Einfrieren und Auftauen {#freeze}

```bash
SIGN qvault freeze 1
```

Ein eingefrorener Vault (`VAULT_STATUS_FROZEN`) führt nichts aus. Eine neue Auszahlungsanfrage im eingefrorenen Zustand wird mit Code 10 abgewiesen (`the vault is frozen: vault status does not allow this action`).

Es gibt zwei Wege heraus:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

Beide Wege wurden im Devnet ausgeführt: Nach (a) kehrte der Status auf `VAULT_STATUS_ACTIVE` zurück, als das Element ausgeführt wurde, nach (b) sofort.

## 8. Die Policy aktualisieren {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- **Eine Verschärfung gilt sofort.** Zum Beispiel eine längere Auszahlungsverzögerung. Der Devnet-Lauf hob die Verzögerung von 60 auf 120 Sekunden an, wobei die Rotationsverzögerung angehoben wurde, um die Ein-Tag-Regel einzuhalten, und das nächste `query qvault vault 1` zeigte die neuen Werte.
- **Eine Lockerung wartet.** Das Zurücksetzen der Verzögerung erzeugte ein ausstehendes Element der Art `PENDING_KIND_POLICY_CHANGE`. Es wurde erst ausgeführt, nachdem die geltende (die alte, längere) Verzögerung vergangen war: Ein frühes `execute` ergab Code 12, das gereifte funktionierte. Es gilt immer die geltende Verzögerung, gerechnet ab der Anfrage.
- Das Hinzufügen eines Einzahlers ist eine Lockerung. Eine Änderung des zweiten Faktors braucht die Second-Factor-Signatur (`--second-factor-sig`), wenn der Vault diesen Schlüssel hat.

## 9. Owner-Rotation {#rotate-owner}

Eine Rotation überträgt den Vault an einen neuen Owner. Sie wird mit dem **Recovery-Schlüssel** gestartet, nicht mit dem Owner-Schlüssel, und wartet die `owner_rotation_delay_seconds` der Policy (in den Live-Netzen mindestens 7 Tage; immer mindestens die Auszahlungsverzögerung plus einen Tag).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

Der aktuelle Owner kann sie während der Wartezeit allein mit dem Owner-Schlüssel stoppen (oder mit dem zweiten Faktor, wenn der Vault einen hat): `SIGN qvault cancel 1 <pending-id>`. Ist eine Owner-Auszahlung, die spätestens zur Rotation gereift ist, noch ausstehend, wird die Rotation mit Code 34 abgewiesen, bis diese Auszahlung ausgeführt ist.

Im Devnet (Rotationsverzögerung 86,460 Sekunden) wurden der Start und der Abbruch durch den Owner ausgeführt: Das ausstehende Element hatte die Art `PENDING_KIND_OWNER_ROTATION` und `executable_at` etwa 86,400 Sekunden in der Zukunft. Die abgeschlossene Rotation (eine Wartezeit von 7 Tagen oder mehr in den Live-Netzen) wurde im Testnet nicht ausgeführt; sie ist hier anhand der Befehlshilfe beschrieben.

## 10. Recovery (sofort alles leeren) {#recover}

Der Recovery-Schlüssel überträgt jeden Coin im Vault sofort an `recovery_address` und bricht alles Ausstehende ab. Verwenden Sie das, wenn der Owner-Schlüssel kompromittiert sein könnte.

Bevor Sie leeren, prüfen Sie, ob die Wallet unter `recovery_address` einen Post-Quanten-Schlüssel hat, den Sie aus ihrer Phrase wiederherstellen können: siehe [Policy-Felder](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

Jedes Konto kann die Transaktion senden; die Signatur ist es, die sie autorisiert. Im Devnet ging das Vault-Guthaben auf `[]`, die Recovery-Adresse erhielt das gesamte Guthaben, `recovery_nonce` stieg von 3 auf 4, und ein Event `qvault_recover_sweep` wurde ausgegeben. Das erneute Senden derselben Signatur scheiterte mit Code 8, `recovery signature does not verify: invalid SLH-DSA signature`.

Recovery-Signaturen können im Voraus erstellt und aufbewahrt werden: Sie binden die `recovery_nonce` des Vaults, und nichts, was der Owner-Schlüssel allein tut, ändert diese Nonce. Die Signatur bleibt gültig, bis eine Signatur des Recovery-Schlüssels verbraucht wird.

## 11. Gebühren begleichen und schließen {#settle-close}

Einem Vault werden die von der Governance festgelegten Gebühren berechnet. Diese beiden Befehle wurden im Devnet ausgeführt; Beträge sind hier nicht gezeigt (lesen Sie dafür die Parameter).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` rechnet die Gebühr auf und erhebt sie. Mit `--pay-owed` zahlt es zusätzlich von Ihrem Konto, was der Vault noch schuldet.
- `close` funktioniert nur bei einem leeren Vault ohne Ausstehendes. Bei einem Vault mit Coins wird es mit Code 27 abgewiesen (`vault is not empty or has pending items`). Bei einem leeren Vault, der noch Gebühren schuldet, wird es mit Code 22 abgewiesen, und die Meldung fordert Sie auf, zuerst `settle-fees --pay-owed` auszuführen. Danach gelang `close`, und der Status wurde `VAULT_STATUS_CLOSED`.
- Einzahlungen werden mit Code 22 abgewiesen, solange die geschuldeten Gebühren eines Vaults die Karenzzeit überschritten haben.

## 12. Abfragen {#queries}

Alle nehmen `--node` und `-o json`.

| Befehl | Liefert |
| --- | --- |
| `query qvault params` | Modulparameter, ob das Modul aktiv ist, die aktive Verzögerungsverlängerung |
| `query qvault vault 1` | Ein Vault mit Policy, Status, Guthaben, `nonce`, `recovery_nonce`, `pending_count` |
| `query qvault vaults-by-owner ADDRESS` | Die Vaults des Owners (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | Ausstehende Elemente eines Vaults |
| `query qvault maturing` | Ausstehende Elemente jedes Vaults, nach Reifezeit aufsteigend (`--before UNIX_TIME`, `--limit`). Der Feed des Watchtowers |
| `query qvault digest 1 ACTION` | Die 32 Bytes, die ein SLH-DSA-Schlüssel signiert (siehe [den Digest](#digest)) |
| `query qvault total-held` | Was alle Vaults zusammen halten, sein Referenzwert und die globale Obergrenze |

Felder von `params`, die für einen Client wichtig sind (Testnet, gelesen am 20. Dezember 2026): `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30 Tage), `default_delay_seconds` 172800 (2 Tage), `min_owner_rotation_delay_seconds` 604800 (7 Tage), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. Ein Denom wird außerdem nur akzeptiert, wenn die Governance dafür einen Referenzpreis festgelegt hat; zu diesem Datum hatte nur `uqor` einen.

## 13. REST-Routen {#rest}

Jede Route unten lieferte am 20. Dezember 2026 Daten im Testnet-REST (`https://api-testnet.qore.host`).

| Route | Entspricht |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (Paginierung: `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

Die Digest-Route nimmt die Aktion als ihre **Nummer**, dazu `recovery_key=true`, wo es zutrifft, und liefert den Digest in Base64:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

Weitere Abfrageparameter: `amount`, `destination` (Auszahlung), `pending_id` (Abbruch), `new_owner` (Rotation), `policy_json` (Policy-Änderung). Das Base64 oben dekodiert zum selben Hex, das die CLI für dieselbe Anfrage ausgab. Aktionsnummern:

| Nummer | Aktion | CLI-Name |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. Der Digest {#digest}

Ein SLH-DSA-Schlüssel signiert niemals eine Transaktion. Er signiert einen 32-Byte-Digest, den die Chain für eine Aktion an einem Vault bei einer Nonce berechnet. Holen Sie ihn aus der `digest`-Abfrage, signieren Sie ihn und übergeben Sie die Signaturdatei dem Befehl.

- **Welcher Schlüssel.** `signer_key` in der Antwort sagt, ob der Digest für den Schlüssel `recovery` oder `second-factor` gilt. Bei `cancel`, `freeze` und `unfreeze` fügen Sie für den Recovery-Schlüssel `--recovery-key` hinzu (REST: `recovery_key=true`); ohne es erhalten Sie den Digest des zweiten Faktors. `recover` und `rotate-owner` verwenden immer den Recovery-Schlüssel.
- **Was er bindet.** Der Digest ist SHA-256 über: einen festen Domain-String, die Chain-ID, die Schlüsselrolle, die Vault-ID, die Nonce des Schlüssels, die Aktionsnummer und die Nutzlast der Aktion (Betrag und Ziel bei einer Auszahlung, die Pending-ID bei einem Abbruch, den neuen Owner bei einer Rotation, die neue Policy bei einer Policy-Änderung). Jeder variable Teil ist längenpräfixiert. Weil Chain-ID, Rolle, Vault, Nonce und Aktion alle enthalten sind, ist eine Signatur für eine Aktion, einen Vault, eine Chain oder einen Schlüssel nie für eine andere gültig.
- **Nonces.** Der Recovery-Schlüssel hat seinen eigenen Zähler, `recovery_nonce`. Der Second-Factor-Schlüssel hat `nonce`. Ein Zähler rückt nur vor, wenn eine Signatur dieses Schlüssels verwendet wird. Aktionen, die allein den Owner-Schlüssel verwenden, bewegen keinen von beiden, sodass sie eine aufbewahrte Signatur nicht ungültig machen können.
- **Die Abfrage verwenden.** Die Kodierung der Nutzlast ist Sache der Chain. Berechnen Sie den Digest mit der Abfrage und prüfen Sie, dass `chain_id` in der Antwort das Netz ist, an das Sie senden wollen.
- **Die Signatur.** SLH-DSA-SHA2-128s, reiner Modus, leerer Kontext. Public Key 32 Bytes, Signatur 7,856 Bytes. `slhdsa-sign` schreibt die Signatur als Hex: eine Datei mit 15,712 Zeichen.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. Nachrichten und Events {#messages-events}

Die Typ-URLs der Nachrichten haben das Präfix `/qorechain.qvault.v1.`:

| Nachricht | Gesendet von | CLI |
| --- | --- | --- |
| `MsgCreateVault` | Owner | `create-vault` |
| `MsgDeposit` | Owner oder aufgeführter Einzahler | `deposit` |
| `MsgRequestWithdrawal` | Owner | `request-withdrawal` |
| `MsgExecutePending` | jeder | `execute` |
| `MsgCancelPending` | Owner, oder jeder mit einer Recovery-Signatur | `cancel` |
| `MsgFreeze` | Owner, oder jeder mit einer Recovery-Signatur | `freeze` |
| `MsgUnfreeze` | Owner (wartet), oder jeder mit einer Recovery-Signatur (sofort) | `unfreeze` |
| `MsgRecoverSweep` | jeder mit einer Recovery-Signatur | `recover` |
| `MsgRotateOwner` | jeder mit einer Recovery-Signatur | `rotate-owner` |
| `MsgUpdatePolicy` | Owner | `update-policy` |
| `MsgSettleFees` | jeder | `settle-fees` |
| `MsgCloseVault` | Owner | `close` |

Owner-Aktionen zählen nur als Top-Level-Nachrichten einer Transaktion. Über authz, einen Contract, einen Cross-VM-Aufruf oder einen Gruppenvorschlag gesendet, werden sie abgewiesen (Code 6). Die Governance hat Nachrichten für Parameter und für das Verzögern ausstehender Elemente; keine davon kann die Coins eines Vaults bewegen, entsperren oder umleiten.

Events (Typ, dann Hauptattribute). Jedes ausstehende Element trägt seinen Vault, ID, Art und Reifezeit, sodass ein Watchtower allein aus Events arbeiten kann.

| Event | Ausgegeben, wenn |
| --- | --- |
| `qvault_created` | Ein Vault erstellt wird (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | Eine Einzahlung |
| `qvault_pending_created` | Eine Anfrage wartet (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | Ein ausstehendes Element ausgeführt wurde (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | Ein ausstehendes Element abgebrochen wurde (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | Statusänderungen |
| `qvault_recover_sweep` | Ein Sweep (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | Eine Policy-Änderung angewendet wurde (`applied`) |
| `qvault_fees_charged` | Dem Vault eine Gebühr berechnet wurde |
| `qvault_closed` | Ein Vault geschlossen wurde |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | Governance- und Guardian-Events |

Die Events einer Transaktion durchsuchen Sie zum Beispiel mit `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` (diese Form wurde im Devnet verwendet).

## 16. Fehlercodes {#errors}

Der Codespace ist `qvault`. Codes werden nie neu nummeriert. Mit "yes" markierte Zeilen ("Seen") wurden in den Läufen für diese Seite erzeugt.

| Code | Bedeutung | Seen |
| --- | --- | --- |
| 2 | Quantum Vault ist nicht aktiviert | |
| 3 | Die Vault-Erstellung ist deaktiviert | |
| 4 | Vault nicht gefunden | yes |
| 5 | Für diesen Vault nicht berechtigt | yes (a stranger cancelling) |
| 6 | Owner-Aktionen müssen eigene Top-Level-Nachrichten einer Transaktion sein | |
| 7 | Ungültige Vault-Policy (dieser Build lieferte Code 1 mit demselben Text) | code 1 |
| 8 | Ungültige SLH-DSA-Signatur | yes (replayed recovery signature) |
| 9 | Second-Factor-Signatur erforderlich | |
| 10 | Der Vault-Status erlaubt diese Aktion nicht | yes (request while frozen) |
| 11 | Ausstehendes Element nicht gefunden | yes |
| 12 | Ausstehendes Element ist nicht gereift | yes |
| 13 | Zu viele ausstehende Elemente für diesen Vault | |
| 14 | Zu viele Vaults für diesen Owner | |
| 15 | Denom vom Vault nicht akzeptiert | yes |
| 16 | Vault-Obergrenze erreicht | |
| 17 | Globale Vault-Obergrenze erreicht | |
| 18 | Unzureichendes Vault-Guthaben | yes |
| 19 | Tageslimit erreicht | |
| 20 | Neue Vault-Anfragen sind pausiert | |
| 21 | Gebühren-Denom nicht akzeptiert | |
| 22 | Vault-Gebühren sind überfällig; Einzahlungen werden abgewiesen, bis bezahlt wird (stoppt auch `close`) | yes |
| 23 | Ungültige Vault-Parameter | |
| 24 | Governance-Autorität erforderlich | |
| 25 | Guardian erforderlich | |
| 26 | Incident-ID bereits verwendet | |
| 27 | Vault ist nicht leer oder hat ausstehende Elemente | yes |
| 28 | Quantum-Notfall: Eine SLH-DSA-Signatur ist erforderlich | |
| 29 | Ungültige Vault-Anfrage | |
| 30 | Zu viele Denoms im Vault | |
| 31 | Transfer zum oder vom Vault-Modulkonto außerhalb des Vault-Moduls | |
| 32 | Adresse kann keine Vault-Coins empfangen (Modul- oder gesperrtes Konto) | |
| 33 | Nur der Owner oder ein aufgeführter Einzahler darf einzahlen | yes |
| 34 | Eine Owner-Auszahlung, die spätestens zu dieser Rotation gereift ist, ist noch ausstehend | |
| 35 | Der Quantum-Notfall ist bereits eingeschaltet | |
| 36 | Ein vom Guardian gestarteter Notfall endete vor Kurzem | |

## 17. Ein Watchtower {#watchtower}

Ein Watchtower beobachtet Ihre Vaults und sagt Ihnen, wenn etwas wartet, damit Sie abbrechen oder einfrieren können. Dieses Skript verwendet nur die REST-Routen oben und die Python-Standardbibliothek. Es liest den `maturing`-Feed, behält die Elemente Ihrer eigenen Vaults und alarmiert pro Element zweimal: wenn es zum ersten Mal erscheint und wenn es gereift ist. Ersetzen Sie `alert()` durch eine Nachricht an Ihr Telefon, Ihren Chat oder Ihre Mail.

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

Ausführen:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

Devnet-Lauf (Abfrage alle 5 Sekunden, eine Auszahlung von 50 QOR mit 60 Sekunden Verzögerung angefragt):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

Gegen das Testnet lief dasselbe Skript sauber für eine Adresse ohne Vaults (keine Alarme, keine Fehler). Hinweise:

- Der Alarm ist eine Aufforderung an Sie zu handeln. Abbrechen oder Einfrieren braucht Ihren Owner-Schlüssel (oder eine aufbewahrte Recovery-Signatur), halten Sie also einen Weg bereit, schnell zu signieren.
- Wenn der Tower auch gereifte Elemente ausführen soll, fügen Sie von einem aufgeladenen Konto einen Aufruf von `qorechaind tx qvault execute` hinzu. Die Ausführung steht jedem offen.
- Ein ausstehendes Element mit langer Verzögerung gibt eine lange Vorwarnung. Fragen Sie oft genug ab für Ihre kürzeste Verzögerung.

## 18. Was sich zwischen Testnet und lokalem Devnet unterscheidet {#live-vs-local}

| | Testnet (live) | Lokales Devnet |
| --- | --- | --- |
| Mindestverzögerung | 3,600 Sekunden | 60 Sekunden |
| Minimale Owner-Rotationsverzögerung | 604,800 Sekunden | 60 Sekunden |
| Standardverzögerung | 172,800 Sekunden | 120 Sekunden |
| Chain-ID in Digests | `qorechain-diana` | `qorechain-vault330dev` |
| Pending-Element-IDs | Global über Vaults (erstes Element des Laufs: 28) | Ebenfalls global (sie wirkten nur pro Vault, weil es der erste Vault war) |
| Blöcke | Etwa 5 Sekunden je Block; `executable_height` lag bei einer Verzögerung von 3,600 Sekunden etwa 704 Blöcke nach der Anfrage | Schnellere Blöcke |
| Erstellungsgebühr | Eine von der Governance festgelegte Erstellungsgebühr, bezahlt in QOR | Dieselbe Regel |
| Policy-Fehler | Code 1 mit dem Text `invalid vault policy: ...` im Devnet-Build; im Testnet nicht erneut getestet | Code 1 |

Im Mainnet gelten dieselben Parameter, sobald die Erstellung per Governance geöffnet ist. Lesen Sie `query qvault params` für das Netz, das Sie verwenden, erneut; verlassen Sie sich nicht auf die Zahlen in dieser Tabelle.

## 19. Der Testnet-Lauf {#testnet-run}

Ein Vault (ID 6, Stufe Personal, Owner ein Testkonto, Recovery-Adresse ein zweites Testkonto), Policy: `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, zweiter Faktor aus. Durchgeführt am 20. Dezember 2026. Die Hashes sind vollständig; die Höhen sind die Blockhöhen.

| Schritt | Höhe | Code | Transaktions-Hash |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (Element 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (Element 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (Element 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (falsche Element-ID) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` verschärfen (ein Tageslimit hinzufügen): gilt sofort | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` lockern (es entfernen): Element 31 wartet | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` im eingefrorenen Zustand | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: sofort | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` erneut | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` durch den Owner (Element 32 wartet) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` zu früh | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` durch den Owner | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (Signaturdatei 15,712 Bytes) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (unfreeze, nach 1 Stunde) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (Auszahlung) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (Policy-Änderung, Tageslimit weg) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` mit derselben Signatur | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

Was das zeigt:

- Die Elemente 28, 29 und 30 reiften eine Stunde nach jeder Anfrage (`executable_at` 1797810772, 1797810778, 1797810782). Eine frühe Ausführung wird mit Code 12 abgewiesen (`matures at 1797810772 (height 12211642): pending item has not matured`).
- Zwei der ersten Abbruchversuche verwendeten die falschen Element-IDs (1 und 2, geschrieben, als würden die IDs pro Vault neu beginnen) und scheiterten mit Code 11. Deshalb hat die Tabelle fehlgeschlagene Zeilen: IDs sind global.
- Der Abbruch mit Recovery-Signatur und das Auftauen mit Recovery-Signatur erhöhten `recovery_nonce` jeweils um eins. Der Recovery-Sweep verwendete Nonce 2 und setzte sie auf 3; dieselbe wiederholte Signatur ergab Code 8.
- Nach dem Sweep war das Vault-Guthaben leer, und die Recovery-Adresse hielt die geleerten Coins; danach funktionierten Begleichen und Schließen in dieser Reihenfolge, und der Vault endete als `VAULT_STATUS_CLOSED`.
- Die Owner-Rotation wurde im Testnet nicht ausgeführt (7 Tage Wartezeit). Im Devnet wurden der Start durch den Recovery-Schlüssel und der Abbruch durch den Owner ausgeführt.

## 20. Fehlersuche {#troubleshooting}

| Symptom | Ursache | Lösung |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` fehlt oder liegt außerhalb des Bereichs. Es ist auch bei leerer Allowlist erforderlich | Setzen Sie es zwischen die Mindestverzögerung des Moduls und `delay_seconds` |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | Rotationsverzögerung zu kurz für das neue `delay_seconds` | Erhöhen Sie `owner_rotation_delay_seconds` |
| `invalid vault policy: a second factor mode needs a second factor key` | Modus an, `second_factor_pubkey` fehlt | Fügen Sie den Schlüssel hinzu oder setzen Sie `SECOND_FACTOR_OFF` |
| Code 12 bei `execute` | Nicht gereift. Sowohl `executable_at` als auch `executable_height` müssen erreicht sein | Warten; lesen Sie beide aus `query qvault pending` |
| Code 10 | Der Vault ist eingefroren | Auftauen (Recovery-Signatur, oder der Owner und die Verzögerung abwarten) |
| Code 8 bei `recover` oder `cancel` | Die Signatur wurde für eine andere Nonce, Aktion, einen anderen Vault oder eine andere Chain erstellt, oder wurde bereits verwendet | Holen Sie einen frischen Digest, signieren Sie ihn erneut |
| Code 11 bei `cancel` oder `execute` | Element bereits ausgeführt oder abgebrochen | Lesen Sie `query qvault pending` |
| Code 22 bei `deposit` oder `close` | Der Vault schuldet Gebühren | `settle-fees 1 --pay-owed` |
| Code 27 bei `close` | Der Vault hält noch Coins oder hat ausstehende Elemente | Auszahlen oder Recovery, ausstehende Elemente abwarten, dann schließen |
| Code 33 | Einzahler nicht erlaubt | Verwenden Sie den Owner, oder lassen Sie den Owner den Einzahler hinzufügen (eine Lockerung, wartet die Verzögerung) |
| Code 5 | Der Signierer ist nicht der Owner und hat keine Recovery-Signatur gesendet | Senden Sie vom Owner-Konto, oder fügen Sie `--recovery-sig` hinzu |
| Code 6 | Vault-Aktion in authz, einen Contract oder einen Cross-VM-Aufruf eingepackt | Senden Sie sie als Top-Level-Nachricht |
| `unknown flag: --chain-id` bei einem Befehl `query qvault` | Abfragen nehmen `--node` | Entfernen Sie `--chain-id` |
| Transaktion vor jeder Vault-Prüfung abgewiesen | Kein registrierter Post-Quantum-Schlüssel, oder keine Hybridsignatur | Siehe [Key Registration](/developer-guide/key-registration) und [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Erstellung wegen fehlender Mittel abgewiesen | Die Erstellungsgebühr wird in QOR vom Signierer bezahlt | Laden Sie das Konto auf; lesen Sie `params` für die aktuelle Gebühr |
| REST-Digest antwortet mit `ParseInt`-Fehler | Die Route braucht die Aktionsnummer, nicht den Namen | Verwenden Sie `action=4`, siehe [die Tabelle](#rest) |

Siehe auch: [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
