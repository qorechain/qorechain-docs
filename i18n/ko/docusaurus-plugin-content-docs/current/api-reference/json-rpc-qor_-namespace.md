---
slug: /api-reference/json-rpc-qor_-namespace
title: JSON-RPC — qor_ 네임스페이스
sidebar_label: JSON-RPC — qor_ 네임스페이스
sidebar_position: 2
---

# JSON-RPC — qor_ 네임스페이스

`qor_` 네임스페이스는 포스트 양자 암호화 상태, AI 분석, 크로스 VM 메시징, 다중 계층 상태, 브리지 작업, 토크노믹스, 롤업 인프라 및 PRISM 합의 상태를 조회하기 위한 QoreChain 전용 JSON-RPC 메서드를 제공하도록 설계되었습니다.

:::warning 퍼블릭 테스트넷 엔드포인트에서는 제공되고 퍼블릭 메인넷 엔드포인트에서는 제공되지 않음
v3.2.9부터 테스트넷 EVM 엔드포인트(`https://evm-testnet.qore.host`)는 이 페이지에 나열된 모든 메서드를 제공합니다. 메인넷은 v3.3.0을 실행하며(2026년 12월 22일부터, v3.2.10 이후), 2026년 12월 22일에는 공개 메인넷 EVM 엔드포인트에서 `qor_getBurnStats`가 여전히 `-32601`을 반환했고, 2026년 11월 29일에 그 공개 EVM 엔드포인트는 26개의 모든 `qor_` 메서드에 `-32601`(method not found)을 반환했고, 공개 테스트넷 엔드포인트는 26개를 모두 제공했습니다(2026년 12월 11일의 표본 확인에서도 같은 결과였습니다). 이보다 앞선 2026년 11월 22일에 확인했을 때, 이 페이지의 메서드 이름 26개를 인수 없이 테스트넷에서 호출하면 각각 결과가 반환되거나 누락된 인수를 명시한 잘못된 매개변수 오류로 응답했으며 `-32601`을 반환한 것은 없었고, 메인넷에서는 `qor_getBurnStats`가 `-32601`을 반환했습니다. 두 네트워크에서 모두 동작해야 하는 것은 아래 표의 REST 경로를 기반으로 개발하세요. `client.qor.*` 헬퍼를 제공하는 클라이언트 라이브러리는 바로 이 메서드들을 감싸고 있으므로, 해당 헬퍼는 테스트넷에서는 동작하고 메인넷에서는 실패합니다.
:::

## 제공되는 메서드: `qor_getKEMKey` {#qor-getkemkey}

`qor_getKEMKey(address)`는 v3.2.9 이전에 제공되던 유일한 메서드이며, `qor` 네임스페이스를 나열하는 모든 엔드포인트에서 사용할 수 있는 메서드입니다. 이 메서드는 주소가 게시한 ML-KEM 공개 키를 반환합니다(`address`는 `qor1...` 또는 `0x` 형식 모두 가능). 게시된 키가 없으면 `{"address": ..., "found": false}`로 응답하고, 그렇지 않으면 `algorithm_id`, `algorithm_name`, `public_key`(`0x` 16진수), `registered_height`가 추가됩니다. 노드는 `app.toml`의 `[json-rpc]` `api` 목록에 `qor`가 포함된 경우에만 `qor` 네임스페이스를 제공합니다.

2026년 11월 7일 확인 결과(v3.2.9 이전):

| 네트워크 | `rpc_modules` | `qor_getKEMKey` |
| --- | --- | --- |
| 테스트넷(`https://evm-testnet.qore.host`) | `eth`, `net`, `qor`, `rpc`, `txpool`, `web3` | 응답함(게시된 키가 없는 주소는 `found: false`) |
| 메인넷(`https://evm.qore.host`) | `eth`, `net`, `rpc`, `txpool`, `web3` | `-32601`(공개 메인넷 엔드포인트는 `qor`를 나열하지 않음) |

그 날짜에 테스트넷은 확인한 다른 모든 `qor_` 메서드(`qor_getPQCKeyStatus`, `qor_getHybridSignatureMode`, `qor_getAIStats`, `qor_getBurnStats`)에 대해 `-32601`을 반환했습니다. v3.2.9부터는 이 페이지 맨 위의 안내에 있는 것처럼 테스트넷에서 응답합니다.

네임스페이스 목록은 직접 확인할 수 있습니다.

```bash
curl -s -X POST https://evm.qore.host \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"rpc_modules","params":[],"id":1}'
```

```json
{"jsonrpc":"2.0","id":1,"result":{"eth":"1.0","net":"1.0","rpc":"1.0","txpool":"1.0","web3":"1.0"}}
```

---

## 그 밖의 메서드와 메인넷에서 사용할 수 있는 방법

