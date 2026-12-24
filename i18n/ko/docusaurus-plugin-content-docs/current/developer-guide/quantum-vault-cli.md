---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: CLI 안내 및 레퍼런스"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: CLI 안내 및 레퍼런스 {#top}

Quantum Vault는 코인을 지연 시간 뒤에 보관합니다. 모든 출금은 사용자가 정한 지연 시간만큼 대기하는 요청이며, 그동안 사용자(또는 워치타워)가 이를 확인하고 중단할 수 있습니다. 오프라인에 보관한 두 번째 키는 vault를 정해진 주소로 즉시 스윕할 수 있습니다. 이 페이지는 명령줄 가이드입니다. vault의 수명 주기 순서대로 모든 명령을 다루고, 이어서 쿼리, REST 경로, 메시지, 이벤트, 오류 코드, 다이제스트 형식, 워치타워 스크립트, 문제 해결 표를 설명합니다.

vault가 무엇이고 무엇으로부터 보호하며 무엇은 보호하지 않는지는 먼저 개념 페이지를 읽으세요: [Quantum Vault](/user-guide/quantum-vault).

:::note 제공 현황
- <strong>테스트넷 `qorechain-diana`:</strong> 현재 제공 중입니다. vault 생성이 열려 있습니다(테스트넷 거버넌스 투표로 열림). 지연 시간은 실제 시간이며 최소 1시간입니다.
- <strong>메인넷 `qorechain-vladi`:</strong> v3.3.0에 포함되어 있으며, 거버넌스를 통해 단계적으로 메인넷에 열립니다. 업그레이드 시점에는 vault 생성이 닫혀 있고, 별도의 거버넌스 투표로 켜질 때까지 유지됩니다.
:::

:::caution 한계, 있는 그대로
- 코인이 QoreChain을 떠난 뒤에는 보호되지 않습니다. 사용자가 제어하지 않는 주소로의 출금, 또는 다른 체인으로의 전송은 실행되는 순간 되돌릴 수 없습니다.
- 소유자 키와 복구 키를 모두 잃으면 vault에 접근할 수 없게 됩니다.
- vault는 내부 검토만 거쳤습니다. 외부 감사는 아직 없습니다.
- 보험이 아니며 수탁 서비스도 아닙니다. 키는 사용자가 보관합니다.
:::

## 이 페이지의 테스트 방법 {#how-tested}

