---
slug: /developer-guide/kem-keys
title: ML-KEM Anahtar Kaydı
sidebar_label: ML-KEM Anahtar Kaydı
---

# ML-KEM Anahtar Kaydı {#kem-registry}

ML-KEM anahtar kaydı, bir hesabın zincir üzerinde tek bir **açık şifreleme anahtarı** yayımlamasını sağlar. Herkes onu okuyabilir ve hesaba veri şifreleyebilir. Bu veriyi yalnızca eşleşen gizli anahtarın sahibi okuyabilir.

Zincir yalnızca açık anahtarı saklar. Gizli anahtar sizde kalır.

## Ne işe yarar {#purpose}

* Başkaları, sizden önce bir anahtar istemek için ayrı bir kanala ihtiyaç duymadan hesabınıza veri şifreleyebilir.
* [QoreSeal](#qoreseal) paketi üzerine kurulu uygulamalar, bir hesaba ML-KEM-1024 ile şifrelemek için bunu kullanır.
* Anahtar bir imzalama anahtarı **değildir**. Hesabınız ML-DSA-87 anahtarıyla imzalamaya devam eder (bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing)).

## Nerede canlı {#liveness}

| Bölüm | Ana ağ (`qorechain-vladi`) | Test ağı (`qorechain-diana`) |
| --- | --- | --- |
| Hesap başına bir anahtarı kaydetmek, değiştirmek, kaldırmak (`pqc-kem-registry`) | Canlı. Özellik, v3.3.0 yükseltmesinden önce, 21 Aralık 2026'da okunduğunda zaten etkindi. | Canlı |
| Anahtar tutan multisig hesaplar (`pqc-multisig-kem-key`) | v3.3.0 yükseltmesiyle canlı (21 Aralık 2026'da okunduğunda ana ağda etkin değildi) | Canlı |

İkisini de kendiniz kontrol edin:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

`pqc-kem-registry` ve `pqc-multisig-kem-key` girdilerinde `"enabled":true` arayın.

## Nasıl çalışır {#how}

Her hesabın en fazla bir yayımlanmış anahtarı vardır. Üç eylem:

| Eylem | Mesaj | Etki |
| --- | --- | --- |
| Yayımla | `MsgRegisterKEMKey` | Anahtarı saklar. |
| Değiştir | `MsgRegisterKEMKey` yeniden | Yayımlanmış anahtarın yerine geçer. Yanıtta `replaced: true` olur. |
| Geri çek | `MsgRemoveKEMKey` | Anahtarı kaldırır, böylece yeni göndericiler onu bulamaz. |

Geri çekmek, bu anahtara önceden şifrelenmiş verinin sizin için okunamaz olmasını sağlamaz. Gizli anahtarı elinde tutan kişi onu yine okuyabilir.

İki mesaj da hesabın **hibrit imzasını** (klasik secp256k1 artı ML-DSA-87) gerektirir. Hesabın zaten kayıtlı bir kuantum sonrası imza anahtarı olmalıdır (bkz. [Anahtar Kaydı](/developer-guide/key-registration)). Anahtarsız bir hesap KEM anahtarı yayımlayamaz.

## Mesaj alanları {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| Alan | Tür | Anlamı |
| --- | --- | --- |
| `sender` | string | Hesap adresi (bech32). |
| `algorithm_id` | uint32 | Anahtar kapsülleme algoritması. ML-KEM-1024 için `2`. |
| `public_key` | bytes | FIPS 203'ün kodladığı haliyle kapsülleme anahtarı. ML-KEM-1024 için 1.568 bayt. |

Yanıtta tek bir alan vardır, `replaced` (bool): önceki bir anahtarın değiştirilip değiştirilmediği.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| Alan | Tür | Anlamı |
| --- | --- | --- |
| `sender` | string | Hesap adresi (bech32). |

## Anahtar boyutu ve kontroller {#validation}

Bir ML-KEM-1024 açık anahtarı **1.568 bayttır**. Zincir yanlış boyutlu bir anahtarı, boş bir anahtarı ve zayıf anahtarları reddeder. Bir imza algoritması kimliği de reddedilir: imza anahtarları `register-key-v2` üzerinden gider.

## CLI kullanımı {#cli}

Aşağıdaki komutlar `qorechaind tx pqc --help` ve her komutun kendi yardımından alınmıştır. Aşağıdaki kayıt ve kaldırma akışları imzasız işleme kadar kontrol edildi (bkz. [Ne test edildi](#tested)).

1. Bir anahtar çifti üretin. Gizli anahtar `<home>/pqc/<name>.mlkem1024` dosyasına (kip 0600) ve açık anahtar yanına `<name>.mlkem1024.pub` olarak yazılır. Komut açık anahtarı hex olarak yazdırır ve var olan bir anahtarın üzerine yazmayı reddeder.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   Gizli anahtarı yedekleyin. Onu kaybetmek, yayımlanmış anahtara şifrelenmiş her şeye erişimi kaybetmek demektir.

2. Kaydı imzasız bir işlem olarak oluşturun, sonra `cosign` ile hibrit imzayı ekleyin ve yayınlayın. `--pqc-key`, `tx pqc gen-key` ile yaptığınız ML-DSA-87 anahtarınızın adıdır.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key`, açık anahtarı `--kem-key` yerine hex argüman olarak da kabul eder. `--algorithm` bayrağının varsayılanı `mlkem1024`'tür.

3. Geri okuyun (herhangi bir adres, imza gerekmez):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. Anahtarı değiştirmek için yeni bir adla yeni bir çift üretin ve 2. adımı yeniden çalıştırın.

5. Geri çekmek için:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

Düz (yalnızca klasik) imzalı bir işlem göndermek çalışmaz: iki mesaj da hibrit imza gerektirir ve anahtarsız bir hesabın gönderebileceği yalnızca kayıt kümesinin parçası değildirler.

## Anahtarı okumak (sorgu) {#query}

Aynı yanıt dört yolla alınabilir. Adres bech32 (`qor1...`) veya `0x` hex'tir.

| Arayüz | İstek |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (EVM uç noktası) | tek parametre olarak adresle `qor_getKEMKey` |

Hiçbir şey yayımlamamış bir adres için test ağında REST:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

Bir anahtar varsa yanıt `found: true` ve `address`, `algorithm_id`, `algorithm_name`, `public_key` (REST'te base64) ve `registered_height` (mevcut anahtarı yayımlayan kaydın yüksekliği; bir değiştirme bunu sıfırlar) içeren bir `key` nesnesidir. Hatalı biçimli bir adres HTTP 400 döndürür.

JSON-RPC yöntemi EVM uç noktasında anahtarı `0x` hex olarak yanıtlar:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## Multisig hesaplar {#multisig}

Kuantum sonrası bir multisig hesap da bir KEM anahtarı tutabilir. Protokol özelliği `pqc-multisig-kem-key`'dir. Aynı iki mesaj kullanılır ve multisig'in kendi k-of-n imzasıyla imzalanır: klasik katmanda en az k üye ve kuantum sonrası katmanda en az k üye, iki katmanda da aynı üyeler. Tek bir üye anahtarı tek başına yayımlayamaz, değiştiremez veya geri çekemez. Multisig'in önce kuantum sonrası üye kümesinin `tx pqc multisig-register` ile kaydedilmiş olması gerekir.

CLI adımları `qorechaind tx pqc` multisig akışıdır:

1. Mesajı multisig'den oluşturun: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. Her kuantum sonrası üye `multisig-sign` çalıştırır ve imzalar `multisig-combine` ile birleştirilir.
3. Klasik üyelerin her biri `multisig-classical-sign` çalıştırır ve `multisig-assemble` sonucu yayınlar.

Bu komutlar CLI yardımında vardır. Bir KEM mesajı için bu sıra test ağında **çalıştırılmadı** (bkz. [Ne test edildi](#tested)).

Güven modeli: zincir, eşiğin hangi anahtarı yayımladığını kaydeder. Şifre çözmeyi bölemez. ML-KEM'in tek bir gizli anahtarı vardır ve onu elinde tutan, multisig'e şifrelenen her şeyi okur. O sırrın nasıl tutulacağına üyeler karar verir (tek bir saklayıcı, paylar veya bir eşik servisi). Göndericiler, bir multisig'e şifrelenen verinin o sırrı tutan herkes tarafından okunabilir olduğunu varsaymalıdır. Saklama değiştiğinde eşik yeni bir anahtar yayımlar. Eski anahtara şifrelenen veri, onun sahibi için okunabilir kalır.

## Gaz ve ücretler {#gas}

İki mesaj da sıradan işlemlerdir. CLI varsayılan gaz sınırı 200.000'dir ve ücretler normal gaz fiyatı kurallarını izler (bkz. [Zincir Parametreleri](/appendix/chain-parameters)). Test ağında 21 Aralık 2026'da, hibrit imzayla kullanılan gaz: kayıt 247.040, değiştirme 253.670, kaldırma 168.208 (bunlar imza kontrolünü içerir). Hesabınız için tahmin etmek üzere `--gas auto` veya `--dry-run` kullanın.

## Hatalar {#errors}

Codespace `pqc`. Bunlar bir KEM mesajının döndürebileceği kodlardır, modülün hata kayıtlarından alınmıştır. 252 ve 253 kodları test ağında simülasyonda ret olarak görüldü (bkz. [Ne test edildi](#tested)); diğerleri tetiklenmedi.

| Kod | Mesaj | Ne zaman |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | `pqc-kem-registry` özelliği kapalı. |
| 251 | invalid KEM public key | Yanlış boyut, boş veya zayıf bir anahtar. |
| 252 | no KEM key published for this account | Hiçbir şey yayımlanmamışken `MsgRemoveKEMKey`. |
| 253 | this KEM key is already published for this account | Aynı anahtarı yeniden yayımlamak. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | Göndericinin imza anahtarı yok (veya `pqc-multisig-kem-key` öncesinde bir multisig). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | Bir multisig'in KEM mesajı iki katmanda da k üye tarafından imzalanmamış. |

Bir mesaj bir authz yetkisi içinde de reddedilir: anahtarını yalnızca hesabın kendisi yönetir.

## TypeScript'ten {#sdk}

`@qorechain/sdk` 0.16.1 ile (hesabın anahtarı önceden kayıtlı olmalıdır, örneğin `ensurePqcRegistered` ile):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` varsayılan olarak ML-KEM-1024 kullanır ve göndermeden önce anahtarı kontrol eder. Diğer SDK dillerinde aynı mesajlar ve bir okuma yardımcısı vardır (Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). Bir multisig için aynı mesajı, `sender` multisig hesabına ayarlı olarak kullanın ve çok imzalayıcılı hibrit yoldan imzalayın.

## dApp'ler için: bir anahtar bulun ve ona şifreleyin {#dapps}

1. Alıcının anahtarını REST yoluyla veya `qor_getKEMKey` ile okuyun. `found` false ise alıcı bir anahtar yayımlamamıştır.
2. `public_key` değerini (REST'te base64, JSON-RPC'de `0x` hex) baytlara çözün. Uzunluğun 1.568 olduğunu kontrol edin.
3. Ona kapsülleyin, sonra 32 baytlık paylaşılan sırrı simetrik şifrenizin anahtarı olarak kullanın. Şifreli metni (1.568 bayt) mesajınızla birlikte gönderin.
4. Alıcı gizli anahtarla kapsülü açar ve aynı paylaşılan sırrı elde eder.

`@qorechain/pqc` 0.2.5 ile 21 Aralık 2026'da çalıştırılan yerel bir örnek:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

Paylaşılan sır bir mesaj değil, bir anahtardır. Onu göndermeyin ve ondan uygun bir anahtar türetme ile bir şifre anahtarı türetin.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal` (kontrol edildiğinde npm'de sürüm 0.2.1) bunu sizin için yapar: X25519 hibrit kipli ML-KEM-1024, çok alıcılı zarflar ve kaydı okumak için yardımcılar (`@qorechain/qoreseal/network`). 21 Aralık 2026'da çalıştırılan yerel bir mühürleme ve açma turu:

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

Yalnızca yük gizlidir. Adresler, tutarlar, zamanlama ve boyutlar herkese açık kalır. Paket, yapısının 1.0 öncesinde harici incelemeyi beklediğini belirtir. Güvenmeden önce README dosyasını okuyun.

## QoreX 1.2.9: ML-KEM anahtar penceresi {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9 (iOS ve Android uygulaması), 0.4.9 (Chrome ve Firefox uzantısı) ve 1.8.6 (Safari), hesabınız için bir ML-KEM-1024 anahtarı yayımlayabilir, değiştirebilir ve geri çekebilir. ML-KEM anahtar kaydı v3.2.5'ten beri ana ağda canlıdır; multisig hesaplar v3.3.0'dan itibaren bir KEM anahtarı tutabilir. Ayrıca bkz. [QoreX 1.2.9'da yenilikler](/qorex/whats-new-129).

Anahtar, açık bir şifreleme anahtarıdır. Başkaları bunu, hesaba yalnızca sahibinin açabileceği veri göndermek için kullanır. Hiçbir şey imzalamaz ve fon taşıyamaz.

### QoreX anahtarı nasıl üretir {#qorex-derivation}

QoreX anahtarı kurtarma ifadenizden üretir, bu yüzden hiçbir yerde gizli bir şey saklanmaz ve ayrı bir yedek yoktur. QoreX'in kullandığı kural şudur:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr`, hesabın adres baytlarıdır (`qor1` adresinin bech32'den çözülmüş baytları, metin değil).
* BIP-39 seed, kurtarma ifadesinin standart seed'idir (ifade kanonik biçimde: NFKD, tek boşluklar, küçük harf), boş parola ile.
* `generation` ilk anahtar için 0'dır ve her değiştirmede bir artar. Zincirde saklanmaz. Bir okuyucu 0 ile 63 arasındaki nesilleri yeniden hesaplar ve yayımlanmış anahtara eşit olanı tutar.
* Seviye ML-KEM-1024'tür (algoritma kimliği `2`), açık anahtar 1.568 bayt.

**Test vektörü.** Herkese açık BIP-39 test ifadesi (`abandon` sözcüğü 23 kez, sonra `art`, boş parola) ve ilk yerel hesabı `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (coin türü 118, yol `m/44'/118'/0'/0/0`) şunu verir:

| Nesil | `seed64` ilk 16 bayt | Açık anahtarın ilk 16 baytı | 1.568 baytlık açık anahtarın SHA-256 değeri |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

Bu ifadeyi asla gerçek bir hesap için kullanmayın. 21 Aralık 2026'da `@noble/hashes`, `@scure/bip39` ve `@noble/post-quantum` (`ml_kem1024.keygen(seed64)`) ile yeniden üretildi:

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

Bu, QoreX kuralıdır. Diğer araçlar bugün anahtarları farklı türetebilir, bu yüzden başka bir aracın yaptığı anahtar aynı anahtar değildir. Aynı anahtara QoreX dışında ihtiyacınız varsa QoreX'in kurtarma akışını kullanın (aynı kurtarma ifadesini QoreX'e geri yükleyin) veya yukarıdaki kuralı tam olarak izleyin.

### Yayımla, değiştir, geri çek {#qorex-flow}

Uzantıda ana ekrandan **Encryption key (ML-KEM)** öğesini açın. Uygulamada **Security** ekranını açın; hesabın kuantum sonrası anahtarı kayıtlıysa anahtar bölümü görünür. Ekran anahtarı açıklar ve ağı okur.

1. **Yayımla.** Anahtar yokken ekran "No encryption key is published for this account." der. **Publish key** öğesine dokunun. Düğme **Tap again to confirm** olur. İkinci dokunuş imzalar ve gönderir. Uygulama ayrıca Face ID veya parmak izinizi ister.

   ![Hiçbir anahtar yayımlanmamışken uzantı ekranı](/img/qorex/qorex-kem-1-no-key.png)

   ![İlk dokunuştan sonra aynı ekran, Tap again to confirm görünüyor](/img/qorex/qorex-kem-2-confirm.png)

2. **Bitti.** Ekran "Published. Network fee: X." der. Sonra anahtarın blok yüksekliğiyle birlikte yayımlandığını söyler ve **Replace key** ile **Withdraw key** seçeneklerini sunar. Test ağında ölçülen, yayımlama yaklaşık 0,048 QOR'a mal olur.

   ![Yayımladıktan sonra uzantı ekranı](/img/qorex/qorex-kem-3-published.png)

3. **Değiştir.** Sonraki anahtarı (sonraki nesil) yayımlar. Aynı iki dokunuş.

4. **Geri çek.** Anahtarı kayıttan kaldırır. QoreX "Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase." der.

   ![Geri çektikten sonra uzantı ekranı](/img/qorex/qorex-kem-4-withdrawn.png)

Ekran görüntüleri test ağındaki uzantıdandır (turuncu şerit test tokenlerini işaretler).

Hesap, bu kurtarma ifadesinin yapmadığı bir ML-KEM anahtarı tutuyorsa uzantı şunu der: "This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."

Bir ML-KEM anahtarı hâlâ yayımlanmışken kuantum sonrası imza anahtarınızı döndürürseniz QoreX şunu der: "Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."

### Hatalar {#qorex-errors}

Hatalar metnin altında görünür ve hiçbir şey gönderilmez. Durumlar: ücret için QOR yok ("This account has no QOR on this network yet, so it cannot pay the network fee."), ağa ulaşılamıyor veya ağ mesajı reddediyor (sade sözcüklerle gösterilir).

### QoreX 1.2.9'daki sınırlar {#qorex-limits}

* Ledger ve multisig hesapların 1.2.9'da ML-KEM ekranı yoktur.
* Geri çekmek, eski anahtara önceden gönderilen veriyi okunamaz yapmaz: kurtarma ifadeniz onu yine açabilir.

## Sınırlar {#limits}

* Hesap başına bir anahtar. Yeni bir kayıt eskisinin yerine geçer.
* Zincir yalnızca açık anahtarı saklar. Kaybolan bir gizli anahtarı kurtaramaz.
* Bir anahtarı geri çekmek, ona önceden şifrelenmiş veriyi korumaz.
* Bir anahtar, sahibinin şifre çözebileceğinin kanıtı değildir: kullanamayacağı bir anahtar yayımlayan hesap yalnızca kendi alımını engeller.
* Şifreleme yalnızca yükü korur. Kimin kiminle, ne zaman ve ne kadar konuştuğu zincirde görünür kalır.

## Ne test edildi {#tested}

21 Aralık 2026'da, test ağı `qorechain-diana` üzerinde, fonlu bir test hesabından:

* `gen-kem-key` ile anahtar çifti üretimi (açık anahtar 1.568 bayt; aynı adla ikinci çalıştırma üzerine yazmayı reddeder). `--generate-only` ile oluşturulan imzasız `register-kem-key` ve `remove-kem-key` işlemleri.
* TypeScript SDK ile imzalandı (hibrit): 12.210.268 yüksekliğinde kayıt (tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), sorgu anahtarı döndürdü, 12.210.270 yüksekliğinde ikinci bir anahtarla değiştirme (tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), sorgu ikinci anahtarı döndürdü, 12.210.273 yüksekliğinde kaldırma (tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* Aynı anahtarı yeniden yayımlamak ve hiçbir şey yayımlanmamışken kaldırmak, 253 ve 252 kodlarının mesajlarıyla reddedildi.
* REST, CLI ve `qor_getKEMKey` okumaları; iki ağda protokol özelliği okumaları; yerel `@qorechain/pqc` ve `@qorechain/qoreseal` örnekleri.

Test edilmedi: bu mesajlar için CLI `cosign` yayın yolu, multisig akışı ve 250, 251, 254 ve 360 hata kodları.
