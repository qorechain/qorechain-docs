---
slug: /architecture/bridge-architecture
title: 브리지 아키텍처
sidebar_label: 브리지 아키텍처
sidebar_position: 7
---

# 브리지 아키텍처

`x/bridge` 모듈은 **37개의 체인 구성(36개의 외부 체인과 IBC를 통해 연결되는 Injective)과 최대 8개의 IBC(Inter-Blockchain Communication) 카운터파티**를 통해 QoreChain을 더 넓은 블록체인 생태계에 연결하도록 설계되었습니다. 모든 브리지 작업은 포스트 양자 암호화로 보호되도록 설계되었습니다.

:::caution 어느 네트워크에서도 아직 라이브 아님
브리지 모듈은 메인넷과 테스트넷에 배포되어 있지만 **활성화된 브리지 경로는 없습니다**. 37개의 레거시 체인 구성이 모두 브리지 컨트랙트가 설정되지 않은 `pending` 상태이고, QCB 경로는 `pending` 상태로 폐쇄되어 있으며, 생성된 브리지 작업은 한 건도 없고, 메인넷에는 IBC 채널이 없습니다. 테스트넷에는 등록된 브리지 검증인과 다른 테스트 네트워크로 향하는 열린 IBC 채널이 있지만, 열린 브리지 경로는 없습니다. 아래 내용은 모두 의도된 설계를 설명합니다. 브리징될 것을 기대하고 자산을 보내지 마십시오.
:::

## 현재 상태 {#current-status}

| | 메인넷 | 테스트넷 |
|---|---|---|
| 브리지 모듈 | 활성화됨 | 활성화됨 |
| 체인 구성 | 37개, 모두 `pending` | 37개, 모두 `pending` |
| QCB 경로 (Ethereum, Base, BSC, Solana) | 모두 `pending`, 폐쇄 | 모두 `pending`, 폐쇄 |
| 등록된 브리지 검증인 | 0 | 3 |
| 브리지 작업 | 0 | 0 |
| 열린 IBC 채널 | 0 | 10 (다른 테스트 네트워크로 향함) |

(2026년 12월 11일에 v3.2.10의 메인넷과 v3.3.0의 테스트넷을 기준으로 확인했습니다. 라이브 값은 `qorechaind query bridge chains` 및 `qorechaind query bridge validators`로 읽거나, REST의 `/qorechain/bridge/v1/chains`, `/qorechain/bridge/v1/validators`, `/qorechain/bridge/v1/qcb/routes`로 읽을 수 있습니다.) 레거시 모듈 구성은 두 네트워크에서 동일합니다. `min_validators` 10, `attestation_threshold` 7, `challenge_period_secs` 86,400, `large_transfer_threshold` 100,000 QOR(`100000000000` uqor)입니다. 모듈이 사용하게 될 IBC 스택은 ibc-go v10.7(v3.2.2부터)이며, 메인넷에는 생성된 클라이언트나 채널이 없습니다.

## 연결 개요

QoreChain은 두 가지 브리지 프로토콜이 병렬로 작동하도록 설계되었습니다:

| 프로토콜 | 연결                 | 보안 모델                            | 사용 사례                               |
| -------- | -------------------- | ------------------------------------ | --------------------------------------- |
| **IBC**  | 최대 8개 채널 (메인넷에는 열린 채널 없음)  | 표준 IBC (ICS-20)                    | Cosmos SDK 호환 체인                    |
| **QCB**  | QCB 경로(모두 pending), 37개의 레거시 체인 구성 | 경로별 PQC 위원회(7-of-10 멀티시그는 이전 설계) | 비-IBC 체인 (EVM, Solana, TON 등)       |

**37개의 체인 구성**은 아래에 나열된 **36개의 외부 체인**에 IBC 유형 체인으로 구성된 **Injective**를 더한 것입니다. QoreChain 루프백 구성은 없습니다. 계획된 IBC 채널은 Cosmos SDK 호환 체인에 연결됩니다.

