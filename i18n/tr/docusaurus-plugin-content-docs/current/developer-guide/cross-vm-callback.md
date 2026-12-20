---
slug: /developer-guide/cross-vm-callback
title: Geri Çağrılı Çapraz VM Çağrıları
sidebar_label: Geri Çağrılı Çapraz VM Çağrıları
---

# Geri Çağrılı Çapraz VM Çağrıları

Bir Solidity sözleşmesi, `0x0000000000000000000000000000000000000901` adresindeki CrossVM köprü precompile'ı aracılığıyla bir QoreChain Native sözleşmesini veya bir SVM programını çağırır. v3.3.0'dan itibaren precompile'ın ikinci bir giriş noktası vardır: `executeCrossVMCallWithCallback`. Bu, diğer tarafın aynı işlem sırasında kendisini geri çağırabilmesini isteyen sözleşmeler içindir. Bu sayfa onu ne zaman kullanacağınızı, yükün nasıl oluşturulacağını ve test ağında çalıştırılmış bir sözleşme ile bir betiği gösterir.

## Nerede canlı {#where-live}

| Ağ | Durum |
| --- | --- |
| Test ağı `qorechain-diana` (v3.3.0) | Şu anda canlı. `0x0901` precompile'ı etkindir ve yanıt verir. 21 Aralık 2026'da gerçek bir işlemle kontrol edildi (aşağıda). |
| Ana ağ `qorechain-vladi` | Fonksiyon v3.3.0 ile gelir (4,881,500 yüksekliğinde uygulandı). EVM'den çapraz VM çağrıları, ayrı yönetişim oylamalarına kadar ana ağda kapalı kalır: `0x0901` precompile'ı etkin değildir ve köprü izin listesi yükseltmede boştur. v3.3.0'a yerleşiktir, ana ağda yönetişim yoluyla adım adım açılır. |

## İki fonksiyon {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

İkisi de aynı argümanları alır ve aynı sonucu döndürür. `targetVM`, bir QoreChain Native sözleşmesi için `1`, bir SVM programı için `2`'dir. Seçiciler, her imzanın Keccak-256 hash'inin ilk dört baytıdır; ikisi de bu sayfa için yeniden hesaplandı.

Fark tek bir kuraldır:

* **`executeCrossVMCall`**: çağrı çalışırken çağıran sözleşme askıya alınır. Köprü üzerinden ulaşılan hiçbir şey ona yeniden giremez.
* **`executeCrossVMCallWithCallback`**: çağıran sözleşme, bu seçiciyi seçerek yeniden girilebilir olduğunu söyler. Çağrının ulaştığı bir QoreChain Native sözleşmesi veya bir SVM programı bu durumda onu, aynı işlemin içinde iç içe bir EVM çalıştırması olarak geri çağırabilir. Tipik kullanımlar bir takas geri çağrısı veya bir flash-loan geri çağrısıdır.

### Sözleşmeler neden bunu açıkça seçmeli {#why}

Seçimi, çağıranı değil, sözleşmenin kendi kodu yapar. Bir çağıranın `targetVM` veya yöntem seçimini `executeCrossVMCall`'a ileten bir sözleşme, çağıran ne verirse versin asla yeniden girilebilir olmaz.

