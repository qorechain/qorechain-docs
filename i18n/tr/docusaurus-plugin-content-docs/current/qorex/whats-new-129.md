---
slug: /qorex/whats-new-129
title: QoreX 1.2.9
sidebar_label: 1.2.9'da yenilikler
---

# QoreX 1.2.9 {#whats-new-129}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

Bu değişiklikler QoreX uygulaması 1.2.9 (iOS ve Android), uzantı 0.4.9 (Chrome ve Firefox) ve Safari 1.8.6 içindedir. QoreChain v3.3.0 ile birlikte gelirler.

## ML-KEM şifreleme anahtarı {#kem}

Hesabınız için tek bir açık ML-KEM-1024 şifreleme anahtarı yayımlayabilir, değiştirebilir veya geri çekebilirsiniz. Başkaları bunu, size yalnızca sizin açabileceğiniz veri göndermek için kullanır. Hiçbir şey imzalamaz ve fon taşıyamaz. Anahtar kurtarma ifadenizden üretilir, bu yüzden ayrı bir yedek yoktur.

Adımlar, ekranlar, hatalar ve türetme kuralı [ML-KEM Anahtar Kaydı: QoreX 1.2.9](/developer-guide/kem-keys#qorex) sayfasındadır. ML-KEM anahtar kaydı v3.2.5'ten beri ana ağda canlıdır; multisig hesaplar v3.3.0'dan itibaren bir KEM anahtarı tutabilir. Ledger ve multisig hesapların 1.2.9'da ML-KEM ekranı yoktur.

## Tek seferlik anahtar onayı {#pop}

Ağ artık bir kuantum sonrası anahtar kaydedilirken sahiplik kanıtı ister (bkz. [Anahtar Kaydı](/developer-guide/key-registration)). Yeni hesaplar bunu kayıt sırasında kanıtlar. Kuantum sonrası anahtarınız ağ bunu zorunlu kılmadan önce kaydedilmişse, ağ bu şartı açtığında QoreX bunu sizin için bir kez, bir sonraki işleminizden hemen önce onaylar.

* İnceleme ekranı bunu, ücretiyle (0,0825 QOR, sabit 550.000 gaz) tek seferlik anahtar onayı olarak gösterir.
* Önce gönderilen ayrı, küçük bir işlemdir. Sonra sizin işleminiz gider.
* Bundan sonra hiçbir şey eklenmez. Zaten onaylanmış hesaplar ve yeni hesaplar hiçbir şey görmez.
* Onay gönderilir ama zamanında doğrulanmazsa (örneğin bir ağ duraklaması sırasında), QoreX bunu söyler ve başka hiçbir şey göndermez. Bir sonraki denemede yeniden kontrol eder.

## Bağlı anahtarlar için okunabilir yetkilendirmeler {#linked}

Bir site, bağlı bir cüzdan anahtarından (QoreChain hesabına bağlı Phantom tarzı veya MetaMask tarzı) bir "QoreChain authorization v1" metnini veya EIP-712 biçimini imzalamasını istediğinde, QoreX bunun ne olduğunu gösterir: o ağda o hesap için, anahtarın sınırları içinde, metindeki ayrıntılarla bir harcama yetkilendirmesi. İkinci bir dokunuş gerektirir.

* Site ayrıntı vermediyse (yalnızca izin), QoreX sitenin ne yaptığını açıklamadığını ekler.
* Hesap bu cüzdanın hesaplarından biri değilse, QoreX bunu söyler.
* Başka bir ağ için yetkilendirme, veya bir yetkilendirme gibi başlayan ama tam biçimde olmayan bir metin, herhangi bir pencere açılmadan reddedilir. Çıplak 32 baytlık bir özet asla imzalanmaz.

Bağlı cüzdan anahtarları (soyut hesaplar) şimdilik ana ağda kapalıdır. Bu pencere yerleşiktir ve yönetişimle açılmaktadır, bu yüzden henüz ana ağ için geçerli değildir. Bkz. [Hesap Soyutlama](/developer-guide/account-abstraction).
