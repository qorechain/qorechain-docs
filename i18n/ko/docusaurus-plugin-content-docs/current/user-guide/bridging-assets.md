---
slug: /user-guide/bridging-assets
title: 자산 브리징
sidebar_label: 자산 브리징
sidebar_position: 5
---

# 자산 브리징

자산은 두 가지 방식으로 QoreChain과 다른 네트워크 사이를 이동할 수 있습니다. Cosmos 생태계 체인을 위한 <strong>IBC</strong>와, 이더리움, Base, BNB Chain, Solana를 위한 QoreChain 브리지 <strong>QCB</strong>입니다. 이 페이지는 각각이 현재 어떤 상태인지와 테스트넷에서 IBC가 어떻게 동작하는지를 설명합니다. QCB의 동작 방식은 별도 페이지인 [QCB: 자체 라이트 클라이언트를 사용하는 QoreChain 브리지](/developer-guide/qcb-bridge)에 있습니다.

:::caution 메인넷에서는 열려 있지 않습니다
메인넷 `qorechain-vladi`에는 <strong>열린 IBC 채널도, 열린 QCB 경로도 없습니다</strong>. 둘 다 v3.3.0에 내장되어 있으며 거버넌스를 통해 단계적으로 메인넷에서 열립니다. 테스트넷 `qorechain-diana`에는 공개 테스트 네트워크로 향하는 열린 ICS-20 채널이 10개 있고, QCB 경로 4개는 여전히 `pending` 상태이며 입금은 닫혀 있습니다(2026년 12월 20일 확인). 이 페이지의 어떤 내용도 실제 가치를 이동시키지 않습니다.
:::

:::note
아래 명령어는 <strong>`qorechain-diana`</strong> 테스트넷(EVM 체인 ID <strong>9800</strong>)을 사용합니다. 메인넷은 <strong>`qorechain-vladi`</strong>(EVM 체인 ID <strong>9801</strong>)이며, 둘 다 v3.3.0으로 가동 중입니다. 엔드포인트는 [네트워크](/appendix/networks)를 참고하십시오.
:::

---

## 연결 개요 {#connection-overview}

