---
slug: /developer-guide/key-registration
title: تسجيل مفتاحك ما بعد الكمومي وإثبات حيازته
sidebar_label: دليل تسجيل المفتاح
---

# تسجيل مفتاحك ما بعد الكمومي وإثبات حيازته

يحتاج كل حساب يرسل معاملات على مسار Cosmos إلى مفتاح واحد ما بعد كمومي (ML-DSA-87) مسجَّل على السلسلة. تستعرض هذه الصفحة كل نقطة بداية: حساب جديد، وحساب له مفتاح بالفعل، وحساب استحقاق (vesting) أو متعدد التوقيع (multisig)، ومفتاح لم يعد مطابقًا. وللاطلاع على طريقة عمل التوقيع نفسه، انظر [التوقيع ما بعد الكمومي](/developer-guide/post-quantum-signing).

:::note أي شبكة تفعل ماذا
**إثبات الحيازة** (توقيع بالمفتاح الجديد يُرسل مع التسجيل) **مطلوب** لكل تسجيل جديد على الشبكتين: على شبكة الاختبار `qorechain-diana` منذ v3.3.0، وعلى الشبكة الرئيسية `qorechain-vladi` من v3.3.0 (الارتفاع 4,881,500). ويكلّف نحو 46,000 غاز، والأمر نفسه يعمل في كل مكان. وتبقى المفاتيح المسجَّلة سابقًا تعمل، دون موعد نهائي.
:::

## حدّد حالتك {#find-your-case}

