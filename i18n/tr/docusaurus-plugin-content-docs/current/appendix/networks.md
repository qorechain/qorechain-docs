---
slug: /appendix/networks
title: Ağlar
sidebar_label: Ağlar
sidebar_position: 4
---

# Ağlar

QoreChain ağları için birleştirilmiş bir başvuru kaynağı — zincir tanımlayıcıları, EVM zincir kimlikleri, token birimi, adres önekleri, genel uç noktalar ve standart servis portları.

## Ağlara genel bakış

| | Mainnet | Testnet |
|---|---|---|
| **Durum** | Canlı | Aktif testnet |
| **Cosmos zincir kimliği** | `qorechain-vladi` | `qorechain-diana` |
| **EVM zincir kimliği (EIP-155)** | **9801** (onaltılık `0x2649`) | **9800** (onaltılık `0x2648`) |
| **Canlıya geçiş tarihi** | İlk herkese açık lansman 7 Haziran 2026. Zincir daha sonra yeniden başlatıldı: mevcut zincirin 1. bloğu 29 Haziran 2026, 17:03 UTC tarihlidir | 1 Temmuz 2026 (o tarihten beri kesintisiz; sıfırlama yok) |
| **Zincir sürümü** | v3.3.0 (4.881.500 yüksekliğinde uygulandı, 22 Aralık 2026, 22 numaralı yönetişim önerisi). v3.2.10, 9 Aralık 2026'da 4.653.500 yüksekliğinde uygulandı (21 numaralı hızlandırılmış yönetişim önerisi), v3.2.9, 26 Kasım 2026'da 4.420.000 yüksekliğinde (öneri 18), v3.2.8, 18 Kasım 2026'da 4.273.000 yüksekliğinde (öneri 17), v3.2.7, 12 Kasım 2026'da 4.164.600 yüksekliğinde (öneri 16), v3.2.6, 4 Kasım 2026'da 4.020.000 yüksekliğinde (öneri 15), v3.2.5, 29 Ekim 2026'da 3.906.833 yüksekliğinde, v3.2.4, 23 Ekim 2026'da 3.742.566 yüksekliğinde ve v3.2.3, 20 Ekim 2026'da 3.662.051 yüksekliğinde uygulandı | v3.3.0 (11.529.500 yüksekliğinde uygulandı, 8 Aralık 2026, 73 numaralı hızlandırılmış test ağı yönetişim önerisi ile; test ağı onu ilk aldı, ana ağ 22 Aralık 2026'da izledi). v3.2.10, 24 Kasım 2026'da 10.654.800 yüksekliğinde (öneri 43), v3.2.9, 20 Kasım 2026'da 10.424.000 yüksekliğinde (öneri 39), v3.2.8, 12 Kasım 2026'da 9.929.500 yüksekliğinde, v3.2.7, 6 Kasım'da 9.594.600 yüksekliğinde, v3.2.6, 27 Ekim'de 8.970.638 yüksekliğinde, v3.2.5, 26 Ekim'de 8.890.800 yüksekliğinde ve v3.2.4, 19 Ekim'de 8.337.253 yüksekliğinde uygulandı |
| **Blok süresi (ölçülen ortalama)** | yaklaşık 4,8 sn | yaklaşık 1,5 sn |
| **Doğrulayıcı blok imzaları** | Ed25519 ve 4,924,700 bloğundan (24 Aralık 2026) itibaren yanında ML-DSA-65; o bloktan itibaren zorunlu | Ed25519 ve 11,572,700 bloğundan (9 Aralık 2026) itibaren yanında zorunlu bir ML-DSA-65 imzası |
| **Sürüm manifestosu** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **Çerçeve** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **Minimum gaz fiyatı** | `0.1uqor` | `0.1uqor` |
| **Test tokenları** | Yok | Fest tokenları fUSD, fETH ve fBTC (değeri yoktur; bkz. [Faucet](/dashboard/faucet#fest-tokens)) |
| **Bağlantı kılavuzu** | [Mainnet'e Bağlanma](/getting-started/connecting-to-mainnet) | [Testnet'e Bağlanma](/getting-started/connecting-to-testnet) |

Her iki manifesto da yeni bir düğümün çalıştırması gereken sürüm için tek doğru kaynaktır. Her iki ağ da yönetişim üzerinden koordineli yükseltmeler alır; bu nedenle her manifesto, güncel sürümünün `upgradeHeight` değerini ve bir `minCompatible` sürümü taşır. Yeni bir düğümün her iki ağda da v3.3.0'a ihtiyacı vardır; paket, her ağın kendi manifestosunda adlandırılandır. 22 Aralık 2026'da okunduğunda mainnet manifestosunda `version` 3.3.0, `minCompatible` 3.2.10, `upgradeHeight` 4881500 ve paket `qorechaind-v3.3.0-linux-amd64.tar.gz` (109.615.585 bayt, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`) idi; testnet manifestosunda (o da 22 Aralık 2026'da okundu) `version` ve `minCompatible` 3.3.0, `upgradeHeight` 11529500 ve paket `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 bayt, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`) idi. Testnet her sürümü önce alır; bu nedenle iki ağdan birine katılan bir düğüm kendi manifestosunu izlemeye devam etmelidir. v3.2.10'da kalmış bir düğüm, mainnet'in 4.881.500 yüksekliğinde `UPGRADE "v3.3.0" NEEDED` hatasıyla durdu. Önceki okumalar: 11 Aralık 2026'da mainnet manifestosunda `version` 3.2.10, `minCompatible` 3.2.9, `upgradeHeight` 4653500 ve paket `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111.889.348 bayt, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`) idi; 29 Kasım 2026'da mainnet manifestosu `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111.751.202 bayt, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000), testnet manifestosu ise `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 bayt, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800) paketini adlandırıyordu; 19 Kasım 2026'da mainnet manifestosu paketi `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` olarak adlandırıyordu (107.091.599 bayt, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000); 12 Kasım 2026'da `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` adını taşıyordu (99.472.930 bayt, `upgradeHeight` 4164600); testnet manifestosu aynı paketi 7 Kasım 2026'da, testnet v3.2.7 çalıştırırken adlandırıyordu. Güncel paket adını ve sağlama toplamını manifestodan okuyun ve bkz. [Testnet'e Bağlanma](/getting-started/connecting-to-testnet). Bir ikili dosyayı ağlar arasında asla kopyalamayın.

## Genel uç noktalar {#public-endpoints}

Tüm genel uç noktalar HTTPS üzerinden sunulur.

| Servis | Mainnet | Testnet |
|---|---|---|
| Konsensüs RPC | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| Konsensüs WebSocket | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| Cosmos REST (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| EVM WebSocket | — | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (Solana uyumlu) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| Blok gezgini | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (Testnet'e geçiş yapın) |
| İndirmeler (ikili dosya / genesis / anlık görüntü) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
Genel ana ağ SVM uç noktası **salt okunurdur**. Test ağındaki SVM işlemleri için bkz. [Test Ağında SVM](/developer-guide/svm-testnet-v329). Yoğun veya üretim iş yükleri için kendi düğümünüzü çalıştırın — bkz. [Düğüm Çalıştırma](/developer-guide/running-a-node). Genel bir yerel (native) gRPC uç noktası yoktur (REST ana makineleri gRPC-web'e yanıt verir; bkz. [REST / gRPC Uç Noktaları](/api-reference/rest-grpc-endpoints)) ve genel bir mainnet EVM WebSocket'i yoktur. Genel EVM uç noktalarında `eth_getLogs` sorgu başına en fazla 10.000 bloğu kabul eder ve `txpool_content` devre dışıdır (kendi barındırdığınız bir düğüm tam ad alanını sunar); bkz. [eth_ Ad Alanı](/api-reference/json-rpc-eth_-namespace).
:::

### Genel konsensüs RPC'sindeki geçmiş {#rpc-history}

Genel konsensüs RPC düğümleri sınırlı bir geçmiş tutar ve blok ile işlem dizinleri, hizmet veren düğümün dizinlemeye en son başladığı yerden (durum eşitlemesiyle yeniden kurulan bir düğümde durum eşitleme yüksekliğinden) başlar, 1. bloktan değil. `/status` `earliest_block_height` değerini bildirir ve bunun altındaki bir `/block` isteği açık bir "not available" hatasıyla yanıtlanır. `/block_search` ve `/tx_search` böyle yapmaz: dizin başlangıcının altındaki yükseklikler için yapılan bir sorgu hata vermeden `total_count` `0` döndürür. Bu yüzden genel bir RPC'den gelen boş bir arama sonucu, o yüksekliklerde hiçbir şey olmadığını kanıtlamaz. Test ağında dizin şu anda genesis'ten birkaç milyon blok sonra başlar. Eksiksiz geçmiş için kendi çalıştırdığınız bir arşiv düğümünü sorgulayın (`pruning = "nothing"` ile ve işlem dizinleyicisi genesis'ten itibaren açık olarak) veya blok gezginini kullanın.

:::tip
Bir betik genel bir uç noktadan `403 Forbidden` alıyorsa, açıkça bir `User-Agent` başlığı ayarlayın (Python'un varsayılan `urllib` istemcisi engellenir; `requests`, `curl`, Node ve Go istemcileri olduğu gibi çalışır).
:::

:::caution SVM işlem hattı ana ağda kapalı, test ağında açık
`qorechain-vladi` üzerinde SVM yürütme hattı **kapalıdır** (29 Kasım 2026'da `GET /qorechain/svm/v1/params` `enabled` değerini `false` gösterdi). Bu, kendi düğümünüz üzerinden yapılan gönderimi de kapsar; bu nedenle orada Cosmos veya EVM arayüzlerini kullanın. `qorechain-diana` üzerinde hat **açıktır** (`enabled` `true`). Bkz. [SVM Geliştirme](/developer-guide/svm-development) ve [Test Ağında SVM](/developer-guide/svm-testnet-v329).
:::

## Genel uç noktalardaki sınırlar {#public-limits}

Genel ana makineler paylaşımlıdır, bu yüzden sınırları vardır. Bu sınırlar içinde çalışın ya da daha yoğun kullanım için kendi düğümünüzü çalıştırın ([Düğüm Çalıştırma](/developer-guide/running-a-node) sayfasına bakın).

- **İstek hızı.** Test ağı ana makineleri tek bir IP adresinden 60 saniyede 1.200 isteği kabul eder; bunun üzerinde adres 60 saniye boyunca engellenir.
- **SVM JSON-RPC.** `getSignaturesForAddress` çağrı başına en fazla 1.000 kayıt döndürür, bir toplu istek (batch) en fazla 100 istek içerir ve bir istek gövdesi en fazla 1 MB olabilir.
- **EVM filtreleri.** Bir istemci en fazla 16 filtre tutabilir. Sınır her iki ağda da kullanıcı başına sayılır (ana ağda 18 Kasım 2026 tarihli v3.2.8 yükseltmesinden beri).
- **JSON-RPC üzerinden EVM yürütme.** İşlem göndermeden bir kontrat çağırmak veya gas tahmini yapmak için EVM JSON-RPC ana makinesinde (`evm.qore.host`, `evm-testnet.qore.host`) `eth_call` ve `eth_estimateGas` kullanın. `eth_call`, `estimate_gas` ve tracing için `/cosmos/evm/vm/v1/` altındaki REST yolları ile bunların gRPC-web biçimleri genel uç noktalarda kullanılamaz ve 403 döner. Debug ve trace API'leri de genel uç noktalarda sunulmaz: bunlar için kendi düğümünüzü çalıştırın. Cosmos işlem simülasyonu (`/cosmos/tx/v1beta1/simulate`) kullanılabilir kalır, bu yüzden gas'i simülasyonla tahmin eden cüzdanlar, Keplr dahil, çalışmaya devam eder.

## Token ve adresler

| Öğe | Değer |
|---|---|
| **Görünen birim** | QOR |
| **Temel birim** | uqor (1 QOR = 10⁶ uqor) |
| **Arayüze göre ondalık basamaklar** | Cosmos **6** (`uqor`) · EVM **18** (wei tarzı; 1 uqor = 10¹² wei) · SVM **9** (lamports; 1 uqor = 1.000 lamports) |
| **HD coin türü (BIP-44)** | `118` |
| **Bech32 hesap öneki** | `qor` (ör. `qor1...`) |
| **Bech32 doğrulayıcı öneki** | `qorvaloper` (ör. `qorvaloper1...`) |

Üç arayüz **tek bir birleşik yerel QOR bakiyesi** sunar: aynı anahtar, `qor1...` (Cosmos), `0x...` (EVM) ve base58 (SVM) adres biçimleri altında aynı fonları kontrol eder.

## Standart portlar

Bunlar, kendiniz çalıştırdığınız bir QoreChain düğümünün sunduğu standart servis portlarıdır.

| Servis | Port |
|---|---|
| Cosmos RPC | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| EVM JSON-RPC | 8545 |
| EVM JSON-RPC (WebSocket) | 8546 |
| SVM (Solana uyumlu) JSON-RPC | 8899 |
| Prometheus metrikleri | 26660 |

## Uç noktalar ve erişim

- Düğüm bağlantısı, eşler, genesis ve anlık görüntüler için [Mainnet'e Bağlanma](/getting-started/connecting-to-mainnet) veya [Testnet'e Bağlanma](/getting-started/connecting-to-testnet) kılavuzunu izleyin.
- Bir uygulamadan programatik erişim için, ağ yapılandırmasını sizin yerinize çözümleyen [QoreChain SDK](/sdk/overview)'yı kullanın.
- Genel **blok gezgini** [explore.qore.network](https://explore.qore.network) adresindedir; [dashboard.qorechain.io](https://dashboard.qorechain.io) adresindeki Dashboard kendi gezgin görünümünü içerir ve testnet **Faucet**'ine oradan erişilebilir (bkz. [Dashboard Faucet](/dashboard/faucet)).
- Bu dokümantasyon [docs.qorechain.io](https://docs.qorechain.io) adresinde yayımlanmaktadır.

## MetaMask'e ekleme

Bir QoreChain ağını MetaMask gibi bir EVM cüzdanına eklemek için yukarıdaki EVM zincir kimliklerini kullanın — mainnet için **9801** ile `https://evm.qore.host`, testnet için **9800** ile `https://evm-testnet.qore.host` — blok gezgini URL'si olarak da `https://explore.qore.network` girin. Adım adım yönergeler için [Cüzdan Kurulumu](/getting-started/wallet-setup) sayfasına bakın.

## İlgili sayfalar

* [Mainnet'e Bağlanma](/getting-started/connecting-to-mainnet) — canlı `qorechain-vladi` ağına katılın.
* [Testnet'e Bağlanma](/getting-started/connecting-to-testnet) — Diana testnet'ine katılın.
* [Borsa ve Entegratör Kılavuzu](/developer-guide/exchange-integration) — entegratörler için para yatırma, çekme ve düğüm operasyonları.
* [Zincir Parametreleri](/appendix/chain-parameters) — kanonik zincir yapılandırması.
* [SDK'ya Genel Bakış](/sdk/overview) — ağ yapılandırmasını koddan çözümleyin.
