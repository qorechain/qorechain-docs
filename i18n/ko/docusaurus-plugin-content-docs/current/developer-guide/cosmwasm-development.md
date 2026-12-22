---
slug: /developer-guide/cosmwasm-development
title: QoreChain Native 개발
sidebar_label: QoreChain Native 개발
sidebar_position: 3
---

# QoreChain Native 개발

QoreChain은 **QoreChain Native** 스마트 컨트랙트를 지원합니다. QoreChain Native는 QoreChain이 자사의 **CosmWasm** 런타임에 붙인 이름으로, 개발자는 표준 CosmWasm 라이브러리(`cosmwasm-std`)를 기반으로 안전하고 샌드박스화된 프로그램을 Rust로 작성하고 이를 WebAssembly로 컴파일합니다. QoreChain Native 컨트랙트는 QoreChain의 트리플 VM 아키텍처 내에서 EVM 및 SVM 프로그램과 함께 실행됩니다.

:::note
아래 명령은 최초 출시 2026년 6월 7일, 현재 체인의 첫 블록 2026년 6월 29일이며 2026년 12월 22일부터 노드 릴리스 **v3.3.0**(거버넌스 제안 22, 높이 4,881,500. v3.2.10은 2026년 12월 9일부터, 긴급 거버넌스 제안 21, 높이 4,653,500. v3.2.9는 2026년 11월 26일부터, 거버넌스 제안 18, 높이 4,420,000. v3.2.8은 2026년 11월 18일부터, v3.2.7은 2026년 11월 12일부터, v3.2.6은 2026년 11월 4일부터, v3.2.5는 2026년 10월 29일부터, v3.2.4는 2026년 10월 23일부터)을 실행하는 **`qorechain-vladi`** 메인넷을 사용합니다. v3.3.0을 실행하는 테스트넷(2026년 12월 8일부터. 11월 24일부터 v3.2.10, 11월 20일부터 v3.2.9, 11월 12일부터 v3.2.8, 2026년 10월 19일부터 v3.2.4)의 경우 `--chain-id qorechain-diana`로 대체하세요.
:::

:::caution 코드 업로드 및 인스턴스화에는 메인넷에서 명시적 권한이 필요하며, 테스트넷은 다릅니다
이 글 작성 시점 기준(2026년 10월 27일 확인), `code_upload_access`와 `instantiate_default_permission`은 **메인넷**에서 둘 다 **`Nobody`**로 설정되어 있습니다. 즉, QoreChain Native의 기반 런타임인 CosmWasm에 대한 업계 전반의 보안 권고에 따라 `MsgStoreCode`와 `MsgInstantiateContract`는 임의의 계정에 열려 있지 않습니다. **`qorechain-diana` 테스트넷**에서는 설정이 다릅니다. `code_upload_access`는 여전히 `Nobody`이지만(코드는 거버넌스를 통해서만 저장됨), `instantiate_default_permission`은 2026년 10월 27일 테스트넷 거버넌스가 설정한 **`Everybody`**이므로, 저장된 코드 자체의 권한이 허용하는 경우 어떤 계정이든 이를 인스턴스화할 수 있습니다. 메인넷에서 아래 단계가 성공하려면 거버넌스를 통해 계정(또는 특정 주소 목록)에 업로드/인스턴스화 권한을 부여받아야 합니다. 이는 거버넌스가 변경할 수 있는 종류의 설정이므로 먼저 실시간 파라미터를 확인하세요(현재 메인넷에는 저장된 컨트랙트 코드가 전혀 없습니다):

```bash
qorechaind query wasm params
# or: curl -s https://api.qore.host/cosmwasm/wasm/v1/codes/params  (substitute api-testnet.qore.host for testnet)
```

체인의 서킷 브레이커는 네트워크 전체에서 메시지 유형을 끌 수도 있습니다(`qorechaind query circuit disabled-list`). **메인넷**에서는 `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2`가 목록에 올라 있으므로, 권한만 올려서는 이 항목들이 해제되기 전까지 충분하지 않습니다. **테스트넷**에서는 `MsgStoreCode`만 목록에 올라 있습니다. 인스턴스화는 열려 있고 업로드는 열려 있지 않습니다.

