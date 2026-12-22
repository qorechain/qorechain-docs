---
slug: /developer-guide/node-operators-v328
title: "Düğüm Operatörleri: v3.2.8 Kontrol Listesi"
sidebar_label: Düğüm Operatörleri v3.2.8
sidebar_position: 11
---

# Düğüm Operatörleri: v3.2.8 Kontrol Listesi

:::note Ağlar daha yeni sürümler çalıştırıyor
Ana ağ `qorechain-vladi` 22 Aralık 2026'dan beri **v3.3.0** çalıştırır (yükseklik 4,881,500, yönetişim önerisi 22; v3.2.10 9 Aralık 2026'dan, yükseklik 4,653,500, 21 numaralı hızlandırılmış yönetişim önerisi); test ağı `qorechain-diana` ise 8 Aralık 2026'dan beri **v3.3.0** çalıştırır (yükseklik 11,529,500, 73 numaralı hızlandırılmış test ağı önerisi). Şimdi katılan bir düğüm [manifestin](#manifest) adlandırdığı sürümü kurar: her iki ağda v3.3.0. Bu sayfadaki ayarlar v3.2.8 ile getirilmiştir.
:::

**v3.2.8** sürümü `qorechain-diana` test ağına 12 Kasım 2026'da (yükseklik 9,929,500), `qorechain-vladi` ana ağına ise 18 Kasım 2026'da (yükseklik 4,273,000, yönetişim önerisi 17) ulaştı. Ana ağ 12 Kasım 2026'dan beri v3.2.7 çalıştırıyordu (yükseklik 4,164,600, yönetişim önerisi 16). Bu sayfadaki her şey bir ana ağ düğümü için de geçerlidir; örnekler, aksi belirtilmedikçe test ağı uç noktalarını kullanır.

Bu sayfa, bir düğüm operatörünün v3.2.8 için neyi kontrol edip değiştireceğinin kısa listesidir: paketteki paylaşımlı kütüphaneler, sözleşme çalışma zamanı ayarları, yeni `app.toml` varsayılanları, yeni bir REST rotası ve hâlâ v3.2.7 üzerinde olan bir düğümü yükseltme adımları. Tam düğüm kılavuzu için bkz. [Düğüm Çalıştırma](/developer-guide/running-a-node).

**Neden önemli.** v3.2.8, akıllı sözleşmeleri yeni bir sözleşme çalışma zamanı kütüphanesi üzerinde çalıştırır ve bir sözleşme çağrısının kullandığı belleği ve kod yüklemeyi ücretlendirir. Eski kütüphane klasörünü koruyan veya çok az sözleşme belleğiyle çalışan bir düğüm başlamaz ya da geride kalır. Kontrol listesinin geri kalanı küçük yapılandırma işleridir.

## 1. `lib/` klasörünün tamamını kopyalayın {#lib-folder}

v3.2.8'den itibaren sürüm paketi `qorechaind` dosyasını ve bir `lib/` klasörünü içerir. v3.2.8 paketinde dört paylaşımlı kütüphane vardır:

| Kütüphane | Rol |
| --- | --- |
| `libqorepqc.so` | Kuantum sonrası imza doğrulaması |
| `libqoresvm.so` | SVM çalışma zamanı |
| `libwasmvm.x86_64.so` | Yukarı akış sözleşme çalışma zamanı kütüphanesi |
| `libwasmvmqore_v1.x86_64.so` | v3.2.8 ile yeni: QoreChain sözleşme çalışma zamanı kütüphanesi |

Tek tek dosyaları değil, **klasörün tamamını** kopyalayın. Bir Dockerfile'daki `COPY lib/ ...` satırı veya çıplak sunucudaki `cp -r lib/* ...` komutu, sonraki bir sürüm kütüphane eklediğinde de çalışmaya devam eder; adlandırılmış dosyalardan oluşan bir liste çalışmaz.

```bash
# mainnet bundle; on the testnet use the bundle its manifest names
tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz
sudo cp qorechaind /usr/local/bin/qorechaind
sudo cp -r lib/. /opt/qorechain/lib/
```

Daha yeni bir sürümü devreye almadan önce, hazırlanmış bir kopyayı düğümün kullanıcısı olarak `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs` ile denetleyebilirsiniz (v3.2.9 ve sonrası). `qorechaind` dosyasını ve `lib/` klasörünün tamamını değiştirin; düğümün durumu korunur.

Yükleyiciyi kopyaladığınız klasöre yönlendirin (zaten kullandığınız `LD_LIBRARY_PATH` veya `ld.so.conf.d` girdisi) ve yeniden başlatın. Yukarıdaki komutlar bir kalıptır; kendi kurulumunuzun yollarını kullanın.

## 2. Sözleşme bellek önbelleği: en az 256 MiB {#memory-cache}

Sözleşme çalışma zamanı, derlenmiş sözleşmeleri bellekte tutar. `app.toml` içinde `[wasm]` bölümündeki `memory_cache_size` ayarı **256 MiB veya daha fazla** olmalıdır:

