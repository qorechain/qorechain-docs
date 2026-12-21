---
slug: /developer-guide/recovery-envelope
title: QoreChain リカバリーエンベロープ v1
sidebar_label: リカバリーエンベロープ v1
---

# QoreChain リカバリーエンベロープ、バージョン 1

量子耐性を備えたソーシャルリカバリーのための、ウォレットに依存しないフォーマットです。所有者のリカバリーキーはガーディアンに分割され、各シェアは ML-KEM-1024 でガーディアン宛てに封印されます。エンベロープを運ぶリレーが目にするのは暗号文だけです。この文書に従う QoreChain ウォレットであれば、同じくこれに従う他のどのウォレットのユーザーに対しても、ガーディアンとして機能できます。

バージョン 1 は変更されません。変更がある場合は、新しいラベルと新しいバージョンが付与されます。以下の KDF ラベルはバージョン 1 の固定バイト列であり、すべてのウォレットで記載どおりに保持されます。

## プリミティブ {#primitives}
- SHAKE-256 (FIPS 202)。出力長は用途ごとに指定します。
- AES-256-GCM、12 バイトの IV、暗号文の末尾に付加される 16 バイトのタグ (WebCrypto のレイアウト)、AAD なし。
- ML-KEM-1024 (FIPS 203): 公開鍵 1568 B、暗号文 1568 B、共有秘密 32 B。
- GF(2^8) 上の Shamir 秘密分散、AES 多項式 0x11B、バイト単位。シェアのインデックス x = 1..n (1 バイト、1..255)。y バイトは秘密と同じ長さです。係数 0 は秘密のバイトで、x = 0 でのラグランジュ補間により復元します。
- 通信上のエンコード: すべてのバイトフィールドに base64 (標準、パディングあり) を使います。

## セットアップ (所有者のデバイス) {#setup}
1. RK = ランダムな 32 バイト (リカバリーキー)。
2. ブロブ: iv = ランダムな 12 バイト。ct = AES-256-GCM(key = RK, iv, plaintext = masterSeed)。
3. RK を t-of-n に分割します (`2 <= t <= n`, `n >= 2`, `n <= 255`)。
4. commitSalt = ランダムな 16 バイト。各シェア i について: commitment[i] = SHAKE-256(commitSalt || u8(i) || share_i, 32)。
5. ML-KEM-1024 公開鍵 pk_g を持ち、シェア i を保持する各ガーディアン g について:
   - (kemCt, ss) = ML-KEM-1024.Encaps(pk_g)
   - key = SHAKE-256( UTF-8("qorechain:qorex:recovery:v1|guardian-envelope|") || ss, 32 )
   - iv = ランダムな 12 バイト。sealedShare = AES-256-GCM(key, iv, share_i)
   - envelope = `{ guardianLabel, shareIndex: i, kemCiphertextB64, ivB64, sealedShareB64 }`
6. RK と ss を消去します。

RecoveryBlob JSON: `{ v: 1, ivB64, ctB64, threshold, guardianCount, commitSaltB64, commitmentsB64: { "<i>": b64 } }`。ブロブは所有者が保管します。リレーはエンベロープを保管し、平文のシェアを保持することはありません。

## リカバリー {#recovery}
1. リカバリーを行うデバイスは、一時的な ML-KEM-1024 セッションキーペアを生成し、SAS = sessionFingerprint(sessionPk) を表示します:
   d = SHAKE-256(sessionPk, 8)。n = d[0..4] のビッグエンディアン u32。SAS = "AAA-BBB-CCC"。AAA = floor(n/1e6) mod 1000、BBB = floor(n/1e3) mod 1000、CCC = n mod 1000 で、それぞれ 3 桁にゼロ埋めします。
2. 各ガーディアンは、所有者が帯域外で読み上げた SAS を確認し、自分のエンベロープを開き (同じ KDF、ラベル "guardian-envelope")、シェアを sessionPk 宛てに再封印します:
   - (kemCt, ss) = Encaps(sessionPk)
   - key = SHAKE-256(UTF-8("qorechain:qorex:recovery:v1|session-reseal|") || ss, 32)
   - 新しい iv。sealedShare = AES-256-GCM(key, iv, share)
   - SealedShare = `{ shareIndex, kemCiphertextB64, ivB64, sealedShareB64 }`
