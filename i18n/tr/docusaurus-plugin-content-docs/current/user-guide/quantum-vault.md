---
slug: /user-guide/quantum-vault
title: Quantum Vault
sidebar_label: Quantum Vault
---

# Quantum Vault

Quantum Vault, QoreChain üzerindeki varlıklar için bir kasadır. Hesabınız zaten kuantum sonrası hibrit bir anahtarla korunur. Bir kasa, bu anahtarın üzerine iki şey ekler: zaman ve ayrım. Bir kasadaki coinler asla bir anda çıkmaz. Her çekme, sizin seçtiğiniz bir gecikmeyi bekler; bu sürede siz (veya sizin adınıza izleyen herkes) onu görebilir ve iptal edebilir. Hesap anahtarı kaybolursa veya çalınırsa, ikinci bir çevrimdışı anahtar kasayı dondurabilir veya her şeyi güvenli bir adrese süpürebilir.

:::note Nerede canlı
**Test ağı (`qorechain-diana`): şu anda canlı.** Yönetişim önerisi 75, 11 Aralık 2026'da kabul edildi ve kasa oluşturma açıktır. 20 Aralık 2026'da 22:34 UTC'de, herkese açık test ağı API'sinde `GET /qorechain/qvault/v1/params`, `creation_enabled: true` döndürdü.

**Ana ağ (`qorechain-vladi`): v3.3.0'a yerleşiktir ve ana ağda yönetişim yoluyla adım adım açılır.** Kasa oluşturma, ana ağda yükseltmede kapalıdır ve yalnızca ayrı bir yönetişim oylamasından sonra açılır. 20 Aralık 2026'da 22:34 UTC'de, yükseltmeden önce, ana ağ API'sindeki aynı rota `501 Not Implemented` yanıtı verdi, çünkü modül henüz çalışan sürümde yoktu. Ana ağ 22 Aralık 2026'dan beri v3.3.0 çalıştırır (yükseklik 4.881.500, yönetişim önerisi 22) ve kasa oluşturma orada kapalıdır (`creation_enabled` değeri `false`, 22 Aralık 2026'da okundu). Mevcut durumu görmek için params rotasında `creation_enabled` değerini okuyun.
:::

---

## Bunda yeni olan nedir {#innovations}

* **İki bağımsız kuantum sonrası aile.** Sahip anahtarı, normal hibrit hesap anahtarıdır (ML-DSA-87, bir kafes şeması, artı secp256k1). Kurtarma anahtarı, farklı bir matematiğe dayanan, hash tabanlı bir şema olan SLH-DSA-SHA2-128s'dir (FIPS 205). Ailelerden birini kırmak coinleri almak için yetmez.
* **Sahibin iptal edebildiği gecikmeli çekmeler.** Bir çekme önce bir taleptir. Sizin gecikmenizden sonra olgunlaşır (1 saat ila 30 gün, varsayılan 2 gün) ve ardından yalnızca talepte sabitlenen hedefe öder.
* **Daha kısa gecikmeli adres defteri.** Önceden listelediğiniz adresler daha kısa bir gecikme kullanabilir (en az 1 saat); isteğe bağlı olarak varlık başına günlük limitler eklenebilir.
* **Anında dondurma.** Sahip anahtarı veya kurtarma anahtarı kasayı hemen dondurabilir.
* **Kurtarma süpürmesi.** Çevrimdışı kurtarma anahtarı her şeyi tek adımda, kasa kurulurken politikada sabitlenmiş bir kurtarma adresine taşır.
* **İsteğe bağlı ikinci faktör.** Büyük çekmeler (varlık başına belirlediğiniz bir eşiğin üzerinde) veya her sahip eylemi için ikinci bir SLH-DSA anahtarı zorunlu kılınabilir.
* **Kimsenin dokunamadığı bir defter.** Kasa coinleri, kasa başına bir defterle bir modül hesabında durur. Hiçbir başka modül, hiçbir sanal makine hattı (EVM, SVM, QoreChain Native), hiçbir IBC yolu, hiçbir çapraz VM çağrısı, hiçbir authz izni ve hiçbir düz transfer onları taşıyamaz. Sahip eylemleri yalnızca bir işlemin üst düzey iletileri olarak sayılır; başka bir iletiye sarıldığında veya bir sözleşme tarafından çağrıldığında asla.
* **Yönetişim coinlerinizi taşıyamaz.** Yönetişim, sabit limitler içinde parametreleri değiştirebilir, yeni çekme taleplerini duraklatabilir ve bekleyen öğelerin gecikmesini olay başına en fazla 7 gün uzatabilir. Bir kasanın coinlerini taşıyan, kilidini açan veya yönlendiren bir iletisi yoktur ve bir duraklatma kurtarmayı asla durdurmaz.

