---
slug: /api-reference/json-rpc-qor_-namespace
title: JSON-RPC — Spațiul de nume qor_
sidebar_label: JSON-RPC — Spațiul de nume qor_
sidebar_position: 2
---

# JSON-RPC — Spațiul de nume qor_

Spațiul de nume `qor_` a fost conceput pentru a oferi metode JSON-RPC specifice QoreChain pentru interogarea stării criptografiei post-cuantice, a analizelor AI, a mesageriei cross-VM, a stării multi-layer, a operațiunilor de bridge, a tokenomics, a infrastructurii de rollup și a stării consensului PRISM.

:::warning Servite de endpoint-ul public al testnet-ului, nu de endpoint-ul public de mainnet
Începând cu v3.2.9, endpoint-ul EVM al testnet-ului (`https://evm-testnet.qore.host`) servește toate metodele enumerate pe această pagină. Mainnet-ul rulează v3.3.0 (din 22 decembrie 2026, după v3.2.10); pe 22 decembrie 2026, `qor_getBurnStats` încă întorcea `-32601` pe endpoint-ul EVM public de mainnet; pe 29 noiembrie 2026 endpoint-ul său EVM public a întors `-32601` (method not found) pentru toate cele 26 de metode `qor_`, în timp ce endpoint-ul public al testnet-ului le-a servit pe toate 26 (un eșantion din 11 decembrie 2026 a dat același rezultat). Verificat anterior, la 22 noiembrie 2026: fiecare dintre cele 26 de nume de metode de pe această pagină, apelat pe testnet fără argumente, a răspuns fie cu un rezultat, fie cu o eroare de parametri invalizi care numea un argument lipsă, iar niciunul nu a întors `-32601`; pe mainnet, `qor_getBurnStats` a întors `-32601`. Pentru tot ce trebuie să funcționeze pe ambele rețele, construiți pe rutele REST din tabelul de mai jos. Bibliotecile client care expun helperi `client.qor.*` încapsulează aceleași metode, deci acei helperi funcționează pe testnet și eșuează pe mainnet.
:::

## Ce este servit: `qor_getKEMKey` {#qor-getkemkey}

`qor_getKEMKey(address)` a fost singura metodă servită înainte de v3.2.9 și este cea de folosit pe orice endpoint care listează spațiul de nume `qor`. Ea întoarce cheia publică ML-KEM publicată de o adresă (`address` poate fi `qor1...` sau `0x`). Răspunde cu `{"address": ..., "found": false}` când nu este publicată nicio cheie și, altfel, adaugă `algorithm_id`, `algorithm_name`, `public_key` (hex `0x`) și `registered_height`. Nodul servește spațiul de nume `qor` doar acolo unde lista sa `api` din secțiunea `[json-rpc]` a lui `app.toml` include `qor`.

Observat la 7 noiembrie 2026 (înainte de v3.2.9):

| Rețea | `rpc_modules` | `qor_getKEMKey` |
| --- | --- | --- |
| Testnet (`https://evm-testnet.qore.host`) | `eth`, `net`, `qor`, `rpc`, `txpool`, `web3` | răspunde (`found: false` pentru o adresă fără cheie publicată) |
| Mainnet (`https://evm.qore.host`) | `eth`, `net`, `rpc`, `txpool`, `web3` | `-32601` (punctul de acces public de mainnet nu listează `qor`) |

La acea dată, testnet-ul a întors `-32601` pentru toate celelalte metode `qor_` verificate (`qor_getPQCKeyStatus`, `qor_getHybridSignatureMode`, `qor_getAIStats`, `qor_getBurnStats`); începând cu v3.2.9 ele răspund pe testnet, după cum arată nota din partea de sus a acestei pagini.

Puteți verifica singuri lista spațiilor de nume:

```bash
curl -s -X POST https://evm.qore.host \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"rpc_modules","params":[],"id":1}'
```

```json
{"jsonrpc":"2.0","id":1,"result":{"eth":"1.0","net":"1.0","rpc":"1.0","txpool":"1.0","web3":"1.0"}}
```

---

## Celelalte metode și ce se folosește pe mainnet

