---
slug: /rollups/rdk-v330
title: "RDK 0.10.0과 v3.3.0"
sidebar_label: "v3.3.0용 RDK"
sidebar_position: 12
---

# RDK 0.10.0과 v3.3.0

QoreChain v3.3.0은 RDK로 롤업을 만드는 사람들에게 네 가지를 바꿉니다. 새 계정은 다른 무엇보다 먼저 소유 증명(proof of possession)과 함께 양자 내성 키를 등록합니다. 모든 키트에 수수료 기본값이 생깁니다. 기반(based) 롤업은 증명자와 제안자에게 배치 보상을 지급할 수 있습니다. Solidity 컨트랙트는 VM 간 콜백을 요청할 수 있습니다. RDK 0.10.0은 이 네 가지를 모두 지원하는 키트 릴리스입니다. 이 페이지는 무엇이 바뀌었는지, 어떻게 사용하는지, 각 부분이 어디에서 실행 중인지 설명합니다.

:::note v3.3.0이 실행 중인 곳

* **메인넷 `qorechain-vladi`**: v3.3.0은 높이 4,881,500에서 적용되었습니다(거버넌스 업그레이드). 소유 증명, 하이브리드 서명, VM 간 콜백 함수가 이 업그레이드에 포함됩니다.
* **테스트넷 `qorechain-diana`**: v3.3.0은 몇 주째 실행 중이며, 이 페이지의 확인 내용은 2026년 12월 21일에 테스트넷에서 읽은 것입니다.
* **메인넷의 VM 간 호출**: v3.3.0에 내장되어 있으며, 거버넌스를 통해 메인넷에서 단계적으로 열립니다. [콜백이 있는 VM 간 호출](#callback)을 참고하세요.

:::

## 한눈에 보는 변경 사항 {#at-a-glance}

| 영역 | v3.3.0부터의 동작 |
| --- | --- |
| 키 등록 | 새 계정은 소유 증명을 담은 `MsgRegisterPQCKeyV2`만 보낼 수 있습니다. 키트는 첫 실제 트랜잭션 전에 이를 별도의 트랜잭션으로 보냅니다. |
| 거부 | 새롭거나 더 명확해진 코드: pqc 8, pqc 20, pqc 231, sdk 13. |
| 수수료 | 최소 가스 가격은 가스당 0.1 uqor입니다. 수수료를 지정하지 않은 호출은 키트가 시뮬레이션하여 가격을 정합니다. |
| 배치 보상 | 기반 롤업은 배치가 제출되기 전에 그 배치에 커밋한 계정에 데이터 수수료의 일부를 지급할 수 있습니다. |
| VM 간 콜백 | `executeCrossVMCallWithCallback(uint8,string,bytes)`, 셀렉터 `0xe152b7a0`. |
| 키 검사 | 키트는 모두 0인 양자 내성 키를 로컬에서 거부하며, 체인도 모두 0인 키를 거부합니다(취약한 키는 거부됩니다). |

## RDK 0.10.0 설치 {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| 언어 | 패키지 | 0.10.0 상태 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | 제공 중 |
| Python | `qorechain-rdk` | 제공 중 |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | 제공 중 (`v0.10.0`) |
| Rust | `qorechain-rdk` | 제공 중 |
| Java | `io.github.qorechain:qorechain-rdk` | 0.9.1이 현재 Maven Central에 있으며, 0.10.0은 1월 초에 제공됩니다 |

2026년 12월 22일에 레지스트리에서 확인했습니다. 위의 Java 줄은 0.10.0이 Maven Central에 올라온 뒤(1월 초)에만 0.10.0을 설치하며, 그때까지는 0.9.1을 사용하세요. v3.3.0용 키트에는 0.10.x 범위의 SDK(TypeScript는 `^0.10.0`)와 `qorechain-pqc` 0.2.x가 필요합니다. `create-qorechain-rollup` 0.10.0으로 만든 프로젝트는 `@qorechain/rdk` `^0.10.0`에 의존합니다. 릴리스 노트는 [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0)에 있습니다.

## 먼저 소유 증명으로 키를 등록하세요 {#registration}

v3.3.0부터 양자 내성 키가 없는 계정은 한 가지, 즉 소유 증명(체인 id와 계정에 대한 키 자체의 서명)을 담은 `MsgRegisterPQCKeyV2`만 보낼 수 있습니다. 키가 등록되기 전까지 그 계정의 다른 모든 메시지는 거부됩니다. 키트가 이를 대신 처리합니다. 계정에 체인상의 키가 없으면 증명이 포함된 등록을 만들어 별도의 트랜잭션으로 보낸 다음, 첫 실제 트랜잭션을 보냅니다. 이미 등록된 키는 그대로 사용됩니다.

키 등록 가이드에 전체 흐름, 증명 형식, 오류별 안내가 있습니다: [키 등록](/developer-guide/key-registration). 서명 규칙은 [양자 내성 서명](/developer-guide/post-quantum-signing)에 있습니다.

마주칠 수 있는 거부와 정확한 의미:

| 코드 | 의미 | 할 일 |
| --- | --- | --- |
| pqc 231 | 소유 증명이 없거나 검증되지 않습니다. 증명이 없으면 CheckTx에서 거부되고 수수료는 부과되지 않습니다. 블록에 들어간 잘못된 증명은 수수료가 부과됩니다. | 등록하려는 키로, 체인 id와 계정에 대해 증명에 서명하세요. |
| pqc 8 | 계정에 아직 양자 내성 키가 없으므로 키 등록만 보낼 수 있습니다(체인은 "classical fallback not allowed"라고 표시합니다). 포함 전에 거부되며 수수료는 없습니다. | 먼저 키를 등록하세요. |
| pqc 20 | 계정에 키가 있으므로 모든 트랜잭션에 하이브리드 서명이 필요합니다(체인은 "hybrid PQC signature required"라고 표시합니다). 포함 전에 거부되며 수수료는 없습니다. | 양자 내성 키와 기존 방식 키 둘 다로 서명하세요. |
| sdk 13 | 수수료가 가스당 0.1 uqor의 최소 가스 가격보다 낮습니다. 포함 전에 거부되며 아무것도 부과되지 않습니다. | 수수료를 올리거나 키트가 가격을 정하게 하세요. |
| pqc 7 | 키가 이미 등록되어 있습니다. 체인상의 키가 계정 자신의 키이면 수락되고, 그렇지 않으면 `MsgRotatePQCKey`를 사용하세요. | 할 일이 없거나, 의도적으로 교체하세요. |

모든 키트는 시뮬레이션에서의 거부를 코드, 종류, 메시지, 힌트로 해석합니다. 시뮬레이션이 거부되면 아무것도 전송되지 않습니다.

## 기본 수수료 {#fees}

체인은 가스당 0.1 uqor의 최소 가스 가격을 강제합니다. 이는 두 네트워크 모두에서 노드 설정입니다. 테스트넷에서 `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config`는 2026년 12월 21일에 `minimum_gas_price` `0.100000000000000000uqor`를 반환했습니다. 하드코딩하지 말고 사용하는 노드에서 읽으세요.

호출에 수수료를 지정하지 않으면 다섯 개 키트 모두 같은 동작을 합니다.

1. 트랜잭션을 시뮬레이션합니다.
2. 추정 가스에 1.4를 곱한 값을 최소 가스 가격으로 지불합니다.
3. 노드가 추정값을 주지 않으면 200000 가스로 대체합니다. 이는 너무 적은 경우가 많아(하이브리드 입금에는 더 필요합니다) 트랜잭션이 가스 부족으로 실패하고 수수료는 그대로 지불됩니다. 시뮬레이션을 사용할 수 없으면 직접 수수료를 지정하세요.

TypeScript에서는 `fee: "auto"`이며 기본값입니다. Python, Go, Rust, Java는 0.10.0에서 같은 동작을 갖게 되었습니다. 직접 수수료를 전달할 수도 있습니다.

롤업 모듈에는 공개된 자체 파라미터가 있습니다. 실시간으로 읽으세요: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. 바이트당 게시 데이터 수수료, 최소 제출자 본드, 아래의 배치 보상 설정이 포함됩니다.

## 기반 롤업의 배치 보상 {#batch-rewards}

기반 롤업은 체인이 트랜잭션 순서를 정하는 롤업입니다([v3.2.8의 RDK](/rollups/rdk-v328) 참고). v3.3.0부터 이런 롤업은 그 게시물을 소비하는 배치를 위해 모든 게시물의 데이터 수수료 일부를 보관합니다. 증명자 몫은 zk 롤업에서는 증명자에게 갑니다. 제안자 몫은 그 외의 롤업에서 제안자에게 갑니다.

2026년 12월 21일 테스트넷에서 `GET /qorechain/rdk/v1/params`가 반환한 값:

| 파라미터 | 읽은 값 | 의미 |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | 증명자 몫, 베이시스 포인트 단위(10%). |
| `proposer_reward_bps` | 1000 | 제안자 몫, 베이시스 포인트 단위(10%). |
| `batch_rewards_off` | false | 보상이 활성화되어 있습니다. |
| `batch_reward_commit_ttl_blocks` | 1200 | 커밋먼트가 만료되기까지의 블록 수. |

이 값을 하드코딩하지 마세요. 사용하는 노드에서 읽으세요. `batch_rewards_off`가 true이면 체인은 보상 메시지를 rdk 56으로 거부합니다.

### 작동 방식 {#batch-rewards-flow}

1. **커밋.** 보상을 받으려는 계정이 `MsgCommitBatchReward`를 보냅니다. 여기에는 체인 id, 배치의 전체 내용, 자신의 주소에 대한 커밋먼트가 담깁니다.
2. **제출.** 이후 블록에서 `reward_to`를 그 계정으로 설정해 배치를 제출합니다. 체인은 제출된 배치에 대해 커밋먼트를 확인합니다.
3. **지급.** 배치가 최종 확정되면 보상이 `reward_to`로 갑니다.
4. **필요하면 청구.** `reward_to` 없이 제출된 배치는 최종 확정된 후 커밋한 계정이 `MsgClaimBatchReward`로 한 번 청구합니다.

커밋먼트에는 두 가지 규칙이 동시에 적용됩니다.

* 다음 배치 인덱스부터 15 앞까지의 배치 인덱스를 지정해야 합니다(next부터 next+15).
* params에서 읽는 `batch_reward_commit_ttl_blocks` 블록 후에 만료됩니다. 만료된 커밋먼트는 블록마다 몇 개씩 정리됩니다.

커밋먼트가 배치 내용을 덮기 때문에, 멤풀에서 대기 중인 배치를 복사해 그 보상을 가로챌 수 없습니다. 아무도 커밋하지 않은 배치는 평소처럼 정산되며 아무에게도 지급하지 않습니다.

| 코드 | 의미 | 할 일 |
| --- | --- | --- |
| rdk 56 | 이 높이에서는 배치 보상이 활성화되어 있지 않습니다. | 네트워크가 활성화할 때까지 기다리세요. |
| rdk 57 | 잘못된 배치 보상 커밋먼트입니다. | 더 이른 블록에서, 최대 15 앞의 인덱스로, 제출될 그대로의 배치에 커밋하세요. |
| rdk 58 | 제출 시 수취인이 정해졌고 배치가 최종 확정되었으므로 보상을 청구할 수 없습니다. | 커밋한 계정만, 제출에서 수취인을 지정하지 않았을 때에 한해 한 번 청구합니다. |

## 최소 예시 {#examples}

0.10.0 키트로 호출하는 모양을 보여 줍니다. 같은 흐름을 2026년 12월 20일에 테스트넷에서 다섯 언어 모두의 0.10.0 빌드로 실행했습니다([테스트넷에서 실행](#evidence) 참조).

TypeScript, 증명이 포함된 키 등록을 먼저, 그다음 `rewardTo`가 있는 배치:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

니모닉과 양자 내성 키는 소스 파일이 아니라 환경 변수나 키 저장소에 보관하세요.

## 콜백이 있는 VM 간 호출 {#callback}

VM 간 호출 후 콜백을 받아야 하는 컨트랙트는 일반 `executeCrossVMCall` 대신 `executeCrossVMCallWithCallback(uint8,string,bytes)`(셀렉터 `0xe152b7a0`)를 사용합니다. 인수와 응답은 같습니다. 이런 컨트랙트는 재진입될 수 있도록 작성되어야 합니다. 일반 호출은 바뀌지 않습니다. TypeScript에서는 `encodeCrossVmCalldata({ ..., callback: true })`로 인코딩합니다. 콜백을 요청하려고 대상 VM에 비트 0x80을 설정하지 마세요. 체인은 그런 대상을 거부합니다.

실행 중인 곳: 지금은 테스트넷입니다. 메인넷에서는 v3.3.0에 내장되어 있으며 거버넌스를 통해 메인넷에서 단계적으로 열립니다. 실제로 실행한 트랜잭션이 포함된 전체 컨트랙트 가이드는 [콜백이 있는 VM 간 호출](/developer-guide/cross-vm-callback)입니다. 일반 호출용 RDK 헬퍼는 [멀티 VM](/rollups/multi-vm)에 있습니다.

## 0.10.0의 기타 변경 {#also}

* **안전한 재전송**: 브로드캐스트 결과를 알 수 없을 때(`checkBeforeResend`), 키트는 다시 보내기 전에 트랜잭션을 조회합니다.
* **롤업 생성 소각**: 키트는 소각 이벤트를 두 형식 모두로 읽습니다. 메인넷 높이 4,881,500부터 이벤트에 `rollup_id`가 담기며, 이전 블록에는 없습니다.
* **정산 영수증**: 아직 최종 확정되지 않은 배치용입니다. [정산 영수증](/rollups/settlement-receipts)을 참고하세요.

## 테스트넷에서 실행 {#evidence}

테스트넷 `qorechain-diana`에서 2026년 12월 20일에 소유 증명을 포함한 키 등록을 다섯 언어 모두에서 0.10.0 빌드로 실행했습니다. 등록과 첫 입금은 각각 코드 0을 반환했습니다(해시의 앞부분과 뒷부분, 블록 높이):

| 언어 | 등록 | 입금 |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

`reward_to`가 있는 배치가 커밋되었고(E10FF1E3…5826 @12,210,203) 제출되었으며(B432759C…8408 @12,210,207), 보상 청구액은 7577 uqor였습니다. 롤업 생성 소각(7D7AFC7B…8DEC @12,210,182)에는 `rollup_id`가 포함됩니다. Java 실행에는 0.10.0 빌드를 사용했으며, Maven Central 릴리스는 1월 초에 이어집니다.

## 한계 {#limits}

* Maven Central의 Java는 1월 초까지 0.9.1에 머뭅니다. 버전에 의존하기 전에 레지스트리를 확인하세요.
* 배치 보상은 롤업이 기반 롤업이어야 하고, 네트워크에서 활성화되어 있어야(`batch_rewards_off`가 false) 작동합니다.
* VM 간 호출은 아직 메인넷에서 열려 있지 않습니다.
