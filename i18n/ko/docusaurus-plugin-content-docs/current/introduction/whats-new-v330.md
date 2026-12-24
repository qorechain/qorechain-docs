---
slug: /introduction/whats-new-v330
title: v3.3.0의 새로운 기능
sidebar_label: v3.3.0의 새로운 기능
---

# v3.3.0의 새로운 기능

v3.3.0 릴리스는 네트워크로 들어오는 모든 것에 양자내성 보호를 적용합니다. 계정, 블록, 노드 연결, IBC 릴레이, 브리지 입금이 대상입니다. 또한 Quantum Vault, Solana 호환 레인, QoreChain Bridge, 그리고 USDT로 가스를 지불하는 기능을 추가합니다. 메인넷 `qorechain-vladi`는 2026년 12월 22일 높이 4,881,500에서 v3.2.10에서 v3.3.0으로 전환되었으며(거버넌스 제안 22), 테스트넷 `qorechain-diana`는 2026년 12월 8일부터 v3.3.0을 실행하고 있습니다.

잔액, 주소, 단위(`uqor`, 소수 6자리), 체인 ID는 바뀌지 않으며 마이그레이션할 것도 없습니다.

:::note 두 가지 기능 그룹
<strong>업그레이드와 함께 메인넷에서 활성화되는 항목:</strong> [첫 번째 표](#live-on-mainnet)의 항목입니다. <strong>v3.3.0에 내장되어 있고 거버넌스를 통해 메인넷에서 단계적으로 열리는 항목:</strong> [두 번째 표](#governance-opens)의 항목입니다. 이들은 테스트넷에서 동작하며, 업그레이드 이후 메인넷에서는 닫혀 있습니다. 각 기능이 어느 네트워크에서 활성화되어 있는지는 아래에 링크된 각 페이지에 나와 있습니다.
:::

## 업그레이드와 함께 메인넷에서 활성화되는 항목 {#live-on-mainnet}

| 변경 사항 | 의미 | 참조 |
| --- | --- | --- |
| 소유 증명 | 새 양자내성 키 등록(`register-key-v2`)에는 등록자가 키를 보유하고 있다는 증명이 포함되어야 합니다. 기존 `register-key`는 거부됩니다. 이미 등록된 키는 계속 동작합니다. | [키 등록](/developer-guide/key-registration) |
| 예외 없는 하이브리드 서명 | 모든 Cosmos 레인 트랜잭션에 ML-DSA-87 서명과 secp256k1 서명이 함께 들어갑니다. 키가 없는 계정은 키 등록만 보낼 수 있습니다. | [양자내성 서명](/developer-guide/post-quantum-signing) |
| 양자내성 합의 | 검증인은 업그레이드 후 ML-DSA 합의 키를 등록합니다. 하이브리드 블록 서명은 업그레이드 후 빨라야 43,200블록 뒤에, 그리고 본딩된 모든 검증인에게 키가 있을 때만 시작됩니다. 파트너와 IBC가 보는 블록 헤더 형식은 그대로입니다. 메인넷의 활성화 높이는 4,924,700(2026년 12월 24일)입니다. | [노드 운영자](/developer-guide/node-operators-v330) |
| 하이브리드 노드 연결 | v3.3.0 노드는 X25519와 ML-KEM-768, 그리고 ML-DSA-65 신원으로 연결합니다. | [노드 운영자](/developer-guide/node-operators-v330) |
| ML-KEM 키 레지스트리 | 계정이 공개 암호화 키 하나를 게시하면 다른 사람이 그 계정에 데이터를 암호화해 보낼 수 있습니다. 멀티시그 계정도 키를 가질 수 있습니다. | [ML-KEM 키](/developer-guide/kem-keys) |
| EVM 가스 상한 | 트랜잭션 하나가 사용할 수 있는 가스는 최대 16,777,216입니다(이전에는 30,000,000). | [EVM 개발](/developer-guide/evm-development) |
| 크로스 VM 콜백 | 컨트랙트가 `executeCrossVMCallWithCallback`으로 VM 사이를 호출합니다. | [콜백이 있는 크로스 VM 호출](/developer-guide/cross-vm-callback) |
| 읽을 수 있는 인증 | 연결된 지갑 키는 읽을 수 있는 텍스트 또는 EIP-712 데이터에 서명하며, 해시값만 단독으로 서명하지 않습니다. 추상 계정은 현재 메인넷에서 꺼져 있습니다. | [연결된 키](/developer-guide/linked-key-signing) |
| 검색 한도 | `tx_search`와 `block_search`는 결과가 100,000건을 넘는 쿼리를 거부합니다. 높이 범위로 쿼리하세요. | [노드 운영자](/developer-guide/node-operators-v330#rpc-search) |
| 활성화된 정적 EVM 프리컴파일 없음 | 메인넷에서는 업그레이드 시점에 정적 프리컴파일이 하나도 활성화되어 있지 않습니다. 각각 이후의 거버넌스 제안으로만 열립니다. | [EVM 프리컴파일](/developer-guide/evm-precompiles) |

## v3.3.0에 내장되어 있고 거버넌스를 통해 메인넷에서 단계적으로 열리는 항목 {#governance-opens}

이 기능들은 v3.3.0 바이너리에 들어 있으며 현재 테스트넷에서 실행됩니다. 메인넷에서는 닫힌 상태로 시작하며 별도의 거버넌스 투표를 통해서만 열립니다. 업그레이드 시점에 메인넷 사용자에게 열려 있는 것은 아무것도 없습니다.

| 기능 | 한 줄 설명 | 참조 |
| --- | --- | --- |
| Quantum Vault | 출금이 지연되는 금고로, 두 번째 양자내성 계열의 오프라인 복구 키와 즉시 동결 기능이 있습니다. | [Quantum Vault](/user-guide/quantum-vault), [CLI 가이드](/developer-guide/quantum-vault-cli) |
| Solana 호환 레인(SVM) | QoreChain에서 Solana 프로그램과 지갑을 사용하며, EVM, SVM, QoreChain Native 사이에 크로스 VM 호출이 가능합니다. | [v3.3.0의 SVM](/developer-guide/svm-v330) |
| QCB 브리지 | QoreChain 자체 라이트 클라이언트가 Ethereum, Base, BNB Chain, Solana를 검증하는 브리지입니다. 먼저 인바운드만 열리며, 아웃바운드와 래핑된 QOR는 외부 감사 이후에만 열립니다. | [QCB 브리지](/developer-guide/qcb-bridge) |
| QORel을 통한 IBC | QoreChain 릴레이어가 하이브리드 트랜잭션에 서명하며, 거버넌스가 위원회를 지정하면 위원회가 파트너 헤더를 증명할 수 있습니다. | [QORel](/qorel/overview) |
| USDT 가스 | USDT로 수수료를 지불하는 메커니즘이 설치되어 있으며 꺼져 있습니다. | [USDT로 가스 지불하기](/developer-guide/usdt-gas) |

## 지갑과 도구

- <strong>QoreX 1.2.9</strong>는 이전 키를 한 번 자동으로 증명하고, 연결된 키에 읽을 수 있는 인증을 보여 주며, ML-KEM 키 창을 추가합니다. [ML-KEM 키](/developer-guide/kem-keys#qorex)를 참조하세요.
- <strong>SDK:</strong> TypeScript, Python, Go, Rust용 [SDK 0.17.1](/sdk/install#whats-new-0171)(Java는 0.16.1이며 0.16.2, 0.17.0, 0.17.1은 2027년 1월 1일 이후에 나옵니다. v3.3.0 클라이언트 지원은 [0.16.2](/sdk/install#whats-new-0160)에서 추가되었습니다), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2, QoreSeal 0.2.2.

## 업그레이드 당일

운영자와 거래소는 [v3.3.0에서 노드 운영하기](/developer-guide/node-operators-v330)를 따르세요. 사용자와 개발자는 [v3.3.0 메인넷 업그레이드](/developer-guide/upgrade-v330)를 참조하세요. 전환 중에는 블록이 생성되지 않는 짧은 정지 구간이 있으며, 블록이 재개될 때까지 RPC, REST, EVM 엔드포인트가 멈추거나 오류를 반환합니다. 따라서 서비스는 실패로 보고하거나 트랜잭션을 두 번 보내지 말고 기다렸다가 재시도해야 합니다.
