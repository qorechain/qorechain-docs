---
slug: /qorex/dapp-browser
title: dApp Tarayıcısı
sidebar_label: dApp Tarayıcısı
sidebar_position: 7
---

# dApp Tarayıcısı (mobil)

QoreX, QoreChain uygulamalarını cüzdandan çıkmadan kullanabilmeniz için uygulama içi bir **dApp tarayıcısı** içerir ve her imza açıkça onaylanır. Başka hiçbir şey kurmadan bir web uygulaması kullanmak isteyen mobil kullanıcılar ve uygulamalarını mobil cüzdanın içinde test eden geliştiriciler içindir.

## Yenilikler {#innovations}

- **Site başına bir onay, her zaman iptal edilebilir.** Her köken ayrı ayrı onaylanır; bağlı siteler bu cihazda, cüzdan başına kaydedilir ve herhangi birini [Paramın korunması](/qorex/security-and-recovery#protection) ekranından iptal edebilirsiniz.
- **Çözümlenmiş, biyometrik korumalı imzalar.** Her imza, yükü çözümlenmiş olarak kendi onayına sahiptir; QoreX'in çözümleyemediğini reddeder.
- **`signAndBroadcast`.** Bir sayfa mesajları gönderir; QoreX bunları gösterir, yalnızca cüzdanın üretebildiği ML-DSA-87 katmanını ekler ve yayınlar.
- **Tarayıcıda EVM ve mesaj imzalama.** EVM dApp'leri QoreChain'de mesajları, typed data'yı ve işlemleri imzalayabilir; her birinin ne yaptığı önce çözülüp simüle edilir ve herhangi bir sayfa, ML-DSA-87 yarısı da taşıyan bir mesaj imzası isteyebilir.
- **Bir bağlantıdan sayfa açın.** Bir `browse` bağlantısı sayfanızı doğrudan dApp tarayıcısında açar ve başlangıç sayfası favori ve son sitelerinizi cihazda tutar.
- **Devralmadan keşif.** QoreX kendini EIP-6963 ile duyurur ve başka bir cüzdanın `window.ethereum` veya `window.keplr` değerinin üzerine asla yazmaz.

## Nasıl erişilir {#how-to-access}

dApp tarayıcısı mobil uygulamanın bir parçasıdır: App Store'dan (iOS 15.1 veya üzeri) ya da Google Play'den (Android 7.0 veya üzeri) kurun; bağlantılar [genel bakışta](/qorex/overview#how-to-access) bulunur. Hesap gerektirmez. Masaüstü dApp'ler için [Tarayıcı Uzantısı](/qorex/browser-extension)'nı kullanın.

## Bir dApp'e bağlanma {#how-to-use}

Home sekmesinden **dApp tarayıcısını** açın ve bir uygulamaya gidin. dApp'in adresini **Enter a dApp URL** kutusuna yazın veya yapıştırın (yalnızca `https://` adresleri bağlanır). QoreX, sağlayıcılarını sayfaya `window.qorex` olarak enjekte eder - bir QoreChain Native sağlayıcısı (`signAndBroadcast`, `signDirect` ve mesaj imzalama dahil), bir EVM sağlayıcısı ve bir Solana sağlayıcı nesnesi - ayrıca EIP-6963 aracılığıyla da kendini duyurur. `window.ethereum` değerini yalnızca başka hiçbir cüzdan ayarlamadığında ayarlar ve başka bir cüzdanın üzerine asla yazmaz. `window.keplr` takma adı yoktur. Geliştiriciler: [Bir dApp'i QoreX ile entegre edin](/qorex/dapp-integration) sayfasına bakın.

### Favori ve son siteler {#favourites}

Tarayıcının başlangıç sayfası **Favoriler** ve **Son ziyaret edilenler** sitelerinizi (son 8 tanesi) listeler. Açık sayfayı favori olarak tutmak için adres çubuğundaki yıldıza dokunun (kaldırmak için yeniden dokunun) ve listeye dönmek için ana sayfa düğmesini kullanın. **Temizle**, son siteler listesini boşaltır. Bir [browse bağlantısından](#browse-links) açtığınız sayfa da ziyaret sayılır. Her iki liste de bu telefonda kalır ve sayfanın sorgu veya parça (fragment) kısmı olmadan kaydedilir.

### Bir bağlantıdan sayfa açma {#browse-links}

Web'deki bir bağlantı dApp tarayıcısında bir sayfa açabilir: `https://link.qore.network/browse?url=<encoded https address>` veya `qorex://browse?url=<encoded https address>`. QoreX önce dApp tarayıcısını açan biyometrik istemi gösterir. Bir alan adı üzerinde `https://` olmayan ya da port, kullanıcı adı, IP adresi veya `localhost` içeren bir adresi reddeder. Bağlantı sayfaya hiçbir şey vermez: sayfa yine de bağlanmayı istemek zorundadır ve her imza yine onay ekranından geçer. Telefonda cüzdan yoksa uygulama ilk kurulum ekranında kalır. [Bir hizmetin üretebileceği bağlantılar](/qorex/dapp-integration#links) bölümüne bakın.

- **Bağlanma**, **köken başına bir onay** gerektirir. Onaylamak, o siteye yalnızca genel adresinizi açıklar.
- **Her imza**, kendi biyometrik korumalı onayına sahiptir ve yükün **çözümlenmiş** olması sayesinde neyi imzaladığınızı tam olarak görebilirsiniz - **kör imzalama yoktur**.
- **Bağlantılar siz iptal edene kadar sürer.** 1.2.5'ten itibaren sitenin adresi bu cihazda, cüzdan başına kaydedilir. Bağlı siteleri [Paramın korunması](/qorex/security-and-recovery#protection) ekranında görün ve iptal edin. Bir bağlantı tek başına hiçbir şeyi imzalamaz: her imza yine kendi onayını gerektirir.
- **Yerel işlemler `signAndBroadcast` üzerinden geçer:** QoreX her mesajı, ücreti ve imzalayan hesabı gösterir, ML-DSA-87 katmanını ekler ve yayınlar. Bkz. [Onay penceresinin gösterdikleri](/qorex/security-and-recovery#approvals).
- **EVM dApp'leri** QoreChain'de `personal_sign`, typed data ve işlem isteyebilir. Onay bunları çözer ve ağın izin verdiği ölçüde işlemin bakiyenize ne yaptığını gösterir. QoreChain'in EVM lane'inde onay ayrıca işlemin ihtiyaç duyduğu kısa yetkilendirme penceresini açar ve pencerenin kabul ettiği her sözleşmeyi adıyla belirtir; bkz. [EVM erişim penceresi](/qorex/security-and-recovery#evm-window). Bu lane'de yalnızca MetaMask'tan içe aktarılan hesaplar gönderim yapabilir.
- **Mesaj imzalama:** bir sayfa sizden bir mesaj imzalamanızı isteyebilir; önce mesajın tamamını görürsünüz. 1.2.6'dan itibaren `personal_sign` yalnızca okunabilir metin imzalar: okunabilir metin olmayan baytlar veya tam 32 baytlık bir mesaj reddedilir (bkz. [EVM dApp'leri](/qorex/dapp-integration#evm)).
- **Ağ:** bir sayfa ağı değiştiremez. Ağı QoreX'in içinden değiştirin (aşağıdaki ayarlara bakın); sayfa da cüzdanla aynı ağda olmalıdır.

## Q-Day Scanner

Home sekmesindeki hızlı düğmelerden ayrıca **Q-Day Scanner**'ı da açabilirsiniz: bir maruziyet raporu almak için herhangi bir Bitcoin veya Ethereum adresi girin. Bkz. [Güvenlik ve Kurtarma](/qorex/security-and-recovery#q-day-scanner).

## Ayarlar hızlı başvurusu

**Settings** içindeki diğer kullanışlı girdiler:

- **Security** → [Güvenlik ve Kurtarma](/qorex/security-and-recovery)
- **Language** - varsayılan olarak telefonu izler; 10 dil
- **Take the tour again** - QoreX'in ne yaptığını ve her şeyin nerede olduğunu anlatan beş kısa kart
- **Coins and networks** - cüzdanın bugün tutabildiği ve gönderebildiği her şey
- **Wallets** - bu telefondaki birden fazla kurtarma ifadesi - bkz. [Birden fazla cüzdan](/qorex/getting-started#several-wallets)
- **Your accounts** ve **Your addresses** → [Hesap ve Dashboard](/qorex/account-and-dashboard)
- **Claim your @handle** ve **Linked account** → [Hesap ve Dashboard](/qorex/account-and-dashboard)
- **Use testnet (developers)** - `qorechain-diana` test ağına geçer (EVM chain ID 9800); uygulama yeniden başlatılmadan canlı olarak yeniden bağlanır. Varsayılan her zaman mainnet'tir. Testnet bakiyeleri USD değeri göstermez.
- **Geliştirici modu** - varsayılan olarak kapalıdır; QoreChain üzerinde geliştirme yapanlar için araçlar içeren bir **Geliştirici** sekmesi ekler. Bkz. [Geliştirici modu](/qorex/developer-mode).
- **Portfolio animation** - Aurora arka planını açıp kapatır.
- **Delete account** → [Hesabınızı silin](/qorex/account-and-dashboard#delete-account)
- **Connected to** - etkin ağı ve zincir kimliğini gösterir.

## Platform notları

- **iOS** (iOS 15.1 veya üzeri) - Face ID (ilk kullanımda bir kullanım istemi görünür), bir Secure Enclave kasası, sistem kimlik doğrulama sayfası üzerinden oturum açma ve cihaz bağlama ile QR taraması için bir kamera izni.
- **Android** (Android 7.0 veya üzeri) - StrongBox Keystore ile BiometricPrompt, `qorex://` akışları (kimlik doğrulama geri çağrısı, connect, tx, link) için kayıtlı derin bağlantılar ve cihaz bağlama için bir kamera izni.

Masaüstü dApp'ler için bunun yerine [Tarayıcı Uzantısı](/qorex/browser-extension)'nı kullanın.

## Nerede yayımlanır {#where-published}

dApp tarayıcısı QoreX mobil uygulamasının içinde gelir (App Store ve Google Play); mağaza sayfaları ve güncel sürümler için [Nerede yayımlanır](/qorex/overview#where-published) bölümüne bakın. Ayrı bir indirme değildir.

## Sınırlar ve bilinen sorunlar {#limits}

- Yalnızca `https://` adresleri bağlanır.
- Uygulama içi tarayıcı yalnızca QoreChain'in etkin ağında imzalar ve yalnızca EVM `connect` olayını yayar: hesap veya ağ değiştirmek için kapatılır. Solana işlemlerini imzalamaz ve Ethereum ağı yoktur.
- `window.qorex.native` Keplr tarzıdır, Keplr'ın yerine geçen bir bileşen değildir ve `window.keplr` takma adı yoktur. Amino imzalama reddedilir.
- Q-Day Scanner, sosyal kurtarma ve Legacy uygulamadadır, uzantıda değildir.