3. デバイスは各 SealedShare を開き、コミットメントが一致しないシェアや、インデックスが重複するシェアを破棄します。しきい値以上の数の有効なシェアがあれば、それらを結合し、ブロブを復号します。GCM タグが最終的な検証です。
4. ウォレットはタイムロック (例えば 48 時間) を追加し、その間に所有者がリカバリー要求を取り消せるようにすることが推奨されます。

## ガーディアンの鍵 {#guardian-keys}
ガーディアンの ML-KEM-1024 公開鍵は、QoreChain の KEM 鍵レジストリから取得します。これは、ガーディアンのアカウントが MsgRegisterKEMKey で公開した鍵です (クエリ `/qorechain/pqc/v1/kem/{address}`)。デバイス間で直接やり取りされたガーディアンの鍵も同じように扱えます。エンベロープのフォーマットは、鍵の出所に依存しません。

## テストベクター {#test-vectors}
ML-KEM のカプセル化はランダム化されている (ライブラリはメッセージ入力を取らない) ため、KEM 層はラウンドトリップで、その上の層は固定入力で検証します。

入力: masterSeed = 0x11 x 64、RK = 0x22 x 32、Shamir t = 2, n = 3、係数バイトはバイト列 c_k = (37k + 5) mod 256, k = 0,1,2,... から取得 (秘密の 1 バイトごとに t-1 個を順に使用)、ブロブの iv = 0x33 x 12、commitSalt = 0x44 x 16、ガーディアンのキーペア = ML-KEM-1024.KeyGen(d||z = 0x55 x 64)、セッションのキーペア = KeyGen(0x88 x 64)、与えられた共有秘密 ss_guardian = 0x66 x 32 と ss_session = 0x99 x 32、エンベロープの iv = 0x77 x 12 (シェア 1 の封印)、セッションの iv = 0xaa x 12 (シェア 2 の封印)。

- share 1: 27086d56bb9cc12a0f7055bee3c429127758bde6cb2c117a5f80e5ce331479a2
- share 2: 2876bcca0b45ff327886cc01bbf5344288d607b1eb3e4492d87db7e1004e9439
- share 3: 2d5cf3be92fb1c3a55d4bb9d7a133f72ddac9875023077caa5df700d1178cfb9
- commitment[1]: 18a18e05440702dce65dd4e7bce1f145fcccb16aa6db9609c199dea462f4813f
- blob ct||tag: 67d2d7fb643d677919fc8a6104c01c8334b07a9649a178e01bc639e78f9e136c9af9be46e02ac59556bc24e3c6bfaddb918cb898e78fac10aa4315c9a83f0b0b7b880273b7e0d7946c2e419912c0ac1f
- guardian-envelope key from ss_guardian: 8a75a92d40d2a7473ae49cd8650504da8df9f5724ff6b860f967964c4de7ed35
- sealed share 1 (ct||tag): bdc385224935b1db38e579a9d608ac6b53d336db48c4ae63a9c056bf8030ffab2b003d1d9ab939dab3eb9ff7b2da9bc2
- session-reseal key from ss_session: 63ee15c9aebecfa84b91859d52f68c8b7913d2bc51240d71ee0bd4267a64cf63
- session sealed share 2: 1f7dbfe1414a21d845a5681b51c70570a19b3bf0441061a51386ecacd3ab4e0165f8f6a4d803681aacf6687a2d2d4d60
- SHAKE-256(guardian pk, 16): 1697086981f4a81ba42aca695dfc0072 (KeyGen シード処理の確認用)
- SAS of the session public key: 440-798-035

準拠する実装は、これらのキーペアに対して実際のカプセル化で封印を行い、両方のシェアを開き、そのコミットメントを検証して masterSeed を復元できることも確認する必要があります。
