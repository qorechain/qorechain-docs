---
slug: /developer-guide/node-operators-v328
title: "노드 운영자: v3.2.8 체크리스트"
sidebar_label: 노드 운영자 v3.2.8
sidebar_position: 11
---

# 노드 운영자: v3.2.8 체크리스트

:::note 네트워크는 더 새로운 릴리스를 실행합니다
메인넷 `qorechain-vladi`는 2026년 12월 22일(높이 4,881,500, 거버넌스 제안 22)부터 **v3.3.0**을(v3.2.10은 2026년 12월 9일부터, 높이 4,653,500, 긴급 거버넌스 제안 21), 테스트넷 `qorechain-diana`는 2026년 12월 8일(높이 11,529,500, 긴급 테스트넷 제안 73)부터 **v3.3.0**을 실행합니다. 지금 합류하는 노드는 [매니페스트](#manifest)에 명시된 릴리스, 즉 두 네트워크 모두 v3.3.0을 설치합니다. 이 페이지의 설정은 v3.2.8에서 도입되었습니다.
:::

릴리스 **v3.2.8**은 2026년 11월 12일(높이 9,929,500)에 테스트넷 `qorechain-diana`에, 2026년 11월 18일(높이 4,273,000, 거버넌스 제안 17)에 메인넷 `qorechain-vladi`에 적용되었습니다. 메인넷은 2026년 11월 12일(높이 4,164,600, 거버넌스 제안 16)부터 v3.2.7을 실행했습니다. 이 페이지의 모든 내용은 메인넷 노드에도 적용되며, 별도 표시가 없으면 예제는 테스트넷 엔드포인트를 사용합니다.

이 페이지는 v3.2.8에서 노드 운영자가 확인하고 변경해야 할 사항의 짧은 목록입니다. 번들에 들어 있는 공유 라이브러리, 컨트랙트 런타임 설정, 새로운 `app.toml` 기본값, 새 REST 경로 하나, 그리고 아직 v3.2.7에 있는 노드를 업그레이드하는 단계를 다룹니다. 전체 노드 가이드는 [노드 실행](/developer-guide/running-a-node)을 참고하세요.

**중요한 이유.** v3.2.8은 새로운 컨트랙트 런타임 라이브러리로 스마트 컨트랙트를 실행하며, 컨트랙트 호출이 사용하는 메모리와 코드 로딩에 대해 비용을 부과합니다. 이전 라이브러리 폴더를 그대로 두거나 컨트랙트 메모리를 너무 적게 설정한 노드는 시작되지 않거나 뒤처집니다. 나머지 체크리스트는 소규모 설정 작업입니다.

## 1. `lib/` 폴더 전체를 복사하세요 {#lib-folder}

v3.2.8부터 릴리스 번들에는 `qorechaind`와 `lib/` 폴더가 들어 있습니다. v3.2.8 번들에는 공유 라이브러리가 네 개 있습니다.

| 라이브러리 | 역할 |
| --- | --- |
| `libqorepqc.so` | 포스트 퀀텀 서명 검증 |
| `libqoresvm.so` | SVM 런타임 |
| `libwasmvm.x86_64.so` | 업스트림 컨트랙트 런타임 라이브러리 |
| `libwasmvmqore_v1.x86_64.so` | v3.2.8에서 새로 추가됨: QoreChain 컨트랙트 런타임 라이브러리 |

개별 파일이 아니라 **폴더 전체**를 복사하세요. Dockerfile의 `COPY lib/ ...` 줄이나 베어메탈 호스트의 `cp -r lib/* ...`는 이후 릴리스에서 라이브러리가 추가되어도 계속 동작하지만, 파일 이름을 나열한 목록은 그렇지 않습니다.

```bash
# mainnet bundle; on the testnet use the bundle its manifest names
tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz
sudo cp qorechaind /usr/local/bin/qorechaind
sudo cp -r lib/. /opt/qorechain/lib/
```

새 릴리스로 교체하기 전에 노드 사용자 계정으로 `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs`를 실행해 스테이징한 사본을 확인할 수 있습니다(v3.2.9 이상). `qorechaind`와 `lib/` 폴더 전체를 교체하며, 노드의 상태는 유지됩니다.

로더가 복사한 폴더를 가리키게 한 다음(이미 사용 중인 `LD_LIBRARY_PATH` 또는 `ld.so.conf.d` 항목) 재시작하세요. 위 명령은 하나의 예시 패턴이므로, 자신의 설치 경로를 사용하세요.

## 2. 컨트랙트 메모리 캐시: 최소 256 MiB {#memory-cache}

컨트랙트 런타임은 컴파일된 컨트랙트를 메모리에 보관합니다. `app.toml`의 `[wasm]` 섹션에서 `memory_cache_size`는 **256 MiB 이상**이어야 합니다.

```toml
[wasm]
memory_cache_size = 256
```

256보다 작은 값은 노드가 시작될 때 256으로 올려지며, 노드는 경고를 기록합니다. 사양이 작은 머신에서는 추가 메모리를 감안하세요.

## 3. 컨트랙트 디렉터리는 이제 `<home>/wasm` {#wasm-directory}

컴파일된 컨트랙트 코드는 이제 `<home>/wasm`에 저장됩니다. 여기서 `<home>`은 노드를 시작할 때 지정하는 디렉터리(`--home`)입니다. 컨트랙트 코드가 여전히 이전 위치에 있는 노드는 그 위치를 계속 사용하며 경고를 기록합니다. 편한 때에 폴더를 옮기면 되며, 먼저 노드를 중지하세요.

## 4. 새로운 `app.toml` 기본값 {#app-toml-defaults}

v3.2.8로 초기화한 노드는 다음 기본값을 기록합니다. 기존 `app.toml` 파일은 **다시 쓰이지 않으므로**, 업그레이드된 노드는 직접 바꾸기 전까지 이전 값을 유지합니다.

| 설정 | 새 기본값 | 역할 |
| --- | --- | --- |
| `simulation_gas_limit` | `50000000` | 이 노드에서 시뮬레이션되는 트랜잭션의 가스 한도. 지갑과 SDK는 전송 전에 시뮬레이션하며, 높은 한도 덕분에 큰 컨트랙트 호출도 시뮬레이션할 수 있습니다 |
| JSON-RPC `api` 네임스페이스 | `eth,net,web3` | `txpool` 네임스페이스는 노드의 대기 중인 트랜잭션을 공개하기 때문에 기본적으로 제공되지 않습니다. 필요한 경우에만 `txpool`을 직접 추가하세요 |

```toml
simulation_gas_limit = 50000000

[json-rpc]
api = "eth,net,web3"
```

## 5. 쿼리 가스 한도 {#query-gas-limit}

컨트랙트 쿼리는 `app.toml`의 `[wasm]` 섹션이 제어하는 노드 로컬 가스 한도 아래에서 실행됩니다. 체인 팀은 검증인에서 이를 `0`(제한 없음)으로 설정할 것을 권장합니다.

```toml
[wasm]
query_gas_limit = 0
```

이 설정은 컨트랙트 쿼리에 대해 자신의 노드가 응답하는 내용만 바꾸며, 어떤 블록이 포함해야 하는 내용은 바꾸지 않습니다. 이는 검증인에 대한 체인 팀의 권장 사항이며, 공개 쿼리를 제공하는 노드는 유한한 한도를 선호할 수 있습니다.

## 6. 새 경로: `GET /qorechain/svm/v1/params` {#svm-params}

v3.2.8은 SVM 모듈 파라미터를 위한 읽기 전용 경로를 추가합니다. v3.2.8 이상을 실행하는 노드(따라서 두 네트워크 모두)에서 제공되며, 더 오래된 릴리스를 실행하는 노드에서는 HTTP `501`로 응답합니다. 2026년 11월 29일에 메인넷 파라미터는 `enabled` `false`를 표시했습니다. 즉 SVM 레인은 메인넷에서 꺼져 있습니다. 테스트넷에서는 열려 있습니다.

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
```

2026년 11월 12일 테스트넷의 응답:

```json
{"params":{"max_program_size":"10485760","max_account_data_size":"10485760","compute_budget_max":"1400000","lamports_per_byte":"3480","rent_exemption_multi":"2.000000000000000000","enabled":false,"svm_slot_offset":"0","default_sig_scheme":0,"max_cpi":4,"max_custody_uqor":"10000000000","max_custody_hard_uqor":"1000000000000","max_account_excess_uqor":"10000000000"}}
```

| 필드 | 의미 |
| --- | --- |
| `enabled` | SVM 트랜잭션 레인이 열려 있는지 여부. 위의 11월 12일 응답은 `false`를 보여 주는데, 이는 거버넌스 제안 37이 테스트넷에서 레인을 다시 열기 전에 읽은 것입니다. 테스트넷에서는 열려 있고 메인넷에서는 닫혀 있습니다 |
| `max_program_size`, `max_account_data_size` | 바이트 단위 크기 제한(각각 10,485,760) |
| `compute_budget_max` | 트랜잭션이 요청할 수 있는 최대 컴퓨트 예산(1,400,000) |
| `lamports_per_byte`, `rent_exemption_multi` | 스토리지 가격 입력값 |
| `svm_slot_offset`, `default_sig_scheme`, `max_cpi` | 슬롯 번호 오프셋, 기본 서명 방식, 프로그램 간 호출 깊이 제한 |
| `max_custody_uqor`, `max_custody_hard_uqor`, `max_account_excess_uqor` | SVM 계정이 보유할 수 있는 네이티브 QOR의 한도(uqor 단위) |

SVM 전송 버튼을 보여 주기 전에 `enabled`를 읽으세요. [SVM 개발](/developer-guide/svm-development)을 참고하세요. 경로 `GET /qorechain/svm/v1/cluster_info`는 클러스터 식별 정보를 반환하는 별도의 경로입니다.

## 7. 매니페스트 확인 {#manifest}

매니페스트는 어떤 바이너리를 설치할지에 대한 기준 정보입니다.

```bash
curl -s https://download.qore.host/testnet/latest.json | jq '{version, minCompatible, upgradeType, upgradeHeight, binary: .binary.url}'
```

2026년 12월 22일에 읽었을 때(테스트넷 값은 2026년 12월 11일 이후 변동 없음) 두 매니페스트에는 다음 값이 명시되어 있었습니다.

| 필드 | 테스트넷(`/testnet/latest.json`) | 메인넷(`/mainnet/latest.json`) |
| --- | --- | --- |
| `version` | `3.3.0` | `3.3.0` |
| `minCompatible` | `3.3.0` | `3.2.10` |
| `upgradeHeight` | `11529500` | `4881500` |
| 번들 | `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` | `qorechaind-v3.3.0-linux-amd64.tar.gz` |
| 크기(바이트) | 109,289,458 | 109,615,585 |
| SHA-256 | `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7` | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |

실시간 매니페스트가 기준 정보입니다. `binary.url`을 신뢰하기 전에 `version`을 `minCompatible`과 대조하고, 같은 파일의 `sha256`으로 아카이브를 검증하세요.

## 8. 아직 v3.2.7인 노드 업그레이드 {#upgrade-from-v327}

v3.2.8 업그레이드 높이는 두 네트워크 모두에서 지났으므로(테스트넷 9,929,500, 메인넷 4,273,000), 아직 v3.2.7인 노드는 해당 높이에서 `UPGRADE "v3.2.8" NEEDED`와 함께 정지합니다. 상태는 유지됩니다. 매니페스트는 이제 더 새로운 릴리스를 명시하므로, 이만큼 뒤처진 노드는 v3.2.8 이후에도 업그레이드 높이를 더 통과해야 합니다. 테스트넷은 v3.2.9가 10,424,000, v3.2.10이 10,654,800, v3.3.0이 11,529,500이고, 메인넷은 v3.2.9가 4,420,000, v3.2.10이 4,653,500, v3.3.0이 4,881,500입니다([업그레이드](/developer-guide/running-a-node#upgrades) 참조). v3.2.8 높이에서의 단계는 다음과 같습니다.

1. v3.2.8 아카이브를 받아 SHA-256을 검증합니다(메인넷 번들은 `qorechaind-v3.2.8-b3-linux-amd64.tar.gz`, 107,091,599바이트, SHA-256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`였습니다).
2. 노드를 중지합니다.
3. `qorechaind`를 교체하고 `lib/` 폴더 전체를 복사합니다([1단계](#lib-folder)).
4. `[wasm] memory_cache_size`를 확인하고([2단계](#memory-cache)), `simulation_gas_limit`, JSON-RPC 네임스페이스, `query_gas_limit`을 결정합니다([4단계와 5단계](#app-toml-defaults)).
5. 노드를 시작하고 로그를 지켜봅니다. 컨트랙트 디렉터리나 메모리 캐시에 대한 경고는 아직 바꾸지 않았다면 예상되는 현상입니다.
6. 체인을 따라가고 있는지 확인합니다.

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params | jq '.params.enabled'
```

새 노드에는 이 단계가 필요하지 않습니다. 해당 네트워크의 매니페스트에 명시된 릴리스(두 네트워크 모두 v3.3.0)로 바로 시작합니다. 스테이트 싱크와 피어는 [테스트넷 연결하기](/getting-started/connecting-to-testnet)를, 업그레이드 이력은 [노드 실행](/developer-guide/running-a-node#upgrades)을 참고하세요.

## 제한과 오류

| 보이는 현상 | 의미 | 대처 방법 |
| --- | --- | --- |
| `UPGRADE "v3.2.8" NEEDED`와 함께 노드가 높이 9,929,500(테스트넷) 또는 4,273,000(메인넷)에서 정지 | 노드가 아직 v3.2.7 바이너리를 사용 중입니다 | 8단계 |
| 공유 라이브러리가 없다는 시작 오류 | `lib/`를 전체 복사하지 않았거나 로더가 그 위치를 가리키지 않습니다 | 1단계 |
| `memory_cache_size`가 올려졌다는 경고 | 설정된 값이 256 MiB보다 작습니다 | 256 이상으로 설정하세요 |
| 컨트랙트 디렉터리에 대한 경고 | 컨트랙트 코드가 아직 이전 위치에 있습니다 | 편할 때 `<home>/wasm`으로 옮기세요 |
| `/qorechain/svm/v1/params`에서 `501` | 노드가 v3.2.8보다 오래되었습니다 | 노드를 업그레이드하세요([8단계](#upgrade-from-v327)) |

## 관련 페이지

* [노드 실행](/developer-guide/running-a-node), [v3.2.8의 컨트랙트 런타임](/developer-guide/running-a-node#v328-node) 포함
* [검증인 실행](/developer-guide/running-a-validator)
* [테스트넷 연결하기](/getting-started/connecting-to-testnet)
* [REST 및 gRPC 엔드포인트](/api-reference/rest-grpc-endpoints)
