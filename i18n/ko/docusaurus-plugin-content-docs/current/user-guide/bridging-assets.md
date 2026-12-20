---
slug: /user-guide/bridging-assets
title: 자산 브리징
sidebar_label: 자산 브리징
sidebar_position: 5
---

# 자산 브리징

이 가이드에서는 QoreChain과 다른 블록체인 네트워크 간의 자산 이동이 어떻게 동작하도록 설계되었는지 설명합니다. QoreChain의 상호운용성 계층은 **37개의 체인 구성**(외부 체인 36개와 IBC로 연결되는 Injective)과 Cosmos 생태계 체인을 위한 최대 **8개의 IBC 카운터파티**를 중심으로 구축되어 있습니다.

:::caution 어느 네트워크에서도 라이브 상태가 아닙니다
브리지 모듈은 메인넷과 테스트넷에 배포되어 있지만, **활성화된 브리지 경로는 없습니다**. 37개의 체인 구성이 모두 브리지 컨트랙트가 설정되지 않은 `pending` 상태이고, 생성된 브리지 작업이 한 번도 없습니다. 메인넷에는 브리지 검증자도 IBC 채널도 없습니다. 테스트넷에는 테스트용으로 등록된 브리지 검증자 3명과 공개 테스트 네트워크로 향하는 열린 ICS-20 채널 10개가 있습니다([IBC](#ibc-test-channel) 참조). 아래 내용은 모두 의도된 설계를 설명합니다. 자산이 브리징되기를 기대하고 전송하지 마십시오. 현재 상태 표는 [브리지 아키텍처](/architecture/bridge-architecture)를 참고하십시오.
:::

:::note
아래 명령어는 **`qorechain-diana`** 테스트넷(EVM 체인 ID **9800**, 체인 버전 **v3.3.0**, 2026년 12월 8일부터이며 그 전에는 11월 24일부터 v3.2.10)을 사용합니다. 메인넷(**`qorechain-vladi`**, EVM 체인 ID **9801**)은 체인 버전 **v3.2.10**으로 가동 중입니다(2026년 12월 9일부터, 높이 4,653,500, 거버넌스 제안 21. v3.2.9는 11월 26일부터, v3.2.8은 11월 18일부터). 경로가 활성화되면 **메인넷 연결** 페이지의 메인넷 체인 ID와 엔드포인트로 대체하십시오. 2026년 12월 11일에 확인한 상태: 두 네트워크 모두에서 37개의 체인 구성이 모두 `pending`입니다.
:::

---

## v3.3.0의 상태 {#status-v330}

QCB 브리지는 v3.3.0에 내장되어 있으며, 거버넌스를 통해 단계적으로 메인넷에서 열립니다. 이더리움, Base, BNB Chain, Solana에 대해 QoreChain 자체의 라이트 클라이언트를 사용하며, 포스트 양자 증명 위원회를 필요로 합니다. 메인넷에서는 업그레이드 시점에 닫혀 있으며, 입금이 먼저 열리고 출금 전송과 wQOR는 외부 감사 이후까지 꺼져 있습니다. 2026년 12월 20일에 확인한 테스트넷에서는 소프트웨어가 라이브이고, 테스트용 브리지 밸리데이터 세 개가 등록되어 있으며, 네 경로 모두 여전히 `pending`이고 입금은 닫혀 있습니다. 동작 방식은 [QCB: 자체 라이트 클라이언트를 사용하는 QoreChain 브리지](/developer-guide/qcb-bridge)를 읽어 보세요. 이 페이지 아래쪽의 일부 수치와 단계는 이전 설계에서 온 것이며 해당 페이지로 대체되는 중입니다.

---

## 연결 개요

QoreChain은 두 가지 브리징 프로토콜을 제공하도록 설계되었습니다.

| 프로토콜                                  | 연결 수                          | 사용 사례                                                                  |
| ---------------------------------------- | ------------------------------- | ------------------------------------------------------------------------ |
| **IBC**(Inter-Blockchain Communication)  | 최대 8개 채널 (메인넷에는 없음)      | IBC 지원 체인과의 네이티브 상호운용성                                         |
| **QCB**(QoreChain Bridge)                | 37개 구성 (모두 pending)          | PQC 기반 검증(attestation)을 통한 비-IBC 네트워크와의 크로스체인 전송              |

모든 체인 구성의 전체 목록은 **브리지 아키텍처** 페이지에 있습니다. 이 가이드는 브리지 전송이 어떻게 동작하도록 설계되었는지에 초점을 맞춥니다.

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

| | 메인넷 `qorechain-vladi` (현재 v3.2.10) | 테스트넷 `qorechain-diana` (현재 v3.3.0) |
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

## QCB 브리지 엔드포인트

QoreChain Bridge는 다양한 생태계 유형에 걸친 외부 체인과 연결되도록 설계되었습니다. 계획된 연결의 대표적인 목록은 다음과 같습니다(현재는 모두 `pending` 상태입니다).

| 체인      | 체인 유형 |
| --------- | ---------- |
| Ethereum  | EVM        |
| BSC       | EVM        |
| Solana    | Solana     |
| Avalanche | EVM        |
| Polygon   | EVM        |
| Arbitrum  | EVM        |
| TON       | TON        |
| Sui       | Sui Move   |
| Optimism  | EVM        |
| Base      | EVM        |
| Aptos     | Aptos      |
| Bitcoin   | Bitcoin    |
| NEAR      | NEAR       |
| Cardano   | Cardano    |
| Polkadot  | Polkadot   |
| Tezos     | Tezos      |
| Tron      | Tron       |

자산 목록은 게시되지 않습니다. 체인 구성에는 아직 자산 레지스트리가 없습니다. 체인 구성의 전체 목록은 **브리지 아키텍처** 페이지를 참고하십시오.

---

## 입금 흐름 (외부 체인에서 QoreChain으로)

외부 체인에서 QoreChain으로 입금하도록 설계된 순서는 다음과 같습니다.

1. **잠금(Lock)** — 외부 체인에서 QCB 브리지 컨트랙트 또는 주소로 토큰을 전송하여 잠급니다.
2. **검증(Attestation)** — 브리지 검증자들이 잠금 트랜잭션을 관찰하고 PQC 서명된 검증(attestation)을 생성합니다.
3. **임계값(Threshold)** — 검증자 검증(attestation)이 **10개 중 7개** 모이면 브리지가 입금을 완료합니다.
4. **발행(Mint)** — 동일한 가치의 래핑된 토큰이 QoreChain에서 발행되어 사용자의 `qor1...` 주소로 지급됩니다.

사용자가 직접 실행하는 "입금 시작" 명령어는 없습니다. 외부 체인에서 잠금을 수행하면 브리지 검증자들의 검증(attestation)이 사용자의 계정에 입금을 반영합니다. (체인의 `qorechaind tx bridge deposit` 명령어는 이미 검증된 입금을 반영하며 브리지 검증자의 서명이 필요합니다. 사용자가 입금을 시작하는 방법이 아닙니다.)

---

## 출금 흐름 (QoreChain에서 외부 체인으로)

QoreChain에서 외부 체인으로 출금하도록 설계된 순서는 다음과 같습니다.

1. **소각(Burn)** — QoreChain에서 래핑된 토큰을 소각합니다.
2. **검증(Attestation)** — 브리지 검증자들이 소각을 관찰하고 PQC 서명된 검증(attestation)을 생성합니다.
3. **임계값(Threshold)** — 검증(attestation)이 **10개 중 7개** 모이면 출금이 완료됩니다.
4. **잠금 해제(Unlock)** — 원본 토큰이 외부 체인에서 지정된 대상 주소로 지급됩니다.

**CLI 명령어** (현재는 차단됨: 활성화된 체인이 없으므로 트랜잭션이 거부됩니다):

```bash
# 1. Build the unsigned transaction
qorechaind tx bridge withdraw [destination-chain] [destination-address] [asset] [amount] \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 300000 --fees 30000uqor \
  --generate-only > withdraw.json

# 2. Attach the post-quantum co-signature and broadcast
qorechaind tx pqc cosign withdraw.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

모든 네이티브 레인 트랜잭션에는 하이브리드 포스트 양자 공동 서명과 가스 단위당 최소 0.1 uqor의 수수료가 필요합니다. [첫 트랜잭션](/getting-started/first-transaction)을 참고하십시오.

---

## 보안 모델 {#security-model}

QoreChain Bridge는 여러 방어 계층으로 보호되도록 설계되었습니다.

| 메커니즘                     | 설명                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **7-of-10 PQC 다중서명**     | 모든 브리지 작업은 10명의 브리지 검증자 중 최소 7명의 검증(attestation)을 필요로 하며, 각 검증자는 포스트 양자 암호(post-quantum cryptographic) 서명을 사용합니다.               |
| **24시간 챌린지 기간**       | 대규모 전송 임계값(100,000 QOR)을 초과하는 전송은 24시간의 챌린지 창(window)에 진입하며, 이 기간 동안 검증자나 감시자가 사기성 트랜잭션을 신고할 수 있습니다. |
| **서킷 브레이커**            | QCB 브리지를 위해 설계됨: 비정상적인 거래량이나 의심스러운 패턴이 감지되면 자동 제한 장치가 브리지 작업을 중단시키고, 작업은 수동 검토 후 재개됩니다. 이는 IBC가 아니라 QCB 브리지에 적용되며, IBC 속도 제한은 두 네트워크 모두에 있으며 거버넌스가 설정합니다. 메인넷에는 제한도 채널도 없고, 테스트넷은 각 채널에서 QOR를 24시간당 공급량의 1%로 제한합니다. |

---

## 브리지 상태 조회

브리지의 상태를 확인합니다.

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
qorechaind query bridge validators
qorechaind query bridge operations
qorechaind query bridge operation [id]
```

동일한 데이터는 `/qorechain/bridge/v1/` 아래의 REST로도 제공됩니다([브리지 아키텍처](/architecture/bridge-architecture#rest-api-endpoints) 참고).

---

## 팁

* 대상 주소 형식이 목표 체인과 일치하는지 항상 확인하십시오(예: EVM 체인은 `0x...`, Solana는 base58).
* 대규모 전송(100,000 QOR 초과)은 24시간 챌린지 기간을 자동으로 유발하도록 설계되어 있습니다.
* 브리지 수수료는 `bridge_fee` 소각 채널을 통해 소각됩니다 ([토큰 작업](/user-guide/token-operations) 참고).
