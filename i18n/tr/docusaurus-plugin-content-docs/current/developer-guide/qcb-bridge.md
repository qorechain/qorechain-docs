---
slug: /developer-guide/qcb-bridge
title: "QCB: Kendi Hafif İstemcilerine Sahip QoreChain Köprüsü"
sidebar_label: QCB Köprüsü
---

# QCB: Kendi Hafif İstemcilerine Sahip QoreChain Köprüsü {#qcb}

QCB (QoreChain Bridge), varlıkları QoreChain ile Ethereum, Base, BNB Chain ve Solana arasında taşır. Tasarlandığı varlıklar ETH, USDC, USDT, WBTC, BNB ve SOL'dur. Bu zincirlerin her birinde yatırılan coinleri bir kasa tutar ve QoreChain karşılığında köprülenmiş bir token basar.

:::caution Durum
**QCB, v3.3.0'a yerleşik olarak gelir ve ana ağda yönetişim yoluyla adım adım açılır.** Ana ağda yükseltme anında kapalıdır: ayrı yönetişim oylamaları söyleyene kadar hiçbir rota açık değildir ve hiçbir varlık listelenmemiştir. Yazılım olarak **şu anda test ağında canlıdır**, ancak test ağında da her rota hâlâ `pending` durumundadır ve para yatırma kapalıdır ([Test ağı durumu](#testnet-state) bölümüne bakın). Biri size bir adresin QCB kasası olduğunu söylediği için o adrese coin göndermeyin. Yönetişim sayfasına ve resmi köprü sayfasına bakın, asla bir sohbetten gelen bağlantıya değil.
:::

## QCB'yi farklı kılan nedir {#innovations}

