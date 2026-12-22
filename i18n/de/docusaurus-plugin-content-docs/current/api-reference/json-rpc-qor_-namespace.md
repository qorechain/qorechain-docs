---
slug: /api-reference/json-rpc-qor_-namespace
title: JSON-RPC — qor_-Namespace
sidebar_label: JSON-RPC — qor_-Namespace
sidebar_position: 2
---

# JSON-RPC — qor_-Namespace

Der `qor_`-Namespace wurde entworfen, um QoreChain-spezifische JSON-RPC-Methoden bereitzustellen, mit denen sich der Status der Post-Quanten-Kryptografie, KI-Analysen, VM-übergreifendes Messaging, mehrschichtiger State, Bridge-Operationen, Tokenomics, Rollup-Infrastruktur und PRISM-Konsensstatus abfragen lassen.

:::warning Vom öffentlichen Testnet-Endpunkt bereitgestellt, nicht vom öffentlichen Mainnet-Endpunkt
Ab v3.2.9 stellt der Testnet-EVM-Endpunkt (`https://evm-testnet.qore.host`) alle auf dieser Seite aufgeführten Methoden bereit. Das Mainnet läuft auf v3.3.0 (seit dem 22. Dezember 2026, nach v3.2.10); am 22. Dezember 2026 lieferte `qor_getBurnStats` am öffentlichen Mainnet-EVM-Endpunkt weiterhin `-32601`; am 29. November 2026 lieferte sein öffentlicher EVM-Endpunkt für alle 26 `qor_`-Methoden `-32601` (method not found), während der öffentliche Testnet-Endpunkt alle 26 bereitstellte (eine Stichprobe am 11. Dezember 2026 ergab dasselbe Ergebnis). Früher, am 22. November 2026, geprüft: Jeder der 26 Methodennamen auf dieser Seite, ohne Argumente im Testnet aufgerufen, antwortete entweder mit einem Ergebnis oder mit einem Fehler wegen ungültiger Parameter, der ein fehlendes Argument nennt, und keiner lieferte `-32601`; im Mainnet lieferte `qor_getBurnStats` `-32601`. Nutzen Sie für alles, was in beiden Netzwerken funktionieren muss, die REST-Routen in der folgenden Tabelle. Client-Bibliotheken, die `client.qor.*`-Helfer anbieten, kapseln dieselben Methoden, sodass diese Helfer im Testnet funktionieren und im Mainnet fehlschlagen.
:::

## Was bereitgestellt wird: `qor_getKEMKey` {#qor-getkemkey}

`qor_getKEMKey(address)` war vor v3.2.9 die einzige bereitgestellte Methode und ist die, die Sie auf jedem Endpunkt nutzen sollten, der den Namespace `qor` listet. Sie liefert den ML-KEM-Public-Key, den eine Adresse veröffentlicht hat (`address` kann `qor1...` oder `0x` sein). Sie antwortet mit `{"address": ..., "found": false}`, wenn kein Schlüssel veröffentlicht ist, und fügt andernfalls `algorithm_id`, `algorithm_name`, `public_key` (`0x`-Hex) und `registered_height` hinzu. Der Node stellt den Namespace `qor` nur dort bereit, wo seine `[json-rpc]`-`api`-Liste in `app.toml` `qor` enthält.

Beobachtet am 7. November 2026 (vor v3.2.9):

| Netzwerk | `rpc_modules` | `qor_getKEMKey` |
| --- | --- | --- |
| Testnet (`https://evm-testnet.qore.host`) | `eth`, `net`, `qor`, `rpc`, `txpool`, `web3` | antwortet (`found: false` für eine Adresse ohne veröffentlichten Schlüssel) |
| Mainnet (`https://evm.qore.host`) | `eth`, `net`, `rpc`, `txpool`, `web3` | `-32601` (der öffentliche Mainnet-Endpunkt listet `qor` nicht) |

An diesem Datum lieferte das Testnet für jede andere geprüfte `qor_`-Methode (`qor_getPQCKeyStatus`, `qor_getHybridSignatureMode`, `qor_getAIStats`, `qor_getBurnStats`) `-32601`; ab v3.2.9 antworten sie im Testnet, wie der Hinweis am Anfang dieser Seite sagt.

Sie können die Namespace-Liste selbst prüfen:

```bash
curl -s -X POST https://evm.qore.host \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"rpc_modules","params":[],"id":1}'
```

```json
{"jsonrpc":"2.0","id":1,"result":{"eth":"1.0","net":"1.0","rpc":"1.0","txpool":"1.0","web3":"1.0"}}
```

---

## Die übrigen Methoden und was Sie im Mainnet nutzen