```toml
[wasm]
memory_cache_size = 256
```

256'nın altındaki bir değer, düğüm başlarken 256'ya yükseltilir ve düğüm bir uyarı kaydeder. Küçük makinelerde ek bellek için plan yapın.

## 3. Sözleşme dizini artık `<home>/wasm` {#wasm-directory}

Derlenmiş sözleşme kodu artık `<home>/wasm` içinde bulunur; burada `<home>`, düğümü başlattığınız dizindir (`--home`). Sözleşme kodu hâlâ eski konumda olan bir düğüm onu kullanmaya devam eder ve bir uyarı kaydeder. Klasörü uygun bir zamanda taşıyabilirsiniz; önce düğümü durdurun.

## 4. Yeni `app.toml` varsayılanları {#app-toml-defaults}

v3.2.8 ile başlatılan bir düğüm bu varsayılanları yazar. Mevcut `app.toml` dosyaları **yeniden yazılmaz**; bu yüzden yükseltilmiş bir düğüm, siz değiştirene kadar eski değerlerini korur.

| Ayar | Yeni varsayılan | Ne yapar |
| --- | --- | --- |
| `simulation_gas_limit` | `50000000` | Bu düğümde simüle edilen işlemler için gaz limiti. Cüzdanlar ve SDK'lar göndermeden önce simüle eder; yüksek limit büyük sözleşme çağrılarının simüle edilmesini sağlar |
| JSON-RPC `api` ad alanları | `eth,net,web3` | `txpool` ad alanı varsayılan olarak sunulmaz, çünkü düğümün bekleyen işlemlerini yayınlar. `txpool` değerini yalnızca ihtiyacınız varsa kendiniz ekleyin |

```toml
simulation_gas_limit = 50000000

[json-rpc]
api = "eth,net,web3"
```

## 5. Sorgu gaz limiti {#query-gas-limit}

Sözleşme sorguları, `app.toml` dosyasının `[wasm]` bölümünün denetlediği düğüm-yerel bir gaz limiti altında çalışır. Zincir ekibi, doğrulayıcılarda bunu `0` (limitsiz) yapmanızı önerir:

```toml
[wasm]
query_gas_limit = 0
```

Bu ayar yalnızca kendi düğümünüzün sözleşme sorgularına verdiği yanıtı değiştirir; hiçbir bloğun içermesi gerekeni değiştirmez. Bu, zincir ekibinin doğrulayıcılar için önerisidir; herkese açık sorgu sunan bir düğüm sonlu bir limiti tercih edebilir.

## 6. Yeni rota: `GET /qorechain/svm/v1/params` {#svm-params}

