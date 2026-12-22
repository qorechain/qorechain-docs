---
slug: /developer-guide/cross-vm-interoperability
title: VM'ler Arası Birlikte Çalışabilirlik
sidebar_label: VM'ler Arası Birlikte Çalışabilirlik
sidebar_position: 5
---

# VM'ler Arası Birlikte Çalışabilirlik

QoreChain üç sanal makine çalıştırır: EVM, QoreChain Native (CosmWasm çalışma zamanı) ve SVM. `x/crossvm` modülü ve CrossVM köprüsü precompile'ı, bunlardan birindeki bir çağıranın diğerindeki kodu çağırmasını sağlar. Her yön mevcut değildir ve yanıt iki ağ arasında farklıdır; bu nedenle aşağıdaki tabloyla başlayın.

## Kim neyi çağırabilir {#who-can-call-what}

**Ana ağ `qorechain-vladi` (sürüm v3.3.0):** hiçbir VM'ler arası çağrı yapılamaz. Çağrı yolları v3.3.0'a yerleşiktir ve ana ağda yönetişim aracılığıyla adım adım açılır; henüz hiçbiri açık değildir. `MsgCrossVMCall` devre kesici tarafından kapatılmıştır, CrossVM köprüsü precompile'ı etkin değildir, köprü izin listesi boştur ve SVM şeridi kapalıdır (ilk olarak 11 Aralık 2026'da v3.2.10 üzerinde kontrol edildi; v3.3.0 22 Aralık 2026'da uygulandıktan sonra da hâlâ kapalı).

