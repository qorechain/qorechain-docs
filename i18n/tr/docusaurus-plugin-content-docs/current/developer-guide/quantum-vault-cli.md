---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: CLI Uygulamalı Anlatım ve Başvuru"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: CLI Uygulamalı Anlatım ve Başvuru {#top}

Quantum Vault, coinleri bir gecikmenin arkasında tutar. Her çekim, sizin seçtiğiniz süre kadar bekleyen bir taleptir ve bu sürede siz (ya da bir watchtower) talebi görüp durdurabilirsiniz. Çevrimdışı tutulan ikinci bir anahtar, kasadaki her şeyi tek seferde sabit bir adrese süpürebilir. Bu sayfa komut satırı rehberidir: bir kasanın ömrü sırasıyla her komut, ardından sorgular, REST rotaları, mesajlar, olaylar, hata kodları, özet (digest) biçimi, bir watchtower betiği ve bir sorun giderme tablosu.

Bir kasanın ne olduğunu, neye karşı koruduğunu ve neye karşı korumadığını öğrenmek için önce kavram sayfasını okuyun: [Quantum Vault](/user-guide/quantum-vault).

:::note Nerede canlı
- **Testnet `qorechain-diana`:** şu an canlı. Kasa oluşturma açık (testnette bir yönetişim oylamasıyla açıldı). Gecikmeler gerçek zamanlıdır, en az 1 saat.
- **Mainnet `qorechain-vladi`:** v3.3.0 içinde yer alır ve yönetişim yoluyla mainnette adım adım açılır. Yükseltme sırasında kasa oluşturma, ayrı bir yönetişim oylaması onu açana kadar kapalı kalır.
:::

:::caution Sınırlar, açıkça
- Coinler QoreChain'den çıktıktan sonra korunmaz. Kontrol etmediğiniz bir adrese ya da başka bir zincire yapılan çekim, yürütüldüğünde kesindir.
- Hem sahip anahtarını hem de kurtarma anahtarını kaybetmek, kasaya erişimi kaybettirir.
- Kasa yalnızca iç incelemelerden geçti. Henüz harici bir denetim yok.
- Sigorta değildir ve bir saklama hizmeti de değildir: anahtarları siz tutarsınız.
:::

## Bu sayfa nasıl test edildi {#how-tested}

- **Testnet `qorechain-diana`, 20 Aralık 2026:** gerçek gecikmelerle (`delay_seconds` ve `allowlist_delay_seconds` için 1 saat) tam bir kasa yaşam döngüsü çalıştırıldı. İşlem hash'leri ve yükseklikleri [testnet çalıştırmasında](#testnet-run) yer alır. Komutlar, oluşturma orada açıldığında mainnette de aynı şekilde davranır.
- **Yerel devnet** (v3.3.0 derlemesi, en az 60 saniye gecikme, zincir kimliği `qorechain-vault330dev`): aynı komutlar ve ayrıca sahip rotasyonunun başlatılması ve iptali hızlıca çalıştırıldı. Aşağıda "devnet" olarak işaretlenen çıktılar buradan gelir.
- Denenmeyenler: ikinci faktör anahtarı yolu, guardian komutları ve tamamlanmış bir sahip rotasyonu (canlı ağlarda bekleme 7 gün ya da daha fazladır). Bunlar komut yardımından ve mesaj tanımlarından anlatılmıştır.

## Başlamadan önce {#before}