---

## Nasıl çalışır {#how-it-works}

1. **Anahtarları oluşturun.** Hesap anahtarınız sahip anahtarıdır. Kurtarma anahtarını `qorechaind tx qvault slhdsa-keygen` ile çevrimdışı oluşturun ve yedeği yazıp saklayın. İsterseniz bir ikinci faktör anahtarı ekleyin.
2. **Kasayı oluşturun.** Bir kademe (Personal, Business veya Institutional), çekme gecikmesi, isteğe bağlı bir adres defteri ve günlük limitler, ikinci faktör modu ve kurtarma adresini seçersiniz. Hibrit hesap anahtarınızla imzalarsınız.
3. **Yatırın.** Sahip (veya politikada listelenen bir yatırıcı) coinleri bir yatırma iletisiyle yatırır. Kasa modülüne yapılan düz bir transfer zincir tarafından reddedilir.
4. **Çekme talep edin.** Varlığı, tutarı ve hedefi belirtirsiniz. Zincir bekleyen bir öğe kaydeder ve onun `pending_id` ile `executable_at` değerini döndürür.
5. **Bekleyin.** Bekleyen bir öğe yalnızca iki koşul birlikte sağlandığında olgunlaşır: gerçek zaman `executable_at` geçmiş olmalı ve blok yüksekliği `executable_height`'a ulaşılmış olmalıdır. Zincirin durmasından sonra, bir talebin yürütülebilmesi için yine de asgari sayıda yeni bloğun geçmesi gerekir. Gerçek gecikmeye göre planlayın.
6. **İptal edin veya akmasına izin verin.** Talep sizinse hiçbir şey yapmayın. Sizin değilse iptal edin veya kasayı dondurun. Her ikisini de sahip anahtarı veya kurtarma anahtarı yapabilir.
7. **Yürütün.** Olgunlaşmadan sonra herkes yürütme iletisini gönderebilir (bir izleyici bunu sizin için yapabilir). Coinler 4. adımda sabitlenen hedefe gider, başka hiçbir yere değil.

Önemli birkaç kural:

* **Politika değişiklikleri.** Daha sıkı değişiklikler (daha uzun gecikme, daha küçük adres defteri, daha düşük limitler) hemen uygulanır ve daha uzun bir gecikme, halihazırda bekleyenlere de uygulanır. Daha gevşek değişiklikler, bir çekme gibi kasanın gecikmesini bekler ve iptal edilebilir. Bir ikinci faktör anahtarı varsa her politika değişikliği onun imzasını gerektirir.
* **Politika her zaman bir adres defteri gecikmesi belirlemelidir.** Politika alanı `allowlist_delay_seconds`, adres defteri boş olsa bile belirlenmelidir (asgari gecikme olan 3,600 saniye ile `delay_seconds` arasında).
* **Dondurmayı kaldırma.** Kurtarma anahtarı dondurmayı hemen kaldırır. Sahip anahtarı yalnızca kasanın gecikmesinden sonra kaldırır; böylece sahip anahtarına sahip bir hırsız hızlıca dondurmayı kaldırıp kasayı boşaltamaz.
* **Sahip değişikliği.** Kurtarma anahtarı bir sahip değişikliği başlatabilir. En az 7 gün bekler ve en az çekme gecikmesi artı bir gün kadar bekler. Mevcut sahip bunu görebilir ve durdurabilir.
* **Kuantum acil durumu.** İmzaların klasik bölümünün kırıldığından şüphelenilirse, yönetişimin belirlediği koruyucular kasaları yalnızca kuantum sonrası bir moda geçirebilir. Sahip eylemleri o zaman ikinci faktör imzasını gerektirir ve ikinci faktörü olmayan bir kasa yalnızca kurtarma anahtarıyla hareket eder. Bir koruyucu geçişi 7 gün sonra kendiliğinden biter (bir parametre) ve yönetişim onu daha erken bitirebilir. Kurtarma anahtarı bu sürenin tamamında çalışmaya devam eder.

