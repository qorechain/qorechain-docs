---
slug: /developer-guide/key-registration
title: Post-Quanten-Schlüssel registrieren und nachweisen
sidebar_label: Anleitung zur Schlüsselregistrierung
---

# Post-Quanten-Schlüssel registrieren und nachweisen

Jedes Konto, das Transaktionen auf der Cosmos-Lane sendet, braucht einen on-chain registrierten Post-Quanten-Schlüssel (ML-DSA-87). Diese Seite führt durch jeden Ausgangspunkt: ein neues Konto, ein Konto, das bereits einen Schlüssel hat, ein Vesting- oder Multisig-Konto und einen Schlüssel, der nicht mehr passt. Wie das Signieren selbst funktioniert, steht unter [Post-Quanten-Signierung](/developer-guide/post-quantum-signing).

:::note Welches Netzwerk was tut
Der **Besitznachweis** (eine Signatur des neuen Schlüssels, die mit der Registrierung gesendet wird) ist im Testnet `qorechain-diana` (v3.3.0) **erforderlich** und im Mainnet `qorechain-vladi` (v3.2.10) **optional**. Senden Sie ihn in beiden Netzwerken: Er kostet etwa 46.000 Gas, und derselbe Befehl funktioniert überall.
:::

## Ihren Fall finden {#find-your-case}