1. Release `qorechaind` ikilisini kullanın (kuantum sonrası imzalayıcıyı içerir). Genel kaynaktan yapılan bir derleme hibrit imzayı atamaz. Bkz. [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. Kuantum sonrası anahtarınızı bir kez kaydedin: [Key Registration](/developer-guide/key-registration). Bu olmadan hiçbir kasa mesajı kabul edilmez.
3. Hesabı QOR ile fonlayın. Kasa oluşturma ve her çekim talebi, yönetişimin belirlediği ve QOR ile ödenen bir ücret keser. Başlamadan önce güncel değerleri `query qvault params` çıktısından (`tiers` alanı) okuyun; bu sayfa onları tekrarlamaz.

### İmzalama: her kasa işlemi hibrittir {#signing}

İşlemi `--generate-only` ile oluşturun, sonra `tx pqc cosign` ile imzalayın. Aşağıdaki her komut için kullanılan kalıp:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

Bir kasa mesajı için gözlenen gas kabaca 150,000 ile 225,000 arasındaydı, bu yüzden `--gas 600000` pay bırakır. Ücret tabanı, gas birimi başına 0.1 uqor'dur.

`-b sync` ile `code 0` yalnızca işlemin alındığı anlamına gelir. `qorechaind query tx <hash> --node $NODE` sonucu gösterir.

Bu sayfanın geri kalanında `SIGN`, bu iki adım anlamına gelir. Hesabınızın imzasını gerektirmeyen komutlar (`query` komutları, `slhdsa-keygen`, `slhdsa-sign`) düz çalıştırılır.

:::note SDK
TypeScript SDK'sında (`@qorechain/sdk` 0.16.1) henüz Quantum Vault mesajları yoktur ve `@qorechain/pqc` 0.2.5 içinde kasa digest yardımcısı yoktur. Burada gösterildiği gibi CLI ya da REST kullanın.
:::

Sorgular `--node` kullanır (`--chain-id` değil):

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. Kurtarma anahtarını üretin (çevrimdışı) {#recovery-key}

Kurtarma anahtarı bir SLH-DSA-SHA2-128s anahtarıdır (FIPS 205). Güvendiğiniz, tercihen çevrimdışı bir makinede üretin ve kasayı oluşturmadan önce yedekleyin.

:::caution
Cüzdanla aynı bilgisayarda duran bir kurtarma anahtarı dosyası, bir hırsıza her iki anahtarı da verir. Gerçek kullanımda kurtarma anahtarı çevrimdışı durmalıdır.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

Komut, anahtar çiftini `recovery.key` dosyasına yazar (mod 0600, bu derlemede 255 bayt) ve yalnızca genel anahtarı yazdırır: 32 bayt, 64 onaltılık karakter. Dosya gizli anahtarı içerir. Asla yüklemeyin ve hiçbir yere yapıştırmayın. İkinci faktör anahtarı isterseniz, aynı şekilde ikinci, farklı bir dosya üretin.

## 2. Politika dosyası ve create-vault {#create}

Bir kasa, protobuf JSON biçiminde bir politikadan oluşturulur. Anahtarlar base64'tür. 64 bit tam sayılar dizgedir.

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

Kurtarma genel anahtarının onaltılık halini base64'e şöyle çevirin:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### Politika alanları {#policy-fields}

| Alan | Tür | Anlamı |
| --- | --- | --- |
| `allowed_denoms` | dizge listesi | Kasanın kabul ettiği ve serbest bıraktığı şeyler. Boş: modülün kabul ettiği her denom. |
| `delay_seconds` | int64 dizgesi | Sıradan bir çekimin ne kadar bekleyeceği. |
| `allowlist` | adres listesi | Adres defteri. Bu adreslere çekimler bunun yerine `allowlist_delay_seconds` kadar bekler. |
| `allowlist_delay_seconds` | int64 dizgesi | `allowlist` boş olsa bile gereklidir. Modülün en düşük gecikmesinden `delay_seconds` değerine kadar olmalıdır. |
| `daily_limits` | coin listesi | Denom başına 24 saatlik pencerede çıkabilecek miktarın üst sınırı, bir çekim yürütüldüğünde sayılır. Listede olmayan denomun sınırı yoktur. |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` veya `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | coin listesi | Eşik üstü modu için: bir denomun eşikten fazlasının ya da listede olmayan bir denomun herhangi bir miktarının çekimi ikinci faktörü gerektirir. |
| `second_factor_pubkey` | base64 bayt | SLH-DSA-SHA2-128s genel anahtarı (32 bayt), kurtarma anahtarından farklı. Mod kapalı değilse gereklidir. |
| `recovery_pubkey` | base64 bayt | SLH-DSA-SHA2-128s genel anahtarı (32 bayt), çevrimdışı tutulur. |
| `recovery_address` | adres | Bir kurtarma süpürmesinin gönderebileceği tek yer. |
| `owner_rotation_delay_seconds` | int64 dizgesi | Bir sahip rotasyonunun ne kadar bekleyeceği. En az `delay_seconds` artı 86,400 olmalı ve en az modül minimumu kadar olmalıdır. |
| `depositors` | adres listesi | Sahip dışında kimlerin para yatırabileceği. Boş: yalnızca sahip. Birini eklemek bir gevşetmedir. |

Oluşturma sırasında denetlenen kurallar (aşağıdaki üç hata devnette üretildi):

- `allowlist_delay_seconds` aralık dışı ya da eksik: `invalid vault policy: allowlist delay must be 60..delay seconds` (60 devnet minimumudur; testnette metin 3600 gösterir).
- İkinci faktör anahtarı olmadan bir ikinci faktör modu: `invalid vault policy: a second factor mode needs a second factor key`.
- Çekim gecikmesi artı bir günden düşük bir rotasyon gecikmesi: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

Bu derlemede bu politika hataları, kayıtlı kod 7 olarak değil, bu metinle kod 1 olarak döner.

`recovery_address` adresindeki cüzdanın, aldığı herhangi bir şeyi taşıyabilmek için kendi kuantum sonrası anahtarına ihtiyacı vardır. Bu anahtarı `tx pqc gen-key` ile değil, `tx pqc recover-key` ile cüzdanın kurtarma ifadesinden oluşturun (ifade stdin'den okunur). `gen-key` yalnızca kendi dosyasında bulunan rastgele bir anahtar üretir; bu durumda cüzdan ifadesinden geri yüklenemez ve süpürülen paralar sıkışıp kalır.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

Ardından `mnemonic.txt` dosyasını silin. Sonra hesabın henüz bir anahtarı yoksa anahtarı kaydedin (bkz. [Anahtar Kaydı](/developer-guide/key-registration)).

### Oluşturma {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

Sonuç: kod 0 ve bir `qvault_created` olayı. Kimliği şöyle geri okuyun:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

Yeni bir kasada `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0` ve boş `balance` bulunur. Sahip başına sınır: 20 kasa.

## 3. Para yatırma {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

Yalnızca sahip ya da listelenmiş bir depositor para yatırabilir. Üçüncü taraf kod 33 ile reddedilir (devnet çalıştırması: `only the owner or a depositor listed in the policy may deposit`). Kasa modül adresine yapılan düz bir banka transferi zincir tarafından reddedilir; kasaya coin koyan tek şey `deposit` komutudur.

## 4. Çekim talebi {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

Politika ikinci faktör istiyorsa `--second-factor-sig sf.sig` ekleyin ([digest bölümüne](#digest) bakın).

Talep coinleri hareket ettirmez. Bekleyen bir öğe oluşturur. Şöyle okuyun:

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

**Bekleyen öğe kimlikleri tüm kasalarda geneldir**, kasa başına numaralanmaz: testnette yeni bir kasanın ilk öğesinin kimliği 28 idi. Kimliği her zaman `query qvault pending` çıktısından alın. `executable_at` saniye cinsinden bir Unix zamanıdır. `executable_height` bir blok yüksekliğidir. Öğenin yürütülebilmesi için **ikisinin de geçmiş olması** gerekir. Yükseklik kuralı, gecikmenin blok başına bir süre tabanına (varsayılan 5 saniye, parametrelerde `seconds_per_block_floor`) bölünmesidir; böylece hızlı çalışan bir zincir beklemeyi kısaltamaz.

## 5. Yürütme (herkes yapabilir) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

Öğe olgunlaşmadan önce bu, kod 12 ile reddedilir (devnet çalıştırması):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

Hem `executable_at` hem de `executable_height` geçtikten sonra herhangi bir hesap yürütebilir. Coinler hedefe gider. Sonraki bir `query qvault vault 1` bakiyenin azaldığını gösterir. Hem öğe kimliği hem de kasa kimliği eşleşmelidir: yanlış bir çift kod 11 verir. Herkesin yürütebilmesi bilinçli bir tercihtir: bir watchtower son adımı sizin yerinize yapabilir.

## 6. İptal {#cancel}

Sahip, sahip anahtarıyla iptal eder:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

Herkes bir kurtarma imzasıyla iptal edebilir. Digest'i alın, çevrimdışı imzalayın, sonra herhangi bir hesapla gönderin:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

Bundan sonra `query qvault vault 1`, `recovery_nonce: 1` gösterir. Bir imza tek kullanımlıktır. Yeniden göndermek başarısız olur (devnet çalıştırmasında öğe artık yoktu: kod 11, `pending item not found`).

## 7. Dondurma ve çözme {#freeze}

```bash
SIGN qvault freeze 1
```

Dondurulmuş bir kasa (`VAULT_STATUS_FROZEN`) hiçbir şeyi yürütmez. Dondurulmuşken yeni bir çekim talebi kod 10 ile reddedilir (`the vault is frozen: vault status does not allow this action`).

Çıkışın iki yolu vardır:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

Her iki yol da devnette çalıştırıldı: (a) sonrasında durum, öğe yürütüldüğünde `VAULT_STATUS_ACTIVE` olarak döndü, (b) sonrasında hemen döndü.

## 8. Politikayı güncelleme {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- **Sıkılaştırma hemen uygulanır.** Örneğin daha uzun bir çekim gecikmesi. Devnet çalıştırması gecikmeyi 60 saniyeden 120 saniyeye çıkardı, bir günlük kuralı korumak için rotasyon gecikmesi de artırıldı ve sonraki `query qvault vault 1` yeni değerleri gösterdi.
- **Gevşetme bekler.** Gecikmeyi geri düşürmek, türü `PENDING_KIND_POLICY_CHANGE` olan bekleyen bir öğe oluşturdu. Yalnızca yürürlükteki gecikme (eski, daha uzun olan) geçtikten sonra yürütüldü: erken bir `execute` kod 12 verdi, olgunlaşmış olan çalıştı. Yürürlükteki gecikme her zaman uygulanır ve talepten itibaren sayılır.
- Bir depositor eklemek bir gevşetmedir. Kasada bu anahtar varsa, ikinci faktör değişikliği ikinci faktör imzasını (`--second-factor-sig`) gerektirir.

## 9. Sahip rotasyonu {#rotate-owner}

Rotasyon, kasayı yeni bir sahibe taşır. Sahip anahtarıyla değil, **kurtarma anahtarıyla** başlatılır ve politikanın `owner_rotation_delay_seconds` süresi kadar bekler (canlı ağlarda en az 7 gün; her zaman en az çekim gecikmesi artı bir gün).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

Mevcut sahip, beklerken onu yalnızca sahip anahtarıyla (kasada varsa ikinci faktörle) durdurabilir: `SIGN qvault cancel 1 <pending-id>`. Rotasyondan en geç aynı anda olgunlaşmış bir sahip çekimi hâlâ beklemedeyse, o çekim yürütülene kadar rotasyon kod 34 ile reddedilir.

Devnette (rotasyon gecikmesi 86,460 saniye) başlatma ve sahibin iptali çalıştırıldı: bekleyen öğenin türü `PENDING_KIND_OWNER_ROTATION` idi ve `executable_at` yaklaşık 86,400 saniye ilerideydi. Tamamlanmış rotasyon (canlı ağlarda 7 gün ya da daha fazla bekleme) testnette çalıştırılmadı; burada komut yardımından anlatılmıştır.

## 10. Kurtarma (her şeyi hemen süpürme) {#recover}

Kurtarma anahtarı, kasadaki her coini hemen `recovery_address` adresine süpürür ve bekleyen her şeyi iptal eder. Sahip anahtarı ele geçirilmiş olabilirse kullanın.

Süpürmeden önce, `recovery_address` adresindeki cüzdanın ifadesinden geri yükleyebileceğiniz bir kuantum sonrası anahtarı olduğunu kontrol edin: bkz. [politika alanları](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

İşlemi herhangi bir hesap gönderebilir; yetkilendiren imzadır. Devnette kasa bakiyesi `[]` oldu, kurtarma adresi bakiyenin tamamını aldı, `recovery_nonce` 3'ten 4'e geçti ve bir `qvault_recover_sweep` olayı yayımlandı. Aynı imzayı yeniden göndermek kod 8 ile başarısız oldu: `recovery signature does not verify: invalid SLH-DSA signature`.

Kurtarma imzaları önceden üretilip saklanabilir: kasanın `recovery_nonce` değerine bağlanırlar ve yalnızca sahip anahtarının yaptığı hiçbir şey bu nonce'u değiştirmez. İmza, bir kurtarma anahtarı imzası tüketilene kadar geçerli kalır.

## 11. Ücretleri ödeme ve kapatma {#settle-close}

Bir kasadan yönetişimin belirlediği ücretler alınır. Bu iki komut devnette çalıştırıldı; tutarlar burada gösterilmez (onlar için parametreleri okuyun).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` ücreti tahakkuk ettirir ve keser. `--pay-owed` ile ayrıca kasanın hâlâ borçlu olduğu tutarı hesabınızdan öder.
- `close` yalnızca boş ve bekleyen hiçbir şeyi olmayan bir kasada çalışır. Coini olan bir kasada kod 27 ile reddedilir (`vault is not empty or has pending items`). Hâlâ ücret borcu olan boş bir kasada kod 22 ile reddedilir ve mesaj önce `settle-fees --pay-owed` çalıştırmanızı söyler. Bundan sonra `close` başarılı oldu ve durum `VAULT_STATUS_CLOSED` oldu.
- Bir kasanın ücret borcu ödemesiz süreyi aştığında para yatırma kod 22 ile reddedilir.

## 12. Sorgular {#queries}

Hepsi `--node` ve `-o json` alır.

| Komut | Döndürdüğü |
| --- | --- |
| `query qvault params` | Modül parametreleri, modülün açık olup olmadığı, etkin gecikme uzatması |
| `query qvault vault 1` | Politikası, durumu, bakiyesi, `nonce`, `recovery_nonce`, `pending_count` ile tek bir kasa |
| `query qvault vaults-by-owner ADDRESS` | Sahibin kasaları (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | Bir kasanın bekleyen öğeleri |
| `query qvault maturing` | Her kasanın bekleyen öğeleri, önce en eski olgunlaşma (`--before UNIX_TIME`, `--limit`). Watchtower'ın beslemesi |
| `query qvault digest 1 ACTION` | Bir SLH-DSA anahtarının imzaladığı 32 bayt ([digest bölümüne](#digest) bakın) |
| `query qvault total-held` | Tüm kasaların birlikte tuttuğu, referans değeri ve genel üst sınır |

Bir istemci için önemli `params` alanları (testnet, 20 Aralık 2026'da okundu): `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30 gün), `default_delay_seconds` 172800 (2 gün), `min_owner_rotation_delay_seconds` 604800 (7 gün), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. Bir denom ayrıca yalnızca yönetişim onun için bir referans fiyat belirlemişse kabul edilir; o tarihte yalnızca `uqor` için vardı.

## 13. REST rotaları {#rest}

Aşağıdaki her rota, 20 Aralık 2026'da testnet REST üzerinde (`https://api-testnet.qore.host`) veri döndürdü.

| Rota | Karşılığı |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (sayfalama: `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

Digest rotası eylemi **numarasıyla** alır, geçerli olduğu yerde ayrıca `recovery_key=true` ister ve digest'i base64 olarak döndürür:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

Diğer sorgu parametreleri: `amount`, `destination` (çekim), `pending_id` (iptal), `new_owner` (rotasyon), `policy_json` (politika değişikliği). Yukarıdaki base64, aynı istek için CLI'nin yazdırdığı onaltılık değere çözülür. Eylem numaraları:

| Numara | Eylem | CLI adı |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. Digest {#digest}

Bir SLH-DSA anahtarı hiçbir zaman bir işlemi imzalamaz. Zincirin, bir kasada, bir nonce'ta, tek bir eylem için hesapladığı 32 baytlık bir digest'i imzalar. Onu `digest` sorgusundan alın, imzalayın ve imza dosyasını komuta verin.

- **Hangi anahtar.** Yanıttaki `signer_key`, digest'in `recovery` anahtarı için mi yoksa `second-factor` anahtarı için mi olduğunu söyler. `cancel`, `freeze` ve `unfreeze` için kurtarma anahtarı adına `--recovery-key` ekleyin (REST: `recovery_key=true`); eklemezseniz ikinci faktör digest'ini alırsınız. `recover` ve `rotate-owner` her zaman kurtarma anahtarını kullanır.
- **Neye bağlanır.** Digest, şunların SHA-256 değeridir: sabit bir alan dizgesi, zincir kimliği, anahtar rolü, kasa kimliği, anahtarın nonce'u, eylem numarası ve eylemin yükü (çekim için tutar ve hedef, iptal için bekleyen öğe kimliği, rotasyon için yeni sahip, politika değişikliği için yeni politika). Her değişken bölüm uzunluk önekiyle yazılır. Zincir kimliği, rol, kasa, nonce ve eylemin hepsi içeride olduğundan, bir eylem, kasa, zincir ya da anahtar için atılan imza hiçbir zaman bir başkası için geçerli olmaz.
- **Nonce'lar.** Kurtarma anahtarının kendi sayacı `recovery_nonce` vardır. İkinci faktör anahtarında `nonce` vardır. Bir sayaç yalnızca o anahtarın bir imzası kullanıldığında ilerler. Yalnızca sahip anahtarını kullanan eylemler hiçbirini ilerletmez, bu yüzden saklanmış bir imzayı geçersiz kılamazlar.
- **Yük kodlamaları zincirin işidir, bu yüzden sorguyu kullanın.** Digest'i sorguyla hesaplayın ve yanıttaki `chain_id` değerinin göndermek istediğiniz ağ olduğunu denetleyin.
- **İmza.** SLH-DSA-SHA2-128s, saf mod, boş bağlam. Genel anahtar 32 bayt, imza 7,856 bayt. `slhdsa-sign` imzayı onaltılık olarak yazar: 15,712 karakterlik bir dosya.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. Mesajlar ve olaylar {#messages-events}

Mesaj tür URL'lerinin öneki `/qorechain.qvault.v1.` biçimindedir:

| Mesaj | Gönderen | CLI |
| --- | --- | --- |
| `MsgCreateVault` | sahip | `create-vault` |
| `MsgDeposit` | sahip ya da listelenmiş depositor | `deposit` |
| `MsgRequestWithdrawal` | sahip | `request-withdrawal` |
| `MsgExecutePending` | herkes | `execute` |
| `MsgCancelPending` | sahip ya da kurtarma imzası olan herkes | `cancel` |
| `MsgFreeze` | sahip ya da kurtarma imzası olan herkes | `freeze` |
| `MsgUnfreeze` | sahip (bekler) ya da kurtarma imzası olan herkes (hemen) | `unfreeze` |
| `MsgRecoverSweep` | kurtarma imzası olan herkes | `recover` |
| `MsgRotateOwner` | kurtarma imzası olan herkes | `rotate-owner` |
| `MsgUpdatePolicy` | sahip | `update-policy` |
| `MsgSettleFees` | herkes | `settle-fees` |
| `MsgCloseVault` | sahip | `close` |

Sahip eylemleri yalnızca bir işlemin en üst düzey mesajları olarak sayılır. authz, bir sözleşme, bir cross-VM çağrısı ya da bir grup önerisi üzerinden gönderilirlerse reddedilirler (kod 6). Yönetişimin parametreler ve bekleyen öğeleri geciktirmek için mesajları vardır; hiçbiri bir kasanın coinlerini taşıyamaz, kilidini açamaz ya da yönlendiremez.

Olaylar (tür, ardından ana öznitelikler). Her bekleyen öğe kasasını, kimliğini, türünü ve olgunlaşma zamanını taşır; böylece bir watchtower yalnızca olaylardan çalışabilir.

| Olay | Ne zaman yayımlanır |
| --- | --- |
| `qvault_created` | Bir kasa oluşturulduğunda (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | Bir para yatırma |
| `qvault_pending_created` | Bir talep beklemeye alındığında (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | Bekleyen bir öğe yürütüldüğünde (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | Bekleyen bir öğe iptal edildiğinde (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | Durum değişiklikleri |
| `qvault_recover_sweep` | Bir süpürme (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | Bir politika değişikliği uygulandığında (`applied`) |
| `qvault_fees_charged` | Kasadan bir ücret kesildi |
| `qvault_closed` | Bir kasa kapatıldı |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | Yönetişim ve guardian olayları |

Bir işlemin olaylarını örneğin `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` ile arayın (bu biçim devnette kullanıldı).

## 16. Hata kodları {#errors}

Codespace `qvault` değeridir. Kodlar asla yeniden numaralandırılmaz. "seen" ile işaretli satırlar, bu sayfa için yapılan çalıştırmalarda üretildi.

| Kod | Anlamı | Seen |
| --- | --- | --- |
| 2 | Quantum vault etkin değil | |
| 3 | Kasa oluşturma devre dışı | |
| 4 | Kasa bulunamadı | yes |
| 5 | Bu kasa için yetkili değil | yes (bir yabancının iptali) |
| 6 | Sahip eylemleri bir işlemin kendi en üst düzey mesajları olmalıdır | |
| 7 | Geçersiz kasa politikası (bu derleme aynı metinle kod 1 döndürdü) | code 1 |
| 8 | Geçersiz SLH-DSA imzası | yes (yeniden oynatılan kurtarma imzası) |
| 9 | İkinci faktör imzası gerekli | |
| 10 | Kasa durumu bu eyleme izin vermiyor | yes (dondurulmuşken talep) |
| 11 | Bekleyen öğe bulunamadı | yes |
| 12 | Bekleyen öğe henüz olgunlaşmadı | yes |
| 13 | Bu kasa için çok fazla bekleyen öğe | |
| 14 | Bu sahip için çok fazla kasa | |
| 15 | Denom kasa tarafından kabul edilmiyor | yes |
| 16 | Kasa sınırına ulaşıldı | |
| 17 | Genel kasa sınırına ulaşıldı | |
| 18 | Kasa bakiyesi yetersiz | yes |
| 19 | Günlük sınıra ulaşıldı | |
| 20 | Yeni kasa talepleri duraklatıldı | |
| 21 | Ücret denomu kabul edilmiyor | |
| 22 | Kasa ücretleri gecikmiş; ödenene kadar para yatırma reddedilir (`close` komutunu da durdurur) | yes |
| 23 | Geçersiz kasa parametreleri | |
| 24 | Yönetişim yetkisi gerekli | |
| 25 | Guardian gerekli | |
| 26 | Olay kimliği zaten kullanıldı | |
| 27 | Kasa boş değil ya da bekleyen öğeleri var | yes |
| 28 | Kuantum acil durumu: bir SLH-DSA imzası gerekli | |
| 29 | Geçersiz kasa talebi | |
| 30 | Kasada çok fazla denom var | |
| 31 | Kasa modül hesabına ya da hesabından, kasa modülü dışında transfer | |
| 32 | Adres kasa coinlerini alamaz (modül ya da engelli hesap) | |
| 33 | Yalnızca sahip ya da listelenmiş bir depositor para yatırabilir | yes |
| 34 | Bu rotasyondan en geç aynı anda olgunlaşmış bir sahip çekimi hâlâ beklemede | |
| 35 | Kuantum acil durumu zaten açık | |
| 36 | Guardian'ın başlattığı bir acil durum yakın zamanda sona erdi | |

## 17. Bir watchtower {#watchtower}

Bir watchtower kasalarınızı izler ve bir şey beklediğinde size haber verir; böylece iptal edebilir ya da dondurabilirsiniz. Bu betik yalnızca yukarıdaki REST rotalarını ve Python standart kütüphanesini kullanır. `maturing` beslemesini okur, kendi kasalarınızın öğelerini tutar ve öğe başına iki kez uyarır: ilk göründüğünde ve olgunlaştığında. `alert()` işlevini telefonunuza, sohbetinize ya da postanıza giden bir mesajla değiştirin.

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

Çalıştırın:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

Devnet çalıştırması (5 saniyede bir yoklama, 60 saniyelik gecikmeyle talep edilen 50 QOR'luk bir çekim):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

Testnete karşı, aynı betik kasası olmayan bir adres için sorunsuz çalıştı (uyarı yok, hata yok). Notlar:

- Uyarı, harekete geçmeniz için bir çağrıdır. İptal etmek ya da dondurmak sahip anahtarınızı (ya da saklanmış bir kurtarma imzasını) gerektirir, bu yüzden hızlı imzalamanın bir yolunu hazır tutun.
- Kulenin olgunlaşmış öğeleri de yürütmesini isterseniz, fonlu bir hesaptan `qorechaind tx qvault execute` çağrısı ekleyin. Yürütme herkese açıktır.
- Uzun gecikmeli bir bekleyen öğe uzun bir uyarı süresi verir. En kısa gecikmeniz için yeterince sık yoklayın.

## 18. Testnet ile yerel devnet arasındaki farklar {#live-vs-local}

| | Testnet (canlı) | Yerel devnet |
| --- | --- | --- |
| En düşük gecikme | 3,600 saniye | 60 saniye |
| En düşük sahip rotasyon gecikmesi | 604,800 saniye | 60 saniye |
| Varsayılan gecikme | 172,800 saniye | 120 saniye |
| Digest'lerdeki zincir kimliği | `qorechain-diana` | `qorechain-vault330dev` |
| Bekleyen öğe kimlikleri | Kasalar arasında genel (çalıştırmanın ilk öğesi: 28) | Bunlar da genel (yalnızca ilk kasa olduğu için kasa başına gibi göründüler) |
| Bloklar | Her biri yaklaşık 5 saniye; 3,600 saniyelik bir gecikme için `executable_height`, talepten yaklaşık 704 blok sonraydı | Daha hızlı bloklar |
| Oluşturma ücreti | Yönetişimin belirlediği, QOR ile ödenen bir oluşturma ücreti | Aynı kural |
| Politika hataları | Devnet derlemesinde `invalid vault policy: ...` metniyle kod 1; testnette yeniden denenmedi | Kod 1 |

Mainnette, oluşturma yönetişimle açıldığında aynı parametreler geçerli olur. Kullandığınız ağ için `query qvault params` çıktısını yeniden okuyun; bu tablodaki sayılara güvenmeyin.

## 19. Testnet çalıştırması {#testnet-run}

Bir kasa (kimlik 6, Personal kademesi, sahip bir test hesabı, kurtarma adresi ikinci bir test hesabı), politika: `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, ikinci faktör kapalı. 20 Aralık 2026'da çalıştırıldı. Hash'ler tamdır; yükseklikler blok yükseklikleridir.

| Adım | Yükseklik | Kod | İşlem hash'i |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (öğe 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (öğe 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (öğe 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (yanlış öğe kimliği) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` sıkılaştırma (günlük sınır ekleme): hemen uygulandı | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` gevşetme (onu kaldırma): öğe 31 bekliyor | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` dondurulmuşken | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: hemen | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` yeniden | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` sahip tarafından (öğe 32 bekliyor) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` çok erken | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` sahip tarafından | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (imza dosyası 15,712 bayt) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (unfreeze, 1 saat sonra) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (çekim) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (politika değişikliği, günlük sınır kalktı) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` aynı imzayla | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

Bunun gösterdikleri:

- 28, 29 ve 30 numaralı öğeler her talepten bir saat sonra olgunlaştı (`executable_at` 1797810772, 1797810778, 1797810782). Erken yürütme kod 12 ile reddedilir (`matures at 1797810772 (height 12211642): pending item has not matured`).
- İlk iptal denemelerinden ikisi yanlış öğe kimlikleri (1 ve 2, kimlikler kasa başına yeniden başlıyormuş gibi yazılmıştı) kullandı ve kod 11 ile başarısız oldu. Tabloda başarısız satırların bulunmasının nedeni budur: kimlikler geneldir.
- Kurtarma imzalı iptal ile kurtarma imzalı unfreeze, `recovery_nonce` değerini birer birer ilerletti. Kurtarma süpürmesi nonce 2'yi kullandı ve onu 3'e taşıdı; aynı imza yeniden oynatılınca kod 8 verdi.
- Süpürmeden sonra kasa bakiyesi boştu ve kurtarma adresi süpürülen coinleri tutuyordu; sonra settle ve close bu sırayla çalıştı ve kasa `VAULT_STATUS_CLOSED` olarak sonlandı.
- Sahip rotasyonu testnette çalıştırılmadı (7 günlük bekleme). Devnette kurtarma anahtarıyla başlatma ve sahibin iptali çalıştırıldı.

## 20. Sorun giderme {#troubleshooting}

| Belirti | Neden | Çözüm |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` eksik ya da aralık dışı. İzin listesi boş olsa bile gereklidir | Modülün en düşük gecikmesi ile `delay_seconds` arasında bir değer verin |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | Yeni `delay_seconds` için rotasyon gecikmesi çok kısa | `owner_rotation_delay_seconds` değerini artırın |
| `invalid vault policy: a second factor mode needs a second factor key` | Mod açık, `second_factor_pubkey` eksik | Anahtarı ekleyin ya da `SECOND_FACTOR_OFF` yapın |
| `execute` üzerinde kod 12 | Olgunlaşmadı. Hem `executable_at` hem `executable_height` geçmelidir | Bekleyin; ikisini de `query qvault pending` çıktısından okuyun |
| Kod 10 | Kasa dondurulmuş | Çözün (kurtarma imzasıyla ya da sahip olarak gecikmeyi bekleyerek) |
| `recover` ya da `cancel` üzerinde kod 8 | İmza başka bir nonce, eylem, kasa ya da zincir için yapılmıştı ya da zaten kullanıldı | Yeni bir digest alın, yeniden imzalayın |
| `cancel` ya da `execute` üzerinde kod 11 | Öğe zaten yürütüldü ya da iptal edildi | `query qvault pending` çıktısını okuyun |
| `deposit` ya da `close` üzerinde kod 22 | Kasanın ücret borcu var | `settle-fees 1 --pay-owed` |
| `close` üzerinde kod 27 | Kasa hâlâ coin tutuyor ya da bekleyen öğeleri var | Çekin ya da kurtarın, bekleyen öğeleri bekleyin, sonra kapatın |
| Kod 33 | Depositor'a izin yok | Sahibi kullanın ya da sahibin depositor'ı eklemesini sağlayın (bir gevşetme, gecikmeyi bekler) |
| Kod 5 | İmzalayan sahip değil ve kurtarma imzası göndermedi | Sahip hesabından gönderin ya da `--recovery-sig` ekleyin |
| Kod 6 | Kasa eylemi authz, bir sözleşme ya da bir cross-VM çağrısına sarılmış | En üst düzey mesaj olarak gönderin |
| Bir `query qvault` komutunda `unknown flag: --chain-id` | Sorgular `--node` alır | `--chain-id` bayrağını kaldırın |
| İşlem herhangi bir kasa denetiminden önce reddedildi | Kayıtlı kuantum sonrası anahtar yok ya da hibrit imza yok | Bkz. [Key Registration](/developer-guide/key-registration) ve [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Fon yetersizliğinden oluşturma reddedildi | Oluşturma ücreti imzalayandan QOR ile ödenir | Hesabı fonlayın; güncel ücret için `params` okuyun |
| REST digest yanıtı `ParseInt` hatası veriyor | Rota ad değil, eylem numarası ister | `action=4` kullanın, [tabloya](#rest) bakın |

Ayrıca bkz.: [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