**Test ağı `qorechain-diana` (sürüm v3.3.0, 8 Aralık 2026'dan beri):** v3.3.0'ın eklediği yönler işaretlenmiştir. Bunlar 11 Aralık 2026'da sürüm kurallarından ve canlı özellik anahtarlarından okundu; bu sayfa için bu yönler üzerinden hiçbir işlem gönderilmedi.

| Çağıran | QoreChain Native'a | EVM'ye | SVM'ye |
| ------ | ------------------- | ------ | ------ |
| EVM sözleşmesi | Evet, `0x0901` precompile'ı üzerinden, izin listesindeki sözleşmeler | Aynı şerit | Evet, `0x0901` üzerinden, izin listesindeki programlar |
| EVM hesabı | Evet, `0x0901` üzerinden, izin listesindeki sözleşmeler | Aynı şerit | Evet, `0x0901` üzerinden, izin listesindeki programlar; bir EVM penceresi **ve** bir SVM penceresi ile |
| Native hesap (20 baytlık adres) | Evet, `MsgCrossVMCall` ile | Evet, `MsgCrossVMCall` ile | Evet, `MsgCrossVMCall` ile |
| QoreChain Native sözleşmesi | Aynı şerit | Evet, `MsgCrossVMCall` ile | Evet, `MsgCrossVMCall` ile (v3.3.0'dan itibaren) |
| SVM programı | Yalnızca yönetişimin listelediği programlar (v3.3.0'dan itibaren); **hiçbiri listelenmemiş** | QoreChain Native ile aynı | Aynı şerit |

* **Yönetişim izin listesi precompile için geçerlidir.** EVM şeridinin `0x0901` üzerinden nelere ulaşabileceğini sınırlar. Kendi `MsgCrossVMCall` mesajını imzalayan bir hesap bu listeyle sınırlı değildir.
* **Bir QoreChain Native sözleşmesi v3.3.0'dan itibaren SVM'yi çağırabilir.** SVM tarafında o sözleşme için türetilen bir adres olarak imza atar ve başka hiçbir şey olarak atmaz.
* **SVM programları diğer iki şeridi yalnızca yönetişim onları** `svm_outbound_programs` içinde listelerse **çağırır**. 11 Aralık 2026'da liste boştu, dolayısıyla hiçbir SVM programı çağıramıyordu. Köprünün SVM'ye giden kuyruklu bir yolu yoktur.
* **SVM'ye yapılan native bir çağrı** hesabın kendi mesajı olmalıdır: başka bir hesap onu bir authz izni altında gönderdiğinde reddedilir. Fon taşıyamaz ve SVM şeridi veya mesajları devre kesici tarafından kapalıyken reddedilir. Test ağında 23 Kasım 2026'da görüldü: Memo programına yapılan bir çağrı (işlem `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, yükseklik 10.632.139, kod 0).
* **Yeniden giriş.** Test ağında v3.3.0'dan itibaren, `0x0901` üzerinden ulaşılan bir QoreChain Native sözleşmesi EVM'yi geri çağırabilir; o sürümden önce bir çağrı zincirinde EVM'ye yalnızca bir kez girilebiliyordu. Çağıranın kendi şeridine yapılan bir çağrı reddedilir.

---

:::note
Aşağıdaki uç noktalar varsayılan olarak yerel bir düğüme yöneliktir. Ana ağda **`qorechain-vladi`** RPC uç noktalarını kullanın (Cosmos RPC **26657**, EVM JSON-RPC **8545**); test ağı **`qorechain-diana`** şeklindedir.
:::

---

## Yollar {#paths}

| Yol | Nereden nereye | Zamanlama | Mekanizma |
| ---- | ----------- | ------ | --------- |
| **Precompile** | EVM'den QoreChain Native'a veya SVM'ye | Aynı işlem | `0x0000...0901` adresindeki precompile (yalnızca test ağı) |
| **Mesaj, varsayılan** | Yukarıdaki tablodaki gibi native hesaplar ve QoreChain Native sözleşmeleri | Aynı işlem | `MsgCrossVMCall`; bir başarısızlık tüm işlemi geri alır |
| **Mesaj, kuyruğa alınmış** | `async` ayarlı `MsgCrossVMCall`; EVM köprüsünden SVM'ye kullanılamaz | Sonraki blok (veya daha sonra) | Mesaj kuyrukta bekler |

---

## Senkron Yol (EVM'den QoreChain Native'a) {#synchronous-path-evm-to-qorechain-native}

Senkron yol, `0x0000000000000000000000000000000000000901` adresinde bir EVM **önderlenmiş işlevi** kullanır. Solidity sözleşmelerinin QoreChain Native sözleşmelerini çağırmasına ve aynı işlem içinde bir yanıt almasına olanak tanımak üzere tasarlanmıştır.

:::warning Ana ağda etkin değil; test ağında izin listesiyle etkin
CrossVM bridge ön derlemesi `qorechain-vladi` üzerinde **etkin değildir**: orada `0x…0901` adresine yapılan bir çağrı başarılı olur ve boş veri döndürür. `qorechain-diana` üzerinde ise `active_static_precompiles` listesinde yer alır. Ön derleme bir `STATICCALL` çağrısını reddeder, iç içe çağrısını çağıran çerçevenin gazından düşer ve bir EVM revert işlemi karşı tarafı da geri alsın diye bunu journal'a kaydeder, yalnızca izin listesindeki hedeflere ulaşır ve cross-VM circuit breaker kuralına uyar. Yalnızca bir yönetişim teklifinin onu etkin listeye eklediği yerde çalışır; bu da yalnızca testnet için geçerlidir. v3.3.0 çalıştıran mainnet'te ön derleme ve cross-VM çağrıları, yönetişim onları açana kadar kapalı kalır. Aşağıdaki örnek, düğümün çözdüğü yapıdır; testnet'te izin listesi sınırları içinde çağrılabilir (sonraki bölüm). Bkz. [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
:::

### Solidity Örneği

Düğüm, önderlenmiş işlevin girdisini 4 baytlık bir seçici (selector) ve ardından `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` işlevinin ABI ile kodlanmış argümanları olarak çözer (seçici `0x3c11078c`). Hedefin aynı işlem sırasında kendisini geri çağırabilmesini isteyen bir sözleşme bunun yerine `executeCrossVMCallWithCallback(uint8,string,bytes)` işlevini kullanır (seçici `0xe152b7a0`, aynı argümanlar ve sonuç); `targetVM` üzerinde `0x80` bitini eski seçiciyle ayarlamak (`0x81`, `0x82`) reddedilir. Bkz. [Geri Çağırmalı VM'ler Arası Çağrılar](/developer-guide/cross-vm-callback). `targetVM`, bir QoreChain Native sözleşmesi için `1`'dir ve bir SVM programı için `2`'dir (test ağı, bkz. [EVM'den SVM'ye](#evm-to-svm)); `0` EVM'dir ve köprü onu hedef olarak reddeder. Bir QoreChain Native hedefi için `targetContract`, dize olarak sözleşmenin bech32 adresidir ve `payload`, UTF-8 JSON baytları olarak sözleşmenin execute mesajıdır. v3.2.5'ten beri precompile, hedefin yanıtını `abi.encode(bytes)` olarak döndürür; bunu `abi.decode(ret, (bytes))` ile çözün.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CrossVMCaller {
    address constant CROSSVM = 0x0000000000000000000000000000000000000901;
    uint8 constant TARGET_QORECHAIN_NATIVE = 1;

    function callQoreChainNative(string calldata contractAddr, bytes calldata executeMsg)
        external
        returns (bytes memory)
    {
        bytes memory data = abi.encodeWithSignature(
            "executeCrossVMCall(uint8,string,bytes)",
            TARGET_QORECHAIN_NATIVE,
            contractAddr,
            executeMsg
        );
        (bool ok, bytes memory ret) = CROSSVM.call(data);
        require(ok, "cross-VM call failed");
        // While the precompile is not active, the call succeeds with empty data
        // and nothing executes; treat an empty reply as a failure.
        require(ret.length > 0, "cross-VM precompile not active or empty reply");
        return abi.decode(ret, (bytes));
    }
}
```

Bu, düğümün çözdüğü düzendir; `@qorechain/rdk` kodlayıcısının oluşturduğu düzenle aynıdır ve yukarıdaki sözleşme [Multi-VM](/rollups/multi-vm) sayfasındaki başlangıç şablonuyla eşleşir. v3.3.0'a kadar önderlenmiş işlev üzerinden fon eklenemez; test ağında v3.3.0'dan itibaren, bir QoreChain Native hedefine yapılan çağrıyla gönderilen QOR çağrının fonu olur (yalnızca tam uqor) (`MsgCrossVMCall` mesaj yolu `--funds` alır). Önderlenmiş işlev ana ağda etkin olmadığı için örnek bugün orada bir şey yapamaz. Test ağında sonraki bölümde açıklanan izin listesi dahilinde çalışır; örnek sözleşmenin kendisi bu sayfa için dağıtılmadı, aşağıdaki çağrı doğrudan `eth_call` ile yapıldı.

Önderlenmiş işlevin etkin olduğu yerde, QoreChain Native sözleşmesini hemen yürütür ve sonucu döndürür. (`@qorechain/rdk`'nin 0.6.0'dan itibaren bulunan `encodeCrossVmCalldata` yardımcısı calldata'yı oluşturur; bkz. [Multi-VM](/rollups/multi-vm).) Gaz maliyeti: **50.000 taban + girdi baytı başına 4 + yürütme maliyeti**.

### Test ağı izin listesi {#testnet-allowlist}

`qorechain-diana` üzerinde precompile yalnızca, test ağı yönetişiminin yürüttüğü köprü izin listesindeki hedeflere ulaşır. `GET /qorechain/crossvm/v1/params` bunları `bridge_allowed_targets` içinde listeler: QoreChain Native sözleşmeleri `cosmwasm:qor1...`, SVM programları ise `svm:<program>` biçiminde. Liste yönetişim önerileriyle değişir, bu yüzden canlı olarak okuyun. 11 Aralık 2026'da listede sekiz QoreChain Native sözleşmesi ve bir SVM programı, yani System programı (`svm:11111111111111111111111111111111`) vardı.

`executeCrossVMCall(1, target, 0x7b7d)` ile `0x…0901` adresine yapılan ve 7 Kasım 2026'da çalıştırılan iki salt okunur `eth_call` isteği iki sonucu gösterir:

* **İzin listesi dışındaki hedef:** `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted` ile geri alınır.
* **İzin listesindeki hedef:** çağrı sözleşmeye ulaşır (düğüm, boş `{}` mesajı için sözleşmenin kendi hatasını bildirir: `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

Ana ağda precompile (`0x…0901`) ve VM'ler arası çağrılar **kapalı** kalır ve izin listesi boştur.

### EVM'den SVM'ye (test ağı) {#evm-to-svm}

v3.2.10'dan beri test ağındaki bir EVM sözleşmesi veya hesabı, `targetVM` `2` ile `0x0901` üzerinden izin listesindeki bir SVM programını çağırabilir.

* **Nasıl çağrılır.** Değer göndermeyen düz bir `CALL`; `STATICCALL` ve `DELEGATECALL` reddedilir. Çağrı aynı işlem içinde çalışır ve bir EVM revert'i çağrının SVM tarafındaki etkisini geri alır.
* **SVM tarafında kim imzalar.** Bir sözleşme kendi kanonik SVM adresi olarak hareket eder ve yalnızca o adresi imzacı olarak işaretleyebilir.
* **Kodu olmayan bir hesap** (EIP-7702 delegasyonu olan da dahil), `0x0901` adresini listeleyen bir [EVM penceresine](/developer-guide/evm-window-reference) ve programa izin veren, köprü bütçesi olan bir [SVM penceresine](/developer-guide/svm-testnet-v329) birlikte ihtiyaç duyar. Köprü bütçesi, hesap SVM penceresini kendisi açarken belirlenir (`--bridge-max-txs` ve `--bridge-max-value` ile `qorechaind tx pqc open-svm-window`); bütçesiz veya v3.2.10'dan önce açılan bir pencerenin köprü bütçesi yoktur. Vekâleten (on-behalf) bütçe bunun için hiçbir zaman kullanılmaz.
* **Program sabitlemeleri.** Bir izin listesi girdisi, programı yalnızca yönetişim yükseltebiliyorsa hariç, programın kod hash'ini ve dağıtım slotunu sabitler. Eski (legacy) ABI kullanan programlar reddedilir.
* **Ücretler.** Başarılı bir çağrı, EVM gas'ine ek olarak SVM sabit ücretini (varsayılan 1.400 uqor) ve yanıt için bayt başına bir ücret öder.
* **Devre kesici.** `MsgCrossVMCall`, `MsgExecuteProgram` veya `MsgSolanaTransaction` kapalıyken çağrı reddedilir.

Test ağında görüldü: bir sözleşmeden, işlem `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584` (yükseklik 10.657.956); her iki penceresi olan bir hesaptan, işlem `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba` (yükseklik 10.657.933).

### v3.2.7'nin VM'ler arası çağrılar için değiştirdikleri {#v327}

Bunlar test ağında 6 Kasım 2026'dan beri ve ana ağda 12 Kasım 2026'dan beri geçerlidir (VM'ler arası çağrının kendisi ana ağda kapalı kalır; bu yüzden ana ağda yalnızca açılırsa önem taşırlar):

* Hedef VM'de başarısız olan bir çağrı artık temiz biçimde başarısız olur: bu yalnızca o çağrının başarısızlığıdır ve kuyruk sonraki mesajla devam eder.
* Hatalı biçimli hedefler gönderim sırasında `crossvm` codespace'inde 5 koduyla reddedilir.
* Bir VM'ler arası çağrı artık bir EVM önderlenmiş işlev adresini hedefleyemez.

---

## Mesaj Yolu (`MsgCrossVMCall`)

Native hesaplar ve QoreChain Native sözleşmeleri VM'ler arası çağrıları `MsgCrossVMCall` mesajıyla yapar. Zincir, kaynak şeridi göndericiden çıkarır; bu nedenle mesaj yalnızca hedef VM'i, hedef sözleşmeyi, yükü (payload) ve isteğe bağlı fonları taşır. Varsayılan olarak çağrı işlem içinde hemen yürütülür ve hedef başarısız olursa tüm işlem geri alınır. `async` bayrağıyla mesaj bunun yerine kuyruğa alınır ve modülün blok sonu kuyruk geçişi tarafından sonraki bir blokta işlenir (aşağıdaki yaşam döngüsüne bakın). Yukarıda belirtildiği gibi, bu mesaj ana ağda kapalıdır.

### CLI

`tx crossvm call`, hedef VM'i (`evm`, `cosmwasm` veya `svm`) ve hedef sözleşmeyi konumsal argümanlar olarak, yükü ise hex olarak alır. CLI kaynak VM'i sormaz: zincir, çağıranın şeridini durumdan türetir ve bildirilen alanı yok sayar (CLI, mesajın kendi doğrulamasından geçmesi için bir yer tutucu doldurur):

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

Diğer bayraklar: `--funds <coins>` (yalnızca QoreChain Native hedefleri için) ve çağrıyı şimdi yürütmek yerine kuyruğa almak için `--async`. `tx.json` dosyasını `tx pqc cosign` ile imzalayıp yayınlayın (bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing)); ücret tabanı gaz başına 0.1 uqor'dur. Çağıranın kendi şeridine yapılan bir çağrı reddedilir (v3.2.3'ten beri). Mevcut yönler için bkz. [Kim neyi çağırabilir](#who-can-call-what).

### Bir SVM programı için payload {#svm-payload}

`svm` hedefi için payload programa olduğu gibi iletilmez. Önce programın kullanabileceği hesapları, ardından komut verisini listeler:

| Bölüm | Boyut |
| --- | --- |
| Hesap sayısı | 8 bayt, big-endian |
| Her hesap için: adres, sonra bayraklar (`1` imzalayan, `2` yazılabilir) | 32 + 1 bayt |
| Verinin uzunluğu | 8 bayt, big-endian |
| Komut verisi | uzunluğun söylediği kadar bayt |

Hesapsız ve `hello` verisi ile `0000000000000000` + `0000000000000005` + `68656c6c6f` elde edilir:

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

Bu düzene uymayan bir payload, örneğin yanlış veri uzunluğuna sahip olan veya artık baytlar içeren, kod 15 (`invalid instruction data`) ile reddedilir.

:::caution Ana ağda devre dışı
`MsgCrossVMCall`, devre kesici tarafından ana ağda kapatılmıştır; bu nedenle komut bugün orada başarılı olamaz. (v3.2.3 öncesi sürüm ikili dosyaları ayrıca, kaynak VM boş olduğu için kendi doğrulamasından geçemeyen bir mesaj oluşturuyordu; sonraki ikili dosyalar bunu düzeltir.) Test ağında mesaj etkindir ve [Kim neyi çağırabilir](#who-can-call-what) bölümündeki kurallar çerçevesinde SVM şeridi açıktır.
:::

---

## Mesaj Yaşam Döngüsü {#message-lifecycle}

Kuyruğa alınan her VM'ler arası mesaj, tanımlanmış bir dizi durum arasında geçiş yapar:

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| Durum         | Açıklama                                                  |
| ------------- | --------------------------------------------------------- |
| **Submitted** | Mesaj kuyruğa kabul edildi                                |
| **Pending**   | Sonraki EndBlocker geçişinde yürütülmeyi bekliyor         |
| **Executed**  | Hedef sözleşme başarıyla çağrıldı; yanıt kaydedildi       |
| **Failed**    | Hedef sözleşme yürütmesi geri alındı; hata kaydedildi     |
| **Timed Out** | Mesaj, yürütülmeden `queue_timeout_blocks` değerini aştı  |

v3.2.3'ten beri başarısız olan kuyruğa alınmış bir çağrı bütünüyle geri alınır: yalnızca `Failed` kaydı kalır ve başarısız bir QoreChain Native çağrısına eklenen fonlar artık sözleşmeye aktarılmaz. Modül devre dışıyken veya `MsgCrossVMCall` devre kesici tarafından kapatılmışken kuyruk **yürütülmez**: kuyruğa alınmış mesajlar, anahtar önceden açılmadıkça bekleyen durumda kalır ve zaman aşımında sona erer.

### CosmWasm'e asenkron çağrılar (v3.2.8) {#async-calls}

v3.2.8 sürümünden itibaren (her iki ağda; ana ağda `MsgCrossVMCall` şimdilik duraklatılmıştır) CosmWasm'e yapılan asenkron bir çağrı önceden ödenir ve sınırlarla kuyruğa alınır:

| `MsgCrossVMCall` alanı | Anlamı |
| ---------------------- | ------- |
| `async_gas_limit` (8)  | Kuyruğa alınan çağrı için ayırdığınız sözleşme gas birimleri (varsayılan 500.000) |
| `async_max_factor` (9) | Kabul ettiğiniz en yüksek tıkanıklık çarpanı (varsayılan 4x); yürürlükteki çarpan bunun üzerindeyse çağrı reddedilir |

- **Emanet (escrow).** Gönderen, gas birimleri x çarpan x gas fiyatı tutarını bir emanet hesabına önceden öder. Varsayılanlarda bu 500.000 x 4 x 0,1 uqor, yaklaşık 0,2 QOR eder. Çağrının kullanmadığı kısım, çağrı çalıştığında iade edilir.
- **Kuyruk yuvası ücreti.** Bir çağrıyı kuyruğa almak ayrıca küçük bir yuva ücreti öder.
- **Gönderen başına en fazla 100 bekleyen çağrı.** Biri bitene veya zaman aşımına uğrayana kadar yeni bir çağrı reddedilir.
- **Başarısız çağrılar ücretlendirilir.** Başarısız olan bir çağrı da yapılan iş için öder.
- **Ağır çağrılar:** büyük kod yükleyen sözleşmeler için `async_gas_limit` ve `async_max_factor` değerlerini artırın; cw721 boyutundaki bir sözleşme, bir blokta ilk çağrısında varsayılanlara sığmaz.
- **Koddan.** SDK 0.14.0 her dilde iki alanı da alır (TypeScript: `asyncGasLimit` ve `asyncMaxFactor`; bunları `validateCrossVmAsyncGas` denetler; `asyncMaxFactor` milyonda bir birimindedir, yani 1.000.000 1x demektir). Sayfalı bekleyen çağrılar sorgusunun her sayfasını da döndürür. Bu, test ağında çalıştırılmadı.

---

## Parametreler

| Parametre              | Değer        | Açıklama                                       |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | Modül düzeyinde anahtar (çağrı mesajının kendisi ana ağda ayrıca kapatılmıştır) |
| `max_message_size`     | 65.536 bayt  | Mesaj başına maksimum yük boyutu               |
| `max_queue_size`       | 1.000        | Kuyruktaki maksimum bekleyen mesaj             |
| `queue_timeout_blocks` | 100          | İşlenmemiş bir mesajın zaman aşımına uğramasından önceki blok sayısı |

---

## Olaylar

`x/crossvm` modülü aşağıdaki olayları yayar:

| Olay               | Öznitelikler                                                        | Açıklama                              |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | Yeni VM'ler arası mesaj gönderildi    |
| `crossvm_response` | `message_id`, `status` ve başarısız bir çağrıda `error`             | Mesaj yürütüldü (başarı veya başarısızlık) |
| `crossvm_timeout`  | `message_id`                                                        | Mesaj yürütülmeden sona erdi          |

WebSocket aracılığıyla olaylara abone olun:

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## Mesajları Sorgulama

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# List pending messages (from v3.2.8 one page of at most 100; follow the next key for more)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **Genel uç noktalarda yalnızca test ağı:** 29 Kasım 2026'da genel test ağı EVM uç noktası `qor_` ad alanını sunuyordu, genel ana ağ EVM uç noktası ise `-32601` (yöntem bulunamadı) döndürdü. Bkz. [`qor_` ad alanı](/api-reference/json-rpc-qor_-namespace).

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getCrossVMMessage",
    "params": ["<message-id>"],
    "id": 1
  }'
```

### Yanıt Biçimi

```json
{
  "message_id": "crossvm-00000042",
  "source_vm": "cosmwasm",
  "target_vm": "evm",
  "target_contract": "0x1234...abcd",
  "sender": "qor1sender...",
  "payload": "...",
  "status": "executed",
  "result": "0x...",
  "created_height": 12345,
  "executed_height": 12346
}
```

---

## Tasarım Hususları

**Atomiklik:** Senkron bir çağrı atomiktir: taraflardan biri başarısız olursa tüm işlem geri alınır. Precompile üzerinden yapılan bir çağrı EVM çerçevesiyle birlikte günlüğe kaydedilir; böylece çağıran sözleşmedeki bir revert QoreChain Native veya SVM tarafını da geri alır; precompile yalnızca test ağında etkindir. Asenkron çağrılar bloklar arasında **atomik değildir**; sözleşmelerinizi `Failed` ve `Timed Out` durumlarını sorunsuzca ele alacak şekilde tasarlayın.

**Sıralama:** Kuyruktaki mesajlar, her EndBlocker geçişi içinde FIFO olarak işlenir. Farklı kaynak VM'ler arasında garantili bir sıralama yoktur.

**Yük kodlaması:** Yük biçimi hedef VM'e bağlıdır:

* **EVM hedefleri:** ABI ile kodlanmış işlev çağrıları
* **QoreChain Native hedefleri:** JSON ile kodlanmış yürütme mesajları
* **SVM hedefleri:** hesaplarıyla birlikte şu şekilde paketlenmiş bir talimat: hesap sayısı (8 bayt, big-endian), ardından her hesap için 32 baytlık adresi ve bir bayrak baytı (1 imzacı, 2 yazılabilir), sonra talimat verisinin uzunluğu (8 bayt, big-endian) ve veri. Yalnızca çağıranın kendi SVM adresi imzacı olarak işaretlenebilir ve sondaki fazla baytlar reddedilir.

---

## Sonraki Adımlar

* [EVM Önderlenmiş İşlevleri](/developer-guide/evm-precompiles) — Senkron CrossVM önderlenmiş işlevinin ve planlanan diğer önderlenmiş işlevlerin durumu
* [EVM Geliştirme](/developer-guide/evm-development) — QoreChain üzerinde Solidity geliştirme
* [QoreChain Native Geliştirme](/developer-guide/cosmwasm-development) — Rust/Wasm sözleşme geliştirme
* [SVM Geliştirme](/developer-guide/svm-development) — BPF program dağıtımı
