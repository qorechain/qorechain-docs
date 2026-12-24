---
slug: /appendix/chain-parameters
title: Zincir Parametreleri
sidebar_label: Zincir Parametreleri
sidebar_position: 2
---

# Zincir Parametreleri

QoreChain ağlarının modül parametrelerinin, modüle göre gruplanmış birleştirilmiş referansı. Parametreler, modülün bir params sorgusu olduğu yerlerde `qorechaind query <module> params` ile sorgulanabilir (`pqc`, `amm`, `crossvm`, `lightnode`, `multilayer`, `reputation`, `rlconsensus`; `ai`, `qca`, `rdk`, `bridge`, `abstractaccount` ve `gasabstraction` `config` kullanır), REST üzerinden ise yalnızca [REST / gRPC başvurusunda](/api-reference/rest-grpc-endpoints) listelenen rotalar için sorgulanabilir. `x/inflation` parametreleri de v3.2.3'ten beri ana ağda REST üzerinden sunulur (`/qorechain/inflation/v1/params`). 11 Aralık 2026'da `ai` ve `fairblock` yapılandırmaları ile `xqore` parametreleri her iki ağda REST üzerinden yanıt verdi; `qca` yapılandırması REST üzerinden sunulmaz (501). v3.2.6'dan beri (ana ağ, 4 Kasım 2026) `pqc`, `rlconsensus` ve `reputation` parametreleri her iki ağda REST üzerinden sunulur; `crossvm` ve `rdk` parametreleri ise v3.2.5'ten beri her iki ağda sunulur.

