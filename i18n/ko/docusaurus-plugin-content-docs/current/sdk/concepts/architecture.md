---
slug: /sdk/concepts/architecture
title: 아키텍처 및 개념
sidebar_label: 아키텍처
sidebar_position: 1
---

# 아키텍처 및 개념

QoreChain은 세 개의 스마트 컨트랙트 가상 머신을 나란히 실행하며, 공유 계정과
공유 토큰을 갖춘 단일 Layer 1 체인입니다.

## 트리플 VM 모델

| VM | 컨트랙트 | SDK의 클라이언트 표면 |
| --- | --- | --- |
| **QoreChain Native** | Rust/Wasm 컨트랙트 (CosmWasm 런타임) | `@qorechain/sdk`의 `client.cosmwasm()` 및 `queryContractSmart` / `execute` 헬퍼 |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm` (viem 어댑터) |
| **SVM** | Solana 프로그램 | `@qorechain/svm` (`@solana/web3.js` 어댑터) |

네이티브(Cosmos) 레이어는 뱅크 전송, 스테이킹, 거버넌스, 그리고 런타임 간
메시지를 라우팅하는 `x/crossvm` 모듈을 처리합니다.

## 읽기 표면

SDK는 여러 엔드포인트를 통해 노드와 통신합니다:

- **Cosmos REST (LCD)** — 뱅크 잔액, 계정 정보, 모듈 쿼리.
- **합의 RPC** — 네이티브 트랜잭션 서명/브로드캐스트 및 QoreChain Native 읽기 클라이언트에
  사용.
- **EVM JSON-RPC** — 공개 엔드포인트의 표준 `eth_*`, `net_*`, `web3_*`, `txpool_*`
  호출. QoreChain `qor_*` 네임스페이스는 공개 메인넷 엔드포인트에서 제공되지 않으며, 테스트넷은 v3.2.9부터 네임스페이스 전체를 제공합니다(그 전에는 `qor_getKEMKey`만 제공했으며, 아래 참조).
  EVM 프리컴파일 `pqcVerify`(`0x0A01`)와 `pqcKeyStatus`(`0x0A02`)는 테스트넷에서만
  활성화되어 있으며, 메인넷에서는 어느 것도 활성화되어 있지 않습니다(활성화에는
  거버넌스 결정이 필요하며 날짜는 정해지지 않았습니다).
  [EVM 프리컴파일](/developer-guide/evm-precompiles#network-status)을 참조하세요.
- **SVM JSON-RPC**: SVM 런타임을 위한 Solana 호환 RPC. 공개 엔드포인트에서 읽기가
  동작합니다. SVM 레인은 메인넷에서 닫혀 있고 테스트넷에서는 열려 있습니다(
  [테스트넷의 SVM](/developer-guide/svm-testnet-v329) 참조).

이를 활성화한 노드에서는 `qor_*` JSON-RPC 네임스페이스가 토크노믹스, PQC 키 상태,
하이브리드 서명 모드, 크로스 VM 메시지, 네트워크 통계 같은 QoreChain 고유 읽기를
노출합니다. TypeScript에서는 이들이 `client.qor`(`QorClient`)의 타입이 지정된
메서드이며, 동일한 표면이 Python, Go, Rust SDK에도 존재합니다. 공개 엔드포인트에서는
대신 REST 경로를 사용하세요(예: PQC 키 상태는 `GET /qorechain/pqc/v1/account/{address}`,
소각 통계는 `GET /qorechain/burn/v1/stats`).

> **공개 엔드포인트에서는 테스트넷 전용:** 2026년 11월 29일에 공개 테스트넷 EVM 엔드포인트는 `qor_` 네임스페이스를 제공했고, 공개 메인넷 EVM 엔드포인트는 `-32601`(메서드를 찾을 수 없음)을 반환했습니다. [`qor_` 네임스페이스](/api-reference/json-rpc-qor_-namespace)를 참조하세요.

## 토큰 및 디노미네이션

- 표시 토큰: **QOR**.
- 기본 디노미네이션: **uqor**, QOR당 **10^6** 기본 단위.

항상 기본 단위로 금액 계산을 하세요. SDK는 정확한 변환을 제공하므로 부동
소수점으로 정밀도를 잃지 않습니다:

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> 참고: EVM 런타임은 QOR를 18 소수 자릿수로 표현하며(EVM 관례), 이는 Cosmos
> `uqor`의 10^6 기본과는 다릅니다. `@qorechain/evm` 클라이언트는 표시에 기본적으로
> 18 소수 자릿수를 사용합니다. 대상 네트워크에 대한 값을 확인하세요.

## 주소

동일한 키 자료는 세 가지 주소 형식으로 표현될 수 있습니다:

- **native** — `qor` 접두사를 가진 bech32(`qor1…`), 검증자는 `qorvaloper`를
  사용.
- **EVM** — `0x…`, EIP-55 체크섬.
- **SVM** — ed25519 공개 키의 base58.

파생 경로는 [계정 및 PQC 서명](/sdk/concepts/accounts-pqc)을 참조하세요.

## 크로스 VM

QoreChain의 `x/crossvm` 모듈은 한 VM의 호출자가 다른 VM의 코드를 실행할 수 있게
하며, 일부 방향만, 그리고 테스트넷에서만 가능합니다.
[누가 무엇을 호출할 수 있는가](/developer-guide/cross-vm-interoperability#who-can-call-what)를 참조하세요.
EVM에서 시작하는 호출은 **크로스 VM 브리지 프리컴파일**(`@qorechain/evm`; 테스트넷에서는
허용 목록과 함께 활성화, 메인넷에서는 비활성화)을 통해 온체인에서 실행되며, SDK는 메시지 상태를
추적하기 위한 타입이 지정된 REST 읽기 헬퍼(`getCrossVmMessage`, `getPendingCrossVmMessages`,
`getCrossVmParams`)와 `client.qor.getCrossVmMessage(...)`를 제공합니다.
공개 메인넷 EVM 엔드포인트는 `client.qor` 뒤의 `qor_` 호출을 제공하지 않습니다.
`connectQueryClients(rpc).crossvm`은 합의 RPC를 통해 메시지를 읽습니다. [크로스 VM 가이드](/sdk/guides/cross-vm)를 참조하세요.
