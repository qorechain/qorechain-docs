---
slug: /developer-guide/key-registration
title: Înregistrarea și dovedirea cheii post-cuantice
sidebar_label: Ghid de înregistrare a cheii
---

# Înregistrarea și dovedirea cheii post-cuantice

Fiecare cont care trimite tranzacții pe lane-ul Cosmos are nevoie de o cheie post-cuantică (ML-DSA-87) înregistrată on-chain. Această pagină parcurge fiecare punct de plecare: un cont nou, un cont care are deja o cheie, un cont cu vesting sau multisig și o cheie care nu se mai potrivește. Despre cum funcționează semnarea în sine, vezi [Semnare post-cuantică](/developer-guide/post-quantum-signing).

:::note Ce face fiecare rețea
**Dovada deținerii** (o semnătură făcută de noua cheie, trimisă odată cu înregistrarea) este **obligatorie** pentru fiecare înregistrare nouă pe ambele rețele: pe testnet-ul `qorechain-diana` din v3.3.0 și pe mainnet-ul `qorechain-vladi` de la v3.3.0 (înălțimea 4,881,500). Costă aproximativ 46,000 de gaz, iar aceeași comandă funcționează peste tot. Cheile înregistrate anterior continuă să funcționeze, fără termen limită.
:::

## Găsiți cazul dumneavoastră {#find-your-case}

