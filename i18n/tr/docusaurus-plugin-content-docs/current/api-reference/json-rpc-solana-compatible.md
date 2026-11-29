---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Solana Uyumlu
sidebar_label: JSON-RPC — Solana Uyumlu
sidebar_position: 4
---

# JSON-RPC — Solana Uyumlu

QoreChain, SVM (Solana Virtual Machine) çalışma zamanı üzerinden Solana ile uyumlu bir JSON-RPC arayüzü sunar ve mevcut Solana araçlarının ve SDK'larının QoreChain ile doğrudan etkileşime girmesini sağlar.

:::caution SVM işlemleri: ana ağda kapalı, test ağında açık
`qorechain-vladi` ana ağında SVM hattı **kapalıdır**: 29 Kasım 2026'da `GET /qorechain/svm/v1/params` `enabled` değerini `false` gösterdi ve bir `x/svm` işlemi, kendi düğümünüz üzerinden gönderilse bile `code 11, "SVM module is disabled"` ile reddedilir. Aşağıdaki tablodaki okuma tipi yöntemler (örn. `getBalance`, `getAccountInfo`) genel uç noktalarda yanıt verir. `qorechain-diana` test ağında hat **açıktır** (`enabled` `true`, aynı tarih). v3.2.9 ve sonraki sürümlerle, `sendTransaction` dahil, Solana işlemlerinin nasıl gönderileceği [Test Ağında SVM](/developer-guide/svm-testnet-v329) sayfasında anlatılır.
:::

## Bağlantı

| Aktarım | Adres |
| --------- | ------------------------- |
| HTTP (kendi düğümünüz) | `http://127.0.0.1:8899`   |
| HTTPS (genel, mainnet, salt okunur) | `https://svm.qore.host` |
| HTTPS (genel, testnet) | `https://svm-testnet.qore.host` |

JSON-RPC sunucusu **`qorechaind start` tarafından başlatılır** ve **varsayılan olarak etkindir**, `127.0.0.1:8899` üzerinde dinler. `app.toml` içindeki bir `[svm-rpc]` bölümü (`enable` + `address`) üzerinden yapılandırılır. Yeni başlatılan bir düğüm bu arayüzü zaten sunar — ek bir süreç gerekmez. Genel ana ağ uç noktası **salt okunurdur**.

:::note
Zincir sürümü **v3.1.82** itibarıyla, SVM arayüzü hesabın **yerel QOR bakiyesini** — Cosmos ve EVM arayüzlerinde görülenle aynı birleşik fonları — **lamport** cinsinden (9 ondalık; **1 uqor = 1,000 lamport**) sunar. Bkz. [SVM Arayüzünde Yerel QOR](/developer-guide/svm-development#native-qor).
:::

---

## Yöntemler

| Yöntem                              | Parametreler               | Açıklama                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey` (base58 dizesi) | Hesap verisini, sahibini, lamport miktarını ve çalıştırılabilir bayrağını döndürür     |
| `getBalance`                        | `pubkey` (base58 dizesi) | Verilen genel anahtar için lamport cinsinden yerel QOR bakiyesini döndürür |
| `getSignaturesForAddress`           | `address` (base58 dizesi) | Adresi ilgilendiren işlem imzalarını döndürür (para yatırma tespiti) |
| `getSlot`                           | yok                     | Geçerli slot numarasını döndürür                                |
| `getMinimumBalanceForRentExemption` | `dataLength` (tam sayı)   | Verilen veri boyutu için kira muafiyeti gerektiren minimum bakiyeyi döndürür |
| `getVersion`                        | yok                     | Düğüm yazılımı sürümünü döndürür                              |
| `getHealth`                         | yok                     | Düğüm sağlık durumunu döndürür (sağlıklıysa `"ok"`)                 |
| `getBlockHeight`                    | yok                     | Geçerli blok yüksekliğini döndürür                              |
| `getLatestBlockhash`                | yok                     | Yakın tarihli bir blockhash ve `lastValidBlockHeight` döndürür          |
| `getRecentBlockhash`                | yok                     | `getLatestBlockhash`'in eski biçimi                            |
| `getFeeForMessage`                  | `message` (base64)       | Bir mesajın ücretini (lamport) döndürür                       |
| `getMultipleAccounts`               | `pubkeys` (dizi)        | Tek çağrıda birden fazla hesabı döndürür                           |
| `getProgramAccounts`                | `programId` (base58)     | Bir programa ait hesapları döndürür                        |
| `getTokenAccountsByOwner`           | `owner`, filtre          | Bir sahibin token hesaplarını döndürür                           |
| `getTokenAccountsByDelegate`        | `delegate`, filtre       | Bir delegenin token hesaplarını döndürür                          |

Bu tablo ve aşağıdaki kontroller v3.2.9 sürümünden öncedir; test ağındaki işlem yöntemleri için bkz. [Test Ağında SVM](/developer-guide/svm-testnet-v329). Bu kontrollerde `getEpochInfo` gibi bu listenin dışındaki yöntemler `-32601 method not found` döndürdü (`https://svm.qore.host` ve `https://svm-testnet.qore.host` üzerinde denetlendi, 23 Ekim 2026; `getEpochInfo` test ağında 7 Kasım 2026'da yeniden denetlendi). **Test ağı, v3.2.7:** `getGenesisHash` yanıtlanır (7 Kasım 2026'da `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` döndürdü) ve `getVersion` ayrıca `qorechain-chain-id`, `qorechain-cluster` (Wallet Standard zincir kimliği, `solana:` ve ardından genesis hash'in ilk 32 karakteri) ve `qorechain-genesis-hash` bildirir. Aynı kimlik REST üzerinden `GET /qorechain/svm/v1/cluster_info` adresinde de sunulur (bkz. [REST / gRPC Uç Noktaları](/api-reference/rest-grpc-endpoints#svm-cluster-info)). Ana ağda (v3.2.6) `getGenesisHash` hâlâ `-32601` yanıtı verir ve `getVersion` yalnızca `solana-core` ve `feature-set` içerir (7 Kasım 2026'da denetlendi). Ana ağda SVM hattı kapalı kalır: orada bu kimlik bir cüzdanın kümeyi tanımasını sağlar, işlemleri etkinleştirmez. v3.2.2'den itibaren RPC ve gRPC sorgularındaki base58 adresleri kanonik olmalı ve uzunluk bakımından sınırlı olmalıdır; hatalı biçimli bir adres reddedilir. `getTransaction` kabul edilir ancak şu anda `result` alanı olmayan bir zarfla yanıt verir, bu yüzden ona güvenmeyin. `getSlot` tarafından bildirilen slot, zincirin blok yüksekliğini takip eder.

---

## Yanıt Biçimi

Tüm yanıtlar JSON-RPC 2.0 spesifikasyonunu izler. Zincir üzerindeki duruma referans veren yanıtlar, geçerli `slot` bilgisini içeren bir `context` nesnesi içerir:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": { ... }
  }
}
```

---

## Örnekler

### getAccountInfo

**İstek:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getAccountInfo",
    "params": [
      "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
      { "encoding": "base64" }
    ],
    "id": 1
  }'
```

