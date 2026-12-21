---
slug: /developer-guide/svm-v330
title: "v3.3.0'da SVM: Solana Araçları, Anchor ve Çapraz VM Yönleri"
sidebar_label: v3.3.0'da SVM
sidebar_position: 12
---

# v3.3.0'da SVM: Solana Araçları, Anchor ve Çapraz VM Yönleri

**v3.3.0** sürümü, SVM hattını (Solana programlarını çalıştıran hat) ve EVM, SVM ile QoreChain Native arasındaki tüm çapraz VM yönlerini taşır. Bu sayfa, v3.3.0'ın Solana araçlarını kullanan bir geliştirici için neleri değiştirdiğini, hangi bölümleri bugün kullanabileceğinizi ve hangi bölümlerin ana ağda açık olmadığını anlatır.

Adım adım kılavuzu tekrarlamaz. Anahtar kanıtı, pencere komutları, dağıtım ve çağrı için [Test Ağında SVM (v3.2.9)](/developer-guide/svm-testnet-v329) sayfasını okuyun. Bu sayfa v3.3.0 bilgilerini, şu anda geçerli olan ücreti, 21 Aralık 2026'da nelerin test edildiğini ve bir Solana'dan EVM ve Native'e eşleme tablosunu ekler.

## Nerede canlı {#status}

| Ağ | SVM hattının durumu |
| ------- | --------------------- |
| Test ağı `qorechain-diana` (v3.3.0) | **Şu anda canlı.** `GET /qorechain/svm/v1/params`, 21 Aralık 2026'da `enabled: true` ve `deploy_mode: PERMISSIONLESS` döndürdü |
| Ana ağ `qorechain-vladi` | **Kapalı.** Aynı sorgu, yükseltmeden önce 21 Aralık 2026'da `enabled: false` döndürdü. Hat v3.3.0'a yerleşiktir ve **yükseltmede ana ağda kapalı başlar**. Ana ağda yönetişim yoluyla, ayrı oylarla adım adım açılır. Tarih belirlenmemiştir |

Aşağıda çalıştırabileceğiniz her şey test ağına karşı çalıştırılır. Bir yönetişim oyu SVM'yi açana kadar bir ana ağ lansmanını ona göre planlamayın ve önce canlı parametreleri okuyun:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

İlk yanıtta (test ağı, 21 Aralık 2026) `enabled` `true`, `deploy_mode` `PERMISSIONLESS`, `max_cpi` `4`, `max_program_size` ve `max_account_data_size` ikisi de `10485760` (10 MiB) ve `compute_budget_max` `1400000` idi. İkincisinde (ana ağ) `enabled` `false` idi.

## v3.3.0'ın SVM geliştiricileri için neyi değiştirdiği {#changes}