## IBC 채널

QoreChain은 IBC 릴레이어가 릴레이하는 다음 8개 체인에 대한 IBC 연결을 유지하도록 설계되었습니다. **메인넷에는 IBC 채널이 없습니다.** 테스트넷에는 Cosmos Hub, Osmosis, Injective, Akash, Celestia 테스트넷을 포함한 다른 테스트 네트워크로 향하는 열린 ICS-20 채널이 10개 있습니다(2026년 12월 11일 확인). 이 표는 계획된 메인넷 카운터파티를 나열합니다:

| 체인       | 설명                           |
| ---------- | ------------------------------ |
| Cosmos Hub | 기본 허브 연결                 |
| Osmosis    | DEX 유동성 라우팅              |
| Noble      | USDC 네이티브 발행             |
| Celestia   | 데이터 가용성 계층             |
| Stride     | 리퀴드 스테이킹                |
| Akash      | 탈중앙화 컴퓨팅                |
| Babylon    | BTC 리스테이킹 프로토콜        |
| Injective  | DeFi / 오더북 상호운용성       |

### IBC 릴레이어 {#ibc-relayer}

IBC 패킷과 클라이언트 업데이트는 릴레이어가 체인 사이에서 전달합니다. 릴레이어는 두 체인을 모두 감시하며 패킷, 증명, 클라이언트 업데이트를 제출하는 별도의 프로그램입니다. 릴레이어는 체인의 일부가 아니며, 이 매뉴얼은 QoreChain이 운영하는 릴레이어 서비스를 약속하지 않습니다. QoreChain은 QORel이라는 이름의 오픈 소스 릴레이어(QoreChain이 모든 트랜잭션에 요구하는 하이브리드 ML-DSA-87 서명을 추가한 Hermes의 포크)를 유지 관리하며, 버전 0.1.0이 사전 릴리스로 공개되어 있습니다. 설치와 실행 방법은 [QORel](/qorel/overview)을 참조하십시오.

* **클라이언트 업데이트, 부정 행위 모니터링, 패킷 클리어링**은 운영자가 실행하는 릴레이어의 설정이며 체인 파라미터가 아닙니다. 예를 들어 릴레이어는 라이트 클라이언트를 자동으로 갱신하고, 이중 서명(equivocation)을 감시하며, 대기 중인 패킷을 주기적으로 클리어할 수 있습니다.
* **포스트 양자 서명.** QoreChain이 네이티브 레인에서 받아들이는 트랜잭션에는, 릴레이어가 제출하는 트랜잭션을 포함해, 하이브리드 secp256k1 + ML-DSA-87 서명(FIPS 204)이 포함됩니다. [포스트 양자 보안](/architecture/post-quantum-security)을 참조하십시오. IBC 패킷 형식 자체는 표준 형식이며, 이 매뉴얼은 패킷에 다른 체인이 검증하는 추가 서명이 포함된다고 주장하지 않습니다.

## QCB (QoreChain Bridge) 프로토콜

QCB 프로토콜은 포스트 양자 암호화로 보호되는 허브 앤 스포크(hub-and-spoke) 아키텍처를 사용합니다. QoreChain은 허브 역할을 합니다.

v3.2.9부터 브리징은 **QCB 경로**(Ethereum, Base, BSC, Solana)를 중심으로 설계됩니다. 이 경로는 두 네트워크 모두에 `pending` 상태로 존재하며, 열린 경로는 없습니다. 아래에 설명된 37개의 체인 구성, 7-of-10 멀티시그, 라이트 클라이언트 흐름은 이전 설계입니다.

### 외부 체인 구성 (36)

QCB 프로토콜은 다음 36개의 외부 체인을 대상으로 하도록 설계되었습니다. IBC 유형 구성인 Injective와 합하면 **총 37개의 체인 구성**이 되며, 모두 현재 `pending` 상태입니다.

