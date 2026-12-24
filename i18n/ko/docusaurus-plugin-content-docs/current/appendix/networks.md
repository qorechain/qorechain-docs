---
slug: /appendix/networks
title: 네트워크
sidebar_label: 네트워크
sidebar_position: 4
---

# 네트워크

QoreChain 네트워크에 대한 통합 레퍼런스 — 체인 식별자, EVM 체인 ID, 토큰 표시 단위, 주소 접두사, 퍼블릭 엔드포인트, 표준 서비스 포트를 정리합니다.

## 네트워크 한눈에 보기

| | 메인넷 | 테스트넷 |
|---|---|---|
| **상태** | 라이브 | 활성 테스트넷 |
| **Cosmos 체인 ID** | `qorechain-vladi` | `qorechain-diana` |
| **EVM 체인 ID (EIP-155)** | **9801** (16진수 `0x2649`) | **9800** (16진수 `0x2648`) |
| **라이브 시작** | 최초 공개 출시는 2026년 6월 7일. 이후 체인이 재시작되었으며 현재 체인의 블록 1은 2026년 6월 29일 17:03 UTC입니다 | 2026년 7월 1일 (이후 계속 가동 중, 리셋 없음) |
| **체인 버전** | v3.3.0(2026년 12월 22일 높이 4,881,500에서 적용, 거버넌스 제안 22). v3.2.10은 2026년 12월 9일 높이 4,653,500에서(긴급 거버넌스 제안 21), v3.2.9는 2026년 11월 26일 높이 4,420,000에서(제안 18), v3.2.8은 2026년 11월 18일 높이 4,273,000에서(제안 17), v3.2.7은 2026년 11월 12일 높이 4,164,600에서(제안 16), v3.2.6은 2026년 11월 4일 높이 4,020,000에서(제안 15), v3.2.5는 2026년 10월 29일 높이 3,906,833에서, v3.2.4는 2026년 10월 23일 높이 3,742,566에서, v3.2.3은 2026년 10월 20일 높이 3,662,051에서 적용되었습니다 | v3.3.0(2026년 12월 8일 높이 11,529,500에서 긴급 테스트넷 거버넌스 제안 73으로 적용. 테스트넷이 먼저 적용했고 메인넷은 2026년 12월 22일에 뒤따랐습니다). v3.2.10은 2026년 11월 24일 높이 10,654,800에서(제안 43), v3.2.9는 2026년 11월 20일 높이 10,424,000에서(제안 39), v3.2.8은 2026년 11월 12일 높이 9,929,500에서, v3.2.7은 11월 6일 높이 9,594,600에서, v3.2.6은 10월 27일 높이 8,970,638에서, v3.2.5는 10월 26일 8,890,800에서, v3.2.4는 10월 19일 8,337,253에서 적용되었습니다 |
| **블록 시간 (측정 평균)** | 약 4.8초 | 약 1.5초 |
| **검증인 블록 서명** | Ed25519, 그리고 블록 4,924,700(2026년 12월 24일)부터 ML-DSA-65를 함께 사용하며 해당 블록부터 필수 | Ed25519, 그리고 블록 11,572,700(2026년 12월 9일)부터 필수 ML-DSA-65 서명을 함께 사용 |
| **릴리스 매니페스트** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **프레임워크** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **최소 가스 가격** | `0.1uqor` | `0.1uqor` |
| **테스트 토큰** | 없음 | Fest 토큰 fUSD, fETH, fBTC(가치 없음, [파우셋](/dashboard/faucet#fest-tokens) 참고) |
| **연결 가이드** | [메인넷에 연결하기](/getting-started/connecting-to-mainnet) | [테스트넷에 연결하기](/getting-started/connecting-to-testnet) |

두 매니페스트는 새 노드가 실행해야 할 릴리스에 대한 기준 정보입니다. 두 네트워크 모두 거버넌스를 통한 조율된 업그레이드를 적용하므로, 각 매니페스트에는 현재 릴리스의 `upgradeHeight`와 `minCompatible` 버전이 들어 있습니다. 새 노드에는 두 네트워크 모두 v3.3.0이 필요하며, 번들은 각 네트워크 자체 매니페스트에 명시된 것을 사용합니다. 2026년 12월 22일에 읽었을 때 메인넷 매니페스트에는 `version`이 3.3.0, `minCompatible`이 3.2.10, `upgradeHeight`가 4881500이고 번들은 `qorechaind-v3.3.0-linux-amd64.tar.gz`(109,615,585 바이트, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`)였습니다. 테스트넷 매니페스트(역시 2026년 12월 22일에 읽음)에는 `version`과 `minCompatible`이 3.3.0, `upgradeHeight`가 11529500이고 번들은 `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz`(109,289,458 바이트, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`)였습니다. 테스트넷이 각 릴리스를 먼저 적용하므로, 어느 네트워크에 합류하는 노드든 계속 해당 네트워크의 매니페스트를 따라야 합니다. 여전히 v3.2.10에 있던 노드는 메인넷 높이 4,881,500에서 `UPGRADE "v3.3.0" NEEDED`와 함께 멈췄습니다. 이전 확인 기록: 2026년 12월 11일 메인넷 매니페스트에는 `version`이 3.2.10, `minCompatible`이 3.2.9, `upgradeHeight`가 4653500이고 번들은 `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz`(111,889,348 바이트, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`)였습니다. 2026년 11월 29일 메인넷 매니페스트는 `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz`(111,751,202 바이트, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000)를, 테스트넷 매니페스트는 `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz`(111,890,694 바이트, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800)를 명시했습니다. 2026년 11월 19일 메인넷 매니페스트는 번들 `qorechaind-v3.2.8-b3-linux-amd64.tar.gz`(107,091,599 바이트, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000)를 명시했고, 2026년 11월 12일에는 `qorechaind-v3.2.7-b3-linux-amd64.tar.gz`(99,472,930 바이트, `upgradeHeight` 4164600)를 명시했습니다. 이는 테스트넷이 v3.2.7을 실행하던 2026년 11월 7일에 테스트넷 매니페스트가 명시한 것과 같은 번들입니다. 현재 번들 이름과 체크섬은 매니페스트에서 읽고, [테스트넷 연결하기](/getting-started/connecting-to-testnet)를 참조하십시오. 두 네트워크 사이에서 바이너리를 복사하지 마십시오.

## 퍼블릭 엔드포인트 {#public-endpoints}

모든 퍼블릭 엔드포인트는 HTTPS로 제공됩니다.

| 서비스 | 메인넷 | 테스트넷 |
|---|---|---|
| 합의(Consensus) RPC | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| 합의 WebSocket | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| Cosmos REST (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| EVM WebSocket | — | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (Solana 호환) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| 블록 익스플로러 | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (Testnet으로 전환) |
| 다운로드 (바이너리 / 제네시스 / 스냅샷) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
퍼블릭 메인넷 SVM 엔드포인트는 **읽기 전용**입니다. 테스트넷의 SVM 트랜잭션은 [테스트넷의 SVM](/developer-guide/svm-testnet-v329)을 참고하세요. 대규모 또는 프로덕션 워크로드의 경우에도 자체 노드 운영을 권장합니다 — [노드 실행하기](/developer-guide/running-a-node)를 참고하세요. 퍼블릭 네이티브 gRPC 엔드포인트는 없으며([REST / gRPC 엔드포인트](/api-reference/rest-grpc-endpoints) 참조, REST 호스트는 gRPC-web에 응답합니다) 퍼블릭 메인넷 EVM WebSocket도 없습니다. 퍼블릭 EVM 엔드포인트에서 `eth_getLogs`는 쿼리당 최대 10,000개 블록까지 허용하며 `txpool_content`는 비활성화되어 있습니다(자체 호스팅 노드는 전체 네임스페이스를 제공합니다). [eth_ 네임스페이스](/api-reference/json-rpc-eth_-namespace)를 참고하세요.
:::

### 퍼블릭 컨센서스 RPC의 이력 {#rpc-history}

퍼블릭 컨센서스 RPC 노드는 제한된 이력만 보관하며, 블록 및 트랜잭션 인덱스는 블록 1이 아니라 해당 노드가 마지막으로 인덱싱을 시작한 지점(상태 동기화로 다시 구축한 노드라면 상태 동기화 높이)에서 시작합니다. `/status`는 `earliest_block_height`를 보고하며, 그보다 낮은 `/block` 요청은 명시적인 "사용할 수 없음" 오류로 응답합니다. `/block_search`와 `/tx_search`는 그렇지 않습니다. 인덱스 시작보다 낮은 높이를 조회하면 오류 없이 `total_count` `0`을 반환합니다. 따라서 퍼블릭 RPC의 빈 검색 결과는 그 높이에서 아무 일도 없었다는 증거가 되지 않습니다. 테스트넷에서는 현재 인덱스가 제네시스로부터 수백만 블록 뒤에 시작합니다. 전체 이력이 필요하면 직접 운영하는 아카이브 노드(`pruning = "nothing"`이고 제네시스부터 트랜잭션 인덱서를 켠 노드)를 조회하거나 블록 탐색기를 사용하세요.

:::tip
스크립트가 퍼블릭 엔드포인트에서 `403 Forbidden`을 받는다면 `User-Agent` 헤더를 명시적으로 설정하세요(Python의 기본 `urllib` 에이전트는 차단되며, `requests`, `curl`, Node 및 Go 클라이언트는 그대로 동작합니다).
:::

:::caution SVM 트랜잭션 레인: 메인넷에서는 닫혀 있고 테스트넷에서는 열려 있음
`qorechain-vladi`에서 SVM 실행 레인은 **닫혀 있습니다**(2026년 11월 29일 `GET /qorechain/svm/v1/params`는 `enabled` `false`를 표시). 여기에는 자체 노드를 통한 제출도 포함되므로 그곳에서는 Cosmos 또는 EVM 인터페이스를 사용하세요. `qorechain-diana`에서는 레인이 **열려 있습니다**(`enabled` `true`). [SVM 개발](/developer-guide/svm-development)과 [테스트넷의 SVM](/developer-guide/svm-testnet-v329)을 참고하세요.
:::

## 퍼블릭 엔드포인트 제한 {#public-limits}

퍼블릭 호스트는 여러 사용자가 함께 쓰므로 제한이 있습니다. 이 제한 안에서 사용하거나, 더 많은 부하가 필요하면 자체 노드를 운영하세요([노드 실행하기](/developer-guide/running-a-node) 참조).

- **요청 속도.** 테스트넷 호스트는 IP 주소 하나당 60초에 1,200건의 요청을 허용하며, 이를 넘으면 해당 주소는 60초 동안 차단됩니다.
- **SVM JSON-RPC.** `getSignaturesForAddress`는 호출당 최대 1,000개 항목을 반환하고, 배치는 최대 100개 요청을 담을 수 있으며, 요청 본문은 최대 1 MB입니다.
- **EVM 필터.** 클라이언트 하나가 보유할 수 있는 필터는 최대 16개입니다. 두 네트워크 모두 사용자별로 집계됩니다(메인넷은 2026년 11월 18일 v3.2.8 업그레이드부터).
- **JSON-RPC를 통한 EVM 실행.** 트랜잭션을 보내지 않고 컨트랙트를 호출하거나 가스를 추정하려면 EVM JSON-RPC 호스트(`evm.qore.host`, `evm-testnet.qore.host`)의 `eth_call`과 `eth_estimateGas`를 사용하세요. `eth_call`, `estimate_gas`, 트레이싱을 위한 `/cosmos/evm/vm/v1/` 아래 REST 경로와 그 gRPC-web 형태는 퍼블릭 엔드포인트에서 제공되지 않으며 403으로 응답합니다. 디버그 및 트레이스 API도 퍼블릭 엔드포인트에서는 제공되지 않으므로, 필요하면 자체 노드를 운영하세요. Cosmos 트랜잭션 시뮬레이션(`/cosmos/tx/v1beta1/simulate`)은 계속 사용할 수 있어, 시뮬레이션으로 가스를 추정하는 지갑(Keplr 포함)은 그대로 동작합니다.

## 토큰 및 주소

| 항목 | 값 |
|---|---|
| **표시 단위(display denom)** | QOR |
| **기본 단위(base denom)** | uqor (1 QOR = 10⁶ uqor) |
| **인터페이스별 소수 자릿수** | Cosmos **6** (`uqor`) · EVM **18** (wei 방식; 1 uqor = 10¹² wei) · SVM **9** (lamports; 1 uqor = 1,000 lamports) |
| **HD 코인 타입 (BIP-44)** | `118` |
| **Bech32 계정 접두사** | `qor` (예: `qor1...`) |
| **Bech32 검증인 접두사** | `qorvaloper` (예: `qorvaloper1...`) |

세 인터페이스는 **하나로 통합된 네이티브 QOR 잔액**을 노출합니다. 동일한 키가 `qor1...`(Cosmos), `0x...`(EVM), base58(SVM) 주소 형식 아래에서 동일한 자금을 제어합니다.

## 표준 포트

직접 운영하는 QoreChain 노드가 노출하는 표준 서비스 포트입니다.

| 서비스 | 포트 |
|---|---|
| Cosmos RPC | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| EVM JSON-RPC | 8545 |
| EVM JSON-RPC (WebSocket) | 8546 |
| SVM (Solana 호환) JSON-RPC | 8899 |
| Prometheus 메트릭 | 26660 |

## 엔드포인트 및 접근

- 노드 연결, 피어, 제네시스, 스냅샷에 대해서는 [메인넷에 연결하기](/getting-started/connecting-to-mainnet) 또는 [테스트넷에 연결하기](/getting-started/connecting-to-testnet)를 따르세요.
- 애플리케이션에서 프로그래밍 방식으로 접근하려면 네트워크 설정을 자동으로 해석해 주는 [QoreChain SDK](/sdk/overview)를 사용하세요.
- 퍼블릭 **블록 익스플로러**는 [explore.qore.network](https://explore.qore.network)에 있습니다. [dashboard.qorechain.io](https://dashboard.qorechain.io)의 대시보드에는 자체 익스플로러 화면이 포함되어 있으며, 테스트넷 **Faucet**도 그곳에서 이용할 수 있습니다([대시보드 Faucet](/dashboard/faucet) 참고).
- 이 문서는 [docs.qorechain.io](https://docs.qorechain.io)에 게시되어 있습니다.

## MetaMask에 추가하기

MetaMask 같은 EVM 지갑에 QoreChain 네트워크를 추가하려면 위의 EVM 체인 ID를 사용하세요 — 메인넷은 **9801**과 `https://evm.qore.host`, 테스트넷은 **9800**과 `https://evm-testnet.qore.host`를 사용하고, 블록 익스플로러 URL로는 `https://explore.qore.network`를 입력합니다. 단계별 안내는 [지갑 설정](/getting-started/wallet-setup)을 참고하세요.

## 관련 문서

* [메인넷에 연결하기](/getting-started/connecting-to-mainnet) — 라이브 `qorechain-vladi` 네트워크에 참여합니다.
* [테스트넷에 연결하기](/getting-started/connecting-to-testnet) — Diana 테스트넷에 참여합니다.
* [거래소 및 통합사 가이드](/developer-guide/exchange-integration) — 통합사를 위한 입금, 출금, 노드 운영 안내.
* [체인 파라미터](/appendix/chain-parameters) — 표준 체인 구성.
* [SDK 개요](/sdk/overview) — 코드에서 네트워크 설정을 해석합니다.
