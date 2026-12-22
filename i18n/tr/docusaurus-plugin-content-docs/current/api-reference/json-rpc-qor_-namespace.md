---
slug: /api-reference/json-rpc-qor_-namespace
title: JSON-RPC — qor_ Ad Alanı
sidebar_label: JSON-RPC — qor_ Ad Alanı
sidebar_position: 2
---

# JSON-RPC — qor_ Ad Alanı

`qor_` ad alanı; kuantum sonrası kriptografi durumu, AI analitiği, VM'ler arası mesajlaşma, çok katmanlı durum, köprü işlemleri, tokenomik, rollup altyapısı ve PRISM konsensüs durumunu sorgulamak için QoreChain'e özgü JSON-RPC yöntemleri sağlamak üzere tasarlanmıştır.

:::warning Genel test ağı uç noktasında sunulur, genel ana ağ uç noktasında sunulmaz
v3.2.9'dan itibaren test ağı EVM uç noktası (`https://evm-testnet.qore.host`) bu sayfada listelenen tüm yöntemleri sunar. Ana ağ v3.3.0 çalıştırır (22 Aralık 2026'dan beri, v3.2.10'dan sonra); 22 Aralık 2026'da genel ana ağ EVM uç noktasında `qor_getBurnStats` hâlâ `-32601` döndürüyordu; 29 Kasım 2026'da genel EVM uç noktası 26 `qor_` yönteminin tamamı için `-32601` (method not found) döndürdü, genel test ağı uç noktası ise 26 yöntemin tamamını sundu (11 Aralık 2026'da alınan bir örneklem aynı sonucu verdi). Daha önce, 22 Kasım 2026'da kontrol edildi: bu sayfadaki 26 yöntem adının her biri test ağında argümansız çağrıldığında ya bir sonuçla ya da eksik bir argümanı belirten geçersiz parametre hatasıyla yanıt verdi ve hiçbiri `-32601` döndürmedi; ana ağda `qor_getBurnStats` `-32601` döndürdü. Her iki ağda da çalışması gereken her şey için aşağıdaki tablodaki REST rotalarını kullanarak geliştirin. `client.qor.*` yardımcılarını sunan istemci kitaplıkları aynı yöntemleri sarmalar, dolayısıyla bu yardımcılar test ağında çalışır, ana ağda başarısız olur.
:::

## Sunulan yöntem: `qor_getKEMKey` {#qor-getkemkey}

`qor_getKEMKey(address)` v3.2.9'dan önce sunulan tek yöntemdi ve `qor` ad alanını listeleyen her uç noktada kullanılacak yöntem odur. Bir adresin yayımladığı ML-KEM açık anahtarını döndürür (`address` `qor1...` veya `0x` olabilir). Yayımlanmış anahtar yoksa `{"address": ..., "found": false}` yanıtını verir; aksi halde `algorithm_id`, `algorithm_name`, `public_key` (`0x` onaltılık) ve `registered_height` alanlarını ekler. Düğüm `qor` ad alanını yalnızca `app.toml` içindeki `[json-rpc]` `api` listesinde `qor` bulunan yerde sunar.

7 Kasım 2026'da gözlemlenen durum (v3.2.9'dan önce):

| Ağ | `rpc_modules` | `qor_getKEMKey` |
| --- | --- | --- |
| Test ağı (`https://evm-testnet.qore.host`) | `eth`, `net`, `qor`, `rpc`, `txpool`, `web3` | yanıt verir (yayımlanmış anahtarı olmayan bir adres için `found: false`) |
| Ana ağ (`https://evm.qore.host`) | `eth`, `net`, `rpc`, `txpool`, `web3` | `-32601` (genel ana ağ uç noktası `qor` listelemiyor) |

O tarihte test ağı, kontrol edilen diğer tüm `qor_` yöntemleri (`qor_getPQCKeyStatus`, `qor_getHybridSignatureMode`, `qor_getAIStats`, `qor_getBurnStats`) için `-32601` döndürdü; v3.2.9'dan itibaren, bu sayfanın başındaki notun söylediği gibi test ağında yanıt verirler.

Ad alanı listesini kendiniz kontrol edebilirsiniz:

```bash
curl -s -X POST https://evm.qore.host \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"rpc_modules","params":[],"id":1}'
```

```json
{"jsonrpc":"2.0","id":1,"result":{"eth":"1.0","net":"1.0","rpc":"1.0","txpool":"1.0","web3":"1.0"}}
```

---

## Diğer yöntemler ve ana ağda ne kullanılmalı