| Methode                       | Was Sie heute nutzen |
| ----------------------------- | ----------------- |
| `qor_getPQCKeyStatus`         | `GET /qorechain/pqc/v1/account/{address}` (`found`, `account.key_type`, `account.created_at_height`). Siehe [REST- / gRPC-Endpunkte](/api-reference/rest-grpc-endpoints#pqc-module). |
| `qor_getHybridSignatureMode`  | `GET /qorechain/pqc/v1/params` (`hybrid_signature_mode`). |
| `qor_getAIStats`              | `GET /qorechain/ai/v1/stats`. |
| `qor_getCrossVMMessage`       | `GET /qorechain/crossvm/v1/message/{id}`. |
| `qor_getReputationScore`      | `GET /qorechain/reputation/v1/validator/{address}`. |
| `qor_getLayerInfo`            | `GET /qorechain/multilayer/v1/layers/{layer_id}` und `anchor/{layer_id}`. Siehe [Multilayer-Modul](/api-reference/rest-grpc-endpoints#multilayer-module). |
| `qor_getBridgeStatus`         | `GET /qorechain/bridge/v1/chains/{chain_id}`. Siehe [Bridge-Modul](/api-reference/rest-grpc-endpoints#bridge-module). Die Bridge ist noch nicht live. |
| `qor_getRLAgentStatus`, `qor_getRLObservation`, `qor_getRLReward` | Ab v3.2.6 (beide Netzwerke): `GET /qorechain/rlconsensus/v1/agent`, `/observation` und `/reward` (außerdem `/params`, `/policy`, `/applied_params`, `/last_action`); siehe [RL-Consensus-Modul](/api-reference/rest-grpc-endpoints#rlconsensus-module). Die Routen antworteten am 4. November 2026 auf dem öffentlichen Mainnet-Host mit `200`; auf einem Node älter als v3.2.6 antworten sie mit `501`, und der gRPC-Dienst `qorechain.rlconsensus.v1.Query` (`AgentStatus`, `Observation`, `Reward`) ist der Weg, sie zu lesen. |
| `qor_getPoolClassification`   | Keine öffentliche Abfrage-Route. |
| `qor_getBurnStats`            | `GET /qorechain/burn/v1/stats`. Siehe [Burn-Modul](/api-reference/rest-grpc-endpoints#burn-module). |
| `qor_getXQOREPosition`        | `GET /qorechain/xqore/v1/position/{address}`. Es gibt keine Lock-Transaktion, daher wird keine Position gefunden (siehe [xQORE-Staking](/user-guide/xqore-staking)). |
| `qor_getInflationRate`        | `GET /qorechain/inflation/v1/params` und `/epoch_info` (Emissionsmodus, Betrag pro Epoche, Obergrenze, Fortschritt; bereitgestellt seit v3.2.2). Siehe [Inflationsmodul](/api-reference/rest-grpc-endpoints#inflation-module). |
| `qor_getTokenomicsOverview`   | Kombinieren Sie `GET /qorechain/burn/v1/stats`, `GET /qorechain/inflation/v1/epoch_info` und `GET /cosmos/bank/v1beta1/supply`. |
| `qor_getRollupStatus`, `qor_listRollups`, `qor_getSettlementBatch`, `qor_getDABlobStatus` | `GET /qorechain/rdk/v1/rollup/{id}`, `/rollups`, `/batch/{id}/{index}`, `/latest_batch/{id}`, `/batches/{id}`, `/blob/{id}/{index}` (bereitgestellt seit v3.2.2; siehe [RDK-Modul](/api-reference/rest-grpc-endpoints#rdk-module)) oder `qorechaind query rdk`. |
| `qor_suggestRollupProfile`    | Kein öffentlicher Dienst; siehe [Vorkonfigurierte Profile](/rollups/preset-profiles). |
| `qor_getBTCStakingPosition`   | `GET /qorechain/babylon/v1/positions/{address}` (eine leere Liste: Es ist keine BTC-Restaking-Transaktion aktiviert). |
| `qor_getAbstractAccount`      | `GET /qorechain/abstractaccount/v1/accounts/{address}`. Abstract Accounts sind im Mainnet deaktiviert und im Testnet aktiviert (geprüft am 27. Oktober 2026). |
| `qor_getGasAbstractionConfig` | `GET /qorechain/gasabstraction/v1/config` (bereitgestellt seit v3.2.2). Siehe [Gas-Abstraction-Modul](/api-reference/rest-grpc-endpoints#gas-abstraction-module). |
| `qor_getFairBlockStatus`      | `GET /qorechain/fairblock/v1/config` (`enabled` ist `false`). |
| `qor_getLaneConfiguration`    | Keine. |

Für den EVM-Lane-Zustand eines Kontos (registrierter PQC-Schlüssel, Autorisierungsfenster und EIP-7702-Einwilligung) nutzen Sie `GET /qorechain/pqc/v1/account/{address}`, `GET /qorechain/pqc/v1/evm_window/{address}` und `GET /qorechain/pqc/v1/evm_delegation_consent/{address}`. Die Status-Route ist der **Singular** `account`; der Plural `/accounts/` wird nicht bereitgestellt und antwortet mit `501`.

---

## Fehlercodes

Fehler folgen den Standard-Codes von JSON-RPC 2.0. Am öffentlichen Mainnet-Endpunkt schlägt jede `qor_`-Methode, auch `qor_getKEMKey`, mit `-32601` fehl.

| Code   | Meldung          | Beschreibung                              |
| ------ | ---------------- | ----------------------------------------- |
| -32600 | Invalid Request  | Fehlerhaft formatierte JSON-RPC-Anfrage   |
| -32601 | Method not found | Die Methode existiert nicht, oder der Node stellt den `qor_`-Namespace nicht bereit (jede `qor_`-Methode am öffentlichen Mainnet-Endpunkt) |
| -32602 | Invalid params   | Fehlende oder ungültige Parameter         |
| -32603 | Internal error   | Serverseitiger Verarbeitungsfehler        |
