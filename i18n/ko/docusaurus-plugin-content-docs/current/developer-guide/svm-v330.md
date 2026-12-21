---
slug: /developer-guide/svm-v330
title: "v3.3.0의 SVM: Solana 도구, Anchor, 크로스 VM 방향"
sidebar_label: v3.3.0의 SVM
sidebar_position: 12
---

# v3.3.0의 SVM: Solana 도구, Anchor, 크로스 VM 방향

릴리스 <strong>v3.3.0</strong>에는 SVM 레인(Solana 프로그램을 실행하는 레인)과 EVM, SVM, QoreChain Native 사이의 모든 크로스 VM 방향이 들어 있습니다. 이 페이지는 Solana 도구를 쓰는 개발자에게 v3.3.0이 무엇을 바꾸는지, 오늘 사용할 수 있는 부분은 어디까지인지, 메인넷에서 열려 있지 않은 부분은 무엇인지를 설명합니다.

단계별 가이드는 반복하지 않습니다. 키 증명, 윈도우 명령, 배포와 호출은 [테스트넷의 SVM (v3.2.9)](/developer-guide/svm-testnet-v329)을 읽으세요. 이 페이지는 v3.3.0의 사실, 지금 적용되는 수수료, 2026년 12월 21일에 테스트한 내용, 그리고 Solana에서 EVM과 Native로 가는 방향 지도를 더합니다.

## 어디에서 라이브인가 {#status}

| 네트워크 | SVM 레인의 상태 |
| ------- | --------------------- |
| 테스트넷 `qorechain-diana` (v3.3.0) | <strong>지금 라이브입니다.</strong> `GET /qorechain/svm/v1/params`는 2026년 12월 21일에 `enabled: true`와 `deploy_mode: PERMISSIONLESS`를 반환했습니다 |
| 메인넷 `qorechain-vladi` | <strong>닫혀 있습니다.</strong> 같은 쿼리가 업그레이드 전인 2026년 12월 21일에 `enabled: false`를 반환했습니다. 이 레인은 v3.3.0에 내장되어 있으며 <strong>업그레이드 시점에 메인넷에서 닫힌 채로 시작</strong>합니다. 별도의 투표를 거치는 거버넌스를 통해 메인넷에서 단계적으로 열립니다. 날짜는 정해지지 않았습니다 |

아래에서 직접 실행할 수 있는 모든 것은 테스트넷을 대상으로 실행합니다. 거버넌스 투표가 SVM을 열기 전까지는 SVM을 기준으로 메인넷 출시를 계획하지 말고, 먼저 라이브 파라미터를 읽으세요.

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

첫 번째 응답(테스트넷, 2026년 12월 21일)은 `enabled`가 `true`, `deploy_mode`가 `PERMISSIONLESS`, `max_cpi`가 `4`, `max_program_size`와 `max_account_data_size`가 둘 다 `10485760`(10 MiB), `compute_budget_max`가 `1400000`이었습니다. 두 번째(메인넷)는 `enabled`가 `false`였습니다.

## v3.3.0이 SVM 개발자에게 바꾸는 것 {#changes}

