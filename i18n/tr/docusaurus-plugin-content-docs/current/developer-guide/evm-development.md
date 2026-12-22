---
slug: /developer-guide/evm-development
title: EVM Geliştirme
sidebar_label: EVM Geliştirme
sidebar_position: 2
---

# EVM Geliştirme

QoreChain, QoreChain EVM Motoru üzerinde EVM uyumlu bir yürütme ortamı çalıştırır ve bu sayede tanıdık araçları kullanarak Solidity akıllı sözleşmelerini dağıtmanıza ve onlarla etkileşime geçmenize olanak tanır. EVM modülü, standart Ethereum geliştirme iş akışlarını destekleyen bir JSON-RPC arayüzünü **8545 portunda** (WebSocket için **8546** portunda) sunar.

:::note
Aşağıdaki örnekler, ilk olarak 7 Haziran 2026'da başlatılan (mevcut zincirin ilk bloğu 29 Haziran 2026) ve **v3.3.0** düğüm sürümünü çalıştıran (22 numaralı yönetişim önerisiyle 22 Aralık 2026'da 4.881.500 yüksekliğinde uygulandı; v3.2.10, 21 numaralı hızlandırılmış yönetişim önerisiyle 9 Aralık 2026'da 4.653.500 yüksekliğinde uygulanmıştı; v3.2.9, öneri 18 ile 26 Kasım 2026'da 4.420.000 yüksekliğinde uygulanmıştı; v3.2.8, öneri 17 ile 18 Kasım 2026'da 4.273.000 yüksekliğinde uygulanmıştı; v3.2.7, öneri 16 ile 12 Kasım 2026'da 4.164.600 yüksekliğinde uygulanmıştı; v3.2.6, öneri 15 ile 4 Kasım 2026'da 4.020.000 yüksekliğinde uygulanmıştı; v3.2.5, 29 Ekim 2026'da 3.906.833 yüksekliğinde ve v3.2.4, 23 Ekim 2026'da 3.742.566 yüksekliğinde ve v3.2.3, 20 Ekim 2026'da 3.662.051 yüksekliğinde uygulanmıştı) **`qorechain-vladi`** ana ağını (EVM zincir kimliği **9801**) hedef almaktadır. **`qorechain-diana`** test ağı 8 Aralık 2026'dan beri (yükseklik 11.529.500, 73 numaralı hızlandırılmış test ağı önerisi) **v3.3.0** çalıştırır (v3.2.4: 19 Ekim 2026'da 8.337.253 yüksekliğinden beri, v3.2.5: 26 Ekim'de 8.890.800 yüksekliğinde, v3.2.6: 27 Ekim'de 8.970.638 yüksekliğinde, v3.2.7: 6 Kasım'da 9.594.600 yüksekliğinde, v3.2.8: 12 Kasım'da 9.929.500 yüksekliğinde, v3.2.9: 20 Kasım'da 10.424.000 yüksekliğinde, v3.2.10: 24 Kasım'da 10.654.800 yüksekliğinde, v3.3.0: 8 Aralık'ta 11.529.500 yüksekliğinde); orada EVM zincir kimliği **9800**'ü kullanın. Bu sayfa ağlar arasında farklılık gösteren bir şeyi (testnet precompile'ları, Fest test token'ları) anlattığında bunu belirtir. Kod örnekleri, kendi çalıştırdığınız bir düğüm için `http://localhost:8545` adresini kullanır; herkese açık ana ağ uç noktası `https://evm.qore.host`, test ağı uç noktası ise `https://evm-testnet.qore.host` adresidir.
:::

