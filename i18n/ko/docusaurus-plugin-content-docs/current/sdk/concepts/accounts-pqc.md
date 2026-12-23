---
slug: /sdk/concepts/accounts-pqc
title: 계정 및 PQC 서명
sidebar_label: 계정 및 PQC
sidebar_position: 2
---

# 계정 및 PQC 서명

QoreChain 계정은 하나의 BIP-39 니모닉에서 파생됩니다. 두 가지 계정 모델이 있으며,
둘 다 완전히 지원됩니다:

- **레인별 HD 파생 (레거시/기본값)** — 동일한 니모닉이 독립적인 파생 경로를 통해
  네이티브(코인 타입 118), EVM(코인 타입 60), SVM(코인 타입 501) 계정을 생성합니다.
  세 개의 키, 세 개의 주소입니다.
- **통합 eth-네이티브 계정** (SDK 0.6.0, 체인 v3.1.83) — 하나의
  `eth_secp256k1` 키가 세 가지 주소 인코딩 모두로 표현되는 하나의 20바이트
  아이덴티티이며, 잔액은 하나로 공유됩니다. [통합 계정](#unified-accounts)을
  참고하세요.

## HD 파생 (레거시/기본값, 코인 타입 118)

```ts
import {
  generateMnemonic,
  validateMnemonic,
  deriveNativeAccount,
  deriveEvmAccount,
  deriveSvmAccount,
} from "@qorechain/sdk";

const mnemonic = generateMnemonic(); // 12 words; pass 256 for 24 words

const native = await deriveNativeAccount(mnemonic);
console.log(native.address); // "qor1..."  (secp256k1, bech32)

const evm = await deriveEvmAccount(mnemonic);
console.log(evm.address); // "0x..."   (EIP-55 checksummed)

const svm = await deriveSvmAccount(mnemonic);
console.log(svm.address); // base58 ed25519 public key
```

니모닉은 키가 파생되기 전에 (단어와 체크섬 **모두**) 검증되므로, 오타가 있으면
잘못된 계정을 조용히 생성하는 대신 오류가 발생합니다. `validateMnemonic(mnemonic)`으로
명시적으로 검증할 수도 있습니다.

### 파생 방식

| 유형 | 곡선 | 경로 | 주소 |
| --- | --- | --- | --- |
| native | secp256k1 | `m/44'/118'/0'/0/{i}` | `ripemd160(sha256(pubkey))`의 bech32 `qor` |
| evm | secp256k1 | `m/44'/60'/0'/0/{i}` | `0x` + `keccak256(pubkey)[-20:]`, EIP-55 |
| svm | ed25519 | `m/44'/501'/{i}'/0'` | 32바이트 공개키의 base58 |

계정 인덱스를 전달하여 추가 계정을 파생할 수 있습니다. TypeScript에서는:

```ts
const second = await deriveNativeAccount(mnemonic, { accountIndex: 1 });
```

Python/Go/Rust에서는 인덱스가 위치 인자입니다
(`derive_native_account(mnemonic, 1)` / `DeriveNativeAccount(mnemonic, 1)` /
`derive_native_account(&mnemonic, 1)`).

### Known-answer 참고 사항

파생 방식은 결정론적이며 네 개 SDK 전체에 걸쳐 known-answer 테스트로
검증되므로, 동일한 니모닉은 TypeScript, Python, Go, Rust에서 동일한 주소를
생성합니다. 따라서 한 언어에서 파생한 값을 다른 언어에서 검증할 수 있습니다.

> 이 레인별 파생(코인 타입 118의 `deriveNativeAccount`, 그리고
> `deriveEvmAccount` / `deriveSvmAccount`)은 **레거시/기본값** 모델이며
> 계속 지원되고 변경되지 않습니다. 아래의 통합 계정은 추가적인, 선택적
> 아이덴티티 모델입니다.

## 통합 계정 (eth-네이티브) {#unified-accounts}

SDK **0.6.0**(체인 v3.1.83) 이후, `deriveUnifiedAccount(mnemonic, index = 0)`은
이더리움 HD 경로 `m/44'/60'/0'/0/{index}`에서 하나의 `eth_secp256k1` 키를
파생하며, 이 키의 20바이트 주소(`keccak256(pubkey)[12:]`)는 동일한 아이덴티티를
세 가지 방식으로 나타냅니다:

| 레인 | 인코딩 |
| --- | --- |
| Native | `qor` 접두사가 붙은 bech32 (`qor1…`) |
| EVM | `0x` + EIP-55 대소문자 혼합 체크섬 헥스 |
| SVM | 12개의 0바이트로 오른쪽 패딩된 20바이트의 base58 (32바이트) |

세 레인 중 **어느 것**에 예치하든 **하나**의 잔액으로 합쳐지며, 이 키는
Native 레인과 EVM 레인에서 서명자가 됩니다(EVM 레인에서는
[승인 창](/sdk/guides/evm#evm-window) 안에서만 가능합니다). SVM 레인은 메인넷에서
닫혀 있으므로 그곳에서 SVM은 읽기 전용입니다. 테스트넷에서는 열려 있으며, Solana(ed25519)
키는 [SVM 윈도우](/developer-guide/svm-testnet-v329#window) 안에서만 계정을 대신해 동작합니다:

```ts
import {
  deriveUnifiedAccount,
  qoreAddresses,
  addressesFrom20,
} from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);

account.cosmos;       // "qor1…"   bech32, Native lane
account.evm;          // "0x…"     EIP-55 hex, EVM lane
account.svm;          // "<base58>" 32-byte SVM address (addr20 + 12 zero bytes)
account.addressBytes; // the raw 20 bytes shared by all three
account.publicKey;    // "0x…" hex string of the 33-byte compressed secp256k1 key
account.privateKey;   // "0x…" hex string (a secret: never log or commit it)
account.pqc;          // { publicKey, secretKey } — ML-DSA-87, derived below

// Decode any ONE encoding into all three:
const all = qoreAddresses({ evm: account.evm });
all.cosmos; // qor1…
all.svm;    // base58

// or straight from the raw 20 bytes:
const same = addressesFrom20(account.addressBytes);
```

`unifiedAccountFromSeed(seed32, { recoveryCode })`는 32바이트 원시 secp256k1
개인키로부터 동일한 작업을 수행합니다. SDK 0.13.0부터 시드 경로에는 `QRC1` 복구 코드
(`generatePqcRecoveryCode()`로 한 번 만들어 시드와 따로 보관) 또는 독립적인 32바이트
PQC 비밀 중 정확히 하나가 필요합니다. ML-DSA-87 키는 이 두 번째 입력에서 파생되며,
코드가 다르면 키도 다릅니다. 옵션이 없거나 둘 이상이면 호출은 오류를 발생시킵니다.
PQC 키를 0.12 이하로 등록한 계정은 `{ legacySeedDerivation: true }`로 그 키를 불러와
(Python `legacy_seed_derivation=True`, Go `LegacySeedDerivation`, Rust
`SeedPqcOptions::legacy_seed_derivation()`, Java `SeedPqcOptions.legacy()`)
`MsgRotatePQCKey`로 로테이션할 수 있습니다. 새 계정에는 이 옵션을 사용하지 마세요.
니모닉에서 파생한 계정은 달라지지 않습니다.
[0.13.0의 변경 사항](/sdk/install#whats-new-0130)을 참고하세요.

### PQC 시드 파생

계정의 ML-DSA-87 키쌍은 결정론적으로 파생되며 **주소에 결속**됩니다:

```text
pqcSeed = shake256("qorechain:pqc:v1|" + cosmosAddress + "|" + mnemonic, 32)
```

따라서 `{ address, mnemonic }`으로부터 복구할 수 있으며 QoreChain의 모든
언어 SDK에서 동일합니다. (0.13.0 이전의 `unifiedAccountFromSeed`의 경우, 니모닉 자리는
`"seed:" + hex(seed32)`였습니다. 0.13.0부터 시드 경로는 대신 복구 코드나 PQC 비밀에서 키를 파생합니다. 위를 참고하세요.) SDK 0.8.3부터
`derivePqcCanonical(account, mnemonic)`은 먼저 `account`를 소문자 `qor1…`
형태(`canonicalAccount`)로 정규화하므로, 대문자 bech32나 같은 계정의 `0x`
형태도 동일한 키를 생성합니다.
모든 언어에 같은 함수가 있으며(Python `derive_pqc_canonical`, Go
`authenticator.DerivePQCCanonical`, Rust `try_derive_pqc_canonical`, Java
`Authenticator.derivePqcCanonical`; [하이브리드 서명 가이드의
표](/sdk/guides/quantum-safe#canonical-derivation) 참고), 같은
`{ address, mnemonic }`은 모든 언어에서 같은 키를 생성합니다(2026년 10월에
TypeScript, Python, Go, Rust에 대해 확인).

이것은 문구 규칙의 0세대로, 새 계정이 등록하는 키입니다. 키를 로테이션했거나
경로 규칙을 사용하는 지갑으로 만든 계정은 등록된 키가 다릅니다.
[두 가지 파생 규칙](#pqc-derivation-rules)을 참조하세요.

## 두 가지 ML-DSA 키 파생 규칙 {#pqc-derivation-rules}

SDK **0.17.0**부터 복구 문구에서 계정의 ML-DSA-87 키를 파생하는 공식 규칙은 두
가지입니다. Java는 2027년 1월 1일 이후 Java 0.17.0에서 제공됩니다. SDK **0.17.1**은 규칙이 적용되는 방식을 수정하며([0.17.1의 변경 사항](/sdk/install#whats-new-0171) 참조), 이 절은 0.17.1을 설명합니다. Java는 이 수정 사항을 Java 0.17.1에서 받습니다. 두 규칙 모두
`address`는 계정의 소문자 `qor1` 주소이며(`0x` 주소는 `qor1` 형태로 읽습니다),
`n`은 10진수로 쓴 세대입니다.

**규칙 1, 문구 규칙**은 문구 단어를 보유한 지갑을 위한 것입니다. `phrase`는
표준 BIP-39 철자(소문자, 공백 하나)입니다.

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

0세대는 위의 표준 키(`derivePqcCanonical`)입니다. 1세대부터 32세대까지는
로테이션에 사용됩니다.

**규칙 2, 경로 규칙**은 BIP-32 노드는 받지만 문구는 전혀 받지 않는 지갑을 위한
것입니다.

```text
node = BIP-32 secp256k1 node m/44'/118'/0'/20561'/i'   (i = account index, BIP-39 seed with an empty passphrase)
seed = SHAKE-256("qorechain:pqc:path:v1|" + address + "|" + n + "|" || private key of the node, 32)
n    = 0..32
```

`||`는 텍스트 바이트 뒤에 노드 개인 키의 32바이트가 이어진다는 뜻입니다.

규칙 2는 고전 키 `m/44'/118'/0'/0/i`의 주소(Cosmos 형식 또는 eth 스타일 형식)에
대해서만 정의됩니다. 리졸버는 eth 네이티브 `m/44'/60'/0'/0/i` 주소 같은 다른
주소에는 이 규칙을 시도하지 않습니다. `derivePqcPathRule`과 이에 해당하는 함수들은
여전히 전달한 어떤 주소에 대해서도 키를 파생합니다.

### 계정이 사용하는 키 찾기 {#pqc-key-resolver}

기존 계정이 0세대라고 가정하지 마세요. `resolvePqcKey`는
`GET /qorechain/pqc/v1/account/{address}`에서 등록된 키를 읽고, 그 키와 일치하는
규칙, 세대, 키페어를 반환합니다.

```ts
import { resolvePqcKey } from "@qorechain/sdk";

const { rule, generation, keypair } = await resolvePqcKey(address, phrase, {
  accountIndex: 0, // the index the address was derived at (default 0)
  rest: "https://api.qore.host",
});
```

후보는 총 100개이며 다음 순서로 시도합니다:

1. 규칙 1, 0세대;
2. 규칙 1, 1~32세대;
3. 규칙 2, 0~32세대. 주소가 지정한 `accountIndex`의 `m/44'/118'/0'/0/i`
   주소(Cosmos 또는 eth 스타일 형식)인 경우에만;
4. 레거시 키, 저장된 그대로의 문구에 대한 `SHAKE-256`;
5. 원문 철자 키, 0~32세대: 입력한 그대로의 문구에 대한 규칙 1의 공식이며, 그
   철자가 이미 표준 형식이 아닌 경우에만 해당합니다.

원문 철자 키의 경우, 아래의 `phrase`는 저장된 그대로의 텍스트입니다:

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

마지막 두 종류는 인식만 할 뿐 새로 생성하지 않으며, 유효한 BIP-39 문구가
필요합니다. 등록된 공개 키를 이미 가지고 있다면
`resolvePqcKeyOffline(address, phrase, registeredPublicKey)`가 네트워크 없이 같은
검색을 수행합니다.

리졸버는 전달한 `accountIndex`(기본값 0)만 사용합니다. 다른 인덱스는 검색하지
않으므로, 주소를 파생할 때 사용한 인덱스를 전달하세요. 인덱스를 모르는 지갑은
직접 일정 범위의 인덱스(예: 0~99)를 시도할 수 있습니다.

일치하는 것이 없으면 호출은 not-found 오류를 발생시킵니다. **서명하지 마세요.**

| 종류 | 발생 조건 |
| --- | --- |
| `pqc_key_not_found`, 사유 `not-registered` | 계정에 키가 없습니다. |
| `pqc_key_not_found`, 사유 `no-match` | 키는 등록되어 있지만 일치하는 후보가 없습니다. |
| `pqc_account_index_mismatch`, 사유 `no-match` | 일치하는 후보가 없고, 주소가 지정한 `accountIndex`의 `m/44'/118'/0'/0/i` 주소(Cosmos 또는 eth 스타일 형식)도 eth 네이티브 `m/44'/60'/0'/0/i` 주소도 아닙니다. 대개 인덱스가 틀렸거나 문구가 다른 계정의 것입니다. |

세 번째 종류는 not-found 오류의 하위 타입이므로, 해당 타입을 잡는 코드는 이 오류도
그대로 잡습니다. 종류 문자열을 `pqc_key_not_found`와 비교하는 코드는
`pqc_account_index_mismatch`도 받아들여야 합니다. 이 검사에는 추가 네트워크 호출이
필요하지 않습니다. 네트워크 또는 HTTP 실패는 별도의 오류로 보고되며,
`not-registered`로 보고되는 일은 없습니다.

선택 옵션 `cache`는 주소마다 일치한 규칙과 세대를 기억합니다. 키 자료는 절대
보관하지 않습니다. TypeScript에서는 `Map`을 그대로 쓸 수 있습니다. 체인의 키가
바뀌었으면 해당 항목을 제거하고 전체 검색을 다시 실행합니다.

### 다음 세대로 로테이션 {#pqc-next-rotation}

`nextPqcKeyRotation`은 다음 규칙과 세대를 알려 주고, `derivePqcNextRotation`은 그
키페어까지 파생합니다. 로테이션은 현재 키의 규칙 안에서 이루어집니다. 원문 철자 키가 `n`세대이면 규칙 1의
`n`세대로 이동하고, 레거시 키는 규칙 1의 0세대로 이동합니다.

```ts
import {
  resolvePqcKey, derivePqcNextRotation, rotationSignBytes, rotatePqcKeyMsg, pqcSign,
} from "@qorechain/sdk";

// address is the lower-case qor1 form.
const current = await resolvePqcKey(address, phrase, { rest });
const next = derivePqcNextRotation(address, phrase, current);

const bytes = new TextEncoder().encode(
  rotationSignBytes(chainId, 1, address, current.keypair.publicKey, next.keypair.publicKey),
);
const msg = rotatePqcKeyMsg({
  sender: address,
  oldPublicKey: current.keypair.publicKey,
  newPublicKey: next.keypair.publicKey,
  oldSignature: pqcSign(current.keypair.secretKey, bytes),
  newSignature: pqcSign(next.keypair.secretKey, bytes),
});
// Broadcast msg from the account, hybrid-signed with current.keypair.
```

32세대가 마지막입니다. 그 이후의 호출은 `pqc_generation_exhausted`를
발생시킵니다. 처음으로 되돌아가지 않으므로 자금을 새 계정으로 옮기세요. 로테이션은
위임된 권한도 철회합니다(v3.3.0).
[키가 일치하지 않는 경우](/developer-guide/key-registration#mismatch)를 참조하세요.

### 각 언어의 이름 {#pqc-rule-names}

| 언어 | 규칙 | 리졸버 | 다음 로테이션 |
| --- | --- | --- | --- |
| TypeScript | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |
| Python | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_async`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Go (package `authenticator`) | `DerivePQCPhraseRule`, `DerivePQCPathRule`, `DerivePQCPathRuleFromNodeKey`, `PQCPathRuleNodeKey`, `DerivePQCKeyByRule` | `ResolvePQCKey`, `ResolvePQCKeyOffline` | `NextPQCKeyRotation`, `DerivePQCNextRotation` |
| Rust | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Java(0.17.0부터, 클래스 `PqcRules`) | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |

### 같은 문구, 다른 지갑 {#pqc-wallet-accounts}

위의 규칙은 하나의 주소에 대한 포스트 양자 키를 정합니다. 주소 자체는 클래식 키에서
나옵니다. Cosmos 방식 계정은 모든 지갑에서 동일합니다. eth-native 계정은 다를 수
있습니다. SDK와 QoreX는 `m/44'/60'/0'/0/i`에서 파생하지만, 하드웨어 지갑 같은 일부
경로 기반 서명자는 eth 방식 주소와 함께 `m/44'/118'/0'/0/i`를 사용합니다. 그러면
같은 문구에서 다른 계정이 나오며, 이 계정은 QoreX나 SDK로 옮겨 쓸 수 없습니다.

### eth 키로 Native 레인에서 전송하기

통합 계정은 `eth_secp256k1` 스킴으로 Native 경로 트랜잭션에 서명합니다.
클래식 서명은 SignDoc 바이트의 (sha256이 아닌) **keccak256**에 대한
secp256k1 서명이며, `SignerInfo`의 공개키는 타입 URL
`/cosmos.evm.crypto.v1.ethsecp256k1.PubKey`를 사용합니다. 하이브리드 경로
(`signHybridEth`, 또는 기본 `signMode: "hybrid"`의 `EthNativeSigner`)는
추가로 ML-DSA-87 `PQCHybridSignature` 확장을 첨부하며, 이는 라이브
네트워크에서 필수입니다.

첫 하이브리드 전송 전에 두 가지가 필요합니다. 첫째, 계정의 ML-DSA-87
키가 (한 번) **등록**되어 있어야 합니다. 등록은 클래식 서명으로 보내는,
하이브리드가 면제되는 유일한 트랜잭션입니다. `signMode: "classical"`로
서명하세요. 계정의 `publicKey`는 `0x` 헥스 문자열이므로 `ecdsaPubkey`에
넘기려면 바이트로 디코딩하세요. 둘째, 네트워크가 어떤
[서명 바이트 형식](#sign-bytes-versions)을 검증하는지 서명자가 물어볼 수
있도록 `rest`를 서명자에 전달하세요(`qorechain-vladi`와 `qorechain-diana`에서는
추측하는 대신 예외를 발생시킵니다). SDK 0.8.1 이상(소유 증명 헬퍼는
0.9.0)과 `npm i @cosmjs/stargate`가 필요합니다:

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  createClient,
  deriveUnifiedAccount,
  EthNativeSigner,
  buildRegisterPqcKeyMsg,
  signProofOfPossession,
  toBase,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";
const CHAIN_ID = "qorechain-vladi";

const client = createClient({ network: "mainnet", endpoints: { rest: REST, rpc: RPC } });
const transport = await StargateClient.connect(RPC);
const account = await deriveUnifiedAccount(mnemonic);

// The REST account record carries the number and sequence (the account must
// exist, that is, have received funds).
async function authInfo() {
  const { account: base } = await client.rest.get<{
    account: { account_number: string; sequence: string };
  }>(`/cosmos/auth/v1beta1/accounts/${account.cosmos}`);
  return { accountNumber: BigInt(base.account_number), sequence: BigInt(base.sequence) };
}

// 1) Register the ML-DSA-87 key once (classical-signed, exempt from the hybrid rule).
const classical = new EthNativeSigner(account, { signMode: "classical" });
await classical.signAndBroadcast(transport, {
  chainId: CHAIN_ID,
  ...(await authInfo()),
  messages: [
    buildRegisterPqcKeyMsg(account.cosmos, {
      pqcKeypair: account.pqc,
      ecdsaPubkey: Uint8Array.from(Buffer.from(account.publicKey.slice(2), "hex")),
      // Since v3.2.3 (SDK 0.9.0+) the new key signs a proof that its owner holds the
      // secret. Required for every new registration on both networks from v3.3.0
      // (optional before). Leave it out on a network that has not applied v3.2.3, because an older
      // node refuses the whole transaction when the field is set.
      proofOfPossession: signProofOfPossession({
        chainId: CHAIN_ID,
        account: account.cosmos,
        keypair: account.pqc,
      }),
    }),
  ],
  fee: { amount: [{ denom: "uqor", amount: "60000" }], gas: "600000" }, // the 2,592-byte key needs about 600k gas
});

// 2) Send with the hybrid signature (the default signMode).
const signer = new EthNativeSigner(account, { rest: REST });
const res = await signer.bankSend(
  transport,
  "qor1recipient…",
  [{ denom: "uqor", amount: toBase("1.5") }],
  {
    chainId: CHAIN_ID,
    ...(await authInfo()),
    fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" }, // 0.1 uqor per gas is the floor
  },
);
console.log(res.transactionHash);
```

더 낮은 수준의 제어가 필요하면, `signHybridEth(params)` / `signClassicalEth(params)`가
조립된 `TxRaw` 바이트와 서명 아티팩트를 반환하며, `accountAuthInfo(baseAccount)`는
온체인 공개키가 `eth_secp256k1` 타입 URL을 사용하는 프로토버프 `BaseAccount`로부터
`account_number` / `sequence`를 읽습니다(REST JSON 계정은 위의 `authInfo`처럼
먼저 필드를 매핑해야 합니다).

:::caution 하이브리드 트랜잭션을 위해 SDK 0.6.1 이상으로 업그레이드하세요
SDK **0.6.1**은 합의에 중요한 인코딩 버그를 수정했습니다:
`/qorechain.pqc.v1.PQCHybridSignature` 트랜잭션 본문 확장이 `Any.value`에
JSON으로 직렬화되어 있었고, 체인이 **CheckTx 단계에서 이러한 트랜잭션을
거부**했습니다(트랜잭션 파싱 오류). 이제 다섯 개 언어 모두에서
프로토버프로 인코딩됩니다(확장 값은 `0x08`로 시작). eth-네이티브 레인을
포함하여 SDK 0.6.0 이하로 빌드된 모든 하이브리드 트랜잭션은 온체인에서
거부됩니다. 0.6.1 이상으로 업그레이드하세요.
:::

### Phantom 및 기타 외부 지갑 {#phantom}

:::danger SDK 0.8.0에서 제거됨
SDK 0.6.0부터 0.7.0까지는 `connectPhantomUnified()`와 `unifiedAccountFromPhantomSignature()`(0.8.0에서 제거, Python과 Rust는 `unified_account_from_phantom_signature`, Go는 `unified.UnifiedAccountFromPhantomSignature`, Java는 `UnifiedAccounts.unifiedAccountFromPhantomSignature`)를 제공했으며, 이 함수들은 고정 메시지 `QoreChain unified account derivation v1`와 지갑의 base58 공개키에 대한 Phantom 서명으로부터 계정의 지출 키를 파생했습니다.
ed25519 서명은 결정론적이고 어떤 웹사이트든 지갑에 같은 메시지 서명을 요청할 수 있으므로, 그 서명을 한 번이라도 얻은 사람은 계정의 secp256k1 키와 ML-DSA 키를 재구성할 수 있습니다. 두 함수는 이제 오류를 발생시킵니다.

이 방식으로 계정을 만들었다면 지금 바로 유출된 것으로 간주하세요. 새 니모닉으로 계정을 만들어 자금을 옮긴 뒤, Phantom을 새 계정에 인증자로 연결하세요(아래 참고). 기존 계정은 복구할 수 없습니다. 주소가 노출된 키에 묶여 있고, PQC 키 로테이션은 포스트 퀀텀 부분만 교체하기 때문입니다. SDK 0.8.2 이상을 사용하세요.
:::

Phantom(또는 MetaMask) 키로 계정에서 지출하게 하려면 **인증자 레인**을 사용하세요. 지갑 키를 `MsgRegisterAuthenticator`로 등록한 다음, 권한과 `SpendingRule` 범위 안에서 `MsgExecuteCosmos` / `MsgExecuteEVM`으로 정식 PQC 계정에서 지출합니다. 계정은 니모닉에서 파생한 자체 키를 유지하며, 지갑 키는 언제든 취소할 수 있습니다. [인증자 & 위임 지출](/sdk/guides/authenticators)을 참고하세요. 참고로 이 레인을 제공하는 `abstractaccount` 모듈은 메인넷에서 꺼져 있으므로(`GET /qorechain/abstractaccount/v1/config`가 `enabled: false`를 표시하며, 테스트넷에서는 켜져 있습니다) 메인넷에서는 아직 지갑 키를 연결할 수 없습니다. 그때까지는 새 니모닉 계정을 직접 사용하세요.

## 양자내성암호(PQC)

QoreChain은 **ML-DSA-87**(Dilithium-5, FIPS 204) 서명을 지원합니다. SDK는
프리미티브를 직접 노출합니다.

```ts
import {
  generatePqcKeypair,
  pqcSign,
  pqcVerify,
  ML_DSA_87_PUBLIC_KEY_LENGTH,
  ML_DSA_87_SIGNATURE_LENGTH,
} from "@qorechain/sdk";

const keypair = generatePqcKeypair();
const message = new TextEncoder().encode("hello");

const signature = pqcSign(keypair.secretKey, message);
const ok = pqcVerify(keypair.publicKey, message, signature);
```

내보내진 길이 상수(`ML_DSA_87_PUBLIC_KEY_LENGTH`,
`ML_DSA_87_SECRET_KEY_LENGTH`, `ML_DSA_87_SIGNATURE_LENGTH`,
`ML_DSA_87_SEED_LENGTH`)를 사용하여 버퍼 크기를 검증할 수 있습니다.

> 내부적으로 PQC 프리미티브는
> [**qorechain-pqc**](/developer-guide/post-quantum-signing)에서 제공됩니다.
> 이는 감사받은 FIPS-204/203/202 구현을 여섯 개 언어(JavaScript/TypeScript,
> Rust, Go, C, Python, Java)에서 하나의 일관된 API로 감싸는 오픈소스,
> 표준 전용 라이브러리입니다. SDK 밖에서 원시 프리미티브나
> `hybridSignBytes` 프레이밍이 필요할 때는 이를 직접 사용하세요.

### 교체 가능한 서명자(Pluggable signers)

조합을 위해 SDK는 `Signer` 추상화와 `PqcSigner`, `HybridSigner` 구현,
그리고 `SignatureMode` 타입(`"classical" | "pqc" | "hybrid"`)을 제공합니다.
프리미티브를 직접 호출하는 대신 PQC 서명을 자신의 흐름에 연결하고 싶을 때
이를 사용하세요.

## 하이브리드 서명 {#hybrid-signing}

**하이브리드** 트랜잭션은 클래식 secp256k1 서명과 ML-DSA-87 서명을 모두
포함하므로, 클래식 검증 하에서도 유효하게 유지되면서 포스트 퀀텀 보호를
추가로 얻습니다. 포스트 퀀텀 부분은 트랜잭션의 `PQCHybridSignature` 확장으로
전달됩니다.

:::caution Native 경로에서는 하이브리드 서명이 필수입니다
체인 버전 **v3.2.0**(두 네트워크 모두 v3.3.0 실행 중) 이후, 네트워크
기본값은 `hybrid_signature_mode = required`이며
`allow_classical_fallback = false`입니다. `buildHybridTx` /
`signAndBroadcastHybrid`(`rest` 전달)를 통한 하이브리드 서명 —
또는 통합 eth-네이티브 계정의 경우 `signHybridEth` / `EthNativeSigner` — 는
Native 경로 트랜잭션에서 **필수**이며, 클래식 서명만 사용한 Native 트랜잭션은
온체인에서 거부됩니다. EVM 트랜잭션은 별도의 레인이지만, v3.2.0부터는
등록된 ML-DSA-87 키가 있고
[승인 창](/sdk/guides/evm#evm-window)이 열려 있는 계정에서만 허용됩니다.
:::

:::caution SDK 0.6.0 이하의 하이브리드 트랜잭션은 거부됩니다
0.6.1 릴리스는 `PQCHybridSignature` 확장의 인코딩을 수정했습니다(JSON →
프로토버프, 합의에 중요한 변경). SDK 0.6.0 이하로 빌드된 하이브리드
트랜잭션은 CheckTx에서 트랜잭션 파싱 오류로 실패합니다 — 0.6.1 이상으로
업그레이드하세요.
:::

코인 타입 118 계정을 위한 엔드투엔드 빌더는 `signAndBroadcastHybrid`
(브로드캐스트 없이 빌드만 하려면 `buildHybridTx`)입니다. 클래식 서명자,
계정의 ML-DSA-87 키쌍, 계정 번호와 시퀀스, 그리고 `rest`가 필요합니다.
TypeScript의 코인 타입 118 계정에서 가장 짧은 경로는 하이브리드
`TxClient`(SDK 0.9.0)입니다. 연결할 때 키쌍을 전달하면 모든 트랜잭션이
하이브리드로 서명되며, `fee: "auto"`는 하이브리드 트랜잭션 자체를
시뮬레이션합니다(등록만은 클래식으로 유지됩니다):

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  toBase,
} from "@qorechain/sdk";

const client = createClient({
  network: "mainnet",
  endpoints: { rest: "https://api.qore.host", rpc: "https://rpc.qore.host", evmRpc: "https://evm.qore.host" },
});
const account = await deriveNativeAccount(mnemonic);                  // coin type 118
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);     // the key registered on-chain

const tx = await client.connectTx(signer, { pqcKeypair });            // signs every transaction hybrid
await tx.bankSend("qor1recipient…", [{ denom: "uqor", amount: toBase("1.5") }]);
```

수수료, 계정 번호, 시퀀스를 직접 제어하려면 `signAndBroadcastHybrid`를
사용하세요(SDK 0.8.1 이상, `npm i @cosmjs/stargate`):

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  signAndBroadcastHybrid,
  qorechainRegistry,
  MSG_SEND_TYPE_URL,
  toBase,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";

const account = await deriveNativeAccount(mnemonic);                  // coin type 118
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);     // the key registered on-chain
const transport = await StargateClient.connect(RPC);
const info = await transport.getSequence(account.address);            // { accountNumber, sequence }

const result = await signAndBroadcastHybrid({
  registry: qorechainRegistry(),
  signer,
  pqcKeypair,
  messages: [
    {
      typeUrl: MSG_SEND_TYPE_URL,
      value: {
        fromAddress: account.address,
        toAddress: "qor1recipient…",
        amount: [{ denom: "uqor", amount: toBase("1.5") }],
      },
    },
  ],
  fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" }, // 0.1 uqor per gas is the floor
  chainId: "qorechain-vladi",
  accountNumber: info.accountNumber,
  sequence: info.sequence,
  rest: REST,        // lets the SDK pick the v1/v2 PQC sign-bytes form
  transport,
});
```

### 온체인 전제 조건

하이브리드 트랜잭션이 PQC 검증을 통과하려면, 서명자의 PQC 공개키가
`MsgRegisterPQCKeyV2`(클래식 서명, 하이브리드 면제)로 **등록**되어 있어야
합니다. SDK의 `ensurePqcRegistered` / `buildRegisterPqcKeyMsg`,
`qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`
(`<name>`은 `gen-key` 또는 `recover-key`로 만든 로컬 키이며, 이 명령은 v3.2.3부터
동작합니다), 또는 QoreChain 지갑이 이를 수행합니다. 기존 `tx pqc register-key`
명령은 레거시이고 소유 증명을 담을 수 없으므로, v3.3.0부터 두 네트워크 모두 이를 거부합니다.
`includePqcPublicKey: true`는 확장에 키를 포함시킬 뿐이며 키를 등록하지
**않습니다**. 체인은 첫 사용 시 키를 자동으로 등록하지 않습니다. v3.2.3부터
체인은 약하거나 퇴화한 키, 재사용된 키를 거부하며 소유 증명을
받아들입니다. 소유 증명은 v3.3.0 이전에는 선택 사항이었고, v3.3.0부터 두 네트워크 모두에서
모든 신규 등록에 필수입니다(증명이 없으면 블록에 들어가기 전에 거부되어 수수료가 부과되지 않으며, 블록에 든 잘못된 증명은 `pqc` 코드 231이고 수수료가 부과됩니다.
[키 무결성 규칙](/architecture/post-quantum-security#key-integrity) 참고). SDK 0.9.0에서 `ensurePqcRegistered`는 네트워크가 v3.2.3을 적용한 뒤에는
증명을 자동으로 첨부하며, 직접 구성하는 등록을 위해
`signProofOfPossession` / `verifyProofOfPossession`이 내보내집니다. 0.8.x
빌더는 증명 없이 등록하며, 두 네트워크 모두 v3.3.0 이전에는 이를 허용했고 v3.3.0부터 거부합니다.

### 어떤 서명 바이트 형식인가? {#sign-bytes-versions}

하이브리드 트랜잭션의 ML-DSA-87 부분은 두 가지 바이트 형식 중 하나에 대해
서명되며, 네트워크는 어느 높이에서든 정확히 하나만 검증합니다:

```text
v1: BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
v2: "qorechain-pqc-hybrid-v2" ‖ BE64(len chainId) ‖ chainId ‖ BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
```

`B0`은 PQC 확장을 제외한 트랜잭션 본문이고 `A`는 `AuthInfo` 바이트입니다.
`qorechain-vladi`와 `qorechain-diana`는 둘 다 **v2**를 검증합니다. 전환은
메인넷에서는 업그레이드 이름 `v3.2.0`으로, 테스트넷에서는 `v3.1.98`(이후
`v3.2.0`)로 기록되었으므로, 클라이언트는 먼저
`GET /qorechain/pqc/v1/protocol_features`의 `pqc-sign-bytes-v2` 프로토콜 기능을
읽습니다. 이 경로를 읽을 수 없는 경우에만 **두** 이름 모두에 대해
`GET /cosmos/upgrade/v1beta1/applied_plan/{name}`을 조회하고 어느 한쪽의
높이가 0보다 크면 v2를 사용합니다(SDK 0.13.0 이상이 이렇게 동작합니다). SDK가 이를 대신 처리합니다. 모든
하이브리드 빌더는 `signBytesVersion`(기본값 `"auto"`, 또는 `"v1"` / `"v2"`)을
받으며, 이 두 체인에서 `"auto"`는 네트워크의 REST URL(`rest`)이 필요합니다.
추측하는 대신 예외를 발생시킵니다. 고수준 경로는 체인이 `pqc` 코드 21로
서명을 거부하면 다시 확인한 뒤 한 번 재시도합니다. 단위 테스트에서는 테스트가
라이브 노드에 의존하지 않도록 `signBytesVersion`을 명시적으로 전달하세요.
[코드 21 문제 해결](/developer-guide/post-quantum-signing#code-21)도
참고하세요.

### 하이브리드 트랜잭션 계약 (개요)

ML-DSA-87 서명이 먼저 하이브리드 서명 바이트(PQC 확장이 **없는** 본문)에
대해 계산되어 `PQCHybridSignature` 확장으로 첨부됩니다. 그다음 클래식
서명이 확장이 **포함된** 최종 본문의 표준 서명 바이트에 대해 만들어집니다.
저수준
헬퍼(`encodeHybridExtension`, `attachHybridExtension`,
`buildHybridSignatureExtension`, `HYBRID_SIG_TYPE_URL`)와 엔드투엔드
빌더(`buildHybridTx`, `signAndBroadcastHybrid`)는 고급 사용을 위해
내보내집니다.

> 하이브리드 트랜잭션 제출은 코스모스 트랜잭션에 대해 라이브 네트워크에서
> 필수 경로입니다. 로컬 서명/검증 프리미티브와 트랜잭션 빌딩 헬퍼는 현재
> 사용 가능합니다.

## PQC 키 회전

SDK 0.7.0 이후로 계정은 ML-DSA-87 키를 **동일한 알고리즘**의 새 키로
회전할 수 있습니다 — 레거시 `shake256(mnemonic)` 키를 주소에 결속된
`shake256("qorechain:pqc:v1|addr|mnemonic")` 키로 정규적으로
마이그레이션하는 것이며 — `rotatePqcKeyMsgFromMnemonic`를 통해
수행됩니다(두 키가 회전 바이트에 이중 서명합니다). 전체 예제는
Authenticators 가이드의
[키 회전](/sdk/guides/authenticators#key-rotation)을 참고하세요. 한 세대에서 다음 세대로 로테이션하려면
[다음 세대로 로테이션](#pqc-next-rotation)을 참고하세요.

## 알고리즘 식별자

SDK는 프로토콜 수준 작업을 위한 알고리즘 ID와 헬퍼를 내보냅니다:
`AlgorithmUnspecified`, `AlgorithmDilithium5`, `AlgorithmMLKEM1024`,
`algorithmName(id)`, `isSignatureAlgorithm(id)`.