:::note
Gösterilen değerler 23 Ekim 2026 tarihinde ana ağ **`qorechain-vladi`**'den (EVM zincir kimliği **9801**, artık **v3.3.0** sürümünü çalıştırır; bu sürüm 22 numaralı yönetişim önerisiyle 22 Aralık 2026'da 4.881.500 yüksekliğinde uygulandı; v3.2.10, 21 numaralı hızlandırılmış yönetişim önerisiyle 9 Aralık 2026'da 4.653.500 yüksekliğinde uygulanmıştı; v3.2.9, yönetişim önerisi 18 ile 26 Kasım 2026'da 4.420.000 yüksekliğinde uygulanmıştı; v3.2.8, yönetişim önerisi 17 ile 18 Kasım 2026'da 4.273.000 yüksekliğinde uygulanmıştı; v3.2.7, yönetişim önerisi 16 ile 12 Kasım 2026'da 4.164.600 yüksekliğinde uygulanmıştı; v3.2.6, 4 Kasım 2026'da 4.020.000 yüksekliğinde, v3.2.5 ise 29 Ekim 2026'da 3.906.833 yüksekliğinde uygulanmıştı) canlı olarak okunmuştur (bir yönetişim önerisinin değiştirdikleri dışında genesis değerleridir; değişenler ayrıca belirtilmiştir), çekirdek modül satırları 27 Ekim 2026'da, v3.2.5'e bağlı satırlar 30 Ekim 2026'da yeniden okunmuş ve `pqc`, `reputation` ile `rlconsensus` parametre tabloları 4 Kasım 2026'da v3.2.6 üzerinde ana ağ REST yanıtlarıyla karşılaştırılmıştır (hiçbir değer farklı değildi; bu okumalar v3.2.7, v3.2.8 ve v3.2.9'dan öncedir, daha sonraki bir tarih taşıyan satırlar hariç, ve her satırdaki tarih o satırın en son okunduğu zamandır). Test ağı **`qorechain-diana`** (EVM zincir kimliği **9800**) **v3.3.0** sürümünü çalıştırır (8 Aralık 2026'da 11.529.500 yüksekliğinde uygulandı; 24 Kasım'dan itibaren v3.2.10'u, 20 Kasım'dan itibaren v3.2.9'u, 12 Kasım'dan itibaren v3.2.8'i, 6 Kasım'dan itibaren v3.2.7'yi ve 27 Ekim 2026'dan itibaren v3.2.6'yı çalıştırmıştı; aşağıdaki değerler, bir satır daha sonraki bir tarih belirtmedikçe önceki sürümlerde okunmuştur). Değerleri, belirtilen durumlar dışında ana ağınkilerle aynıdır; kalan farklar [Test ağı ile ana ağ arasındaki farklar](#testnet-differences) bölümünde toplanmıştır. Blok cinsinden verilen süreler, ölçülen ana ağ blok süresi olan yaklaşık 4,8 saniyeye göre çevrilmiştir (test ağı yaklaşık her 1,5 saniyede bir blok üretir; ikisi de 11 Aralık 2026'da ölçüldü).
:::

---

## PQC Modülü (`x/pqc`)

| Parametre                  | Değer                      | Açıklama                                                                 |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | Kuantum sonrası imzalar birincil şemadır                                 |
| `allow_classical_fallback` | `false`                    | Yalnızca klasik geri dönüş kapalıdır; Cosmos hattındaki işlemler hibrit olmalıdır |
| `min_security_level`       | `5`                        | Kayıtlı bir algoritma için minimum NIST güvenlik seviyesi                |
| `default_migration_blocks` | `1,000,000`                | Yönetişimle başlatılan bir algoritma geçişinin varsayılan uzunluğu (≈4,8 sn bloklarda yaklaşık 56 gün) |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2` (required)             | Uygulama modu: 0=devre dışı, 1=isteğe bağlı, 2=zorunlu                   |

Algoritma kayıt defteri (id 1 `dilithium5`, id 2 `mlkem1024`) bir parametre değil, zincir durumudur. Anahtarlar `MsgRegisterPQCKey` veya `MsgRegisterPQCKeyV2` ile açıkça kaydedilir; otomatik kayıt yoktur. v3.2.3'ten beri zincir zayıf, dejenere ve daha önce kullanılmış açık anahtarları reddeder ve `MsgRegisterPQCKeyV2`, zincirin mevcut olduğunda doğruladığı bir sahiplik kanıtı kabul eder (`tx pqc register-key-v2 ... --pqc-key <name>`). Bu kanıt v3.3.0'a kadar isteğe bağlıydı. v3.3.0'dan itibaren (test ağında 8 Aralık 2026'dan beri, ana ağda 4.881.500 yüksekliğinden itibaren) her iki ağda da her yeni kayıt için zorunludur: onsuz yapılan bir kayıt bloğa girmeden reddedilir (ücret yok), bloğa ulaşan geçersiz bir kanıt `pqc` kodu 231 ile reddedilir ve ücret alınır, eski `MsgRegisterPQCKey` ise reddedilir. Daha önce kaydedilmiş anahtarlar çalışmaya devam eder ve sonradan `tx pqc prove-key` ile kanıtlanabilir.

### EVM yetkilendirme penceresi sınırları {#evm-window-limits}

Bir [EVM yetkilendirme penceresinin](/getting-started/first-transaction#evm-window) sınırları modül parametresi değil, protokol sabitleridir:

| Sınır | Değer |
| ----- | ----- |
| Maksimum `blocks` | 17,280 (≈4,8 sn bloklarda yaklaşık 23 saat) |
| Maksimum `max_txs` | 1,000 |
| `max_value` | 0'dan büyük (uqor; aktarılan değer artı her işlemin maksimum ücreti) |
| Maksimum `allowed_targets` | 16 alıcı adresi (isteğe bağlı kapsam, v3.2.3) |

Bir pencere, v3.2.3'ten itibaren `native_only` ile (yalnızca düz yerel QOR transferleri) de daraltılabilir. `allowed_targets`, hangi kontratlara ve token'lara dokunulabileceğini sınırlar, ne kadar olduğunu değil: listelenen bir token, `approve` dahil her miktarı kabul eder. Pencereler yalnızca klasik imzalı EVM şeridi işlemlerini sınırlar; hibrit imzalı Cosmos mesajları (VM'ler arası çağrılar, authz) bunların dışındadır.

---

## AI Modülü (`x/ai`)

Modülün yapılandırması (`qorechaind query ai config`):

| Parametre           | Değer                  | Açıklama                                                                    |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | Ante handler'ın bir işlemi işaretlediği anomali puanı eşiği                 |
| `routing_strategy`  | `reputation_weighted`  | Yönlendirme stratejisi                                                      |
| `risk_threshold`    | `0.8`                  | Risk puanı eşiği                                                            |
| `max_tx_per_minute` | `600`                  | Cosmos hattında 30 blokluk bir pencere boyunca sayılan, gönderen başına işlem sınırı (≈4,8 sn bloklarda yaklaşık 144 sn; ad tarihsel kalıntıdır). v3.2.0'dan beri uygulanır; varsayılan değer 10'dur |
| `max_evm_tx_per_minute` | ayarsız (`0`) | EVM şeridi için ayrı, gönderen başına sınır; `0`, `max_tx_per_minute` değerinin geçerli olduğu anlamına gelir. Sayaç iki şerit arasında paylaşılır |
| `anomaly_action` | ayarsız (flag) | `flag` puanlar, kaydeder ve bir olay yayar, ancak reddetmez; `reject` ayrıca `anomaly_threshold` üzerinde puan alan bir işlemi de reddeder |

[AI Motoru](/architecture/ai-engine) sayfasında açıklanan dolandırıcılık puanlama ağırlıkları ve şiddet eşikleri modül parametresi değil, dedektör sabitleridir.

---

## İtibar Modülü (`x/reputation`)

| Parametre   | Değer  | Açıklama                                             |
| ----------- | ------ | ---------------------------------------------------- |
| `alpha`     | `0.30` | İtibar formülünde çalışma süresi puanı (S\_i) ağırlığı |
| `beta`      | `0.35` | Katılım puanı (P\_i) ağırlığı                        |
| `gamma`     | `0.20` | Topluluk puanı (C\_i) ağırlığı                       |
| `delta`     | `0.15` | Kıdem puanı (T\_i) ağırlığı                          |
| `lambda`    | `1000` | Geçmiş puanlar için zaman azalması ölçeği            |
| `min_score` | `0.10` | Bir itibar puanı için taban değer                    |

İtibar formülü: `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i`, geçmiş puanlara zaman azalması uygulanır.

---

## QCA Modülü (`x/qca`)

:::note Uygulandı, henüz etkin değil
Triple-Pool CPoS mantığı `x/qca` içinde uygulanmıştır ve bu parametreler zincir üzerindedir, ancak **henüz blok üretimine, ödüllere, slashing'e veya yönetişim sayımına bağlanmamıştır**. Yürürlükteki slashing standart `x/slashing` modülüdür ([Stake, slashing, yönetişim, ücretler ve EVM](#core-modules) bölümüne bakın). Bkz. [Konsensüs Mekanizması](/architecture/consensus-mechanism).
:::

Yapılandırma (`qorechaind query qca config`):

| Parametre                       | Değer               | Açıklama                                              |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | İtibar ağırlıklandırması için genesis ayarı           |
| `min_reputation_score`          | `0.1`               | Minimum itibar puanı                                  |
| `pool_classification_interval`  | `1000` blocks       | Havuz sınıflandırmaları arasındaki blok sayısı        |
| `pool_weight_rpos`              | `0.40`              | RPoS havuzunun öneri ağırlığı                         |
| `pool_weight_dpos`              | `0.35`              | DPoS havuzunun öneri ağırlığı                         |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | DPoS havuzu için minimum delegasyon (10.000 QOR)    |
| `pool_rep_percentile_rpos`      | `70`                | RPoS havuzu için itibar yüzdelik dilimi               |
| `bonding_alpha`                 | `0.1`               | Bağlanma eğrisi parametresi                           |
| `bonding_beta`                  | `1.0`               | Bağlanma eğrisi parametresi                           |
| `bonding_phase_multiplier`      | `1.5`               | Bağlanma eğrisi aşama çarpanı                         |
| `slashing_base_rate`            | `0.01`              | Kademeli slashing temel oranı                         |
| `slashing_escalation_factor`    | `1.5`               | Kademeli slashing artış faktörü                       |
| `slashing_max_penalty`          | `0.33`              | Kademeli slashing azami cezası                        |
| `slashing_decay_halflife`       | `100,000` blocks    | Kademeli slashing azalma yarı ömrü                    |
| `qdrw_enabled`                  | `false`             | QDRW sayımı devre dışıdır                             |
| `qdrw_xqore_multiplier`         | `2.0`               | QDRW formülünde xQORE ağırlığı                        |
| `qdrw_rep_min_multiplier`       | `0.5`               | İtibar çarpanının alt sınırı                          |
| `qdrw_rep_max_multiplier`       | `2.0`               | İtibar çarpanının üst sınırı                          |

---

## Yakma Modülü (`x/burn`)

| Parametre              | Değer                        | Açıklama                                              |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | Ücret toplayıcısından yakılan oran                    |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | Kontrat oluşturma için sabit yakma ücreti             |
| `ai_service_burn_rate` | `0.50`                       | Yakılan AI hizmet ücretleri oranı                     |
| `bridge_burn_rate`     | `1.00`                       | Yakılan köprü ücretleri oranı                         |
| `failed_tx_burn_rate`  | `0.10`                       | Yakılan başarısız işlem gazı oranı (zincir tarafından v3.2.2'den beri uygulanır) |
| `validator_share`      | `0.37`                       | Doğrulayıcılara dağıtılan oran                        |
| `treasury_share`       | `0.20`                       | Hazineye gönderilen oran                              |
| `staker_share`         | `0.10`                       | Stake edenlere dağıtılan oran                         |
| `light_node_share`     | `0.03`                       | Hafif düğümlere dağıtılan oran                        |
| `enabled`              | `true`                       | Modül etkinleştirme bayrağı                           |

Ücret bölüşümü doğrulayıcılar, yakma, hazine, stake edenler ve hafif düğümler arasında **37 / 30 / 20 / 10 / 3** şeklindedir; payların toplamı `1.00` olmalıdır. Bir `milestone_burn_schedule` da vardır. Bkz. [Tokenomics](/architecture/tokenomics).

Yukarıdaki değerler ana ağınkilerdir. Test ağında (v3.3.0, 14 Aralık 2026'da okundu) `gas_burn_rate` `0.10`, `validator_share` `0.40`, `staker_share` `0.12` ve ayrıca `0.15` değerinde bir `developer_share` vardır (`developer_address` boş olduğu sürece, orada olduğu gibi, topluluk havuzuna ödenir); ayrıca emisyonu ücretlerden ayrı olarak böler. Bkz. [Test ağı ile ana ağ arasındaki farklar](#testnet-differences).

---

## xQORE Modülü (`x/xqore`)

:::caution Zincir üzerinde henüz kullanılamıyor
xQORE modülünün muhasebesi mevcuttur, ancak her iki ağda da **kilitleme veya kilit açma işlemi yoktur**: şu anda hiçbir QOR kilitlenemez ve hiç xQORE basılmamıştır. Yalnızca okuma sorguları vardır (`GET /qorechain/xqore/v1/params`, `/position/{address}` ve `/totals` ile `qorechaind query xqore`) ve toplamlar sıfırdır (11 Aralık 2026'da kontrol edildi). Aşağıdaki değerler genesis yapılandırmasıdır.
:::

| Parametre                 | Değer                  | Açıklama                                             |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | xQORE sahipleri için oy gücü çarpanı                 |
| `min_lock_amount`         | `1,000,000 uqor`       | Kilitlenecek minimum miktar (1 QOR)                  |
| `penalty_burn_rate`       | `0.0`                  | Yakılan çıkış cezaları oranı (hepsi yeniden dağıtılır) |
| `rebase_interval`         | `100` blocks           | PvP yeniden dengeleme olayları arasındaki blok sayısı |
| `enabled`                 | `true`                 | Modül etkinleştirme bayrağı                          |

Çıkış cezaları: %50 (30 günden kısa kilit), %35 (30–90 gün), %15 (90–180 gün), %0 (180 günden uzun). Kilit çarpanları: 0 / 90 / 180 / 365 / 730 günde 1,0 / 1,2 / 1,4 / 1,7 / 2,0.

---

## Enflasyon Modülü (`x/inflation`)

| Parametre              | Değer                   | Açıklama                                              |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule` (eski) veya `fixed` (v3.1.94'ten beri)     |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86.000 QOR) | Fixed modunda dönem başına basılan miktar (10 numaralı yönetişim önerisinden, 19 Ekim 2026, önce 16.239 QOR) |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590.000.000 QOR) | Kesin kümülatif üst sınır (10 numaralı öneriden önce 114.285.714 QOR) |
| `epoch_length`         | `43,200` blocks         | Dönem başına blok sayısı (≈4,8 sn bloklarda yaklaşık 57,6 saat) |
| `schedule`             | %17,5, %11, %7, %7, %2  | Eski yıl bazlı oranlar, fixed modunda kullanılmaz     |
| `enabled`              | `true`                  | Modül etkinleştirme bayrağı                           |

Modül, üst sınıra ulaşılana kadar bu emisyonu ücret toplayıcısına basar. 86.000 QOR'luk ilk dönem 3.672.000 numaralı blokta başlar. 23 Ekim 2026'da (86. dönem) 105.420.896,21 QOR basılmıştı ve üst sınır altında 484.579.103,79 QOR kalmıştı (`GET /qorechain/inflation/v1/epoch_info`). Bkz. [Tokenomics](/architecture/tokenomics#supply-and-emission).

---

## RL Konsensüs Modülü (`x/rlconsensus`)

`x/rlconsensus` modülü, pekiştirmeli öğrenme optimizasyon katmanı olan **PRISM**'i uygular. Ana ağda gözlem modundadır: hiçbir politika ağırlığı yüklenmemiştir, bu yüzden hiçbir şeyi ayarlamaz ve dört PRISM kontrol mesajı devre kesici tarafından kapatılmıştır ([Devre Kesici Durumu](#circuit-breaker) bölümüne bakın). Test ağında ajan, küçük bir gösterim politikası yüklenmiş **gölge modunda** çalışır: her 10 blokta bir gözlem yapar ve hiçbir değeri değiştirmeden önerilen bir eylemi kaydeder. Tablo ana ağ değerlerini verir; test ağı yalnızca `agent_mode` değerinde (`0`, gölge) farklıdır. Her iki ağ da bunları REST üzerinden sunar (`GET /qorechain/rlconsensus/v1/params`, v3.2.6'dan beri; ana ağ 4 Kasım 2026'da aşağıdaki değerlerle 200 döndürdü). Ana ağ ajanı hiç adım atmamıştır (`total_steps` `0`).

| Parametre                        | Değer          | Açıklama                                                      |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | Modül etkinleştirme bayrağı                                   |
| `observation_interval`           | `10`           | PRISM gözlem örnekleri arasındaki blok sayısı                 |
| `agent_mode`                     | `1` (conservative) | Aracı modu: 0=shadow, 1=conservative, 2=autonomous, 3=paused |
| `max_change_conservative`        | `0.10`         | Conservative modunda eylem başına maksimum parametre değişikliği |
| `max_change_autonomous`          | `0.25`         | Autonomous modunda eylem başına maksimum parametre değişikliği |
| `circuit_breaker_window`         | `50`           | Devre kesici penceresi                                        |
| `circuit_breaker_threshold`      | `0.50`         | Devre kesici eşiği                                            |
| `reward_weight_throughput`       | `0.30`         | İş hacmi için ödül ağırlığı                                   |
| `reward_weight_finality`         | `0.25`         | Kesinlik (finality) için ödül ağırlığı                        |
| `reward_weight_decentralization` | `0.20`         | Merkeziyetsizlik için ödül ağırlığı                           |
| `reward_weight_mev`              | `0.15`         | MEV için ödül ağırlığı                                        |
| `reward_weight_failed_txs`       | `0.10`         | Başarısız işlemler için ödül ağırlığı                         |
| `default_block_time_ms`          | `5000`         | Gözlem temel çizgisindeki varsayılan blok süresi (canlı blok süresi değil) |
| `default_base_gas_price`         | `100`          | Gözlem temel çizgisindeki varsayılan temel gaz fiyatı         |
| `default_validator_set_size`     | `100`          | Gözlem temel çizgisindeki varsayılan doğrulayıcı kümesi boyutu |

---

## Köprü Modülü (`x/bridge`)

:::caution Canlı değil
37 zincir yapılandırmasının tamamı her iki ağda da `pending` durumundadır ve hiçbir köprü işlemi oluşturulmamıştır. Ana ağda köprü doğrulayıcısı ve IBC kanalı yoktur. Test ağında test amacıyla kaydedilmiş üç köprü doğrulayıcısı ve genel test ağlarına giden on açık ICS-20 transfer kanalı vardır (11 Aralık 2026'da kontrol edildi). Bkz. [Köprü Mimarisi](/architecture/bridge-architecture).
:::

`GET /qorechain/bridge/v1/config`:

| Parametre                  | Değer                       | Açıklama                                          |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | Onay kümesi için gereken doğrulayıcı sayısı       |
| `attestation_threshold`    | `7`                         | Gereken onay sayısı                               |
| `challenge_period_secs`    | `86400`                     | İtiraz süresi (24 saat)                           |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100.000 QOR) | Bunun üzerindeki transferler itiraz süresini bekler |
| `enabled`                  | `true`                      | Modül etkinleştirme bayrağı                       |

Zincir başına ayarlar (`min_confirmations`, `max_single_transfer`, `daily_limit`) modül parametrelerinde değil, her zincirin yapılandırmasında bulunur.

---

## Çok Katmanlı Modül (`x/multilayer`)

| Parametre                      | Değer            | Açıklama                                          |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10` (test ağı: `64`) | Maksimum kayıtlı yan zincir sayısı           |
| `max_paychains`                | `50`             | Maksimum kayıtlı ödeme zinciri sayısı             |
| `min_anchor_interval`          | `100`            | Minimum çapa aralığı (blok)                       |
| `max_anchor_interval`          | `1000`           | Maksimum çapa aralığı (blok)                      |
| `default_challenge_period`     | `86400` s        | Varsayılan itiraz süresi (1 gün)                  |
| `min_sidechain_stake`          | `1,000,000,000`  | Bir yan zincir kaydetmek için minimum stake (1.000 QOR) |
| `min_paychain_stake`           | `100,000,000`    | Bir ödeme zinciri kaydetmek için minimum stake (100 QOR) |
| `routing_enabled`              | `true`           | Katmanlar arası yönlendirme etkin                 |
| `routing_confidence_threshold` | `0.6`            | Otomatik yönlendirme için güven eşiği             |
| `cross_layer_fee_bundling`     | `true`           | Tek bir ücret ödemesi birden fazla katmanı kapsayabilir |

---

## Çapraz-VM Modülü (`x/crossvm`)

| Parametre             | Değer   | Açıklama                                       |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | Bayt cinsinden maksimum çapraz-VM mesaj boyutu (64 KB) |
| `max_queue_size`      | `1000`  | Çapraz-VM kuyruğundaki maksimum bekleyen mesaj |
| `queue_timeout_blocks`| `100`   | Bekleyen bir mesajın zaman aşımına uğramasından önceki blok sayısı |
| `enabled`             | `true`  | Modül etkinleştirme bayrağı                    |
| `bridge_allowed_targets` | ana ağda `[]` (boş); test ağında sekiz `cosmwasm:qor1...` kaydı ve bir `svm:` kaydı, yani System programı `svm:11111111111111111111111111111111` (11 Aralık 2026'da okundu; liste yönetişimle değişir) | Çapraz-VM köprüsünün çağırabileceği sözleşme hedeflerinin yönetişimle yönetilen izin listesi (v3.2.5); boş liste hiçbirine izin vermez |
| `bridge_target_pins` | ana ağda boş; test ağında sabitlenmiş her sözleşme için bir kayıt | Bir izin listesi kaydını, sözleşmenin çalıştırması gereken koda bağlar |
| `max_pending_per_sender` | `100` | Bir göndericinin bekletebileceği en fazla kuyruğa alınmış çağrı sayısı |
| `max_cosmos_tx_gas` | `50000000` | Bir Cosmos şeridi işleminin bildirebileceği en yüksek gas sınırı |
| `record_retention_blocks` | `100000` | Tamamlanmış kuyruk çağrısı kayıtlarının ne kadar süre tutulduğu |
| `max_block_wasm_gas` | `3000000` | Blok başına QoreChain Native yürütme bütçesi |
| `max_tx_wasm_share_bps` | `5000` | Bir işlemin kullanabileceği bu bütçe payı (baz puan) |
| `max_block_level_wasm_gas` | `10000000` | Bir işlemin dışında yapılan tek bir sözleşme çağrısı için sınır |
| `queue_wasm_reserve_bps` | `2500` | Blok bütçesinden kuyruğa ayrılan pay |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | Tıkanıklık çarpanının yükselmeye başladığı bütçe kullanımı ve üst sınırı (`wasm_congestion_factor_micro` güncel çarpanı bildirir; `1000000` 1,0'dır) |
| `max_block_upload_bps` | `5000` | Blok başına kod yükleme havuzu, işlem bütçesinin payı olarak |
| `max_queue_timeouts_per_block` | `100` | Bir blokta zaman aşımına uğratılabilecek en fazla kuyruğa alınmış çağrı sayısı |

Test ağında 32 numaralı yönetişim önerisi (3 Kasım 2026'da kabul edildi), `0x...0901` adresindeki EVM'den QoreChain Native'e köprü precompile'ını etkinleştirdi ve izin listesini doldurdu; test edilmiştir, bkz. [Sürüm Geçmişi](/appendix/version-history#v327). v3.2.10'dan beri test ağı köprüsü izin listesindeki SVM programlarına da ulaşır (bkz. [EVM'den SVM'ye](/developer-guide/cross-vm-interoperability#evm-to-svm)). `MsgCrossVMCall` ana ağda devre kesici tarafından hâlâ kapatılmıştır ve test ağı listesinde yer almaz (her iki liste de 29 Kasım 2026'da okundu). Mevcut yönler [Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what) bölümünde listelenmiştir. v3.2.5'ten beri her iki ağ da bu değerleri REST üzerinden sunar (`GET /qorechain/crossvm/v1/params`); v3.2.5'ten önce ana ağ 501 döndürüyordu.

---

## SVM Modülü (`x/svm`)

Genesis değerleri:

| Parametre               | Değer        | Açıklama                                     |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | Bayt cinsinden maksimum program ikili boyutu (10 MB) |
| `max_account_data_size` | `10485760`   | Bayt cinsinden maksimum hesap verisi boyutu (10 MB)  |
| `compute_budget_max`    | `1400000`    | İşlem başına maksimum hesaplama birimi (1,4M) |
| `lamports_per_byte`     | `3480`       | Lamport cinsinden bayt başına kira maliyeti  |
| `rent_exemption_multi`  | `2.0`        | Muafiyet için gereken kira yılı sayısı       |
| `enabled`               | `true`       | Modül etkinleştirme bayrağı                  |
| `svm_slot_offset`       | `0`          | Slot ofseti                                  |
| `default_sig_scheme`    | `0`          | Varsayılan imza şeması                       |
| `max_cpi`               | `4`          | Maksimum programlar arası çağrı derinliği    |

Tablo genesis değerlerini gösterir. 29 Kasım 2026'da `GET /qorechain/svm/v1/params`, SVM işlem hattının kapalı olduğu ana ağda `enabled` değerini `false`, açık olduğu test ağında ise `true` gösterdi (bkz. [Ağlar](/appendix/networks)).

Her iki ağ da SVM'nin tuttuğu ve taşıdığı değere ilişkin sınırları bildirir. 14 Aralık 2026'da:

| Parametre | Ana ağ | Test ağı | Açıklama |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000` (10,000 QOR) | SVM modül hesabının tuttuğu uqor üst sınırı; `0` sınır yok demektir |
| `max_custody_hard_uqor` | `0` | `1000000000000` (1,000,000 QOR) | Aynı bakiye için mutlak tavan; `0` tavan yok demektir |
| `max_account_excess_uqor` | `0` | `10000000000` (10,000 QOR) | Bir hesabın kira muafiyeti asgarisinin üzerinde tutabileceği tutar için sınır; `0` sınır yok demektir |

Test ağı (v3.3.0) başka alanlar da bildirir: `deploy_mode` (`PERMISSIONLESS`), `xvm_link_allow_upgradeable` (`true`), `xvm_bridge_any_cpi` (`false`) ile işlem başına, imzalayan başına, zincir genelinde ve pencere başına değer sınırları; hepsi `0` (sınır yok). Ana ağın SVM şeridi kapalıdır.

---

## RDK Modülü (`x/rdk`)

`qorechaind query rdk config`:

| Parametre                   | Değer                | Açıklama                                      |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100` (test ağı: `200`) | Maksimum kayıtlı rollup sayısı             |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| Minimum operatör stake'i (10.000 QOR)         |
| `rollup_creation_burn_rate` | `0.01`               | Oluşturma stake'inin yakılan oranı (%1)       |
| `default_challenge_window`  | `604,800` s (test ağı: `3,600` s) | Varsayılan itiraz penceresi (7 gün; test ağında 1 saat) |
| `max_da_blob_size`          | `2,097,152`          | Bayt cinsinden maksimum DA blob boyutu (2 MB) |
| `blob_retention_blocks`     | `432,000`            | DA bloblarının saklanacağı blok sayısı (≈4,8 sn bloklarda yaklaşık 24 gün) |
| `max_batches_per_block`     | `10`                 | Blok başına işlenen maksimum parti sayısı     |

Aynı değerler v3.2.5'ten beri her iki ağda da REST üzerinden `GET /qorechain/rdk/v1/params` adresinde sunulur (30 Ekim 2026'da kontrol edildi). v3.2.5'ten beri bu RDK parametrelerini yönetişim değiştirir. Ana ağda hiçbir rollup oluşturulmamıştır; test ağında rollup'lar vardır (11 Aralık 2026'da 30 tane listeleniyordu, 27'si etkindi).

---

## FairBlock Modülü (`x/fairblock`)

Genesis değerleri. `GET /qorechain/fairblock/v1/config` her iki ağda da yanıt verir ve 11 Aralık 2026'da aynı değerleri gösterdi:

| Parametre            | Değer   | Açıklama                                    |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | FairBlock tIBE şifrelemesi devre dışıdır    |
| `tibe_threshold`     | `5`     | Gereken minimum şifre çözme anahtarı payı   |
| `decryption_delay`   | `3`     | Sonlandırma sonrası şifre çözmeden önceki blok sayısı |
| `max_encrypted_size` | `65536` | Bayt cinsinden maksimum şifreli yük boyutu  |

---

## Gaz Soyutlama Modülü (`x/gasabstraction`)

Genesis yapılandırması (`enabled = true`, `native_denom = uqor`):

| Token Denomu | Dönüşüm Oranı | Açıklama               |
| ------------ | ------------- | ---------------------- |
| `uqor`       | `1.0`         | Yerel QOR tokeni (1:1) |
| `ibc/USDC`   | `1.0`         | IBC ile köprülenen USDC |
| `ibc/ATOM`   | `10.0`        | IBC ile köprülenen ATOM |

Dönüşüm oranı, o tokenle ödenen bir ücret dönüştürülürken kullanılan orandır.

:::note Kabul edilen IBC ücret tokenı yok
Ana ağda açık bir IBC kanalı olmadığından orada `ibc/USDC` veya `ibc/ATOM` var olamaz. Test ağında IBC kanalları vardır, ancak kabul edilen token listesi orada da yalnızca `uqor`'dur (her iki ağdaki canlı liste yalnızca `uqor` içerir). Ücretler `uqor` ile ödenir.
:::

---

## Hafif Düğüm Modülü (`x/lightnode`)

| Parametre                | Değer              | Açıklama                                             |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | Bir hafif düğümü kaydetme ücreti               |
| `heartbeat_interval`     | `1000` blocks      | Zorunlu heartbeat'ler arasındaki blok sayısı (≈4,8 sn bloklarda yaklaşık 80 dakika) |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1.000 QOR) | Operatör tarafından delege edilen minimum stake |
| `reward_share`           | `0.03`             | Hafif düğümler için ayrılan ücret toplayıcısı payı   |
| `min_uptime_for_rewards` | `0.80`             | Ödül hakkı için minimum çalışma süresi oranı         |
| `max_light_nodes`        | `10,000`           | Maksimum kayıtlı hafif düğüm sayısı                  |
| `heartbeat_grace_period` | `100` blocks       | Geciken bir heartbeat için ek süre                   |

Ödül muhasebesi canlıdır. `GET /qorechain/lightnode/v1/reward_pool` havuzu (`balance`, `reserved`, `outstanding`, `payable`, `distributable`) ve düğüm başına ödül sınırını bildirir. v3.2.3'ten beri sınır `max_reward_per_month_per_node`'dur: **düğüm başına 30 günde 2.000 QOR (`2000000000` uqor)**; blok süresine göre orantılanır ve düğümün çalışma süresine göre ölçeklenir; eski blok başına değer (`max_reward_per_block_per_node`, `1713` uqor) hâlâ bildirilmektedir. 11 Aralık 2026'da ana ağ havuzunda yaklaşık 10.325,9 QOR'luk bir rezerv (`reserved`) vardı. Kayıt açıktır ve lisansa bağlıdır: o tarihte her ağda on iki `lightnode_operator` lisansı verilmişti ve her ağda dört hafif düğüm kayıtlıydı (ana ağda bunların üçü etkindi) (`GET /qorechain/license/v1/holders/lightnode_operator`, `GET /qorechain/lightnode/v1/stats`). Bkz. [Hafif Düğüm](/light-node/overview#reward-program-status) ve [Tokenomics](/architecture/tokenomics#stranded-and-reserve).

---

## AMM Modülü (`x/amm`)

| Parametre               | Değer                         | Açıklama                            |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | Takas ücreti (%0,30)                |
| `protocol_fee_bps`      | `10`                          | Protokol ücreti payı (%0,10)        |
| `min_liquidity`         | `1000`                        | Minimum likidite                    |
| `max_pools_per_creator` | `50`                          | Oluşturan başına maksimum havuz sayısı |
| `lp_token_decimals`     | `6`                           | LP payı görüntüleme ondalık basamağı (paylar defter kayıtlarıdır, token değildir) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | Havuz oluşturma ücreti              |
| `max_swap_impact_bps`   | `500`                         | Bir takasın maksimum fiyat etkisi (%5) |
| `enabled`               | `true`                        | Modül etkinleştirme bayrağı         |

Ana ağda havuz yoktur; test ağında havuzlar vardır (11 Aralık 2026'da 7). `MsgPausePool` / `MsgResumePool` ana ağda kapatılmıştır.

---

## Akıllı Hesaplar (`x/abstractaccount`)

:::caution Ana ağda kapalı
Ana ağda `enabled` değeri `false`'tur (test ağında `true`'dur, 27 Ekim 2026'da kontrol edildi): bir kimlik doğrulayıcı kaydetme, bir kimlik doğrulayıcı üzerinden yürütme ve akıllı hesap oluşturma, modül kapalıyken reddedilir. Bu özellikler üzerine geliştirme yapmadan önce `GET /qorechain/abstractaccount/v1/config` adresini kontrol edin.
:::

| Parametre             | Değer    | Açıklama                         |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false` (test ağı: `true`) | Modül etkinleştirme bayrağı |
| `max_session_keys`    | `10`     | Hesap başına maksimum oturum anahtarı sayısı |
| `max_spending_rules`  | `5`      | Maksimum harcama kuralı sayısı   |
| `default_session_ttl` | `86400` s| Varsayılan oturum anahtarı ömrü  |

---

## Zaman Kilitli Staking Modülü (`x/stakingtier`)

`GET /qorechain/stakingtier/v1/params`, 14 Aralık 2026'da okundu; iki ağda da aynıdır:

| Parametre | Değer | Açıklama |
| --- | --- | --- |
| `enabled` | `true` | Modül etkinleştirme bayrağı |
| `lock_tiers` | 3, 6 ve 12 ay | Kilit süreleri |
| `min_lock_amount` | `10000000` uqor (10 QOR) | Tek bir kilidin asgari tutarı |
| `early_unlock_penalty_bps` | `500` (%5) | Bir kilit erken sonlandırıldığında yakılan ceza |

Yanıt ayrıca bonus ayarlarını da içerir; bunlar vaat edilmiş bir getiri değildir ve yönetişim tarafından değiştirilebilir. Bkz. [Zaman kilitli staking](/user-guide/staking-and-delegation#time-locked-staking).

---

## Stake, Slashing, Yönetişim, Ücretler ve EVM {#core-modules}

Standart Cosmos SDK ve EVM modülleri; tümü 27 Ekim 2026'da ana ağdan canlı olarak okunmuştur (önceki okumalardan değişmemiştir). Test ağı; yönetişim oylama süreleri, etkin EVM precompile'ları ve QoreChain Native instantiate izni dışında aynıdır ([Test ağı ile ana ağ arasındaki farklar](#testnet-differences) bölümüne bakın).

| Modül | Parametre | Değer |
| --- | --- | --- |
| Stake | `unbonding_time` | 1,814,400 s (21 gün) |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| Slashing | `signed_blocks_window` | 10,000 blok (≈4,8 sn bloklarda yaklaşık 13 saat) |
| | `min_signed_per_window` | %5 (pencerenin %5'inden azını imzalayan bir doğrulayıcı hapse atılır) |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | %1 |
| | `slash_fraction_double_sign` | %5 |
| Yönetişim | `min_deposit` | 10,000,000 uqor (10 QOR) |
| | `max_deposit_period` / `voting_period` | her biri 172,800 s (2 gün) |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| Dağıtım | `community_tax` | 0.02 |
| Ücret piyasası | `min_gas_price` | gaz başına 0,1 uqor |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| Blok | `max_gas` (11 Aralık 2026'da okundu) | 500,000,000 |
| EVM | işlem başına gas sınırı (`GET /qorechain/pqc/v1/evm_limits`, 11 Aralık 2026'da okundu) | her iki ağda 16,777,216 (ana ağ v3.3.0 sonrasında 22 Aralık 2026'da okundu; öncesinde 30,000,000 idi) |
| EVM | `precompile_input_max_bytes` (aynı rota, 14 Aralık 2026'da okundu) | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor` (18 ondalık) |
| | kontrat oluşturma / çağırma erişimi | izinsiz (permissionless) |
| | `active_static_precompiles` | ana ağda boş (hiçbir EVM precompile'ı etkin değil; test ağında on iki tanesi etkin, aşağıya bakın) |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## Devre Kesici Durumu {#circuit-breaker}

Zincir, vakıf operasyon hesabı ve yönetişim tarafından kontrol edilen Cosmos SDK devre kesicisiyle tekil mesaj türlerini kapatabilir. Devre dışı bırakılmış bir mesaj türü, her hatta ante handler'da reddedilir. Canlı liste `GET /cosmos/circuit/v1/disable_list` adresindedir.

**Ana ağ (29 Kasım 2026, 17 kayıt):** authz `MsgGrant`; vesting hesabı oluşturma (`MsgCreateVestingAccount`, `MsgCreatePermanentLockedAccount`, `MsgCreatePeriodicVestingAccount`); QoreChain Native `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2`; AMM `MsgPausePool`, `MsgResumePool`; `crossvm.MsgCrossVMCall`; `multilayer.MsgUpdateLayerStatus`; `pqc.MsgDeprecateAlgorithm`, `pqc.MsgDisableAlgorithm`; ve dört PRISM kontrol mesajı (`MsgSetAgentMode`, `MsgUpdatePolicy`, `MsgUpdateRewardWeights`, `MsgResumeAgent`). EVM hattı (`MsgEthereumTx`) **açıktır**: 16 ile 25 Eylül arasında kapatılmış ve v3.2.0 yükseltmesiyle yeniden açılmıştır.

**Test ağı (29 Kasım 2026, 1 kayıt):** QoreChain Native `MsgStoreCode` (sözleşme yükleme). Instantiate orada kapatılmış değildir. Daha önce, 7 Kasım 2026'da listede SVM `MsgExecuteProgram` da vardı (test ağı yönetişiminin 31 numaralı önerisiyle duraklatılmıştı).

Bir ağın listesinde bulunmayan her mesaj türü o ağda etkindir; standart bank, staking, governance, distribution ve `x/pqc` kayıt mesajları da buna dahildir. Ana ağda liste authz `MsgGrant` içerir. Liste yönetişim tarafından kontrol edilir ve değişebilir; her zaman sorgulayın.

---

## Test Ağı ile Ana Ağ Arasındaki Farklar {#testnet-differences}

27 Ekim 2026'da canlı olarak okunmuş ve v3.2.5 yükseltmesinden sonra 30 Ekim 2026'da yeniden kontrol edilmiştir; rotalar, yukarıda adı geçen parametre tabloları, devre kesici sayısı, precompile listesi ve öneri, v3.2.6 sonrasında 4 Kasım 2026'da ana ağda yeniden okunmuştur. Ana ağ `qorechain-vladi` **v3.3.0** çalıştırır (4.881.500 yüksekliğinden, 22 Aralık 2026'dan beri, 22 numaralı yönetişim önerisi; v3.2.10, 9 Aralık 2026'da 4.653.500 yüksekliğinde 21 numaralı hızlandırılmış yönetişim önerisiyle uygulanmıştı; v3.2.9, 26 Kasım 2026'da 4.420.000 yüksekliğinde uygulanmıştı, v3.2.8, 18 Kasım 2026'da 4.273.000 yüksekliğinde uygulanmıştı, v3.2.7, 12 Kasım 2026'da 4.164.600 yüksekliğinde uygulanmıştı, v3.2.6, 4 Kasım 2026'da 4.020.000 yüksekliğinde, v3.2.5, 29 Ekim 2026'da 3.906.833 yüksekliğinde, v3.2.4 ise 23 Ekim 2026'da 3.742.566 yüksekliğinde uygulanmıştı). Test ağı `qorechain-diana` 11.529.500 yüksekliğinden (8 Aralık 2026, 73 numaralı hızlandırılmış test ağı önerisi) beri **v3.3.0** çalıştırır ve ana ağdan on bir gün öndedir: v3.2.4 ona 8.337.253 yüksekliğinde (19 Ekim 2026), v3.2.5 8.890.800 yüksekliğinde (26 Ekim), v3.2.6 8.970.638 yüksekliğinde (27 Ekim), v3.2.7 9.594.600 yüksekliğinde (6 Kasım), v3.2.8 9.929.500 yüksekliğinde (12 Kasım), v3.2.9 10.424.000 yüksekliğinde (20 Kasım), v3.2.10 10.654.800 yüksekliğinde (24 Kasım) ve v3.3.0 11.529.500 yüksekliğinde (8 Aralık) ulaştı. Tablodaki test ağı değerleri 7 Kasım 2026'da yeniden okundu (precompile listesi, devre kesici, çapraz-VM izin listesi); devre kesici ve çapraz-VM izin listesi, SVM `enabled` bayrağıyla birlikte 29 Kasım 2026'da her iki ağda yeniden okundu; test ağı sütununun geri kalanı daha önceki okumalardan gelir. Test ağı, her sürümü önce alan ve test için ayarlanmış bir hazırlık ağıdır; bu nedenle aşağıdaki değerler ana ağdan farklıdır. Test ağı ayarlarına ve yönetişim tercihlerine ek olarak, test ağı v3.2.7 ve v3.2.8 eklerini de taşır; bunlar ana ağda da vardır (v3.2.7 12 Kasım 2026'dan, v3.2.8 18 Kasım 2026'dan beri; [Sürüm Geçmişi](/appendix/version-history#v328) altında listelenmiştir). 19 Kasım 2026'da ana ağın devre kesicisi aşağıdaki tabloda sayılan mesajları hâlâ duraklatıyordu; bu nedenle onlara ihtiyaç duyan sözleşme ve VM'ler arası ekler ana ağda şimdilik duraklatılmış kalır. Bu sayfada listelenen stake, slashing, dağıtım, fee-market, ERC-20, AMM, hafif düğüm, köprü, gaz soyutlama ve zaman kilitli stake değerleri daha önceki sürümlerde tek tek karşılaştırılmış ve eşleşmiştir; v3.3.0 test ağında, bu tablonun listelemediği başka parametre alanları vardır.

| Alan | Ana ağ | Test ağı |
| ---- | ------- | ------- |
| Yönetişim oylama süreleri | `voting_period` 172,800 s (2 gün); `expedited_voting_period` 86,400 s (1 gün) | `voting_period` 14,400 s (4 saat); `expedited_voting_period` 3,600 s (1 saat). Depozitolar, yeter sayı ve eşikler aynıdır |
| `x/inflation` | `emission_mode` `fixed`; `fixed_epoch_emission` 86.000 QOR; `max_total_emission` 590.000.000 QOR; `target_apy_bps` `0` | `emission_mode` `target_apy`; `target_apy_bps` `2000`; `fixed_epoch_emission` 16.239 QOR; `max_total_emission` 3,950,390,341,362,112,750 uqor, çoktan ulaşılmış (`/qorechain/inflation/v1/epoch_info` adresinde `remaining_emission` `0`, yani test ağı artık hiçbir şey basmaz) |
| Emisyon sınırları ve kaynağı | bildirilmedi | epoch başına `min_epoch_emission` 100,000 QOR ve `max_epoch_emission` 161,795 QOR; `emission_source` `mint` (14 Aralık 2026'da okundu) |
| EVM etkin statik precompile'lar | yok (`[]`) | on iki tane (14 Aralık 2026'da okundu): `0x...0100`, `0x...0400`, standart staking (`0x...0800`), dağıtım (`0x...0801`), ICS-20 (`0x...0802`), bank (`0x...0804`), yönetişim (`0x...0805`) ve slashing (`0x...0806`) precompile'ları (13 Aralık 2026'da test ağı yönetişiminin 78 numaralı önerisiyle eklendi), `0x...0901` adresindeki çapraz-VM köprüsü (test ağı yönetişiminin 32 numaralı önerisinden beri etkin, gözden geçirilmiş sözleşmelerin izin listesiyle), `0x...0C01` adresindeki PRISM parametreleri precompile'ı ile `0x...0a01` ve `0x...0a02` adreslerindeki precompile'lar |
| PRISM ajanı (`x/rlconsensus`) | Gözlem modu, politika yüklenmemiş; kontrol mesajları kapalı | Bir gösterim politikasıyla gölge modu (test ağı yönetişimi tarafından ayarlanmış); `GET /qorechain/rlconsensus/v1/...` v3.2.6'dan beri her iki ağda yanıt verir |
| Akıllı hesaplar (`x/abstractaccount`) | `enabled` `false` | `enabled` `true` |
| RDK (`x/rdk`) | `max_rollups` 100; `default_challenge_window` 604,800 s | `max_rollups` 200; `default_challenge_window` 3,600 s |
| Multilayer (`x/multilayer`) | `max_sidechains` 10 | `max_sidechains` 64 |
| QoreChain Native instantiate izni | `Nobody` | `Everybody` (kod yükleme her iki ağda `Nobody` kalır) |
| Devre kesici | 17 kayıt (29 Kasım 2026, yukarıya bakın), `MsgCrossVMCall`, `MsgInstantiateContract`, `MsgInstantiateContract2` ve authz `MsgGrant` dahil | 1 kayıt (29 Kasım 2026): QoreChain Native `MsgStoreCode` |
| SVM işlem hattı (`x/svm` `enabled`, 29 Kasım 2026) | `false` (kapalı) | `true` (açık) |
| REST üzerinden parametre rotaları | Test ağıyla aynı: `/qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/params`, `/qorechain/reputation/v1/params`, `/qorechain/crossvm/v1/params` ve `/qorechain/rdk/v1/params` rotalarının hepsi 4 Kasım 2026'da 200 döndürdü | Aynı rotalar yanıt verir |
| Blok süresi ve doğrulayıcılar | yaklaşık 4,8 sn; 8 bağlı doğrulayıcı | yaklaşık 1,5 sn; 4 bağlı doğrulayıcı |
| Doğrulayıcı blok imzaları | Ed25519 ve 4,924,700 bloğundan (24 Aralık 2026) itibaren yanında ML-DSA-65; o bloktan itibaren zorunlu | Ed25519 ve 11,572,700 bloğundan (9 Aralık 2026) itibaren yanında zorunlu bir ML-DSA-65 imzası |
| Ücret bölüşümü (doğrulayıcılar / yakım / hazine / stake edenler / hafif düğümler / geliştiriciler), 11 Aralık 2026'da okundu | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| Emisyon bölüşümü (stake'e göre / doğrulayıcı başına sabit / hazine / hafif düğümler / yakım), 14 Aralık 2026'da okundu | ücret bölüşümünü izler | 77 / 10 / 10 / 3 / 0 |
| İşlem başına EVM gas sınırı | 16,777,216 (v3.3.0 öncesinde 30,000,000) | 16,777,216 |
| İlk kuantum sonrası anahtar kaydı | sahiplik kanıtı zorunlu (v3.3.0'dan itibaren, 4.881.500 yüksekliği) | sahiplik kanıtı zorunlu |
| Test tokenları | yok | fUSD, fETH ve fBTC (bkz. [Faucet](/dashboard/faucet#fest-tokens)) |

Her iki ağ da v3.2.4 eklemelerini taşır: isteğe bağlı zaman kilitli stake modülü `x/stakingtier` (48 yerine 49 modül; `GET /qorechain/stakingtier/v1/params`, minimum kilit 10 QOR, erken kilit açma cezası %5), on üçüncü bir kayıtlı yakım kaynağı (`staking_tier_penalty`; v3.2.8 on dördüncü bir kaynak olan `rollup_slash`'i ekledi), bir düğümün kendi kaydıyla başlayan ödül sınırına sahip ek hafif düğüm ödül havuzu raporlama alanları, PQC hesaplarında `possession_proven` bayrağı (sahiplik kanıtı hesap anahtarları için v3.3.0'a kadar isteğe bağlı kaldı, köprü doğrulayıcı anahtarları için zorunludur), blok süresi cinsinden sayılan RDK itiraz penceresi ve `protocol_features` ile `auth_nonce` sorguları. Bkz. [Stake ve Delegasyon](/user-guide/staking-and-delegation#time-locked-staking). v3.2.6 eklemeleri [Sürüm Geçmişi](/appendix/version-history#v326) bölümünde özetlenmiştir.
