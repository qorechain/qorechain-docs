---
slug: /appendix/faq
title: SSS
sidebar_label: SSS
sidebar_position: 5
---

# Sıkça Sorulan Sorular

QoreChain hakkında dokümantasyondan yanıtlanan genel sorular. Her yanıt, ayrıntı için yetkili sayfaya bağlantı verir. SDK'ya özgü sorular için bkz. [SDK SSS](/sdk/faq).

### Ana ağ canlı mı?

Evet. QoreChain ana ağı (zincir `qorechain-vladi`, EVM zincir kimliği 9801) canlıdır (ilk olarak 7 Haziran 2026'da herkese açık olarak başlatıldı; zincir daha sonra yeniden başlatıldı ve mevcut zincirin 1. bloğu 29 Haziran 2026 tarihlidir). v3.3.0 sürümünü çalıştırır (22 Aralık 2026'da 4.881.500 numaralı yükseklikte 22 numaralı yönetişim önerisiyle uygulandı; v3.2.10, 9 Aralık 2026'da 4.653.500 numaralı yükseklikte 21 numaralı hızlandırılmış yönetişim önerisiyle uygulanmıştı; v3.2.9, 26 Kasım 2026'da 4.420.000 numaralı yükseklikte öneri 18 ile uygulanmıştı). Test ağı `qorechain-diana` 8 Aralık 2026'dan beri (11.529.500 numaralı yükseklik) v3.3.0 çalıştırır; 24 Kasım'dan itibaren 10.654.800 numaralı yükseklikte v3.2.10 çalışıyordu. Bkz. [Ağlar](/appendix/networks) ve [Ana Ağa Bağlanma](/getting-started/connecting-to-mainnet).

### Zincir kimlikleri ve EVM zincir kimlikleri nelerdir?

Ana ağ, EVM zincir kimliği **9801** (hex `0x2649`) olan Cosmos zinciri `qorechain-vladi`'dir; test ağı ise EVM zincir kimliği **9800** (hex `0x2648`) olan `qorechain-diana`'dır. Tam tablo için bkz. [Ağlar](/appendix/networks).

### İşlem ücretleri nasıl dağıtılır?

