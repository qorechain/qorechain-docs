---
slug: /developer-guide/cross-vm-interoperability
title: 크로스 VM 상호운용성
sidebar_label: 크로스 VM 상호운용성
sidebar_position: 5
---

# 크로스 VM 상호운용성

QoreChain은 세 가지 가상 머신, 즉 EVM, QoreChain Native(CosmWasm 런타임), SVM을 실행합니다. `x/crossvm` 모듈과 CrossVM 브리지 프리컴파일을 사용하면 한 VM의 호출자가 다른 VM의 코드를 호출할 수 있습니다. 모든 방향이 존재하는 것은 아니며 두 네트워크의 답이 다르므로 아래 표부터 확인하세요.

## 누가 무엇을 호출할 수 있는가 {#who-can-call-what}

**메인넷 `qorechain-vladi`(릴리스 v3.3.0):** 크로스 VM 호출을 할 수 없습니다. 호출 경로는 v3.3.0에 내장되어 있으며 거버넌스를 통해 메인넷에서 단계적으로 열립니다. 아직 열린 것은 없습니다. `MsgCrossVMCall`은 서킷 브레이커로 꺼져 있고, CrossVM 브리지 프리컴파일은 활성화되어 있지 않으며, 브리지 허용 목록은 비어 있고 SVM 레인은 닫혀 있습니다(2026년 12월 11일 v3.2.10에서 처음 확인했으며, 2026년 12월 22일 v3.3.0이 적용된 뒤에도 여전히 닫혀 있습니다).

**테스트넷 `qorechain-diana`(릴리스 v3.3.0, 2026년 12월 8일부터):** v3.3.0에서 추가된 방향은 별도로 표시했습니다. 이는 2026년 12월 11일의 릴리스 규칙과 라이브 기능 스위치를 읽어 확인한 것이며, 이 페이지를 위해 해당 방향으로 보낸 트랜잭션은 없습니다.

| 호출자 | QoreChain Native로 | EVM으로 | SVM으로 |
| ------ | ------------------- | ------ | ------ |
| EVM 컨트랙트 | 가능, 프리컴파일 `0x0901`을 통해, 허용 목록의 컨트랙트 | 같은 레인 | 가능, `0x0901`을 통해, 허용 목록의 프로그램 |
| EVM 계정 | 가능, `0x0901`을 통해, 허용 목록의 컨트랙트 | 같은 레인 | 가능, `0x0901`을 통해, 허용 목록의 프로그램, EVM 윈도우**와** SVM 윈도우 필요 |
| Native 계정(20바이트 주소) | 가능, `MsgCrossVMCall` 사용 | 가능, `MsgCrossVMCall` 사용 | 가능, `MsgCrossVMCall` 사용 |
| QoreChain Native 컨트랙트 | 같은 레인 | 가능, `MsgCrossVMCall` 사용 | 가능, `MsgCrossVMCall` 사용(v3.3.0부터) |
| SVM 프로그램 | 거버넌스에 등록된 프로그램만(v3.3.0부터). **등록된 프로그램 없음** | QoreChain Native와 동일 | 같은 레인 |

