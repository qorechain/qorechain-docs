---
slug: /developer-guide/key-registration
title: Post-Quanten-Schlüssel registrieren und nachweisen
sidebar_label: Anleitung zur Schlüsselregistrierung
---

# Post-Quanten-Schlüssel registrieren und nachweisen

Jedes Konto, das Transaktionen auf der Cosmos-Lane sendet, braucht einen on-chain registrierten Post-Quanten-Schlüssel (ML-DSA-87). Diese Seite führt durch jeden Ausgangspunkt: ein neues Konto, ein Konto, das bereits einen Schlüssel hat, ein Vesting- oder Multisig-Konto und einen Schlüssel, der nicht mehr passt. Wie das Signieren selbst funktioniert, steht unter [Post-Quanten-Signierung](/developer-guide/post-quantum-signing).

:::note Welches Netzwerk was tut
Der **Besitznachweis** (eine Signatur des neuen Schlüssels, die mit der Registrierung gesendet wird) ist für jede neue Registrierung in beiden Netzwerken **erforderlich**: im Testnet `qorechain-diana` seit v3.3.0 und im Mainnet `qorechain-vladi` ab v3.3.0 (Höhe 4,881,500). Er kostet etwa 46.000 Gas, und derselbe Befehl funktioniert überall. Früher registrierte Schlüssel funktionieren ohne Frist weiter.
:::

## Ihren Fall finden {#find-your-case}

