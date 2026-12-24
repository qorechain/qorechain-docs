---
slug: /developer-guide/node-operators-v330
title: "v3.3.0에서 노드 운영하기"
sidebar_label: 노드 운영자 v3.3.0
sidebar_position: 10
---

# v3.3.0에서 노드 운영하기

<strong>v3.3.0</strong> 릴리스는 노드 운영자가 해야 할 일을 다섯 군데에서 바꿉니다. 업그레이드 자체(새 바이너리와 새 `lib/` 폴더), 양자내성 합의를 위한 두 번째 검증인 키 파일, 하이브리드 양자내성 p2p 핸드셰이크, 상태 동기화를 위한 양자내성 신뢰 루트, 매우 큰 `tx_search` 및 `block_search` 응답에 대한 제한입니다. 이 페이지는 단계를 순서대로 나열하고 피해야 할 실수를 알려 줍니다.

<strong>실행 상황.</strong> 테스트넷 `qorechain-diana`는 2026년 12월 8일(높이 11,529,500)부터 v3.3.0을 실행하고 있습니다. 메인넷 `qorechain-vladi`에서는 v3.3.0이 높이 <strong>4,881,500</strong>에서 적용되었습니다(2026년 12월 22일 화요일 09:50 UTC, 거버넌스 제안 22. v3.2.10은 12월 9일 높이 4,653,500부터 그곳에서 실행되었으며 제안 21). 잔액, 주소, denom(`uqor`, 소수 6자리), 체인 ID는 바뀌지 않으며 마이그레이션할 것도 없습니다. 릴리스 전체는 [v3.3.0으로 업그레이드](/developer-guide/upgrade-v330)를 참조하세요. 이전 노드 체크리스트는 [노드 운영자 v3.2.8](/developer-guide/node-operators-v328)을 참조하세요.

## 단계 한눈에 보기 {#steps}

