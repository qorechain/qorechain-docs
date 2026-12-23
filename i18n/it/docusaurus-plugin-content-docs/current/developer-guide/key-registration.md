---
slug: /developer-guide/key-registration
title: Registrare e dimostrare la tua chiave post-quantistica
sidebar_label: Guida alla registrazione della chiave
---

# Registrare e dimostrare la tua chiave post-quantistica

Ogni account che invia transazioni sulla lane Cosmos ha bisogno di una chiave post-quantistica (ML-DSA-87) registrata on-chain. Questa pagina percorre ogni punto di partenza: un account nuovo, un account che ha già una chiave, un account di vesting o multisig e una chiave che non corrisponde più. Per come funziona la firma in sé, vedi [Firma post-quantistica](/developer-guide/post-quantum-signing).

:::note Quale rete fa cosa
La **prova di possesso** (una firma della nuova chiave, inviata insieme alla registrazione) è **obbligatoria** per ogni nuova registrazione su entrambe le reti: sulla testnet `qorechain-diana` dalla v3.3.0 e sulla mainnet `qorechain-vladi` dalla v3.3.0 (altezza 4.881.500). Costa circa 46.000 gas e lo stesso comando funziona ovunque. Le chiavi registrate in precedenza continuano a funzionare, senza scadenza.
:::

## Trova il tuo caso {#find-your-case}