| Yöntem                        | Bugün ne kullanılmalı |
| ----------------------------- | ----------------- |
| `qor_getPQCKeyStatus`         | `GET /qorechain/pqc/v1/account/{address}` (`found`, `account.key_type`, `account.created_at_height`). Bkz. [REST / gRPC Uç Noktaları](/api-reference/rest-grpc-endpoints#pqc-module). |
| `qor_getHybridSignatureMode`  | `GET /qorechain/pqc/v1/params` (`hybrid_signature_mode`). |
| `qor_getAIStats`              | `GET /qorechain/ai/v1/stats`. |
| `qor_getCrossVMMessage`       | `GET /qorechain/crossvm/v1/message/{id}`. |
| `qor_getReputationScore`      | `GET /qorechain/reputation/v1/validator/{address}`. |
| `qor_getLayerInfo`            | `GET /qorechain/multilayer/v1/layers/{layer_id}` ve `anchor/{layer_id}`. Bkz. [Multilayer Modülü](/api-reference/rest-grpc-endpoints#multilayer-module). |
| `qor_getBridgeStatus`         | `GET /qorechain/bridge/v1/chains/{chain_id}`. Bkz. [Bridge Modülü](/api-reference/rest-grpc-endpoints#bridge-module). Köprü henüz canlı değil. |
| `qor_getRLAgentStatus`, `qor_getRLObservation`, `qor_getRLReward` | v3.2.6'dan itibaren (her iki ağda): `GET /qorechain/rlconsensus/v1/agent`, `/observation` ve `/reward` (ayrıca `/params`, `/policy`, `/applied_params`, `/last_action`); bkz. [RL Consensus Modülü](/api-reference/rest-grpc-endpoints#rlconsensus-module). Rotalar, genel mainnet ana makinesinde 4 Kasım 2026'da `200` yanıtı verdi; v3.2.6'dan eski bir düğümde `501` yanıtı verir ve bunları okumanın yolu `qorechain.rlconsensus.v1.Query` gRPC hizmetidir (`AgentStatus`, `Observation`, `Reward`). |
| `qor_getPoolClassification`   | Genel bir sorgu rotası yok. |
| `qor_getBurnStats`            | `GET /qorechain/burn/v1/stats`. Bkz. [Burn Modülü](/api-reference/rest-grpc-endpoints#burn-module). |
| `qor_getXQOREPosition`        | `GET /qorechain/xqore/v1/position/{address}`. Kilitleme işlemi yoktur, bu nedenle hiçbir pozisyon bulmaz (bkz. [xQORE Staking](/user-guide/xqore-staking)). |
| `qor_getInflationRate`        | `GET /qorechain/inflation/v1/params` ve `/epoch_info` (emisyon modu, dönem başına miktar, tavan, ilerleme; v3.2.2'den beri sunuluyor). Bkz. [Inflation Modülü](/api-reference/rest-grpc-endpoints#inflation-module). |
| `qor_getTokenomicsOverview`   | `GET /qorechain/burn/v1/stats`, `GET /qorechain/inflation/v1/epoch_info` ve `GET /cosmos/bank/v1beta1/supply` çağrılarını birleştirin. |
| `qor_getRollupStatus`, `qor_listRollups`, `qor_getSettlementBatch`, `qor_getDABlobStatus` | `GET /qorechain/rdk/v1/rollup/{id}`, `/rollups`, `/batch/{id}/{index}`, `/latest_batch/{id}`, `/batches/{id}`, `/blob/{id}/{index}` (v3.2.2'den beri sunuluyor; bkz. [RDK Modülü](/api-reference/rest-grpc-endpoints#rdk-module)) veya `qorechaind query rdk`. |
| `qor_suggestRollupProfile`    | Genel bir hizmet yok; bkz. [Hazır Profiller](/rollups/preset-profiles). |
| `qor_getBTCStakingPosition`   | `GET /qorechain/babylon/v1/positions/{address}` (boş bir liste: hiçbir BTC yeniden stake etme (restaking) işlemi etkin değil). |
| `qor_getAbstractAccount`      | `GET /qorechain/abstractaccount/v1/accounts/{address}`. Soyut hesaplar mainnet'te devre dışıdır, testnet'te etkindir (27 Ekim 2026'da kontrol edildi). |
| `qor_getGasAbstractionConfig` | `GET /qorechain/gasabstraction/v1/config` (v3.2.2'den beri sunuluyor). Bkz. [Gas Abstraction Modülü](/api-reference/rest-grpc-endpoints#gas-abstraction-module). |
| `qor_getFairBlockStatus`      | `GET /qorechain/fairblock/v1/config` (`enabled` değeri `false`). |
| `qor_getLaneConfiguration`    | Yok. |

Bir hesabın EVM şeridi durumu (kayıtlı PQC anahtarı, yetkilendirme penceresi ve EIP-7702 onayı) için `GET /qorechain/pqc/v1/account/{address}`, `GET /qorechain/pqc/v1/evm_window/{address}` ve `GET /qorechain/pqc/v1/evm_delegation_consent/{address}` kullanın. Durum rotası **tekil** `account` biçimindedir; çoğul `/accounts/` sunulmaz ve `501` ile yanıt verir.

---

## Hata Kodları

Hatalar standart JSON-RPC 2.0 kodlarını izler. Genel ana ağ uç noktasında `qor_getKEMKey` dahil her `qor_` yöntemi `-32601` ile başarısız olur.

| Kod    | Mesaj             | Açıklama                                |
| ------ | ----------------- | ----------------------------------------- |
| -32600 | Invalid Request    | Hatalı biçimlendirilmiş JSON-RPC isteği   |
| -32601 | Method not found   | Yöntem mevcut değil veya düğüm `qor_` ad alanını sunmuyor (genel ana ağ uç noktasında her `qor_` yöntemi) |
| -32602 | Invalid params     | Eksik veya geçersiz parametreler           |
| -32603 | Internal error     | Sunucu tarafı işleme hatası                |
