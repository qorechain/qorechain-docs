---
slug: /qorex/my-money
title: "Param"
sidebar_label: Param
---

# Param

**Param**, QoreX uygulamasında (iPhone ve Android, **1.2.6**'dan itibaren) paranızla ne yapacağınızı planlamaya yönelik bir merkezdir: birikim hedefleri, nelerin kilidinin açılacağını ve nelerin vadesinin geldiğini gösteren bir takvim, ödeme hatırlatıcıları, bir harcamayı bölüşme, aylık özet, izlenen cüzdanlar, uyarılar ve görünmeyen bir ödemeyle ilgili yardım. **Ayarlar**'dan veya ana ekranda varlıklarınızın altındaki **Param** kartından açın. Tarayıcı ve Safari eklentilerinde yoktur.

## Yenilikler {#innovations}

- **Telefonda kalan planlama.** Hedefler, hatırlatıcılar ve özetler cihazınızda saklanır. Hiçbir sunucu hedeflerinizi ya da ne zaman ve kime ödeme yapmayı planladığınızı öğrenmez.
- **Coin'leri asla taşımayan hedefler.** Birikim hedefi, zaten sahip olduğunuz bir bakiyenin üzerindeki bir etikettir. QoreX, bir ödeme ayırdığınız parayı kullanmadan önce sizi uyarır.
- **Kendi başına ödeme yapamayan hatırlatıcılar.** Bir hatırlatıcı yalnızca gönderim formunu doldurur. Her gönderimde olduğu gibi ödemeyi gözden geçirir ve biyometrinizle onaylarsınız.
- **"Ödendi", zincirin öyle dediği anlamına gelir.** Bir hatırlatıcı veya bölüşülen bir pay, yalnızca QoreX zincirde eşleşen ödemeyi bulduğunda ödenmiş sayılır.
- **Telefonun kendisinin zamanladığı hatırlatıcılar.** İşin içinde hiçbir push sunucusu yoktur ve bir uyarı kilit ekranında asla bir tutar veya adres göstermez.
- **Anahtarları olmadan diğer cüzdanlar.** Bir adresi izleyip bakiyesini görebilirsiniz. QoreX'te onun anahtarı yoktur ve ondan gönderim yapamaz.
- **Görünmeyen bir ödeme için sabit kontroller.** Yardım ekranı birkaç soru sorar, ağı okur ve açık bir yanıt verir. Bir yapay zeka asistanı değildir.

## Nasıl kullanılır {#how-to-use}

### Birikim hedefleri {#goals}

Bir ad, portföyünüzden bir varlık, bir hedef tutar ve isterseniz bir tarih ile hedef oluşturun. **Ayır** ve **Geri al** yalnızca etiketi değiştirir: para hesabınızda kalır ve yine gönderilebilir. İlerleme gerçek bakiyenizden fazlasını saymaz ve bakiye ayırdığınızdan azını içerdiğinde QoreX bunu size söyler. Bir ödeme ayrılan parayı kullanacaksa gönderim incelemesi etkilenen hedefleri adlarıyla belirtir. Ödemeyi engellemez.

### Para takvimi {#calendar}

Önümüzdeki üç ay, gün gün: tamamlanan unstaking'ler, sona eren stake kilitleri, vesting kilit açılışları, ödeme hatırlatıcılarınız ve hedef tarihleri. Tamamlanma zamanı bilinmeyen unstaking **Tarih henüz belli değil** olarak listelenir. Ağdan bir şey okunamadıysa takvim, bazı öğelerin eksik olabileceğini söyler.

### Ödeme hatırlatıcıları {#reminders}

Bir `qor1…` adresine veya bir @handle'a ödeme kurun: bir kez, her hafta veya her ay, seçtiğiniz saatte. Kısa bir ayda bulunmayan bir ay günü, o ayın son gününe denk gelir. Bir ödemenin vadesi geldiğinde:

- **Şimdi öde** gönderim formunu doldurur. Gözden geçirip kendiniz onaylarsınız.
- **Ödedim**, yalnızca geçmişinizde eşleşen bir ödeme görünüyorsa onu ödendi olarak işaretler.
- Ayrıca birini atlayabilir, hatırlatıcıyı duraklatabilir veya silebilirsiniz. Kaçırılan ödemelerden en fazla üçü sunulur.

QoreX asla kendi başına ödeme yapmaz.

### Bir harcamayı bölüşün {#split}

Ne ödediğinizi ve kimlerin paylaştığını, eşit veya özel paylarla, kendi payınız olsun ya da olmasın girin. Tek bir biyometrik istemden sonra QoreX her kişi için QOR cinsinden imzalı bir [ödeme isteği](/qorex/send-and-receive#payment-requests) bağlantısı oluşturur. Bir bağlantı telefonunuzdan yalnızca siz paylaştığınızda çıkar. **Ödemeleri kontrol et**, kimin ödediğini görmek için zinciri okur.

### Aylık özet {#summary}

Kullanımdaki hesap için: aldıklarınız ve gönderdikleriniz, ödediğiniz ücretler, staking ödülleri, stake ettikleriniz, işlem sayısı ve başarısız olanlar (başarısız bir işlemin de ücreti ödenir). Özet **yalnızca QoreChain**'i kapsar ve en fazla 300 geçmiş kaydı okur. Geçmiş bir ayın başına kadar uzanmıyorsa o ay eksik olarak işaretlenir.

### İzlenen cüzdanlar {#watched}

Anahtar içe aktarmadan bakiyesini görmek için bir adres ekleyin: bir `qor1…` adresi, QoreX'in içerdiği EVM ağlarında bir `0x…` adresi, bir Solana adresi ya da bir Cosmos Hub, Osmosis veya Celestia adresi. Ağın kendi coin'ini ve QoreX'in içerdiği tokenları görürsünüz. Okunamayan bir bakiye asla sıfır olarak değil, kullanılamıyor olarak gösterilir.

### Uyarılar {#alerts}

Her türü ayrı ayrı açıp kapatın: kilidi açılan fonlar, ödeme hatırlatıcıları ve hedef tarihleri (bir gün önce). Bunları telefonunuz kendisi zamanlar. Bir iPhone aynı anda en fazla 60 tanesini tutar. Android'de bir uyarı geç gelebilir ve QoreX, açılışta çalışma iznini kullanarak telefon yeniden başlatıldıktan sonra uyarıları yeniden kurar. Gelen QOR uyarıları ise ayrı olan [push bildirimleridir](/qorex/send-and-receive#home-extras).

### Bir ödemeyle ilgili yardım {#payment-help}

**Para gönderdim ama karşı taraf görmüyor** veya **Para bekliyorum ama göremiyorum** seçeneğini seçin. İşlem hash'ini verin veya son ödemelerinizden birini seçin; size verilen adres varsa onu da girin. QoreX ağı kontrol eder ve ne bulduğunu bir explorer bağlantısıyla söyler; örneğin ödemenin gerçekleştiğini, farklı bir adrese gittiğini, başarısız olduğunu (nedeniyle birlikte), henüz zincirde olmadığını veya okunamadığını.

## Ağdan neler okur {#data}

Param kendine ait hiçbir sunucu eklemez. Takvim, özet, bölüşme kontrolleri ve ödeme yardımı, uygulamanın zaten kullandığı QoreChain uç noktalarından okur. İzlenen bir adres, kendi adreslerinizde olduğu gibi, bakiyesini okumak için kendi ağının herkese açık hizmetine gönderilir. Bir hatırlatıcıdaki @handle, @handle kayıt defterinden sorgulanır. Bkz. [QoreX'in ağ üzerinden neler gönderdiği](/qorex/overview#data-and-privacy).

## Nasıl erişilir ve nerede yayımlanır {#how-to-access}

Param, App Store ve Google Play'deki ücretsiz QoreX uygulamasının 1.2.6 ve sonraki sürümlerinin bir parçasıdır. Bkz. [Hangi sürüm nerede canlı](/qorex/overview#versions).

## Sınırlar {#limits}

- Yalnızca uygulamada. Tarayıcı ve Safari eklentilerinde Param yoktur.
- Birikim hedefi fonları kilitlemez veya taşımaz.
- Hatırlatıcılar hiçbir ödeme yapmaz. Bir ödemeyi açıp onaylamazsanız hiçbir şey gönderilmez.
- Aylık özet diğer ağları kapsamaz.
- Hedefler, hatırlatıcılar ve izlenen cüzdanlar cihazda saklanır. Kurtarma ifadeniz bunları geri getirmez.
- Etkin cüzdanı kaldırmak veya hesabı silmek, onun hatırlatıcılarını telefondan temizler.
