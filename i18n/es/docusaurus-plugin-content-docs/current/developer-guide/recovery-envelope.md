---
slug: /developer-guide/recovery-envelope
title: QoreChain Recovery Envelope v1
sidebar_label: Recovery Envelope v1
---

# QoreChain Recovery Envelope, versión 1

Un formato neutral respecto a la wallet para la recuperación social resistente a la computación cuántica. La clave de recuperación del propietario se reparte entre guardianes, y cada fragmento se sella para un guardián con ML-KEM-1024. Un relay que transporta los envelopes solo ve texto cifrado. Cualquier wallet de QoreChain que siga este documento puede actuar como guardián para los usuarios de cualquier otra wallet que lo siga.

La versión 1 nunca cambia. Cualquier cambio recibe etiquetas nuevas y una versión nueva. Las etiquetas KDF de abajo son cadenas de bytes fijas de la versión 1 y se conservan exactamente como están en todas las wallets.

## Primitivas {#primitives}
- SHAKE-256 (FIPS 202), longitud de salida indicada en cada uso.
- AES-256-GCM, IV de 12 bytes, etiqueta de 16 bytes añadida al texto cifrado (disposición WebCrypto), sin AAD.
- ML-KEM-1024 (FIPS 203): clave pública 1568 B, texto cifrado 1568 B, secreto compartido 32 B.
- Compartición de secretos de Shamir sobre GF(2^8), polinomio AES 0x11B, byte a byte. Índice de fragmento x = 1..n (un byte, 1..255); los bytes y tienen la misma longitud que el secreto. El coeficiente 0 es el byte del secreto; reconstrucción por Lagrange en x = 0.
- Codificación en la red: base64 (estándar, con relleno) para cada campo de bytes.

## Configuración (dispositivo del propietario) {#setup}
1. RK = 32 bytes aleatorios (clave de recuperación).
2. Blob: iv = 12 bytes aleatorios; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. Dividir RK en t de n (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 16 bytes aleatorios. Para cada fragmento i: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. Para cada guardián g con clave pública ML-KEM-1024 pk_g, que posee el fragmento i:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 bytes aleatorios; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. Borrar RK y ss.

JSON de RecoveryBlob: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. El propietario guarda el blob. El relay guarda los envelopes y nunca tiene un fragmento en claro.

## Recuperación {#recovery}
1. El dispositivo que se recupera genera un par de claves de sesión ML-KEM-1024 efímero y muestra SAS = sessionFingerprint(sessionPk):
   d = SHAKE-256(sessionPk, 8); n = u32 big-endian de d[0..4]; SAS = "AAA-BBB-CCC" con AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000, cada uno rellenado con ceros a 3 dígitos.
2. Cada guardián comprueba el SAS que el propietario lee por otro canal, abre su envelope (misma KDF, etiqueta "guardian-envelope") y vuelve a sellar el fragmento para sessionPk:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - iv nuevo; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. El dispositivo abre cada SealedShare y descarta cualquier fragmento cuyo compromiso no coincida o cuyo índice se repita. Con al menos el número umbral de fragmentos válidos los combina y luego descifra el blob. La etiqueta GCM es la comprobación final.
4. Las wallets deberían añadir un bloqueo temporal (por ejemplo 48 horas) y permitir que el propietario cancele una solicitud de recuperación durante ese tiempo.

## Claves de guardián {#guardian-keys}
La clave pública ML-KEM-1024 de un guardián procede del registro de claves KEM de QoreChain: la clave que la cuenta del guardián ha publicado con MsgRegisterKEMKey (consulta `/qorechain/pqc/v1/kem/{address}`). Una clave de guardián intercambiada directamente entre dispositivos funciona igual: el formato del envelope no depende de dónde proviene la clave.

## Vectores de prueba {#test-vectors}
La encapsulación ML-KEM es aleatoria (las bibliotecas no reciben ningún mensaje de entrada), así que la capa KEM se comprueba con un viaje de ida y vuelta y las capas superiores con entradas fijas.

Entradas: masterSeed = 0x11 x 64; RK = 0x22 x 32; Shamir t = 2, n = 3, bytes de coeficientes de la secuencia de bytes c_k = (37k + 5) mod 256, k = 0,1,2,... (se toman t-1 por cada byte del secreto, en orden); iv del blob = 0x33 x 12; commitSalt = 0x44 x 16; par de claves del guardián = ML-KEM-1024.KeyGen(d||z = 0x55 x 64); par de claves de sesión = KeyGen(0x88 x 64); secretos compartidos dados ss_guardian = 0x66 x 32 y ss_session = 0x99 x 32; iv del envelope = 0x77 x 12 (sella el fragmento 1); iv de sesión = 0xaa x 12 (sella el fragmento 2).

- share 1: 27086d56bb9cc12a0f7055bee3c429127758bde6cb2c117a5f80e5ce331479a2
- share 2: 2876bcca0b45ff327886cc01bbf5344288d607b1eb3e4492d87db7e1004e9439
- share 3: 2d5cf3be92fb1c3a55d4bb9d7a133f72ddac9875023077caa5df700d1178cfb9
- commitment[1]: 18a18e05440702dce65dd4e7bce1f145fcccb16aa6db9609c199dea462f4813f
- blob ct||tag: 67d2d7fb643d677919fc8a6104c01c8334b07a9649a178e01bc639e78f9e136c9af9be46e02ac59556bc24e3c6bfaddb918cb898e78fac10aa4315c9a83f0b0b7b880273b7e0d7946c2e419912c0ac1f
- guardian-envelope key from ss_guardian: 8a75a92d40d2a7473ae49cd8650504da8df9f5724ff6b860f967964c4de7ed35
- sealed share 1 (ct||tag): bdc385224935b1db38e579a9d608ac6b53d336db48c4ae63a9c056bf8030ffab2b003d1d9ab939dab3eb9ff7b2da9bc2
- session-reseal key from ss_session: 63ee15c9aebecfa84b91859d52f68c8b7913d2bc51240d71ee0bd4267a64cf63
- session sealed share 2: 1f7dbfe1414a21d845a5681b51c70570a19b3bf0441061a51386ecacd3ab4e0165f8f6a4d803681aacf6687a2d2d4d60
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (comprueba el manejo de la semilla de KeyGen)
- SAS of the session public key: 440-798-035

Una implementación conforme también debería sellar con encapsulación real hacia estos pares de claves, abrir ambos fragmentos, verificar sus compromisos y reconstruir masterSeed.
