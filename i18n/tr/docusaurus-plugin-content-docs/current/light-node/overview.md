---
slug: /light-node/overview
title: Hafif Düğüme Genel Bakış
sidebar_label: Genel Bakış
sidebar_position: 1
---

# Hafif Düğüme Genel Bakış

**QoreChain Hafif Düğümü (Light Node)**, tam bir düğüm çalıştırmadan bir QoreChain ağını takip eden ve **%3 hafif düğüm ödül payına** katılmak için zincir üzerinde hafif düğüm olarak kaydolabilen küçük bir istemcidir. Zinciri düşük maliyetle takip etmek ve bu paydan kazanmak isteyen operatörler ile zincirin en son blok karması hakkında tek bir RPC sunucusuna güvenmeden ikinci bir görüş almak isteyen kişiler içindir. Aynı koddan inşa edilmiş iki sürümü olan tek, kendi kendine yeten bir ikili dosyadır: **SX** (`lightnode-sx`, sunucular için komut satırlı başsız bir daemon) ve **UX** (`lightnode-ux`, aynı daemon artı `127.0.0.1:8420` üzerinde yerel bir web panosu). Apache 2.0 lisansı altında yayınlanmıştır ve kaynak kodu `github.com/qorechain/qorechain-lightnode` adresinde herkese açıktır.

