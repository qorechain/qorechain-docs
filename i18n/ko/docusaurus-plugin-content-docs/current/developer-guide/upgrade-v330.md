---
title: "v3.3.0 메인넷 업그레이드"
---

# v3.3.0 메인넷 업그레이드

메인넷 `qorechain-vladi`는 2026-12-22부터 v3.3.0을 실행하며, 거버넌스 제안 22로 높이 4,881,500에서 적용되었습니다. 테스트넷 `qorechain-diana`는 2026년 12월 8일부터 이를 실행하고 있습니다. 이 페이지는 사용자, 개발자, 거래소, 노드 운영자가 바꿔야 할 내용을 정리합니다.

## 네트워크별 현황 {#status}

| 기능 | 메인넷 `qorechain-vladi` | 테스트넷 `qorechain-diana` |
| --- | --- | --- |
| 하이브리드 ML-DSA-87 계정 서명(Native 레인) | 필수 | 필수 |
| Ed25519와 함께 쓰는 ML-DSA-65 검증인 서명 | 블록 4,924,700부터 라이브, [검증인](#validators) 참조 | 라이브 |
| 양자내성 노드 연결 | v3.3.0 노드 사이 | v3.3.0 노드 사이 |
| SVM | 닫힘 | 열림 |
| Quantum Vault 생성 | 닫힘 | 열림 |
| 크로스 VM 호출 | 사용자에게 열려 있지 않음 | 열림, [규칙](/developer-guide/cross-vm-interoperability#who-can-call-what) 범위 내 |
| USDT로 지불하는 가스 | 꺼짐 | 꺼짐 |
| 외부 방향 브리지 전송과 래핑된 QOR | 꺼짐 | 꺼짐 |

메인넷에서 닫힘 또는 꺼짐으로 표시된 기능은 노드 소프트웨어에 들어 있지만 사용할 수 없습니다. 거버넌스가 결정할 때만 열립니다.

## 트랜잭션을 보내는 모든 사용자 {#users}

**양자내성 키를 등록하려면 소유 증명이 필요합니다.** 소유 증명이 없는 트랜잭션은 블록에 들어가기 전에 거부되므로 수수료가 부과되지 않습니다. 유효하지 않은 증명이 블록에 도달하면 `pqc` 코드 231로 거부되고 수수료가 부과됩니다. 증명을 담을 수 없는 기존 `register-key` 명령은 거부됩니다. 이미 키가 있는 계정은 영향을 받지 않습니다.

- QoreX: 새 계정을 등록하기 전에 최신 버전으로 업데이트하세요.
- CLI: `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- TypeScript SDK 0.9.0 이상: `ensurePqcRegistered`가 증명을 첨부합니다. `@qorechain/wallet-adapter`는 0.6.2 이상, `@qorechain/chain-bridge`는 0.2.3 이상을 사용하세요.

키가 없는 계정이 하이브리드 서명 없이 보내면 `pqc` 코드 8을 받습니다. 키가 있는 계정이 그렇게 하면 코드 20을 받습니다. [거부 코드](/developer-guide/post-quantum-signing#pqc-codes)를 참조하세요. 모든 경우를 단계별로 다룬 안내: [양자내성 키 등록 및 증명](/developer-guide/key-registration).

**서명 순서.** ML-DSA-87 서명은 양자내성 확장이 없는 본문을 대상으로 합니다. 클래식 서명은 확장이 포함된 최종 본문을 대상으로 합니다. 키는 확장으로부터 자동으로 등록되지 않습니다.

**키를 로테이션하면 권한이 철회됩니다.** v3.3.0부터 양자내성 키를 로테이션하면 그 계정이 부여한 모든 authz 권한 부여와 수수료 허용량, 그리고 모든 연결된 키도 철회됩니다.

**MetaMask에 연결된 계정.** 날것의 다이제스트는 거부됩니다(코드 11). 클라이언트가 읽을 수 있는 형태에 서명해야 합니다. 연결된 계정은 현재 메인넷에서 꺼져 있습니다. 테스트넷에서는 SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 이상을 사용하세요.

## EVM 개발자 {#evm}

**트랜잭션당 가스 상한.** 16,777,216(EIP-7825와 같은 2^24)이며, 이전의 30,000,000에서 낮아졌습니다. 이를 넘는 트랜잭션은 거부되므로 큰 배치는 나누세요. 적용 중인 값은 `GET /qorechain/pqc/v1/evm_limits`에서 읽으세요.

**비활성 프리컴파일.** 활성화되지 않은 프리컴파일을 호출하면 빈 데이터가 반환되며 성공으로 처리됩니다. 빈 응답을 결과로 읽지 마세요. 메인넷에서는 업그레이드 시점에 정적 프리컴파일이 하나도 활성화되어 있지 않습니다. 각각은 이후의 거버넌스 제안으로만 열립니다.

**VM 간 콜백.** 콜백을 받으려는 컨트랙트는 `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)`(셀렉터 `0xe152b7a0`)를 호출합니다. 기존 셀렉터에 비트 `0x80`을 설정하는 방식은 동작하지 않습니다. `0x81`과 `0x82`는 거부됩니다. 크로스 VM 호출은 메인넷에서 사용자에게 열려 있지 않으므로, 이는 현재 테스트넷에 해당합니다.

**SVM 페이로드.** SVM 대상의 페이로드는 계정을 먼저 나열하고 그다음 데이터를 담습니다. [배치와 동작하는 예제](/developer-guide/cross-vm-interoperability#svm-payload)를 참조하세요.

## 거래소, 탐색기, 인덱서 {#indexers}

**검색 한도.** `tx_search`와 `block_search`는 쿼리가 100,000개를 넘는 항목과 일치하면 오류를 반환합니다:

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

높이 범위로 조회하세요. 훨씬 더 빠르기도 합니다:

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

직접 운영하는 노드에서는 `config.toml`의 `[rpc]` 아래 `max_search_matches`가 한도입니다.

**상태 동기화.** 상태 동기화를 사용하는 새 노드는 양자내성 합의가 활성화되면 `trust_pq_hash`도 설정해야 합니다. 이는 두 네트워크 모두에 적용됩니다. 읽는 방법은 [노드 실행](/developer-guide/running-a-node#fast-bootstrap)을 참조하세요.

## 검증인과 노드 운영자 {#validators}

업그레이드 높이부터 모든 노드가 v3.3.0을 실행합니다. 검증인, 센트리, RPC, 아카이브, 거래소 노드가 모두 해당합니다.

1. 중단 시점에 바이너리를 교체하고, [릴리스 매니페스트](/getting-started/connecting-to-mainnet)의 번들에서 `lib/` 폴더 전체를 복사합니다.
2. 검증인에게는 `config/priv_validator_pq_key.json`에 두 번째 컨센서스 키인 ML-DSA-65가 필요합니다. 노드는 없으면 시작할 때 이를 만듭니다. 미리 만들려면 `qorechaind tx pqc gen-consensus-key`를 실행하세요.
3. 이 파일을 `priv_validator_key.json`처럼 백업하세요. 활성화 이후 검증인은 이 파일 없이는 서명할 수 없습니다.
4. 업그레이드 후 등록합니다: `qorechaind tx pqc register-consensus-key --from <operator-key>`. `--generate-only`를 쓰면 운영자 키가 있는 곳에서 트랜잭션에 서명할 수 있습니다.
5. `missing` 목록이 빌 때까지 `qorechaind query pqc consensus-status`를 확인하세요.

**양자내성 서명이 시작되는 시점.** 빨라야 업그레이드 높이로부터 43,200블록 뒤이며, 본딩된 전체 투표력에 등록된 키가 있을 때만 시작됩니다. 그때까지 블록은 이전과 같이 서명됩니다. 키가 없는 검증인은 활성화되면 감옥에 갇힙니다.

메인넷의 활성화 높이는 4,924,700(2026년 12월 24일)입니다. 해당 블록부터 모든 검증인 투표에는 유효한 Ed25519 서명과 유효한 ML-DSA-65 서명이 있어야 하며, 클래식 서명만 있는 투표는 거부됩니다.

**노드 연결.** v3.3.0 노드 두 개는 양자내성 교환으로 연결됩니다. 이전 노드와는 `[p2p]` 아래 `allow_classical_peers = true`(기본값)인 동안 클래식 방식으로 연결됩니다. 전체 노드 집합이 v3.3.0을 실행하게 되면 검증인과 센트리에서 이를 `false`로 설정하고 재시작하세요. 이전 릴리스의 설정 파일에는 이런 줄이 없으므로 추가해야 합니다.

## 업그레이드 구간 {#window}

- 체인은 업그레이드 높이에서 멈추며, 충분한 검증인이 새 릴리스를 실행할 때까지 블록을 생성하지 않습니다. RPC, REST, EVM 엔드포인트가 멈추거나 오류를 반환할 수 있습니다.
- 자동으로 다시 보내지 마세요. 먼저 해시로 트랜잭션을 조회하여 두 번 보내지 않도록 하세요.
- 업그레이드 후 CosmWasm 컨트랙트에 대한 첫 호출은 노드가 컨트랙트를 다시 컴파일하므로 더 느립니다.
- 일정에 따라 실행되는 서비스(지급, 릴레이어, 파우셋)는 중단 동안 멈춰 두는 것이 좋습니다.
