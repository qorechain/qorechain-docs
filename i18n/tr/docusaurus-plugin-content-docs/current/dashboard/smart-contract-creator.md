---
slug: /dashboard/smart-contract-creator
title: Contract Studio
sidebar_label: Contract Studio
sidebar_position: 6
---

# Contract Studio

**Contract Studio** (kenar çubuğunda **Build**) üç adımlı tek bir akıştır: **Describe**, **Audit** ve **Deploy**. Ne istediğinizi sade bir dille anlatırsınız, QoreChain'in yapay zeka asistanı **QCAIA** sözleşmeyi yazar, siz onu denetlersiniz, ardından dağıtır veya kaynağını indirirsiniz. Ayrı Smart Contract Creator ve Contract Auditor girişlerinin yerini alır. Bir token, NFT koleksiyonu, kasa (vault) veya multisig için ilk taslağı isteyen ya da günlük olarak yazmadığı bir dilde sözleşme isteyen ve ardından sözleşmeyi kendisi inceleyip test eden ve dağıtan geliştiriciler içindir.

## Her sözleşme nerede çalışabilir {#availability}

Stüdyonun en üstündeki **Where it can run** tablosu her ağdan canlı olarak okunur. 22 Aralık 2026'da okunan hali:

| Sözleşme türü | Mainnet | Testnet |
| --- | --- | --- |
| EVM (Solidity) | Yayında | Yayında |
| QoreChain Native (CosmWasm) | Opens after governance vote | Testnet, yalnızca yönetişim onaylı kodlar |
| SVM (Solana programları) | Opens after governance vote | Testnet |
| Diğer zincirler | Yalnızca üretim ve denetim | Yalnızca üretim ve denetim |

**Opens after governance vote** yazan bir hücre, o ağın ilgili şeridi henüz açmadığı anlamına gelir. Kodu yine de üretebilir, denetleyebilir ve indirebilirsiniz.

:::tip Her zaman inceleyin ve test edin
Üretilen kod sağlam bir başlangıç noktasıdır, incelemenin yerine geçmez. Değerli bir şey dağıtmadan önce sözleşmeyi okuyun, [testnet](/getting-started/connecting-to-testnet) üzerinde test edin ve [Audit adımından](/dashboard/contract-auditor) geçirin.
:::

## Yenilikler {#innovations}

