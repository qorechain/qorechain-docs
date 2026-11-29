---
slug: /sdk/concepts/architecture
title: Mimari ve Kavramlar
sidebar_label: Mimari
sidebar_position: 1
---

# Mimari ve kavramlar

QoreChain, paylaşılan hesaplar ve paylaşılan bir token ile üç akıllı sözleşme
sanal makinesini (virtual machine) yan yana çalıştıran tek bir Katman 1 (Layer 1)
zinciridir.

## Üçlü-VM modeli

| VM | Sözleşmeler | SDK'daki istemci yüzeyi |
| --- | --- | --- |
| **QoreChain Native** | Rust/Wasm sözleşmeleri (CosmWasm çalışma zamanı) | `client.cosmwasm()` ve `@qorechain/sdk`'daki `queryContractSmart` / `execute` yardımcıları |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm` (bir viem adaptörü) |
| **SVM** | Solana programları | `@qorechain/svm` (bir `@solana/web3.js` adaptörü) |

Yerel (Cosmos) katman, banka transferlerini, staking'i, yönetişimi (governance) ve
çalışma zamanları arasında mesajları yönlendiren `x/crossvm` modülünü yönetir.

## Okuma yüzeyleri

SDK, bir node ile birkaç uç nokta aracılığıyla iletişim kurar:

- **Cosmos REST (LCD)** — banka bakiyeleri, hesap bilgileri, modül sorguları.
- **Konsensüs RPC (Consensus RPC)** — yerel işlemleri imzalamak/yayınlamak ve
  QoreChain Native okuma istemcisi için kullanılır.
- **EVM JSON-RPC** — herkese açık uç noktalarda standart `eth_*`, `net_*`, `web3_*`
  ve `txpool_*` çağrıları. QoreChain `qor_*` ad alanı (namespace) herkese açık mainnet uç noktasında sunulmaz ve testnet ise v3.2.9'dan itibaren ad alanının tamamını sunar (öncesinde yalnızca `qor_getKEMKey` sunuyordu; aşağıya bakın). `pqcVerify` (`0x0A01`) ve `pqcKeyStatus` (`0x0A02`) EVM
  precompile'ları yalnızca test ağında etkindir; ana ağda hiçbiri etkin değildir
  (etkinleştirme bir yönetişim kararı gerektirir, tarih yoktur). Bkz.
  [EVM Precompile'ları](/developer-guide/evm-precompiles#network-status).
- **SVM JSON-RPC**: SVM çalışma zamanı için Solana uyumlu RPC. Okumalar herkese
  açık uç noktalarda çalışır. SVM hattı ana ağda kapalı, test ağında açıktır (bkz.
  [Test Ağında SVM](/developer-guide/svm-testnet-v329)).

Etkinleştiren node'larda `qor_*` JSON-RPC ad alanı, tokenomik, PQC anahtar durumu,
hibrit-imza modu, VM'ler arası mesajlar ve ağ istatistikleri gibi QoreChain'e özgü
okumaları açığa çıkarır. TypeScript'te bunlar `client.qor` (`QorClient`) üzerinde
tiplenmiş metotlardır; aynı yüzey Python, Go ve Rust SDK'larında da bulunur.
Herkese açık uç noktalarda bunun yerine REST rotalarını kullanın (örneğin PQC anahtar
durumu için `GET /qorechain/pqc/v1/account/{address}` ve yakım istatistikleri için
`GET /qorechain/burn/v1/stats`).

> **Genel uç noktalarda yalnızca test ağı:** 29 Kasım 2026'da genel test ağı EVM uç noktası `qor_` ad alanını sunuyordu, genel ana ağ EVM uç noktası ise `-32601` (metot bulunamadı) döndürdü. Bkz. [`qor_` ad alanı](/api-reference/json-rpc-qor_-namespace).

## Token'lar ve birimler

- Görüntüleme token'ı: **QOR**.
- Temel birim: **uqor**, QOR başına **10^6** temel birim ile.

Para hesaplarını her zaman temel birimlerde yapın. SDK, hassasiyeti kayan nokta
(floating point) nedeniyle asla kaybetmemeniz için tam dönüşümler sağlar:

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> Not: EVM çalışma zamanı QOR'u 18 ondalık basamakla (EVM kuralı) temsil eder; bu,
> 10^6 olan Cosmos `uqor` tabanından farklıdır. `@qorechain/evm` istemcisi
> görüntüleme için varsayılan olarak 18 ondalık basamak kullanır. Hedef ağınız için
> değeri teyit edin.

## Adresler

Aynı anahtar materyali üç adres formatında ifade edilebilir:

- **native** — `qor` önekiyle bech32 (`qor1…`), doğrulayıcılar (validators)
  `qorvaloper` kullanır.
- **EVM** — `0x…`, EIP-55 sağlama toplamlı (checksummed).
- **SVM** — ed25519 açık anahtarının base58'i.

Türetme yolları için bkz. [Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc).

## VM'ler arası (Cross-VM)

QoreChain'in `x/crossvm` modülü, bir VM'deki bir çağıranın başka bir VM'de kod
çalıştırmasına olanak tanır; bu yalnızca bazı yönlerde ve yalnızca test ağında
mümkündür; bkz.
[Kim neyi çağırabilir](/developer-guide/cross-vm-interoperability#who-can-call-what).
EVM'den yapılan çağrılar **VM'ler arası köprü precompile'ı** (`@qorechain/evm`; test
ağında bir izin listesiyle etkin, ana ağda etkin değil) aracılığıyla zincir üstünde
çalışır ve SDK, tiplenmiş REST okuma yardımcılarının (`getCrossVmMessage`,
`getPendingCrossVmMessages`, `getCrossVmParams`) yanı sıra mesaj durumunu izlemek
için `client.qor.getCrossVmMessage(...)`'i sağlar. Herkese açık ana ağ EVM uç noktası,
`client.qor` arkasındaki `qor_` çağrılarını sunmaz;
`connectQueryClients(rpc).crossvm` mesajları konsensüs RPC üzerinden okur. Bkz.
[VM'ler arası kılavuz](/sdk/guides/cross-vm).