| 시점 | 대상 | 단계 |
| --- | --- | --- |
| 높이 이전 | 모든 노드 | 이전 릴리스(메인넷은 v3.2.10)를 유지합니다. v3.3.0 패키지를 내려받아 sha256을 확인하고, 스테이징 폴더에 풀고, 거기서 `check-libs`를 실행합니다. |
| 높이 이전 | 검증인 | `config/priv_validator_key.json`을 백업하고, 생성되면 `config/priv_validator_pq_key.json`도 백업합니다. |
| 높이 이전 | 거래소, Docker, 새 노드 | 상태 동기화 설정(`trust_pq_hash` 또는 `allow_classical_only`)을 정합니다. [상태 동기화](#state-sync)를 참조하세요. |
| 높이에서 | 모든 노드 | 노드가 `UPGRADE "v3.3.0" NEEDED`와 함께 정지합니다. `qorechaind`와 `lib/` 폴더 전체를 교체하고 다시 시작합니다. |
| 높이에서 | cosmovisor 사용자 | 높이 전에 바이너리와 `lib/`를 `v3.3.0` 업그레이드 폴더에 넣어 두면 전환은 자동입니다. |
| 이후, 같은 날 | 모든 노드 | `qorechaind check-libs`가 `NATIVE_LIBS_OK`를 출력하고, 노드가 블록을 생성하거나 따라가며, `config.toml`에 `allow_classical_peers`를 추가합니다. |
| 이후 | 검증인 | `tx pqc register-consensus-key --from <operator>`를 실행한 다음 `missing`이 빌 때까지 `query pqc consensus-status`를 지켜봅니다. |
| 이후, 전체 노드가 v3.3.0일 때 | 검증인, 그다음 센트리 | [하이브리드 p2p](#hybrid-p2p)에 나온 순서대로 `allow_classical_peers = false`를 설정합니다. |
| 언제든 | 익스플로러, 거래소, 인덱서 | 높이 범위로 `tx_search`를 쿼리합니다. [RPC 검색](#rpc-search)을 참조하세요. |

## 1. 바이너리 업그레이드 {#upgrade}

<strong>정지될 때까지 이전 릴리스를 유지하세요.</strong> 이 릴리스는 조율된 거버넌스 업그레이드입니다. 업그레이드는 계획된 높이에서 그곳에서 실행 중인 바이너리가 적용하므로, 노드는 그때까지 이전 릴리스를 계속 실행합니다. 메인넷에서는 높이 4,881,500에서 아직 v3.2.10이던 노드가 `UPGRADE "v3.3.0" NEEDED` 메시지와 함께 멈췄습니다. 이는 의도된 동작입니다. 전환 중에는 블록이 생성되지 않는 짧은 정지 구간이 있으며, RPC, REST, EVM, SVM 엔드포인트가 멈추거나 오류로 응답합니다. 내 노드에서 읽는 서비스는 이 구간을 견뎌야 합니다.

### 내려받기와 확인 {#download}

| 패키지 | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

매니페스트 [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json)에는 amd64 패키지와 그 sha256(`binary.url`, `binary.sha256`), 업그레이드 높이(`upgradeHeight`), `minCompatible`이 나와 있습니다. 2026년 12월 22일에 확인: 매니페스트의 `version`은 `3.3.0`, `upgradeType`은 `height`, `upgradeHeight`는 4,881,500, `minCompatible`은 `3.2.10`이며, 번들은 109,615,585바이트입니다. 매니페스트에는 amd64 패키지만 나열되어 있으며, 위의 arm64 sha256은 릴리스와 함께 게시된 값입니다.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

패키지에는 `qorechaind`와 공유 라이브러리 `libqorepqc`, `libqoresvm`, `libwasmvmqore_v1`이 들어 있는 `lib/` 폴더가 있습니다(이후 릴리스에서 파일이 늘어날 수 있습니다). 높이 이전에, 실행 중인 노드는 건드리지 않고 노드의 사용자로 스테이징된 사본을 확인하세요(경로는 아카이브를 푼 위치에 맞게 조정):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### 직접 교체하기 {#manual}

정지 후 바이너리 <strong>와 `lib/` 폴더 전체</strong>를 교체한 다음 다시 시작합니다. 노드의 데이터는 그대로 유지됩니다.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

경로는 하나의 예시입니다. 내 설치의 위치와, 이미 사용 중인 같은 라이브러리 경로 설정(`LD_LIBRARY_PATH` 또는 `ld.so.conf.d` 항목)을 사용하세요.

### cosmovisor 구성 {#cosmovisor}

cosmovisor를 쓴다면 높이 이전에 계획 이름의 업그레이드 폴더를 만들고, 패키지와 똑같이 바이너리와 라이브러리 폴더를 나란히 넣습니다:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

cosmovisor가 시작하는 프로세스가 `lib/` 폴더를 찾을 수 있게 하세요(현재 릴리스와 같은 라이브러리 경로 설정이며, 업그레이드의 `lib/`를 가리킵니다). 높이 이전에 그 폴더에서 `check-libs`를 한 번 실행하세요.

### 재시작 후 {#after-restart}

1. `qorechaind check-libs`가 `NATIVE_LIBS_OK`를 출력합니다.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0`이 높이를 반환합니다(`0`은 아직 적용되지 않았다는 뜻).
3. RPC의 `GET /status`에서 높이가 올라가는 것이 보입니다.

## 2. 검증인: 양자내성 키 파일 {#validator-key}

v3.3.0부터 검증인은 클래식 키 파일 옆에 두 번째 키 파일 `config/priv_validator_pq_key.json`(ML-DSA-65)을 가집니다. 양자내성 합의가 활성화되면 모든 블록 투표의 양자내성 절반에 서명합니다.

- <strong>`priv_validator_key.json`처럼 백업하세요.</strong> 같은 장소에, 파일이 생기는 즉시 백업합니다. 활성화 후에는 이 파일 없이 검증인이 서명할 수 없습니다.
- 클래식 키는 있지만 <strong>양자내성 키 파일이 없는</strong> 노드는 <strong>시작을 거부합니다.</strong> 백업을 복원하세요.
- 백업이 없을 때만: `--pqc-generate-new-key`로 노드를 <strong>한 번, 직접</strong> 시작한 다음 새 키를 등록하세요(다음 섹션). 이 플래그를 서비스 유닛이나 환경 파일에 넣지 마세요. 이것은 일회성 동작이며, 시작할 때마다 새 키를 만드는 노드는 체인이 모르는 키로 서명하게 됩니다.
- 노드가 거부한 키는 삭제되지 않습니다. `config/priv_validator_pq_key.refused-*.json`으로 옮겨지며, 메시지에 되돌리는 `mv` 명령이 나옵니다.
- 파일을 직접 만들 수도 있습니다: `qorechaind tx pqc gen-consensus-key`(기존 파일은 덮어쓰지 않습니다).
- tcp 원격 서명자는 노드에 `priv_validator_signer_id`가, `qore-pq-signer`에 `--node-id`가 필요하며, unix 소켓이 권장됩니다. 원격 서명자는 같은 릴리스로 노드와 함께 제공됩니다.

## 3. 양자내성 합의 {#pq-consensus}

활성화부터 모든 블록은 두 번 서명됩니다. 검증인의 클래식 키(파트너, 라이트 클라이언트, IBC가 보는 커밋이며 변경 없음)와 ML-DSA-65 키(블록에 `pq_last_commit`으로 담기는 두 번째 커밋)로 서명합니다.

### 합의 키 등록 {#register-consensus-key}

업그레이드 후 검증인 호스트에서 실행하세요. 운영자 계정이 수수료를 지불할 수 있어야 합니다.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

운영자 키가 다른 머신에 있으면, 검증인 호스트에서 트랜잭션을 만들고 키가 있는 곳에서 서명하세요:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

두 키가 체인, 운영자 계정, 정확한 키를 묶는 증명에 서명하므로 다른 사람이 등록을 복사할 수 없습니다. 등록에는 두 번의 증명 검사 때문에 가스 100,000이 듭니다. 새 검증인은 `create-validator` <strong>이전에</strong> 키를 등록합니다. `--pqc-key`는 운영자 계정 자신의 양자내성 키(`tx pqc gen-key`로 만든 것)를 가리키며, 검증인의 합의 키가 아닙니다. 모든 플래그는 `qorechaind tx pqc cosign --help`로 확인하세요.

### 상태 확인 {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

같은 데이터를 REST로도 얻을 수 있습니다: `GET /qorechain/pqc/v1/consensus_status`와 `GET /qorechain/pqc/v1/consensus_key/<cons-address>`(20바이트 16진수 또는 valcons 주소). 상태에는 파라미터(`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), 상태 값(`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power`, 그리고 키가 없는 본딩된 검증인의 `missing` 목록이 나옵니다. 활성화에는 `covered_power`가 `bonded_power`와 같아야 합니다.

실제 예시, 테스트넷, 2026년 12월 20일에 확인:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

그날 테스트넷의 높이 12,210,257 블록에는 클래식 `last_commit`의 서명 4개 옆에 서명 4개가 있는 `pq_last_commit`이 들어 있었고(RPC의 `GET /block`), `GET /pq_commit?height=<h>`는 `required: true`, `pq_enable_height` 11,572,700, 그리고 비어 있는 `missing_pq_signatures`를 반환했습니다. 거기서 `key_change_min_blocks`가 `0`으로 읽히는 것은 기본값 17,280블록을 의미합니다.

### 활성화 규칙 {#activation-rule}

- 활성화는 빨라야 <strong>업그레이드 계획 높이 이후 43,200블록</strong>(약 2.4일)에, 그리고 <strong>본딩된 파워의 100%가 키를 등록했을 때만</strong> 이루어집니다. 그때까지 체인은 이전처럼 동작하며 엔진은 누락된 검증인을 로그에 남깁니다.
- 거부된 활성화는 보류 상태로 남았다가 키 집합이 검증인을 모두 포함하는 첫 블록에서 완료됩니다. 거버넌스가 `activation_height`를 옮길 수 있습니다.
- <strong>활성화 이후</strong> 키가 없는 본딩된 검증인은 블록 끝에서 수감되며(이벤트 사유 `in_set`), 검증인을 만들거나 수감 해제하려면 키가 필요합니다. 파워의 3분의 1을 넘는 검증인이 동시에 서명할 수 없을 때만 체인이 멈춥니다.
- <strong>키 변경:</strong> 본딩된 검증인은 `key_change_min_blocks`(17,280블록, 약 하루이며 거버넌스가 낮출 수 있음)마다 최대 한 번만 양자내성 키를 바꿀 수 있습니다. <strong>교체된 키는 다시 등록할 수 없습니다.</strong> 교체는 항상 새 키로 가며, 교체된 키의 오래된 백업은 이후 쓸모가 없습니다. 다음 키는 `gen-consensus-key --next`로 만들고 `register-consensus-key --next`로 등록하세요. 노드는 등록 후 두 블록 뒤에 스스로 전환합니다.
- 활성화 이후에는 라이트 클라이언트 공격 증거가 거부되므로 라이트 클라이언트 공격을 더 이상 온체인에 보고할 수 없습니다. 이중 서명은 중복 투표 증거를 통해 여전히 처벌되며, 두 투표 모두 양자내성으로 검증됩니다.

메인넷 참고: 양자내성 합의는 활성화되어 있습니다. 활성화 높이는 4,924,700이며, [블록 4,924,701](https://rpc.qore.host/block?height=4924701)(2026년 12월 24일 19:38:13 UTC)이 `pq_last_commit`을 담은 첫 블록입니다. 블록 4,924,700부터 모든 검증인 투표에는 유효한 Ed25519 서명과 유효한 ML-DSA-65 서명이 있어야 하고, 클래식 서명만 있는 투표는 거부되며, 블록에는 투표권의 3분의 2를 초과하는 양자내성 서명이 필요합니다. 처음 216개 블록에서 검증인 8곳 모두가 모든 블록에 두 키로 서명했습니다. 현재 상태는 [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status)에서 확인하세요. 테스트넷 참고: 테스트넷에서도 활성화되어 있습니다(위의 상태 참조).

## 4. 하이브리드 p2p {#hybrid-p2p}

v3.3.0 노드 둘은 하이브리드 교환(X25519와 ML-KEM-768)으로 암호화 연결을 엽니다. v3.3.0 노드와 이전 노드는 `allow_classical_peers`가 true인 동안 클래식 핸드셰이크로 연결되므로, 일찍 또는 늦게 시작하는 노드가 끊기지 않으며 노드는 계획 높이까지 v3.2.10의 오래된 스냅샷에서 블록 동기화를 할 수 있습니다.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- <strong>이전 릴리스가 작성한 `config.toml`에는 `allow_classical_peers` 줄이 없습니다.</strong> 그러면 기본값(true)이 적용됩니다. 제어하려면 `[p2p]` 아래에 줄을 추가하세요.
- `pq_peer_pins`는 `node_id:fingerprint` 쌍의 목록입니다. 고정된 피어는 항상 하이브리드이며 양자내성 노드 키로 인증됩니다. 각 노드는 시작할 때 자신의 지문을 로그에 남기고 `config/node_pq_key.json`에 보관합니다. 각 검증인은 자신의 센트리에, 각 센트리는 자신의 검증인과 다른 센트리에 고정하고, 검증인에서는 `pex = false`를 유지하세요.
- 다운그레이드 방지: 하이브리드 제안이 제거되면 거부됩니다(`post-quantum handshake downgrade detected`). 이는 클래식 공격자에 대해 유효합니다. 클래식 교환을 깰 수 있는 공격자에 대해서는 `pq_peer_pins` 또는 `allow_classical_peers = false`만이 보호합니다. `true`로 둔 공개 RPC 및 아카이브 노드는 다운그레이드에 열려 있습니다.
- 이 설정은 프로세스 전체에 적용됩니다. `false`이면 하이브리드 교환이 없는 서드파티 tcp 원격 서명자도 거부됩니다. tcp를 통한 `qore-pq-signer`는 하이브리드 전용입니다.

### 안전한 순서 {#p2p-order}

1. 모든 노드를 업그레이드하고 전체가 v3.3.0으로 안정되게 합니다.
2. 클래식 피어에 대한 Prometheus 게이지(이름이 `p2p_classical_peers`로 끝남)와 로그 줄 `Peer connected with the classical handshake`를 지켜봅니다.
3. <strong>검증인이 먼저이며,</strong> 해당 검증인에서 이 게이지가 <strong>0</strong>이고 <strong>그 센트리 모두</strong>가 v3.3.0을 실행할 때만 진행합니다. 센트리가 아직 클래식인데 `pex = false`인 검증인은 피어가 없어져 블록을 놓치고 다운타임으로 수감될 수 있습니다.
4. 검증인에서 `allow_classical_peers = false`를 설정하고 다시 시작합니다.
5. <strong>센트리는 마지막입니다.</strong> 그 뒤의 검증인이 끝난 다음에 합니다.
6. 공개 RPC 및 아카이브 노드는 늦은 노드가 계획 높이까지 동기화할 수 있도록 `true`로 둘 수 있습니다.

<strong>롤백:</strong> `true`로 설정하고 다시 시작합니다.

## 5. 상태 동기화 {#state-sync}

상태 동기화로 합류하는 새 노드에는 양자내성 신뢰 루트가 필요합니다. 클래식 라이트 클라이언트만으로는 양자내성 커밋을 확인할 수 없기 때문입니다. `config.toml`에서:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- <strong>`trust_pq_hash`:</strong> `GET /pq_commit?height=<trust_height>`의 응답에 있는 `keys.binding`의 두 번째 절반(16진수 64자)이며, `trust_hash`처럼 신뢰하는 두 노드에서 읽습니다. 활성화 높이(메인넷 4,924,700, 테스트넷 11,572,700) 이후이거나 같은 `trust_height`를 사용하세요.
- <strong>`allow_classical_only = true`:</strong> 네트워크가 양자내성 합의를 예약한 적이 없을 때만 사용합니다. 이것이 켜진 체인의 스냅샷은 이 설정에서 거부됩니다.
- 둘 다 없으면 상태 동기화가 켜진 노드는 시작하지 않습니다. 직접 편집한 파일에서 둘 다 설정하면 거부됩니다.
- Docker: `docker-compose.node.yml`은 `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY`, `TRUST_PERIOD`(기본값 `168h0m0s`)를 `join-network.sh`에 전달합니다. `TRUST_PQ_HASH`와 `ALLOW_CLASSICAL_ONLY`가 모두 설정되면 양자내성 루트가 우선합니다. [거래소 가이드](/developer-guide/exchange-integration#v330-node-settings)를 참조하세요.

## 6. RPC 검색 한도 {#rpc-search}

`tx_search`와 `block_search`는 이제 `max_search_matches`개보다 많은 트랜잭션이나 블록과 일치하는 쿼리를, 그것들을 읽기 전에 거부합니다. 기본값은 <strong>100,000</strong>입니다(`config.toml`, `[rpc]`. 이전 릴리스가 작성한 `config.toml`도 이 기본값을 유지합니다). `0`이면 한도가 없어집니다. 2026년 12월 20일에 확인한 테스트넷의 거부 응답:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

대신 높이 범위로 쿼리하세요. 100,000건과 일치하는 범위 없는 쿼리보다 약 15배 저렴합니다:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

쿼리 텍스트는 `tx.height >= A AND tx.height <= B`이며, 필요하면 `AND message.sender='<address>'` 또는 다른 이벤트 필터를 덧붙일 수 있습니다. 100,000건 미만의 트랜잭션과 일치하는 계정 이력 쿼리(핫 월렛)는 범위 없이도 계속 동작합니다. `block_search`에서는 `block.height >= A AND block.height <= B`를 사용하세요. 좁은 범위는 테스트넷에서 블록을 반환했습니다. `block.height>1` 같은 넓은 `block_search`는 공개 테스트넷 노드에서 60초 안에 응답하지 않았으므로 넓은 `block_search` 쿼리에 의존하지 마세요.

기타 노드 설정:

| 설정 | 위치 | 기본값 | 의미 |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | 이를 넘는 일치는 거부됩니다. 0이면 한도가 없어집니다. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | 추가 검색은 슬롯을 기다립니다. 0이면 한도가 없어집니다. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | 동시에 실행되는 REST/gRPC 트랜잭션 검색 수. 나머지는 `tx-search-wait-timeout`(기본 5초)까지 기다린 뒤 `ResourceExhausted`를 받으며 재시도할 수 있습니다. 0 이하의 값은 기본값을 뜻합니다. |

SDK가 게시한 검색 도우미는 이벤트 쿼리에 두 개의 추가 조건 `tx.height>=A`와 `tx.height<=B`로 높이 범위를 받습니다.

## 자주 보는 실수 (FAQ) {#faq}

<strong>노드가 누락된 라이브러리 또는 잘못된 라이브러리 버전에 대한 메시지와 함께 계속 재시작됩니다.</strong> `qorechaind`는 교체했지만 이전 `lib/` 폴더를 그대로 두었습니다. 둘 다 교체하세요. 개별 파일이 아니라 폴더 전체를 교체한 뒤 `qorechaind check-libs`를 실행하세요. `NATIVE_LIBS_OK`가 출력되어야 합니다.

<strong>검증인이 시작을 거부하고 `priv_validator_pq_key.json`을 언급합니다.</strong> 노드에 클래식 키는 있지만 양자내성 키 파일이 없습니다. 백업에서 `config/priv_validator_pq_key.json`을 복원하세요. 백업이 없을 때만 `--pqc-generate-new-key`로 한 번 직접 시작한 다음 `register-consensus-key`를 실행하세요. 키가 등록되어 활성화될 때까지 검증인은 양자내성 투표에 서명할 수 없습니다.

<strong>새 키를 등록했더니 이전 키가 거부됩니다.</strong> 교체된 키는 다시 등록할 수 없으며, 키는 `key_change_min_blocks`마다 한 번만 바꿀 수 있습니다. 더 오래된 키가 아니라 지금 등록된 키의 백업을 보관하세요.

<strong>업그레이드가 높이에서 멈춘 것 같습니다.</strong> 그것이 정지입니다. v3.2.10 노드는 바이너리와 `lib/`를 교체할 때까지 `UPGRADE "v3.3.0" NEEDED`와 함께 멈춰 있습니다. 높이 이후에도 v3.2.10에 머무는 노드는 체인에 속하지 않습니다.

<strong>`allow_classical_peers = false`를 설정한 뒤 검증인이 모든 피어를 잃었습니다.</strong> 센트리가 아직 v3.2.10이거나 클래식 피어였고, 검증인(`pex = false`)에게는 다른 경로가 없었습니다. 값을 `true`로 되돌리고 다시 시작한 다음, 센트리를 업그레이드하고 클래식 피어 게이지를 확인한 뒤 다시 시도하세요. 순서는 센트리가 v3.3.0을 실행할 때 검증인이 먼저이고, 그다음이 센트리입니다.

<strong>설정을 했는데 아무것도 바뀌지 않았습니다.</strong> 이전 `config.toml`에는 `allow_classical_peers` 줄이 없습니다. `[p2p]` 아래에 추가하세요.

<strong>새 노드가 상태 동기화를 켠 채 시작을 거부합니다.</strong> `trust_pq_hash`도 `allow_classical_only = true`도 설정되지 않았습니다. [상태 동기화](#state-sync)를 참조하세요.

<strong>`tx_search`가 "more than 100000 transactions"를 반환합니다.</strong> 쿼리에 `tx.height >= A AND tx.height <= B`를 추가하거나, 직접 운영하는 노드에서는 `max_search_matches`를 올리세요.

<strong>활성화 후 검증인이 수감되었습니다.</strong> 등록된 합의 키가 없는 본딩된 검증인은 양자내성 합의가 활성화되면 수감됩니다. 키를 등록한 다음 수감 해제하세요(`tx slashing unjail`. 수감 해제에도 키가 필요합니다).

## 한계 {#limits}

- 양자내성 합의는 검증인 블록 서명에 해당합니다. 라이트 클라이언트와 IBC가 보는 클래식 커밋은 바뀌지 않으며, IBC, 브리지, 릴레이어 또는 파트너의 연결을 양자내성으로 만들지 않습니다.
- 하이브리드 p2p는 연결을 기록해 두었다가 나중에 복호화하는 공격으로부터 보호합니다. 고정되지 않은 피어를 노드 ID 이상으로 인증하지는 않습니다.
- 이 페이지는 v3.3.0에 내장되어 있지만 거버넌스를 통해 메인넷에서 단계적으로 열리는 기능(Solana 호환 레인, QCB 브리지, Quantum Vault, QORel을 통한 IBC, USDT 가스, 추가 EVM 프리컴파일)을 다루지 않습니다. 이들은 지금 테스트넷에서 동작하며, 위의 단계에는 아무 변화도 주지 않습니다.
- 이 페이지에서 테스트하지 않음: arm64 패키지(체크섬은 릴리스에서 가져왔고 파일 자체는 내려받지 않음), cosmovisor 업그레이드, 실행 중인 검증인에 대한 `register-consensus-key`, 그리고 합의 키 트랜잭션 전송(검증인이 보내는 것이며, 명령 도움말은 v3.3.0 릴리스 빌드에서 확인했습니다).