* **거버넌스 허용 목록은 프리컴파일에 적용됩니다.** EVM 레인이 `0x0901`을 통해 도달할 수 있는 범위를 제한합니다. 자신의 `MsgCrossVMCall`에 서명하는 계정은 그 목록의 제한을 받지 않습니다.
* **QoreChain Native 컨트랙트는 v3.3.0부터 SVM을 호출할 수 있습니다.** SVM 쪽에서는 해당 컨트랙트를 위해 파생된 주소로 서명하며, 그 외의 것으로는 서명하지 않습니다.
* **SVM 프로그램은 거버넌스가 `svm_outbound_programs`에 등록한 경우에만 다른 두 레인을 호출합니다.** 2026년 12월 11일에는 목록이 비어 있었으므로 어떤 SVM 프로그램도 호출할 수 없었습니다. 브리지에는 SVM으로 가는 큐 경로가 없습니다.
* **SVM으로의 네이티브 호출**은 계정 자신의 메시지여야 합니다. 다른 계정이 authz 권한 부여를 통해 보내면 거부됩니다. 자금을 실을 수 없으며, SVM 레인이나 그 메시지가 서킷 브레이커로 꺼져 있는 동안에는 거부됩니다. 2026년 11월 23일 테스트넷에서 확인: Memo 프로그램 호출(트랜잭션 `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, 높이 10,632,139, 코드 0).
* **재진입.** 테스트넷에서는 v3.3.0부터 `0x0901`을 통해 도달한 QoreChain Native 컨트랙트가 EVM을 다시 호출할 수 있습니다. 그 릴리스 이전에는 한 호출 체인에서 EVM에 한 번만 진입할 수 있었습니다. 호출자 자신의 레인으로 향하는 호출은 거부됩니다.

---

:::note
아래 엔드포인트는 기본적으로 로컬 노드를 사용합니다. 메인넷에서는 **`qorechain-vladi`** RPC 엔드포인트(Cosmos RPC **26657**, EVM JSON-RPC **8545**)를 사용하세요. 테스트넷은 **`qorechain-diana`**입니다.
:::

---

## 경로 {#paths}

| 경로 | 출발지와 목적지 | 타이밍 | 메커니즘 |
| ---- | ----------- | ------ | --------- |
| **프리컴파일** | EVM에서 QoreChain Native 또는 SVM으로 | 동일 트랜잭션 | `0x0000...0901`의 프리컴파일(테스트넷 전용) |
| **메시지, 기본** | 위 표와 같은 Native 계정 및 QoreChain Native 컨트랙트 | 동일 트랜잭션 | `MsgCrossVMCall`; 실패하면 전체 트랜잭션이 되돌려집니다 |
| **메시지, 큐 방식** | `async`를 설정한 `MsgCrossVMCall`; EVM 브리지에서 SVM으로는 사용할 수 없음 | 다음 블록(또는 그 이후) | 메시지가 큐에서 대기합니다 |

---

## 동기 경로 (EVM에서 QoreChain Native로) {#synchronous-path-evm-to-qorechain-native}

동기 경로는 주소 `0x0000000000000000000000000000000000000901`의 EVM **프리컴파일**을 사용합니다. Solidity 컨트랙트가 QoreChain Native 컨트랙트를 호출하고 동일한 트랜잭션 내에서 응답을 받을 수 있도록 설계되었습니다.

:::warning 메인넷에서는 활성화되지 않음, 테스트넷에서는 허용 목록과 함께 활성
CrossVM 브리지 프리컴파일은 `qorechain-vladi`에서 <strong>활성화되어 있지 않습니다</strong>. 그곳에서 `0x…0901` 호출은 성공하고 빈 데이터를 반환합니다. `qorechain-diana`에서는 `active_static_precompiles` 목록에 포함되어 있습니다. 이 프리컴파일은 `STATICCALL`을 거부하고, 중첩 호출의 가스를 호출 프레임의 가스에서 차감하며, EVM revert가 반대편 변경도 되돌리도록 저널에 기록합니다. 또한 허용 목록에 있는 대상에만 도달하며 크로스 VM 서킷 브레이커를 따릅니다. 거버넌스 제안으로 활성 목록에 추가된 곳에서만 동작하며, 현재는 테스트넷뿐입니다. v3.3.0을 실행하는 메인넷에서는 프리컴파일과 크로스 VM 호출이 거버넌스가 열기 전까지 꺼져 있습니다. 아래 예시는 노드가 디코딩하는 형식이며, 테스트넷에서는 허용 목록 범위 안에서 호출할 수 있습니다(다음 섹션). [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status)를 참고하세요.
:::

### Solidity 예시

노드는 프리컴파일의 입력을 4바이트 셀렉터와 그 뒤에 오는 `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)`의 ABI 인코딩된 인자(셀렉터 `0x3c11078c`)로 디코딩합니다. 같은 트랜잭션 동안 대상이 자신을 다시 호출할 수 있기를 원하는 컨트랙트는 대신 `executeCrossVMCallWithCallback(uint8,string,bytes)`(셀렉터 `0xe152b7a0`, 인자와 결과는 동일)를 사용합니다. 기존 셀렉터에서 `targetVM`에 비트 `0x80`을 설정하는 것(`0x81`, `0x82`)은 거부됩니다. [콜백이 있는 크로스 VM 호출](/developer-guide/cross-vm-callback)을 참조하세요. `targetVM`은 QoreChain Native 컨트랙트의 경우 `1`, SVM 프로그램의 경우 `2`입니다(테스트넷, [EVM에서 SVM으로](#evm-to-svm) 참조). `0`은 EVM이며, 브리지는 이를 대상으로 거부합니다. QoreChain Native 대상의 경우 `targetContract`는 컨트랙트의 bech32 주소 문자열이고, `payload`는 컨트랙트의 execute 메시지를 UTF-8 JSON 바이트로 나타낸 것입니다. v3.2.5부터 프리컴파일은 대상의 응답을 `abi.encode(bytes)`로 반환하므로 `abi.decode(ret, (bytes))`로 디코딩하세요.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CrossVMCaller {
    address constant CROSSVM = 0x0000000000000000000000000000000000000901;
    uint8 constant TARGET_QORECHAIN_NATIVE = 1;

    function callQoreChainNative(string calldata contractAddr, bytes calldata executeMsg)
        external
        returns (bytes memory)
    {
        bytes memory data = abi.encodeWithSignature(
            "executeCrossVMCall(uint8,string,bytes)",
            TARGET_QORECHAIN_NATIVE,
            contractAddr,
            executeMsg
        );
        (bool ok, bytes memory ret) = CROSSVM.call(data);
        require(ok, "cross-VM call failed");
        // While the precompile is not active, the call succeeds with empty data
        // and nothing executes; treat an empty reply as a failure.
        require(ret.length > 0, "cross-VM precompile not active or empty reply");
        return abi.decode(ret, (bytes));
    }
}
```

