---
slug: /developer-guide/evm-development
title: EVM 개발
sidebar_label: EVM 개발
sidebar_position: 2
---

# EVM 개발

QoreChain은 QoreChain EVM 엔진에서 EVM 호환 실행 환경을 구동하므로, 익숙한 툴체인을 사용해 Solidity 스마트 컨트랙트를 배포하고 상호작용할 수 있습니다. EVM 모듈은 **8545 포트**에서 JSON-RPC 인터페이스를 노출하며(웹소켓은 **8546** 포트), 표준 이더리움 개발 워크플로를 지원합니다.

:::note
아래 예제는 최초 출시 2026년 6월 7일, 현재 체인의 첫 블록 2026년 6월 29일이며 노드 릴리스 **v3.3.0**(거버넌스 제안 22로 2026년 12월 22일 높이 4,881,500에서 적용되었으며, v3.2.10은 긴급 거버넌스 제안 21로 2026년 12월 9일 높이 4,653,500에서, v3.2.9는 제안 18로 2026년 11월 26일 높이 4,420,000에서, v3.2.8은 제안 17로 2026년 11월 18일 높이 4,273,000에서, v3.2.7은 제안 16으로 2026년 11월 12일 높이 4,164,600에서, v3.2.6은 제안 15로 2026년 11월 4일 높이 4,020,000에서, v3.2.5는 2026년 10월 29일 높이 3,906,833에서, v3.2.4는 2026년 10월 23일 높이 3,742,566에서, v3.2.3은 2026년 10월 20일 높이 3,662,051에서 적용되었습니다)을 실행하는 **`qorechain-vladi`** 메인넷(EVM 체인 ID **9801**)을 대상으로 합니다. **`qorechain-diana`** 테스트넷은 2026년 12월 8일(높이 11,529,500, 긴급 테스트넷 제안 73)부터 **v3.3.0**을 실행합니다(2026년 10월 19일 높이 8,337,253부터 v3.2.4, 10월 26일 높이 8,890,800에서 v3.2.5, 10월 27일 높이 8,970,638에서 v3.2.6, 11월 6일 높이 9,594,600에서 v3.2.7, 11월 12일 높이 9,929,500에서 v3.2.8, 11월 20일 높이 10,424,000에서 v3.2.9, 11월 24일 높이 10,654,800에서 v3.2.10, 12월 8일 높이 11,529,500에서 v3.3.0), 그곳에서는 EVM 체인 ID **9800**을 사용하세요. 이 페이지가 네트워크 간에 다른 내용(테스트넷 프리컴파일, Fest 테스트 토큰)을 설명하는 경우에는 그렇게 명시합니다. 코드 샘플은 직접 운영하는 노드를 위해 `http://localhost:8545`를 사용하며, 공개 메인넷 엔드포인트는 `https://evm.qore.host`, 테스트넷 엔드포인트는 `https://evm-testnet.qore.host`입니다.
:::