| 프로토콜 | 대상 | 상태 |
| --- | --- | --- |
| <strong>IBC</strong>(Inter-Blockchain Communication) | Cosmos 생태계 체인 | 테스트넷에 테스트 채널 10개, 메인넷에는 없음 |
| <strong>QCB</strong>(QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | v3.3.0에 내장됨. 테스트넷에서는 경로가 `pending`, 메인넷에서는 닫혀 있음 |

---

## IBC

IBC는 설계의 일부입니다(Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). 메인넷에는 IBC 채널이나 클라이언트가 없으므로 그곳에서는 전송할 수 있는 대상이 없습니다. 테스트넷에는 공개 테스트 네트워크로 향하는 열린 ICS-20 채널이 10개 있습니다: Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora, ixo(2026년 12월 11일 확인).

### v3.2.6의 IBC 추가 기능 {#ibc-testnet-v326}

IBC 기능 세 가지가 v3.2.6과 함께 도입되었습니다. 테스트넷에서는 2026년 10월 27일부터, 메인넷에서는 2026년 11월 4일부터이며, 메인넷에서는 거버넌스 제안 15가 이를 프로토콜 기능으로 활성화했습니다(`/qorechain/pqc/v1/protocol_features`의 메인넷 목록에 `ibc-rate-limit`, `ibc-packet-forward`, `ibc-wasm-light-client`가 활성화됨으로 표시되고, `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits`는 빈 목록과 함께 `200`으로 응답했습니다. 2026년 11월 4일 확인). 활성화되었다고 사용 중인 것은 아닙니다. 메인넷에는 여전히 IBC 클라이언트나 채널이 없으며, 아래 설정은 이후 별도의 거버넌스 투표로 정해집니다.

* **IBC 속도 제한.** 거버넌스는 IBC 전송에 대해 채널별 할당량(시간 단위 윈도우당 공급량의 정수 퍼센트)을 설정할 수 있습니다. **자동이 아닙니다**. 빈 집합은 무제한을 뜻합니다. 메인넷에는 제한이 없으며, 테스트넷은 각 채널에서 QOR를 24시간당 공급량의 1%로 제한합니다. 전달된 패킷은 두 채널 모두에서 차감되고 환불은 할당량을 되돌려 줍니다. 이는 [보안 모델](#security-model)에서 설명하는 브리지 서킷 브레이커와는 별개입니다.
* **패킷 포워딩.** IBC v1로 도착하는 전송은 다른 체인으로 다시 보내기 위해 `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` 형태의 메모를 담을 수 있으며, 홉이 실패하면 발신자에게 환불됩니다. 재시도는 없고 홉은 기본적으로 10분 후 타임아웃됩니다. 도착 시 ERC-20으로 변환되는 토큰은 포워딩할 수 없습니다.
* **08-wasm 라이트 클라이언트.** wasm 라이트 클라이언트 바이너리의 저장, 마이그레이션, 제거는 권한자 전용이며, 허용되는 클라이언트 유형은 거버넌스가 `08-wasm`을 추가하기 전까지 표준 클라이언트만 포함합니다.

한도는 `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits`로 읽으세요(2026년 12월 11일 기준 메인넷은 `{"rate_limits":[]}`, 테스트넷은 채널당 `uqor` 한도 하나).

**어느 네트워크에 무엇이 있는가(2026년 12월 11일 확인).**

| | 메인넷 `qorechain-vladi` (v3.3.0) | 테스트넷 `qorechain-diana` (v3.3.0) |
|---|---|---|
| ICS-20 전송 (IBC v1) | 내장되어 있으나 열린 채널 없음 | 내장, 채널 10개 열려 있음 |
| IBC 속도 제한 | 활성화됨, 설정된 제한 없음 (쿼리가 `200`과 빈 목록으로 응답) | 각 채널에 24시간당 QOR 1% 한도 |
| 패킷 포워딩 | 프로토콜 기능으로 활성화됨. 포워딩할 채널 없음 | 사용 가능 (IBC v1만) |
| 08-wasm 라이트 클라이언트 | 프로토콜 기능으로 활성화됨. 체크섬 목록이 비어 있고, 거버넌스가 `08-wasm`을 허용하기 전까지 wasm 클라이언트 없음 | 메시지 세트는 있으나, 거버넌스가 `08-wasm`을 허용하기 전까지 wasm 클라이언트를 만들 수 없음 |

### 테스트넷의 테스트 채널 {#ibc-test-channel}

테스트넷에는 열려 있는 transfer 채널이 10개 있으며, `channel-0`부터 `channel-9`까지입니다(포트 `transfer`, 버전 `ics20-1`). 아래 예제는 `channel-0`을 사용하며, 그 상대방은 Cosmos Hub 테스트넷(체인 ID `provider`, 채널 `channel-600`)입니다. 다음으로 현재 채널과 denom을 읽으세요:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

테스트 채널에서 전송하려면 전송 트랜잭션을 만든 다음, 다른 네이티브 레인 트랜잭션과 마찬가지로 하이브리드 서명을 추가합니다:

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

이것들은 테스트 네트워크 사이의 채널이며, 토큰에는 가치가 없습니다. 패킷이 전달되려면 해당 채널에서 릴레이어가 실행 중이어야 하는데, [QORel](/qorel/overview)로 직접 릴레이어를 실행할 수 있습니다. 이 매뉴얼은 QoreChain이 운영하는 릴레이어 서비스를 약속하지 않으므로 전송이 대기 상태로 남아 있을 수 있습니다. 위 명령어를 메인넷에서 사용하지 마십시오. 메인넷에는 열린 채널이 없어 트랜잭션이 실패합니다.

---

---

## QCB: 어디서 읽을 수 있는가 {#qcb}

QCB는 QoreChain 자체의 라이트 클라이언트로 상대 체인을 검증하며, 모든 입금에 대해 포스트 양자 증명 위원회를 필요로 합니다. 입금이 먼저 열리고, 출금 전송과 래핑된 QOR는 외부 감사 이후까지 꺼져 있습니다. 전체 설명, 경로가 열린 뒤의 사용자 흐름, 안전 기능은 [QCB: 자체 라이트 클라이언트를 사용하는 QoreChain 브리지](/developer-guide/qcb-bridge)에 있습니다. 아키텍처 배경: [브리지 아키텍처](/architecture/bridge-architecture).

## 보안 {#security-model}

브리지의 안전 한도, 지연, 서킷 브레이커는 [QCB 페이지](/developer-guide/qcb-bridge)에 설명되어 있습니다. IBC에는 거버넌스가 설정하는 별도의 자체 속도 제한이 있습니다([위](#ibc-testnet-v326) 참조).

## 브리지 상태 조회 {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

같은 데이터는 `/qorechain/bridge/v1/` 아래의 REST로도 제공됩니다([브리지 아키텍처](/architecture/bridge-architecture#rest-api-endpoints) 참조). 경로에 의존하기 전에 항상 실시간 상태를 확인하십시오. 경로는 상태가 `pending`이 아닐 때만 사용할 수 있습니다.
