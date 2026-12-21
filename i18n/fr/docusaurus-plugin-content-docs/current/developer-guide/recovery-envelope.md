---
slug: /developer-guide/recovery-envelope
title: Enveloppe de récupération QoreChain v1
sidebar_label: Enveloppe de récupération v1
---

# Enveloppe de récupération QoreChain, version 1

Un format neutre vis-à-vis des portefeuilles pour la récupération sociale résistante au quantique. La clé de récupération du propriétaire est répartie entre des gardiens, et chaque part est scellée pour un gardien avec ML-KEM-1024. Un relais qui transporte les enveloppes ne voit jamais que du texte chiffré. Tout portefeuille QoreChain qui suit ce document peut servir de gardien pour les utilisateurs de n'importe quel autre portefeuille qui le suit.

La version 1 ne change jamais. Toute modification reçoit de nouveaux labels et une nouvelle version. Les labels KDF ci-dessous sont des chaînes d'octets fixes de la version 1, conservées exactement telles quelles pour chaque portefeuille.

## Primitives {#primitives}
- SHAKE-256 (FIPS 202), longueur de sortie indiquée pour chaque usage.
- AES-256-GCM, IV de 12 octets, tag de 16 octets ajouté au texte chiffré (disposition WebCrypto), sans AAD.
- ML-KEM-1024 (FIPS 203) : clé publique 1568 o, texte chiffré 1568 o, secret partagé 32 o.
- Partage de secret de Shamir sur GF(2^8), polynôme AES 0x11B, octet par octet. Indice de part x = 1..n (un octet, 1..255) ; les octets y ont la même longueur que le secret. Le coefficient 0 est l'octet du secret ; reconstruction par Lagrange en x = 0.
- Encodage sur le réseau : base64 (standard, avec remplissage) pour chaque champ d'octets.

## Initialisation (appareil du propriétaire) {#setup}
1. RK = 32 octets aléatoires (clé de récupération).
2. Blob : iv = 12 octets aléatoires ; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. Partager RK en t parmi n (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 16 octets aléatoires. Pour chaque part i : commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. Pour chaque gardien g avec la clé publique ML-KEM-1024 pk_g, détenant la part i :
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 octets aléatoires ; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. Effacer RK et ss.

JSON RecoveryBlob : `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. Le propriétaire conserve le blob. Le relais conserve les enveloppes et ne détient jamais de part en clair.

## Récupération {#recovery}
1. L'appareil qui récupère génère une paire de clés ML-KEM-1024 de session éphémère et affiche SAS = sessionFingerprint(sessionPk) :
   d = SHAKE-256(sessionPk, 8) ; n = u32 big-endian de d[0..4] ; SAS = "AAA-BBB-CCC" avec AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000, chacun complété par des zéros à 3 chiffres.
2. Chaque gardien vérifie le SAS lu par le propriétaire hors bande, ouvre son enveloppe (même KDF, label "guardian-envelope"), puis rescelle la part pour sessionPk :
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - iv neuf ; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. L'appareil ouvre chaque SealedShare et écarte toute part dont l'engagement ne correspond pas ou dont l'indice se répète. Avec au moins le nombre seuil de parts valides, il les combine, puis déchiffre le blob. Le tag GCM est la vérification finale.
4. Les portefeuilles devraient ajouter un verrou temporel (par exemple 48 heures) et laisser le propriétaire annuler une demande de récupération pendant ce délai.

## Clés des gardiens {#guardian-keys}
La clé publique ML-KEM-1024 d'un gardien provient du registre des clés KEM de QoreChain : la clé que le compte du gardien a publiée avec MsgRegisterKEMKey (requête `/qorechain/pqc/v1/kem/{address}`). Une clé de gardien échangée directement entre appareils fonctionne de la même manière : le format d'enveloppe ne dépend pas de l'origine de la clé.

## Vecteurs de test {#test-vectors}
L'encapsulation ML-KEM est randomisée (les bibliothèques n'acceptent aucun message en entrée), donc la couche KEM est vérifiée par un aller-retour et les couches supérieures par des entrées fixes.

Entrées : masterSeed = 0x11 x 64 ; RK = 0x22 x 32 ; Shamir t = 2, n = 3, octets de coefficients issus de la suite d'octets c_k = (37k + 5) mod 256, k = 0,1,2,... (t-1 par octet de secret, dans l'ordre) ; iv du blob = 0x33 x 12 ; commitSalt = 0x44 x 16 ; paire de clés du gardien = ML-KEM-1024.KeyGen(d||z = 0x55 x 64) ; paire de clés de session = KeyGen(0x88 x 64) ; secrets partagés donnés ss_guardian = 0x66 x 32 et ss_session = 0x99 x 32 ; iv de l'enveloppe = 0x77 x 12 (scellement de la part 1) ; iv de session = 0xaa x 12 (scellement de la part 2).

- share 1: 27086d56bb9cc12a0f7055bee3c429127758bde6cb2c117a5f80e5ce331479a2
- share 2: 2876bcca0b45ff327886cc01bbf5344288d607b1eb3e4492d87db7e1004e9439
- share 3: 2d5cf3be92fb1c3a55d4bb9d7a133f72ddac9875023077caa5df700d1178cfb9
- commitment[1]: 18a18e05440702dce65dd4e7bce1f145fcccb16aa6db9609c199dea462f4813f
- blob ct||tag: 67d2d7fb643d677919fc8a6104c01c8334b07a9649a178e01bc639e78f9e136c9af9be46e02ac59556bc24e3c6bfaddb918cb898e78fac10aa4315c9a83f0b0b7b880273b7e0d7946c2e419912c0ac1f
- guardian-envelope key from ss_guardian: 8a75a92d40d2a7473ae49cd8650504da8df9f5724ff6b860f967964c4de7ed35
- sealed share 1 (ct||tag): bdc385224935b1db38e579a9d608ac6b53d336db48c4ae63a9c056bf8030ffab2b003d1d9ab939dab3eb9ff7b2da9bc2
- session-reseal key from ss_session: 63ee15c9aebecfa84b91859d52f68c8b7913d2bc51240d71ee0bd4267a64cf63
- session sealed share 2: 1f7dbfe1414a21d845a5681b51c70570a19b3bf0441061a51386ecacd3ab4e0165f8f6a4d803681aacf6687a2d2d4d60
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (vérifie la gestion de la graine KeyGen)
- SAS of the session public key: 440-798-035

Une implémentation conforme doit aussi sceller avec une vraie encapsulation vers ces paires de clés, ouvrir les deux parts, vérifier leurs engagements et reconstruire masterSeed.
