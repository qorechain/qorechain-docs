---
slug: /developer-guide/key-registration
title: Kuantum Sonrası Anahtarınızı Kaydetme ve Kanıtlama
sidebar_label: Anahtar Kayıt Rehberi
---

# Kuantum Sonrası Anahtarınızı Kaydetme ve Kanıtlama

Cosmos şeridinde işlem gönderen her hesabın zincir üzerinde kayıtlı bir kuantum sonrası (ML-DSA-87) anahtarı olmalıdır. Bu sayfa her başlangıç durumunu adım adım anlatır: yeni bir hesap, zaten anahtarı olan bir hesap, bir hakediş (vesting) veya multisig hesabı ve artık eşleşmeyen bir anahtar. İmzalamanın kendisinin nasıl çalıştığı için bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing).

:::note Hangi ağda ne geçerli
**Sahiplik kanıtı** (yeni anahtarın, kayıtla birlikte gönderilen imzası) her iki ağda da her yeni kayıt için **zorunludur**: test ağı `qorechain-diana` üzerinde v3.3.0'dan beri ve ana ağ `qorechain-vladi` üzerinde v3.3.0'dan itibaren (4.881.500 yüksekliği). Yaklaşık 46.000 gaz tutar ve aynı komut her yerde çalışır. Daha önce kaydedilmiş anahtarlar süre sınırı olmadan çalışmaya devam eder.
:::

## Durumunuzu bulun {#find-your-case}

