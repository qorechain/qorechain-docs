---
title: "Ana ağ v3.3.0 yükseltmesi"
---

# Ana ağ v3.3.0 yükseltmesi

Ana ağ `qorechain-vladi`, v3.3.0'ı 2026-12-22 tarihinden beri çalıştırıyor; yükseltme 22 numaralı yönetişim önerisiyle 4,881,500 yüksekliğinde uygulandı. Test ağı `qorechain-diana` bunu 8 Aralık 2026'dan beri çalıştırıyor. Bu sayfa kullanıcıların, geliştiricilerin, borsaların ve düğüm operatörlerinin nelerin değişmesi gerektiğini listeler.

## Ağ başına nelerin canlı olduğu {#status}

| Özellik | Ana ağ `qorechain-vladi` | Test ağı `qorechain-diana` |
| --- | --- | --- |
| Hibrit ML-DSA-87 hesap imzaları (Native şeridi) | zorunlu | zorunlu |
| Ed25519'un yanında ML-DSA-65 doğrulayıcı imzaları | 4,924,700 bloğundan itibaren canlı, bkz. [doğrulayıcılar](#validators) | canlı |
| Kuantum sonrası düğüm bağlantıları | v3.3.0 düğümleri arasında | v3.3.0 düğümleri arasında |
| SVM | kapalı | açık |
| Quantum Vault oluşturma | kapalı | açık |
| Çapraz VM çağrıları | kullanıcılara açık değil | açık, [kurallar](/developer-guide/cross-vm-interoperability#who-can-call-what) çerçevesinde |
| USDT ile gaz ödemesi | kapalı | kapalı |
| Giden köprü transferleri ve sarılmış QOR | kapalı | kapalı |

Ana ağda kapalı veya devre dışı işaretli bir özellik düğüm yazılımında bulunur ama kullanılamaz. Yalnızca yönetişim karar verirse açılır.

## İşlem gönderen herkes için {#users}

**Kuantum sonrası anahtar kaydı bir sahiplik kanıtı gerektirir.** Eksik sahiplik kanıtı bir bloğa girmeden reddedilir, bu yüzden ücret alınmaz. Bir bloğa ulaşan geçersiz kanıt `pqc` kodu 231 ile reddedilir ve ücret alınır. Kanıt taşıyamayan eski `register-key` komutu reddedilir. Zaten anahtarı olan hesaplar etkilenmez.

- QoreX: yeni bir hesap kaydetmeden önce en son sürüme güncelleyin.
- CLI: `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- TypeScript SDK 0.9.0 ve sonrası: `ensurePqcRegistered` kanıtı ekler. `@qorechain/wallet-adapter` ile 0.6.2 veya üstünü, `@qorechain/chain-bridge` ile 0.2.3 veya üstünü kullanın.

Hibrit imza olmadan gönderen anahtarsız bir hesap `pqc` kodu 8 alır. Bunu yapan anahtarlı bir hesap kod 20 alır. Bkz. [ret kodları](/developer-guide/post-quantum-signing#pqc-codes). Her durum, adım adım: [Kuantum Sonrası Anahtarınızı Kaydetme ve Kanıtlama](/developer-guide/key-registration).

**İmza sırası.** ML-DSA-87 imzası, kuantum sonrası uzantı olmadan gövdeyi kapsar. Klasik imza, uzantı dahil son gövdeyi kapsar. Bir anahtar uzantıdan hiçbir zaman otomatik olarak kaydedilmez.

**Anahtar döndürmek izinleri iptal eder.** v3.3.0'dan itibaren kuantum sonrası anahtarınızı döndürmek, hesabın verdiği her authz yetkisini ve ücret iznini ve her bağlı anahtarı da iptal eder.

**MetaMask'a bağlı hesaplar.** Çıplak bir özet reddedilir (kod 11): istemci okunabilir biçimi imzalamalıdır. Bağlı hesaplar bugün ana ağda kapalıdır. Test ağında SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 veya üstünü kullanın.

## EVM geliştiricileri için {#evm}

**İşlem başına gaz üst sınırı.** 30.000.000'dan düşürülerek 16.777.216 (2^24, EIP-7825'teki gibi) olmuştur. Bunun üstündeki işlem reddedilir, bu yüzden büyük toplu işlemleri bölün. Yürürlükteki değeri `GET /qorechain/pqc/v1/evm_limits` ile okuyun.

**Etkin olmayan precompile'lar.** Etkin olmayan bir precompile'a yapılan çağrı boş veri döndürür ve başarı sayılır. Boş bir yanıtı sonuç olarak okumayın. Ana ağda yükseltme anında statik precompile'ların hiçbiri etkin değildir. Her biri yalnızca sonraki bir yönetişim önerisiyle açılır.

**VM'ler arası geri çağrılar.** Geri çağrılmak isteyen bir sözleşme `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` işlevini çağırır (seçici `0xe152b7a0`). Eski seçicide `0x80` bitini ayarlamak çalışmaz: `0x81` ve `0x82` reddedilir. Çapraz VM çağrıları ana ağda kullanıcılara açık değildir, bu yüzden bu bugün test ağı için geçerlidir.

**SVM payload'ı.** Bir SVM hedefi için payload önce hesapları, sonra veriyi listeler. Bkz. [düzen ve çalışan bir örnek](/developer-guide/cross-vm-interoperability#svm-payload).

## Borsalar, gezginler ve indeksleyiciler için {#indexers}

**Arama sınırı.** `tx_search` ve `block_search`, bir sorgu 100.000'den fazla öğeyle eşleştiğinde hata döndürür:

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

Yükseklik aralığıyla sorgulayın; bu aynı zamanda çok daha hızlıdır:

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

Kendi düğümünüzde sınır, `config.toml` içindeki `[rpc]` altında `max_search_matches` değeridir.

**Durum eşitleme (state sync).** Durum eşitleme kullanan yeni bir düğüm, kuantum sonrası konsensüs etkinleştikten sonra `trust_pq_hash` değerini de ayarlamalıdır. Bu her iki ağ için de geçerlidir. Nasıl okunduğu için bkz. [Bir Düğüm Çalıştırma](/developer-guide/running-a-node#fast-bootstrap).

## Doğrulayıcılar ve düğüm operatörleri için {#validators}

Her düğüm yükseltme yüksekliğinden itibaren v3.3.0 çalıştırır: doğrulayıcılar, sentry'ler, RPC, arşiv ve borsa düğümleri.

1. Durma anında ikili dosyayı değiştirin ve [sürüm manifestosundaki](/getting-started/connecting-to-mainnet) paketten `lib/` klasörünün tamamını kopyalayın.
2. Bir doğrulayıcının `config/priv_validator_pq_key.json` içinde ikinci bir konsensüs anahtarına, ML-DSA-65'e ihtiyacı vardır. Eksikse düğüm bunu başlangıçta oluşturur. Önceden oluşturmak için `qorechaind tx pqc gen-consensus-key` çalıştırın.
3. Dosyayı `priv_validator_key.json` gibi yedekleyin. Etkinleşmeden sonra bir doğrulayıcı bu dosya olmadan imza atamaz.
4. Yükseltmeden sonra kaydedin: `qorechaind tx pqc register-consensus-key --from <operator-key>`. `--generate-only` ile işlem, operatör anahtarının bulunduğu yerde imzalanabilir.
5. `missing` listesi boşalana kadar `qorechaind query pqc consensus-status` komutunu kontrol edin.

**Kuantum sonrası imzalar ne zaman başlar.** En erken yükseltme yüksekliğinden 43.200 blok sonra ve yalnızca bağlı (bonded) oy gücünün tamamının kayıtlı bir anahtarı olduğunda. O zamana kadar bloklar eskisi gibi imzalanır. Anahtarı olmayan bir doğrulayıcı, etkinleştikten sonra hapse atılır.

Ana ağda etkinleşme yüksekliği 4,924,700'dür (24 Aralık 2026). O bloktan beri her doğrulayıcı oyu geçerli bir Ed25519 ve geçerli bir ML-DSA-65 imzası taşımalıdır ve yalnızca klasik oylar reddedilir.

**Düğüm bağlantıları.** İki v3.3.0 düğümü kuantum sonrası bir değişimle bağlanır; daha eski bir düğümle, `config.toml` içindeki `[p2p]` altında `allow_classical_peers = true` olduğu sürece (varsayılan) klasik olarak bağlanırlar. Tüm düğüm kümeniz v3.3.0 çalıştırdığında, doğrulayıcılarda ve sentry'lerde bunu `false` yapın ve yeniden başlatın. Önceki bir sürümden kalan yapılandırma dosyasında böyle bir satır yoktur: ekleyin.

## Yükseltme penceresi {#window}

- Zincir yükseltme yüksekliğinde durur ve yeterli doğrulayıcı yeni sürümü çalıştırana kadar blok üretmez. RPC, REST ve EVM uç noktaları takılabilir veya hata döndürebilir.
- Otomatik olarak yeniden göndermeyin. Hiçbir şeyin iki kez gönderilmemesi için önce işlemi hash'iyle arayın.
- Yükseltmeden sonra bir CosmWasm sözleşmesine yapılan ilk çağrı daha yavaştır, çünkü düğüm sözleşmeyi yeniden derler.
- Zamanlanmış çalışan servisleri (ödemeler, relayer'lar, faucet'ler) durma süresince duraklatmak en iyisidir.
