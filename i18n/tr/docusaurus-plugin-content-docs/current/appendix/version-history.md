---
slug: /appendix/version-history
title: Sürüm Geçmişi
sidebar_label: Sürüm Geçmişi
sidebar_position: 3
---

# Sürüm Geçmişi

QoreChain için genel sürüm geçmişi. Ana ağ **`qorechain-vladi`** (EVM zincir kimliği **9801**; ilk olarak 7 Haziran 2026'da başlatıldı; mevcut zincirin ilk bloğu 29 Haziran 2026) **v3.3.0** sürümünü çalıştırır (22 numaralı hızlandırılmış yönetişim önerisiyle 22 Aralık 2026'da 4.881.500 yüksekliğinde uygulandı; bkz. [v3.3.0](#v330)). Önceki sürüm v3.2.10, yönetişim önerisi 21 ile 9 Aralık 2026'da 4.653.500 yüksekliğinde, v3.2.9, yönetişim önerisi 18 ile 26 Kasım 2026'da 4.420.000 yüksekliğinde, v3.2.8, yönetişim önerisi 17 ile 18 Kasım 2026'da 4.273.000 yüksekliğinde, v3.2.7, yönetişim önerisi 16 ile 12 Kasım 2026'da 4.164.600 yüksekliğinde, v3.2.6, 4 Kasım 2026'da 4.020.000 yüksekliğinde, v3.2.5, 29 Ekim 2026'da 3.906.833 yüksekliğinde, v3.2.4, 23 Ekim 2026'da 3.742.566 yüksekliğinde ve v3.2.3 ise 20 Ekim 2026'da 3.662.051 yüksekliğinde uygulanmıştı. Test ağı **`qorechain-diana`** (EVM zincir kimliği **9800**) 8 Aralık 2026'dan beri **v3.3.0** çalıştırır (73 numaralı hızlandırılmış test ağı yönetişim önerisi ile 11.529.500 yüksekliğinde uygulandı; bkz. [v3.3.0](#v330)). Ondan önce test ağı 24 Kasım 2026'dan itibaren v3.2.10'u (10.654.800 yüksekliği), 20 Kasım 2026'dan itibaren v3.2.9'u (10.424.000 yüksekliği; bkz. [v3.2.9](#v329)) ve 12 Kasım 2026'dan itibaren v3.2.8'i (9.929.500 yüksekliği; bkz. [v3.2.8](#v328)) çalıştırıyordu; v3.2.4 ona 8.337.253 yüksekliğinde (19 Ekim 2026), v3.2.5 8.890.800 yüksekliğinde (26 Ekim 2026), v3.2.6 8.970.638 yüksekliğinde (27 Ekim 2026) ve v3.2.7 9.594.600 yüksekliğinde (6 Kasım 2026, bkz. [v3.2.7](#v327)) ulaştı.

:::note
Aşağıdaki kayıtlar üst düzey yetenek özetleridir. Daha eski `v1.x` kayıtları, ana ağdan önce gelen test ağı yayın hattının tarihsel kaydı olarak saklanmaktadır. Yayın manifesti ([Ana Ağa Bağlanma](/getting-started/connecting-to-mainnet)) etiketlemeden ayrı olarak yükseltilir ve bir etiketin gerisinde bir süre kalabilir — taze bir kurulumun gerçekte ne indirdiğini görmek için doğrudan kontrol edin.
:::

## Ana ağ yönetişim zaman çizelgesi {#governance-timeline}

14 Ekim 2026'dan bu yana çalışan zincirdeki ana ağ yönetişim önerileri. 7'den 14'e kadar, 16, 17, 19, 21 ve 22 numaralı öneriler hızlandırılmıştı (bir günlük oylama süresi); 15, 18 ve 20 numaralı öneriler normal iki günlük oylama süresini kullandı. On beşi, oy kullanan tüm bonded stake'in lehte oyuyla kabul edildi; 20 numaralı öneri reddedildi. Tam liste `https://api.qore.host` üzerinde `GET /cosmos/gov/v1/proposals` adresindedir.

| Öneri | Ne yapar | Oylama | Sonuç |
| --- | --- | --- | --- |
| 7 | v3.2.2'yi 3.556.788 yüksekliğinde uygular | 14–15 Ekim 2026 (21:24 UTC'de sona erer) | Kabul edildi; 16 Ekim 2026'da uygulandı |
| 8 | Işık düğümü rezervini (3.156.983,796395 QOR) vakfa aktarır | 18–19 Ekim 2026 (19:15 UTC'de sona erer) | Kabul edildi |
| 9 | Sahipsiz kalmış stake sahibi payını (6.693.045,921330 QOR) vakfa aktarır | 18–19 Ekim 2026 (19:15 UTC'de sona erer) | Kabul edildi |
| 10 | Emisyon: sabit emisyonu dönem başına 86.000 QOR'a ve kümülatif tavanı 590.000.000 QOR'a ayarlar (dönem uzunluğu değişmez; 86.000 QOR'luk ilk dönem 3.672.000 numaralı blokta başlar) | 18–19 Ekim 2026 (19:15 UTC'de sona erer) | Kabul edildi |
| 11 | v3.2.3'ü 3.662.051 yüksekliğinde uygular | 18–19 Ekim 2026 (19:15 UTC'de sona erer) | Kabul edildi; 20 Ekim 2026'da uygulandı |
| 12 | Düzeltilmiş sahipsiz stake sahibi payını (3.807.496,785528 QOR, v3.2.3 yüksekliğinde yeniden hesaplandı) vakfa aktarır | 20 Ekim 2026 20:01 UTC ile 21 Ekim 2026 20:01 UTC arası | Kabul edildi |
| 13 | v3.2.4'e 3.742.566 yüksekliğinde koordineli yükseltme: isteğe bağlı zaman kilitli stake, kayıttan itibaren sayılan ışık düğümü ödül sınırı, kuantum-sonrası anahtarlar için bir sahiplik bayrağı, köprü doğrulayıcıları için sahiplik kanıtı, blok süresi cinsinden RDK itiraz penceresi ve düğüm-yerel sertleştirme | 20 Ekim 2026 21:18 UTC ile 21 Ekim 2026 21:18 UTC arası | Kabul edildi; 23 Ekim 2026'da 3.742.566 yüksekliğinde uygulandı |
| 14 | v3.2.5'e (build 2) 3.906.833 yüksekliğinde koordineli yükseltme (düğümler o yüksekliğe kadar v3.2.4'te kaldı, orada durdu ve v3.2.5 ile yeniden başladı; işlem imzalama değişmez). İçeriği [v3.2.5](#v325) altında listelenir | 27 Ekim 2026 00:29 UTC ile 28 Ekim 2026 00:29 UTC arası | Kabul edildi; 29 Ekim 2026'da 3.906.833 yüksekliğinde uygulandı |
| 15 | v3.2.6'ya (build 3) 4.020.000 yüksekliğinde koordineli yükseltme (düğümler o yüksekliğe kadar v3.2.5'te kaldı, orada durdu ve v3.2.6 ile yeniden başladı; işlem imzalama değişmez). İçeriği [v3.2.6](#v326) altında listelenir | 1 Kasım 2026 21:36 UTC ile 3 Kasım 2026 21:36 UTC arası | Kabul edildi; 4 Kasım 2026'da 4.020.000 yüksekliğinde uygulandı |
| 16 | v3.2.7'ye (build 3) 4.164.600 yüksekliğinde koordineli yükseltme (düğümler o yüksekliğe kadar v3.2.6'da kaldı, orada durdu ve v3.2.7 ile yeniden başladı; işlem imzalama değişmez). İçeriği [v3.2.7](#v327) altında listelenir | 9 Kasım 2026 23:08 UTC ile 10 Kasım 2026 23:08 UTC arası | Kabul edildi; 12 Kasım 2026'da 4.164.600 yüksekliğinde uygulandı |
| 17 | v3.2.8'e (build 3) 4.273.000 yüksekliğinde koordineli yükseltme (düğümler o yüksekliğe kadar v3.2.7'de kaldı, orada durdu ve v3.2.8 ile yeniden başladı; işlem imzalama değişmez). İçeriği [v3.2.8](#v328) altında listelenir | 15 Kasım 2026 20:23 UTC ile 16 Kasım 2026 20:23 UTC arası | Kabul edildi; 18 Kasım 2026'da 4.273.000 yüksekliğinde uygulandı |
| 18 | v3.2.9'a 4.420.000 yüksekliğinde koordineli yükseltme. İçeriği [v3.2.9](#v329) altında listelenir | 24 Kasım 2026 18:15 UTC ile 26 Kasım 2026 18:15 UTC arası | Kabul edildi; 26 Kasım 2026'da 4.420.000 yüksekliğinde uygulandı |
| 19 | 500.000.000'luk bir blok gas sınırı belirler (öncesinde sınır sınırsızdı) | 5 Aralık 2026 21:53 UTC ile 6 Aralık 2026 21:53 UTC arası | Kabul edildi |
| 20 | v3.2.10'a 4.652.000 yüksekliğinde koordineli yükseltme | 6 Aralık 2026 01:20 UTC ile 8 Aralık 2026 01:20 UTC arası | Reddedildi (hiç oy kullanılmadı) |
| 21 | v3.2.10'a 4.653.500 yüksekliğinde koordineli yükseltme. İçeriği [v3.2.10](#v3210) altında listelenir | 8 Aralık 2026 09:45 UTC ile 9 Aralık 2026 09:45 UTC arası | Kabul edildi; 9 Aralık 2026'da 4.653.500 yüksekliğinde uygulandı |
| 22 | v3.3.0'a 4.881.500 yüksekliğinde koordineli yükseltme. İçeriği [v3.3.0](#v330) altında listelenir | 20 Aralık 2026 21:47 UTC ile 21 Aralık 2026 21:47 UTC arası | Kabul edildi; 22 Aralık 2026'da 4.881.500 yüksekliğinde uygulandı |

Sürümlerin ne anlama geldiği için bkz. [Tokenomics](/architecture/tokenomics#stranded-and-reserve); nasıl oy verileceği için bkz. [Yönetişim](/user-guide/governance).

---

## Ana ağda kuantum sonrası blok imzaları (24 Aralık 2026) {#pq-consensus-mainnet}

Yeni bir sürüm yoktur: bu, [v3.3.0](#v330) kuantum sonrası konsensüsünün `qorechain-vladi` ana ağında yürürlüğe girmesidir.

* **Etkinleşme.** Etkinleşme yüksekliği 4,924,700. O noktadan itibaren her doğrulayıcı Ed25519'un yanında ML-DSA-65 ile imzalar. H bloğunun imzaları H+1 bloğunda, `pq_last_commit` alanında taşınır; bu nedenle [4,924,701 numaralı blok](https://rpc.qore.host/block?height=4924701) (19:38:13 UTC) bunları taşıyan ilk bloktur.
* **Etkinleşmeden itibaren zorunlu.** 4,924,700 bloğundan beri her doğrulayıcı oyu geçerli bir Ed25519 ve geçerli bir ML-DSA-65 imzası taşımalıdır ve yalnızca klasik oylar reddedilir. Bir blok, oy gücünün üçte ikisinden fazlasından kuantum sonrası imzalara ihtiyaç duyar.
* **Gözlemlenen.** İlk 216 blokta 8 doğrulayıcının tümü her bloğu iki anahtarla da imzaladı. Kayıtlı anahtarlar ve eksik olan doğrulayıcılar [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status) adresinde listelenir.
* **Kapsam.** Bu, doğrulayıcı blok imzalarını kapsar. Hafif istemcilerin ve IBC'nin gördüğü klasik commit değişmemiştir ve bu, IBC'yi, köprüleri, röleleri veya ortakların bağlantılarını kuantum sonrası yapmaz.
* **State sync.** State sync kullanan yeni bir ana ağ düğümü `trust_pq_hash` ayarlamalıdır. Bkz. [Bir Düğüm Çalıştırma](/developer-guide/running-a-node#fast-bootstrap).

---

## v3.3.0: Kuantum Sonrası Doğrulayıcı İmzaları (ana ağ ve test ağı) {#v330}

v3.3.0, `qorechain-diana` test ağında 8 Aralık 2026'dan beri ve `qorechain-vladi` ana ağında 22 Aralık 2026'dan beri çalışır.

Test ağı: 8 Aralık 2026'da 11.529.500 yüksekliğinde 73 numaralı hızlandırılmış test ağı yönetişim önerisi ile uygulandı (blok zamanı yaklaşık 22:33 UTC). Test ağı manifestosu (`https://download.qore.host/testnet/latest.json`, 11 Aralık 2026'da okundu) `version` ve `minCompatible` değerlerini 3.3.0, `upgradeHeight` değerini 11529500 olarak ayarlar; paket `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` dosyasıdır (109.289.458 bayt, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`).

* **Doğrulayıcı imzaları.** 11,572,700 bloğundan (9 Aralık 2026, 15:56 UTC) itibaren her doğrulayıcı Ed25519'un yanında ML-DSA-65 ile imzalamak zorundadır. Ana ağ 24 Aralık 2026'da aynı adımı izledi, bkz. [ana ağda kuantum sonrası blok imzaları](#pq-consensus-mainnet).
* **VM'ler arası çağrılar.** Bir QoreChain Native sözleşmesi SVM'ye çağrı yapabilir, `0x0901` üzerinden ulaşılan bir sözleşme EVM'ye geri çağrı yapabilir, bir QoreChain Native sözleşmesine yapılan köprü çağrısına QOR eklenebilir ve yönetişimin listelediği SVM programları diğer hatları çağırabilir (11 Aralık 2026'da hiçbiri listelenmemişti). Bkz. [Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what).
* **State sync.** State sync kullanan yeni bir düğüm ayrıca `trust_pq_hash` ayarlamalıdır. Bkz. [Testnet'e Bağlanma](/getting-started/connecting-to-testnet#trust-pq-hash).
* **Anahtar kaydı.** Sahiplik kanıtı olmadan yapılan ilk kuantum sonrası anahtar kaydı reddedilir (`pqc` kodu 231, ücret alınmaz). `tx pqc register-key-v2` komutunu `--pqc-key` ile kullanın.
* **Sınırlar ve ücretler.** İşlem başına EVM gas sınırı 16.777.216'dır (ana ağ: 30.000.000) ve SVM taban ücreti imza başına 0.05 QOR'dur (ana ağ: 0.045 QOR).

---

## v3.2.10: EVM'den SVM'ye VM'ler Arası Çağrılar (ana ağ ve test ağı) {#v3210}

:::note Ana ağda ve test ağında canlı
v3.2.10, `qorechain-diana` test ağına 24 Kasım 2026'da, `qorechain-vladi` ana ağına ise 9 Aralık 2026'da ulaştı. Ana ağda SVM hattı ve VM'ler arası çağrılar kapalı kalır, bu yüzden EVM'den SVM'ye yolu orada kullanılamaz.
:::

Ana ağ: 21 numaralı hızlandırılmış yönetişim önerisiyle 9 Aralık 2026'da 4.653.500 yüksekliğinde uygulandı (blok zamanı yaklaşık 17:43 UTC). Aynı sürüm için 4.652.000 yüksekliğine yönelik daha önceki bir öneri (öneri 20) reddedildi. Ana ağ manifestosu (`https://download.qore.host/mainnet/latest.json`, 11 Aralık 2026'da okundu) `version` değerini 3.2.10, `minCompatible` değerini 3.2.9 ve `upgradeHeight` değerini 4653500 olarak ayarlar; paket `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` dosyasıdır (111.889.348 bayt, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`). Düğüm operatörleri `qorechaind` dosyasını ve `lib/` klasörünün tamamını değiştirir; durum korunur. `qorechaind check-libs` hazırlanmış bir düğümü doğrular.

Test ağı: 24 Kasım 2026'da 10.654.800 yüksekliğinde 43 numaralı hızlandırılmış test ağı yönetişim önerisi ile uygulandı (blok zamanı yaklaşık 07:32 UTC). 29 Kasım 2026'da okunan test ağı manifestosu `version` ve `minCompatible` değerlerini 3.2.10, `upgradeHeight` değerini 10654800 olarak ayarlıyordu; paket `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` idi (111.890.694 bayt, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`).

* **Sağlamlaştırma.** Yükseltme; kuantum sonrası anahtar kaydı ve doğrulaması, rollup çekimleri ve verileri, soyut hesap sınırları, gas soyutlama, EVM minimum gas fiyatı ve SVM hattına giden VM'ler arası yol için protokol sağlamlaştırmasını açar, IBC hız sınırı önerilerinin REST üzerinden gösterilme biçimini düzeltir ve düğüme yerel bir işlem denetim zaman aşımı ekler. Mevcut işlem türleri için gas değişmemiştir.
* **EVM'den SVM'ye.** Bir EVM sözleşmesi veya hesabı, `0x0901` köprüsü üzerinden yönetişim izin listesindeki bir SVM programını aynı işlem içinde çağırabilir. Kodu olmayan bir hesabın hem bir EVM penceresine hem de köprü bütçesi olan bir SVM penceresine ihtiyacı vardır. Bkz. [EVM'den SVM'ye](/developer-guide/cross-vm-interoperability#evm-to-svm).
* **Kim neyi çağırabilir.** Üç sanal makine arasında var olan yönler [VM'ler Arası Birlikte Çalışabilirlik](/developer-guide/cross-vm-interoperability#who-can-call-what) sayfasında listelenmiştir. v3.2.10'da bir QoreChain Native sözleşmesi SVM'yi çağıramaz ve SVM programları diğer iki hatta çağrı yapmaz.

---

## v3.2.9: Solana Tel İşlemleri, SVM Yetkilendirme Penceresi, Pencere Sorgusu Listeleri, SVM için VM'ler Arası Kurallar (ana ağ ve test ağı) {#v329}

:::note Ana ağda ve test ağında canlı
v3.2.9 önce 20 Kasım 2026'dan itibaren `qorechain-diana` test ağında çalıştı ve 26 Kasım 2026'dan beri `qorechain-vladi` ana ağında çalışıyor. Ana ağda Solana uyumlu hat kapalı kalır, VM'ler arası çağrılar duraklatılmış kalır ve sözleşme yükleme yalnızca yönetişimle yapılır; bu yüzden aşağıdaki maddelerden bunlara ihtiyaç duyanlar orada kullanılamaz. Pencere sorgusu listeleri her iki ağda da çalışır.
:::

**Sürüm odağı:** Test ağındaki Solana uyumlu hat, bir Solana cüzdanının imzaladığı işlemleri kabul eder, bir hesap sınırlı kullanım için bir Solana anahtarını yetkilendirebilir, EVM pencere sorgusu kapsamın tamamını döndürür ve SVM'ye yapılan VM'ler arası çağrılar EVM'ye yapılan çağrılarla aynı kuralları izler.

Test ağı: 20 Kasım 2026'da 10.424.000 yüksekliğinde yönetişim önerisi 39 ile uygulandı (blok zamanı yaklaşık 08:58 UTC; 22 Kasım 2026'da canlı test ağı REST'inde kontrol edildi, öneri oy kullanan tüm bonded stake'in lehte oyuyla kabul edilmiş görünüyordu). Ana ağ: 26 Kasım 2026'da 4.420.000 yüksekliğinde yönetişim önerisi 18 ile uygulandı (blok zamanı yaklaşık 18:38 UTC). Ana ağ manifestosu (`https://download.qore.host/mainnet/latest.json`, 29 Kasım 2026'da okundu) `version` ve `minCompatible` değerlerini 3.2.9, `upgradeHeight` değerini 4420000 olarak ayarlar; paket `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` dosyasıdır (111.751.202 bayt, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`). Mevcut işlem türleri için gas değişmedi. Düğüm operatörleri, v3.2.8'deki gibi sürüm paketinin `lib/` klasörünün tamamını kopyalar.

* **Solana tel işlemleri.** Bir Solana cüzdanının imzaladığı işlem zincirde `MsgSolanaTransaction` içinde taşınır. Zincir her Solana imzasını, son blok karmasını (recent blockhash) ve ücret ödeyicisini denetler, talimatları sırayla ve tek adımda çalıştırır ve daha önce gördüğü bir imzayı reddeder. Mesaj yalnızca kendi taşıyıcı işleminin en üst düzey mesajı olarak çalışır: authz altında ve bir sözleşme onu gönderdiğinde reddedilir. Bir düğümün Solana uyumlu JSON-RPC'si, imzalı bir işlemi `sendTransaction` ile kabul eder ve bir relayer anahtarı ayarlıysa taşıyıcı işlemi sizin yerinize imzalayıp gönderir. Komut satırı relay'i için bkz. [Test Ağında SVM](/developer-guide/svm-testnet-v329#relay).
* **İmzalı taşıyıcı ücret sınırı.** Bir Solana işlemini taşıyan işlemin ücreti QOR ile ödenmelidir ve içindeki Solana işlemlerinin ödediği tutarla karşılanmalıdır. Ücreti karşılanmayan bir taşıyıcı, herhangi bir şey saklanmadan önce reddedilir.
* **Anahtar kanıtlı SVM yetkilendirme penceresi.** `MsgOpenSVMWindow` ve `MsgCloseSVMWindow`, kuantum sonrası anahtarı olan bir hesabın tek bir Solana anahtarını sınırlı sayıda blok, işlem ve QOR için, isteğe bağlı olarak listelenen programlarla sınırlı biçimde yetkilendirmesine izin verir. Bir pencere açmak, Solana anahtarına sahip olduğunuza dair bir kanıt gerektirir (alan 7, `svm_key_proof`). İki isteğe bağlı alan, bir authz izni altında sizin adınıza gönderilen yürütmeler için ayrı bir bütçe belirler (`on_behalf_max_txs`, `on_behalf_max_value`); bunları boş bırakırsanız bu tür yürütmeler reddedilir. Token tutarları pencerenin değer sınırına sayılmaz ve program listesi olmayan bir pencere, bir vekilin onaylanması gibi kalıcı token izinlerini reddeder.
* **EVM pencere sorgusu kapsam listeleri.** Her iki ağda da pencere sorgusu (`GET /qorechain/pqc/v1/evm_window/{address}` ile eşleşen gRPC ve komut satırı sorgusu) artık bir pencerenin açıldığı üç listeyi döndürür: `validators` (alan 14), `staking_validators` (alan 15) ve `ibc_receivers` (alan 16). v3.2.9'dan önce geri okuma yalnızca `allowed_targets` döndürüyordu. Bkz. [EVM pencere başvurusu](/developer-guide/evm-window-reference#window-query-lists).
* **Tüm `qor_` JSON-RPC yöntemleri sunulur.** `qor_` ad alanının diğer 25 yöntemi (zaten sunulan `qor_getKEMKey` hariç, [qor_ ad alanı sayfasında](/api-reference/json-rpc-qor_-namespace) listelenen her yöntem) genel test ağı EVM uç noktasında yanıt verir. 22 Kasım 2026'da 26 adın hiçbiri orada method-not-found döndürmedi. 29 Kasım 2026'da genel ana ağ EVM uç noktası 26 adın tamamı için method-not-found döndürdü.
* **SVM için VM'ler arası kurallar.** SVM mesajlarını işlemin en üst düzey mesajları olarak gönderin. Hesabın kendisinin yetkili (grantee) olduğu bir authz yürütmesine sarılmış bir `MsgExecuteProgram`, hesap adına gönderilmiş sayılır ve o zaman vekil bütçeli bir pencere gerektirir. Başka bir hesabın sizin adınıza gönderdiği SVM'ye `MsgCrossVMCall` reddedilir; bunun yerine `MsgExecuteProgram` yetkisi verin. SVM'ye yapılan başarısız bir çağrı, kod ve kısa bir açıklamayla `svm execution failed` bildirir ve dönüş verisi çağrılan programın kendi verisidir.
* **Yeni mesajlardaki adresler.** v3.2.9'da yeni olan her mesaj türü, kanonik küçük harfli biçimde olmayan bir bech32 adresini reddeder.
* **Relay sınırları.** Bir ağ geçidi üzerinden gönderilen bir Solana işlemi ücret ödeyicisine sayılır: varsayılanda 30 blokta (yaklaşık bir dakika) 600. Tek bir anahtardan büyük bir program dağıtımı bunu aşabilir; program tamponunu önce yazın, bir dakika bekleyin ve tampondan dağıtın.

---

## v3.2.8: Sözleşme Ücretleri, Gas Sınırları, EVM Pencere Seçenekleri, Asenkron VM'ler Arası Emanet, RDK Kanıtları (ana ağ ve test ağı) {#v328}

:::note Ana ağda ve test ağında canlı
v3.2.8, `qorechain-diana` test ağında 12 Kasım 2026'dan beri, `qorechain-vladi` ana ağında 18 Kasım 2026'dan beri çalışır. Ana ağın devre kesicisinin hâlâ duraklattığı bir mesaja bağlı maddeler (sözleşme yükleme ve örnekleme, VM'ler arası çağrılar ve [Zincir Parametreleri](/appendix/chain-parameters#circuit-breaker) bölümünde listelenen diğer duraklatılmış mesajlar) ana ağda şimdilik duraklatılmış kalır ve Solana uyumlu hat orada kapalı kalır.
:::

**Sürüm odağı:** Gerçek işe göre ücretlenen akıllı sözleşmeler, işlem başına gas sınırları, isteğe bağlı EVM yetkilendirme penceresi listeleri, emanete alınan ve sınırlandırılan bir asenkron VM'ler arası çağrı, daha eksiksiz bir Rollup Geliştirme Kiti (RDK), daha katı soyut hesaplar ve test ağında kapatılan Solana uyumlu hat.

Test ağı: 36 numaralı yönetişim önerisiyle 12 Kasım 2026'da 9.929.500 yüksekliğinde uygulandı (düğümler yaklaşık 03:35 UTC'de durdu ve hepsi 03:37 UTC'ye kadar v3.2.8 çalıştırıyordu); ana ağ: 18 Kasım 2026'da 4.273.000 yüksekliğinde yönetişim önerisi 17 ile uygulandı (blok zamanı yaklaşık 15:01 UTC). Ana ağ manifestosu (`https://download.qore.host/mainnet/latest.json`, 19 Kasım 2026'da okundu) `version` değerini 3.2.8, `minCompatible` değerini 3.2.7 ve `upgradeHeight` değerini 4273000 olarak ayarlar; paket `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 bayt, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). 19 Kasım 2026'da ana ağ EVM işlemi başına 30.000.000 gas ve 16.384 bayt precompile girdisi bildirdi.

* **Akıllı sözleşme ücretleri gerçek işe uyar.** CosmWasm yürütme, yüklemeler, kod yükleme ve bellek ücretlendirilir. Blok başına bir sözleşme bütçesi ve yalnızca bloklar dolu olduğunda yükselen bir tıkanıklık fiyatlaması vardır. Gas'ı her zaman simülasyonla tahmin edin. Bkz. [SDK'da CosmWasm](/sdk/guides/cosmwasm#gas).
* **Gas sınırları.** Cosmos işlemi başına 50.000.000 ve EVM işlemi başına 30.000.000 (`GET /qorechain/pqc/v1/evm_limits`).
* **EVM yetkilendirme pencereleri.** Bir pencere; doğrulayıcılar, staking doğrulayıcıları ve IBC alıcıları için isteğe bağlı listeler taşıyabilir. Bir pencere üzerinden erişilebilen yerleşik Cosmos sözleşmeleri kısa bir güvenli listeyle sınırlıdır. Bir sözleşmenin zincir üzerinde doğruladığı imzalar (permit'ler, EIP-712) için doğrulayan sözleşmenin pencerede olması gerekir. Bir anahtarı döndürmek veya yeniden kaydetmek pencereyi kapatır. Bkz. [EVM pencere seçenekleri](/developer-guide/evm-development#evm-window-v328).
* **VM'ler arası asenkron çağrılar.** Bir asenkron çağrı iade edilebilir bir emanet tutar, `async_gas_limit` ve `async_max_factor` alır ve gönderen başına 100 bekleyen çağrıyla sınırlıdır; bekleyen çağrılar sorgusu sayfalıdır. Bkz. [Asenkron çağrılar](/developer-guide/cross-vm-interoperability#async-calls).
* **RDK.** Veri gönderme, tabanlı sıralama, sahtekârlık kanıtlı iyimser `qledger-v1` rollup'ları (bir sahtekârlık kanıtı, kesilen teminatın yarısını yakar ve yarısını itiraz edene öder) ve ML-KEM-1024 zarflı özel rollup'lar. STARK mutabakatı bir sonraki sürüme kadar duraklatılmıştır. SNARK girdileri, zincirin belirlediği yerlerde BLS12-381 alanına göre modüler olarak indirgenir.
* **Soyut hesaplar.** Bir anahtarı bağlamak sahiplik kanıtı gerektirir ve değer taşıyabilen anahtarlar için harcama kuralı gerekir. Başarısız bir yürütme başarısız olarak raporlanır.
* **Solana uyumlu hat test ağında kapatıldı**, bir yönetişim oyu onu yeniden açana kadar (test ağı yönetişim önerisi 37 onu 12 Kasım 2026'da yeniden açtı). Ana ağda hat kapalı kalır ve genel uç noktaları salt okunurdur.
* **Düğüm operatörleri.** Sürüm paketinin `lib/` klasörünün tamamını kopyalayın (mevcut kütüphanelerin yanına bir sözleşme çalışma zamanı kütüphanesi ekler) ve sözleşme bellek önbelleğini 256 MiB veya daha fazla tutun. Yeni rota: `GET /qorechain/svm/v1/params`.
* **İstemciler.** Sözleşmeler için simülasyonla gas [SDK'da CosmWasm](/sdk/guides/cosmwasm#gas) sayfasında, pencere seçenekleri [EVM pencere seçenekleri](/developer-guide/evm-development#evm-window-v328) bölümünde ve asenkron çağrılar [Asenkron çağrılar](/developer-guide/cross-vm-interoperability#async-calls) bölümünde ele alınır.

---

## v3.2.7: Kuantum Sonrası Multisig, Textual İmzalama, Staking APR Rotaları, Etkin Çapraz-VM Köprüsü (ana ağ ve test ağı) {#v327}

:::note 12 Kasım 2026'dan beri ana ağda canlı
v3.2.7 test ağında 6 Kasım 2026'dan, ana ağda 12 Kasım 2026'dan beri çalışır. **Ana ağ: yönetişim önerisi 16 ile 12 Kasım 2026'da 4.164.600 yüksekliğinde uygulandı** (bloklar yaklaşık 15:01 UTC'de yeniden başladı; 10 düğümün tamamı aynı derlemeyi çalıştırır ve 8 doğrulayıcının tamamı imza atıyordu). Ana ağ manifestosu (`https://download.qore.host/mainnet/latest.json`) `version` ve `minCompatible` değerlerini 3.2.7 olarak, `upgradeHeight` değerini 4164600 olarak ve paketi `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 bayt, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`) olarak ayarlar. O yükseklikte on bir protokol anahtarı açıldı (`evm-window-used-event`, `pqc-multisig`, `pqc-verify-gas-calibrated`, `rdk-zk-verification-key`, `svm-addr-canonical-identity`, `svm-addr-map-canonical`, `crossvm-panic-contained`, `crossvm-address-shapes`, `evm-precompile-call-limit-exact`, `evm-internal-gas-accounting` ve `evm-selfdestruct-staking-guard`) ve ana ağ artık 101 protokol özelliği listeler. 12 Kasım 2026'da `https://api.qore.host` üzerinde kontrol edildi: `GET /qorechain/pqc/v1/multisig/{address}`, `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` ve `GET /qorechain/svm/v1/cluster_info` `200` yanıtı verdi ve `POST /qorechain/pqc/v1/textual_sign_doc` yönlendirilmişti (boş bir gövde `400` döndürdü). Ana ağda hâlâ kapalı olanlar: SVM şeridi, çapraz-VM çağrısı ile CosmWasm yükleme ve örnekleme. Aşağıdaki, 7 Kasım 2026'da test ağında okunan madde başı notları bu tarihi korur.
:::

**Sürüm odağı:** Test ağında yönetişim önerisi 33, v3.2.7'yi (build 3) 6 Kasım 2026'da (yaklaşık 15:00 UTC) **9.594.600** yüksekliğinde uyguladı. Test ağı manifestosu (`https://download.qore.host/testnet/latest.json`) `version` ve `minCompatible` değerlerini 3.2.7 olarak, `upgradeHeight` değerini 9594600 olarak ve paketi `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 bayt, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`) olarak ayarlar. Hâlâ v3.2.6'daki bir düğüm o yükseklikte durur: `qorechaind` dosyasını ve paylaşılan kütüphaneleri değiştirip yeniden başlatın; durum korunur ve yeniden senkronizasyon gerekmez. İmza biçimi (sign-bytes v2), adresler, ondalıklar ve ücretler değişmez.

* **Hibrit kuantum sonrası k-of-n multisig.** Yeni bir mesaj, `/qorechain.pqc.v1.MsgRegisterPQCMultisig`, kuantum sonrası kümesi hesabın mevcut klasik multisig'inin üyelerini ve anahtarlarını izleyen bir multisig kaydeder. `GET /qorechain/pqc/v1/multisig/{address}` bunu okur (multisig'i olmayan bir hesap için `{"found":false,"multisig":null}`; 7 Kasım 2026'da denetlendi). Test ağında henüz kayıtlı bir multisig yoktur, bu yüzden mesaj zincirde görülmedi.
* **Donanım cüzdanları için textual imzalama.** SIGN_MODE_TEXTUAL, kuantum sonrası uzantıyla çalışır. `qorechaind tx pqc cosign` bunu destekler ve web cüzdanları imzalanacak belgeyi `POST /qorechain/pqc/v1/textual_sign_doc` ile oluşturabilir (7 Kasım 2026'da denetlendi: bir test transferi için belgeyi ve ekranlarını döndürdü). Bkz. [REST / gRPC Uç Noktaları](/api-reference/rest-grpc-endpoints#pqc-multisig-textual).
* **Kuantum sonrası doğrulama gas'i kalibre edildi.** Kuantum sonrası bir imzayı denetlemek için alınan gas artık tahmin yerine ölçümlerden belirlenir.
* **Staking APR rotaları.** `GET /qorechain/stakingtier/v1/apr`, `/apr/{delegator}` ve `/pool` temel oranı ve kademe bonuslarını bildirir (7 Kasım 2026'da okundu). Oranlar son uzlaşının okumalarıdır: **garanti değildir** ve herhangi bir getiri vaadi değildir.
* **RDK: ZK rollup'lar için doğrulama anahtarları.** Bir ZK rollup doğrulama anahtarını kaydedebilir (`MsgSetVerificationKey`, daha sonra `MsgUpdateVerificationKey`) ve anahtarı olmayan bir rollup için ZK batch'i ücret ödenmeden önce reddedilir. ZK settlement yalnızca test ağında kalır ve ana ağda yoktur. Test ağında kayıtlı bir ZK rollup yoktur ve hiçbir REST rotası anahtar okumaz, bu yüzden bu burada uçtan uca denenmedi.
* **EVM penceresi olayı.** Yetkilendirme penceresini tüketen bir EVM işlemi `pqc_evm_window_used` olayını yayar (öznitelikler `address`, `evm_address`, `window_open_height`, `used_txs`, `used_value`, `tx_value` ve `source`). 7 Kasım 2026'da test ağında on bir böyle işlem indekslendi.
* **SVM küme kimliği.** `GET /qorechain/svm/v1/cluster_info` ve SVM JSON-RPC (`getGenesisHash`, `getVersion` içinde ek alanlar) kümenin genesis hash'ini ve Wallet Standard zincir kimliğini bildirir. SVM kapalı kalır (`execution_enabled` değeri `false`'tur ve `MsgExecuteProgram` hâlâ devre kesici tarafından kapatılmıştır).
* **Çapraz-VM köprüsü test ağında etkin.** `0x0000000000000000000000000000000000000901` adresindeki EVM'den QoreChain Native'e köprü precompile'ı, test ağının etkin precompile listesindedir (test ağı yönetişim önerisi 32, 3 Kasım 2026) ve gözden geçirilmiş üç `cosmwasm:` sözleşmesinden oluşan bir izin listesiyle birlikte yükseltmeden sonra `eth_call` ile test edildi (7 Kasım 2026). ABI'si `executeCrossVMCall(uint8,string,bytes)` (seçici `0x3c11078c`). VM türü 1 olan ve izin listesi dışındaki bir hedefe yapılan çağrı `is not allowlisted` ile reddedilir; izin listesindeki bir hedefe ulaşılır (yük, sözleşmenin anlamadığı bir yükse çağrı sözleşmenin içinde başarısız olur); 1 dışındaki VM türleri reddedilir (`only 1 (CosmWasm) is reachable`). Ana ağda `0x0901` ve çapraz-VM çağrıları, v3.2.7 yükseltmesinden sonra da, ayrı bir yönetişim kararına kadar kapalı kalır (devre kesici).
* **Düğüme yerel kısımlar.** Textual imzalama ve textual imza belgesi sorgusu, staking APR sorguları, SVM `cluster_info` rotası, erc20 komut satırı düzeltmeleri ve geri alınan EVM işlemleri için okunabilir makbuzlar v3.2.7 ikili dosyasındadır ve protokol anahtarı yoktur; bu nedenle ana ağda 12 Kasım 2026'dan beri kullanılabilir.
* **JSON-RPC.** `eth_getBlockByNumber`, `eth_getBlockReceipts` ve `eth_feeHistory`, başarısız bir EVM işlemi içeren bloklar için de daha güvenilirdir.
* **O sürümde iki ağda da `0x08xx` adresinde etkin precompile yoktu**; test ağının etkin listesi `0x0901`, `0x0A01`, `0x0A02` ve `0x0C01` idi, ana ağınki boştu.
* **İstemciler.** Bu kılavuz, yeni v3.2.7 mesajları (multisig kaydı, textual imzalama, doğrulama anahtarları) için genel SDK veya RDK istemcilerindeki oluşturucuları belgelemez; var olduklarını varsaymayın.

---

<a id="testnet-v326"></a>

## v3.2.6: Sorgu Rotaları, IBC Hız Sınırları ve İletme, Canlı PRISM Değerleri (ana ağ) {#v326}

**Sürüm odağı:** 4 ile 12 Kasım 2026 arasındaki ana ağ sürümü (v3.2.7 onun yerini aldı; test ağı 12 Kasım 2026'dan beri [v3.2.8](#v328) çalıştırır). Yönetişim önerisi 15 bunu ana ağda 4 Kasım 2026'da (yaklaşık 14:45 UTC) **4.020.000** yüksekliğinde uyguladı: düğümler o bloğa kadar v3.2.5'te kaldı, orada durdu ve v3.2.6 ile yeniden başladı. `qorechain-diana` test ağı onu önce aldı, test ağı yönetişim önerisi 28 ile 8.970.638 yüksekliğinde (27 Ekim 2026, 16:58 UTC). O sırada ana ağ manifestosu `version` ve `minCompatible` değerlerini 3.2.6 olarak, `upgradeHeight` değerini 4020000 olarak ayarlıyordu; dolayısıyla o dönemde ana ağa katılan bir düğümün v3.2.6'ya ihtiyacı vardı (yeni düğümler artık v3.2.7 manifestosunu izler). İmza biçimi (sign-bytes v2), adresler, ondalıklar, memolar ve ücretler değişmez.

* **Yeni okuma rotaları, artık ana ağda sunuluyor.** 4 Kasım 2026'da ana ağda kontrol edildi: `GET /qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/` altındaki PRISM (`x/rlconsensus`) sorgularının tamamı (`agent`, `params`, `observation`, `reward`, `policy`, `applied_params`, `last_action`), `/qorechain/reputation/v1/` altındaki itibar rotaları (`params`, `validators` ve `validator/{address}`) ve IBC v2 istemci rotaları `/ibc/core/client/v2/config/{client_id}` ile `/ibc/core/client/v2/counterparty_info/{client_id}`. Hepsi `https://api.qore.host` üzerinde HTTP 200 yanıtı verdi; karşı tarafı olmayan bir istemci için 404 döndüren `counterparty_info` hariç (ana ağda henüz IBC istemcisi yok). v3.2.6'dan önce ana ağ bu rotalarda 501 döndürüyordu. `/qorechain/amm/v1/` altındaki AMM rotaları her iki ağda da yanıt verir. Bkz. [REST / gRPC başvurusu](/api-reference/rest-grpc-endpoints).
* **PRISM ana ağda gözlem modunda kalır.** Yeni rotalar ana ağ ajanını olduğu gibi gösterir: temkinli (conservative) mod, hiçbir politika ağırlığı yüklenmemiş, hiçbir adım atılmamış (`current_epoch` ve `total_steps` 4 Kasım 2026'da `0` okunur) ve dört PRISM kontrol mesajı devre kesici tarafından hâlâ kapalıdır. Test ağında ajan gölge modunda çalışır (test ağı yönetişim önerisi 29 ile ayarlandı): her 10 blokta bir gözlem yapar ve hiçbir değeri değiştirmeden önerilen bir eylemi kaydeder. Bkz. [PRISM](/architecture/prism-consensus-engine).
* **EVM'de canlı PRISM değerleri.** `rlConsensusParams` precompile'ı (adres `0x0000000000000000000000000000000000000c01`) artık sabit sayılar yerine modülün uygulanan değerlerini döndürür. Ana ağda hiçbir EVM precompile'ı etkin değildir (etkin liste hâlâ boştur); bu nedenle bu yalnızca yönetişim onu etkinleştirdiğinde orada geçerli olur; test ağında etkindir.
* **Kilitli stake için undelegation daha erken reddedilir.** Bir düğüm, katmana kilitli stake'in undelegation veya redelegation işlemini mempool'a ulaşmadan reddeder; böylece ücret doğurmaz. Reddedilen bir işlem simülasyonu modülün hata kodunu yanıt gövdesinde korur ve ikili gRPC metaverisi artık REST trailer'ları olarak gönderilmez.
* **RDK.** Toplu sorgular bir `withdrawals_bound` alanı kazanır.
* **IBC hız sınırı.** IBC transferleri için kanal başına bir hız sınırlayıcı: kotalar, saat cinsinden pencere başına arzın tam sayı yüzdesidir. **Sınırları yönetişim belirler; hiçbir şey otomatik değildir ve bugün hiçbir sınır belirlenmemiştir** (boş küme sınırsız anlamına gelir). İletilen bir paket her iki kanalda da ücretlendirilir ve bir iade kotayı geri verir. Ana ağda henüz IBC kanalı yok.
* **IBC paket iletme.** Gelen bir IBC v1 transferi, onu başka bir kanala gönderen bir `forward` memosu (alıcı, port, kanal) taşıyabilir; bir atlama başarısız olursa iadeler göndericiye yapılır. Yeniden deneme yoktur ve varsayılan atlama zaman aşımı 10 dakikadır; varışta ERC-20'ye dönüşen bir token iletilemez.
* **08-wasm hafif istemcileri.** 08-wasm hafif istemci mesajları (bir istemci ikili dosyasını depolama, taşıma ve kaldırma) yalnızca yetki sahibine açık olarak eklenir. İzin verilen istemci türleri hâlâ yalnızca standart istemciyi içerir (ana ağda `07-tendermint`); bu nedenle yönetişim `08-wasm` ekleyene kadar hiçbir wasm hafif istemcisi oluşturulamaz.
* **Fest test tokenleri (yalnızca test ağı).** Builder fest için dağıtılan üç ERC-20 sözleşmesi, test ağı yönetişimi (öneri 26) tarafından bank birimleri olarak kaydedildi: fUSD (6 ondalık), fETH (18) ve fBTC (8). Bunlar değeri olmayan, yalnızca test ağına ait test tokenleridir ve ana ağda yoktur. Bkz. [Faucet](/dashboard/faucet#fest-tokens).

---

## v3.2.5: Yerel Anahtar Kayıt Defteri, Yönetişimle Yönetilen Çapraz-VM ve Sözleşmeler, Açık RDK İtirazları (ana ağ) {#v325}

**Sürüm odağı:** 29 Ekim ile 4 Kasım 2026 arasındaki ana ağ sürümü (v3.2.6 onun yerini aldı). Yönetişim önerisi 14 bunu ana ağda 29 Ekim 2026'da (yaklaşık 16:04 UTC) **3.906.833** yüksekliğinde uyguladı: düğümler o bloğa kadar v3.2.4'te kaldı, orada durdu ve v3.2.5 ile yeniden başladı; işlem imzalama değişmez. `qorechain-diana` test ağı onu önce aldı, test ağı yönetişim önerisi 15 ile 8.890.800 yüksekliğinde (26 Ekim 2026); test ağı 27 Ekim'de v3.2.6'ya geçti. v3.2.5 güncel olduğu sürece ana ağ manifestosu `minCompatible` değerini 3.2.5 olarak ayarladı; artık 3.2.6'dır (bkz. [v3.2.6](#v326)). Yükseltme, protokol özelliklerini yükseltme yüksekliğinde etkinleştirir (ana ağda 83 tanesi etkindir, `GET /qorechain/pqc/v1/protocol_features` adresinde listelenir). **Bu yükseltmeyle hiçbir EVM precompile etkinleştirilmez**: her biri kendi yönetişim oylamasını gerektirir ve ana ağda etkin statik precompile listesi hâlâ boştur.

* **Yerel ML-KEM anahtar kayıt defteri.** Bir hesap, başkalarının adresine göre arayabilmesi için zincirde bir kuantum-sonrası şifreleme anahtarı (ML-KEM) kaydedebilir.
* **Yönetişim altında soyut hesaplar.** Soyut hesap yapılandırmasını yönetişim denetler ve harcama kuralları daha sıkı denetlenir: hiçbir şeyi sınırlamayan bir kural reddedilir ve boş veya tümü sıfır olan bir limit girdisi artık gerçek limitleri kaldırmaz. Akıllı hesaplar ana ağda hâlâ kapalıdır (`enabled` değeri `false`).
* **Yönetişim altında çapraz-VM çağrıları.** Çapraz-VM köprüsünün çağırabileceği sözleşmelerin izin listesi yönetişim tarafından yönetilir ve `GET /qorechain/crossvm/v1/params` adresinde sunulur (v3.2.5'ten önce ana ağ 501 yanıtı veriyordu). Çapraz-VM çağrısının kurallı bir yanıt biçimi vardır (`abi.encode(bytes)`, reddedildiğinde `Error(string)`), sınırlı yürütmeyle atomik olarak çalışır ve tamamlanan girdiler budanır. İzin listesi boştur, `0x...0901` çapraz-VM precompile'ı etkin değildir ve `MsgCrossVMCall` devre kesici tarafından hâlâ kapalıdır; dolayısıyla ana ağda henüz hiçbir şey VM'ler arasında çağrı yapamaz.
* **Yönetişimle yönetilen CosmWasm dağıtımı.** Sözleşme yükleme yalnızca yönetişime açık kalır; onaylı kodun örneklenmesi amaçlanan yoldur. Ana ağda örnekleme hâlâ devre kesici tarafından kapalıdır ve varsayılan örnekleme izni hâlâ `Nobody`'dir.
* **RDK yerleşimi.** Rollup batch'leri sırayla yerleşir, herhangi bir hesap bir itirazı çözebilir (zincir sahtecilik ispatını kendisi kontrol eder), çekimler sahtecilik ispatlarına bağlanır ve RDK parametreleri yönetişimle değiştirilebilir olup `GET /qorechain/rdk/v1/params` adresinde sunulur. Bkz. [rollup'lar için zincir v3.2.5 davranışı](/rollups/overview#v325). Ana ağda henüz hiç rollup oluşturulmamıştır.
* **Hızlandırılmış öneriler oylarını korur.** Kısa sayımında başarısız olup normal bir öneriye dönüşen hızlandırılmış bir öneri, o ana kadar verilmiş oyları korur.
* **EVM precompile kuralları.** Precompile çağrıları EVM yetkilendirme penceresiyle sınırlandırılır ve devre kesici bunlara da uygulanır.
* **Kuantum-sonrası doğrulama imzalayan başına bir kez ücretlendirilir** ve **tam simülasyon gazı**: bir işlem simülasyonunun bildirdiği gaz artık işlemin kullandığıyla eşleşir.
* **İstemci desteği.** SDK 0.12.0 (30 Ekim 2026, beş dilin tamamı) bu sürümün istemci sürümüdür: hibrit işlemler için kesin gaz, ML-KEM anahtar kayıt defteri oluşturucuları ve okuması, soyut hesap okumaları ve varsayılan ön ayarlar olarak herkese açık uç noktalar. Bkz. [0.12.0 ile gelenler](/sdk/install#whats-new-0120).
* **Sertleştirme**, Solana uyumlu (SVM) hattı, çapraz-VM, rollup'ları ve ücret fiyatlamasını kapsayan iki güvenlik denetiminden: diğer tokenlerle ödenen ücretler doğru türde havuzlardan fiyatlanır, başarısız bir işlemdeki yakım dönüştürülmüş ücreti kullanır ve SVM dağıtımları, yürütme ve hesaplama sınırlandırılır.

## v3.2.4 — Işık Düğümü Kayıt Penceresi ve İsteğe Bağlı Zaman Kilitli Stake

**Sürüm odağı:** 23 Ekim'den 29 Ekim 2026'ya kadar olan ana ağ sürümü. Önce `qorechain-diana` test ağında çalıştı: test ağı yönetişim önerisi 13 bunu **8.337.253** yüksekliğinde (19 Ekim 2026) uyguladı. Ana ağda yönetişim önerisi 13 bunu 23 Ekim 2026'da **3.742.566** yüksekliğinde uyguladı: düğümler o bloğa kadar v3.2.3'te kaldı, orada durdu ve v3.2.4 ile yeniden başladı; işlem imzalama değişmez. Aşağıdaki her özellik ana ağda ve test ağında canlıdır.

* **Işık düğümü kayıt penceresi.** Bir ışık düğümünün ödül sınırı, önceki yerleşim ile düğümün kendi kaydından hangisi daha geçse oradan başlar; böylece yeni bir kayıt, katılmasından önceki birikmiş bir tutarı toplamaz.
* **İsteğe bağlı zaman kilitli stake (`x/stakingtier`, yeni bir modül).** Bir delegatör, delegasyonunun bir kısmını 3, 6 veya 12 ay için kilitleyebilir; kilitli kısım delegasyondan çıkarılamaz veya yeniden delege edilemez, erken kilit açmaya ise yakılan bir ceza ile izin verilir. Asgari kilit 10 QOR'dur. Bkz. [Stake ve Delegasyon](/user-guide/staking-and-delegation#time-locked-staking).
* **Yeni emisyon modu.** `x/inflation`, `target_apy_bps` parametresiyle (her iki ağda `0`; ana ağda yürürlükteki mod hâlâ `fixed`) üçüncü bir emisyon modu olan `target_apy`'yi kazanır. Bir ağın emisyon modunu değiştirmek ayrı bir yönetişim kararıdır; yürürlükteki mod `/qorechain/inflation/v1/params` adresinde gösterilir.
* Kuantum-sonrası hesap kayıtlarında **`possession_proven` bayrağı**; hesap anahtarları için sahiplik kanıtı isteğe bağlı kalır.
* **Köprü doğrulayıcısı sahiplik kanıtı.** Bir köprü doğrulayıcısını kaydetmek, bir sahiplik kanıtı ve başka hiçbir köprü doğrulayıcısının kullanmadığı bir anahtar gerektirir.
* **Blok süresi cinsinden RDK itiraz penceresi.** İyimser itiraz penceresi, ondan türetilen bir blok sayısı yerine blok süresi cinsinden sayılır.
* **Düğüm-yerel sertleştirme** (JSON-RPC istek sınırları, durum-senkronizasyonu parça bütçesi, anahtar kaydı ön denetimleri) ve yeni sorgular (`protocol_features`, `auth_nonce` ve `monthly_cap_active` gibi ek ışık düğümü ödül havuzu alanları).

## v3.2.3 — İkinci Ekim Güvenlik Paketi

**Sürüm odağı:** İkinci Ekim sertleştirme paketi; ana ağda yönetişim önerisi 11 ile **3.662.051** yüksekliğinde (20 Ekim 2026, 16:01 UTC) uygulandı; test ağında daha önce 8.003.746 yüksekliğinde (15 Ekim) uygulanmıştı. Yükseltme, o yükseklikte 52 protokol özelliğini açar; imza biçimi, adresler, ondalık basamaklar, memolar ve ücretler değişmez.

* **Kuantum-sonrası anahtar bütünlüğü.** Zayıf, dejenere ve daha önce kullanılmış anahtarlar kayıtta reddedilir; hibrit anahtar bakımı sıkılaştırılır; kuantum-sonrası anahtar yönetimi mesajları artık authz üzerinden çalıştırılamaz; bir hesap son imzalama algoritmasını kaldıramaz. Kayıt (`MsgRegisterPQCKeyV2`, `tx pqc register-key-v2 ... --pqc-key <name>`), varsa doğrulanan **isteğe bağlı bir sahiplik kanıtı** kabul eder.
* **Kapsamlı EVM pencereleri.** `MsgOpenEVMWindow`, bir pencereyi daraltan isteğe bağlı `native_only` (yalnızca düz yerel QOR transferleri) ve `allowed_targets` (en fazla 16 alıcı) alanlarını alır. Bkz. [EVM yetkilendirme penceresi](/getting-started/first-transaction#evm-window).
* RDK için **rollup teminat defteri**, precompile sertleştirmesine sahip **atomik VM'ler arası kuyruk** ve **kurallı stake yetkilendirmesi**.
* **Yalnızca kendine vesting oluşturma.** Vesting hesabı oluşturma yalnızca oluşturanın kendi hesabını fonlayabilir (üç vesting mesajı ayrıca devre kesicide kapalı kalmaya devam eder).
* **Ekonomi düzeltmeleri.** Emisyon yılı dönem uzunluğundan türetilir; AMM blok-sonu işi sınırlandırılır; yakma kayıtları budanır; kayıtlı sahipsiz stake sahibi payı yükseltme yüksekliğinde 0'dan 3.807.496,79 QOR olarak yeniden hesaplandı (bkz. [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Işık düğümü aylık sınırı.** Düğüm başına ödül sınırı artık aylık olarak belirtilir: düğüm başına 30 günde 2.000 QOR; blok süresine ve çalışma süresine göre orantılanır.
* **Yönetişimle değiştirilebilir lisans otoritesi.** Yeni bir `MsgUpdateAuthority`, yönetişimin lisansları veren otoriteyi değiştirmesine olanak tanır.
* **Genel derlemeler genel ağları reddeder.** Genel kaynak ağacından derlenmiş bir ikili dosya, canlı bir ağa yönlendirilirse durur.
* **Yeni okuma rotaları.** `x/inflation` parametreleri ve dönem kaydı, ana ağda REST üzerinden sunulur (`/qorechain/inflation/v1/params`, `/epoch_info`).

## v3.2.2 — Bağımlılık Güncellemesi ve Birinci Ekim Güvenlik Paketi (ana ağ)

**Sürüm odağı:** Ana ağda yönetişim önerisi 7 ile **3.556.788** yüksekliğinde (16 Ekim 2026, 17:59 UTC) uygulanan koordineli bir yükseltme; test ağında 6.905.034 yüksekliğinde (2 Ekim) uygulandı. İmza biçimi değişmez.

* **Bağımlılıklar.** Cosmos SDK v0.53.8, konsensüs motoru v0.38.26 ve ibc-go v10.7.
* Yükseltme yüksekliğinde **26 protokol özelliği** açılır; bunların arasında şunlar vardır: EIP-7702 delegasyonu bir kuantum-sonrası onay gerektirir (`MsgAuthorizeEVMDelegation`; `MsgClearEVMDelegation` veya `MsgCloseEVMWindow` ile temizlenir); multisig sınırları blok yürütmede uygulanır; doğrulayıcı kabulü her yolda denetlenir; AMM bütünlük denetimleri; modül hesapları EVM üzerinden sahiplenilemez; EIP-155 öncesi işlemler reddedilir; kuantum-sonrası anahtar kaydı klasik anahtarı doğrular; RDK ve çok katmanlı çıpa mesajı ikinci bir biçime (v2) geçer; ve başarısız işlem yakma kanalı uygulanır.

## v3.2.1 — Düğüm Sertleştirmesi

**Sürüm odağı:** Ana ağ için düğüm-yerel bir güvenlik sürümü (14 Ekim 2026): **yükseltme yüksekliği yok, konsensüs değişikliği yok ve yönetişim oylaması yok**. v3.2.0 üzerindeki düğümler zinciri takip etmeye devam eder.

* Genel API'nin kaynak sınırlarını sertleştirir, EVM JSON-RPC'yi ve mempool'u sınırlandırır ve terfi ettirilen EVM işlemlerini yayar (gossip).
* EVM zincir kimliğini düğüm yapılandırmasında sabitler ve Cosmos zincir kimliğiyle çapraz kontrol eder; operatörler `app.toml` içinde `evm-chain-id = 9801` ayarlamalıdır (farklı bir değer hata olarak günlüğe yazılır).
* Konsensüs motoru bağımlılığını günceller; sistem saatini NTP ile senkronize tutun (60 saniyeden fazla sapma düğümü durdurur).
* Her operatör için önerilir; ana ağ manifestosundaki `minCompatible` değeri o sırada 3.2.0'dı.

v3.2.1 düğüm düğüm uygulandı ve yükseltme yüksekliği yoktur; ana ağda v3.2.2 (16 Ekim), v3.2.3 (20 Ekim), v3.2.4 (23 Ekim), v3.2.5 (29 Ekim), v3.2.6 (4 Kasım) ve v3.2.7 (12 Kasım) tarafından geçersiz kılındı.

## v3.2.0 — EVM Yetkilendirme Penceresi ve Muhasebe Düzeltmeleri

**Sürüm odağı:** Kuantum-sonrası gerekliliğini her hatta geçerli kılmak ve iki muhasebe açığını kapatmak. Ana ağda yönetişim önerisi #6 ile **2.981.742** yüksekliğinde (25 Eylül 2026, 12:07 UTC) uygulandı; test ağında 5.920.000 yüksekliğinde uygulandı.

* **EVM yetkilendirme penceresi (EVM cüzdanları için uyumluluğu bozan değişiklik).** Bir EVM işlemi artık yalnızca kayıtlı bir ML-DSA-87 anahtarına **ve** açık bir pencereye sahip bir hesaptan kabul edilir. Pencere, bir Cosmos-hattı mesajıyla (`MsgOpenEVMWindow`, hibrit ML-DSA-87 imzası (FIPS 204) ile) açılır ve blok sayısı (≤ 17.280), işlem sayısı (≤ 1.000) ve toplam değer (aktarılan değer artı her işlemin azami ücreti) ile sınırlandırılır; `MsgCloseEVMWindow` onu iptal eder. Bir pencerenin içinde standart Ethereum imzalama değişmez. 16 Eylül'den beri ana ağda devre kesici ile kapatılmış olan EVM hattı, kuralın yürürlüğe girdiği blokta yeniden açıldı. Bkz. [EVM yetkilendirme penceresi](/getting-started/first-transaction#evm-window).
* **Hibrit imza v2.** Kuantum-sonrası imzalar artık alan etiketli, zincire bağlı imza baytları üzerinden atılır; ilk biçim yükseltme yüksekliğinden itibaren reddedilir. İstemciler biçimi seçmek için düğümün uygulanmış yükseltme planlarına bakar; CLI (`--sign-bytes auto`), SDK 0.8.x ve wallet-adapter 0.2.x bunu yapar. Anahtar geçişi ve köprü tanıklığı (attestation) yükleri de aynı şemaya taşındı. Bkz. [Kuantum-Sonrası Güvenlik](/architecture/post-quantum-security#sign-bytes-v2).
* **Stake sahibi payı ödendi.** Ücret bölüşümündeki %10'luk stake sahibi payı hiçbir alacağı karşılamayan bir yere yatırılıyordu; bu yükseltmeden itibaren normal bir stake ödülü olarak ödenir. Halihazırda birikmiş tutar (ana ağda 6.693.045,92 QOR) zincir üzerinde kayıtlıdır (`GET /qorechain/burn/v1/stranded_rewards`) ve yalnızca bir yönetişim oylamasıyla (`MsgReleaseStrandedRewards`) hareket ettirilebilirdi; yönetişim bunu Ekim 2026'da serbest bıraktı (bkz. [yönetişim zaman çizelgesi](#governance-timeline) ve [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Işık düğümü ödül rezervi.** Hiçbir düğümün uygun olmadığı dönemde biriken %3'lük ışık düğümü payı (ana ağda 3.156.009,33 QOR) bir rezerv olarak kaydedilir (`GET /qorechain/lightnode/v1/reward_pool`), dağıtımın dışında tutulur ve yalnızca yönetişimle hareket ettirilebilir (Ekim 2026'da serbest bırakıldı); bundan sonra dağıtım yalnızca bir önceki çalıştırmadan beri biriken tutarı öder ve düğüm başına sınırlıdır. Işık düğümü kaydı bu sürümde hâlâ kapalıydı ve o tarihten beri açıldı (bkz. [Işık Düğümü](/light-node/overview#reward-program-status)).
* **Gönderen başına işlem sınırı** artık uygulanıyor (röleler çalışabilsin diye gönderen başına 30 blokta 600 işlem).
* **Yükseltme modülü sürüm haritası** artık her modülü (48) listeliyor; bu, sonraki geçişleri etkileyecek bir açığı kapatıyor.
* Ayrıca: köprü modülü hesabı ve tanıklık yükleri sertleştirildi, önerilen bloklar doğrulanıyor, rollup yerleşimi rollup'ın sıralayıcısıyla (sequencer) sınırlandırıldı ve rollup başına teminat ile etkin bir oluşturma yakımı eklendi, çok katmanlı oluşturucu stake'i kayıtta kilitleniyor ve hizmetten çıkarmada iade ediliyor, akıllı hesap `enabled` bayrağı her yolda uygulanıyor, doğrulayıcı kabul ve vesting oluşturma yolları authz iç içe geçmesine kapatıldı.

## v3.1.96 + v3.1.97 — QoreChain Native Erişim Kilidi

**Sürüm odağı:** QoreChain Native'in üzerine inşa edildiği çalışma zamanı olan CosmWasm için endüstri genelinde yayımlanan bir güvenlik uyarısının ardından, izinsiz sözleşme kodu yükleme ve örnekleme (instantiation) kapatılıyor.

* **Sözleşme yükleme ve örnekleme artık açık izin gerektiriyor.** `code_upload_access` ve `instantiate_default_permission`, hem ana ağda hem de test ağında `Nobody` olarak ayarlandı — canlı olarak doğrulandı, bu iki etiketten hangisinin bir düğümde çalıştığından bağımsız olarak, çünkü bu yalnızca daha yeni ikili dosyaların uyguladığı bir şey değil, zincir üzerinde bir parametre. Bir sözleşme geliştiriyorsanız bunun ne anlama geldiği için bkz. [QoreChain Native Geliştirme](/developer-guide/cosmwasm-development). Zaten örneklenmiş sözleşmeler etkilenmez — `execute` ve `query` eskisi gibi çalışır. Her iki ağda da üç QoreChain Native yükleme ve örnekleme mesajı devre kesici ile kapatılmıştır.
* Aynı uyarının sertleştirme rehberliğine uygun olarak **konum-bağımsız (PIE) yayın derlemeleri**, böylece bir istismarın tahmin etmesi gereken bellek adresi süreç başına rastgeleleştirilir. Dinamik bağlantılı ikili dosyalar yalnızca bir derleme bayrağına ihtiyaç duydu; durumu bozmadığı doğrulandı.

## v3.1.95 — Cosmos EVM Sertleştirmesi

**Sürüm odağı:** EVM bakiye muhasebesi kütüphanesine yönelik kademeli güvenlik güncellemesi.

* **Taşma sertleştirmesi** — Bir EVM bakiye-güncelleme yolu, artık aşırı bir taşma durumunda sessizce sarmalanmak yerine güvenli bir şekilde başarısız oluyor. Konsensüsü bozmayan, kademeli bir güncelleme olarak sunuldu — hiçbir yönetişim oylaması veya koordineli durdurma yüksekliği gerekmedi.

## v3.1.94 — Emisyon Tavanı ve Yönetimsel Mesaj Sertleştirmesi

**Sürüm odağı:** Stake ödülü emisyonunu gerçek ağ koşullarıyla uyumlu hale getirmek ve yetkili yönetimsel mesajlar üzerindeki yetkilendirme denetimlerini sıkılaştırmak.

* **Emisyon tavanı** — Tam bonded-stake desteğiyle kabul edilip 2.122.074 yüksekliğinde (26 Ağustos 2026) uygulanan bir yönetişim önerisi, orijinal azalan emisyon takvimini, sert ve kümülatif bir tavan altında dönem başına sabit bir tutarla değiştirdi. Orijinal takvim, çok daha olgun, tamamen bonded bir ağ için kalibre edilmişti; gerçek bonded stake'e karşı, amaçlanandan çok daha hızlı ödeme yapıyordu. Dönem başına tutar ve tavan, 19 Ekim 2026'da yönetişim önerisi 10 ile yükseltildi. Güncel rakamlar için bkz. [Tokenomics](/architecture/tokenomics#staking-reward-schedule).
* **Yönetimsel mesaj sertleştirmesi** — Bir dizi yetkili, yetki-korumalı yönetimsel mesajın imzalayanı artık mesajın kendisinde taşınan bir değere güvenmek yerine yönetişim modülünün kendi adresine karşı doğrulanıyor.
* Ayrıca, doğrudan bu sürüme güncelleme yapan herhangi bir düğüm için v3.1.92'deki düğüm devreye alma güvenilirliği düzeltmesini de taşıyor.

## v3.1.92 — Düğüm Senkronizasyon Güvenilirliği

**Sürüm odağı:** Anlık görüntülerden ve yayınlanan zincir arşivinden daha güvenilir düğüm devreye alma.

* **Anlık görüntü ve arşiv senkronizasyon düzeltmesi** — Bir durum-senkronizasyonu anlık görüntüsünden veya yayınlanan zincir arşivinden geri yükleme yapan bir düğümün, belirli geçmiş bloklardan sonra senkronizasyonu tamamlayamama sorunu giderildi. Her iki yol üzerinden devreye alma artık güvenilir şekilde tamamlanıyor.

## v3.1.90 — Işık Düğümü Çalışma Süresi Muhasebesi

**Sürüm odağı:** Işık düğümü ödül uygunluğu için ölçülen çalışma süresi artık zaman içinde tutarlı biçimde birikiyor.

* **İleriye doğru biriken çalışma süresi** — Bir ışık düğümünün ödül uygunluğu çalışma süresi, artık her kendi kaydından itibaren, o andaki geçerli kalp atışı aralığında ileriye doğru beklenen kalp atışı sayısını biriktirerek hesaplanıyor; tüm geçmişinin, o an geçerli olan aralığa göre yeniden hesaplanması yerine. Bu nedenle kalp atışı aralığındaki bir yönetişim değişikliği yalnızca bundan sonrasını etkiler ve bir düğümün geçmiş performansını asla geriye dönük olarak yeniden derecelendirmez.

## v3.1.86 — Doğrulayıcı Kurtarma Güvencesi

**Sürüm odağı:** Bir doğrulayıcı artık kesinti hapishanesinden kurtulmakta kalıcı olarak kilitli kalamaz.

* **Hapishane kilidi düzeltmesi** — Kayıtlı bir kuantum-sonrası anahtarı olmayan bir doğrulayıcı operatör hesabı, hibrit imza zorunluluğu klasik yedeği devre dışı bırakılmış şekilde zorunlu olarak ayarlansa bile, artık her zaman kesinti hapishanesinden kurtulmak için `MsgUnjail` gönderebilir. Daha önce böyle bir hesabın kurtulma yolu yoktu, çünkü hapisten çıkmak zaten gönderilmesi engellenmiş bir işlem göndermeyi gerektiriyordu.
* **Durum-senkronizasyonu anlık görüntüleri** — Anlık görüntü üretimi ağ genelinde etkinleştirildi; bu sayede yeni doğrulayıcılar ve tam düğümler, tam bir geçmiş yeniden oynatma yerine durum senkronizasyonu ile hızlıca katılabilir.

## v3.1.85 — Bağlı Cüzdanlar Üzerinden Yetkili Harcama

**Sürüm odağı:** Bağlı bir harici cüzdan anahtarı (Phantom, MetaMask) artık tek kurallı kuantum-sonrası hesaptan — en az ayrıcalık izinleri, harcama limitleri ve anında iptal altında — **harcama** yapabilir.

* **Yetkilendirici yürütme hatları** — Kayıtlı bir yetkilendiricinin, hesap sahibi mevcut olmadan kurallı hesaptan transferleri yetkilendirmesini sağlayan iki yeni mesaj: **`MsgExecuteEVM`** (hesabın `0x…` adresinden bir EVM çağrısı/transferi) ve **`MsgExecuteCosmos`** (bir Native-hattı banka gönderimi). Bir **röle (relayer)**, zarfı gönderir ve ücretini öder — kendi hibrit PQC imzası işlem gereksinimlerini karşılar — yetkilendiricinin alan-ayrımlı, tekrar-oynatmaya karşı bağlanmış imza baytları üzerindeki imzası ise yetkilendirmenin ta kendisidir. Harici anahtarın hiçbir zaman bir ML-DSA ortak imzasına ihtiyacı olmaz.
* **Yetkilendirici olarak MetaMask** — secp256k1 yetkilendiricileri artık (33 baytlık sıkıştırılmış anahtar biçimine ek olarak) **20 baytlık Ethereum adresleriyle** kaydedilebilir ve **EIP-191 `personal_sign`** ile doğrulanabilir; böylece standart bir MetaMask hesabı bağlanıp limitler dahilinde harcama yapabilir.
* **Her üç hatta da uygulama** — İzin kapsamları ve **SpendingRule** değer limitleri (işlem başına + günlük tavanlar) Native, EVM ve SVM hatlarının tümünde uygulanır; anahtar yönetimi mesajları hiçbir zaman devredilemez. Farklı hata kodları, cüzdanların doğru mesajı göstermesini sağlar: `5` harcama limiti aşıldı, `6` yetkilendirici süresi doldu, `10` izin reddedildi, `11` tekrar oynatma reddedildi.
* **İzin şeması sorgusu** — `GET /qorechain/abstractaccount/v1/permission_schema` (ayrıca gRPC/CLI üzerinden), kurallı izin taksonomisini (11 izin), mesaj→izin eşlemesini ve devredilemez mesaj listesini döndürür; böylece cüzdanlar kapsamları sabit kodlamadan doğrulayabilir.
* **Aynı algoritmalı PQC anahtar rotasyonu** — Yeni **`MsgRotatePQCKey`**, bir hesabın ML-DSA-87 anahtarını aynı algoritma içinde döndürür (eski ve yeni anahtarlarla çift imzalı); bu, eski türetilmiş anahtarların kurallı adrese bağlı türetmeye geçişini ve ele geçirilmiş bir anahtarın emekliye ayrılmasını sağlar. Yeni CLI: `tx pqc rotate-key` ve `tx pqc recover-key` (bir anımsatıcı ifadeden deterministik anahtar kurtarma).
* **Kök anahtar işlemleri etkilenmedi** — Değişiklikler eklemelidir; normal cüzdan ve borsa akışları değişmemiştir. Düğüm operatörleri, ağ yükseltme yüksekliğine kadar **v3.1.85** sürümünde olmalıdır.
* **Mevcut durum** — Akıllı hesap ve bağlı cüzdan özellikleri uygulanmıştır ancak **ana ağda kapalıdır** (`abstractaccount.enabled = false`) ve test ağında açıktır (27 Ekim 2026'da kontrol edildi); ana ağda v3.2.0'dan itibaren bayrak kapalıyken her yetkilendirici yolu reddedilir. Bir bağlama akışı sunmadan önce `GET /qorechain/abstractaccount/v1/config` adresini kontrol edin.

## v3.1.84 — Yetkilendirici İzinleri ve Harcama Limitleri

**Sürüm odağı:** Yetkili harcamanın arkasındaki izin modeli.

* **Kurallı izin taksonomisi** — Başarısızlıkta-kapalı bir mesaj→izin eşlemesiyle on bir izin (`all`, `send`, `delegate`, `withdraw`, `vote`, `evm`, `wasm`, `svm`, `amm`, `ibc`, `deploy`): eşlenmemiş bir mesaj türü reddedilir ve anahtar yönetimi mesajları hiçbir zaman devredilemez.
* **SpendingRule uygulaması** — İzin verilen para birimi listeleriyle birlikte işlem başına ve gün başına (UTC) harcama tavanları, her (hesap, yetkilendirici) çifti için uygulanır ve kaydedilir.
* **SVM hattı yetkilendirmesi** — Yabancı-şemalı bir anahtar (örn. Phantom ed25519) tarafından SVM hattında yetkilendirilen eylemler, aynı merkezi yetkilendirme kapısından geçer.

## v3.1.83 — Her Üç Arayüzde Birleştirilmiş Hesap İmzalama

**Sürüm odağı:** Tek anahtar, tek hesap — Cosmos, EVM ve SVM arayüzlerinde artık yalnızca bakiye tutmakla kalmayıp **imzalayabilen** tek bir birleşik kimlik.

* **Her hatta imzalayan tek anahtar** — Eth-native olarak oluşturulmuş bir hesap (adres = secp256k1 ortak anahtarının keccak'ı), artık EVM işlemlerine ek olarak Cosmos-hattı işlemlerini de `eth_secp256k1` şemasıyla imzalar. Onun `qor1…` (Cosmos), `0x…` (EVM) ve Solana-VM (base58) biçimleri, hem **tek bir bakiye tutan** hem de **her üç hatta harcama yapan** — kuantum-sonrası hibrit (ML-DSA-87) Cosmos işlemleri dahil — tek bir 20 baytlık kimliktir.
* **Kuantum-sonrası imzalama değişmedi** — Birleşik hesap, ML-DSA-87 anahtarını hâlâ kaydeder ve zincirin gerektirdiği FIPS-204 hibrit imzayı taşır; klasik kısım coinType-118 şeması yerine `eth_secp256k1` (keccak) olur. Mevcut coinType-118 hesapları bundan etkilenmez.
* **Konsensüs-tarafsız kademeli yükseltme** — Her iki ağda da **yeniden genesis yapılmadan ve zincir durmadan** kademeli bir ikili (binary) yükseltme olarak sunuldu. Hesap bakiyeleri, geçmişi ve genesis değişmedi.
* **İstemci araçları** — `@qorechain/wallet-adapter` 0.1.5, eth-native Cosmos imzalama (`signClassicalEth` / `signHybridEth`), birleşik 3-adres üretimi ve `walletFromSeed` (herhangi 32 baytlık bir tohumdan — örn. bir Phantom imzasından — kurallı hesabı türetme) ekler; `@qorechain/chain-bridge` bir `eth_secp256k1` imzalama yolu kazanır.

:::caution Düğüm operatörleri — yükseltme gerekli
Tam düğümler **v3.1.83+** çalıştırmalıdır. v3.1.83 öncesi bir düğüm, eth-native (`eth_secp256k1`) bir işlemi çözemez ve bir blokta böyle bir işlem göründüğünde senkronizasyonu durdurur. Güncel paketi [download.qore.host](https://download.qore.host) adresinden indirin.
:::

## v3.1.82 — SVM Üzerinde Yerel QOR Canlıda + Entegratör Etkinleştirmesi

**Sürüm odağı:** Her iki ağda çalışan SVM yerel-QOR birleştirmesi, artı bir borsa veya entegratörün bağlanmak için ihtiyaç duyduğu her şey.

* **Her üç arayüzde canlı birleşik yerel-QOR bakiyesi** — SVM birleştirmesinin (v3.1.81) ana ağda ve test ağında canlı olduğu doğrulandı: aynı hesap, Cosmos'ta `uqor` (6 ondalık basamak), EVM'de wei-tarzı 18 ondalık basamak ve Solana-uyumlu arayüzde lamport (9 ondalık basamak; 1 uqor = 1.000 lamport) olarak görünen tek bir bakiye tutar.
* **Doğrulanmış genel uç noktalar** — Her iki ağda da konsensüs RPC, REST, EVM JSON-RPC ve SVM JSON-RPC için genel HTTPS uç noktaları, artı genel [blok gezgini](https://explore.qore.network). Bkz. [Ağlar](/appendix/networks).
* **İndirmeler** — Sürümlü düğüm ikili paketleri, ana ağ genesis'i ve (SHA-256 sağlama toplamlarıyla) taze zincir verisi anlık görüntüleri [download.qore.host](https://download.qore.host) adresinde yayınlandı.
* **İstemci yığını genelinde deterministik kuantum-sonrası imzalama** — `@qorechain/pqc` 0.1.1, altı dil bağlamasının tümünde ML-DSA-87'yi zincirin kabul ettiğiyle eşleşecek şekilde deterministik olarak (FIPS-204 §3.4) imzalar; `@qorechain/wallet-adapter` 0.1.2, hibrit işlem imzalama için bunun üzerine inşa edilir.
* **Entegratör kılavuzu** — Üç arayüz genelinde para yatırma, para çekme ve düğüm işlemlerini kapsayan yeni [Borsa ve Entegratör Kılavuzu](/developer-guide/exchange-integration).

## v3.1.81 — SVM Yerel-QOR Birleştirmesi

**Sürüm odağı:** Solana-uyumlu arayüzde birinci sınıf bir varlık olarak yerel QOR.

* **SVM üzerinde yerel QOR** — SVM çalışma zamanı artık hesabın yerel QOR bakiyesini, ayrı bir yalnızca-SVM bakiyesi tutmak yerine doğrudan (lamport cinsinden) yüzeye çıkarıyor. `getBalance` ve `getSignaturesForAddress`, yerel fonlar üzerinde çalışır ve Sistem Programı transferleri yerel QOR'u hareket ettirir.
* **SVM adres eşlemesi** — Bir hesabın SVM adresi, 20 baytlık hesap baytlarından (32 bayta sağdan doldurularak, base58 kodlamalı) türetilir; böylece tek bir anahtarın Cosmos, EVM ve SVM adresleri aynı fonlara işaret eder.

## v3.1.80 — Çok Katmanlı Durum-Çıpası Sorguları

**Sürüm odağı:** Rollup'lar için okunabilir, çevrimdışı doğrulanabilir yerleşim çıpaları.

* **Çıpa okuma sorguları** — `x/multilayer` sorgu servisi artık `Anchor`'ı (bir katmanın en son durum çıpası) ve `Anchors`'ı (bir katmanın çıpa geçmişi) sunuyor; böylece istemciler bir katmanın yerleşim çıpasını alıp bağımsız olarak doğrulayabilir.
* **Çok katmanlı için REST ağ geçidi** — Her çok katmanlı sorgu (`params`, `layers`, `layers/{layer_id}`, `anchor/{layer_id}`, `anchors/{layer_id}`, `routing-stats`) artık gRPC'ye ek olarak REST üzerinden de kullanılabilir.
* **ML-DSA-87 yerleşim makbuzları açıldı** — Her çıpa, kurallı alanları üzerinde bir **ML-DSA-87 (Dilithium-5)** imzası taşır ve bu, Rollup Geliştirme Kiti'nin çevrimdışı yerleşim-makbuzu doğrulaması için zincir üzerindeki temeli sağlar.

## v3.1.79 — Köprü Ağları için Doğrulayıcı Otomatik Hazırlama

**Sürüm odağı:** Lisanslı doğrulayıcılar için bağlı ağlarda anahtar teslim katılım.

* **Ağ sürücüsü çerçevesi** — İlgili `validator_<chain>` (veya `qcb_bridge`) lisansına sahip bir QoreChain doğrulayıcısının, yalnızca lisans etkinleştirildikten sonra eşleşen harici ağ istemcisinin aynı düğümde QoreChain orkestrasyonu altında hazırlanmasını, yapılandırılmasını ve çalıştırılmasını sağlayan bildirim tabanlı bir sürücü çerçevesi.
* **37 köprü ağının tümü için sürücüler** — Kapsam, katılım modeline (izinsiz doğrulayıcı, sınırlı/seçilmiş/kabul, L2 tam düğüm ve doğrulama-yapmayan/güven-listeli roller) göre sınıflandırılmış, bağlı her ağı içerir. Harici ağ stake'i ve imzalama anahtarları, ağ başına operatör tarafından sağlanmaya devam eder; QoreChain çerçeveyi ve zorunlu lisans kapısını sunar.

## v3.1.78 — Devreye Almadan Önce Hazır Olma

**Sürüm odağı:** Cüzdanlar, köprüler, IBC ve lisanslama, devreye almadan sonra hiçbir yönetişime gerek kalmadan lansmanda çalışır.

* **Güvensiz-taraf devreye alma sonrası köprü etkinleştirmesi** — Bir `bridge_admin` anahtarı (veya `qcb_bridge` lisans sahibi), tek bir imzalı işlemle (`tx bridge update-chain-config` / `set-verifier-bootstrap`) bağlı herhangi bir zincirin köprüsünü etkinleştirebilir — sözleşme adresini, onay sayılarını, mimariyi, durumu, etkin doğrulayıcıyı ve doğrulayıcı güven kökünü ayarlayarak — hiçbir yönetişim önerisi veya zincir yükseltmesi olmadan.
* **Doğrulayıcı-ağ lisans kapısı** — Orkestratör artık herhangi bir harici ağ istemcisini başlatmadan önce `validator_<chain>` / `qcb_bridge` lisansını (başarısızlıkta-kapalı) uygular.
* **Cüzdan entegrasyon paketleri** — `@qorechain/wallet-adapter` ve `@qorechain/connect` npm'e yayınlandı (v0.1.0); tek çağrılık MetaMask ağ kaydı (EIP-3085, EVM rayında **18 ondalık basamaklı** yerel QOR) ve Keplr gaz-fiyatı yapılandırması ekler.
* **IBC anahtar teslim röle** — Sekiz IBC karşı tarafı için hazır-çalıştırılabilir röle yapılandırması ve kanal başlatma araçları; böylece kanallar devreye almadan sonra özel bir kurulum gerektirmeden ayağa kalkar.

## v3.1.77 — Köprü ve Yakma REST Uç Noktaları

**Sürüm odağı:** Çapraz zincir ve arz modülleri için yalnızca-okunur REST erişimi.

* **Köprü REST uç noktaları** — Köprü modülü için, köprü durumunu gRPC'ye ek olarak standart REST üzerinden de sunan yalnızca-okunur HTTP sorgu uç noktaları.
* **Yakma REST uç noktaları** — Yakma modülü için yalnızca-okunur HTTP sorgu uç noktaları; ücret dağıtımı ve arz verisini standart REST üzerinden sorgulanabilir kılıyor.

## v3.1.76 — SVM Araç Zinciri Modernizasyonu

**Sürüm odağı:** Solana Sanal Makinesi uyumluluk yenilemesi.

* **Güncel araç zinciri program desteği** — SVM yürütmesi, güncel Solana araç zinciriyle derlenmiş programların QoreChain SVM çalışma zamanında çalışacağı şekilde modernize edildi.

## v3.1.75 — Varsayılan Olarak SVM JSON-RPC

**Sürüm odağı:** Kutudan çıktığı gibi çalışan Solana-uyumlu RPC.

* **Solana-uyumlu JSON-RPC** — SVM JSON-RPC sunucusu artık varsayılan olarak etkin (port **8899**) ve düğümle birlikte otomatik olarak başlıyor; SVM araçları için Solana-uyumlu bir RPC arayüzü sağlıyor.

## v3.1.74 — Rollup Profil Ön Ayarları

**Sürüm odağı:** Rollup Geliştirme Kiti kullanılabilirliği ve yerleşim.

* **Profil ön ayarı uygulaması** — Rollup oluşturma artık seçilen profilin ön ayarını (DeFi, oyun, NFT, kurumsal veya tamamen özel) uyguluyor; böylece yeni rollup'lar kullanım durumlarına uygun makul varsayılanları devralıyor.
* **İyimser yerleşim** — İyimser yerleşim yolu (toplu gönderim ve itiraz) uçtan uca çalışır durumda.

## v3.1.73 — Kuantum-Sonrası Özet (Hash) Temeli

**Sürüm odağı:** Varsayılan kuantum-sonrası kriptografik temelin tamamlanması.

* **Varsayılan özet olarak SHAKE-256** — SHAKE-256 (SHA-3 ailesi), varsayılan uygulama özeti olarak benimsendi; bu, **ML-DSA-87 (Dilithium-5)** imzaları, **ML-KEM-1024** anahtar kapsülleme ve **SHAKE-256** özetlemeden oluşan varsayılan kuantum-sonrası temeli tamamlıyor.

## v3.1.72 — Kararlılık ve Bakım

**Sürüm odağı:** Rutin kararlılık ve derleme hattı bakımı.

* **Kararlılık iyileştirmeleri** — Dışarıdan görünür herhangi bir davranış değişikliği olmadan iç kararlılık, bağımlılık ve derleme hattı bakımı.

## v3.1.71 — PQC Hibrit İmzalar Varsayılan Olarak Zorunlu

**Sürüm odağı:** Cosmos işlem yolunda varsayılan olarak açık kuantum-sonrası güvenlik.

* **Varsayılan olarak gerekli imzalar** — Kuantum-sonrası hibrit imzalar artık Cosmos işlem yolunda varsayılan olarak zorunlu: her işlem, klasik **secp256k1** imzasının yanında bir kuantum-sonrası **ML-DSA-87 (Dilithium-5)** imzası taşır.
* **Yönetişim tarafından kontrol edilen zorunluluk** — Zorunluluk modu yönetişim tarafından kontrol edilmeye devam ediyor; varsayılan olarak **gerekli** ayarlandı.

## v3.1.70 — Üretim Sertleştirmesi

**Sürüm odağı:** Canlı ana ağ için üretim sertleştirmesi ve konsensüs optimizasyonu.

* **PRISM konsensüs optimizasyonu** — Canlı ağ koşulları altında uyarlanabilir parametre ayarlaması için PRISM pekiştirmeli öğrenme optimizasyon katmanında, devre kesici güvenlik kontrolleriyle birlikte devam eden iyileştirmeler.
* **Performans ve kararlılık** — Doğrulayıcılar ve tam düğümler genelinde verim, gecikme ve kaynak kullanımı iyileştirmeleri.
* **Operasyonel araçlar** — Ana ağ operatörleri için geliştirilmiş izleme, sorgu ve düğüm işletme ergonomisi.
* **Tokenomics v2.1 uyumu** — Ücret dağıtımı ve emisyon mekaniği, sonlu ve tavanlı emisyonlu ekonomik modelle uyumlu hale getirildi (daha sonra v3.1.94 emisyon tavanıyla yeniden düzenlendi).

## v3.0.0 — Ana Ağ Genesis'i

**Sürüm odağı:** Ana ağ lansmanı ve token üretim etkinliği.

* **Ana ağ lansmanı.** QoreChain ana ağı (`qorechain-vladi`, EVM zincir kimliği 9801) ilk kez **7 Haziran 2026**'da herkese açık olarak başlatıldı; token üretim etkinliği (TGE) genesis'te gerçekleşti. Zincir daha sonra yeniden başlatıldı: mevcut `qorechain-vladi` zincirinin ilk bloğu **29 Haziran 2026** (17:03 UTC) tarihlidir.
* **Beş yönlü ücret bölünmesi** — Doğrulayıcılar, yakma, hazine, stake sahipleri ve ışık düğümleri arasında protokol ücreti dağıtımı (**37 / 30 / 20 / 10 / 3**); ışık düğümleri için özel bir pay ekliyor.
* **Zincir üzerinde AMM** — Zincir üzerinde likidite havuzları ve takaslar için yerel otomatik piyasa yapıcı (AMM) modülü (`x/amm`).
* **Zincir lisanslama** — Protokol yetkilerini kaydetmek ve yönetmek için zincir üzerinde lisans modülü (`x/license`).
* **Sertleştirilmiş yerleşim paradigmaları** — RDK yerleşim modları iyimser, zk, based ve sovereign olarak kesinleşti.

## v1.4.0 — Ana Ağ Öncesi Genişleme

**Sürüm odağı:** Ana ağ öncesinde çapraz zincir kapsamı ve yayın-adayı stabilizasyonu.

* **Genişletilmiş çapraz zincir kapsamı** — Daha geniş bir harici ağ kümesine ek IBC ve köprü bağlantısı.
* **Işık düğümü katılımı** — Işık düğümleri ve ücret-payı ödülleri için temel tanıtıldı.
* **Yayın-adayı sertleştirmesi** — Ana ağ genesis'ine hazırlıkta tüm çekirdek modüller genelinde kapsamlı test, denetim ve stabilizasyon.

## v1.3.0 — Rollup Geliştirme Kiti

**Sürüm odağı:** Egemen ve paylaşılan-güvenlik rollup dağıtımları için yerel rollup altyapısı.

* **x/rdk modülü** — Dört yerleşim paradigmasıyla tam Rollup Geliştirme Kiti: iyimser, zk, based ve sovereign
* **5 ön ayarlı profil** — DeFi, oyun, NFT, kurumsal ve tamamen özel kullanım durumları için önceden yapılandırılmış rollup şablonları
* **Yerel veri kullanılabilirliği** — Blob depolama, saklama yönetimi ve budama yaşam döngüsüne sahip zincir üzerinde DA katmanı
* **EndBlocker otomatik kesinleştirme** — İtiraz penceresi sona erdiğinde, operatör müdahalesi olmadan otomatik toplu kesinleştirme
* **AI destekli profil seçimi** — Amaçlanan kullanım durumuna göre en uygun rollup yapılandırmasını öneren `suggest-profile` sorgusu
* **Çok katmanlı entegrasyon** — Rollup'lar, çok katmanlı mimaride katman olarak kaydolur ve yönlendirme, çıpalama ve itiraz mekaniğini devralır
* **Banka teminat yaşam döngüsü** — Operatör stake'i, rollup işletimi sırasında teminatta tutulur ve temiz kapanışta serbest bırakılır veya slashing'de kaybedilir

## v1.2.0 — IBC ve Köprüler

**Sürüm odağı:** Çapraz zincir bağlantısı ve gelişmiş hesap soyutlamaları.

* *(Tasarlandı; çapraz zincir katmanı hâlâ beklemede — bkz. [Köprü Mimarisi](/architecture/bridge-architecture).)* **25 çapraz zincir bağlantısı** — Harici ağlara 8 IBC kanalı ve 17 QoreChain Köprüsü (QCB) bağlantısı
* **x/babylon modülü** — Bitcoin sahiplerinin QoreChain stake güvenliğine katılmasını sağlayan BTC yeniden-stake entegrasyonu
* **x/abstractaccount modülü** — Programlanabilir harcama kuralları, oturum anahtarları ve özel kimlik doğrulama mantığına sahip akıllı hesap çerçevesi
* **x/fairblock modülü** — MEV'e dayanıklı işlem şifrelemesi için Eşik Kimlik-Tabanlı Şifreleme (tIBE)
* **x/gasabstraction modülü** — Yerel QOR, IBC-köprülenmiş USDC ve IBC-köprülenmiş ATOM'u destekleyen çoklu-token gaz ödemesi tasarımı (henüz açık bir IBC kanalı yok)
* **5 hatlı işlem önceliklendirmesi** — Blok alanı önceliklendirmesi için hat tanımları (yalnızca yapılandırma; canlı mempool tarafından uygulanmıyor)
* **IBC röle yapılandırmaları** — Desteklenen tüm IBC kanalları için önceden yapılandırılmış röle kurulumları
* **Köprüden yakmaya entegrasyon** — Köprü ücretleri, yakma modülünün ücret dağıtımı üzerinden yönlendirilir

## v1.1.0 — PQC Hibrit İmzalar

**Sürüm odağı:** Kuantum-sonrası kriptografik güvenlik ve algoritma çevikliği.

* **Çift secp256k1 (ECDSA) + ML-DSA-87 imzalar** — Her işlem, AnteHandler zincirinde doğrulanan hem klasik hem de kuantum-sonrası bir imza taşır
* **3 zorunluluk modu** — Yapılandırılabilir hibrit imza zorunluluğu: kapalı (mod 0), izin verici (mod 1, PQC isteğe bağlı), zorunlu (mod 2, PQC gerekli)
* **Anahtar kaydı** — İlk derlemeler ilk hibrit işlemde bir PQC ortak anahtarını otomatik olarak kaydediyordu; bu davranış kaldırıldı ve artık bir anahtar `MsgRegisterPQCKeyV2` ile açıkça kaydedilir (bkz. [İlk İşlem](/getting-started/first-transaction#register-pqc-key))
* **SHAKE-256 özet temeli** — PQC ile ilgili tüm özetleme işlemleri, adres türetimi için SHAKE-256 (SHA-3 ailesi) kullanır
* **TEE tanıklama arayüzleri** — PQC anahtar üretimi bütünlüğünü kanıtlamak için Güvenilir Yürütme Ortamı tanıklama desteği
* **Algoritma çevikliği çerçevesi** — Gelecekteki PQC algoritmalarının bir zincir yükseltmesi olmadan yönetişim yoluyla eklenmesine izin veren eklenebilir algoritma kaydı

## v1.0.0 — Genesis (Tokenomics Motoru)

**Sürüm odağı:** Tam tokenomics, çoklu-VM yürütme ve AI destekli operasyonlarla başlangıç protokol lansmanı.

* **x/burn modülü** — Doğrulayıcılar, yakma, hazine ve stake sahipleri arasında dört yönlü dağıtıma sahip çok kanallı ücret yakma mekanizması
* **x/xqore modülü** — Kademeli erken-kilit açma cezaları ve PvP rebase yeniden dağıtımına sahip yönetişim stake türevi
* **x/inflation modülü** — Yıllık düşüşe sahip dönem-tabanlı emisyon (v3.1.94'te, sert bir kümülatif tavan altında dönem başına sabit bir tutarla değiştirildi)
* **PRISM konsensüs katmanı** — Dinamik zincir parametre ayarlaması için pekiştirmeli öğrenme optimizasyonu (PPO), devre kesici güvenlik kontrolleriyle
* **Üçlü havuzlu CPoS** — İtibar puanlarına göre ağırlıklandırılmış RPoS, DPoS ve PoS doğrulayıcı havuzlarına sahip Bileşik Stake Kanıtı (`x/qca` içinde uygulandı; henüz blok üretimine bağlanmadı)
* **QDRW yönetişimi** — İtibar Ağırlıklı Kuadratik Delegasyon (Quadratic Delegation with Reputation Weighting) oy gücü formülü (uygulandı; canlı ağlarda devre dışı)
* **EVM + QoreChain Native + SVM çalışma zamanları** — QoreChain EVM Motoru, QoreChain Native akıllı sözleşmeleri ve Solana Sanal Makinesi olmak üzere üç eşzamanlı yürütme ortamı
* **VM'ler arası köprü** — Tek bir blok içinde EVM, QoreChain Native ve SVM çalışma zamanları arasında mesaj geçişi ve varlık transferleri
* **Kuantum-sonrası kriptografi** — Yüksek performanslı bir PQC kütüphanesi tarafından desteklenen ML-DSA-87 imzalama
* **QCAI** — Dolandırıcılık tespiti, ücret tahmini ve ağ optimizasyonu için isteğe bağlı bir çevrimdışı yan bileşenle birlikte zincir üzerinde sezgisel analiz
* **Konteynerleştirilmiş dağıtım** — Yan bileşen servisi ve blok indeksleyicisiyle tam çoklu-doğrulayıcı test ağı dağıtımı
* **Blok indeksleyicisi** — Geçmiş sorgulama ve analiz için kalıcı depolamaya sahip blok dinleyici
