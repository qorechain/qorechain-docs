---
slug: /developer-guide/node-operators-v330
title: "v3.3.0'da düğüm işletmek"
sidebar_label: Düğüm Operatörleri v3.3.0
sidebar_position: 10
---

# v3.3.0'da düğüm işletmek

**v3.3.0** sürümü, bir düğüm operatörünün yaptığı şeyi beş yerde değiştirir: yükseltmenin kendisi (yeni bir ikili ve yeni bir `lib/` klasörü), kuantum sonrası konsensüs için ikinci bir doğrulayıcı anahtar dosyası, hibrit bir kuantum sonrası p2p el sıkışması, durum eşitleme (state sync) için kuantum sonrası bir güven kökü ve çok büyük `tx_search` ve `block_search` yanıtlarına bir sınır. Bu sayfa adımları sırayla ve kaçınılacak hataları listeler.

**Nerede çalışır.** Test ağı `qorechain-diana` v3.3.0'ı 8 Aralık 2026'dan beri çalıştırır (yükseklik 11.529.500). Ana ağ `qorechain-vladi` üzerinde v3.3.0, **4.881.500** yüksekliğinde uygulandı (Sal 22 Aralık 2026, 09:50 UTC, yönetişim önerisi 22; v3.2.10 orada 9 Aralık'tan itibaren 4.653.500 yüksekliğinde çalıştı, öneri 21). Bakiye, adres, birim (`uqor`, 6 ondalık) veya zincir kimliği değişmez ve hiçbir şey taşınmaz. Tüm sürüm için bkz. [v3.3.0'a yükseltme](/developer-guide/upgrade-v330). Önceki düğüm kontrol listesi için bkz. [Düğüm Operatörleri v3.2.8](/developer-guide/node-operators-v328).

## Adımlara genel bakış {#steps}