Komutlar, politika dosyası biçimi, imzalama özetleri ve hata kodları [Quantum Vault CLI kılavuzunda](/developer-guide/quantum-vault-cli) yer alır. İşlemler diğer her ileti gibi hibrit imzalanır: bkz. [Kuantum sonrası imzalama](/developer-guide/post-quantum-signing).

---

## Her saldırı saldırgana ne kazandırır {#threats}

| Durum | Saldırgan ne yapabilir | Onu ne durdurur |
|---|---|---|
| Cüzdan (sahip) anahtarınız çalınır | Çekme veya politika değişikliği talep eder. Çekme veya daha gevşek bir politika gecikmeyi bekler, bu yüzden coinler hemen taşınamaz. | Bekleyen öğeyi görür ve iptal eder, kasayı dondurur veya kurtarma anahtarını kullanırsınız. Sizin yapmadığınız bir politika değişikliğini bir çekme kadar ciddiye alın. Anahtarı da kaybederseniz kurtarma anahtarı her şeyi kurtarma adresine süpürür. |
| Kurtarma anahtarınız çalınır | Dondurabilir veya iptal edebilir. Hırsızın seçtiği bir adrese değil, politikada sabitlenmiş kurtarma adresine süpürebilir. Bir sahip değişikliği başlatabilir. | Süpürme hedefi önceden sabitlenmiştir. Bir sahip değişikliğini sahip anahtarınızla iptal edersiniz (kasada varsa ikinci faktör imzasıyla). Bir ikinci faktör anahtarı ek bir engel ekler. |
| Kafes ailesi (ML-DSA) kırılır | Sahip anahtarı taklit edilebilir. | İkinci faktör (SLH-DSA) gerektiren bir eylem yine onu gerektirir ve kurtarma anahtarı hash tabanlıdır. Gecikmeler yine geçerlidir. |
| Hash tabanlı aile (SLH-DSA) kırılır | Kurtarma veya ikinci faktör imzası taklit edilebilir. | Sahip anahtarı farklı bir ailedendir. Bir süpürmenin hedefi yine politikada sabittir. Gecikmeler yine geçerlidir. |
| Bir talepte kötü niyetli bir hedef | Sonradan hiçbir şey: hedef, talep yapıldığında sabitlenir. | Gecikme, hedefi okumanıza ve iptal etmenize izin verir. Daha kısa gecikmeli bir adres defteri, kendi adreslerinizi önceden onaylamanızı sağlar. |
| Sahip anahtarını kaybedersiniz | Sahip olarak hareket edemezsiniz. | Kurtarma anahtarı, kurtarma adresine süpürür veya yeni bir anahtara sahip değişikliği başlatır. |
| Yönetişim | Sabit limitler içinde parametreleri değiştirir, yeni talepleri duraklatır, bekleyen gecikmeleri olay başına en fazla 7 gün uzatır. | Coinleri taşıyan, kilidini açan veya yönlendiren bir iletisi yoktur ve adresi her kasa eyleminde reddedilir. Bir duraklatma kurtarmayı asla engellemez. |
| Ele geçirilmiş bir dApp veya sözleşme | Sizin adınıza hareket edemez: sahip eylemleri yalnızca üst düzey iletiler olarak sayılır; authz, bir sözleşme, bir çapraz VM çağrısı veya başka bir modül üzerinden asla. | Kasa coinleri başka hiçbir modül veya VM hattı tarafından taşınamaz. Bir dApp yine de sizden kötü bir talebi imzalamanızı isteyebilir, bu yüzden imzaladığınızı okuyun. |

