---
slug: /getting-started/connecting-to-testnet
title: Test Ağına Bağlanma
sidebar_label: Test Ağına Bağlanma
sidebar_position: 4
---

# Test Ağına Bağlanma

Düğümünüzü doğru genesis dosyası, eşler ve ağ ayarlarıyla yapılandırarak canlı QoreChain Diana test ağına katılın.

:::note
Bu sayfa **`qorechain-diana`** test ağını (EVM zincir kimliği **9800**) kapsar. Ana ağ (**`qorechain-vladi`**, EVM zincir kimliği **9801**; ilk olarak 7 Haziran 2026'da başlatıldı; mevcut zincirin ilk bloğu 29 Haziran 2026) 22 Aralık 2026'dan beri **v3.3.0** sürümünü çalıştırır ve ayrı genesis, eşler ve bağlantı ayrıntılarını içeren kendine ait **Ana Ağa Bağlanma** sayfasına sahiptir. Test ağı onu ilk aldı: 8 Aralık 2026'dan beri (11,529,500 yüksekliği) **v3.3.0** sürümünü çalıştırmaktadır; bundan önce 24 Kasım'dan itibaren v3.2.10 çalışıyordu (20 Kasım'dan itibaren v3.2.9, 12 Kasım'dan itibaren v3.2.8, 6 Kasım'dan itibaren v3.2.7 ve 27 Ekim'den itibaren v3.2.6 çalıştırıyordu); sürüm manifestosu [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) adresindedir.
:::

## Genel Uç Noktalar

Yalnızca **test ağını sorgulamanız veya işlem yayınlamanız** gerekiyorsa, genel uç noktaları kullanın:

| Hizmet | URL |
|---|---|
| Konsensüs RPC | `https://rpc-testnet.qore.host` (WebSocket: `wss://rpc-testnet.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm-testnet.qore.host` (zincir kimliği `9800`) |
| EVM WebSocket | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (Solana uyumlu) | `https://svm-testnet.qore.host` |
| Blok gezgini | [explore.qore.network](https://explore.qore.network) (Testnet'e geçiş yapın) |

Test ağı QOR'u [Panel Musluğu](/dashboard/faucet) üzerinden edinilebilir; musluk ayrıca yalnızca test ağına özel [Fest test tokenlerini](/dashboard/faucet#fest-tokens) (fUSD, fETH, fBTC; değersiz) da gönderebilir.

Test ağı için tek bir genel EVM JSON-RPC vardır. Sonuçları bağımsız olarak kontrol etmek için kendi düğümünüzü çalıştırın: bkz. [SSS](/appendix/faq#testnet-second-evm-rpc).

Genel ana makineler paylaşımlıdır ve sınırları vardır (istek hızı, SVM RPC boyutları, EVM filtreleri); `eth_call` ve gas tahmini EVM JSON-RPC ana makinesi üzerinden yapılır. Bkz. [Genel uç noktalardaki sınırlar](/appendix/networks#public-limits).

---

## Kurulum

Güncel test ağı ikili dosyası, genesis, eşler ve state-sync güven noktası için tek doğru kaynak, `https://download.qore.host/testnet/latest.json` adresinde canlı olarak yenilenen **test ağı manifestosudur**. Ana ağ manifestosuyla aynı yapıya sahiptir, dolayısıyla kurulum adımları aynıdır — bir sürümü veya sağlama toplamını koda gömmek yerine manifestoyu indirin ve içindeki değerleri kullanın:

```bash
curl -s https://download.qore.host/testnet/latest.json -o latest.json
jq -r '.version, .minCompatible, .upgradeHeight' latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib

qorechaind init my-node --chain-id qorechain-diana
```

Test ağı, governance önerileri aracılığıyla koordineli yükseltmeler alır; bu nedenle manifestosunda bir `upgradeHeight` bulunur ve `minCompatible` güncel sürüme eşittir. Şimdi katılan bir düğümün manifestodaki sürüme, yani **v3.3.0**'a ihtiyacı vardır (yükseklik 11,529,500, hızlandırılmış test ağı yönetişim önerisi 73, 8 Aralık 2026). 11 Aralık 2026'da okunduğunda manifestoda `version` 3.3.0, `minCompatible` 3.3.0 ve `upgradeHeight` 11529500 vardı ve ikili dosyası `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` idi (109,289,458 bayt, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Paketin `lib/` klasörünün tamamını kopyalayın ve `version`, `minCompatible`, `upgradeHeight` değerlerini ve paketin adını, boyutunu ve sha256'sını manifestodan okuyun. 29 Kasım 2026'da (v3.2.10) manifesto `version` 3.2.10, `minCompatible` 3.2.10 ve `upgradeHeight` 10654800 gösteriyordu ve ikili dosyası `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` idi (111,890,694 bayt, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`). 12 Kasım 2026'da (v3.2.8) manifesto `version` 3.2.8, `minCompatible` 3.2.8 ve `upgradeHeight` 9929500 gösteriyordu ve ikili dosyası `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` idi (107.091.599 bayt, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Başvuru için, 7 Kasım 2026'da (v3.2.7) manifesto `version` 3.2.7, `minCompatible` 3.2.7 ve `upgradeHeight` 9594600 gösteriyordu ve ikili dosyası `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` idi (99.472.930 bayt, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Sistem saatini NTP ile senkronize tutun.

**Hâlâ v3.2.7 üzerindeki düğüm.** 9.929.500 yüksekliğinde durur. `qorechaind` dosyasını değiştirin ve v3.2.8 paketinin `lib/` klasörünün tamamını kopyalayın (mevcut kütüphanelerin yanına bir kütüphane ekler), ardından yeniden başlatın: durum korunur ve yeniden senkronizasyon gerekmez.

| Sürüm | Test ağı yüksekliği | Uygulanma tarihi |
| --- | --- | --- |
| v3.2.2 | 6.905.034 | 2 Ekim 2026 |
| v3.2.3 | 8.003.746 | 15 Ekim 2026 |
| v3.2.4 | 8.337.253 | 19 Ekim 2026 |
| v3.2.5 | 8.890.800 | 26 Ekim 2026 |
| v3.2.6 | 8.970.638 | 27 Ekim 2026 (16:58 UTC) |
| v3.2.7 | 9.594.600 | 6 Kasım 2026 (yaklaşık 15:00 UTC) |
| v3.2.8 | 9.929.500 | 12 Kasım 2026 (yaklaşık 03:35 UTC) |
| v3.2.9 | 10.424.000 | 20 Kasım 2026 (yaklaşık 08:58 UTC) |
| v3.2.10 | 10.654.800 | 24 Kasım 2026 (yaklaşık 07:32 UTC) |
| v3.3.0 | 11,529,500 | 8 Aralık 2026 (yaklaşık 22:33 UTC) |

Test ağı her sürümü ana ağdan önce alır. Ana ağ v3.2.4'ü 23 Ekim 2026'da 3.742.566 yüksekliğinde, v3.2.5'i 29 Ekim 2026'da 3.906.833 yüksekliğinde (yönetişim önerisi 14), v3.2.6'yı 4 Kasım 2026'da 4.020.000 yüksekliğinde (yönetişim önerisi 15), v3.2.7'yi 12 Kasım 2026'da 4.164.600 yüksekliğinde (yönetişim önerisi 16), v3.2.8'i 18 Kasım 2026'da 4.273.000 yüksekliğinde (yönetişim önerisi 17), v3.2.9'u 26 Kasım 2026'da 4.420.000 yüksekliğinde (yönetişim önerisi 18), v3.2.10'u 9 Aralık 2026'da 4,653,500 yüksekliğinde (yönetişim önerisi 21) ve v3.3.0'ı 22 Aralık 2026'da 4,881,500 yüksekliğinde (yönetişim önerisi 22) uyguladı. Test ağı v3.3.0'ı ilk aldı, 8 Aralık 2026'da. 11,572,700 bloğundan itibaren (9 Aralık 2026) bir test ağı doğrulayıcısı Ed25519'un yanında ML-DSA-65 ile de imzalamak zorundadır; ana ağ doğrulayıcıları da 4,924,700 bloğundan (24 Aralık 2026) itibaren aynısını yapmak zorundadır. Manifestolar ayrıdır; bu yüzden ikili dosyayı asla iki ağ arasında kopyalamayın (eklemeler [Sürüm Geçmişi](/appendix/version-history#v330) sayfasında listelenmiştir).

---

## Genesis'i İndirin

Yerel genesis dosyanızı, yukarıda indirilen manifestodaki URL ve SHA-256'yı kullanarak resmi test ağı genesis dosyasıyla değiştirin:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

Aynı dosya, zincirin kendisi tarafından da canlı olarak sunulur:

```bash
curl -s https://rpc-testnet.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

Bu dosya; doğrulayıcı kümesi, token tahsisleri ve modül parametreleri dahil olmak üzere Diana test ağının başlangıç durumunu tanımlar.

:::note Test ağı yerinde yükseltilir
Diana, 1 Temmuz 2026'dan beri kesintisiz çalışmaktadır ve ana ağ gibi governance önerileriyle yükseltilir. Test ağı bir hazırlık (staging) ağıdır ve önceden haber verilmeden sıfırlanabilir: düğümünüz senkronize olmayı bırakırsa manifestoyu ve Discord duyurularını kontrol edin, ardından genesis'i yeniden indirin ve temiz bir veri dizininden başlayın. Genel sentry yalnızca son blokları tutar, bu nedenle yeni bir düğüm genesis'ten itibaren yeniden oynatmak yerine (aşağıdaki) state-sync kullanmalıdır.
:::

---

## Eşleri Yapılandırın

Düğüm kimliklerini ve ana makineleri koda gömmek yerine güncel eş ve seed listelerini manifestodan okuyun:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

`~/.qorechaind/config/config.toml` dosyasını açın ve `persistent_peers` (ve `seeds`) alanlarını bu değerlere ayarlayın:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Ayrıca `~/.qorechaind/config/app.toml` dosyasında ücret tabanını ayarlayın (test ağı, ana ağ ile aynı **0.1uqor** minimum gaz fiyatını kullanır):

```toml
minimum-gas-prices = "0.1uqor"
```

### Önerilen Ayarlar

Tam bir düğüm blok süresini seçmez — bunu doğrulayıcılar belirler (test ağı şu anda yaklaşık her 1,5 saniyede bir blok üretir). Bir doğrulayıcı işletmiyorsanız ve doğrulayıcı grubu tarafından size değerler verilmediyse konsensüs zaman aşımlarını varsayılan değerlerinde bırakın. Genel bir RPC düğümü için `config.toml` içinde yararlı bir mempool ayarı:

```toml
[mempool]
size = 5000
```

---

## Hızlı Önyükleme (State Sync)

Manifestonun `stateSync` alanı, düzenli olarak yenilenen bir güven yüksekliği/özet (hash) çifti taşır:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

`config.toml` içindeki `[statesync]` bölümünü bu değerlerle ve manifestodaki `rpcServers` ile ayarlayın. Tam iş akışı için [Düğüm Çalıştırma](/developer-guide/running-a-node) sayfasına bakın.

### `trust_pq_hash` değerini ayarlayın {#trust-pq-hash}

Test ağında state sync ayrıca `[statesync]` içinde `trust_pq_hash` gerektirir: bu olmadan yeni bir düğüm başlamayı reddeder. Manifesto bu değeri taşımaz ve herkese açık katılım betiği de ayarlamaz, bu yüzden elle ekleyin. Güven yüksekliği 11,572,700 veya sonrası olmalıdır. Değer, güven yüksekliğinizdeki `pq_commit` rotasından alınan `keys.binding` değerinin (64 baytın base64 hali) son 32 baytıdır ve 64 onaltılık karakter olarak yazılır:

```bash
curl -s "https://rpc-testnet.qore.host/pq_commit?height=${TRUST_HEIGHT}" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<the 64 hex characters>"
```

Rota ve yanıtının biçimi 11 Aralık 2026'da canlı uç noktadan okundu. Bu sayfa için bu değerle bir düğüm başlatılmadı.

---

## Düğümü Başlatın

Ağ ile senkronizasyona başlamak için düğümünüzü çalıştırın:

```bash
./qorechaind start
```

Düğüm eşlere bağlanır ve blokları indirmeye başlar (genesis'ten veya state-sync kullanıyorsanız güven yüksekliğinden itibaren). İlk senkronizasyon süresi, güncel zincir yüksekliğine ve ağ hızınıza bağlıdır.

---

## Senkronizasyon Durumunu Kontrol Edin

Düğümünüzün en son bloğa yetişmekte olduğunu doğrulayın:

```bash
curl localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — Düğüm hâlâ senkronize oluyor. Yetişmesini bekleyin.
* `false` — Düğüm tamamen senkronize olmuş ve yeni blokları işliyor.

En son blok yüksekliğini de kontrol edebilirsiniz:

```bash
curl localhost:26657/status | jq '.result.sync_info.latest_block_height'
```

---

## İzleme

QoreChain, düğüm sağlığını ve performansını izlemek için çeşitli uç noktalar sunar.

### Prometheus Metrikleri

Ham metrikler şu adreste mevcuttur:

```
http://localhost:26660/metrics
```

Bu metrikler, Prometheus uyumlu herhangi bir toplayıcı tarafından toplanabilir (scrape).

### Grafana Panoları

Docker Compose üzerinden çalıştırıyorsanız, Grafana şu adreste kullanılabilir:

```
http://localhost:3001
```

İlk oturum açışta, istendiğinde kendi kimlik bilgilerinizi ayarlayın — varsayılanları olduğu gibi bırakmayın. Önceden yapılandırılmış panolar; blok üretimini, işlem hacmini, eş bağlantılarını ve kaynak kullanımını görüntüler.

### REST Sağlık Kontrolü

REST API, hızlı bir durum uç noktası sağlar:

```
http://localhost:1317
```

---

## Port Referansı

| Port    | Protokol  | Açıklama                                        |
| ------- | --------- | -------------------------------------------------- |
| `26657` | TCP       | RPC — işlemleri sorgulama ve yayınlama             |
| `26656` | TCP       | P2P — eşler arası ağ iletişimi           |
| `1317`  | HTTP      | REST API — zincir durumunu HTTP üzerinden sorgulama              |
| `9090`  | gRPC      | gRPC API — programatik zincir erişimi               |
| `8545`  | HTTP      | EVM JSON-RPC — Ethereum uyumlu RPC (zincir kimliği `9800`) |
| `8546`  | WebSocket | EVM WebSocket — gerçek zamanlı EVM olay abonelikleri  |
| `8899`  | HTTP      | SVM RPC: Solana uyumlu RPC (SVM işlem şeridi test ağında açıktır; bkz. [Test Ağında SVM](/developer-guide/svm-testnet-v329)) |
| `26660` | HTTP      | Prometheus metrik uç noktası                        |

---

## Sonraki Adımlar

* [Cüzdan Kurulumu](/getting-started/wallet-setup) — Test ağı için bir cüzdan yapılandırın
* [İlk İşleminiz](/getting-started/first-transaction) — İlk QOR transferinizi gönderin
