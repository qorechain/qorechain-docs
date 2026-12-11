---
slug: /sdk/guides/cross-vm
title: Çapraz VM Kılavuzu
sidebar_label: Çapraz VM
sidebar_position: 4
---

# Çapraz VM kılavuzu

QoreChain, **EVM, SVM ve QoreChain Native'ı yan yana** çalıştırır ve `x/crossvm`
modülü, bunlardan birindeki bir çağıranın diğerindeki kodu çağırmasını sağlar. Her
yön mevcut değildir: bkz.
[Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what). SDK,
bu çağrıları oluşturmak, imzalamak ve yayınlamak için (birkaçını **tek bir işlemde**
paketlemek dahil) üst düzey bir `createCrossVMClient` yardımcısı sağlar; ayrıca mesaj
durumunu izlemek için tipli okuma yardımcıları sunar. *EVM'nin içinden* başlatılan
çağrılar, `@qorechain/evm` içindeki **çapraz VM köprüsü precompile'ı** aracılığıyla
zincir üzerinde çalışır.

:::caution Bugün neler çalışıyor
- **Mainnet** üzerinde hiçbir çapraz VM çağrısı yapılamaz: `MsgCrossVMCall`, zincirin
  devre kesicisi tarafından kapatılmıştır
  (`GET /cosmos/circuit/v1/disable_list`,
  `/qorechain.crossvm.v1.MsgCrossVMCall` kaydını listeler), EVM köprüsü precompile'ı
  etkin değildir (bkz.
  [EVM Precompile'ları](/developer-guide/evm-precompiles#network-status)), köprü
  izin listesi boştur ve SVM şeridi kapalıdır (29 Kasım 2026'da kontrol edildi).
- **Testnet** üzerinde mesaj etkindir, precompile bir izin listesiyle etkindir ve SVM
  şeridi açıktır. 20 baytlık native bir hesap QoreChain Native, EVM ve SVM'yi
  çağırabilir. Bir QoreChain Native sözleşmesi EVM'yi çağırabilir ancak SVM'yi
  **çağıramaz** ve SVM programları diğer VM'leri çağıramaz. Bu mesajla yapılan bir
  SVM çağrısı hesabın kendi mesajı olmalıdır (bir authz izni altında gönderilmemiş)
  ve fon taşıyamaz.
- QoreChain Native yükleme ve örnekleme izne tabidir (ve mainnet üzerinde sözleşme
  yoktur; testnet'te örnekleme açıktır).
- Herkese açık ağ geçitleri, aşağıdaki tipli REST okuma yardımcılarının çağırdığı
  rotaları sunar. Yardımcılar bu sayfa için onlara karşı çalıştırılmadı; tipli sorgu
  istemcisi (`connectQueryClients(rpc).crossvm`) konsensüs RPC'si üzerinden okur.
- Her Native yol işlemi gibi, bir çapraz VM çağrısı da hibrit imzayı taşımalıdır:
  imzalama istemcisini hesabın anahtar çiftiyle bağlayın
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 veya üstü); böylece çapraz VM istemcisi
  hibrit olarak imzalar (bkz. [Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc#hybrid-signing)).
  0.9.0 öncesi sürümler bunu klasik olarak imzalar ve genel ağlar bunu reddeder.
:::

## Birleşik çapraz VM çağrıları

`createCrossVMClient`, `MsgCrossVMCall`'ı (tür URL'si
`/qorechain.crossvm.v1.MsgCrossVMCall`) sarar, böylece asla elle bir
`{ typeUrl,
value }` oluşturmaz veya kendiniz bir payload kodlamazsınız.
İstemcinin göndericisi, bağlı `TxClient`'in adresidir; `sourceVm` varsayılan
olarak `"evm"`, hedef EVM olduğunda ise `"cosmwasm"` olur (SDK
0.15.0; daha önceki sürümlerde bir EVM hedefi için bunu kendiniz ayarlayın).

```ts
import { createClient, createCrossVMClient } from "@qorechain/sdk";

const client = createClient({ network: "testnet", endpoints: { rpc, rest } });
const tx = await client.connectTx(signer, { pqcKeypair }); // hybrid-signed (SDK 0.9.0)
const xvm = createCrossVMClient(tx);

// Call an EVM contract from a native account — the payload is ABI-encoded.
const { messageId, result } = await xvm.call({
  sourceVm: "cosmwasm",
  targetVm: "evm",
  targetContract: "0xToken",
  evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 1n] },
});
```

`VMType`, `"evm" | "cosmwasm" | "svm"` değerlerinden biridir (ayrıca `VM_TYPES`
dizisi olarak da dışa aktarılır).

### VM başına payload kodlaması

Çağrı başına tam olarak **bir** payload şekli seçin:

| Şekil | Kodlama |
|---|---|
| `{ payload: Uint8Array \| Hex }` | ham baytlar, değişmeden geçirilir |
| `{ evm: { abi, functionName, args } }` | viem'in `encodeFunctionData`'sı ile ABI olarak kodlanır (seçici + argümanlar) |
| `{ cosmwasm: object }` | `JSON.stringify`, ardından UTF-8 baytları (QoreChain Native execute-msg kuralı) |
| `{ svm: { data: Uint8Array \| Hex } }` | ham baytlar (bir SVM talimat blob'u) |

SVM hedefi için `svm.data`, kodlanmış talimatın kendisidir ve SDK onu değiştirmeden iletir. Şöyle oluşturun: hesap sayısı (8 bayt, big-endian), ardından her hesap için 32 baytlık adresi ve bir bayrak baytı (1 imzacı, 2 yazılabilir), sonra talimat verisinin uzunluğu (8 bayt, big-endian) ve veri. Bkz. [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

EVM yolu `viem`'i geç (lazy) içe aktarır, bu nedenle isteğe bağlı `viem` peer'ı
yalnızca bir `{ evm: ... }` payload'ı gerçekten kullandığınızda gereklidir.

### Yalnızca oluşturma (çevrimdışı)

`buildCall`, yayınlamadan `EncodeObject`'i döndürür — inceleme, elle toplu işleme
veya başka bir yerde imzalama için kullanışlıdır. (EVM payload'ları asenkron
olarak ABI ile kodlanır, bu nedenle bunlar için `call`/`callAtomic` kullanın veya
önceden kodlayıp `{ payload }` geçirin.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## Tek bir işlemde birkaç çağrı

`callAtomic`, birden çok `MsgCrossVMCall` mesajını tek bir imza altında **tek bir
işlem gövdesinde** paketler. Varsayılan senkron çağrılarla hepsi birlikte iner veya
hiçbiri inmez (kuyruğa alınan `async` çağrılar bloklar arasında atomik değildir). Her
çağrı, göndericinin yapmasına izin verilen bir yönde olmalıdır; bkz.
[Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what). Örnek,
native bir hesaptan EVM'yi ve QoreChain Native'ı çağırır:

```ts
const { messageIds, result } = await xvm.callAtomic([
  {
    targetVm: "evm",
    targetContract: "0xToken",
    evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 2n] },
  },
  { targetVm: "cosmwasm", targetContract: "qor1c...", cosmwasm: { ping: {} } },
]);
```

## Bir mesajı geri okuma

`getMessage`, bir çapraz VM mesajını kimliğine göre okur; tipli sorgu istemcisini
tercih eder ve `qor_getCrossVMMessage` JSON-RPC yöntemine (herkese açık ana ağ EVM uç noktası
bunu sunmaz) geri döner. Ona, konsensüs RPC'si üzerinden okuyan tipli sorgu istemcisini
verin:

```ts
import { connectQueryClients } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const queries = connectQueryClients(rpcClient);
const reader = createCrossVMClient(tx, { query: queries.crossvm });

const msg = await reader.getMessage(messageId);

// Module parameters and the pending queue, over the same typed client:
const params = await queries.crossvm.params();
const pending = await queries.crossvm.pendingMessages();
```

## Çapraz VM mesaj durumunu okuma

`@qorechain/sdk`, `x/crossvm` üzerinde tipli REST sarmalayıcıları dışa aktarır.
Bunlar, herkese açık `api.qore.host` ve `api-testnet.qore.host` ağ geçitlerinin
sunduğu `/qorechain/crossvm/v1/{message/{id},pending,params}` yollarını çağırır.
Sarmalayıcılar bu sayfa için onlara karşı çalıştırılmadı; biri başarısız olursa
yukarıdaki `connectQueryClients`'ı kullanın.

```ts
import {
  createClient,
  getCrossVmMessage,
  getPendingCrossVmMessages,
  getCrossVmParams,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// A single message by id.
const msg = await getCrossVmMessage(client.rest, messageId);

// Pending messages. On a network running v3.2.8 or later the route is paginated
// (at most 100 per page) and `payload_hex` is cut to 1,024 bytes in the list:
// read the full payload with getCrossVmMessage.
const pending = await getPendingCrossVmMessages(client.rest);

// Module parameters.
const params = await getCrossVmParams(client.rest);
```

Bunlar tipli şekiller döndürür: `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse` ve `CrossVmParamsResponse`.

Bir mesajı, onu sunan bir düğümde `qor_` JSON-RPC ad alanı aracılığıyla da
okuyabilirsiniz:

> **Genel uç noktalarda yalnızca testnet:** 29 Kasım 2026'da genel testnet EVM uç noktası `qor_` ad alanını sunuyordu, genel mainnet EVM uç noktası ise `-32601` (yöntem bulunamadı) döndürdü. Bkz. [`qor_` ad alanı](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## EVM köprüsü precompile'ı

EVM'den yapılan çağrılar, `@qorechain/evm` içinde sunulan çapraz VM köprüsü
precompile'ı aracılığıyla zincir üzerinde yürütülür:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **Mainnet'te etkin değil; testnet'te etkin.** Çapraz VM köprüsü
> precompile'ı mainnet'in etkin listesinde yoktur, bu yüzden orada `0x…0901` adresine
> yapılan bir çağrı boş veri döndürür ve hiçbir şeyi yönlendirmez. Testnet'in listesi
> onu içerir (7 Kasım 2026'da okundu); 7 Kasım 2026'da ona yapılan salt okunur bir `eth_call`, izin listesindeki bir sözleşmeye ulaştı ve başka her hedef için reddedildi ("is not allowlisted"). Bkz.
> [EVM Precompile'ları: Ağ durumu](/developer-guide/evm-precompiles#network-status).

Etkin olduğu yerde (bugün testnet), bir Solidity sözleşmesi (veya viem), izin
listesindeki bir QoreChain Native sözleşmesini veya SVM programını aynı işlem içinde
çalıştırmak için precompile'ı o adreste çağırır (bkz.
[EVM'den SVM'ye](/developer-guide/cross-vm-interoperability#evm-to-svm)). Tam precompile listesi için
[EVM kılavuzuna](/sdk/guides/evm) bakın.
