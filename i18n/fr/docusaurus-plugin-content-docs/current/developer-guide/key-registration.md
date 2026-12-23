---
slug: /developer-guide/key-registration
title: Enregistrer et prouver votre clé post-quantique
sidebar_label: Guide d'enregistrement des clés
---

# Enregistrer et prouver votre clé post-quantique

Chaque compte qui envoie des transactions sur la voie Cosmos a besoin d'une clé post-quantique (ML-DSA-87) enregistrée on-chain. Cette page parcourt chaque point de départ : un nouveau compte, un compte qui a déjà une clé, un compte soumis à vesting ou multisig, et une clé qui ne correspond plus. Pour le fonctionnement de la signature elle-même, voir [Signature post-quantique](/developer-guide/post-quantum-signing).

:::note Quel réseau fait quoi
La **preuve de possession** (une signature de la nouvelle clé, envoyée avec l'enregistrement) est **requise** pour tout nouvel enregistrement sur les deux réseaux : sur le testnet `qorechain-diana` depuis la v3.3.0 et sur le mainnet `qorechain-vladi` à partir de la v3.3.0 (hauteur 4,881,500). Elle coûte environ 46 000 gas et la même commande fonctionne partout. Les clés enregistrées auparavant continuent de fonctionner, sans échéance.
:::

## Trouver votre cas {#find-your-case}

Regardez d'abord ce que la chaîne détient pour votre adresse :

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Ce que vous voyez | Que faire |
| --- | --- |
| Aucune clé enregistrée | [Enregistrer votre première clé](#first-registration) |
| Une clé, et c'est celle que détient votre portefeuille ou votre fichier de clé | Rien à enregistrer. Voir [la prouver](#prove) si `possession_proven` vaut `false` |
| Une clé, mais votre portefeuille ou votre outil en dérive une autre | [La clé ne correspond pas](#mismatch) |

Il n'est jamais nécessaire d'enregistrer une seconde fois. Un enregistrement envoyé pour un compte qui a déjà une clé est refusé (`pqc` code 7, ou code 234 s'il a été signé de façon classique). Si la clé enregistrée est la vôtre, considérez-le comme un succès et poursuivez.

## Enregistrer votre première clé {#first-registration}

Avant de commencer, le compte a besoin d'un solde de QOR dépensable pour les frais. Avec `--gas 600000`, les frais minimaux sont de 60000 uqor (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Ce premier enregistrement est la seule transaction de la voie Cosmos signée de façon classique. À partir de là, chaque transaction de la voie Cosmos est signée en mode hybride (`qorechaind tx pqc cosign`, ou un portefeuille ou un SDK qui le fait pour vous).

**Sauvegardez la clé.** Une clé créée par `gen-key` est aléatoire et n'existe que dans son fichier. Si vous voulez une clé que vous pouvez reconstruire à partir de votre mnémonique, utilisez `recover-key` au lieu de `gen-key` à l'étape 1 (voir [dérivation et récupération](/developer-guide/post-quantum-signing#key-derivation)).

QoreX et les SDK enregistrent à votre place. Dans les SDK, appelez `ensurePqcRegistered` (`ensure_pqc_registered` en Python, `EnsurePQCRegistered` en Go) : elle ne fait rien lorsque votre clé est déjà enregistrée et joint la preuve lorsqu'elle enregistre. Des exemples complets figurent dans [Enregistrer avec le SDK](#sdk) (SDK 0.16.1 et versions ultérieures).

## Enregistrer avec le SDK {#sdk}

Les exemples ci-dessous utilisent les SDK 0.16.1 (`@qorechain/sdk` sur npm, `qorechain-sdk` sur PyPI, `github.com/qorechain/qorechain-sdk/packages/go` comme module Go). Chaque exemple a été exécuté sur le testnet `qorechain-diana` le 21 décembre 2026, avec des comptes créés pour le test et financés avec 1 QOR chacun. La phrase est lue dans la variable d'environnement `MNEMONIC` : n'écrivez jamais une phrase dans le code source.

L'assistant fait quatre choses en un seul appel : il lit le compte, envoie l'enregistrement **avec sa preuve de possession** uniquement si le compte n'a pas de clé, ne fait rien si votre clé est déjà là, et refuse (sans rien envoyer) si une autre clé est là.

### Compte neuf, puis le même appel à nouveau {#sdk-fresh}

Pour un compte neuf, l'enregistrement est la première transaction. Exécutez le même programme une seconde fois et il est idempotent.

**TypeScript** (`npm install @qorechain/sdk@0.16.1`) :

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

Première exécution, puis seconde exécution (adresses abrégées) :

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

Ensuite, `GET /qorechain/pqc/v1/account/<address>` a montré `possession_proven: true` à la hauteur 12210371.

**Python** (`pip install qorechain-sdk==0.16.1`, nom d'import `qorsdk`). Le même fichier montre aussi le cas de discordance :

`common.py` :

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

`register.py` :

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

Exécutez à nouveau : la première ligne indique `already registered`.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go` lit le numéro de compte et la séquence :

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

`register/main.go` :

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

Exécutez à nouveau : la première ligne indique `already registered`.

### La clé sur la chaîne n'est pas la vôtre (discordance) {#sdk-mismatch}

Lorsque le compte a déjà une clé et que vous en proposez une autre, l'assistant lève une erreur avant d'envoyer quoi que ce soit. En TypeScript, l'erreur est `PqcKeyMismatchError`. Elle porte `address`, `registeredPublicKey` et `publicKey`, et son `kind` est `pqc_key_mismatch`. Les exemples TypeScript qui importent `./lib.mjs` (ici, la rotation et le parcours du code 231) utilisent cet assistant, enregistré à côté sous le nom `lib.mjs` :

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

Une discordance est un signal pour faire une rotation, jamais pour enregistrer à nouveau : voir la section suivante.

### Rotation vers la clé canonique {#sdk-rotate}

Un compte dont la phrase a été saisie avec des majuscules, des espaces supplémentaires ou des caractères pleine chasse a reçu une clé dérivée de la phrase **telle que saisie** (l'orthographe brute). L'adresse classique est la même pour toutes les orthographes, seule la clé post-quantique diffère. Les outils actuels utilisent la forme canonique (minuscules, espaces simples) ; ils dérivent donc une autre clé et chaque transaction hybride échoue (`pqc` code 21). Le SDK détermine quelle dérivation est enregistrée et construit la rotation. La **vieille** clé signe la transaction de rotation, car elle reste la clé enregistrée tant que la rotation n'est pas intervenue.

Pour le test, le compte a d'abord enregistré sa clé en orthographe brute (comme l'aurait fait un ancien outil). Ensuite :

**TypeScript :**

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

**Python :**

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

**Go :**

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

Si la réponse est `legacy`, la clé provient d'un ancien outil qui dérivait uniquement de la phrase : faites la rotation avec `rotatePqcKeyMsgFromMnemonic` (TypeScript) en nommant `oldDerivation: "bridge"`, ou avec la CLI `--old-derivation bridge` (voir [la clé ne correspond pas](#mismatch)). Si la réponse est `unknown`, la clé provient d'ailleurs (une autre phrase, un code de récupération ou un fichier `gen-key`) : signez avec cette source.

## Comptes soumis à vesting et autres comptes qui démarrent sans clé {#keyless}

Les comptes soumis à vesting et les autres comptes qui ont été approvisionnés sans jamais envoyer de transaction n'ont aucune clé enregistrée. **Leur première transaction doit être l'enregistrement de la clé.** Toute autre chose est refusée avec `pqc` code 8 (ou code 20 si elle portait une signature post-quantique que rien ne peut vérifier).

- Les frais doivent provenir de coins **dépensables**. Les coins encore verrouillés par un calendrier de vesting ne peuvent pas payer de frais. Si tout le solde est verrouillé, envoyez d'abord un petit montant de QOR au compte, puis enregistrez.
- Enregistrez avant de prévoir de déléguer, de faire un unjail, de réclamer ou de voter. En v3.3.0, `MsgUnjail` exige aussi une clé enregistrée : l'opérateur d'un validateur emprisonné enregistre d'abord, puis fait l'unjail avec une signature hybride.

Que faire, dans l'ordre :

1. Vérifiez le compte : `GET /qorechain/pqc/v1/account/<address>` répond `"found": false` lorsqu'il n'y a pas de clé.
2. Assurez-vous que le compte détient du QOR **dépensable**, suffisamment pour les frais d'enregistrement (60000 uqor avec `--gas 600000`).
3. Enregistrez avec la clé propre du compte, avec la preuve : [la CLI](#first-registration) ou [un SDK](#sdk-fresh). L'enregistrement est la seule transaction qui peut être signée de façon classique.
4. Seulement ensuite, déléguez, votez, faites un unjail ou envoyez. À partir de là, chaque transaction est hybride.

J'ai vérifié le refus sur un compte ordinaire qui n'avait jamais envoyé de transaction ([code 8](#walk-8)). Je n'ai pas testé un compte à vesting lui-même.
### Comptes multisig {#multisig}

Chaque membre du multisig enregistre d'abord **sa propre** clé depuis son propre compte, comme ci-dessus. Ce n'est qu'ensuite que l'ensemble de membres post-quantiques du multisig peut être enregistré. Voir [multisig de la chaîne v3.2.7](/developer-guide/post-quantum-signing#v327).

## Prouver une clé enregistrée sans preuve (v3.3.0, testnet) {#prove}

Les clés enregistrées sans preuve continuent de fonctionner. Elles affichent `possession_proven: false`. Vous pouvez en prouver une sans la modifier :

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

La commande refuse de signer si la clé locale n'est pas celle qui est enregistrée.


La même preuve depuis un SDK (0.16.1). L'assistant lit le compte, n'envoie rien lorsque `possession_proven` est déjà `true`, refuse lorsque la clé enregistrée n'est pas celle que vous détenez, et envoie sinon la preuve sous forme de transaction hybride. Exécuté sur un compte enregistré avec une preuve, il répond comme suit (en v3.3.0, tout nouvel enregistrement porte une preuve ; je n'ai donc pas pu produire une clé non prouvée pour exécuter la branche d'envoi sur le testnet) :

**TypeScript :**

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

**Python :**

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

**Go :**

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

Les trois ont affiché `already proven, nothing sent`. `buildProvePqcKeyPossessionMsg` (TypeScript), `build_prove_pqc_key_possession_msg` (Python) et `messages.BuildProvePQCKeyPossessionMsg` (Go) construisent le message seul, si vous voulez le placer dans votre propre transaction.

La commande `qorechaind tx pqc prove-key` ci-dessus est documentée d'après le source de la CLI et n'a pas été exécutée pour cette page.
## La clé ne correspond pas {#mismatch}

Votre outil dérive une clé qui diffère de celle enregistrée, et chaque transaction hybride échoue (`pqc` code 21, ou une erreur de non-correspondance d'un SDK). **N'enregistrez pas à nouveau.** Faites une rotation de l'ancienne clé vers la nouvelle. Vous devez pouvoir produire l'ancienne clé.

| Pourquoi la clé diffère | L'ancienne clé est | Marche à suivre |
| --- | --- | --- |
| Enregistrée par un ancien outil qui dérivait de la seule mnémonique | la dérivation `bridge` | Faites la rotation avec `--old-derivation bridge` (ci-dessous) |
| Enregistrée à partir d'une mnémonique saisie avec des majuscules, des espaces en trop ou des caractères pleine largeur | dérivée de la phrase exactement telle que saisie | Utilisez les assistants du SDK ci-dessous ; saisissez la phrase comme elle l'a été alors |
| Enregistrée à partir d'un fichier de clé aléatoire (`gen-key`) | dans ce fichier uniquement | Signez avec ce fichier. Sans lui, la clé ne peut pas être reconstruite |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Nommez toujours vous-même `--old-derivation` (`bridge` ou `adapter`).

**Orthographe de la mnémonique.** La forme canonique d'une mnémonique est ses mots en minuscules, séparés par des espaces simples. Le `qorechaind` v3.3.0 convertit ce que vous lui donnez en cette forme : il ne peut donc pas reconstruire une clé dérivée d'une autre orthographe. Les SDK le peuvent, à partir de la 0.16.1 : `detectPqcDerivation` indique quelle dérivation a produit la clé enregistrée (`canonical`, `raw-spelling`, `legacy` ou `unknown`), et `rotatePqcKeyMsgFromRawSpelling` construit la rotation vers la clé canonique. `unknown` ne signifie pas que la clé est perdue : il peut s'agir d'une génération ultérieure ou d'une clé issue de la règle du chemin. À partir du SDK 0.17.0, `resolvePqcKey` cherche selon [les deux règles de dérivation](/sdk/concepts/accounts-pqc#pqc-derivation-rules).

:::warning La rotation révoque vos permissions déléguées (v3.3.0)
Lorsqu'un compte fait la rotation de sa clé post-quantique, **chaque autorisation authz et chaque allocation de frais qu'il a accordées, et chaque clé liée, est révoquée dans la même transaction** (testnet depuis la v3.3.0). Notez-les avant la rotation et reconfigurez-les ensuite. Faire une rotation n'est pas la même chose que le unbonding : les coins stakés ne sont pas touchés.
:::

## Refus et que faire {#refusals}

| Refus | Ce que cela signifie | Correctif |
| --- | --- | --- |
| `pqc` 8 | Aucune clé enregistrée, et la transaction n'a pas de signature post-quantique | [Enregistrer d'abord](#first-registration) |
| `pqc` 20 | Une clé enregistrée mais pas de signature post-quantique ; ou une signature d'un compte sans clé | Signez avec `cosign` ou un portefeuille compatible hybride ; s'il n'y a pas de clé, enregistrez |
| `pqc` 21 | La signature post-quantique ne s'est pas vérifiée | Voir [dépannage du code 21](/developer-guide/post-quantum-signing#code-21) ; si la clé diffère, [faites la rotation](#mismatch) |
| `pqc` 231 | La preuve de possession est absente ou ne se vérifie pas. Une preuve de possession absente est refusée avant d'entrer dans un bloc, donc aucuns frais ne sont facturés. Une preuve invalide qui atteint un bloc est refusée avec `pqc` code 231 et les frais sont facturés. | Utilisez `register-key-v2 ... --pqc-key <name>` avec la même clé, sur la même chaîne et depuis le même compte ; mettez à jour un SDK qui n'envoie aucune preuve. Ne renvoyez pas la même transaction |
| `pqc` 7 ou 234 | Le compte a déjà une clé | Rien à enregistrer ; si la clé diffère, [faites la rotation](#mismatch) |
| `pqc` 232 | Ce compte a déjà utilisé cette clé | Générez une nouvelle clé ; les clés retirées ne peuvent pas revenir |
| `abstractaccount` 11 | Une clé de portefeuille de navigateur liée a signé la mauvaise chose : un compteur périmé, ou un condensat brut là où le réseau demande l'autorisation lisible (testnet, clés MetaMask) | Lisez le compteur actuel de la clé et laissez les constructeurs du portefeuille interroger le réseau (passez `rest`), puis signez à nouveau |

## Signer une transaction hybride pas à pas {#hybrid-recipe}

Chaque transaction de la voie Cosmos, sauf le premier enregistrement, porte deux signatures. L'ordre compte, car la seconde signature couvre la première :

1. Encodez le corps **sans** l'extension post-quantique (appelez ces octets `B0`) et l'auth info (`A`).
2. ML-DSA-87 signe les octets à signer construits à partir du chain id, de `B0` et de `A`. Le testnet vérifie la forme v2 : `"qorechain-pqc-hybrid-v2"`, puis le chain id, `B0` et `A`, chacun précédé de sa longueur. Demandez au réseau quelle forme il utilise (`GET /qorechain/pqc/v1/protocol_features`, fonctionnalité `pqc-sign-bytes-v2`) ; le SDK le fait pour vous lorsque vous passez `rest`.
3. Placez cette signature dans l'extension `PQCHybridSignature` (`/qorechain.pqc.v1.PQCHybridSignature`) et attachez-la au corps. C'est le **corps final**.
4. secp256k1 signe le document de signature ordinaire `SIGN_MODE_DIRECT` du corps **final**, de `A`, du chain id et du numéro de compte. Cette signature va dans la liste `signatures` de la transaction.

Ainsi, la signature post-quantique ne couvre jamais sa propre extension, et la signature classique couvre l'extension. Modifiez le corps après l'étape 4 et les deux signatures sont invalides.

`buildHybridTx` effectue les quatre étapes. Le script ci-dessous construit un envoi bancaire depuis un compte qui possède une clé, montre que la signature ML-DSA se vérifie sur `B0` et `A`, diffuse les octets bruts et relit la transaction :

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

En ligne de commande, `qorechaind tx pqc cosign` fait la même chose pour une transaction générée. Pour plusieurs signataires avec des clés différentes, voir [Signature post-quantique](/developer-guide/post-quantum-signing).

## Parcours des erreurs {#error-walkthrough}

Chaque refus ci-dessous a été provoqué sur le testnet le 21 décembre 2026 depuis un compte de test. Le SDK lève la réponse de la chaîne avec son code et son codespace.

### Code 8 : pas encore de clé, mais ce n'est pas un enregistrement {#walk-8}

Un compte sans clé enregistrée envoie un envoi bancaire. Il ne porte aucune signature post-quantique, et seul l'enregistrement peut le faire. Le client ci-dessous n'a pas de `pqcKeypair`, il signe donc de façon classique :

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

Correction : enregistrez d'abord (`ensurePqcRegistered`). Lors de mon essai, le solde du compte n'a pas changé pour ce refus.

### Code 20 : une clé existe, l'extension manque {#walk-20}

Le compte a une clé enregistrée, mais le client est construit sans `pqcKeypair`, donc la transaction n'a pas d'extension hybride :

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

Correction : passez `pqcKeypair` à `connectTx`, ou signez avec `cosign`.

### Code 231 : la preuve ne se vérifie pas {#walk-231}

Un enregistrement dont la preuve a été signée par une autre clé que celle enregistrée. L'assistant du SDK `ensurePqcRegistered` vérifie la preuve localement et n'enverrait jamais ceci ; l'exemple construit donc le message à la main et l'envoie de façon classique (ce qui est permis pour l'enregistrement) :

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

La transaction a atteint un bloc et le solde du compte a baissé des 60000 uqor de frais, comme l'indique le tableau de [Refus et que faire](#refusals). Correction : signez la preuve avec la clé que vous enregistrez, pour la même chaîne et le même compte, et ne renvoyez pas la même transaction.

### Discordance et orthographe de la mnémonique {#walk-mismatch}

Une clé différente sur la chaîne est détectée par le SDK avant tout envoi : voir [la clé sur la chaîne n'est pas la vôtre](#sdk-mismatch). Une phrase saisie avec une autre orthographe apparaît comme `raw-spelling` dans `detectPqcDerivation` : voir [rotation vers la clé canonique](#sdk-rotate).

### Code 11 {#walk-11}

Le code 11 de `abstractaccount` concerne les clés liées de portefeuilles de navigateur, pas l'enregistrement. Il est traité dans [Signature de clé liée](/developer-guide/linked-key-signing).

## Plateformes d'échange et dépositaires {#exchanges}

Un hot wallet est un compte ordinaire : avant son premier retrait, il lui faut une clé post-quantique enregistrée, et chaque retrait suivant est signé en mode hybride.

- Enregistrez une fois l'adresse de chaque hot wallet, avec la preuve de possession (`ensurePqcRegistered`, ou `register-key-v2 ... --pqc-key`). La clé doit être celle que votre service de signature détiendra.
- Conservez la clé secrète post-quantique avec le même soin que la clé classique. Une clé créée par `gen-key` ou `generatePqcKeypair()` n'existe que là où vous l'avez stockée. Une clé dérivée avec `derivePqcCanonical(address, mnemonic)` peut être reconstruite à partir de la phrase.
- Vérifiez `possession_proven: true` sur `GET /qorechain/pqc/v1/account/<address>` après l'enregistrement, avant d'ouvrir les dépôts ou les retraits sur l'adresse.
- N'enregistrez pas à nouveau si l'assistant indique `already registered`. S'il indique une discordance, arrêtez-vous et déterminez quelle clé est sur la chaîne avant de faire une rotation.
- Pour le reste d'une intégration (détection des dépôts, mémos, frais), voir [Intégration d'une plateforme d'échange](/developer-guide/exchange-integration).
## Voir aussi

- [Signature post-quantique](/developer-guide/post-quantum-signing)
- [Commandes de transaction](/cli-reference/transaction-commands)
- [Comptes et signature PQC du SDK](/sdk/concepts/accounts-pqc)
