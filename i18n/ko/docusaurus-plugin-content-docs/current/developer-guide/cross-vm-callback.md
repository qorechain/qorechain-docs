---
slug: /developer-guide/cross-vm-callback
title: 콜백이 있는 크로스 VM 호출
sidebar_label: 콜백이 있는 크로스 VM 호출
---

# 콜백이 있는 크로스 VM 호출

Solidity 컨트랙트는 `0x0000000000000000000000000000000000000901`에 있는 CrossVM 브리지 프리컴파일을 통해 QoreChain Native 컨트랙트나 SVM 프로그램을 호출합니다. v3.3.0부터 이 프리컴파일에는 두 번째 진입점 `executeCrossVMCallWithCallback`이 있습니다. 같은 트랜잭션 안에서 상대 쪽이 자신을 다시 호출할 수 있기를 원하는 컨트랙트를 위한 것입니다. 이 페이지는 언제 사용하는지, 페이로드를 어떻게 만드는지, 그리고 테스트넷에서 실행해 본 컨트랙트와 스크립트를 보여 줍니다.

## 어디에서 라이브인가 {#where-live}

| 네트워크 | 상태 |
| --- | --- |
| 테스트넷 `qorechain-diana` (v3.3.0) | 지금 라이브입니다. 프리컴파일 `0x0901`이 활성화되어 응답합니다. 2026년 12월 21일에 실제 트랜잭션으로 확인했습니다(아래). |
| 메인넷 `qorechain-vladi` | 이 함수는 v3.3.0에 포함되어 있습니다(높이 4,881,500에서 적용됨). EVM에서의 크로스 VM 호출은 별도의 거버넌스 투표가 있기 전까지 메인넷에서 닫혀 있습니다. 프리컴파일 `0x0901`은 활성화되어 있지 않고 브리지 허용 목록은 업그레이드 시점에 비어 있습니다. v3.3.0에 내장되어 있으며, 거버넌스를 통해 메인넷에서 단계적으로 열립니다. |

## 두 함수 {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

두 함수는 같은 인자를 받고 같은 결과를 반환합니다. `targetVM`은 QoreChain Native 컨트랙트이면 `1`, SVM 프로그램이면 `2`입니다. 셀렉터는 각 시그니처의 Keccak-256 해시의 처음 4바이트이며, 둘 다 이 페이지를 위해 다시 계산했습니다.

차이는 한 가지 규칙입니다.

* <strong>`executeCrossVMCall`</strong>: 호출이 실행되는 동안 호출하는 컨트랙트는 중단됩니다. 브리지를 통해 도달한 어떤 것도 그 컨트랙트에 다시 진입할 수 없습니다.
* <strong>`executeCrossVMCallWithCallback`</strong>: 호출하는 컨트랙트가 이 셀렉터를 선택함으로써 자신에게 다시 진입할 수 있다고 선언합니다. 호출이 도달한 QoreChain Native 컨트랙트나 SVM 프로그램은 같은 트랜잭션 안에서 중첩된 EVM 실행으로 이 컨트랙트를 다시 호출할 수 있습니다. 대표적인 사용 예는 스왑 콜백이나 플래시론 콜백입니다.

### 컨트랙트가 명시적으로 선택해야 하는 이유 {#why}

선택은 호출자가 아니라 컨트랙트 자신의 코드가 합니다. 호출자의 `targetVM`이나 메서드 선택을 `executeCrossVMCall`에 그대로 전달하는 컨트랙트는, 호출자가 무엇을 넘기든 다시 진입 가능해지지 않습니다.

콜백을 요청하던 예전 방식, 즉 `executeCrossVMCall`의 `targetVM`에 비트 `0x80`을 설정하는 방식(`0x81` 또는 `0x82`)은 거부됩니다. 테스트넷은 `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable`로 응답합니다(2026년 12월 21일의 읽기 전용 호출). 대신 새 셀렉터를 사용하세요.

### 콜백에도 여전히 적용되는 규칙 {#rules}

콜백은 재진입의 모든 규칙을 따르는 중첩 EVM 실행입니다.

* 브리지 허용 목록과 서킷 브레이커가 적용됩니다.
* 호출하는 계정의 EVM 윈도우가 해당 트랜잭션을 수용해야 합니다.
* 중첩 깊이는 4로 제한되며, 컨트랙트당 크로스 VM 프레임은 하나입니다.
* 중첩 실행은 자기 파괴(self-destruct)할 수 없습니다.
* 콜백은 호출자가 브리지 호출 전에 쓴 스토리지를 보므로, 호출 전에 설정한 재진입 잠금이 유지됩니다. 호출이 반환되면 호출자는 콜백이 쓴 내용을 봅니다. Ethereum에서 재진입 호출 뒤에 그런 것과 같습니다.
* 중첩 실행의 로그는 트랜잭션 영수증에 나타납니다.