* **Bir Solana imzası 0.05 QOR'dur.** Bir Solana imzasını taşıyan işlem 500,000 gaz olarak fiyatlanır; bu, zincirin gaz başına 0.1 uqor asgari gaz fiyatında 0.05 QOR eder. `getFeeForMessage`, tek imzalı bir transfer için 21 Aralık 2026'da 50,000,000 lamport döndürdü. QoreChain'de ekrandaki 1 "SOL", 1 QOR'dur. v3.3.0'dan önce bu ücret 0.045 QOR idi.
* **Çapraz VM yönleri açık.** Test ağında bir QoreChain Native sözleşmesi bir SVM programını çağırabilir, bir SVM programı EVM'yi veya bir Native sözleşmeyi çağırabilir (yalnızca yönetişim listelediyse) ve EVM köprüsü çağırana geri çağrı yapabilir. Bkz. [Çapraz VM yönleri](#crossvm).
* **SVM değer akışları için limitler vardır.** Bunların parametreleri test ağındadır ve `0` olarak ayarlıdır; bu kapalı demektir. Bkz. [Koruyucular ve limitler](#guardians).
* **Dağıtım politikası.** Test ağı hattının bir dağıtım modu vardır. Orada `PERMISSIONLESS`'tır (herkes dağıtabilir). Ana ağda hat, yönetişimin açılış oylamasında belirlediği modla açılır.
* **Program çağrılarının azami derinliği (CPI): 4.** Canlı parametre `max_cpi` her iki ağda da 4'tür.

## Solana araçlarını bağlamak {#connect}

SVM uç noktası `https://svm-testnet.qore.host` adresidir. Solana komut satırını ona yöneltin:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Solana'nın kendisi üzerinde de çalışıyorsanız, normal ayarlarınız bozulmasın diye ayrı bir yapılandırma dosyası kullanın (`solana -C <file>`).

### Test edilen yöntemler {#methods}

Bu çağrılar 21 Aralık 2026'da `https://svm-testnet.qore.host` adresine gönderildi ve normal bir yanıt döndü:

| Yöntem | Görülen yanıt |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, zincir kimliği `qorechain-diana` ve genesis hash ile birlikte |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | zincir yüksekliği (ilk çağrıda 12,210,197). Bir slot bir bloktur |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | bir base58 blockhash ve 150 blok ilerideki `lastValidBlockHeight` |
| `getBalance` | lamport cinsinden; System programı için 1 idi |
| `getAccountInfo` (base64) | System programı hesabı, `executable` true |
| `getMinimumBalanceForRentExemption` | 1,024 bayt için 8,017,920 lamport |
| `getRecentPrioritizationFees` | ücreti 0 olan tek bir kayıt |
| `getFeeForMessage` | tek imzalı bir transfer için 50,000,000 lamport |
| `simulateTransaction` | gerçek ücret, loglar ve tüketilen birimler; hem bir Anchor programıyla hem de System programıyla |
| `getTransaction` | zincirin tanımadığı bir imza için `null` |
| bilinmeyen bir yöntem | hata `-32601`, `method not found` |

Solana komut satırı ayrıca `solana program show`, `solana program show --buffers`, `solana program dump` ve `solana balance` ile çalıştı. Yöntemlerin tamamı [Solana Uyumlu JSON-RPC](/api-reference/json-rpc-solana-compatible) sayfasındadır. Yukarıdaki tabloda listelenmeyen yöntemler bu turda test edilmedi. Sayfa, tablodan fazlasını uyumluluk olarak iddia etmez.

### Bir işlem göndermek {#send}

**Herkese açık uç nokta Solana işlemlerini iletir**: `https://svm-testnet.qore.host` üzerindeki `sendTransaction`, imzalayan anahtarın açık bir penceresi olduğunda kabul edilir (aşağıya bakın). 21 Aralık 2026'da uç noktanın operatörü, Solana komut satırıyla bu uç nokta üzerinden test transferleri gönderdi ve bunlar `MsgSolanaTransaction` taşıyıcı işlemiyle 0 koduyla kesinleşti (örneğin Solana imzası `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, slot 12,240,642). Aynı günün erken saatlerinde uç noktanın arkasındaki iki düğümden birinde röle anahtarı yoktu ve `-32603` (`this node relays no Solana transactions`) yanıtı veriyordu. Bu düzeltildi; bu yanıtı yine görürseniz isteği tekrar gönderin. Ayrıca komut satırından iletebilir veya kendi ağ geçidinizi çalıştırabilirsiniz; bu, [Herkese açık ağ geçidi olmadan göndermek](/developer-guide/svm-testnet-v329#relay) bölümünde anlatılır.

Komut satırı röle yolunun neye ihtiyaç duyduğu, 21 Aralık 2026'da ölçüldüğü gibi:

* Taşıyıcı gaz: `--gas 500000 --fees 50000uqor`, tek imzalı bir transferi taşıdı (399,312 gaz kullanıldı). `--gas 400000` gazı tüketti.
* Bir programın dağıtım talimatı gibi 500,000 gazdan fazlasına ihtiyaç duyan bir taşıyıcı, Solana işleminin daha yüksek bir ücret imzalamasını gerektirir, çünkü taşıyıcı Solana işleminin imzaladığından daha pahalı olamaz. `solana program deploy ... --with-compute-unit-price 30000000000` bunu yaptı. Taşıyıcısı 1,054,047 gaz kullandı. Ağ geçidinin hatası ayarlanacak kesin fiyatı belirtir, bkz. [Ücretler](/developer-guide/svm-testnet-v329#fees).

### Yetkilendirme penceresi ve anahtar kanıtı {#window}

Bir Solana anahtarı, QoreChain hesabınız adına yalnızca kuantum sonrası anahtarınızla açtığınız bir pencerenin içinde hareket eder. v3.3.0, v3.2.9'un pencere kurallarının hiçbirini değiştirmez: 1 ila 17,280 blok, 1 ila 1,000 işlem, bir değer limiti, 16'ya kadar listelenmiş program ve Solana anahtarının kendisinin imzaladığı bir anahtar kanıtı. Kanıt metni ve komutlar [Test Ağında SVM](/developer-guide/svm-testnet-v329#step-proof) sayfasındadır.

21 Aralık 2026'da görülenler:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` ve ardından `tx pqc cosign` bir pencere açtı (işlem `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, yükseklik 12,210,249). Pencere `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000 (uqor) olarak geri okundu.
* Aynı anahtar için ikinci bir pencere açmak çalıştı ve komut bir sonraki nonce'u kendisi okudu (`key_proof_nonce`, ilk pencereden sonra `1` idi). Yeni pencere eskisinin yerini alır.
* Pencere, kabul edilen her işlemin ücretini sayar. Her biri 0.05 QOR olan yaklaşık 130 yazma işleminden oluşan bir dağıtım, tek bir dağıtımda 10 QOR'luk bir pencereyi tüketti; bu yüzden değeri yazmalar, kira ve transferler için planlayın.
* Bir pencere, kayıtlı bir kuantum sonrası anahtar gerektirir. Bkz. [Anahtar Kaydı](/developer-guide/key-registration).

Bir cüzdandan kullanın: **Phantom ve diğer Wallet Standard cüzdanları bu turda test edilmedi.** Cüzdanınız bir Ed25519 işlemini herhangi bir Solana işlemi gibi imzalar, ancak anahtarın önce açık bir penceresi olmalıdır.

## Bir Anchor programı dağıtmak {#anchor}

21 Aralık 2026'da kullanılan araç zinciri: `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0 (platform tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build`, 127,816 baytlık `target/deploy/hello.so` dosyasını üretti. Program kimliği, `declare_id!` içindeki ve `target/deploy/hello-keypair.json` içindeki kimliktir.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

Bu bayrakların nedeni: `--skip-feature-verify`, çünkü araç aksi hâlde ELF'i Solana'nın kendi özellik kümesine karşı kontrol eder; `--use-rpc`, onay yoklamasının HTTP üzerinden yapılması için; `--with-compute-unit-price`, büyük dağıtım talimatı için (yukarıya bakın). Dağıtıcı anahtar, adım adım kılavuzdaki gibi pencereden fonladığınız sıradan bir Solana anahtarıdır.

Test ağında olanlar (21 Aralık 2026), tek kullanımlık bir hesapla:

| Öğe | Değer |
| ---- | ----- |
| Program kimliği | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| Boyut | 127,816 bayt, `solana program dump` ile aynı olarak geri okundu |
| Yazma maliyeti | yazma işlemi başına 0.05 QOR; ara bellek yaklaşık 130 yazma aldı |
| Program verisi için tutulan kira | 0.89080344 QOR (program kapatıldığında iade edilebilir) |
| Dağıtım işlemi (taşıyıcı) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, yükseklik 12,211,146, kod 0, 1,054,047 gaz |
| Dağıtımın Solana imzası | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

Bu çalıştırmadan notlar:

* **Bunu çalıştırdığımda herkese açık uç nokta henüz iletmiyordu** (21 Aralık 2026'nın ilerleyen saatlerinden beri iletiyor), bu yüzden her yazma, imzalı her işlemi komut satırı rölesine (`tx svm solana-tx`, ardından `tx pqc cosign`) ileten küçük bir yerel ağ geçidinden geçti. Bu benim bir test kurulumumdur, bir ürün özelliği değildir. Normal bir kurulum, röle anahtarlı bir ağ geçidi çalıştırır; yukarıdaki bağlantıya bakın.
* **Hızlı gönderdiğinizde yazmalar reddedilebilir.** Benim çalıştırmamda yaklaşık 130 yazmanın 37'si bir kez başarısız oldu ve `solana`, `--buffer` ile devam etmek için ara bellek tohum ifadesini yazdırdı. Ara bellek anahtarı kurtarılıp devam edildikten sonra dağıtım tamamlandı. Adım adım kılavuzun dediği gibi önce ara belleği yazın, kontrol edin, sonra ara bellekten dağıtın.
* **`anchor deploy` bu turda çalıştırılmadı.** Program, `anchor deploy`'un çağırdığı `solana program deploy` ile dağıtıldı. `anchor deploy`'u burada test edilmemiş sayın.
* **Programı çağırmak:** şablonun `initialize` talimatının hesapları olmadan yapılan bir simülasyonu programı çalıştırdı ve 1,920 hesaplama biriminden sonra `AccountNotEnoughKeys` (3005) Anchor hatasını döndürdü. Bu, programın yüklendiğini ve çalıştığını gösterir. Doğru hesaplarla bir talimatın başarılı bir çağrısı bu turda **yapılmadı**.

## Çapraz VM yönleri {#crossvm}

Çapraz VM çağrıları tek bir işlemde çalışır. Herhangi bir ayak başarısız olursa, o işlemdeki her şey geri alınır. Kuyruk (`async`) ayrı bir yoldur, bkz. [Çapraz VM Çağrıları Başvurusu](/developer-guide/cross-vm-reference). İleti limiti 65,536 bayttır ve kuyruğa alınmış bir çağrı 100 blok sonra zaman aşımına uğrar. Çağrılar her sözleşmeye açık değildir: yönetişim izin listesi `bridge_allowed_targets`, EVM köprüsünün hangi sözleşmelere ve programlara ulaşabileceğine karar verir.

21 Aralık 2026'da test ağında okunanlar:

* `GET /qorechain/crossvm/v1/params`: `enabled` `true`, `bridge_allowed_targets` içinde sekiz `cosmwasm:` kaydı ve `svm:11111111111111111111111111111111` (System programı), ve **`svm_outbound_programs` boş**.
* Devre kesici listesi yalnızca `/cosmwasm.wasm.v1.MsgStoreCode` içeriyordu, dolayısıyla `MsgCrossVMCall`, `MsgExecuteProgram` ve `MsgSolanaTransaction` durdurulmamıştı.
* EVM köprü precompile'ı `0x0901`, etkin precompile listesindeydi. `0x0A01`, `0x0A02` ve `0x0C01` de etkindi.
* v3.3.0'ın tüm çapraz VM protokol anahtarları açık okundu; geri çağrı anahtarı ve bir SVM programının kendi yetkisinden değer ödemesine izin veren anahtar dahil.

| Yön | Test ağı (v3.3.0) | Yükseltmede ana ağ |
| --------- | ---------------- | ---------------------- |
| EVM hesabı veya sözleşmesinden SVM'ye, `0x0901` üzerinden | İzin listesindeki programlar için kullanılabilir; kodsuz bir hesap bir EVM penceresi ve köprü bütçeli bir SVM penceresi gerektirir | Kapalı: yükseltmede hiçbir statik precompile etkin değildir, izin listesi boştur ve SVM hattı kapalıdır |
| Geri çağrılı EVM sözleşmesinden SVM'ye, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | Fonksiyon v3.3.0'da vardır, `targetVM` 1 (QoreChain Native) veya 2'dir (SVM). **Bu turda çağrılmadı** | Fonksiyon yükseltmede gelir, ancak kapalı olan `0x0901` üzerinden erişilir, dolayısıyla ana ağda henüz kullanılamaz |
| Native hesaptan (20 baytlık adres) SVM'ye, `MsgCrossVMCall` | Kullanılabilir, hesabın kendi iletisi olarak | Kapalı (`MsgCrossVMCall` durdurulmuştur, SVM hattı kapalıdır) |
| QoreChain Native sözleşmesinden SVM'ye | Kullanılabilir; sözleşme SVM tarafında kendisi için türetilmiş bir adres olarak imzalar | SVM hattıyla birlikte kapalı |
| SVM programından EVM'ye veya QoreChain Native'e | Yalnızca yönetişimin `svm_outbound_programs` içinde listelediği programlar için; **21 Aralık 2026'da hiçbiri listelenmemişti**, dolayısıyla hiçbir program yapamaz | Kapalı |

Bir SVM programından çağrı şöyle yapılır: program, CPI ile `QoreXVM111111111111111111111111111111111111` yerel programını çağırır. Tek hesabı, çağıran programın kendisi için imzaladığı bir PDA'dır. Bir cüzdan imzacısı orada asla kabul edilmez. Talimat başına en fazla 4 böyle çağrı yapılır. Hedefin yanıtı programa döndürülmez, olaylarda görünür. Hiçbir program listelenmediği için bu yön bu turda **çalıştırılmadı**.

21 Aralık 2026'da test çalıştırması: hesabımdan Memo programına bir `MsgCrossVMCall` (`qorechaind tx crossvm call svm <program> --payload <hex>`) SVM motoruna ulaştı ve program yükümü reddetti (`svm error 15: invalid instruction data`, işlem `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, yükseklik 12,211,181). Bir SVM programına çapraz VM çağrısının yükü, çapraz VM talimat kodlamasıdır (signer ve writable bayraklı hesaplar, ardından talimat verisi) ve ben ham metin gönderdim. Memo programına doğru kodlamayla yapılan bir çağrı 23 Kasım 2026'da başarılı oldu (bkz. [Çapraz VM Birlikte Çalışabilirliği](/developer-guide/cross-vm-interoperability#who-can-call-what)). Bu turda tekrarlamadım.

## Koruyucular ve limitler {#guardians}

* **Koruyucular bir akışı durdurabilir. Yeniden yalnızca yönetişim açabilir.** Durdurulmuş bir akış, bir devre kesici kaydıdır. Test ağında liste 21 Aralık 2026'da bir kayıt içeriyordu (sözleşme yükleme), dolayısıyla hiçbir SVM veya çapraz VM akışı durdurulmamıştı. Bir koruyucu durdurması bu turda test edilmedi.
* **SVM değer akışları için limitler vardır ve test ağında kapalıdır.** `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor` ve `max_account_outflow_share_bps` parametrelerinin hepsi 21 Aralık 2026'da test ağında `0` okundu. `0`, limitin kapalı olduğu anlamına gelir. 0'ın üzerindeki bir değer onu açar. Ana ağda hat kapalıdır ve yönetişim hattı açarken bu limitleri belirler.
* `max_custody_uqor`, `max_custody_hard_uqor` ve `max_account_excess_uqor` saklama parametrelerinin test ağında sıfırdan farklı değerleri vardır; güvenmeden önce canlı değerleri okuyun.

## Ana ağdaki durum {#mainnet}

* SVM hattı: **kapalı** (`enabled: false`). v3.3.0'ın parçasıdır ve yükseltmede kapalı başlar. Yönetişim yoluyla, ayrı oylarla adım adım açılır. O zamana kadar `sendTransaction`, dağıtımlar ve çapraz VM çağrılarının her SVM yönü reddedilir.
* SVM'ye çapraz VM çağrıları: hatla birlikte kapalı.
* `executeCrossVMCallWithCallback` yükseltmede gelir; üzerinden geçtiği köprü precompile'ı yükseltmede ana ağda etkin değildir.
* Başka hiçbir şey değişmez: bakiyeler, adresler, birim (`uqor`, 6 ondalık) ve zincir kimliği aynı kalır.

## Bu turda test edilmeyenler {#not-tested}

* Phantom ve diğer Wallet Standard cüzdanları.
* `anchor deploy` (program `solana program deploy` ile dağıtıldı).
* Dağıtılan Anchor programının bir talimatının başarılı çağrısı.
* v3.3.0 altında `executeCrossVMCallWithCallback` ve `0x0901` üzerinden EVM'den SVM'ye.
* SVM'den EVM'ye ve SVM'den QoreChain Native'e (hiçbir program listelenmemiş).
* Bir koruyucu durdurması ve 0'ın üzerinde bir limit.

## Ayrıca bkz. {#see-also}

* [Test Ağında SVM (v3.2.9)](/developer-guide/svm-testnet-v329): tam adım adım anlatım, anahtar kanıtı, pencere, hatalar.
* [SVM Hattı (v3.2.8)](/developer-guide/svm-lane-v328): hat durumu, kira ve saklama limitleri.
* [Çapraz VM Birlikte Çalışabilirliği](/developer-guide/cross-vm-interoperability) ve [Çapraz VM Çağrıları Başvurusu](/developer-guide/cross-vm-reference).
* [v3.3.0'a Yükseltme](/developer-guide/upgrade-v330).
* [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing) ve [Anahtar Kaydı](/developer-guide/key-registration).