**기준 체인 (10)**

Ethereum, Solana, TON, BSC, Avalanche, Polygon, Arbitrum, Optimism, Base, Sui.

**EVM 계열 체인 (14)**

zkSync Era, Linea, Scroll, Blast, Mantle, Hyperliquid, Berachain, Sonic, Sei, Monad, Plasma, Filecoin FVM, Cronos, Kaia.

**비-EVM 체인 (5)**

Starknet, XRP Ledger, Stellar, Hedera, Algorand.

**추가 체인 (7)**

NEAR, Bitcoin, Cardano, Polkadot, Tezos, Tron, Aptos.

:::note
개수 확인: 기준 10 + EVM 계열 14 + 비-EVM 5 + 추가 7 = **36개의 외부 체인**. Injective(IBC)를 더하면 **37개의 체인 구성**이 됩니다.
:::

### 주소 형식

QCB 프로토콜은 대상 주소를 검증하기 위해 체인을 유형별로 분류합니다:

| 체인 유형    | 예시 체인                                                               | 주소 형식                                          |
| ------------ | ----------------------------------------------------------------------- | -------------------------------------------------- |
| `evm`        | Ethereum, BSC, Avalanche, Polygon, Arbitrum, Optimism, Base             | `0x` + 40개 16진수 문자                            |
| `solana`     | Solana                                                                  | Base58, 32-44 문자                                 |
| `ton`        | TON                                                                     | `EQ` + base64 인코딩                               |
| `sui_move`   | Sui                                                                     | `0x` + 64개 16진수 문자                            |
| `aptos_move` | Aptos                                                                   | `0x` + 64개 16진수 문자                            |
| `bitcoin`    | Bitcoin                                                                 | Bech32 (`bc1`), P2SH (`3...`), 또는 레거시 (`1...`) |
| `near`       | NEAR Protocol                                                           | `.near` 접미사 또는 암시적                         |
| `cardano`    | Cardano                                                                 | `addr1` (결제) 또는 `stake1` (스테이킹)            |
| `polkadot`   | Polkadot                                                                | SS58 인코딩                                         |
| `tezos`      | Tezos                                                                   | `tz1`/`tz2`/`tz3` (암시적) 또는 `KT1` (생성됨)     |
| `tron`       | TRON                                                                    | `T` + base58, 34 문자                              |

## 라이트 클라이언트

외부 체인 이벤트를 신뢰 없이 검증하기 위해, 브리지는 각 소스 체인의 합의 및 증명 시스템에 맞춘 온체인 라이트 클라이언트를 실행하도록 설계되었습니다. 이러한 라이트 클라이언트를 통해 QoreChain은 검증인 증명에만 의존하지 않고 입금과 출금을 검증할 수 있습니다.

| 라이트 클라이언트       | 소스 체인           | 검증 프리미티브                                                     |
| ----------------------- | ------------------- | ------------------------------------------------------------------- |
| **Ethereum 라이트 클라이언트** | Ethereum / EVM L1 | BLS12-381 서명 검증, SSZ 직렬화, MPT 상태 증명 |
| **Bitcoin SPV**         | Bitcoin             | 블록 헤더에 대한 간소화된 결제 검증(Simplified Payment Verification) |
| **Starknet STARK**      | Starknet            | Starknet 상태 전이의 STARK 증명 검증              |
| **Sui BLS**             | Sui                 | Sui 체크포인트의 BLS 집계 서명 검증             |
| **Wormhole / Solana VAA** | Solana (Wormhole 경유) | 검증된 액션 승인(VAA) 가디언 서명 검증     |

## 입금 흐름 (외부에서 QoreChain으로)

아래 시퀀스는 이전 설계의 QCB 입금을 보여줍니다: 자산이 외부 체인에서 잠기고, QoreChain 검증인이 PQC 서명된 증명(7-of-10 Dilithium-5)을 제출하며, 래핑된 토큰이 발행됩니다. Cosmos SDK 호환 체인은 대신 병렬 IBC 경로(최대 8개 채널, IBC 릴레이어가 전달)를 사용합니다. 두 경로 모두 활성화되어 있지 않으며, 입금이 이루어진 적은 한 번도 없습니다.

