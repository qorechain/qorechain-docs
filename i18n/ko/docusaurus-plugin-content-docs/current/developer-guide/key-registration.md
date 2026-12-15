---
slug: /developer-guide/key-registration
title: 양자내성 키 등록 및 증명
sidebar_label: 키 등록 가이드
---

# 양자내성 키 등록 및 증명

Cosmos 레인 트랜잭션을 보내는 모든 계정에는 온체인에 등록된 양자내성(ML-DSA-87) 키가 하나 필요합니다. 이 페이지는 모든 시작 상황을 차례로 안내합니다. 새 계정, 이미 키가 있는 계정, 베스팅 또는 멀티시그 계정, 그리고 더 이상 일치하지 않는 키입니다. 서명 자체가 동작하는 방식은 [양자내성 서명](/developer-guide/post-quantum-signing)을 참조하세요.

:::note 네트워크별 동작
**소유 증명**(등록과 함께 보내는, 새 키의 서명)은 **테스트넷** `qorechain-diana`(v3.3.0)에서 **필수**이고 **메인넷** `qorechain-vladi`(v3.2.10)에서는 **선택 사항**입니다. 두 네트워크 모두에서 보내세요. 가스 비용은 약 46,000이며 같은 명령이 어디서나 동작합니다.
:::

## 해당하는 경우 찾기 {#find-your-case}

