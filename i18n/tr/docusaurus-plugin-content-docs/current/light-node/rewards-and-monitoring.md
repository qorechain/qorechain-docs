---
slug: /light-node/rewards-and-monitoring
title: Ödüller ve İzleme
sidebar_label: Ödüller ve İzleme
sidebar_position: 5
---

# Ödüller ve İzleme

Kayıtlı bir hafif node, hafif-node tahsisatından bir pay alır ve buna uygun olmaya devam edebilmek için **sağlıklı kalması gerekir**. Bu sayfa %3'lük hafif-node ödül payını, ödüllerin nasıl kredilendirildiğini ve talep edildiğini, node'un delegasyonlarla ne yapıp ne yapmadığını ve node'un nasıl izleneceğini ele alır.

:::note Buradaki hiçbir şey bir kazanç vaadi değildir
Kayıt her iki ağda da açıktır; güncel durum için bkz. [Ödül programının durumu](/light-node/overview#reward-program-status). Bir node'a ne kadar kredi verileceği; hafif-node tahsisatına, uygun node sayısına, bu node'ların stake'ine ve uptime'ına ve aşağıda açıklanan node başına sınıra bağlıdır.
:::

## %3 blok-ödülü payı

QoreChain'in ücret dağıtımı, ağ verisi sunan hafif node'lar için sabit bir **%3 pay** ayırır. Bu, protokolün ödül dağılımındaki beş hedeften biridir — validatörler (%37), yakılan (%30), hazine (%20), staker'lar (%10) ve **hafif node'lar (%3)** — ve zincir üzerinde uygulanır. Tam döküm için bkz. [Tokenomics](/architecture/tokenomics).

Bu paya katılmak için bir node'un, kendi beyanına değil zincir üzerindeki kontrole dayanan şunlara ihtiyacı vardır: aktif bir `lightnode_operator` lisansı (kayıt olurken kontrol edilir), bağlı (bonded) validatörlere **en az 1,000 QOR delege edilmiş** olması — delege ettiğiniz tüm validatörler genelindeki toplamınız olarak sayılır, validatör başına değil; hapsedilmiş (jailed) veya bağı çözülmüş (unbonded) validatörlere yapılan delegasyonlar sayılmaz; kayıt sırasında gereklidir ve ödüller kredilendirilirken her seferinde staking'den yeniden okunur — ve kayıt olurken bir kez ödenen **1 QOR**'luk bir kayıt ücreti. Katılım ayrıca ağ genelinde **10,000 hafif node** ile sınırlandırılmıştır. Kaydın nasıl işlediği için [Kayıt ve Lisanslama](/light-node/registration-and-licensing) sayfasına, güncel durum için ise [Ödül programının durumu](/light-node/overview#reward-program-status) bölümüne bakın.

%3, hafif-node modülüne akan tutardır; node başına bir hak değildir: uygun her node, biriken tutardan stake ağırlıklı payıyla kredilendirilir; node başına sınırlandırılır ve kazanılmayan her şey yalnızca bir yönetişim oylamasının serbest bırakabileceği bir rezerve gider. Zincir v3.2.3'ten beri node başına sınır **30 günde 2,000 QOR**'dur (`max_reward_per_month_per_node`); uzlaşmalar arasında geçen blok süresine orantılanır ve uptime'a göre ölçeklenir (`lightnode-monthly-cap` kuralı); bu, önceki blok başına sınırın (`max_reward_per_block_per_node`, blok başına `1713` uqor) yerini alır. v3.2.4'ten itibaren (ana ağda 23 Ekim 2026'dan beri, test ağında 19 Ekim 2026'dan beri) bir node için sınır, önceki uzlaşma ile node'un kendi kaydından hangisi daha geçse oradan başlar; bu nedenle yeni kaydolan bir node, kayıttan önceki süre için kredilendirilmez. Bkz. [%3 hafif-node ödül payı](/light-node/overview#the-3-light-node-reward-share).

Kayıt ve delegasyon tamamlandıktan sonra, uygun kalmak canlı kalmakla ilgili bir meseledir. Bir node'un en az **%80 çalışma süresine (uptime)** sahip olması ve **1,000 blokluk bir aralıkta** (yaklaşık 4.8 sn'lik blok süresinde mainnet'te yaklaşık 80 dakika; blok başına yaklaşık 1.5 sn ile testnet'te yaklaşık 25 dakika; 11 Aralık 2026'da ölçüldü) heartbeat canlılık kanıtları göndermeye devam etmesi gerekir.

**Zamanlama kuralları.** Zincir, **bir önceki heartbeat'inizden 1,000 bloktan daha kısa süre sonra** gönderilen bir heartbeat'i reddeder (`heartbeat submitted too early`); kayıttan sonraki ilk heartbeat'inizin böyle bir alt sınırı yoktur. Sonuncusundan — veya hiç göndermediyseniz kayıttan — itibaren **1,000 + 100 blok** (`heartbeat_interval` artı `heartbeat_grace_period`; mainnet'te yaklaşık 80 dakika artı yaklaşık 8 dakikalık bir ek süre) içinde hiçbir heartbeat gelmezse, node etkin değil olarak işaretlenir ve kredilendirilmesi durur. Daha sonra gönderilen bir heartbeat yine kabul edilir ve node'u yeniden etkinleştirir. Daemon, node'unuz için zincirin kendi `last_heartbeat` değerinden bu yana 1,000 blok geçer geçmez bir sonraki heartbeat'i gönderir ve her 60 saniyede bir kontrol eder.