Sehen Sie zuerst nach, was die Chain für Ihre Adresse enthält:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Was Sie sehen | Was zu tun ist |
| --- | --- |
| Kein Schlüssel registriert | [Ersten Schlüssel registrieren](#first-registration) |
| Ein Schlüssel, und es ist der, den Ihre Wallet oder Schlüsseldatei enthält | Nichts zu registrieren. Siehe [Nachweisen](#prove), wenn `possession_proven` den Wert `false` hat |
| Ein Schlüssel, aber Ihre Wallet oder Ihr Tool leitet einen anderen ab | [Der Schlüssel passt nicht](#mismatch) |

Eine zweite Registrierung ist nie nötig. Eine Registrierung, die für ein Konto gesendet wird, das bereits einen Schlüssel hat, wird abgelehnt (`pqc`-Code 7, oder Code 234, wenn sie klassisch signiert war). Wenn der registrierte Schlüssel Ihrer ist, werten Sie das als Erfolg und machen Sie weiter.

## Ersten Schlüssel registrieren {#first-registration}

Bevor Sie beginnen, braucht das Konto ein ausgebbares QOR-Guthaben für die Gebühr. Bei `--gas 600000` beträgt die Mindestgebühr 60000 uqor (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Diese erste Registrierung ist die einzige Transaktion auf der Cosmos-Lane, die klassisch signiert wird. Ab dann ist jede Transaktion auf der Cosmos-Lane hybrid signiert (`qorechaind tx pqc cosign`, oder eine Wallet oder ein SDK, das das für Sie erledigt).

**Sichern Sie den Schlüssel.** Ein mit `gen-key` erzeugter Schlüssel ist zufällig und existiert nur in seiner Datei. Wenn Sie einen Schlüssel wollen, den Sie aus Ihrer Mnemonic wiederherstellen können, verwenden Sie in Schritt 1 `recover-key` statt `gen-key` (siehe [Ableitung und Wiederherstellung](/developer-guide/post-quantum-signing#key-derivation)).

QoreX und die SDKs registrieren für Sie. Rufen Sie in den SDKs `ensurePqcRegistered` (und die Entsprechungen) auf: Es tut nichts, wenn Ihr Schlüssel bereits registriert ist, und hängt den Nachweis an, wenn es registriert. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## Vesting- und andere Konten, die ohne Schlüssel starten {#keyless}

Vesting-Konten und andere Konten, die finanziert wurden, ohne je eine Transaktion zu senden, haben keinen registrierten Schlüssel. **Ihre erste Transaktion muss die Schlüsselregistrierung sein.** Alles andere wird mit `pqc`-Code 8 abgelehnt (oder mit Code 20, wenn es eine Post-Quanten-Signatur trug, die nichts verifizieren kann).

- Die Gebühr muss aus **ausgebbaren** Coins stammen. Coins, die noch durch einen Vesting-Plan gesperrt sind, können keine Gebühren bezahlen. Wenn das gesamte Guthaben gesperrt ist, senden Sie dem Konto zuerst einen kleinen QOR-Betrag und registrieren Sie dann.
- Registrieren Sie, bevor Sie delegieren, Unjail ausführen, Belohnungen einfordern oder abstimmen wollen. Ab v3.3.0 braucht auch `MsgUnjail` einen registrierten Schlüssel: Ein inhaftierter Validator-Operator registriert zuerst und führt dann den Unjail mit einer hybriden Signatur aus.

### Multisig-Konten {#multisig}

Jedes Mitglied des Multisig registriert zuerst **seinen eigenen** Schlüssel von seinem eigenen Konto aus, wie oben. Erst dann kann die Post-Quanten-Mitgliedermenge des Multisig registriert werden. Siehe [Multisig ab Chain v3.2.7](/developer-guide/post-quantum-signing#v327).

## Einen ohne Nachweis registrierten Schlüssel nachweisen (v3.3.0, Testnet) {#prove}

Schlüssel, die ohne Nachweis registriert wurden, funktionieren weiter. Sie zeigen `possession_proven: false`. Sie können einen nachweisen, ohne ihn zu ändern:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Der Befehl verweigert das Signieren, wenn der lokale Schlüssel nicht der registrierte ist.

## Der Schlüssel passt nicht {#mismatch}

Ihr Tool leitet einen Schlüssel ab, der vom registrierten abweicht, und jede hybride Transaktion schlägt fehl (`pqc`-Code 21 oder ein Mismatch-Fehler eines SDK). **Registrieren Sie nicht erneut.** Rotieren Sie vom alten zum neuen Schlüssel. Sie müssen den alten Schlüssel erzeugen können.

| Warum der Schlüssel abweicht | Der alte Schlüssel ist | Weiterer Weg |
| --- | --- | --- |
| Von einem alten Tool registriert, das allein aus der Mnemonic ableitete | die `bridge`-Ableitung | Mit `--old-derivation bridge` rotieren (unten) |
| Aus einer Mnemonic registriert, die mit Großbuchstaben, zusätzlichen Leerzeichen oder Vollbreite-Zeichen eingegeben wurde | aus der Phrase abgeleitet, genau wie eingegeben | Verwenden Sie die SDK-Helfer unten; geben Sie die Phrase so ein, wie sie damals eingegeben wurde |
| Aus einer zufälligen Schlüsseldatei (`gen-key`) registriert | nur in dieser Datei | Signieren Sie mit dieser Datei. Ohne sie lässt sich der Schlüssel nicht wiederherstellen |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Nennen Sie `--old-derivation` immer selbst (`bridge` oder `adapter`).

**Schreibweise der Mnemonic.** Die kanonische Form einer Mnemonic sind ihre Wörter in Kleinbuchstaben, getrennt durch einzelne Leerzeichen. Das `qorechaind` von v3.3.0 wandelt Ihre Eingabe in diese Form um und kann daher keinen Schlüssel wiederherstellen, der aus einer anderen Schreibweise abgeleitet wurde. Die SDKs können das ab `[SDK VERSIONS]`: `detectPqcDerivation` sagt, welche Ableitung den registrierten Schlüssel erzeugt hat (`canonical`, `raw-spelling`, `legacy` oder `unknown`), und `rotatePqcKeyMsgFromRawSpelling` baut die Rotation zum kanonischen Schlüssel.

:::warning Eine Rotation widerruft Ihre delegierten Berechtigungen (v3.3.0)
Wenn ein Konto seinen Post-Quanten-Schlüssel rotiert, werden **jeder von ihm erteilte Authz-Grant und jede Gebührenerlaubnis sowie jeder verknüpfte Schlüssel in derselben Transaktion widerrufen** (Testnet seit v3.3.0). Notieren Sie sie vor der Rotation und richten Sie sie danach neu ein. Rotieren ist nicht dasselbe wie Unbonding: Gestakte Coins bleiben unberührt.
:::

## Ablehnungen und was zu tun ist {#refusals}

| Ablehnung | Was sie bedeutet | Lösung |
| --- | --- | --- |
| `pqc` 8 | Kein registrierter Schlüssel, und die Transaktion hat keine Post-Quanten-Signatur | [Zuerst registrieren](#first-registration) |
| `pqc` 20 | Ein registrierter Schlüssel, aber keine Post-Quanten-Signatur; oder eine Signatur von einem Konto ohne Schlüssel | Mit `cosign` oder einer hybridfähigen Wallet signieren; wenn es keinen Schlüssel gibt, registrieren |
| `pqc` 21 | Die Post-Quanten-Signatur wurde nicht verifiziert | Siehe [Fehlerbehebung Code 21](/developer-guide/post-quantum-signing#code-21); wenn der Schlüssel abweicht, [rotieren](#mismatch) |
| `pqc` 231 | Der Besitznachweis fehlt oder verifiziert nicht. Ein fehlender Besitznachweis wird abgelehnt, bevor er in einen Block gelangt, daher wird keine Gebühr berechnet. Ein ungültiger Nachweis, der in einen Block gelangt, wird mit `pqc`-Code 231 abgelehnt, und die Gebühr wird berechnet. | Verwenden Sie `register-key-v2 ... --pqc-key <name>` mit demselben Schlüssel, auf derselben Chain und vom selben Konto; aktualisieren Sie ein SDK, das keinen Nachweis sendet. Senden Sie dieselbe Transaktion nicht erneut |
| `pqc` 7 oder 234 | Das Konto hat bereits einen Schlüssel | Nichts zu registrieren; wenn der Schlüssel abweicht, [rotieren](#mismatch) |
| `pqc` 232 | Dieses Konto hat diesen Schlüssel früher schon verwendet | Erzeugen Sie einen neuen Schlüssel; ausgemusterte Schlüssel können nicht zurückkehren |
| `abstractaccount` 11 | Ein verknüpfter Browser-Wallet-Schlüssel hat das Falsche signiert: einen veralteten Zähler oder einen bloßen Digest, wo das Netzwerk die lesbare Autorisierung verlangt (Testnet, MetaMask-Schlüssel) | Lesen Sie den aktuellen Zähler des Schlüssels und lassen Sie die Wallet-Builder das Netzwerk fragen (`rest` übergeben), dann signieren Sie erneut |

## Siehe auch

- [Post-Quanten-Signierung](/developer-guide/post-quantum-signing)
- [Transaktionsbefehle](/cli-reference/transaction-commands)
- [SDK-Konten und PQC-Signierung](/sdk/concepts/accounts-pqc)
