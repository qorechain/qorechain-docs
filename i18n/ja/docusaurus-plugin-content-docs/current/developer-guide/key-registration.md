---
slug: /developer-guide/key-registration
title: ポスト量子鍵の登録と証明
sidebar_label: 鍵登録ガイド
---

# ポスト量子鍵の登録と証明

Cosmos レーンのトランザクションを送信するすべてのアカウントには、ポスト量子（ML-DSA-87）鍵を 1 つオンチェーンに登録する必要があります。このページでは、あらゆる出発点を順に説明します。新しいアカウント、すでに鍵を持つアカウント、ベスティングまたはマルチシグのアカウント、そしてもう一致しなくなった鍵です。署名そのものの仕組みについては、[ポスト量子署名](/developer-guide/post-quantum-signing)を参照してください。

:::note ネットワークごとの違い
<strong>所有証明</strong>（新しい鍵による署名で、登録と一緒に送ります）は、両ネットワークですべての新規登録に<strong>必須</strong>です。テストネット `qorechain-diana` では v3.3.0 から、メインネット `qorechain-vladi` では v3.3.0（高さ 4,881,500）からです。約 46,000 ガスかかり、同じコマンドがどこでも使えます。それ以前に登録された鍵は、期限なく引き続き動作します。
:::

## 自分のケースを探す {#find-your-case}