- <strong>테스트넷 `qorechain-diana`, 2026년 12월 20일:</strong> 실제 지연 시간(`delay_seconds`와 `allowlist_delay_seconds` 모두 1시간)으로 vault의 전체 수명 주기를 실행했습니다. 트랜잭션 해시와 높이는 [테스트넷 실행](#testnet-run)에 있습니다. 메인넷에서 생성이 열리면 명령은 동일하게 동작합니다.
- <strong>로컬 devnet</strong>(v3.3.0 빌드, 최소 지연 60초, 체인 id `qorechain-vault330dev`): 같은 명령에 더해 소유자 교체 시작과 취소까지 빠르게 실행했습니다. 아래에서 "devnet"으로 표시된 출력은 여기서 나온 것입니다.
- 실행하지 않은 항목: 두 번째 인증 요소 키 경로, 가디언 명령, 완료된 소유자 교체(실서비스 네트워크에서는 대기 시간이 7일 이상). 이 항목들은 명령 도움말과 메시지 정의를 바탕으로 설명합니다.

## 시작하기 전에 {#before}

1. 릴리스용 `qorechaind` 바이너리를 사용하세요(포스트 퀀텀 서명기가 들어 있습니다). 공개 소스로 빌드한 바이너리는 하이브리드 서명을 만들 수 없습니다. [Post-Quantum Signing](/developer-guide/post-quantum-signing)을 참고하세요.
2. 포스트 퀀텀 키를 한 번 등록하세요: [Key Registration](/developer-guide/key-registration). 등록하지 않으면 어떤 vault 메시지도 받아들여지지 않습니다.
3. 계정에 QOR를 충전하세요. vault 생성과 각 출금 요청에는 거버넌스가 정한 수수료가 QOR로 부과됩니다. 시작하기 전에 `query qvault params`(필드 `tiers`)에서 현재 값을 읽으세요. 이 페이지는 그 값을 반복하지 않습니다.

### 서명: 모든 vault 트랜잭션은 하이브리드입니다 {#signing}

`--generate-only`로 트랜잭션을 만든 뒤 `tx pqc cosign`으로 서명합니다. 아래 모든 명령에 사용하는 패턴입니다:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

vault 메시지에서 관찰된 가스는 대략 150,000에서 225,000이었으므로 `--gas 600000`이면 여유가 있습니다. 수수료 하한은 가스 1단위당 0.1 uqor입니다.

`-b sync`에서 `code 0`은 트랜잭션이 접수되었다는 뜻일 뿐입니다. 결과는 `qorechaind query tx <hash> --node $NODE`로 확인합니다.

이 페이지의 나머지 부분에서 `SIGN`은 위의 두 단계를 뜻합니다. 계정 서명이 필요 없는 명령(`query` 명령, `slhdsa-keygen`, `slhdsa-sign`)은 그대로 실행합니다.

:::note SDK
TypeScript SDK(`@qorechain/sdk` 0.16.1)에는 아직 Quantum Vault 메시지가 없으며, `@qorechain/pqc` 0.2.5에는 vault 다이제스트 헬퍼가 없습니다. 여기에 나온 대로 CLI 또는 REST를 사용하세요.
:::

쿼리는 `--chain-id`가 아니라 `--node`를 사용합니다:

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. 복구 키 만들기 (오프라인) {#recovery-key}

복구 키는 SLH-DSA-SHA2-128s 키(FIPS 205)입니다. 신뢰할 수 있는 기기, 가능하면 오프라인 기기에서 만들고, vault를 만들기 전에 백업하세요.

:::caution
지갑과 같은 컴퓨터에 있는 복구 키 파일은 도둑에게 두 키를 모두 넘겨줍니다. 실제 사용에서는 복구 키를 오프라인에 두어야 합니다.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

이 명령은 키 쌍을 `recovery.key`(모드 0600, 이 빌드에서는 255바이트)에 쓰고 공개 키만 출력합니다: 32바이트, 16진수 64자입니다. 파일에는 비밀 키가 들어 있습니다. 절대 업로드하거나 어디에도 붙여 넣지 마세요. 두 번째 인증 요소 키가 필요하면 같은 방법으로 다른 파일을 하나 더 만드세요.

## 2. 정책 파일과 create-vault {#create}

vault는 protobuf JSON 형식의 정책으로 생성합니다. 키는 base64이고 64비트 정수는 문자열입니다.

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

복구 공개 키의 16진수를 base64로 바꾸려면:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### 정책 필드 {#policy-fields}

| 필드 | 타입 | 의미 |
| --- | --- | --- |
| `allowed_denoms` | 문자열 목록 | vault가 받아들이고 내보내는 대상. 비어 있으면 모듈이 받아들이는 모든 denom. |
| `delay_seconds` | int64 문자열 | 일반 출금이 대기하는 시간. |
| `allowlist` | 주소 목록 | 주소록. 이 주소로의 출금은 대신 `allowlist_delay_seconds` 동안 대기합니다. |
| `allowlist_delay_seconds` | int64 문자열 | `allowlist`가 비어 있어도 필수입니다. 모듈의 최소 지연 시간 이상, `delay_seconds` 이하여야 합니다. |
| `daily_limits` | 코인 목록 | 24시간 동안 denom별로 나갈 수 있는 한도이며, 출금이 실행될 때 집계됩니다. 목록에 없는 denom은 한도가 없습니다. |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` 또는 `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | 코인 목록 | 임계값 초과 모드용: 어떤 denom의 임계값을 넘는 출금, 또는 목록에 없는 denom의 모든 금액 출금에는 두 번째 인증 요소가 필요합니다. |
| `second_factor_pubkey` | base64 바이트 | SLH-DSA-SHA2-128s 공개 키(32바이트)이며 복구 키와 달라야 합니다. 모드가 off가 아니면 필수입니다. |
| `recovery_pubkey` | base64 바이트 | 오프라인으로 보관하는 SLH-DSA-SHA2-128s 공개 키(32바이트). |
| `recovery_address` | 주소 | 복구 스윕이 보낼 수 있는 유일한 곳. |
| `owner_rotation_delay_seconds` | int64 문자열 | 소유자 교체가 대기하는 시간. `delay_seconds`에 86,400을 더한 값 이상이어야 하며, 모듈 최소값 이상이어야 합니다. |
| `depositors` | 주소 목록 | 소유자 외에 입금할 수 있는 사람. 비어 있으면 소유자만. 추가는 완화에 해당합니다. |

생성 시 검사하는 규칙(아래 세 가지 실패는 devnet에서 발생시킨 것입니다):

- `allowlist_delay_seconds`가 범위를 벗어나거나 없는 경우: `invalid vault policy: allowlist delay must be 60..delay seconds` (60은 devnet 최소값이며, 테스트넷에서는 3600으로 표시됩니다).
- 두 번째 인증 요소 키 없이 두 번째 인증 요소 모드를 쓴 경우: `invalid vault policy: a second factor mode needs a second factor key`.
- 교체 지연이 출금 지연에 하루를 더한 값보다 짧은 경우: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

이 빌드에서는 이러한 정책 실패가 등록된 코드 7이 아니라 같은 문장과 함께 코드 1로 반환됩니다.

`recovery_address`의 지갑은 받은 것을 옮기려면 자체 포스트 양자 키가 필요합니다. 그 키는 `tx pqc gen-key`가 아니라 `tx pqc recover-key`로 지갑의 복구 문구에서 만드세요(문구는 stdin에서 읽습니다). `gen-key`는 그 파일에만 존재하는 임의의 키를 만들기 때문에, 지갑을 문구로 복원할 수 없게 되고 스윕한 코인이 묶이게 됩니다.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

그런 다음 `mnemonic.txt`를 삭제하세요. 이어서 계정에 아직 키가 없다면 등록하세요([키 등록](/developer-guide/key-registration) 참조).

### 생성 {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

결과: 코드 0과 `qvault_created` 이벤트. id를 다시 읽으려면:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

새 vault는 `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0`, 빈 `balance`를 가집니다. 소유자당 한도: vault 20개.

## 3. 입금 {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

소유자 또는 목록에 있는 입금자만 입금할 수 있습니다. 제3자는 코드 33으로 거부됩니다(devnet 실행: `only the owner or a depositor listed in the policy may deposit`). vault 모듈 주소로의 일반 bank 전송은 체인이 거부하며, vault에 코인을 넣는 것은 `deposit`뿐입니다.

## 4. 출금 요청 {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

정책이 두 번째 인증 요소를 요구하면 `--second-factor-sig sf.sig`를 추가하세요([다이제스트](#digest) 참고).

요청은 코인을 옮기지 않습니다. 대기 항목을 만들 뿐입니다. 읽어 보려면:

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

<strong>대기 항목 id는 모든 vault에 걸쳐 전역입니다.</strong> vault별로 번호가 매겨지지 않습니다. 테스트넷에서 새 vault의 첫 항목 id는 28이었습니다. id는 항상 `query qvault pending`에서 가져오세요. `executable_at`은 초 단위 Unix 시간이고, `executable_height`는 블록 높이입니다. <strong>두 조건이 모두 지나야</strong> 항목이 실행됩니다. 높이 규칙은 지연 시간을 블록당 시간 하한(기본 5초, params의 `seconds_per_block_floor`)으로 나눈 값이므로, 빠르게 돌아가는 체인이 대기 시간을 줄일 수 없습니다.

## 5. 실행 (누구나 가능) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

항목이 만료(maturity)되기 전에는 코드 12로 거부됩니다(devnet 실행):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

`executable_at`과 `executable_height`가 모두 지나면 어떤 계정이든 실행할 수 있습니다. 코인은 목적지로 갑니다. 이후 `query qvault vault 1`에서 잔액이 줄어든 것을 볼 수 있습니다. id와 vault id가 둘 다 맞아야 하며, 잘못된 쌍은 코드 11을 반환합니다. 누구나 실행할 수 있는 것은 의도된 설계입니다. 워치타워가 마지막 단계를 대신 처리할 수 있습니다.

## 6. 취소 {#cancel}

소유자는 소유자 키로 취소합니다:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

누구든 복구 서명으로 취소할 수 있습니다. 다이제스트를 얻어 오프라인에서 서명한 뒤 아무 계정으로 제출합니다:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

이후 `query qvault vault 1`은 `recovery_nonce: 1`을 보여 줍니다. 서명은 한 번만 쓸 수 있습니다. 다시 제출하면 실패합니다(devnet 실행에서는 항목이 이미 없어졌으므로 코드 11, `pending item not found`).

## 7. 동결과 동결 해제 {#freeze}

```bash
SIGN qvault freeze 1
```

동결된 vault(`VAULT_STATUS_FROZEN`)는 아무것도 실행하지 않습니다. 동결 중의 새 출금 요청은 코드 10(`the vault is frozen: vault status does not allow this action`)으로 거부됩니다.

벗어나는 방법은 두 가지입니다:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

두 경로 모두 devnet에서 실행했습니다. (a)는 항목이 실행되었을 때, (b)는 즉시 상태가 `VAULT_STATUS_ACTIVE`로 돌아왔습니다.

## 8. 정책 업데이트 {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- <strong>강화는 즉시 적용됩니다.</strong> 예를 들어 출금 지연을 늘리는 경우입니다. devnet 실행에서는 지연을 60초에서 120초로 올리고, 하루 규칙을 맞추기 위해 교체 지연도 올렸으며, 바로 다음 `query qvault vault 1`에서 새 값이 보였습니다.
- <strong>완화는 대기합니다.</strong> 지연을 다시 낮추면 `PENDING_KIND_POLICY_CHANGE` 종류의 대기 항목이 생겼습니다. 이 항목은 현재 적용 중인(이전의 더 긴) 지연이 지난 뒤에야 실행되었습니다. 일찍 `execute`하면 코드 12가 나왔고, 만료된 뒤에는 성공했습니다. 적용 중인 지연은 항상 요청 시점부터 계산됩니다.
- 입금자 추가는 완화입니다. vault에 두 번째 인증 요소 키가 있으면, 두 번째 인증 요소의 변경에는 그 서명(`--second-factor-sig`)이 필요합니다.

## 9. 소유자 교체 {#rotate-owner}

교체는 vault를 새 소유자에게 옮깁니다. 소유자 키가 아니라 <strong>복구 키</strong>로 시작하며, 정책의 `owner_rotation_delay_seconds`만큼 대기합니다(실서비스 네트워크에서는 최소 7일, 항상 출금 지연에 하루를 더한 값 이상).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

현재 소유자는 대기 중에 소유자 키만으로(vault에 두 번째 인증 요소가 있으면 그것과 함께) 중단할 수 있습니다: `SIGN qvault cancel 1 <pending-id>`. 교체보다 늦지 않게 만료된 소유자 출금이 아직 대기 중이면, 그 출금이 실행될 때까지 교체는 코드 34로 거부됩니다.

devnet(교체 지연 86,460초)에서는 시작과 소유자의 취소를 실행했습니다. 대기 항목의 종류는 `PENDING_KIND_OWNER_ROTATION`이었고 `executable_at`은 약 86,400초 뒤였습니다. 완료된 교체(실서비스 네트워크에서는 7일 이상 대기)는 테스트넷에서 실행하지 않았으며, 명령 도움말을 바탕으로 여기에 설명했습니다.

## 10. 복구 (지금 모두 스윕) {#recover}

복구 키는 vault의 모든 코인을 `recovery_address`로 즉시 스윕하고 대기 중인 모든 것을 취소합니다. 소유자 키가 탈취되었을 수 있을 때 사용하세요.

스윕하기 전에 `recovery_address`의 지갑에 그 문구로 복원할 수 있는 포스트 양자 키가 있는지 확인하세요. [정책 필드](#policy-fields)를 참조하세요.

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

어떤 계정이든 트랜잭션을 제출할 수 있으며, 권한을 부여하는 것은 서명입니다. devnet에서는 vault 잔액이 `[]`가 되었고, 복구 주소가 전체 잔액을 받았으며, `recovery_nonce`가 3에서 4로 올라갔고, `qvault_recover_sweep` 이벤트가 발생했습니다. 같은 서명을 다시 제출하자 코드 8, `recovery signature does not verify: invalid SLH-DSA signature`로 실패했습니다.

복구 서명은 미리 만들어 보관할 수 있습니다. 서명은 vault의 `recovery_nonce`에 묶여 있고, 소유자 키만으로 하는 어떤 동작도 그 nonce를 바꾸지 않습니다. 복구 키 서명이 하나 소비되기 전까지 서명은 유효합니다.

## 11. 수수료 정산과 닫기 {#settle-close}

vault에는 거버넌스가 정한 수수료가 부과됩니다. 다음 두 명령은 devnet에서 실행했으며, 금액은 여기에 적지 않습니다(값은 파라미터에서 읽으세요).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees`는 수수료를 누적하고 부과합니다. `--pay-owed`를 쓰면 vault가 아직 갚지 못한 금액도 사용자 계정에서 지불합니다.
- `close`는 비어 있고 대기 항목이 없는 vault에서만 동작합니다. 코인이 있는 vault에서는 코드 27(`vault is not empty or has pending items`)로 거부됩니다. 비어 있지만 아직 수수료가 남은 vault에서는 코드 22로 거부되며, 메시지가 먼저 `settle-fees --pay-owed`를 실행하라고 안내합니다. 그 후 `close`가 성공했고 상태는 `VAULT_STATUS_CLOSED`가 되었습니다.
- vault의 미납 수수료가 유예 기간을 넘기면 입금은 코드 22로 거부됩니다.

## 12. 쿼리 {#queries}

모두 `--node`와 `-o json`을 받습니다.

| 명령 | 반환 값 |
| --- | --- |
| `query qvault params` | 모듈 파라미터, 모듈 활성화 여부, 적용 중인 지연 연장 |
| `query qvault vault 1` | 정책, 상태, 잔액, `nonce`, `recovery_nonce`, `pending_count`를 포함한 vault 하나 |
| `query qvault vaults-by-owner ADDRESS` | 소유자의 vault 목록 (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | vault의 대기 항목 |
| `query qvault maturing` | 모든 vault의 대기 항목, 만료가 이른 순 (`--before UNIX_TIME`, `--limit`). 워치타워의 피드 |
| `query qvault digest 1 ACTION` | SLH-DSA 키가 서명하는 32바이트 ([다이제스트](#digest) 참고) |
| `query qvault total-held` | 모든 vault가 합쳐서 보유한 금액, 그 기준 값, 전역 상한 |

클라이언트에 중요한 `params` 필드(테스트넷, 2026년 12월 20일 기준): `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30일), `default_delay_seconds` 172800 (2일), `min_owner_rotation_delay_seconds` 604800 (7일), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. denom은 거버넌스가 기준 가격을 설정한 경우에만 받아들여지며, 그 날짜 기준으로 기준 가격이 있는 것은 `uqor`뿐이었습니다.

## 13. REST 경로 {#rest}

아래 모든 경로는 2026년 12월 20일에 테스트넷 REST(`https://api-testnet.qore.host`)에서 데이터를 반환했습니다.

| 경로 | 동일한 명령 |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (페이징: `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

다이제스트 경로는 액션을 <strong>번호</strong>로 받고, 해당되는 경우 `recovery_key=true`를 함께 받으며, 다이제스트를 base64로 반환합니다:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

다른 쿼리 파라미터: `amount`, `destination`(출금), `pending_id`(취소), `new_owner`(교체), `policy_json`(정책 변경). 위의 base64는 같은 요청에 대해 CLI가 출력한 것과 같은 16진수로 디코딩됩니다. 액션 번호:

| 번호 | 액션 | CLI 이름 |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. 다이제스트 {#digest}

SLH-DSA 키는 트랜잭션에 서명하지 않습니다. 체인이 하나의 vault, 하나의 nonce에서 하나의 액션에 대해 계산하는 32바이트 다이제스트에 서명합니다. `digest` 쿼리로 다이제스트를 얻어 서명하고, 서명 파일을 명령에 전달하세요.

- <strong>어떤 키인지.</strong> 응답의 `signer_key`는 다이제스트가 `recovery` 키용인지 `second-factor` 키용인지 알려 줍니다. `cancel`, `freeze`, `unfreeze`에서는 복구 키를 쓰려면 `--recovery-key`(REST: `recovery_key=true`)를 추가하세요. 추가하지 않으면 두 번째 인증 요소 다이제스트가 나옵니다. `recover`와 `rotate-owner`는 항상 복구 키를 사용합니다.
- <strong>무엇에 묶이는지.</strong> 다이제스트는 다음에 대한 SHA-256입니다: 고정된 도메인 문자열, 체인 id, 키 역할, vault id, 키의 nonce, 액션 번호, 액션의 페이로드(출금은 금액과 목적지, 취소는 대기 항목 id, 교체는 새 소유자, 정책 변경은 새 정책). 가변 부분은 각각 길이 접두사가 붙습니다. 체인 id, 역할, vault, nonce, 액션이 모두 안에 들어 있으므로, 어떤 액션, vault, 체인, 키에 대한 서명도 다른 것에는 유효하지 않습니다.
- <strong>Nonce.</strong> 복구 키에는 자체 카운터 `recovery_nonce`가 있습니다. 두 번째 인증 요소 키에는 `nonce`가 있습니다. 카운터는 해당 키의 서명이 사용될 때만 움직입니다. 소유자 키만 쓰는 액션은 어느 쪽도 움직이지 않으므로 보관해 둔 서명을 무효화할 수 없습니다.
- <strong>쿼리를 사용하세요.</strong> 페이로드 인코딩은 체인의 몫입니다. 다이제스트는 쿼리로 계산하고, 응답의 `chain_id`가 전송하려는 네트워크인지 확인하세요.
- <strong>서명.</strong> SLH-DSA-SHA2-128s, pure 모드, 빈 컨텍스트. 공개 키 32바이트, 서명 7,856바이트. `slhdsa-sign`은 서명을 16진수로 기록합니다: 15,712자의 파일입니다.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. 메시지와 이벤트 {#messages-events}

메시지 타입 URL의 접두사는 `/qorechain.qvault.v1.`입니다:

| 메시지 | 보내는 주체 | CLI |
| --- | --- | --- |
| `MsgCreateVault` | 소유자 | `create-vault` |
| `MsgDeposit` | 소유자 또는 목록에 있는 입금자 | `deposit` |
| `MsgRequestWithdrawal` | 소유자 | `request-withdrawal` |
| `MsgExecutePending` | 누구나 | `execute` |
| `MsgCancelPending` | 소유자, 또는 복구 서명을 가진 누구나 | `cancel` |
| `MsgFreeze` | 소유자, 또는 복구 서명을 가진 누구나 | `freeze` |
| `MsgUnfreeze` | 소유자(대기), 또는 복구 서명을 가진 누구나(즉시) | `unfreeze` |
| `MsgRecoverSweep` | 복구 서명을 가진 누구나 | `recover` |
| `MsgRotateOwner` | 복구 서명을 가진 누구나 | `rotate-owner` |
| `MsgUpdatePolicy` | 소유자 | `update-policy` |
| `MsgSettleFees` | 누구나 | `settle-fees` |
| `MsgCloseVault` | 소유자 | `close` |

소유자 액션은 트랜잭션의 최상위 메시지일 때만 인정됩니다. authz, 컨트랙트, 크로스 VM 호출 또는 그룹 제안을 통해 보내면 거부됩니다(코드 6). 거버넌스에는 파라미터와 대기 항목 지연을 위한 메시지가 있지만, 그 어떤 것도 vault의 코인을 옮기거나 잠금 해제하거나 다른 곳으로 돌릴 수 없습니다.

이벤트(타입, 이어서 주요 속성). 모든 대기 항목은 vault, id, 종류, 만료 시점을 담고 있으므로 워치타워는 이벤트만으로 작동할 수 있습니다.

| 이벤트 | 발생 시점 |
| --- | --- |
| `qvault_created` | vault가 생성됨 (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | 입금 |
| `qvault_pending_created` | 요청이 대기 상태가 됨 (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | 대기 항목이 실행됨 (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | 대기 항목이 취소됨 (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | 상태 변경 |
| `qvault_recover_sweep` | 스윕 (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | 정책 변경이 적용됨 (`applied`) |
| `qvault_fees_charged` | vault에 수수료가 부과됨 |
| `qvault_closed` | vault가 닫힘 |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | 거버넌스 및 가디언 이벤트 |

트랜잭션의 이벤트는 예를 들어 `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"`로 검색합니다(이 형식은 devnet에서 사용했습니다).

## 16. 오류 코드 {#errors}

코드스페이스는 `qvault`입니다. 코드는 절대 재번호되지 않습니다. "seen"으로 표시된 행은 이 페이지를 위한 실행에서 발생한 것입니다.

| 코드 | 의미 | Seen |
| --- | --- | --- |
| 2 | Quantum vault가 활성화되어 있지 않음 | |
| 3 | vault 생성이 비활성화됨 | |
| 4 | vault를 찾을 수 없음 | yes |
| 5 | 이 vault에 대한 권한 없음 | yes (제3자의 취소 시도) |
| 6 | 소유자 액션은 트랜잭션 자체의 최상위 메시지여야 함 | |
| 7 | 잘못된 vault 정책 (이 빌드는 같은 문장과 함께 코드 1을 반환함) | code 1 |
| 8 | 잘못된 SLH-DSA 서명 | yes (재사용된 복구 서명) |
| 9 | 두 번째 인증 요소 서명 필요 | |
| 10 | vault 상태가 이 액션을 허용하지 않음 | yes (동결 중 요청) |
| 11 | 대기 항목을 찾을 수 없음 | yes |
| 12 | 대기 항목이 아직 만료되지 않음 | yes |
| 13 | 이 vault의 대기 항목이 너무 많음 | |
| 14 | 이 소유자의 vault가 너무 많음 | |
| 15 | vault가 받아들이지 않는 denom | yes |
| 16 | vault 상한 도달 | |
| 17 | 전역 vault 상한 도달 | |
| 18 | vault 잔액 부족 | yes |
| 19 | 일일 한도 도달 | |
| 20 | 새 vault 요청이 일시 중지됨 | |
| 21 | 수수료 denom이 받아들여지지 않음 | |
| 22 | vault 수수료 연체. 납부될 때까지 입금 거부 (`close`도 막음) | yes |
| 23 | 잘못된 vault 파라미터 | |
| 24 | 거버넌스 권한 필요 | |
| 25 | 가디언 필요 | |
| 26 | 이미 사용된 인시던트 id | |
| 27 | vault가 비어 있지 않거나 대기 항목이 있음 | yes |
| 28 | 퀀텀 비상 상황: SLH-DSA 서명 필요 | |
| 29 | 잘못된 vault 요청 | |
| 30 | vault의 denom이 너무 많음 | |
| 31 | vault 모듈 밖에서 vault 모듈 계정으로 또는 계정에서 전송 | |
| 32 | vault 코인을 받을 수 없는 주소 (모듈 또는 차단된 계정) | |
| 33 | 소유자 또는 목록에 있는 입금자만 입금 가능 | yes |
| 34 | 이 교체보다 늦지 않게 만료된 소유자 출금이 아직 대기 중 | |
| 35 | 퀀텀 비상 상황이 이미 켜져 있음 | |
| 36 | 가디언이 시작한 비상 상황이 최근에 종료됨 | |

## 17. 워치타워 {#watchtower}

워치타워는 사용자의 vault를 지켜보다가 대기 중인 것이 있으면 알려 주어, 취소하거나 동결할 수 있게 합니다. 이 스크립트는 위의 REST 경로와 Python 표준 라이브러리만 사용합니다. `maturing` 피드를 읽어 사용자 본인 vault의 항목만 남기고, 항목당 두 번 알립니다: 처음 나타났을 때와 만료되었을 때입니다. `alert()`를 휴대폰, 채팅 또는 메일로 보내는 코드로 바꾸세요.

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

실행:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

devnet 실행(5초마다 폴링, 지연 60초로 50 QOR 출금을 요청):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

테스트넷에서는 vault가 없는 주소에 대해 같은 스크립트가 문제없이 실행되었습니다(알림 없음, 오류 없음). 참고:

- 알림은 사용자가 조치하라는 신호입니다. 취소나 동결에는 소유자 키(또는 보관 중인 복구 서명)가 필요하므로, 빠르게 서명할 수 있는 방법을 마련해 두세요.
- 워치타워가 만료된 항목을 직접 실행하게 하려면 자금이 있는 계정으로 `qorechaind tx qvault execute` 호출을 추가하세요. 실행은 누구에게나 열려 있습니다.
- 지연이 긴 대기 항목은 경고 시간도 깁니다. 가장 짧은 지연에 맞춰 충분히 자주 폴링하세요.

## 18. 테스트넷과 로컬 devnet의 차이 {#live-vs-local}

| | 테스트넷 (실서비스) | 로컬 devnet |
| --- | --- | --- |
| 최소 지연 | 3,600초 | 60초 |
| 최소 소유자 교체 지연 | 604,800초 | 60초 |
| 기본 지연 | 172,800초 | 120초 |
| 다이제스트의 체인 id | `qorechain-diana` | `qorechain-vault330dev` |
| 대기 항목 id | vault 전체에 걸쳐 전역 (이번 실행의 첫 항목: 28) | 마찬가지로 전역 (첫 vault였기 때문에 vault별로 보였을 뿐) |
| 블록 | 각각 약 5초. 3,600초 지연에서 `executable_height`는 요청 후 약 704블록 뒤였음 | 더 빠른 블록 |
| 생성 수수료 | 거버넌스가 정하고 QOR로 납부하는 생성 수수료 | 같은 규칙 |
| 정책 오류 | devnet 빌드에서는 `invalid vault policy: ...` 문장과 함께 코드 1. 테스트넷에서는 다시 테스트하지 않음 | 코드 1 |

메인넷에서는 거버넌스가 생성을 열면 같은 파라미터가 적용됩니다. 사용하는 네트워크의 `query qvault params`를 다시 읽으세요. 이 표의 숫자에 의존하지 마세요.

## 19. 테스트넷 실행 {#testnet-run}

vault 하나(id 6, Personal 티어, 소유자는 테스트 계정, 복구 주소는 두 번째 테스트 계정), 정책: `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, 두 번째 인증 요소 off. 2026년 12월 20일에 실행했습니다. 해시는 전체 값이며, 높이는 블록 높이입니다.

| 단계 | 높이 | 코드 | 트랜잭션 해시 |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (항목 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (항목 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (항목 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (잘못된 항목 id) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` 강화 (일일 한도 추가): 즉시 적용 | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` 완화 (한도 제거): 항목 31 대기 | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` 동결 중 | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: 즉시 | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` 다시 | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| 소유자의 `unfreeze 6` (항목 32 대기) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` 너무 일찍 | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| 소유자의 `cancel 6 29` | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (서명 파일 15,712바이트) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (동결 해제, 1시간 후) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (출금) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (정책 변경, 일일 한도 사라짐) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| 같은 서명으로 `recover 6` | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

이 표가 보여 주는 것:

- 항목 28, 29, 30은 각 요청 후 1시간 뒤에 만료되었습니다(`executable_at` 1797810772, 1797810778, 1797810782). 일찍 실행하면 코드 12로 거부됩니다(`matures at 1797810772 (height 12211642): pending item has not matured`).
- 처음 시도한 취소 중 두 번은 잘못된 항목 id(1과 2, id가 vault마다 다시 시작한다고 생각하고 쓴 것)를 사용해 코드 11로 실패했습니다. 그래서 표에 실패한 행이 있습니다. id는 전역입니다.
- 복구 서명 취소와 복구 서명 동결 해제는 각각 `recovery_nonce`를 1씩 움직였습니다. 복구 스윕은 nonce 2를 사용해 3으로 움직였고, 같은 서명을 다시 쓰자 코드 8이 나왔습니다.
- 스윕 후 vault 잔액은 비었고 복구 주소가 스윕된 코인을 보유했습니다. 이어서 정산과 닫기가 그 순서로 동작했으며, vault는 `VAULT_STATUS_CLOSED`로 끝났습니다.
- 소유자 교체는 테스트넷에서 실행하지 않았습니다(7일 대기). devnet에서는 복구 키로 시작하고 소유자가 취소하는 것까지 실행했습니다.

## 20. 문제 해결 {#troubleshooting}

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds`가 없거나 범위를 벗어남. allowlist가 비어 있어도 필수 | 모듈 최소 지연과 `delay_seconds` 사이의 값으로 설정 |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | 새 `delay_seconds`에 비해 교체 지연이 너무 짧음 | `owner_rotation_delay_seconds`를 올림 |
| `invalid vault policy: a second factor mode needs a second factor key` | 모드는 켜져 있는데 `second_factor_pubkey`가 없음 | 키를 추가하거나 `SECOND_FACTOR_OFF`로 설정 |
| `execute`에서 코드 12 | 아직 만료되지 않음. `executable_at`과 `executable_height`가 모두 지나야 함 | 기다리기. 둘 다 `query qvault pending`에서 읽을 것 |
| 코드 10 | vault가 동결됨 | 동결 해제 (복구 서명, 또는 소유자가 지연 시간 대기) |
| `recover` 또는 `cancel`에서 코드 8 | 서명이 다른 nonce, 액션, vault, 체인용으로 만들어졌거나 이미 사용됨 | 새 다이제스트를 얻어 다시 서명 |
| `cancel` 또는 `execute`에서 코드 11 | 항목이 이미 실행되었거나 취소됨 | `query qvault pending`을 읽기 |
| `deposit` 또는 `close`에서 코드 22 | vault에 미납 수수료가 있음 | `settle-fees 1 --pay-owed` |
| `close`에서 코드 27 | vault에 아직 코인이 있거나 대기 항목이 있음 | 출금하거나 복구하고, 대기 항목을 기다린 뒤 닫기 |
| 코드 33 | 허용되지 않은 입금자 | 소유자를 사용하거나, 소유자가 입금자를 추가하게 함 (완화이므로 지연 시간 대기) |
| 코드 5 | 서명자가 소유자가 아니고 복구 서명도 보내지 않음 | 소유자 계정에서 보내거나 `--recovery-sig`를 추가 |
| 코드 6 | vault 액션이 authz, 컨트랙트 또는 크로스 VM 호출로 감싸짐 | 최상위 메시지로 보내기 |
| `query qvault` 명령에서 `unknown flag: --chain-id` | 쿼리는 `--node`를 사용함 | `--chain-id` 제거 |
| vault 검사 이전에 트랜잭션이 거부됨 | 등록된 포스트 퀀텀 키가 없거나 하이브리드 서명이 없음 | [Key Registration](/developer-guide/key-registration)과 [Post-Quantum Signing](/developer-guide/post-quantum-signing) 참고 |
| 자금 부족으로 생성이 거부됨 | 생성 수수료는 서명자가 QOR로 납부함 | 계정에 충전. 현재 수수료는 `params`에서 읽기 |
| REST 다이제스트가 `ParseInt` 오류로 응답 | 경로는 이름이 아니라 액션 번호를 요구함 | `action=4`를 사용, [표](#rest) 참고 |

함께 보기: [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
