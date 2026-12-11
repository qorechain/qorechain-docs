---
slug: /sdk/guides/cross-vm
title: 크로스-VM 가이드
sidebar_label: 크로스-VM
sidebar_position: 4
---

# 크로스-VM 가이드

QoreChain은 **EVM, SVM, QoreChain Native을 나란히** 실행하며, `x/crossvm` 모듈을 통해
한 VM의 호출자가 다른 VM의 코드를 호출할 수 있습니다. 모든 방향이 존재하는 것은 아닙니다.
[누가 무엇을 호출할 수 있는가](/developer-guide/cross-vm-interoperability#who-can-call-what)를 참조하세요. SDK는 이러한
호출을 빌드, 서명, 브로드캐스트하기 위한 고수준 `createCrossVMClient` 헬퍼를 제공하며,
여러 호출을 **하나의 트랜잭션**으로 묶는 것도 포함됩니다.
메시지 상태를 추적하기 위한 타입이 지정된 읽기 헬퍼도 제공합니다. *EVM 내부에서* 시작되는
호출은 `@qorechain/evm`의 **크로스-VM 브리지 프리컴파일**을 통해 온체인에서 실행됩니다.

:::caution 현재 작동하는 것
- **메인넷**에서는 크로스-VM 호출을 할 수 없습니다. `MsgCrossVMCall`은 체인의 서킷
  브레이커에 의해 꺼져 있고
  (`GET /cosmos/circuit/v1/disable_list`에 `/qorechain.crossvm.v1.MsgCrossVMCall`이
  나열됩니다), EVM 브리지 프리컴파일은 활성화되어 있지 않으며(
  [EVM 프리컴파일](/developer-guide/evm-precompiles#network-status) 참조), 브리지
  허용 목록은 비어 있고 SVM 레인은 닫혀 있습니다(2026년 11월 29일 확인).
- **테스트넷**에서는 메시지가 활성화되어 있고, 프리컴파일은 허용 목록과 함께 활성화되어 있으며,
  SVM 레인이 열려 있습니다. 20바이트 네이티브 계정은 QoreChain Native, EVM, SVM을 호출할 수
  있습니다. QoreChain Native 컨트랙트는 EVM을 호출할 수 있지만 SVM은 호출할 수 **없으며**, SVM
  프로그램은 다른 VM을 호출할 수 없습니다. 이 메시지를 사용하는 SVM 호출은 계정 자신의
  메시지여야 하며(authz 권한 부여로 보낼 수 없음) 자금을 실을 수 없습니다.
- QoreChain Native 업로드와 인스턴스화는 허가제입니다(메인넷에는 컨트랙트가 없으며,
  테스트넷에서는 인스턴스화가 열려 있습니다).
- 공개 게이트웨이는 아래의 타입이 지정된 읽기 헬퍼가 호출하는 REST 경로를 제공합니다.
  이 페이지를 위해 헬퍼를 그 경로에 대해 실행하지는 않았습니다. 타입이 지정된 쿼리 클라이언트
  (`connectQueryClients(rpc).crossvm`)는 합의 RPC를 통해 읽습니다.
- 모든 Native 경로 트랜잭션과 마찬가지로, 크로스-VM 호출도 하이브리드 서명을 담아야
  합니다. 서명 클라이언트를 계정의 키쌍과 함께 연결하면
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 이상) 크로스-VM 클라이언트가
  하이브리드로 서명합니다([계정 및 PQC 서명](/sdk/concepts/accounts-pqc#hybrid-signing) 참조).
  0.9.0 이전 릴리스는 클래식 방식으로 서명하므로 공개 네트워크가 이를 거부합니다.
:::

## 통합 크로스-VM 호출

`createCrossVMClient`는 `MsgCrossVMCall`(타입 URL
`/qorechain.crossvm.v1.MsgCrossVMCall`)을 래핑하므로, `{ typeUrl,
value }`를 직접
손으로 빌드하거나 페이로드를 직접 인코딩할 필요가 없습니다. 클라이언트의 sender는 연결된
`TxClient`의 주소이며, `sourceVm`은 기본적으로 `"evm"`이며, 대상이 EVM이면 `"cosmwasm"`입니다(SDK
0.15.0. 이전 릴리스에서 EVM을 대상으로 할 때는 직접 설정하세요).

```ts
import { createClient, createCrossVMClient } from "@qorechain/sdk";

const client = createClient({ network: "testnet", endpoints: { rpc, rest } });
const tx = await client.connectTx(signer, { pqcKeypair }); // hybrid-signed (SDK 0.9.0)
const xvm = createCrossVMClient(tx);

// Call an EVM contract from a native account — the payload is ABI-encoded.
const { messageId, result } = await xvm.call({
  sourceVm: "cosmwasm",
  targetVm: "evm",
  targetContract: "0xToken",
  evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 1n] },
});
```

`VMType`은 `"evm" | "cosmwasm" | "svm"` 중 하나입니다(`VM_TYPES` 배열로도
내보내집니다).

### VM별 페이로드 인코딩

호출마다 정확히 **하나의** 페이로드 형태를 선택하세요:

| 형태 | 인코딩 |
|---|---|
| `{ payload: Uint8Array \| Hex }` | 원시 바이트, 변경 없이 그대로 전달 |
| `{ evm: { abi, functionName, args } }` | viem의 `encodeFunctionData`로 ABI 인코딩(셀렉터 + 인자) |
| `{ cosmwasm: object }` | `JSON.stringify` 후 UTF-8 바이트(QoreChain Native execute-msg 관례) |
| `{ svm: { data: Uint8Array \| Hex } }` | 원시 바이트(SVM 명령어 blob) |

SVM 대상의 경우 `svm.data`는 인코딩된 명령 그 자체이며 SDK는 이를 변경 없이 그대로 전달합니다. 다음 순서로 구성하세요: 계정 수(8바이트, 빅 엔디언), 계정마다 32바이트 주소와 플래그 1바이트(1은 서명자, 2는 쓰기 가능), 명령 데이터의 길이(8바이트, 빅 엔디언), 데이터. [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what)을 참고하세요.

EVM 경로는 `viem`을 지연 임포트하므로, 선택적 `viem` 피어는 실제로 `{ evm: ... }`
페이로드를 사용할 때만 필요합니다.

### 빌드 전용(오프라인)

`buildCall`은 브로드캐스트하지 않고 `EncodeObject`를 반환합니다 — 검사, 직접 배칭,
또는 다른 곳에서의 서명에 유용합니다. (EVM 페이로드는 비동기적으로 ABI 인코딩되므로,
그런 경우에는 `call`/`callAtomic`을 사용하거나 미리 인코딩하여 `{ payload }`를
전달하세요.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## 하나의 트랜잭션에 여러 호출 담기

`callAtomic`은 여러 `MsgCrossVMCall` 메시지를 단일 서명 아래의 **하나의 트랜잭션 본문**으로
묶습니다. 기본값인 동기 호출에서는 모두 함께 처리되거나 전혀 처리되지 않습니다
(큐에 넣는 `async` 호출은 블록 간에 원자적이지 않습니다). 각 호출은 발신자가 할 수 있는
방향이어야 합니다. [누가 무엇을 호출할 수 있는가](/developer-guide/cross-vm-interoperability#who-can-call-what)를
참조하세요. 예제는 네이티브 계정에서 EVM과 QoreChain Native를 호출합니다:

```ts
const { messageIds, result } = await xvm.callAtomic([
  {
    targetVm: "evm",
    targetContract: "0xToken",
    evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 2n] },
  },
  { targetVm: "cosmwasm", targetContract: "qor1c...", cosmwasm: { ping: {} } },
]);
```

## 메시지 다시 읽기

`getMessage`는 id로 크로스-VM 메시지를 읽으며, 타입이 지정된 쿼리 클라이언트를 우선
사용하고 `qor_getCrossVMMessage` JSON-RPC 메서드(공개 메인넷 EVM 엔드포인트는 이를 제공하지
않습니다)로 폴백합니다. 컨센서스 RPC를 통해 읽는, 타입이 지정된 쿼리 클라이언트를
전달하세요:

```ts
import { connectQueryClients } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const queries = connectQueryClients(rpcClient);
const reader = createCrossVMClient(tx, { query: queries.crossvm });

const msg = await reader.getMessage(messageId);

// Module parameters and the pending queue, over the same typed client:
const params = await queries.crossvm.params();
const pending = await queries.crossvm.pendingMessages();
```

## 크로스-VM 메시지 상태 읽기

`@qorechain/sdk`는 `x/crossvm` 위의 타입이 지정된 REST 래퍼를 내보냅니다. 이들은
`/qorechain/crossvm/v1/{message/{id},pending,params}`를 호출하며, 공개 게이트웨이
`api.qore.host`와 `api-testnet.qore.host`가 이 경로를 제공합니다. 이 페이지를 위해
래퍼를 그 경로에 대해 실행하지는 않았습니다. 실패하면 위의 `connectQueryClients`를 사용하세요.

```ts
import {
  createClient,
  getCrossVmMessage,
  getPendingCrossVmMessages,
  getCrossVmParams,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// A single message by id.
const msg = await getCrossVmMessage(client.rest, messageId);

// Pending messages. On a network running v3.2.8 or later the route is paginated
// (at most 100 per page) and `payload_hex` is cut to 1,024 bytes in the list:
// read the full payload with getCrossVmMessage.
const pending = await getPendingCrossVmMessages(client.rest);

// Module parameters.
const params = await getCrossVmParams(client.rest);
```

이들은 타입이 지정된 형태를 반환합니다: `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse`, `CrossVmParamsResponse`.

`qor_` JSON-RPC 네임스페이스를 제공하는 노드에서는 이를 통해 메시지를 읽을 수도
있습니다:

> **공개 엔드포인트에서는 테스트넷 전용:** 2026년 11월 29일에 공개 테스트넷 EVM 엔드포인트는 `qor_` 네임스페이스를 제공했고, 공개 메인넷 EVM 엔드포인트는 `-32601`(메서드를 찾을 수 없음)을 반환했습니다. [`qor_` 네임스페이스](/api-reference/json-rpc-qor_-namespace)를 참조하세요.

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## EVM 브리지 프리컴파일

EVM에서 시작하는 호출은 `@qorechain/evm`에 노출된 크로스-VM 브리지 프리컴파일을 통해
온체인에서 실행됩니다:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **메인넷에서는 활성화되지 않음, 테스트넷에서는 활성화됨.** 크로스-VM 브리지
> 프리컴파일은 메인넷의 활성 목록에 없으므로 그곳에서 `0x…0901` 호출은 빈 데이터를
> 반환하고 아무것도 라우팅하지 않습니다. 테스트넷의 목록에는 들어 있습니다(2026년 11월 7일 확인).
> 2026년 11월 7일에 이에 대한 읽기 전용 `eth_call`은 허용 목록에 있는 컨트랙트에 도달했고 그 밖의 대상은 거부되었습니다("is not allowlisted").
> [EVM 프리컴파일: 네트워크 상태](/developer-guide/evm-precompiles#network-status)를
> 참조하세요.

활성화된 곳(현재는 테스트넷)에서는 Solidity 컨트랙트(또는 viem)가 해당 주소의 프리컴파일을
호출하여 허용 목록의 QoreChain Native 컨트랙트나 SVM 프로그램을 같은 트랜잭션에서 실행합니다(
[EVM에서 SVM으로](/developer-guide/cross-vm-interoperability#evm-to-svm) 참조). 전체 프리컴파일
목록은 [EVM 가이드](/sdk/guides/evm)를 참고하세요.