Mai întâi vedeți ce păstrează lanțul pentru adresa dumneavoastră:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Ce vedeți | Ce faceți |
| --- | --- |
| Nicio cheie înregistrată | [Înregistrați prima cheie](#first-registration) |
| O cheie, și este cea pe care o deține portofelul sau fișierul dumneavoastră de chei | Nu aveți nimic de înregistrat. Vezi [dovediți-o](#prove) dacă `possession_proven` este `false` |
| O cheie, dar portofelul sau instrumentul dumneavoastră derivă alta | [Cheia nu se potrivește](#mismatch) |

Nu este niciodată nevoie să înregistrați a doua oară. O înregistrare trimisă pentru un cont care are deja o cheie este refuzată (`pqc` codul 7, sau codul 234 dacă a fost semnată clasic). Dacă cheia înregistrată este a dumneavoastră, considerați asta un succes și mergeți mai departe.

## Înregistrați prima cheie {#first-registration}

Înainte de a începe, contul are nevoie de un sold de QOR disponibil pentru comision. La `--gas 600000`, comisionul minim este 60000 uqor (0.06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Această primă înregistrare este singura tranzacție de pe lane-ul Cosmos care este semnată clasic. De atunci încolo, fiecare tranzacție de pe lane-ul Cosmos este semnată hibrid (`qorechaind tx pqc cosign`, sau un portofel ori un SDK care o face pentru dumneavoastră).

**Faceți o copie de rezervă a cheii.** O cheie creată cu `gen-key` este aleatorie și există doar în fișierul ei. Dacă doriți o cheie pe care o puteți reconstrui din mnemonic, folosiți `recover-key` în loc de `gen-key` la pasul 1 (vezi [derivarea și recuperarea](/developer-guide/post-quantum-signing#key-derivation)).

QoreX și SDK-urile înregistrează pentru dumneavoastră. În SDK-uri apelați `ensurePqcRegistered` (`ensure_pqc_registered` în Python, `EnsurePQCRegistered` în Go): nu face nimic când cheia dumneavoastră este deja înregistrată și atașează dovada atunci când înregistrează. Exemple funcționale se găsesc în [Înregistrarea cu SDK-ul](#sdk) (SDK 0.16.1 și ulterior).

## Înregistrarea cu SDK-ul {#sdk}

Exemplele de mai jos folosesc SDK-urile 0.16.1 (`@qorechain/sdk` pe npm, `qorechain-sdk` pe PyPI, `github.com/qorechain/qorechain-sdk/packages/go` ca modul Go). Fiecare exemplu a fost rulat pe testnet-ul `qorechain-diana` la 21 decembrie 2026, cu conturi create pentru test și alimentate cu câte 1 QOR. Fraza este citită din variabila de mediu `MNEMONIC`: nu scrieți niciodată o frază în codul sursă.

Helperul face patru lucruri într-un singur apel: citește contul, trimite înregistrarea **cu dovada deținerii** doar dacă contul nu are nicio cheie, nu face nimic dacă cheia dumneavoastră este deja acolo și refuză (fără a trimite nimic) dacă acolo se află o cheie diferită.

### Cont nou, apoi același apel din nou {#sdk-fresh}

Pentru un cont nou, înregistrarea este prima tranzacție. Rulați același program a doua oară și este idempotent.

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

Prima rulare, apoi a doua rulare (adrese scurtate):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

După aceea, `GET /qorechain/pqc/v1/account/<address>` a arătat `possession_proven: true` la înălțimea 12210371.

**Python** (`pip install qorechain-sdk==0.16.1`, nume de import `qorsdk`). Același fișier arată și cazul de nepotrivire:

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

Rulați din nou: prima linie afișează `already registered`.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go` citește numărul contului și secvența:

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

Rulați din nou: prima linie afișează `already registered`.

### Cheia din lanț nu este a dumneavoastră (nepotrivire) {#sdk-mismatch}

Când contul are deja o cheie și oferiți alta, helperul aruncă o eroare înainte de a trimite ceva. În TypeScript eroarea este `PqcKeyMismatchError`. Ea conține `address`, `registeredPublicKey` și `publicKey`, iar `kind` este `pqc_key_mismatch`. Exemplele TypeScript care importă `./lib.mjs` (aici, rotația și parcurgerea codului 231) folosesc acest helper, salvat lângă ele ca `lib.mjs`:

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

O nepotrivire este un semnal să rotiți, niciodată să înregistrați din nou: vezi secțiunea următoare.

### Rotiți către cheia canonică {#sdk-rotate}

Un cont a cărui frază a fost scrisă cu majuscule, spații în plus sau caractere full-width a primit o cheie derivată din fraza **așa cum a fost scrisă** (ortografia brută). Adresa clasică este aceeași pentru orice ortografie, doar cheia post-cuantică diferă. Instrumentele de azi folosesc forma canonică (litere mici, spații simple), deci derivă altă cheie și fiecare tranzacție hibridă eșuează (`pqc` codul 21). SDK-ul află ce derivare este înregistrată și construiește rotația. Cheia **veche** semnează tranzacția de rotație, pentru că rămâne cheia înregistrată până când rotația este aplicată.

Pentru test, contul a înregistrat mai întâi cheia sa cu ortografie brută (așa cum ar fi făcut un instrument mai vechi). Apoi:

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

Dacă răspunsul este `legacy`, cheia provine de la un instrument vechi care deriva doar din frază: rotiți cu `rotatePqcKeyMsgFromMnemonic` (TypeScript) și numiți `oldDerivation: "bridge"`, sau cu CLI-ul `--old-derivation bridge` (vezi [cheia nu se potrivește](#mismatch)). Dacă răspunsul este `unknown`, cheia provine din altă parte (altă frază, un cod de recuperare sau un fișier `gen-key`): semnați cu acea sursă.

## Vesting și alte conturi care pornesc fără cheie {#keyless}

Conturile cu vesting și alte conturi care au fost alimentate fără să fi trimis vreodată o tranzacție nu au nicio cheie înregistrată. **Prima lor tranzacție trebuie să fie înregistrarea cheii.** Orice altceva este refuzat cu `pqc` codul 8 (sau codul 20 dacă a purtat o semnătură post-cuantică pe care nimic nu o poate verifica).

- Comisionul trebuie să provină din monede **disponibile**. Monedele încă blocate de un program de vesting nu pot plăti comisioane. Dacă tot soldul este blocat, trimiteți mai întâi contului o sumă mică de QOR, apoi înregistrați.
- Înregistrați înainte de a plănui să delegați, să faceți unjail, să revendicați sau să votați. Pe v3.3.0, `MsgUnjail` are nevoie și el de o cheie înregistrată: un operator de validator aflat în jail înregistrează mai întâi, apoi face unjail cu o semnătură hibridă.

Ce trebuie făcut, în ordine:

1. Verificați contul: `GET /qorechain/pqc/v1/account/<address>` răspunde `"found": false` când nu există nicio cheie.
2. Asigurați-vă că contul deține QOR **disponibil**, suficient pentru comisionul de înregistrare (60000 uqor la `--gas 600000`).
3. Înregistrați cu propria cheie a contului, cu dovada: [CLI-ul](#first-registration) sau [un SDK](#sdk-fresh). Înregistrarea este singura tranzacție care poate fi semnată clasic.
4. Abia apoi delegați, votați, faceți unjail sau trimiteți. De acum încolo fiecare tranzacție este hibridă.

Am verificat refuzul pe un cont simplu care nu trimisese niciodată o tranzacție ([codul 8](#walk-8)). Nu am testat un cont de vesting propriu-zis.

### Conturi multisig {#multisig}

Fiecare membru al multisig-ului își înregistrează mai întâi **propria** cheie din propriul cont, ca mai sus. Abia apoi poate fi înregistrat setul post-cuantic de membri al multisig-ului. Vezi [multisig în lanțul v3.2.7](/developer-guide/post-quantum-signing#v327).

## Dovediți o cheie înregistrată fără dovadă (v3.3.0, testnet) {#prove}

Cheile înregistrate fără dovadă continuă să funcționeze. Ele arată `possession_proven: false`. O puteți dovedi fără a o schimba:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Comanda refuză să semneze dacă cheia locală nu este cea înregistrată.

Aceeași dovadă dintr-un SDK (0.16.1). Helperul citește contul, nu trimite nimic când `possession_proven` este deja `true`, refuză când cheia înregistrată nu este cea pe care o dețineți și, în rest, trimite dovada ca tranzacție hibridă. Rulat pe un cont care a fost înregistrat cu o dovadă, răspunde astfel (pe v3.3.0 fiecare înregistrare nouă poartă o dovadă, așa că nu am putut produce o cheie nedovedită pe care să rulez ramura de trimitere pe testnet):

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

Toate trei au afișat `already proven, nothing sent`. `buildProvePqcKeyPossessionMsg` (TypeScript), `build_prove_pqc_key_possession_msg` (Python) și `messages.BuildProvePQCKeyPossessionMsg` (Go) construiesc doar mesajul, dacă doriți să îl puneți în propria tranzacție.

Comanda `qorechaind tx pqc prove-key` de mai sus este documentată din codul sursă al CLI-ului și nu a fost rulată pentru această pagină.

## Cheia nu se potrivește {#mismatch}

Instrumentul dumneavoastră derivă o cheie diferită de cea înregistrată, iar fiecare tranzacție hibridă eșuează (`pqc` codul 21, sau o eroare de nepotrivire dintr-un SDK). **Nu înregistrați din nou.** Rotiți de la cheia veche la cea nouă. Trebuie să puteți produce cheia veche.

| De ce diferă cheia | Cheia veche este | Calea de urmat |
| --- | --- | --- |
| Înregistrată de un instrument vechi care deriva doar din mnemonic | derivarea `bridge` | Rotiți cu `--old-derivation bridge` (mai jos) |
| Înregistrată dintr-un mnemonic scris cu majuscule, spații în plus sau caractere full-width | derivată din fraza exact așa cum a fost scrisă | Folosiți helperele SDK de mai jos; scrieți fraza la fel cum a fost scrisă atunci |
| Înregistrată dintr-un fișier de cheie aleatorie (`gen-key`) | doar în acel fișier | Semnați cu acel fișier. Fără el cheia nu poate fi reconstruită |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Numiți întotdeauna singuri `--old-derivation` (`bridge` sau `adapter`).

**Ortografia mnemonicului.** Forma canonică a unui mnemonic este cuvintele sale cu litere mici, separate prin spații simple. `qorechaind` v3.3.0 convertește ce îi furnizați la acea formă, deci nu poate reconstrui o cheie care a fost derivată dintr-o altă ortografie. SDK-urile pot, de la 0.16.1: `detectPqcDerivation` spune ce derivare a produs cheia înregistrată (`canonical`, `raw-spelling`, `legacy` sau `unknown`), iar `rotatePqcKeyMsgFromRawSpelling` construiește rotația către cheia canonică. `unknown` nu înseamnă că cheia este pierdută: poate fi o generație ulterioară sau o cheie a regulii căii. Din SDK 0.17.0, `resolvePqcKey` caută după [ambele reguli de derivare](/sdk/concepts/accounts-pqc#pqc-derivation-rules).

:::warning Rotirea revocă permisiunile delegate (v3.3.0)
Când un cont își rotește cheia post-cuantică, **fiecare autorizare authz și fiecare alocație de comision pe care le-a dat, precum și fiecare cheie legată, sunt revocate în aceeași tranzacție** (testnet din v3.3.0). Notați-le înainte de a rota și configurați-le din nou după aceea. Rotirea nu este același lucru cu unbonding-ul: monedele în staking nu sunt atinse.
:::

## Refuzuri și ce trebuie făcut {#refusals}

| Refuz | Ce înseamnă | Remediere |
| --- | --- | --- |
| `pqc` 8 | Nicio cheie înregistrată, iar tranzacția nu are semnătură post-cuantică | [Înregistrați mai întâi](#first-registration) |
| `pqc` 20 | O cheie înregistrată, dar nicio semnătură post-cuantică; sau o semnătură de la un cont fără cheie | Semnați cu `cosign` sau cu un portofel capabil de semnare hibridă; dacă nu există cheie, înregistrați |
| `pqc` 21 | Semnătura post-cuantică nu s-a verificat | Vezi [depanarea codului 21](/developer-guide/post-quantum-signing#code-21); dacă cheia diferă, [rotiți](#mismatch) |
| `pqc` 231 | Dovada deținerii lipsește sau nu se verifică. O dovadă a deținerii lipsă este refuzată înainte de a intra într-un bloc, deci nu se percepe niciun comision. O dovadă invalidă care ajunge într-un bloc este refuzată cu `pqc` codul 231, iar comisionul se percepe. | Folosiți `register-key-v2 ... --pqc-key <name>` cu aceeași cheie, pe același lanț și din același cont; actualizați un SDK care nu trimite nicio dovadă. Nu retrimiteți aceeași tranzacție |
| `pqc` 7 sau 234 | Contul are deja o cheie | Nu aveți nimic de înregistrat; dacă cheia diferă, [rotiți](#mismatch) |
| `pqc` 232 | Acest cont a folosit deja acea cheie | Generați o cheie nouă; cheile retrase nu pot reveni |
| `abstractaccount` 11 | O cheie de portofel de browser legată a semnat ceva greșit: un contor depășit sau un digest simplu acolo unde rețeaua cere autorizarea lizibilă (testnet, chei MetaMask) | Citiți contorul curent al cheii și lăsați constructorii portofelului să întrebe rețeaua (transmiteți `rest`), apoi semnați din nou |

## Semnați o tranzacție hibridă pas cu pas {#hybrid-recipe}

Fiecare tranzacție pe lane-ul Cosmos, cu excepția primei înregistrări, poartă două semnături. Ordinea contează, pentru că a doua semnătură o acoperă pe prima:

1. Codificați corpul **fără** extensia post-cuantică (numiți octeții `B0`) și auth info (`A`).
2. ML-DSA-87 semnează sign-bytes construiți din chain id, `B0` și `A`. Testnet-ul verifică forma v2: `"qorechain-pqc-hybrid-v2"`, apoi chain id, `B0` și `A`, fiecare precedat de lungimea sa. Întrebați rețeaua ce formă folosește (`GET /qorechain/pqc/v1/protocol_features`, funcția `pqc-sign-bytes-v2`); SDK-ul face asta pentru dumneavoastră când transmiteți `rest`.
3. Puneți acea semnătură în extensia `PQCHybridSignature` (`/qorechain.pqc.v1.PQCHybridSignature`) și atașați-o la corp. Acesta este **corpul final**.
4. secp256k1 semnează documentul de semnare obișnuit `SIGN_MODE_DIRECT` al corpului **final**, `A`, chain id și numărul contului. Această semnătură intră în lista `signatures` a tranzacției.

Astfel semnătura post-cuantică nu își acoperă niciodată propria extensie, iar semnătura clasică acoperă extensia. Dacă modificați corpul după pasul 4, ambele semnături se rup.

`buildHybridTx` face cei patru pași. Scriptul de mai jos construiește un bank send dintr-un cont care are o cheie, arată că semnătura ML-DSA se verifică peste `B0` și `A`, difuzează octeții bruți și citește tranzacția înapoi:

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

În linia de comandă, `qorechaind tx pqc cosign` face același lucru pentru o tranzacție generată. Pentru mai mulți semnatari cu chei diferite, vezi [Semnare post-cuantică](/developer-guide/post-quantum-signing).

## Parcurgerea erorilor {#error-walkthrough}

Fiecare refuz de mai jos a fost provocat pe testnet la 21 decembrie 2026 dintr-un cont de test. SDK-ul aruncă răspunsul lanțului cu codul și codespace-ul său.

### Codul 8: încă nicio cheie, dar nu o înregistrare {#walk-8}

Un cont fără cheie înregistrată trimite un bank send. Acesta nu poartă nicio semnătură post-cuantică, iar doar înregistrarea are voie să facă asta. Clientul de mai jos nu are `pqcKeypair`, deci semnează clasic:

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

Remediere: înregistrați mai întâi (`ensurePqcRegistered`). În rularea mea, soldul contului nu s-a schimbat pentru acest refuz.

### Codul 20: există o cheie, extensia lipsește {#walk-20}

Contul are o cheie înregistrată, dar clientul este construit fără `pqcKeypair`, deci tranzacția nu are extensia hibridă:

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

Remediere: transmiteți `pqcKeypair` către `connectTx` sau semnați cu `cosign`.

### Codul 231: dovada nu se verifică {#walk-231}

O înregistrare a cărei dovadă a fost semnată de o altă cheie decât cea care se înregistrează. Helperul SDK `ensurePqcRegistered` verifică dovada local și nu ar trimite niciodată așa ceva, așa că exemplul construiește mesajul manual și îl trimite clasic (ceea ce este permis pentru înregistrare):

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

Tranzacția a ajuns într-un bloc, iar soldul contului a scăzut cu comisionul de 60000 uqor, așa cum arată tabelul din [Refuzuri și ce trebuie făcut](#refusals). Remediere: semnați dovada cu cheia pe care o înregistrați, pentru același lanț și același cont, și nu retrimiteți aceeași tranzacție.

### Nepotrivire și ortografia mnemonicului {#walk-mismatch}

O cheie diferită în lanț este prinsă de SDK înainte de a trimite ceva: vezi [cheia din lanț nu este a dumneavoastră](#sdk-mismatch). O frază scrisă într-o altă ortografie apare ca `raw-spelling` în `detectPqcDerivation`: vezi [rotiți către cheia canonică](#sdk-rotate).

### Codul 11 {#walk-11}

`abstractaccount` codul 11 aparține cheilor de portofel de browser legate, nu înregistrării. Este tratat în [Semnarea cu chei legate](/developer-guide/linked-key-signing).

## Exchange-uri și custozi {#exchanges}

Un hot wallet este un cont obișnuit: înainte de prima retragere are nevoie de o cheie post-cuantică înregistrată, iar fiecare retragere de după aceea este semnată hibrid.

- Înregistrați fiecare adresă de hot wallet o singură dată, cu dovada deținerii (`ensurePqcRegistered` sau `register-key-v2 ... --pqc-key`). Cheia trebuie să fie cea pe care o va deține serviciul dumneavoastră de semnare.
- Păstrați cheia secretă post-cuantică cu aceeași grijă ca pe cea clasică. O cheie creată cu `gen-key` sau `generatePqcKeypair()` există doar acolo unde ați stocat-o. O cheie derivată cu `derivePqcCanonical(address, mnemonic)` poate fi reconstruită din frază.
- Verificați `possession_proven: true` la `GET /qorechain/pqc/v1/account/<address>` după înregistrare, înainte de a deschide depuneri sau retrageri pe adresă.
- Nu înregistrați din nou dacă helperul raportează `already registered`. Dacă raportează o nepotrivire, opriți-vă și aflați ce cheie este în lanț înainte de a rota.
- Pentru restul unei integrări (detectarea depunerilor, memo-uri, comisioane), vezi [Integrarea exchange-urilor](/developer-guide/exchange-integration).

## Conexe

- [Semnare post-cuantică](/developer-guide/post-quantum-signing)
- [Comenzi de tranzacții](/cli-reference/transaction-commands)
- [Conturi SDK și semnare PQC](/sdk/concepts/accounts-pqc)
