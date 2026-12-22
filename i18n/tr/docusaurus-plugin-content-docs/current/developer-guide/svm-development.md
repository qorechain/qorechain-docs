---
slug: /developer-guide/svm-development
title: SVM Geliştirme
sidebar_label: SVM Geliştirme
sidebar_position: 4
---

# SVM Geliştirme

QoreChain, geliştiricilerin tanıdık Solana araçlarını kullanarak SBF/BPF programları dağıtmasına ve çalıştırmasına olanak tanıyan bir **Solana Virtual Machine (SVM)** yürütme ortamı içerir. SVM modülü, `qorechaind start` komutunun otomatik olarak başlattığı, **8899 portu** üzerinde Solana uyumlu bir JSON-RPC arayüzü sunar (aşağıdaki [JSON-RPC Sunucusu](#json-rpc-server) bölümüne bakın).

:::note
Aşağıdaki komutlar, ilk olarak 7 Haziran 2026'da başlatılan (mevcut zincirin ilk bloğu 29 Haziran 2026) ve 22 Aralık 2026'dan beri **v3.3.0** düğüm sürümünü çalıştıran (yönetişim önerisi 22, yükseklik 4.881.500; v3.2.10 9 Aralık 2026'dan beri, 21 numaralı hızlandırılmış yönetişim önerisi, yükseklik 4.653.500; v3.2.9 26 Kasım 2026'dan beri, yönetişim önerisi 18, yükseklik 4.420.000; v3.2.8 18 Kasım 2026'dan beri; v3.2.7 12 Kasım 2026'dan beri; v3.2.6 4 Kasım 2026'dan beri; v3.2.5 29 Ekim 2026'dan beri, v3.2.4 23 Ekim 2026'dan beri) **`qorechain-vladi`** ana ağını (mainnet) kullanır. v3.3.0 çalıştıran (8 Aralık 2026'dan beri; v3.2.10 24 Kasım'dan beri, v3.2.9 20 Kasım'dan beri, v3.2.8 12 Kasım'dan beri, 19 Ekim 2026'dan beri v3.2.4) test ağı (testnet) için `--chain-id qorechain-diana` kullanın. **SVM işlemleri test ağında açıktır** (yönetişim önerisi 37) ve **ana ağda kapalıdır**; bu nedenle bu sayfadaki `tx svm` komutları yalnızca test ağında başarılı olabilir; test ağı için tam adım adım anlatım için bkz. [Test Ağında SVM (v3.2.9)](/developer-guide/svm-testnet-v329).
:::

---

:::note SVM hattı durumu
**`qorechain-diana`** test ağında SVM hattı, yönetişim önerisi 37'den (12 Kasım 2026) beri **açıktır** ve v3.2.9 sürümü Solana tel işlemleri ile SVM pencerelerini ekledi: bkz. [Test Ağında SVM](/developer-guide/svm-testnet-v329). **`qorechain-vladi`** ana ağında hat **kapalıdır**: orada `x/svm`'e gönderilen herhangi bir işlem `code 11, "SVM module is disabled"` döndürür. Geliştirmeye başlamadan önce `GET /qorechain/svm/v1/params` yanıtını okuyun ve `enabled` alanını kontrol edin.
:::

## Genel Bakış

`x/svm` modülü şunları sağlar:

* **Birinci sınıf bir SVM varlığı olarak yerel QOR** — hesabın birleşik bakiyesi, lamports cinsinden görülebilir
* SBF/BPF program dağıtımı ve yürütmesi
* Veri hesabı oluşturma ve yönetimi
* Solana uyumlu bir JSON-RPC uç noktası
* QoreChain ve Solana adres biçimleri arasında çift yönlü adres eşlemesi
* Hesaplama bütçesi ölçümü ve kira (rent) tabanlı depolama ekonomisi

---

## SVM Arayüzünde Yerel QOR {#native-qor}

**v3.1.82** zincir sürümünden itibaren SVM arayüzü, ayrı bir sandbox bakiyesi değil, **birinci sınıf bir yerel QOR arayüzüdür**. Hesabın tek birleşik bakiyesi — Cosmos arayüzünde `uqor` olarak, EVM'de 18 ondalıklı wei olarak görülen aynı fonlar — SVM tarafında **lamports** (9 ondalık) cinsinden görünür:

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** hesabın yerel QOR bakiyesini (lamports cinsinden) döndürür.
* **`getSignaturesForAddress`** bir adrese dokunan işlem geçmişini döndürür — standart Solana araçlarıyla para yatırma (deposit) tespiti için kullanılabilir.
* **System Program transferleri yerel QOR taşır** — Solana tarzı bir transfer talimatı, bir Cosmos `MsgSend` veya bir EVM transferinin taşıyacağı aynı fonları taşır.
* **SVM adres biçimi** — bir hesabın SVM adresi, hesabın 20 baytının sağdan 32 bayta doldurulup base58 ile kodlanmış halidir. Üç adres biçiminin tümü (`qor1...`, `0x...`, base58) aynı hesaba işaret eder.

**v3.2.8 sürümü (test ağında 12 Kasım 2026'dan beri, ana ağda 18 Kasım 2026'dan beri).** Yükseltme, yönetişim önerisi 37 hattı orada yeniden açana kadar `qorechain-diana` üzerinde SVM hattını kapattı (SVM yazmaları başarısız oldu, `MsgRegisterSVMPQCKey` reddedildi ve SVM JSON-RPC, genel zincir kimliklerinde yazma metotlarını reddetti). Ana ağda hat kapalıdır (`enabled` `false`, 29 Kasım 2026'da kontrol edildi). İstemciler, SVM eylemleri sunmadan önce hattın durumunu SVM modül parametrelerinden (`enabled`) okumalıdır.

Genel uç noktalar (`https://svm.qore.host`, `https://svm-testnet.qore.host`) okumalara yanıt verir. Bir ağ geçidi `sendTransaction` işlemini yalnızca bir relayer anahtarı ayarlıysa relay eder. Genel ağ geçidi olmadan test ağında gönderim yolları (taşıyıcı işlemi kendiniz göndermek veya 8899 portunda kendi düğümünüzü çalıştırmak) için bkz. [Test Ağında SVM](/developer-guide/svm-testnet-v329#relay). Ana ağda hat kapalıdır.

---

## JSON-RPC Sunucusu {#json-rpc-server}

Solana uyumlu JSON-RPC sunucusu **`qorechaind start` tarafından başlatılır** ve **varsayılan olarak etkindir**. `app.toml` dosyasındaki bir `[svm-rpc]` bölümü aracılığıyla yapılandırılır:

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

Varsayılan değerler `enable = true` ve `address = "127.0.0.1:8899"` olduğundan, yeni başlatılmış bir düğüm Solana JSON-RPC arayüzünü 8899 portunda zaten sunar — `@solana/web3.js` ek bir kurulum gerekmeden `http://127.0.0.1:8899` adresine bağlanır. `getVersion`, `1.18.0-qorechain` değerini bildirir; `getBalance` / `getAccountInfo` ise zincir üzerindeki canlı SVM hesaplarını döndürür.

| Özellik        | Değer                      |
| -------------- | -------------------------- |
| Varsayılan URL | `http://127.0.0.1:8899`    |
| Etkin          | Evet, varsayılan olarak    |
| Başlatan       | `qorechaind start`         |
| Uyumluluk      | Solana JSON-RPC (alt küme) |
| `getVersion`   | `1.18.0-qorechain`         |

### Desteklenen Metodlar

| Metod                                | Açıklama                                             |
| ------------------------------------ | ----------------------------------------------------- |
| `getAccountInfo`                     | Hesap verilerini ve lamport bakiyesini alır          |
| `getBalance`                         | Hesap bakiyesini lamports cinsinden alır (yerel QOR) |
| `getSignaturesForAddress`            | Bir adres için işlem geçmişi                         |
| `getSlot`                            | Geçerli slot numarası                                |
| `getMinimumBalanceForRentExemption`  | Belirli bir veri boyutu için minimum bakiye          |
| `getVersion`                         | SVM çalışma zamanı sürüm bilgisi                     |
| `getHealth`                          | SVM uç noktası için sağlık kontrolü                  |
| `getGenesisHash`                    | Kümenin genesis hash'i (v3.2.7'den beri: testnet'te 6 Kasım 2026'dan, mainnet'te 12 Kasım 2026'dan itibaren; base58) |

v3.2.9'dan itibaren sunucu daha geniş Solana yöntem kümesini de uygular; bkz. [Solana uyumlu JSON-RPC](/api-reference/json-rpc-solana-compatible).

**Küme kimliği (v3.2.7).** Wallet Standard'ı izleyen cüzdanlar kararlı bir küme kimliğine ihtiyaç duyar. v3.2.7 sürümünden itibaren (6 Kasım 2026'dan beri testnet'te, 12 Kasım 2026'dan beri mainnet'te) düğüm, kümenin genesis hash'ini ve Wallet Standard zincir kimliğini sunar. 7 Kasım 2026'da testnet'te `GET /qorechain/svm/v1/cluster_info`, `chain_id` `qorechain-diana`, bir `genesis_hash`, bir `caip2_chain_id` (`solana:` ve ardından genesis hash'in ilk 32 karakteri) ve `execution_enabled` `false` ile yanıt verdi; `https://svm-testnet.qore.host` üzerindeki `getGenesisHash` aynı genesis hash'i döndürdü. Hash, gerçek bir Solana kümesinden değil, zincir kimliğinden türetilir. O tarihte SVM yürütmesi her iki ağda da kapalıydı; bugün test ağında açık, ana ağda kapalıdır. Rotanın kendisi yalnızca kümeyi tanımlar. 12 Kasım 2026'da aynı rota mainnet'te `chain_id` `qorechain-vladi`, kendi genesis hash'i ve `execution_enabled` `false` ile `200` yanıtı verdi.

---

## Program Dağıtma ve Programlarla Etkileşim

:::info
**Modern SBF yürütmesi.** SVM yürütme motoru **solana-sbpf 0.21.1** üzerine modernize edilmiştir; bu nedenle güncel Solana araç zinciriyle (**platform-tools v1.53 / agave 4.x**) yeni derlenmiş SBF programları QoreChain üzerinde hem **dağıtılır hem de çalışır** — yürütme tam olarak desteklenir, yalnızca dağıtımla sınırlı değildir. Hem `cargo build-sbf --arch v0` hem de `--arch v3` ile derlenen programlar desteklenir.
:::

1. **Bir SBF Programı Dağıtın** — Solana programınızı güncel platform-tools (v1.53 / agave 4.x) ile bir SBF paylaşımlı nesnesine derleyin, ardından QoreChain'e dağıtın:

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   Hattın etkin olduğu bir ağda her `tx svm` komutu bir Cosmos hattı işlemidir: `tx.json` dosyasını `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` ile imzalayıp yayınlayın ve açık bir gaz limiti belirleyin; ücret en az gaz × 0.1 uqor olmalıdır. İşlem yanıtı, base58 biçimindeki **program kimliğini (program ID)** içerir.

2. **Bir Talimat Çalıştırın** — Zincir üzerindeki bir BPF programını talimat verisiyle çağırın:

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parametre           | Biçim             | Açıklama                       |
   | ------------------- | ----------------- | ------------------------------ |
   | `program-id-base58` | Base58 dizesi     | Dağıtılan programın adresi     |
   | `data-hex`          | Hex kodlu baytlar | Serileştirilmiş talimat verisi |

3. **Bir Veri Hesabı Oluşturun** — Programların durum saklamak için genellikle hesaplara ihtiyacı vardır. Belirtilen boyut ve sahiple bir hesap oluşturun:

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parametre      | Açıklama                                                      |
   | -------------- | ------------------------------------------------------------- |
   | `owner-base58` | Bu hesabın sahibi olan program (base58)                       |
   | `space`        | Veri alanının bayt cinsinden boyutu                           |
   | `lamports`     | Başlangıç bakiyesi (kira muafiyeti minimumunu karşılamalıdır) |

   Belirli bir boyut için minimum kira muafiyeti bakiyesini sorgulayın:

   ```bash
   # RPC: getMinimumBalanceForRentExemption
   curl -X POST http://localhost:8899 \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getMinimumBalanceForRentExemption",
       "params": [1024]
     }'
   ```

4. **@solana/web3.js Kullanımı** — Solana JavaScript SDK'sı, QoreChain SVM uç noktasıyla doğrudan çalışır:

   ```javascript
   import { Connection, PublicKey } from "@solana/web3.js";

   const connection = new Connection("http://127.0.0.1:8899");

   // Check health
   const health = await connection.getHealth();
   console.log("SVM health:", health);

   // Get slot
   const slot = await connection.getSlot();
   console.log("Current slot:", slot);

   // Get account info
   const pubkey = new PublicKey("YourBase58ProgramId...");
   const accountInfo = await connection.getAccountInfo(pubkey);
   console.log("Account data:", accountInfo);

   // Get balance
   const balance = await connection.getBalance(pubkey);
   console.log("Balance (lamports):", balance);
   ```

---

## Adres Eşlemesi

QoreChain, yerel Bech32 adresleri (`qor1...`) ile Solana tarzı base58 adresleri arasında **çift yönlü bir adres eşlemesi** tutar:

| Yön            | Örnek                                                           |
| -------------- | --------------------------------------------------------------- |
| Yerelden SVM'e | `qor1abc...xyz`, deterministik bir base58 adresine eşlenir      |
| SVM'den Yerele | Base58 program adresleri, `qor1...` karşılıklarına geri eşlenir |

Eşleme deterministiktir ve `x/svm` modülü tarafından yönetilir. Her iki gösterim de aynı temel hesaba işaret eder.

---

## Kira Modeli

SVM modülü, durum şişmesini (state bloat) önlemek için **kira tabanlı bir depolama modeli** kullanır:

| Parametre                    | Değer     |
| ----------------------------- | --------- |
| Bayt başına yıllık lamports  | `3,480`   |
| Kira muafiyeti çarpanı       | `2.0`     |
| Tahsilat sıklığı             | Her epoch |

* En az `(data_size + 128) * 3480 * 2` lamport tutan hesaplar **kiradan muaftır** (128 bayt hesap başlığıdır) ve asla ücretlendirilmez.
* Kira muafiyeti eşiğinin **altındaki** hesaplardan her epoch'ta kira tahsil edilir. Bakiye sıfıra ulaşırsa hesap silinir.

:::info
**En iyi uygulama:** Beklenmedik hesap silinmesini önlemek için veri hesaplarını her zaman kira muafiyeti minimumunun üzerinde fonlayın.
:::

---

## Hesaplama Bütçesi

Her talimat yürütmesi hesaplama birimleriyle (compute units) ölçülür:

| Parametre                                        | Değer       |
| ------------------------------------------------- | ----------- |
| Talimat başına maksimum hesaplama birimi          | `1,400,000` |
| Maksimum CPI (programlar arası çağrı) derinliği   | `4`         |
| Maksimum program boyutu                           | `10 MB`     |
| Maksimum hesap verisi boyutu                      | `10 MB`     |

Hesaplama bütçesini aşan programlar durdurulur ve işlem geri alınır.

---

## Parametre Özeti

| Parametre                   | Değer        |
| --------------------------- | ------------ |
| `max_program_size`          | 10 MB        |
| `max_account_data_size`     | 10 MB        |
| `compute_budget_max`        | 1,400,000 CU |
| `max_cpi_depth`             | 4            |
| `lamports_per_byte_year`    | 3,480        |
| `rent_exemption_multiplier` | 2.0          |
| JSON-RPC portu              | 8899         |

---

## VM'ler Arası Birlikte Çalışabilirlik

SVM programları EVM'ye veya QoreChain Native sözleşmelerine yalnızca yönetişim onları listelerse çağrı yapar (test ağı, v3.3.0'dan itibaren); 11 Aralık 2026'da hiçbiri listelenmemişti. Diğer yöndeki, yani bir SVM programının **içine** yapılan çağrılar yalnızca test ağında vardır:

* bir EVM sözleşmesi veya hesabı, `0x0901` köprü precompile'ı üzerinden, yönetişim izin listesindeki bir programa (bkz. [EVM'den SVM'ye](/developer-guide/cross-vm-interoperability#evm-to-svm));
* 20 baytlık adresi olan bir QoreChain Native hesabı, `MsgCrossVMCall` ile.

v3.3.0'dan itibaren bir QoreChain Native sözleşmesi `MsgCrossVMCall` ile SVM'yi de çağırabilir (test ağı). Ana ağda hiçbir VM'ler arası çağrı yapılamaz ve SVM hattı kapalıdır. Tam tablo ve kurallar için bkz. [Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what).

---

## Sonraki Adımlar

* [VM'ler Arası Birlikte Çalışabilirlik](/developer-guide/cross-vm-interoperability#who-can-call-what) — SVM'ye yapılan çağrılar dahil hangi VM'ler arası çağrıların var olduğu
* [EVM Geliştirme](/developer-guide/evm-development) — QoreChain üzerinde Solidity akıllı sözleşmeleri
* [QoreChain Native Geliştirme](/developer-guide/cosmwasm-development) — Rust tabanlı WebAssembly sözleşmeleri