**Yanıt:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": {
      "data": ["AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "base64"],
      "executable": false,
      "lamports": 1000000000,
      "owner": "11111111111111111111111111111111",
      "rentEpoch": 0
    }
  }
}
```

### getBalance

**İstek:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T"],
    "id": 2
  }'
```

**Yanıt:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": 1000000000
  }
}
```

### getVersion

**İstek:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getVersion",
    "params": [],
    "id": 3
  }'
```

**Yanıt:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "solana-core": "1.18.0-qorechain",
    "feature-set": 0
  }
}
```

`1.18.0-qorechain` sürüm dizesi, QoreChain SVM çalışma zamanı üzerinde çalışan Solana 1.18.0 RPC arayüzüyle uyumluluğu gösterir.

---

## @solana/web3.js Entegrasyonu

Mevcut Solana uygulamaları, `Connection` nesnesini yerel SVM uç noktasına yönlendirerek QoreChain'e bağlanabilir:

```javascript
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";

const connection = new Connection("http://127.0.0.1:8899", "confirmed");

// Check version
const version = await connection.getVersion();
console.log("Node version:", version["solana-core"]);

// Get balance
const pubkey = new PublicKey("4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T");
const balance = await connection.getBalance(pubkey);
console.log("Balance:", balance / LAMPORTS_PER_SOL);

// Get slot
const slot = await connection.getSlot();
console.log("Current slot:", slot);

// Get account info
const accountInfo = await connection.getAccountInfo(pubkey);
if (accountInfo) {
  console.log("Owner:", accountInfo.owner.toBase58());
  console.log("Executable:", accountInfo.executable);
  console.log("Data length:", accountInfo.data.length);
}
```

---

## Notlar

- **Adres biçimi**: SVM hesapları, yerel Cosmos SDK modüllerinin kullandığı `qor1` Bech32 önekinin aksine, base58 kodlu genel anahtarlar (standart Solana biçimi) kullanır.
- **VM'ler Arası Çağrılar**: Çalışma zamanları arasındaki çağrılar `x/crossvm` modülünden geçer ve yalnızca bazı yönlerde mevcuttur; bkz. [Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what). SVM'ye yönelik native bir `MsgCrossVMCall` fon taşıyamaz. `crossvm call` sözdizimi için [İşlem Komutları](/cli-reference/transaction-commands#crossvm) sayfasına bakın. Ana ağda SVM hattı kapalıdır ve `MsgCrossVMCall` kapatılmıştır; dolayısıyla orada hiçbir VM'ler arası çağrı yapılamaz.
- **Program dağıtımı**: BPF programlarını CLI üzerinden (`qorechaind tx svm deploy-program`) veya programatik olarak SVM çalışma zamanı aracılığıyla dağıtın.
- **Hesaplama bütçesi**: SVM çalışma zamanı, varsayılan olarak işlem başına 1,400,000 hesaplama birimlik bir hesaplama bütçesi uygular. Bu, modül parametreleri aracılığıyla yapılandırılabilir.