انظر أولًا ما الذي تحتفظ به السلسلة لعنوانك:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| ما تراه | ما عليك فعله |
| --- | --- |
| لا يوجد مفتاح مسجَّل | [سجّل مفتاحك الأول](#first-registration) |
| مفتاح مسجَّل، وهو المفتاح الذي تحتفظ به محفظتك أو ملف مفتاحك | لا شيء لتسجيله. انظر [أثبته](#prove) إذا كانت قيمة `possession_proven` هي `false` |
| مفتاح مسجَّل، لكن محفظتك أو أداتك تشتق مفتاحًا مختلفًا | [المفتاح غير مطابق](#mismatch) |

لا حاجة إلى التسجيل مرة ثانية أبدًا. فالتسجيل المرسل لحساب له مفتاح بالفعل يُرفض (الرمز 7 في `pqc`، أو الرمز 234 إذا وُقّع توقيعًا كلاسيكيًا). وإذا كان المفتاح المسجَّل لك، فاعدّ ذلك نجاحًا وتابع.

## سجّل مفتاحك الأول {#first-registration}

قبل أن تبدأ، يحتاج الحساب إلى رصيد QOR قابل للإنفاق لدفع الرسوم. وعند `--gas 600000` يكون الحد الأدنى للرسوم 60000 uqor (0.06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

هذا التسجيل الأول هو المعاملة الوحيدة على مسار Cosmos التي تُوقَّع توقيعًا كلاسيكيًا. ومن ذلك الحين تُوقَّع كل معاملة على مسار Cosmos توقيعًا هجينًا (`qorechaind tx pqc cosign`، أو محفظة أو SDK يتولى ذلك عنك).

**احتفظ بنسخة احتياطية من المفتاح.** المفتاح الذي ينشئه `gen-key` عشوائي ولا يوجد إلا في ملفه. وإذا أردت مفتاحًا يمكنك إعادة بنائه من عبارة الاسترداد (mnemonic)، فاستخدم `recover-key` بدلًا من `gen-key` في الخطوة 1 (انظر [الاشتقاق والاسترداد](/developer-guide/post-quantum-signing#key-derivation)).

تسجّل QoreX وحزم SDK عنك. في حزم SDK استدعِ `ensurePqcRegistered` (و`ensure_pqc_registered` في Python، و`EnsurePQCRegistered` في Go): فهي لا تفعل شيئًا إذا كان مفتاحك مسجَّلًا بالفعل، وترفق الإثبات عند التسجيل. تجد أمثلة عملية في [التسجيل باستخدام SDK](#sdk) (SDK 0.16.1 وما بعده).

## التسجيل باستخدام SDK {#sdk}

تستخدم الأمثلة أدناه حزم SDK بالإصدار 0.16.1 (`@qorechain/sdk` على npm، و`qorechain-sdk` على PyPI، و`github.com/qorechain/qorechain-sdk/packages/go` بوصفها وحدة Go). جرى تشغيل كل مثال على شبكة الاختبار `qorechain-diana` في 21 ديسمبر 2026، بحسابات أُنشئت لهذا الاختبار ومُوّل كل منها بـ 1 QOR. تُقرأ العبارة من متغير البيئة `MNEMONIC`: لا تكتب عبارة استرداد داخل الشيفرة المصدرية أبدًا.

تؤدي الدالة المساعدة أربعة أمور في استدعاء واحد: تقرأ الحساب، وترسل التسجيل **مع إثبات الحيازة** فقط إذا لم يكن للحساب مفتاح، ولا تفعل شيئًا إذا كان مفتاحك موجودًا بالفعل، وترفض (دون إرسال شيء) إذا كان هناك مفتاح مختلف.

### حساب جديد، ثم الاستدعاء نفسه مرة أخرى {#sdk-fresh}

بالنسبة إلى حساب جديد يكون التسجيل هو المعاملة الأولى. شغّل البرنامج نفسه مرة ثانية فلا يُحدث أثرًا جديدًا (idempotent).

**TypeScript** (`npm install @qorechain/sdk@0.16.1`):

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

التشغيل الأول ثم الثاني (العناوين مختصرة):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

بعد ذلك أظهر `GET /qorechain/pqc/v1/account/<address>` القيمة `possession_proven: true` عند الارتفاع 12210371.

**Python** (`pip install qorechain-sdk==0.16.1`، اسم الاستيراد `qorsdk`). ويُظهر الملف نفسه أيضًا حالة عدم التطابق:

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

شغّل البرنامج مرة أخرى: يقرأ السطر الأول `already registered`.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). ويقرأ `common/common.go` رقم الحساب والتسلسل (sequence):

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

شغّل البرنامج مرة أخرى: يقرأ السطر الأول `already registered`.

### المفتاح على السلسلة ليس مفتاحك (عدم التطابق) {#sdk-mismatch}

عندما يكون للحساب مفتاح بالفعل وتقدّم مفتاحًا آخر، تُطلق الدالة المساعدة خطأً قبل أن ترسل أي شيء. وفي TypeScript يكون الخطأ `PqcKeyMismatchError`. ويحمل `address` و`registeredPublicKey` و`publicKey`، ويكون `kind` الخاص به `pqc_key_mismatch`. وتستخدم أمثلة TypeScript التي تستورد `./lib.mjs` (هنا: التبديل واستعراض الرمز 231) هذه الدالة المساعدة، محفوظةً بجوارها باسم `lib.mjs`:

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

عدم التطابق إشارة إلى التبديل، وليس إلى التسجيل من جديد: انظر القسم التالي.

### التبديل إلى المفتاح القانوني {#sdk-rotate}

الحساب الذي كُتبت عبارته بأحرف كبيرة أو مسافات زائدة أو أحرف عريضة الشكل (full-width) حصل على مفتاح مشتق من العبارة **كما كُتبت** (الهجاء الخام). والعنوان الكلاسيكي واحد لكل هجاء، والفرق الوحيد في المفتاح ما بعد الكمومي. وتستخدم الأدوات الحالية الصيغة القانونية (أحرف صغيرة ومسافات مفردة)، فتشتق مفتاحًا آخر وتفشل كل معاملة هجينة (الرمز 21 في `pqc`). ويعرف SDK أي اشتقاق هو المسجَّل ويبني التبديل. ويوقّع المفتاح **القديم** معاملة التبديل، لأنه يبقى المفتاح المسجَّل إلى أن يتم التبديل.

في الاختبار، سجّل الحساب أولًا مفتاح هجائه الخام (كما كانت ستفعل أداة أقدم). ثم:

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

إذا كانت الإجابة `legacy` فالمفتاح جاء من أداة قديمة اشتقت من العبارة وحدها: بدّل باستخدام `rotatePqcKeyMsgFromMnemonic` (TypeScript) وسمِّ `oldDerivation: "bridge"`، أو باستخدام الخيار `--old-derivation bridge` في CLI (انظر [المفتاح غير مطابق](#mismatch)). وإذا كانت `unknown` فالمفتاح جاء من مكان آخر (عبارة أخرى أو رمز استرداد أو ملف `gen-key`): وقّع بذلك المصدر.

## حسابات الاستحقاق (vesting) وغيرها من الحسابات التي تبدأ بلا مفتاح {#keyless}

حسابات الاستحقاق وغيرها من الحسابات التي مُوّلت دون أن ترسل معاملة قط ليس لها مفتاح مسجَّل. **يجب أن تكون معاملتها الأولى هي تسجيل المفتاح.** وأي معاملة أخرى تُرفض بالرمز 8 في `pqc` (أو بالرمز 20 إذا حملت توقيعًا ما بعد كمومي لا يمكن لأي شيء التحقق منه).

- يجب أن تأتي الرسوم من عملات **قابلة للإنفاق**. فالعملات التي لا تزال مقفلة بجدول استحقاق لا تستطيع دفع الرسوم. وإذا كان الرصيد كله مقفلًا، فأرسل إلى الحساب مبلغًا صغيرًا من QOR أولًا، ثم سجّل.
- سجّل قبل أن تنوي التفويض أو إلغاء السجن (unjail) أو المطالبة أو التصويت. وعلى v3.3.0، تحتاج `MsgUnjail` أيضًا إلى مفتاح مسجَّل: فمشغّل المدقّق المسجون يسجّل أولًا، ثم يلغي السجن بتوقيع هجين.

ما يجب فعله، بالترتيب:

1. افحص الحساب: يردّ `GET /qorechain/pqc/v1/account/<address>` بـ `"found": false` عند عدم وجود مفتاح.
2. تأكد من أن الحساب يحمل QOR **قابلًا للإنفاق**، يكفي لرسوم التسجيل (60000 uqor عند `--gas 600000`).
3. سجّل بمفتاح الحساب نفسه، مع الإثبات: [سطر الأوامر](#first-registration) أو [SDK](#sdk-fresh). والتسجيل هو المعاملة الوحيدة التي يجوز توقيعها توقيعًا كلاسيكيًا.
4. بعد ذلك فقط فوّض أو صوّت أو ألغِ السجن أو أرسل. ومن الآن تكون كل معاملة هجينة.

تحققت من الرفض على حساب عادي لم يرسل معاملة قط ([الرمز 8](#walk-8)). ولم أختبر حساب استحقاق نفسه.

### حسابات multisig {#multisig}

يسجّل كل عضو في multisig أولًا مفتاح **نفسه** من حسابه، كما سبق. وعندها فقط يمكن تسجيل مجموعة الأعضاء ما بعد الكمومية للـ multisig. انظر [multisig في سلسلة v3.2.7](/developer-guide/post-quantum-signing#v327).

## أثبت مفتاحًا سُجّل دون إثبات (v3.3.0، شبكة الاختبار) {#prove}

تستمر المفاتيح المسجَّلة دون إثبات في العمل. وتُظهر `possession_proven: false`. ويمكنك إثبات أحدها دون تغييره:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

يرفض الأمر التوقيع إذا لم يكن المفتاح المحلي هو المفتاح المسجَّل.

الإثبات نفسه من SDK (0.16.1). تقرأ الدالة المساعدة الحساب، ولا ترسل شيئًا إذا كانت `possession_proven` هي `true` بالفعل، وترفض إذا كان المفتاح المسجَّل ليس الذي تحتفظ به، وإلا ترسل الإثبات معاملةً هجينة. وعند تشغيلها على حساب سُجّل بإثبات تجيب كما يلي (على v3.3.0 يحمل كل تسجيل جديد إثباتًا، فلم أتمكن من إنتاج مفتاح غير مُثبَت لتشغيل فرع الإرسال على شبكة الاختبار):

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

طبعت الثلاثة كلها `already proven, nothing sent`. وتبني `buildProvePqcKeyPossessionMsg` (TypeScript) و`build_prove_pqc_key_possession_msg` (Python) و`messages.BuildProvePQCKeyPossessionMsg` (Go) الرسالة وحدها، إذا أردت وضعها في معاملتك الخاصة.

الأمر `qorechaind tx pqc prove-key` أعلاه موثَّق من شيفرة CLI المصدرية ولم يُشغَّل لهذه الصفحة.

## المفتاح غير مطابق {#mismatch}

أداتك تشتق مفتاحًا يختلف عن المسجَّل، وتفشل كل معاملة هجينة (الرمز 21 في `pqc`، أو خطأ عدم تطابق من SDK). **لا تسجّل مرة أخرى.** بدّل من المفتاح القديم إلى الجديد. ويجب أن تكون قادرًا على إنتاج المفتاح القديم.

| سبب اختلاف المفتاح | المفتاح القديم هو | الطريق إلى الأمام |
| --- | --- | --- |
| سجّلته أداة قديمة اشتقت من عبارة الاسترداد وحدها | اشتقاق `bridge` | بدّل باستخدام `--old-derivation bridge` (أدناه) |
| سُجّل من عبارة استرداد كُتبت بأحرف كبيرة أو مسافات زائدة أو أحرف عريضة الشكل (full-width) | مشتق من العبارة كما كُتبت تمامًا | استخدم مساعدات SDK أدناه؛ واكتب العبارة بالطريقة نفسها التي كُتبت بها حينها |
| سُجّل من ملف مفتاح عشوائي (`gen-key`) | في ذلك الملف فقط | وقّع بذلك الملف. وبدونه لا يمكن إعادة بناء المفتاح |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

اذكر `--old-derivation` بنفسك دائمًا (`bridge` أو `adapter`).

**هجاء عبارة الاسترداد.** الصيغة القانونية لعبارة الاسترداد هي كلماتها بأحرف صغيرة، تفصل بينها مسافات مفردة. و`qorechaind` في v3.3.0 يحوّل ما تعطيه إلى تلك الصيغة، لذا لا يستطيع إعادة بناء مفتاح اشتُق من هجاء آخر. أما حزم SDK فتستطيع، ابتداءً من 0.16.1: تبيّن `detectPqcDerivation` أي اشتقاق أنتج المفتاح المسجَّل (`canonical` أو `raw-spelling` أو `legacy` أو `unknown`)، وتبني `rotatePqcKeyMsgFromRawSpelling` التبديل إلى المفتاح القانوني. ولا تعني `unknown` أن المفتاح ضائع: فقد يكون من جيل لاحق أو مفتاحًا من قاعدة المسار. ابتداءً من SDK 0.17.0 تبحث `resolvePqcKey` في [قاعدتَي الاشتقاق كلتيهما](/sdk/concepts/accounts-pqc#pqc-derivation-rules).

:::warning التبديل يلغي صلاحياتك المفوَّضة (v3.3.0)
عندما يبدّل حساب مفتاحه ما بعد الكمومي، **يُلغى في المعاملة نفسها كل تفويض authz وكل بدل رسوم منحه، وكل مفتاح مرتبط** (على شبكة الاختبار منذ v3.3.0). دوّنها قبل أن تبدّل وأعد إعدادها بعد ذلك. والتبديل ليس مثل فك الربط (unbonding): فالعملات المرهونة لا تُمس.
:::

## حالات الرفض وما يجب فعله {#refusals}

| الرفض | معناه | الحل |
| --- | --- | --- |
| `pqc` 8 | لا يوجد مفتاح مسجَّل، والمعاملة لا تحمل توقيعًا ما بعد كمومي | [سجّل أولًا](#first-registration) |
| `pqc` 20 | مفتاح مسجَّل لكن بلا توقيع ما بعد كمومي؛ أو توقيع من حساب بلا مفتاح | وقّع باستخدام `cosign` أو محفظة تدعم التوقيع الهجين؛ وإذا لم يكن هناك مفتاح، فسجّل |
| `pqc` 21 | لم يجتز التوقيع ما بعد الكمومي التحقق | انظر [استكشاف الرمز 21 وإصلاحه](/developer-guide/post-quantum-signing#code-21)؛ وإذا كان المفتاح مختلفًا، فـ[بدّل](#mismatch) |
| `pqc` 231 | إثبات الحيازة مفقود أو لا يجتاز التحقق. ويُرفض إثبات الحيازة المفقود قبل دخوله كتلة، فلا تُحتسب رسوم. أما الإثبات غير الصالح الذي يصل إلى كتلة فيُرفض بالرمز 231 في `pqc` وتُحتسب الرسوم. | استخدم `register-key-v2 ... --pqc-key <name>` بالمفتاح نفسه، وعلى السلسلة نفسها ومن الحساب نفسه؛ وحدّث SDK الذي لا يرسل إثباتًا. لا تعد إرسال المعاملة نفسها |
| `pqc` 7 أو 234 | للحساب مفتاح بالفعل | لا شيء لتسجيله؛ وإذا كان المفتاح مختلفًا، فـ[بدّل](#mismatch) |
| `pqc` 232 | استخدم هذا الحساب ذلك المفتاح من قبل | أنشئ مفتاحًا جديدًا؛ فالمفاتيح المتقاعدة لا يمكن أن تعود |
| `abstractaccount` 11 | وقّع مفتاح محفظة متصفح مرتبط شيئًا خاطئًا: عدّادًا قديمًا، أو ملخصًا مجردًا (digest) حيث تطلب الشبكة التفويض المقروء (شبكة الاختبار، مفاتيح MetaMask) | اقرأ العدّاد الحالي للمفتاح ودع بُناة المحفظة يسألون الشبكة (مرّر `rest`)، ثم وقّع مرة أخرى |

## توقيع معاملة هجينة خطوة بخطوة {#hybrid-recipe}

تحمل كل معاملة على مسار Cosmos، عدا التسجيل الأول، توقيعين. والترتيب مهم لأن التوقيع الثاني يغطي الأول:

1. رمّز الجسم (body) **دون** الامتداد ما بعد الكمومي (سمِّ البايتات `B0`) ومعلومات التوثيق (auth info، ويرمز لها `A`).
2. يوقّع ML-DSA-87 بايتات التوقيع (sign-bytes) المبنية من معرّف السلسلة و`B0` و`A`. وتتحقق شبكة الاختبار من الصيغة v2: `"qorechain-pqc-hybrid-v2"`، ثم معرّف السلسلة و`B0` و`A`، ولكل منها طوله أمامه. اسأل الشبكة أي صيغة تستخدم (`GET /qorechain/pqc/v1/protocol_features`، الميزة `pqc-sign-bytes-v2`)؛ ويفعل SDK ذلك عنك عند تمرير `rest`.
3. ضع ذلك التوقيع في الامتداد `PQCHybridSignature` (`/qorechain.pqc.v1.PQCHybridSignature`) وأرفقه بالجسم. هذا هو **الجسم النهائي**.
4. يوقّع secp256k1 مستند التوقيع العادي `SIGN_MODE_DIRECT` للجسم **النهائي**، و`A`، ومعرّف السلسلة، ورقم الحساب. ويوضع هذا التوقيع في قائمة `signatures` بالمعاملة.

إذن لا يغطي التوقيع ما بعد الكمومي امتداده هو، بينما يغطي التوقيع الكلاسيكي الامتداد. وإذا غيّرت الجسم بعد الخطوة 4 انكسر التوقيعان.

تؤدي `buildHybridTx` الخطوات الأربع. ويبني النص البرمجي أدناه عملية إرسال مصرفي من حساب له مفتاح، ويُظهر أن توقيع ML-DSA يتحقق على `B0` و`A`، ويبثّ البايتات الخام ويقرأ المعاملة مرة أخرى:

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

في سطر الأوامر يؤدي `qorechaind tx pqc cosign` الأمر نفسه لمعاملة مولَّدة. وللتوقيع من عدة موقّعين بمفاتيح مختلفة انظر [التوقيع ما بعد الكمومي](/developer-guide/post-quantum-signing).

## استعراض الأخطاء {#error-walkthrough}

كل رفض أدناه استُحدث على شبكة الاختبار في 21 ديسمبر 2026 من حساب اختبار. ويُطلق SDK ردّ السلسلة برمزه ومساحة الرمز (codespace).

### الرمز 8: لا مفتاح بعد، لكن المعاملة ليست تسجيلًا {#walk-8}

يرسل حساب بلا مفتاح مسجَّل عملية إرسال مصرفي. لا تحمل توقيعًا ما بعد كمومي، ولا يجوز ذلك إلا للتسجيل. وليس لدى العميل أدناه `pqcKeypair`، فيوقّع توقيعًا كلاسيكيًا:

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

الحل: سجّل أولًا (`ensurePqcRegistered`). ولم يتغير رصيد الحساب في تشغيلي لهذا الرفض.

### الرمز 20: المفتاح موجود، والامتداد مفقود {#walk-20}

للحساب مفتاح مسجَّل، لكن العميل مبني بلا `pqcKeypair`، فلا تحمل المعاملة امتدادًا هجينًا:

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

الحل: مرّر `pqcKeypair` إلى `connectTx`، أو وقّع باستخدام `cosign`.

### الرمز 231: الإثبات لا يتحقق {#walk-231}

تسجيل وُقّع إثباته بمفتاح غير المفتاح الذي يجري تسجيله. تتحقق الدالة المساعدة `ensurePqcRegistered` في SDK من الإثبات محليًا ولن ترسل هذا أبدًا، لذلك يبني المثال الرسالة يدويًا ويرسلها توقيعًا كلاسيكيًا (وهو جائز للتسجيل):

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

وصلت المعاملة إلى كتلة وانخفض رصيد الحساب برسوم 60000 uqor، كما يقول الجدول في [حالات الرفض وما يجب فعله](#refusals). الحل: وقّع الإثبات بالمفتاح الذي تسجّله، للسلسلة نفسها وللحساب نفسه، ولا تعد إرسال المعاملة نفسها.

### عدم التطابق وهجاء عبارة الاسترداد {#walk-mismatch}

يلتقط SDK المفتاح المختلف على السلسلة قبل أن يرسل أي شيء: انظر [المفتاح على السلسلة ليس مفتاحك](#sdk-mismatch). أما العبارة المكتوبة بهجاء آخر فتظهر `raw-spelling` في `detectPqcDerivation`: انظر [التبديل إلى المفتاح القانوني](#sdk-rotate).

### الرمز 11 {#walk-11}

`abstractaccount` الرمز 11 يخص مفاتيح محافظ المتصفح المرتبطة، لا التسجيل. وهو مشروح في [توقيع المفاتيح المرتبطة](/developer-guide/linked-key-signing).

## المنصات والجهات الحافظة {#exchanges}

المحفظة الساخنة حساب عادي: قبل أول عملية سحب تحتاج إلى مفتاح ما بعد كمومي مسجَّل، وكل سحب بعد ذلك يُوقَّع هجينًا.

- سجّل عنوان كل محفظة ساخنة مرة واحدة، مع إثبات الحيازة (`ensurePqcRegistered`، أو `register-key-v2 ... --pqc-key`). ويجب أن يكون المفتاح هو الذي ستحتفظ به خدمة التوقيع لديك.
- احتفظ بالمفتاح السري ما بعد الكمومي بالعناية نفسها التي تحتفظ بها بالمفتاح الكلاسيكي. فالمفتاح الذي ينشئه `gen-key` أو `generatePqcKeypair()` لا يوجد إلا حيث خزّنته. أما المفتاح المشتق بـ `derivePqcCanonical(address, mnemonic)` فيمكن إعادة بنائه من العبارة.
- تحقق من `possession_proven: true` في `GET /qorechain/pqc/v1/account/<address>` بعد التسجيل، قبل أن تفتح الإيداع أو السحب على العنوان.
- لا تسجّل مرة أخرى إذا أبلغت الدالة المساعدة `already registered`. وإذا أبلغت عدم تطابق، فتوقف واعرف أي مفتاح على السلسلة قبل أن تبدّل.
- لبقية التكامل (اكتشاف الإيداعات والملاحظات (memos) والرسوم)، انظر [دليل المنصات وجهات التكامل](/developer-guide/exchange-integration).

## ذات صلة

- [التوقيع ما بعد الكمومي](/developer-guide/post-quantum-signing)
- [أوامر المعاملات](/cli-reference/transaction-commands)
- [حسابات SDK وتوقيع PQC](/sdk/concepts/accounts-pqc)
