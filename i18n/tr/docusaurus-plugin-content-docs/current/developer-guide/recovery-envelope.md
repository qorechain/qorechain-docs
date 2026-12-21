---
slug: /developer-guide/recovery-envelope
title: QoreChain Kurtarma Zarfı v1
sidebar_label: Kurtarma Zarfı v1
---

# QoreChain kurtarma zarfı, sürüm 1

Kuantum güvenli sosyal kurtarma için cüzdandan bağımsız bir biçim. Sahibin kurtarma anahtarı koruyucular arasında bölünür ve her parça ML-KEM-1024 ile ilgili koruyucuya mühürlenir. Zarfları taşıyan bir röle yalnızca şifreli metni görür. Bu belgeyi izleyen her QoreChain cüzdanı, belgeyi izleyen başka herhangi bir cüzdanın kullanıcıları için koruyucu olarak görev yapabilir.

Sürüm 1 asla değişmez. Her değişiklik yeni etiketler ve yeni bir sürüm alır. Aşağıdaki KDF etiketleri sürüm 1'in sabit bayt dizileridir ve her cüzdanda yazıldığı gibi aynen korunur.

## Temel yapı taşları {#primitives}
- SHAKE-256 (FIPS 202), çıktı uzunluğu kullanım başına belirtilir.
- AES-256-GCM, 12 baytlık IV, şifreli metnin sonuna eklenen 16 baytlık etiket (WebCrypto düzeni), AAD yok.
- ML-KEM-1024 (FIPS 203): açık anahtar 1568 B, şifreli metin 1568 B, paylaşılan sır 32 B.
- GF(2^8) üzerinde Shamir sır paylaşımı, AES polinomu 0x11B, bayt bayt. Parça indeksi x = 1..n (tek bayt, 1..255); y baytları sırla aynı uzunluktadır. Katsayı 0 sır baytıdır; yeniden oluşturma x = 0 noktasında Lagrange ile yapılır.
- Ağ üzerindeki kodlama: her bayt alanı için base64 (standart, dolgulu).

## Kurulum (sahibin cihazı) {#setup}
1. RK = 32 rastgele bayt (kurtarma anahtarı).
2. Blob: iv = 12 rastgele bayt; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. RK, t-of-n olarak bölünür (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 16 rastgele bayt. Her parça i için: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. ML-KEM-1024 açık anahtarı pk_g olan ve i parçasını tutan her koruyucu g için:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 12 rastgele bayt; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. RK ve ss silinir.

RecoveryBlob JSON: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. Blob'u sahip saklar. Röle zarfları saklar ve hiçbir parçayı açık halde tutmaz.

## Kurtarma {#recovery}
1. Kurtarma yapan cihaz geçici bir ML-KEM-1024 oturum anahtar çifti üretir ve SAS = sessionFingerprint(sessionPk) değerini gösterir:
   d = SHAKE-256(sessionPk, 8); n = d[0..4] değerinin big-endian u32 karşılığı; SAS = "AAA-BBB-CCC", burada AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000 ve her biri 3 haneye sıfırla tamamlanır.
2. Her koruyucu, sahibin ayrı bir kanaldan okuduğu SAS değerini kontrol eder, kendi zarfını açar (aynı KDF, "guardian-envelope" etiketi) ve parçayı sessionPk için yeniden mühürler:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - yeni iv; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. Cihaz her SealedShare'i açar; taahhüdü eşleşmeyen veya indeksi tekrar eden parçaları atar. Eşik sayısı kadar veya daha fazla geçerli parça olduğunda bunları birleştirir, ardından blob'un şifresini çözer. Son doğrulama GCM etiketidir.
4. Cüzdanlar bir zaman kilidi (örneğin 48 saat) eklemeli ve sahibin bu süre içinde kurtarma isteğini iptal etmesine izin vermelidir.

## Koruyucu anahtarları {#guardian-keys}
Bir koruyucunun ML-KEM-1024 açık anahtarı QoreChain KEM anahtar kayıt defterinden gelir: koruyucunun hesabının MsgRegisterKEMKey ile yayımladığı anahtar (sorgu `/qorechain/pqc/v1/kem/{address}`). Cihazlar arasında doğrudan değiş tokuş edilen bir koruyucu anahtarı da aynı şekilde çalışır: zarf biçimi, anahtarın nereden geldiğine bağlı değildir.

## Test vektörleri {#test-vectors}
ML-KEM kapsülleme rastgeledir (kütüphaneler mesaj girdisi almaz), bu yüzden KEM katmanı gidiş dönüş (round trip) ile, üstündeki katmanlar ise sabit girdilerle denetlenir.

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
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (KeyGen tohum işlemesini denetler)
- SAS of the session public key: 440-798-035

Uyumlu bir uygulama ayrıca bu anahtar çiftlerine gerçek kapsülleme ile mühürlemeli, her iki parçayı açmalı, taahhütlerini doğrulamalı ve masterSeed'i yeniden oluşturmalıdır.
