---
slug: /developer-guide/key-registration
title: Registrar y demostrar tu clave poscuántica
sidebar_label: Guía de registro de claves
---

# Registrar y demostrar tu clave poscuántica

Toda cuenta que envía transacciones del carril Cosmos necesita una clave poscuántica (ML-DSA-87) registrada on-chain. Esta página recorre cada punto de partida: una cuenta nueva, una cuenta que ya tiene una clave, una cuenta de vesting o multisig, y una clave que ya no coincide. Para saber cómo funciona la firma en sí, consulta [Firma poscuántica](/developer-guide/post-quantum-signing).

:::note Qué hace cada red
La **prueba de posesión** (una firma de la nueva clave, enviada con el registro) es **obligatoria** para todo registro nuevo en ambas redes: en la testnet `qorechain-diana` desde v3.3.0 y en la mainnet `qorechain-vladi` desde v3.3.0 (altura 4,881,500). Cuesta unos 46,000 de gas y el mismo comando funciona en todas partes. Las claves registradas antes siguen funcionando, sin plazo.
:::

## Encuentra tu caso {#find-your-case}

Primero mira qué guarda la cadena para tu dirección:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Lo que ves | Qué hacer |
| --- | --- |
| Ninguna clave registrada | [Registra tu primera clave](#first-registration) |
| Una clave, y es la que tiene tu billetera o tu archivo de claves | No hay nada que registrar. Consulta [demuéstrala](#prove) si `possession_proven` es `false` |
| Una clave, pero tu billetera o herramienta deriva otra distinta | [La clave no coincide](#mismatch) |

Registrar por segunda vez nunca hace falta. Un registro enviado para una cuenta que ya tiene una clave se rechaza (`pqc` código 7, o código 234 si se firmó de forma clásica). Si la clave registrada es la tuya, considéralo un éxito y sigue adelante.

## Registra tu primera clave {#first-registration}

Antes de empezar, la cuenta necesita un saldo de QOR disponible para la comisión. Con `--gas 600000` la comisión mínima es 60000 uqor (0.06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Este primer registro es la única transacción del carril Cosmos que se firma de forma clásica. A partir de entonces toda transacción del carril Cosmos se firma en modo híbrido (`qorechaind tx pqc cosign`, o una billetera o SDK que lo haga por ti).

**Haz una copia de seguridad de la clave.** Una clave creada con `gen-key` es aleatoria y existe solo en su archivo. Si quieres una clave que puedas reconstruir a partir de tu mnemónico, usa `recover-key` en lugar de `gen-key` en el paso 1 (consulta [derivación y recuperación](/developer-guide/post-quantum-signing#key-derivation)).

QoreX y los SDK registran por ti. En los SDK llama a `ensurePqcRegistered` (`ensure_pqc_registered` en Python, `EnsurePQCRegistered` en Go): no hace nada cuando tu clave ya está registrada y adjunta la prueba cuando registra. Hay ejemplos completos en [Registrar con el SDK](#sdk) (SDK 0.16.1 y posteriores).

## Registrar con el SDK {#sdk}

Los ejemplos de abajo usan los SDK 0.16.1 (`@qorechain/sdk` en npm, `qorechain-sdk` en PyPI, `github.com/qorechain/qorechain-sdk/packages/go` como módulo de Go). Todos los ejemplos se ejecutaron contra la testnet `qorechain-diana` el 21 de diciembre de 2026, con cuentas creadas para la prueba y financiadas con 1 QOR cada una. La frase se lee de la variable de entorno `MNEMONIC`: nunca escribas una frase en el código fuente.

El helper hace cuatro cosas en una sola llamada: lee la cuenta, envía el registro **con su prueba de posesión** solo si la cuenta no tiene clave, no hace nada si tu clave ya está allí, y se niega (sin enviar nada) si hay allí una clave distinta.

### Cuenta nueva y luego la misma llamada otra vez {#sdk-fresh}

Para una cuenta nueva, el registro es la primera transacción. Ejecuta el mismo programa una segunda vez y es idempotente.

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

Primera ejecución y luego segunda (direcciones abreviadas):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

Después, `GET /qorechain/pqc/v1/account/<address>` mostró `possession_proven: true` en la altura 12210371.

**Python** (`pip install qorechain-sdk==0.16.1`, nombre de importación `qorsdk`). El mismo archivo muestra también el caso de discrepancia:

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

Ejecútalo de nuevo: la primera línea dice `already registered`.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go` lee el número de cuenta y la secuencia:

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

Ejecútalo de nuevo: la primera línea dice `already registered`.

### La clave en la cadena no es tuya (discrepancia) {#sdk-mismatch}

Cuando la cuenta ya tiene una clave y ofreces otra, el helper lanza un error antes de enviar nada. En TypeScript el error es `PqcKeyMismatchError`. Lleva `address`, `registeredPublicKey` y `publicKey`, y su `kind` es `pqc_key_mismatch`. Los ejemplos de TypeScript que importan `./lib.mjs` (aquí, la rotación y el recorrido del código 231) usan este helper, guardado junto a ellos como `lib.mjs`:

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

Una discrepancia es una señal para rotar, nunca para registrar de nuevo: véase la sección siguiente.

### Rotar a la clave canónica {#sdk-rotate}

Una cuenta cuya frase se escribió con mayúsculas, espacios de más o caracteres de ancho completo obtuvo una clave derivada de la frase **tal como se escribió** (la ortografía original, `raw-spelling`). La dirección clásica es la misma para cualquier ortografía; solo difiere la clave poscuántica. Las herramientas actuales usan la forma canónica (minúsculas, un solo espacio), así que derivan otra clave y toda transacción híbrida falla (`pqc` código 21). El SDK averigua qué derivación está registrada y construye la rotación. La clave **antigua** firma la transacción de rotación, porque sigue siendo la clave registrada hasta que la rotación se aplica.

Para la prueba, la cuenta registró primero su clave de ortografía original (como lo habría hecho una herramienta antigua). Después:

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

Si la respuesta es `legacy`, la clave vino de una herramienta antigua que derivaba solo de la frase: rota con `rotatePqcKeyMsgFromMnemonic` (TypeScript) e indica `oldDerivation: "bridge"`, o con la CLI `--old-derivation bridge` (véase [la clave no coincide](#mismatch)). Si la respuesta es `unknown`, la clave vino de otro sitio (otra frase, un código de recuperación o un archivo de `gen-key`): firma con esa fuente.

## Vesting y otras cuentas que empiezan sin clave {#keyless}

Las cuentas de vesting y otras cuentas que se financiaron sin haber enviado nunca una transacción no tienen ninguna clave registrada. **Su primera transacción debe ser el registro de la clave.** Cualquier otra cosa se rechaza con `pqc` código 8 (o código 20 si llevaba una firma poscuántica que nada puede verificar).

- La comisión tiene que salir de monedas **disponibles**. Las monedas que aún están bloqueadas por un calendario de vesting no pueden pagar comisiones. Si todo el saldo está bloqueado, envía primero a la cuenta una pequeña cantidad de QOR y después registra.
- Registra antes de planear delegar, hacer unjail, reclamar o votar. En v3.3.0, `MsgUnjail` también necesita una clave registrada: el operador de un validador encarcelado registra primero y después hace unjail con una firma híbrida.

Qué hacer, en orden:

1. Comprueba la cuenta: `GET /qorechain/pqc/v1/account/<address>` responde `"found": false` cuando no hay clave.
2. Asegúrate de que la cuenta tenga QOR **disponible**, suficiente para la comisión del registro (60000 uqor con `--gas 600000`).
3. Registra con la propia clave de la cuenta, con la prueba: [la CLI](#first-registration) o [un SDK](#sdk-fresh). El registro es la única transacción que puede firmarse de forma clásica.
4. Solo entonces delega, vota, haz unjail o envía. A partir de ahí toda transacción es híbrida.

Comprobé el rechazo en una cuenta simple que nunca había enviado una transacción ([código 8](#walk-8)). No probé una cuenta de vesting propiamente dicha.

### Cuentas multisig {#multisig}

Cada miembro del multisig registra primero **su propia** clave desde su propia cuenta, como arriba. Solo entonces se puede registrar el conjunto de miembros poscuánticos del multisig. Consulta [multisig de la cadena v3.2.7](/developer-guide/post-quantum-signing#v327).

## Demostrar una clave registrada sin prueba (v3.3.0, testnet) {#prove}

Las claves registradas sin prueba siguen funcionando. Muestran `possession_proven: false`. Puedes demostrar una sin cambiarla:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

El comando se niega a firmar si la clave local no es la registrada.


La misma prueba desde un SDK (0.16.1). El helper lee la cuenta, no envía nada cuando `possession_proven` ya es `true`, se niega cuando la clave registrada no es la que tienes, y en caso contrario envía la prueba como transacción híbrida. Ejecutado contra una cuenta que se registró con una prueba, responde así (en v3.3.0 todo registro nuevo lleva una prueba, así que no pude producir una clave sin demostrar para ejecutar la rama de envío en la testnet):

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

Los tres imprimieron `already proven, nothing sent`. `buildProvePqcKeyPossessionMsg` (TypeScript), `build_prove_pqc_key_possession_msg` (Python) y `messages.BuildProvePQCKeyPossessionMsg` (Go) construyen solo el mensaje, si quieres ponerlo en tu propia transacción.

El comando `qorechaind tx pqc prove-key` de arriba está documentado a partir del código fuente de la CLI y no se ejecutó para esta página.

## La clave no coincide {#mismatch}

Tu herramienta deriva una clave distinta de la registrada, y toda transacción híbrida falla (`pqc` código 21, o un error de discrepancia de un SDK). **No registres de nuevo.** Rota de la clave antigua a la nueva. Necesitas poder producir la clave antigua.

| Por qué difiere la clave | La clave antigua es | Cómo seguir |
| --- | --- | --- |
| Registrada con una herramienta antigua que derivaba solo del mnemónico | la derivación `bridge` | Rota con `--old-derivation bridge` (abajo) |
| Registrada a partir de un mnemónico escrito con mayúsculas, espacios de más o caracteres de ancho completo | derivada de la frase exactamente como se escribió | Usa los helpers del SDK de abajo; escribe la frase igual que se escribió entonces |
| Registrada a partir de un archivo de clave aleatoria (`gen-key`) | solo en ese archivo | Firma con ese archivo. Sin él la clave no se puede reconstruir |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Nombra siempre tú mismo `--old-derivation` (`bridge` o `adapter`).

**Ortografía del mnemónico.** La forma canónica de un mnemónico son sus palabras en minúsculas, separadas por un solo espacio. El `qorechaind` de v3.3.0 convierte lo que le das a esa forma, así que no puede reconstruir una clave que se derivó de otra ortografía. Los SDK sí pueden, desde 0.16.1: `detectPqcDerivation` indica qué derivación produjo la clave registrada (`canonical`, `raw-spelling`, `legacy` o `unknown`), y `rotatePqcKeyMsgFromRawSpelling` construye la rotación a la clave canónica. `unknown` no significa que la clave se haya perdido: puede ser de una generación posterior o una clave de la regla de ruta. Desde el SDK 0.17.0, `resolvePqcKey` busca en [las dos reglas de derivación](/sdk/concepts/accounts-pqc#pqc-derivation-rules).

:::warning Rotar revoca tus permisos delegados (v3.3.0)
Cuando una cuenta rota su clave poscuántica, **toda concesión authz y todo permiso de comisión (fee allowance) que otorgó, y toda clave vinculada, se revocan en la misma transacción** (testnet desde v3.3.0). Anótalos antes de rotar y vuelve a configurarlos después. Rotar no es lo mismo que hacer unbonding: las monedas en staking no se tocan.
:::

## Rechazos y qué hacer {#refusals}

| Rechazo | Qué significa | Solución |
| --- | --- | --- |
| `pqc` 8 | No hay clave registrada, y la transacción no tiene firma poscuántica | [Registra primero](#first-registration) |
| `pqc` 20 | Hay una clave registrada pero no hay firma poscuántica; o una firma de una cuenta sin clave | Firma con `cosign` o una billetera compatible con firma híbrida; si no hay clave, registra |
| `pqc` 21 | La firma poscuántica no se verificó | Consulta [solución de problemas del código 21](/developer-guide/post-quantum-signing#code-21); si la clave difiere, [rota](#mismatch) |
| `pqc` 231 | Falta la prueba de posesión o no se verifica. Una prueba de posesión ausente se rechaza antes de entrar en un bloque, así que no se cobra comisión. Una prueba no válida que llega a un bloque se rechaza con `pqc` código 231 y se cobra la comisión. | Usa `register-key-v2 ... --pqc-key <name>` con la misma clave, en la misma cadena y desde la misma cuenta; actualiza un SDK que no envía prueba. No reenvíes la misma transacción |
| `pqc` 7 o 234 | La cuenta ya tiene una clave | No hay nada que registrar; si la clave difiere, [rota](#mismatch) |
| `pqc` 232 | Esta cuenta usó esa clave antes | Genera una clave nueva; las claves retiradas no pueden volver |
| `abstractaccount` 11 | Una clave de billetera de navegador vinculada firmó algo incorrecto: un contador obsoleto, o un digest sin formato donde la red pide la autorización legible (testnet, claves de MetaMask) | Lee el contador actual de la clave y deja que los constructores de la billetera consulten la red (pasa `rest`), y firma de nuevo |

## Firmar una transacción híbrida paso a paso {#hybrid-recipe}

Toda transacción de la vía Cosmos, salvo el primer registro, lleva dos firmas. El orden importa, porque la segunda firma cubre la primera:

1. Codifica el cuerpo **sin** la extensión poscuántica (llama `B0` a los bytes) y la información de autenticación (`A`).
2. ML-DSA-87 firma los sign-bytes construidos a partir del id de cadena, `B0` y `A`. La testnet verifica la forma v2: `"qorechain-pqc-hybrid-v2"`, luego el id de cadena, `B0` y `A`, cada uno con su longitud delante. Pregunta a la red qué forma usa (`GET /qorechain/pqc/v1/protocol_features`, función `pqc-sign-bytes-v2`); el SDK lo hace por ti cuando pasas `rest`.
3. Pon esa firma en la extensión `PQCHybridSignature` (`/qorechain.pqc.v1.PQCHybridSignature`) y adjúntala al cuerpo. Este es el **cuerpo final**.
4. secp256k1 firma el documento de firma ordinario `SIGN_MODE_DIRECT` del cuerpo **final**, `A`, el id de cadena y el número de cuenta. Esa firma va en la lista `signatures` de la transacción.

Así, la firma poscuántica nunca cubre su propia extensión, y la firma clásica sí cubre la extensión. Si cambias el cuerpo después del paso 4, ambas firmas se rompen.

`buildHybridTx` hace los cuatro pasos. El script de abajo construye un envío bancario desde una cuenta que tiene una clave, muestra que la firma ML-DSA se verifica sobre `B0` y `A`, difunde los bytes en bruto y lee de vuelta la transacción:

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

En la línea de comandos, `qorechaind tx pqc cosign` hace lo mismo para una transacción generada. Para varios firmantes con claves distintas, véase [Firma poscuántica](/developer-guide/post-quantum-signing).

## Recorrido de errores {#error-walkthrough}

Cada rechazo de abajo se provocó en la testnet el 21 de diciembre de 2026 desde una cuenta de prueba. El SDK lanza la respuesta de la cadena con su código y codespace.

### Código 8: aún no hay clave, pero no es un registro {#walk-8}

Una cuenta sin clave registrada envía un envío bancario. No lleva firma poscuántica, y solo el registro puede hacerlo. El cliente de abajo no tiene `pqcKeypair`, así que firma de forma clásica:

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

Solución: registra primero (`ensurePqcRegistered`). En mi ejecución el saldo de la cuenta no cambió con este rechazo.

### Código 20: existe una clave, falta la extensión {#walk-20}

La cuenta tiene una clave registrada, pero el cliente se construye sin `pqcKeypair`, así que la transacción no tiene la extensión híbrida:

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

Solución: pasa `pqcKeypair` a `connectTx`, o firma con `cosign`.

### Código 231: la prueba no se verifica {#walk-231}

Un registro cuya prueba fue firmada por una clave distinta de la que se registra. El helper del SDK `ensurePqcRegistered` comprueba la prueba localmente y nunca enviaría esto, así que el ejemplo construye el mensaje a mano y lo envía de forma clásica (lo cual está permitido para el registro):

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

La transacción llegó a un bloque y el saldo de la cuenta bajó la comisión de 60000 uqor, como dice la tabla de [Rechazos y qué hacer](#refusals). Solución: firma la prueba con la clave que registras, para la misma cadena y la misma cuenta, y no reenvíes la misma transacción.

### Discrepancia y ortografía del mnemónico {#walk-mismatch}

El SDK detecta una clave distinta en la cadena antes de enviar nada: véase [la clave en la cadena no es tuya](#sdk-mismatch). Una frase escrita con otra ortografía aparece como `raw-spelling` en `detectPqcDerivation`: véase [rotar a la clave canónica](#sdk-rotate).

### Código 11 {#walk-11}

El código 11 de `abstractaccount` pertenece a las claves vinculadas de billeteras de navegador, no al registro. Se trata en [Firma de claves vinculadas](/developer-guide/linked-key-signing).

## Exchanges y custodios {#exchanges}

Una hot wallet es una cuenta ordinaria: antes de su primer retiro necesita una clave poscuántica registrada, y todo retiro posterior se firma de forma híbrida.

- Registra cada dirección de hot wallet una vez, con la prueba de posesión (`ensurePqcRegistered`, o `register-key-v2 ... --pqc-key`). La clave debe ser la que tendrá tu servicio de firma.
- Guarda la clave secreta poscuántica con el mismo cuidado que la clásica. Una clave creada con `gen-key` o `generatePqcKeypair()` existe solo donde la guardaste. Una clave derivada con `derivePqcCanonical(address, mnemonic)` puede reconstruirse a partir de la frase.
- Comprueba `possession_proven: true` en `GET /qorechain/pqc/v1/account/<address>` después de registrar, antes de abrir depósitos o retiros en la dirección.
- No registres de nuevo si el helper informa `already registered`. Si informa una discrepancia, detente y averigua qué clave está en la cadena antes de rotar.
- Para el resto de una integración (detección de depósitos, memos, comisiones), véase [Integración de exchanges](/developer-guide/exchange-integration).

## Relacionado

- [Firma poscuántica](/developer-guide/post-quantum-signing)
- [Comandos de transacción](/cli-reference/transaction-commands)
- [Cuentas y firma PQC del SDK](/sdk/concepts/accounts-pqc)