**Pencereyi kaçırmak uptime'a mal olur, kaydınıza değil.** Pencereyi kaçıran bir node etkin değil olarak işaretlenir ve kazanmayı durdurur, ancak bir sonraki başarılı heartbeat node'u hemen yeniden etkinleştirir — yapılacak bir yeniden kayıt yoktur. **Uptime**'ınız, kayıt olduğunuz bloktan bu yana alınan heartbeat'lerin beklenen heartbeat'lere (her 1,000 blokta bir) oranıdır ve en fazla 1 ile sınırlıdır. `min_uptime_for_rewards` eşiğinin (`0.80`) altında bir node hiçbir şey kazanmaz; eşikte veya üzerinde, node başına tavan uptime'ınıza göre ölçeklenir. Uzun bir kesinti bu nedenle oranı düşürür ve oran yalnızca zamanında heartbeat'ler biriktikçe toparlanır. Bir node etkin değil görünüyorsa `status` komutunu kontrol edin: imzalayanı, lisansı ve kayıt durumunu bildirir.

:::note Bir heartbeat gerçekte neyi kanıtlar
Başarılı bir heartbeat, operatörün anahtarının zamanında imzaladığını kanıtlar — bir node'un yazılımın tamamını kesintisiz çalıştırdığını kanıtlamaz. Bunu "etkin bir node olarak doğrulandı" değil, bir canlılık imzası olarak değerlendirin.
:::

:::note `last_heartbeat` bir blok yüksekliğidir, zaman damgası değil
Bir node'un zincir üzerindeki kaydını doğrudan sorgularsanız, `last_heartbeat` bir blok yüksekliğidir ve `0` değeri, henüz hiç heartbeat kaydedilmediği anlamına gelir — bu durumda zincir, hareketsizlik son tarihini node'un `registered_at` yüksekliğinden itibaren ölçer. `0` değerini saf bir geçen-zaman hesaplaması olarak okumak, yeni kayıt olmuş bir node'un milyonlarca blok gecikmiş gibi görünmesine yol açar.
:::

*Ödül uygunluğu: aktif bir zincir üzerindeki lisansı ve minimum bonded stake'i elinde tutmak, kayıt olmak, ardından uptime ve heartbeat-aralığı eşiklerinin üzerinde kalmak için heartbeat'ler aracılığıyla canlılığı kanıtlamaya devam etmektir.*

```mermaid
flowchart LR
    A["Register on-chain"] --> B["Submit heartbeat<br/>liveness proofs"]
    B --> C{"Synced and<br/>proving liveness?"}
    C -- "yes" --> D["Active status<br/>eligible for light-node rewards"]
    C -- "stalled / offline" --> E["Not eligible<br/>(no share)"]
    E --> B
    D --> F["Credited its share<br/>(bounded per node)"]
    F --> G["Claim to the<br/>operator account"]
    G --> D
```

### Son 14 günde çalışma süresi (v3.3.0'dan itibaren) {#uptime-14-days}

v3.3.0'dan itibaren çalışma süreniz blok zamanının **son 14 günü** üzerinden sayılır: bir düğümün gönderdiği heartbeat'ler, o penceredeki beklenen heartbeat'lere karşı. Bu, yukarıda anlatılan, kayıttan beri süren oranın yerine geçer.