Ana ağda toplanan ücretler **%37 doğrulayıcılara, %30 yakmaya, %20 topluluk hazinesine, %10 stake edenlere ve %3 hafif düğümlere** bölünür. Bölüşüm, dönem (epoch) emisyonu dahil ücret toplayıcısındaki her şeye uygulanır. Test ağı şu anda farklı paylar kullanır (40 doğrulayıcılar, 10 yakım, 20 hazine, 12 stake edenler, 3 hafif düğümler, 15 geliştiriciler, 11 Aralık 2026'da okundu). Bkz. [Tokenomics](/architecture/tokenomics#fee-distribution).

### PRISM nedir?

PRISM, QoreChain Konsensüs Motoruna gömülü pekiştirmeli öğrenme optimizasyon katmanıdır. Ağ metriklerini gözlemler ve devre kesici güvenlik kontrolleri altında deterministik konsensüs parametresi ayarlamaları önerir. Bugün gözlem modunda çalışır: eğitilmiş bir politika yüklenmemiştir, bu yüzden hiçbir parametreyi değiştirmez. Bkz. [PRISM Konsensüs Motoru](/architecture/prism-consensus-engine).

### Çapraz zincir köprüsü canlı mı?

Hayır. Köprü modülü dağıtılmıştır, ancak 37 zincir yapılandırmasının tümü beklemededir ve hiçbir köprü işlemi oluşturulmamıştır. Ana ağda köprü doğrulayıcısı ve IBC kanalı yoktur. Test ağında test amacıyla kaydedilmiş üç köprü doğrulayıcısı ve genel test ağlarına giden on açık ICS-20 transfer kanalı vardır (11 Aralık 2026'da kontrol edildi). Köprü, 37 zincir yapılandırması ve en fazla 8 IBC karşı tarafı etrafında tasarlanmıştır; hedefleri tasarım niyeti olarak ele alın. Bkz. [Köprü Mimarisi](/architecture/bridge-architecture).

### Bir cüzdanı nasıl bağlarım?

Resmi [QoreX](/qorex/overview) cüzdanını kullanın veya EVM zincir kimliklerini (9801 ana ağ, 9800 test ağı) kullanarak bir EVM cüzdanına bir QoreChain ağı ekleyin. Bkz. [Cüzdan Kurulumu](/getting-started/wallet-setup).

### Test ağı tokenlarını nasıl alırım?

Dashboard'daki test ağı musluğunu kullanın. Bkz. [Dashboard Musluğu](/dashboard/faucet) ve [Test Ağına Bağlanma](/getting-started/connecting-to-testnet).

### fUSD, fETH ve fBTC nedir?

Yalnızca test ağında bulunan test tokenları (6, 18 ve 8 ondalıklı FestUSD, FestETH ve FestBTC); builder fest için oluşturuldular. Hiçbir değerleri yoktur, ana ağda bulunmazlar ve büyük/küçük harfe duyarlı `erc20:<contract address>` denominasyonlarıyla bank coin'i olarak tutulurlar. Test ağı Musluğu bunları bir QOR talebiyle birlikte gönderebilir. Bkz. [Fest test tokenları](/dashboard/faucet#fest-tokens).

### Bir düğümü, doğrulayıcıyı veya hafif düğümü nasıl çalıştırırım?

Tam düğüm için bkz. [Bir Düğüm Çalıştırma](/developer-guide/running-a-node). Doğrulayıcı için bkz. [Bir Doğrulayıcı Çalıştırma](/developer-guide/running-a-validator). Hafif düğüm için bkz. [Hafif Düğüm](/light-node/overview); hafif düğüm ödül programına kayıt açıktır ve lisansa bağlıdır, ayrıca 11 Aralık 2026'da her ağda dört hafif düğüm kayıtlıydı; ana ağda bunların üçü etkindi ([durum](/light-node/overview#reward-program-status)).

### QoreChain hangi imza şemasını kullanır?

QoreChain, klasik **secp256k1 (ECDSA)** ile kuantum sonrası **ML-DSA-87 (Dilithium-5)**'i birleştiren bir kuantum sonrası hibrit şema kullanır. Bu hibrit şema, Cosmos işlem yolunda varsayılan olarak zorunludur ve uygulama modu yönetişim tarafından kontrol edilir. EVM hattında imza secp256k1 olarak kalır ve bir hesabın ayrıca kayıtlı bir ML-DSA anahtarına ve açık bir yetkilendirme penceresine sahip olması gerekir (v3.2.0'dan beri). Bir hesap, ancak ML-DSA-87 anahtarını kaydettikten sonra kuantum sonrası korunur; bu ilk kayıt yalnızca klasik anahtarla imzalanır (belgelenmiş önyükleme), bu yüzden hesap önemli miktarda fon tutmadan önce kaydedin. Bkz. [Kuantum Sonrası Güvenlik](/architecture/post-quantum-security).

Blok imzalama ayrıdır. Ana ağda, 4,924,700 bloğundan (24 Aralık 2026) itibaren her doğrulayıcı Ed25519'un yanında ML-DSA-65 ile imzalar. O bloktan itibaren her doğrulayıcı oyu geçerli bir Ed25519 ve geçerli bir ML-DSA-65 imzası taşımalıdır ve yalnızca klasik oylar reddedilir. Bir blok, oy gücünün üçte ikisinden fazlasından kuantum sonrası imzalara ihtiyaç duyar. H bloğunun imzaları H+1 bloğunda, `pq_last_commit` alanında taşınır; bu nedenle [4,924,701 numaralı blok](https://rpc.qore.host/block?height=4924701) (24 Aralık 2026, 19:38:13 UTC) bunları taşıyan ilk bloktur. Test ağında ML-DSA-65 blok imzaları 11,572,700 bloğundan (9 Aralık 2026) beri açıktır. Bu yalnızca doğrulayıcı blok imzalarını kapsar: hafif istemcilerin ve IBC'nin gördüğü klasik commit değişmemiştir.

### EVM işlemim neden "no open EVM authorisation window" ile reddediliyor?

v3.2.0'dan itibaren EVM hattı, bir işlemi yalnızca kayıtlı bir kuantum sonrası anahtara ve açık bir yetkilendirme penceresine sahip bir hesaptan kabul eder. Hibrit ML-DSA-87 imzalı (FIPS 204) bir Cosmos hattı işlemiyle bir pencere açın, ardından yeniden deneyin. Bkz. [EVM yetkilendirme penceresi](/getting-started/first-transaction#evm-window).

### Ana ağda kaç doğrulayıcı var?

11 Aralık 2026'da sekiz bağlı (bonded) doğrulayıcı vardı ve yaklaşık 68,3 milyon QOR bağlanmıştı (aktif küme en fazla 100 doğrulayıcı alabilir). Test ağında dört tane var. Canlı kümeyi `https://api.qore.host` üzerinde `GET /cosmos/staking/v1beta1/validators` adresinden okuyun.

### Ne kadar blok süresi beklemeliyim?

Ana ağda yaklaşık 4,8 saniye, test ağında yaklaşık 1,5 saniye (ölçülmüş ortalamalar, 11 Aralık 2026). Blok süresi, doğrulayıcıların node yapılandırması tarafından belirlenir.

### xQORE kullanılabilir mi?

Henüz değil. Muhasebe modülü mevcut, ancak kilitleme ve kilit açma işlemleri canlı ağlara bağlanmış değil. Bkz. [Tokenomics](/architecture/tokenomics#x-xqore).

### QOR arzı sabit mi?

Genesis arzı 4.420.000.000 QOR idi. Staking emisyonu, 590.000.000 QOR'luk katı bir kümülatif üst sınır altında basılır (Ekim 2026'daki 10 numaralı yönetişim önerisinden beri dönem başına 86.000 QOR) ve yakımlar tokenları kalıcı olarak ortadan kaldırır. Bkz. [Tokenomics](/architecture/tokenomics#supply-and-emission).

### Bir rollup'ı nasıl oluştururum?

QoreChain Rollup Development Kit'i kullanın. Bkz. [Rollups](/rollups/overview) ve [Rollup Development Kit](/architecture/rollup-development-kit) mimari referansı.

### Bir dApp'i nasıl oluştururum?

QoreChain'in EVM, SVM ve QoreChain Native yürütme ortamlarında uygulama oluşturmaya yönelik genel SDK olan [QoreChain SDK](/sdk/overview)'i kullanın.

### Soruları nereye sorabilirim?

QCAIA topluluk botu, Discord ([discord.gg/qorechain](https://discord.gg/qorechain)) ve Telegram ([t.me/QoreChainCommunity](https://t.me/QoreChainCommunity)) üzerinde soruları yanıtlar. Bkz. [QCAIA Topluluk Botu](/qcaia/overview).


### Test ağı için bağımsız olarak işletilen ikinci bir EVM RPC var mı? {#testnet-second-evm-rpc}

Şu anda yok. `https://evm-testnet.qore.host`, `qorechain-diana` için tek genel EVM JSON-RPC'dir ve test ağının genel uç noktaları QoreChain ekibi tarafından işletilir. Bunları karşılaştırmak bağımsız işletmecileri değil, farklı arayüzleri kontrol eder.

Gerçekten bağımsız bir kontrol için JSON-RPC etkinleştirilmiş kendi test ağı düğümünüzü çalıştırın ve doğrudan onu sorgulayın. İkili dosya, genesis, eşler ve state sync [Test Ağına Bağlanma](/getting-started/connecting-to-testnet) sayfasındadır. State sync kullanın: genel sentry yalnızca son blokları tutar.

Hızlı çapraz kontroller için konsensüs RPC `https://rpc-testnet.qore.host` (bloklar, hash ile işlemler), REST `https://api-testnet.qore.host` (hesaplar, bakiyeler, modül durumu), EVM WebSocket `wss://evm-ws-testnet.qore.host` ve Testnet'e geçirilmiş [explore.qore.network](https://explore.qore.network) adresindeki gezgini kullanabilirsiniz.

### Bir EVM penceresi hâlâ etkinken yenisini açarsam ne olur? {#new-evm-window}

Yeni pencere etkin olanın yerine geçer; bu yüzden önce eskisini kapatmanız gerekmez. Bir hesabın aynı anda tek bir penceresi olur.

Yeni pencere `usedTxs` ve `usedValue` sıfır olarak başlar. Sona erme zamanı, `maxTxs` ve `maxValue` yalnızca yeni mesajdan gelir. Eski pencereden hiçbir şey devredilmez.

Kapsam da tümüyle değiştirilir. Yeni mesaj `allowed_targets` listeliyorsa pencere yalnızca bu adreslere yapılan işlemlere izin verir ve sözleşme oluşturmayı reddeder; bu yüzden böyle bir pencere açmadan önce dağıtımlarınızı bitirin. Yeni mesajda liste yoksa, eskisinde olsa bile yeni pencerede hiç liste olmaz. İşlemi yayınladıktan sonra sonucu EVM penceresi sorgusuyla veya `pqc_evm_window_opened` olayında kontrol edin. Bkz. [EVM Pencere Başvurusu](/developer-guide/evm-window-reference).

### CosmWasm sözleşmemin test ağında saklanmasını ve VM'ler arası çağrılar için izin almasını nasıl sağlarım? {#testnet-cosmwasm-allowlist}

Test ağında CosmWasm kodu yükleme yönetişimden geçer. Kod yüklemeyi açan, kodunuzu saklayan ve yüklemeyi yeniden kapatan bir öneri gönderin; öneri, daha önce kabul edilen önerilerle (örneğin 27 ve 50) aynı biçimde olsun. Başkalarının kontrol edebilmesi için kaynak kodu, yeniden üretilebilir bir derlemeyi ve wasm dosyasının sha256 değerini yayımlayın. Normal bir öneri 10 QOR depozito gerektirir ve oylaması 4 saat sürer. Hızlandırılmış bir öneri 50 QOR gerektirir, oylaması 1 saat sürer ve daha yüksek oranda evet oyu ister.

Kod saklandıktan ve sözleşmeniz için bir örnek oluşturulduktan sonra, öneri 40'ta olduğu gibi ikinci bir öneri onu VM'ler arası izin listesine ekler (`bridge_allowed_targets`, `bridge_target_pins` içinde bir sabitlemeyle). Yöneticisi yönetişim dışında biri olan bir sözleşme sabitlenmek zorundadır. Bu öneri modülün tüm parametrelerinin yerine geçer; bu yüzden güncel değerleri `https://api-testnet.qore.host/qorechain/crossvm/v1/params` adresinden kopyalayın ve kendi girdinizi ekleyin. Öneri yürütüldüğünde sözleşme zaten mevcut olmalıdır.

Test ağı doğrulayıcılarının öneriyi oylama bitmeden inceleyip oy verebilmesi için, öneriyi gönderdiğinizde numarasını festivalin builders kanalında paylaşın. Tam dosya ve komutlarla birlikte tüm adımlar [Sözleşmeler için Yönetişim Önerileri](/developer-guide/governance-proposals-contracts) sayfasındadır.

## İlgili

* [Ağlar](/appendix/networks) — zincir kimlikleri, portlar ve uç noktalar referansı.
* [QoreChain Nedir](/introduction/what-is-qorechain) — platform genel bakışı.
* [QCAIA Topluluk Botu](/qcaia/overview) — Discord ve Telegram'da soru sorun.
