---
slug: /developer-guide/key-registration
title: Kuantum Sonrası Anahtarınızı Kaydetme ve Kanıtlama
sidebar_label: Anahtar Kayıt Rehberi
---

# Kuantum Sonrası Anahtarınızı Kaydetme ve Kanıtlama

Cosmos şeridinde işlem gönderen her hesabın zincir üzerinde kayıtlı bir kuantum sonrası (ML-DSA-87) anahtarı olmalıdır. Bu sayfa her başlangıç durumunu adım adım anlatır: yeni bir hesap, zaten anahtarı olan bir hesap, bir hakediş (vesting) veya multisig hesabı ve artık eşleşmeyen bir anahtar. İmzalamanın kendisinin nasıl çalıştığı için bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing).

:::note Hangi ağda ne geçerli
**Sahiplik kanıtı** (yeni anahtarın, kayıtla birlikte gönderilen imzası) test ağı `qorechain-diana` (v3.3.0) üzerinde **zorunludur**, ana ağ `qorechain-vladi` (v3.2.10) üzerinde **isteğe bağlıdır**. Her iki ağda da gönderin: yaklaşık 46.000 gaz tutar ve aynı komut her yerde çalışır.
:::

## Durumunuzu bulun {#find-your-case}

Önce zincirin adresiniz için ne tuttuğuna bakın:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Gördüğünüz | Yapmanız gereken |
| --- | --- |
| Kayıtlı anahtar yok | [İlk anahtarınızı kaydedin](#first-registration) |
| Bir anahtar var ve cüzdanınızın ya da anahtar dosyanızın tuttuğu anahtar bu | Kaydedilecek bir şey yok. `possession_proven` değeri `false` ise bkz. [kanıtlayın](#prove) |
| Bir anahtar var, ancak cüzdanınız veya aracınız farklı bir anahtar türetiyor | [Anahtar eşleşmiyor](#mismatch) |

İkinci kez kayıt yapmak hiçbir zaman gerekmez. Zaten anahtarı olan bir hesap için gönderilen kayıt reddedilir (`pqc` kodu 7 veya klasik imzalandıysa kod 234). Kayıtlı anahtar sizinse bunu başarı sayın ve devam edin.

## İlk anahtarınızı kaydedin {#first-registration}

Başlamadan önce hesapta ücret için harcanabilir bir QOR bakiyesi bulunmalıdır. `--gas 600000` ile asgari ücret 60000 uqor'dur (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Bu ilk kayıt, klasik olarak imzalanan tek Cosmos şeridi işlemidir. Bundan sonra her Cosmos şeridi işlemi hibrit imzalanır (`qorechaind tx pqc cosign` veya bunu sizin yerinize yapan bir cüzdan ya da SDK).

**Anahtarı yedekleyin.** `gen-key` ile üretilen anahtar rastgeledir ve yalnızca kendi dosyasında bulunur. Anımsatıcı ifadenizden yeniden oluşturabileceğiniz bir anahtar istiyorsanız, 1. adımda `gen-key` yerine `recover-key` kullanın (bkz. [türetme ve kurtarma](/developer-guide/post-quantum-signing#key-derivation)).

QoreX ve SDK'lar kaydı sizin yerinize yapar. SDK'larda `ensurePqcRegistered` (ve karşılıkları) çağrılır: anahtarınız zaten kayıtlıysa hiçbir şey yapmaz, kayıt yaparken kanıtı ekler. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## Anahtarsız başlayan hakediş ve diğer hesaplar {#keyless}

Hakediş hesaplarının ve hiç işlem göndermeden fonlanmış diğer hesapların kayıtlı anahtarı yoktur. **İlk işlemleri anahtar kaydı olmalıdır.** Başka her şey `pqc` kodu 8 ile reddedilir (veya hiçbir şeyin doğrulayamadığı kuantum sonrası imza taşıyorsa kod 20).

- Ücret **harcanabilir** coinlerden ödenmelidir. Hakediş takvimiyle hâlâ kilitli olan coinler ücret ödeyemez. Bakiyenin tamamı kilitliyse hesaba önce az miktarda QOR gönderin, sonra kaydedin.
- Delege etmeyi, hapisten çıkarmayı (unjail), ödül çekmeyi veya oy kullanmayı planlamadan önce kaydolun. v3.3.0'da `MsgUnjail` için de kayıtlı bir anahtar gerekir: hapisteki bir doğrulayıcı operatörü önce kaydolur, sonra hibrit imzayla hapisten çıkar.

### Multisig hesapları {#multisig}

Multisig'in her üyesi önce kendi hesabından, yukarıdaki gibi **kendi** anahtarını kaydeder. Ancak bundan sonra multisig'in kuantum sonrası üye kümesi kaydedilebilir. Bkz. [zincir v3.2.7 multisig](/developer-guide/post-quantum-signing#v327).

## Kanıtsız kaydedilmiş bir anahtarı kanıtlayın (v3.3.0, test ağı) {#prove}

Kanıtsız kaydedilen anahtarlar çalışmaya devam eder. `possession_proven: false` gösterirler. Bir anahtarı değiştirmeden kanıtlayabilirsiniz:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Yerel anahtar kayıtlı anahtar değilse komut imzalamayı reddeder.

## Anahtar eşleşmiyor {#mismatch}

Aracınız kayıtlı olandan farklı bir anahtar türetiyor ve her hibrit işlem başarısız oluyor (`pqc` kodu 21 veya bir SDK'dan eşleşmeme hatası). **Yeniden kaydolmayın.** Eski anahtardan yeni anahtara döndürün (rotate). Eski anahtarı üretebiliyor olmanız gerekir.

| Anahtarın farklı olma nedeni | Eski anahtar | İlerleme yolu |
| --- | --- | --- |
| Anımsatıcıdan tek başına türeten eski bir araçla kaydedilmiş | `bridge` türetmesi | `--old-derivation bridge` ile döndürün (aşağıda) |
| Büyük harfli, fazladan boşluklu veya tam genişlikli karakterli bir anımsatıcıyla kaydedilmiş | ifadeden, yazıldığı haliyle türetilmiş | Aşağıdaki SDK yardımcılarını kullanın; ifadeyi o zaman yazıldığı gibi yazın |
| Rastgele bir anahtar dosyasıyla (`gen-key`) kaydedilmiş | yalnızca o dosyada | O dosyayla imzalayın. Dosya olmadan anahtar yeniden oluşturulamaz |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

`--old-derivation` değerini (`bridge` veya `adapter`) her zaman kendiniz belirtin.

**Anımsatıcı yazımı.** Bir anımsatıcının kanonik biçimi, küçük harfli ve tek boşlukla ayrılmış kelimelerinden oluşur. v3.3.0 `qorechaind`, verdiğiniz ifadeyi bu biçime çevirir; bu nedenle başka bir yazımdan türetilmiş anahtarı yeniden oluşturamaz. SDK'lar `[SDK VERSIONS]` sürümünden itibaren bunu yapabilir: `detectPqcDerivation` kayıtlı anahtarı hangi türetmenin ürettiğini söyler (`canonical`, `raw-spelling`, `legacy` veya `unknown`), `rotatePqcKeyMsgFromRawSpelling` ise kanonik anahtara döndürmeyi kurar.

:::warning Döndürmek devredilmiş izinlerinizi iptal eder (v3.3.0)
Bir hesap kuantum sonrası anahtarını döndürdüğünde, **verdiği her authz yetkisi ve ücret izni ile her bağlı anahtar aynı işlemde iptal edilir** (test ağında v3.3.0'dan beri). Döndürmeden önce bunları not edin ve sonrasında yeniden kurun. Döndürmek, stake'i çözmekle aynı şey değildir: stake edilmiş coinlere dokunulmaz.
:::

## Ret kodları ve ne yapılmalı {#refusals}

| Ret | Anlamı | Çözüm |
| --- | --- | --- |
| `pqc` 8 | Kayıtlı anahtar yok ve işlemde kuantum sonrası imza yok | [Önce kaydedin](#first-registration) |
| `pqc` 20 | Kayıtlı bir anahtar var ama kuantum sonrası imza yok; veya anahtarı olmayan bir hesaptan imza | `cosign` ile veya hibrit destekli bir cüzdanla imzalayın; anahtar yoksa kaydedin |
| `pqc` 21 | Kuantum sonrası imza doğrulanmadı | Bkz. [kod 21 sorun giderme](/developer-guide/post-quantum-signing#code-21); anahtar farklıysa [döndürün](#mismatch) |
| `pqc` 231 | Sahiplik kanıtı eksik veya doğrulanmıyor. Eksik sahiplik kanıtı bir bloğa girmeden reddedilir, bu yüzden ücret alınmaz. Bir bloğa ulaşan geçersiz kanıt `pqc` kodu 231 ile reddedilir ve ücret alınır. | Aynı anahtarla, aynı zincirde ve aynı hesaptan `register-key-v2 ... --pqc-key <name>` kullanın; kanıt göndermeyen bir SDK'yı güncelleyin. Aynı işlemi yeniden göndermeyin |
| `pqc` 7 veya 234 | Hesabın zaten bir anahtarı var | Kaydedilecek bir şey yok; anahtar farklıysa [döndürün](#mismatch) |
| `pqc` 232 | Bu hesap bu anahtarı daha önce kullandı | Yeni bir anahtar üretin; emekli edilmiş anahtarlar geri dönemez |
| `abstractaccount` 11 | Bağlı bir tarayıcı cüzdanı anahtarı yanlış şeyi imzaladı: eski bir sayaç veya ağın okunabilir yetkilendirme istediği yerde çıplak bir özet (test ağı, MetaMask anahtarları) | Anahtarın güncel sayacını okuyun ve cüzdan oluşturucularının ağa sormasını sağlayın (`rest` geçirin), sonra yeniden imzalayın |

## İlgili

- [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing)
- [İşlem Komutları](/cli-reference/transaction-commands)
- [SDK Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc)
