---
slug: /light-node/rewards-and-monitoring
title: 보상 및 모니터링
sidebar_label: 보상 및 모니터링
sidebar_position: 5
---

# 보상 및 모니터링

등록된 라이트 노드는 라이트 노드 할당분의 일부를 지급받으며, 그 자격을 계속 유지하려면 **건강한 상태를 유지해야** 합니다. 이 페이지에서는 3% 라이트 노드 보상 분배분, 보상이 지급되고 청구되는 방식, 노드가 위임에 대해 하는 일과 하지 않는 일, 그리고 노드를 모니터링하는 방법을 다룹니다.

:::note 이 페이지의 어떤 내용도 수익을 약속하지 않습니다
등록은 두 네트워크 모두에서 열려 있습니다. 현재 상태는 [보상 프로그램의 상태](/light-node/overview#reward-program-status)를 참고하세요. 노드가 지급받는 금액은 라이트 노드 할당분, 자격을 갖춘 노드의 수, 그 노드들의 스테이크와 가동률, 그리고 아래에 설명된 노드별 상한에 따라 달라집니다.
:::

## 3% 블록 보상 분배분

QoreChain의 수수료 분배는 네트워크 데이터를 제공하는 **라이트 노드에 고정 3% 분배분**을 예약합니다. 이는 프로토콜 보상 분할의 다섯 가지 목적지 중 하나이며 — 검증자(37%), 소각(30%), 트레저리(20%), 스테이커(10%), 그리고 **라이트 노드(3%)** — 온체인에서 강제됩니다. 전체 내역은 [토크노믹스](/architecture/tokenomics)를 참고하세요.

이 분배분에 참여하려면, 노드는 자체 신고가 아니라 온체인에서 확인되는 다음 조건을 충족해야 합니다: 활성화된 `lightnode_operator` 라이선스(등록 시 확인됨), **본딩된 검증자에게 위임된 최소 1,000 QOR** — 위임하는 모든 검증자에 걸친 총합으로 계산되며 검증자별이 아니고, 감금(jailed)되었거나 언본딩된 검증자에 대한 위임은 포함되지 않으며, 등록 시 필요하며 보상이 지급될 때마다 스테이킹에서 다시 읽어 확인됨 — 그리고 등록 시 한 번 지불하는 **1 QOR**의 등록 수수료입니다. 참여는 네트워크 전체적으로 **10,000개 라이트 노드**로 제한됩니다. 등록이 어떻게 동작하는지는 [등록 및 라이선싱](/light-node/registration-and-licensing)을, 현재 상태는 [보상 프로그램의 상태](/light-node/overview#reward-program-status)를 참고하세요.

3%는 라이트 노드 모듈로 흘러 들어가는 금액이지 노드별 수급권이 아닙니다. 자격을 갖춘 각 노드는 누적된 금액 중 스테이크 가중치에 따른 몫을 지급받으며, 이는 노드별로 상한이 제한되고, 얻지 못한 금액은 거버넌스 투표로만 해제할 수 있는 준비금으로 갑니다. 체인 v3.2.3부터 노드별 상한은 **30일당 2,000 QOR**(`max_reward_per_month_per_node`)이며, 정산 사이에 경과한 블록 시간에 비례하여 배분되고 가동률에 따라 조정됩니다(`lightnode-monthly-cap` 규칙). 이는 이전의 블록당 상한(`max_reward_per_block_per_node`, 블록당 `1713` uqor)을 대체합니다. v3.2.4부터(메인넷은 2026년 10월 23일부터, 테스트넷은 2026년 10월 19일부터) 노드의 상한은 이전 정산 시점과 노드 자신의 등록 시점 중 더 늦은 시점부터 시작되므로, 새로 등록한 노드는 등록하기 전의 시간에 대해서는 크레딧되지 않습니다. [3% 라이트 노드 보상 분배분](/light-node/overview#the-3-light-node-reward-share)을 참고하세요.

등록과 위임을 마친 뒤에는, 자격을 유지하는 것은 곧 라이브 상태를 유지하는 문제가 됩니다. 노드는 최소 **80% 가동률**을 유지해야 하며, **1,000블록 간격**(블록 시간 약 4.8초 기준 메인넷에서 약 80분, 블록당 약 1.5초인 테스트넷에서는 약 25분. 2026년 12월 11일 측정)으로 하트비트 라이브니스 증명을 계속 제출해야 합니다.

**타이밍 규칙.** 체인은 **이전 하트비트로부터 1,000블록 미만**에 전송된 하트비트를 거부합니다(`heartbeat submitted too early`). 등록 후 첫 하트비트에는 이러한 하한이 없습니다. 마지막 하트비트로부터(아직 보내지 않았다면 등록 시점으로부터) **1,000 + 100블록**(`heartbeat_interval`에 `heartbeat_grace_period`를 더한 값, 메인넷에서 약 80분에 유예 약 8분) 이내에 하트비트가 도착하지 않으면, 노드는 비활성으로 표시되고 더 이상 보상이 지급되지 않습니다. 이후에 전송된 하트비트도 여전히 승인되며 노드를 다시 활성화합니다. 데몬은 체인의 자체 `last_heartbeat` 기준으로 1,000블록이 지나는 즉시 다음 하트비트를 전송하며, 60초마다 확인합니다.

**창을 놓치면 가동률만 잃을 뿐, 등록 자체는 잃지 않습니다.** 창을 놓친 노드는 비활성으로 표시되어 보상을 받지 못하게 되지만, 바로 다음에 성공하는 하트비트가 노드를 다시 활성화합니다 — 재등록할 필요는 없습니다. **가동률**은 등록한 블록 이후 받은 하트비트 수를 예상된 하트비트 수(1,000블록당 하나)로 나눈 누적 비율이며 1을 상한으로 합니다. `min_uptime_for_rewards` 임계값(`0.80`) 미만이면 노드는 아무것도 얻지 못하고, 그 이상이면 노드별 상한이 가동률에 따라 조정됩니다. 따라서 긴 장애는 이 비율을 낮추며, 제때의 하트비트가 쌓여야만 회복됩니다. 노드가 비활성으로 표시되면 `status`를 확인하세요. 서명자, 라이선스, 등록 상태를 보고합니다.

:::note 하트비트가 실제로 증명하는 것
성공한 하트비트는 운영자의 키가 제때 서명했다는 것을 증명할 뿐, 노드가 전체 소프트웨어를 계속해서 실행하고 있다는 것을 증명하지는 않습니다. 이를 "활성 노드로 검증됨"이 아니라 라이브니스 서명으로 취급하세요.
:::

:::note `last_heartbeat`는 타임스탬프가 아니라 블록 높이입니다
노드의 온체인 기록을 직접 조회하는 경우, `last_heartbeat`는 블록 높이이며, 값이 `0`이라는 것은 아직 하트비트가 기록되지 않았다는 뜻입니다 — 이 경우 체인은 노드의 `registered_at` 높이부터 비활성 기한을 측정합니다. `0`을 단순한 경과 시간 계산으로 읽으면 갓 등록한 노드가 수백만 블록이나 밀린 것처럼 보이게 됩니다.
:::

*보상 자격: 활성화된 온체인 라이선스와 최소 본딩 스테이크를 보유하고 등록한 뒤, 가동률 및 하트비트 간격 임계값을 넘는 상태를 유지하기 위해 하트비트로 라이브니스를 계속 증명하세요.*

```mermaid
flowchart LR
    A["Register on-chain"] --> B["Submit heartbeat<br/>liveness proofs"]
    B --> C{"Synced and<br/>proving liveness?"}
    C -- "yes" --> D["Active status<br/>eligible for light-node rewards"]
    C -- "stalled / offline" --> E["Not eligible<br/>(no share)"]
    E --> B
    D --> F["Credited its share<br/>(bounded per node)"]
    F --> G["Claim to the<br/>operator account"]
    G --> D
```

### 최근 14일 기준 가동 시간 (v3.3.0부터) {#uptime-14-days}

v3.3.0부터 가동 시간은 블록 시간 기준 **최근 14일** 동안 계산됩니다. 그 기간 동안 노드가 보낸 하트비트를 기대되는 하트비트와 비교한 값입니다. 이는 위에서 설명한 등록 이후의 누적 비율을 대체합니다.

- **80% 미만이면 노드는 아무것도 받지 못합니다**(`min_uptime_for_rewards`는 `0.80`). 그 이상이면 가동 시간이 높을수록 보상에서 더 큰 몫을 받습니다.
- **중단은 14일 뒤에 잊혀집니다.** 긴 중단에서 돌아온 노드는 정기적인 하트비트를 약 **11일** 보낸 뒤 다시 보상을 받습니다. 점진적으로 회복하며, 곧바로 전체 가동 시간으로 뛰어오르지는 않습니다.
- **업그레이드 시점의 기록은 유지됩니다.** v3.3.0이 적용되었을 때 노드가 가진 횟수는 다음 하트비트 후 14일이 지날 때까지 그 윈도우에 남습니다. 아무것도 초기화되지 않습니다.
- **다시 등록해도 기록은 초기화되지 않습니다.** 14일 윈도우는 노드가 등록 해제된 동안 멈췄다가 이후 이어집니다. 하트비트 간격은 그대로 적용되며, 새 등록이 첫 하트비트를 보낼 때까지 노드는 아무것도 받지 못합니다. 그때까지 체인은 가동 시간을 `0`으로 표시합니다.
- **이미 번 보상**은 노드가 등록 해제될 때 운영자 계정으로 지급됩니다.
- **업그레이드 중단은 비용이 없습니다.** 기한을 블록 단위로 세므로, 전환 중 블록이 없는 짧은 중단은 가동 시간을 깎지 않습니다.

노드의 가동 시간은 `GET /qorechain/lightnode/v1/nodes`의 `uptime` 필드에서 읽을 수 있습니다(2026년 12월 20일 테스트넷에서 확인). 그대로인 값: 하트비트 간격 1,000블록, 유예 100블록, 최소 가동 시간 0.80(2026년 12월 20일 테스트넷의 `/qorechain/lightnode/v1/params`에서 실시간으로 읽음), 노드당 30일에 최대 2,000 QOR(같은 날짜의 `/reward_pool`에 있는 `max_reward_per_month_per_node`).

## 보상이 동작하는 방식 {#how-rewards-work}

### 지급

100블록마다 체인은 자격을 갖춘 각 노드(활성 상태이고, 최소 위임 스테이크와 최소 가동률을 충족하는 노드)에게 [3% 라이트 노드 보상 분배분](/light-node/overview#the-3-light-node-reward-share)에 설명된 대로 노드별 상한(이전 정산 이후 경과 시간에 비례하여 배분된, 30일당 최대 2,000 QOR)이 적용된 가운데 누적된 금액 중 자신의 몫을 지급합니다. 이 금액은 노드의 `accumulated_rewards`에 추가됩니다. 다음으로 조회하세요:

```bash
curl -s https://api.qore.host/qorechain/lightnode/v1/rewards/<operator-address>
# or: qorechaind query lightnode rewards <operator-address>
```

(테스트넷에는 `https://api-testnet.qore.host`를 사용하세요.)

### 청구

지급된 보상은 청구할 때까지 노드 기록에 남아 있습니다. 노드가 대신 청구할 수 있습니다: `[delegation]` 아래에 `auto_claim = true`를 설정하면, 데몬이 누적된 라이트 노드 보상이 `min_reward_claim`(기본값 `1000000` uqor, 1 QOR)을 넘을 때 운영자 계정으로 청구하며, `compound_interval`(기본값 `1h`, 3.1.14부터 10분 미만의 값은 10분으로 올려 적용됩니다)마다 확인하고, 청구는 6시간에 최대 한 번만 제출합니다. 청구 트랜잭션은 하트비트와 같은 방식(네이티브 서명 또는 `qorechaind` 대체 경로)으로 서명됩니다. 자동 청구는 **기본적으로 꺼져 있으며**, 청구만 수행합니다. 노드는 재위임하거나 스테이크를 이동하지 않습니다.

`qorechaind`로 직접 청구하려면(운영자 키는 `qorechaind` 키링에 두고, 포스트 양자 키는 `lightnode-sx keys export <key-name> --out ~/.qorechaind/pqc/<key-name>.dilithium`으로 내보낸 상태에서) generate-then-cosign 쌍을 사용하세요:

```bash
qorechaind tx lightnode claim-rewards --from operator --chain-id <chain-id> --node https://rpc.qore.host --gas 300000 --fees 30000uqor --generate-only > claim.json
qorechaind tx pqc cosign claim.json --from operator --pqc-key <key-name> --chain-id <chain-id> --node https://rpc.qore.host
```

`qorechaind tx lightnode deregister`는 등록을 제거하고 아직 지급된 상태로 남아 있는 금액을 지급합니다. 등록 수수료는 환불되지 않습니다.

### 위임 추적 및 스테이크 경고 {#delegation-alerts}

노드는 시작할 때, 그리고 이후 5분마다 체인에서 운영자 계정의 위임을 미러링합니다. 노드는 스테이크를 이동하지 않습니다. 위임은 직접 사용하는 지갑에서 변경하세요. 어떤 것을 경고하는지는 라이트 노드 버전에 따라 다릅니다.

- **3.1.11 이상(`rebalance_enabled = true`, 기본값).** 위임하는 검증자가 감금(jailed)된 경우, 활성 집합에 속하지 않은 경우, 그리고 본딩된 스테이크가 `min_delegated_stake`(1,000 QOR) 미만으로 떨어진 경우에 경고합니다. 세 경우 모두 체인은 노드에 대한 보상 지급을 중단하며 아무런 메시지도 주지 않습니다. 경고는 나타날 때 기록되고, 지속되는 동안 매시간 기록되며, 해소될 때 한 번 기록됩니다.
- **평판 점수(3.1.12).** 노드는 또한 `GET /qorechain/reputation/v1/validator/<valoper>`에서 위임된 각 검증자의 점수를 읽고 `min_reputation`(기본값 `0.5`) 미만이면 경고합니다. 체인이 아직 점수를 매기지 않은 검증자(`404`)는 건너뜁니다. 이제 두 네트워크 모두 이 경로를 제공합니다. 테스트넷은 이미 제공했고, **메인넷은 체인 v3.2.6(2026년 11월 4일)부터 제공합니다(그날 확인했을 때 이 경로는 본딩된 검증자의 점수와 함께 200으로 응답했으며, 10월 30일에는 "Not Implemented"로 응답했습니다)**. 경로가 제공되기 전까지 노드는 점수가 게시되지 않았다고 한 번 알리고 여섯 시간마다 다시 확인합니다.
- **3.1.10 및 이전.** 평판 확인은 한 번도 동작하지 않았습니다. 5분마다 "failed to check reputation"을 기록할 뿐 경고를 내지 않았습니다. 해당 버전에서는 경고에 의존하지 마시고, 한 번 직접 3.1.16을 설치하세요([SX 에디션: 업데이트](/light-node/sx-edition#updating) 참고).

`[delegation]`의 `validators` 및 `split_weights` 옵션은 허용되지만 현재는 사용되지 않습니다.

### 보상 및 위임 검사

```bash
lightnode-sx validators   # the bonded validator set
lightnode-sx delegation   # the operator account's delegations, as mirrored by the running daemon
lightnode-sx rewards      # the operator account's pending staking rewards
```

3.1.6부터 이 명령들과 UX **Delegation** 뷰는 `operator_address`의 계정을 읽습니다. `rewards`는 라이트 노드 보상이 아니라 위임에서 발생한 **스테이킹** 보상을 표시합니다. 모든 것을 체인에서 직접 읽으려면:

```bash
curl -s https://api.qore.host/cosmos/staking/v1beta1/delegations/<operator-address>
curl -s https://api.qore.host/cosmos/distribution/v1beta1/delegators/<operator-address>/rewards
curl -s https://api.qore.host/qorechain/lightnode/v1/rewards/<operator-address>   # light-node rewards
```

## 모니터링

노드를 건강하게 유지하는 것이 보상 자격을 유지하는 방법입니다. 주시할 가치가 있는 세 가지가 있습니다.

### 텔레메트리

실시간 텔레메트리는 검증자, 컨센서스/네트워크, 브리지, 토크노믹스를 다루며, 각각 자체 간격으로 새로 고쳐집니다(`config.toml`의 `[telemetry]` 아래에서 구성). CLI에서:

```bash
lightnode-sx status    # node and light-client sync status
lightnode-sx network   # recent synced headers and latest height
```

UX 에디션은 **Overview**, **Network**, **Bridge**, **Tokenomics** 뷰 전반에서 동일한 데이터를 실시간으로 표시합니다 — [UX 에디션](/light-node/ux-edition)을 참고하세요.

### 동기화 및 하트비트 상태

`status` 명령은 체인 ID, 최신 블록 높이, 체인이 따라잡는 중인지 여부, 라이트 클라이언트의 동기화된 높이와 동기화 상태, `Signer`(네이티브, `qorechaind`, 또는 사유와 함께 사용 불가)를 보고하며, `operator_address`가 설정되면 `Licence`와 `Registration` 상태(노드의 상태와 마지막 하트비트 높이 포함)도 보고합니다. **수수료 경고(3.1.13).** 각 하트비트 후, 그리고 체인이 자금 부족으로 하트비트를 거부했을 때, 운영자 계정의 사용 가능한 잔액이 3일 미만의 하트비트만 감당할 수 있으면 노드가 경고를 로그로 남깁니다. 경고에는 남은 하트비트 수, 남은 일수, 하루에 필요한 uqor가 포함됩니다. 이 경고가 보이면 계정에 충전하세요. 수수료를 낼 수 없는 노드는 하트비트를 멈추고 비활성 상태가 됩니다. 등록되어 동기화되고 실행 중인 노드는 계속해서 **하트비트 라이브니스 증명**을 제출하여 보상 자격을 유지합니다. 이러한 하트비트는 체인의 PQC 필수 기본값과 일관되게 **PQC 공동 서명 트랜잭션 파이프라인**(하이브리드 Dilithium-5 / ML-DSA-87)을 통해 생성됩니다 — 파이프라인이 어떻게 동작하는지와 노드가 서명자를 선택하는 방법은 [등록 및 라이선싱](/light-node/registration-and-licensing#pqc-cosigned-heartbeat-pipeline)을 참고하세요. `status`가 노드가 멈췄거나 동기화되지 않음을 표시하면, 라이브니스 증명에 실패하고 있을 수 있으므로 자격에 영향을 미치기 전에 조사하세요.

### 셀프 테스트 상태

암호화 스택에 문제가 있다고 의심되면 언제든지 PQC 셀프 테스트를 실행하세요:

```bash
lightnode-sx selftest
```

이는 keygen → sign → verify → 변조 탐지(다섯 가지 검사)를 실행하며, 어느 하나라도 실패하면 0이 아닌 값으로 종료합니다. 노드 문제를 진단할 때 포스트 양자 서명 스택의 문제를 배제하는 가장 빠른 방법입니다. 전체 셀프 테스트 분석은 [SX 에디션](/light-node/sx-edition)을 참고하세요.

### 체인 쿼리 {#chain-queries}

기본 URL: `https://api.qore.host`(메인넷)와 `https://api-testnet.qore.host`(테스트넷).

| 쿼리 | 반환 값 |
| --- | --- |
| `GET /qorechain/lightnode/v1/params` | 등록 수수료, 하트비트 간격과 유예, 최소 위임 스테이크, 보상 분배분, 최소 가동률, 노드 상한. |
| `GET /qorechain/lightnode/v1/stats` | 등록된 노드 수와 활성 노드 수, 지급된 총 보상. |
| `GET /qorechain/lightnode/v1/node/{address}` | 한 노드의 기록(`status`, `last_heartbeat`, `total_heartbeats`, `expected_heartbeats`, `accumulated_rewards`). |
| `GET /qorechain/lightnode/v1/rewards/{address}` | 지급되었으나 아직 청구되지 않은 보상. |
| `GET /qorechain/lightnode/v1/reward_pool` | 모듈 잔액이 준비금, 지급된 보상, 다음 지급분으로 어떻게 나뉘는지. 노드별 상한(`max_reward_per_month_per_node`와 이전의 `max_reward_per_block_per_node`) 포함. |
| `GET /qorechain/license/v1/check/{address}/lightnode_operator` | 주소가 활성 라이선스를 보유하고 있는지 여부. |

## 다음으로 갈 곳

- [등록 및 라이선싱](/light-node/registration-and-licensing) — 등록하고 라이브 상태를 유지하기.
- [토크노믹스](/architecture/tokenomics) — 전체 보상 및 소각 모델.