- **%80'in altında bir düğüm hiçbir şey kazanmaz** (`min_uptime_for_rewards` değeri `0.80`); bu değerde veya üstünde, daha yüksek çalışma süresi ödüllerden daha büyük bir pay demektir.
- **Bir kesinti 14 gün sonra unutulur.** Uzun bir kesintiden dönen düğüm, yaklaşık **11 gün** düzenli heartbeat'ten sonra yeniden kazanır. Kademeli olarak yükselir; tam çalışma süresine bir anda sıçramaz.
- **Yükseltme anındaki kaydınız korunur.** v3.3.0 uygulandığında bir düğümün sahip olduğu sayılar, bir sonraki heartbeat'inden 14 gün sonrasına kadar penceresinde kalır. Hiçbir şey sıfırlanmaz.
- **Yeniden kayıt, kaydı sıfırlamaz.** 14 günlük pencere, düğüm kayıttan çıkarıldığı sürece durur ve sonrasında devam eder. Heartbeat aralığı hâlâ geçerlidir ve düğüm, yeni kayıt ilk heartbeat'ini gönderene kadar hiçbir şey kazanmaz. O zamana kadar zincir çalışma süresini `0` olarak gösterir.
- **Daha önce kazanılmış ödüller**, bir düğümün kaydı çıkarıldığında operatör hesabına ödenir.
- **Yükseltme duraklaması hiçbir şeye mal olmaz.** Son tarih blok olarak sayıldığı için geçiş sırasındaki blok üretilmeyen kısa duraklama çalışma süresine mal olmaz.

Bir düğümün çalışma süresini `GET /qorechain/lightnode/v1/nodes` içindeki `uptime` alanından okuyun (20 Aralık 2026'da testnet'te kontrol edildi). Aynı kalan değerler: heartbeat aralığı 1,000 blok, tolerans 100 blok, asgari çalışma süresi 0.80 (20 Aralık 2026'da testnet'te `/qorechain/lightnode/v1/params` üzerinden canlı okundu) ve düğüm başına 30 günde en fazla 2,000 QOR (`/reward_pool` içindeki `max_reward_per_month_per_node`, aynı tarih).

## Ödüller nasıl işler {#how-rewards-work}

### Kredilendirme

Her 100 blokta bir zincir, uygun her node'u (aktif olan, en az minimum delege edilmiş stake'e ve en az minimum uptime'a sahip olan) biriken tutardan payıyla kredilendirir; bu pay (önceki uzlaşmadan bu yana geçen süreye orantılı olarak 30 günde en fazla 2,000 QOR), [%3 hafif-node ödül payı](/light-node/overview#the-3-light-node-reward-share) bölümünde açıklandığı gibi node başına sınırlandırılır. Tutar, node'un `accumulated_rewards` değerine eklenir. Şununla okuyun:

```bash
curl -s https://api.qore.host/qorechain/lightnode/v1/rewards/<operator-address>
# or: qorechaind query lightnode rewards <operator-address>
```

(Testnet için `https://api-testnet.qore.host` kullanın.)

### Talep etme

