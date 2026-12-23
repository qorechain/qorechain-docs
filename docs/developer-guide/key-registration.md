---
slug: /developer-guide/key-registration
title: Registering and Proving Your Post-Quantum Key
sidebar_label: Key Registration Guide
---

# Registering and Proving Your Post-Quantum Key

Every account that sends Cosmos-lane transactions needs one post-quantum (ML-DSA-87) key registered on chain. This page walks through every starting point: a new account, an account that already has a key, a vesting or multisig account, and a key that no longer matches. For how signing itself works, see [Post-Quantum Signing](/developer-guide/post-quantum-signing).

:::note Which network does what
**Proof of possession** (a signature by the new key, sent with the registration) is **required** for every new registration on both networks: on the testnet `qorechain-diana` since v3.3.0 and on mainnet `qorechain-vladi` from v3.3.0 (height 4,881,500). It costs about 46,000 gas and the same command works everywhere. Keys registered earlier keep working, with no deadline.
:::

## Find your case {#find-your-case}

First look at what the chain holds for your address:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| What you see | What to do |
| --- | --- |
| No key registered | [Register your first key](#first-registration) |
| A key, and it is the one your wallet or key file holds | Nothing to register. See [prove it](#prove) if `possession_proven` is `false` |
| A key, but your wallet or tool derives a different one | [The key does not match](#mismatch) |

Registering a second time is never needed. A registration sent for an account that already has a key is refused (`pqc` code 7, or code 234 if it was signed classically). If the registered key is yours, treat that as success and carry on.

## Register your first key {#first-registration}

Before you start, the account needs a spendable QOR balance for the fee. At `--gas 600000` the minimum fee is 60000 uqor (0.06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

This first registration is the only Cosmos-lane transaction that is signed classically. From then on every Cosmos-lane transaction is hybrid-signed (`qorechaind tx pqc cosign`, or a wallet or SDK that does it for you).

**Back up the key.** A key made by `gen-key` is random and exists only in its file. If you want a key you can rebuild from your mnemonic, use `recover-key` instead of `gen-key` in step 1 (see [derivation and recovery](/developer-guide/post-quantum-signing#key-derivation)).

QoreX and the SDKs register for you. In the SDKs call `ensurePqcRegistered` (`ensure_pqc_registered` in Python, `EnsurePQCRegistered` in Go): it does nothing when your key is already registered and attaches the proof when it registers. Working examples are in [Register with the SDK](#sdk) (SDK 0.16.1 and later).

## Register with the SDK {#sdk}

The examples below use the 0.16.1 SDKs (`@qorechain/sdk` on npm, `qorechain-sdk` on PyPI, `github.com/qorechain/qorechain-sdk/packages/go` as a Go module). Every example was run against the testnet `qorechain-diana` on 21 December 2026, with accounts created for the test and funded with 1 QOR each. The phrase is read from the environment variable `MNEMONIC`: never write a phrase into source code.

The helper does four things in one call: it reads the account, sends the registration **with its proof of possession** only if the account has no key, does nothing if your key is already there, and refuses (sending nothing) if a different key is there.

### Fresh account, then the same call again {#sdk-fresh}

For a fresh account the registration is the first transaction. Run the same program a second time and it is idempotent.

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

First run, then second run (addresses shortened):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

After it, `GET /qorechain/pqc/v1/account/<address>` showed `possession_proven: true` at height 12210371.

**Python** (`pip install qorechain-sdk==0.16.1`, import name `qorsdk`). The same file also shows the mismatch case:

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

Run again: the first line reads `already registered`.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go` reads the account number and sequence:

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

Run again: the first line reads `already registered`.

### The key on chain is not yours (mismatch) {#sdk-mismatch}

When the account already has a key and you offer another one, the helper throws before it sends anything. In TypeScript the error is `PqcKeyMismatchError`. It carries `address`, `registeredPublicKey` and `publicKey`, and its `kind` is `pqc_key_mismatch`. The TypeScript examples that import `./lib.mjs` (here, the rotation and the code 231 walk-through) use this helper, saved next to them as `lib.mjs`:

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

A mismatch is a cue to rotate, never to register again: see the next section.

### Rotate to the canonical key {#sdk-rotate}

An account whose phrase was typed with capital letters, extra spaces or full-width characters got a key derived from the phrase **as typed** (the raw spelling). The classical address is the same for every spelling, only the post-quantum key differs. Today's tools use the canonical form (lower case, single spaces), so they derive another key and every hybrid transaction fails (`pqc` code 21). The SDK finds out which derivation is registered and builds the rotation. The **old** key signs the rotation transaction, because it is still the registered key until the rotation lands.

For the test, the account first registered its raw-spelling key (the way an older tool would have). Then:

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

If the answer is `legacy`, the key came from an old tool that derived from the phrase alone: rotate with `rotatePqcKeyMsgFromMnemonic` (TypeScript) and name `oldDerivation: "bridge"`, or with the CLI `--old-derivation bridge` (see [the key does not match](#mismatch)). If the answer is `unknown`, the key came from somewhere else (another phrase, a recovery code or a `gen-key` file): sign with that source.

## Vesting and other accounts that start without a key {#keyless}

Vesting accounts and other accounts that were funded without ever sending a transaction have no registered key. **Their first transaction must be the key registration.** Anything else is refused with `pqc` code 8 (or code 20 if it carried a post-quantum signature that nothing can verify).

- The fee has to come from **spendable** coins. Coins still locked by a vesting schedule cannot pay fees. If the whole balance is locked, send the account a small amount of QOR first, then register.
- Register before you plan to delegate, unjail, claim or vote. On v3.3.0, `MsgUnjail` also needs a registered key: a jailed validator operator registers first, then unjails with a hybrid signature.

What to do, in order:

1. Check the account: `GET /qorechain/pqc/v1/account/<address>` answers `"found": false` when there is no key.
2. Make sure the account holds **spendable** QOR, enough for the registration fee (60000 uqor at `--gas 600000`).
3. Register with the account's own key, with the proof: [the CLI](#first-registration) or [an SDK](#sdk-fresh). The registration is the one transaction that may be signed classically.
4. Only then delegate, vote, unjail or send. From now on every transaction is hybrid.

I checked the refusal on a plain account that had never sent a transaction ([code 8](#walk-8)). I did not test a vesting account itself.

### Multisig accounts {#multisig}

Each member of the multisig first registers **its own** key from its own account, as above. Only then can the post-quantum member set of the multisig be registered. See [chain v3.2.7 multisig](/developer-guide/post-quantum-signing#v327).

## Prove a key registered without a proof (v3.3.0, testnet) {#prove}

Keys registered without a proof keep working. They show `possession_proven: false`. You can prove one without changing it:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

The command refuses to sign if the local key is not the registered one.


The same proof from an SDK (0.16.1). The helper reads the account, sends nothing when `possession_proven` is already `true`, refuses when the registered key is not the one you hold, and otherwise sends the proof as a hybrid transaction. Run against an account that was registered with a proof, it answers as follows (on v3.3.0 every new registration carries a proof, so I could not produce an unproven key to run the sending branch on the testnet):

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

All three printed `already proven, nothing sent`. `buildProvePqcKeyPossessionMsg` (TypeScript), `build_prove_pqc_key_possession_msg` (Python) and `messages.BuildProvePQCKeyPossessionMsg` (Go) build the message alone, if you want to put it in your own transaction.

The `qorechaind tx pqc prove-key` command above is documented from the CLI source and was not run for this page.

## The key does not match {#mismatch}

Your tool derives a key that differs from the registered one, and every hybrid transaction fails (`pqc` code 21, or a mismatch error from an SDK). **Do not register again.** Rotate from the old key to the new one. You need to be able to produce the old key.

| Why the key differs | Old key is | Way forward |
| --- | --- | --- |
| Registered by an old tool that derived from the mnemonic alone | the `bridge` derivation | Rotate with `--old-derivation bridge` (below) |
| Registered from a mnemonic typed with capital letters, extra spaces or full-width characters | derived from the phrase exactly as typed | Use the SDK helpers below; type the phrase the same way it was typed then |
| Registered from a random key file (`gen-key`) | in that file only | Sign with that file. Without it the key cannot be rebuilt |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Always name `--old-derivation` yourself (`bridge` or `adapter`).

**Mnemonic spelling.** The canonical form of a mnemonic is its words in lower case, separated by single spaces. The v3.3.0 `qorechaind` converts what you give it to that form, so it cannot rebuild a key that was derived from another spelling. The SDKs can, from 0.16.1: `detectPqcDerivation` says which derivation produced the registered key (`canonical`, `raw-spelling`, `legacy` or `unknown`), and `rotatePqcKeyMsgFromRawSpelling` builds the rotation to the canonical key. `unknown` does not mean the key is lost: it can be a later generation or a path-rule key. From SDK 0.17.0, `resolvePqcKey` searches [both derivation rules](/sdk/concepts/accounts-pqc#pqc-derivation-rules).

:::warning Rotating revokes your delegated permissions (v3.3.0)
When an account rotates its post-quantum key, **every authz grant and fee allowance it gave, and every linked key, is revoked in the same transaction** (testnet since v3.3.0). Note them before you rotate and set them up again afterwards. Rotating is not the same as unbonding: staked coins are not touched.
:::

## Refusals and what to do {#refusals}

| Refusal | What it means | Fix |
| --- | --- | --- |
| `pqc` 8 | No registered key, and the transaction has no post-quantum signature | [Register first](#first-registration) |
| `pqc` 20 | A registered key but no post-quantum signature; or a signature from an account with no key | Sign with `cosign` or a hybrid-capable wallet; if there is no key, register |
| `pqc` 21 | The post-quantum signature did not verify | See [troubleshooting code 21](/developer-guide/post-quantum-signing#code-21); if the key differs, [rotate](#mismatch) |
| `pqc` 231 | The proof of possession is missing or does not verify. A missing proof of possession is refused before it enters a block, so no fee is charged. An invalid proof that reaches a block is refused with `pqc` code 231 and the fee is charged. | Use `register-key-v2 ... --pqc-key <name>` with the same key, on the same chain and from the same account; update an SDK that sends no proof. Do not resend the same transaction |
| `pqc` 7 or 234 | The account already has a key | Nothing to register; if the key differs, [rotate](#mismatch) |
| `pqc` 232 | This account used that key before | Generate a new key; retired keys cannot come back |
| `abstractaccount` 11 | A linked browser-wallet key signed the wrong thing: a stale counter, or a bare digest where the network asks for the readable authorization (testnet, MetaMask keys) | Read the key's current counter and let the wallet builders ask the network (pass `rest`), then sign again |

## Sign a hybrid transaction step by step {#hybrid-recipe}

Every Cosmos-lane transaction except the first registration carries two signatures. The order matters, because the second signature covers the first:

1. Encode the body **without** the post-quantum extension (call the bytes `B0`) and the auth info (`A`).
2. ML-DSA-87 signs the sign-bytes built from the chain id, `B0` and `A`. The testnet verifies the v2 form: `"qorechain-pqc-hybrid-v2"`, then the chain id, `B0` and `A`, each with its length in front. Ask the network which form it uses (`GET /qorechain/pqc/v1/protocol_features`, feature `pqc-sign-bytes-v2`); the SDK does this for you when you pass `rest`.
3. Put that signature into the `PQCHybridSignature` extension (`/qorechain.pqc.v1.PQCHybridSignature`) and attach it to the body. This is the **final body**.
4. secp256k1 signs the ordinary `SIGN_MODE_DIRECT` sign document of the **final** body, `A`, the chain id and the account number. That signature goes in the transaction's `signatures` list.

So the post-quantum signature never covers its own extension, and the classical signature covers the extension. Change the body after step 4 and both signatures break.

`buildHybridTx` does the four steps. The script below builds a bank send from an account that has a key, shows that the ML-DSA signature verifies over `B0` and `A`, broadcasts the raw bytes and reads the transaction back:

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

On the command line, `qorechaind tx pqc cosign` does the same for a generated transaction. For several signers with different keys, see [Post-Quantum Signing](/developer-guide/post-quantum-signing).

## Error walk-through {#error-walkthrough}

Each refusal below was provoked on the testnet on 21 December 2026 from a test account. The SDK throws the chain's answer with its code and codespace.

### Code 8: no key yet, but not a registration {#walk-8}

An account with no registered key sends a bank send. It carries no post-quantum signature, and only the registration may do that. The client below has no `pqcKeypair`, so it signs classically:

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

Fix: register first (`ensurePqcRegistered`). In my run the account's balance did not change for this refusal.

### Code 20: a key exists, the extension is missing {#walk-20}

The account has a registered key, but the client is built without `pqcKeypair`, so the transaction has no hybrid extension:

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

Fix: pass `pqcKeypair` to `connectTx`, or sign with `cosign`.

### Code 231: the proof does not verify {#walk-231}

A registration whose proof was signed by a different key than the one being registered. The SDK helper `ensurePqcRegistered` checks the proof locally and would never send this, so the example builds the message by hand and sends it classically (which is allowed for the registration):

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

The transaction reached a block and the account's balance dropped by the 60000 uqor fee, as the table in [Refusals and what to do](#refusals) says. Fix: sign the proof with the key you register, for the same chain and the same account, and do not resend the same transaction.

### Mismatch and mnemonic spelling {#walk-mismatch}

A different key on chain is caught by the SDK before it sends anything: see [the key on chain is not yours](#sdk-mismatch). A phrase typed in another spelling shows up as `raw-spelling` in `detectPqcDerivation`: see [rotate to the canonical key](#sdk-rotate).

### Code 11 {#walk-11}

`abstractaccount` code 11 belongs to linked browser-wallet keys, not to registration. It is covered in [Linked key signing](/developer-guide/linked-key-signing).

## Exchanges and custodians {#exchanges}

A hot wallet is an ordinary account: before its first withdrawal it needs a registered post-quantum key, and every withdrawal after that is hybrid-signed.

- Register each hot wallet address once, with the proof of possession (`ensurePqcRegistered`, or `register-key-v2 ... --pqc-key`). The key must be the one your signing service will hold.
- Keep the post-quantum secret key with the same care as the classical one. A key made by `gen-key` or `generatePqcKeypair()` exists only where you stored it. A key derived with `derivePqcCanonical(address, mnemonic)` can be rebuilt from the phrase.
- Check `possession_proven: true` on `GET /qorechain/pqc/v1/account/<address>` after registering, before you open deposits or withdrawals on the address.
- Do not register again if the helper reports `already registered`. If it reports a mismatch, stop and find out which key is on chain before you rotate.
- For the rest of an integration (deposit detection, memos, fees), see [Exchange Integration](/developer-guide/exchange-integration).

## Related

- [Post-Quantum Signing](/developer-guide/post-quantum-signing)
- [Transaction Commands](/cli-reference/transaction-commands)
- [SDK Accounts & PQC signing](/sdk/concepts/accounts-pqc)
