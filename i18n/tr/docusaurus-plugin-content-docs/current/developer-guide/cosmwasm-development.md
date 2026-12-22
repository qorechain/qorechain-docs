---
slug: /developer-guide/cosmwasm-development
title: QoreChain Native Geliştirme
sidebar_label: QoreChain Native Geliştirme
sidebar_position: 3
---

# QoreChain Native Geliştirme

QoreChain, **QoreChain Native** akıllı sözleşmelerini destekler. QoreChain Native, QoreChain'in **CosmWasm** çalışma zamanına verdiği addır: geliştiriciler standart CosmWasm kütüphanelerine (`cosmwasm-std`) karşı güvenli, sandbox'lanmış Rust programları yazar ve bunları WebAssembly'ye derler. QoreChain Native sözleşmeleri, QoreChain'in üçlü VM mimarisi içinde EVM ve SVM programlarıyla birlikte çalışır.

:::note
Aşağıdaki komutlar, ilk olarak 7 Haziran 2026'da başlatılan (mevcut zincirin ilk bloğu 29 Haziran 2026) ve 22 Aralık 2026'dan beri **v3.3.0** düğüm sürümünü çalıştıran (yönetişim önerisi 22, yükseklik 4.881.500; v3.2.10 9 Aralık 2026'dan, 21 numaralı hızlandırılmış yönetişim önerisi, yükseklik 4.653.500; v3.2.9 26 Kasım 2026'dan beri, yönetişim önerisi 18, yükseklik 4.420.000; v3.2.8 18 Kasım 2026'dan beri; v3.2.7 12 Kasım 2026'dan beri; v3.2.6 4 Kasım 2026'dan beri; v3.2.5 29 Ekim 2026'dan beri, v3.2.4 23 Ekim 2026'dan beri) **`qorechain-vladi`** ana ağını kullanır. v3.3.0 çalıştıran (8 Aralık 2026'dan beri; v3.2.10 24 Kasım'dan beri, v3.2.9 20 Kasım'dan beri, v3.2.8 12 Kasım'dan beri, v3.2.4 19 Ekim 2026'dan beri) test ağı için `--chain-id qorechain-diana` kullanın.
:::