```mermaid
sequenceDiagram
    participant U as User
    participant X as External Chain
    participant V as QoreChain Validators
    participant Q as QoreChain
    U->>X: 1. Lock assets on bridge contract
    X->>V: 2. Observe lock event
    V->>Q: 3. Submit attestations (7/10 PQC sigs)
    Note over V,Q: Light client verifies source proofs where available
    Q->>Q: 4. Mint wrapped tokens
    Note over Q: If > 100K QOR: 24h challenge period before execution
    Note over X,Q: IBC path (planned, up to 8 channels) runs in parallel for Cosmos SDK chains
```

```
External Chain          QoreChain Validators           QoreChain
     |                         |                          |
     | 1. Lock assets on       |                          |
     |    bridge contract      |                          |
     |------------------------>|                          |
     |                         | 2. Observe & attest      |
     |                         |    (7/10 PQC sigs)       |
     |                         |------------------------->|
     |                         |                          | 3. Mint wrapped
     |                         |                          |    tokens
     |                         |                          |
     |                         |    [If > 100K QOR]       |
     |                         |    24h challenge period   |
     |                         |    before execution       |
```

1. **잠금(Lock)** — 사용자가 외부 체인의 브리지 컨트랙트에 자산을 잠급니다.
2. **증명(Attest)** — 브리지 검증인이 잠금 트랜잭션을 관찰하고 Dilithium-5 서명된 증명을 제출합니다. 최소 **10개 중 7개**의 검증인 증명이 필요합니다. 소스 체인에 라이트 클라이언트가 있는 경우, 잠금 이벤트는 추가로 해당 체인 자체의 증명에 대해 검증됩니다.
3. **발행(Mint)** — 증명 임계값이 충족되면 QoreChain에서 래핑된 토큰이 발행됩니다.
4. **챌린지 기간(Challenge period)** — 100,000 QOR 상당을 초과하는 전송의 경우, 실행 전에 **24시간 챌린지 기간**이 적용됩니다. 이 기간 동안 검증인은 의심스러운 활동에 플래그를 지정할 수 있습니다.

## 출금 흐름 (QoreChain에서 외부로)

```
QoreChain               QoreChain Validators           External Chain
     |                         |                          |
     | 1. Burn wrapped tokens  |                          |
     |------------------------>|                          |
     |                         | 2. Attest burn           |
     |                         |    (7/10 PQC sigs)       |
     |                         |------------------------->|
     |                         |                          | 3. Unlock original
     |                         |                          |    assets
```

1. **소각(Burn)** — 사용자가 QoreChain에서 래핑된 토큰을 소각합니다.
2. **증명(Attest)** — 검증인이 Dilithium-5 서명으로 소각 이벤트를 증명합니다(7/10 임계값).
3. **잠금 해제(Unlock)** — 임계값에 도달하면 외부 체인에서 원본 자산이 잠금 해제됩니다.

QCB 경로에서는 각 출금 수수료의 20%가 소각됩니다(`fee_burn_bps`). 어느 네트워크에서도 브리지 수수료가 부과된 적은 없습니다.

### L2 → L1 출금 (롤업)

롤업 출금은 브리지를 사용하지 않습니다. 확정된 배치의 출금 루트에 대해 `execute-withdrawal`로 `x/rdk` 모듈이 지급합니다 — [ZK / STARK 및 출금](/rollups/zk-stark-withdrawals)을 참조하십시오.

## 보안 아키텍처

### PQC 멀티시그

이전 설계에서 모든 QCB 브리지 작업에는 등록된 브리지 검증인으로부터의 Dilithium-5 포스트 양자 서명에 대한 **7-of-10 임계값**이 필요합니다. 각 브리지 검증인은 다음으로 등록합니다:

* QoreChain 검증인 주소
* Dilithium-5 공개 키 (2,592바이트)
* 지원되는 체인 목록
* 평판 점수 (`x/reputation`에 의해 유지됨)

v3.2.2부터 모듈은 모든 경로에서 0 금액과 자체 구성을 일관되게 검증합니다. **v3.2.4부터(메인넷은 2026년 10월 23일부터, 테스트넷은 2026년 10월 19일부터):** 브리지 검증인을 등록할 때 Dilithium-5 키의 소유 증명도 필요하며(PQC 키 등록과 동일한 `proof_of_possession` 형식, [포스트 양자 보안](/architecture/post-quantum-security#proof-of-possession) 참조), 다른 브리지 검증인이 이미 사용 중인 키는 거부됩니다. 이전 릴리스에는 이러한 검사가 없으며, 2026년 12월 11일 기준 메인넷에는 등록된 브리지 검증인이 없었습니다(테스트넷에는 3명이 있습니다).

### 서킷 브레이커

각 연결된 체인은 독립적인 서킷 브레이커 보호 기능을 갖습니다:

| 보호 기능                 | 설명                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------ |
| **단일 전송 한도**        | 체인별 개별 브리지 작업의 최대 금액                                                   |
| **일일 합계 한도**        | 24시간 기간당 체인별 총 거래량 상한                                                   |
| **수동 일시 중지**        | 거버넌스 또는 검증인이 트리거하는 체인별 긴급 중단                                     |
| **이상 탐지**             | 짧은 기간 내 작업이 50건을 초과하거나 거래량이 일일 한도의 5배를 초과하면 자동 일시 중지 |

서킷 브레이커 상태는 체인별로 추적되며 다음을 포함합니다: 최대 단일 전송, 일일 한도, 현재 일일 사용량, 마지막 재설정 높이, 사유가 포함된 일시 중지 상태.

### 챌린지 기간

대규모 전송(100,000 QOR 상당 초과, `large_transfer_threshold`를 통해 구성 가능)의 경우:

* 증명 임계값이 충족된 후 **24시간 챌린지 기간**(86,400초)이 적용됩니다.
* 이 기간 동안 검증인이 해당 작업에 플래그를 지정할 수 있도록 설계되었습니다.
* 챌린지가 없으면 기간 만료 후 작업이 자동으로 실행됩니다.
* 챌린지가 제기된 작업은 거버넌스 검토를 위해 동결됩니다.

### AI 경로 최적화

브리지 모듈은 경로 최적화를 위해 AI 서브시스템과 통합됩니다(REST로는 노출되지 않음). 여러 경로를 통과할 수 있는 전송(예: 중개자를 통한 체인 A에서 체인 B로)의 경우, 경로 최적화기는 다음을 평가합니다:

* 경로별 예상 수수료
* 예상 완료 시간
* 경로별 보안 점수
* 추정의 신뢰 수준

## 브리지 관리

### 체인 활성화

v3.2.9부터 레거시 체인 구성은 활성화할 수 없으며, 그 구성과 검증기 신뢰 루트의 변경은 거버넌스를 통해서만 가능합니다. 브리징은 `pending` 상태인 QCB 경로를 중심으로 설계되며, 열린 경로는 없습니다. (v3.1.78부터 v3.2.9 전까지는 `bridge_admin` 키 또는 `qcb_bridge` 라이선스 보유자가 체인 구성을 업데이트하고 검증기를 직접 설정할 수 있었습니다.) 체인 버전 **v3.2.0**부터 브리지 모듈은 자체 모듈 계정을 갖습니다.

`qcb_bridge` 같은 라이선스는 라이선스 권한 계정이 부여합니다. v3.2.3(메인넷)부터 거버넌스는 `MsgUpdateAuthority` 제안으로 이 계정을 교체할 수 있습니다. 해당 모듈은 [체인 라이선싱](/architecture/chain-licensing)에 설명되어 있습니다.

### 연결된 네트워크 검증

체인 버전 **v3.1.79**부터, 일치하는 `validator_<chain>`(또는 `qcb_bridge`) 라이선스를 보유한 검증인은 동일한 노드에서 외부 네트워크의 클라이언트를 실행할 수 있으며, 라이선스가 활성화되면 QoreChain의 오케스트레이션 하에 자동으로 프로비저닝됩니다. 드라이버는 37개의 모든 브리지 네트워크에 대해 제공되며, 참여 모델별로 분류됩니다(무허가 검증인, 상한/선출/승인, L2 풀 노드, 비스테이킹/신뢰 목록). 외부 네트워크의 스테이크 및 서명 키는 네트워크별로 운영자가 제공합니다. 운영자 단계는 [검증인 실행하기](/developer-guide/running-a-validator#connected-networks)를 참조하십시오. 열려 있는 브리지 경로가 없으므로, 현재 브리지를 통해 검증되고 있는 연결된 네트워크는 없습니다.

## REST API 엔드포인트 {#rest-api-endpoints}

브리지 상태는 `/qorechain/bridge/v1/...` 접두사 하에 grpc-gateway를 통해 **REST에서 읽기 전용으로** 쿼리할 수 있습니다. 이는 익스플로러 및 라이트 노드 텔레메트리를 위해 HTTP를 통해 실제 온체인 JSON을 제공합니다. 전체 목록은 [REST / gRPC 엔드포인트](/api-reference/rest-grpc-endpoints#bridge-module)를 참조하십시오.

| 메서드 | 엔드포인트                                | 설명                                                                                                                |
| ------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| GET    | `/qorechain/bridge/v1/config`             | 브리지 모듈 구성 (`min_validators`, `attestation_threshold`, `challenge_period_secs`, `large_transfer_threshold`, `enabled`) |
| GET    | `/qorechain/bridge/v1/chains`             | 모든 체인 구성 및 상태                                                                                              |
| GET    | `/qorechain/bridge/v1/chains/{chain_id}`  | 특정 체인 구성                                                                                                      |
| GET    | `/qorechain/bridge/v1/validators`         | 등록된 브리지 검증인                                                                                                |
| GET    | `/qorechain/bridge/v1/validators/{address}` | 특정 브리지 검증인                                                                                                |
| GET    | `/qorechain/bridge/v1/operations`         | 브리지 작업                                                                                                         |
| GET    | `/qorechain/bridge/v1/operations/{id}`    | 특정 브리지 작업                                                                                                    |

잠긴 금액, 서킷 브레이커 상태, 경로 추정치에는 현재 쿼리 경로가 없습니다.

## 브리지 이벤트

브리지 모듈은 다음 온체인 이벤트를 발생시킵니다:

| 이벤트 유형                   | 설명                                            |
| ----------------------------- | ----------------------------------------------- |
| `bridge_deposit`              | 새 입금 작업 생성됨                             |
| `bridge_withdraw`             | 새 출금 작업 생성됨                             |
| `bridge_attestation`          | 검증인 증명 제출됨                              |
| `bridge_operation_executed`   | 작업 확정 및 실행됨                             |
| `bridge_circuit_breaker_trip` | 서킷 브레이커 활성화 또는 비활성화됨           |
| `bridge_validator_registered` | 새 브리지 검증인 등록됨                         |
| `bridge_pqc_verification`     | PQC 서명 검증 결과 (IBC 패킷)                   |

## 관련 항목

* [자산 브리징](/user-guide/bridging-assets) — 단계별로 체인 간 자산 이동.
* [Babylon을 통한 BTC 리스테이킹](/architecture/btc-restaking-babylon) — Bitcoin 기반 보안.
* [포스트 양자 보안](/architecture/post-quantum-security): 네이티브 레인에서 요구되는 포스트 양자 서명.
