---
slug: /rollups/data-availability
title: Veri Kullanılabilirliği
sidebar_label: Veri Kullanılabilirliği
sidebar_position: 4
---

# Veri Kullanılabilirliği

Veri kullanılabilirliği (DA), bir rollup'ın durumunun arkasındaki işlem verilerinin herkesin okuyabileceği bir yerde yayınlandığının garantisidir — böylece herkes rollup'ın durumunu bağımsız olarak yeniden oluşturabilir ve doğrulayabilir. RDK üç DA arka ucu tanımlar; bugün yalnızca `native` uygulanmıştır.

| Arka uç | Ne olduğu | Durum |
| ------- | ---------- | ------ |
| **`native`** | QoreChain'in kendi içinde zincir üstü blob depolaması | Uygulanmıştır; v3.2.8'den itibaren veri `MsgPostRollupData` ile gönderilir (aşağıya bakın) |
| **`celestia`** | Özel modüler bir DA katmanı olan Celestia'ya IBC üzerinden veri kullanılabilirliği | Uygulanmadı |
| **`both`** | Yedeklilik için native ve Celestia birlikte | Bugün tam olarak `native` gibi davranır |

:::caution Erken aşama yeteneği
Mainnet'te hiçbir rollup oluşturulmamıştır (testnet'te rollup'lar vardır; 11 Aralık 2026'da kontrol edildi) ve DA arka uçları yalnızca kısmen uygulanmıştır. Her arka ucun durumu aşağıda belirtilmiştir; herhangi birine güvenmeden önce **`qorechain-diana`** testnet üzerinde doğrulayın.
:::

---

## Native DA (zincir üstü blob depolaması)

Native DA, `x/rdk` içindeki zincir üstü blob deposudur: her blob rollup kimliği ve blob dizini ile anahtarlanır, baytlarının bir **SHAKE-256 taahhüdünü** taşır ve saklama penceresinden sonra budanırken taahhüdü korunur.

:::note Veri gönderme (v3.2.8 ve sonrası)
v3.2.8 sürümünden itibaren (test ağında 12 Kasım 2026'dan beri, ana ağda 18 Kasım 2026'dan beri) veri `MsgPostRollupData` (`tx rdk post-data`) ile gönderilir. Baytlar işlemde kalır ve zincir, rollup'ın bir sonraki inbox sıra numarası altında bir SHA-256 taahhüdü tutar. Based olmayan bir native-DA rollup'ının toplu işlemi, saklanan bir gönderiyi o SHA-256'ya eşit bir `data_hash` ile belirtebilir; based bir rollup'ın toplu işlemi ise inbox aralık karmasını taşır. Aksi durumda `data_hash` alanını boş bırakın. Bkz. [Rollup verisi gönderme](/rollups/rdk-v328#posting-data).

v3.2.8'den önce veri göndermek için bir işlem mesajı yoktu, bu yüzden bir `native` veya `both` rollup'ındaki bir toplu işlem `data_hash` alanını boş bırakmak zorundaydı. RDK'nın `dataHashError` kontrolü ve 0.6.1'den itibaren şablonlar bu eski kuralı izler.
:::

Temel kavramlar:

* **Blob'lar.** Bir blob bir rollup kimliği ve bir blob dizini ile ilişkilendirilir.
* **Taahhütler.** Her blob, verilerinin 32 baytlık bir SHAKE-256 taahhüdünü taşır, böylece bir blob, depolayan tarafa güvenmeden taahhüt edilenle karşılaştırılarak doğrulanabilir. (TypeScript yardımcısı `buildDaBlob()` 0.6.2 ve öncesinde SHA-256 ile karma alıyordu, bu nedenle `dataHash` değeri zincirin taahhüdüyle eşleşmiyordu; 0.7.0'dan itibaren taahhüdü zincirin SHAKE-256'sıdır.)
* **Ad alanları.** Blob'lar rollup'a özgü bir ad alanı taşıyabilir, böylece her rollup'ın verileri paylaşılan depolama içinde mantıksal olarak ayrı tutulur.
* **Saklama ve budama.** Native blob'lar `blob_retention_blocks` boyunca saklanır (432.000 blok — ana ağın mevcut ≈4,8 sn blok süresinde yaklaşık 24 gün; rakam blok süresiyle birlikte değişir) ve ardından zincir üstü depolamayı sürdürülebilir tutmak için budanır. Zincir v3.2.8'den itibaren gönderilen veriler için varsayılan saklama süresi 648.000 bloktur (en fazla 25.920.000) ve hiçbir zaman itiraz penceresinden kısa değildir. Budamadan sonra ham blob verileri kaldırılır, ancak taahhüt meta verileri saklanır, böylece baytlar artık zincir üstünde depolanmasa bile geçmiş taahhüt doğrulanabilir kalır.

Maksimum blob boyutu ve saklama penceresi, canlı modül parametreleri tarafından yönetilir. Belirli bir sınır etrafında tasarım yapmadan önce bunları sorgulayın:

```bash
qorechaind query rdk config
```

Blob meta verileri (baytlar değil) her iki ağın da sunduğu `/qorechain/rdk/v1/blob/{rollup_id}/{blob_index}` adresinden REST üzerinden okunabilir; `expires_at_height` alanını içerir.

---

## Celestia DA (Celestia'ya IBC)

Celestia DA **uygulanmamıştır**. DA arka ucu `celestia` olan bir rollup veri gönderemez (modül bir hata döndürür). Planlanan tasarım, uzlaşmayı yine de QoreChain'e bağlarken veri kullanılabilirliğini IBC üzerinden özel modüler bir DA ağı olan **Celestia**'ya yayınlar; mainnet'te açık bir IBC kanalı yoktur ve testnet'teki açık kanallar (on tane, 11 Aralık 2026'da kontrol edildi) token-transfer (`ics20-1`) kanallarıdır, veri kullanılabilirliği kanalları değildir (bkz. [Köprü Mimarisi](/architecture/bridge-architecture)). `native` kullanın.

---

## Both (yedeklilik)

`both` arka ucunun amacı **native ve Celestia'ya birlikte** yazmaktır. Bugün `both` tam olarak `native` gibi davranır: yalnızca native kopya depolanır ve Celestia yarısı günlüğe kaydedilen bir uyarıyla atlanır. Bunu iki bağımsız kopya olarak değerlendirmeyin.

---

## Bir arka uç seçme

| İstediğiniz şey... | Seçim |
| -------------- | ------ |
| QoreChain güvenliğini devralan en basit, tamamen zincir üstü seçenek | **`native`** |
| DA'yı özel modüler bir katmana aktarmak | **`celestia`** — uygulanmadı |
| İki depo arasında yedeklilik | **`both`** — bugün `native` ile aynı |

DA'nın daha geniş uzlaşma tablosuna nasıl uyduğunu öğrenmek için bkz. **[Rollup'lara Genel Bakış](/rollups/overview)**. Daha düşük seviyeli modül referansı için bkz. **[Rollup Development Kit](/architecture/rollup-development-kit)** sayfası.