:::caution Kod yükleme ve örnekleme ana ağda açık izin gerektirir; test ağı farklıdır
Bu yazının kaleme alındığı sırada (27 Ekim 2026'da kontrol edildi), `code_upload_access` ve `instantiate_default_permission` **ana ağda** **`Nobody`** olarak ayarlanmıştır, yani `MsgStoreCode` ve `MsgInstantiateContract`, QoreChain Native'in üzerine inşa edildiği çalışma zamanı olan CosmWasm için sektör genelinde yayımlanan bir güvenlik uyarısının ardından keyfi hesaplara açık değildir. **`qorechain-diana` test ağında** ayarlar farklıdır: `code_upload_access` hâlâ `Nobody`'dir (kod yalnızca yönetişim aracılığıyla depolanır), ancak `instantiate_default_permission` **`Everybody`**'dir ve test ağı yönetişimi tarafından 27 Ekim 2026'da ayarlanmıştır; dolayısıyla her hesap, kendi izni buna izin veren depolanmış bir kodu örnekleyebilir. Önce canlı parametreleri kontrol edin, çünkü bu tam olarak yönetişimin değiştirebileceği türden bir ayardır (ana ağda şu anda hiç depolanmış sözleşme kodu yoktur):

```bash
qorechaind query wasm params
# or: curl -s https://api.qore.host/cosmwasm/wasm/v1/codes/params  (substitute api-testnet.qore.host for testnet)
```

Zincirin devre kesicisi (circuit breaker) mesaj türlerini ağ genelinde de kapatabilir (`qorechaind query circuit disabled-list`). **Ana ağda** `MsgStoreCode`, `MsgInstantiateContract` ve `MsgInstantiateContract2` listededir; bu nedenle bu girdiler kaldırılana kadar yalnızca izni yükseltmek yeterli değildir. **Test ağında** yalnızca `MsgStoreCode` listededir: örnekleme açıktır, yükleme değildir.

**Test ağı: yönetişim tarafından depolanan gözden geçirilmiş sözleşmeler.** Test ağında sıradan hesaplar kod yükleyemediğinden, yönetişim herkesin örnekleyebileceği (`instantiate_permission` `Everybody`) beş gözden geçirilmiş sözleşme depoladı: cw20-base (token), cw721-base (NFT koleksiyonu), cw4-group, cw3-fixed-multisig ve küçük bir sayaç sözleşmesi. Bu yazı hazırlanırken bunlar, bu sırayla 859 ile 863 arası kod kimlikleridir; `GET /cosmwasm/wasm/v1/code` ile, oluşturucu olarak yönetişim modülü hesabıyla listelenir ve `data_hash` değerleriyle tanımlanır; kimlikleri koda sabitlemek yerine canlı listeden okuyun. Yalnızca test ağında vardırlar. Ana ağda depolanmış kod yoktur.

Bu kısıtlama, zaten örneklenmiş sözleşmeleri etkilemez — mevcut bir sözleşmeye karşı `execute` ve `query` bu ayardan bağımsız olarak normal şekilde çalışır.
:::

:::caution `tx pqc cosign` ile imzalayın
Ana ağ ve test ağı, her Cosmos şeridi (lane) işleminde hibrit bir kuantum-sonrası imza gerektirir; bu nedenle bu sayfadaki `tx` komutları yazıldığı gibi yayınlanmaz. Bunlar işlemi `--generate-only > tx.json` ile oluşturur; ardından `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` ile imzalayıp yayınlayın (imzalayıcı, [indirme manifestosundaki](/developer-guide/running-a-node#fetch-the-manifest) sürüm ikili dosyasında bulunur; herkese açık kaynaktan derlenen sürümde yoktur). Ağ ücret tabanı **gas birimi başına 0,1 uqor**'dur ve `--gas-prices 0.1uqor` bunu ifade eder; hibrit imza, simülasyonun içermediği yaklaşık 47.000 gas ekler, bu yüzden `1.5` ayarı kullanılır. (v3.2.7'den itibaren, 6 Kasım 2026'dan beri testnet'te ve 12 Kasım 2026'dan beri mainnet'te, kuantum sonrası doğrulama ücreti sabit 2.000 gas'tir.) Bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing).
:::

---

## Önkoşullar

| Bağımlılık                 | Sürüm                   | Amaç                            |
| --------------------------- | ------------------------ | -------------------------------- |
| **Rust**                    | En güncel kararlı sürüm  | Sözleşme derlemesi               |
| **wasm32-unknown-unknown**  | hedef                    | WebAssembly derleme hedefi       |
| **cargo-generate**          | En güncel                | Proje iskeleti oluşturma         |
| **cosmwasm-std**            | 1.5+                     | QoreChain Native standart kütüphanesi    |

Wasm hedefini kurun:

```bash
rustup target add wasm32-unknown-unknown
```

---

## Sözleşme Yaşam Döngüsü

QoreChain Native sözleşmeleri beş aşamalı bir yaşam döngüsü izler: **Derleme (Build)**, **Depolama (Store)**, **Örnekleme (Instantiate)**, **Çalıştırma (Execute)** ve **Sorgulama (Query)**.

1. **Derleme (Build)** — Sözleşmenizi optimize edilmiş WebAssembly'ye derleyin:

   ```bash
   cd my-contract

   # Standard build
   cargo build --release --target wasm32-unknown-unknown

   # Optimized build (recommended for deployment)
   docker run --rm -v "$(pwd)":/code \
     cosmwasm/rust-optimizer:0.15.0
   ```

   Optimize edilmiş `.wasm` dosyası `artifacts/` dizininde olacaktır.

2. **Depolama (Store)** — Derlenmiş sözleşmeyi zincire yükleyin:

   ```bash
   qorechaind tx wasm store contract.wasm \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   İşlem onaylandıktan sonra (`tx.json` dosyasını yukarıda açıklandığı gibi `tx pqc cosign` ile imzalayıp yayınlayın), depolanan kod kimliğini (code ID) sorgulayın:

   ```bash
   qorechaind query wasm list-code
   ```

3. **Örnekleme (Instantiate)** — Depolanan bir kod kimliğinden yeni bir sözleşme örneği oluşturun:

   ```bash
   qorechaind tx wasm instantiate <code-id> \
     '{"count": 0, "owner": "qor1..."}' \
     --label "my-counter-contract" \
     --from mykey \
     --no-admin \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   | Bayrak               | Açıklama                                          |
   | --------------------- | -------------------------------------------------- |
   | `<code-id>`           | Depolama işleminden dönen sayısal kimlik           |
   | `--label`             | Bu örnek için insan tarafından okunabilir etiket   |
   | `--no-admin`          | Yönetici adresi yok (sözleşme değiştirilemez)      |
   | `--admin <address>`   | Sözleşmeyi geçirebilecek bir yönetici belirler     |

   Sözleşme adresini alın:

   ```bash
   qorechaind query wasm list-contract-by-code <code-id>
   ```

4. **Çalıştırma (Execute)** — Durumu değiştirmek için bir sözleşmenin execute giriş noktasını çağırın:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"increment": {}}' \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   Fon ekleyerek çalıştırma:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"deposit": {}}' \
     --amount 1000000uqor \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

5. **Sorgulama (Query)** — Bir işlem göndermeden sözleşme durumunu okuyun:

   ```bash
   qorechaind query wasm contract-state smart <contract-addr> \
     '{"get_count": {}}'
   ```

   Sorgu yanıtları JSON olarak döndürülür.

---

## Gas ve yükleme limitleri (v3.2.8) {#gas-and-limits}

v3.2.8 sürümünden itibaren (test ağında 12 Kasım 2026'dan, ana ağda 18 Kasım 2026'dan beri):

- **Yürütme gas'i yeniden fiyatlandırıldı.** Bir sözleşme kodunun bir blokta ilk çağrısı bir yükleme maliyeti öder (bir cw20 transferi blokta ilk seferinde yaklaşık 533.000 gas, tekrarlarda yaklaşık 84.000 gas tutar), çağrı kurulumu ve bellek büyümesi ücretlendirilir ve bir tıkanıklık çarpanı fiyatı varsayılan olarak 1x'ten 20x'e kadar ölçekler. Her zaman simülasyon yapın ve en az %30 ekleyin; bir sözleşme çağrısı için gas'i asla sabit yazmayın. Bkz. [Sözleşme çağrıları için gas](/sdk/guides/cosmwasm#gas).
- **Yüklemeler sınırlıdır ve yönetişim denetiminde kalır.** Önce erişim kontrol edilir ve mempool bir yüklemeyi yalnızca izin verilen bir göndericiden kabul eder. Yükleme, bildirilen boyutu için gas'i baştan öder (cw20 için yaklaşık 9,9 milyon gas, cw721 için yaklaşık 22,8 milyon gas). Bir modülde en fazla 4.096 işlev olabilir ve en fazla 32 MiB'a derlenmelidir; kayan nokta komutları hem yüklemede hem de zaten saklanmış kod için çağrı anında reddedilir.

## Yararlı Sorgular

```bash
# List all stored code
qorechaind query wasm list-code

# List all instances of a specific code ID
qorechaind query wasm list-contract-by-code <code-id>

# Get contract info (code ID, admin, label)
qorechaind query wasm contract <contract-addr>

# Get raw contract state by key
qorechaind query wasm contract-state raw <contract-addr> <key-hex>

# Get full contract state (all keys)
qorechaind query wasm contract-state all <contract-addr>

# Get contract history (instantiate/migrate events)
qorechaind query wasm contract-history <contract-addr>
```

---

## Sözleşme Yapısı

Tipik bir QoreChain Native sözleşmesinin üç giriş noktası vardır:

```rust
use cosmwasm_std::{
    entry_point, Binary, Deps, DepsMut, Env, MessageInfo,
    Response, StdResult,
};

#[entry_point]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    msg: InstantiateMsg,
) -> StdResult<Response> {
    // Initialize contract state
    Ok(Response::new().add_attribute("method", "instantiate"))
}

#[entry_point]
pub fn execute(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    msg: ExecuteMsg,
) -> StdResult<Response> {
    // Handle state-changing operations
    Ok(Response::new().add_attribute("method", "execute"))
}

#[entry_point]
pub fn query(
    deps: Deps,
    _env: Env,
    msg: QueryMsg,
) -> StdResult<Binary> {
    // Handle read-only queries
    Ok(Binary::default())
}
```

---

## VM'ler Arası Çağrılar

Bir QoreChain Native sözleşmesi, göndericisi kendisi olan bir `MsgCrossVMCall` zincir mesajı göndererek **EVM**'yi senkron (varsayılan) veya kuyruğa alınmış biçimde çağırabilir; bkz. [QoreChain Native sözleşmesinden EVM sözleşmesine](/developer-guide/cross-vm-reference#wasm-to-evm). Bunun için sözleşme tarafında özel bir bağlama (binding) yoktur (sözleşmelerin yayabileceği özel bir `QoreChainMsg` mesajı bulunmaz). Bir QoreChain Native sözleşmesi v3.3.0'dan (test ağı) itibaren **SVM**'yi de çağırabilir. v3.2.3'ten itibaren çağıranın kendi şeridine yapılan bir çağrı reddedilir ve başarısız olan sıraya alınmış bir çağrı geride hiçbir yan etki bırakmaz. v3.3.0'dan itibaren, kendisine `0x0901` köprüsü üzerinden ulaşılan bir sözleşme EVM'yi geri çağırabilir. Tüm yönler için bkz. [Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what).

:::caution VM'ler arası çağrılar ana ağda kapalıdır
`MsgCrossVMCall`, ana ağın devre kesici listesindedir (`qorechaind query circuit disabled-list`) ve SVM şeridi orada kapalıdır; dolayısıyla ana ağda hiçbir VM'ler arası çağrı yapılamaz (29 Kasım 2026'da kontrol edildi). Test ağında çağrı mesajı etkindir.
:::

---

## Modül Entegrasyonu

QoreChain Native sözleşmeleri, standart mesaj iletimi yoluyla Cosmos SDK modülleriyle etkileşime girebilir:

```rust
// Send native tokens via the bank module
let send_msg = BankMsg::Send {
    to_address: "qor1recipient...".to_string(),
    amount: vec![Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    }],
};

// Delegate to a validator via the staking module
let delegate_msg = StakingMsg::Delegate {
    validator: "qorvaloper1...".to_string(),
    amount: Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    },
};
```

---

## Sözleşme Geçişi

Sözleşme bir `--admin` adresiyle örneklendiyse, yönetici onu yeni bir kod kimliğine geçirebilir:

```bash
qorechaind tx wasm migrate <contract-addr> <new-code-id> \
  '{"migrate_msg": {}}' \
  --from admin-key \
  --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
  --generate-only > tx.json
```

Bu, mevcut sözleşme durumuyla yeni kod üzerindeki `migrate` giriş noktasını çağırır.

---

## Sonraki Adımlar

* [VM'ler Arası Birlikte Çalışabilirlik](/developer-guide/cross-vm-interoperability#who-can-call-what) — QoreChain Native'dan EVM'ye yapılanlar dahil hangi VM'ler arası çağrıların var olduğu
* [SVM Geliştirme](/developer-guide/svm-development) — QoreChain üzerinde BPF programları dağıtın
* [EVM Precompile'ları](/developer-guide/evm-precompiles) — Solidity precompile'ları için başvuru (ana ağda hiçbiri etkin değil; test ağının etkin listesinde dört tanesi var)