Bir düğümü çalıştırmak ve senkronize etmek lisans gerektirmez. Ödül payına katılmak ayrı bir adımdır: bir `lightnode_operator` lisansı, bağlı doğrulayıcılara delege edilmiş stake ve bir zincir üzeri kayıt gerekir ([Nasıl erişilir](#how-to-access) bölümüne bakın).

Hafif düğümün zincir sürümünden ayrı, **kendine ait bir sürüm hattı** vardır. 22 Aralık 2026 itibarıyla her iki ağın sürüm kanalı da hafif düğüm **3.1.16** sürümünü taşır (ana ağ 22 Aralık 2026'dan beri zincir `v3.3.0`, ondan önce 9 Aralık'tan itibaren `v3.2.10`, test ağı ise 8 Aralık 2026'dan beri `v3.3.0` çalıştırır; 3.1.14 test ağında `v3.2.8` üzerinde çalıştı, orada heartbeat 0 kodu döndürdü). İki numarayı birbiriyle ilgisiz kabul edin.

:::note v3.3.0 (ana ağ yükseltmesi uygulandı, blok 4,881,500)
v3.3.0 yükseltmesi **hafif düğüm operatörlerinden hiçbir işlem gerektirmez**: düğümü çalışır halde tutun. Geçiş sırasında ağ kısa bir süre blok üretmez ve zincir heartbeat son tarihini blok olarak saydığı için bu duraklama çalışma sürenize veya ödüllerinize aleyhte sayılmaz. 3.1.8'den itibaren her hafif düğüm sürümü v3.3.0'da çalışmaya devam eder. Testnet, v3.3.0'ı 8 Aralık 2026'dan beri çalıştırıyor. Ayrıntılar: [yükseltmede neler değişiyor](#v330-upgrade), yeni [14 günlük çalışma süresi kuralı](/light-node/rewards-and-monitoring#uptime-14-days) ve [hafif düğüm 3.1.16](#v3116).
:::

## Yenilikler {#innovations}

Aşağıdaki her madde, kaynakta veya düğümü çalıştırarak kontrol edebileceğiniz bir mekanizmadır.

- **Yerel hibrit imzalama, başka yazılım yok.** Düğüm kendi işlemlerini saf Go ile oluşturur ve imzalar (CGO yok, yerel kütüphane yok, `qorechaind` yok). Her işlem, PQC uzantısı olmayan gövde üzerinde bir ML-DSA-87 (FIPS 204) imzası ve gövdesi bu uzantıyı taşıyan SignDoc üzerinde bir secp256k1 imzası taşır. İmzalama biçimi sürümü, zincirin uygulanmış yükseltme planlarından okunur. amd64 ve arm64 için Linux, macOS ve Windows derlemeleri vardır (3.1.8'den beri).
- **Tek bir kurtarma kelimesi kümesi iki anahtarı da verir.** `keys add-operator --recover`, hesap anahtarını `m/44'/118'/0'/0/0` yolunda türetir; bu, `qorechaind` ve Keplr'ın kullandığı yolun aynısıdır. Kuantum sonrası anahtar için ya bir cüzdanın o hesapta zaten kaydettiği anahtarı aynı kelimelerden yeniden oluşturur (wallet-adapter ve Dashboard türetimleri, `qorechaind tx pqc recover-key` ile aynı) ya da yeni bir tane türetir; böylece kelimeler düğümün anahtarını da geri yükler (3.1.9'dan beri).
- **Kayıt tek komuttur ve adım adım kontrol edilir.** `register` lisansı kontrol eder, kuantum sonrası anahtarı bağlar (zincirin desteklediği yerlerde sahiplik kanıtıyla birlikte), `--delegate-to` verirseniz yalnızca eksik stake'i delege eder ve ardından kaydolur. Her adım, bir sonraki gönderilmeden önce bir blokta olmalıdır. Stake yalnızca zincirin saydığı gibi bağlı (bonded) doğrulayıcılarda sayılır (3.1.10'dan beri).
- **Kalp atışları zincirin kendi kaydından zamanlanır.** Daemon, zincirin bir sonraki kalp atışını kabul ettiği yüksekliği bekler (zincirin düğüm için tuttuğu `last_heartbeat` değeri artı zincirin aralığı; aralık birkaç dakikada bir zincirden okunur) ve onu birkaç blok içinde gönderir, asla erken göndermez. Ücret kesilmeyen bir başarısızlıktan sonra 10 saniye sonra yeniden dener, ardından giderek uzayan adımlarla. Bir kalp atışını yalnızca bir blokta yer aldığında bildirir. Yeniden başlatma ne yinelenen bir tane gönderir ne de bütün bir aralığı bekler.
- **Uç noktalar arasında başlık çapraz kontrolü.** Düğüm aynı yüksekliği birincil uç noktasından ve yapılandırılmış her tanık (witness) uç noktasından alır ve başlığı yalnızca hepsi aynı karmayı döndürürse saklar. Birincil ile aynı ana makinedeki bir tanık veya uzak bir düz metin `http://` adresindeki bir tanık reddedilir. Mod, hata ayıklama düzeyinde her başlık için `assurance` olarak kaydedilir (`trusted-single-source` veya `corroborated-across-sources`). Bu, uzlaşı doğrulaması **değildir**: bkz. [Sınırlar](#limits).
- **İmzalı kendini güncelleme.** Hafif düğüm 3.1.11'den itibaren daemon, ağının `latest.json` dosyasını her 6 saatte bir okur. Yeni bir sürümü yalnızca şu durumlarda kurar: `v<version>/SHA256SUMS.sig`, ikili dosyaya gömülü bir sürüm anahtarından gelen Ed25519 imzası olarak doğrulanırsa (imza ağı, sürümü ve `SHA256SUMS` içeriğini bağlar), indirilen ikili dosya imzalı sağlama toplamıyla eşleşirse ve yeni ikili dosya çalışıp tam olarak `v<version>` bildirirse. Önceki ikili dosya `<name>.old` olarak saklanır ve düğüm yerinde yeniden başlar (Linux ve macOS'ta aynı süreç; Windows'ta yeni ikili dosya başlar ve eskisi çıkar). `[update] mode` değeri `auto` (varsayılan), `notify` veya `off` olabilir; `lightnode-sx update --check` ve `lightnode-sx update` aynı işi elle yapar. Bir kapsayıcıda veya ikili dosyanın klasörünün yazılabilir olmadığı yerlerde düğüm yalnızca bir sürümü duyurur (günlük satırı, yerel API'de `GET /api/update` ve UX panosunda bir başlık bandı).
- **Zincirin yaptığıyla eşleşen uyarılar.** `[delegation] rebalance_enabled` açıkken (varsayılan) düğüm, delege ettiğiniz bir doğrulayıcı jail edildiğinde, aktif kümede olmadığında ve bağlı stake'iniz `min_delegated_stake` (1.000 QOR) değerinin altına düştüğünde uyarır. Her üç durumda da zincir, hiçbir mesaj vermeden düğümü kredilendirmeyi bırakır. Bir uyarı ortaya çıktığında, sürdüğü sürece saatlik olarak ve kalktığında bir kez kaydedilir. Dördüncü bir uyarı, delege edilen bir doğrulayıcının itibar puanının `min_reputation` değerinin (varsayılan `0.5`) altında olması, `GET /qorechain/reputation/v1/validator/<valoper>` adresini okur: her iki ağda da sunulur (ana ağda zincir v3.2.6'dan, 4 Kasım 2026'dan beri); bunu sunmayan bir düğüme karşı düğüm bunu bir kez not eder ve her 6 saatte bir yeniden sorar.

### Neden bir hafif düğüm çalıştırmalı ve çapraz kontrol nasıl okunur {#why-run-a-light-node}

- **Ödül payına katılın.** Stake ve çalışma süresi kurallarını karşılayan kayıtlı, aktif hafif düğümler, [aşağıda](#the-3-light-node-reward-share) açıklanan %3'lük paydan ödeme alır.
- **Size gösterilen zincir durumunu çapraz kontrol edin.** Hiçbir tanık yapılandırılmadığında düğüm başlangıçta bir uyarı kaydeder ve `trusted-single-source` bildirir: dürüstçe işletilen tek bir uç nokta, ele geçirilmiş bir uç noktayla aynı değeri bildirir. `corroborated-across-sources` durumuna geçmek için bağımsız işletilen bir tanık ekleyin; bu durumda yanıltılmak için yapılandırılmış her uç noktanın aynı anda ele geçirilmesi gerekir. Değer, hata ayıklama günlüğünün `synced header` satırlarında görünür (`log_level = "debug"` olarak ayarlayın); `status` çıktısında veya panoda gösterilmez ve merkezi hiçbir şey bunu göremez, çünkü RPC seçimleriniz kendi kurulumunuza özeldir.
- **Ağı izleyin.** Telemetri doğrulayıcıları, uzlaşıyı, köprüyü ve tokenomiği kapsar ve bağımsız aralıklarda yenilenir.

## Hafif düğümler ve v3.3.0 {#v330-upgrade}

- **Yapılacak bir şey yok.** Düğümü çalışır halde tutun. Geçiş sırasında genel uç noktalar hata ile yanıt verirse düğüm denemeye devam eder ve bloklar yeniden başlayınca heartbeat'ini gönderir.
- **İmzalama sizin için değişmiyor.** v3.3.0, her işlemde klasik ve kuantum sonrası bir imza gerektirir. Hafif düğüm her ikisini de 3.1.8'den beri imzalıyor.
- **Sahiplik kanıtı.** Kuantum sonrası bir anahtar kaydedilirken sahiplik kanıtı gerekir. Hafif düğüm bunu 3.1.8'den beri otomatik gönderiyor; bu yüzden `register` eskisi gibi çalışır ve zaten kayıtlı anahtarlar çalışmaya devam eder.
- **Kuantum sonrası uzlaşı** (doğrulayıcıların blokları kuantum sonrası anahtarlarla da imzalaması) hafif düğümün neyi kontrol ettiğini değiştirmez. Ana ağ doğrulayıcıları 4,924,700 bloğundan (24 Aralık 2026) itibaren bu şekilde imzalar. Testnet'te 13 Aralık 2026'dan beri açık ve hafif düğümler blokları normal şekilde doğrulamayı sürdürdü.
- **Çalışma süresi artık son 14 güne göre sayılır.** Bkz. [Ödüller ve İzleme](/light-node/rewards-and-monitoring#uptime-14-days).

## Hafif düğüm 3.1.16 {#v3116}

Hafif düğüm 3.1.16, 22 Aralık 2026'da yayımlandı ve her iki sürüm kanalı da onu taşıyor. Şunları getiriyor:

- **Zamanında heartbeat'ler.** Zincirin vade yüksekliğine ulaşıldığında gönderilir, bir dakikaya kadar gecikmez.
- **İlk heartbeat.** Ödüller ilk heartbeat ile başlar. `register` artık onu gönderir; sonrakiler için `start`'ı çalışır halde tutun.
- **Aralık zincirden.** Düğüm, heartbeat aralığını çalışırken zincirden okur. `config.toml` içindeki `interval_blocks` yalnızca zincir yanıt verene kadar kullanılır.
- **14 günlük çalışma süresi.** Çalışma süresi, blok başlığı zamanının son 14 günü üzerinden sayılır. %80'in altında bir düğüm hiçbir şey kazanmaz; üstünde, daha yüksek çalışma süresi daha büyük bir paydır. Uzun bir kesintiden dönen bir düğüm, düzenli heartbeat'lerle yaklaşık 11 gün sonra yeniden kazanır.
- **Yükseltmedeki kaydınız.** Bir düğümün yükseltmede sahip olduğu sayılar, bir sonraki heartbeat'inden 14 gün sonrasına kadar penceresinde kalır. Kesilmez veya sıfırlanmaz.
- **Yeniden kayıt işe yaramaz.** Bir düğümün kaydı silinmişken pencere durur ve sonrasında devam eder. Heartbeat aralığı yine geçerlidir ve yeni kaydın ilk heartbeat'ine kadar hiçbir şey kazanılmaz.
- **`status`**, çalışma süresini asgari değerin yanında gösterir; ya da bu kayıtta henüz heartbeat olmadığını ve hangi yükseklikten itibaren birinin kabul edildiğini söyler.
- **Docker.** SX imajı artık `qorechaind` içermez. Yalnızca bir `qorechaind` anahtarlığında bulunan operatör anahtarı `keys add-operator --recover` ile bir kez taşınır.
- **Güvenlik duvarı uygulamaları.** Program başına soran bir güvenlik duvarı (örneğin Mac'te Little Snitch), siz izin verene kadar güncellenen düğümün bağlantılarını tutabilir. Günlükte o zaman `context deadline exceeded` tekrar eder. Yeni sürüme izin verin ve her güncellemeden sonra günlüğü kontrol edin.

Nasıl güncellenir: bkz. [Güncelleme](/light-node/sx-edition#updating-3116).

## Nasıl kullanılır {#how-to-use}

Bir sürüm seçin. İkisi de aynı `config.toml` dosyasını okur, verileri aynı ana dizinde (`~/.qorechain-lightnode`) saklar ve aynı anahtarlığı (keyring) kullanır.

| Sürüm | İkili Dosya | Şunun için inşa edildi | Arayüz |
| --- | --- | --- | --- |
| **SX** (Server eXperience) | `lightnode-sx` | Başsız sunucular, otomasyon | Daemon artı tam komut satırı. Bkz. [SX Sürümü](/light-node/sx-edition). |
| **UX** (User eXperience) | `lightnode-ux` | Masaüstü ve operatör kullanımı | Aynı komutlar artı yerel bir web panosu. Bkz. [UX Sürümü](/light-node/ux-edition). |

**1. İndirin ve doğrulayın** (Linux amd64 gösterilmiştir; manifesti okumak için `jq` kullanılır). Sürümü hedeflediğiniz ağın manifestinden alın:

```bash
NET=mainnet            # or testnet
V=$(curl -fsS https://download.qore.host/$NET/lightnode/latest.json | jq -r .version)
F=lightnode-sx-linux-amd64          # see the artifact list in latest.json for other platforms
curl -fsSLO https://download.qore.host/$NET/lightnode/v$V/$F
curl -fsSLO https://download.qore.host/$NET/lightnode/v$V/SHA256SUMS
grep " $F\$" SHA256SUMS | sha256sum -c -        # macOS: shasum -a 256 -c -
chmod +x $F
```

Windows'ta `certutil -hashfile lightnode-sx-windows-amd64.exe SHA256` çıktısını manifestteki değerle karşılaştırın. Sürüme özgü `SHA256SUMS`, sürüme özgü ikili dosyayla eşleşmelidir; bu yüzden ikisini de `v$V` yolundan alın.

**2. Kurun ve kaydolun.** Aşağıdaki sıra Dashboard'un gösterdiği sıradır; bir devnet'te, test ağında (18 Ekim 2026'da prova) ve ilk ana ağ düğümü için (20 Ekim 2026) çalıştırılmıştır.

```bash
export QORE_LIGHTNODE_KEYRING_PASSPHRASE='choose-a-passphrase'

./lightnode-sx onboard                  # PQC self-test, chain RPC (see below), node key
./lightnode-sx keys add-operator --recover   # recovery words on standard input; no flag = new account, 24 words shown once
./lightnode-sx register --delegate-to qorvaloper1...   # needs the licence and QOR in the operator account
./lightnode-sx start
./lightnode-sx status
```

`onboard` için zincir RPC'si `https://rpc.qore.host` (ana ağ) veya `https://rpc-testnet.qore.host` (test ağı) adresidir. UX sürümü için aynı komutlarla `lightnode-ux` kullanın ve `http://127.0.0.1:8420` adresini açın. Her adımın ayrıntıları: [SX Sürümü](/light-node/sx-edition) ve [Kayıt ve Lisanslama](/light-node/registration-and-licensing).

**3. Güncel tutun.** Hafif düğüm 3.1.11 ve sonrası kapsayıcıların dışında kendini günceller (yukarıdaki kendini güncelleme maddesine bakın). 3.1.10 veya daha eski bir düğüm 3.1.16'yı bir kez elle kurmalıdır: sürüme özgü ikili dosyayı yukarıdaki gibi indirin ve dosyayı değiştirin. Docker ile `docker compose pull && docker compose up -d` çalıştırın. Bkz. [SX Sürümü: güncelleme](/light-node/sx-edition#updating).

## Nasıl erişilir {#how-to-access}

| | Ana ağ | Test ağı |
| --- | --- | --- |
| Zincir | `qorechain-vladi` (zincir `v3.3.0`) | `qorechain-diana` (zincir `v3.3.0`) |
| Düğüm için RPC | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| Sorgular için REST | `https://api.qore.host` | `https://api-testnet.qore.host` |
| Hafif düğüm sürümü | 3.1.16 | 3.1.16 |
| Lisans | 50 $, Dashboard'dan satın alınır; hibe elle, gruplar halinde imzalanır | Ücretsiz, self-servis: **Nodes & Validators > Light Node**, **Request licence**; otomatik imzalanır, genellikle birkaç dakika içinde |

**Kaydolmak için gerekenler**

- Kurtarma kelimelerini elinizde tuttuğunuz bir hesap (kendi kelimeleriniz, Keplr veya bir `qorechaind` anahtarı), tercihen düğüme ayrılmış. Saklamalı (custodial) bir Dashboard cüzdanı, seed'ini dışa aktarmadığınız sürece bir düğüm çalıştıramaz.
- O adreste etkin bir `lightnode_operator` lisansı (aşağıya bakın).
- O adresten **bağlı** doğrulayıcılara toplam olarak delege edilmiş en az **1.000 QOR**.
- **1 QOR** kayıt ücreti ve işlem ücretleri için hesapta QOR. Bir kalp atışı gaz başına 0,25 uqor'a mal olur. 3.1.13'ten itibaren düğüm her kalp atışının gaz sınırını bir önceki kalp atışının kullandığı gaz artı %25 olarak belirler; böylece bir kalp atışı yaklaşık 0,054 QOR tutar (test ağında ölçüldü: sınır 216.000, kullanılan 165.774, ücret 54.000 uqor). Bir kalp atışı her 1.000 blokta bir gerekir; bu, ana ağda günde yaklaşık 18 kalp atışı demektir (blok süresi yaklaşık 4,8 sn, 11 Aralık 2026'da ölçüldü), dolayısıyla ücretler günde yaklaşık 1 QOR, ayda kabaca 30 QOR tutar. 3.1.12 ve öncesi tam 300.000 gaz tavanını kullanır ve kalp atışı başına 0,075 QOR öder, yani günde yaklaşık 1,35 QOR. Düğüm, hesabın harcanabilir bakiyesi 3 günden az kalp atışını karşılıyorsa günlüğüne bir uyarı yazar. Bunlar için operatör hesabında, 1.000 QOR'luk stake'in üzerinde harcanabilir QOR tutun: QOR'u biten bir düğüm kalp atışı göndermeyi bırakır, inaktif hale gelir ve çalışma süresi kaybeder.
- Açık kalan bir bilgisayar: ödeme almak için düğümün her 1.000 blokta bir kalp atışı göndermesi ve en az %80 çalışma süresini koruması gerekir.

**Lisans edinme.** Dashboard'da **Nodes & Validators** sayfasını açın (kenar çubuğunda eskiden **Tools** olarak adlandırılan giriş; sayfa hâlâ `/tools` adresindedir), **Light Node** sekmesini seçin ve üst bilgiden ağı seçin. Dashboard oturum açmayı gerektirir.

- *Ana ağ:* önce `qor1...` adresini girin, USDT ağını seçin ve 50 $ ödeyin. Zincir hibeyi onaylayana kadar sekme **Paid, awaiting on-chain grant** gösterir.
- *Test ağı:* hiçbir şey satılmaz. **Free testnet licence** altına `qor1...` adresinizi girin ve **Request licence** seçeneğini seçin. Hesap başına bir ve adres başına bir istek vardır. Lisans ulaştığında sekme "Granted to ..." gösterir ya da hibenin imzalanamadığını söyler ve yeniden istemenize izin verir.

Bir lisansı doğrudan da kontrol edebilirsiniz: `GET /qorechain/license/v1/check/<address>/lightnode_operator`.

### Ödül programının durumu {#reward-program-status}

:::note Kayıt açık
Kayıt ana ağda (`qorechain-vladi`, zincir v3.3.0) ve test ağında (`qorechain-diana`, zincir v3.3.0) açıktır. 4 Kasım 2026'da ana ağda yedi `lightnode_operator` lisansı verilmişti, ana ağda bir ve test ağında iki hafif düğüm kayıtlıydı (`GET /qorechain/lightnode/v1/stats` içinde `total_registered`: `1` ve `2`). 11 Aralık 2026'da her iki ağda da dört hafif düğüm kayıtlıydı. Ödül muhasebesi, v3.2.0 yükseltmesinden beri her iki ağda canlıdır. Çalışma süresi **düğümünüzün kaydedildiği bloktan itibaren** sayılır; bu nedenle öncesinde bir düğüm çalıştırmak kredi kazandırmaz. Zincir v3.2.4'ten beri düğüm başına sınır da düğümün kendi kaydıyla başlar: kayıttan sonraki ilk uzlaşma yalnızca o andan bu yana biriken tutarı kredilendirir.

Sürüm manifesti (`https://download.qore.host/<net>/lightnode/latest.json`) resmi sinyali `registration.open` alanında taşır. Canlı durum için `https://api.qore.host` (ana ağ) veya `https://api-testnet.qore.host` (test ağı) üzerinde `GET /qorechain/license/v1/holders/lightnode_operator` ve `GET /qorechain/lightnode/v1/stats` adreslerini sorgulayın.
:::

## %3 hafif düğüm ödül payı {#the-3-light-node-reward-share}

QoreChain'in ücret dağıtımı, hafif düğümlere sabit bir **%3 pay** ayırır (`reward_share` parametresi, `0.03`). Tam %37 / %30 / %20 / %10 / %3 dökümü (doğrulayıcılar, yakılan, hazine, stake edenler, hafif düğümler) için bkz. [Tokenomik](/architecture/tokenomics).

Bu %3, hafif düğüm modül hesabına ödenen tutardır; düğüm başına bir hak değildir. Her 100 blokta zincir, her uygun düğüme önceki uzlaşmadan bu yana biriken tutarın stake ağırlıklı payını kaydeder; bu pay **düğüm başına sınırlandırılır**. Zincir v3.2.3'ten beri sınır **düğüm başına 30 günde 2.000 QOR**'dur (`max_reward_per_month_per_node`, `2000000000` uqor); önceki uzlaşmadan bu yana geçen blok süresine orantılanır ve düğümün çalışma süresine göre ölçeklenir; bu, `lightnode-monthly-cap` kuralıdır. v3.2.3'ten önce sınır blok başına ifade ediliyordu (`max_reward_per_block_per_node`, `1713` uqor) ve ödül havuzu sorgusu bu değeri hâlâ bildirir. Sınır bir tavandır, vaat edilen bir tutar değildir. Kazanılmayan her şey yalnızca bir yönetişim oylamasının serbest bırakabileceği bir rezerve taşınır; böylece ilk kayıt olan için biriken bir havuz oluşmaz. Canlı bölüşümü `GET /qorechain/lightnode/v1/reward_pool` ile inceleyebilirsiniz.

Ödüllere hak kazanmak için bir hafif düğümün **zincir üzerinde kayıtlı, aktif** (kalp atışlarıyla canlılığını kanıtlayan) olması, en az minimum bağlı (bonded) stake'e sahip olması ve çalışma süresini minimumun üzerinde veya eşit tutması gerekir. Kayıt [Kayıt ve Lisanslama](/light-node/registration-and-licensing) sayfasında ele alınmıştır; ödüllerin kaydedilmesi, talep edilmesi ve izlenmesi ise [Ödüller ve İzleme](/light-node/rewards-and-monitoring) sayfasında ele alınmıştır.

## Nerede yayımlandı {#where-published}

| Ne | Nerede | Güncel sürüm |
| --- | --- | --- |
| Sürüm manifesti, ana ağ | `https://download.qore.host/mainnet/lightnode/latest.json` | 3.1.16 (`minCompatible` 3.1.9, kayıt açık) |
| Sürüm manifesti, test ağı | `https://download.qore.host/testnet/lightnode/latest.json` | 3.1.16 (`minCompatible` 3.1.9, kayıt açık) |
| İkili dosyalar | `https://download.qore.host/<net>/lightnode/v<version>/<file>` | Sürüm başına 12 dosya (SX ve UX, Linux, macOS ve Windows, amd64 ve arm64) artı `SHA256SUMS` |
| Kaynak ve sürümler | `github.com/qorechain/qorechain-lightnode` (Apache 2.0) | Sürüm `v3.1.16` (güncel) ve önceki etiketler; her biri 12 ikili dosyayı, `SHA256SUMS`, `lightnode-build.json` ve bir Android önizleme APK'sını taşır |
| Android | Yalnızca GitHub sürümüne eklenmiştir | Önizleme: zinciri takip eder, kayıt olmaz, kazanmaz |
| Docker | `ghcr.io/qorechain/qorechain-lightnode-sx` ve `ghcr.io/qorechain/qorechain-lightnode-ux`, herkese açık, etiketler `latest` ve `v<version>` (bkz. [SX Sürümü: Docker](/light-node/sx-edition#docker)) | `v3.1.16` |

İndirmeden önce bu tabloya güvenmek yerine ağınızın manifestindeki `version` değerini kontrol edin. Sürüm imzalama anahtarı ikili dosyaya gömülüdür; sizin kurmanız gereken bir şey yoktur.

## Sınırlar ve bilinen sorunlar {#limits}

- **Bir protokol hafif istemcisi değildir.** Düğüm, blok karmalarını uç noktalar arasında doğrular. Commit imzalarını, doğrulayıcı kümesi değişikliklerini veya bir güven süresini kontrol etmez; dolayısıyla zincirin uzlaşısını doğrulamaz. Yapılandırmadaki `trust_period` ve `max_clock_drift` kabul edilir ancak kullanılmaz.
- **Ödüller bir tavandır.** Düğüm başına sınır (30 günde 2.000 QOR) bir azami değerdir ve düğüm yalnızca havuza biriken tutarı ve yalnızca uygun olduğu sürece alır.
- **Kalp atışı bir canlılık imzasıdır.** Operatör anahtarının zamanında imzaladığını kanıtlar, tam yazılımın kesintisiz çalıştığını değil.
- **İtibar uyarıları.** Zincir v3.2.6'dan beri (ana ağ, 4 Kasım 2026) ana ağ doğrulayıcı başına itibar puanlarını sunar; böylece kontrol her iki ağda çalışabilir; 4 Kasım'da `GET /qorechain/reputation/v1/validator/<valoper>` ana ağda bağlı bir doğrulayıcı için 200 yanıtı verdi. v3.2.6'dan eski bir zincire karşı (veya zincirin puanlamadığı bir doğrulayıcı için) düğüm o tek kontrolü atlar ve bunu günlüğünde söyler. Jail edilmiş, aktif kümede olmayan ve düşük stake uyarıları buna bağlı değildir. 3.1.11'den önceki düğüm sürümleri başarısız bir itibar kontrolünü her beş dakikada bir kaydediyordu ve hiçbir şey için uyarı vermiyordu.
- **Kendini güncelleme 3.1.11 ile başlar.** 3.1.10 veya daha eski bir düğüm kendini güncellemez ve 3.1.16'nın bir kez elle kurulmasını gerektirir. Bir kapsayıcıda veya yazılamaz bir klasörde düğüm yalnızca yeni sürümleri duyurur.
- **Docker düğümleri kendilerini güncellemez.** Yeni bir sürümden haberdar edilirler ve güncelleme `docker compose pull && docker compose up -d` komutudur.
- **Android bir önizlemedir** ve kayıt olmaz veya kazanmaz.
- **Lisanslar.** Ana ağ hibeleri gruplar halinde elle imzalanır, bu yüzden ödeme ile kayıt arasında bir bekleme vardır. Test ağı lisansı hesap başına bir ve adres başına bir ile sınırlıdır.
- **Dashboard'da oluşturulmuş bir cüzdan bir düğüm çalıştıramaz**, seed'ini dışa aktarmadığınız sürece; çünkü düğümün elinizde bulunan anahtarlarla imzalaması gerekir.

## Sonraki adımlar

- [SX Sürümü](/light-node/sx-edition): sunucu daemon'unu kurun, yapılandırın ve çalıştırın.
- [UX Sürümü](/light-node/ux-edition): web panosu sürümünü çalıştırın.
- [Kayıt ve Lisanslama](/light-node/registration-and-licensing): bir lisans edinin ve zincir üzerinde kaydolun.
- [Ödüller ve İzleme](/light-node/rewards-and-monitoring): %3'lük payın nasıl kaydedildiği ve talep edildiği ve düğümü sağlıklı tutma yolları.
- [Tokenomik](/architecture/tokenomics): hafif düğüm ödül payının daha geniş ekonomiye nasıl uyduğu.