まず、自分のアドレスについてチェーンが保持している内容を確認します。

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| 表示される内容 | すること |
| --- | --- |
| 登録済みの鍵がない | [最初の鍵を登録する](#first-registration) |
| 鍵があり、それがウォレットまたは鍵ファイルの保持する鍵である | 登録するものはありません。`possession_proven` が `false` の場合は[証明する](#prove)を参照してください |
| 鍵はあるが、ウォレットやツールが別の鍵を導出する | [鍵が一致しない](#mismatch) |

2 回目の登録は不要です。すでに鍵を持つアカウントに対して送られた登録は拒否されます（`pqc` コード 7、またはクラシック署名だった場合はコード 234）。登録済みの鍵がご自身のものであれば、成功とみなして先に進んでください。

## 最初の鍵を登録する {#first-registration}

開始する前に、手数料のために、アカウントに使用可能な QOR 残高が必要です。`--gas 600000` では、最小手数料は 60000 uqor（0.06 QOR）です。

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

この最初の登録は、クラシック署名で署名される唯一の Cosmos レーンのトランザクションです。それ以降、すべての Cosmos レーンのトランザクションはハイブリッド署名されます（`qorechaind tx pqc cosign`、またはそれを代行するウォレットや SDK）。

**鍵をバックアップしてください。** `gen-key` で作成した鍵はランダムで、そのファイルにしか存在しません。ニーモニックから再構築できる鍵が必要な場合は、手順 1 で `gen-key` の代わりに `recover-key` を使用してください（[導出と復元](/developer-guide/post-quantum-signing#key-derivation)を参照）。

QoreX と SDK は登録を代行します。SDK では `ensurePqcRegistered`（Python では `ensure_pqc_registered`、Go では `EnsurePQCRegistered`）を呼び出します。鍵がすでに登録されている場合は何もせず、登録するときには証明を添付します。動作する例は[SDK で登録する](#sdk)にあります（SDK 0.16.1 以降）。

## SDK で登録する {#sdk}

以下の例は 0.16.1 の SDK（npm の `@qorechain/sdk`、PyPI の `qorechain-sdk`、Go モジュールの `github.com/qorechain/qorechain-sdk/packages/go`）を使います。すべての例は、2026 年 12 月 21 日にテストネット `qorechain-diana` に対して、テスト用に作成して 1 QOR ずつ入金したアカウントで実行しました。フレーズは環境変数 `MNEMONIC` から読み取ります。フレーズをソースコードに書き込まないでください。

ヘルパーは 1 回の呼び出しで 4 つのことを行います。アカウントを読み取り、アカウントに鍵がない場合に限り<strong>所有証明つきの</strong>登録を送信し、自分の鍵がすでにある場合は何もせず、別の鍵がある場合は何も送信せずに拒否します。

### 新しいアカウントで登録し、同じ呼び出しをもう一度行う {#sdk-fresh}

新しいアカウントでは、登録が最初のトランザクションになります。同じプログラムを 2 回目に実行しても、結果は変わりません（冪等です）。

<strong>TypeScript</strong>（`npm install @qorechain/sdk@0.16.1`）：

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

1 回目の実行と 2 回目の実行（アドレスは短縮しています）：

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

その後、`GET /qorechain/pqc/v1/account/<address>` は、高さ 12210371 で `possession_proven: true` を示しました。

<strong>Python</strong>（`pip install qorechain-sdk==0.16.1`、インポート名は `qorsdk`）。同じファイルで、鍵が一致しない場合も示します。

`common.py`：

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

`register.py`：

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

もう一度実行すると、1 行目は `already registered` になります。

<strong>Go</strong>（`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`）。`common/common.go` はアカウント番号とシーケンスを読み取ります。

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

`register/main.go`：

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

もう一度実行すると、1 行目は `already registered` になります。

### オンチェーンの鍵があなたのものではない（不一致） {#sdk-mismatch}

アカウントにすでに鍵があるときに別の鍵を渡すと、ヘルパーは何も送信する前に例外を投げます。TypeScript ではこのエラーは `PqcKeyMismatchError` です。`address`、`registeredPublicKey`、`publicKey` を持ち、その `kind` は `pqc_key_mismatch` です。`./lib.mjs` をインポートする TypeScript の例（ここではローテーションとコード 231 の解説）は、次のヘルパーを使います。例の隣に `lib.mjs` として保存してください。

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

不一致は、ローテーションすべき合図であり、再登録すべき合図ではありません。次のセクションを参照してください。

### 正規の鍵へローテーションする {#sdk-rotate}

フレーズが大文字、余分なスペース、全角文字で入力されたアカウントには、フレーズを<strong>入力されたとおり</strong>に導出した鍵（生の綴り）が割り当てられました。クラシックなアドレスはどの綴りでも同じで、異なるのはポスト量子鍵だけです。現在のツールは正規形（小文字、単一のスペース）を使うため、別の鍵を導出し、すべてのハイブリッドトランザクションが失敗します（`pqc` コード 21）。SDK は、どの導出が登録されているかを調べて、ローテーションを構築します。ローテーションが反映されるまでは<strong>旧</strong>鍵が登録済みの鍵のままなので、ローテーションのトランザクションには旧鍵が署名します。

テストでは、アカウントはまず生の綴りの鍵を登録しました（旧ツールが行ったとおりです）。そのうえで次を実行しました。

<strong>TypeScript：</strong>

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

<strong>Python：</strong>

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

<strong>Go：</strong>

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

答えが `legacy` の場合、その鍵はフレーズだけから導出する旧ツールによるものです。`rotatePqcKeyMsgFromMnemonic`（TypeScript）で `oldDerivation: "bridge"` を指定してローテーションするか、CLI の `--old-derivation bridge` を使います（[鍵が一致しない](#mismatch)を参照）。答えが `unknown` の場合、その鍵は別の場所（別のフレーズ、復旧コード、または `gen-key` のファイル）から来ています。その出どころで署名してください。

## ベスティングアカウントなど、鍵なしで始まるアカウント {#keyless}

ベスティングアカウントや、一度もトランザクションを送信せずに入金されたその他のアカウントには、登録済みの鍵がありません。**最初のトランザクションは鍵の登録でなければなりません。** それ以外は `pqc` コード 8 で拒否されます（検証できないポスト量子署名を伴っていた場合はコード 20）。

- 手数料は**使用可能な**コインから支払う必要があります。ベスティングスケジュールによってまだロックされているコインでは手数料を支払えません。残高のすべてがロックされている場合は、先にアカウントへ少額の QOR を送り、その後で登録してください。
- デレゲート、unjail、報酬の請求、投票を行う予定がある場合は、その前に登録してください。v3.3.0 では、`MsgUnjail` にも登録済みの鍵が必要です。ジェイルされたバリデータのオペレーターは、先に登録してから、ハイブリッド署名で unjail します。

手順は次のとおりです。

1. アカウントを確認します。鍵がない場合、`GET /qorechain/pqc/v1/account/<address>` は `"found": false` を返します。
2. アカウントに、登録手数料（`--gas 600000` では 60000 uqor）に足りる<strong>使用可能な</strong> QOR があることを確認します。
3. アカウント自身の鍵で、証明つきで登録します。[CLI](#first-registration) または [SDK](#sdk-fresh) を使います。登録は、クラシック署名が認められる唯一のトランザクションです。
4. そのあとで初めて、デレゲート、投票、unjail、送信を行います。これ以降、すべてのトランザクションはハイブリッドです。

一度もトランザクションを送信したことのない通常のアカウントで、この拒否を確認しました（[コード 8](#walk-8)）。ベスティングアカウント自体ではテストしていません。

### マルチシグアカウント {#multisig}

マルチシグの各メンバーは、まず自分のアカウントから、上記のとおり<strong>自分自身の</strong>鍵を登録します。その後で初めて、マルチシグのポスト量子メンバーセットを登録できます。[チェーン v3.2.7 のマルチシグ](/developer-guide/post-quantum-signing#v327)を参照してください。

## 証明なしで登録された鍵を証明する（v3.3.0、テストネット） {#prove}

証明なしで登録された鍵も引き続き動作します。そのような鍵は `possession_proven: false` と表示されます。鍵を変更せずに証明できます。

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

ローカルの鍵が登録済みの鍵でない場合、このコマンドは署名を拒否します。

SDK（0.16.1）から同じ証明を行う方法です。ヘルパーはアカウントを読み取り、`possession_proven` がすでに `true` であれば何も送信せず、登録済みの鍵が自分の保持する鍵でない場合は拒否し、それ以外の場合は証明をハイブリッドトランザクションとして送信します。証明つきで登録されたアカウントに対して実行すると、次のように応答します（v3.3.0 ではすべての新規登録に証明が付くため、テストネットで送信側の分岐を実行するための未証明の鍵は用意できませんでした）。

<strong>TypeScript：</strong>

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

<strong>Python：</strong>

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

<strong>Go：</strong>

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

3 つとも `already proven, nothing sent` と出力しました。メッセージだけを構築して自分のトランザクションに入れたい場合は、`buildProvePqcKeyPossessionMsg`（TypeScript）、`build_prove_pqc_key_possession_msg`（Python）、`messages.BuildProvePQCKeyPossessionMsg`（Go）を使います。

上記の `qorechaind tx pqc prove-key` コマンドは CLI のソースに基づいて記載しており、このページのために実行してはいません。

## 鍵が一致しない {#mismatch}

ツールが、登録済みの鍵とは異なる鍵を導出し、すべてのハイブリッドトランザクションが失敗します（`pqc` コード 21、または SDK からの不一致エラー）。**再度登録しないでください。** 旧鍵から新しい鍵へローテーションします。旧鍵を用意できる必要があります。

| 鍵が異なる理由 | 旧鍵は | 対処 |
| --- | --- | --- |
| ニーモニックのみから導出する旧ツールで登録された | `bridge` 導出 | `--old-derivation bridge` でローテーションする（下記） |
| 大文字、余分なスペース、全角文字を含むニーモニックから登録された | 入力されたとおりのフレーズから導出されたもの | 下記の SDK ヘルパーを使用する。そのときと同じ方法でフレーズを入力する |
| ランダムな鍵ファイル（`gen-key`）から登録された | そのファイルのみにある | そのファイルで署名する。ファイルがなければ鍵は再構築できません |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

`--old-derivation`（`bridge` または `adapter`）は、必ずご自身で指定してください。

**ニーモニックの綴り。** ニーモニックの正規形は、単語を小文字にし、1 つのスペースで区切ったものです。v3.3.0 の `qorechaind` は、入力されたものをその形に変換するため、別の綴りから導出された鍵を再構築できません。SDK は 0.16.1 から再構築できます。`detectPqcDerivation` は、登録済みの鍵がどの導出によるものかを示し（`canonical`、`raw-spelling`、`legacy`、`unknown`）、`rotatePqcKeyMsgFromRawSpelling` は正規の鍵へのローテーションを構築します。`unknown` は鍵が失われたという意味ではありません。後の世代の鍵や、パスルールの鍵である可能性があります。SDK 0.17.0 以降、`resolvePqcKey` は[両方の導出ルール](/sdk/concepts/accounts-pqc#pqc-derivation-rules)を検索します。

:::warning ローテーションすると委任した権限が取り消されます（v3.3.0）
アカウントがポスト量子鍵をローテーションすると、そのアカウントが与えた<strong>すべての authz グラントと手数料アローワンス、およびすべてのリンクされた鍵が、同じトランザクションで取り消されます</strong>（テストネットでは v3.3.0 以降）。ローテーションの前にそれらを控えておき、後で設定し直してください。ローテーションはアンボンドとは異なります。ステークされたコインには影響しません。
:::

## 拒否される場合と対処 {#refusals}

| 拒否 | 意味 | 対処 |
| --- | --- | --- |
| `pqc` 8 | 登録済みの鍵がなく、トランザクションにポスト量子署名もありません | [先に登録する](#first-registration) |
| `pqc` 20 | 登録済みの鍵はあるがポスト量子署名がない、または鍵のないアカウントからの署名 | `cosign` またはハイブリッド対応のウォレットで署名する。鍵がない場合は登録する |
| `pqc` 21 | ポスト量子署名が検証に通りませんでした | [コード 21 のトラブルシューティング](/developer-guide/post-quantum-signing#code-21)を参照。鍵が異なる場合は[ローテーション](#mismatch)する |
| `pqc` 231 | 所有証明がない、または検証に通りません。所有証明がない場合は、ブロックに入る前に拒否されるため、手数料は課金されません。ブロックに到達した無効な証明は `pqc` コード 231 で拒否され、手数料が課金されます。 | 同じ鍵で、同じチェーン上で、同じアカウントから `register-key-v2 ... --pqc-key <name>` を使用する。証明を送らない SDK は更新する。同じトランザクションを再送しないでください |
| `pqc` 7 または 234 | アカウントにはすでに鍵があります | 登録するものはありません。鍵が異なる場合は[ローテーション](#mismatch)する |
| `pqc` 232 | このアカウントは以前にその鍵を使用しました | 新しい鍵を生成する。使用済みの鍵は戻せません |
| `abstractaccount` 11 | リンクされたブラウザウォレットの鍵が誤ったものに署名しました。古いカウンター、またはネットワークが読み取り可能な承認を求めているのに生のダイジェストに署名した場合（テストネット、MetaMask の鍵） | 鍵の現在のカウンターを読み取り、ウォレットのビルダーにネットワークへ問い合わせさせて（`rest` を渡す）、もう一度署名する |

## ハイブリッドトランザクションに段階的に署名する {#hybrid-recipe}

最初の登録を除くすべての Cosmos レーンのトランザクションは、2 つの署名を持ちます。2 つ目の署名が 1 つ目を対象に含めるため、順序が重要です。

1. ポスト量子拡張を<strong>含まない</strong>ボディ（そのバイト列を `B0` とします）と、auth info（`A`）をエンコードします。
2. ML-DSA-87 が、チェーン ID、`B0`、`A` から構築した sign-bytes に署名します。テストネットは v2 形式を検証します。`"qorechain-pqc-hybrid-v2"`、続いてチェーン ID、`B0`、`A` を、それぞれ先頭に長さを付けて並べたものです。どの形式を使うかはネットワークに問い合わせます（`GET /qorechain/pqc/v1/protocol_features`、機能 `pqc-sign-bytes-v2`）。`rest` を渡せば、SDK が代わりに行います。
3. その署名を `PQCHybridSignature` 拡張（`/qorechain.pqc.v1.PQCHybridSignature`）に入れ、ボディに付けます。これが<strong>最終ボディ</strong>です。
4. secp256k1 が、<strong>最終</strong>ボディ、`A`、チェーン ID、アカウント番号による通常の `SIGN_MODE_DIRECT` の署名ドキュメントに署名します。この署名は、トランザクションの `signatures` リストに入ります。

したがって、ポスト量子署名が自身の拡張を対象に含めることはなく、クラシック署名は拡張を対象に含めます。手順 4 のあとでボディを変更すると、両方の署名が壊れます。

`buildHybridTx` が 4 つの手順を行います。次のスクリプトは、鍵を持つアカウントからの bank send を構築し、ML-DSA 署名が `B0` と `A` に対して検証できることを示し、生のバイト列をブロードキャストして、トランザクションを読み戻します。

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

コマンドラインでは、`qorechaind tx pqc cosign` が、生成されたトランザクションに対して同じことを行います。異なる鍵を持つ複数の署名者の場合は、[ポスト量子署名](/developer-guide/post-quantum-signing)を参照してください。

## エラーの解説 {#error-walkthrough}

以下の各拒否は、2026 年 12 月 21 日にテストネットで、テスト用アカウントから意図的に発生させたものです。SDK は、チェーンの応答をコードと codespace とともにスローします。

### コード 8: まだ鍵がなく、登録でもない {#walk-8}

登録済みの鍵がないアカウントが bank send を送信します。これにはポスト量子署名がなく、それが認められるのは登録だけです。次のクライアントには `pqcKeypair` がないため、クラシック署名で署名します。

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

対処: 先に登録します（`ensurePqcRegistered`）。実行した際は、この拒否でアカウントの残高は変わりませんでした。

### コード 20: 鍵はあるが拡張がない {#walk-20}

アカウントには登録済みの鍵がありますが、クライアントが `pqcKeypair` なしで構築されているため、トランザクションにハイブリッド拡張がありません。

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

対処: `connectTx` に `pqcKeypair` を渡すか、`cosign` で署名します。

### コード 231: 証明が検証に通らない {#walk-231}

証明が、登録しようとしている鍵とは別の鍵で署名された登録です。SDK ヘルパーの `ensurePqcRegistered` は証明をローカルで確認するため、これを送信することはありません。そのため、この例ではメッセージを手作業で構築し、クラシック署名で送信します（登録ではこれが認められています）。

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

このトランザクションはブロックに到達し、[拒否される場合と対処](#refusals)の表のとおり、アカウントの残高は手数料の 60000 uqor 分だけ減りました。対処: 登録する鍵で、同じチェーン、同じアカウント向けの証明に署名し、同じトランザクションを再送しないでください。

### 不一致とニーモニックの綴り {#walk-mismatch}

オンチェーンの別の鍵は、SDK が何かを送信する前に検出します。[オンチェーンの鍵があなたのものではない](#sdk-mismatch)を参照してください。別の綴りで入力されたフレーズは、`detectPqcDerivation` で `raw-spelling` と表示されます。[正規の鍵へローテーションする](#sdk-rotate)を参照してください。

### コード 11 {#walk-11}

`abstractaccount` のコード 11 は、登録ではなく、リンクされたブラウザウォレットの鍵に関するものです。[リンクされた鍵の署名](/developer-guide/linked-key-signing)で説明しています。

## 取引所とカストディアン {#exchanges}

ホットウォレットは通常のアカウントです。最初の出金の前に登録済みのポスト量子鍵が必要で、それ以降のすべての出金はハイブリッド署名されます。

- 各ホットウォレットのアドレスを、所有証明つきで 1 回だけ登録します（`ensurePqcRegistered`、または `register-key-v2 ... --pqc-key`）。鍵は、署名サービスが保持するものでなければなりません。
- ポスト量子の秘密鍵は、クラシックの鍵と同じ注意で保管してください。`gen-key` や `generatePqcKeypair()` で作った鍵は、保存した場所にしか存在しません。`derivePqcCanonical(address, mnemonic)` で導出した鍵は、フレーズから再構築できます。
- 登録後、そのアドレスで入金や出金を開始する前に、`GET /qorechain/pqc/v1/account/<address>` で `possession_proven: true` であることを確認します。
- ヘルパーが `already registered` と報告した場合は、再度登録しないでください。不一致と報告された場合は、そこで止めて、ローテーションする前にオンチェーンにある鍵がどれかを確認してください。
- 統合のその他の部分（入金の検出、メモ、手数料）については、[取引所・インテグレーター向けガイド](/developer-guide/exchange-integration)を参照してください。

## 関連ページ

- [ポスト量子署名](/developer-guide/post-quantum-signing)
- [トランザクションコマンド](/cli-reference/transaction-commands)
- [SDK アカウントと PQC 署名](/sdk/concepts/accounts-pqc)