Geri çağrı istemenin eski yolu, yani `executeCrossVMCall` üzerinde `targetVM` içinde `0x80` bitini ayarlamak (`0x81` veya `0x82`), reddedilir: test ağı `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` yanıtını verir (21 Aralık 2026'da salt okunur çağrı). Bunun yerine yeni seçiciyi kullanın.

### Bir geri çağrı için hâlâ geçerli olan kurallar {#rules}

Bir geri çağrı, yeniden girişin tüm kurallarına sahip iç içe bir EVM çalıştırmasıdır:

* köprü izin listesi ve devre kesici geçerlidir;
* çağıran hesabın EVM penceresi işlemleri kabul etmelidir;
* iç içe geçme derinliği 4 ile sınırlıdır ve sözleşme başına bir çapraz VM çerçevesi vardır;
* iç içe bir çalıştırma kendini yok edemez (self-destruct);
* geri çağrı, çağıranın köprü çağrısından önce yazdığı depolamayı görür; bu yüzden çağrıdan önce konan bir yeniden giriş kilidi geçerli kalır ve çağıran, çağrı döndüğünde geri çağrının yazdıklarını görür, tıpkı Ethereum'daki herhangi bir yeniden girişli çağrıdan sonra olduğu gibi;
* iç içe çalıştırmanın logları işlem makbuzunda görünür.

Sözleşmeyi Ethereum'daki herhangi bir harici çağrı için yazacağınız gibi yazın: önce durumunuzu güncelleyin, bir kilit tutun ve çağrıdan sonra dünyanın değişmediğini varsaymayın.

## Hedefe göre yük {#payload}

### QoreChain Native hedefi {#payload-native}

`targetContract`, sözleşmenin bech32 adresidir (`qor1...`), bir dize olarak. `payload`, sözleşmenin UTF-8 bayt olarak JSON execute iletisidir. Çağrıya eklenen fonlar [eklenen değer](#value) bölümünde ele alınır.

### SVM hedefi {#payload-svm}

`targetContract`, programdır; izin listesinin listelediği biçimde (örneğin System programı `11111111111111111111111111111111`). `payload`, hesaplarıyla birlikte tek bir talimattır ve şöyle paketlenir:

1. hesap sayısı, 8 bayt big-endian;
2. her hesap için 32 baytlık adresi ve ardından bir bayrak baytı (`1` signer, `2` writable, `3` ikisi);
3. talimat verisinin uzunluğu, 8 bayt big-endian;
4. talimat verisi.

Yalnızca çağıran sözleşmenin kendi SVM adresi signer olarak işaretlenebilir. Verinin ardından bayt içeren bir yük reddedilir. Test ağında (21 Aralık 2026) System programına gönderilen iki bozuk yük (`0x00` ve sıfır sayısını izleyen kötü bir uzunluk) `svm error 15: invalid instruction data` ile reddedildi. Bu seçici üzerinden başarılı bir SVM çağrısı bu sayfa için çalıştırılmadı; kodsuz bir hesabın ihtiyaç duyduğu pencereler ve eski seçiciyle başarılı olan bir işlem için [EVM'den SVM'ye](/developer-guide/cross-vm-interoperability#evm-to-svm) bölümüne bakın.

## Kimler çağrılabilir {#allowlist}

Her sözleşme her sözleşmeyi çağıramaz. Precompile yalnızca yönetişimin köprü izin listesine koyduğu hedeflere ulaşır. Canlı okuyun:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

21 Aralık 2026'da test ağı listesinde sekiz QoreChain Native sözleşmesi (`cosmwasm:qor1...`) ve System programı (`svm:11111111111111111111111111111111`) vardı. Listede olmayan bir hedef reddedilir. Ana ağda liste yükseltmede boştur.

## Eklenen değer {#value}

Düz bir çağrı fon taşımaz. v3.3.0'dan itibaren test ağında, bir QoreChain Native hedefine bir çağrıyla gönderilen QOR, çağrının fonları olur; yalnızca tam `uqor` olarak (`MsgCrossVMCall` ileti yolu `--funds` alır; bkz. [Çapraz VM Birlikte Çalışabilirliği](/developer-guide/cross-vm-interoperability)). Aşağıdaki örnek hiç göndermez ve bu sayfa için değerli hiçbir çağrı çalıştırılmadı.

## Sonuç {#result}

Precompile, hedefin yanıtını `abi.encode(bytes)` olarak döndürür; bu yüzden Solidity arayüzü `returns (bytes memory)` bildirir ve derleyici çözer. Bir QoreChain Native hedefi için baytlar, sözleşmenin yanıtının `data` alanıdır. Aşağıda kullanılan hedef bir JSON kaydıyla yanıt verir; sözleşme onu sakladı ve betik çözdü:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender`, çağıran sözleşmedir ve `qor1...` adresi olarak gösterilir. Reddedilen veya başarısız olan bir çağrı bir `Error(string)` nedeniyle geri döner (revert) ve EVM işleminin herhangi bir yerindeki bir revert, diğer tarafın yaptığını geri alır.

## Senkron ve kuyruğa alınmış çağrılar {#queued}

Precompile yolu senkron ve atomiktir: her şey sizin işleminizde olur. `MsgCrossVMCall` iletisi ve `async` bayrağıyla yapılan bir çağrı ayrı bir yol izler: kuyruğa alınır ve sonraki bir blokta çalışır; bu yüzden atomik değildir ve aynı işlemde sizi geri çağıramaz. Limitleri: en fazla 65,536 baytlık bir ileti yükü (`max_message_size`) ve 100 blokluk bir zaman aşımı (`queue_timeout_blocks`); sonrasında işlenmemiş bir ileti zaman aşımına uğramış olarak işaretlenir. İkisini de `GET /qorechain/crossvm/v1/params` üzerinden okuyun. Bkz. [İleti Yaşam Döngüsü](/developer-guide/cross-vm-interoperability#message-lifecycle).

## Örnek sözleşme {#contract}

Bu sözleşme, bir QoreChain Native sözleşmesine bir not kaydeder. Çağrıdan önce bir kilit koyar ve durumunu günceller. Solidity 0.8.24 ile derlendi (Foundry `forge build`, 21 Aralık 2026) ve test ağında dağıtılıp çağrıldı.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

Hedef, test ağındaki `qday-receipts` sözleşmesidir; execute iletisi `{"record":{"note":"..."}}` biçimindedir (1 ila 140 karakter). EVM'yi geri çağırmaz, bu yüzden bu çalıştırma bir geri çağrının kendisini değil, çağrıyı ve sonucu gösterir. Bir geri çağrı, EVM'yi çağıran bir hedef gerektirir; izin listesindeki hiçbir sözleşme bunu yapmaz ve kod yükleme test ağında yalnızca yönetişime aittir, dolayısıyla tam bir geri çağrı gidiş dönüşü bu sayfa için **test edilmedi**.

## Test ağında çalıştırın {#run}

EVM hattı, bir işlemi yalnızca kayıtlı bir kuantum sonrası anahtarı ve açık bir EVM penceresi olan bir hesaptan kabul eder. Önce [Kuantum Sonrası Anahtarınızı Kaydetmek ve Kanıtlamak](/developer-guide/key-registration) ve [EVM penceresi](/developer-guide/evm-development#evm-window) bölümlerini izleyin. Bu test için pencere `qorechaind tx pqc open-evm-window 7200 30 100qor` ile açıldı. Birkaç QOR'lu tek kullanımlık bir anahtar kullanın; test ağı QOR'unun değeri yoktur. EVM zincir kimliği `9800`, RPC `https://evm-testnet.qore.host`.

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

ethers.js ile, köprü çağrısının kendisi için calldata imzadan oluşturulur:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### Test ağında olanlar (21 Aralık 2026) {#evidence}

| Adım | Sonuç |
| --- | --- |
| Dağıtım | Sözleşme `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, işlem `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, yükseklik 12,210,446, kullanılan gaz 698,768 |
| `record` | İşlem `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, yükseklik 12,210,466, durum başarılı. `calls()` 1 okundu ve `lastResult()` yukarıda gösterilen JSON kaydını tuttu |
| `record` için `eth_estimateGas` | 1,012,798 gaz |
| `targetVM` 129 ile eski seçici | `unsupported target VM type 129` ile reddedildi |

## Gaz limitini ayarlamak {#gas}

Bir çapraz VM çağrısı işleminizin içinde ikinci bir VM çalıştırır, bu yüzden ölçün:

1. Aynı argümanlarla `eth_estimateGas` (`cast estimate`) çağırın.
2. Gaz limitini tahmin artı bir marj olarak ayarlayın. Yukarıda 1,012,798'lik bir tahmin 1,250,000 ile gönderildi, yaklaşık %23 fazla.
3. İşlem gaz sınırının, v3.3.0'dan itibaren **16,777,216**'nın, altında veya eşit kalın (bkz. [Gaz limitleri](/developer-guide/evm-development#gas-limits)).
4. Ücret kuralını unutmayın: ücret, kullanılan gazın ve belirlediğiniz gaz limitinin yarısının büyüğü üzerinden alınır. Yukarıdaki `record` işlemi, 1,250,000'lik bir limitle, tam olarak limitin yarısı olan 625,000 kullanılan gaz bildirdi. Çok yüksek bir limit size o yarıya mal olur.

## Sınırlar {#limits}

* Ana ağ: precompile yükseltmede etkin değildir; izin listesi boştur. Yönetişim açana kadar bu sayfadaki hiçbir şey ana ağda çalışmaz.
* Bir hedef izin listesinde olmalıdır; hangisinin olacağına yönetişim karar verir.
* Tam bir geri çağrı gidiş dönüşü, eklenmiş değerli bir çağrı ve geri çağrı seçicisi üzerinden başarılı bir SVM çağrısı bu sayfa için çalıştırılmadı.
* `eth_estimateGas` bir simülasyondur. Bir sonraki bloğun durumuna bağlı bir çağrı çalıştığında daha fazla gaz kullanabilir.
