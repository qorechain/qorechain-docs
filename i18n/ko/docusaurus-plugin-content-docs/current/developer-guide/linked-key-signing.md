---
slug: /developer-guide/linked-key-signing
title: "연결된 키: 읽을 수 있는 승인과 EIP-712"
sidebar_label: 연결된 키 서명
---

# 연결된 키: 읽을 수 있는 승인과 EIP-712

<strong>연결된 키</strong>(linked key)는 QoreChain 계정의 소유자가 그 계정에 연결해 둔 지갑 키(예: MetaMask 또는 Phantom)로, 권한 집합, 만료 시점, 지출 규칙 범위 안에서 그 계정에서 지출할 수 있습니다. 모듈 자체에 대해서는 [계정 추상화](/developer-guide/account-abstraction)를 참조하세요.

<strong>v3.3.0</strong>부터 MetaMask 방식의 연결된 키(20바이트 Ethereum 주소)는 더 이상 내용을 알 수 없는 32바이트 다이제스트에 서명하지 않습니다. 무엇을 승인하는지 알려 주는 <strong>읽을 수 있는 텍스트</strong>에 서명하거나, 같은 필드를 담은 <strong>EIP-712 타입 데이터</strong>에 서명합니다. 다이제스트만 서명한 경우에는 코드스페이스 `abstractaccount`, 코드 `11`로 거부됩니다.

:::danger 메인넷에서는 추상 계정이 꺼져 있습니다
2026년 12월 20일 확인: `GET https://api.qore.host/qorechain/abstractaccount/v1/config`는 `qorechain-vladi` 메인넷에서 `enabled: false`를 반환하며, v3.3.0 업그레이드로도 이 값은 바뀌지 않습니다. 모듈을 켤 수 있는 것은 거버넌스 결정뿐입니다. `qorechain-diana` 테스트넷에서는 같은 경로가 `enabled: true`를 반환하며, 테스트넷은 몇 주 전부터 v3.3.0을 실행하고 있습니다. 아래 내용은 지금 테스트넷에서 모두 시도해 볼 수 있습니다. 메인넷에서는 거버넌스가 모듈을 켠 뒤에야 적용됩니다.
:::

## 바뀐 이유

브라우저 지갑은 32바이트 다이제스트를 16진수 문자열로 보여 줍니다. 악의적인 사이트가 사용자에게 이런 다이제스트에 서명하도록 요청한 뒤, 그 키의 지출 규칙 한도까지 연결된 계정에서 지출할 수 있었습니다. 읽을 수 있는 텍스트에 서명하면 작업, 수신자, 금액, 논스가 사용자의 눈앞에 표시됩니다.

## 어디에서 라이브인가

| 항목 | 테스트넷 `qorechain-diana` (v3.3.0) | 메인넷 `qorechain-vladi` |
| --- | --- | --- |
| 추상 계정 | 켜짐(`enabled: true`) | 꺼짐(`enabled: false`), 거버넌스로만 변경 |
| 프로토콜 기능 `aa-eth-sign-typed`(20바이트 Ethereum 주소 키가 읽을 수 있는 텍스트 또는 EIP-712에 서명) | 활성화됨 | v3.3.0 업그레이드로 켜짐(업그레이드 전에는 아직 목록에 없음) |
| 프로토콜 기능 `aa-ed25519-sign-readable`(Phantom, ed25519) | 목록에 있음, <strong>준비 단계(staged), 활성화되지 않음</strong> | 라이브 아님 |
| 33바이트 secp256k1 키 | 다이제스트에 서명 | 다이제스트에 서명 |

스위치는 직접 읽어 확인할 수 있습니다.

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

2026년 12월 20일에 테스트넷은 `aa-eth-sign-typed`에 대해 `enabled: true, staged: false`, `aa-ed25519-sign-readable`에 대해 `enabled: false, staged: true`로 응답했습니다. 메인넷 목록에는 아직 `aa-eth-sign-typed`가 없었으며, 이는 업그레이드 전의 상태입니다.