Önce zincirin adresiniz için ne tuttuğuna bakın:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Gördüğünüz | Yapmanız gereken |
| --- | --- |
| Kayıtlı anahtar yok | [İlk anahtarınızı kaydedin](#first-registration) |
| Bir anahtar var ve cüzdanınızın ya da anahtar dosyanızın tuttuğu anahtar bu | Kaydedilecek bir şey yok. `possession_proven` değeri `false` ise bkz. [kanıtlayın](#prove) |
| Bir anahtar var, ancak cüzdanınız veya aracınız farklı bir anahtar türetiyor | [Anahtar eşleşmiyor](#mismatch) |

İkinci kez kayıt yapmak hiçbir zaman gerekmez. Zaten anahtarı olan bir hesap için gönderilen kayıt reddedilir (`pqc` kodu 7 veya klasik imzalandıysa kod 234). Kayıtlı anahtar sizinse bunu başarı sayın ve devam edin.

## İlk anahtarınızı kaydedin {#first-registration}

Başlamadan önce hesapta ücret için harcanabilir bir QOR bakiyesi bulunmalıdır. `--gas 600000` ile asgari ücret 60000 uqor'dur (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Bu ilk kayıt, klasik olarak imzalanan tek Cosmos şeridi işlemidir. Bundan sonra her Cosmos şeridi işlemi hibrit imzalanır (`qorechaind tx pqc cosign` veya bunu sizin yerinize yapan bir cüzdan ya da SDK).

**Anahtarı yedekleyin.** `gen-key` ile üretilen anahtar rastgeledir ve yalnızca kendi dosyasında bulunur. Anımsatıcı ifadenizden yeniden oluşturabileceğiniz bir anahtar istiyorsanız, 1. adımda `gen-key` yerine `recover-key` kullanın (bkz. [türetme ve kurtarma](/developer-guide/post-quantum-signing#key-derivation)).

QoreX ve SDK'lar kaydı sizin yerinize yapar. SDK'larda `ensurePqcRegistered` (Python'da `ensure_pqc_registered`, Go'da `EnsurePQCRegistered`) çağrılır: anahtarınız zaten kayıtlıysa hiçbir şey yapmaz, kayıt yaparken kanıtı ekler. Çalışan örnekler [SDK ile kaydolun](#sdk) bölümündedir (SDK 0.16.1 ve sonrası).

## SDK ile kaydolun {#sdk}

Aşağıdaki örnekler 0.16.1 SDK'larını kullanır (npm üzerinde `@qorechain/sdk`, PyPI üzerinde `qorechain-sdk`, Go modülü olarak `github.com/qorechain/qorechain-sdk/packages/go`). Her örnek, 21 Aralık 2026'da test için oluşturulmuş ve her biri 1 QOR ile fonlanmış hesaplarla test ağı `qorechain-diana` üzerinde çalıştırıldı. İfade `MNEMONIC` ortam değişkeninden okunur: bir ifadeyi asla kaynak koduna yazmayın.

Yardımcı tek çağrıda dört şey yapar: hesabı okur, kaydı **sahiplik kanıtıyla birlikte** yalnızca hesabın anahtarı yoksa gönderir, anahtarınız zaten oradaysa hiçbir şey yapmaz ve orada farklı bir anahtar varsa reddeder (hiçbir şey göndermez).

### Yeni hesap, ardından aynı çağrı tekrar {#sdk-fresh}

Yeni bir hesapta kayıt ilk işlemdir. Aynı programı ikinci kez çalıştırın: sonuç aynı kalır (idempotent).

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

İlk çalıştırma, ardından ikinci çalıştırma (adresler kısaltılmıştır):

```text
qor1w0yh…ygj registered, tx 33957C0F…877000
qor1w0yh…ygj already registered
```

Bundan sonra `GET /qorechain/pqc/v1/account/<address>`, 12210371 yüksekliğinde `possession_proven: true` gösterdi.

**Python** (`pip install qorechain-sdk==0.16.1`, içe aktarma adı `qorsdk`). Aynı dosya eşleşmeme durumunu da gösterir:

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

Yeniden çalıştırın: ilk satır `already registered` olur.

**Go** (`go get github.com/qorechain/qorechain-sdk/packages/go@v0.16.1`). `common/common.go` hesap numarasını ve sequence değerini okur:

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

Yeniden çalıştırın: ilk satır `already registered` olur.

### Zincirdeki anahtar sizin değil (eşleşmeme) {#sdk-mismatch}

Hesabın zaten bir anahtarı varsa ve siz başka bir tane sunarsanız, yardımcı hiçbir şey göndermeden hata verir. TypeScript'te hata `PqcKeyMismatchError`'dır. `address`, `registeredPublicKey` ve `publicKey` taşır ve `kind` değeri `pqc_key_mismatch`'tir. `./lib.mjs` dosyasını içe aktaran TypeScript örnekleri (burada döndürme ve kod 231 adım adım incelemesi) yanlarına `lib.mjs` olarak kaydedilen bu yardımcıyı kullanır:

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

Eşleşmeme, yeniden kaydolmanın değil, döndürmenin işaretidir: bkz. sonraki bölüm.

### Kanonik anahtara döndürün {#sdk-rotate}

İfadesi büyük harflerle, fazladan boşluklarla veya tam genişlikli karakterlerle yazılmış bir hesap, ifadeden **yazıldığı haliyle** türetilmiş bir anahtar aldı (ham yazım). Klasik adres her yazım için aynıdır, yalnızca kuantum sonrası anahtar farklıdır. Bugünün araçları kanonik biçimi kullanır (küçük harf, tek boşluk), bu yüzden başka bir anahtar türetir ve her hibrit işlem başarısız olur (`pqc` kodu 21). SDK hangi türetmenin kayıtlı olduğunu bulur ve döndürmeyi kurar. Döndürme işlemini **eski** anahtar imzalar, çünkü döndürme gerçekleşene kadar kayıtlı anahtar odur.

Test için hesap önce ham yazımlı anahtarını kaydetti (eski bir aracın yapacağı gibi). Sonra:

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

Yanıt `legacy` ise, anahtar yalnızca ifadeden türeten eski bir araçtan gelmiştir: `rotatePqcKeyMsgFromMnemonic` (TypeScript) ile döndürün ve `oldDerivation: "bridge"` belirtin ya da CLI'da `--old-derivation bridge` kullanın (bkz. [anahtar eşleşmiyor](#mismatch)). Yanıt `unknown` ise, anahtar başka bir yerden gelmiştir (başka bir ifade, bir kurtarma kodu veya bir `gen-key` dosyası): o kaynakla imzalayın.

## Anahtarsız başlayan hakediş ve diğer hesaplar {#keyless}

Hakediş hesaplarının ve hiç işlem göndermeden fonlanmış diğer hesapların kayıtlı anahtarı yoktur. **İlk işlemleri anahtar kaydı olmalıdır.** Başka her şey `pqc` kodu 8 ile reddedilir (veya hiçbir şeyin doğrulayamadığı kuantum sonrası imza taşıyorsa kod 20).

- Ücret **harcanabilir** coinlerden ödenmelidir. Hakediş takvimiyle hâlâ kilitli olan coinler ücret ödeyemez. Bakiyenin tamamı kilitliyse hesaba önce az miktarda QOR gönderin, sonra kaydedin.
- Delege etmeyi, hapisten çıkarmayı (unjail), ödül çekmeyi veya oy kullanmayı planlamadan önce kaydolun. v3.3.0'da `MsgUnjail` için de kayıtlı bir anahtar gerekir: hapisteki bir doğrulayıcı operatörü önce kaydolur, sonra hibrit imzayla hapisten çıkar.

Sırasıyla yapılacaklar:

1. Hesabı kontrol edin: anahtar yoksa `GET /qorechain/pqc/v1/account/<address>` `"found": false` yanıtını verir.
2. Hesabın kayıt ücretine yetecek kadar **harcanabilir** QOR tuttuğundan emin olun (`--gas 600000` ile 60000 uqor).
3. Hesabın kendi anahtarıyla, kanıtla birlikte kaydedin: [CLI](#first-registration) veya [bir SDK](#sdk-fresh). Klasik imzalanabilen tek işlem kayıttır.
4. Ancak bundan sonra delege edin, oy kullanın, hapisten çıkarın (unjail) veya gönderin. Bundan sonra her işlem hibrittir.

Reddi, hiç işlem göndermemiş sade bir hesapta doğruladım ([kod 8](#walk-8)). Bir hakediş hesabının kendisini test etmedim.

### Multisig hesapları {#multisig}

Multisig'in her üyesi önce kendi hesabından, yukarıdaki gibi **kendi** anahtarını kaydeder. Ancak bundan sonra multisig'in kuantum sonrası üye kümesi kaydedilebilir. Bkz. [zincir v3.2.7 multisig](/developer-guide/post-quantum-signing#v327).

## Kanıtsız kaydedilmiş bir anahtarı kanıtlayın (v3.3.0, test ağı) {#prove}

Kanıtsız kaydedilen anahtarlar çalışmaya devam eder. `possession_proven: false` gösterirler. Bir anahtarı değiştirmeden kanıtlayabilirsiniz:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Yerel anahtar kayıtlı anahtar değilse komut imzalamayı reddeder.

Aynı kanıt bir SDK (0.16.1) ile. Yardımcı hesabı okur, `possession_proven` zaten `true` ise hiçbir şey göndermez, kayıtlı anahtar elinizdeki anahtar değilse reddeder, aksi halde kanıtı hibrit bir işlem olarak gönderir. Kanıtla kaydedilmiş bir hesaba karşı çalıştırıldığında şu yanıtı verir (v3.3.0'da her yeni kayıt bir kanıt taşıdığı için test ağında gönderme dalını çalıştıracak kanıtsız bir anahtar üretemedim):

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

Üçü de `already proven, nothing sent` yazdırdı. Mesajı kendi işleminize koymak isterseniz `buildProvePqcKeyPossessionMsg` (TypeScript), `build_prove_pqc_key_possession_msg` (Python) ve `messages.BuildProvePQCKeyPossessionMsg` (Go) mesajı tek başına oluşturur.

Yukarıdaki `qorechaind tx pqc prove-key` komutu CLI kaynağından belgelenmiştir ve bu sayfa için çalıştırılmadı.

## Anahtar eşleşmiyor {#mismatch}

Aracınız kayıtlı olandan farklı bir anahtar türetiyor ve her hibrit işlem başarısız oluyor (`pqc` kodu 21 veya bir SDK'dan eşleşmeme hatası). **Yeniden kaydolmayın.** Eski anahtardan yeni anahtara döndürün (rotate). Eski anahtarı üretebiliyor olmanız gerekir.

| Anahtarın farklı olma nedeni | Eski anahtar | İlerleme yolu |
| --- | --- | --- |
| Anımsatıcıdan tek başına türeten eski bir araçla kaydedilmiş | `bridge` türetmesi | `--old-derivation bridge` ile döndürün (aşağıda) |
| Büyük harfli, fazladan boşluklu veya tam genişlikli karakterli bir anımsatıcıyla kaydedilmiş | ifadeden, yazıldığı haliyle türetilmiş | Aşağıdaki SDK yardımcılarını kullanın; ifadeyi o zaman yazıldığı gibi yazın |
| Rastgele bir anahtar dosyasıyla (`gen-key`) kaydedilmiş | yalnızca o dosyada | O dosyayla imzalayın. Dosya olmadan anahtar yeniden oluşturulamaz |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

`--old-derivation` değerini (`bridge` veya `adapter`) her zaman kendiniz belirtin.

**Anımsatıcı yazımı.** Bir anımsatıcının kanonik biçimi, küçük harfli ve tek boşlukla ayrılmış kelimelerinden oluşur. v3.3.0 `qorechaind`, verdiğiniz ifadeyi bu biçime çevirir; bu nedenle başka bir yazımdan türetilmiş anahtarı yeniden oluşturamaz. SDK'lar 0.16.1 sürümünden itibaren bunu yapabilir: `detectPqcDerivation` kayıtlı anahtarı hangi türetmenin ürettiğini söyler (`canonical`, `raw-spelling`, `legacy` veya `unknown`), `rotatePqcKeyMsgFromRawSpelling` ise kanonik anahtara döndürmeyi kurar. `unknown`, anahtarın kaybolduğu anlamına gelmez: daha sonraki bir nesil veya yol kuralı anahtarı olabilir. SDK 0.17.0 sürümünden itibaren `resolvePqcKey` [her iki türetme kuralını](/sdk/concepts/accounts-pqc#pqc-derivation-rules) da arar.

:::warning Döndürmek devredilmiş izinlerinizi iptal eder (v3.3.0)
Bir hesap kuantum sonrası anahtarını döndürdüğünde, **verdiği her authz yetkisi ve ücret izni ile her bağlı anahtar aynı işlemde iptal edilir** (test ağında v3.3.0'dan beri). Döndürmeden önce bunları not edin ve sonrasında yeniden kurun. Döndürmek, stake'i çözmekle aynı şey değildir: stake edilmiş coinlere dokunulmaz.
:::

## Ret kodları ve ne yapılmalı {#refusals}

| Ret | Anlamı | Çözüm |
| --- | --- | --- |
| `pqc` 8 | Kayıtlı anahtar yok ve işlemde kuantum sonrası imza yok | [Önce kaydedin](#first-registration) |
| `pqc` 20 | Kayıtlı bir anahtar var ama kuantum sonrası imza yok; veya anahtarı olmayan bir hesaptan imza | `cosign` ile veya hibrit destekli bir cüzdanla imzalayın; anahtar yoksa kaydedin |
| `pqc` 21 | Kuantum sonrası imza doğrulanmadı | Bkz. [kod 21 sorun giderme](/developer-guide/post-quantum-signing#code-21); anahtar farklıysa [döndürün](#mismatch) |
| `pqc` 231 | Sahiplik kanıtı eksik veya doğrulanmıyor. Eksik sahiplik kanıtı bir bloğa girmeden reddedilir, bu yüzden ücret alınmaz. Bir bloğa ulaşan geçersiz kanıt `pqc` kodu 231 ile reddedilir ve ücret alınır. | Aynı anahtarla, aynı zincirde ve aynı hesaptan `register-key-v2 ... --pqc-key <name>` kullanın; kanıt göndermeyen bir SDK'yı güncelleyin. Aynı işlemi yeniden göndermeyin |
| `pqc` 7 veya 234 | Hesabın zaten bir anahtarı var | Kaydedilecek bir şey yok; anahtar farklıysa [döndürün](#mismatch) |
| `pqc` 232 | Bu hesap bu anahtarı daha önce kullandı | Yeni bir anahtar üretin; emekli edilmiş anahtarlar geri dönemez |
| `abstractaccount` 11 | Bağlı bir tarayıcı cüzdanı anahtarı yanlış şeyi imzaladı: eski bir sayaç veya ağın okunabilir yetkilendirme istediği yerde çıplak bir özet (test ağı, MetaMask anahtarları) | Anahtarın güncel sayacını okuyun ve cüzdan oluşturucularının ağa sormasını sağlayın (`rest` geçirin), sonra yeniden imzalayın |

## Hibrit bir işlemi adım adım imzalayın {#hybrid-recipe}

Cosmos şeridindeki her işlem, ilk kayıt dışında iki imza taşır. Sıra önemlidir, çünkü ikinci imza birincisini kapsar:

1. Gövdeyi kuantum sonrası uzantı **olmadan** kodlayın (baytlara `B0` deyin) ve auth info'yu (`A`) kodlayın.
2. ML-DSA-87, zincir kimliğinden, `B0`'dan ve `A`'dan oluşturulan imzalanacak baytları imzalar. Test ağı v2 biçimini doğrular: `"qorechain-pqc-hybrid-v2"`, ardından zincir kimliği, `B0` ve `A`; her birinin önünde uzunluğu bulunur. Ağın hangi biçimi kullandığını ağa sorun (`GET /qorechain/pqc/v1/protocol_features`, özellik `pqc-sign-bytes-v2`); `rest` geçirdiğinizde SDK bunu sizin için yapar.
3. Bu imzayı `PQCHybridSignature` uzantısına (`/qorechain.pqc.v1.PQCHybridSignature`) koyun ve gövdeye ekleyin. Bu, **son gövdedir**.
4. secp256k1, **son** gövdenin, `A`'nın, zincir kimliğinin ve hesap numarasının olağan `SIGN_MODE_DIRECT` imza belgesini imzalar. Bu imza işlemin `signatures` listesine girer.

Yani kuantum sonrası imza kendi uzantısını hiçbir zaman kapsamaz, klasik imza ise uzantıyı kapsar. 4. adımdan sonra gövdeyi değiştirirseniz iki imza da bozulur.

`buildHybridTx` dört adımı yapar. Aşağıdaki betik, anahtarı olan bir hesaptan bir bank send oluşturur, ML-DSA imzasının `B0` ve `A` üzerinde doğrulandığını gösterir, ham baytları yayınlar ve işlemi geri okur:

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

Komut satırında `qorechaind tx pqc cosign`, oluşturulmuş bir işlem için aynısını yapar. Farklı anahtarlara sahip birkaç imzalayan için bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing).

## Hataların adım adım incelenmesi {#error-walkthrough}

Aşağıdaki her ret, 21 Aralık 2026'da test ağında bir test hesabından tetiklendi. SDK, zincirin yanıtını kodu ve codespace'iyle birlikte fırlatır.

### Kod 8: henüz anahtar yok, ama bu bir kayıt değil {#walk-8}

Kayıtlı anahtarı olmayan bir hesap bir bank send gönderir. İşlem kuantum sonrası imza taşımaz ve bunu yalnızca kayıt yapabilir. Aşağıdaki istemcide `pqcKeypair` yoktur, bu yüzden klasik olarak imzalar:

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

Çözüm: önce kaydolun (`ensurePqcRegistered`). Benim çalıştırmamda bu ret için hesabın bakiyesi değişmedi.

### Kod 20: anahtar var, uzantı eksik {#walk-20}

Hesabın kayıtlı bir anahtarı var, ancak istemci `pqcKeypair` olmadan oluşturulmuş, bu yüzden işlemde hibrit uzantı yok:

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

Çözüm: `pqcKeypair` değerini `connectTx` işlevine geçirin veya `cosign` ile imzalayın.

### Kod 231: kanıt doğrulanmıyor {#walk-231}

Kanıtı, kaydedilen anahtardan farklı bir anahtarla imzalanmış bir kayıt. SDK yardımcısı `ensurePqcRegistered` kanıtı yerelde kontrol eder ve bunu asla göndermezdi; bu yüzden örnek mesajı elle oluşturur ve klasik olarak gönderir (kayıt için buna izin verilir):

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

İşlem bir bloğa ulaştı ve hesabın bakiyesi, [Ret kodları ve ne yapılmalı](#refusals) bölümündeki tablonun dediği gibi 60000 uqor ücret kadar düştü. Çözüm: kanıtı kaydettiğiniz anahtarla, aynı zincir ve aynı hesap için imzalayın ve aynı işlemi yeniden göndermeyin.

### Eşleşmeme ve anımsatıcı yazımı {#walk-mismatch}

Zincirdeki farklı bir anahtarı SDK, herhangi bir şey göndermeden yakalar: bkz. [zincirdeki anahtar sizin değil](#sdk-mismatch). Başka bir yazımla girilmiş bir ifade `detectPqcDerivation` içinde `raw-spelling` olarak görünür: bkz. [kanonik anahtara döndürün](#sdk-rotate).

### Kod 11 {#walk-11}

`abstractaccount` kod 11, kayıtla değil, bağlı tarayıcı cüzdanı anahtarlarıyla ilgilidir. [Bağlı anahtar imzalama](/developer-guide/linked-key-signing) sayfasında ele alınır.

## Borsalar ve saklama kuruluşları {#exchanges}

Bir sıcak cüzdan sıradan bir hesaptır: ilk çekiminden önce kayıtlı bir kuantum sonrası anahtara ihtiyaç duyar ve ondan sonraki her çekim hibrit imzalanır.

- Her sıcak cüzdan adresini sahiplik kanıtıyla bir kez kaydedin (`ensurePqcRegistered` veya `register-key-v2 ... --pqc-key`). Anahtar, imzalama hizmetinizin tutacağı anahtar olmalıdır.
- Kuantum sonrası gizli anahtarı klasik anahtar kadar özenle saklayın. `gen-key` veya `generatePqcKeypair()` ile üretilen bir anahtar yalnızca sakladığınız yerde bulunur. `derivePqcCanonical(address, mnemonic)` ile türetilen bir anahtar ifadeden yeniden oluşturulabilir.
- Kayıttan sonra, adreste yatırma veya çekimleri açmadan önce `GET /qorechain/pqc/v1/account/<address>` üzerinde `possession_proven: true` olduğunu kontrol edin.
- Yardımcı `already registered` bildirirse yeniden kaydolmayın. Eşleşmeme bildirirse, döndürmeden önce zincirde hangi anahtarın olduğunu bulana kadar durun.
- Bir entegrasyonun geri kalanı için (yatırma tespiti, memolar, ücretler) bkz. [Borsa Entegrasyonu](/developer-guide/exchange-integration).

## İlgili

- [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing)
- [İşlem Komutları](/cli-reference/transaction-commands)
- [SDK Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc)