**테스트넷: 거버넌스가 저장한 검토된 컨트랙트.** 테스트넷에서는 일반 계정이 코드를 업로드할 수 없으므로, 거버넌스가 누구나 인스턴스화할 수 있는(`instantiate_permission`이 `Everybody`) 검토된 컨트랙트 다섯 개를 저장했습니다. cw20-base(토큰), cw721-base(NFT 컬렉션), cw4-group, cw3-fixed-multisig, 그리고 작은 카운터 컨트랙트입니다. 이 글을 쓰는 시점에는 이 순서대로 코드 ID 859부터 863까지이며, `GET /cosmwasm/wasm/v1/code`에 거버넌스 모듈 계정을 생성자로 하여 나열되고 `data_hash`로 식별됩니다. ID는 하드코딩하지 말고 실시간 목록에서 읽으십시오. 이 컨트랙트들은 테스트넷에만 있으며, 메인넷에는 저장된 코드가 없습니다.

이 제한은 이미 인스턴스화된 컨트랙트에는 영향을 주지 않습니다. 기존 컨트랙트에 대한 `execute`와 `query`는 이 설정과 무관하게 정상적으로 작동합니다.
:::

:::caution `tx pqc cosign`으로 서명하세요
메인넷과 테스트넷은 모든 Cosmos 레인 트랜잭션에 하이브리드 양자 내성 서명을 요구하므로, 이 페이지의 `tx` 명령은 그대로는 브로드캐스트되지 않습니다. 이 명령들은 `--generate-only > tx.json`으로 트랜잭션을 구성합니다. 그런 다음 `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>`로 서명하고 브로드캐스트하세요(서명기는 [다운로드 매니페스트](/developer-guide/running-a-node#fetch-the-manifest)의 릴리스 바이너리에 포함되어 있으며, 공개 소스에서 빌드한 바이너리에는 없습니다). 네트워크 수수료 하한은 **가스 단위당 0.1 uqor**이며, `--gas-prices 0.1uqor`가 이를 나타냅니다. 하이브리드 서명은 시뮬레이션에 포함되지 않는 약 47,000 가스를 추가하므로 `1.5` 조정값을 사용합니다. (v3.2.7부터, 테스트넷은 2026년 11월 6일부터, 메인넷은 2026년 11월 12일부터, 포스트 양자 검증 비용은 고정 2,000 가스입니다.) [양자 내성 서명](/developer-guide/post-quantum-signing)을 참조하세요.
:::

---

## 사전 요구 사항

| 의존성                 | 버전       | 용도                        |
| -------------------------- | ------------- | ------------------------------ |
| **Rust**                   | 최신 안정 버전 | 컨트랙트 컴파일           |
| **wasm32-unknown-unknown** | target        | WebAssembly 컴파일 타깃 |
| **cargo-generate**         | 최신        | 프로젝트 스캐폴딩            |
| **cosmwasm-std**           | 1.5+          | CosmWasm 표준 라이브러리              |

Wasm 타깃을 설치하세요:

```bash
rustup target add wasm32-unknown-unknown
```

---

## 컨트랙트 라이프사이클

QoreChain Native 컨트랙트는 다섯 단계의 라이프사이클을 따릅니다: **빌드(Build)**, **저장(Store)**, **인스턴스화(Instantiate)**, **실행(Execute)**, **조회(Query)**.

1. **빌드** — 컨트랙트를 최적화된 WebAssembly로 컴파일합니다:

   ```bash
   cd my-contract

   # Standard build
   cargo build --release --target wasm32-unknown-unknown

   # Optimized build (recommended for deployment)
   docker run --rm -v "$(pwd)":/code \
     cosmwasm/rust-optimizer:0.15.0
   ```

   최적화된 `.wasm` 파일은 `artifacts/` 디렉터리에 생성됩니다.

2. **저장** — 컴파일된 컨트랙트를 체인에 업로드합니다:

   ```bash
   qorechaind tx wasm store contract.wasm \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   트랜잭션이 확정된 후(위에서 설명한 대로 `tx pqc cosign`으로 `tx.json`에 서명하고 브로드캐스트), 저장된 코드 ID를 조회합니다:

   ```bash
   qorechaind query wasm list-code
   ```

3. **인스턴스화** — 저장된 코드 ID로부터 새 컨트랙트 인스턴스를 생성합니다:

   ```bash
   qorechaind tx wasm instantiate <code-id> \
     '{"count": 0, "owner": "qor1..."}' \
     --label "my-counter-contract" \
     --from mykey \
     --no-admin \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   | 플래그                | 설명                                    |
   | ------------------- | ---------------------------------------------- |
   | `<code-id>`         | store 트랜잭션에서 반환된 숫자 ID |
   | `--label`           | 이 인스턴스에 대한 사람이 읽을 수 있는 레이블         |
   | `--no-admin`        | 관리자 주소 없음(컨트랙트가 불변)       |
   | `--admin <address>` | 컨트랙트를 마이그레이션할 수 있는 관리자 설정      |

   컨트랙트 주소를 검색합니다:

   ```bash
   qorechaind query wasm list-contract-by-code <code-id>
   ```

4. **실행** — 상태를 변경하기 위해 컨트랙트의 execute 진입점을 호출합니다:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"increment": {}}' \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   자금을 첨부하여 실행합니다:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"deposit": {}}' \
     --amount 1000000uqor \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

5. **조회** — 트랜잭션을 제출하지 않고 컨트랙트 상태를 읽습니다:

   ```bash
   qorechaind query wasm contract-state smart <contract-addr> \
     '{"get_count": {}}'
   ```

   조회 응답은 JSON으로 반환됩니다.

---

## 가스와 업로드 한도(v3.2.8) {#gas-and-limits}

릴리스 v3.2.8부터(테스트넷은 2026년 11월 12일부터, 메인넷은 2026년 11월 18일부터):

- **실행 가스가 재산정됩니다.** 블록에서 컨트랙트 코드를 처음 호출할 때는 로드 비용이 부과됩니다(cw20 전송은 블록 내 첫 호출에 약 533,000 가스, 반복 호출에는 약 84,000 가스). 호출 준비와 메모리 증가에도 비용이 부과되며, 혼잡 계수가 기본적으로 1배에서 최대 20배까지 가격을 조정합니다. 항상 시뮬레이션하고 최소 30%를 더하세요. 컨트랙트 호출의 가스를 하드코딩하지 마세요. [컨트랙트 호출 가스](/sdk/guides/cosmwasm#gas)를 참조하세요.
- **업로드는 제한되며 계속 거버넌스가 관리합니다.** 접근 권한을 먼저 확인하고, 멤풀은 허용된 발신자의 업로드만 받아들입니다. 업로드는 선언된 크기에 대한 가스를 미리 지불합니다(cw20은 약 990만 가스, cw721은 약 2,280만 가스). 모듈은 함수가 최대 4,096개이고 컴파일 결과가 최대 32 MiB여야 하며, 부동소수점 명령은 업로드 시에도, 이미 저장된 코드의 호출 시에도 거부됩니다.

## 유용한 조회

```bash
# List all stored code
qorechaind query wasm list-code

# List all instances of a specific code ID
qorechaind query wasm list-contract-by-code <code-id>

# Get contract info (code ID, admin, label)
qorechaind query wasm contract <contract-addr>

# Get raw contract state by key
qorechaind query wasm contract-state raw <contract-addr> <key-hex>

# Get full contract state (all keys)
qorechaind query wasm contract-state all <contract-addr>

# Get contract history (instantiate/migrate events)
qorechaind query wasm contract-history <contract-addr>
```

---

## 컨트랙트 구조

일반적인 QoreChain Native 컨트랙트에는 세 개의 진입점이 있습니다:

```rust
use cosmwasm_std::{
    entry_point, Binary, Deps, DepsMut, Env, MessageInfo,
    Response, StdResult,
};

#[entry_point]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    msg: InstantiateMsg,
) -> StdResult<Response> {
    // Initialize contract state
    Ok(Response::new().add_attribute("method", "instantiate"))
}

#[entry_point]
pub fn execute(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    msg: ExecuteMsg,
) -> StdResult<Response> {
    // Handle state-changing operations
    Ok(Response::new().add_attribute("method", "execute"))
}

#[entry_point]
pub fn query(
    deps: Deps,
    _env: Env,
    msg: QueryMsg,
) -> StdResult<Binary> {
    // Handle read-only queries
    Ok(Binary::default())
}
```

---

## 크로스 VM 호출

QoreChain Native 컨트랙트는 자신을 발신자로 하는 `MsgCrossVMCall` 체인 메시지를 동기(기본값) 또는 큐 방식으로 디스패치하여 **EVM**을 호출할 수 있습니다. [QoreChain Native 컨트랙트에서 EVM 컨트랙트로](/developer-guide/cross-vm-reference#wasm-to-evm)를 참조하세요. 이를 위한 전용 컨트랙트 측 바인딩은 없습니다(컨트랙트가 내보낼 수 있는 커스텀 `QoreChainMsg` 메시지가 없음). QoreChain Native 컨트랙트는 v3.3.0(테스트넷)부터 **SVM**도 호출할 수 있습니다. v3.2.3부터는 호출자 자신의 레인으로 향하는 호출이 거부되며, 실패한 대기열 호출은 부작용을 남기지 않습니다. v3.3.0부터는 `0x0901` 브리지를 통해 도달한 컨트랙트가 EVM을 다시 호출할 수 있습니다. 모든 방향은 [누가 무엇을 호출할 수 있는가](/developer-guide/cross-vm-interoperability#who-can-call-what)를 참조하세요.

:::caution 크로스 VM 호출은 메인넷에서 꺼져 있습니다
`MsgCrossVMCall`은 메인넷의 서킷 브레이커 목록(`qorechaind query circuit disabled-list`)에 올라 있고 그곳의 SVM 레인은 꺼져 있으므로, 메인넷에서는 크로스 VM 호출을 할 수 없습니다(2026년 11월 29일 확인). 테스트넷에서는 호출 메시지가 활성화되어 있습니다.
:::

---

## 모듈 통합

QoreChain Native 컨트랙트는 표준 메시지 전달을 통해 Cosmos SDK 모듈과 상호작용할 수 있습니다:

```rust
// Send native tokens via the bank module
let send_msg = BankMsg::Send {
    to_address: "qor1recipient...".to_string(),
    amount: vec![Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    }],
};

// Delegate to a validator via the staking module
let delegate_msg = StakingMsg::Delegate {
    validator: "qorvaloper1...".to_string(),
    amount: Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    },
};
```

---

## 컨트랙트 마이그레이션

컨트랙트가 `--admin` 주소로 인스턴스화된 경우, 관리자는 이를 새 코드 ID로 마이그레이션할 수 있습니다:

```bash
qorechaind tx wasm migrate <contract-addr> <new-code-id> \
  '{"migrate_msg": {}}' \
  --from admin-key \
  --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
  --generate-only > tx.json
```

이는 기존 컨트랙트 상태와 함께 새 코드의 `migrate` 진입점을 호출합니다.

---

## 다음 단계

* [크로스 VM 상호운용성](/developer-guide/cross-vm-interoperability#who-can-call-what) — QoreChain Native에서 EVM으로의 호출을 포함해 어떤 크로스 VM 호출이 존재하는지
* [SVM 개발](/developer-guide/svm-development) — QoreChain에 BPF 프로그램 배포
* [EVM 프리컴파일](/developer-guide/evm-precompiles) — Solidity 프리컴파일 참조(메인넷에서 활성화된 것은 없고, 테스트넷의 활성 목록에는 네 개가 있음)