| Ne zaman | Kim | Adım |
| --- | --- | --- |
| Yükseklikten önce | her düğüm | Önceki sürümde kalın (ana ağda v3.2.10). v3.3.0 paketini indirin, sha256 değerini kontrol edin, bir hazırlık klasörüne açın, orada `check-libs` çalıştırın. |
| Yükseklikten önce | doğrulayıcılar | `config/priv_validator_key.json` dosyasını ve oluştuktan sonra `config/priv_validator_pq_key.json` dosyasını yedekleyin. |
| Yükseklikten önce | borsalar, Docker, yeni düğümler | State sync ayarına karar verin (`trust_pq_hash` veya `allow_classical_only`), bkz. [state sync](#state-sync). |
| Yükseklikte | her düğüm | Düğüm `UPGRADE "v3.3.0" NEEDED` ile durur. `qorechaind` dosyasını ve tüm `lib/` klasörünü değiştirin, yeniden başlatın. |
| Yükseklikte | cosmovisor kullanıcıları | İkiliyi ve `lib/` klasörünü yükseklikten önce `v3.3.0` yükseltme klasörüne koyun; geçiş otomatiktir. |
| Sonra, aynı gün | her düğüm | `qorechaind check-libs` `NATIVE_LIBS_OK` yazar; düğüm blok üretir veya izler; `config.toml` dosyasına `allow_classical_peers` ekleyin. |
| Sonra | doğrulayıcılar | `tx pqc register-consensus-key --from <operator>`, sonra `missing` boşalana kadar `query pqc consensus-status` izleyin. |
| Sonra, filo v3.3.0'a geçince | doğrulayıcılar, sonra sentry'ler | `allow_classical_peers = false` değerini [hibrit p2p](#hybrid-p2p) bölümündeki sırayla ayarlayın. |
| Her zaman | gezginler, borsalar, indeksleyiciler | `tx_search` sorgusunu bir yükseklik aralığıyla yapın, bkz. [RPC araması](#rpc-search). |

## 1. İkiliyi yükseltin {#upgrade}

**Durdurmaya kadar önceki sürümde kalın.** Sürüm, koordine bir yönetişim yükseltmesidir. Yükseltme, plan yüksekliğinde orada çalışan ikili tarafından uygulanır, bu yüzden bir düğüm o ana kadar eski sürümünü çalışır tutar. Ana ağda, 4.881.500 yüksekliğinde hâlâ v3.2.10'da olan bir düğüm `UPGRADE "v3.3.0" NEEDED` mesajıyla durdu. Bu amaçlanan davranıştır. Geçiş sırasında blok üretilmeyen kısa bir duraklama olur ve RPC, REST, EVM ve SVM uç noktaları takılır veya hata yanıtı verir. Düğümünüzden okuyan servisler bunu atlatabilmelidir.

### İndirin ve kontrol edin {#download}

| Paket | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

[`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) manifesti amd64 paketini ve sha256 değerini (`binary.url`, `binary.sha256`), yükseltme yüksekliğini (`upgradeHeight`) ve `minCompatible` değerini belirtir. 22 Aralık 2026'da okundu: manifestin `version` değeri `3.3.0`, `upgradeType` değeri `height`, `upgradeHeight` değeri 4.881.500 ve `minCompatible` değeri `3.2.10`'dur, paket ise 109.615.585 bayttır. Manifest yalnızca amd64 paketini listeler; yukarıdaki arm64 sha256 değeri sürümle birlikte yayımlanandır.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

Paket `qorechaind` dosyasını ve `libqorepqc`, `libqoresvm` ve `libwasmvmqore_v1` paylaşımlı kütüphanelerini içeren bir `lib/` klasörünü barındırır (klasör sonraki sürümlerde dosya kazanabilir). Hazırlanan kopyayı düğümün kullanıcısı olarak, yükseklikten önce, çalışan düğüme dokunmadan kontrol edin (yolu arşivin açıldığı yere göre ayarlayın):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### Elle değiştirin {#manual}

Durdurmadan sonra ikiliyi **ve tüm `lib/` klasörünü** değiştirin, sonra yeniden başlatın. Düğümün verisi kalır.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

Yollar bir örnektir: kendi kurulumunuzun konumlarını ve zaten kullandığınız aynı kütüphane yolu ayarını (`LD_LIBRARY_PATH` veya bir `ld.so.conf.d` girdisi) kullanın.

### Cosmovisor düzeni {#cosmovisor}

Cosmovisor ile, yükseklikten önce planın adını taşıyan yükseltme klasörünü oluşturun ve ikiliyi ve kütüphane klasörünü, paketteki gibi yan yana içine koyun:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

`lib/` klasörünün cosmovisor'un başlattığı süreç tarafından bulunduğundan emin olun (mevcut sürümle aynı kütüphane yolu ayarı, yükseltmenin `lib/` klasörünü göstermeli). Yükseklikten önce o klasörden bir kez `check-libs` çalıştırın.

### Yeniden başlatmadan sonra {#after-restart}

1. `qorechaind check-libs` `NATIVE_LIBS_OK` yazar.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` yüksekliği döndürür (`0` henüz uygulanmadığı anlamına gelir).
3. RPC üzerindeki `GET /status` yüksekliğin arttığını gösterir.

## 2. Doğrulayıcılar: kuantum sonrası anahtar dosyası {#validator-key}

v3.3.0'dan itibaren bir doğrulayıcının klasik anahtar dosyasının yanında ikinci bir anahtar dosyası vardır: `config/priv_validator_pq_key.json` (ML-DSA-65). Kuantum sonrası konsensüs etkinleşince her blok oyunun kuantum sonrası yarısını imzalar.

- **Onu `priv_validator_key.json` gibi yedekleyin**, aynı yerlere, var olur olmaz. Etkinleşmeden sonra bir doğrulayıcı onsuz imza atamaz.
- Klasik anahtarı olan ama **kuantum sonrası anahtar dosyası olmayan** bir düğüm **başlamayı reddeder.** Yedeği geri yükleyin.
- Yalnızca yedek yoksa: düğümü **bir kez, elle,** `--pqc-generate-new-key` ile başlatın, sonra yeni anahtarı kaydedin (sonraki bölüm). Bu bayrağı asla bir servis birimine veya ortam dosyasına koymayın: tek seferlik bir eylemdir ve her başlangıçta yeni anahtar üreten bir düğüm, zincirin tanımadığı bir anahtarla imza atar.
- Düğümün reddettiği bir anahtar asla silinmez: `config/priv_validator_pq_key.refused-*.json` dosyasına taşınır ve mesaj size onu geri koyan `mv` komutunu söyler.
- Dosyayı kendiniz de oluşturabilirsiniz: `qorechaind tx pqc gen-consensus-key` (var olan bir dosyanın üzerine yazmayı reddeder).
- tcp üzerinden uzak bir imzalayıcı, düğümde `priv_validator_signer_id` ve `qore-pq-signer` üzerinde `--node-id` gerektirir; unix soketi tercih edilir. Uzak imzalayıcı düğümle, aynı sürüm olarak gelir.

## 3. Kuantum sonrası konsensüs {#pq-consensus}

Etkinleşmeden itibaren her blok iki kez imzalanır: doğrulayıcının klasik anahtarıyla (ortakların, hafif istemcilerin ve IBC'nin gördüğü, değişmeyen commit) ve ML-DSA-65 anahtarıyla (blokta `pq_last_commit` olarak taşınan ikinci bir commit).

### Konsensüs anahtarını kaydedin {#register-consensus-key}

Bunları yükseltmeden sonra doğrulayıcı makinesinde çalıştırın. Operatör hesabı ücreti ödeyebilmelidir.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

Operatör anahtarı başka bir makinedeyse, işlemi doğrulayıcı makinesinde oluşturun ve anahtarın olduğu yerde imzalayın:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

İki anahtar da zinciri, operatör hesabını ve tam anahtarı bağlayan bir kanıt imzalar, böylece bir kayıt başkası tarafından kopyalanamaz. Bir kayıt, iki kanıt kontrolü için 100.000 gaza mal olur. Yeni bir doğrulayıcı anahtarını `create-validator` komutundan **önce** kaydeder. `--pqc-key`, operatör hesabının kendi kuantum sonrası anahtarını adlandırır (`tx pqc gen-key` ile yapılır); doğrulayıcının konsensüs anahtarı değildir. Tüm bayraklar için `qorechaind tx pqc cosign --help` çalıştırın.

### Durumu izleyin {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

Aynı veri REST üzerinden: `GET /qorechain/pqc/v1/consensus_status` ve `GET /qorechain/pqc/v1/consensus_key/<cons-address>` (20 baytlık hex veya valcons adresi). Durum; parametreleri (`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), durumu (`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power` ve anahtarı olmayan stake edilmiş doğrulayıcıların `missing` listesini gösterir. Etkinleşme için `covered_power` değerinin `bonded_power` değerine eşit olması gerekir.

Canlı örnek, test ağı, 20 Aralık 2026'da okundu:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

O gün test ağının 12.210.257 yüksekliğindeki bloğu, klasik `last_commit` içindeki 4 imzanın yanında 4 imzalı bir `pq_last_commit` taşıyordu (RPC üzerinde `GET /block`) ve `GET /pq_commit?height=<h>` `required: true`, `pq_enable_height` 11.572.700 ve boş bir `missing_pq_signatures` döndürdü. `key_change_min_blocks` orada `0` okunur, bu 17.280 blokluk varsayılan anlamına gelir.

### Etkinleşme kuralı {#activation-rule}

- Etkinleşme en erken **yükseltme planı yüksekliğinden 43.200 blok sonra** (yaklaşık 2,4 gün) gelir ve **yalnızca stake edilmiş gücün %100'ü anahtar kaydettiğinde.** O zamana kadar zincir eskisi gibi çalışır ve motor eksik doğrulayıcıları günlüğe yazar.
- Reddedilen bir etkinleşme beklemede kalır ve anahtar kümesinin doğrulayıcıları kapsadığı ilk blokta tamamlanır. Yönetişim `activation_height` değerini kaydırabilir.
- **Etkinleşmeden sonra** anahtarı olmayan stake edilmiş bir doğrulayıcı bir bloğun sonunda hapse atılır (olay nedeni `in_set`) ve bir doğrulayıcı oluşturmak veya hapisten çıkarmak bir anahtar gerektirir. Zincir yalnızca gücün üçte birinden fazlasına sahip doğrulayıcılar aynı anda imza atamazsa durur.
- **Anahtar değiştirmek:** stake edilmiş bir doğrulayıcı kuantum sonrası anahtarını `key_change_min_blocks` başına en fazla bir kez değiştirebilir (17.280 blok, yaklaşık bir gün; yönetişim bunu düşürebilir). **Değiştirilmiş bir anahtar bir daha asla kaydedilemez.** Bir rotasyon her zaman yeni bir anahtara gider ve değiştirilen anahtarın eski bir yedeği sonradan işe yaramaz. Sonraki anahtarı `gen-consensus-key --next` ile oluşturun ve `register-consensus-key --next` ile kaydedin; düğüm kayıttan iki blok sonra kendiliğinden geçer.
- Etkinleşmeden sonra hafif istemci saldırısı kanıtı reddedilir, bu yüzden bir hafif istemci saldırısı artık zincir üzerinde bildirilemez. Çift imza yine çift oy kanıtıyla cezalandırılır ve iki oy da kuantum sonrası doğrulanır.

Ana ağ notu: kuantum sonrası konsensüs etkindir. Etkinleşme yüksekliği 4,924,700'dür ve [4,924,701 numaralı blok](https://rpc.qore.host/block?height=4924701) (24 Aralık 2026, 19:38:13 UTC) `pq_last_commit` taşıyan ilk bloktur. 4,924,700 bloğundan beri her doğrulayıcı oyu geçerli bir Ed25519 ve geçerli bir ML-DSA-65 imzası taşımalıdır, yalnızca klasik oylar reddedilir ve bir blok, oy gücünün üçte ikisinden fazlasından kuantum sonrası imzalara ihtiyaç duyar. İlk 216 blokta 8 doğrulayıcının tümü her bloğu iki anahtarla da imzaladı. Güncel durumu [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status) adresinden okuyun. Test ağı notu: test ağında da etkindir (yukarıdaki duruma bakın).

## 4. Hibrit p2p {#hybrid-p2p}

İki v3.3.0 düğümü şifreli bağlantısını hibrit bir değişimle (X25519 artı ML-KEM-768) açar. Bir v3.3.0 düğümü ile eski bir düğüm, `allow_classical_peers` true olduğu sürece klasik el sıkışmayla bağlanır, böylece erken veya geç başlayan bir düğüm dışarıda kalmaz ve bir düğüm, plan yüksekliğine kadar v3.2.10 ile eski bir anlık görüntüden blok eşitleyebilir.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- **Önceki bir sürümün yazdığı bir `config.toml` dosyasında `allow_classical_peers` satırı yoktur.** O zaman varsayılan (true) geçerlidir. Kontrol etmek için satırı `[p2p]` altına ekleyin.
- `pq_peer_pins`, `node_id:fingerprint` çiftlerini listeler. Sabitlenmiş bir eş her zaman hibrittir ve kuantum sonrası düğüm anahtarıyla doğrulanır. Her düğüm parmak izini başlangıçta günlüğe yazar ve `config/node_pq_key.json` içinde tutar. Her doğrulayıcıyı sentry'lerine, her sentry'yi doğrulayıcısına ve diğer sentry'lere sabitleyin ve doğrulayıcılarda `pex = false` tutun.
- Sürüm düşürme koruması: sıyrılmış bir hibrit teklif reddedilir (`post-quantum handshake downgrade detected`). Bu, klasik bir saldırgana karşı geçerlidir. Klasik değişimi kırabilen bir saldırgana karşı yalnızca `pq_peer_pins` veya `allow_classical_peers = false` korur. `true` bırakılan genel RPC ve arşiv düğümleri bir sürüm düşürmeye açık kalır.
- Ayar süreç geneldir. `false` ile hibrit değişimi olmayan üçüncü taraf bir tcp uzak imzalayıcı da reddedilir; tcp üzerinden `qore-pq-signer` yalnızca hibrittir.

### Güvenli sıra {#p2p-order}

1. Her düğümü yükseltin ve filonun v3.3.0'a oturmasını bekleyin.
2. Klasik eşler için Prometheus göstergesini (adı `p2p_classical_peers` ile biter) ve `Peer connected with the classical handshake` günlük satırını izleyin.
3. **Önce doğrulayıcılar, ve yalnızca** o gösterge doğrulayıcıda **0** olduğunda **ve** sentry'lerinin hepsi v3.3.0 çalıştırdığında. `pex = false` olan ve sentry'leri hâlâ klasik olan bir doğrulayıcı eşsiz kalır, blokları kaçırır ve çalışmama süresi nedeniyle hapse atılabilir.
4. Doğrulayıcıda `allow_classical_peers = false` ayarlayın ve yeniden başlatın.
5. **Sentry'ler en son,** arkalarındaki doğrulayıcılar tamamlandıktan sonra.
6. Genel RPC ve arşiv düğümleri `true` kalabilir, böylece geç gelen düğümler plan yüksekliğine kadar yine eşitlenebilir.

**Geri alma:** `true` yapın ve yeniden başlatın.

## 5. State sync {#state-sync}

State sync ile katılan yeni bir düğüm kuantum sonrası bir güven köküne ihtiyaç duyar, çünkü tek başına klasik hafif istemci kuantum sonrası bir commit'i kontrol edemez. `config.toml` içinde:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- **`trust_pq_hash`:** `GET /pq_commit?height=<trust_height>` yanıtındaki `keys.binding` değerinin ikinci yarısı (64 hex karakter), `trust_hash` gibi güvendiğiniz iki düğümden okunur. Etkinleşme yüksekliğinde veya sonrasında bir `trust_height` kullanın (ana ağ 4,924,700, test ağı 11,572,700).
- **`allow_classical_only = true`:** yalnızca ağ kuantum sonrası konsensüsü hiç planlamamışken. Bunun açık olduğu bir zincirin anlık görüntüsü bu ayarla reddedilir.
- İki ayar da yoksa, state sync etkin bir düğüm başlamaz. İkisini birden ayarlamak elle düzenlenmiş bir dosyada reddedilir.
- Docker: `docker-compose.node.yml`, `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY` ve `TRUST_PERIOD` (varsayılan `168h0m0s`) değerlerini `join-network.sh` betiğine geçirir. `TRUST_PQ_HASH` ve `ALLOW_CLASSICAL_ONLY` birlikte ayarlıysa kuantum sonrası kök kazanır. Bkz. [borsa kılavuzu](/developer-guide/exchange-integration#v330-node-settings).

## 6. RPC arama sınırları {#rpc-search}

`tx_search` ve `block_search`, `max_search_matches` değerinden fazla işlem veya blokla eşleşen bir sorguyu, herhangi birini okumadan önce reddeder. Varsayılan **100.000**'dir (`config.toml`, `[rpc]`; önceki bir sürümün yazdığı bir `config.toml` de bu varsayılanı korur). `0` sınırı kaldırır. Test ağındaki ret, 20 Aralık 2026'da okundu:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

Bunun yerine yükseklik aralığıyla sorgulayın. 100.000 sonuçla eşleşen aralıksız bir sorgudan yaklaşık 15 kat ucuzdur:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

Sorgu metni `tx.height >= A AND tx.height <= B` biçimindedir, isteğe bağlı olarak `AND message.sender='<address>'` veya başka bir olay filtresiyle. 100.000'den az işlemle eşleşen bir hesap geçmişi sorgusu (bir sıcak cüzdan) aralıksız çalışmaya devam eder. `block_search` için `block.height >= A AND block.height <= B` kullanın; dar bir aralık test ağında blok döndürdü. `block.height>1` gibi geniş bir `block_search`, genel test ağı düğümünde 60 saniye içinde yanıt vermedi; geniş `block_search` sorgularına güvenmeyin.

Diğer düğüm ayarları:

| Ayar | Nerede | Varsayılan | Anlamı |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | Bunun üzerindeki eşleşmeler reddedilir. 0 kaldırır. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | Diğer aramalar bir yuva için bekler. 0 kaldırır. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | Aynı anda REST/gRPC işlem aramalarının sayısı; diğerleri `tx-search-wait-timeout` süresine (varsayılan 5 sn) kadar bekler, sonra `ResourceExhausted` alır ve yeniden deneyebilir. 0 veya altı bir değer varsayılan anlamına gelir. |

SDK'ların yayımlanmış arama yardımcıları, bir yükseklik aralığını olay sorgusunda iki ek koşul olarak kabul eder: `tx.height>=A` ve `tx.height<=B`.

## Sık görülen hatalar (SSS) {#faq}

**Düğüm, eksik bir kütüphane veya yanlış kütüphane sürümü hakkında bir mesajla döngüde yeniden başlıyor.** `qorechaind` dosyasını değiştirdiniz ama eski `lib/` klasörünü bıraktınız. İkisini de değiştirin: tek tek dosyaları değil, tüm klasörü, sonra `qorechaind check-libs` çalıştırın. `NATIVE_LIBS_OK` yazmalıdır.

**Doğrulayıcı başlamayı reddediyor ve `priv_validator_pq_key.json` hakkında konuşuyor.** Düğümde klasik anahtar var ama kuantum sonrası anahtar dosyası yok. `config/priv_validator_pq_key.json` dosyasını yedeğinizden geri yükleyin. Yalnızca yedeğiniz yoksa, `--pqc-generate-new-key` ile elle bir kez başlatın ve sonra `register-consensus-key` çalıştırın. Anahtar kaydedilip etkinleşene kadar doğrulayıcı kuantum sonrası oylar imzalayamaz.

**Yeni bir anahtar kaydettim ve şimdi eskisi reddediliyor.** Değiştirilmiş bir anahtar bir daha asla kaydedilemez ve bir anahtarı `key_change_min_blocks` başına yalnızca bir kez değiştirebilirsiniz. Eski bir anahtarın değil, şu anda kayıtlı olan anahtarın yedeğini saklayın.

**Yükseltme yükseklikte takılmış gibi görünüyor.** Bu durdurmadır. Bir v3.2.10 düğümü, siz ikiliyi ve `lib/` klasörünü değiştirene kadar `UPGRADE "v3.3.0" NEEDED` ile durur. Yükseklikten sonra v3.2.10'da kalan bir düğüm zincirde değildir.

**`allow_classical_peers = false` ayarladıktan sonra doğrulayıcım tüm eşlerini kaybetti.** Bir sentry hâlâ v3.2.10'daydı veya klasik eşlerdeydi ve doğrulayıcının (`pex = false` ile) başka yolu yoktu. Değeri `true` yapın, yeniden başlatın, sentry'leri yükseltin, klasik eş göstergesini kontrol edin, sonra yeniden deneyin. Sıra: sentry'leri v3.3.0 çalıştırıyorsa önce doğrulayıcılar, sonra sentry'ler.

**Ayarı yaptım ama hiçbir şey değişmedi.** Eski bir `config.toml` dosyasında `allow_classical_peers` satırı yoktur. Onu `[p2p]` altına ekleyin.

**Yeni düğüm state sync açıkken başlamayı reddediyor.** Ne `trust_pq_hash` ne de `allow_classical_only = true` ayarlı. Bkz. [state sync](#state-sync).

**`tx_search` "more than 100000 transactions" döndürüyor.** Sorguya `tx.height >= A AND tx.height <= B` ekleyin veya kendi işlettiğiniz bir düğümde `max_search_matches` değerini yükseltin.

**Doğrulayıcı etkinleşmeden sonra hapse atıldı.** Kayıtlı konsensüs anahtarı olmayan stake edilmiş bir doğrulayıcı, kuantum sonrası konsensüs etkinleşince hapse atılır. Anahtarı kaydedin, sonra hapisten çıkarın (`tx slashing unjail`; hapisten çıkarma da bir anahtar gerektirir).

## Sınırlar {#limits}

- Kuantum sonrası konsensüs doğrulayıcı blok imzalarını kapsar. Hafif istemcilerin ve IBC'nin gördüğü klasik commit değişmemiştir ve bu, IBC'yi, köprüleri, röleleri veya ortakların bağlantılarını kuantum sonrası yapmaz.
- Hibrit p2p, bağlantıya yönelik kaydet-sonra-çöz saldırısına karşı korur. Sabitlenmemiş bir eşi düğüm kimliğinin ötesinde doğrulamaz.
- Bu sayfa, v3.3.0'a yerleşik ama ana ağda yönetişimle adım adım açılan özellikleri (Solana uyumlu hat, QCB köprüsü, Quantum Vault, QORel ile IBC, USDT ile gaz ve ek EVM precompile'ları) kapsamaz. Bunlar şu anda test ağında canlıdır. Yukarıdaki adımlarda hiçbir şeyi değiştirmezler.
- Bu sayfa için test edilmedi: arm64 paketi (sağlama toplamı sürümden alındı, dosyanın kendisi indirilmedi), bir cosmovisor yükseltmesi, çalışan bir doğrulayıcıya karşı `register-consensus-key` ve konsensüs anahtarı işlemlerinin gönderilmesi (bunları doğrulayıcılar gönderir; komut yardımı v3.3.0 sürüm derlemesinde kontrol edildi).