Kredilendirilen ödüller, siz talep edene kadar node kaydında kalır. Node bunları sizin için talep edebilir: `[delegation]` altında `auto_claim = true` ayarlayın; daemon, biriken hafif-node ödülleri `min_reward_claim` değerini (varsayılan `1000000` uqor, 1 QOR) aştığında bunları operatör hesabına talep eder ve her `compound_interval` (varsayılan `1h`; 3.1.14'ten itibaren 10 dakikanın altındaki bir değer 10 dakikaya yükseltilir) aralığında kontrol eder ve 6 saatte en fazla bir talep gönderir. Talebi heartbeat'lerle aynı şekilde imzalar (yerel olarak veya `qorechaind` alternatifi aracılığıyla). Otomatik talep **varsayılan olarak kapalıdır** ve yalnızca talep eder: node asla yeniden delege etmez veya stake'i taşımaz.

`qorechaind` ile elle talep etmek için (operatör anahtarı bir `qorechaind` keyring'inde ve post-kuantum anahtar `lightnode-sx keys export <key-name> --out ~/.qorechaind/pqc/<key-name>.dilithium` ile dışa aktarılmış olarak) bir generate-then-cosign çifti kullanın:

```bash
qorechaind tx lightnode claim-rewards --from operator --chain-id <chain-id> --node https://rpc.qore.host --gas 300000 --fees 30000uqor --generate-only > claim.json
qorechaind tx pqc cosign claim.json --from operator --pqc-key <key-name> --chain-id <chain-id> --node https://rpc.qore.host
```

`qorechaind tx lightnode deregister` kaydı kaldırır ve hâlâ kredilendirilmiş olan her şeyi öder; kayıt ücreti iade edilmez.

### Delegasyon takibi ve stake uyarıları {#delegation-alerts}

Node, operatör hesabının delegasyonlarını zincirden başlangıçta ve ardından her beş dakikada bir yansıtır. Stake'i asla taşımaz: delegasyonları kendi cüzdanınızdan değiştirin. Neyi uyardığı, hafif node sürümüne bağlıdır:

- **3.1.11 ve sonrası (`rebalance_enabled = true` ile, varsayılan).** Delege ettiğiniz bir validatör hapsedildiğinde (jailed), aktif kümede olmadığında ve bonded stake'iniz `min_delegated_stake` değerinin (1,000 QOR) altına düştüğünde uyarır. Üç durumda da zincir node'u kredilendirmeyi durdurur ve herhangi bir mesaj vermez. Uyarı ortaya çıktığında, sürdüğü sürece saatlik olarak ve ortadan kalktığında bir kez kaydedilir.
- **İtibar puanı (3.1.12).** Node ayrıca delege edilen her validatörün puanını `GET /qorechain/reputation/v1/validator/<valoper>` üzerinden okur ve `min_reputation` değerinin (varsayılan `0.5`) altındaysa uyarır. Zincirin henüz puanlamadığı bir validatör (`404`) atlanır. Her iki ağ da bu rotayı şimdi sunar: testnet zaten sunuyordu ve **mainnet bunu zincir v3.2.6'dan (4 Kasım 2026) beri sunuyor; o gün kontrol edildi, rota bağlı bir validatör için bir puanla 200 yanıtı verdi; 30 Ekim'de ise "Not Implemented" yanıtı veriyordu**. Bir rota sunulana kadar node, puanların yayımlanmadığını bir kez not eder ve altı saatte bir yeniden sorar.
- **3.1.10 ve öncesi.** İtibar kontrolü hiç çalışmadı: beş dakikada bir "failed to check reputation" kaydediyordu ve hiçbir uyarı üretmiyordu. Bu sürümlerde uyarılara güvenmeyin; 3.1.16'yı bir kez elle kurun (bkz. [SX Edition: güncelleme](/light-node/sx-edition#updating)).

`[delegation]` içindeki `validators` ve `split_weights` seçenekleri kabul edilir ancak şu anda kullanılmamaktadır.

### Ödülleri ve delegasyonları inceleme

```bash
lightnode-sx validators   # the bonded validator set
lightnode-sx delegation   # the operator account's delegations, as mirrored by the running daemon
lightnode-sx rewards      # the operator account's pending staking rewards
```

3.1.6'dan beri bu komutlar ve UX **Delegation** görünümü `operator_address` içindeki hesabı okur. `rewards`, hafif-node ödüllerini değil, delegasyonlarınızdan gelen **staking** ödüllerini gösterir. Her şeyi doğrudan zincirden okumak için:

```bash
curl -s https://api.qore.host/cosmos/staking/v1beta1/delegations/<operator-address>
curl -s https://api.qore.host/cosmos/distribution/v1beta1/delegators/<operator-address>/rewards
curl -s https://api.qore.host/qorechain/lightnode/v1/rewards/<operator-address>   # light-node rewards
```

## İzleme

Node'u sağlıklı tutmak, onu ödüllere uygun tutan şeydir. İzlenmeye değer üç şey vardır.

### Telemetri

Gerçek zamanlı telemetri; validatörleri, konsensüsü/ağı, köprüyü ve tokenomiği kapsar; her biri kendi aralığında yenilenir (`config.toml` içindeki `[telemetry]` altında yapılandırılır). CLI üzerinden:

```bash
lightnode-sx status    # node and light-client sync status
lightnode-sx network   # recent synced headers and latest height
```

UX sürümü aynı veriyi **Overview**, **Network**, **Bridge** ve **Tokenomics** görünümlerinde canlı olarak sunar — bkz. [UX Edition](/light-node/ux-edition).

### Senkronizasyon ve heartbeat sağlığı

`status` komutu zincir kimliğini, en son blok yüksekliğini, zincirin yetişip yetişmediğini, hafif istemcinin senkronize olduğu yüksekliği ile senkronizasyon durumunu, `Signer` bilgisini (yerel, `qorechaind` veya nedeniyle birlikte kullanılamıyor) ve — `operator_address` ayarlandıktan sonra — `Licence` ve `Registration` durumunu (node'un durumu ve son heartbeat yüksekliği dahil) bildirir. **Ücret uyarısı (3.1.13).** Her heartbeat'ten sonra ve zincir bir heartbeat'i yetersiz bakiye nedeniyle reddettiğinde, operatör hesabının harcanabilir bakiyesi 3 günden az heartbeat'i karşılıyorsa node günlüğe bir uyarı yazar. Uyarı kalan heartbeat sayısını, kalan günleri ve günlük gereken uqor miktarını verir. Bu uyarıyı gördüğünüzde hesaba bakiye yükleyin: ödeyemeyen bir node heartbeat göndermeyi bırakır ve inaktif hale gelir. Kayıtlı, senkronize ve çalışan bir node, **heartbeat canlılık kanıtları** göndermeye devam eder ve böylece ödüllere uygun kalır. Bu heartbeat'ler, zincirin varsayılan olarak PQC gerektirmesiyle tutarlı biçimde bir **PQC-eş-imzalı (PQC-cosigned) işlem hattı** (hibrit Dilithium-5 / ML-DSA-87) aracılığıyla üretilir — hattın nasıl çalıştığı ve node'un imzalayıcısını nasıl seçtiği için bkz. [Kayıt ve Lisanslama](/light-node/registration-and-licensing#pqc-cosigned-heartbeat-pipeline). `status` node'un takıldığını veya senkronize olmadığını gösteriyorsa, canlılığını kanıtlamakta başarısız olabilir — uygunluk etkilenmeden önce araştırın.

### Öz-test sağlığı

Kriptografik yığında bir sorundan şüpheleniyorsanız, PQC öz-testini istediğiniz zaman çalıştırabilirsiniz:

```bash
lightnode-sx selftest
```

Bu, anahtar üretimi → imzalama → doğrulama → kurcalama tespiti (beş kontrol) sırasını çalıştırır ve herhangi bir başarısızlıkta sıfırdan farklı bir kodla çıkar. Bu, node sorunlarını teşhis ederken post-kuantum imzalama yığınındaki bir sorunu ekarte etmenin en hızlı yoludur. Tam öz-test dökümü için bkz. [SX Edition](/light-node/sx-edition).

### Zincir sorguları {#chain-queries}

Temel URL'ler: `https://api.qore.host` (mainnet) ve `https://api-testnet.qore.host` (testnet).

| Sorgu | Döndürür |
| --- | --- |
| `GET /qorechain/lightnode/v1/params` | Kayıt ücreti, heartbeat aralığı ve ek süresi, minimum delege edilmiş stake, ödül payı, minimum uptime, node sınırı. |
| `GET /qorechain/lightnode/v1/stats` | Kayıtlı ve aktif node sayıları, kredilendirilen toplam ödül. |
| `GET /qorechain/lightnode/v1/node/{address}` | Bir node'un kaydı (`status`, `last_heartbeat`, `total_heartbeats`, `expected_heartbeats`, `accumulated_rewards`). |
| `GET /qorechain/lightnode/v1/rewards/{address}` | Kredilendirilmiş ve henüz talep edilmemiş ödüller. |
| `GET /qorechain/lightnode/v1/reward_pool` | Modül bakiyesinin rezerv, kredilendirilmiş ödüller ve sonraki ödeme arasında nasıl bölündüğü; node başına sınırları içerir (`max_reward_per_month_per_node` ve önceki `max_reward_per_block_per_node`). |
| `GET /qorechain/license/v1/check/{address}/lightnode_operator` | Bir adresin aktif bir lisansa sahip olup olmadığı. |

## Sırada ne var

- [Kayıt ve Lisanslama](/light-node/registration-and-licensing) — kayıt olun ve canlı kalın.
- [Tokenomics](/architecture/tokenomics) — tam ödül ve yakma modeli.
