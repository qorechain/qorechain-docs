---
slug: /user-guide/bridging-assets
title: Varlıkları Köprüleme
sidebar_label: Varlıkları Köprüleme
sidebar_position: 5
---

# Varlıkları Köprüleme

Varlıklar QoreChain ile diğer ağlar arasında iki yolla taşınabilir: Cosmos ekosistemi zincirleri için **IBC** üzerinden ve Ethereum, Base, BNB Chain ve Solana için QoreChain Köprüsü olan **QCB** üzerinden. Bu sayfa her birinin bugün nerede durduğunu ve IBC'nin testnet'te nasıl çalıştığını açıklar. QCB'nin nasıl çalıştığı kendi sayfasındadır: [QCB: Kendi Hafif İstemcilerine Sahip QoreChain Köprüsü](/developer-guide/qcb-bridge).

:::caution Mainnet'te açık değil
Mainnet `qorechain-vladi`'de **açık IBC kanalı ve açık QCB rotası yoktur**. İkisi de v3.3.0'a yerleşiktir ve mainnet'te yönetişim yoluyla adım adım açılır. Testnet `qorechain-diana`'da herkese açık test ağlarına giden on açık ICS-20 kanalı ve yatırmaları kapalı, hâlâ `pending` durumunda dört QCB rotası vardır (20 Aralık 2026'da kontrol edildi). Bu sayfadaki hiçbir şey gerçek değer taşımaz.
:::

:::note
Aşağıdaki komutlar **`qorechain-diana`** testnet'ini (EVM chain ID **9800**) kullanır. Mainnet **`qorechain-vladi`**'dir (EVM chain ID **9801**); ikisi de v3.3.0 çalıştırır. Uç noktalar için [Ağlar](/appendix/networks) sayfasına bakın.
:::

---

## Bağlantıya Genel Bakış {#connection-overview}

| Protokol | Hedef | Durum |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Cosmos ekosistemi zincirleri | Testnet'te on test kanalı; mainnet'te hiçbiri yok |
| **QCB** (QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | v3.3.0'a yerleşik; testnet'te rotalar `pending`, mainnet'te kapalı |

---

## IBC

IBC tasarımın bir parçasıdır (Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). Mainnet'te IBC kanalı veya istemcisi yoktur; dolayısıyla orada transfer yapılabilecek bir şey yoktur. Testnet'te herkese açık test ağlarına giden on açık ICS-20 kanalı vardır: Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora ve ixo (11 Aralık 2026'da kontrol edildi).

### v3.2.6'daki IBC eklemeleri {#ibc-testnet-v326}

Üç IBC özelliği v3.2.6 ile geldi: testnet'te 27 Ekim 2026'dan, mainnet'te 4 Kasım 2026'dan beri; mainnet'te yönetişim önerisi 15 bunları protokol özellikleri olarak etkinleştirdi (`/qorechain/pqc/v1/protocol_features` altındaki mainnet listesi `ibc-rate-limit`, `ibc-packet-forward` ve `ibc-wasm-light-client` değerlerini etkin gösterir ve `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` 4 Kasım 2026'da kontrol edildiğinde boş bir listeyle `200` yanıtı verdi). Etkin olmak kullanımda olmak anlamına gelmez: mainnet'te hâlâ IBC istemcisi veya kanalı yoktur ve aşağıdaki ayarlar daha sonra ayrı yönetişim oylamalarıyla yapılır:

* **IBC hız sınırı.** Yönetişim, IBC transferleri için kanal başına bir kota belirleyebilir (saat cinsinden bir pencere başına arzın tam sayı yüzdesi). Bu **otomatik değildir**: boş küme sınırsız anlamına gelir. Mainnet'te sınır yoktur; testnet, kanallarının her birinde QOR'u 24 saatte arzın %1'i ile sınırlar. İletilen bir paket her iki kanalda da ücretlendirilir ve bir iade kotayı geri verir. Bu, [Güvenlik Modeli](#security-model) altında anlatılan köprü devre kesicilerinden ayrıdır.
* **Paket iletme (forwarding).** IBC v1 üzerinden gelen bir transfer, başka bir zincire gönderilmek üzere `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` biçiminde bir memo taşıyabilir; bir atlama başarısız olursa göndericiye iade yapılır. Yeniden deneme yoktur ve bir atlama varsayılan olarak 10 dakika sonra zaman aşımına uğrar. Varışta ERC-20'ye dönüşen bir token iletilemez.
* **08-wasm hafif istemcileri.** Bir wasm hafif istemci ikilisini saklamak, taşımak ve kaldırmak yalnızca yetkili makama aittir ve izin verilen istemci türleri, yönetişim `08-wasm` ekleyene kadar yalnızca standart istemciyi içerir.

Sınırları `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` ile okuyun (11 Aralık 2026'da mainnet'te `{"rate_limits":[]}`, testnet'te ise kanal başına bir `uqor` sınırı).

**Hangi ağda ne var (11 Aralık 2026'da kontrol edildi).**

| | Mainnet `qorechain-vladi` (v3.3.0) | Testnet `qorechain-diana` (v3.3.0) |
|---|---|---|
| ICS-20 transferi (IBC v1) | Yerleşik, ancak açık kanal yok | Yerleşik, on kanal açık |
| IBC hız sınırı | Etkin, ayarlı sınır yok (sorgu `200` ve boş liste döndürür) | Her kanalda 24 saatte %1 QOR sınırı |
| Paket iletme | Protokol özelliği olarak etkin; üzerinden iletilecek kanal yok | Mevcut (yalnızca IBC v1) |
| 08-wasm hafif istemcileri | Protokol özelliği olarak etkin; sağlama toplamı listesi boş, yönetişim `08-wasm`'a izin verene kadar wasm istemcisi yok | Mesaj kümesi var; yönetişim `08-wasm`'a izin verene kadar hiçbir wasm istemcisi oluşturulamaz |

### Testnet'teki test kanalları {#ibc-test-channel}

Testnet'te on açık transfer kanalı vardır: `channel-0` ile `channel-9` arası (port `transfer`, sürüm `ics20-1`). Aşağıdaki örnekler, karşı tarafı Cosmos Hub testnet'i (zincir kimliği `provider`, kanal `channel-600`) olan `channel-0` kanalını kullanır. Güncel kanalları ve denom'ları şunlarla okuyun:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

Test kanalında göndermek için transferi oluşturun, ardından hibrit imzayı diğer yerel şerit işlemleri gibi ekleyin:

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Bunlar test ağları arasındaki kanallardır; token'ların değeri yoktur. Bir paketin teslim edilmesi için kanal için çalışan bir relayer gerekir. Kendi relayer'ınızı [QORel](/qorel/overview) ile çalıştırabilirsiniz; bu kılavuz QoreChain tarafından işletilen bir relayer hizmeti vaat etmez, bu yüzden bir transfer beklemede kalabilir. Yukarıdaki komutları mainnet'te kullanmayın: mainnet'te açık kanal yoktur ve işlem başarısız olur.

---

---

## QCB: nerede okunur {#qcb}

QCB, diğer zinciri QoreChain'in kendi hafif istemcileriyle doğrular ve her yatırma için kuantum sonrası bir onay komitesi gerektirir. Önce gelen yatırmalar açılır; giden transferler ve sarılmış QOR harici bir denetimden sonrasına kadar kapalı kalır. Tam açıklama, bir rota açıldığında kullanıcı akışı ve güvenlik özellikleri [QCB: Kendi Hafif İstemcilerine Sahip QoreChain Köprüsü](/developer-guide/qcb-bridge) sayfasındadır. Mimari arka plan: [Bridge Architecture](/architecture/bridge-architecture).

## Güvenlik {#security-model}

Köprünün güvenlik sınırları, gecikmeleri ve devre kesicisi [QCB sayfasında](/developer-guide/qcb-bridge) anlatılmıştır. IBC'nin yönetişim tarafından belirlenen, ayrı ve kendine ait bir hız sınırı vardır ([yukarıya](#ibc-testnet-v326) bakın).

## Köprü durumunu sorgulama {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

Aynı veriler `/qorechain/bridge/v1/` altında REST üzerinden de sunulur ([Bridge Architecture](/architecture/bridge-architecture#rest-api-endpoints) sayfasına bakın). Bir rotaya güvenmeden önce her zaman canlı durumu okuyun: bir rota yalnızca durumu `pending` olmadığında kullanılabilir.
