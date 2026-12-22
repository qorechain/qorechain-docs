---
slug: /user-guide/deploying-rollups
title: 롤업 배포
sidebar_label: 롤업 배포
sidebar_position: 6
---

# 롤업 배포

이 가이드는 Rollup Development Kit(RDK)를 사용하여 QoreChain에서 정산되는 애플리케이션별 롤업을 출시하는 방법을 간략히 안내합니다. 단계별 명령어는 **[롤업 배포하기](/rollups/deploying-a-rollup)**에 있으며, 이 페이지에서는 시작하기 전에 필요한 사항을 다룹니다.

:::caution 초기 단계 기능
메인넷에는 아직 생성된 롤업이 없습니다. 테스트넷에는 확정된 배치를 가진 SNARK 롤업을 포함해 롤업이 있습니다(2026년 12월 11일 확인). 메인넷(**`qorechain-vladi`**, EVM 체인 ID **9801**)은 2026년 12월 22일부터 체인 버전 **v3.3.0**을 실행하며(v3.2.10은 12월 9일부터, v3.2.9는 11월 26일부터, v3.2.8은 11월 18일부터, v3.2.7은 11월 12일부터, v3.2.6은 11월 4일부터, v3.2.5는 10월 29일부터), 이는 [체인 v3.2.5 동작](/rollups/overview#v325)의 정산 규칙(어떤 계정이든 챌린지를 해결할 수 있고, 배치는 순서대로 확정됨)과 [v3.2.8 변경 사항](/rollups/rdk-v328)을 담고 있습니다. 테스트넷(**`qorechain-diana`**, EVM 체인 ID **9800**)은 11월 24일부터의 v3.2.10에 이어 2026년 12월 8일부터 v3.3.0을 실행해 왔고, 기본 챌린지 윈도우는 7일이 아니라 1시간입니다. 먼저 테스트넷에서 검증하세요. 챌린지 윈도우 동작은 [롤업 개발 키트](/architecture/rollup-development-kit#optimistic-settlement)에 설명되어 있습니다.
:::

---

## 여기서 말하는 롤업이란 {#what-a-rollup-is-here}

QoreChain 롤업은 **오프체인에서 실행**되고 **정산**에는 QoreChain을 사용하는 애플리케이션별 체인입니다. 롤업을 온체인에 등록하고, 상태 루트 배치를 게시하며, (선택적으로) 데이터 블롭과 출금 커밋먼트를 게시합니다. 온체인 기록에는 프로필, 정산 모드, 시퀀서 모드, 데이터 가용성 백엔드, 가스 모델, VM 레이블이 담기며, 호스트 체인은 롤업의 트랜잭션을 실행하지 않습니다.

---

## 프리셋 프로필 {#preset-profiles}

RDK는 다섯 가지 프리셋 프로필을 제공하며, 각각 일반적인 애플리케이션 카테고리에 맞게 조정되어 있습니다:

| 프로필         | 정산 (증명)         | 시퀀서   | DA              | 가스 모델     | VM       | 의도된 사용 사례 |
| -------------- | ------------------- | --------- | --------------- | ------------ | -------- | ----------------- |
| **defi**       | zk (SNARK)          | dedicated | native          | EIP-1559     | EVM      | DeFi/AMM 애플리케이션(대출, DEX, 파생상품) |
| **gaming**     | based               | based     | native          | flat         | custom   | 고처리량 게임 상태 및 실시간 경험 |
| **nft**        | optimistic (fraud)  | based | native (Celestia DA 예정) | standard | QoreChain Native | NFT 발행 및 마켓플레이스 워크로드 |
| **enterprise** | based               | based     | native          | subsidized   | EVM      | 후원 수수료를 갖춘 권한형 및 컨소시엄 배포 |
| **custom**     | 기본값: optimistic (fraud) | based | native | standard | EVM | 시작 기본값; 메시지가 허용하는 항목을 조정하세요 |

새 `nft` 및 `custom` 롤업에는 `--execution-vm qledger-v1 --sequencing based`가 필요합니다(v3.2.8부터). 자세한 내용과 성숙도 관련 참고 사항(예: 메인넷에는 ZK 롤업이 없으므로 `defi` 롤업도 없으며, ZK 정산은 프로덕션 준비가 되어 있지 않습니다)은 [프리셋 프로필](/rollups/preset-profiles)을 참조하세요.

---

## 요구 사항 {#requirements}

| 요구 사항 | 세부 정보 |
| ----------- | ------- |
| **롤업 스테이크** | 최소 10,000 QOR(`min_stake_for_rollup`, 10,000,000,000 uqor). 현재 값은 다음으로 조회하세요: `qorechaind query rdk config` |
| **생성 소각** | 제공한 스테이크의 1 %가 생성 시 소각되며, 나머지는 롤업별 장부에 에스크로됩니다. 롤업을 중지하면 그 장부에 남은 금액이 반환됩니다(그 장부에서 지급된 출금과 사기 증명 보상은 환불액을 줄입니다) |
| **롤업 id** | 3~64자: 소문자, 숫자, `.`, `_`, `-`이며, 문자 또는 숫자로 시작해야 합니다. 이 규칙을 어기는 id는 수수료를 낸 뒤에 거부되므로 먼저 확인하세요(TypeScript RDK 0.6.0은 브로드캐스트하기 전에 이를 확인합니다) |
| **레이어 등록 스테이크** | 롤업을 생성하면 멀티레이어 모듈에 레이어도 함께 등록되며, 이때 생성자에게서 1,000 QOR가 추가로 잠깁니다(롤업을 중지하면 반환됨). 이 잔액이 없으면 레이어가 생성되지 않고 롤업을 앵커링할 수 없습니다 |
| **계정** | 포스트 양자 키가 등록된 자금이 충전된 계정(모든 네이티브 레인 트랜잭션은 하이브리드 서명됩니다) |

---

## 팁 {#tips}

* 프리셋 프로필로 시작하세요. 프리셋은 정산 모드, 시퀀서, 데이터 가용성 백엔드, VM을 설정하며, `create-rollup`은 id, 프로필, 스테이크, 그리고 선택적 플래그 `--vm`, `--sequencing`, `--execution-vm`, `--privacy`, `--verification-key-file`을 받습니다.
* 1 % 생성 소각은 제공한 스테이크에 적용됩니다.
* 생성자의 포스트 양자 서명을 함께 보내지 않으면 배치는 앵커 없이 정산됩니다(`tx rdk submit-batch`의 `--anchor-signature`, v3.2.2부터 사용 가능). [상태 앵커링](/architecture/rollup-development-kit#state-anchoring)을 참조하세요.
* L1으로의 출금(`tx rdk execute-withdrawal`)은 롤업의 에스크로 장부에서 지급되며 v3.2.3부터 메인넷에서 동작합니다. 출금 루트가 있는 확정된 배치가 필요하고 `uqor`만 사용합니다. `qledger-v1` 롤업에서는 사용자가 `MsgDepositToRollup`으로 입금하며, 출금은 생성자의 에스크로가 아니라 그 입금 풀에서 지급됩니다.
* 누가 배치를 제출하는지는 롤업에 따라 다릅니다. `qledger-v1` 롤업에서는 제출자 본드(1,000 QOR)를 보유한 모든 계정이 제출할 수 있습니다([Based 시퀀싱](/rollups/rdk-v328#based-sequencing) 참조). 시퀀서만 제출하는데 설정된 시퀀서가 없으면 그것은 생성자이므로 생성자 키를 안전하게 보관하세요. based 롤업은 거버넌스만 일시정지, 재개, 중지할 수 있으며, 다른 롤업에서는 생성자가 이를 수행합니다.
* RDK는 다섯 개 언어로 게시되어 있습니다(npm, PyPI, crates.io, Go 모듈 프록시에서 버전 0.10.0, Maven Central에서 0.9.1이며 Maven Central의 Java는 1월 초부터 제공, 2026년 12월 22일 확인). 0.8.0부터 다섯 클라이언트 모두 포스트 퀀텀 키페어를 주면 하이브리드 트랜잭션에 서명하며, `qorollup` CLI는 0.7.1부터 그렇게 합니다. 이전 버전은 클래식 전용으로 서명하며 두 네트워크 모두 이를 거부합니다. Java는 Java 21이 필요합니다. [RDK 변경 사항과 한계](/rollups/deploying-a-rollup#rdk-050-limits)를 참조하세요.
* `suggest-profile` 도우미는 현재 공개 엔드포인트에서 고정된 `defi` 폴백을 반환하므로, 프로필 표에서 직접 선택하세요.
* RDK는 다섯 개 언어로 게시되어 있습니다(npm, PyPI, crates.io, Maven Central, Go 모듈 프록시에서 버전 0.8.0입니다. 2026년 10월 31일 확인). 0.8.0부터 다섯 개 클라이언트 모두 포스트 양자 키 쌍을 제공하면 하이브리드 트랜잭션에 서명하며, `qorollup` CLI는 0.7.1부터 그렇게 합니다. 이전 버전은 클래식 방식으로만 서명하며, 두 네트워크 모두 이를 거부합니다. Java는 Java 21이 필요합니다. [RDK 변경 사항 및 제한 사항](/rollups/deploying-a-rollup#rdk-050-limits)을 참조하세요.

---

## 다음 단계 {#next-steps}

* [롤업 배포하기](/rollups/deploying-a-rollup) — CLI 또는 TypeScript로 롤업을 생성, 운영, 중지합니다.
* [롤업 개요](/rollups/overview) — 정산 모드, 시퀀서, 증명 시스템.
* [데이터 가용성](/rollups/data-availability) 및 [ZK / STARK 및 출금](/rollups/zk-stark-withdrawals).