| Metodă                        | Ce se folosește astăzi |
| ----------------------------- | ----------------- |
| `qor_getPQCKeyStatus`         | `GET /qorechain/pqc/v1/account/{address}` (`found`, `account.key_type`, `account.created_at_height`). Vezi [Endpoint-uri REST / gRPC](/api-reference/rest-grpc-endpoints#pqc-module). |
| `qor_getHybridSignatureMode`  | `GET /qorechain/pqc/v1/params` (`hybrid_signature_mode`). |
| `qor_getAIStats`              | `GET /qorechain/ai/v1/stats`. |
| `qor_getCrossVMMessage`       | `GET /qorechain/crossvm/v1/message/{id}`. |
| `qor_getReputationScore`      | `GET /qorechain/reputation/v1/validator/{address}`. |
| `qor_getLayerInfo`            | `GET /qorechain/multilayer/v1/layers/{layer_id}` și `anchor/{layer_id}`. Vezi [Modulul Multilayer](/api-reference/rest-grpc-endpoints#multilayer-module). |
| `qor_getBridgeStatus`         | `GET /qorechain/bridge/v1/chains/{chain_id}`. Vezi [Modulul Bridge](/api-reference/rest-grpc-endpoints#bridge-module). Bridge-ul nu este încă activ. |
| `qor_getRLAgentStatus`, `qor_getRLObservation`, `qor_getRLReward` | Din v3.2.6 (pe ambele rețele): `GET /qorechain/rlconsensus/v1/agent`, `/observation` și `/reward` (precum și `/params`, `/policy`, `/applied_params`, `/last_action`); vezi [Modulul RL Consensus](/api-reference/rest-grpc-endpoints#rlconsensus-module). Rutele au răspuns cu `200` pe gazda publică de mainnet la 4 noiembrie 2026; pe un nod mai vechi decât v3.2.6 răspund cu `501`, iar serviciul gRPC `qorechain.rlconsensus.v1.Query` (`AgentStatus`, `Observation`, `Reward`) este calea de a le citi. |
| `qor_getPoolClassification`   | Nicio rută de interogare publică. |
| `qor_getBurnStats`            | `GET /qorechain/burn/v1/stats`. Vezi [Modulul Burn](/api-reference/rest-grpc-endpoints#burn-module). |
| `qor_getXQOREPosition`        | `GET /qorechain/xqore/v1/position/{address}`. Nu există nicio tranzacție de blocare, deci nu găsește nicio poziție (vezi [Staking xQORE](/user-guide/xqore-staking)). |
| `qor_getInflationRate`        | `GET /qorechain/inflation/v1/params` și `/epoch_info` (modul de emisie, suma per epocă, plafon, progres; servite începând cu v3.2.2). Vezi [Modulul Inflation](/api-reference/rest-grpc-endpoints#inflation-module). |
| `qor_getTokenomicsOverview`   | Combinați `GET /qorechain/burn/v1/stats`, `GET /qorechain/inflation/v1/epoch_info` și `GET /cosmos/bank/v1beta1/supply`. |
| `qor_getRollupStatus`, `qor_listRollups`, `qor_getSettlementBatch`, `qor_getDABlobStatus` | `GET /qorechain/rdk/v1/rollup/{id}`, `/rollups`, `/batch/{id}/{index}`, `/latest_batch/{id}`, `/batches/{id}`, `/blob/{id}/{index}` (servite începând cu v3.2.2; vezi [Modulul RDK](/api-reference/rest-grpc-endpoints#rdk-module)), sau `qorechaind query rdk`. |
| `qor_suggestRollupProfile`    | Niciun serviciu public; vezi [Profiluri presetate](/rollups/preset-profiles). |
| `qor_getBTCStakingPosition`   | `GET /qorechain/babylon/v1/positions/{address}` (o listă goală: nicio tranzacție de BTC restaking nu este activată). |
| `qor_getAbstractAccount`      | `GET /qorechain/abstractaccount/v1/accounts/{address}`. Conturile abstracte sunt dezactivate pe mainnet și activate pe testnet (verificat la 27 octombrie 2026). |
| `qor_getGasAbstractionConfig` | `GET /qorechain/gasabstraction/v1/config` (servită începând cu v3.2.2). Vezi [Modulul Gas Abstraction](/api-reference/rest-grpc-endpoints#gas-abstraction-module). |
| `qor_getFairBlockStatus`      | `GET /qorechain/fairblock/v1/config` (`enabled` este `false`). |
| `qor_getLaneConfiguration`    | Niciuna. |

Pentru starea unui cont pe banda EVM (cheia PQC înregistrată, fereastra de autorizare și consimțământul EIP-7702) folosiți `GET /qorechain/pqc/v1/account/{address}`, `GET /qorechain/pqc/v1/evm_window/{address}` și `GET /qorechain/pqc/v1/evm_delegation_consent/{address}`. Ruta de stare este `account` la **singular**; pluralul `/accounts/` nu este servit și răspunde cu `501`.

---

## Coduri de eroare

Erorile urmează codurile standard JSON-RPC 2.0. Pe endpoint-ul public de mainnet, orice metodă `qor_`, inclusiv `qor_getKEMKey`, eșuează cu `-32601`.

| Cod    | Mesaj             | Descriere                                  |
| ------ | ------------------ | ------------------------------------------- |
| -32600 | Invalid Request     | Cerere JSON-RPC malformată                  |
| -32601 | Method not found    | Metoda nu există sau nodul nu servește spațiul de nume `qor_` (orice metodă `qor_` pe endpoint-ul public de mainnet) |
| -32602 | Invalid params      | Parametri lipsă sau invalizi                |
| -32603 | Internal error      | Eroare de procesare pe partea de server     |
