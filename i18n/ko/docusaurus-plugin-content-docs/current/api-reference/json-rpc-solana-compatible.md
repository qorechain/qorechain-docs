---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Solana 호환
sidebar_label: JSON-RPC — Solana 호환
sidebar_position: 4
---

# JSON-RPC — Solana 호환

QoreChain은 SVM(Solana Virtual Machine) 런타임을 통해 Solana 호환 JSON-RPC 인터페이스를 제공하여, 기존 Solana 툴링 및 SDK가 QoreChain과 네이티브하게 상호작용할 수 있도록 합니다.

:::caution SVM 트랜잭션: 메인넷에서는 닫혀 있고 테스트넷에서는 열려 있음
`qorechain-vladi` 메인넷에서 SVM 레인은 **닫혀 있습니다**. 2026년 11월 29일에 `GET /qorechain/svm/v1/params`는 `enabled` `false`를 표시했으며, `x/svm` 트랜잭션은 직접 운영하는 노드를 통하더라도 `code 11, "SVM module is disabled"`로 거부됩니다. 아래 표의 읽기 계열 메서드(예: `getBalance`, `getAccountInfo`)는 공개 엔드포인트에서 응답합니다. `qorechain-diana` 테스트넷에서는 레인이 **열려 있습니다**(`enabled` `true`, 같은 날짜). 릴리스 v3.2.9 이상에서 `sendTransaction`을 포함해 Solana 트랜잭션을 보내는 방법은 [테스트넷의 SVM](/developer-guide/svm-testnet-v329)에 설명되어 있습니다.
:::

## 연결

| 전송 방식 | 주소 |
| --------- | ------------------------- |
| HTTP (자체 노드) | `http://127.0.0.1:8899`   |
| HTTPS (공개, 메인넷, 읽기 전용) | `https://svm.qore.host` |
| HTTPS (공개, 테스트넷) | `https://svm-testnet.qore.host` |

JSON-RPC 서버는 **`qorechaind start`에 의해 시작**되며 **기본적으로 활성화**되어 있고, `127.0.0.1:8899`에서 리스닝합니다. `app.toml`의 `[svm-rpc]` 섹션(`enable` + `address`)을 통해 설정합니다. 새로 시작한 노드는 이 인터페이스를 이미 제공하므로 별도의 프로세스가 필요하지 않습니다. 공개 메인넷 엔드포인트는 **읽기 전용**입니다.

:::note
체인 버전 **v3.1.82** 기준, SVM 인터페이스는 계정의 **네이티브 QOR 잔액**을 제공합니다 — Cosmos 및 EVM 인터페이스에서 보이는 것과 동일한 통합 자금이며, **lamport** 단위로 표시됩니다(9자리 소수; **1 uqor = 1,000 lamport**). [SVM 인터페이스의 네이티브 QOR](/developer-guide/svm-development#native-qor)을 참고하십시오.
:::

---

## 메서드

| 메서드                              | 파라미터               | 설명                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey` (base58 문자열) | 계정 데이터, 소유자, lamport, executable 플래그를 반환     |
| `getBalance`                        | `pubkey` (base58 문자열) | 지정한 공개 키의 네이티브 QOR 잔액을 lamport 단위로 반환 |
| `getSignaturesForAddress`           | `address` (base58 문자열) | 해당 주소와 관련된 트랜잭션 서명을 반환(입금 감지) |
| `getSlot`                           | 없음                     | 현재 슬롯 번호를 반환                                |
| `getMinimumBalanceForRentExemption` | `dataLength` (정수)   | 지정한 데이터 크기에 대한 렌트 면제 최소 잔액을 반환 |
| `getVersion`                        | 없음                     | 노드 소프트웨어 버전을 반환                              |
| `getHealth`                         | 없음                     | 노드 상태를 반환(정상이면 `"ok"`)                 |
| `getBlockHeight`                    | 없음                     | 현재 블록 높이를 반환                                |
| `getLatestBlockhash`                | 없음                     | 최근 블록해시와 `lastValidBlockHeight`를 반환          |
| `getRecentBlockhash`                | 없음                     | `getLatestBlockhash`의 레거시 형태                            |
| `getFeeForMessage`                  | `message` (base64)       | 메시지의 수수료(lamport)를 반환                                |
| `getMultipleAccounts`               | `pubkeys` (배열)        | 한 번의 호출로 여러 계정을 반환                                |
| `getProgramAccounts`                | `programId` (base58)     | 프로그램이 소유한 계정을 반환                                  |
| `getTokenAccountsByOwner`           | `owner`, 필터          | 소유자의 토큰 계정을 반환                                      |
| `getTokenAccountsByDelegate`        | `delegate`, 필터       | 위임자의 토큰 계정을 반환                                      |

이 표와 아래의 확인 결과는 릴리스 v3.2.9 이전의 것입니다. 테스트넷의 트랜잭션 메서드는 [테스트넷의 SVM](/developer-guide/svm-testnet-v329)을 참조하십시오. 해당 확인에서 `getEpochInfo` 같이 이 목록에 없는 메서드는 `-32601 method not found`를 반환했습니다(`https://svm.qore.host`와 `https://svm-testnet.qore.host`에서 2026년 10월 23일에 확인했고, `getEpochInfo`는 2026년 11월 7일 테스트넷에서 다시 확인). **테스트넷, v3.2.7:** `getGenesisHash`가 응답하며(2026년 11월 7일에 `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj`를 반환), `getVersion`은 `qorechain-chain-id`, `qorechain-cluster`(Wallet Standard 체인 id로, `solana:` 뒤에 제네시스 해시의 첫 32자가 붙음), `qorechain-genesis-hash`도 함께 보고합니다. 같은 식별 정보가 REST의 `GET /qorechain/svm/v1/cluster_info`로도 제공됩니다([REST / gRPC 엔드포인트](/api-reference/rest-grpc-endpoints#svm-cluster-info) 참조). 메인넷(v3.2.6)에서는 `getGenesisHash`가 여전히 `-32601`로 응답하고 `getVersion`에는 `solana-core`와 `feature-set`만 있습니다(2026년 11월 7일 확인). 메인넷에서는 SVM 레인이 계속 꺼져 있습니다. 그곳에서 이 식별 정보는 지갑이 클러스터를 인식하게 해줄 뿐 트랜잭션을 활성화하지는 않습니다. v3.2.2부터 RPC 및 gRPC 쿼리의 base58 주소는 정규 형식이어야 하며 길이가 제한됩니다. 형식이 잘못된 주소는 거부됩니다. `getTransaction`은 허용되지만 현재 `result` 필드가 없는 엔벨로프로 응답하므로 의존하지 마십시오. `getSlot`이 보고하는 슬롯은 체인의 블록 높이를 따라갑니다.

---

## 응답 형식

모든 응답은 JSON-RPC 2.0 사양을 따릅니다. 온체인 상태를 참조하는 응답에는 현재 `slot`을 담은 `context` 객체가 포함됩니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": { ... }
  }
}
```

---

## 예시

### getAccountInfo

**요청:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getAccountInfo",
    "params": [
      "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
      { "encoding": "base64" }
    ],
    "id": 1
  }'
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": {
      "data": ["AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "base64"],
      "executable": false,
      "lamports": 1000000000,
      "owner": "11111111111111111111111111111111",
      "rentEpoch": 0
    }
  }
}
```

