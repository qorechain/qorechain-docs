---
slug: /developer-guide/svm-development
title: SVM 개발
sidebar_label: SVM 개발
sidebar_position: 4
---

# SVM 개발

QoreChain에는 **Solana Virtual Machine(SVM)** 실행 환경이 포함되어 있어, 개발자가 익숙한 Solana 툴링을 사용해 SBF/BPF 프로그램을 배포하고 실행할 수 있습니다. SVM 모듈은 **8899번 포트**에서 Solana 호환 JSON-RPC 인터페이스를 노출하며, 이는 `qorechaind start`가 자동으로 실행합니다(아래 [JSON-RPC 서버](#json-rpc-server) 참고).

:::note
아래 명령은 최초 출시 2026년 6월 7일, 현재 체인의 첫 블록 2026년 6월 29일이며 노드 릴리스 **v3.3.0**을 2026년 12월 22일부터 실행하는(거버넌스 제안 22, 높이 4,881,500. v3.2.10은 2026년 12월 9일부터, 긴급 거버넌스 제안 21, 높이 4,653,500. v3.2.9는 2026년 11월 26일부터, 거버넌스 제안 18, 높이 4,420,000. v3.2.8은 2026년 11월 18일부터, v3.2.7은 2026년 11월 12일부터, v3.2.6은 2026년 11월 4일부터, v3.2.5는 2026년 10월 29일부터, v3.2.4는 2026년 10월 23일부터) **`qorechain-vladi`** 메인넷을 기준으로 합니다. v3.3.0을 실행하는(2026년 12월 8일부터. 11월 24일부터 v3.2.10, 11월 20일부터 v3.2.9, 11월 12일부터 v3.2.8, 2026년 10월 19일부터 v3.2.4) 테스트넷의 경우 `--chain-id qorechain-diana`로 대체하세요. **SVM 트랜잭션은 테스트넷에서 열려 있고**(거버넌스 제안 37) **메인넷에서는 꺼져 있으므로**, 이 페이지의 `tx svm` 명령은 테스트넷에서만 성공할 수 있습니다. 테스트넷 전체 안내는 [테스트넷의 SVM (v3.2.9)](/developer-guide/svm-testnet-v329)을 참조하세요.
:::

---

:::note SVM 레인 상태
**`qorechain-diana`** 테스트넷에서는 거버넌스 제안 37(2026년 11월 12일) 이후 SVM 레인이 **열려** 있으며, 릴리스 v3.2.9에서 Solana 와이어 트랜잭션과 SVM 윈도우가 추가되었습니다. [테스트넷의 SVM](/developer-guide/svm-testnet-v329)을 참조하세요. **`qorechain-vladi`** 메인넷에서는 레인이 **꺼져** 있으며, 그곳으로 보내는 모든 `x/svm` 트랜잭션은 `code 11, "SVM module is disabled"`를 반환합니다. 구축하기 전에 `GET /qorechain/svm/v1/params`를 읽고 `enabled`를 확인하세요.
:::

## 개요

`x/svm` 모듈은 다음을 제공합니다.

* **네이티브 QOR을 1급 SVM 자산으로 지원** — 계정의 통합 잔액이 lamport 단위로 표시됩니다
* SBF/BPF 프로그램 배포 및 실행
* 데이터 계정 생성 및 관리
* Solana 호환 JSON-RPC 엔드포인트
* QoreChain 주소 형식과 Solana 주소 형식 간의 양방향 주소 매핑
* 컴퓨트 예산 계측 및 렌트 기반 스토리지 경제 모델

---

## SVM 인터페이스상의 네이티브 QOR {#native-qor}

체인 버전 **v3.1.82** 기준으로, SVM 인터페이스는 별도의 샌드박스 잔액이 아니라 **1급 네이티브-QOR 인터페이스**입니다. Cosmos 인터페이스에서는 `uqor`로, EVM에서는 18진법 wei로 보이는 것과 같은 자금인 계정의 단일 통합 잔액이, SVM 쪽에서는 **lamport**(9자리 소수점) 단위로 표시됩니다.

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** 는 계정의 네이티브 QOR(단위: lamport)을 반환합니다.
* **`getSignaturesForAddress`** 는 특정 주소와 관련된 트랜잭션 이력을 반환하며, 표준 Solana 툴링으로 입금 감지에 활용할 수 있습니다.
* **System Program 전송은 네이티브 QOR을 이동시킵니다** — Solana 방식의 전송 명령어는 Cosmos `MsgSend`나 EVM 전송과 동일한 자금을 이동시킵니다.
* **SVM 주소 형식** — 계정의 SVM 주소는 20바이트 계정 바이트를 32바이트로 오른쪽 패딩한 뒤 base58로 인코딩한 것입니다. 세 가지 주소 형식(`qor1...`, `0x...`, base58) 모두 동일한 계정을 가리킵니다.

**릴리스 v3.2.8(테스트넷은 2026년 11월 12일부터, 메인넷은 2026년 11월 18일부터).** 이 업그레이드는 거버넌스 제안 37이 레인을 다시 열 때까지 `qorechain-diana`의 SVM 레인을 닫았습니다(SVM 쓰기가 실패했고, `MsgRegisterSVMPQCKey`가 거부되었으며, SVM JSON-RPC는 공개 체인 ID에서 쓰기 메서드를 거부했습니다). 메인넷에서는 레인이 꺼져 있습니다(`enabled` `false`, 2026년 11월 29일 확인). 클라이언트는 SVM 동작을 제공하기 전에 SVM 모듈 파라미터(`enabled`)에서 레인 상태를 읽어야 합니다.

공개 엔드포인트(`https://svm.qore.host`, `https://svm-testnet.qore.host`)는 읽기를 제공합니다. 게이트웨이는 릴레이어 키가 설정되어 있을 때만 `sendTransaction`을 릴레이합니다. 공개 게이트웨이 없이 테스트넷에 제출하는 방법(이를 담는 트랜잭션을 직접 보내거나 8899번 포트의 자체 노드를 운영)은 [테스트넷의 SVM](/developer-guide/svm-testnet-v329#relay)을 참조하세요. 메인넷에서는 레인이 꺼져 있습니다.

---

## JSON-RPC 서버 {#json-rpc-server}

Solana 호환 JSON-RPC 서버는 **`qorechaind start`에 의해 시작**되며 **기본적으로 활성화**되어 있습니다. `app.toml`의 `[svm-rpc]` 섹션을 통해 설정합니다.

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

기본값은 `enable = true`, `address = "127.0.0.1:8899"`이므로, 새로 시작한 노드는 이미 8899번 포트에서 Solana JSON-RPC 인터페이스를 제공합니다 — 별도 설정 없이 `@solana/web3.js`가 `http://127.0.0.1:8899`로 연결할 수 있습니다. `getVersion`은 `1.18.0-qorechain`을 보고하며, `getBalance` / `getAccountInfo`는 실제 온체인 SVM 계정을 반환합니다.

| 속성          | 값                         |
| ------------- | -------------------------- |
| 기본 URL      | `http://127.0.0.1:8899`    |
| 활성화 여부   | 예, 기본적으로 활성화됨    |
| 실행 주체     | `qorechaind start`         |
| 호환성        | Solana JSON-RPC (부분 지원) |
| `getVersion`  | `1.18.0-qorechain`         |

### 지원되는 메서드

| 메서드                               | 설명                                       |
| ----------------------------------- | ------------------------------------------ |
| `getAccountInfo`                    | 계정 데이터와 lamport 잔액 조회             |
| `getBalance`                        | lamport 단위(네이티브 QOR) 계정 잔액 조회   |
| `getSignaturesForAddress`           | 특정 주소의 트랜잭션 이력                   |
| `getSlot`                           | 현재 슬롯 번호                              |
| `getMinimumBalanceForRentExemption` | 특정 데이터 크기에 필요한 최소 잔액         |
| `getVersion`                        | SVM 런타임 버전 정보                        |
| `getHealth`                         | SVM 엔드포인트 상태 확인                    |
| `getGenesisHash`                    | 클러스터의 제네시스 해시(v3.2.7부터: 테스트넷은 2026년 11월 6일부터, 메인넷은 2026년 11월 12일부터, base58) |

v3.2.9부터 서버는 더 넓은 Solana 메서드 집합도 구현합니다. [JSON-RPC Solana 호환](/api-reference/json-rpc-solana-compatible)을 참조하세요.

**클러스터 식별 정보(v3.2.7).** Wallet Standard를 따르는 지갑에는 안정적인 클러스터 식별 정보가 필요합니다. 릴리스 v3.2.7부터(테스트넷은 2026년 11월 6일부터, 메인넷은 2026년 11월 12일부터) 노드는 클러스터의 제네시스 해시와 Wallet Standard 체인 id를 제공합니다. 2026년 11월 7일 테스트넷에서 `GET /qorechain/svm/v1/cluster_info`는 `chain_id` `qorechain-diana`, `genesis_hash`, `caip2_chain_id`(`solana:` 뒤에 제네시스 해시의 첫 32자), `execution_enabled` `false`로 응답했고, `https://svm-testnet.qore.host`의 `getGenesisHash`는 같은 제네시스 해시를 반환했습니다. 이 해시는 실제 Solana 클러스터가 아니라 체인 id에서 도출됩니다. 당시에는 두 네트워크 모두에서 SVM 실행이 꺼져 있었으며, 현재는 테스트넷에서 열려 있고 메인넷에서는 꺼져 있습니다. 이 경로 자체는 클러스터를 식별할 뿐입니다. 2026년 11월 12일에 메인넷의 같은 경로는 `chain_id` `qorechain-vladi`, 고유한 제네시스 해시, `execution_enabled` `false`와 함께 `200`으로 응답했습니다.

---

## 프로그램 배포 및 상호작용

:::info
**최신화된 SBF 실행.** SVM 실행 엔진은 **solana-sbpf 0.21.1**로 최신화되어, 현재 Solana 툴체인(**platform-tools v1.53 / agave 4.x**)으로 새로 컴파일한 SBF 프로그램이 QoreChain에서 **배포와 실행이 모두** 가능합니다 — 실행이 완전히 지원되며, 배포만 가능한 것이 아닙니다. `cargo build-sbf --arch v0` 또는 `--arch v3`로 빌드한 프로그램 모두 지원됩니다.
:::

1. **SBF 프로그램 배포** — 현재 platform-tools(v1.53 / agave 4.x)로 Solana 프로그램을 SBF 공유 객체로 컴파일한 뒤 QoreChain에 배포합니다.

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   레인이 활성화된 네트워크에서는 모든 `tx svm` 명령이 Cosmos 레인 트랜잭션입니다. `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>`로 `tx.json`에 서명하고 브로드캐스트하며, 명시적인 가스 한도를 지정하고 수수료는 최소 gas × 0.1 uqor 이상으로 설정하세요. 트랜잭션 응답에는 base58 형식의 **프로그램 ID**가 포함됩니다.

2. **명령어 실행** — 명령어 데이터와 함께 온체인 BPF 프로그램을 호출합니다.

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | 매개변수             | 형식              | 설명                              |
   | ------------------- | ----------------- | --------------------------------- |
   | `program-id-base58` | Base58 문자열      | 배포된 프로그램의 주소             |
   | `data-hex`          | 16진수로 인코딩된 바이트 | 직렬화된 명령어 데이터        |

3. **데이터 계정 생성** — 프로그램은 상태를 저장할 계정을 필요로 하는 경우가 많습니다. 지정한 크기와 소유자로 계정을 하나 생성합니다.

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | 매개변수       | 설명                                                  |
   | -------------- | ----------------------------------------------------- |
   | `owner-base58` | 이 계정을 소유하는 프로그램(base58)                     |
   | `space`        | 데이터 필드의 크기(바이트)                              |
   | `lamports`     | 초기 잔액(렌트 면제 최소값을 충족해야 함)                |

   특정 크기에 대한 최소 렌트 면제 잔액을 조회합니다.

   ```bash
   # RPC: getMinimumBalanceForRentExemption
   curl -X POST http://localhost:8899 \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getMinimumBalanceForRentExemption",
       "params": [1024]
     }'
   ```

4. **@solana/web3.js 사용하기** — Solana JavaScript SDK는 QoreChain SVM 엔드포인트와 바로 동작합니다.

   ```javascript
   import { Connection, PublicKey } from "@solana/web3.js";

   const connection = new Connection("http://127.0.0.1:8899");

   // Check health
   const health = await connection.getHealth();
   console.log("SVM health:", health);

   // Get slot
   const slot = await connection.getSlot();
   console.log("Current slot:", slot);

   // Get account info
   const pubkey = new PublicKey("YourBase58ProgramId...");
   const accountInfo = await connection.getAccountInfo(pubkey);
   console.log("Account data:", accountInfo);

   // Get balance
   const balance = await connection.getBalance(pubkey);
   console.log("Balance (lamports):", balance);
   ```

---

## 주소 매핑

QoreChain은 네이티브 Bech32 주소(`qor1...`)와 Solana 방식의 base58 주소 사이에 **양방향 주소 매핑**을 유지합니다.

| 방향             | 예시                                                        |
| ---------------- | ------------------------------------------------------------ |
| 네이티브 → SVM   | `qor1abc...xyz`가 결정론적인 base58 주소로 매핑됩니다          |
| SVM → 네이티브   | base58 프로그램 주소가 대응하는 `qor1...` 주소로 다시 매핑됩니다 |

이 매핑은 결정론적이며 `x/svm` 모듈이 관리합니다. 두 표현 모두 동일한 기반 계정을 가리킵니다.

---

## 렌트 모델

SVM 모듈은 상태 비대화를 방지하기 위해 **렌트 기반 스토리지 모델**을 사용합니다.

| 매개변수                    | 값         |
| --------------------------- | ---------- |
| 연간 바이트당 lamport         | `3,480`    |
| 렌트 면제 배수                | `2.0`      |
| 징수 주기                    | 에포크마다 |

* `(data_size + 128) * 3480 * 2` lamport 이상을 보유한 계정은 **렌트가 면제**되며(128바이트는 계정 헤더) 절대 과금되지 않습니다.
* 렌트 면제 기준치 **미만**인 계정은 매 에포크마다 렌트가 부과됩니다. 잔액이 0에 도달하면 해당 계정은 제거됩니다.

:::info
**모범 사례:** 예기치 않은 계정 삭제를 피하려면 데이터 계정에는 항상 렌트 면제 최소값 이상을 채워 두세요.
:::

---

## 컴퓨트 예산

각 명령어 실행은 컴퓨트 유닛으로 계측됩니다.

| 매개변수                              | 값           |
| -------------------------------------- | ------------ |
| 명령어당 최대 컴퓨트 유닛              | `1,400,000`  |
| 최대 CPI(교차 프로그램 호출) 깊이        | `4`          |
| 최대 프로그램 크기                     | `10 MB`      |
| 최대 계정 데이터 크기                  | `10 MB`      |

컴퓨트 예산을 초과하는 프로그램은 중단되며 해당 트랜잭션은 되돌려집니다.

---

## 매개변수 요약

| 매개변수                     | 값           |
| ---------------------------- | ------------ |
| `max_program_size`           | 10 MB        |
| `max_account_data_size`      | 10 MB        |
| `compute_budget_max`         | 1,400,000 CU |
| `max_cpi_depth`               | 4            |
| `lamports_per_byte_year`     | 3,480        |
| `rent_exemption_multiplier`  | 2.0          |
| JSON-RPC 포트                | 8899         |

---

## 크로스-VM 상호운용성

SVM 프로그램은 거버넌스가 등록한 경우에만 EVM이나 QoreChain Native 컨트랙트를 호출합니다(테스트넷, v3.3.0부터). 2026년 12월 11일에는 등록된 프로그램이 없었습니다. 반대 방향, 즉 SVM 프로그램**으로** 들어가는 호출은 테스트넷에만 존재합니다.

* EVM 컨트랙트 또는 계정이 `0x0901` 브리지 프리컴파일을 통해 거버넌스 허용 목록의 프로그램을 호출([EVM에서 SVM으로](/developer-guide/cross-vm-interoperability#evm-to-svm) 참조).
* 20바이트 주소를 가진 QoreChain Native 계정이 `MsgCrossVMCall`로 호출.

v3.3.0부터 QoreChain Native 컨트랙트는 `MsgCrossVMCall`로 SVM도 호출할 수 있습니다(테스트넷). 메인넷에서는 크로스 VM 호출을 할 수 없고 SVM 레인은 꺼져 있습니다. 전체 표와 규칙은 [누가 무엇을 호출할 수 있는가](/developer-guide/cross-vm-interoperability#who-can-call-what)를 참조하세요.

---

## 다음 단계

* [크로스-VM 상호운용성](/developer-guide/cross-vm-interoperability#who-can-call-what) — SVM으로의 호출을 포함해 어떤 크로스-VM 호출이 존재하는지
* [EVM 개발](/developer-guide/evm-development) — QoreChain에서의 Solidity 스마트 컨트랙트
* [QoreChain Native 개발](/developer-guide/cosmwasm-development) — Rust 기반 WebAssembly 컨트랙트