## 키는 어떤 형태에 서명하나요?

| 연결된 키 | 형태 |
| --- | --- |
| 20바이트 Ethereum 주소(MetaMask) | `personal_sign`으로 서명하는 읽을 수 있는 텍스트, 또는 `eth_signTypedData_v4`로 서명하는 EIP-712 타입 데이터. 다이제스트만 서명하는 경우는 없음 |
| ed25519(Phantom) | 현재는 다이제스트. ed25519용 읽을 수 있는 텍스트(UTF-8 텍스트에 대한 `signMessage`)는 v3.3.0에 내장되어 있지만 스위치가 준비 단계이므로 라이브가 아닙니다. |
| 33바이트 secp256k1 | 다이제스트 |

키 연결 메시지("QoreChain authenticator link v1", [계정 추상화](/developer-guide/account-abstraction#link-text) 참조)는 이미 읽을 수 있었으므로 바뀌지 않습니다.

## 네트워크에 어떤 형태를 원하는지 물어보기

지갑이나 dApp은 추측해서는 안 됩니다. `@qorechain/sdk`(0.16.1)의 `resolveAuthorizationForm`은 프로토콜 기능을 읽어 키에 대해 `"readable"` 또는 `"digest"`로 답합니다. 네트워크에 물어볼 수 없으면 `ProtocolFeaturesUnavailableError`를 던집니다.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

2026년 12월 20일 테스트넷에서 이 세 호출의 출력은 `readable`, `digest`, `digest`였습니다. 지갑 빌더(`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`)는 `rest` 옵션을 받아 대신 물어보거나, 명시적인 `authorizationForm: "readable" | "digest"`를 받습니다.

## 읽을 수 있는 텍스트

줄은 `\n` 하나로 연결하며 마지막 줄바꿈은 없고 UTF-8입니다.

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

다이제스트는 체인이 항상 검증해 온 것과 같습니다(체인, 계정, 키, 전체 호출 데이터, 논스에 바인딩됩니다). 상세 줄은 지갑이 표시하는 내용입니다. 체인은 메시지로부터 텍스트를 다시 만들어 그 위의 서명을 검증하므로, 모든 값이 메시지와 정확히 일치해야 합니다.

| 레인(메시지) | `action` | 상세 줄 |
| --- | --- | --- |
| Native (`MsgExecuteCosmos`) | `send` | `to`, `amount`(정규화된 코인 문자열), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, `to`가 비어 있으면 `evm deploy` | `to`(0x 주소, 또는 `none (contract creation)`), `<QOR> QOR (<wei> wei)` 형식의 `value`, `data`(`none`, 또는 `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

MetaMask 키는 `personal_sign`(텍스트에 대한 EIP-191)으로 서명하며, 서명은 65바이트입니다.

### EIP-712 형태

`eth_signTypedData_v4`용 타입 데이터로 표현한 같은 필드입니다.

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "name", "type": "string" },
      { "name": "version", "type": "string" }
    ],
    "QoreChainAuthorization": [
      { "name": "action", "type": "string" },
      { "name": "chain", "type": "string" },
      { "name": "account", "type": "string" },
      { "name": "details", "type": "string" },
      { "name": "digest", "type": "bytes32" }
    ]
  },
  "primaryType": "QoreChainAuthorization",
  "domain": { "name": "QoreChain", "version": "1" },
  "message": {
    "action": "send",
    "chain": "qorechain-diana",
    "account": "qor1...",
    "details": "to: qor1...\namount: 1500000uqor\nnonce: 4",
    "digest": "0x..."
  }
}
```

`details`는 상세 줄을 `\n`으로 연결한 것입니다. 도메인에는 `chainId`가 없으므로 MetaMask는 연결된 어느 네트워크에서든 서명합니다. 체인 id는 메시지 필드입니다.

## 실습 예제: 전송용 텍스트 만들기

이 스크립트는 `MsgExecuteCosmos` 전송용 텍스트를 만듭니다. 서명도 자금도 필요하지 않습니다. `@qorechain/sdk` 0.16.1의 `authorizationText`와 뷰 헬퍼를 사용합니다.

```ts
import { authorizationText, cosmosAuthorizationView, cosmosAuthSignBytes } from "@qorechain/sdk";

const chainId = "qorechain-diana";
const account = "qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"; // the account the key is linked to
const pubkey = new Uint8Array(20).fill(0xab);                   // the linked 20-byte address
const to = "qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q";

const digest = cosmosAuthSignBytes({ chainId, account, pubkey, to, amount: "1500000uqor", nonce: 4 });
const view = cosmosAuthorizationView({ to, amount: "1500000uqor", nonce: 4 });
console.log(authorizationText({ view, chainId, account, digest }));
```

2026년 12월 20일에 실행한 실제 출력이며, MetaMask가 사용자에게 보여 주는 내용과 정확히 같습니다.

```text
QoreChain authorization v1
action: send
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q
amount: 1500000uqor
nonce: 4
digest: 0x175676412947958b4b4a1cdd8a31e7285a0f115a31021053e36673b627b5f68d
```

1.5 QOR의 EVM 전송(`evmAuthorizationView`와 `evmAuthSignBytesV2`, 가스 한도 100000, 논스 0, 호출 데이터 없음)의 텍스트는 다음과 같습니다.

```text
QoreChain authorization v1
action: evm call
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: 0x00000000000000000000000000000000000000c1
value: 1.5 QOR (1500000000000000000 wei)
data: none
gas limit: 100000
nonce: 0
digest: 0x07ad48e0435ed93d50de5598df10adcdf5490a3ec25d577599587edfd1f019f7
```

## 서명과 전송

1. 키의 시퀀스를 읽습니다: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. 네트워크에 형태를 물어봅니다(`resolveAuthorizationForm`).
3. 같은 값으로 다이제스트를 만든 다음 텍스트(또는 타입 데이터)를 만들어 사용자에게 보여 줍니다.
4. 지갑으로 서명하고 서명을 메시지에 넣습니다. SDK에서는 `buildMetaMaskExecuteCosmos`와 `buildMetaMaskExecuteEvm`이 `personal_sign`으로 2단계부터 4단계까지 처리합니다. EIP-712의 경우 타입 데이터에 직접 서명하고 서명을 `executeCosmosMsg` 또는 `executeEvmMsg`에 전달하세요.
5. 릴레이어가 메시지를 자신의 하이브리드 서명 트랜잭션으로 감싸 브로드캐스트합니다. [계정 추상화](/developer-guide/account-abstraction#execute-messages)를 참조하세요.

클라이언트 지원 현황은 SDK 릴리스에서 보고된 내용이며, 위의 TypeScript 헬퍼 외에는 이 페이지를 위해 실행하지 않았습니다. `@qorechain/sdk` 0.16.1과 `@qorechain/wallet-adapter` 0.6.3(`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`)은 읽을 수 있는 형태에 서명합니다. 다른 SDK에는 텍스트 빌더와 읽을 수 있는 형태 검사가 있습니다(Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable`, Go `authenticator.AuthorizationIsReadable`, Rust `authorization::authorization_is_readable`, Java `Authorization.isReadable`).

## 키별 논스

`nonce`는 모듈이 보관하는, 계정에 대한 <strong>연결된 키의 인증자 시퀀스</strong>입니다. 계정의 EVM 논스(`eth_getTransactionCount`)도, Cosmos 계정 시퀀스도 <strong>아닙니다</strong>. 0에서 시작하며, 서명이 수락된 뒤에 실패한 경우를 포함해 승인이 수락될 때마다 증가합니다. 서명하기 전에 매번 `auth_nonce`에서 읽으세요.

## 오류

코드스페이스 `abstractaccount`:

| 코드 | 의미 | 대응 |
| --- | --- | --- |
| `5` | 지출 한도 초과 | 다음 UTC 날짜까지 기다리거나 규칙을 높입니다 |
| `6` | 인증자 만료 | 키를 다시 연결합니다 |
| `8` | 잘못된 지출 규칙 | 규칙을 수정합니다 |
| `9` | 모듈 비활성화(메인넷) | 이 네트워크에서는 연결된 키를 사용할 수 없습니다 |
| `10` | 권한 거부 | 키에 권한이 없거나, 메시지가 키 관리 메시지입니다 |
| `11` | 리플레이 바인딩 불일치 | 오래된 논스이거나, <strong>또는</strong> 읽을 수 있는 형태가 필요한데 다이제스트에 서명한 경우입니다. 논스를 다시 읽고 `resolveAuthorizationForm`에 물어본 뒤 다시 서명하세요 |
| `21` | 서킷 브레이커가 메시지를 중지함 | 해제될 때까지 기다립니다 |

서명이 수락된 뒤의 실패는 코드 0과 `success=false`, 이벤트 `abstractaccount_execution_failed`로 돌아옵니다. [계정 추상화](/developer-guide/account-abstraction#link-execution-result)를 참조하세요.

## 테스트한 내용

2026년 12월 20일에 테스트넷(`qorechain-diana`, v3.3.0)에서 `@qorechain/sdk` 0.16.1과 MetaMask 방식 키 역할의 일회용 `ethers` 지갑으로 실행했습니다. 계정 소유자가 릴레이어 역할도 했습니다. 연결된 키는 `send`와 `evm` 권한, 3시간 만료, 지출 규칙(트랜잭션당 1,000,000 uqor, 일일 5,000,000 uqor, `uqor`만 허용)을 가졌습니다. 각 키는 `linkAuthenticatorMsgs`로 연결했습니다.

| 단계 | 결과 |
| --- | --- |
| 모듈 설정, 프로토콜 기능 목록, `resolveAuthorizationForm`, 텍스트 빌더 | 위에 표시된 대로 |
| 키 연결(소유자가 서명한 한 트랜잭션에 규칙과 인증자) | 코드 0, 높이 12,210,309, 해시 `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| <strong>다이제스트만</strong> 서명한 `MsgExecuteCosmos`(논스 0) | 어떤 블록에도 들어가기 전, 시뮬레이션 중에 거부됨: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. 오류는 `abstractaccount` 코드 11에 등록된 텍스트를 담고 있습니다. 키의 논스는 0으로 유지되었습니다. |
| `personal_sign`으로 읽을 수 있는 텍스트에 서명한 `MsgExecuteCosmos`(논스 0, 1000 uqor) | 코드 0, `success: true`, 높이 12,210,312, 해시 `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| EIP-712 타입 데이터를 사용한 `MsgExecuteCosmos`(논스 1, 1000 uqor) | 코드 0, `success: true`, 높이 12,210,314, 해시 `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| 읽을 수 있는 텍스트를 사용한 `MsgExecuteEVM`(논스 2, 0.000001 QOR, 가스 한도 100000) | 코드 0, `success: true`, EVM 가스 21,000, 높이 12,210,317, 해시 `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

키의 논스는 수락된 세 번의 실행 뒤에 0, 1, 2, 그리고 3으로 읽혔고, 거부된 다이제스트에서는 움직이지 않았습니다. 이는 이것이 EVM 논스가 아니라 키별 시퀀스임을 확인해 줍니다.

<strong>테스트하지 않은 것:</strong> EIP-712를 사용한 EVM 레인(타입 데이터는 Cosmos 레인에서만 실행), 별도의 릴레이어 계정(소유자와 릴레이어가 같은 계정), 키 철회(3시간 후 만료됨), 라이브가 아닌 ed25519의 읽을 수 있는 형태. Python, Go, Rust, Java 헬퍼는 실행하지 않았습니다.
