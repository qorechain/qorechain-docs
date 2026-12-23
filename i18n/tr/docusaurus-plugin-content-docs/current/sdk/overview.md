---
slug: /sdk/overview
title: QoreChain SDK Genel Bakış
sidebar_label: Genel Bakış
sidebar_position: 1
---

# QoreChain SDK

QoreChain SDK, hibrit ML-DSA-87 (FIPS 204) imzalarına sahip, üçlü sanal makineli
(triple-VM) bir Katman 1 ağı olan **QoreChain** üzerinde merkeziyetsiz
uygulamalar geliştirmek için sunulan resmi çok dilli geliştirici kitidir.

Bu dokümantasyon; SDK'nın nasıl kurulacağını, ağa nasıl bağlanılacağını,
zincir üzerindeki durumun nasıl okunacağını, hesapların nasıl türetileceğini,
işlemlerin nasıl imzalanıp gönderileceğini ve QoreChain'in her bir sanal
makinesiyle nasıl çalışılacağını kapsar.

## QoreChain nedir?

QoreChain, tek bir zincir üzerinde üç birinci sınıf akıllı sözleşme çalışma
ortamına sahip bir Katman 1 blokzinciridir:

- **QoreChain Native** — Cosmos SDK aracılığıyla Wasm akıllı sözleşmeleri (CosmWasm çalışma zamanı).
- **QoreChain EVM Engine** — Ethereum uyumlu yürütme (Solidity, viem,
  standart JSON-RPC).
- **SVM** — Solana tarzı JSON-RPC'ye sahip, Solana uyumlu bir çalışma ortamı.

Hesaplar, bakiyeler ve token'lar çalışma ortamları arasında paylaşılır ve
zincir, zincirler arası birlikte çalışabilirlik için IBC modülünü içerir
(mainnet üzerinde açık bir IBC kanalı yoktur; testnet'te test zincirlerine giden on açık `transfer` kanalı vardır, 11 Aralık 2026'da kontrol edildi).