v3.2.8, SVM modülü parametreleri için salt okunur bir rota ekler. v3.2.8 ve sonrası üzerindeki düğümler (dolayısıyla her iki ağ) bunu sunar; daha eski bir sürüm çalıştıran düğüm HTTP `501` yanıtı verir. 29 Kasım 2026'da ana ağ parametreleri `enabled` `false` gösterdi: SVM şeridi ana ağda kapalıdır. Test ağında açıktır.

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
```

12 Kasım 2026'da test ağından gelen yanıt:

```json
{"params":{"max_program_size":"10485760","max_account_data_size":"10485760","compute_budget_max":"1400000","lamports_per_byte":"3480","rent_exemption_multi":"2.000000000000000000","enabled":false,"svm_slot_offset":"0","default_sig_scheme":0,"max_cpi":4,"max_custody_uqor":"10000000000","max_custody_hard_uqor":"1000000000000","max_account_excess_uqor":"10000000000"}}
```

| Alan | Anlamı |
| --- | --- |
| `enabled` | SVM işlem hattının açık olup olmadığı. Yukarıdaki 12 Kasım yanıtı `false` gösterir; yönetişim önerisi 37 test ağında hattı yeniden açmadan önce okunmuştur. Test ağında açık, ana ağda kapalıdır |
| `max_program_size`, `max_account_data_size` | Bayt cinsinden boyut limitleri (her biri 10,485,760) |
| `compute_budget_max` | Bir işlemin isteyebileceği en büyük hesaplama bütçesi (1,400,000) |
| `lamports_per_byte`, `rent_exemption_multi` | Depolama fiyatı girdileri |
| `svm_slot_offset`, `default_sig_scheme`, `max_cpi` | Slot numaralandırma kayması, varsayılan imza şeması ve programlar arası çağrı derinliği limiti |
| `max_custody_uqor`, `max_custody_hard_uqor`, `max_account_excess_uqor` | Bir SVM hesabının tutabileceği yerel QOR üzerindeki limitler, uqor cinsinden |

Bir SVM gönderme düğmesi göstermeden önce `enabled` değerini okuyun; bkz. [SVM Geliştirme](/developer-guide/svm-development). `GET /qorechain/svm/v1/cluster_info` rotası ayrı bir rotadır ve küme kimliğini döndürür.

## 7. Manifesti kontrol edin {#manifest}

Manifest, hangi ikili dosyanın kurulacağı konusunda gerçeğin kaynağıdır:

```bash
curl -s https://download.qore.host/testnet/latest.json | jq '{version, minCompatible, upgradeType, upgradeHeight, binary: .binary.url}'
```

22 Aralık 2026'da okunduğunda (test ağı değerleri 11 Aralık 2026'dan beri değişmedi) iki manifest şunları adlandırıyordu:

| Alan | Test ağı (`/testnet/latest.json`) | Ana ağ (`/mainnet/latest.json`) |
| --- | --- | --- |
| `version` | `3.3.0` | `3.3.0` |
| `minCompatible` | `3.3.0` | `3.2.10` |
| `upgradeHeight` | `11529500` | `4881500` |
| Paket | `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` | `qorechaind-v3.3.0-linux-amd64.tar.gz` |
| Bayt cinsinden boyut | 109,289,458 | 109,615,585 |
| SHA-256 | `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7` | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |

Asıl kaynak canlı manifesttir. `binary.url` değerine güvenmeden önce `version` değerini `minCompatible` ile karşılaştırın ve arşivi aynı dosyadaki `sha256` ile doğrulayın.

## 8. Hâlâ v3.2.7 üzerinde olan bir düğümü yükseltin {#upgrade-from-v327}

v3.2.8 yükseltme yüksekliği her iki ağda da geçti (test ağı 9,929,500; ana ağ 4,273,000); bu yüzden hâlâ v3.2.7 üzerinde olan bir düğüm o yükseklikte `UPGRADE "v3.2.8" NEEDED` ile durur. Durumu korunur. Manifest artık daha yeni bir sürüm adlandırır; bu yüzden bu kadar geride olan bir düğümün v3.2.8'den sonra geçmesi gereken başka yükseltme yükseklikleri vardır: test ağında 10,424,000'de v3.2.9, 10,654,800'de v3.2.10 ve 11,529,500'de v3.3.0; ana ağda 4,420,000'de v3.2.9, 4,653,500'de v3.2.10 ve 4,881,500'de v3.3.0 (bkz. [Yükseltmeler](/developer-guide/running-a-node#upgrades)). v3.2.8 yüksekliği için adımlar şunlardır:

1. v3.2.8 arşivini edinin ve SHA-256 değerini doğrulayın (ana ağ paketi `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` idi: 107,091,599 bayt, SHA-256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`).
2. Düğümü durdurun.
3. `qorechaind` dosyasını değiştirin ve `lib/` klasörünün tamamını kopyalayın ([adım 1](#lib-folder)).
4. `[wasm] memory_cache_size` değerini kontrol edin ([adım 2](#memory-cache)); `simulation_gas_limit`, JSON-RPC ad alanları ve `query_gas_limit` hakkında karar verin ([adım 4 ve 5](#app-toml-defaults)).
5. Düğümü başlatın ve günlüğü izleyin. Bunları değiştirmediyseniz sözleşme dizini veya bellek önbelleği hakkında bir uyarı beklenir.
6. Zinciri takip ettiğini doğrulayın:

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params | jq '.params.enabled'
```

Yeni bir düğümün bu adımlara ihtiyacı yoktur: kendi ağının manifestinin adlandırdığı sürümle başlar (her iki ağda v3.3.0); durum eşitleme ve eşler için bkz. [Test Ağına Bağlanma](/getting-started/connecting-to-testnet), yükseltme geçmişi için [Düğüm Çalıştırma](/developer-guide/running-a-node#upgrades).

## Sınırlar ve hatalar

| Ne görürsünüz | Anlamı | Ne yapmalı |
| --- | --- | --- |
| `UPGRADE "v3.2.8" NEEDED` ve düğüm 9,929,500 (test ağı) veya 4,273,000 (ana ağ) yüksekliğinde durur | Düğüm hâlâ v3.2.7 ikili dosyasında | Bölüm 8 |
| Eksik bir paylaşımlı kütüphane hakkında başlatma hatası | `lib/` bütün olarak kopyalanmadı veya yükleyici ona işaret etmiyor | Bölüm 1 |
| `memory_cache_size` değerinin yükseltildiğine dair uyarı | Yapılandırılan değer 256 MiB'ın altında | 256 veya daha fazlasını ayarlayın |
| Sözleşme dizini hakkında uyarı | Sözleşme kodu hâlâ eski konumda | Uygun bir zamanda `<home>/wasm` içine taşıyın |
| `/qorechain/svm/v1/params` rotasından `501` | Düğüm v3.2.8'den eski | Düğümü yükseltin ([bölüm 8](#upgrade-from-v327)) |

## İlgili sayfalar

* [Düğüm Çalıştırma](/developer-guide/running-a-node), [v3.2.8'de sözleşme çalışma zamanı](/developer-guide/running-a-node#v328-node) dahil
* [Doğrulayıcı Çalıştırma](/developer-guide/running-a-validator)
* [Test Ağına Bağlanma](/getting-started/connecting-to-testnet)
* [REST ve gRPC uç noktaları](/api-reference/rest-grpc-endpoints)
