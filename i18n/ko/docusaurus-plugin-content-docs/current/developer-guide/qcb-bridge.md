---
slug: /developer-guide/qcb-bridge
title: "QCB: 자체 라이트 클라이언트를 갖춘 QoreChain 브리지"
sidebar_label: QCB 브리지
---

# QCB: 자체 라이트 클라이언트를 갖춘 QoreChain 브리지 {#qcb}

QCB(QoreChain Bridge)는 QoreChain과 Ethereum, Base, BNB Chain, Solana 사이에서 자산을 옮깁니다. 대상 자산은 ETH, USDC, USDT, WBTC, BNB, SOL입니다. 각 체인에서는 볼트가 예치된 코인을 보관하고, QoreChain은 그에 대응하는 브리지 토큰을 발행합니다.

:::caution 상태
<strong>QCB는 v3.3.0에 내장되어 있으며, 거버넌스를 통해 메인넷에서 단계적으로 열립니다.</strong> 메인넷에서는 업그레이드 시점에 닫혀 있습니다. 별도의 거버넌스 투표가 있기 전까지는 열린 경로도, 등록된 자산도 없습니다. 소프트웨어로서는 <strong>지금 테스트넷에서 라이브</strong>이지만, 테스트넷에서도 모든 경로가 여전히 `pending` 상태이며 예치는 닫혀 있습니다([테스트넷 상태](#testnet-state) 참조). 누군가 QCB 볼트라고 알려 준 주소로 코인을 보내지 마세요. 채팅으로 받은 링크가 아니라 거버넌스 페이지와 공식 브리지 페이지를 확인하세요.
:::

## QCB의 차별점 {#innovations}

- **QoreChain이 상대 체인을 직접 확인합니다.** Ethereum 경로에서는 QoreChain이 Ethereum의 자체 라이트 클라이언트를 실행합니다. 예치가 일어났다는 사실을 제3자에게 의존하지 않습니다.
- **양자내성 위원회가 필수입니다.** 모든 예치는 ML-DSA-87로 서명하는 브리지 검증인 위원회의 증명도 받아야 합니다. 양자내성 서명자의 최소 수는 체인 설정이며 위원회 규모에 따라 늘어납니다.
- **두 종류의 증명이 일치해야 합니다.** 위원회 증명과 경로 고유의 독립적인 증명이 모두 있어야만 예치가 반영됩니다. 둘 중 하나라도 없으면 예치는 대기하며, 절대 그냥 통과되지 않습니다.
- **외부 네트워크는 추가 요소일 뿐입니다.** Wormhole 같은 서비스를 경로에 추가 검증으로 더할 수는 있지만, 위원회나 경로 고유의 증명을 대체할 수는 없습니다.
- **신뢰 설정의 변경은 일부러 느리게 이루어집니다.** [안전 장치](#safety)를 참조하세요.

## 라이트 클라이언트 {#light-clients}

| 경로 | QoreChain이 예치를 검증하는 방법 |
| --- | --- |
| Ethereum | BLS12-381 서명을 사용하는 싱크 위원회 라이트 클라이언트. 예치 영수증은 저장된 최종 확정 Ethereum 헤더를 기준으로 SSZ 증명과 Merkle 증명으로 입증합니다. |
| Base | OP 스택을 통해 Ethereum에 고정됩니다. 예치는 Ethereum 라이트 클라이언트를 통해 읽은 Ethereum 상의 Base 정산에 대해 입증합니다. 따라서 Base 예치는 다른 경로보다 느립니다. |
| BNB Chain | BNB Chain의 빠른 최종성을 위한 라이트 클라이언트. |
| Solana | Solana에 있는 QoreChain 자체 볼트 프로그램이며, 동일한 양자내성 증명 규칙을 따릅니다. |

Ethereum 라이트 클라이언트의 동작 방식은 다음과 같습니다.

1. QoreChain은 최종 확정된 Ethereum 헤더를 저장합니다. 각 헤더는 Ethereum 싱크 위원회의 서명을 충분히 담고 있을 때만 받아들여집니다.
2. 누구나 헤더 업데이트(`MsgUpdateEthLightClient`)를 보낼 수 있습니다. 체인이 서명을 검증하므로 보낸 사람을 신뢰할 필요가 없으며, 체인을 앞으로 진행시키지 못하는 업데이트는 거부됩니다.
3. 예치는 저장된 헤더를 기준으로 입증합니다. 볼트의 예치 이벤트가 최종 확정된 블록 안에 있어야 하고, 금액, 토큰, 수신자, 논스가 위원회가 증명한 내용과 일치해야 합니다.
4. Ethereum이 라이트 클라이언트가 모르는 포크를 예약하면, QoreChain 릴리스가 그 포크를 지원할 때까지 해당 포크 이후의 업데이트를 받지 않습니다. 추측하지 않고 기다립니다.

Base, BNB Chain, Solana에 대해서는 이 페이지가 설계를 개략적으로만 설명합니다. 실제로 어떤 설정이 되어 있는지는 아래의 테스트넷 라이브 경로 데이터를 읽어 확인하세요.

## 안전 장치 {#safety}

- **경로별 한도.** 각 자산에는 1회 전송 한도, 일일 한도, 총 발행량 한도가 있습니다. 메인넷에서 브리지 관리자는 이 한도를 낮추기만 할 수 있으며, 거버넌스 상한을 넘겨 올리려면 투표가 필요합니다.
- **타임락이 걸린 볼트.** 볼트에서 자금을 내보내려면 지연 시간을 거치며, 그동안 가디언이 취소할 수 있습니다.
- **신뢰 변경에 대한 지연된 거버넌스.** 경로, 자산, 위원회의 변경은 타임락 뒤에 대기열로 들어가며(테스트넷에서 `172800`초, 2026년 12월 20일 확인), 대기하는 동안 조회할 수 있습니다(`qcb-pending-changes`). 설정을 더 엄격하게만 만드는 브리지 관리자의 변경은 예외입니다.
- **서킷 브레이커와 가디언.** 가디언은 경로를 즉시 중지할 수 있습니다. 다시 여는 것은 거버넌스만 할 수 있습니다.
- **입금이 먼저입니다.** 예치(브리지로 들어오는 방향)가 먼저 열립니다. <strong>외부 방향 전송과 wQOR(다른 체인의 QOR)은 메인넷에서 꺼져 있으며, 외부 감사 이후 거버넌스 투표를 거쳐야만 열립니다.</strong> 브리지는 내부 검토만 받았고 외부 감사는 받지 않았습니다.

## 예치는 이렇게 진행됩니다 {#deposit-flow}

경로가 열린 뒤의 흐름입니다. 현재 메인넷에서는 열려 있지 않고 테스트넷에도 열린 경로가 없으므로(아래 참조), 이 단계들을 처음부터 끝까지 실행해 본 적은 없습니다.

1. 원본 체인의 지갑에서 토큰, 금액, `qor1...` 수신자를 지정해 해당 경로 볼트의 예치 함수를 호출합니다. 공식 브리지 페이지나 지갑이 이 호출을 만들어 줍니다.
2. 원본 체인에서 최종성을 기다립니다. Ethereum은 약 13~15분이 걸립니다. Base는 Base의 정산 증명을 기다리므로 더 오래 걸립니다.
3. 위원회가 예치를 증명하고, 경로 고유의 증명이 도착하며, 짧은 이의 제기 기간이 지납니다.
4. 수신자는 denom이 `qcb/<route>/<SYMBOL>`인 브리지 토큰을 받습니다. denom에서 경로와 심볼은 자리표시자이며, 예를 들어 경로 `ethereum`과 심볼 `USDC`가 들어갑니다.

예치는 대기, 증명됨, 발행됨 순으로 진행됩니다. 수신자가 자금을 받을 수 없는 경우(모듈 계정)에는 예치가 `undeliverable`로 표시되며 거버넌스가 방향을 바꿀 수 있습니다. QoreChain이 업그레이드를 위해 일시 중지되더라도 예치는 사라지지 않습니다. 원본 체인에서 이미 확정되어 있으며 중지가 끝난 뒤 발행됩니다.

출금은 `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]`이며, 다른 Native 레인 트랜잭션과 마찬가지로 하이브리드 서명으로 서명합니다. 거버넌스가 열기 전까지 메인넷에서는 꺼져 있습니다(위 참조). 브리지가 출금을 처리할 수 없으면 보낸 사람에게 수수료를 포함한 전액이 환불됩니다.

## 브리지 조회 {#queries}

명령(`qorechaind query bridge ...`)과 REST 경로(기본 주소 `https://api-testnet.qore.host`. 메인넷에서 QCB를 조회할 수 있게 되면 메인넷 API에서 동일한 경로를 사용):

| 항목 | CLI | REST |
| --- | --- | --- |
| 파라미터 | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| 경로 | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| 경로의 자산 | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Ethereum 라이트 클라이언트 | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| 타임락을 기다리는 변경 | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| 경로의 출금 | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| 예치 또는 출금 한 건 | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| 브리지 검증인 | `validators` | `GET /qorechain/bridge/v1/validators` |

예치의 `{id}`는 16진수 문자열입니다. 수수료와 수수료 분배 같은 파라미터는 출력에 있지만 이 페이지에서는 나열하지 않습니다.

## 테스트넷 상태 {#testnet-state}

2026년 12월 20일(약 22:35 UTC, 블록 12,210,207, 체인 버전 v3.3.0)에 `qorechain-diana`에서 직접 읽은 내용입니다.

- <strong>경로:</strong> 네 개의 경로가 있습니다(`ethereum`, `base`, `bsc`, `solana`. 공개 테스트 네트워크인 Sepolia, Base Sepolia, BSC 테스트넷, Solana devnet). 네 개 모두 `pending`이며 `deposits_open`과 `withdrawals_open`이 둘 다 `false`입니다. 위원회 목록은 비어 있고 볼트도 설정되어 있지 않습니다. <strong>테스트넷에는 열린 경로가 없습니다.</strong>
- <strong>자산:</strong> `ethereum` 경로와 `solana` 경로의 자산 목록은 비어 있습니다.
- <strong>브리지 검증인:</strong> 테스트용으로 브리지 검증인 세 개가 등록되어 있으며, 각각 네 경로 모두를 담당합니다.
- <strong>출금:</strong> 없음(`ethereum` 경로의 목록이 비어 있음).
- <strong>대기 중인 변경:</strong> 없음.
- <strong>Ethereum 라이트 클라이언트:</strong> `bootstrapped: true`, 현재 기간 1,445, 최종 확정 슬롯 11,839,296. 이 슬롯의 시각은 22:19 UTC로, 조회 시점보다 약 16분 전입니다. 이는 Ethereum 헤드와 최종 확정 헤더 사이의 일반적인 거리이므로, 클라이언트는 Ethereum의 최종 확정 상태와 같은 수준입니다.
- <strong>외부 방향과 wQOR:</strong> 테스트넷 파라미터에서는 외부 방향 스위치와 wQOR 스위치가 켜져 있습니다. 모든 경로가 `pending`이고 출금이 닫혀 있는 동안에는 아무 일도 하지 않습니다. 메인넷에서는 둘 다 꺼져 있습니다.

## 어디에서 라이브인가 {#where}

| | 메인넷 `qorechain-vladi` | 테스트넷 `qorechain-diana` |
| --- | --- | --- |
| QCB 소프트웨어 | v3.3.0에 내장, 거버넌스를 통해 단계적으로 열림 | 라이브, 경로는 `pending`(2026년 12월 20일) |
| 경로와 자산 | 거버넌스 투표 전까지 닫힘 | 경로 네 개 설정됨, 열린 경로 없음 |
| 외부 방향과 wQOR | 외부 감사 후 거버넌스 투표 전까지 꺼짐 | 파라미터에서는 켜져 있으나 열린 경로 없음 |

## 한계 {#limits}

- 현재 어느 네트워크에도 열린 경로가 없습니다. [예치는 이렇게 진행됩니다](#deposit-flow) 아래의 모든 내용은 설계이며, 테스트를 거친 전송이 아닙니다.
- 외부 감사는 이루어지지 않았습니다. 브리지는 내부 검토만 받았습니다.
- 브리지 토큰은 다른 체인에 있는 볼트에 대한 청구권입니다. 안전성은 그 볼트와 위의 규칙에 달려 있습니다.
- 이것은 보험이 아니며, 자산이 QoreChain을 떠난 뒤에는 브리지가 그 자산을 보호하지 않습니다.

[자산 브리징](/user-guide/bridging-assets), [브리지 아키텍처](/architecture/bridge-architecture), [v3.3.0 업그레이드](/developer-guide/upgrade-v330)도 참조하세요.