- **Hesap olmadan bir üretim.** İlk kez gelen bir ziyaretçi bir kez üretim yapabilir ve sözleşmenin tamamını görür. Bu, ziyaretçi başına ve genel bir günlük üst sınırla sınırlandırılmıştır. Ücretsiz deneme sonucunda **Deploy** yoktur ve **Edit** çalışmaz; sayfa bunun ardından **Create a free account** seçeneğini sunar.
- **Oturum açıkken her UTC gününde bir ücretsiz üretim.** Her UTC gününün ilk üretimi her iki ağda da ücretsizdir. Bundan sonra testnet üzerinde her üretim, "Generation Cost" bilgisini gösteren bir "Confirm Contract Generation" iletişim kutusundan sonra test cüzdanınızdan test QOR ile ödenir. Mainnet'te Kontrol Paneli hiçbir anahtar tutmaz; bu nedenle sonraki üretimler bir sonraki UTC gününe kadar reddedilir.
- **Her şeyi dolduran başlangıç örnekleri.** **Token**, **NFT collection**, **Locked vault** ve **2-of-3 multisig**; her biri eksiksiz bir istem doldurur, hedefi QoreChain olarak ayarlar ve bir şablon seçer. "PQC Token" ve "PQC NFT" şablonları, ML-DSA-87 ile imzalayan hesaplar için sözleşmeleri tanımlar.
- **17 hedef blok zinciri,** her birinin kendi şablonları ve "Custom (describe in prompt)" seçeneği vardır: QoreChain, Cosmos, Ethereum, Solana, Avalanche, NEAR, Polygon, BSC, TON, Cardano, Polkadot, Tezos, Arbitrum, Optimism, Sui, Aptos ve Tron.
- **Mainnet EVM üzerinde emanetsiz (non-custodial) dağıtım.** Kontrol Paneli sözleşmeyi derler ve **imzasız** dağıtım verisini döndürür. Cüzdanınız onu imzalayıp yayınlar, Kontrol Paneli de adresi sonradan kaydeder. Cüzdanın kayıtlı bir post-kuantum anahtarına ve açık bir EVM penceresine ihtiyacı vardır; bunları onay verdiğinizde **QoreX browser extension** sağlar ([aşağıya](#deploy-mainnet) bakın).
- **Testnet üzerinde onaylı QoreChain Native sözleşmeleri.** Testnet festi sırasında sözleşme yüklemeleri yönetişim yoluyla incelenir; bu yüzden üretilen kod yüklenmez. Onaylı bir sözleşmeyi örneklendirirsiniz (instantiate); liste zincirden canlı okunur: CW20 token (cw20-base), NFT collection (cw721-base), Member group (cw4-group), Multisig (cw3-fixed-multisig) ve Counter example (qore-counter). Instantiate mesajı önceden doldurulur ve düzenlenebilir.
- **İletişim kutusunda derleme geri bildirimi.** Hatalar satır içinde gösterilir, iletişim kutusu çıkarsayamadığı yapıcı (constructor) argümanlarını sorar ve token alanları koddan veya istemden önceden okunur.
- **Varsayılan olarak özel, herkese açıkken fork edilebilir.** Sahibi **Public** veya **Private** arasında geçiş yapar; herkese açık bir sözleşmenin sahibi olmayan biri onu **Fork** edebilir.

## Nasıl kullanılır {#how-to-use}

### Bir sözleşme üretin

1. **Contract Studio** öğesini açın. **Describe** adımından başlarsınız.
2. **Bir örnekle başlayın veya kendinizinkini tanımlayın.** "Or start from an example:" altında bir başlangıç örneği seçin ya da kendi açıklamanızı **Contract Description** alanına yazın. Ne kadar spesifik olursanız, sonuç o kadar iyi olur.
3. **Target Blockchain** öğesini seçin. Dil ve kategori bunun altında gösterilir ("Language: ... | Category: ..."). Zinciri değiştirmek o zincirin ilk şablonunu otomatik olarak seçer; bu nedenle sonucu yalnızca açıklamanızın belirlemesini istiyorsanız **Contract Type** içinde **Custom (describe in prompt)** öğesini kendiniz seçin.
4. Yalnızca oturum açıkken: bir **Generation Tier** seçin (Standard veya Premium). Premium mainnet'te kullanılamaz.
5. **Generate Smart Contract** öğesini seçin. Oturum açıkken bir "Confirm Contract Generation" iletişim kutusu gelir ("Generation Cost" bilgisini ve bugünkü ücretsiz hak durumunu gösterir). Sonuç "Generated by QCAIA Standard" olarak etiketlenir.

### Sonucu inceleyin

Sözleşme, aşağıdaki eylemlerle birlikte söz dizimi vurgulamalı bir görünümde gösterilir:

- [Audit adımına](/dashboard/contract-auditor) götüren **Audit this contract**,
- **Deploy** (**Deploy** adımında),
- **Edit Now**,
- **Download File** (seçilen zincir için doğru biçimde),
- **Copy Code**.

Ayrıntılar ve kullandığınız istem sonuçta değil, sözleşmenin kendi sayfasında (aşağıda) yer alır.

### Sözleşme sayfası

Kaydedilen her sözleşmenin `/smart-contract-creator/<id>` adresinde bir sayfası vardır: Copy, **Public / Private**, Download, Edit veya Fork, bir istatistik satırı (Created, Lines, Size, Gen Time, Tokens, AI Model), "Generation Prompt" ve "Download from Cloud" (bağlantı 24 saat sonra sona erer). Herkese açık bir sözleşme için bile sözleşme sayfasını açmak oturum açmayı gerektirir.

**Edit** sayfası **Save Changes** (sahibi için) veya **Save as New Contract** (fork ederken) ile birlikte **Deploy** seçeneğini sunar. **Export PDF** eylemi sonuçta değil, Profilinizdeki sözleşme listesinde bulunur.

### Sözleşmenizi dağıtın {#deploy}

Deploy stüdyonun üçüncü adımıdır; kayıtlı bir sözleşme düzenleme sayfasından da dağıtılabilir. Denetim önerilir ancak **Skip the audit** ile atlayabilirsiniz. Audit ve Deploy oturum açmayı gerektirir. İletişim kutusu "Target: TESTNET ... 9800" veya "Target: MAINNET ... 9801" başlıklı bir bant gösterir.

#### Mainnet üzerinde (EVM), emanetsiz {#deploy-mainnet}

Kontrol Paneli anahtarlarınızı asla tutmaz ve sizin adınıza asla imza atmaz.

1. Başlık **Mainnet** üzerindeyken, QoreChain EVM üzerinde çalışan bir sözleşme için **Deploy** adımını açın (veya kayıtlı bir sözleşmede **Deploy** öğesini seçin).
2. **QoreX browser extension** kullanın. Dağıtımı onayladığınızda ML-DSA-87 anahtarınızı tutar ve EVM yetkilendirme penceresini kendisi açar. QoreX telefon uygulaması bu iletişim kutusundan henüz dağıtım yapamaz.
3. QoreChain üzerindeki her EVM işlemi, gönderenin kayıtlı bir ML-DSA-87 anahtarına ve etkin bir EVM yetkilendirme penceresine sahip olmasını gerektirir. MetaMask gibi başka bir enjekte cüzdan post-kuantum imzayı ekleyemez; bu yüzden yalnızca hesapta ikisi de zaten varsa ve pencere sözleşme oluşturmaya izin veriyorsa çalışır. Aksi halde Kontrol Paneli hiçbir şey imzalanmadan reddeder (bkz. [MetaMask ile Gönderme](/dashboard/wallet#send-metamask)).
4. "Confirm in your wallet..." mesajını bekleyin ve ağı, gas'i ve veriyi inceleyin. Gas limiti hiçbir zaman zincirin `tx_max_gas` değerini aşmaz (v3.3.0'dan itibaren 16,777,216); daha fazlasına ihtiyaç duyan bir sözleşme tek bir işlemde dağıtılamaz.
5. Onaylandığında, Kontrol Paneli sözleşme adresini kayıtlı sözleşmelerinizin yanına kaydeder.

Mainnet'te QoreChain Native ve SVM dağıtımları açık değildir: stüdyo **Opens after governance vote** gösterir ve kaynağı indirebilirsiniz.

#### Testnet üzerinde, tek tıkla {#deploy-testnet}

- **EVM:** **Deploy to Testnet** öğesini seçin. Kontrol Paneli'nin test cüzdanı dağıtımı imzalar ve gönderir; başarı durumunda "Deployed on Testnet" gösterilir. Mainnet'e geçmeden önce [Faucet](/dashboard/faucet) tokenlarıyla yineleme yapın.
- **QoreChain Native:** testnet festi sırasında sözleşme yüklemeleri yönetişim yoluyla incelenir; bu yüzden ürettiğiniz kodu yüklemek yerine onaylı bir sözleşmeyi örneklendirirsiniz. Açılan pencerede:
  1. Bir **Approved contract** seçin. Liste zincirden canlı okunur ve şu anda CW20 token (cw20-base), NFT collection (cw721-base), Member group (cw4-group), Multisig (cw3-fixed-multisig) ve Counter example (qore-counter) sunar.
  2. **Instantiate message (JSON)** alanını kontrol edin. Token alanlarınızdan önceden doldurulur ve düzenlenebilir; Kontrol Paneli'nin tanımadığı onaylı bir kod boş bir mesajla görünür.
  3. **Label \*** alanını ayarlayın, ardından **Instantiate on Testnet** öğesini seçin. Testnet cüzdanınızla imzalanır ve sonuç, sözleşme adresini ve işlemi gösterir.
  
  Özel sözleşmeler QoreChain EVM'ye (Solidity) gider. Kod yüklemeye yönetişimin karar verdiği yerlerde stüdyo ayrıca **Propose this code** seçeneğini sunar; bu, derlenmiş `.wasm` dosyanızı bir depozito ile yönetişim teklifi olarak gönderir.
- **SVM:** **Deploy** adımında bir Solana programı bulutta derlenir (yaklaşık 1 ila 2 dakika) ve testnet SVM şeridine dağıtılır.
- Başka bir EVM zinciri (Polygon, BSC, Arbitrum vb.) için yazılmış bir sözleşme o zincirin kendi ağına değil, QoreChain EVM'ye dağıtılır; diğer EVM olmayan zincirler için sözleşmeler yalnızca üretilebilir, denetlenebilir ve indirilebilir.

**Minimal örnek (testnet):** **Token**, **Generate Smart Contract**, Confirm seçeneklerini seçin, **Audit this contract** öğesini seçin veya doğrudan **Deploy** adımına geçin, "CW20 token (cw20-base)" seçin, Label olarak `my-token` girin, **Instantiate on Testnet**.

### Paylaşın ve yeniden kullanın

Sözleşmeler **varsayılan olarak özeldir**. Sahibi olarak, bir sözleşmeyi diğer oturum açmış kullanıcıların açıp fork edebilmesi için **Public** olarak ayarlayın, geri çekmek için tekrar **Private** yapın. **Fork**, herkese açık bir sözleşmeyi oradan devam etmeniz için hesabınıza kopyalar.

## Nasıl erişilir {#how-to-access}

- **URL:** [dashboard.qorechain.io/smart-contract-creator](https://dashboard.qorechain.io/smart-contract-creator) (ayrıca ana sayfadaki **Create Smart Contract**). `/audit` adresi artık Audit adımını açar: `/smart-contract-creator?step=audit`.
- **Hesap:** açılış sayfası ve bir ücretsiz üretim hesap olmadan çalışır. Diğer her şey (sonraki üretimler, kayıtlı sözleşmeler, sözleşme ve düzenleme sayfaları, dağıtım) oturum açmayı gerektirir; bkz. [Oturum açma](/dashboard/overview#sign-in).
- **Ağ:** üretim her ikisinde de çalışır. Testnet dağıtımları Kontrol Paneli test cüzdanınızı kullanır; mainnet EVM dağıtımları kendi cüzdanınızı kullanır.
- **Maliyetler:** her UTC gününün ilk üretimi ücretsizdir. Bundan sonra testnet üretimleri test QOR ile ödenir; mainnet üretimleri bir sonraki UTC gününü bekler. Dağıtımlar ağ gas'i öder.

## Nerede yayımlandığı {#where-published}

| Yüzey | Adres | Ağlar |
| --- | --- | --- |
| Contract Studio ve kayıtlı sözleşmeler | `dashboard.qorechain.io/smart-contract-creator` | Her iki ağda üretim |
| EVM dağıtımı | Deploy adımı ve düzenleme sayfası | Testnet tek tıkla; mainnet kendi cüzdanınızdan |
| QoreChain Native dağıtımı | Deploy adımı ve düzenleme sayfası | Testnet, onaylı kodlar; mainnet yönetişim oylamasından sonra |
| SVM dağıtımı | Deploy adımı ve düzenleme sayfası | Testnet; mainnet yönetişim oylamasından sonra |

## Sınırlar ve bilinen sorunlar {#limits}

- **Sunulmayanlar:** yönetişim açana kadar mainnet'te QoreChain Native ve SVM dağıtımları, diğer zincirlerin herkese açık ağlarına dağıtım, QoreX telefon uygulamasından dağıtım ve mainnet'te Premium.
- **Testnet Native dağıtımları** yalnızca yönetişimce onaylanmış kodları örneklendirir; ürettiğiniz kaynak kod yüklenmez.
- **Ücretsiz deneme sonuçlarında** Deploy ve Edit yoktur.
- Dağıtmadan önce **her şeyi inceleyin**; üretilen kod hatalar içerebilir.

## İlgili

- [Contract Studio: Denetim](/dashboard/contract-auditor) - bir sözleşme üzerinde güvenlik analizi çalıştırın.
- [EVM Geliştirme](/developer-guide/evm-development) - sözleşmeleri QoreChain'in çalışma zamanlarına dağıtma.
- [CosmWasm Geliştirme](/developer-guide/cosmwasm-development) - QoreChain Native çalışma zamanı.
