---
slug: /developer-guide/key-registration
title: 양자내성 키 등록 및 증명
sidebar_label: 키 등록 가이드
---

# 양자내성 키 등록 및 증명

Cosmos 레인 트랜잭션을 보내는 모든 계정에는 온체인에 등록된 양자내성(ML-DSA-87) 키가 하나 필요합니다. 이 페이지는 모든 시작 상황을 차례로 안내합니다. 새 계정, 이미 키가 있는 계정, 베스팅 또는 멀티시그 계정, 그리고 더 이상 일치하지 않는 키입니다. 서명 자체가 동작하는 방식은 [양자내성 서명](/developer-guide/post-quantum-signing)을 참조하세요.

:::note 네트워크별 동작
**소유 증명**(등록과 함께 보내는, 새 키의 서명)은 두 네트워크 모두에서 모든 신규 등록에 **필수**입니다. 테스트넷 `qorechain-diana`에서는 v3.3.0부터, 메인넷 `qorechain-vladi`에서는 v3.3.0부터(높이 4,881,500) 적용됩니다. 가스 비용은 약 46,000이며 같은 명령이 어디서나 동작합니다. 이전에 등록된 키는 기한 없이 계속 작동합니다.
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

QoreX와 SDK는 등록을 대신 처리합니다. SDK에서는 `ensurePqcRegistered`(Python에서는 `ensure_pqc_registered`, Go에서는 `EnsurePQCRegistered`)를 호출하세요. 키가 이미 등록되어 있으면 아무것도 하지 않고, 등록할 때는 증명을 첨부합니다. 실행 가능한 예제는 [SDK로 등록하기](#sdk)(SDK 0.16.1 이상)에 있습니다.

## SDK로 등록하기 {#sdk}

아래 예제는 0.16.1 SDK(npm의 `@qorechain/sdk`, PyPI의 `qorechain-sdk`, Go 모듈 `github.com/qorechain/qorechain-sdk/packages/go`)를 사용합니다. 모든 예제는 2026년 12월 21일에 테스트넷 `qorechain-diana`에서 실행했으며, 테스트용으로 만든 계정에 각각 1 QOR를 충전했습니다. 니모닉 문구는 환경 변수 `MNEMONIC`에서 읽습니다. 문구를 소스 코드에 적지 마세요.

헬퍼는 한 번의 호출로 네 가지를 합니다. 계정을 읽고, 계정에 키가 없을 때만 <strong>소유 증명을 포함한</strong> 등록을 보내고, 내 키가 이미 있으면 아무것도 하지 않으며, 다른 키가 있으면 아무것도 보내지 않고 거부합니다.

### 새 계정, 그리고 같은 호출 다시 실행 {#sdk-fresh}

새 계정에서는 등록이 첫 번째 트랜잭션입니다. 같은 프로그램을 한 번 더 실행하면 멱등적으로 동작합니다.

**TypeScript**(`npm install @qorechain/sdk@0.16.1`):

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  ensurePqcRegistered,
} from "@qorechain/sdk";

const mnemonic = process.env.MNEMONIC; // never hard-code a phrase
const client = createClient(); // testnet qorechain-diana, public endpoints
const rest = client.network.endpoints.rest;

const account = await deriveNativeAccount(mnemonic);
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const tx = await client.connectTx(signer, { pqcKeypair });

// Reads the account first. Registers (with the proof of possession) only if
// the account has no key; does nothing if your key is already there; throws
// PqcKeyMismatchError, sending nothing, if a different key is registered.
const r = await ensurePqcRegistered(tx, { pqcKeypair, rest });
console.log(account.address, r.alreadyRegistered ? "already registered" : `registered, tx ${r.txHash}`);
```

첫 번째 실행, 이어서 두 번째 실행(주소는 줄여서 표시):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

그 뒤 `GET /qorechain/pqc/v1/account/<address>`는 높이 12210371에서 `possession_proven: true`를 보여 주었습니다.

**Python**(`pip install qorechain-sdk==0.16.1`, import 이름 `qorsdk`). 같은 파일에서 불일치 경우도 보여 줍니다:

`common.py`:

```python
import json, os, httpx
from qorsdk import derive_native_account, derive_pqc_canonical, get_network

net = get_network("testnet")
REST = net.endpoints.rest
CHAIN_ID = net.chain_id
FEE = {"amount": [{"denom": "uqor", "amount": "60000"}], "gas": "600000"}

def load(mnemonic):
    native = derive_native_account(mnemonic, 0)
    acct = httpx.get(f"{REST}/cosmos/auth/v1beta1/accounts/{native.address}").json()["account"]
    return native, int(acct["account_number"]), int(acct.get("sequence", 0))