Bu tablo protokolün ne yaptığını anlatır. Hiçbir kaybın mümkün olmadığının garantisi değildir (bkz. [Sınırlar](#limits)).

---

## Anahtarlar ve yedekleme {#keys}

| Anahtar | Tür | Nerede durur | Ne yapar |
|---|---|---|---|
| Sahip anahtarı | Normal QoreChain hesabınız (hibrit ML-DSA-87 ve secp256k1) | Cüzdanınız | Kasayı oluşturur, yatırır, çekme talep eder, iptal eder, dondurur, politikayı değiştirir |
| Kurtarma anahtarı | SLH-DSA-SHA2-128s (FIPS 205), 32 baytlık açık anahtar | Çevrimdışı: kâğıt, donanım, ikinci bir cihaz. Asla sıcak bir cüzdanda değil. | Her şeyi hemen kurtarma adresine süpürür, iptal eder, dondurur, dondurmayı kaldırır, sahip değişikliği başlatır |
| İkinci faktör anahtarı (isteğe bağlı) | SLH-DSA-SHA2-128s, kurtarma anahtarından farklı bir anahtar | İkinci bir cihaz | Büyük çekmeleri (veya tüm sahip eylemlerini) ve her politika değişikliğini birlikte imzalar |

Öneriler:

* Kurtarma anahtarı, en çok korunması gereken tek şeydir. Çevrimdışı oluşturun, yazıp saklayın ve yedeği cüzdanınızdan uzakta tutun.
* Yedeğin ikinci bir kopyasını farklı bir yerde yapın. Hem sahip anahtarını hem de kurtarma anahtarını kaybederseniz kimse size yardım edemez, biz de dahil.
* Kurtarma adresini, sahip hesabı olmayan, kontrol ettiğiniz bir cüzdana ayarlayın; ideal olarak soğuk bir cüzdana.
* Kurtarma anahtarını, kurtarma adresinin anahtarından ayrı tutun.
* Gerçek değer koymadan önce, kasayı oluşturduktan hemen sonra kurtarma anahtarını bir özeti onunla imzalayarak bir kez test edin.
* Bir kurtarma anahtarını veya bir mnemonic'i asla bir web sitesine, bir sohbete veya bir destek talebine yapıştırmayın.

---

## Bir kasa neyi tutar {#assets}

* **Bugün kasa QOR (`uqor`) tutar.** Zincir ilke olarak başka varlık sınıflarını da kabul eder (`ibc/`, `qcb/` ve `erc20:` birimleri), ancak yalnızca yönetişimin referans fiyat verdiklerini. 20 Aralık 2026'da test ağında yalnızca `uqor`'un biri vardı, dolayısıyla orada yalnızca `uqor` yatırılabilir.
* Başka varlıkların eklenip eklenmeyeceği ve ne zaman ekleneceği bir yönetişim kararıdır, bir söz değildir.

---

## Modülün limitleri {#module-limits}

* Sahip başına 20 kasaya kadar.
* Kasa başına 16 bekleyen öğeye kadar.
* Kasa başına 32 farklı varlığa kadar.
* Çekme gecikmesi: 1 saat ila 30 gün (varsayılan 2 gün). Sahip değişikliği gecikmesi: en az 7 gün.
* Üç kademe (Personal, Business, Institutional), kendilerine uygulanan zincir üstü parametrelerde farklılaşır; örneğin adres defterinin kaç adres tuttuğu (20 Aralık 2026'da test ağında 20, 100 ve 500). Kademe adları CLI'nın aldığı adlardır: `personal`, `business`, `institutional`. Güncel değerler için kullandığınız ağda `GET /qorechain/qvault/v1/params` okuyun.

---

## Bilmeniz gereken sınırlar {#limits}

* **Coinler QoreChain'den çıktığında koruma sona erer.** Bir kasa, coinleri içindeyken korur. Bir çekme yürütülüp coinler başka bir yere (başka bir hesap, başka bir zincir, bir borsa) gittiğinde kasa onları artık korumaz.
* **Hem sahip anahtarını hem de kurtarma anahtarını kaybetmek erişimi kaybettirir.** Sıfırlama yoktur ve kimse bir kasayı sizin için geri getiremez.
* **Yalnızca iç incelemeler.** Kasa iç incelemelerden geçmiştir. Henüz harici bir denetimden geçmemiştir.
* **Sigorta değildir.** Hiçbir şey bir kaybı size tazmin etmez.
* **Saklama hizmeti değildir.** Anahtarlar sizdedir. QoreChain coinlerinizi sizin için tutmaz veya yönetmez.
* Bir gecikme, yalnızca biri bakarsa sizi korur. Kasanızı izleyin (CLI kılavuzuna bakın) veya bir izleyici kullanın.
* Beta. Hangi varlıkların kabul edildiği dahil parametreler yönetişim yoluyla değişebilir.

---

## SSS {#faq}

**Güvende olmak için bir kasaya ihtiyacım var mı?**
Hayır. Her QoreChain hesabı zaten kuantum sonrası bir hibrit anahtar kullanır. Kasa, daha uzun süre tutmak istediğiniz, gecikmeli ve ikinci anahtarlı coinler içindir.

**Bir çekmeyi hızlandırabilir miyim?**
Yalnızca politikayı değiştirerek (gevşetiyorsa gecikmeyi bekler) veya gecikmesi 1 saat kadar kısa olabilen adres defteri üzerinden. Gecikmeyi atlayamazsınız.

**Zaman geçtiği hâlde bekleyen öğem neden yürütülmedi?**
Hem zamana hem de bir asgari blok yüksekliğine ulaşılmalıdır. Bekleyen öğenin `executable_at` ve `executable_height` değerlerini kontrol edin ve gerçek gecikmeyi bekleyin.

**Kasa politika dosyamı neden reddediyor?**
Yaygın bir neden eksik `allowlist_delay_seconds` değeridir. Adres defteri boş olsa bile 3,600 ile `delay_seconds` arasında ayarlanmalıdır. Bir diğeri, çekme gecikmesi artı bir günden düşük bir sahip değişikliği gecikmesidir.

**Olgunlaşmış bir çekmeyi kim yürütebilir?**
Herkes. Coinler yine yalnızca talepte sabitlenen hedefe gider.

**Yönetişim coinlerimi alabilir mi?**
Hayır. Yönetişimin kasa coinlerini taşıyan, kilidini açan veya yönlendiren bir iletisi yoktur. Yeni talepleri duraklatabilir ve bekleyen gecikmeleri olay başına en fazla 7 gün uzatabilir. Bir duraklatma kurtarmayı asla engellemez.

**Zincire saldırılırsa kasa beni korur mu?**
[Tehdit tablosundaki](#threats) durumlara karşı korur. Bir riski kesinliğe dönüştürmez. [Sınırlar](#limits) bölümünü okuyun.

**Nerede deneyebilirim?**
Test ağında, test QOR ile. Bkz. [Quantum Vault CLI kılavuzu](/developer-guide/quantum-vault-cli). Gecikmeler gerçek zamandır (en az bir saat), bu yüzden bir oturumu buna göre planlayın.

**Ana ağda canlı mı?**
v3.3.0'a yerleşiktir ve ana ağda yönetişim yoluyla adım adım açılır. Oluşturma yükseltmede kapalıdır. Ana ağ params rotasında `creation_enabled` değerini kontrol edin.