:::caution EVM 트랜잭션에는 등록된 PQC 키와 열려 있는 인가 윈도우가 필요합니다
v3.2.0 업그레이드(메인넷 높이 2,981,742, 테스트넷 높이 5,920,000) 이후 EVM 레인은 **(1) 등록된 ML-DSA-87 포스트 양자 키**와 **(2) 해당 트랜잭션을 수용할 여유가 있는, 열려 있는 EVM 인가 윈도우**를 모두 가진 계정의 트랜잭션만 받아들입니다. 서명은 일반 도구(MetaMask, ethers.js, Hardhat, Foundry)로 하지만, 등록된 키와 열려 있는 윈도우가 없으면 `eth_sendRawTransaction`은 거부됩니다(코드스페이스 `pqc`, 코드 26, 27 또는 28). 읽기, `eth_call`, 가스 추정에는 둘 다 필요하지 않습니다. 아래의 [EVM 인가 윈도우](#evm-window)와 [첫 트랜잭션](/getting-started/first-transaction#evm-window)의 단계별 안내를 참조하세요.

v3.2.2부터 메인넷에는 두 가지 규칙이 더 적용됩니다. **보호되지 않은(EIP-155 이전) 트랜잭션은 거부됩니다**(노드의 멤풀과 블록 실행 모두에서). 따라서 체인 ID를 포함해 서명하세요(현재의 모든 지갑과 라이브러리가 그렇게 합니다). 또한 **모듈 계정은 EVM을 통해 점유할 수 없습니다**.
:::

---

## JSON-RPC 엔드포인트

| 속성                | 값                                          |
| ------------------- | ------------------------------------------ |
| 기본 URL             | `http://localhost:8545`                    |
| 웹소켓 URL           | `ws://localhost:8546`                      |
| 지원 네임스페이스     | `eth_`, `web3_`, `net_`, `txpool_`          |
| 체인 ID (메인넷)      | `9801` (`qorechain-vladi`)                 |
| 체인 ID (테스트넷)    | `9800` (`qorechain-diana`)                 |
| 통화 심볼            | `QOR`                                      |

QoreChain 전용 읽기는 REST(`api.qore.host`)로 제공됩니다. [아래](#custom-qor_-namespace)에 설명된 `qor_` JSON-RPC 네임스페이스는 공개 테스트넷 EVM 엔드포인트에서는 제공되지만 공개 메인넷 엔드포인트에서는 제공되지 않으며(2026년 11월 29일), 기본 노드 구성에는 포함되어 있지 않습니다. 새로 초기화한 노드(v3.2.3 이상)의 기본 `api` 목록은 `eth,net,web3`이며, `txpool`은 노드의 대기 중인 트랜잭션을 공개하기 때문에 선택 사항(opt-in)입니다.

노드 릴리스 v3.2.4부터(메인넷은 2026년 10월 23일부터, 테스트넷은 2026년 10월 19일부터) 노드는 자체 JSON-RPC 서버에 제한을 둡니다. 256 KiB를 넘는 요청 본문은 거부되고(HTTP 413), 동시에 처리되는 요청은 256개를 넘지 않으며(초과분은 HTTP 503), 토픽 위치가 4개를 넘거나, 한 위치에 대안이 1000개를 넘거나, 주소가 1000개를 넘는 `eth_getLogs` 또는 `eth_newFilter` 필터는 거부됩니다. 이 제한은 `app.toml`의 `[json-rpc]` 섹션에 있는 노드 로컬 설정이며, [노드 실행](/developer-guide/running-a-node#exposing-endpoints-for-integration)을 참고하세요.

---

## 지갑 설정 (MetaMask)

MetaMask에 QoreChain을 커스텀 네트워크로 추가하세요.

| 필드                | 메인넷 값                    | 테스트넷 값               |
| ------------------- | ---------------------------- | ------------------------- |
| 네트워크 이름         | QoreChain (qorechain-vladi)  | QoreChain Diana           |
| RPC URL             | `https://evm.qore.host`      | `https://evm-testnet.qore.host` |
| 체인 ID             | `9801`                       | `9800`                    |
| 통화 심볼           | `QOR`                        | `QOR`                     |
| 블록 탐색기 URL      | `https://explore.qore.network` | *(선택 사항)*  |

MetaMask에서 전송하려면 계정에 등록된 PQC 키와 열려 있는 [EVM 인가 윈도우](#evm-window)도 필요합니다.

---

## Hardhat

Hardhat을 설치하고 `hardhat.config.js`를 설정합니다.

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.24",
  networks: {
    qorechain: {
      url: "http://localhost:8545",
      accounts: ["0xYOUR_PRIVATE_KEY_HEX"],
      chainId: 9801, // mainnet qorechain-vladi (use 9800 for qorechain-diana testnet)
    },
  },
};
```

컨트랙트를 배포합니다(배포 계정에는 등록된 PQC 키와 열려 있는 [인가 윈도우](#evm-window)가 필요하며, 배포는 윈도우 내에서 EVM 트랜잭션 한 건으로 계산됩니다).

```bash
npx hardhat run scripts/deploy.js --network qorechain
```

QoreChain EVM을 대상으로 테스트를 실행합니다.

```bash
npx hardhat test --network qorechain
```

---

## Foundry

Foundry로 컨트랙트를 생성하고 배포합니다.

```bash
# Create a new project
forge init my-project && cd my-project

# Build
forge build

# Deploy
forge create --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX \
  src/MyContract.sol:MyContract

# Interact
cast call <contract-address> "myFunction()" --rpc-url http://localhost:8545
cast send <contract-address> "setValue(uint256)" 42 \
  --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX
```

---

## Ethers.js

```javascript
import { ethers } from "ethers";

// Connect to QoreChain EVM
const provider = new ethers.JsonRpcProvider("http://localhost:8545");

// Get chain info
const network = await provider.getNetwork();
console.log("Chain ID:", network.chainId); // 9801n on mainnet (9800n on testnet)

// Read balance
const balance = await provider.getBalance("0xYourAddress");
console.log("Balance:", ethers.formatEther(balance), "QOR");

// Send transaction
const wallet = new ethers.Wallet("0xYOUR_PRIVATE_KEY_HEX", provider);
const tx = await wallet.sendTransaction({
  to: "0xRecipientAddress",
  value: ethers.parseEther("1.0"),
});
await tx.wait();
```

---

## 가스 모델

QoreChain은 EVM 트랜잭션에 **EIP-1559 동적 기본 수수료** 모델을 사용합니다.

* 기본 수수료는 블록 사용률에 따라 블록마다 조정됩니다
* 사용자는 `maxFeePerGas`와 `maxPriorityFeePerGas`를 설정할 수 있습니다
* 우선 수수료는 블록 제안자에게 지급됩니다

### 가스 한도 {#gas-limits}

릴리스 v3.2.8부터(두 네트워크 모두, 메인넷은 2026년 11월 18일부터) 단일 EVM 트랜잭션은 가스 한도를 v3.3.0 업그레이드 전까지 메인넷에서는 최대 **30,000,000**, v3.3.0부터는 **16,777,216**까지만 설정할 수 있으며(테스트넷은 2026년 12월 8일부터, 메인넷은 2026년 12월 22일 높이 4,881,500부터), 하나의 Cosmos 메시지가 시작한 EVM 실행(크로스 VM 호출, ERC-20 변환, 들어오는 IBC 패킷의 전송)은 같은 예산을 공유합니다. 한도를 넘는 트랜잭션은 실행 전에 거부됩니다. 적용 중인 값은 `GET /qorechain/pqc/v1/evm_limits`(gRPC `EVMLimitsQuery/EVMLimits`)에서 읽고, 도구가 보내는 가스를 이 값으로 제한하세요. 특히 dApp이 검증 없이 지갑에 넘기는 가스에 유의하세요. Cosmos 트랜잭션에는 자체 한도인 50,000,000 가스가 있습니다. 일반 전송(21,000 가스)과 평범한 토큰 호출은 두 한도보다 훨씬 낮습니다.

2026년 12월 21일에 읽은 값: `GET /qorechain/pqc/v1/evm_limits`는 테스트넷에서 `tx_max_gas` 16,777,216, 메인넷에서 30,000,000을 반환했습니다(당시 메인넷은 아직 v3.2.10이었으며, 메인넷은 2026년 12월 22일 v3.3.0이 적용된 이후 16,777,216을 반환합니다).

<strong>테스트넷이 한도를 처리한 방식(2026년 12월 21일).</strong> 가스 한도가 16,777,217인 서명된 트랜잭션은 브로드캐스트 시 거부되었고(`EVM transaction asks for 16777217 gas; the most one transaction may ask for is 16777216`), 16,777,216인 트랜잭션은 수락되었습니다(트랜잭션 `0xb50e4d10d662545b16f8961ba4c7af88cd4d3199ab99e6b786fc426cfc81e34b`, 높이 12,210,490). 한도를 넘는 작업에 대한 `eth_estimateGas`는 `gas required exceeds allowance`로 응답하도록 되어 있으나, 이 페이지를 위해서는 그 응답을 재현하지 못했습니다. 한도를 넘는 `gas` 필드를 설정한 요청이 항상 거부되는 것은 아닙니다. 테스트넷에서 `gas` 0x1c9c380(30,000,000)으로 추정한 일반 전송은 여전히 21,000(`0x5208`)으로 응답했습니다. 이는 엔드포인트의 알려진 한계이므로, 추정값이 거부해 주기를 기대하지 말고 보내는 가스를 직접 제한하세요.

<strong>가스 한도 선택.</strong> 해당 호출에 대해 `eth_estimateGas`를 실행하고, 여유분(VM을 넘나드는 호출은 보통 20~25% 정도)을 더하되 한도 아래로 유지하세요. 수수료는 사용된 가스와 가스 한도의 0.5배 중 더 큰 값에 대해 부과되므로, 필요량보다 훨씬 높은 한도도 그 절반의 비용이 듭니다. 가스 한도 16,777,216으로 보낸 21,000 가스 전송은 사용된 가스를 8,388,608로 보고했습니다. 실제 예시는 [콜백이 있는 크로스 VM 호출](/developer-guide/cross-vm-callback#gas)을 참조하세요.

### 단위 변환 브리지

네이티브 QOR 토큰은 소수점 이하 **6자리**(`uqor`)를 사용하는 반면, EVM은 소수점 이하 **18자리**를 기대합니다. `x/precisebank` 모듈이 이 변환을 매끄럽게 처리합니다.

| 컨텍스트     | 단위    | 소수 자릿수 | 예시                    |
| ------------ | ------- | ----------- | ----------------------- |
| 네이티브 체인 | `uqor`  | 6           | `1000000 uqor = 1 QOR`  |
| EVM          | wei     | 18          | `1e18 wei = 1 QOR`      |

이 변환은 사용자에게 투명하게 이루어집니다. `eth_getBalance`로 잔액을 조회하면 응답은 18자리 wei 단위로 표시됩니다. 동일한 계정을 네이티브 뱅크 모듈로 조회하면 잔액은 6자리 `uqor` 단위로 나타납니다.

---

## ERC-20 토큰 페어 {#erc20-token-pairs}

`x/erc20` 모듈은 네이티브 Cosmos SDK 단위와 ERC-20 컨트랙트 간의 **토큰 페어**를 제공합니다.

* 네이티브 토큰은 EVM 컨트랙트 내에서 ERC-20으로 사용할 수 있습니다
* EVM에 배포된 ERC-20 토큰은 네이티브 단위로 변환할 수 있습니다
* 변환은 양방향으로 이루어지며 프로토콜 계층에서 처리됩니다

```bash
# Register a native ERC-20 contract as a token pair (permissioned: `permissionless_registration` is false)
qorechaind tx erc20 register-erc20 <contract-addr> --from mykey

# Convert native tokens to ERC-20
qorechaind tx erc20 convert-coin 1000000uqor --from mykey --gas 400000 --fees 40000uqor

# Convert ERC-20 back to native
qorechaind tx erc20 convert-erc20 <contract-addr> 1000000000000000000 --from mykey --gas 400000 --fees 40000uqor
```

이들은 Cosmos 레인 트랜잭션이므로, 라이브 네트워크에서는 하이브리드 포스트 양자 cosign도 필요합니다(`--generate-only`로 구성한 다음 `qorechaind tx pqc cosign` 실행. [포스트 양자 서명](/developer-guide/post-quantum-signing) 참조). v3.2.7부터 `convert-erc20`은 발신자를 `qor1` 형식으로 기록합니다(이전 릴리스는 `0x`를 기록했으며 체인이 이를 거부했습니다). [두 형태 사이의 변환](#fest-convert)을 참조하세요. 토큰 페어는 허가형 정책에 따라 등록되며(거버넌스가 등록합니다), 작성 시점에 메인넷에는 존재하지 않습니다. 테스트넷에는 [다음 섹션](#fest-tokens)의 Fest 테스트 토큰이 있습니다.

## Fest 테스트 토큰과 ERC20 변환 {#fest-tokens}

:::note 테스트넷 전용, 가치 없음
이 섹션의 토큰은 `qorechain-diana` 테스트넷(EVM 체인 ID 9800)에만 존재합니다. 빌더를 위한 테스트 토큰이며 가치가 없습니다. 메인넷에는 ERC-20 토큰 페어가 없으므로(2026년 10월 27일 확인), 아래의 denom은 메인넷에 하나도 존재하지 않습니다.
:::

2026년 10월 27일 테스트넷 거버넌스(제안 26)가 세 개의 ERC-20 컨트랙트를 토큰 페어로 등록했습니다. 이 토큰들은 빌더가 [AMM 풀](/api-reference/rest-grpc-endpoints#amm-module)에서 QOR과 짝지을 수 있는 두 번째 토큰을 제공합니다:

| 토큰 | ERC-20 컨트랙트 (EIP-55) | 소수 자릿수 | 뱅크 denom |
| ----- | ------------------------ | -------- | ---------- |
| fUSD (FestUSD) | `0x97143B771D34ddb9130b807b135Ae675A5a963CA` | 6  | `erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA` |
| fETH (FestETH) | `0x02292293c13880a26242690eb70a0e42B8E91c28` | 18 | `erc20:0x02292293c13880a26242690eb70a0e42B8E91c28` |
| fBTC (FestBTC) | `0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` | 8  | `erc20:0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` |

* **뱅크 denom은 콜론이 있는 `erc20:<address>` 형식이며, 주소는 표시된 정확한 EIP-55 대소문자 혼합 철자여야 합니다.** denom은 대소문자를 구분합니다. `erc20:0x97143b771d34...`(소문자)는 다른 문자열이며, 이를 조회하면 `404`로 응답합니다. `GET https://api-testnet.qore.host/cosmos/bank/v1beta1/denoms_metadata`에서 denom을 복사하세요. 이 엔드포인트는 세 토큰을 `symbol`(`fUSD`, `fETH`, `fBTC`), `display` 이름(`FestUSD`, `FestETH`, `FestBTC`), 소수 자릿수와 함께 나열합니다.
* **포셋은 뱅크 코인을 지급합니다.** EVM(MetaMask, Solidity)에서 Fest 토큰을 사용하려면 먼저 `MsgConvertCoin`으로 뱅크 코인을 ERC-20 형태로 변환하세요. ERC-20 잔액을 다시 뱅크 형태로 되돌리려면(예: AMM에서 짝짓기 위해) `MsgConvertERC20`을 사용하세요. 둘 다 다음에서 설명합니다.
* **토큰은 두 가지 형태로 존재합니다.** ERC-20 잔액은 EVM JSON-RPC를 통해 컨트랙트의 `balanceOf`로 읽고, 변환된 잔액은 뱅크 코인이며 `GET /cosmos/bank/v1beta1/balances/{address}`로 읽습니다. AMM에서는 뱅크 코인 형태만 짝지을 수 있습니다. 변환은 두 형태 사이에서 가치를 옮길 뿐 새로 만들어 내지 않습니다.
* **금액은 토큰 자체의 소수 자릿수를 사용합니다**(fUSD, fETH, fBTC는 각각 6, 18, 8). `uqor`의 6자리가 아닙니다.

```bash
curl -s https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs
curl -s "https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs/0x97143B771D34ddb9130b807b135Ae675A5a963CA"
```

### 두 형태 사이의 변환 {#fest-convert}

두 변환 메시지는 모두 Cosmos 레인 트랜잭션입니다. 등록된 포스트 양자 키와 하이브리드 cosign이 필요하며, 다른 네이티브 트랜잭션과 같습니다(구성한 다음 `qorechaind tx pqc cosign`. [포스트 양자 서명](/developer-guide/post-quantum-signing) 참조). 수수료는 최소 gas × 0.1 uqor여야 합니다.

:::note 실제로 실행한 것
이 페이지의 REST 읽기(`token_pairs`, `denoms_metadata`)는 2026년 10월 27일 테스트넷에 대해 실행했습니다. 아래의 두 변환 명령은 이 페이지를 위해 끝까지 실행하지 **않았습니다**. 메시지 형태와 발신자 규칙은 v3.2.6 노드 소스와 체인 팀의 참고 자료에서 가져왔습니다. 문서화된 형태로 취급하고, 먼저 소량으로 확인하세요.
:::

**뱅크 코인에서 ERC-20으로: `MsgConvertCoin`.** `coin`은 대소문자를 구분하는 정확한 뱅크 denom(`erc20:<EIP-55 address>`)이고, `sender`는 서명자인 `qor1...` 주소이며, `receiver`는 ERC-20을 보유할 `0x...` 주소입니다. 가스를 약 432,000 사용하므로 가스 한도를 600,000으로 설정하세요.

```bash
# Write the message by hand (not run for this page)
cat > convert-coin.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertCoin",
      "coin": { "denom": "erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA", "amount": "1000000" },
      "receiver": "0xYOUR_EVM_ADDRESS",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-coin.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**ERC-20에서 뱅크 코인으로: `MsgConvertERC20`.** 이 메시지의 `sender` 필드도 계정의 `qor1...` bech32 주소여야 합니다. `0x` 발신자는 `decoding bech32 failed`로 거부됩니다. 노드 릴리스 v3.2.6 및 그 이전에서 CLI 명령 `qorechaind tx erc20 convert-erc20`([ERC-20 토큰 페어](#erc20-token-pairs)의 일반 예시)은 발신자를 `0x` 형식으로 기록하므로 이 이유로 거부됩니다. 그곳에서는 사용하지 마세요. v3.2.7부터(테스트넷은 2026년 11월 6일부터, 메인넷은 2026년 11월 12일부터) 이 명령은 발신자를 `qor1` 형식으로 기록합니다. 어느 릴리스에서든 위와 같은 방식으로 `qor1` 주소를 발신자로 하여 메시지를 직접 구성하세요:

```bash
# Workaround: write the message with a qor1 sender (not run for this page)
cat > convert-erc20.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertERC20",
      "contract_address": "0x97143B771D34ddb9130b807b135Ae675A5a963CA",
      "amount": "1000000",
      "receiver": "qor1youraddr...",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-erc20.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

여기서 `receiver`는 뱅크 코인을 받는 `qor1...` 계정입니다(모듈은 뱅크 코인으로의 변환 수신자에 bech32 형식을 허용합니다). 금액은 토큰 자체의 기본 단위(소수 6, 18 또는 8자리)입니다. `MsgConvertCoin`의 denom은 `denoms_metadata`에서만 복사하세요. 소문자 형태는 `token pair not found`로 거부됩니다.

---

## PQC와 EVM 호환성

EVM 트랜잭션은 **고전적인 ECDSA(secp256k1)**로 서명되므로, MetaMask, Hardhat, Foundry, ethers.js 및 기타 표준 도구가 수정 없이 이를 구성하고 서명합니다. **v3.2.0**에서 바뀐 것은 *수용(admission)* 입니다. 트랜잭션은 발신자가 등록된 포스트 양자 키와 유효한 인가 윈도우(다음 섹션)를 가진 경우에만 수락됩니다. 키 등록과 윈도우 개설은 Cosmos 레인 트랜잭션이며 하이브리드(ML-DSA-87 + secp256k1) 서명이 필요합니다.

컨트랙트 내에서 포스트 양자 보안을 확보하려면 다음을 활용하세요.

* **PQC Verify 프리컴파일**(`0x0000...0A01`)은 Solidity에서 온체인으로 ML-DSA-87 서명을 검증합니다. 이 프리컴파일은 **테스트넷에서 활성화되어 있으며**(거버넌스 제안 21로 활성화, 2026년 10월 27일 통과) 작성 시점에 **메인넷에서는 활성화되지 않았습니다**. [EVM 프리컴파일: 네트워크 상태](/developer-guide/evm-precompiles#network-status)를 참조하세요.
* EVM에서 시작하는 **크로스-VM 호출**은 EVM 트랜잭션 안에서 `0x0901` 브리지 프리컴파일을 거치므로, 계정에는 이를 나열한 EVM 윈도우가 필요합니다(테스트넷 전용. 메인넷에서는 크로스 VM 호출을 할 수 없습니다). 코드가 없는 계정에서 SVM을 호출하려면 SVM 윈도우도 필요합니다. [누가 무엇을 호출할 수 있는가](/developer-guide/cross-vm-interoperability#who-can-call-what)를 참조하세요.

v3.2.7 노드 릴리스부터(테스트넷은 2026년 11월 6일부터, 메인넷은 2026년 11월 12일부터) `eth_getBlockByNumber`, `eth_getBlockReceipts`, `eth_feeHistory`는 실패한 EVM 트랜잭션이 포함된 블록에 대해서도 더 안정적으로 동작합니다. 2026년 11월 7일 테스트넷의 공개 엔드포인트에서 이 세 메서드는 정상적으로 응답했습니다(메인넷은 2026년 11월 12일 업그레이드 이후 다시 실행하지 않았습니다).

---

## EVM 인가 윈도우 {#evm-window}

**키 유형.** EVM 레인과 윈도우는 이더리움 키 유형(코인 타입 60)인 `eth_secp256k1` 키로만 동작합니다. 표준 secp256k1 Cosmos 키(코인 타입 118, QoreX의 기본 `qor1…` 계정)는 해당 EVM 주소에 대해 서명할 수 없으므로, 그런 계정에서 연 윈도우는 아무 효과가 없습니다. QoreX에서는 내 계정 아래의 **Ethereum 계정 추가(coin 60)**를 사용하세요. [MetaMask 또는 대시보드의 문구 복구하기](/qorex/getting-started#restore-dashboard)를 참고하세요.

v3.2.7부터(테스트넷은 2026년 11월 6일부터, 메인넷은 2026년 11월 12일부터) 윈도우를 소비하는 EVM 트랜잭션은 어느 경로가 이를 사용했는지 알려 주는 `source` 속성과 함께 `pqc_evm_window_used` 이벤트를 방출합니다.

포스트 양자 서명은 이더리움 트랜잭션과 *함께* 전달될 수 없으므로(MetaMask와 같은 지갑은 두 번째 서명을 첨부할 수 없습니다), 그보다 *앞서* 전달됩니다. 계정은 Cosmos 레인 메시지 `MsgOpenEVMWindow`로 범위가 제한된 윈도우를 열고, 이후 EVM 레인은 유효한 윈도우가 포괄하는 트랜잭션만 수용합니다. 도난당한 고전 키만으로는 윈도우를 열 수 없으므로, EVM 레인에서는 이미 열려 있는 윈도우가 허용하는 범위 안에서만 행동할 수 있습니다(윈도우는 토큰 금액이나 기존 승인을 제한하지 않습니다).

| 한도        | 범위               | 의미 |
| ----------- | ------------------ | ------- |
| `blocks`    | 1 – 17,280         | 윈도우가 열려 있는 기간으로, 윈도우를 여는 블록부터 블록 수로 계산 |
| `max-txs`   | 1 – 1,000          | 수용하는 EVM 트랜잭션 수 |
| `max-value` | 0 초과, `uqor` 단위 | 수용하는 총 유출액: 전송 값 **더하기** 각 트랜잭션이 지불할 수 있는 최대 수수료(가스 한도 × 가스당 최대 수수료)를 `uqor`로 환산해 올림한 값 |

먼저 소진되는 한도가 윈도우를 닫습니다. 세 가지 한도는 모두 필수이며, 윈도우를 열면 기존 윈도우가 대체됩니다. 수용된 후 실패한 트랜잭션도 슬롯과 값 예산을 소모하며, 컨트랙트 배포도 다른 트랜잭션과 동일하게 계산됩니다. `blocks`는 기간이 아니라 블록 수입니다. 17,280 블록은 메인넷에서 약 23시간(블록당 약 4.8초), 테스트넷에서 약 7시간(블록당 약 1.5초, 2026년 12월 11일 측정. 블록 시간은 변동합니다)입니다.

**값 한도는 네이티브 QOR만 계산합니다.** 토큰 전송, 승인(approval) 또는 기타 컨트랙트 호출은 값이 0이므로 `max-value`에 계산되지 않습니다(최대 수수료만 계산됨). 윈도우의 **범위(scope)**(메인넷 v3.2.3 이상)는 윈도우가 수용하는 수신자를 좁히지만, 토큰 금액을 제한하지는 않습니다:

| 범위 옵션(CLI 플래그) | 메시지 필드 | 윈도우가 수용하는 것 |
| ----------------------- | ------------- | ---------------------- |
| `--native-only`         | `native_only` | 네이티브 QOR의 일반 전송만: calldata 없음, 컨트랙트 생성 없음, 코드를 가진 수신자 없음, EIP-7702 인가 없음 |
| `--allowed-targets 0xA,0xB` | `allowed_targets` | 수신자가 나열된 20바이트 주소 중 하나인 트랜잭션만. 컨트랙트 생성은 거부됨 |

`allowed_targets`는 윈도우가 건드릴 수 있는 컨트랙트와 토큰을 **어느 것으로** 제한할 뿐, **얼마나**는 제한하지 않습니다. 나열된 토큰은 `approve`를 포함해 그 토큰의 어떤 금액도 허용하며, 나열된 컨트랙트는 자신의 코드와 기존 승인이 허용하는 것을 모두 옮길 수 있으므로, 범용 포워더나 라우터 컨트랙트는 나열하지 마세요. 윈도우는 EVM 레인의(고전 서명) 트랜잭션만 제한합니다. 하이브리드 PQC 서명으로 서명된 Cosmos 메시지는 윈도우 밖에 있습니다. v3.2.8 이전에는 크로스 VM 호출과 authz가 여기에 포함되었으며, v3.2.8부터(두 네트워크 모두, 메인넷은 2026년 11월 18일부터) EVM으로의 크로스 VM 호출과 authz 권한 부여에 따라 전송된 ERC-20 변환은 **부여자의** 윈도우를 사용하고, `0x0901` 브리지 프리컴파일은 이를 나열한 윈도우가 필요합니다.

범위 없이 연 윈도우는 이전과 정확히 동일하게 동작합니다. 범위를 벗어난 트랜잭션은 코드 27로 거부됩니다(메시지는 윈도우가 "이 트랜잭션을 수용하지 않는다"고 표시). `GET /qorechain/pqc/v1/evm_window/{address}`와 `qorechaind query pqc evm-window`는 `native_only`와 `allowed_targets`를 보고하며, `pqc_evm_window_opened` 이벤트에도 설정된 경우 이 값이 포함됩니다.

**단계**(전체 안내는 [첫 트랜잭션](/getting-started/first-transaction#evm-window)에 있습니다):

1. ML-DSA-87 키를 한 번 등록합니다(`qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`, `--gas 600000 --fees 60000uqor` 사용. 이 트랜잭션 하나는 하이브리드 요건에서 면제되므로 새 계정도 부트스트랩할 수 있습니다). [포스트 양자 서명](/developer-guide/post-quantum-signing#pqc-key-registration)을 참조하세요.
2. 윈도우를 엽니다. 이는 Cosmos 레인 트랜잭션이므로 서명하지 않은 상태로 생성한 다음 ML-DSA 키로 cosign합니다(`max-value`는 `uqor` 또는 `qor`를 받으며, `1000qor`는 1,000 QOR입니다):

   ```bash
   qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   qorechaind tx pqc cosign w.json --from mykey --pqc-key mypqc --chain-id qorechain-vladi

   # the same window narrowed to plain QOR transfers (mainnet v3.2.3 and later):
   qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   ```

3. 남은 한도를 확인합니다: `qorechaind query pqc evm-window <address>` 또는 `GET /qorechain/pqc/v1/evm_window/{address}`(윈도우가 없으면 `found: false`로 응답).
4. EVM 트랜잭션을 평소처럼 전송합니다. 윈도우를 여는 것은 Cosmos 레인 트랜잭션이며 계정의 시퀀스(EVM 논스이기도 함)를 증가시키므로, 윈도우가 열린 **후에** 논스를 읽고 그때 서명하세요.

### v3.2.8에서 추가된 윈도우 옵션 {#evm-window-v328}

릴리스 v3.2.8부터(두 네트워크 모두, 메인넷은 2026년 11월 18일부터) `MsgOpenEVMWindow`는 각각 최대 16개 항목의 선택적 목록 세 가지를 가집니다. 이 목록이 없는 윈도우는 아래의 기본 거부 규칙을 제외하면 이전과 동일하게 동작합니다.

| 메시지 필드 | CLI 플래그 | 지정하는 대상 |
| ------------- | -------- | ------------- |
| `validators` (7) | `--validators` | 계정 서명에 대한 검증이 계정의 동작으로 인정되는 컨트랙트: 지갑 컨트랙트가 호출하는 검증 모듈 또는 ERC-4337 엔트리 포인트 |
| `staking_validators` (8) | `--staking-validators` | 계정이 윈도우를 통해 위임 또는 재위임할 수 있는 검증인 운영자 주소(`qorvaloper…`) |
| `ibc_receivers` (9) | `--ibc-receivers` | 네이티브 QOR IBC 전송이 갈 수 있는 정확한 `<channel>/<receiver>` 쌍. 채널과 수신자는 바이트 단위로 비교됩니다(`channel-0`, 소문자 bech32 수신자) |

**표준 프리컴파일은 기본적으로 거부됩니다.** 윈도우가 승인하는 계정의 경우, 표준 프리컴파일(staking, distribution, ICS-20, gov, slashing, ERC-20 토큰 프리컴파일)의 메서드는 아래 표에 있고 윈도우가 `allowed_targets`에 해당 프리컴파일을 나열하지 않으면 거부됩니다.

| 프리컴파일 | 메서드 | 허용되는 경우 |
| ---------- | ------ | ------------- |
| distribution | `claimRewards`, `withdrawDelegatorRewards` | 보상이 계정 자신에게 지급될 때 |
| distribution | `withdrawValidatorCommission` | 검증인이 계정 자신의 것이며 계정 자신에게 지급할 때 |
| distribution | `depositValidatorRewardsPool` | 검증인이 `staking_validators`에 있고 모든 코인이 네이티브 QOR일 때 |
| staking | `delegate`, `redelegate` | 대상 검증인이 `staking_validators`에 있을 때 |
| ICS-20 | `transfer` | 네이티브 QOR, `transfer` 포트, 메모 없음, `ibc_receivers`의 쌍으로 |
| ERC-20 토큰 프리컴파일 | `transfer`, `transferFrom`, `approve` | 네이티브 QOR. 다른 토큰은 윈도우가 해당 토큰 주소를 나열한 경우에만 |

스테이킹(`0x…0800`) 및 분배(`0x…0801`) 프리컴파일은 이 표의 다른 표준 프리컴파일과 마찬가지로 2026년 12월 13일부터 **테스트넷에서 활성화되어 있으며**(테스트넷 거버넌스 제안 78) **메인넷에서는 활성화되어 있지 않습니다**. 거버넌스로 메인넷에서도 활성화할 수 있습니다. 비활성 프리컴파일 주소를 호출하면 코드가 없는 주소에 도달하므로, 호출은 성공하지만 아무 일도 하지 않고 가스는 그대로 소모됩니다. 윈도우 필드 `staking_validators`, `validators`, `ibc_receivers`는 프리컴파일이 활성화된 뒤에 적용됩니다. 스테이킹과 보상 청구에는 네이티브 Cosmos 메시지(QoreX 또는 qorechaind의 staking 및 distribution 명령)를 사용하세요. 프리컴파일이 활성화된 경우 금액 단위는 18 소수 자릿수의 EVM 단위가 아니라 `uqor`(소수 6자리)입니다.

그 외의 모든 것은 윈도우를 통해서는 거부됩니다. 언델리게이션, 투표 및 기타 거버넌스 동작, 출금 주소 변경, 검증인 생성 또는 수정, 커뮤니티 풀 충전이 해당됩니다. 이러한 작업은 포스트 퀀텀 서명된 Cosmos 트랜잭션으로 보내세요.

**온체인에서 검증되는 서명에는 검증 컨트랙트가 윈도우에 있어야 합니다.** EIP-2612 permit, Permit2 전송, EIP-712 주문, 메타 트랜잭션은 컨트랙트가 `ecrecover`로 검증합니다. v3.2.8부터(두 네트워크 모두) 사용 가능한 포스트 퀀텀 키를 가진 계정의 경우 이 검증은 계정 자신의 유효한 윈도우가 검증 컨트랙트를 허용하는 동안에만 성공하며, 검증 컨트랙트는 호출을 전달하는 라우터가 아니라 토큰이나 Permit2 자체입니다. 이를 `allowed_targets`에 나열하고 사용자가 서명하기 **전에** 윈도우를 여세요. 해당 윈도우가 없으면 서명은 유효하지 않은 것으로 처리되어 컨트랙트가 거부합니다. 윈도우 안에서 부여된 permit이나 승인은 윈도우가 닫힌 뒤에도 남으므로, 세션이 끝나면 승인을 검토하고 철회하세요.

**키 변경은 윈도우를 닫습니다.** 계정의 포스트 퀀텀 키를 교체, 마이그레이션 또는 재등록하면 열려 있는 윈도우와 EIP-7702 동의가 삭제되므로, 이후에 윈도우를 다시 여세요. 윈도우 및 동의 메시지는 계정 자신의 최상위 포스트 퀀텀 서명 메시지여야 하며, authz를 통해 보내거나 다른 계정에 부여할 수 없습니다.

윈도우를 일찍 닫으려면 `qorechaind tx pqc close-evm-window`를 사용합니다(동일한 `--generate-only` 및 `cosign` 패턴). 예를 들어 고전 키가 노출되었다고 의심되는 경우, 윈도우가 아직 허용하던 모든 것이 다음 블록부터 거부됩니다.

### EIP-7702 위임 {#eip-7702}

계정의 EIP-7702 위임(타입 4 트랜잭션)은 v3.2.2부터 계정 자신의 포스트 양자 동의가 있어야만 효력이 발생합니다. 먼저 하이브리드 서명된 Cosmos 레인 메시지 `MsgAuthorizeEVMDelegation`(`qorechaind tx pqc authorize-evm-delegation <delegate_0x> <blocks>`)으로 동의를 기록하세요. 이 동의는 일회용이며, 지정한 블록 수가 지나면 만료되고 `close-evm-window`로 철회됩니다. 위임된 계정에서 나가는 값은 **해당** 계정 자신의 윈도우에 청구되며, 실패한 타입 4 트랜잭션도 이미 적용한 인가는 유지하고, `qorechaind tx pqc clear-evm-delegation`은 위임을 제거합니다. 거부된 위임은 코드 60에서 63으로 응답합니다. 동의 내용은 `GET /qorechain/pqc/v1/evm_delegation_consent/{address}`로 읽을 수 있습니다.

| 거부 (코드스페이스 `pqc`) | 의미 |
| ------------------------- | ------- |
| code 26 | 발신자에게 열려 있는 윈도우가 없거나, 발신자에게 등록된 PQC 키가 없음 |
| code 27 | 윈도우가 만료되었거나 소진됨(메시지에 어떤 한도인지 표시), 또는 트랜잭션이 윈도우의 범위를 벗어남 |
| code 28 | 윈도우를 열 때 한도가 유효하지 않거나, 그 시점에 등록된 키가 없음 |

TypeScript SDK(0.8.2 이상)에서는: `openEvmWindowMsg`, `closeEvmWindowMsg`, `fetchEvmWindow({ rest, address })`, `classifyEvmWindowRejection(err)`(`"no-pqc-key" | "no-window" | "exhausted" | "invalid"`)를 사용할 수 있습니다. SDK 0.9.0 이상(현재 릴리스는 0.15.0)은 `openEvmWindowMsg`에 범위 옵션(`nativeOnly`, `allowedTargets`)을 추가하고 EIP-7702 동의 빌더(`authorizeEvmDelegationMsg`, `clearEvmDelegationMsg`, `fetchEvmDelegationConsent`)를 추가합니다. 0.9.0 이전 릴리스는 범위가 없는 윈도우만 만들 수 있으므로, 나머지에는 `qorechaind`를 사용하세요([SDK EVM 가이드](/sdk/guides/evm#evm-window-scope) 참조).

---

## 커스텀 `qor_` 네임스페이스 {#custom-qor_-namespace}

QoreChain은 체인 전용 조회를 위해 JSON-RPC를 `qor_` 네임스페이스로 확장합니다. 메서드의 예는 다음과 같습니다.

:::warning 메인넷이 아닌 테스트넷
2026년 11월 29일에 공개 테스트넷 EVM 엔드포인트는 26개의 모든 `qor_` 메서드를 제공했고, 공개 메인넷 EVM 엔드포인트는 26개 모두에 `-32601`(메서드를 찾을 수 없음)을 반환했습니다. 메서드 목록과 REST 대안(예: PQC 키 상태는 `GET /qorechain/pqc/v1/account/{address}`)은 [`qor_` 네임스페이스](/api-reference/json-rpc-qor_-namespace)를 참조하세요.
:::

| 메서드                       | 설명                                                        |
| ---------------------------- | ------------------------------------------------------------- |
| `qor_getPQCKeyStatus`        | 계정에 등록된 PQC 공개키가 있는지 확인                          |
| AI 통계(계획됨)              | AI 엔진 통계 조회(이상 탐지 횟수, 위험도 분포), 메서드 이름 미확정 |
| `qor_getCrossVMMessage`      | ID로 크로스-VM 메시지의 상태 조회                                |
| `qor_getPoolClassification`  | 검증인 풀 분류 조회(RPoS/DPoS/PoS)                              |
| `qor_getReputationScore`     | 검증인의 평판 점수 조회                                          |
| `qor_getAbstractAccount`     | 추상 계정 구성 조회                                              |

`curl` 사용 예시입니다.

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getPQCKeyStatus",
    "params": ["qor1youraddress..."],
    "id": 1
  }'
```

이 메서드는 계정의 bech32 주소 `qor1...`를 받으며 `0x` 주소는 받지 않습니다. 먼저 `0x` 주소를 `qor1...`로 변환하세요(SDK 헬퍼는 SDK 0.16.x부터 자동으로 변환합니다). 키가 등록된 계정은 `found`와 `account` 객체로 응답합니다(2026년 12월 15일 테스트넷 엔드포인트에서 읽음, 키는 여기서 줄여 표시):

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "found": true,
    "account": {
      "address": "qor1...",
      "public_key": "aAB4grTDRx... (base64, 2,592 bytes)",
      "algorithm_id": 1,
      "algorithm_name": "dilithium5",
      "ecdsa_pubkey": "AhCu7zJN2BC8hoKgXBLSJOHxMfO2n3CljvMLxPkyAVw3",
      "key_type": "hybrid",
      "created_at_height": 8004075,
      "classical_key_source": "auth_account"
    }
  }
}
```

키가 등록되지 않은 계정은 빈 객체 `"result": {}`로 응답합니다. `0x` 주소는 `invalid bech32 address` 오류로 거부됩니다.

---

## 다음 단계

* [EVM 프리컴파일](/developer-guide/evm-precompiles) — QoreChain 프리컴파일 인터페이스 참조(QoreChain 프리컴파일 여섯 개, 그중 네 개가 표준 프리컴파일과 함께 테스트넷의 활성 목록에 있으며, 메인넷에는 없음)
* [크로스-VM 상호운용성](/developer-guide/cross-vm-interoperability) — 크로스-VM 호출과 현재 사용 가능 여부
* [계정 추상화](/developer-guide/account-abstraction) — 연결된 지갑 인증기와 지출 규칙(테스트넷에서는 활성화, 메인넷에서는 비활성화)
