---
slug: /developer-guide/recovery-envelope
title: QoreChain Recovery Envelope v1
sidebar_label: Recovery Envelope v1
---

# QoreChain recovery envelope, version 1

A wallet-neutral format for quantum-safe social recovery. The owner's recovery key is split among guardians, and each share is sealed to a guardian with ML-KEM-1024. A relay that carries the envelopes only ever sees ciphertext. Any QoreChain wallet that follows this document can act as a guardian for users of any other wallet that follows it.

Version 1 never changes. Any change gets new labels and a new version. The KDF labels below are fixed byte strings of version 1, kept exactly as written for every wallet.

## Primitives {#primitives}
- SHAKE-256 (FIPS 202), output length given per use.
- AES-256-GCM, 12-byte IV, 16-byte tag appended to the ciphertext (WebCrypto layout), no AAD.
- ML-KEM-1024 (FIPS 203): public key 1568 B, ciphertext 1568 B, shared secret 32 B.
- Shamir secret sharing over GF(2^8), AES polynomial 0x11B, byte-wise. Share index x = 1..n (one byte, 1..255); y-bytes same length as the secret. Coefficient 0 is the secret byte; reconstruction by Lagrange at x = 0.
- Encoding on the wire: base64 (standard, with padding) for every byte field.

## Setup (owner device) {#setup}
1. RK = 32 random bytes (recovery key).
2. Blob: iv = 12 random bytes; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. Split RK t-of-n (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 16 random bytes. For each share i: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. For each guardian g with ML-KEM-1024 public key pk_g, holding share i:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 random bytes; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. Wipe RK and ss.

RecoveryBlob JSON: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. The owner stores the blob. The relay stores the envelopes and never holds a share in the clear.

## Recovery {#recovery}
1. The recovering device makes an ephemeral ML-KEM-1024 session keypair and shows SAS = sessionFingerprint(sessionPk):
   d = SHAKE-256(sessionPk, 8); n = big-endian u32 of d[0..4]; SAS = "AAA-BBB-CCC" with AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000, each zero-padded to 3 digits.
2. Each guardian checks the SAS read out by the owner out of band, opens their envelope (same KDF, label "guardian-envelope"), and re-seals the share to sessionPk:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - fresh iv; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. The device opens each SealedShare and drops any share whose commitment does not match or whose index repeats. With at least the threshold number of valid shares it combines, then decrypts the blob. The GCM tag is the final check.
4. Wallets should add a time-lock (for example 48 hours) and let the owner cancel a recovery request during it.

## Guardian keys {#guardian-keys}
A guardian's ML-KEM-1024 public key comes from the QoreChain KEM key registry: the key the guardian's account has published with MsgRegisterKEMKey (query `/qorechain/pqc/v1/kem/{address}`). A guardian key exchanged directly between devices works the same way: the envelope format does not depend on where the key comes from.

## Test vectors {#test-vectors}
ML-KEM encapsulation is randomized (the libraries take no message input), so the KEM layer is checked by a round trip and the layers above it by fixed inputs.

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
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (checks the KeyGen seed handling)
- SAS of the session public key: 440-798-035

A conforming implementation should also seal with real encapsulation to these keypairs, open both shares, verify their commitments and reconstruct masterSeed.