이것은 노드가 디코딩하는 레이아웃이며 `@qorechain/rdk` 인코더가 만드는 레이아웃과 같고, 위의 컨트랙트는 [Multi-VM](/rollups/multi-vm)의 스타터와 일치합니다. v3.3.0 전까지는 프리컴파일을 통해 자금을 첨부할 수 없습니다. 테스트넷에서는 v3.3.0부터 QoreChain Native 대상 호출과 함께 보낸 QOR가 그 호출의 자금이 됩니다(uqor 정수 단위만 가능)(`MsgCrossVMCall` 메시지 경로는 `--funds`를 받습니다). 메인넷에서는 프리컴파일이 활성화되어 있지 않으므로 이 샘플은 현재 아무것도 할 수 없습니다. 테스트넷에서는 다음에 설명하는 허용 목록 범위 안에서 동작합니다. 샘플 컨트랙트 자체는 이 페이지를 위해 배포하지 않았으며, 아래 호출은 `eth_call`로 직접 수행했습니다.

프리컴파일이 활성화된 곳에서는 QoreChain Native 컨트랙트를 즉시 실행하고 결과를 반환합니다. (`@qorechain/rdk` 헬퍼 `encodeCrossVmCalldata`(0.6.0부터 제공)가 calldata를 만듭니다. [Multi-VM](/rollups/multi-vm) 참조.) 가스 비용: **기본 50,000 + 입력 바이트당 4 + 실행 비용**.

### 테스트넷 허용 목록 {#testnet-allowlist}