Ethereum의 모든 외부 호출과 마찬가지로 컨트랙트를 작성하세요. 먼저 자신의 상태를 갱신하고, 잠금을 걸고, 호출 뒤에 세상이 그대로일 것이라고 가정하지 마세요.

## 대상별 페이로드 {#payload}

### QoreChain Native 대상 {#payload-native}

`targetContract`는 컨트랙트의 bech32 주소(`qor1...`)를 문자열로 넣은 것입니다. `payload`는 컨트랙트의 JSON 실행 메시지를 UTF-8 바이트로 변환한 것입니다. 호출에 첨부하는 자금은 [첨부 금액](#value)에서 다룹니다.

### SVM 대상 {#payload-svm}

`targetContract`는 허용 목록에 나열된 대로의 프로그램입니다(예: System 프로그램 `11111111111111111111111111111111`). `payload`는 계정을 포함한 하나의 명령으로, 다음과 같이 패킹합니다.

1. 계정의 수, 8바이트 빅 엔디언
2. 각 계정마다 32바이트 주소 뒤에 플래그 1바이트(`1` 서명자, `2` 쓰기 가능, `3` 둘 다)
3. 명령 데이터의 길이, 8바이트 빅 엔디언
4. 명령 데이터

서명자로 표시할 수 있는 것은 호출하는 컨트랙트 자신의 SVM 주소뿐입니다. 데이터 뒤에 바이트가 더 있는 페이로드는 거부됩니다. 테스트넷(2026년 12월 21일)에서 System 프로그램으로 보낸 잘못된 형식의 페이로드 두 개(`0x00`, 그리고 계정 수 0 뒤에 잘못된 길이가 붙은 것)는 `svm error 15: invalid instruction data`로 거부되었습니다. 이 셀렉터를 통한 SVM 호출의 성공 사례는 이 페이지를 위해 실행하지 않았습니다. 코드가 없는 계정에 필요한 윈도우와, 이전 셀렉터로 성공한 트랜잭션은 [EVM에서 SVM으로](/developer-guide/cross-vm-interoperability#evm-to-svm)를 참조하세요.

## 호출할 수 있는 대상 {#allowlist}

모든 컨트랙트가 모든 컨트랙트를 호출할 수 있는 것은 아닙니다. 프리컴파일은 거버넌스가 브리지 허용 목록에 올린 대상에만 도달합니다. 라이브로 읽어 보세요.

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

2026년 12월 21일에 테스트넷 목록에는 QoreChain Native 컨트랙트 여덟 개(`cosmwasm:qor1...`)와 System 프로그램(`svm:11111111111111111111111111111111`)이 있었습니다. 목록에 없는 대상은 거부됩니다. 메인넷에서는 업그레이드 시점에 목록이 비어 있습니다.

## 첨부 금액 {#value}

일반 호출에는 자금이 담기지 않습니다. v3.3.0부터 테스트넷에서는 QoreChain Native 대상으로 호출과 함께 보낸 QOR이 호출의 자금이 되며, 정수 `uqor` 단위만 가능합니다(`MsgCrossVMCall` 메시지 경로는 `--funds`를 받습니다. [크로스 VM 상호운용성](/developer-guide/cross-vm-interoperability) 참조). 아래 예제는 아무것도 보내지 않으며, 이 페이지를 위해 금액이 있는 호출은 실행하지 않았습니다.

## 결과 {#result}

프리컴파일은 대상의 응답을 `abi.encode(bytes)`로 반환하므로, Solidity 인터페이스는 `returns (bytes memory)`로 선언하고 컴파일러가 디코딩합니다. QoreChain Native 대상의 경우 이 바이트는 컨트랙트 응답의 `data` 필드입니다. 아래에서 사용하는 대상은 JSON 레코드로 응답하며, 컨트랙트가 이를 저장하고 스크립트가 디코딩했습니다.

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender`는 호출한 컨트랙트이며 `qor1...` 주소로 표시됩니다. 거부되거나 실패한 호출은 `Error(string)` 사유와 함께 되돌려지고, EVM 트랜잭션 어디에서든 되돌려지면 상대 쪽이 한 일도 취소됩니다.

## 동기 호출과 대기열 호출 {#queued}

프리컴파일 경로는 동기적이고 원자적입니다. 모든 일이 사용자의 트랜잭션 안에서 일어납니다. `MsgCrossVMCall` 메시지와 `async` 플래그로 만든 호출은 별도의 경로를 탑니다. 대기열에 들어가 이후 블록에서 실행되므로 원자적이지 않으며 같은 트랜잭션에서 사용자를 다시 호출할 수 없습니다. 한도는 메시지 페이로드 최대 65,536바이트(`max_message_size`)와 100블록의 타임아웃(`queue_timeout_blocks`)이며, 이후 처리되지 않은 메시지는 타임아웃으로 표시됩니다. 두 값 모두 `GET /qorechain/crossvm/v1/params`에서 읽습니다. [메시지 수명 주기](/developer-guide/cross-vm-interoperability#message-lifecycle)를 참조하세요.

## 예제 컨트랙트 {#contract}

이 컨트랙트는 QoreChain Native 컨트랙트에 메모를 기록합니다. 호출 전에 잠금을 걸고 상태를 갱신합니다. Solidity 0.8.24로 컴파일되었고(Foundry `forge build`, 2026년 12월 21일) 테스트넷에 배포되어 호출되었습니다.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

대상은 테스트넷의 `qday-receipts` 컨트랙트이며, 실행 메시지는 `{"record":{"note":"..."}}`(1~140자)입니다. 이 컨트랙트는 EVM을 다시 호출하지 않으므로, 이 실행은 콜백 자체가 아니라 호출과 결과를 보여 줍니다. 콜백에는 EVM을 호출하는 대상이 필요한데, 허용 목록의 컨트랙트 중 그런 것은 없고 테스트넷에서 코드 업로드는 거버넌스 전용이므로, 완전한 콜백 왕복은 이 페이지를 위해 <strong>테스트하지 않았습니다</strong>.

## 테스트넷에서 실행하기 {#run}

EVM 레인은 등록된 양자내성 키와 열린 EVM 윈도우를 가진 계정의 트랜잭션만 받아들입니다. 먼저 [양자내성 키 등록 및 증명](/developer-guide/key-registration)과 [EVM 윈도우](/developer-guide/evm-development#evm-window)를 따르세요. 이 테스트에서는 `qorechaind tx pqc open-evm-window 7200 30 100qor`로 윈도우를 열었습니다. 소량의 QOR을 가진 일회용 키를 사용하세요. 테스트넷 QOR에는 가치가 없습니다. EVM 체인 ID는 `9800`, RPC는 `https://evm-testnet.qore.host`입니다.

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

ethers.js에서는 브리지 호출 자체의 calldata를 시그니처로부터 만듭니다.

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### 테스트넷에서 일어난 일(2026년 12월 21일) {#evidence}

| 단계 | 결과 |
| --- | --- |
| 배포 | 컨트랙트 `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, 트랜잭션 `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, 높이 12,210,446, 사용 가스 698,768 |
| `record` | 트랜잭션 `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, 높이 12,210,466, 상태 성공. `calls()`는 1을 읽었고 `lastResult()`에는 위에 표시된 JSON 레코드가 들어 있었습니다 |
| `record`에 대한 `eth_estimateGas` | 가스 1,012,798 |
| `targetVM` 129로 호출한 이전 셀렉터 | `unsupported target VM type 129`로 거부됨 |

## 가스 한도 설정 {#gas}

크로스 VM 호출은 사용자의 트랜잭션 안에서 두 번째 VM을 실행하므로 직접 측정하세요.

1. 같은 인자로 `eth_estimateGas`(`cast estimate`)를 호출합니다.
2. 가스 한도를 추정값에 여유분을 더해 설정합니다. 위에서는 추정값 1,012,798에 대해 1,250,000을 보냈고, 약 23% 더 많은 값입니다.
3. 트랜잭션 가스 상한 이하로 유지합니다. v3.3.0부터 <strong>16,777,216</strong>입니다([가스 한도](/developer-guide/evm-development#gas-limits) 참조).
4. 수수료 규칙을 기억하세요. 수수료는 사용한 가스와 설정한 가스 한도의 절반 중 더 큰 쪽에 부과됩니다. 한도 1,250,000으로 보낸 위의 `record` 트랜잭션은 사용 가스 625,000을 보고했으며, 이는 한도의 정확히 절반입니다. 한도가 지나치게 높으면 그 절반을 부담하게 됩니다.

## 한계 {#limits}

* 메인넷: 프리컴파일은 업그레이드 시점에 활성화되어 있지 않으며 허용 목록이 비어 있습니다. 거버넌스가 열기 전까지 이 페이지의 어떤 것도 메인넷에서 동작하지 않습니다.
* 대상은 허용 목록에 있어야 하며, 어느 대상이 들어갈지는 거버넌스가 결정합니다.
* 완전한 콜백 왕복, 금액이 첨부된 호출, 콜백 셀렉터를 통한 SVM 호출의 성공 사례는 이 페이지를 위해 실행하지 않았습니다.
* `eth_estimateGas`는 시뮬레이션입니다. 다음 블록의 상태에 의존하는 호출은 실행될 때 더 많은 가스를 사용할 수 있습니다.
