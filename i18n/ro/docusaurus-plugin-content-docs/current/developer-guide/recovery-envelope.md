---
slug: /developer-guide/recovery-envelope
title: Plicul de recuperare QoreChain v1
sidebar_label: Plic de recuperare v1
---

# Plicul de recuperare QoreChain, versiunea 1

Un format neutru față de portofel pentru recuperarea socială rezistentă la atacurile cuantice. Cheia de recuperare a proprietarului este împărțită între gardieni, iar fiecare fragment este sigilat pentru un gardian cu ML-KEM-1024. Un releu care transportă plicurile vede doar text cifrat. Orice portofel QoreChain care urmează acest document poate fi gardian pentru utilizatorii oricărui alt portofel care îl urmează.

Versiunea 1 nu se schimbă niciodată. Orice modificare primește etichete noi și o versiune nouă. Etichetele KDF de mai jos sunt șiruri de octeți fixe ale versiunii 1 și se păstrează exact așa cum sunt scrise, în orice portofel.

## Primitive {#primitives}
- SHAKE-256 (FIPS 202), lungimea ieșirii este indicată la fiecare utilizare.
- AES-256-GCM, IV de 12 octeți, tag de 16 octeți atașat la textul cifrat (structura WebCrypto), fără AAD.
- ML-KEM-1024 (FIPS 203): cheie publică 1568 B, text cifrat 1568 B, secret partajat 32 B.
- Partajarea secretelor Shamir peste GF(2^8), polinomul AES 0x11B, octet cu octet. Indicele fragmentului x = 1..n (un octet, 1..255); octeții y au aceeași lungime ca secretul. Coeficientul 0 este octetul secretului; reconstrucția se face prin interpolare Lagrange la x = 0.
- Codificare în rețea: base64 (standard, cu padding) pentru fiecare câmp de octeți.

## Configurare (dispozitivul proprietarului) {#setup}
1. RK = 32 de octeți aleatori (cheia de recuperare).
2. Blob: iv = 12 octeți aleatori; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. Se împarte RK în schema t-din-n (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 16 octeți aleatori. Pentru fiecare fragment i: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. Pentru fiecare gardian g cu cheia publică ML-KEM-1024 pk_g, care deține fragmentul i:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 octeți aleatori; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. Se șterg RK și ss.

JSON RecoveryBlob: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. Proprietarul păstrează blob-ul. Releul păstrează plicurile și nu deține niciodată un fragment în clar.

## Recuperare {#recovery}
1. Dispozitivul care recuperează generează o pereche de chei ML-KEM-1024 efemeră pentru sesiune și afișează SAS = sessionFingerprint(sessionPk):
   d = SHAKE-256(sessionPk, 8); n = u32 big-endian din d[0..4]; SAS = "AAA-BBB-CCC" cu AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000, fiecare completat cu zerouri la 3 cifre.
2. Fiecare gardian verifică SAS-ul citit de proprietar pe un canal separat, își deschide plicul (același KDF, eticheta "guardian-envelope") și resigilează fragmentul pentru sessionPk:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - iv nou; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. Dispozitivul deschide fiecare SealedShare și elimină orice fragment al cărui commitment nu se potrivește sau al cărui indice se repetă. Cu cel puțin numărul-prag de fragmente valide, le combină, apoi decriptează blob-ul. Tag-ul GCM este verificarea finală.
4. Portofelele ar trebui să adauge o blocare în timp (de exemplu 48 de ore) și să permită proprietarului să anuleze o cerere de recuperare în acest interval.

## Cheile gardienilor {#guardian-keys}
Cheia publică ML-KEM-1024 a unui gardian provine din registrul de chei KEM QoreChain: cheia pe care contul gardianului a publicat-o cu MsgRegisterKEMKey (interogare `/qorechain/pqc/v1/kem/{address}`). O cheie de gardian schimbată direct între dispozitive funcționează la fel: formatul plicului nu depinde de proveniența cheii.

## Vectori de test {#test-vectors}
Încapsularea ML-KEM este randomizată (bibliotecile nu primesc niciun mesaj ca intrare), așa că stratul KEM se verifică printr-un tur complet (round trip), iar straturile de deasupra lui cu intrări fixe.

Inputs: masterSeed = 0x11 x 64; RK = 0x22 x 32; Shamir t = 2, n = 3, coefficient bytes from the byte sequence c_k = (37k + 5) mod 256, k = 0,1,2,... (taken t-1 per secret byte, in order); blob iv = 0x33 x 12; commitSalt = 0x44 x 16; guardian keypair = ML-KEM-1024.KeyGen(d||z = 0x55 x 64); session keypair = KeyGen(0x88 x 64); given shared secrets ss_guardian = 0x66 x 32 and ss_session = 0x99 x 32; envelope iv = 0x77 x 12 (sealing share 1); session iv = 0xaa x 12 (sealing share 2).

- share 1: 27086d56bb9cc12a0f7055bee3c429127758bde6cb2c117a5f80e5ce331479a2
- share 2: 2876bcca0b45ff327886cc01bbf5344288d607b1eb3e4492d87db7e1004e9439
- share 3: 2d5cf3be92fb1c3a55d4bb9d7a133f72ddac9875023077caa5df700d1178cfb9
- commitment[1]: 18a18e05440702dce65dd4e7bce1f145fcccb16aa6db9609c199dea462f4813f
- blob ct||tag: 67d2d7fb643d677919fc8a6104c01c8334b07a9649a178e01bc639e78f9e136c9af9be46e02ac59556bc24e3c6bfaddb918cb898e78fac10aa4315c9a83f0b0b7b880273b7e0d7946c2e419912c0ac1f
- guardian-envelope key from ss_guardian: 8a75a92d40d2a7473ae49cd8650504da8df9f5724ff6b860f967964c4de7ed35
- sealed share 1 (ct||tag): bdc385224935b1db38e579a9d608ac6b53d336db48c4ae63a9c056bf8030ffab2b003d1d9ab939dab3eb9ff7b2da9bc2
- session-reseal key from ss_session: 63ee15c9aebecfa84b91859d52f68c8b7913d2bc51240d71ee0bd4267a64cf63
- session sealed share 2: 1f7dbfe1414a21d845a5681b51c70570a19b3bf0441061a51386ecacd3ab4e0165f8f6a4d803681aacf6687a2d2d4d60
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (verifică tratarea seed-ului KeyGen)
- SAS of the session public key: 440-798-035

O implementare conformă ar trebui să sigileze și cu încapsulare reală către aceste perechi de chei, să deschidă ambele fragmente, să verifice commitment-urile lor și să reconstruiască masterSeed.