Guarda prima che cosa conserva la chain per il tuo indirizzo:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Che cosa vedi | Che cosa fare |
| --- | --- |
| Nessuna chiave registrata | [Registra la tua prima chiave](#first-registration) |
| Una chiave, ed è quella che detiene il tuo wallet o il tuo file di chiave | Non c'è nulla da registrare. Se `possession_proven` è `false`, vedi [dimostrala](#prove) |
| Una chiave, ma il tuo wallet o strumento ne deriva una diversa | [La chiave non corrisponde](#mismatch) |

Registrare una seconda volta non serve mai. Una registrazione inviata per un account che ha già una chiave viene rifiutata (codice `pqc` 7, oppure 234 se è stata firmata in modo classico). Se la chiave registrata è tua, consideralo un successo e vai avanti.

## Registra la tua prima chiave {#first-registration}

Prima di iniziare, l'account ha bisogno di un saldo QOR spendibile per la commissione. Con `--gas 600000` la commissione minima è 60000 uqor (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Questa prima registrazione è l'unica transazione della lane Cosmos firmata in modo classico. Da quel momento ogni transazione della lane Cosmos è firmata in modo ibrido (`qorechaind tx pqc cosign`, oppure un wallet o un SDK che lo fa per te).

**Fai il backup della chiave.** Una chiave creata con `gen-key` è casuale ed esiste solo nel suo file. Se vuoi una chiave che puoi ricostruire dal tuo mnemonico, usa `recover-key` al posto di `gen-key` nel passaggio 1 (vedi [derivazione e recupero](/developer-guide/post-quantum-signing#key-derivation)).

QoreX e gli SDK registrano per te. Negli SDK chiama `ensurePqcRegistered` (`ensure_pqc_registered` in Python, `EnsurePQCRegistered` in Go): non fa nulla quando la tua chiave è già registrata e allega la prova quando registra. Esempi funzionanti sono in [Registrare con l'SDK](#sdk) (SDK 0.16.1 e successivi).

## Registrare con l'SDK {#sdk}

Gli esempi seguenti usano gli SDK 0.16.1 (`@qorechain/sdk` su npm, `qorechain-sdk` su PyPI, `github.com/qorechain/qorechain-sdk/packages/go` come modulo Go). Ogni esempio è stato eseguito sulla testnet `qorechain-diana` il 21 dicembre 2026, con account creati per il test e finanziati con 1 QOR ciascuno. La frase viene letta dalla variabile d'ambiente `MNEMONIC`: non scrivere mai una frase nel codice sorgente.

L'helper fa quattro cose in una sola chiamata: legge l'account, invia la registrazione **con la sua prova di possesso** solo se l'account non ha una chiave, non fa nulla se la tua chiave è già presente, e si rifiuta (senza inviare nulla) se è presente una chiave diversa.

### Account nuovo, poi la stessa chiamata di nuovo {#sdk-fresh}

Per un account nuovo la registrazione è la prima transazione. Esegui lo stesso programma una seconda volta ed è idempotente.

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

Prima esecuzione, poi seconda esecuzione (indirizzi abbreviati):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

Dopo di essa, `GET /qorechain/pqc/v1/account/<address>` ha mostrato `possession_proven: true` all'altezza 12210371.

**Python** (`pip install qorechain-sdk==0.16.1`, nome di import `qorsdk`). Lo stesso file mostra anche il caso di mancata corrispondenza:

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

Eseguilo di nuovo: la prima riga riporta `already registered`.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go` legge il numero di account e il sequence:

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

Eseguilo di nuovo: la prima riga riporta `already registered`.

### La chiave on-chain non è la tua (mancata corrispondenza) {#sdk-mismatch}

Quando l'account ha già una chiave e ne proponi un'altra, l'helper lancia un errore prima di inviare qualsiasi cosa. In TypeScript l'errore è `PqcKeyMismatchError`. Porta `address`, `registeredPublicKey` e `publicKey`, e il suo `kind` è `pqc_key_mismatch`. Gli esempi TypeScript che importano `./lib.mjs` (qui, la rotazione e il percorso guidato del codice 231) usano questo helper, salvato accanto ad essi come `lib.mjs`:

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

Una mancata corrispondenza è un segnale per ruotare, mai per registrare di nuovo: vedi la sezione successiva.

### Ruotare alla chiave canonica {#sdk-rotate}

Un account la cui frase è stata digitata con lettere maiuscole, spazi in più o caratteri a larghezza piena ha ottenuto una chiave derivata dalla frase **così com'è stata digitata** (la grafia grezza). L'indirizzo classico è lo stesso per ogni grafia, cambia solo la chiave post-quantistica. Gli strumenti di oggi usano la forma canonica (minuscole, spazi singoli), quindi derivano un'altra chiave e ogni transazione ibrida fallisce (codice `pqc` 21). L'SDK scopre quale derivazione è registrata e costruisce la rotazione. La chiave **vecchia** firma la transazione di rotazione, perché resta la chiave registrata finché la rotazione non va a buon fine.

Per il test, l'account ha prima registrato la sua chiave a grafia grezza (come avrebbe fatto uno strumento più vecchio). Poi:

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

Se la risposta è `legacy`, la chiave proviene da un vecchio strumento che derivava dalla sola frase: ruota con `rotatePqcKeyMsgFromMnemonic` (TypeScript) e indica `oldDerivation: "bridge"`, oppure con la CLI `--old-derivation bridge` (vedi [la chiave non corrisponde](#mismatch)). Se la risposta è `unknown`, la chiave proviene da un'altra fonte (un'altra frase, un codice di recupero o un file di `gen-key`): firma con quella fonte.

## Account di vesting e altri account che partono senza una chiave {#keyless}

Gli account di vesting e gli altri account che sono stati finanziati senza mai inviare una transazione non hanno una chiave registrata. **La loro prima transazione deve essere la registrazione della chiave.** Qualsiasi altra cosa viene rifiutata con il codice `pqc` 8 (o il codice 20 se portava una firma post-quantistica che nulla è in grado di verificare).

- La commissione deve provenire da monete **spendibili**. Le monete ancora bloccate da un piano di vesting non possono pagare le commissioni. Se l'intero saldo è bloccato, invia prima all'account una piccola quantità di QOR, poi registra.
- Registra prima di pianificare delega, unjail, riscossione o voto. Sulla v3.3.0 anche `MsgUnjail` richiede una chiave registrata: l'operatore di un validatore in jail registra prima, poi esegue l'unjail con una firma ibrida.

Che cosa fare, in ordine:

1. Controlla l'account: `GET /qorechain/pqc/v1/account/<address>` risponde `"found": false` quando non c'è una chiave.
2. Assicurati che l'account abbia QOR **spendibili**, sufficienti per la commissione di registrazione (60000 uqor con `--gas 600000`).
3. Registra con la chiave propria dell'account, con la prova: [la CLI](#first-registration) o [un SDK](#sdk-fresh). La registrazione è l'unica transazione che può essere firmata in modo classico.
4. Solo allora delega, vota, esegui l'unjail o invia. Da quel momento ogni transazione è ibrida.

Ho verificato il rifiuto su un account semplice che non aveva mai inviato una transazione ([codice 8](#walk-8)). Non ho testato un account di vesting in sé.

### Account multisig {#multisig}

Ogni membro del multisig registra prima **la propria** chiave dal proprio account, come sopra. Solo allora si può registrare l'insieme dei membri post-quantistici del multisig. Vedi [multisig della chain v3.2.7](/developer-guide/post-quantum-signing#v327).

## Dimostra una chiave registrata senza prova (v3.3.0, testnet) {#prove}

Le chiavi registrate senza prova continuano a funzionare. Mostrano `possession_proven: false`. Puoi dimostrarne una senza modificarla:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Il comando si rifiuta di firmare se la chiave locale non è quella registrata.

La stessa prova da un SDK (0.16.1). L'helper legge l'account, non invia nulla quando `possession_proven` è già `true`, si rifiuta quando la chiave registrata non è quella che possiedi, e altrimenti invia la prova come transazione ibrida. Eseguito su un account registrato con una prova, risponde come segue (sulla v3.3.0 ogni nuova registrazione porta una prova, quindi non ho potuto produrre una chiave non dimostrata su cui eseguire il ramo di invio sulla testnet):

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

Tutti e tre hanno stampato `already proven, nothing sent`. `buildProvePqcKeyPossessionMsg` (TypeScript), `build_prove_pqc_key_possession_msg` (Python) e `messages.BuildProvePQCKeyPossessionMsg` (Go) costruiscono solo il messaggio, se vuoi inserirlo nella tua transazione.

Il comando `qorechaind tx pqc prove-key` qui sopra è documentato dal sorgente della CLI e non è stato eseguito per questa pagina.

## La chiave non corrisponde {#mismatch}

Il tuo strumento deriva una chiave diversa da quella registrata, e ogni transazione ibrida fallisce (codice `pqc` 21, oppure un errore di mancata corrispondenza da un SDK). **Non registrare di nuovo.** Esegui la rotazione dalla vecchia chiave alla nuova. Devi essere in grado di produrre la vecchia chiave.

| Perché la chiave differisce | La vecchia chiave è | Come procedere |
| --- | --- | --- |
| Registrata da un vecchio strumento che derivava dal solo mnemonico | la derivazione `bridge` | Ruota con `--old-derivation bridge` (sotto) |
| Registrata da un mnemonico digitato con lettere maiuscole, spazi in più o caratteri a larghezza piena | derivata dalla frase esattamente come digitata | Usa gli helper dell'SDK qui sotto; digita la frase nello stesso modo in cui fu digitata allora |
| Registrata da un file di chiave casuale (`gen-key`) | solo in quel file | Firma con quel file. Senza di esso la chiave non può essere ricostruita |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Indica sempre tu stesso `--old-derivation` (`bridge` oppure `adapter`).

**Grafia del mnemonico.** La forma canonica di un mnemonico è formata dalle sue parole in minuscolo, separate da singoli spazi. Il `qorechaind` della v3.3.0 converte ciò che gli dai in quella forma, quindi non può ricostruire una chiave derivata da un'altra grafia. Gli SDK possono farlo, a partire dalla 0.16.1: `detectPqcDerivation` indica quale derivazione ha prodotto la chiave registrata (`canonical`, `raw-spelling`, `legacy` o `unknown`), e `rotatePqcKeyMsgFromRawSpelling` costruisce la rotazione verso la chiave canonica. `unknown` non significa che la chiave sia persa: può essere una generazione successiva o una chiave ottenuta con la regola del percorso. Dall'SDK 0.17.0, `resolvePqcKey` cerca con [entrambe le regole di derivazione](/sdk/concepts/accounts-pqc#pqc-derivation-rules).

:::warning La rotazione revoca i tuoi permessi delegati (v3.3.0)
Quando un account ruota la propria chiave post-quantistica, **ogni grant authz e ogni fee allowance che ha concesso, e ogni chiave collegata, vengono revocati nella stessa transazione** (testnet dalla v3.3.0). Annotali prima di ruotare e configurali di nuovo dopo. Ruotare non equivale a un unbonding: le monete in staking non vengono toccate.
:::

## Rifiuti e che cosa fare {#refusals}

| Rifiuto | Che cosa significa | Soluzione |
| --- | --- | --- |
| `pqc` 8 | Nessuna chiave registrata, e la transazione non ha una firma post-quantistica | [Registra prima](#first-registration) |
| `pqc` 20 | Una chiave registrata ma nessuna firma post-quantistica; oppure una firma da un account senza chiave | Firma con `cosign` o con un wallet compatibile con l'ibrido; se non c'è una chiave, registrala |
| `pqc` 21 | La firma post-quantistica non è stata verificata | Vedi [risoluzione dei problemi del codice 21](/developer-guide/post-quantum-signing#code-21); se la chiave differisce, [ruota](#mismatch) |
| `pqc` 231 | La prova di possesso manca o non è valida. Una prova di possesso mancante viene rifiutata prima di entrare in un blocco, quindi non viene addebitata alcuna commissione. Una prova non valida che arriva in un blocco viene rifiutata con il codice `pqc` 231 e la commissione viene addebitata. | Usa `register-key-v2 ... --pqc-key <name>` con la stessa chiave, sulla stessa chain e dallo stesso account; aggiorna un SDK che non invia la prova. Non reinviare la stessa transazione |
| `pqc` 7 o 234 | L'account ha già una chiave | Non c'è nulla da registrare; se la chiave differisce, [ruota](#mismatch) |
| `pqc` 232 | Questo account ha già usato quella chiave | Genera una nuova chiave; le chiavi ritirate non possono tornare |
| `abstractaccount` 11 | Una chiave di browser wallet collegata ha firmato la cosa sbagliata: un contatore obsoleto, oppure un digest nudo dove la rete chiede l'autorizzazione leggibile (testnet, chiavi MetaMask) | Leggi il contatore attuale della chiave e lascia che i builder del wallet interroghino la rete (passa `rest`), poi firma di nuovo |

## Firmare una transazione ibrida passo dopo passo {#hybrid-recipe}

Ogni transazione della lane Cosmos, tranne la prima registrazione, porta due firme. L'ordine conta, perché la seconda firma copre la prima:

1. Codifica il body **senza** l'estensione post-quantistica (chiama i byte `B0`) e l'auth info (`A`).
2. ML-DSA-87 firma i sign-bytes costruiti dal chain id, da `B0` e da `A`. La testnet verifica la forma v2: `"qorechain-pqc-hybrid-v2"`, poi il chain id, `B0` e `A`, ciascuno preceduto dalla propria lunghezza. Chiedi alla rete quale forma usa (`GET /qorechain/pqc/v1/protocol_features`, funzionalità `pqc-sign-bytes-v2`); l'SDK lo fa per te quando passi `rest`.
3. Inserisci quella firma nell'estensione `PQCHybridSignature` (`/qorechain.pqc.v1.PQCHybridSignature`) e allegala al body. Questo è il **body finale**.
4. secp256k1 firma il normale documento di firma `SIGN_MODE_DIRECT` del body **finale**, di `A`, del chain id e del numero di account. Quella firma va nell'elenco `signatures` della transazione.

Quindi la firma post-quantistica non copre mai la propria estensione, e la firma classica copre l'estensione. Modifica il body dopo il passo 4 e entrambe le firme si rompono.

`buildHybridTx` esegue i quattro passi. Lo script qui sotto costruisce un bank send da un account che ha una chiave, mostra che la firma ML-DSA si verifica su `B0` e `A`, trasmette i byte grezzi e rilegge la transazione:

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

Dalla riga di comando, `qorechaind tx pqc cosign` fa lo stesso per una transazione generata. Per più firmatari con chiavi diverse, vedi [Firma post-quantistica](/developer-guide/post-quantum-signing).

## Percorso guidato degli errori {#error-walkthrough}

Ciascun rifiuto qui sotto è stato provocato sulla testnet il 21 dicembre 2026 da un account di test. L'SDK lancia la risposta della chain con il suo codice e il suo codespace.

### Codice 8: ancora nessuna chiave, ma non è una registrazione {#walk-8}

Un account senza chiave registrata invia un bank send. Non porta alcuna firma post-quantistica, e solo la registrazione può farlo. Il client qui sotto non ha `pqcKeypair`, quindi firma in modo classico:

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

Soluzione: registra prima (`ensurePqcRegistered`). Nella mia esecuzione il saldo dell'account non è cambiato per questo rifiuto.

### Codice 20: esiste una chiave, manca l'estensione {#walk-20}

L'account ha una chiave registrata, ma il client è costruito senza `pqcKeypair`, quindi la transazione non ha l'estensione ibrida:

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

Soluzione: passa `pqcKeypair` a `connectTx`, oppure firma con `cosign`.

### Codice 231: la prova non si verifica {#walk-231}

Una registrazione la cui prova è stata firmata da una chiave diversa da quella che si registra. L'helper dell'SDK `ensurePqcRegistered` controlla la prova in locale e non invierebbe mai questo caso, quindi l'esempio costruisce il messaggio a mano e lo invia in modo classico (cosa consentita per la registrazione):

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

La transazione è arrivata in un blocco e il saldo dell'account è diminuito della commissione di 60000 uqor, come dice la tabella in [Rifiuti e che cosa fare](#refusals). Soluzione: firma la prova con la chiave che registri, per la stessa chain e lo stesso account, e non reinviare la stessa transazione.

### Mancata corrispondenza e grafia del mnemonico {#walk-mismatch}

Una chiave diversa on-chain viene intercettata dall'SDK prima di inviare qualsiasi cosa: vedi [la chiave on-chain non è la tua](#sdk-mismatch). Una frase digitata con un'altra grafia compare come `raw-spelling` in `detectPqcDerivation`: vedi [ruotare alla chiave canonica](#sdk-rotate).

### Codice 11 {#walk-11}

`abstractaccount` codice 11 riguarda le chiavi collegate dei browser wallet, non la registrazione. È trattato in [Firma delle chiavi collegate](/developer-guide/linked-key-signing).

## Exchange e custodi {#exchanges}

Una hot wallet è un account ordinario: prima del suo primo prelievo ha bisogno di una chiave post-quantistica registrata, e ogni prelievo successivo è firmato in modo ibrido.

- Registra una volta ogni indirizzo di hot wallet, con la prova di possesso (`ensurePqcRegistered`, oppure `register-key-v2 ... --pqc-key`). La chiave deve essere quella che il tuo servizio di firma deterrà.
- Conserva la chiave segreta post-quantistica con la stessa cura di quella classica. Una chiave creata con `gen-key` o `generatePqcKeypair()` esiste solo dove l'hai salvata. Una chiave derivata con `derivePqcCanonical(address, mnemonic)` può essere ricostruita dalla frase.
- Controlla `possession_proven: true` su `GET /qorechain/pqc/v1/account/<address>` dopo la registrazione, prima di aprire depositi o prelievi sull'indirizzo.
- Non registrare di nuovo se l'helper riporta `already registered`. Se riporta una mancata corrispondenza, fermati e scopri quale chiave è on-chain prima di ruotare.
- Per il resto di un'integrazione (rilevamento dei depositi, memo, commissioni), vedi [Integrazione per exchange](/developer-guide/exchange-integration).

## Correlati

- [Firma post-quantistica](/developer-guide/post-quantum-signing)
- [Comandi di transazione](/cli-reference/transaction-commands)
- [Account e firma PQC dell'SDK](/sdk/concepts/accounts-pqc)