:::note Canlı ağlarda bugün çalışanlar (mainnet ve testnet ikisi de v3.3.0 çalıştırır)
**Çalışır:** her şeritte okumalar, hibrit imzalı Native işlemler, birleşik
hesaplar, bir [yetkilendirme penceresi](/sdk/guides/evm#evm-window) içindeki EVM
işlemleri ve SVM okumaları.
**Yalnızca testnet'te:** SVM işlemleri (bkz.
[Test Ağında SVM](/developer-guide/svm-testnet-v329)),
[Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what) bölümünde
listelenen yönlerde VM'ler arası çağrılar ve herkese açık EVM uç noktasında `qor_`
JSON-RPC ad alanı.
**Mainnet'te kullanılamaz:** EVM ön derlemeleri (orada hiçbiri etkin değil), SVM
işlemleri, VM'ler arası çağrılar, herkese açık EVM uç noktasında `qor_` JSON-RPC ad
alanı ve authenticator / soyut hesap akışları (modül orada kapalı, testnet'te açık).
**Ayrıca sınırlı:** AI ön derleme çifti her iki ağda da etkin değildir (testnet'te PQC
verify, PQC key status, consensus parametreleri ve VM'ler arası köprü `0x…0901`
etkindir; köprü bir izin listesiyle), QoreChain Native yükleme ve örnekleme sıradan
hesaplara açık değildir (testnet'te instantiate açıktır, yükleme değildir) ve xQORE ile
gaz soyutlaması kullanılamaz. Her kılavuz, geçerli olduğu yerde bu uyarıyı
yineler.

Yayımlanan SDK (0.17.1; Java 0.16.1), her iki ağın doğruladığı biçimde imzalar
(v2 hibrit sign-bytes, zincir durumundan çözümlenir); imzalama biçimi, adresler,
ondalık basamaklar, memo'lar ve ücretler v3.2.3, v3.2.4, v3.2.5 veya v3.2.6'da değişmedi (mainnet 12 Kasım 2026'dan itibaren v3.2.7 çalıştırdı,
yükseklik 4.164.600, yönetişim önerisi 16, 4 Kasım'daki v3.2.6'dan sonra, 18 Kasım 2026'dan itibaren v3.2.8 çalıştırdı, yükseklik 4.273.000, yönetişim önerisi 17, 26 Kasım 2026'dan itibaren v3.2.9 çalıştırdı, yükseklik 4.420.000, yönetişim önerisi 18, 9 Aralık 2026'dan itibaren v3.2.10 çalıştırdı, yükseklik 4.653.500, yönetişim önerisi 21, ve 22 Aralık 2026'dan beri v3.3.0 çalıştırır, yükseklik 4.881.500, yönetişim önerisi 22; testnet v3.2.6'yı 27 Ekim'de, v3.2.7'yi 6 Kasım'da, v3.2.8'i 12 Kasım'da ve v3.2.9'u 20 Kasım'da, v3.2.10'u 24 Kasım'da uyguladı ve 8 Aralık 2026'dan beri v3.3.0 çalıştırır, yükseklik 11.529.500, hızlandırılmış testnet önerisi 73; SDK 0.14.0'ın v3.2.8 eklemeleri için oluşturucuları vardır ve yeni v3.2.8 kuralları her iki ağda da geçerlidir; v3.2.7 mesajları mainnet'te 12 Kasım 2026'dan beri vardır). Sonraki
kuantum sonrası kuralların istemci tarafını (anahtar kaydında sahiplik
kanıtı, kapsamlı EVM pencereleri, EIP-7702 onay mesajları) ve v3.2.4'ün istemci tarafını (staking
katmanları, authenticator nonce'u, protokol özelliği anahtarları) ve v3.2.5'in (hibrit işlemler için kesin gas,
ML-KEM anahtar kayıt defteri) istemci tarafını taşır; 0.9.0 öncesi
sürümler ilk grubu taşımaz, bkz. [0.9.0 öncesi sürümler](/sdk/install#before-090),
[0.12.0 neler ekliyor](/sdk/install#whats-new-0120), [0.13.0 neyi değiştiriyor](/sdk/install#whats-new-0130), [0.14.0 neyi değiştiriyor](/sdk/install#whats-new-0140) ve [0.15.0 ve 0.15.1 neyi değiştiriyor](/sdk/install#whats-new-0150).

Cüzdan ve arka uç imzalama: bkz. [QoreSign](/qoresign/overview).
:::

### Hibrit ML-DSA-87 imzalama

QoreChain, **ML-DSA-87** (Dilithium-5, FIPS 204) tabanlı post-kuantum
kriptografi (PQC) ilkelerini sunar. Klasik secp256k1 imzalamanın yanı sıra
zincir, bir işlemin *hem* klasik bir imza *hem de* post-kuantum bir imza
taşıdığı **hibrit** bir imzalama duruşunu destekler; böylece işlem bugün
klasik doğrulama altında geçerli kalırken post-kuantum koruması da kazanır.

SDK bugün ML-DSA-87 anahtar üretimini, imzalamayı ve doğrulamayı, ayrıca
hibrit işlemler için yapı taşlarını sunar. Canlı ağlarda bir Native yol işlemi
hibrit imzalı **olmak zorundadır** ve hesabın ML-DSA-87 anahtarı önce
kaydedilmiş olmalıdır. Ayrıntılar için
[Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc) sayfasına bakın.
Burada pazarlama iddiası yoktur — SDK, tam olarak zincirin uyguladığı
ilkeleri sunar.

## Bu SDK'yı farklı kılan nedir

Tam çoklu zincir eşitliğinin ötesinde, üç yetenek **yalnızca QoreChain
üzerinde mümkündür**; çünkü bunlar başka hiçbir Katman 1'de bulunmayan
protokol özellikleri üzerine inşa edilmiştir:

- **AI ile ön kontrol risk puanlaması** — bir işlemi yayınlamadan önce
  zincir üzerindeki AI ile tarayın. `simulateWithRiskScore`, deterministik
  EVM precompile'larından gelen gaz artı bir risk/anomali kararı döndürür;
  böylece bir cüzdan veya dApp, imzalamadan *önce* uyarabilir (veya
  engelleyebilir). AI precompile'ları mainnet veya testnet üzerinde henüz etkin
  değildir. Bkz. [AI ön kontrolü](/sdk/guides/ai-preflight).
- **Tek bir arayüzden VM'ler arası çağrılar** (testnet; mainnet'te kullanılamaz).
  `createCrossVMClient` başka bir VM'ye yönelik çağrılar oluşturur ve `callAtomic`
  bunların birkaçını tek seferde imzalanan tek bir işlemde paketler. Her yön mevcut
  değildir; bkz.
  [Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what) ve
  [VM'ler arası çağrılar kılavuzu](/sdk/guides/cross-vm).
- **Hibrit imzalama geliştirici deneyimi (DX)** — bir imzalayıcının ML-DSA-87
  anahtarını tek bir idempotent çağrıyla (`ensurePqcRegistered` /
  `migrateToHybrid`) kaydedin; hazır bir React rozetiyle birlikte.
  Bkz. [Hibrit imzalama](/sdk/guides/quantum-safe).

0.6.0 ve 0.7.0 ile zincir düzeyinde iki yetenek daha geldi (ikincisi,
aşağıda belirtildiği gibi canlı ağlarda henüz kullanılamaz):

- **Birleşik eth-native hesaplar** — tek bir `eth_secp256k1` anahtarı;
  `qor1…`, `0x…` ve bir SVM base58 adresi olarak gösterilen, hepsi tek bir
  bakiyeyi paylaşan 20 baytlık tek bir kimliktir. Bkz.
  [Birleşik hesaplar](/sdk/concepts/accounts-pqc#unified-accounts).
- **Authenticator şeritleri** — bir Phantom veya MetaMask anahtarını
  PQC gerektiren kanonik hesaba bağlayın ve en az yetki ilkesine dayalı,
  harcama limitli, iptal edilebilir koşullar altında bir relayer üzerinden
  harcama yapmasına izin verin. Arkasındaki `abstractaccount` modülü mainnet'te
  kapalı, testnet'te açıktır. Bkz.
  [Authenticator'lar ve yetkilendirilmiş harcama](/sdk/guides/authenticators).

Yeni **`@qorechain/react`** kiti (provider, hook'lar, `ConnectButton`,
`PqcStatusBadge`), hibrit ML-DSA-87 imzalamalı bir dApp geliştirmeyi varsayılan
yol haline getirir — bkz. [React kiti rehberi](/sdk/guides/react). Konunun
tamamı için [Neden QoreChain SDK](/sdk/why) sayfasını okuyun.

## SDK ailesi

SDK, tercih ettiğiniz dilde geliştirme yapabilmeniz için bir paket ailesi
olarak sunulur. Bu paketler aynı ağ ön ayarlarını, türetme şemalarını,
birim (denominasyon) matematiğini ve okuma yüzeylerini paylaşır.

| Paket | Dil | Kurulum | Durum |
| --- | --- | --- | --- |
| `@qorechain/sdk` | TypeScript | `npm i @qorechain/sdk` | Yayında (npm, v0.17.1) |
| `qorechain-sdk` | Python | `pip install qorechain-sdk` (import `qorsdk`) | Yayında (PyPI, v0.17.1) |
| `qorechain-sdk` (Go modülü) | Go | `go get github.com/qorechain/qorechain-sdk/packages/go/...` | Yayında (Go proxy, etiket `packages/go/v0.17.1`) |
| `qorechain-sdk` | Rust | `cargo add qorechain-sdk` (import `qorechain`) | Yayında (crates.io, v0.17.1) |
| `io.github.qorechain:qorechain-sdk` | Java | `io.github.qorechain:qorechain-sdk:0.16.1` | Yayımlandı (Maven Central, v0.16.1; JDK 17+) |
| `@qorechain/evm` | TypeScript (EVM adaptörü) | `npm i @qorechain/evm viem` | Yayında (npm, v0.17.1) |
| `@qorechain/svm` | TypeScript (SVM adaptörü) | `npm i @qorechain/svm @solana/web3.js` | Yayında (npm, v0.17.1) |
| `@qorechain/react` | TypeScript (React kiti) | `npm i @qorechain/react` | Yayında (npm, v0.17.1) |
| `create-qorechain-dapp` | CLI | `npm create qorechain-dapp` | Yayında (npm, v0.17.1) |

> Python dağıtımı `qorechain-sdk` olarak kurulur ancak **`qorsdk` olarak
> import edilir**. Tüm istemciler kendi kayıt defterlerinde yayınlanmıştır —
> dillere göre komutlar için [Kurulum](/sdk/install) sayfasına bakın.

TypeScript çekirdeği (`@qorechain/sdk`), bu dokümantasyondaki örneklerin
temelidir. Python, Go, Rust ve Java istemcileri TypeScript ile **tam yerel
zincir eşitliğine** ulaşır: ağ ön ayarları, denom/adres yardımcı araçları,
HD hesap türetme (native/EVM/SVM), PQC (ML-DSA-87) imzalama, her özel modül
ve standart Cosmos modülleri için tipli mesaj oluşturucular, tipli sorgu
istemcileri, eksiksiz işlem yaşam döngüsü (otomatik gaz, hata çözümleme,
işlem takibi, blok/işlem arama), hibrit post-kuantum işlemler ve WebSocket
abonelikleri. Bu istemcilerin tümü **yayınlanmıştır**: TypeScript npm'de
(`@qorechain/sdk` 0.17.1), Python PyPI'da (`qorechain-sdk` 0.17.1, import
`qorsdk`), Go modül proxy'sinde (etiket `packages/go/v0.17.1`), Rust
crates.io'da (`qorechain-sdk` 0.17.1) ve Java Maven
Central'da (`io.github.qorechain:qorechain-sdk` 0.16.1; 0.16.2, 0.17.0 ve 0.17.1, 1 Ocak 2027'den sonra gelecek). EVM/SVM yürütme
adaptörleri (`@qorechain/evm`, `@qorechain/svm`, ikisi de 0.17.1),
`@qorechain/react` kiti (0.17.1) ve `create-qorechain-dapp` iskele oluşturma
CLI'si (0.17.1) yalnızca TypeScript içindir ve aynı şekilde npm'de
yayınlanmıştır. Yardımcı paketler için
[Kurulum](/sdk/install#related-packages) sayfasına bakın.

## 0.6'dan 0.16'ya yenilikler {#whats-new-in-06-07-08-09-and-010}

**0.6.0 — birleşik eth-native hesaplar (zincir v3.1.83).** Tek bir
`eth_secp256k1` anahtarı, üç adres kodlamasının tümü olarak gösterilen ve
her şeritte tek bir harcanabilir bakiyeyi paylaşan 20 baytlık tek bir
kimliktir:

```ts
import { deriveUnifiedAccount } from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);
account.cosmos; // "qor1…"   (bech32, Native lane)
account.evm;    // "0x…"     (EIP-55, EVM lane)
account.svm;    // base58    (20 bytes + 12 zero bytes)
```

Aynı anahtarla yerel şerit (Native lane) imzalaması `signClassicalEth` /
`signHybridEth` ile yapılır ve bir Phantom veya MetaMask anahtarı hesaba authenticator olarak bağlanır
(Phantom imzasından türetme 0.8.0'da kaldırıldı).
Eski coin-type-118 `deriveNativeAccount` değişmemiştir. Bkz.
[Birleşik hesaplar](/sdk/concepts/accounts-pqc#unified-accounts).

**0.6.1 — mutabakat açısından kritik düzeltme.** `PQCHybridSignature`
işlem gövdesi uzantısı artık protobuf ile kodlanıyor (daha önce JSON ile
kodlanıyordu ve CheckTx aşamasında reddediliyordu). SDK ≤ 0.6.0 ile
oluşturulan hibrit işlemler **zincir üzerinde reddedilir** — yükseltme
yapın.

**0.7.0 — authenticator şeritleri (zincir v3.1.85).** Arkasındaki
`abstractaccount` modülü şu anda mainnet'te kapalı, testnet'te açıktır (bkz.
[Authenticator kılavuzu](/sdk/guides/authenticators)). Bağlanmış bir Phantom
(ed25519) veya MetaMask (secp256k1, 20 baytlık adresle) anahtarı, en az
yetki ilkesine dayalı, harcama limitli, iptal edilebilir koşullar altında
bir relayer üzerinden PQC gerektiren kanonik hesaptan harcama yapabilir:
`MsgExecuteEVM` / `MsgExecuteCosmos` / `MsgRotatePQCKey` oluşturucular,
bayt düzeyinde birebir `evmAuthSignBytes` / `cosmosAuthSignBytes` /
`rotationSignBytes` yardımcıları, `permissionSchema` sorgusu, çözümlenmiş
hata kodları ve TypeScript cüzdan oluşturucuları
(`buildPhantomExecuteCosmos`, `buildMetaMaskExecuteEvm`, …).
Kopyala-yapıştır örneklerle eksiksiz anlatım:
[Authenticator'lar ve yetkilendirilmiş harcama](/sdk/guides/authenticators).

**0.8.0 – 0.8.3 — v2 hibrit sign-bytes ve EVM yetkilendirme penceresi (zincir
v3.2.0).** Hibrit bir işlemin kuantum sonrası yarısı artık hedef ağın doğruladığı
biçimde imzalanır (v1 veya v2, `signBytesVersion: "auto" | "v1" | "v2"`).
Her iki herkese açık ağ da v2 üzerindedir; bu yüzden mainnet'te işlem yapmak için
SDK **0.8.1 veya daha yenisi** gereklidir (güncel sürümü kullanın). **0.8.2**, EVM şeridinin
[yetkilendirme penceresi](/sdk/guides/evm#evm-window) için `openEvmWindowMsg`,
`closeEvmWindowMsg`, `fetchEvmWindow` ve `classifyEvmWindowRejection` ekler.
**0.8.0**, cüzdan imzasına dayalı hesap yardımcılarını (`connectPhantomUnified` ve
`unifiedAccountFromPhantomSignature`, 0.8.0'da kaldırıldı) kaldırdı, her dilde
katı ML-DSA-87 boyut denetimleri uygular ve VM'ler arası çağrılara `async`
bayrağını ve döndürülen callee verisini ekler. **0.8.3**, işlem aramasını, React
hook yarış durumlarını, Python `migrate_to_hybrid` sıralamasını ve adres biçiminden
bağımsız kanonik PQC türetmesini (`derivePqcCanonical`, `canonicalAccount`) düzeltir.
Bkz. [Yükseltme notları](/sdk/install#upgrade).

**0.9.0 — zincir v3.2.2 ve v3.2.3 için istemci desteği.** TypeScript `TxClient`,
hesabın anahtar çiftini verdiğinizde hibrit imzalar
(`client.connectTx(signer, { pqcKeypair })`); böylece `bankSend` ile SDK'nın
rollup, multilayer ve cross-VM istemcileri herkese açık ağlarda çalışır.
`ensurePqcRegistered`, kayıtlı anahtarı önce REST üzerinden kontrol eder, ikinci,
farklı bir anahtarı kaydetmeyi reddeder ve ağ v3.2.3'ü uyguladıktan sonra
sahiplik kanıtını kendiliğinden ekler. Yeni oluşturucular kapsamlı EVM
pencerelerini (`nativeOnly`, `allowedTargets`) ve EIP-7702 onay mesajlarını
kapsar; `derivePqcCanonical(address, mnemonic)` ise her dilde mnemonic'ten
kurtarabileceğiniz bir anahtar verir. PQC hesap rotası tekil
`/qorechain/pqc/v1/account/{address}` biçimindedir, bir blok içindeki başarısızlıklar
codespace'lerini korur ve `create-qorechain-dapp` güncel SDK üzerinde iskelet
oluşturur. Bkz. [0.9.0'ın eklediği](/sdk/install#whats-new-090).

**0.10.0 — zincir v3.2.4 için istemci desteği.** Staking katmanı oluşturucuları ve okumaları
(`lockDelegation`, `unlockEarly`, `claimBonus`, `fetchStakingTierParams`,
`fetchStakingLocks`), bağlı bir anahtarın sonraki sırası için `fetchAuthNonce`, bir
ağın adıyla uyguladığı konsensüs kuralları için
`fetchProtocolFeatures` / `isProtocolFeatureEnabled`, PQC durumunda `possessionProven` ve
`ibcTimeoutTimestamp`. `ensurePqcRegistered` artık kayıtlı anahtarı karşılaştırır;
anahtarı olmayan bir duruma güvenmez ve ücret simülasyonu sırasında metin olarak gelen bir zincir
reddi her dilde adlandırılır. Bkz.
[0.10.0'ın eklediği](/sdk/install#whats-new-0100).

**0.12.0, zincir v3.2.5 için istemci desteği.** `mainnet` ve `testnet` hazır ayarları
artık varsayılan olarak herkese açık uç noktaları kullanır (zincir kimliği
`qorechain-devnet` olan bir `localnet` hazır ayarı eski localhost portlarını korur). Bir hibrit işlemin
`"auto"` ücreti, v3.2.5'i uygulamış ağlarda kesin gas kuralını kullanır
(`ceil(simulated x 1.02) + 2000`; bir hibrit bank gönderimi için yaklaşık 289.000 yerine yaklaşık 171.600 gas).
ML-KEM-1024 anahtar kayıt defterinin oluşturucuları (`msg.pqc.registerKemKey`,
`msg.pqc.removeKemKey`) ve mainnet'te yanıt veren bir okuması (`fetchKemKey`) vardır. Abstract account
harcama kuralları ve bağlı anahtarlar için okumalar ile cross-VM ve rollup parametre önerileri için
denetlenmiş oluşturucular bulunur. Zincir geliştirici kiti
(EVM ve QoreChain Native şablonları, her iki ağ için viem zincirleri) bunun bir parçasıdır.
npm dışında 0.11.0 yoktu; diğer diller 0.10.0'dan 0.12.0'a geçti. Bkz.
[0.12.0 neler ekliyor](/sdk/install#whats-new-0120).

**0.13.0, seed yolu hesap yardımcısında tek bir değişiklik.** `unifiedAccountFromSeed` ve diğer dillerdeki karşılıkları artık bir `QRC1` kurtarma kodu veya bağımsız 32 baytlık bir PQC sırrı gerektirir; mnemonic'ten türetilen hesaplar, imzalama biçimi ve zincir davranışı değişmemiştir. Kurtarma kodu yardımcıları her dile eklendi ve `migrateToHybrid` `keyVerified` bildirir. Bkz.
[0.13.0 neyi değiştiriyor](/sdk/install#whats-new-0130).

**0.14.0, zincir v3.2.8 için istemci desteği.** Bir anahtarı bağlamak sahiplik kanıtı gerektirir, değer taşıyan anahtarlar bir harcama kuralı gerektirir (bir yardımcı çifti oluşturur), yönetişim parametresi güncellemeleri her alanı gerektirir, başarısız yetkilendirilmiş yürütmeler okunabilir ve EVM penceresi üç liste daha alır. Yeni kurallar, bir ağ v3.2.8 çalıştırdığında geçerli olur: test ağı 12 Kasım 2026'dan beri ve ana ağ 18 Kasım 2026'dan beri. Bkz.
[0.14.0 neyi değiştiriyor](/sdk/install#whats-new-0140).

**0.15.0 ve 0.15.1, düzeltmeler ve sağlamlaştırma.** Sign-bytes biçimi ve sahiplik
kanıtı önce protokol özelliği anahtarlarından seçilir, kanonik PQC türetmesi
mnemonic'i tek bir biçimde okur ve geçersiz olanı reddeder, VM'ler arası çağrılar
da kaynak VM için doğru varsayılanı kullanır. Bkz.
[0.15.0 ve 0.15.1 neyi değiştiriyor](/sdk/install#whats-new-0150).

**0.16.0 ile 0.16.2 arası, zincir v3.2.9 ile v3.3.0 için istemci desteği.** İmzalamadan önce
zincir kimliği, EVM zinciri ve adres denetimleri, zorunlu bir EVM pencere kapsamı, işlem başına tek
bir kuantum sonrası imza, bir kez yayınlayıp ardından hash ile bekleme ve VM'ler arası
geri çağırma (callback) yöntemi. Bkz.
[0.16.0 ile 0.16.2 arasındaki değişiklikler](/sdk/install#whats-new-0160).

**0.17.0, iki ML-DSA anahtar türetme kuralı.** Bir çözümleyici, bir hesap için kayıtlı
anahtarı hangi kuralın ve neslin ürettiğini bulur. Bkz.
[0.17.0 neyi değiştiriyor](/sdk/install#whats-new-0170).

**0.17.1, anahtar kuralları ve çözümleyici düzeltmeleri.** Davranışı
değiştirir, bu yüzden yükseltmeden önce
[0.17.1 neyi değiştiriyor](/sdk/install#whats-new-0171) bölümünü okuyun.

## Sonraki adımlar

- [Neden QoreChain SDK](/sdk/why) — QoreChain'e özgü beş yetenek.
- [Kurulum](/sdk/install) — dillere göre kurulum talimatları.
- [Hızlı başlangıç](/sdk/quickstart) — bağlanın, bir bakiye okuyun, bir
  transfer gönderin.
- [Kavramlar: Mimari](/sdk/concepts/architecture) — üçlü VM modeli.
- [Kavramlar: Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc) —
  anahtarlar ve post-kuantum imzalama.
- [Rehberler](/sdk/guides/evm) — VM'lere göre nasıl yapılır kılavuzları.
- [Authenticator'lar ve yetkilendirilmiş harcama](/sdk/guides/authenticators) —
  bir relayer üzerinden harcama yapan bağlı Phantom/MetaMask anahtarları.
- [Ağ ve uç noktalar referansı](/sdk/reference/network) — zincir kimliği,
  portlar, token.
- [Örnekler](/sdk/examples) — çalıştırılabilir, kopyala-yapıştır kod
  parçacıkları.
- [Ağ ve uç noktalar referansı](/sdk/reference/network) ayrıca
  [Ağlar](/appendix/networks) sayfasında da yer alır.