Sehen Sie zuerst nach, was die Chain für Ihre Adresse enthält:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Was Sie sehen | Was zu tun ist |
| --- | --- |
| Kein Schlüssel registriert | [Ersten Schlüssel registrieren](#first-registration) |
| Ein Schlüssel, und es ist der, den Ihre Wallet oder Schlüsseldatei enthält | Nichts zu registrieren. Siehe [Nachweisen](#prove), wenn `possession_proven` den Wert `false` hat |
| Ein Schlüssel, aber Ihre Wallet oder Ihr Tool leitet einen anderen ab | [Der Schlüssel passt nicht](#mismatch) |

Eine zweite Registrierung ist nie nötig. Eine Registrierung, die für ein Konto gesendet wird, das bereits einen Schlüssel hat, wird abgelehnt (`pqc`-Code 7, oder Code 234, wenn sie klassisch signiert war). Wenn der registrierte Schlüssel Ihrer ist, werten Sie das als Erfolg und machen Sie weiter.

## Ersten Schlüssel registrieren {#first-registration}

Bevor Sie beginnen, braucht das Konto ein ausgebbares QOR-Guthaben für die Gebühr. Bei `--gas 600000` beträgt die Mindestgebühr 60000 uqor (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Diese erste Registrierung ist die einzige Transaktion auf der Cosmos-Lane, die klassisch signiert wird. Ab dann ist jede Transaktion auf der Cosmos-Lane hybrid signiert (`qorechaind tx pqc cosign`, oder eine Wallet oder ein SDK, das das für Sie erledigt).

**Sichern Sie den Schlüssel.** Ein mit `gen-key` erzeugter Schlüssel ist zufällig und existiert nur in seiner Datei. Wenn Sie einen Schlüssel wollen, den Sie aus Ihrer Mnemonic wiederherstellen können, verwenden Sie in Schritt 1 `recover-key` statt `gen-key` (siehe [Ableitung und Wiederherstellung](/developer-guide/post-quantum-signing#key-derivation)).

QoreX und die SDKs registrieren für Sie. Rufen Sie in den SDKs `ensurePqcRegistered` auf (`ensure_pqc_registered` in Python, `EnsurePQCRegistered` in Go): Es tut nichts, wenn Ihr Schlüssel bereits registriert ist, und hängt den Nachweis an, wenn es registriert. Funktionierende Beispiele finden Sie unter [Mit dem SDK registrieren](#sdk) (SDK 0.16.1 und neuer).

## Mit dem SDK registrieren {#sdk}

Die folgenden Beispiele verwenden die SDKs 0.16.1 (`@qorechain/sdk` auf npm, `qorechain-sdk` auf PyPI, `github.com/qorechain/qorechain-sdk/packages/go` als Go-Modul). Jedes Beispiel wurde am 21. Dezember 2026 gegen das Testnet `qorechain-diana` ausgeführt, mit eigens für den Test angelegten Konten, die mit je 1 QOR finanziert waren. Die Phrase wird aus der Umgebungsvariable `MNEMONIC` gelesen: Schreiben Sie nie eine Phrase in den Quellcode.

Der Helfer erledigt in einem Aufruf vier Dinge: Er liest das Konto, sendet die Registrierung **mit ihrem Besitznachweis** nur, wenn das Konto keinen Schlüssel hat, tut nichts, wenn Ihr Schlüssel bereits vorhanden ist, und lehnt ab (und sendet nichts), wenn ein anderer Schlüssel vorhanden ist.

### Frisches Konto, dann derselbe Aufruf noch einmal {#sdk-fresh}

Bei einem frischen Konto ist die Registrierung die erste Transaktion. Führen Sie dasselbe Programm ein zweites Mal aus, und es ist idempotent.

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

Erster Lauf, dann zweiter Lauf (Adressen gekürzt):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

Danach zeigte `GET /qorechain/pqc/v1/account/<address>` bei Höhe 12210371 `possession_proven: true`.

**Python** (`pip install qorechain-sdk==0.16.1`, Importname `qorsdk`). Dieselbe Datei zeigt auch den Fall eines abweichenden Schlüssels:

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

Erneut ausführen: Die erste Zeile lautet `already registered`.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go` liest Kontonummer und Sequenz:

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

Erneut ausführen: Die erste Zeile lautet `already registered`.

### Der Schlüssel on-chain ist nicht Ihrer (Abweichung) {#sdk-mismatch}

Hat das Konto bereits einen Schlüssel und Sie bieten einen anderen an, wirft der Helfer, bevor er etwas sendet. In TypeScript ist der Fehler `PqcKeyMismatchError`. Er trägt `address`, `registeredPublicKey` und `publicKey`, und sein `kind` ist `pqc_key_mismatch`. Die TypeScript-Beispiele, die `./lib.mjs` importieren (hier die Rotation und der Durchgang zu Code 231), verwenden diesen Helfer, der daneben als `lib.mjs` gespeichert wird:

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

Eine Abweichung ist ein Anlass zur Rotation, nie zu einer erneuten Registrierung: siehe nächster Abschnitt.

### Zum kanonischen Schlüssel rotieren {#sdk-rotate}

Ein Konto, dessen Phrase mit Großbuchstaben, zusätzlichen Leerzeichen oder Vollbreite-Zeichen eingegeben wurde, erhielt einen Schlüssel, der aus der Phrase **wie eingegeben** abgeleitet wurde (die Rohschreibweise). Die klassische Adresse ist für jede Schreibweise dieselbe, nur der Post-Quanten-Schlüssel unterscheidet sich. Die heutigen Tools verwenden die kanonische Form (Kleinbuchstaben, einzelne Leerzeichen), leiten also einen anderen Schlüssel ab, und jede hybride Transaktion schlägt fehl (`pqc`-Code 21). Das SDK ermittelt, welche Ableitung registriert ist, und baut die Rotation. Der **alte** Schlüssel signiert die Rotationstransaktion, denn er bleibt der registrierte Schlüssel, bis die Rotation greift.

Für den Test registrierte das Konto zuerst seinen Schlüssel in Rohschreibweise (so, wie es ein älteres Tool getan hätte). Dann:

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

Lautet die Antwort `legacy`, stammt der Schlüssel von einem alten Tool, das allein aus der Phrase ableitete: Rotieren Sie mit `rotatePqcKeyMsgFromMnemonic` (TypeScript) und nennen Sie `oldDerivation: "bridge"`, oder mit der CLI `--old-derivation bridge` (siehe [Der Schlüssel passt nicht](#mismatch)). Lautet die Antwort `unknown`, stammt der Schlüssel von anderswo (eine andere Phrase, ein Wiederherstellungscode oder eine `gen-key`-Datei): Signieren Sie mit dieser Quelle.

## Vesting- und andere Konten, die ohne Schlüssel starten {#keyless}

Vesting-Konten und andere Konten, die finanziert wurden, ohne je eine Transaktion zu senden, haben keinen registrierten Schlüssel. **Ihre erste Transaktion muss die Schlüsselregistrierung sein.** Alles andere wird mit `pqc`-Code 8 abgelehnt (oder mit Code 20, wenn es eine Post-Quanten-Signatur trug, die nichts verifizieren kann).

- Die Gebühr muss aus **ausgebbaren** Coins stammen. Coins, die noch durch einen Vesting-Plan gesperrt sind, können keine Gebühren bezahlen. Wenn das gesamte Guthaben gesperrt ist, senden Sie dem Konto zuerst einen kleinen QOR-Betrag und registrieren Sie dann.
- Registrieren Sie, bevor Sie delegieren, Unjail ausführen, Belohnungen einfordern oder abstimmen wollen. Ab v3.3.0 braucht auch `MsgUnjail` einen registrierten Schlüssel: Ein inhaftierter Validator-Operator registriert zuerst und führt dann den Unjail mit einer hybriden Signatur aus.

Was zu tun ist, der Reihe nach:

1. Prüfen Sie das Konto: `GET /qorechain/pqc/v1/account/<address>` antwortet mit `"found": false`, wenn es keinen Schlüssel gibt.
2. Stellen Sie sicher, dass das Konto **ausgebbares** QOR hält, genug für die Registrierungsgebühr (60000 uqor bei `--gas 600000`).
3. Registrieren Sie mit dem eigenen Schlüssel des Kontos, mit dem Nachweis: [die CLI](#first-registration) oder [ein SDK](#sdk-fresh). Die Registrierung ist die eine Transaktion, die klassisch signiert werden darf.
4. Erst dann delegieren, abstimmen, Unjail ausführen oder senden. Von da an ist jede Transaktion hybrid.

Ich habe die Ablehnung an einem einfachen Konto geprüft, das nie eine Transaktion gesendet hatte ([Code 8](#walk-8)). Ein Vesting-Konto selbst habe ich nicht getestet.

### Multisig-Konten {#multisig}

Jedes Mitglied des Multisig registriert zuerst **seinen eigenen** Schlüssel von seinem eigenen Konto aus, wie oben. Erst dann kann die Post-Quanten-Mitgliedermenge des Multisig registriert werden. Siehe [Multisig ab Chain v3.2.7](/developer-guide/post-quantum-signing#v327).

## Einen ohne Nachweis registrierten Schlüssel nachweisen (v3.3.0, Testnet) {#prove}

Schlüssel, die ohne Nachweis registriert wurden, funktionieren weiter. Sie zeigen `possession_proven: false`. Sie können einen nachweisen, ohne ihn zu ändern:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Der Befehl verweigert das Signieren, wenn der lokale Schlüssel nicht der registrierte ist.

Derselbe Nachweis aus einem SDK (0.16.1). Der Helfer liest das Konto, sendet nichts, wenn `possession_proven` bereits `true` ist, lehnt ab, wenn der registrierte Schlüssel nicht der ist, den Sie halten, und sendet den Nachweis andernfalls als hybride Transaktion. Gegen ein Konto ausgeführt, das mit einem Nachweis registriert wurde, antwortet er wie folgt (unter v3.3.0 trägt jede neue Registrierung einen Nachweis, ich konnte im Testnet also keinen unbewiesenen Schlüssel erzeugen, um den sendenden Zweig auszuführen):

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

Alle drei gaben `already proven, nothing sent` aus. `buildProvePqcKeyPossessionMsg` (TypeScript), `build_prove_pqc_key_possession_msg` (Python) und `messages.BuildProvePQCKeyPossessionMsg` (Go) bauen allein die Nachricht, falls Sie sie in Ihre eigene Transaktion legen wollen.

Der oben beschriebene Befehl `qorechaind tx pqc prove-key` ist aus dem CLI-Quellcode dokumentiert und wurde für diese Seite nicht ausgeführt.

## Der Schlüssel passt nicht {#mismatch}

Ihr Tool leitet einen Schlüssel ab, der vom registrierten abweicht, und jede hybride Transaktion schlägt fehl (`pqc`-Code 21 oder ein Mismatch-Fehler eines SDK). **Registrieren Sie nicht erneut.** Rotieren Sie vom alten zum neuen Schlüssel. Sie müssen den alten Schlüssel erzeugen können.

| Warum der Schlüssel abweicht | Der alte Schlüssel ist | Weiterer Weg |
| --- | --- | --- |
| Von einem alten Tool registriert, das allein aus der Mnemonic ableitete | die `bridge`-Ableitung | Mit `--old-derivation bridge` rotieren (unten) |
| Aus einer Mnemonic registriert, die mit Großbuchstaben, zusätzlichen Leerzeichen oder Vollbreite-Zeichen eingegeben wurde | aus der Phrase abgeleitet, genau wie eingegeben | Verwenden Sie die SDK-Helfer unten; geben Sie die Phrase so ein, wie sie damals eingegeben wurde |
| Aus einer zufälligen Schlüsseldatei (`gen-key`) registriert | nur in dieser Datei | Signieren Sie mit dieser Datei. Ohne sie lässt sich der Schlüssel nicht wiederherstellen |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Nennen Sie `--old-derivation` immer selbst (`bridge` oder `adapter`).

**Schreibweise der Mnemonic.** Die kanonische Form einer Mnemonic sind ihre Wörter in Kleinbuchstaben, getrennt durch einzelne Leerzeichen. Das `qorechaind` von v3.3.0 wandelt Ihre Eingabe in diese Form um und kann daher keinen Schlüssel wiederherstellen, der aus einer anderen Schreibweise abgeleitet wurde. Die SDKs können das ab 0.16.1: `detectPqcDerivation` sagt, welche Ableitung den registrierten Schlüssel erzeugt hat (`canonical`, `raw-spelling`, `legacy` oder `unknown`), und `rotatePqcKeyMsgFromRawSpelling` baut die Rotation zum kanonischen Schlüssel. `unknown` bedeutet nicht, dass der Schlüssel verloren ist: Es kann eine spätere Generation oder ein Schlüssel der Pfadregel sein. Ab SDK 0.17.0 durchsucht `resolvePqcKey` [beide Ableitungsregeln](/sdk/concepts/accounts-pqc#pqc-derivation-rules).

:::warning Eine Rotation widerruft Ihre delegierten Berechtigungen (v3.3.0)
Wenn ein Konto seinen Post-Quanten-Schlüssel rotiert, werden **jeder von ihm erteilte Authz-Grant und jede Gebührenerlaubnis sowie jeder verknüpfte Schlüssel in derselben Transaktion widerrufen** (Testnet seit v3.3.0). Notieren Sie sie vor der Rotation und richten Sie sie danach neu ein. Rotieren ist nicht dasselbe wie Unbonding: Gestakte Coins bleiben unberührt.
:::

## Ablehnungen und was zu tun ist {#refusals}

| Ablehnung | Was sie bedeutet | Lösung |
| --- | --- | --- |
| `pqc` 8 | Kein registrierter Schlüssel, und die Transaktion hat keine Post-Quanten-Signatur | [Zuerst registrieren](#first-registration) |
| `pqc` 20 | Ein registrierter Schlüssel, aber keine Post-Quanten-Signatur; oder eine Signatur von einem Konto ohne Schlüssel | Mit `cosign` oder einer hybridfähigen Wallet signieren; wenn es keinen Schlüssel gibt, registrieren |
| `pqc` 21 | Die Post-Quanten-Signatur wurde nicht verifiziert | Siehe [Fehlerbehebung Code 21](/developer-guide/post-quantum-signing#code-21); wenn der Schlüssel abweicht, [rotieren](#mismatch) |
| `pqc` 231 | Der Besitznachweis fehlt oder verifiziert nicht. Ein fehlender Besitznachweis wird abgelehnt, bevor er in einen Block gelangt, daher wird keine Gebühr berechnet. Ein ungültiger Nachweis, der in einen Block gelangt, wird mit `pqc`-Code 231 abgelehnt, und die Gebühr wird berechnet. | Verwenden Sie `register-key-v2 ... --pqc-key <name>` mit demselben Schlüssel, auf derselben Chain und vom selben Konto; aktualisieren Sie ein SDK, das keinen Nachweis sendet. Senden Sie dieselbe Transaktion nicht erneut |
| `pqc` 7 oder 234 | Das Konto hat bereits einen Schlüssel | Nichts zu registrieren; wenn der Schlüssel abweicht, [rotieren](#mismatch) |
| `pqc` 232 | Dieses Konto hat diesen Schlüssel früher schon verwendet | Erzeugen Sie einen neuen Schlüssel; ausgemusterte Schlüssel können nicht zurückkehren |
| `abstractaccount` 11 | Ein verknüpfter Browser-Wallet-Schlüssel hat das Falsche signiert: einen veralteten Zähler oder einen bloßen Digest, wo das Netzwerk die lesbare Autorisierung verlangt (Testnet, MetaMask-Schlüssel) | Lesen Sie den aktuellen Zähler des Schlüssels und lassen Sie die Wallet-Builder das Netzwerk fragen (`rest` übergeben), dann signieren Sie erneut |

## Eine hybride Transaktion Schritt für Schritt signieren {#hybrid-recipe}

Jede Transaktion auf der Cosmos-Lane außer der ersten Registrierung trägt zwei Signaturen. Die Reihenfolge ist wichtig, denn die zweite Signatur deckt die erste ab:

1. Kodieren Sie den Body **ohne** die Post-Quanten-Erweiterung (die Bytes heißen `B0`) und die Auth-Info (`A`).
2. ML-DSA-87 signiert die Sign-Bytes, die aus der Chain-ID, `B0` und `A` gebaut werden. Das Testnet verifiziert die v2-Form: `"qorechain-pqc-hybrid-v2"`, dann die Chain-ID, `B0` und `A`, jeweils mit vorangestellter Länge. Fragen Sie das Netzwerk, welche Form es verwendet (`GET /qorechain/pqc/v1/protocol_features`, Funktion `pqc-sign-bytes-v2`); das SDK erledigt dies für Sie, wenn Sie `rest` übergeben.
3. Legen Sie diese Signatur in die Erweiterung `PQCHybridSignature` (`/qorechain.pqc.v1.PQCHybridSignature`) und hängen Sie sie an den Body. Das ist der **endgültige Body**.
4. secp256k1 signiert das übliche `SIGN_MODE_DIRECT`-Signaturdokument des **endgültigen** Bodys, von `A`, der Chain-ID und der Kontonummer. Diese Signatur kommt in die Liste `signatures` der Transaktion.

Die Post-Quanten-Signatur deckt also nie ihre eigene Erweiterung ab, und die klassische Signatur deckt die Erweiterung ab. Ändern Sie den Body nach Schritt 4, brechen beide Signaturen.

`buildHybridTx` erledigt die vier Schritte. Das folgende Skript baut eine Bank-Überweisung von einem Konto mit Schlüssel, zeigt, dass die ML-DSA-Signatur über `B0` und `A` verifiziert, sendet die Rohbytes und liest die Transaktion zurück:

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

Auf der Kommandozeile erledigt `qorechaind tx pqc cosign` dasselbe für eine erzeugte Transaktion. Für mehrere Signierende mit verschiedenen Schlüsseln siehe [Post-Quanten-Signierung](/developer-guide/post-quantum-signing).

## Fehler im Durchgang {#error-walkthrough}

Jede der folgenden Ablehnungen wurde am 21. Dezember 2026 im Testnet von einem Testkonto aus ausgelöst. Das SDK wirft die Antwort der Chain mit Code und Codespace.

### Code 8: noch kein Schlüssel, aber keine Registrierung {#walk-8}

Ein Konto ohne registrierten Schlüssel sendet eine Bank-Überweisung. Sie trägt keine Post-Quanten-Signatur, und nur die Registrierung darf das. Der folgende Client hat kein `pqcKeypair`, signiert also klassisch:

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

Lösung: zuerst registrieren (`ensurePqcRegistered`). In meinem Lauf änderte sich das Guthaben des Kontos bei dieser Ablehnung nicht.

### Code 20: ein Schlüssel existiert, die Erweiterung fehlt {#walk-20}

Das Konto hat einen registrierten Schlüssel, aber der Client ist ohne `pqcKeypair` gebaut, die Transaktion hat also keine Hybrid-Erweiterung:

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

Lösung: Übergeben Sie `pqcKeypair` an `connectTx` oder signieren Sie mit `cosign`.

### Code 231: der Nachweis verifiziert nicht {#walk-231}

Eine Registrierung, deren Nachweis von einem anderen Schlüssel signiert wurde als dem zu registrierenden. Der SDK-Helfer `ensurePqcRegistered` prüft den Nachweis lokal und würde dies nie senden, daher baut das Beispiel die Nachricht von Hand und sendet sie klassisch (was für die Registrierung erlaubt ist):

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

Die Transaktion gelangte in einen Block, und das Guthaben des Kontos sank um die Gebühr von 60000 uqor, wie die Tabelle unter [Ablehnungen und was zu tun ist](#refusals) sagt. Lösung: Signieren Sie den Nachweis mit dem Schlüssel, den Sie registrieren, für dieselbe Chain und dasselbe Konto, und senden Sie dieselbe Transaktion nicht erneut.

### Abweichung und Schreibweise der Mnemonic {#walk-mismatch}

Ein anderer Schlüssel on-chain wird vom SDK abgefangen, bevor es etwas sendet: siehe [Der Schlüssel on-chain ist nicht Ihrer](#sdk-mismatch). Eine Phrase in anderer Schreibweise erscheint in `detectPqcDerivation` als `raw-spelling`: siehe [Zum kanonischen Schlüssel rotieren](#sdk-rotate).

### Code 11 {#walk-11}

`abstractaccount` Code 11 gehört zu verknüpften Browser-Wallet-Schlüsseln, nicht zur Registrierung. Er wird unter [Signieren mit verknüpften Schlüsseln](/developer-guide/linked-key-signing) behandelt.

## Börsen und Verwahrer {#exchanges}

Eine Hot Wallet ist ein gewöhnliches Konto: Vor ihrer ersten Auszahlung braucht sie einen registrierten Post-Quanten-Schlüssel, und jede Auszahlung danach wird hybrid signiert.

- Registrieren Sie jede Hot-Wallet-Adresse einmal, mit dem Besitznachweis (`ensurePqcRegistered` oder `register-key-v2 ... --pqc-key`). Der Schlüssel muss der sein, den Ihr Signierdienst halten wird.
- Bewahren Sie den geheimen Post-Quanten-Schlüssel mit derselben Sorgfalt auf wie den klassischen. Ein mit `gen-key` oder `generatePqcKeypair()` erzeugter Schlüssel existiert nur dort, wo Sie ihn gespeichert haben. Ein mit `derivePqcCanonical(address, mnemonic)` abgeleiteter Schlüssel lässt sich aus der Phrase neu aufbauen.
- Prüfen Sie nach der Registrierung `possession_proven: true` bei `GET /qorechain/pqc/v1/account/<address>`, bevor Sie Einzahlungen oder Auszahlungen auf der Adresse öffnen.
- Registrieren Sie nicht erneut, wenn der Helfer `already registered` meldet. Meldet er eine Abweichung, halten Sie an und finden Sie heraus, welcher Schlüssel on-chain ist, bevor Sie rotieren.
- Für den Rest einer Integration (Einzahlungserkennung, Memos, Gebühren) siehe [Exchange- & Integrator-Leitfaden](/developer-guide/exchange-integration).

## Siehe auch

- [Post-Quanten-Signierung](/developer-guide/post-quantum-signing)
- [Transaktionsbefehle](/cli-reference/transaction-commands)
- [SDK-Konten und PQC-Signierung](/sdk/concepts/accounts-pqc)