:::caution Bir EVM işlemi, kayıtlı bir PQC anahtarı ve açık bir yetkilendirme penceresi gerektirir
v3.2.0 yükseltmesinden itibaren (ana ağ yüksekliği 2.981.742, test ağı yüksekliği 5.920.000) EVM şeridi (lane), bir işlemi yalnızca **(1) kayıtlı bir ML-DSA-87 kuantum-sonrası anahtarına** ve **(2) o işlem için hâlâ yer bulunan açık bir EVM yetkilendirme penceresine** sahip bir hesaptan kabul eder. Sıradan araçlarla (MetaMask, ethers.js, Hardhat, Foundry) imzalarsınız, ancak kayıtlı bir anahtar ve açık bir pencere olmadan `eth_sendRawTransaction` reddedilir (codespace `pqc`, kod 26, 27 veya 28). Okumalar, `eth_call` ve gas tahmini bunların hiçbirine ihtiyaç duymaz. Aşağıdaki [EVM yetkilendirme penceresi](#evm-window) bölümüne ve [İlk İşleminiz](/getting-started/first-transaction#evm-window) sayfasındaki adım adım anlatıma bakın.

v3.2.2'den beri ana ağda iki kural daha geçerlidir: **korumasız (EIP-155 öncesi) işlemler reddedilir**, hem düğümün mempool'unda hem de blok yürütmede; bu yüzden bir zincir kimliğiyle imzalayın (günümüzün tüm cüzdanları ve kütüphaneleri bunu yapar); ve **modül hesapları EVM üzerinden sahiplenilemez**.
:::

---

## JSON-RPC Uç Noktası

| Özellik               | Değer                                      |
| ---------------------- | ------------------------------------------ |
| Varsayılan URL          | `http://localhost:8545`                    |
| WebSocket URL           | `ws://localhost:8546`                      |
| Desteklenen ad alanları | `eth_`, `web3_`, `net_`, `txpool_`          |
| Zincir kimliği (ana ağ) | `9801` (`qorechain-vladi`)                 |
| Zincir kimliği (test ağı) | `9800` (`qorechain-diana`)               |
| Para birimi sembolü     | `QOR`                                      |

QoreChain'e özgü okumalar REST üzerinden (`api.qore.host`) sunulur. [Aşağıda](#custom-qor_-namespace) açıklanan `qor_` JSON-RPC ad alanı genel test ağı EVM uç noktasında sunulur, ancak genel ana ağ uç noktasında sunulmaz (29 Kasım 2026) ve varsayılan düğüm yapılandırmasında yer almaz. Yeni başlatılmış bir düğümün varsayılan `api` listesi (v3.2.3 ve sonrası) `eth,net,web3`'tür; `txpool` isteğe bağlıdır, çünkü düğümün bekleyen işlemlerini yayınlar.

v3.2.4 düğüm sürümünden itibaren (mainnet'te 23 Ekim 2026'dan beri, test ağında 19 Ekim 2026'dan beri) bir düğüm kendi JSON-RPC sunucusunu sınırlar: 256 KiB'tan büyük istek gövdeleri reddedilir (HTTP 413), aynı anda en fazla 256 istek sunulur (bunun ötesinde HTTP 503) ve 4'ten fazla topic konumu, tek bir konumda 1000 alternatif veya 1000 adres içeren bir `eth_getLogs` ya da `eth_newFilter` filtresi reddedilir. Sınırlar, `app.toml` dosyasının `[json-rpc]` bölümündeki düğüm-yerel ayarlardır; bkz. [Düğüm Çalıştırma](/developer-guide/running-a-node#exposing-endpoints-for-integration).

---

## Cüzdan Yapılandırması (MetaMask)

QoreChain'i MetaMask'e özel bir ağ olarak ekleyin:

| Alan                | Ana Ağ Değeri              | Test Ağı Değeri         |
| ------------------- | -------------------------- | ------------------------ |
| Ağ Adı               | QoreChain (qorechain-vladi) | QoreChain Diana         |
| RPC URL              | `https://evm.qore.host`    | `https://evm-testnet.qore.host` |
| Zincir Kimliği       | `9801`                     | `9800`                   |
| Para Birimi Sembolü  | `QOR`                      | `QOR`                    |
| Blok Gezgini URL'si  | `https://explore.qore.network` | *(isteğe bağlı)* |

MetaMask'ten göndermek ayrıca hesapta kayıtlı bir PQC anahtarı ve açık bir [EVM yetkilendirme penceresi](#evm-window) gerektirir.

---

## Hardhat

Hardhat'i kurun ve `hardhat.config.js` dosyanızı yapılandırın:

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.24",
  networks: {
    qorechain: {
      url: "http://localhost:8545",
      accounts: ["0xYOUR_PRIVATE_KEY_HEX"],
      chainId: 9801, // mainnet qorechain-vladi (use 9800 for qorechain-diana testnet)
    },
  },
};
```

Bir sözleşmeyi dağıtın (dağıtımı yapan hesabın kayıtlı bir PQC anahtarına ve açık bir [yetkilendirme penceresine](#evm-window) ihtiyacı vardır; bir dağıtım, pencerede tek bir EVM işlemi olarak sayılır):

```bash
npx hardhat run scripts/deploy.js --network qorechain
```

QoreChain EVM'ye karşı testleri çalıştırın:

```bash
npx hardhat test --network qorechain
```

---

## Foundry

Foundry ile bir sözleşme oluşturun ve dağıtın:

```bash
# Create a new project
forge init my-project && cd my-project

# Build
forge build

# Deploy
forge create --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX \
  src/MyContract.sol:MyContract

# Interact
cast call <contract-address> "myFunction()" --rpc-url http://localhost:8545
cast send <contract-address> "setValue(uint256)" 42 \
  --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX
```

---

## Ethers.js

```javascript
import { ethers } from "ethers";

// Connect to QoreChain EVM
const provider = new ethers.JsonRpcProvider("http://localhost:8545");

// Get chain info
const network = await provider.getNetwork();
console.log("Chain ID:", network.chainId); // 9801n on mainnet (9800n on testnet)

// Read balance
const balance = await provider.getBalance("0xYourAddress");
console.log("Balance:", ethers.formatEther(balance), "QOR");

// Send transaction
const wallet = new ethers.Wallet("0xYOUR_PRIVATE_KEY_HEX", provider);
const tx = await wallet.sendTransaction({
  to: "0xRecipientAddress",
  value: ethers.parseEther("1.0"),
});
await tx.wait();
```

---

## Gas Modeli

QoreChain, EVM işlemleri için **EIP-1559 dinamik taban ücreti** modelini kullanır:

* Taban ücret, kullanım oranına göre blok başına ayarlanır
* Kullanıcılar `maxFeePerGas` ve `maxPriorityFeePerGas` değerlerini belirleyebilir
* Öncelik ücretleri blok önerene gider

### Gas limitleri {#gas-limits}

v3.2.8 sürümünden itibaren (her iki ağda, ana ağda 18 Kasım 2026'dan beri) tek bir EVM işlemi, ana ağda v3.3.0'a kadar en fazla **30.000.000**, v3.3.0'dan itibaren ise en fazla **16.777.216** gas limiti belirleyebilir (test ağında 8 Aralık 2026'dan beri; ana ağda 22 Aralık 2026'da 4.881.500 yüksekliğinden itibaren) ve tek bir Cosmos mesajının başlattığı EVM çalıştırmaları (bir VM'ler arası çağrı, bir ERC-20 dönüşümü, gelen bir IBC paketinin transferi) aynı bütçeyi paylaşır. Limitin üzerindeki bir işlem çalışmadan önce reddedilir. Yürürlükteki değerleri `GET /qorechain/pqc/v1/evm_limits` (gRPC `EVMLimitsQuery/EVMLimits`) üzerinden okuyun ve araçlarınızın gönderdiği gas'i sınırlayın; özellikle bir dApp'in cüzdanınıza denetlenmeden ilettiği gas'i. Bir Cosmos işleminin kendi limiti 50.000.000 gas'tir. Düz transferler (21.000 gas) ve sıradan token çağrıları her ikisinin de çok altındadır.

21 Aralık 2026'da okundu: `GET /qorechain/pqc/v1/evm_limits`, test ağında `tx_max_gas` için 16.777.216 ve ana ağda 30.000.000 yanıtını verdi (ana ağ o sırada hâlâ v3.2.10'du; ana ağ, v3.3.0 22 Aralık 2026'da uygulandığından beri 16.777.216 yanıtını verir).

**Test ağının üst sınırla yaptığı (21 Aralık 2026).** Gas limiti 16.777.217 olan imzalı bir işlem yayınlanırken reddedildi (`EVM transaction asks for 16777217 gas; the most one transaction may ask for is 16777216`); 16.777.216 olan kabul edildi (işlem `0xb50e4d10d662545b16f8961ba4c7af88cd4d3199ab99e6b786fc426cfc81e34b`, yükseklik 12.210.490). Üst sınırdan fazlasına ihtiyaç duyan bir iş için `eth_estimateGas` işlevinin `gas required exceeds allowance` yanıtı vermesi beklenir; bu yanıt bu sayfa için yeniden üretilemedi. Üst sınırın üzerinde bir `gas` alanı belirleyen bir istek her zaman reddedilmez: test ağında, `gas` 0x1c9c380 (30.000.000) ile tahmin edilen düz bir transfer yine 21.000 (`0x5208`) yanıtını verdi. Bu, uç noktanın bilinen bir sınırlamasıdır; bu yüzden reddetmesi için tahmine güvenmek yerine gönderdiğiniz gas'i kendiniz sınırlayın.

**Gas limiti seçmek.** Tam çağrı için `eth_estimateGas` çalıştırın, bir pay ekleyin (VM'ler arası çağrılarda yaklaşık %20 ila 25 tipiktir) ve üst sınırın altında kalın. Ücret, kullanılan gas ile gas limitinin 0,5 katından büyük olan üzerinden alınır; bu yüzden ihtiyacın çok üzerindeki bir limit yine de yarısına mal olur: 16.777.216 limitiyle gönderilen 21.000 gas'lık transfer, kullanılan gas olarak 8.388.608 bildirdi. Çalışan bir örnek için bkz. [Geri Çağırmalı VM'ler Arası Çağrılar](/developer-guide/cross-vm-callback#gas).

### Birim Köprüsü

Yerel QOR token'ının **6 ondalık basamağı** vardır (`uqor`), EVM ise **18 ondalık basamak** bekler. `x/precisebank` modülü bu dönüşümü sorunsuz şekilde yönetir:

| Bağlam        | Birim  | Ondalık | Örnek                   |
| ------------- | ------ | ------- | ------------------------ |
| Yerel zincir  | `uqor` | 6       | `1000000 uqor = 1 QOR`  |
| EVM           | wei    | 18      | `1e18 wei = 1 QOR`      |

Bu dönüşüm şeffaftır — `eth_getBalance` ile bir bakiyeyi kontrol ettiğinizde yanıt 18 ondalıklı wei cinsinden gelir. Aynı hesap yerel banka modülü üzerinden sorgulandığında bakiye 6 ondalıklı `uqor` cinsinden görünür.

---

## ERC-20 Token Çiftleri {#erc20-token-pairs}

`x/erc20` modülü, yerel Cosmos SDK birimleri ile ERC-20 sözleşmeleri arasında **token çiftleri** sağlar:

* Yerel token'lar EVM sözleşmeleri içinde ERC-20 olarak kullanılabilir
* EVM üzerinde dağıtılan ERC-20 token'ları yerel birimlere dönüştürülebilir
* Dönüşüm çift yönlüdür ve protokol seviyesinde gerçekleştirilir

```bash
# Register a native ERC-20 contract as a token pair (permissioned: `permissionless_registration` is false)
qorechaind tx erc20 register-erc20 <contract-addr> --from mykey

# Convert native tokens to ERC-20
qorechaind tx erc20 convert-coin 1000000uqor --from mykey --gas 400000 --fees 40000uqor

# Convert ERC-20 back to native
qorechaind tx erc20 convert-erc20 <contract-addr> 1000000000000000000 --from mykey --gas 400000 --fees 40000uqor
```

Bunlar Cosmos şeridi işlemleridir: canlı ağlarda ayrıca hibrit kuantum-sonrası ortak imza (cosign) da gerekir (`--generate-only` ile oluşturun, ardından `qorechaind tx pqc cosign` çalıştırın; bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing)). v3.2.7'den itibaren `convert-erc20` göndericiyi `qor1` biçiminde yazar (önceki sürümler `0x` yazıyordu ve zincir bunu reddediyordu); bkz. [İki biçim arasında dönüştürme](#fest-convert). Token çiftleri izinli bir politika altında kaydedilir (bunları yönetişim kaydeder). Yazım sırasında ana ağda hiçbiri yoktur; testnet'te [bir sonraki bölümdeki](#fest-tokens) Fest test token'ları vardır.

## Fest test token'ları ve ERC20 dönüştürme {#fest-tokens}

:::note Yalnızca testnet, değeri yok
Bu bölümdeki token'lar yalnızca `qorechain-diana` testnet'inde (EVM zincir kimliği 9800) vardır. Bunlar geliştiriciler için test token'larıdır ve hiçbir değeri yoktur. Mainnet'te hiçbir ERC-20 token çifti yoktur (27 Ekim 2026'da kontrol edildi), dolayısıyla aşağıdaki birimlerin hiçbiri orada bulunmaz.
:::

27 Ekim 2026'da testnet yönetişimi (öneri 26) üç ERC-20 sözleşmesini token çifti olarak kaydetti. Bunlar, geliştiricilere bir [AMM havuzunda](/api-reference/rest-grpc-endpoints#amm-module) QOR ile eşleştirebilecekleri ikinci bir token verir:

| Token | ERC-20 sözleşmesi (EIP-55) | Ondalık | Bank birimi |
| ----- | ------------------------ | -------- | ---------- |
| fUSD (FestUSD) | `0x97143B771D34ddb9130b807b135Ae675A5a963CA` | 6  | `erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA` |
| fETH (FestETH) | `0x02292293c13880a26242690eb70a0e42B8E91c28` | 18 | `erc20:0x02292293c13880a26242690eb70a0e42B8E91c28` |
| fBTC (FestBTC) | `0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` | 8  | `erc20:0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` |

* **Bank birimi, iki nokta üst üste ile `erc20:<address>` biçimindedir ve adres, gösterilen tam EIP-55 karışık harf yazımında olmalıdır.** Birimler büyük/küçük harf duyarlıdır: `erc20:0x97143b771d34...` (küçük harf) farklı bir dizedir ve bunun için yapılan sorgu `404` yanıtı verir. Birimi, üç token'ı `symbol` (`fUSD`, `fETH`, `fBTC`), `display` adı (`FestUSD`, `FestETH`, `FestBTC`) ve ondalıklarıyla listeleyen `GET https://api-testnet.qore.host/cosmos/bank/v1beta1/denoms_metadata` yanıtından kopyalayın.
* **Musluk bank coin'leri öder.** Bir Fest token'ını EVM'den (MetaMask, Solidity) kullanmak için önce bank coin'ini `MsgConvertCoin` ile ERC-20 biçimine dönüştürün; bir ERC-20 bakiyesini bank biçimine geri koymak için (örneğin AMM'de eşleştirmek üzere) `MsgConvertERC20` kullanın. İkisi de aşağıda anlatılmıştır.
* **Token'lar iki biçimde bulunur.** Bir ERC-20 bakiyesi, EVM JSON-RPC üzerinden sözleşmenin `balanceOf` fonksiyonuyla okunur; dönüştürülmüş bakiye ise `GET /cosmos/bank/v1beta1/balances/{address}` ile okunan bir bank coin'idir. AMM'de yalnızca bank coin biçimi eşleştirilebilir. Dönüştürme değeri iki biçim arasında taşır; yaratmaz.
* **Tutarlar token'ın kendi ondalıklarını kullanır** (fUSD, fETH ve fBTC için sırasıyla 6, 18 ve 8), `uqor`'un 6 ondalığını değil.

```bash
curl -s https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs
curl -s "https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs/0x97143B771D34ddb9130b807b135Ae675A5a963CA"
```

### İki biçim arasında dönüştürme {#fest-convert}

Her iki dönüştürme mesajı da Cosmos şeridi işlemleridir: kayıtlı kuantum-sonrası anahtarınızı ve hibrit ortak imzayı (cosign) her diğer yerel işlem gibi gerektirirler (oluşturun, ardından `qorechaind tx pqc cosign`; bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing)). Ücretler en az gas × 0,1 uqor olmalıdır.

:::note Nelerin çalıştırıldığı
Bu sayfadaki REST okumaları (`token_pairs`, `denoms_metadata`) 27 Ekim 2026'da testnet'e karşı çalıştırıldı. Aşağıdaki iki dönüştürme komutu bu sayfa için uçtan uca **çalıştırılmadı**: mesaj biçimleri ve gönderici kuralı, v3.2.6 düğüm kaynağından ve zincir ekibinin başvuru belgesinden gelir. Bunları belgelenmiş biçim olarak değerlendirin ve önce küçük bir tutarla doğrulayın.
:::

**Bank coin'inden ERC-20'ye: `MsgConvertCoin`.** `coin`, tam ve büyük/küçük harf duyarlı bank birimidir (`erc20:<EIP-55 address>`), `sender` sizin `qor1...` adresinizdir (imzalayan), `receiver` ise ERC-20'yi tutacak `0x...` adresidir. Yaklaşık 432.000 gas kullanır; 600.000 gas sınırı belirleyin.

```bash
# Write the message by hand (not run for this page)
cat > convert-coin.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertCoin",
      "coin": { "denom": "erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA", "amount": "1000000" },
      "receiver": "0xYOUR_EVM_ADDRESS",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-coin.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**ERC-20'den bank coin'ine: `MsgConvertERC20`.** Bunun `sender` alanı da hesabın `qor1...` bech32 adresi olmalıdır. Bir `0x` göndericisi `decoding bech32 failed` ile reddedilir. v3.2.6 ve daha eski düğüm sürümlerinde `qorechaind tx erc20 convert-erc20` CLI komutu ([ERC-20 Token Çiftleri](#erc20-token-pairs) bölümündeki düz örnek) göndericiyi `0x` biçiminde yazar ve bu nedenle reddedilir: orada onu kullanmayın. v3.2.7'den itibaren (6 Kasım 2026'dan beri testnet'te, 12 Kasım 2026'dan beri ana ağda) komut göndericiyi `qor1` biçiminde yazar. Her iki sürümde de mesajı, yukarıdakiyle aynı şekilde, göndericisi `qor1` adresi olacak biçimde kendiniz oluşturabilirsiniz:

```bash
# Workaround: write the message with a qor1 sender (not run for this page)
cat > convert-erc20.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertERC20",
      "contract_address": "0x97143B771D34ddb9130b807b135Ae675A5a963CA",
      "amount": "1000000",
      "receiver": "qor1youraddr...",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-erc20.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

Burada `receiver`, bank coin'ini alan `qor1...` hesabıdır (modül, bank coin'ine dönüştürmenin alıcısı için bech32 biçimini kabul eder). Tutar, token'ın kendi taban birimlerindedir (6, 18 veya 8 ondalık). `MsgConvertCoin` için birimi yalnızca `denoms_metadata` yanıtından kopyalayın; küçük harfli biçim `token pair not found` ile reddedilir.