| 메서드                        | 현재 사용할 수 있는 방법 |
| ----------------------------- | ----------------- |
| `qor_getPQCKeyStatus`         | `GET /qorechain/pqc/v1/account/{address}` (`found`, `account.key_type`, `account.created_at_height`). [REST / gRPC 엔드포인트](/api-reference/rest-grpc-endpoints#pqc-module)를 참조하세요. |
| `qor_getHybridSignatureMode`  | `GET /qorechain/pqc/v1/params` (`hybrid_signature_mode`). |
| `qor_getAIStats`              | `GET /qorechain/ai/v1/stats`. |
| `qor_getCrossVMMessage`       | `GET /qorechain/crossvm/v1/message/{id}`. |
| `qor_getReputationScore`      | `GET /qorechain/reputation/v1/validator/{address}`. |
| `qor_getLayerInfo`            | `GET /qorechain/multilayer/v1/layers/{layer_id}` 및 `anchor/{layer_id}`. [Multilayer 모듈](/api-reference/rest-grpc-endpoints#multilayer-module)을 참조하세요. |
| `qor_getBridgeStatus`         | `GET /qorechain/bridge/v1/chains/{chain_id}`. [Bridge 모듈](/api-reference/rest-grpc-endpoints#bridge-module)을 참조하세요. 브리지는 아직 라이브가 아닙니다. |
| `qor_getRLAgentStatus`, `qor_getRLObservation`, `qor_getRLReward` | v3.2.6부터(두 네트워크 모두) `GET /qorechain/rlconsensus/v1/agent`, `/observation`, `/reward`(그 외 `/params`, `/policy`, `/applied_params`, `/last_action`도 제공)를 사용합니다. [RL 컨센서스 모듈](/api-reference/rest-grpc-endpoints#rlconsensus-module)을 참고하십시오. 이 라우트들은 2026년 11월 4일 공개 메인넷 호스트에서 `200`으로 응답했습니다. v3.2.6보다 오래된 노드에서는 `501`로 응답하며, 이때는 gRPC 서비스 `qorechain.rlconsensus.v1.Query`(`AgentStatus`, `Observation`, `Reward`)로 읽을 수 있습니다. |
| `qor_getPoolClassification`   | 공개 쿼리 경로가 없습니다. |
| `qor_getBurnStats`            | `GET /qorechain/burn/v1/stats`. [Burn 모듈](/api-reference/rest-grpc-endpoints#burn-module)을 참조하세요. |
| `qor_getXQOREPosition`        | `GET /qorechain/xqore/v1/position/{address}`. 락 트랜잭션이 없으므로 포지션이 조회되지 않습니다([xQORE 스테이킹](/user-guide/xqore-staking) 참조). |
| `qor_getInflationRate`        | `GET /qorechain/inflation/v1/params` 및 `/epoch_info`(발행 모드, 에포크당 발행량, 상한, 진행률; v3.2.2부터 제공). [Inflation 모듈](/api-reference/rest-grpc-endpoints#inflation-module)을 참조하세요. |
| `qor_getTokenomicsOverview`   | `GET /qorechain/burn/v1/stats`, `GET /qorechain/inflation/v1/epoch_info`, `GET /cosmos/bank/v1beta1/supply`를 조합하세요. |
| `qor_getRollupStatus`, `qor_listRollups`, `qor_getSettlementBatch`, `qor_getDABlobStatus` | `GET /qorechain/rdk/v1/rollup/{id}`, `/rollups`, `/batch/{id}/{index}`, `/latest_batch/{id}`, `/batches/{id}`, `/blob/{id}/{index}`(v3.2.2부터 제공; [RDK 모듈](/api-reference/rest-grpc-endpoints#rdk-module) 참조) 또는 `qorechaind query rdk`. |
| `qor_suggestRollupProfile`    | 공개 서비스가 없습니다. [프리셋 프로필](/rollups/preset-profiles)을 참조하세요. |
| `qor_getBTCStakingPosition`   | `GET /qorechain/babylon/v1/positions/{address}` (빈 목록: 활성화된 BTC 리스테이킹 트랜잭션이 없습니다). |
| `qor_getAbstractAccount`      | `GET /qorechain/abstractaccount/v1/accounts/{address}`. 추상 계정은 메인넷에서는 비활성화되어 있고 테스트넷에서는 활성화되어 있습니다(2026년 10월 27일 확인). |
| `qor_getGasAbstractionConfig` | `GET /qorechain/gasabstraction/v1/config`(v3.2.2부터 제공). [Gas Abstraction 모듈](/api-reference/rest-grpc-endpoints#gas-abstraction-module)을 참조하세요. |
| `qor_getFairBlockStatus`      | `GET /qorechain/fairblock/v1/config` (`enabled`는 `false`). |
| `qor_getLaneConfiguration`    | 없음. |

계정의 EVM 레인 상태(등록된 PQC 키, 승인 창 및 EIP-7702 동의)는 `GET /qorechain/pqc/v1/account/{address}`, `GET /qorechain/pqc/v1/evm_window/{address}`, `GET /qorechain/pqc/v1/evm_delegation_consent/{address}`를 사용하세요. 상태 경로는 **단수형** `account`이며, 복수형 `/accounts/`는 제공되지 않고 `501`로 응답합니다.

---

## 오류 코드

오류는 표준 JSON-RPC 2.0 코드를 따릅니다. 공개 메인넷 엔드포인트에서는 `qor_getKEMKey`를 포함한 모든 `qor_` 메서드가 `-32601`로 실패합니다.

| 코드   | 메시지           | 설명                                  |
| ------ | ---------------- | ------------------------------------- |
| -32600 | Invalid Request  | 형식이 잘못된 JSON-RPC 요청           |
| -32601 | Method not found | 메서드가 존재하지 않거나, 노드가 `qor_` 네임스페이스를 제공하지 않음(공개 메인넷 엔드포인트의 모든 `qor_` 메서드) |
| -32602 | Invalid params   | 누락되었거나 잘못된 매개변수          |
| -32603 | Internal error   | 서버 측 처리 오류                     |
