---
slug: /developer-guide/recovery-envelope
title: QoreChain 복구 봉투 v1
sidebar_label: 복구 봉투 v1
---

# QoreChain 복구 봉투, 버전 1

양자 안전 소셜 복구를 위한 지갑 중립적 형식입니다. 소유자의 복구 키는 가디언들에게 분할되고, 각 조각은 ML-KEM-1024로 해당 가디언에게 봉인됩니다. 봉투를 전달하는 릴레이는 암호문만 볼 수 있습니다. 이 문서를 따르는 모든 QoreChain 지갑은, 이 문서를 따르는 다른 모든 지갑 사용자의 가디언이 될 수 있습니다.

버전 1은 절대 변경되지 않습니다. 변경이 있으면 새 레이블과 새 버전이 부여됩니다. 아래의 KDF 레이블은 버전 1의 고정 바이트 문자열이며, 모든 지갑에서 표기된 그대로 유지해야 합니다.

## 기본 요소 {#primitives}
- SHAKE-256 (FIPS 202), 출력 길이는 사용처마다 지정됩니다.
- AES-256-GCM, 12바이트 IV, 16바이트 태그를 암호문 뒤에 덧붙임 (WebCrypto 레이아웃), AAD 없음.
- ML-KEM-1024 (FIPS 203): 공개 키 1568 B, 암호문 1568 B, 공유 비밀 32 B.
- GF(2^8) 위의 Shamir 비밀 분산, AES 다항식 0x11B, 바이트 단위. 조각 인덱스 x = 1..n (1바이트, 1..255); y 바이트는 비밀과 같은 길이. 계수 0은 비밀 바이트이며, 복원은 x = 0에서의 라그랑주 보간으로 합니다.
- 전송 인코딩: 모든 바이트 필드에 base64 (표준, 패딩 포함)를 사용합니다.

## 설정 (소유자 기기) {#setup}
1. RK = 무작위 32바이트 (복구 키).
2. Blob: iv = 무작위 12바이트; ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed).
3. RK를 t-of-n으로 분할 (`2 <= t <= n`, `n >= 2`, `n <= 255`).
4. commitSalt = 무작위 16바이트. 각 조각 i에 대해: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32).
5. ML-KEM-1024 공개 키 pk_g를 가진 각 가디언 g에 대해, 조각 i를 보유하는 경우:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = 무작위 12바이트; sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. RK와 ss를 지웁니다.

RecoveryBlob JSON: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`. 소유자가 blob을 보관합니다. 릴레이는 봉투를 보관하며, 평문 상태의 조각은 절대 보유하지 않습니다.

## 복구 {#recovery}
1. 복구하는 기기는 임시 ML-KEM-1024 세션 키 쌍을 만들고 SAS = sessionFingerprint(sessionPk)를 표시합니다:
   d = SHAKE-256(sessionPk, 8); n = d[0..4]의 빅 엔디언 u32; SAS = "AAA-BBB-CCC", 여기서 AAA = floor(n/1e6) mod 1000, BBB = floor(n/1e3) mod 1000, CCC = n mod 1000이며, 각각 3자리가 되도록 0으로 채웁니다.
2. 각 가디언은 소유자가 대역 외로 읽어 준 SAS를 확인하고, 자신의 봉투를 열어 (같은 KDF, 레이블 "guardian-envelope") 조각을 sessionPk에 다시 봉인합니다:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - 새 iv; sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. 기기는 각 SealedShare를 열고, 커밋먼트가 일치하지 않거나 인덱스가 중복되는 조각은 버립니다. 유효한 조각이 임계값 이상이면 결합한 뒤 blob을 복호화합니다. GCM 태그가 최종 검증입니다.
4. 지갑은 시간 잠금(예: 48시간)을 추가하고, 그 동안 소유자가 복구 요청을 취소할 수 있게 해야 합니다.

## 가디언 키 {#guardian-keys}
가디언의 ML-KEM-1024 공개 키는 QoreChain KEM 키 레지스트리에서 가져옵니다. 즉, 가디언의 계정이 MsgRegisterKEMKey로 게시한 키입니다 (조회: `/qorechain/pqc/v1/kem/{address}`). 기기 간에 직접 교환한 가디언 키도 같은 방식으로 동작합니다. 봉투 형식은 키의 출처에 의존하지 않습니다.

## 테스트 벡터 {#test-vectors}
ML-KEM 캡슐화는 무작위입니다 (라이브러리는 메시지 입력을 받지 않습니다). 따라서 KEM 계층은 왕복 테스트로, 그 위의 계층은 고정 입력으로 검증합니다.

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
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (KeyGen 시드 처리를 검증합니다)
- SAS of the session public key: 440-798-035

규격에 맞는 구현은 이 키 쌍에 대해 실제 캡슐화로 봉인하고, 두 조각을 모두 열어 커밋먼트를 검증한 뒤 masterSeed를 복원해야 합니다.