---

## PQC ve EVM Uyumluluğu

EVM işlemleri **klasik ECDSA (secp256k1)** ile imzalanır; bu nedenle MetaMask, Hardhat, Foundry, ethers.js ve diğer standart araçlar bunları değişiklik yapılmadan oluşturur ve imzalar. **v3.2.0** ile değişen şey *kabul (admission)* kuralıdır: bir işlem, yalnızca göndericisi kayıtlı bir kuantum-sonrası anahtara ve etkin bir yetkilendirme penceresine sahipse kabul edilir (sonraki bölüm). Bir anahtar kaydetmek ve pencere açmak Cosmos şeridi işlemleridir ve hibrit (ML-DSA-87 + secp256k1) imza gerektirir.

Sözleşmeler içinde kuantum-sonrası güvenlik için:

* **PQC Verify precompile'ı** (`0x0000...0A01`), Solidity'den zincir üzerinde ML-DSA-87 imzalarını doğrular. **Test ağında etkindir** (27 Ekim 2026'da kabul edilen yönetişim önerisi 21 ile etkinleştirildi) ve yazım sırasında ana ağda **etkin değildir**. Bkz. [EVM Precompile'ları: Ağ durumu](/developer-guide/evm-precompiles#network-status).
* EVM'den yapılan **VM'ler arası çağrılar**, bir EVM işleminin içinde `0x0901` köprü precompile'ından geçer; bu nedenle hesabın onu listeleyen bir EVM penceresine ihtiyacı vardır (yalnızca test ağı; ana ağda hiçbir VM'ler arası çağrı yapılamaz). Kodu olmayan bir hesaptan SVM'ye yapılan çağrı ayrıca bir SVM penceresi gerektirir. Bkz. [Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what).