- **QoreChain diğer zinciri kendisi doğrular.** Ethereum rotası için QoreChain, Ethereum'un kendi hafif istemcisini çalıştırır. Bir yatırmanın gerçekleştiğini söylemek için üçüncü bir tarafa güvenmez.
- **Kuantum sonrası komite zorunludur.** Her yatırma ayrıca ML-DSA-87 ile imza atan bir köprü doğrulayıcıları komitesi tarafından tasdik edilmelidir. Kuantum sonrası imzacıların asgari sayısı bir zincir ayarıdır ve komite büyüklüğüyle birlikte artar.
- **İki tür kanıt uyuşmalıdır.** Bir yatırma, yalnızca komite tasdiki ve rotanın bağımsız kanıtı birlikte mevcut olduğunda hesaba geçer. Biri eksikse yatırma bekler. Asla geçirilmez.
- **Harici ağlar yalnızca ek bir etkendir.** Wormhole gibi bir hizmet, bir rotaya ek kontrol olarak eklenebilir. Komitenin veya rotanın kendi kanıtının yerini asla alamaz.
- **Güven değişiklikleri bilerek yavaştır.** [Güvenlik](#safety) bölümüne bakın.

## Hafif istemciler {#light-clients}

| Rota | QoreChain bir yatırmayı nasıl doğrular |
| --- | --- |
| Ethereum | BLS12-381 imzalarına sahip bir sync-committee hafif istemcisi. Yatırma makbuzu, saklanan ve kesinleşmiş bir Ethereum başlığına karşı SSZ ve Merkle kanıtlarıyla ispatlanır. |
| Base | OP stack üzerinden Ethereum'a bağlanır: yatırma, Base'in Ethereum üzerindeki uzlaşmasına karşı, Ethereum hafif istemcisi aracılığıyla okunarak ispatlanır. Bu nedenle Base yatırmaları diğerlerinden daha yavaştır. |
| BNB Chain | BNB Chain'in hızlı kesinleşmesi için bir hafif istemci. |
| Solana | Solana üzerindeki QoreChain'in kendi kasa programı; aynı kuantum sonrası tasdik kurallarına bağlıdır. |

Ethereum hafif istemcisi şöyle çalışır:

1. QoreChain, kesinleşmiş Ethereum başlıklarını saklar. Her biri yalnızca Ethereum'un sync committee'sinin yeterli imzasını taşıyorsa kabul edilir.
2. Herkes bir başlık güncellemesi (`MsgUpdateEthLightClient`) gönderebilir. Zincir imzaları kontrol eder, dolayısıyla gönderene güvenilmez ve zinciri ileri taşımayan bir güncelleme reddedilir.
3. Bir yatırma, saklanan bir başlığa karşı ispatlanır: kasanın yatırma olayı kesinleşmiş bir blokta olmalı ve tutar, token, alıcı ve nonce komitenin tasdik ettiğiyle eşleşmelidir.
4. Ethereum, hafif istemcinin bilmediği bir fork planlarsa, istemci bir QoreChain sürümü onu öğrenene kadar o fork'tan sonrası için güncelleme kabul etmeyi durdurur. Tahmin etmek yerine bekler.

Base, BNB Chain ve Solana için bu sayfa yalnızca tasarımı özet olarak anlatır. Nelerin yapılandırıldığı için test ağındaki canlı rota verilerini okuyun (aşağıda).

## Güvenlik {#safety}

- **Rota başına limitler.** Her varlığın tek transfer, günlük ve toplam basılan miktar için limitleri vardır. Ana ağda köprü yöneticisi bunları yalnızca düşürebilir; yönetişim tavanının üzerine çıkarmak bir oylama gerektirir.
- **Zaman kilitli kasalar.** Bir kasadan çıkışlar bir gecikmeden geçer; bu sırada koruyucular iptal edebilir.
- **Güven değişiklikleri için gecikmeli yönetişim.** Rotalarda, varlıklarda ve komitelerde yapılan değişiklikler bir zaman kilidinin arkasına kuyruğa alınır (test ağında `172800` saniye, 20 Aralık 2026'da okundu) ve beklerken incelenebilir (`qcb-pending-changes`). Yalnızca bir ayarı sıkılaştıran köprü yöneticisi değişiklikleri istisnadır.
- **Devre kesici ve koruyucular.** Bir koruyucu bir rotayı anında durdurabilir. Yeniden yalnızca yönetişim açabilir.
- **Önce gelen yön.** Para yatırma (köprüye giriş) önce açılır. **Giden transferler ve wQOR (diğer zincirlerdeki QOR) ana ağda kapalıdır ve yalnızca harici bir denetimden sonra bir yönetişim oyuyla açılır.** Köprü yalnızca iç incelemelerden geçmiştir. Harici bir denetimden geçmemiştir.

## Bir yatırma nasıl çalışacak {#deposit-flow}

Bu, bir rota açıldıktan sonraki akıştır. Bugün ana ağda açık değildir ve test ağında hiçbir rota açık değildir (aşağıya bakın), dolayısıyla bu adımların hiçbiri uçtan uca çalıştırılmadı.

1. Kaynak zincirdeki bir cüzdanda, rotanın kasa yatırma çağrısını token, tutar ve bir `qor1...` alıcısıyla yapın. Resmi köprü sayfası veya cüzdan bu çağrıyı sizin için oluşturur.
2. Kaynak zincirde kesinleşmeyi bekleyin. Ethereum yaklaşık 13 ila 15 dakika sürer. Base, Base'in uzlaşma kanıtını beklediği için daha uzun sürer.
3. Komite yatırmayı tasdik eder, rotanın kendi kanıtı gelir ve kısa bir itiraz penceresi geçer.
4. Alıcı, `qcb/<route>/<SYMBOL>` denomuna sahip köprülenmiş bir token alır. Denomda rota ve sembol yer tutucudur; örneğin rota `ethereum` ve sembol `USDC`.

Bir yatırma beklemede durumundan tasdik edildiye, oradan basıldıya geçer. Alıcı fon alamıyorsa (bir modül hesabı), yatırma `undeliverable` olarak işaretlenir ve yönetişim onu yönlendirebilir. QoreChain bir yükseltme için duraklarsa yatırma kaybolmaz: kaynak zincirde kesinleşmiştir ve duraklamadan sonra basılır.

Çekme işlemi `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]` komutuyla yapılır; herhangi bir yerel hat işlemi gibi hibrit imzayla imzalanır. Yönetişim açana kadar ana ağda kapalıdır (yukarıya bakın). Köprü bir çekmeyi karşılayamazsa gönderene ücret dahil tam olarak iade yapılır.

## Köprüyü okumak {#queries}

Komutlar (`qorechaind query bridge ...`) ve REST rotaları (taban `https://api-testnet.qore.host`; ana ağda QCB orada sorgulanabilir olduğunda aynı yollar ana ağ API'sinde):

| Ne | CLI | REST |
| --- | --- | --- |
| Parametreler | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| Rotalar | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| Bir rotanın varlıkları | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Ethereum hafif istemcisi | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| Zaman kilidini bekleyen değişiklikler | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| Bir rotanın çekmeleri | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| Tek bir yatırma veya çekme | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| Köprü doğrulayıcıları | `validators` | `GET /qorechain/bridge/v1/validators` |

Bir yatırmanın `{id}` değeri bir hex dizesidir. Ücretler ve ücret paylaşımları gibi parametreler çıktıda bulunur; bu sayfa onları listelemez.

## Test ağı durumu {#testnet-state}

`qorechain-diana` üzerinden 20 Aralık 2026'da canlı okundu (yaklaşık 22:35 UTC, blok 12,210,207, zincir sürümü v3.3.0):

- **Rotalar:** dört rota vardır (`ethereum`, `base`, `bsc`, `solana`; herkese açık test ağları Sepolia, Base Sepolia, BSC testnet ve Solana devnet üzerinde). Dördü de `pending` durumundadır ve `deposits_open` ile `withdrawals_open` ikisi de `false`'tur. Komite listeleri boştur ve hiçbir kasa ayarlanmamıştır. **Test ağında hiçbir rota açık değildir.**
- **Varlıklar:** `ethereum` ve `solana` rotalarının varlık listeleri boştur.
- **Köprü doğrulayıcıları:** test için üç köprü doğrulayıcısı kayıtlıdır, her biri dört rota için.
- **Çekmeler:** yok (`ethereum` rotasının listesi boş).
- **Bekleyen değişiklikler:** yok.
- **Ethereum hafif istemcisi:** `bootstrapped: true`, mevcut dönem 1,445, kesinleşmiş slot 11,839,296. Bu slotun zamanı 22:19 UTC'dir, okumadan yaklaşık 16 dakika öncesi. Bu, kesinleşmiş bir başlığın Ethereum'un başından normal uzaklığıdır; dolayısıyla istemci Ethereum'un kesinleşmiş durumuyla aynı seviyededir.
- **Giden yön ve wQOR:** test ağı parametrelerinde giden yön ve wQOR anahtarları açıktır. Her rota `pending` ve çekmeler kapalı olduğu sürece hiçbir şey yapmazlar. Ana ağda ikisi de kapalıdır.

## Nerede canlı {#where}

| | Ana ağ `qorechain-vladi` | Test ağı `qorechain-diana` |
| --- | --- | --- |
| QCB yazılımı | v3.3.0'a yerleşik, yönetişim yoluyla adım adım açılır | Canlı, rotalar `pending` (20 Aralık 2026) |
| Rotalar ve varlıklar | Yönetişim oylayana kadar kapalı | Dört rota yapılandırılmış, hiçbiri açık değil |
| Giden yön ve wQOR | Harici bir denetimden sonra yönetişim oylayana kadar kapalı | Parametrelerde açık, hiçbir rota açık değil |

## Sınırlar {#limits}

- Bugün hiçbir ağda hiçbir rota açık değildir. [Bir yatırma nasıl çalışacak](#deposit-flow) altındaki her şey tasarımdır, test edilmiş bir transfer değildir.
- Harici bir denetim yapılmamıştır. Köprü yalnızca iç incelemelerden geçmiştir.
- Köprülenmiş tokenlar, başka bir zincirdeki bir kasa üzerindeki taleplerdir. Güvenlikleri o kasaya ve yukarıdaki kurallara bağlıdır.
- Bu bir sigorta değildir ve köprü, QoreChain'den çıktıktan sonra varlıkları korumaz.

Ayrıca bkz. [Varlıkları Köprülemek](/user-guide/bridging-assets), [Köprü Mimarisi](/architecture/bridge-architecture) ve [v3.3.0'a Yükseltme](/developer-guide/upgrade-v330).
