---
slug: /developer-guide/recovery-envelope
title: Busta di recupero QoreChain v1
sidebar_label: Busta di recupero v1
---

# Busta di recupero QoreChain, versione 1

Un formato indipendente dal wallet per il recupero sociale resistente al quantum. La chiave di recupero del proprietario viene suddivisa tra i guardiani e ogni quota è sigillata per un guardiano con ML-KEM-1024. Un relay che trasporta le buste vede sempre e solo testo cifrato. Qualsiasi wallet QoreChain che segue questo documento può fare da guardiano per gli utenti di qualsiasi altro wallet che lo segue.

La versione 1 non cambia mai. Ogni modifica riceve nuove etichette e una nuova versione. Le etichette KDF qui sotto sono stringhe di byte fisse della versione 1, mantenute esattamente come scritte per ogni wallet.

## Primitive {#primitives}
- SHAKE-256 (FIPS 202), lunghezza dell'output indicata per ogni uso.
- AES-256-GCM, IV da 12 byte, tag da 16 byte accodato al testo cifrato (layout WebCrypto), senza AAD.
- ML-KEM-1024 (FIPS 203): chiave pubblica 1568 B, testo cifrato 1568 B, segreto condiviso 32 B.
- Condivisione di segreti di Shamir su GF(2^8), polinomio AES 0x11B, byte per byte. Indice della quota x = 1..n (un byte, 1..255); i byte y hanno la stessa lunghezza del segreto. Il coefficiente 0 è il byte del segreto; ricostruzione con Lagrange in x = 0.
- Codifica sul canale: base64 (standard, con padding) per ogni campo di byte.

## Configurazione (dispositivo del proprietario) {#setup}
1. RK = 32 byte casuali (chiave di recupero).
2. Blob: iv = 12 byte casuali; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. Dividere RK in t-di-n (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 16 byte casuali. Per ogni quota i: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. Per ogni guardiano g con chiave pubblica ML-KEM-1024 pk_g, che detiene la quota i:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 byte casuali; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. Cancellare RK e ss.

JSON RecoveryBlob: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. Il proprietario conserva il blob. Il relay conserva le buste e non detiene mai una quota in chiaro.

## Recupero {#recovery}
1. Il dispositivo che recupera genera una coppia di chiavi ML-KEM-1024 di sessione effimera e mostra SAS = sessionFingerprint(sessionPk):
   d = SHAKE-256(sessionPk, 8); n = u32 big-endian di d[0..4]; SAS = "AAA-BBB-CCC" con AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000, ciascuno completato con zeri a 3 cifre.
2. Ogni guardiano verifica il SAS letto dal proprietario fuori banda, apre la propria busta (stesso KDF, etichetta "guardian-envelope") e risigilla la quota per sessionPk:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - iv nuovo; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. Il dispositivo apre ogni SealedShare e scarta qualsiasi quota il cui impegno non corrisponde o il cui indice si ripete. Con almeno il numero soglia di quote valide le combina, poi decifra il blob. Il tag GCM è il controllo finale.
4. I wallet dovrebbero aggiungere un blocco temporale (per esempio 48 ore) e lasciare che il proprietario annulli una richiesta di recupero durante tale periodo.

## Chiavi dei guardiani {#guardian-keys}
La chiave pubblica ML-KEM-1024 di un guardiano proviene dal registro delle chiavi KEM di QoreChain: la chiave che l'account del guardiano ha pubblicato con MsgRegisterKEMKey (query `/qorechain/pqc/v1/kem/{address}`). Una chiave del guardiano scambiata direttamente tra dispositivi funziona allo stesso modo: il formato della busta non dipende da dove proviene la chiave.

## Vettori di test {#test-vectors}
L'incapsulamento ML-KEM è randomizzato (le librerie non accettano alcun messaggio in ingresso), quindi il livello KEM si verifica con un andata e ritorno e i livelli superiori con input fissi.

Input: masterSeed = 0x11 x 64; RK = 0x22 x 32; Shamir t = 2, n = 3, byte dei coefficienti dalla sequenza di byte c_k = (37k + 5) mod 256, k = 0,1,2,... (t-1 per ogni byte del segreto, in ordine); iv del blob = 0x33 x 12; commitSalt = 0x44 x 16; coppia di chiavi del guardiano = ML-KEM-1024.KeyGen(d||z = 0x55 x 64); coppia di chiavi di sessione = KeyGen(0x88 x 64); segreti condivisi dati ss_guardian = 0x66 x 32 e ss_session = 0x99 x 32; iv della busta = 0x77 x 12 (sigilla la quota 1); iv di sessione = 0xaa x 12 (sigilla la quota 2).

- share 1: 27086d56bb9cc12a0f7055bee3c429127758bde6cb2c117a5f80e5ce331479a2
- share 2: 2876bcca0b45ff327886cc01bbf5344288d607b1eb3e4492d87db7e1004e9439
- share 3: 2d5cf3be92fb1c3a55d4bb9d7a133f72ddac9875023077caa5df700d1178cfb9
- commitment[1]: 18a18e05440702dce65dd4e7bce1f145fcccb16aa6db9609c199dea462f4813f
- blob ct||tag: 67d2d7fb643d677919fc8a6104c01c8334b07a9649a178e01bc639e78f9e136c9af9be46e02ac59556bc24e3c6bfaddb918cb898e78fac10aa4315c9a83f0b0b7b880273b7e0d7946c2e419912c0ac1f
- guardian-envelope key from ss_guardian: 8a75a92d40d2a7473ae49cd8650504da8df9f5724ff6b860f967964c4de7ed35
- sealed share 1 (ct||tag): bdc385224935b1db38e579a9d608ac6b53d336db48c4ae63a9c056bf8030ffab2b003d1d9ab939dab3eb9ff7b2da9bc2
- session-reseal key from ss_session: 63ee15c9aebecfa84b91859d52f68c8b7913d2bc51240d71ee0bd4267a64cf63
- session sealed share 2: 1f7dbfe1414a21d845a5681b51c70570a19b3bf0441061a51386ecacd3ab4e0165f8f6a4d803681aacf6687a2d2d4d60
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (verifica la gestione del seed di KeyGen)
- SAS of the session public key: 440-798-035

Un'implementazione conforme dovrebbe anche sigillare con un vero incapsulamento verso queste coppie di chiavi, aprire entrambe le quote, verificarne gli impegni e ricostruire masterSeed.
