---
slug: /developer-guide/recovery-envelope
title: QoreChain Recovery Envelope v1
sidebar_label: Recovery Envelope v1
---

# QoreChain Recovery Envelope, Version 1

Ein wallet-neutrales Format für quantensichere soziale Wiederherstellung. Der Wiederherstellungsschlüssel des Eigentümers wird auf Guardians aufgeteilt, und jeder Anteil wird mit ML-KEM-1024 an einen Guardian versiegelt. Ein Relay, das die Envelopes transportiert, sieht ausschließlich Chiffretext. Jede QoreChain-Wallet, die diesem Dokument folgt, kann für Nutzer jeder anderen Wallet, die ihm folgt, als Guardian auftreten.

Version 1 ändert sich nie. Jede Änderung erhält neue Labels und eine neue Version. Die unten genannten KDF-Labels sind feste Bytefolgen von Version 1 und müssen in jeder Wallet exakt so übernommen werden.

## Primitive {#primitives}
- SHAKE-256 (FIPS 202), Ausgabelänge je nach Verwendung angegeben.
- AES-256-GCM, 12-Byte-IV, 16-Byte-Tag an den Chiffretext angehängt (WebCrypto-Layout), keine AAD.
- ML-KEM-1024 (FIPS 203): öffentlicher Schlüssel 1568 B, Chiffretext 1568 B, gemeinsames Geheimnis 32 B.
- Shamir-Secret-Sharing über GF(2^8), AES-Polynom 0x11B, byteweise. Anteilsindex x = 1..n (ein Byte, 1..255); y-Bytes haben dieselbe Länge wie das Geheimnis. Koeffizient 0 ist das Geheimnisbyte; Rekonstruktion per Lagrange bei x = 0.
- Kodierung auf der Leitung: base64 (Standard, mit Padding) für jedes Bytefeld.

## Einrichtung (Gerät des Eigentümers) {#setup}
1. RK = 32 Zufallsbytes (Wiederherstellungsschlüssel).
2. Blob: iv = 12 Zufallsbytes; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. RK t-aus-n aufteilen (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 16 Zufallsbytes. Für jeden Anteil i: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. Für jeden Guardian g mit ML-KEM-1024-Public-Key pk_g, der Anteil i hält:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 Zufallsbytes; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. RK und ss löschen.

RecoveryBlob-JSON: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. Der Eigentümer speichert den Blob. Das Relay speichert die Envelopes und hält nie einen Anteil im Klartext.

## Wiederherstellung {#recovery}
1. Das wiederherstellende Gerät erzeugt ein ephemeres ML-KEM-1024-Sitzungsschlüsselpaar und zeigt SAS = sessionFingerprint(sessionPk) an:
   d = SHAKE-256(sessionPk, 8); n = Big-Endian-u32 von d[0..4]; SAS = "AAA-BBB-CCC" mit AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000, jeweils auf 3 Stellen mit Nullen aufgefüllt.
2. Jeder Guardian prüft die vom Eigentümer über einen anderen Kanal vorgelesene SAS, öffnet seinen Envelope (gleiche KDF, Label "guardian-envelope") und versiegelt den Anteil neu an sessionPk:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - frischer iv; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. Das Gerät öffnet jeden SealedShare und verwirft jeden Anteil, dessen Commitment nicht passt oder dessen Index sich wiederholt. Mit mindestens der Schwellenzahl gültiger Anteile kombiniert es sie und entschlüsselt dann den Blob. Der GCM-Tag ist die letzte Prüfung.
4. Wallets sollten eine Zeitsperre hinzufügen (zum Beispiel 48 Stunden) und dem Eigentümer erlauben, eine Wiederherstellungsanfrage währenddessen abzubrechen.

## Guardian-Schlüssel {#guardian-keys}
Der öffentliche ML-KEM-1024-Schlüssel eines Guardians stammt aus der KEM-Schlüsselregistry von QoreChain: dem Schlüssel, den das Konto des Guardians mit MsgRegisterKEMKey veröffentlicht hat (Abfrage `/qorechain/pqc/v1/kem/{address}`). Ein direkt zwischen Geräten ausgetauschter Guardian-Schlüssel funktioniert genauso: Das Envelope-Format hängt nicht davon ab, woher der Schlüssel stammt.

## Testvektoren {#test-vectors}
Die ML-KEM-Kapselung ist randomisiert (die Bibliotheken nehmen keine Nachrichteneingabe entgegen), daher wird die KEM-Schicht durch einen Rundlauf geprüft und die darüberliegenden Schichten mit festen Eingaben.

Eingaben: masterSeed = 0x11 x 64; RK = 0x22 x 32; Shamir t = 2, n = 3, Koeffizientenbytes aus der Bytefolge c_k = (37k + 5) mod 256, k = 0,1,2,... (t-1 pro Geheimnisbyte, der Reihe nach entnommen); Blob-iv = 0x33 x 12; commitSalt = 0x44 x 16; Guardian-Schlüsselpaar = ML-KEM-1024.KeyGen(d||z = 0x55 x 64); Sitzungsschlüsselpaar = KeyGen(0x88 x 64); vorgegebene gemeinsame Geheimnisse ss_guardian = 0x66 x 32 und ss_session = 0x99 x 32; Envelope-iv = 0x77 x 12 (versiegelt Anteil 1); Sitzungs-iv = 0xaa x 12 (versiegelt Anteil 2).

- share 1: 27086d56bb9cc12a0f7055bee3c429127758bde6cb2c117a5f80e5ce331479a2
- share 2: 2876bcca0b45ff327886cc01bbf5344288d607b1eb3e4492d87db7e1004e9439
- share 3: 2d5cf3be92fb1c3a55d4bb9d7a133f72ddac9875023077caa5df700d1178cfb9
- commitment[1]: 18a18e05440702dce65dd4e7bce1f145fcccb16aa6db9609c199dea462f4813f
- blob ct||tag: 67d2d7fb643d677919fc8a6104c01c8334b07a9649a178e01bc639e78f9e136c9af9be46e02ac59556bc24e3c6bfaddb918cb898e78fac10aa4315c9a83f0b0b7b880273b7e0d7946c2e419912c0ac1f
- guardian-envelope key from ss_guardian: 8a75a92d40d2a7473ae49cd8650504da8df9f5724ff6b860f967964c4de7ed35
- sealed share 1 (ct||tag): bdc385224935b1db38e579a9d608ac6b53d336db48c4ae63a9c056bf8030ffab2b003d1d9ab939dab3eb9ff7b2da9bc2
- session-reseal key from ss_session: 63ee15c9aebecfa84b91859d52f68c8b7913d2bc51240d71ee0bd4267a64cf63
- session sealed share 2: 1f7dbfe1414a21d845a5681b51c70570a19b3bf0441061a51386ecacd3ab4e0165f8f6a4d803681aacf6687a2d2d4d60
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (prüft die Behandlung des KeyGen-Seeds)
- SAS of the session public key: 440-798-035

Eine konforme Implementierung sollte außerdem mit echter Kapselung an diese Schlüsselpaare versiegeln, beide Anteile öffnen, ihre Commitments prüfen und masterSeed rekonstruieren.