`qorechain-diana`에서 프리컴파일은 테스트넷 거버넌스가 관리하는 브리지 허용 목록의 대상에만 도달합니다. `GET /qorechain/crossvm/v1/params`는 이를 `bridge_allowed_targets`에 나열합니다. QoreChain Native 컨트랙트는 `cosmwasm:qor1...`로, SVM 프로그램은 `svm:<program>`으로 표시됩니다. 목록은 거버넌스 제안에 따라 변경되므로 실시간으로 읽으세요. 2026년 12월 11일에는 QoreChain Native 컨트랙트 여덟 개와 SVM 프로그램 하나인 System 프로그램(`svm:11111111111111111111111111111111`)이 있었습니다.

2026년 11월 7일에 `executeCrossVMCall(1, target, 0x7b7d)`로 `0x…0901`에 보낸 읽기 전용 `eth_call` 요청 두 건은 두 가지 결과를 보여 줍니다.

* **허용 목록 밖의 대상:** `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted`로 되돌려집니다.
* **허용 목록에 있는 대상:** 호출이 컨트랙트에 도달합니다(빈 `{}` 메시지에 대해 노드가 컨트랙트 자체의 오류를 보고합니다: `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

메인넷에서는 프리컴파일(`0x…0901`)과 크로스 VM 호출이 계속 **꺼져 있으며**, 허용 목록은 비어 있습니다.

### EVM에서 SVM으로(테스트넷) {#evm-to-svm}

v3.2.10부터 테스트넷의 EVM 컨트랙트 또는 계정은 `targetVM` `2`를 사용해 `0x0901`을 통해 허용 목록의 SVM 프로그램을 호출할 수 있습니다.

* **호출 방법.** 값이 없는 일반 `CALL`입니다. `STATICCALL`과 `DELEGATECALL`은 거부됩니다. 호출은 동일 트랜잭션에서 실행되며, EVM이 되돌려지면 SVM 쪽의 효과도 취소됩니다.
* **SVM 쪽에서 서명하는 주체.** 컨트랙트는 자신의 표준(canonical) SVM 주소로 동작하며 그 주소만 서명자로 표시할 수 있습니다.
* **코드가 없는 계정**(EIP-7702 위임이 있는 계정 포함)은 `0x0901`을 나열한 [EVM 윈도우](/developer-guide/evm-window-reference)와, 해당 프로그램을 허용하고 브리지 예산이 있는 [SVM 윈도우](/developer-guide/svm-testnet-v329)가 모두 필요합니다. 브리지 예산은 계정이 직접 SVM 윈도우를 열 때 설정합니다(`--bridge-max-txs`와 `--bridge-max-value`를 사용한 `qorechaind tx pqc open-svm-window`). 예산 없이 열었거나 v3.2.10 이전에 연 윈도우에는 브리지 예산이 없습니다. 대리(on-behalf) 예산은 여기에 절대 사용되지 않습니다.
* **프로그램 고정(pin).** 거버넌스만 업그레이드할 수 있는 프로그램이 아닌 한, 허용 목록 항목은 프로그램의 코드 해시와 배포 슬롯을 고정합니다. 레거시 ABI를 사용하는 프로그램은 거부됩니다.
* **수수료.** 성공한 호출은 EVM 가스에 더해 SVM 정액 수수료(기본 1,400 uqor)와 응답에 대한 바이트당 요금을 지불합니다.
* **서킷 브레이커.** `MsgCrossVMCall`, `MsgExecuteProgram` 또는 `MsgSolanaTransaction`이 꺼져 있는 동안에는 호출이 거부됩니다.

테스트넷에서 확인: 컨트랙트에서는 트랜잭션 `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584`(높이 10,657,956), 두 윈도우를 모두 가진 계정에서는 트랜잭션 `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba`(높이 10,657,933).

### v3.2.7이 크로스 VM 호출에 바꾸는 것 {#v327}

이 변경은 2026년 11월 6일부터 테스트넷에, 2026년 11월 12일부터 메인넷에 적용됩니다(크로스 VM 호출 자체는 메인넷에서 꺼져 있으므로, 메인넷에서는 켜지는 경우에만 의미가 있습니다).

* 대상 VM에서 실패한 호출은 이제 깔끔하게 실패합니다. 그 호출의 실패로 끝나고 큐는 다음 메시지로 계속 진행합니다.
* 형식이 잘못된 대상은 제출 시점에 코드 5, 코드스페이스 `crossvm`으로 거부됩니다.
* 크로스 VM 호출은 더 이상 EVM 프리컴파일 주소를 대상으로 할 수 없습니다.

---

## 메시지 경로 (`MsgCrossVMCall`)

Native 계정과 QoreChain Native 컨트랙트는 `MsgCrossVMCall` 메시지로 크로스 VM 호출을 합니다. 체인이 발신자로부터 소스 레인을 알아내므로, 메시지에는 대상 VM, 대상 컨트랙트, 페이로드, 그리고 선택적 자금만 포함됩니다. 기본적으로 호출은 트랜잭션 내에서 즉시 실행되며, 대상이 실패하면 전체 트랜잭션이 되돌려집니다. `async` 플래그를 지정하면 메시지는 대신 큐에 들어가 이후 블록에서 모듈의 end-block 큐 처리 과정에 의해 처리됩니다(아래 라이프사이클 참조). 위에서 언급했듯이 이 메시지는 메인넷에서 꺼져 있습니다.

### CLI

`tx crossvm call`은 대상 VM(`evm`, `cosmwasm` 또는 `svm`)과 대상 컨트랙트를 위치 인자로 받으며, 페이로드는 hex로 지정합니다. CLI는 소스 VM을 묻지 않습니다. 체인이 상태로부터 호출자의 레인을 도출하며 선언된 필드는 무시합니다(CLI는 메시지가 자체 검증을 통과하도록 자리 표시자 값을 채웁니다):

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

기타 플래그: `--funds <coins>`(QoreChain Native 대상에만 해당)와, 호출을 즉시 실행하는 대신 큐에 넣는 `--async`. `tx.json`은 `tx pqc cosign`으로 서명하고 브로드캐스트하세요([양자내성 서명](/developer-guide/post-quantum-signing) 참조). 수수료 하한은 가스당 0.1 uqor입니다. 호출자 자신의 레인으로 향하는 호출은 거부됩니다(v3.2.3부터). 존재하는 방향은 [누가 무엇을 호출할 수 있는가](#who-can-call-what)를 참조하세요.

### SVM 프로그램용 페이로드 {#svm-payload}

`svm` 대상의 페이로드는 그대로 프로그램에 전달되지 않습니다. 프로그램이 사용할 수 있는 계정을 먼저 나열하고, 그다음 명령 데이터를 담습니다:

| 부분 | 크기 |
| --- | --- |
| 계정 수 | 8바이트, 빅 엔디언 |
| 각 계정: 주소, 그다음 플래그(`1` 서명자, `2` 쓰기 가능) | 32 + 1바이트 |
| 데이터 길이 | 8바이트, 빅 엔디언 |
| 명령 데이터 | 길이가 말하는 만큼의 바이트 |

계정이 없고 데이터가 `hello`이면 `0000000000000000` + `0000000000000005` + `68656c6c6f`가 됩니다:

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

이 배치를 따르지 않는 페이로드(예: 데이터 길이가 틀렸거나 바이트가 남은 경우)는 코드 15(`invalid instruction data`)로 거부됩니다.

:::caution 메인넷에서 비활성화됨
`MsgCrossVMCall`은 서킷 브레이커에 의해 메인넷에서 꺼져 있으므로, 이 명령은 현재 그곳에서 성공할 수 없습니다. (v3.2.3 이전 릴리스 바이너리는 소스 VM이 비어 있어 메시지 자체의 검증에 실패하는 메시지도 만들었으며, 이후 바이너리에서 이 문제가 수정되었습니다.) 테스트넷에서는 [누가 무엇을 호출할 수 있는가](#who-can-call-what)의 규칙 범위 안에서 메시지가 활성화되어 있고 SVM 레인이 열려 있습니다.
:::

---

## 메시지 라이프사이클 {#message-lifecycle}

큐에 들어간 모든 크로스 VM 메시지는 정의된 상태 집합을 거쳐 전환됩니다:

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| 상태         | 설명                                               |
| ------------- | --------------------------------------------------------- |
| **Submitted** | 메시지가 큐에 수락됨                           |
| **Pending**   | 다음 EndBlocker 패스에서 실행 대기 중            |
| **Executed**  | 대상 컨트랙트가 성공적으로 호출됨; 응답 기록됨    |
| **Failed**    | 대상 컨트랙트 실행이 되돌려짐; 오류 기록됨        |
| **Timed Out** | 메시지가 실행 없이 `queue_timeout_blocks`를 초과함 |

v3.2.3부터 실패한 큐 호출은 전체가 롤백됩니다. 해당 `Failed` 기록만 남으며, 실패한 QoreChain Native 호출에 첨부된 자금은 더 이상 컨트랙트로 이동하지 않습니다. 모듈이 비활성화되어 있거나 `MsgCrossVMCall`이 서킷 브레이커에 의해 꺼져 있는 동안에는 큐가 **실행되지 않습니다**. 큐에 있는 메시지는 보류 상태로 남아 있다가, 그 전에 스위치가 풀리지 않으면 타임아웃 시점에 만료됩니다.

### CosmWasm으로의 비동기 호출(v3.2.8) {#async-calls}

릴리스 v3.2.8부터(두 네트워크 모두에 적용. 메인넷에서는 `MsgCrossVMCall`이 현재 일시 중지되어 있습니다) CosmWasm으로의 비동기 호출은 선불로 지불되고 한도와 함께 큐에 들어갑니다.

| `MsgCrossVMCall` 필드 | 의미 |
| ---------------------- | ------- |
| `async_gas_limit` (8)  | 큐 호출을 위해 예약하는 컨트랙트 가스 단위(기본값 500,000) |
| `async_max_factor` (9) | 허용하는 최대 혼잡 계수(기본값 4배). 현재 적용 중인 계수가 이보다 높으면 호출이 거부됩니다 |

- **에스크로.** 발신자는 가스 단위 x 계수 x 가스 가격을 에스크로 계정에 선불로 지불합니다. 기본값에서는 500,000 x 4 x 0.1 uqor, 약 0.2 QOR입니다. 호출이 사용하지 않은 만큼은 실행될 때 환불됩니다.
- **큐 슬롯 수수료.** 호출을 큐에 넣을 때 소액의 슬롯 수수료도 지불합니다.
- **발신자당 보류 호출은 최대 100개.** 하나가 끝나거나 타임아웃될 때까지 추가 호출은 거부됩니다.
- **실패한 호출도 비용이 청구됩니다.** 실패한 호출도 수행한 작업에 대한 비용을 지불합니다.
- **무거운 호출:** 큰 코드를 로드하는 컨트랙트에는 `async_gas_limit`와 `async_max_factor`를 높이세요. cw721 크기의 컨트랙트는 블록 내 첫 호출에서 기본값에 맞지 않습니다.
- **코드에서.** SDK 0.14.0은 각 언어에서 두 필드를 모두 받습니다(TypeScript: `asyncGasLimit`와 `asyncMaxFactor`, 이를 검사하는 `validateCrossVmAsyncGas`. `asyncMaxFactor`는 백만분율이므로 1,000,000이 1배입니다). 또한 페이지로 나뉜 보류 조회의 모든 페이지를 반환합니다. 테스트넷에서는 실행해 보지 않았습니다.

---

## 파라미터

| 파라미터              | 값        | 설명                                    |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | 모듈 수준 스위치(호출 메시지 자체는 메인넷에서 별도로 꺼져 있음) |
| `max_message_size`     | 65,536 bytes | 메시지당 최대 페이로드 크기               |
| `max_queue_size`       | 1,000        | 큐에 대기 중인 최대 메시지 수          |
| `queue_timeout_blocks` | 100          | 처리되지 않은 메시지가 타임아웃되기까지의 블록 수 |

---

## 이벤트

`x/crossvm` 모듈은 다음 이벤트를 방출합니다:

| 이벤트              | 속성                                                          | 설명                           |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | 새 크로스 VM 메시지 제출됨        |
| `crossvm_response` | `message_id`, `status`, 그리고 호출 실패 시 `error`              | 메시지 실행됨(성공 또는 실패) |
| `crossvm_timeout`  | `message_id`                                                        | 메시지가 실행 없이 만료됨     |

WebSocket을 통해 이벤트를 구독하세요:

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## 메시지 조회

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# List pending messages (from v3.2.8 one page of at most 100; follow the next key for more)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **공개 엔드포인트에서는 테스트넷 전용:** 2026년 11월 29일에 공개 테스트넷 EVM 엔드포인트는 `qor_` 네임스페이스를 제공했고, 공개 메인넷 EVM 엔드포인트는 `-32601`(메서드를 찾을 수 없음)을 반환했습니다. [`qor_` 네임스페이스](/api-reference/json-rpc-qor_-namespace)를 참조하세요.

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getCrossVMMessage",
    "params": ["<message-id>"],
    "id": 1
  }'
```

### 응답 형식

```json
{
  "message_id": "crossvm-00000042",
  "source_vm": "cosmwasm",
  "target_vm": "evm",
  "target_contract": "0x1234...abcd",
  "sender": "qor1sender...",
  "payload": "...",
  "status": "executed",
  "result": "0x...",
  "created_height": 12345,
  "executed_height": 12346
}
```

---

## 설계 고려 사항

**원자성:** 동기 호출은 원자적입니다. 어느 한쪽이 실패하면 전체 트랜잭션이 되돌려집니다. 프리컴파일을 통한 호출은 EVM 프레임과 함께 저널에 기록되므로, 호출한 컨트랙트에서 되돌림이 일어나면 QoreChain Native 또는 SVM 쪽도 취소됩니다. 이 프리컴파일은 테스트넷에서만 활성입니다. 비동기 호출은 블록 간에 **원자적이지 않습니다**; `Failed` 및 `Timed Out` 상태를 우아하게 처리하도록 컨트랙트를 설계하세요.

**순서:** 큐의 메시지는 각 EndBlocker 패스 내에서 FIFO로 처리됩니다. 서로 다른 소스 VM 간에 보장된 순서는 없습니다.

**페이로드 인코딩:** 페이로드 형식은 대상 VM에 따라 다릅니다:

* **EVM 대상:** ABI 인코딩된 함수 호출
* **QoreChain Native 대상:** JSON 인코딩된 execute 메시지
* **SVM 대상:** 계정을 포함한 명령으로, 다음 순서로 패킹합니다. 계정 수(8바이트, 빅 엔디언), 이어서 각 계정의 32바이트 주소와 플래그 바이트 하나(1은 서명자, 2는 쓰기 가능), 그다음 명령 데이터의 길이(8바이트, 빅 엔디언)와 데이터. 호출자 자신의 SVM 주소만 서명자로 표시할 수 있으며, 뒤에 남는 바이트는 거부됩니다.

---

## 다음 단계

* [EVM 프리컴파일](/developer-guide/evm-precompiles) — 동기 CrossVM 프리컴파일의 상태 및 계획된 기타 프리컴파일
* [EVM 개발](/developer-guide/evm-development) — QoreChain에서의 Solidity 개발
* [QoreChain Native 개발](/developer-guide/cosmwasm-development) — Rust/Wasm 컨트랙트 개발
* [SVM 개발](/developer-guide/svm-development) — BPF 프로그램 배포