### getBalance

**요청:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T"],
    "id": 2
  }'
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": 1000000000
  }
}
```

### getVersion

**요청:**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getVersion",
    "params": [],
    "id": 3
  }'
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "solana-core": "1.18.0-qorechain",
    "feature-set": 0
  }
}
```

버전 문자열 `1.18.0-qorechain`은 QoreChain SVM 런타임에서 실행되는 Solana 1.18.0 RPC 인터페이스와의 호환성을 나타냅니다.

---

## @solana/web3.js 연동

기존 Solana 애플리케이션은 `Connection` 객체를 로컬 SVM 엔드포인트로 지정하여 QoreChain에 연결할 수 있습니다.

```javascript
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";

const connection = new Connection("http://127.0.0.1:8899", "confirmed");

// Check version
const version = await connection.getVersion();
console.log("Node version:", version["solana-core"]);

// Get balance
const pubkey = new PublicKey("4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T");
const balance = await connection.getBalance(pubkey);
console.log("Balance:", balance / LAMPORTS_PER_SOL);

// Get slot
const slot = await connection.getSlot();
console.log("Current slot:", slot);

// Get account info
const accountInfo = await connection.getAccountInfo(pubkey);
if (accountInfo) {
  console.log("Owner:", accountInfo.owner.toBase58());
  console.log("Executable:", accountInfo.executable);
  console.log("Data length:", accountInfo.data.length);
}
```

---

## 참고 사항

- **주소 형식**: SVM 계정은 base58로 인코딩된 공개 키(표준 Solana 형식)를 사용하며, 네이티브 Cosmos SDK 모듈에서 사용하는 `qor1` Bech32 접두사와는 다릅니다.
- **크로스 VM 호출**: 런타임 간 호출은 `x/crossvm` 모듈을 거치며 일부 방향만 존재합니다. [누가 무엇을 호출할 수 있는가](/developer-guide/cross-vm-interoperability#who-can-call-what)를 참조하십시오. SVM으로 보내는 네이티브 `MsgCrossVMCall`은 자금을 실을 수 없습니다. `crossvm call` 구문은 [트랜잭션 명령어](/cli-reference/transaction-commands#crossvm)를 참고하십시오. 메인넷에서는 SVM 레인이 닫혀 있고 `MsgCrossVMCall`도 꺼져 있으므로, 그곳에서는 크로스 VM 호출을 할 수 없습니다.
- **프로그램 배포**: CLI(`qorechaind tx svm deploy-program`)를 통해 또는 SVM 런타임을 통해 프로그래밍 방식으로 BPF 프로그램을 배포합니다.
- **컴퓨트 예산**: SVM 런타임은 기본적으로 트랜잭션당 1,400,000 컴퓨트 유닛의 컴퓨트 예산을 적용합니다. 이는 모듈 파라미터를 통해 설정할 수 있습니다.
