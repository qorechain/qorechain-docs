---
slug: /developer-guide/kem-keys
title: ML-KEM-Schlüsselregister
sidebar_label: ML-KEM-Schlüsselregister
---

# ML-KEM-Schlüsselregister {#kem-registry}

Das ML-KEM-Schlüsselregister lässt ein Konto einen **öffentlichen Verschlüsselungsschlüssel** on-chain veröffentlichen. Jeder kann ihn lesen und Daten an das Konto verschlüsseln. Nur der Inhaber des passenden geheimen Schlüssels kann diese Daten lesen.

Die Chain speichert nur den öffentlichen Schlüssel. Der geheime Schlüssel bleibt bei Ihnen.

## Wofür es gedacht ist {#purpose}

* Andere können Daten an Ihr Konto verschlüsseln, ohne zuerst über einen Nebenkanal nach einem Schlüssel zu fragen.
* Apps, die auf dem Paket [QoreSeal](#qoreseal) aufbauen, nutzen es, um mit ML-KEM-1024 an ein Konto zu verschlüsseln.
* Der Schlüssel ist **kein** Signaturschlüssel. Ihr Konto signiert weiter mit seinem ML-DSA-87-Schlüssel (siehe [Post-Quanten-Signierung](/developer-guide/post-quantum-signing)).

## Wo es live ist {#liveness}

| Teil | Mainnet (`qorechain-vladi`) | Testnet (`qorechain-diana`) |
| --- | --- | --- |
| Einen Schlüssel pro Konto registrieren, ersetzen, entfernen (`pqc-kem-registry`) | Live. Die Funktion war beim Lesen am 21. Dez. 2026 bereits aktiviert, vor dem Upgrade auf v3.3.0. | Live |
| Multisig-Konten, die einen Schlüssel halten (`pqc-multisig-kem-key`) | Live mit dem Upgrade auf v3.3.0 (beim Lesen am 21. Dez. 2026 im Mainnet nicht aktiviert) | Live |

Prüfen Sie beides selbst:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

Suchen Sie `pqc-kem-registry` und `pqc-multisig-kem-key` mit `"enabled":true`.

## So funktioniert es {#how}

Jedes Konto hat höchstens einen veröffentlichten Schlüssel. Drei Aktionen:

| Aktion | Nachricht | Wirkung |
| --- | --- | --- |
| Veröffentlichen | `MsgRegisterKEMKey` | Speichert den Schlüssel. |
| Ersetzen | erneut `MsgRegisterKEMKey` | Ersetzt den veröffentlichten Schlüssel. Die Antwort hat `replaced: true`. |
| Zurückziehen | `MsgRemoveKEMKey` | Entfernt den Schlüssel, sodass neue Absender ihn nicht finden. |

Das Zurückziehen macht Daten, die bereits an den Schlüssel verschlüsselt wurden, für Sie nicht unlesbar. Wer den geheimen Schlüssel hält, kann sie weiterhin lesen.

Beide Nachrichten brauchen die **hybride Signatur** des Kontos (klassisch secp256k1 plus ML-DSA-87). Das Konto muss bereits einen registrierten Post-Quanten-Signaturschlüssel halten (siehe [Schlüsselregistrierung](/developer-guide/key-registration)). Ein Konto ohne Schlüssel kann keinen KEM-Schlüssel veröffentlichen.

## Nachrichtenfelder {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `sender` | string | Die Kontoadresse (bech32). |
| `algorithm_id` | uint32 | Der Algorithmus zur Schlüsselkapselung. ML-KEM-1024 ist `2`. |
| `public_key` | bytes | Der Kapselungsschlüssel genau so, wie FIPS 203 ihn kodiert. 1,568 Bytes für ML-KEM-1024. |

Die Antwort hat ein Feld, `replaced` (bool): ob ein früherer Schlüssel ersetzt wurde.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `sender` | string | Die Kontoadresse (bech32). |

## Schlüsselgröße und Prüfungen {#validation}

Ein öffentlicher ML-KEM-1024-Schlüssel hat **1,568 Bytes**. Die Chain lehnt einen Schlüssel falscher Größe, einen leeren Schlüssel und schwache Schlüssel ab. Auch die ID eines Signaturalgorithmus wird abgelehnt: Signaturschlüssel laufen über `register-key-v2`.

## Die CLI verwenden {#cli}

Die folgenden Befehle stammen aus `qorechaind tx pqc --help` und der Hilfe jedes Befehls. Die Abläufe zum Registrieren und Entfernen wurden bis zur unsignierten Transaktion geprüft (siehe [Was getestet wurde](#tested)).

1. Erzeugen Sie ein Schlüsselpaar. Der geheime Schlüssel wird nach `<home>/pqc/<name>.mlkem1024` geschrieben (Modus 0600) und der öffentliche Schlüssel daneben als `<name>.mlkem1024.pub`. Der Befehl gibt den öffentlichen Schlüssel als Hex aus und weigert sich, einen vorhandenen Schlüssel zu überschreiben.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   Sichern Sie den geheimen Schlüssel. Ihn zu verlieren bedeutet, den Zugriff auf alles zu verlieren, was an den veröffentlichten Schlüssel verschlüsselt wurde.

2. Erstellen Sie die Registrierung als unsignierte Transaktion, fügen Sie dann mit `cosign` die hybride Signatur hinzu und senden Sie sie. `--pqc-key` ist der Name Ihres ML-DSA-87-Schlüssels, erstellt mit `tx pqc gen-key`.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key` akzeptiert den öffentlichen Schlüssel auch als Hex-Argument statt `--kem-key`. Das Flag `--algorithm` hat den Standardwert `mlkem1024`.

3. Lesen Sie ihn zurück (jede Adresse, keine Signatur nötig):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. Um den Schlüssel zu ersetzen, erzeugen Sie ein neues Paar unter einem neuen Namen und führen Schritt 2 erneut aus.

5. Um ihn zurückzuziehen:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

Das Senden einer einfachen (nur klassisch) signierten Transaktion funktioniert nicht: Beide Nachrichten brauchen die hybride Signatur, und sie gehören nicht zu der Menge nur für die Registrierung, die ein Konto ohne Schlüssel senden darf.

## Einen Schlüssel lesen (Abfrage) {#query}

Dieselbe Antwort gibt es auf vier Wegen. Die Adresse ist bech32 (`qor1...`) oder `0x`-Hex.

| Schnittstelle | Anfrage |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (EVM-Endpunkt) | `qor_getKEMKey` mit der Adresse als einzigem Parameter |

REST im Testnet, für eine Adresse, die nichts veröffentlicht hat:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

Existiert ein Schlüssel, lautet die Antwort `found: true` mit einem Objekt `key` mit `address`, `algorithm_id`, `algorithm_name`, `public_key` (base64 in REST) und `registered_height` (die Höhe der Registrierung, die den aktuellen Schlüssel veröffentlicht hat; eine Ersetzung setzt sie zurück). Eine fehlerhafte Adresse gibt HTTP 400 zurück.

Die JSON-RPC-Methode antwortet am EVM-Endpunkt mit dem Schlüssel als `0x`-Hex:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## Multisig-Konten {#multisig}

Auch ein Post-Quanten-Multisig-Konto kann einen KEM-Schlüssel halten. Die Protokollfunktion ist `pqc-multisig-kem-key`. Es werden dieselben beiden Nachrichten verwendet, signiert mit der eigenen k-aus-n-Signatur des Multisigs: mindestens k Mitglieder auf der klassischen Ebene und mindestens k auf der Post-Quanten-Ebene, dieselben Mitglieder auf beiden. Ein einzelnes Mitglied kann den Schlüssel nicht veröffentlichen, ersetzen oder zurückziehen. Der Multisig muss zuerst seine Post-Quanten-Mitgliedermenge mit `tx pqc multisig-register` registriert haben.

Die CLI-Schritte sind der Multisig-Ablauf von `qorechaind tx pqc`:

1. Erstellen Sie die Nachricht aus dem Multisig: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. Jedes Post-Quanten-Mitglied führt `multisig-sign` aus, und die Signaturen werden mit `multisig-combine` zusammengeführt.
3. Die klassischen Mitglieder führen jeweils `multisig-classical-sign` aus, und `multisig-assemble` sendet das Ergebnis.

Diese Befehle gibt es in der CLI-Hilfe. Diese Abfolge für eine KEM-Nachricht wurde im Testnet **nicht ausgeführt** (siehe [Was getestet wurde](#tested)).

Vertrauensmodell: Die Chain zeichnet auf, welchen Schlüssel der Schwellenwert veröffentlicht hat. Sie kann die Entschlüsselung nicht aufteilen. ML-KEM hat einen geheimen Schlüssel, und wer ihn hält, liest alles, was an den Multisig verschlüsselt wurde. Die Mitglieder entscheiden, wie dieses Geheimnis gehalten wird (ein Verwahrer, Anteile oder ein Schwellenwertdienst). Absender sollten Daten, die an einen Multisig verschlüsselt sind, als lesbar für jeden betrachten, der dieses Geheimnis hält. Ändert sich die Verwahrung, veröffentlicht der Schwellenwert einen neuen Schlüssel. Daten, die an den alten Schlüssel verschlüsselt wurden, bleiben für dessen Inhaber lesbar.

## Gas und Gebühren {#gas}

Beide Nachrichten sind gewöhnliche Transaktionen. Das Standard-Gaslimit der CLI ist 200,000, und Gebühren folgen den normalen Gaspreisregeln (siehe [Chain-Parameter](/appendix/chain-parameters)). Im Testnet am 21. Dez. 2026 mit hybrider Signatur verbrauchtes Gas: Registrieren 247,040, Ersetzen 253,670, Entfernen 168,208 (diese enthalten die Signaturprüfung). Verwenden Sie `--gas auto` oder `--dry-run`, um es für Ihr Konto zu schätzen.

## Fehler {#errors}

Codespace `pqc`. Dies sind die Codes, die eine KEM-Nachricht zurückgeben kann, aus den Fehlerregistrierungen des Moduls. Die Codes 252 und 253 wurden im Testnet als Ablehnungen bei der Simulation gesehen (siehe [Was getestet wurde](#tested)); die anderen wurden nicht ausgelöst.

| Code | Meldung | Wann |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | Die Funktion `pqc-kem-registry` ist aus. |
| 251 | invalid KEM public key | Falsche Größe, leer oder ein schwacher Schlüssel. |
| 252 | no KEM key published for this account | `MsgRemoveKEMKey`, obwohl nichts veröffentlicht ist. |
| 253 | this KEM key is already published for this account | Denselben Schlüssel erneut veröffentlichen. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | Der Absender hat keinen Signaturschlüssel (oder ist ein Multisig vor `pqc-multisig-kem-key`). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | Die KEM-Nachricht eines Multisigs ist nicht von k Mitgliedern auf beiden Ebenen signiert. |

Eine Nachricht wird auch innerhalb eines authz-Grants abgelehnt: Nur das Konto selbst pflegt seinen Schlüssel.

## Aus TypeScript {#sdk}

Mit `@qorechain/sdk` 0.16.1 (der Schlüssel des Kontos muss bereits registriert sein, zum Beispiel mit `ensurePqcRegistered`):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` verwendet standardmäßig ML-KEM-1024 und prüft den Schlüssel vor dem Senden. Die anderen SDK-Sprachen haben dieselben Nachrichten und einen Lesehelfer (Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). Verwenden Sie für einen Multisig dieselbe Nachricht mit `sender` auf das Multisig-Konto gesetzt, signiert über den hybriden Pfad mit mehreren Signierenden.

## Für dApps: einen Schlüssel finden und daran verschlüsseln {#dapps}

1. Lesen Sie den Schlüssel des Empfängers mit der REST-Route oder `qor_getKEMKey`. Ist `found` falsch, hat der Empfänger keinen veröffentlicht.
2. Dekodieren Sie `public_key` (base64 in REST, `0x`-Hex in JSON-RPC) zu Bytes. Prüfen Sie, dass die Länge 1,568 beträgt.
3. Kapseln Sie dagegen, und verwenden Sie dann das 32-Byte-Shared-Secret als Schlüssel Ihrer symmetrischen Chiffre. Senden Sie den Chiffretext (1,568 Bytes) mit Ihrer Nachricht.
4. Der Empfänger dekapselt mit dem geheimen Schlüssel und erhält dasselbe Shared Secret.

Ein lokales Beispiel mit `@qorechain/pqc` 0.2.5, ausgeführt am 21. Dez. 2026:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

Das Shared Secret ist ein Schlüssel, keine Nachricht. Senden Sie es nicht, und leiten Sie daraus mit einer geeigneten Schlüsselableitung einen Chiffreschlüssel ab.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal` (Version 0.2.1 auf npm bei der Prüfung) erledigt das für Sie: ML-KEM-1024 mit einem hybriden X25519-Modus, Umschläge für mehrere Empfänger und Helfer zum Lesen des Registers (`@qorechain/qoreseal/network`). Ein lokaler Durchlauf aus Versiegeln und Öffnen, ausgeführt am 21. Dez. 2026:

```js
import { generateSealKeys, open, recipientOf, seal } from "@qorechain/qoreseal";

const keys = generateSealKeys();
const envelope = seal({
  chainId: "qorechain-diana",
  purpose: "chat",
  recipients: [recipientOf(keys)],
  plaintext: new TextEncoder().encode("hello"),
});
const out = open({ chainId: "qorechain-diana", purpose: "chat", envelope, keys });
// new TextDecoder().decode(out) === "hello"
```

Nur die Nutzlast ist vertraulich. Adressen, Beträge, Zeitpunkte und Größen bleiben öffentlich. Das Paket gibt an, dass seine Konstruktion vor 1.0 noch auf eine externe Prüfung wartet. Lesen Sie seine README, bevor Sie sich darauf verlassen.

## QoreX 1.2.9: ML-KEM-Schlüsselfenster {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9 (iOS- und Android-App), 0.4.9 (Chrome- und Firefox-Erweiterung) und 1.8.6 (Safari) können einen ML-KEM-1024-Schlüssel für Ihr Konto veröffentlichen, ersetzen und zurückziehen. Das ML-KEM-Schlüsselregister ist seit v3.2.5 im Mainnet live; Multisig-Konten können ab v3.3.0 einen KEM-Schlüssel halten. Siehe auch [Neu in QoreX 1.2.9](/qorex/whats-new-129).

Der Schlüssel ist ein öffentlicher Verschlüsselungsschlüssel. Andere nutzen ihn, um dem Konto Daten zu senden, die nur sein Inhaber öffnen kann. Er signiert nichts und kann keine Gelder bewegen.

### Wie QoreX den Schlüssel erzeugt {#qorex-derivation}

QoreX erzeugt den Schlüssel aus Ihrer Wiederherstellungsphrase, sodass nirgends etwas Geheimes gespeichert wird und es keine separate Sicherung gibt. Dies ist die Regel, die QoreX verwendet:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` sind die Adressbytes des Kontos (die bech32-dekodierten Bytes der Adresse `qor1`, nicht der Text).
* Der BIP-39-Seed ist der Standard-Seed der Wiederherstellungsphrase (Phrase in kanonischer Form: NFKD, einzelne Leerzeichen, Kleinbuchstaben), mit leerer Passphrase.
* `generation` ist 0 für den ersten Schlüssel und steigt bei jedem Ersetzen um eins. Sie wird nicht on-chain gespeichert. Ein Leser berechnet die Generationen 0 bis 63 neu und behält die, die dem veröffentlichten Schlüssel entspricht.
* Die Stufe ist ML-KEM-1024 (Algorithmus-ID `2`), öffentlicher Schlüssel 1,568 Bytes.

**Testvektor.** Die öffentliche BIP-39-Testphrase (das Wort `abandon` 23-mal, dann `art`, leere Passphrase) mit ihrem ersten nativen Konto `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (Coin-Typ 118, Pfad `m/44'/118'/0'/0/0`) ergibt:

| Generation | Erste 16 Bytes von `seed64` | Erste 16 Bytes des öffentlichen Schlüssels | SHA-256 des öffentlichen Schlüssels mit 1,568 Bytes |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

Verwenden Sie diese Phrase nie für ein echtes Konto. Reproduziert am 21. Dezember 2026 mit `@noble/hashes`, `@scure/bip39` und `@noble/post-quantum` (`ml_kem1024.keygen(seed64)`):

```js
import { shake256 } from "@noble/hashes/sha3.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToSeedSync } from "@scure/bip39";
import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { bech32 } from "@scure/base";

const phrase = Array(23).fill("abandon").concat(["art"]).join(" ");
const addr = bech32.fromWords(bech32.decode("qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza").words);
const bip39Seed = mnemonicToSeedSync(phrase, "");

for (const generation of [0, 1]) {
  const gen = new Uint8Array(4);
  new DataView(gen.buffer).setUint32(0, generation, false); // big-endian
  const input = Buffer.concat([
    Buffer.from("qorechain-kem-v1"), Buffer.from([addr.length]), Buffer.from(addr), gen, Buffer.from(bip39Seed),
  ]);
  const seed64 = shake256(input, { dkLen: 64 });
  const { publicKey } = ml_kem1024.keygen(seed64);
  console.log(generation, Buffer.from(sha256(publicKey)).toString("hex"));
}
```

Dies ist die QoreX-Regel. Andere Werkzeuge leiten Schlüssel heute möglicherweise anders ab, daher ist ein mit einem anderen Werkzeug erzeugter Schlüssel nicht derselbe Schlüssel. Wenn Sie denselben Schlüssel außerhalb von QoreX brauchen, nutzen Sie den Wiederherstellungsablauf von QoreX (stellen Sie dieselbe Wiederherstellungsphrase in QoreX wieder her) oder befolgen Sie die obige Regel genau.

### Veröffentlichen, ersetzen, zurückziehen {#qorex-flow}

Öffnen Sie in der Erweiterung **Encryption key (ML-KEM)** auf dem Startbildschirm. Öffnen Sie in der App den Bildschirm **Security**; der Schlüsselabschnitt erscheint, wenn der Post-Quanten-Schlüssel des Kontos registriert ist. Der Bildschirm erklärt den Schlüssel und liest das Netzwerk.

1. **Veröffentlichen.** Ohne Schlüssel sagt der Bildschirm „No encryption key is published for this account." Tippen Sie auf **Publish key**. Die Schaltfläche wird zu **Tap again to confirm**. Der zweite Tipp signiert und sendet. Die App fragt außerdem nach Face ID oder Ihrem Fingerabdruck.

   ![Der Bildschirm der Erweiterung ohne veröffentlichten Schlüssel](/img/qorex/qorex-kem-1-no-key.png)

   ![Derselbe Bildschirm nach dem ersten Tipp, mit Tap again to confirm](/img/qorex/qorex-kem-2-confirm.png)

2. **Fertig.** Der Bildschirm sagt „Published. Network fee: X." Danach sagt er, dass der Schlüssel veröffentlicht ist, mit der Blockhöhe, und bietet **Replace key** und **Withdraw key** an. Im Testnet gemessen, kostet das Veröffentlichen etwa 0.048 QOR.

   ![Der Bildschirm der Erweiterung nach dem Veröffentlichen](/img/qorex/qorex-kem-3-published.png)

3. **Ersetzen.** Veröffentlicht den nächsten Schlüssel (nächste Generation). Dieselben zwei Tipps.

4. **Zurückziehen.** Entfernt den Schlüssel aus dem Register. QoreX sagt „Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase."

   ![Der Bildschirm der Erweiterung nach dem Zurückziehen](/img/qorex/qorex-kem-4-withdrawn.png)

Die Screenshots stammen aus der Erweiterung im Testnet (das orangefarbene Banner kennzeichnet Test-Token).

Hält das Konto einen ML-KEM-Schlüssel, der nicht aus dieser Wiederherstellungsphrase erzeugt wurde, sagt die Erweiterung: „This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."

Rotieren Sie Ihren Post-Quanten-Signaturschlüssel, während noch ein ML-KEM-Schlüssel veröffentlicht ist, sagt QoreX: „Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."

### Fehler {#qorex-errors}

Fehler erscheinen unter dem Text, und es wird nichts gesendet. Die Fälle sind: kein QOR für die Gebühr („This account has no QOR on this network yet, so it cannot pay the network fee."), das Netzwerk ist nicht erreichbar, oder das Netzwerk lehnt die Nachricht ab (in einfachen Worten angezeigt).

### Grenzen in QoreX 1.2.9 {#qorex-limits}

* Ledger- und Multisig-Konten haben in 1.2.9 keinen ML-KEM-Bildschirm.
* Das Zurückziehen macht Daten, die bereits an den alten Schlüssel gesendet wurden, nicht unlesbar: Ihre Wiederherstellungsphrase kann sie weiterhin öffnen.

## Grenzen {#limits}

* Ein Schlüssel pro Konto. Eine neue Registrierung ersetzt die alte.
* Die Chain speichert nur den öffentlichen Schlüssel. Sie kann einen verlorenen geheimen Schlüssel nicht wiederherstellen.
* Das Zurückziehen eines Schlüssels schützt keine Daten, die bereits daran verschlüsselt wurden.
* Ein Schlüssel ist kein Beweis, dass sein Inhaber entschlüsseln kann: Ein Konto, das einen Schlüssel veröffentlicht, den es nicht nutzen kann, hindert nur sich selbst am Empfangen.
* Die Verschlüsselung schützt nur die Nutzlast. Wer mit wem spricht, wann und wie viel, bleibt on-chain sichtbar.

## Was getestet wurde {#tested}

Am 21. Dez. 2026, im Testnet `qorechain-diana`, von einem finanzierten Testkonto:

* Schlüsselpaar-Erzeugung mit `gen-kem-key` (öffentlicher Schlüssel 1,568 Bytes; ein zweiter Lauf mit demselben Namen weigert sich zu überschreiben). Die unsignierten Transaktionen `register-kem-key` und `remove-kem-key` mit `--generate-only` erstellt.
* Mit dem TypeScript-SDK signiert (hybrid): Registrieren bei Höhe 12,210,268 (tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), die Abfrage gab den Schlüssel zurück, Ersetzen mit einem zweiten Schlüssel bei Höhe 12,210,270 (tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), die Abfrage gab den zweiten Schlüssel zurück, Entfernen bei Höhe 12,210,273 (tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* Denselben Schlüssel erneut zu veröffentlichen und mit nichts Veröffentlichtem zu entfernen wurden mit den Meldungen der Codes 253 und 252 abgelehnt.
* Lesezugriffe über REST, CLI und `qor_getKEMKey`; Lesen der Protokollfunktionen in beiden Netzwerken; die lokalen Beispiele mit `@qorechain/pqc` und `@qorechain/qoreseal`.

Nicht getestet: der CLI-Broadcast-Pfad mit `cosign` für diese Nachrichten, der Multisig-Ablauf und die Fehlercodes 250, 251, 254 und 360.