```

`register.py`:

```python
import os
from qorsdk import derive_pqc_canonical, ensure_pqc_registered, PqcKeyMismatchError, generate_pqc_keypair
from common import REST, CHAIN_ID, FEE, load

mnemonic = os.environ["MNEMONIC"]  # never hard-code a phrase
native, account_number, sequence = load(mnemonic)
pqc_keypair = derive_pqc_canonical(native.address, mnemonic)

def register(keypair):
    return ensure_pqc_registered(
        account=native, pqc_keypair=keypair, chain_id=CHAIN_ID,
        account_number=account_number, sequence=sequence, rest_url=REST, fee=FEE,
    )

# Fresh account: sends the registration (with its proof of possession).
# Account that already has this key: returns already_registered, sends nothing.
r = register(pqc_keypair)
print(native.address, "already registered" if r.get("already_registered") else f"registered, tx {r['tx_hash']}")

# A different key than the registered one: nothing is sent.
try:
    register(generate_pqc_keypair())
except PqcKeyMismatchError as e:
    print("PqcKeyMismatchError:", str(e)[:120])
```

```text
qor1h8rw…taf registered, tx 4F4BE38B…B8839
PqcKeyMismatchError: qor1h8rw…taf already has a different PQC key registered (registered e12813a040e77f01, this …
```

다시 실행하면 첫 줄이 `already registered`로 나옵니다.

**Go**(`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go`는 계정 번호와 시퀀스를 읽습니다:

```go
package common

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"

	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/networks"
)

var Net = networks.Networks["testnet"]
var REST = Net.Endpoints.REST
var ChainID = Net.ChainID