* <strong>Solana 서명 한 개의 비용은 0.05 QOR입니다.</strong> Solana 서명 한 개를 싣는 트랜잭션은 500,000 가스로 책정되며, 체인의 최소 가스 가격인 가스당 0.1 uqor에서 0.05 QOR입니다. `getFeeForMessage`는 2026년 12월 21일에 서명 한 개짜리 전송에 대해 50,000,000 lamports를 반환했습니다. QoreChain에서 화면의 1 "SOL"은 1 QOR입니다. v3.3.0 이전에는 이 수수료가 0.045 QOR이었습니다.
* <strong>크로스 VM 방향이 켜져 있습니다.</strong> 테스트넷에서 QoreChain Native 컨트랙트는 SVM 프로그램을 호출할 수 있고, SVM 프로그램은 EVM이나 Native 컨트랙트를 호출할 수 있으며(거버넌스가 등록한 경우에만), EVM 브리지는 호출자를 다시 호출할 수 있습니다. [크로스 VM 방향](#crossvm)을 참조하세요.
* <strong>SVM 가치 흐름에 대한 한도가 존재합니다.</strong> 이에 대한 파라미터는 테스트넷에 있으며 `0`으로 설정되어 있는데, 이는 꺼짐을 뜻합니다. [가디언과 한도](#guardians)를 참조하세요.
* <strong>배포 정책.</strong> 테스트넷 레인에는 배포 모드가 있습니다. 거기서는 `PERMISSIONLESS`입니다(누구나 배포할 수 있음). 메인넷에서 레인은 개방 투표에서 거버넌스가 정한 모드로 열립니다.
* <strong>프로그램 호출(CPI)의 최대 깊이: 4.</strong> 라이브 파라미터 `max_cpi`는 두 네트워크 모두 4입니다.

## Solana 도구 연결하기 {#connect}

SVM 엔드포인트는 `https://svm-testnet.qore.host`입니다. Solana 명령줄이 이를 가리키게 하세요.

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Solana 자체에서도 작업한다면 일반 설정이 그대로 유지되도록 별도의 설정 파일(`solana -C <file>`)을 사용하세요.

### 테스트한 메서드 {#methods}

이 호출들은 2026년 12월 21일에 `https://svm-testnet.qore.host`로 보냈으며 정상적인 응답이 돌아왔습니다.

| 메서드 | 확인한 응답 |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, 체인 id `qorechain-diana`와 제네시스 해시 포함 |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | 체인 높이(첫 호출에서 12,210,197). 슬롯 하나가 블록 하나입니다 |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | base58 블록해시와 150블록 앞의 `lastValidBlockHeight` |
| `getBalance` | lamports 단위. System 프로그램의 경우 1이었습니다 |
| `getAccountInfo` (base64) | System 프로그램 계정, `executable` true |
| `getMinimumBalanceForRentExemption` | 1,024바이트에 8,017,920 lamports |
| `getRecentPrioritizationFees` | 수수료 0인 항목 하나 |
| `getFeeForMessage` | 서명 한 개짜리 전송에 50,000,000 lamports |
| `simulateTransaction` | System 프로그램뿐 아니라 Anchor 프로그램에서도 실제 수수료, 로그, 소비된 단위 |
| `getTransaction` | 체인이 모르는 서명에 대해 `null` |
| 알 수 없는 메서드 | 오류 `-32601`, `method not found` |

Solana 명령줄도 `solana program show`, `solana program show --buffers`, `solana program dump`, `solana balance`로 동작했습니다. 전체 메서드 목록은 [Solana 호환 JSON-RPC](/api-reference/json-rpc-solana-compatible)에 있습니다. 위 표에 없는 메서드는 이번에 테스트하지 않았습니다. 이 페이지는 표에 있는 것 이상의 호환성을 주장하지 않습니다.

### 트랜잭션 보내기 {#send}

<strong>공개 엔드포인트는 Solana 트랜잭션을 릴레이합니다</strong>. `https://svm-testnet.qore.host`의 `sendTransaction`은 서명 키에 열린 윈도우가 있으면 받아들여집니다(아래 참조). 2026년 12월 21일에 엔드포인트 운영자가 Solana 명령줄로 이 엔드포인트를 통해 테스트 전송을 보냈고, 캐리어 트랜잭션 `MsgSolanaTransaction`으로 코드 0에서 확정되었습니다(예: Solana 서명 `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, 슬롯 12,240,642). 같은 날 이른 시간에는 엔드포인트 뒤의 두 노드 중 하나에 릴레이어 키가 없어 `-32603`(`this node relays no Solana transactions`)으로 응답했습니다. 이는 수정되었으며, 그런 응답을 보게 되면 요청을 다시 보내세요. 명령줄에서 릴레이하거나 직접 게이트웨이를 운영할 수도 있으며, 이는 [공개 게이트웨이 없이 전송하기](/developer-guide/svm-testnet-v329#relay)에 설명되어 있습니다.

2026년 12월 21일에 측정한, 명령줄 릴레이 경로에 필요한 것:

* 캐리어 가스: `--gas 500000 --fees 50000uqor`로 서명 한 개짜리 전송을 실었습니다(399,312 가스 사용). `--gas 400000`은 가스가 부족했습니다.
* 프로그램의 배포 명령처럼 500,000 가스 넘게 필요한 캐리어는, 캐리어가 Solana 트랜잭션이 서명한 금액보다 더 비쌀 수 없으므로 Solana 트랜잭션이 더 높은 수수료에 서명해야 합니다. `solana program deploy ... --with-compute-unit-price 30000000000`이 이를 처리했습니다. 이때 캐리어는 1,054,047 가스를 사용했습니다. 게이트웨이의 오류가 설정할 정확한 가격을 알려 주며, [수수료](/developer-guide/svm-testnet-v329#fees)를 참조하세요.

### 인가 윈도우와 키 증명 {#window}

Solana 키는 양자내성 키로 여는 윈도우 안에서만 사용자의 QoreChain 계정을 대신해 동작합니다. v3.3.0은 v3.2.9의 윈도우 규칙을 하나도 바꾸지 않습니다. 블록 1~17,280, 트랜잭션 1~1,000, 가치 한도, 최대 16개의 나열된 프로그램, 그리고 Solana 키가 스스로 서명하는 키 증명입니다. 증명 텍스트와 명령은 [테스트넷의 SVM](/developer-guide/svm-testnet-v329#step-proof)에 있습니다.

2026년 12월 21일에 확인한 내용:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` 다음에 `tx pqc cosign`을 실행하자 윈도우가 열렸습니다(트랜잭션 `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, 높이 12,210,249). 윈도우는 `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000(uqor)으로 다시 읽혔습니다.
* 같은 키로 두 번째 윈도우를 여는 것도 동작했고, 명령이 다음 논스를 스스로 읽었습니다(첫 윈도우 뒤에 `key_proof_nonce`가 `1`이었습니다). 새 윈도우가 이전 윈도우를 대체합니다.
* 윈도우는 허용된 모든 트랜잭션의 수수료를 셉니다. 건당 0.05 QOR인 쓰기 트랜잭션 약 130개로 이루어진 배포 한 번이 10 QOR 윈도우를 다 소진했으므로, 쓰기, 렌트, 전송에 필요한 가치를 계획하세요.
* 윈도우에는 등록된 양자내성 키가 필요합니다. [키 등록](/developer-guide/key-registration)을 참조하세요.

지갑에서 사용하기: <strong>Phantom과 다른 Wallet Standard 지갑은 이번에 테스트하지 않았습니다.</strong> 지갑은 다른 Solana 트랜잭션처럼 Ed25519 트랜잭션에 서명하지만, 그 키에는 먼저 열린 윈도우가 있어야 합니다.

## Anchor 프로그램 배포하기 {#anchor}

2026년 12월 21일에 사용한 툴체인: `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0(platform tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build`는 127,816바이트의 `target/deploy/hello.so`를 만들었습니다. 프로그램 id는 `declare_id!`와 `target/deploy/hello-keypair.json`에 있는 것입니다.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

이 플래그를 쓰는 이유: `--skip-feature-verify`는 그렇지 않으면 도구가 ELF를 Solana 자체의 기능 집합과 대조하기 때문이고, `--use-rpc`는 확인을 HTTP로 폴링하기 위해서이며, `--with-compute-unit-price`는 큰 배포 명령 때문입니다(위 참조). 배포자 키는 단계별 가이드에서처럼 윈도우에서 자금을 준 일반 Solana 키입니다.

일회용 계정으로 테스트넷에서 일어난 일(2026년 12월 21일):

| 항목 | 값 |
| ---- | ----- |
| 프로그램 id | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| 크기 | 127,816바이트, `solana program dump`로 동일하게 다시 읽힘 |
| 쓰기 비용 | 쓰기 트랜잭션당 0.05 QOR. 버퍼에 약 130번의 쓰기가 들었음 |
| 프로그램 데이터에 묶인 렌트 | 0.89080344 QOR(프로그램을 닫으면 환불 가능) |
| 배포 트랜잭션(캐리어) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, 높이 12,211,146, 코드 0, 1,054,047 가스 |
| 배포의 Solana 서명 | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

이번 실행에서의 참고 사항:

* <strong>제가 이것을 실행했을 때 공개 엔드포인트는 아직 릴레이하지 않았습니다</strong>(2026년 12월 21일 늦게부터 릴레이합니다). 그래서 서명된 각 트랜잭션을 명령줄 릴레이(`tx svm solana-tx`, 그다음 `tx pqc cosign`)에 넘기는 작은 로컬 게이트웨이를 통해 모든 쓰기를 보냈습니다. 이것은 제가 구성한 테스트 환경이며 제품 기능이 아닙니다. 일반적인 구성은 릴레이어 키가 있는 게이트웨이를 운영하며, 위 링크를 참조하세요.
* <strong>빠르게 보내면 쓰기가 거부될 수 있습니다.</strong> 이번 실행에서는 약 130번의 쓰기 중 37번이 한 번 실패했고 `solana`가 `--buffer`로 재개할 버퍼 시드 문구를 출력했습니다. 버퍼 키를 복구해 재개하자 배포가 완료되었습니다. 단계별 가이드가 말하듯이 먼저 버퍼를 쓰고, 확인한 다음, 버퍼에서 배포하세요.
* <strong>`anchor deploy` 자체는 이번에 실행하지 않았습니다.</strong> 프로그램은 `anchor deploy`가 호출하는 `solana program deploy`로 배포했습니다. 여기서 `anchor deploy`는 테스트하지 않은 것으로 취급하세요.
* <strong>프로그램 호출:</strong> 템플릿의 `initialize` 명령을 계정 없이 시뮬레이션하자 프로그램이 실행되어 1,920 컴퓨트 단위 뒤에 Anchor 오류 `AccountNotEnoughKeys`(3005)를 반환했습니다. 이는 프로그램이 로드되어 실행되었음을 보여 줍니다. 올바른 계정으로 명령을 성공적으로 호출하는 것은 이번에 하지 <strong>않았습니다</strong>.

## 크로스 VM 방향 {#crossvm}

크로스 VM 호출은 하나의 트랜잭션 안에서 실행됩니다. 어느 구간이든 실패하면 그 트랜잭션의 모든 것이 되돌려집니다. 대기열(`async`)은 별도의 경로이며, [크로스 VM 호출 레퍼런스](/developer-guide/cross-vm-reference)를 참조하세요. 메시지 한도는 65,536바이트이고 대기열 호출은 100블록 뒤에 타임아웃됩니다. 호출은 모든 컨트랙트에 열려 있지 않습니다. 거버넌스 허용 목록 `bridge_allowed_targets`가 EVM 브리지가 도달할 수 있는 컨트랙트와 프로그램을 결정합니다.

2026년 12월 21일 테스트넷에서 읽은 내용:

* `GET /qorechain/crossvm/v1/params`: `enabled` `true`, `bridge_allowed_targets`에 `cosmwasm:` 항목 여덟 개와 `svm:11111111111111111111111111111111`(System 프로그램), 그리고 <strong>`svm_outbound_programs`는 비어 있음</strong>.
* 서킷 브레이커 목록에는 `/cosmwasm.wasm.v1.MsgStoreCode`만 있었으므로 `MsgCrossVMCall`, `MsgExecuteProgram`, `MsgSolanaTransaction`은 중지되지 않았습니다.
* EVM 브리지 프리컴파일 `0x0901`이 활성 프리컴파일 목록에 있었습니다. `0x0A01`, `0x0A02`, `0x0C01`도 활성이었습니다.
* 콜백 스위치와, SVM 프로그램이 자신의 권한으로 가치를 지불할 수 있게 하는 스위치를 포함해 v3.3.0의 모든 크로스 VM 프로토콜 스위치가 켜짐으로 읽혔습니다.

| 방향 | 테스트넷 (v3.3.0) | 업그레이드 시점의 메인넷 |
| --------- | ---------------- | ---------------------- |
| EVM 계정 또는 컨트랙트에서 SVM으로, `0x0901`을 통해 | 허용 목록에 있는 프로그램에는 사용 가능. 코드가 없는 계정에는 EVM 윈도우와 브리지 예산이 있는 SVM 윈도우가 필요 | 닫힘: 업그레이드 시점에 활성인 정적 프리컴파일이 없고, 허용 목록이 비어 있으며, SVM 레인이 닫혀 있음 |
| 콜백이 있는 EVM 컨트랙트에서 SVM으로, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | 이 함수는 v3.3.0에 있으며 `targetVM`은 1(QoreChain Native) 또는 2(SVM). <strong>이번에는 호출하지 않음</strong> | 이 함수는 업그레이드와 함께 제공되지만 닫혀 있는 `0x0901`을 통해 도달하므로 아직 메인넷에서 사용할 수 없음 |
| Native 계정(20바이트 주소)에서 SVM으로, `MsgCrossVMCall` | 계정 자신의 메시지로 사용 가능 | 닫힘(`MsgCrossVMCall`이 중지되어 있고 SVM 레인이 닫혀 있음) |
| QoreChain Native 컨트랙트에서 SVM으로 | 사용 가능. 컨트랙트는 SVM 쪽에서 자신을 위해 파생된 주소로 서명 | SVM 레인과 함께 닫힘 |
| SVM 프로그램에서 EVM 또는 QoreChain Native로 | 거버넌스가 `svm_outbound_programs`에 등록한 프로그램만 가능. <strong>2026년 12월 21일에 등록된 것이 없었으므로</strong> 어떤 프로그램도 불가능 | 닫힘 |

SVM 프로그램에서의 호출 방식: 프로그램이 CPI로 네이티브 프로그램 `QoreXVM111111111111111111111111111111111111`을 호출합니다. 유일한 계정은 호출하는 프로그램이 서명하는 PDA입니다. 지갑 서명자는 거기서 절대 받아들여지지 않습니다. 명령당 이런 호출은 최대 4개입니다. 대상의 응답은 프로그램에 반환되지 않고 이벤트에 나타납니다. 등록된 프로그램이 없기 때문에 이 방향은 이번에 <strong>실행하지 않았습니다</strong>.

2026년 12월 21일 테스트 실행: 제 계정에서 Memo 프로그램으로 보낸 `MsgCrossVMCall`(`qorechaind tx crossvm call svm <program> --payload <hex>`)이 SVM 엔진에 도달했고 프로그램이 제 페이로드를 거부했습니다(`svm error 15: invalid instruction data`, 트랜잭션 `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, 높이 12,211,181). SVM 프로그램으로 보내는 크로스 VM 호출의 페이로드는 크로스 VM 명령 인코딩(서명자 및 쓰기 가능 플래그가 있는 계정, 그다음 명령 데이터)인데, 저는 원시 텍스트를 보냈습니다. Memo 프로그램에 올바른 인코딩으로 보낸 호출은 2026년 11월 23일에 성공했습니다([크로스 VM 상호운용성](/developer-guide/cross-vm-interoperability#who-can-call-what) 참조). 이번에는 반복하지 않았습니다.

## 가디언과 한도 {#guardians}

* <strong>가디언은 흐름을 중지할 수 있습니다. 다시 여는 것은 거버넌스만 할 수 있습니다.</strong> 중지된 흐름은 서킷 브레이커 항목입니다. 테스트넷에서 목록에는 2026년 12월 21일에 항목이 하나(컨트랙트 업로드) 있었으므로 SVM이나 크로스 VM 흐름은 중지되지 않았습니다. 가디언의 중지는 이번에 테스트하지 않았습니다.
* <strong>SVM 가치 흐름에 대한 한도가 존재하며 테스트넷에서는 꺼져 있습니다.</strong> 파라미터 `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor`, `max_account_outflow_share_bps`는 2026년 12월 21일 테스트넷에서 모두 `0`으로 읽혔습니다. `0`은 한도가 꺼져 있다는 뜻이며, 0보다 큰 값은 한도를 켭니다. 메인넷에서는 레인이 닫혀 있으며, 거버넌스가 레인을 열 때 이 한도를 설정합니다.
* 커스터디 파라미터 `max_custody_uqor`, `max_custody_hard_uqor`, `max_account_excess_uqor`는 테스트넷에서 0이 아닌 값을 가집니다. 의존하기 전에 라이브 값을 읽으세요.

## 메인넷의 상태 {#mainnet}

* SVM 레인: <strong>닫힘</strong>(`enabled: false`). v3.3.0의 일부이며 업그레이드 시점에 닫힌 채로 시작합니다. 별도의 투표를 거치는 거버넌스를 통해 단계적으로 열립니다. 그때까지 `sendTransaction`, 배포, 크로스 VM 호출의 모든 SVM 방향은 거부됩니다.
* SVM으로의 크로스 VM 호출: 레인과 함께 닫힘.
* `executeCrossVMCallWithCallback`은 업그레이드와 함께 제공되며, 이 함수가 거치는 브리지 프리컴파일은 업그레이드 시점에 메인넷에서 활성이 아닙니다.
* 그 외에는 바뀌는 것이 없습니다. 잔액, 주소, 단위(`uqor`, 소수 6자리), 체인 id는 그대로입니다.

## 이번에 테스트하지 않은 것 {#not-tested}

* Phantom과 다른 Wallet Standard 지갑.
* `anchor deploy`(프로그램은 `solana program deploy`로 배포함).
* 배포한 Anchor 프로그램의 명령을 성공적으로 호출하는 것.
* v3.3.0에서의 `executeCrossVMCallWithCallback`과 `0x0901`을 통한 EVM에서 SVM으로의 호출.
* SVM에서 EVM으로, 그리고 SVM에서 QoreChain Native로(등록된 프로그램이 없음).
* 가디언의 중지와 0보다 큰 한도.

## 함께 보기 {#see-also}

* [테스트넷의 SVM (v3.2.9)](/developer-guide/svm-testnet-v329): 전체 안내, 키 증명, 윈도우, 오류.
* [SVM 레인 (v3.2.8)](/developer-guide/svm-lane-v328): 레인 상태, 렌트와 커스터디 한도.
* [크로스 VM 상호운용성](/developer-guide/cross-vm-interoperability)과 [크로스 VM 호출 레퍼런스](/developer-guide/cross-vm-reference).
* [v3.3.0 업그레이드](/developer-guide/upgrade-v330).
* [양자내성 서명](/developer-guide/post-quantum-signing)과 [키 등록](/developer-guide/key-registration).