Düğüm sürümü v3.2.7'den itibaren (6 Kasım 2026'dan beri testnet'te, 12 Kasım 2026'dan beri ana ağda) `eth_getBlockByNumber`, `eth_getBlockReceipts` ve `eth_feeHistory`, başarısız bir EVM işlemi içeren bloklar için de daha güvenilirdir. 7 Kasım 2026'da üç yöntem de testnet'in genel uç noktasında normal yanıt verdi (ana ağda 12 Kasım 2026 tarihli yükseltmeden sonra yeniden çalıştırılmadı).

---

## EVM yetkilendirme penceresi {#evm-window}

**Anahtar türü.** EVM şeridi ve pencere yalnızca `eth_secp256k1` anahtarıyla, yani Ethereum anahtar türüyle (coin türü 60) çalışır. Standart bir secp256k1 Cosmos anahtarı (coin türü 118, QoreX'teki varsayılan `qor1…` hesabı) kendi EVM adresi adına imza atamaz; bu yüzden böyle bir hesapta açılan pencere hiçbir işe yaramaz. QoreX'te Hesaplarınız altında **Ethereum hesabı ekle (coin 60)** seçeneğini kullanın; bkz. [MetaMask'ten veya Dashboard'dan bir ifadeyi geri yükleyin](/qorex/getting-started#restore-dashboard).

v3.2.7'den itibaren (6 Kasım 2026'dan beri testnet'te, 12 Kasım 2026'dan beri ana ağda) pencereyi tüketen bir EVM işlemi, hangi yolun kullandığını söyleyen bir `source` özniteliğiyle `pqc_evm_window_used` olayını yayar.

Kuantum-sonrası bir imza, bir Ethereum işlemiyle *birlikte* gidemez (MetaMask gibi cüzdanlar ikinci bir imza ekleyemez); bu yüzden işlemden *önce* gider. Hesap, Cosmos şeridi mesajı `MsgOpenEVMWindow` ile sınırlı bir pencere açar; ardından EVM şeridi yalnızca etkin bir pencerenin kapsadığı işlemleri kabul eder. Çalınmış klasik bir anahtar tek başına pencere açamaz, dolayısıyla EVM şeridinde yalnızca zaten açık olan bir pencerenin izin verdiği sınırlar içinde işlem yapabilir (pencere token miktarlarını veya mevcut onayları sınırlamaz).

| Sınır       | Aralık             | Anlamı |
| ----------- | ------------------ | ------- |
| `blocks`    | 1 – 17.280         | Pencerenin ne kadar açık kalacağı; pencereyi açan bloktan itibaren blok sayısıyla ölçülür |
| `max-txs`   | 1 – 1.000          | Kaç EVM işlemini kabul edeceği |
| `max-value` | 0'ın üzerinde, `uqor` cinsinden | Kabul ettiği toplam çıkış: aktarılan değer **artı** her işlemin ödeyebileceği azami ücret (gas limiti × gas başına azami ücret), `uqor`'a çevrilip yukarı yuvarlanır |

Hangi sınır önce tükenirse pencereyi o kapatır. Üç sınır da zorunludur; bir pencere açmak mevcut pencerenin yerini alır; kabul edilip sonra başarısız olan bir işlem yine de yuvasını ve değer bütçesini kullanır; sözleşme dağıtımları diğer işlemler gibi sayılır. `blocks` bir süre değil, blok sayısıdır: 17.280 blok ana ağda yaklaşık 23 saat (blok başına yaklaşık 4,8 sn), test ağında ise yaklaşık 7 saattir (blok başına yaklaşık 1,5 sn, 11 Aralık 2026'da ölçüldü; blok süreleri değişir).

**Değer sınırı yalnızca yerel QOR'u sayar.** Bir token transferi, bir onay (approval) veya başka herhangi bir sözleşme çağrısı sıfır değer taşır; bu nedenle `max-value` karşısında sayılmaz (yalnızca azami ücreti sayılır). Pencerenin **kapsamı (scope)** (ana ağ v3.2.3 ve sonrası) hangi alıcıları kabul ettiğini daraltır, ancak token miktarlarını sınırlamaz:

| Kapsam seçeneği (CLI bayrağı) | Mesaj alanı | Pencerenin kabul ettiği |
| ----------------------- | ------------- | ---------------------- |
| `--native-only`         | `native_only` | Yalnızca yerel QOR'un düz transferleri: calldata yok, sözleşme oluşturma yok, kod taşıyan alıcı yok, EIP-7702 yetkilendirmesi yok |
| `--allowed-targets 0xA,0xB` | `allowed_targets` | Yalnızca alıcısı listelenen 20 baytlık adreslerden biri olan işlemler; sözleşme oluşturma reddedilir |

`allowed_targets`, **hangi** kontratlara ve token'lara dokunulabileceğini sınırlar, **ne kadar** olduğunu değil. Listelenen bir token, `approve` dahil o token'ın her miktarını kabul eder ve listelenen bir kontrat, kodunun ve mevcut onaylarının izin verdiği her şeyi taşıyabilir; bu yüzden genel yönlendirici (forwarder veya router) kontratları listelemeyin. Bir pencere yalnızca EVM şeridindeki (klasik imzalı) işlemleri sınırlar. Hibrit PQC imzasıyla imzalanan Cosmos mesajları bunun dışındadır. v3.2.8 öncesinde buna VM'ler arası çağrılar ve authz da dahildi; v3.2.8'den itibaren (her iki ağda, ana ağda 18 Kasım 2026'dan beri) bir authz yetkisi altında gönderilen EVM'ye VM'ler arası çağrı ve ERC-20 dönüşümü **yetki verenin** penceresini kullanır ve `0x0901` köprü precompile'ı, onu listeleyen bir pencere gerektirir.

Kapsamsız açılmış bir pencere tam olarak eskisi gibi davranır. Kapsam dışındaki bir işlem 27 koduyla reddedilir (mesaj, pencerenin "bu işlemi kabul etmediğini" söyler). `GET /qorechain/pqc/v1/evm_window/{address}` ve `qorechaind query pqc evm-window`, `native_only` ve `allowed_targets` değerlerini raporlar; `pqc_evm_window_opened` olayı da bunlar ayarlıysa taşır.

**Adımlar** (tam anlatım [İlk İşleminiz](/getting-started/first-transaction#evm-window) sayfasındadır):

1. ML-DSA-87 anahtarınızı bir kez kaydedin (`qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`, `--gas 600000 --fees 60000uqor` ile; bu tek işlem hibrit gereksiniminden muaftır, böylece yeni bir hesap kendini başlatabilir). Bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing#pqc-key-registration).
2. Bir pencere açın. Bu bir Cosmos şeridi işlemidir; bu yüzden imzasız üretin ve ML-DSA anahtarınızla ortak imzalayın (`max-value`, `uqor` veya `qor` kabul eder; `1000qor` 1.000 QOR'dur):

   ```bash
   qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   qorechaind tx pqc cosign w.json --from mykey --pqc-key mypqc --chain-id qorechain-vladi

   # the same window narrowed to plain QOR transfers (mainnet v3.2.3 and later):
   qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   ```

3. Geriye ne kaldığını kontrol edin: `qorechaind query pqc evm-window <address>` veya `GET /qorechain/pqc/v1/evm_window/{address}` (pencere yoksa `found: false` yanıtı verir).
4. EVM işlemlerinizi normal şekilde gönderin. Bir pencere açmak bir Cosmos şeridi işlemidir ve hesabın sıra numarasını (sequence) ilerletir; bu aynı zamanda hesabın EVM nonce'udur, bu yüzden nonce'u pencere açıldıktan **sonra** okuyun ve imzayı o zaman atın.

### v3.2.8'de eklenen pencere seçenekleri {#evm-window-v328}

v3.2.8 sürümünden itibaren (her iki ağda, ana ağda 18 Kasım 2026'dan beri) `MsgOpenEVMWindow`, her biri en fazla 16 girişli üç isteğe bağlı liste taşır. Bunlar olmayan bir pencere, aşağıdaki varsayılan olarak reddetme kuralı dışında eskisi gibi davranır.

| Mesaj alanı | CLI bayrağı | Neyi adlandırır |
| ----------- | ----------- | --------------- |
| `validators` (7) | `--validators` | Hesabın imzasını doğrulamaları hesabın eylemleri için sayılan kontratlar: bir cüzdan kontratının çağırdığı bir doğrulayıcı modül veya ERC-4337 giriş noktası |
| `staking_validators` (8) | `--staking-validators` | Hesabın pencere üzerinden delege edebileceği veya yeniden delege edebileceği doğrulayıcı operatör adresleri (`qorvaloper…`) |
| `ibc_receivers` (9) | `--ibc-receivers` | Yerel bir QOR IBC transferinin gidebileceği tam `<channel>/<receiver>` çiftleri; kanal ve alıcı bayt bayt karşılaştırılır (`channel-0`, küçük harfli bech32 alıcı) |

**Standart precompile'lar varsayılan olarak reddedilir.** Bir pencerenin yetkilendirdiği hesap için, standart bir precompile'ın (staking, distribution, ICS-20, gov, slashing, ERC-20 token precompile'ları) bir metodu, aşağıdaki tabloda yer almıyorsa ve pencere precompile'ı `allowed_targets` içinde listelemiyorsa reddedilir.

| Precompile | Metot | Şu durumda kabul edilir |
| ---------- | ----- | ----------------------- |
| distribution | `claimRewards`, `withdrawDelegatorRewards` | ödüller hesabın kendisine ödenirse |
| distribution | `withdrawValidatorCommission` | doğrulayıcı hesabın kendisine aitse ve hesabın kendisine ödüyorsa |
| distribution | `depositValidatorRewardsPool` | doğrulayıcı `staking_validators` içindeyse ve her coin yerel QOR ise |
| staking | `delegate`, `redelegate` | hedef doğrulayıcı `staking_validators` içindeyse |
| ICS-20 | `transfer` | yerel QOR, `transfer` portu üzerinden, memo olmadan, `ibc_receivers` içindeki bir çifte |
| ERC-20 token precompile'ları | `transfer`, `transferFrom`, `approve` | yerel QOR; başka bir token yalnızca pencere o token'ın adresini listeliyorsa |

Bu tablodaki diğer standart precompile'lar gibi staking (`0x…0800`) ve distribution (`0x…0801`) precompile'ları da 13 Aralık 2026'dan beri (test ağı yönetişim önerisi 78) **test ağında etkindir** ve **ana ağda etkin değildir**; yönetişim bunları orada etkinleştirebilir. Etkin olmayan bir precompile adresine yapılan çağrı, kodu olmayan bir adrese ulaşır: başarılı olur, hiçbir şey yapmaz ve yine de gas öder. `staking_validators`, `validators` ve `ibc_receivers` pencere alanları, bir precompile etkinleştirildiğinde geçerli olur. Staking ve ödül talep etme için yerel Cosmos mesajlarını kullanın (QoreX veya qorechaind staking ve distribution komutları). Bir precompile etkin olduğunda tutarları `uqor` cinsindendir (6 ondalık), 18 ondalıklı EVM birimleri cinsinden değil.

Geri kalan her şey bir pencere üzerinden reddedilir: delegasyonu bozma, oylama ve diğer yönetişim eylemleri, çekim adresini değiştirme, doğrulayıcı oluşturma veya düzenleme, topluluk havuzunu fonlama. Bunları kuantum sonrası imzalı Cosmos işlemleri olarak gönderin.

**Zincir üstünde kontrol edilen imzalar, doğrulayan kontratın pencerede olmasını gerektirir.** Bir EIP-2612 permit, bir Permit2 transferi, bir EIP-712 emri veya bir meta-işlem, bir kontrat tarafından `ecrecover` ile kontrol edilir. v3.2.8'den itibaren (her iki ağda, bir ağ onu uyguladığında) bu kontrol, kullanılabilir bir kuantum sonrası anahtarı olan bir hesap için yalnızca hesabın kendi canlı penceresi doğrulayan kontratı kabul ettiği sürece başarılı olur; bu, çağrıyı ileten yönlendirici değil, token'ın veya Permit2'nin kendisidir. Onu `allowed_targets` içinde listeleyin ve pencereyi kullanıcı imzalamadan **önce** açın. Bu pencere olmadan imza geçersiz sayılır ve kontrat onu reddeder. Bir pencere içinde verilen bir permit veya onay, pencere kapandıktan sonra da kalır; bu yüzden oturum bittiğinde onayları gözden geçirin ve iptal edin.

**Anahtar değişiklikleri pencereyi kapatır.** Hesabın kuantum sonrası anahtarını döndürmek, taşımak veya yeniden kaydetmek, açık penceresini ve EIP-7702 onayını siler; sonrasında pencereyi yeniden açın. Bir pencere ve onay mesajları, hesabın kendi üst düzey kuantum sonrası imzalı mesajı olmalıdır: authz üzerinden gönderilemez veya başka bir hesaba verilemez.

Bir pencereyi erkenden `qorechaind tx pqc close-evm-window` ile kapatın (aynı `--generate-only` ve `cosign` düzeni), örneğin klasik anahtarın açığa çıktığından şüphelenirseniz: pencerenin hâlâ kabul edeceği her şey bir sonraki bloktan itibaren reddedilir.

### EIP-7702 delegasyonları {#eip-7702}

Hesabınızın bir EIP-7702 delegasyonu (type-4 işlem), v3.2.2'den beri yalnızca hesabınızın kendi kuantum-sonrası onayıyla yürürlüğe girer. Önce onayı, hibrit imzalı Cosmos şeridi mesajı `MsgAuthorizeEVMDelegation` ile kaydedin (`qorechaind tx pqc authorize-evm-delegation <delegate_0x> <blocks>`); tek kullanımlıktır, verilen blok sayısından sonra sona erer ve `close-evm-window` ile iptal edilir. Delege edilmiş bir hesaptan çıkan değer, **o** hesabın kendi penceresine yüklenir, başarısız bir type-4 işlem uyguladığı yetkilendirmeleri korur ve `qorechaind tx pqc clear-evm-delegation` bir delegasyonu kaldırır. Reddedilen bir delegasyon 60 ila 63 kodlarıyla yanıt verir. Onayı `GET /qorechain/pqc/v1/evm_delegation_consent/{address}` ile okuyun.

| Ret (codespace `pqc`) | Anlamı |
| ------------------------- | ------- |
| code 26 | Gönderici için açık pencere yok veya göndericinin kayıtlı bir PQC anahtarı yok |
| code 27 | Pencerenin süresi dolmuş veya tükenmiş (mesaj hangi sınırın aşıldığını gösterir) ya da işlem pencerenin kapsamı dışında |
| code 28 | Pencere açılırken geçersiz sınırlar veya o anda kayıtlı anahtar yok |

TypeScript SDK ile (0.8.2 ve sonrası): `openEvmWindowMsg`, `closeEvmWindowMsg`, `fetchEvmWindow({ rest, address })` ve `classifyEvmWindowRejection(err)` (`"no-pqc-key" | "no-window" | "exhausted" | "invalid"`). SDK 0.9.0 ve sonrası (güncel sürüm 0.15.0) `openEvmWindowMsg`'ye kapsam seçeneklerini (`nativeOnly`, `allowedTargets`) ve EIP-7702 onay oluşturucularını (`authorizeEvmDelegationMsg`, `clearEvmDelegationMsg`, `fetchEvmDelegationConsent`) ekler; 0.9.0 öncesi sürümler yalnızca kapsamsız pencereyi oluşturur, bu yüzden geri kalanı için `qorechaind` kullanın (bkz. [SDK EVM kılavuzu](/sdk/guides/evm#evm-window-scope)).

---

## Özel `qor_` Ad Alanı {#custom-qor_-namespace}

QoreChain, zincire özgü sorgular için JSON-RPC'yi bir `qor_` ad alanıyla genişletir. Yöntemlerinden örnekler:

:::warning Test ağı, ana ağ değil
29 Kasım 2026'da genel test ağı EVM uç noktası 26 `qor_` yönteminin tamamını sunuyordu, genel ana ağ EVM uç noktası ise 26'sının tamamı için `-32601` (yöntem bulunamadı) döndürdü. Yöntem listesi ve REST alternatifleri için (örneğin PQC anahtar durumu için `GET /qorechain/pqc/v1/account/{address}`) bkz. [`qor_` ad alanı](/api-reference/json-rpc-qor_-namespace).
:::

| Yöntem                       | Açıklama                                                          |
| ----------------------------- | ------------------------------------------------------------------ |
| `qor_getPQCKeyStatus`         | Bir hesabın kayıtlı bir PQC genel anahtarı olup olmadığını kontrol eder |
| Yapay zeka istatistikleri (planlanan) | Yapay zeka motoru istatistiklerini alır (anomali sayıları, risk dağılımı); yöntem adı kesin değil |
| `qor_getCrossVMMessage`       | Bir VM'ler arası mesajın durumunu kimliğine göre sorgular          |
| `qor_getPoolClassification`   | Doğrulayıcı havuzu sınıflandırmasını alır (RPoS/DPoS/PoS)          |
| `qor_getReputationScore`      | Bir doğrulayıcının itibar puanını sorgular                          |
| `qor_getAbstractAccount`      | Soyut hesap yapılandırmasını alır                                   |

`curl` ile örnek:

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getPQCKeyStatus",
    "params": ["qor1youraddress..."],
    "id": 1
  }'
```

Yöntem hesabın bech32 `qor1...` adresini alır, `0x` adresini değil: önce bir `0x` adresini `qor1...` biçimine çevirin (SDK yardımcısı bunu SDK 0.16.x sürümünden itibaren otomatik yapar). Kayıtlı anahtarı olan bir hesap `found` ve `account` nesnesiyle yanıt verir (15 Aralık 2026'da testnet uç noktasından okundu; anahtar burada kısaltılmıştır):

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "found": true,
    "account": {
      "address": "qor1...",
      "public_key": "aAB4grTDRx... (base64, 2,592 bytes)",
      "algorithm_id": 1,
      "algorithm_name": "dilithium5",
      "ecdsa_pubkey": "AhCu7zJN2BC8hoKgXBLSJOHxMfO2n3CljvMLxPkyAVw3",
      "key_type": "hybrid",
      "created_at_height": 8004075,
      "classical_key_source": "auth_account"
    }
  }
}
```

Kayıtlı anahtarı olmayan bir hesap boş bir nesneyle yanıt verir: `"result": {}`. Bir `0x` adresi `invalid bech32 address` hatasıyla reddedilir.

---

## Sonraki Adımlar

* [EVM Precompile'ları](/developer-guide/evm-precompiles) — QoreChain precompile arayüzleri için başvuru (altı QoreChain precompile'ı; bunlardan dördü testnet'in etkin listesinde standart olanların yanında yer alır, mainnet'te hiçbiri yok)
* [VM'ler Arası Birlikte Çalışabilirlik](/developer-guide/cross-vm-interoperability) — VM'ler arası çağrılar ve mevcut kullanılabilirlikleri
* [Hesap Soyutlaması](/developer-guide/account-abstraction) — Bağlı cüzdan doğrulayıcıları ve harcama kuralları (testnet'te etkin, mainnet'te devre dışı)