// AccountInfo reads the account number and the sequence from the node.
func AccountInfo(address string) (number, sequence uint64, err error) {
	resp, err := http.Get(REST + "/cosmos/auth/v1beta1/accounts/" + address)
	if err != nil {
		return 0, 0, err
	}
	defer resp.Body.Close()
	var out struct {
		Account struct {
			AccountNumber string `json:"account_number"`
			Sequence      string `json:"sequence"`
		} `json:"account"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return 0, 0, err
	}
	if out.Account.AccountNumber == "" {
		return 0, 0, fmt.Errorf("account %s not found", address)
	}
	number, _ = strconv.ParseUint(out.Account.AccountNumber, 10, 64)
	sequence, _ = strconv.ParseUint(out.Account.Sequence, 10, 64)
	return number, sequence, nil
}
```

`register/main.go`:

```go
package main

import (
	"errors"
	"fmt"
	"os"

	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/accounts"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/authenticator"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/pqc"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/pqcdx"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/tx"

	"krgo/common"
)

func main() {
	mnemonic := os.Getenv("MNEMONIC") // never hard-code a phrase
	acc, err := accounts.DeriveNativeAccount(mnemonic, 0)
	check(err)
	keypair, err := authenticator.DerivePQCCanonical(acc.Address, mnemonic)
	check(err)
	number, sequence, err := common.AccountInfo(acc.Address)
	check(err)

	helper := func(kp pqc.Keypair) *pqcdx.Client {
		return pqcdx.New(pqcdx.Signer{
			Account: acc, PQCKeypair: kp, ChainID: common.ChainID, RestURL: common.REST,
			AccountNumber: number, Sequence: sequence,
			Fee: tx.Fee{Amount: []tx.Coin{{Denom: "uqor", Amount: "60000"}}, Gas: "600000"},
		}, pqcdx.Options{})
	}

	// Fresh account: sends the registration (with its proof of possession).
	// Account that already has this key: AlreadyRegistered, nothing sent.
	res, err := helper(keypair).EnsurePQCRegistered(pqcdx.RegisterOptions{})
	check(err)
	if res.AlreadyRegistered {
		fmt.Println(acc.Address, "already registered")
	} else {
		fmt.Println(acc.Address, "registered, tx", res.TxHash)
	}

	// A different key than the registered one: nothing is sent.
	other, err := pqc.GeneratePQCKeypair()
	check(err)
	_, err = helper(other).EnsurePQCRegistered(pqcdx.RegisterOptions{})
	var mismatch *pqcdx.PQCKeyMismatchError
	if errors.As(err, &mismatch) {
		fmt.Println("PQCKeyMismatchError, kind", mismatch.Kind(), "- nothing was sent")
	} else {
		check(err)
	}
}

func check(err error) {
	if err != nil {
		fmt.Println("error:", err)
		os.Exit(1)
	}
}
```

```text
qor1g45p…z4cn registered, tx 82A06574…AABC78F
PQCKeyMismatchError, kind pqc_key_mismatch - nothing was sent
```

다시 실행하면 첫 줄이 `already registered`로 나옵니다.

### 체인의 키가 내 것이 아님 (불일치) {#sdk-mismatch}

계정에 이미 키가 있는데 다른 키를 제시하면, 헬퍼는 아무것도 보내기 전에 예외를 던집니다. TypeScript에서는 오류가 `PqcKeyMismatchError`입니다. 이 오류는 `address`, `registeredPublicKey`, `publicKey`를 담고 있으며, `kind`는 `pqc_key_mismatch`입니다. `./lib.mjs`를 import하는 TypeScript 예제(여기서는 로테이션과 코드 231 단계별 설명)는 이 헬퍼를 사용하며, 예제 옆에 `lib.mjs`로 저장해 두세요:

```ts
import { createClient, deriveNativeAccount, directSignerFromPrivateKey, derivePqcCanonical } from "@qorechain/sdk";

export const client = createClient();
export const rest = client.network.endpoints.rest;

// Connect a signing client for a mnemonic. `keypair` overrides the canonical PQC key.
export async function open(mnemonic, withPqc = true, keypair) {
  const account = await deriveNativeAccount(mnemonic);
  const pqcKeypair = keypair ?? derivePqcCanonical(account.address, mnemonic);
  const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
  const tx = await client.connectTx(signer, withPqc ? { pqcKeypair } : {});
  return { account, pqcKeypair, signer, tx };
}
```

```ts
import { generatePqcKeypair, ensurePqcRegistered, PqcKeyMismatchError } from "@qorechain/sdk";
import { open, rest } from "./lib.mjs";

// The account already has a key (registered above). Offer a different one.
const { tx } = await open(process.env.MNEMONIC);
const other = generatePqcKeypair(); // random: not the registered key
try {
  await ensurePqcRegistered(tx, { pqcKeypair: other, rest });
} catch (e) {
  if (e instanceof PqcKeyMismatchError) {
    console.log(e.kind, "| account", e.address, "| nothing was sent");
  } else throw e;
}
```

```text
pqc_key_mismatch | account qor1tt39…hfrf3qtg | nothing was sent
```

불일치는 로테이션하라는 신호이며, 다시 등록하라는 뜻이 아닙니다. 다음 절을 참조하세요.

### 표준 키로 로테이션 {#sdk-rotate}

대문자, 여분의 공백 또는 전각 문자가 섞인 문구를 입력한 계정은 <strong>입력한 그대로</strong>(raw 철자)의 문구에서 파생된 키를 받았습니다. 클래식 주소는 어떤 철자든 같고, 포스트 양자 키만 다릅니다. 오늘날의 도구는 표준 형태(소문자, 공백 하나)를 사용하므로 다른 키를 파생하고, 모든 하이브리드 트랜잭션이 실패합니다(`pqc` 코드 21). SDK는 어떤 파생 방식이 등록되어 있는지 알아내어 로테이션을 구성합니다. 로테이션이 반영될 때까지는 이전 키가 여전히 등록된 키이므로, 로테이션 트랜잭션은 <strong>이전</strong> 키로 서명합니다.

테스트를 위해 이 계정은 먼저 raw 철자 키를 등록했습니다(옛 도구가 그렇게 했을 방식). 그다음:

**TypeScript:**

```ts
import {
  deriveNativeAccount, derivePqcRawSpelling, detectPqcDerivation, canonicalMnemonic,
  rotatePqcKeyMsgFromRawSpelling, fetchPqcStatus, pqcStatusPublicKey, clearPqcStatusCache,
} from "@qorechain/sdk";
import { open, rest, client } from "./lib.mjs";

const typed = process.env.MNEMONIC; // exactly as it was typed: other case, extra spaces
const account = await deriveNativeAccount(canonicalMnemonic(typed)); // the address is the same for both spellings

// The key the account registered back then: derived from the phrase as typed.
const oldKey = derivePqcRawSpelling(account.address, typed);

// 1. Which derivation is registered?
const readKind = async () => {
  clearPqcStatusCache(); // do not read a cached answer after a rotation
  const status = await fetchPqcStatus({ rest, address: account.address });
  return detectPqcDerivation(pqcStatusPublicKey(status), account.address, typed);
};
console.log("registered key is:", await readKind());

// 2. Rotate to the canonical key. The OLD key signs the transaction (hybrid).
const old = await open(canonicalMnemonic(typed), true, oldKey);
const { msg } = rotatePqcKeyMsgFromRawSpelling({
  account: account.address, mnemonic: typed, chainId: client.network.chainId,
});
const res = await old.tx.signAndBroadcast([msg], "auto");
console.log("rotated, tx", res.transactionHash, "height", res.height);
console.log("registered key is now:", await readKind());
```

```text
registered key is: raw-spelling
rotated, tx 8603974778A14BEB4F9E201B9282B809719FEA9A2562E2EB3B0F444D1A1262BE height 12210514
registered key is now: canonical
```

**Python:**

```python
import time
import os
from qorsdk import (
    canonical_mnemonic, derive_pqc_raw_spelling, detect_pqc_derivation,
    rotate_pqc_key_msg_from_raw_spelling, build_hybrid_tx, hybrid_sign_and_broadcast,
    fetch_pqc_status, clear_pqc_status_cache,
)
from qorsdk.pqc_dx import pqc_status_public_key
from common import REST, CHAIN_ID, FEE, load

typed = os.environ["MNEMONIC"]  # exactly as it was typed: other case, extra spaces
native, account_number, sequence = load(canonical_mnemonic(typed))  # same address for both spellings

def kind():
    clear_pqc_status_cache()
    key = pqc_status_public_key(fetch_pqc_status(REST, native.address))
    return detect_pqc_derivation(key, native.address, typed)

print("registered key is:", kind())

# Rotate to the canonical key. The OLD (raw-spelling) key signs the transaction.
old_key = derive_pqc_raw_spelling(native.address, typed)
rotation = rotate_pqc_key_msg_from_raw_spelling(native.address, typed, CHAIN_ID)
resp = hybrid_sign_and_broadcast(
    lambda version: build_hybrid_tx(
        account=native, pqc_keypair=old_key, messages=[rotation.msg], fee=FEE,
        chain_id=CHAIN_ID, account_number=account_number, sequence=sequence,
        sign_bytes_version=version,
    ),
    chain_id=CHAIN_ID, rest_url=REST,
)
print("broadcast:", resp)

# Wait until the block is in, then read the key again.
for _ in range(15):
    time.sleep(2)
    if kind() == "canonical":
        break
print("registered key is now:", kind())
```

```text
registered key is: raw-spelling
broadcast: {'tx_response': {'height': '0', 'txhash': '3673BDA3…EDF1E9F', 'codespace': '', 'code': 0, …
registered key is now: canonical
```

**Go:**

```go
package main

import (
	"fmt"
	"os"
	"time"

	sdk "github.com/cosmos/cosmos-sdk/types"

	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/accounts"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/authenticator"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/pqcdx"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/tx"

	"krgo/common"
)

func main() {
	typed := os.Getenv("MNEMONIC") // exactly as it was typed: other case, extra spaces
	canonical, err := accounts.CanonicalMnemonic(typed)
	check(err)
	acc, err := accounts.DeriveNativeAccount(canonical, 0) // same address for both spellings
	check(err)

	kind := func() authenticator.DetectedDerivation {
		pqcdx.ClearPQCStatusCache()
		status, err := pqcdx.FetchPQCStatus(common.REST, acc.Address)
		check(err)
		k, err := authenticator.DetectPQCDerivation(pqcdx.PQCStatusPublicKey(status), acc.Address, typed)
		check(err)
		return k
	}
	fmt.Println("registered key is:", kind())

	// Rotate to the canonical key. The OLD (raw-spelling) key signs the transaction.
	rot, err := authenticator.RotateRawSpellingToCanonical(acc.Address, typed, common.ChainID, 1)
	check(err)
	number, sequence, err := common.AccountInfo(acc.Address)
	check(err)
	out, err := tx.BroadcastHybridAndWait(tx.BroadcastHybridParams{
		Build: tx.BuildHybridMessagesParams{
			Account: acc, PQCKeypair: rot.OldKeypair, Messages: []sdk.Msg{rot.Msg},
			Fee:     tx.Fee{Amount: []tx.Coin{{Denom: "uqor", Amount: "60000"}}, Gas: "600000"},
			ChainID: common.ChainID, AccountNumber: number, Sequence: sequence,
		},
		RestURL: common.REST,
	})
	check(err)
	fmt.Println("rotated, tx", out.Result.TxHash)

	for i := 0; i < 15 && kind() != authenticator.DetectedCanonical; i++ {
		time.Sleep(2 * time.Second)
	}
	fmt.Println("registered key is now:", kind())
}

func check(err error) {
	if err != nil {
		fmt.Println("error:", err)
		os.Exit(1)
	}
}
```

```text
registered key is: raw-spelling
rotated, tx F65A46ED…8BA8C6E5
registered key is now: canonical
```

답이 `legacy`이면 키는 문구만으로 파생하던 옛 도구에서 온 것입니다. `rotatePqcKeyMsgFromMnemonic`(TypeScript)으로 로테이션하면서 `oldDerivation: "bridge"`를 지정하거나, CLI `--old-derivation bridge`를 사용하세요([키가 일치하지 않음](#mismatch) 참조). 답이 `unknown`이면 키는 다른 곳(다른 문구, 복구 코드 또는 `gen-key` 파일)에서 온 것입니다. 그 출처로 서명하세요.

## 키 없이 시작하는 베스팅 계정과 기타 계정 {#keyless}

베스팅 계정과, 트랜잭션을 한 번도 보내지 않은 채 자금을 받은 다른 계정에는 등록된 키가 없습니다. **이들의 첫 트랜잭션은 키 등록이어야 합니다.** 다른 것은 `pqc` 코드 8로 거부됩니다(아무것도 검증할 수 없는 양자내성 서명이 포함된 경우 코드 20).

- 수수료는 **사용 가능한** 코인으로 내야 합니다. 베스팅 일정에 따라 아직 잠겨 있는 코인으로는 수수료를 낼 수 없습니다. 잔액 전체가 잠겨 있다면 먼저 계정에 소량의 QOR를 보낸 다음 등록하세요.
- 위임, unjail, 보상 청구 또는 투표를 하기 전에 등록하세요. v3.3.0에서는 `MsgUnjail`에도 등록된 키가 필요합니다. 감옥에 갇힌 검증인 운영자는 먼저 등록한 다음 하이브리드 서명으로 unjail합니다.

순서대로 할 일:

1. 계정을 확인합니다. 키가 없으면 `GET /qorechain/pqc/v1/account/<address>`가 `"found": false`로 응답합니다.
2. 계정에 등록 수수료(`--gas 600000`에서 60000 uqor)를 낼 만큼의 <strong>사용 가능한</strong> QOR가 있는지 확인합니다.
3. 계정 자신의 키로, 증명과 함께 등록합니다: [CLI](#first-registration) 또는 [SDK](#sdk-fresh). 등록은 클래식 서명이 허용되는 유일한 트랜잭션입니다.
4. 그런 다음에야 위임, 투표, unjail 또는 전송을 합니다. 이때부터 모든 트랜잭션은 하이브리드입니다.

트랜잭션을 한 번도 보내지 않은 일반 계정에서 이 거부를 확인했습니다([코드 8](#walk-8)). 베스팅 계정 자체는 테스트하지 않았습니다.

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


SDK(0.16.1)로 같은 증명을 하는 방법입니다. 헬퍼는 계정을 읽고, `possession_proven`이 이미 `true`이면 아무것도 보내지 않으며, 등록된 키가 내가 가진 키가 아니면 거부하고, 그렇지 않으면 증명을 하이브리드 트랜잭션으로 보냅니다. 증명과 함께 등록된 계정에 대해 실행하면 다음과 같이 응답합니다(v3.3.0에서는 모든 신규 등록에 증명이 포함되므로, 테스트넷에서 전송 분기를 실행할 증명되지 않은 키를 만들 수 없었습니다):

**TypeScript:**

```ts
import { ensurePqcPossessionProven } from "@qorechain/sdk";
import { open, rest, client } from "./lib.mjs";

const { tx, pqcKeypair } = await open(process.env.MNEMONIC);
// Reads the account. Sends MsgProvePQCKeyPossession (hybrid, signed by the
// registered key) only when possession_proven is false.
const r = await ensurePqcPossessionProven(tx, {
  pqcKeypair, rest, chainId: client.network.chainId,
});
console.log(r.alreadyProven ? "already proven, nothing sent" : `proven, tx ${r.txHash}`);
```

**Python:**

```python
import os
from qorsdk import derive_pqc_canonical, ensure_pqc_possession_proven
from common import REST, CHAIN_ID, FEE, load

mnemonic = os.environ["MNEMONIC"]
native, account_number, sequence = load(mnemonic)
result = ensure_pqc_possession_proven(
    account=native, pqc_keypair=derive_pqc_canonical(native.address, mnemonic),
    chain_id=CHAIN_ID, account_number=account_number, sequence=sequence,
    rest_url=REST, fee=FEE,
)
print("already proven, nothing sent" if result.get("already_proven") else f"proven, tx {result['tx_hash']}")
```

**Go:**

```go
package main

import (
	"fmt"
	"os"

	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/accounts"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/authenticator"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/pqcdx"
	"github.com/qorechain/qorechain-sdk/packages/go/qorechain/tx"

	"krgo/common"
)

func main() {
	mnemonic := os.Getenv("MNEMONIC")
	acc, _ := accounts.DeriveNativeAccount(mnemonic, 0)
	keypair, _ := authenticator.DerivePQCCanonical(acc.Address, mnemonic)
	number, sequence, _ := common.AccountInfo(acc.Address)
	helper := pqcdx.New(pqcdx.Signer{
		Account: acc, PQCKeypair: keypair, ChainID: common.ChainID, RestURL: common.REST,
		AccountNumber: number, Sequence: sequence,
		Fee: tx.Fee{Amount: []tx.Coin{{Denom: "uqor", Amount: "60000"}}, Gas: "600000"},
	}, pqcdx.Options{})
	res, err := helper.EnsurePQCPossessionProven(pqcdx.ProveOptions{})
	if err != nil {
		fmt.Println("error:", err)
		os.Exit(1)
	}
	if res.AlreadyProven {
		fmt.Println("already proven, nothing sent")
	} else {
		fmt.Println("proven, tx", res.TxHash)
	}
}
```

셋 모두 `already proven, nothing sent`를 출력했습니다. 자신의 트랜잭션에 넣고 싶다면 `buildProvePqcKeyPossessionMsg`(TypeScript), `build_prove_pqc_key_possession_msg`(Python), `messages.BuildProvePQCKeyPossessionMsg`(Go)가 메시지만 만들어 줍니다.

위의 `qorechaind tx pqc prove-key` 명령은 CLI 소스를 바탕으로 문서화했으며 이 페이지를 위해 실행하지는 않았습니다.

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

**니모닉 철자.** 니모닉의 표준 형태는 단어를 소문자로, 공백 하나로 구분한 것입니다. v3.3.0 `qorechaind`는 입력받은 것을 그 형태로 변환하므로, 다른 철자에서 파생된 키는 다시 만들 수 없습니다. SDK는 0.16.1부터 가능합니다. `detectPqcDerivation`은 등록된 키를 만든 파생 방식을 알려 주고(`canonical`, `raw-spelling`, `legacy` 또는 `unknown`), `rotatePqcKeyMsgFromRawSpelling`은 표준 키로의 로테이션을 구성합니다. `unknown`이라고 해서 키를 잃은 것은 아닙니다. 이후 세대의 키이거나 경로 규칙의 키일 수 있습니다. SDK 0.17.0부터 `resolvePqcKey`는 [두 파생 규칙](/sdk/concepts/accounts-pqc#pqc-derivation-rules)을 모두 검색합니다.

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

## 하이브리드 트랜잭션 단계별 서명 {#hybrid-recipe}

첫 등록을 제외한 모든 Cosmos 레인 트랜잭션에는 서명이 두 개 들어갑니다. 두 번째 서명이 첫 번째 서명을 포함하므로 순서가 중요합니다:

1. 포스트 양자 확장을 <strong>제외한</strong> 본문(이 바이트를 `B0`이라 부릅니다)과 auth info(`A`)를 인코딩합니다.
2. ML-DSA-87이 체인 id, `B0`, `A`로 만든 서명 바이트에 서명합니다. 테스트넷은 v2 형식을 검증합니다. `"qorechain-pqc-hybrid-v2"` 다음에 체인 id, `B0`, `A`가 오며, 각각 앞에 길이가 붙습니다. 네트워크가 어떤 형식을 쓰는지 물어보세요(`GET /qorechain/pqc/v1/protocol_features`, 기능 `pqc-sign-bytes-v2`). `rest`를 전달하면 SDK가 이를 대신 처리합니다.
3. 그 서명을 `PQCHybridSignature` 확장(`/qorechain.pqc.v1.PQCHybridSignature`)에 넣고 본문에 붙입니다. 이것이 <strong>최종 본문</strong>입니다.
4. secp256k1이 <strong>최종</strong> 본문, `A`, 체인 id, 계정 번호로 이루어진 일반 `SIGN_MODE_DIRECT` 서명 문서에 서명합니다. 이 서명은 트랜잭션의 `signatures` 목록에 들어갑니다.

따라서 포스트 양자 서명은 자신의 확장을 포함하지 않고, 클래식 서명은 그 확장을 포함합니다. 4단계 이후에 본문을 바꾸면 두 서명이 모두 깨집니다.

`buildHybridTx`가 네 단계를 수행합니다. 아래 스크립트는 키가 있는 계정으로 bank send를 만들고, ML-DSA 서명이 `B0`과 `A`에 대해 검증됨을 보여 준 뒤, 원시 바이트를 브로드캐스트하고 트랜잭션을 다시 읽습니다:

```ts
import { createClient, deriveNativeAccount, directSignerFromPrivateKey, derivePqcCanonical,
  buildHybridTx, qorechainRegistry, pqcVerify } from "@qorechain/sdk";

const mnemonic = process.env.MNEMONIC;
const client = createClient();
const rest = client.network.endpoints.rest;
const account = await deriveNativeAccount(mnemonic);
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");

// Account number and sequence from the node.
const acc = (await (await fetch(`${rest}/cosmos/auth/v1beta1/accounts/${account.address}`)).json()).account;
const accountNumber = BigInt(acc.account_number ?? acc.base_account?.account_number);
const sequence = BigInt(acc.sequence ?? acc.base_account?.sequence);

const send = {
  typeUrl: "/cosmos.bank.v1beta1.MsgSend",
  value: { fromAddress: account.address, toAddress: account.address,
           amount: [{ denom: "uqor", amount: "1000" }] },
};

// buildHybridTx follows the order in four steps:
//  1. B0 = the TxBody WITHOUT the PQC extension; A = the AuthInfo.
//  2. ML-DSA-87 signs hybridSignBytes(version, chainId, B0, A).
//  3. The signature goes into the PQCHybridSignature extension; the body with it is the FINAL body.
//  4. secp256k1 signs the SignDoc of the FINAL body + A + chainId + accountNumber.
const built = await buildHybridTx({
  registry: qorechainRegistry(),
  signer, pqcKeypair, messages: [send],
  fee: { amount: [{ denom: "uqor", amount: "60000" }], gas: "600000" },
  chainId: client.network.chainId, accountNumber, sequence, rest,
});
console.log("sign-bytes form:", built.signBytesVersion, "| ML-DSA signature bytes:", built.pqcSignature.length);

// The message ML-DSA signed was built from the body WITHOUT the extension (B0), so it
// verifies even though the final body is different bytes.
console.log("ML-DSA signature verifies over (B0, A):",
  pqcVerify(pqcKeypair.publicKey, built.pqcSignedMessage, built.pqcSignature));

// Broadcast the raw bytes.
const res = await fetch(`${rest}/cosmos/tx/v1beta1/txs`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ tx_bytes: Buffer.from(built.txRawBytes).toString("base64"), mode: "BROADCAST_MODE_SYNC" }),
});
const out = (await res.json()).tx_response;
console.log("broadcast code", out.code, "hash", out.txhash);
await new Promise((r) => setTimeout(r, 8000));
const got = (await (await fetch(`${rest}/cosmos/tx/v1beta1/txs/${out.txhash}`)).json());
console.log("included at height", got.tx_response.height, "code", got.tx_response.code,
  "| extension_options:", got.tx.body.extension_options.map((e) => e["@type"]));
```

```text
sign-bytes form: v2 | ML-DSA signature bytes: 4627
ML-DSA signature verifies over (B0, A): true
broadcast code 0 hash D19134F9F852693933CEE7DA7C4266847B204096A20604CE50FFD3E98639B896
included at height 12210541 code 0 | extension_options: [ '/qorechain.pqc.v1.PQCHybridSignature' ]
```

명령줄에서는 `qorechaind tx pqc cosign`이 생성된 트랜잭션에 대해 같은 일을 합니다. 서로 다른 키를 가진 여러 서명자의 경우 [양자내성 서명](/developer-guide/post-quantum-signing)을 참조하세요.

## 오류 단계별 설명 {#error-walkthrough}

아래의 각 거부는 2026년 12월 21일에 테스트넷에서 테스트 계정으로 일으킨 것입니다. SDK는 체인의 응답을 코드와 codespace와 함께 던집니다.

### 코드 8: 아직 키가 없는데 등록이 아님 {#walk-8}

등록된 키가 없는 계정이 bank send를 보냅니다. 이 트랜잭션에는 포스트 양자 서명이 없으며, 그렇게 할 수 있는 것은 등록뿐입니다. 아래 클라이언트에는 `pqcKeypair`가 없으므로 클래식으로 서명합니다:

```ts
import { createClient, deriveNativeAccount, directSignerFromPrivateKey, toBase } from "@qorechain/sdk";

const mnemonic = process.env.MNEMONIC;
const client = createClient();
const account = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");

// No pqcKeypair: the client signs classically. The account has no registered key yet.
const tx = await client.connectTx(signer);
try {
  await tx.bankSend(account.address, [{ denom: "uqor", amount: toBase("0.1") }]); // a send to itself
} catch (e) {
  console.log(e.name, e.kind, e.code, e.codespace, "|", e.message.slice(0, 300));
}
```

```text
BroadcastTxError undefined 8 pqc | Broadcasting transaction failed with code 8 (codespace: pqc). Log: account has no PQC key and classical fallback is disabled: classical fallback not allowed
```

해결: 먼저 등록하세요(`ensurePqcRegistered`). 제 실행에서는 이 거부로 계정 잔액이 바뀌지 않았습니다.

### 코드 20: 키는 있는데 확장이 없음 {#walk-20}

계정에 등록된 키가 있지만 클라이언트가 `pqcKeypair` 없이 만들어졌으므로 트랜잭션에 하이브리드 확장이 없습니다:

```ts
import { createClient, deriveNativeAccount, directSignerFromPrivateKey, toBase } from "@qorechain/sdk";

const mnemonic = process.env.MNEMONIC;
const client = createClient();
const account = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");

// The account HAS a registered key, but this client is built without pqcKeypair,
// so the transaction carries no post-quantum signature.
const tx = await client.connectTx(signer);
try {
  await tx.bankSend(account.address, [{ denom: "uqor", amount: toBase("0.1") }]);
} catch (e) {
  console.log(e.name, e.code, e.codespace, "|", e.message.slice(0, 300));
}
```

```text
BroadcastTxError 20 pqc | Broadcasting transaction failed with code 20 (codespace: pqc). Log: account qor1w0yh…ygj has a registered PQC key and must include the hybrid signature extension (hybrid mode: required): hybrid PQC signature required
```

해결: `connectTx`에 `pqcKeypair`를 전달하거나 `cosign`으로 서명하세요.

### 코드 231: 증명이 검증되지 않음 {#walk-231}

증명이 등록되는 키와 다른 키로 서명된 등록입니다. SDK 헬퍼 `ensurePqcRegistered`는 증명을 로컬에서 검사하므로 이런 트랜잭션을 절대 보내지 않습니다. 그래서 이 예제는 메시지를 직접 만들어 클래식으로 보냅니다(등록에는 허용됩니다):

```ts
import { generatePqcKeypair, signProofOfPossession, msg } from "@qorechain/sdk";
import { open } from "./lib.mjs";

// A client without pqcKeypair signs classically: allowed for the registration only.
const { tx, account, pqcKeypair } = await open(process.env.MNEMONIC, false);
const stranger = generatePqcKeypair();
// The proof is signed by ANOTHER key, so it does not verify under the key being registered.
const proofOfPossession = signProofOfPossession({
  chainId: "qorechain-diana", account: account.address, keypair: stranger,
});
const register = msg.pqc.registerPqcKeyV2({
  sender: account.address,
  publicKey: pqcKeypair.publicKey,
  algorithmId: 1,
  ecdsaPubkey: new Uint8Array(),
  keyType: "hybrid",
  proofOfPossession,
});
try {
  await tx.signAndBroadcast([register], { amount: [{ denom: "uqor", amount: "60000" }], gas: "600000" });
} catch (e) {
  console.log(e.name, e.code, e.codespace, "|", e.message.slice(0, 300));
}
```

```text
QoreTxError 231 pqc | the proof of possession is missing or does not verify - the network requires it on a first registration; sign it with the key being registered over the v1 proof-of-possession bytes for this chain and account (ensurePqcRegistered does this; …
```

트랜잭션은 블록에 도달했고, [거부와 대처 방법](#refusals)의 표가 설명하듯 계정 잔액은 수수료 60000 uqor만큼 줄었습니다. 해결: 등록하는 키로, 같은 체인과 같은 계정에 대해 증명에 서명하고, 같은 트랜잭션을 다시 보내지 마세요.

### 불일치와 니모닉 철자 {#walk-mismatch}

체인의 다른 키는 SDK가 아무것도 보내기 전에 잡아냅니다. [체인의 키가 내 것이 아님](#sdk-mismatch)을 참조하세요. 다른 철자로 입력한 문구는 `detectPqcDerivation`에서 `raw-spelling`으로 나타납니다. [표준 키로 로테이션](#sdk-rotate)을 참조하세요.

### 코드 11 {#walk-11}

`abstractaccount` 코드 11은 등록이 아니라 연결된 브라우저 지갑 키에 해당합니다. [연결된 키 서명](/developer-guide/linked-key-signing)에서 다룹니다.

## 거래소와 수탁 기관 {#exchanges}

핫월렛은 일반 계정입니다. 첫 출금 전에 등록된 포스트 양자 키가 필요하며, 그 이후의 모든 출금은 하이브리드로 서명됩니다.

- 각 핫월렛 주소를 소유 증명과 함께 한 번 등록하세요(`ensurePqcRegistered` 또는 `register-key-v2 ... --pqc-key`). 키는 서명 서비스가 보유할 키여야 합니다.
- 포스트 양자 비밀 키는 클래식 키와 같은 수준으로 주의해서 보관하세요. `gen-key`나 `generatePqcKeypair()`로 만든 키는 보관한 곳에만 존재합니다. `derivePqcCanonical(address, mnemonic)`으로 파생한 키는 문구에서 다시 만들 수 있습니다.
- 등록 후, 해당 주소에서 입금이나 출금을 열기 전에 `GET /qorechain/pqc/v1/account/<address>`에서 `possession_proven: true`를 확인하세요.
- 헬퍼가 `already registered`라고 알리면 다시 등록하지 마세요. 불일치를 알리면 중단하고, 로테이션하기 전에 체인에 어떤 키가 있는지 알아내세요.
- 나머지 통합(입금 감지, 메모, 수수료)은 [거래소 연동](/developer-guide/exchange-integration)을 참조하세요.

## 관련 문서

- [양자내성 서명](/developer-guide/post-quantum-signing)
- [트랜잭션 명령어](/cli-reference/transaction-commands)
- [계정 및 PQC 서명](/sdk/concepts/accounts-pqc)