먼저 체인이 내 주소에 대해 무엇을 보유하고 있는지 확인합니다:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| 보이는 내용 | 할 일 |
| --- | --- |
| 등록된 키 없음 | [첫 키 등록](#first-registration) |
| 키가 있고, 지갑이나 키 파일이 가진 키와 같음 | 등록할 것이 없습니다. `possession_proven`이 `false`이면 [증명](#prove)을 참조하세요 |
| 키가 있지만, 지갑이나 도구가 다른 키를 파생함 | [키가 일치하지 않음](#mismatch) |

두 번째 등록은 필요하지 않습니다. 이미 키가 있는 계정에 대해 보낸 등록은 거부됩니다(`pqc` 코드 7, 클래식 서명으로 보낸 경우 코드 234). 등록된 키가 내 키라면 성공으로 보고 계속 진행하세요.

## 첫 키 등록 {#first-registration}

시작하기 전에 계정에 수수료를 낼 수 있는 사용 가능한 QOR 잔액이 있어야 합니다. `--gas 600000`에서 최소 수수료는 60000 uqor(0.06 QOR)입니다.

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

이 첫 등록은 클래식 서명으로 보내는 유일한 Cosmos 레인 트랜잭션입니다. 그 이후에는 모든 Cosmos 레인 트랜잭션이 하이브리드로 서명됩니다(`qorechaind tx pqc cosign`, 또는 이를 대신해 주는 지갑이나 SDK).

**키를 백업하세요.** `gen-key`로 만든 키는 무작위이며 그 파일에만 존재합니다. 니모닉으로 다시 만들 수 있는 키를 원하면 1단계에서 `gen-key` 대신 `recover-key`를 사용하세요([파생과 복구](/developer-guide/post-quantum-signing#key-derivation) 참조).

QoreX와 SDK는 등록을 대신 처리합니다. SDK에서는 `ensurePqcRegistered`(및 그에 해당하는 함수)를 호출하세요. 키가 이미 등록되어 있으면 아무것도 하지 않고, 등록할 때는 증명을 첨부합니다. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## 키 없이 시작하는 베스팅 계정과 기타 계정 {#keyless}

베스팅 계정과, 트랜잭션을 한 번도 보내지 않은 채 자금을 받은 다른 계정에는 등록된 키가 없습니다. **이들의 첫 트랜잭션은 키 등록이어야 합니다.** 다른 것은 `pqc` 코드 8로 거부됩니다(아무것도 검증할 수 없는 양자내성 서명이 포함된 경우 코드 20).

- 수수료는 **사용 가능한** 코인으로 내야 합니다. 베스팅 일정에 따라 아직 잠겨 있는 코인으로는 수수료를 낼 수 없습니다. 잔액 전체가 잠겨 있다면 먼저 계정에 소량의 QOR를 보낸 다음 등록하세요.
- 위임, unjail, 보상 청구 또는 투표를 하기 전에 등록하세요. v3.3.0에서는 `MsgUnjail`에도 등록된 키가 필요합니다. 감옥에 갇힌 검증인 운영자는 먼저 등록한 다음 하이브리드 서명으로 unjail합니다.

### 멀티시그 계정 {#multisig}

멀티시그의 각 구성원은 먼저 위와 같이 자신의 계정에서 **자신의** 키를 등록합니다. 그런 다음에야 멀티시그의 양자내성 구성원 집합을 등록할 수 있습니다. [체인 v3.2.7 멀티시그](/developer-guide/post-quantum-signing#v327)를 참조하세요.

## 증명 없이 등록된 키 증명하기 (v3.3.0, 테스트넷) {#prove}

증명 없이 등록된 키도 계속 동작합니다. 이 키는 `possession_proven: false`로 표시됩니다. 키를 바꾸지 않고도 증명할 수 있습니다:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

로컬 키가 등록된 키가 아니면 이 명령은 서명을 거부합니다.

## 키가 일치하지 않음 {#mismatch}

도구가 등록된 키와 다른 키를 파생하여 모든 하이브리드 트랜잭션이 실패합니다(`pqc` 코드 21, 또는 SDK의 불일치 오류). **다시 등록하지 마세요.** 이전 키에서 새 키로 로테이션하세요. 이전 키를 만들어 낼 수 있어야 합니다.

| 키가 다른 이유 | 이전 키는 | 해결 방법 |
| --- | --- | --- |
| 니모닉만으로 파생하던 옛 도구로 등록함 | `bridge` 파생 | `--old-derivation bridge`로 로테이션(아래) |
| 대문자, 여분의 공백 또는 전각 문자가 섞인 니모닉으로 등록함 | 입력한 그대로의 문구에서 파생됨 | 아래 SDK 헬퍼를 사용하세요. 당시 입력한 방식 그대로 문구를 입력하세요 |
| 무작위 키 파일(`gen-key`)로 등록함 | 그 파일에만 있음 | 그 파일로 서명하세요. 파일이 없으면 키를 다시 만들 수 없습니다 |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

`--old-derivation`은 항상 직접 지정하세요(`bridge` 또는 `adapter`).

**니모닉 철자.** 니모닉의 표준 형태는 단어를 소문자로, 공백 하나로 구분한 것입니다. v3.3.0 `qorechaind`는 입력받은 것을 그 형태로 변환하므로, 다른 철자에서 파생된 키는 다시 만들 수 없습니다. SDK는 `[SDK VERSIONS]`부터 가능합니다. `detectPqcDerivation`은 등록된 키를 만든 파생 방식을 알려 주고(`canonical`, `raw-spelling`, `legacy` 또는 `unknown`), `rotatePqcKeyMsgFromRawSpelling`은 표준 키로의 로테이션을 구성합니다.

:::warning 로테이션하면 위임한 권한이 철회됩니다 (v3.3.0)
계정이 양자내성 키를 로테이션하면 **그 계정이 부여한 모든 authz 권한 부여와 수수료 허용량, 그리고 모든 연결된 키가 같은 트랜잭션에서 철회됩니다**(v3.3.0부터 테스트넷). 로테이션하기 전에 이를 기록해 두고 이후에 다시 설정하세요. 로테이션은 언본딩과 다릅니다. 스테이킹된 코인은 건드리지 않습니다.
:::

## 거부와 대처 방법 {#refusals}

| 거부 | 의미 | 해결 |
| --- | --- | --- |
| `pqc` 8 | 등록된 키가 없고 트랜잭션에 양자내성 서명도 없음 | [먼저 등록](#first-registration) |
| `pqc` 20 | 등록된 키가 있지만 양자내성 서명이 없음. 또는 키가 없는 계정의 서명 | `cosign` 또는 하이브리드를 지원하는 지갑으로 서명하세요. 키가 없다면 등록하세요 |
| `pqc` 21 | 양자내성 서명이 검증되지 않음 | [코드 21 문제 해결](/developer-guide/post-quantum-signing#code-21)을 참조하세요. 키가 다르면 [로테이션](#mismatch)하세요 |
| `pqc` 231 | 소유 증명이 없거나 검증되지 않습니다. 소유 증명이 없는 트랜잭션은 블록에 들어가기 전에 거부되므로 수수료가 부과되지 않습니다. 유효하지 않은 증명이 블록에 도달하면 `pqc` 코드 231로 거부되고 수수료가 부과됩니다. | 같은 키, 같은 체인, 같은 계정으로 `register-key-v2 ... --pqc-key <name>`을 사용하세요. 증명을 보내지 않는 SDK는 업데이트하세요. 같은 트랜잭션을 다시 보내지 마세요 |
| `pqc` 7 또는 234 | 계정에 이미 키가 있음 | 등록할 것이 없습니다. 키가 다르면 [로테이션](#mismatch)하세요 |
| `pqc` 232 | 이 계정이 전에 그 키를 사용함 | 새 키를 생성하세요. 폐기된 키는 되돌아올 수 없습니다 |
| `abstractaccount` 11 | 연결된 브라우저 지갑 키가 잘못된 것에 서명함: 오래된 카운터, 또는 네트워크가 읽을 수 있는 인가를 요구하는데 날것의 다이제스트에 서명함(테스트넷, MetaMask 키) | 키의 현재 카운터를 읽고 지갑 빌더가 네트워크에 묻도록 하세요(`rest` 전달). 그다음 다시 서명하세요 |

## 관련 문서

- [양자내성 서명](/developer-guide/post-quantum-signing)
- [트랜잭션 명령어](/cli-reference/transaction-commands)
- [계정 및 PQC 서명](/sdk/concepts/accounts-pqc)
