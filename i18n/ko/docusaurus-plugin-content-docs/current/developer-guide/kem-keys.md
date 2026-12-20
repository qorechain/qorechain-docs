---
slug: /developer-guide/kem-keys
title: ML-KEM 키 레지스트리
sidebar_label: ML-KEM 키 레지스트리
---

# ML-KEM 키 레지스트리 {#kem-registry}

ML-KEM 키 레지스트리를 통해 계정은 <strong>공개 암호화 키</strong> 하나를 온체인에 게시할 수 있습니다. 누구나 이 키를 읽고 해당 계정에 데이터를 암호화해 보낼 수 있습니다. 짝이 되는 비밀 키를 가진 사람만 그 데이터를 읽을 수 있습니다.

체인은 공개 키만 저장합니다. 비밀 키는 사용자가 보관합니다.

## 용도 {#purpose}

* 다른 사람이 먼저 키를 요청하는 별도 채널 없이도 내 계정에 데이터를 암호화해 보낼 수 있습니다.
* [QoreSeal](#qoreseal) 패키지로 만든 앱은 이 키를 사용해 ML-KEM-1024로 계정에 암호화합니다.
* 이 키는 서명 키가 <strong>아닙니다</strong>. 계정은 계속 ML-DSA-87 키로 서명합니다([양자내성 서명](/developer-guide/post-quantum-signing) 참조).

## 활성화 상태 {#liveness}

| 항목 | 메인넷 (`qorechain-vladi`) | 테스트넷 (`qorechain-diana`) |
| --- | --- | --- |
| 계정당 키 하나를 등록, 교체, 제거 (`pqc-kem-registry`) | 활성. 2026년 12월 21일 확인 시점에 v3.3.0 업그레이드 이전부터 이미 기능이 활성화되어 있었습니다. | 활성 |
| 키를 보유하는 멀티시그 계정 (`pqc-multisig-kem-key`) | v3.3.0 업그레이드와 함께 활성화 (2026년 12월 21일 확인 시점에는 메인넷에서 활성화되지 않음) | 활성 |

두 네트워크 모두 직접 확인하세요:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

`pqc-kem-registry`와 `pqc-multisig-kem-key`가 `"enabled":true`인지 확인하세요.

## 동작 방식 {#how}

각 계정은 게시된 키를 최대 하나만 가질 수 있습니다. 세 가지 동작이 있습니다:

| 동작 | 메시지 | 효과 |
| --- | --- | --- |
| 게시 | `MsgRegisterKEMKey` | 키를 저장합니다. |
| 교체 | `MsgRegisterKEMKey` 다시 전송 | 게시된 키를 교체합니다. 응답에 `replaced: true`가 있습니다. |
| 철회 | `MsgRemoveKEMKey` | 키를 제거하므로 새 발신자가 찾을 수 없습니다. |

철회한다고 해서 이미 그 키로 암호화된 데이터를 내가 읽을 수 없게 되는 것은 아닙니다. 비밀 키를 가진 사람은 여전히 읽을 수 있습니다.

두 메시지 모두 계정의 <strong>하이브리드 서명</strong>(클래식 secp256k1과 ML-DSA-87)이 필요합니다. 계정에는 이미 등록된 양자내성 서명 키가 있어야 합니다([키 등록](/developer-guide/key-registration) 참조). 키가 없는 계정은 KEM 키를 게시할 수 없습니다.

## 메시지 필드 {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| 필드 | 타입 | 의미 |
| --- | --- | --- |
| `sender` | string | 계정 주소(bech32). |
| `algorithm_id` | uint32 | 키 캡슐화 알고리즘. ML-KEM-1024는 `2`입니다. |
| `public_key` | bytes | FIPS 203이 인코딩하는 그대로의 캡슐화 키. ML-KEM-1024의 경우 1,568바이트. |

응답에는 `replaced`(bool) 필드 하나가 있으며, 이전 키가 교체되었는지를 나타냅니다.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| 필드 | 타입 | 의미 |
| --- | --- | --- |
| `sender` | string | 계정 주소(bech32). |

## 키 크기와 검사 {#validation}

ML-KEM-1024 공개 키는 <strong>1,568바이트</strong>입니다. 체인은 크기가 잘못된 키, 빈 키, 약한 키를 거부합니다. 서명 알고리즘 ID도 거부됩니다. 서명 키는 `register-key-v2`를 통해 등록합니다.

## CLI 사용하기 {#cli}

아래 명령은 `qorechaind tx pqc --help`와 각 명령의 자체 도움말에서 가져온 것입니다. 아래의 등록 및 제거 흐름은 서명되지 않은 트랜잭션까지 확인했습니다([테스트한 내용](#tested) 참조).

1. 키 쌍을 생성합니다. 비밀 키는 `<home>/pqc/<name>.mlkem1024`(모드 0600)에, 공개 키는 그 옆에 `<name>.mlkem1024.pub`로 기록됩니다. 이 명령은 공개 키를 16진수로 출력하며 기존 키를 덮어쓰지 않습니다.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   비밀 키를 백업하세요. 잃어버리면 게시된 키로 암호화된 모든 것에 접근할 수 없게 됩니다.

2. 등록을 서명되지 않은 트랜잭션으로 만든 뒤, `cosign`으로 하이브리드 서명을 추가하고 브로드캐스트합니다. `--pqc-key`는 `tx pqc gen-key`로 만든 ML-DSA-87 키의 이름입니다.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key`는 `--kem-key` 대신 공개 키를 16진수 인자로 받을 수도 있습니다. `--algorithm` 플래그의 기본값은 `mlkem1024`입니다.

3. 다시 읽어 봅니다(주소는 무엇이든 가능하며 서명은 필요 없습니다):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. 키를 교체하려면 새 이름으로 새 키 쌍을 생성하고 2단계를 다시 실행하세요.

5. 철회하려면:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

일반(클래식 서명만 있는) 서명 트랜잭션을 보내면 동작하지 않습니다. 두 메시지 모두 하이브리드 서명이 필요하며, 키가 없는 계정이 보낼 수 있는 등록 전용 집합에 포함되지 않습니다.

## 키 읽기 (쿼리) {#query}

같은 응답을 네 가지 방법으로 얻을 수 있습니다. 주소는 bech32(`qor1...`) 또는 `0x` 16진수입니다.

| 인터페이스 | 요청 |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (EVM 엔드포인트) | 주소를 유일한 파라미터로 하는 `qor_getKEMKey` |

아무것도 게시하지 않은 주소에 대한 테스트넷 REST:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

키가 있으면 응답은 `found: true`이고, `address`, `algorithm_id`, `algorithm_name`, `public_key`(REST에서는 base64), `registered_height`가 담긴 `key` 객체가 함께 옵니다(`registered_height`는 현재 키를 게시한 등록의 높이이며, 교체하면 초기화됩니다). 형식이 잘못된 주소는 HTTP 400을 반환합니다.

JSON-RPC 메서드는 EVM 엔드포인트에서 키를 `0x` 16진수로 응답합니다:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## 멀티시그 계정 {#multisig}

양자내성 멀티시그 계정도 KEM 키를 하나 가질 수 있습니다. 프로토콜 기능은 `pqc-multisig-kem-key`입니다. 같은 두 메시지를 사용하며, 멀티시그 자체의 k-of-n 서명으로 서명합니다. 클래식 계층에서 최소 k명, 양자내성 계층에서 최소 k명이 서명해야 하고 두 계층의 구성원은 같아야 합니다. 구성원 한 명만으로는 키를 게시, 교체, 철회할 수 없습니다. 멀티시그는 먼저 `tx pqc multisig-register`로 양자내성 구성원 집합을 등록해야 합니다.

CLI 단계는 `qorechaind tx pqc`의 멀티시그 흐름입니다:

1. 멀티시그에서 메시지를 만듭니다: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. 각 양자내성 구성원이 `multisig-sign`을 실행하고, 서명은 `multisig-combine`으로 합칩니다.
3. 클래식 구성원이 각각 `multisig-classical-sign`을 실행하고, `multisig-assemble`이 결과를 브로드캐스트합니다.

이 명령들은 CLI 도움말에 있습니다. KEM 메시지에 대한 이 순서는 테스트넷에서 <strong>실행되지 않았습니다</strong>([테스트한 내용](#tested) 참조).

신뢰 모델: 체인은 임계값 서명자가 어떤 키를 게시했는지를 기록합니다. 복호화를 나눌 수는 없습니다. ML-KEM에는 비밀 키가 하나뿐이며, 그것을 가진 사람이 멀티시그에 암호화된 모든 것을 읽습니다. 그 비밀을 어떻게 보관할지(한 명의 수탁자, 분할 조각, 또는 임계값 서비스)는 구성원이 결정합니다. 발신자는 멀티시그에 암호화한 데이터를 그 비밀을 가진 누구든 읽을 수 있다고 간주해야 합니다. 보관 방식이 바뀌면 임계값 서명자가 새 키를 게시합니다. 이전 키로 암호화된 데이터는 그 키의 보유자가 계속 읽을 수 있습니다.

## 가스와 수수료 {#gas}

두 메시지 모두 일반 트랜잭션입니다. CLI 기본 가스 한도는 200,000이며 수수료는 일반 가스 가격 규칙을 따릅니다([체인 파라미터](/appendix/chain-parameters) 참조). 2026년 12월 21일 테스트넷에서 하이브리드 서명으로 사용된 가스: 등록 247,040, 교체 253,670, 제거 168,208(서명 검증 포함). 내 계정의 가스를 추정하려면 `--gas auto` 또는 `--dry-run`을 사용하세요.

## 오류 {#errors}

코드스페이스 `pqc`. KEM 메시지가 반환할 수 있는 코드이며, 모듈의 오류 등록 정보에서 가져왔습니다. 코드 252와 253은 테스트넷에서 시뮬레이션 시 거부로 확인되었고([테스트한 내용](#tested) 참조), 나머지는 발생시키지 않았습니다.

| 코드 | 메시지 | 발생 시점 |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | `pqc-kem-registry` 기능이 꺼져 있습니다. |
| 251 | invalid KEM public key | 크기가 잘못되었거나, 비어 있거나, 약한 키입니다. |
| 252 | no KEM key published for this account | 게시된 것이 없는데 `MsgRemoveKEMKey`를 보냈습니다. |
| 253 | this KEM key is already published for this account | 같은 키를 다시 게시했습니다. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | 발신자에게 서명 키가 없습니다(또는 `pqc-multisig-kem-key` 이전의 멀티시그입니다). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | 멀티시그의 KEM 메시지에 두 계층 모두에서 k명이 서명하지 않았습니다. |

authz 권한 부여 안에서도 메시지는 거부됩니다. 계정 자신만 자기 키를 관리합니다.

## TypeScript에서 {#sdk}

`@qorechain/sdk` 0.16.1 사용 시(계정의 키가 이미 등록되어 있어야 하며, 예를 들어 `ensurePqcRegistered`로 등록):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey`의 기본값은 ML-KEM-1024이며 전송하기 전에 키를 검사합니다. 다른 SDK 언어에도 같은 메시지와 읽기 도우미가 있습니다(Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). 멀티시그의 경우 `sender`를 멀티시그 계정으로 설정한 같은 메시지를 사용하고, 다중 서명자 하이브리드 경로로 서명하세요.

## dApp용: 키를 찾아 암호화하기 {#dapps}

1. REST 경로 또는 `qor_getKEMKey`로 수신자의 키를 읽습니다. `found`가 false이면 수신자가 키를 게시하지 않은 것입니다.
2. `public_key`(REST에서는 base64, JSON-RPC에서는 `0x` 16진수)를 바이트로 디코딩합니다. 길이가 1,568인지 확인하세요.
3. 그 키로 캡슐화한 다음, 32바이트 공유 비밀을 대칭 암호의 키로 사용합니다. 암호문(1,568바이트)을 메시지와 함께 보냅니다.
4. 수신자는 비밀 키로 역캡슐화하여 같은 공유 비밀을 얻습니다.

2026년 12월 21일에 실행한 `@qorechain/pqc` 0.2.5 로컬 예시:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

공유 비밀은 메시지가 아니라 키입니다. 보내지 말고, 적절한 키 파생 함수로 암호 키를 파생하세요.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal`(확인 시점 npm 버전 0.2.1)이 이를 대신해 줍니다. ML-KEM-1024와 X25519 하이브리드 모드, 다중 수신자 봉투, 레지스트리 읽기 도우미(`@qorechain/qoreseal/network`)를 제공합니다. 2026년 12월 21일에 실행한 로컬 seal 및 open 왕복 예시:

```js
import { generateSealKeys, open, recipientOf, seal } from "@qorechain/qoreseal";

const keys = generateSealKeys();
const envelope = seal({
  chainId: "qorechain-diana",
  purpose: "chat",
  recipients: [recipientOf(keys)],
  plaintext: new TextEncoder().encode("hello"),
});
const out = open({ chainId: "qorechain-diana", purpose: "chat", envelope, keys });
// new TextDecoder().decode(out) === "hello"
```

기밀로 보호되는 것은 페이로드뿐입니다. 주소, 금액, 시점, 크기는 공개로 남습니다. 이 패키지는 1.0 이전에 구성 방식에 대한 외부 검토가 남아 있다고 밝히고 있습니다. 의존하기 전에 README를 읽으세요.

## QoreX 1.2.9: ML-KEM 키 창 {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9(iOS 및 Android 앱), 0.4.9(Chrome 및 Firefox 확장 프로그램), 1.8.6(Safari)은 계정의 ML-KEM-1024 키를 게시, 교체, 철회할 수 있습니다. ML-KEM 키 레지스트리는 v3.2.5부터 메인넷에서 활성화되어 있으며, 멀티시그 계정은 v3.3.0부터 KEM 키를 가질 수 있습니다. [QoreX 1.2.9의 새로운 기능](/qorex/whats-new-129)도 참조하세요.

이 키는 공개 암호화 키입니다. 다른 사람은 이 키로 계정 소유자만 열 수 있는 데이터를 보냅니다. 아무것도 서명하지 않으며 자금을 옮길 수 없습니다.

### QoreX가 키를 만드는 방법 {#qorex-derivation}

QoreX는 복구 문구에서 키를 만들므로 비밀이 어디에도 저장되지 않으며 별도의 백업도 없습니다. 다음은 QoreX가 사용하는 규칙입니다:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr`는 계정의 주소 바이트입니다(텍스트가 아니라 `qor1` 주소를 bech32 디코딩한 바이트).
* BIP-39 시드는 복구 문구의 표준 시드입니다(문구는 정규 형식: NFKD, 공백 하나, 소문자). 패스프레이즈는 비어 있습니다.
* `generation`은 첫 키에서 0이고 교체할 때마다 1씩 올라갑니다. 온체인에는 저장되지 않습니다. 읽는 쪽이 세대 0부터 63까지 다시 계산해 게시된 키와 같은 것을 선택합니다.
* 수준은 ML-KEM-1024(알고리즘 ID `2`)이며 공개 키는 1,568바이트입니다.

<strong>테스트 벡터.</strong> 공개 BIP-39 테스트 문구(단어 `abandon` 23개 다음에 `art`, 빈 패스프레이즈)와 그 첫 네이티브 계정 `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza`(코인 타입 118, 경로 `m/44'/118'/0'/0/0`)로 얻는 결과:

| 세대 | `seed64`의 처음 16바이트 | 공개 키의 처음 16바이트 | 1,568바이트 공개 키의 SHA-256 |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

이 문구는 실제 계정에 절대 사용하지 마세요. 2026년 12월 21일에 `@noble/hashes`, `@scure/bip39`, `@noble/post-quantum`(`ml_kem1024.keygen(seed64)`)으로 재현했습니다:

```js
import { shake256 } from "@noble/hashes/sha3.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToSeedSync } from "@scure/bip39";
import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { bech32 } from "@scure/base";

const phrase = Array(23).fill("abandon").concat(["art"]).join(" ");
const addr = bech32.fromWords(bech32.decode("qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza").words);
const bip39Seed = mnemonicToSeedSync(phrase, "");

for (const generation of [0, 1]) {
  const gen = new Uint8Array(4);
  new DataView(gen.buffer).setUint32(0, generation, false); // big-endian
  const input = Buffer.concat([
    Buffer.from("qorechain-kem-v1"), Buffer.from([addr.length]), Buffer.from(addr), gen, Buffer.from(bip39Seed),
  ]);
  const seed64 = shake256(input, { dkLen: 64 });
  const { publicKey } = ml_kem1024.keygen(seed64);
  console.log(generation, Buffer.from(sha256(publicKey)).toString("hex"));
}
```

이것은 QoreX의 규칙입니다. 다른 도구는 현재 키를 다르게 파생할 수 있으므로, 다른 도구로 만든 키는 같은 키가 아닙니다. QoreX 밖에서 같은 키가 필요하면 QoreX의 복구 흐름(QoreX에서 같은 복구 문구를 복원)을 사용하거나 위 규칙을 정확히 따르세요.

### 게시, 교체, 철회 {#qorex-flow}

확장 프로그램에서는 홈 화면의 <strong>Encryption key (ML-KEM)</strong>를 엽니다. 앱에서는 <strong>Security</strong> 화면을 엽니다. 계정의 양자내성 키가 등록되어 있으면 키 섹션이 표시됩니다. 이 화면은 키를 설명하고 네트워크를 읽습니다.

1. <strong>게시.</strong> 키가 없으면 화면에 "No encryption key is published for this account."라고 표시됩니다. <strong>Publish key</strong>를 탭합니다. 버튼이 <strong>Tap again to confirm</strong>으로 바뀝니다. 두 번째 탭에서 서명하고 전송합니다. 앱은 Face ID 또는 지문도 요청합니다.

   ![게시된 키가 없는 확장 프로그램 화면](/img/qorex/qorex-kem-1-no-key.png)

   ![첫 번째 탭 후 같은 화면, Tap again to confirm 표시](/img/qorex/qorex-kem-2-confirm.png)

2. <strong>완료.</strong> 화면에 "Published. Network fee: X."라고 표시됩니다. 이어서 키가 게시되었다는 내용이 블록 높이와 함께 표시되고, <strong>Replace key</strong>와 <strong>Withdraw key</strong>가 제공됩니다. 테스트넷에서 측정한 게시 비용은 약 0.048 QOR입니다.

   ![게시 후 확장 프로그램 화면](/img/qorex/qorex-kem-3-published.png)

3. <strong>교체.</strong> 다음 키(다음 세대)를 게시합니다. 같은 두 번의 탭입니다.

4. <strong>철회.</strong> 레지스트리에서 키를 제거합니다. QoreX는 "Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase."라고 알립니다.

   ![철회 후 확장 프로그램 화면](/img/qorex/qorex-kem-4-withdrawn.png)

스크린샷은 테스트넷의 확장 프로그램에서 가져온 것입니다(주황색 배너는 테스트 토큰을 나타냅니다).

계정에 이 복구 문구로 만들지 않은 ML-KEM 키가 있으면 확장 프로그램은 "This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."라고 알립니다.

ML-KEM 키가 아직 게시된 상태에서 양자내성 서명 키를 교체하면 QoreX는 "Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."라고 알립니다.

### 오류 {#qorex-errors}

오류는 텍스트 아래에 표시되며 아무것도 전송되지 않습니다. 경우는 다음과 같습니다. 수수료용 QOR가 없음("This account has no QOR on this network yet, so it cannot pay the network fee."), 네트워크에 연결할 수 없음, 또는 네트워크가 메시지를 거부함(쉬운 말로 표시됩니다).

### QoreX 1.2.9의 한계 {#qorex-limits}

* 1.2.9에서 Ledger 및 멀티시그 계정에는 ML-KEM 화면이 없습니다.
* 철회해도 이전 키로 이미 보낸 데이터를 읽을 수 없게 되지는 않습니다. 복구 문구로 여전히 열 수 있습니다.

## 한계 {#limits}

* 계정당 키 하나. 새 등록은 이전 키를 교체합니다.
* 체인은 공개 키만 저장합니다. 잃어버린 비밀 키는 복구할 수 없습니다.
* 키를 철회해도 이미 그 키로 암호화된 데이터는 보호되지 않습니다.
* 키가 있다고 해서 소유자가 복호화할 수 있다는 증명은 아닙니다. 사용할 수 없는 키를 게시한 계정은 스스로 수신하지 못할 뿐입니다.
* 암호화는 페이로드만 보호합니다. 누가 누구와, 언제, 얼마나 많이 통신하는지는 온체인에 그대로 보입니다.

## 테스트한 내용 {#tested}

2026년 12월 21일, 테스트넷 `qorechain-diana`에서 자금이 있는 테스트 계정으로:

* `gen-kem-key`로 키 쌍 생성(공개 키 1,568바이트, 같은 이름으로 두 번째 실행하면 덮어쓰기를 거부). `--generate-only`로 만든 서명되지 않은 `register-kem-key` 및 `remove-kem-key` 트랜잭션.
* TypeScript SDK(하이브리드)로 서명: 높이 12,210,268에서 등록(tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), 쿼리가 키를 반환, 높이 12,210,270에서 두 번째 키로 교체(tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), 쿼리가 두 번째 키를 반환, 높이 12,210,273에서 제거(tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* 같은 키를 다시 게시하는 것과 게시된 것이 없는데 제거하는 것은 코드 253과 252의 메시지로 거부되었습니다.
* REST, CLI, `qor_getKEMKey` 읽기, 두 네트워크의 프로토콜 기능 읽기, 로컬 `@qorechain/pqc` 및 `@qorechain/qoreseal` 예시.

테스트하지 않음: 이 메시지들에 대한 CLI `cosign` 브로드캐스트 경로, 멀티시그 흐름, 오류 코드 250, 251, 254, 360.
