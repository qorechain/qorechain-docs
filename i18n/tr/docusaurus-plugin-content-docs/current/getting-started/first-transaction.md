---
slug: /getting-started/first-transaction
title: İlk İşlem
sidebar_label: İlk İşlem
sidebar_position: 5
---

# İlk İşlem

Bu kılavuz, QOR token gönderme, işlemleri sorgulama ve QoreChain ile yerel, EVM ve SVM arayüzleri üzerinden etkileşim kurma adımlarını anlatır.

:::note
Aşağıdaki komutlar **`qorechain-diana`** test ağını (EVM zincir kimliği **9800**) kullanır. Ana ağ (**`qorechain-vladi`**, EVM zincir kimliği **9801**) ilk olarak 7 Haziran 2026'da başlatıldı (mevcut zincirin ilk bloğu 29 Haziran 2026) ve 22 Aralık 2026'dan beri v3.3.0 sürümünü çalıştırır (test ağı 8 Aralık 2026'dan beri v3.3.0 çalıştırmaktadır). Ana ağda işlem yaparken **Ana Ağa Bağlanma** sayfasındaki ana ağ zincir kimliğini ve uç noktalarını kullanın.
:::

## Bakiyenizi Kontrol Etme

Token göndermeden önce hesap bakiyenizi doğrulayın:

```bash
qorechaind query bank balances qor1youraddress... --output json
```

Yanıt, hesabın elinde tuttuğu tüm token cinslerini içerir. QOR bakiyeleri `uqor` (mikro-QOR) cinsinden görüntülenir; burada **1 QOR = 1,000,000 uqor**'dur.

## QOR Gönderme {#send-qor}

Bir QoreChain hesabı, Cosmos hattında **hibrit bir imzayla** gönderim yapar: klasik secp256k1 imzası artı bir ML-DSA-87 (Dilithium-5) imzası. Düz bir `qorechaind tx bank send ... -y` reddedilir; bu nedenle transfer önce imzasız olarak oluşturulur, ardından eş imzalanır. Hesabınıza bir kez kaydedilmiş bir kuantum sonrası anahtara ihtiyacınız vardır (aşağıdaki [Kuantum sonrası anahtarınızı kaydedin](#register-pqc-key) bölümüne bakın) ve [download.qore.host](https://download.qore.host) adresindeki resmi `qorechaind` sürüm ikili dosyasına (genel kaynak ağacından derlenen bir ikili dosya Dilithium imzası oluşturamaz ve uygulayamaz).

```bash
# 1. Build the unsigned transaction (the fee is fixed here, because cosign signs the fee in this file)
qorechaind tx bank send mykey qor1recipient... 1000000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --generate-only > tx.json

# 2. Add the ML-DSA-87 signature and broadcast
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

Bu, alıcı adrese **1 QOR** (1,000,000 uqor) gönderir ve 60,000 uqor (0.06 QOR) ücret öder. Ağ tabanı **gaz birimi başına 0.1 uqor**'dur; dolayısıyla ücret en az gaz limitinin 0.1 ile çarpımı kadar olmalıdır: `--gas 400000` için `--fees 40000uqor` veya daha fazlası gerekir. Örnekler gaz birimi başına 0.15 uqor öder (`--fees 60000uqor`): v3.2.8 sürümünden itibaren mempool işlemleri gaz başına ücrete göre sıralar; bu yüzden tam olarak tabanı ödeyen bir transfer, bloklar yoğun olduğunda diğerlerinin arkasında bekler. Hibrit imzalı bir transfer, imza işleme yaklaşık 4.7 KB eklediği için genellikle 160,000 ile 240,000 arasında gaz kullanır. `cosign`, ağın hangi imzalanan bayt biçimini doğruladığını düğüme sorar; böylece aynı komut her iki ağda da çalışır.

### Kuantum sonrası anahtarınızı kaydedin {#register-pqc-key}

Kuantum sonrası bir anahtar, hesap başına bir kez **açıkça kaydedilir**. Zincir, ilk işleminizde bunu sizin yerinize kaydetmez. Yepyeni bir hesabın başlayabilmesi için kayıt işleminin kendisi (ve anahtar geçişi) yalnızca klasik anahtarla imzalanabilir:

```bash
# generate the ML-DSA-87 key (stored under ~/.qorechaind/pqc/mypqc.dilithium, mode 0600, not encrypted)
qorechaind tx pqc gen-key mypqc

# register the printed public key for your account, with a proof of possession
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

`--pqc-key`, `gen-key` veya `recover-key` ile oluşturulan yerel anahtarı adlandırır ve CLI bunu bir **sahiplik kanıtı** eklemek için kullanır. Bu komut her iki ağda da çalışır (v3.2.3'ten itibaren). v3.3.0'dan itibaren (test ağında 8 Aralık 2026'dan beri, ana ağda 4.881.500 yüksekliğinden itibaren) her iki ağ da kanıtı zorunlu kılar: kanıtsız bir kayıt bloğa girmeden reddedilir, bu yüzden ücret alınmaz; bloğa ulaşan geçersiz bir kanıt `pqc` kodu 231 ile reddedilir ve ücret alınır. Eski `tx pqc register-key` komutu kanıt taşıyamaz, bu yüzden her iki ağ da onu reddeder. Zaten kayıtlı bir anahtarı olan hesabın yapacağı bir şey yoktur. Zincir v3.2.3'ten beri zayıf, dejenere veya daha önce kullanılmış anahtarları da reddeder.

PQC anahtar dosyasını kurtarma ifadeniz kadar dikkatle yedekleyin; `qorechaind tx pqc recover-key` ile ifadeden yeniden türetilebilir. [QoreX](/qorex/overview) ve QoreChain SDK'sı anahtar kaydını sizin yerinize yapar. Tam hibrit akış için [Cüzdan Kurulumu](/getting-started/wallet-setup) bölümüne bakın.

:::caution Cosmos transferleri hibrit bir PQC imzası gerektirir
Cosmos hattında ağ ayarı `hybrid_signature_mode = required`'dır (her iki ağda da). Yalnızca klasik imzalı bir işlem **reddedilir**. Hibrit imzayı CLI dışında üretmek için, açık kaynaklı [**qorechain-pqc**](/developer-guide/post-quantum-signing) kütüphanesi (`hybridSignBytes`) ve QoreChain SDK'sı bunun eşdeğerini kodda yapar.
:::

Eş imzalı işlem kabul edildikten sonra CLI bir işlem karması (hash) döndürür.

## Yeni Bir Hesabın İlk İşlemi {#first-tx-pqc}

**v3.2.8** sürümünden itibaren (test ağında 12 Kasım 2026'dan beri, ana ağda 18 Kasım 2026'dan beri) yeni bir hesabın ilk işlemi, yalnızca klasik anahtarla imzalanan **kuantum sonrası anahtarının kaydı** olmalıdır: `MsgRegisterPQCKey` (V1) veya `MsgRegisterPQCKeyV2`. v3.3.0'dan itibaren sahiplik kanıtı her iki ağda da zorunludur (ana ağda 4.881.500 yüksekliğinden itibaren), bu yüzden yalnızca V2 kabul edilir; v3.3.0'dan önce ana ağda isteğe bağlıydı. Aşağıdaki adımlar onu ekler ve kanıtlanmış bir anahtar `possession_proven` olarak kaydedilir (sözleşmeler bunu şart koşabilir, bkz. [Sahiplik kanıtı](/architecture/post-quantum-security#proof-of-possession)). Kayıtlı anahtarı olmayan bir hesaptan gelen başka herhangi bir ilk işlem reddedilir. Bu kural, fonlanmış ama hiç işlem göndermemiş yeni bir hesap için geçerlidir; kayıtlı anahtarı zaten olan bir hesap etkilenmez.

**Neden önemli.** Cosmos hattındaki sonraki her işlem hibrit imzalanır (secp256k1 artı ML-DSA-87) ve zincir ML-DSA-87 kısmını yalnızca önceden bildiği bir anahtara karşı doğrulayabilir. Kayıt, bu imzayı henüz taşıyamayan tek işlemdir; bu yüzden zincirin yalnızca klasik imzayla kabul ettiği tek işlemdir ve en başta gelmesi gerekir. Kayıttan önce bir transfer, bir delegasyon veya bir sözleşme çağrısı gönderirseniz işlem reddedilir ve önce kayıt yaparsınız.

### Anahtarı kaydetme

CLI ile, yukarıdaki [Kuantum sonrası anahtarınızı kaydedin](#register-pqc-key) bölümündeki gibi `register-key-v2` kullanın (anahtar önce `qorechaind tx pqc gen-key mypqc` ile oluşturulmalıdır):

```bash
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

TypeScript SDK ile (0.9.0 veya üzeri), `ensurePqcRegistered` önce anahtar durumunu okur, anahtarınız zaten kayıtlıysa işlemi atlar, sahiplik kanıtını ekler ve kaydı kendisi klasik olarak gönderir:

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  ensurePqcRegistered,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host", rpc: "https://rpc-testnet.qore.host" },
});
const account = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const tx = await client.connectTx(signer, { pqcKeypair });

const res = await ensurePqcRegistered(tx, {
  pqcKeypair,
  rest: client.network.endpoints.rest,
  fee: { amount: [{ denom: "uqor", amount: "90000" }], gas: "600000" },
});
console.log(res.alreadyRegistered ? "already registered" : res.txHash);
```

Yalnızca mesaja ihtiyacınız varsa (örneğin kendi işlem gövdenize paketlemek için), `buildRegisterPqcKeyMsg(sender, { pqcKeypair, ecdsaPubkey, proofOfPossession })` `MsgRegisterPQCKeyV2` mesajını göndermeden döndürür.

Diğer SDK'ların da aynı idempotent yardımcısı vardır; hepsi önce anahtar durumunu REST üzerinden okur ve asla körlemesine kayıt yapmaz:

| Dil | Yardımcı |
| --- | --- |
| Python | `qorsdk.pqc_dx.ensure_pqc_registered(account=..., pqc_keypair=..., chain_id=..., account_number=..., sequence=..., rest_url=..., fee=...)` |
| Go | `pqcdx.New(pqcdx.Signer{...}, pqcdx.Options{}).EnsurePQCRegistered(pqcdx.RegisterOptions{})` |
| Rust | `PqcDx::ensure_pqc_registered().await` |
| Java | `PqcDx.ensurePqcRegistered(signer, broadcaster, qor, new PqcDx.EnsureOptions())` |

Her dildeki tam imzalayıcı kurulumu için o dilin SDK başvurusuna bakın. Kayıt, hesabın ücreti ödemeye yetecek kadar QOR tutmasını gerektirir; bu yüzden kayıttan önce yeni hesabı fonlayın.

### Ücreti imza dahil tahmin etme

Hibrit bir imza işleme yaklaşık **4.7 KB** ekler ve zincir bunun için bir **doğrulama ücreti** alır; bu yüzden işlemin imzasız veya yalnızca klasik imzalı bir kopyasından tahmin edilen ücret çok düşük kalır. İşlemi hibrit imza dahil simüle edin veya bunu SDK'ya bırakın: TypeScript istemcisinin varsayılan ücreti `"auto"`'dur; hibrit işlemi simüle eder ve gaz limitini sonuçtan belirler.

```ts
import { toBase } from "@qorechain/sdk";

// "auto" is the default: the client simulates the hybrid transaction itself.
await tx.bankSend("qor1recipientaddress...", [{ denom: "uqor", amount: toBase("1.5") }]);
```

| İşlem | Tipik gaz | Gaz başına 0.15 uqor ile örnek ücret |
| --- | --- | --- |
| Hibrit imzalı transfer | yaklaşık 160,000 ile 240,000 arası | 24,000 ile 36,000 uqor |
| Anahtar kaydı | yaklaşık 600,000 (ayarlanacak limit) | 90,000 uqor |

**Test ağında denendi.** 12 Kasım 2026'da (v3.2.8 sürümü) 500 QOR'lu yepyeni bir eth-native hesap önce kaydı gönderdi (SDK 0.13.0, klasik imzalı, sahiplik kanıtıyla): kod 0, 600,000 limit ve 90,000 uqor ücret altında 299,233 gaz kullanıldı. Ardından ilk hibrit imzalı transferi 400,000 limit altında 187,494 gaz kullandı (ücret 60,000 uqor). İşlemi `GET /cosmos/tx/v1beta1/txs/{hash}` üzerinden geri okumak kod 0'ı, 4,627 baytlık bir ML-DSA-87 imzası taşıyan `/qorechain.pqc.v1.PQCHybridSignature` uzantısını ve `pqc_verify` (`hybrid_mode=required`) ile `pqc_hybrid_verify` (`status=verified`) olaylarını gösterdi. Kaydın ilk işlem olması gerektiği kuralı zincir ekibinden alındı; başka türden bir ilk işlem denenmedi.

Ağ tabanı gaz birimi başına 0.1 uqor'dur; v3.2.8 sürümünden itibaren mempool işlemleri gaz başına ücrete göre sıraladığı için tabanın biraz üzerinde ödemek, bloklar yoğun olduğunda bir işlemin diğerlerinin arkasında beklemesini önler.

### Kaydı atlarsanız ne görürsünüz

| Ne görürsünüz | Anlamı | Ne yapmalı |
| --- | --- | --- |
| Hesabın kayıtlı bir PQC anahtarı olmadığını veya hibrit bir imza içermesi gerektiğini söyleyen bir ret (modül `pqc`, kod 8; SDK bunu `pqc_key_required` olarak bildirir) | Hesabın henüz kayıtlı anahtarı yok | Anahtarı yukarıdaki gibi kaydedin, sonra yeniden gönderin |
| Kayıt `already registered` olarak reddedildi (modül `pqc`, kod 7) | Hesap zaten bir anahtar tutuyor | Yapılacak bir şey yok; kaydı `GET /qorechain/pqc/v1/account/{address}` ile okuyun veya `ensurePqcRegistered` kullanın (farklı bir anahtar için `PqcKeyMismatchError` fırlatır) |

Ayrıca bkz. [SDK hızlı başlangıç](/sdk/quickstart), [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing) ve [Cüzdan Kurulumu](/getting-started/wallet-setup).

## İşlemi Sorgulama

Tamamlanmış bir işlemi karması (hash) ile arayın:

```bash
qorechaind query tx <txhash>
```

Çıktı, işlem durumunu, kullanılan gazı, blok yüksekliğini ve yürütme sırasında yayılan tüm olayları içerir.

JSON çıktısı için:

```bash
qorechaind query tx <txhash> --output json
```

## JSON-RPC Kullanımı (EVM)

QoreChain'in EVM yürütme ortamı, `8545` portunda standart bir Ethereum JSON-RPC arayüzü sunar.

:::caution EVM işlemleri bir yetkilendirme penceresi gerektirir
Standart Ethereum imzalama (MetaMask, ethers.js, ...) hâlâ değişmeden çalışır, ancak v3.2.0'dan itibaren EVM hattı yalnızca **kayıtlı bir kuantum sonrası anahtarı** ve **açık bir EVM yetkilendirme penceresi** olan bir hesaptan gelen işlemi kabul eder. Önce bir tane açın (ML-DSA anahtarınızla imzalanan bir Cosmos hattı işlemidir) — aşağıdaki [EVM yetkilendirme penceresi](#evm-window) bölümüne bakın. Bu olmadan düğüm `no open EVM authorisation window` yanıtını verir. Durumu okumak (`eth_blockNumber`, `eth_getBalance`, `eth_call`, `eth_estimateGas`) pencere gerektirmez.
:::

### En Son Blok Numarasını Alma

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_blockNumber",
    "params": [],
    "id": 1
  }' | jq '.result'
```

### Bir Hesap Bakiyesini Alma

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getBalance",
    "params": ["0xYourEVMAddress", "latest"],
    "id": 1
  }' | jq '.result'
```

Bakiye, en küçük cinste onaltılık kodlanmış bir değer olarak döndürülür.

### EVM yetkilendirme penceresi {#evm-window}

Zincir sürümü **v3.2.0**'dan itibaren (ana ağ yüksekliği 2,981,742, 25 Eylül 2026; test ağı yüksekliği 5,920,000) EVM hattı bir işlemi yalnızca şu koşulları sağlayan bir hesaptan kabul eder:

1. **kayıtlı bir kuantum sonrası anahtarı** (ML-DSA-87) vardır ve
2. işlem için hâlâ yeri olan **açık bir EVM yetkilendirme penceresi** vardır.

**Anahtar türü: bir Ethereum anahtarı veya bağlı bir anahtar.** EVM hattı, anahtarı bir `eth_secp256k1` anahtarı (Ethereum anahtar türü, coin type 60) olan bir hesap gerektirir; çünkü bir `qor1…` hesabının EVM adresi, hesabın 20 baytıdır ve o adres için yalnızca bir `eth_secp256k1` anahtarı imza atabilir. Varsayılanlarla oluşturulan bir hesap (`qorechaind keys add <name>`, anahtar türü `secp256k1`, coin type 118; QoreX'teki varsayılan hesap da böyledir) hiç EVM işlemi gönderemez: bakiyesi hiçbir Ethereum imzasının üretemeyeceği bir EVM adresinde durur, bu yüzden üzerinde açılan bir pencere hiçbir işe yaramaz ve EVM işlemleri `insufficient funds` ile başarısız olur. Fonları güvendedir ve Cosmos işlemleri çalışır. EVM hattı için ya hesabı `qorechaind keys add <name> --key-type eth_secp256k1 --coin-type 60` ile oluşturun (QoreX'te **Add an Ethereum account (coin 60)**), ya da `secp256k1` hesabını koruyup bağlı bir anahtarın `MsgExecuteEVM` ile onun adına işlem yapmasına izin verin (bkz. [Bağlı bir anahtarla harcama](/developer-guide/account-abstraction#execute-messages); soyut hesap modülü bugün yalnızca test ağında açıktır).

EVM hattıyla ilgili geri kalan her şey aynıdır: MetaMask, ethers.js, Hardhat veya Foundry ile imzalamaya devam edersiniz; `eth_estimateGas` ve diğer simülasyonlar pencere olmadan çalışır. Sözleşme dağıtımları diğer EVM işlemleri gibi sayılır; bu nedenle dağıtım yapmadan önce bir pencere gerekir.

**Neden bir pencere?** Standart bir cüzdan bir Ethereum işlemi üzerinde tek bir secp256k1 imzası atar ve uygulamalara ikinci bir kuantum sonrası imza ekleme yolu vermez. Bu yüzden kuantum sonrası yetkilendirme işlemden *önce* yola çıkar: ML-DSA imzanızı taşıyan normal bir Cosmos hattı işlemiyle sınırlı bir pencere açarsınız ve EVM hattı da bunun kapsadığı işlemleri kabul eder. Tek başına klasik bir anahtar asla pencere açamaz; dolayısıyla çalınmış bir klasik anahtar EVM hattında yalnızca önceden açılmış bir pencerenin izin verdiği sınırlar içinde işlem yapabilir. Bir onay (approval) gibi çalışır: sınırlı sayıda işlemi ve sınırlı miktarda yerel QOR'u sınırlı bir süre için yetkilendirin, sonra normal şekilde işlem yapın. Pencere, token miktarlarını veya bir sözleşmenin zaten sahip olduğu onayları sınırlamaz.

**Bir pencerenin sınırladığı şeyler.** Üç sınır aynı anda geçerlidir; hangisi önce tükenirse pencereyi kapatır.

| Sınır | Anlamı | İzin verilen aralık |
| --- | --- | --- |
| `blocks` | Pencerenin, onu açan bloktan itibaren sayılan açık kalma süresi | 1 – 17,280 |
| `max-txs` | Kabul ettiği EVM işlemi sayısı | 1 – 1,000 |
| `max-value` | Kabul ettiği toplam çıkış, uqor cinsinden: transfer edilen değer **artı** her işlemin ödeyebileceği azami ücret (gaz limiti × ücret üst sınırı), yukarı yuvarlanır | 0'dan büyük |

* 17,280 blok, ana ağda yaklaşık 23 saat (blok başına yaklaşık 4.8 sn), test ağında ise yaklaşık 7 saattir (blok başına yaklaşık 1.5 sn).
* Kabul edilip sonra başarısız olan bir işlem de yuvasını ve değer bütçesini tüketir.
* Yeni bir pencere açmak öncekinin **yerini alır**; tüketim sıfırdan yeniden başlar.
* CLI, `max-value` değerini `uqor` veya `qor` cinsinden kabul eder (`1000qor` = 1,000,000,000 uqor).
* Değer sınırı yalnızca yerel QOR'u sayar: bir token transferi, bir onay veya başka herhangi bir sözleşme çağrısı sıfır değer taşır. Kapsam (aşağıda) pencerenin hangi alıcıları kabul ettiğini daraltır; token miktarlarını sınırlamaz.

**Adım 1 — kuantum sonrası anahtarınızı kaydedin** (bir kez): yukarıdaki [Kuantum sonrası anahtarınızı kaydedin](#register-pqc-key) bölümüne bakın.

**Adım 2 — bir pencere açın.** Pencere açmak bir Cosmos hattı işlemidir; bu nedenle imzasız oluşturulur ve ardından eş imzalanır:

```bash
# at most 1000 QOR in total, at most 20 transactions, for 7,200 blocks (about 9.6 hours on mainnet)
qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json

qorechaind tx pqc cosign window.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**Kapsamı daraltma (v3.2.3 ve sonrası).** İsteğe bağlı iki bayrak, açık bir pencerenin kabul ettiği şeyi kısıtlar: `--native-only` yalnızca düz yerel QOR transferlerini kabul eder (calldata yok, sözleşme oluşturma yok, kod taşıyan alıcı yok) ve `--allowed-targets 0xAAA...,0xBBB...` yalnızca bu alıcılara yönelik işlemleri kabul eder (en fazla 16; bu durumda sözleşme oluşturma reddedilir). Örneğin:

```bash
qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json
```

`--allowed-targets`, pencerenin **hangi** kontratlara ve token'lara dokunabileceğini sınırlar, **ne kadar** olduğunu değil. Listelenen bir token, `approve` dahil o token'ın her miktarını kabul eder ve listelenen bir kontrat, kodunun ve mevcut onaylarının izin verdiği her şeyi taşıyabilir; bu yüzden genel yönlendirici (forwarder veya router) kontratları listelemeyin. Bir pencere yalnızca EVM şeridindeki (klasik imzalı) işlemleri sınırlar; VM'ler arası çağrılar ve authz gibi hibrit PQC imzasıyla imzalanan Cosmos mesajları bunun dışındadır.

Ana ağda bir pencere açmak yaklaşık 180,000 gaz kullanmıştır. [QoreX](/qorex/security-and-recovery#evm-window) içinde aynı adım **Settings → Security → EVM access window** (uygulama) veya **EVM access window** düğmesidir (uzantı). Pencereyi açmak hesap nonce'unuzu ilerletir; bu yüzden cüzdanınızda EVM işlemini hazırlamadan **önce** açın.

**Adım 3 — geriye ne kaldığını kontrol edin:**

```bash
qorechaind query pqc evm-window qor1youraddress...
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/evm_window/qor1youraddress...
```

REST yanıtı, penceresi olmayan bir adres için asla hata vermez; `found: false` döndürür. Alanlar `found`, `live`, `opened_height`, `expiry_height`, `max_txs`, `used_txs`, `max_value`, `used_value`, `remaining_blocks`, `remaining_txs` ve `remaining_value`'dur (uqor tam sayıları, dize olarak döndürülür). Ana ağda `https://api.qore.host` kullanın.

**Adım 4 — EVM hattını normal şekilde kullanın.** MetaMask'tan veya araçlarınızdan her zamanki gibi gönderin. Her işlem pencereden bir işlem yuvası ve (değer + azami ücret) tüketir.

**Bir pencereyi erken kapatın.** Klasik anahtarınızın ele geçirildiğinden şüpheleniyorsanız pencereyi kapatın; kabul etmeye devam edeceği her şey bir sonraki bloktan itibaren reddedilir. Kapatmak ayrıca bekleyen her EIP-7702 delegasyon onayını da iptal eder (v3.2.2'den beri; bir hesabın kodunu değiştiren type-4 işlemi yalnızca kuantum sonrası bir `authorize-evm-delegation` onayından sonra kabul edilir):

```bash
qorechaind tx pqc close-evm-window --from mykey --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor --generate-only > close.json
qorechaind tx pqc cosign close.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**Hatalar**

| Gördüğünüz | Anlamı | Ne yapmalı |
| --- | --- | --- |
| `no open EVM authorisation window; open one with MsgOpenEVMWindow ...` (`pqc` modülü, code 26) | Bu hesap için pencere yok | Adım 2 |
| `... has no registered post-quantum key; the EVM lane requires one` (EVM hattında code 26; pencere açmaya çalışırsanız code 28) | Kayıtlı ML-DSA anahtarı yok | Adım 1 |
| `the EVM authorisation window for ... does not admit this transaction (remaining: ...)` (code 27) | Süresi dolmuş veya tükenmiş; mesaj hangi sınır olduğunu gösterir | Yeni bir pencere açın |
| `invalid EVM authorisation window` (code 28) | Sınırlar aralık dışında (`blocks` 1 ile 17,280 arası, `max-txs` 1 ile 1,000 arası, `max-value` > 0). v3.2.9'dan itibaren bir düğüm böyle bir işlemi mempool'a girerken reddeder, bu yüzden hiçbir ücret alınmaz; v3.2.9'dan önce sınırlar yalnızca yürütme sırasında denetlenirdi, bu yüzden işlem bir bloğa dahil edilir ve ücreti alınırdı | Argümanları düzeltin |

Koddan, QoreChain SDK'sı ve `@qorechain/wallet-adapter` açma ve kapama mesajlarını oluşturabilir ve pencere durumunu okuyabilir; [SDK belgelerine](/sdk/overview) bakın.

Pencere yalnızca EVM hattı için geçerlidir. Cosmos hattı işlemleri her işlemde zaten hibrit imzayı taşır; hiç pencere açmazsanız EVM işlemleriniz reddedilir, başka hiçbir şey değişmez.

## SVM RPC Kullanımı

QoreChain'in SVM yürütme ortamı, `8899` portunda Solana uyumlu bir RPC arayüzü sunar. SVM işlem hattı ana ağda kapalıdır; bu nedenle orada kullanabileceğiniz kısım bu okuma metodlarıdır. Test ağında hat açıktır; işlem göndermek için bkz. [Test Ağında SVM](/developer-guide/svm-testnet-v329).

### Geçerli Slotu Alma

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getSlot",
    "id": 1
  }' | jq '.result'
```

### Bir Hesap Bakiyesini Alma

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["YourSVMPublicKey"],
    "id": 1
  }' | jq '.result'
```

## Yaygın CLI Kalıpları

`qorechaind` CLI ile çalışırken şu bayraklar sıkça kullanılır:

| Bayrak             | Açıklama                       | Örnek                          |
| ------------------ | ----------------------------- | ------------------------------ |
| `--chain-id`       | Hedef zinciri belirtir        | `--chain-id qorechain-diana`   |
| `--fees`           | uqor cinsinden işlem ücreti (gaz limiti × en az 0.1) | `--fees 40000uqor` |
| `--from`           | İmzalama anahtarı adı veya adresi | `--from mykey`             |
| `--output`         | Yanıt biçimi                  | `--output json`                |
| `--node`           | Bağlanılacak RPC uç noktası   | `--node tcp://localhost:26657` |
| `--gas`            | İşlem için gaz limiti         | `--gas 400000` (veya `--gas auto`) |
| `--gas-adjustment` | Tahmini gaz için çarpan       | `--gas-adjustment 1.5`         |
| `--gas-prices`     | `--fees` yerine gaz fiyatı    | `--gas-prices 0.1uqor`         |
| `--generate-only`  | İmzasız işlemi yazdırır (`tx pqc cosign` öncesinde gereklidir) | `--generate-only` |
| `-y`               | Onay istemini atla            | `-y`                           |

### Örnek: Tüm Yaygın Bayraklarla Tam Komut

```bash
qorechaind tx bank send mykey qor1recipient... 500000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --node tcp://localhost:26657 \
  --output json \
  --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

## Sonraki Adımlar

İlk işleminizi gönderdiğinize göre, QoreChain'in sunduğu daha fazlasını keşfedin:

* **Stake Etme ve Delegasyon** — QOR stake edin ve ödüller kazanın
* **Varlık Köprüleme** — Varlıkları zincirler arasında taşıyın
* **EVM Geliştirme** — QoreChain üzerinde Solidity akıllı sözleşmeleri dağıtın
