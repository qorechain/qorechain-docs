---
slug: /sdk/concepts/accounts-pqc
title: Conturi și semnarea PQC
sidebar_label: Conturi și PQC
sidebar_position: 2
---

# Conturi și semnarea PQC

Conturile QoreChain sunt derivate dintr-un singur mnemonic BIP-39. Există două
modele de cont, ambele pe deplin suportate:

- **Derivare HD pe lane separate (legacy/implicit)** — același mnemonic
  produce un cont nativ (coin type 118), un cont EVM (coin type 60) și un cont
  SVM (coin type 501) prin căi de derivare independente. Trei chei, trei
  adrese.
- **Conturi unificate eth-native** (SDK 0.6.0, chain v3.1.83) — O SINGURĂ
  cheie `eth_secp256k1` este O SINGURĂ identitate de 20 de bytes, redată în
  toate cele trei codificări de adresă, cu un singur sold comun. Vezi
  [Conturi unificate](#unified-accounts).

## Derivare HD (legacy/implicit, coin type 118)

```ts
import {
  generateMnemonic,
  validateMnemonic,
  deriveNativeAccount,
  deriveEvmAccount,
  deriveSvmAccount,
} from "@qorechain/sdk";

const mnemonic = generateMnemonic(); // 12 words; pass 256 for 24 words

const native = await deriveNativeAccount(mnemonic);
console.log(native.address); // "qor1..."  (secp256k1, bech32)

const evm = await deriveEvmAccount(mnemonic);
console.log(evm.address); // "0x..."   (EIP-55 checksummed)

const svm = await deriveSvmAccount(mnemonic);
console.log(svm.address); // base58 ed25519 public key
```

Mnemonicul este validat (atât cuvintele, **cât și** suma de control) înainte ca
orice cheie să fie derivată, astfel încât o greșeală de tastare generează o
eroare, nu produce în tăcere un cont greșit. Poți valida explicit cu
`validateMnemonic(mnemonic)`.

### Scheme de derivare

| Tip | Curbă | Cale | Adresă |
| --- | --- | --- | --- |
| native | secp256k1 | `m/44'/118'/0'/0/{i}` | bech32 `qor` din `ripemd160(sha256(pubkey))` |
| evm | secp256k1 | `m/44'/60'/0'/0/{i}` | `0x` + `keccak256(pubkey)[-20:]`, EIP-55 |
| svm | ed25519 | `m/44'/501'/{i}'/0'` | base58 al cheii publice de 32 de bytes |

Transmite un index de cont pentru a deriva conturi suplimentare. În
TypeScript:

```ts
const second = await deriveNativeAccount(mnemonic, { accountIndex: 1 });
```

În Python/Go/Rust, indexul este un argument poziţional
(`derive_native_account(mnemonic, 1)` / `DeriveNativeAccount(mnemonic, 1)` /
`derive_native_account(&mnemonic, 1)`).

### Notă privind testele de tip known-answer

Schemele de derivare sunt deterministe și acoperite de teste known-answer în
toate cele patru SDK-uri, astfel încât același mnemonic produce adrese
identice în TypeScript, Python, Go și Rust. Acest lucru îți permite să derivi
într-un limbaj și să verifici în altul.

> Această derivare pe lane separate (`deriveNativeAccount` la coin type 118,
> plus `deriveEvmAccount` / `deriveSvmAccount`) este modelul **legacy/implicit**
> și rămâne suportat și neschimbat. Conturile unificate de mai jos sunt un
> model de identitate suplimentar, opțional.

## Conturi unificate (eth-native) {#unified-accounts}

Începând cu SDK **0.6.0** (chain v3.1.83), `deriveUnifiedAccount(mnemonic, index = 0)`
derivă O SINGURĂ cheie `eth_secp256k1` pe calea HD Ethereum
`m/44'/60'/0'/0/{index}`, ale cărei 20 de bytes de adresă
(`keccak256(pubkey)[12:]`) reprezintă ACEEAȘI identitate redată în trei
moduri:

| Lane | Codificare |
| --- | --- |
| Native | bech32 cu prefixul `qor` (`qor1…`) |
| EVM | `0x` + hex checksum mixed-case EIP-55 |
| SVM | base58 al celor 20 de bytes completați la dreapta cu 12 bytes zero (32 de bytes) |

Un depozit către **oricare** dintre cele trei ajunge într-un **singur** sold,
iar cheia este semnatarul pe lane-urile Native și EVM (pe lane-ul EVM, în interiorul unei
[ferestre de autorizare](/sdk/guides/evm#evm-window)). Lane-ul SVM este închis pe
mainnet, deci acolo SVM este doar în citire; pe testnet este deschis, iar o cheie Solana
(ed25519) acționează pentru cont doar în interiorul unei
[ferestre SVM](/developer-guide/svm-testnet-v329#window):

```ts
import {
  deriveUnifiedAccount,
  qoreAddresses,
  addressesFrom20,
} from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);

account.cosmos;       // "qor1…"   bech32, Native lane
account.evm;          // "0x…"     EIP-55 hex, EVM lane
account.svm;          // "<base58>" 32-byte SVM address (addr20 + 12 zero bytes)
account.addressBytes; // the raw 20 bytes shared by all three
account.publicKey;    // "0x…" hex string of the 33-byte compressed secp256k1 key
account.privateKey;   // "0x…" hex string (a secret: never log or commit it)
account.pqc;          // { publicKey, secretKey } — ML-DSA-87, derived below

// Decode any ONE encoding into all three:
const all = qoreAddresses({ evm: account.evm });
all.cosmos; // qor1…
all.svm;    // base58

// or straight from the raw 20 bytes:
const same = addressesFrom20(account.addressBytes);
```

`unifiedAccountFromSeed(seed32, { recoveryCode })` face același lucru pornind de la o
cheie privată secp256k1 brută de 32 de bytes. Începând cu SDK 0.13.0, calea cu seed cere
exact unul dintre un cod de recuperare `QRC1` (`generatePqcRecoveryCode()`, creat o
singură dată și păstrat separat de seed) sau un secret PQC independent de 32 de bytes;
cheia ML-DSA-87 este derivată din această a doua intrare, iar un alt cod dă o altă cheie.
Fără nicio opțiune, sau cu mai multe, apelul ridică o eroare. Un cont a cărui cheie PQC a
fost înregistrată cu 0.12 sau mai vechi încarcă acea cheie cu `{ legacySeedDerivation: true }`
(Python `legacy_seed_derivation=True`, Go `LegacySeedDerivation`, Rust
`SeedPqcOptions::legacy_seed_derivation()`, Java `SeedPqcOptions.legacy()`), ca să poată
fi rotită cu `MsgRotatePQCKey`; nu folosiți această opțiune pentru conturi noi. Conturile
derivate dintr-o mnemonică rămân neschimbate. Vezi
[Ce schimbă 0.13.0](/sdk/install#whats-new-0130).

### Derivarea seed-ului PQC

Perechea de chei ML-DSA-87 a contului este derivată determinist și este
**legată de adresă**:

```text
pqcSeed = shake256("qorechain:pqc:v1|" + cosmosAddress + "|" + mnemonic, 32)
```

astfel încât poate fi recuperată din `{ address, mnemonic }` și este
identică în toate SDK-urile QoreChain, indiferent de limbaj. (Pentru
`unifiedAccountFromSeed` înainte de 0.13.0, slotul mnemonicului era `"seed:" + hex(seed32)`; începând cu 0.13.0, calea cu seed derivă cheia din codul de recuperare sau din secretul PQC, vezi mai sus.)
Începând cu SDK 0.8.3, `derivePqcCanonical(account, mnemonic)` rezolvă mai
întâi `account` la forma sa `qor1…` cu litere mici (`canonicalAccount`), astfel
încât un bech32 cu litere mari sau forma `0x` a aceluiași cont produce aceeași
cheie. Fiecare limbaj are aceeași funcție (Python `derive_pqc_canonical`, Go
`authenticator.DerivePQCCanonical`, Rust `try_derive_pqc_canonical`, Java
`Authenticator.derivePqcCanonical`; vezi
[tabelul din ghidul Semnare hibridă](/sdk/guides/quantum-safe#canonical-derivation)),
iar același `{ address, mnemonic }` produce aceeași cheie în toate (verificat
pentru TypeScript, Python, Go și Rust în octombrie 2026).

Aceasta este generația 0 a regulii frazei, cheia pe care o înregistrează un cont
nou. Un cont a cărui cheie a fost rotită, sau care a fost creat de un portofel ce
folosește regula căii, are o altă cheie înregistrată: vezi
[Cele două reguli de derivare](#pqc-derivation-rules).

## Cele două reguli de derivare a cheii ML-DSA {#pqc-derivation-rules}

Din SDK **0.17.0** există două reguli oficiale care derivă cheia ML-DSA-87 a unui
cont din fraza sa de recuperare. Java le primește cu Java 0.17.0, după
1 ianuarie 2027. SDK **0.17.1** corectează felul în care sunt aplicate regulile (vezi
[Ce schimbă 0.17.1](/sdk/install#whats-new-0171)), iar această secțiune descrie
0.17.1; Java primește aceste corecturi cu Java 0.17.1. În ambele reguli `address` este adresa `qor1` a contului cu litere
mici (o adresă `0x` este citită în forma sa `qor1`), iar `n` este generația,
scrisă în zecimal.

**Regula 1, regula frazei**, este pentru portofelele care dețin cuvintele frazei.
`phrase` este ortografia canonică BIP-39 (litere mici, spații simple).

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

Generația 0 este cheia canonică de mai sus (`derivePqcCanonical`). Generațiile de
la 1 la 32 sunt folosite pentru rotație.

**Regula 2, regula căii**, este pentru portofelele care primesc noduri BIP-32, dar
niciodată fraza.

```text
node = BIP-32 secp256k1 node m/44'/118'/0'/20561'/i'   (i = account index, BIP-39 seed with an empty passphrase)
seed = SHAKE-256("qorechain:pqc:path:v1|" + address + "|" + n + "|" || private key of the node, 32)
n    = 0..32
```

`||` înseamnă că bytes-ii textului sunt urmați de cei 32 de bytes ai cheii private
a nodului.

Regula 2 este definită doar pentru adresa cheii clasice `m/44'/118'/0'/0/i`, în
formă Cosmos sau în formă eth-style. Rezolvatorul nu o încearcă pentru nicio altă
adresă, cum ar fi adresa eth-native `m/44'/60'/0'/0/i`. `derivePqcPathRule` și
echivalentele ei derivă în continuare o cheie pentru orice adresă le dați.

### Găsește cheia pe care o folosește un cont {#pqc-key-resolver}

Nu presupune generația 0 pentru un cont existent. `resolvePqcKey` citește cheia
înregistrată de la `GET /qorechain/pqc/v1/account/{address}` și returnează regula,
generația și perechea de chei care se potrivesc cu ea.

```ts
import { resolvePqcKey } from "@qorechain/sdk";

const { rule, generation, keypair } = await resolvePqcKey(address, phrase, {
  accountIndex: 0, // the index the address was derived at (default 0)
  rest: "https://api.qore.host",
});
```

Candidații sunt încercați în această ordine, 100 în total:

1. regula 1, generația 0;
2. regula 1, generațiile de la 1 la 32;
3. regula 2, generațiile de la 0 la 32, doar când adresa este adresa
   `m/44'/118'/0'/0/i` (formă Cosmos sau eth-style) de la `accountIndex`-ul dat;
4. cheia legacy, `SHAKE-256` din fraza așa cum este stocată;
5. cheile cu ortografie brută, generațiile de la 0 la 32: formulele regulii 1
   peste fraza exact așa cum a fost tastată, doar când acea ortografie nu este
   deja canonică.

Pentru o cheie cu ortografie brută, `phrase` de mai jos este textul exact așa cum
este stocat:

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

Ultimele două tipuri sunt doar recunoscute, niciodată create, și au nevoie de o
frază BIP-39 validă. Dacă ai deja cheia publică înregistrată,
`resolvePqcKeyOffline(address, phrase, registeredPublicKey)` face aceeași căutare
fără rețea.

Rezolvatorul folosește doar `accountIndex`-ul pe care îl transmiteți (implicit
0). Nu caută alți indecși, deci transmiteți indexul la care a fost derivată
adresa. Un portofel care nu îl știe poate încerca singur un interval de indecși
(de exemplu de la 0 la 99).

Când nimic nu se potrivește, apelul aruncă o eroare not-found. **Nu semnați.**

| Tip | Când |
| --- | --- |
| `pqc_key_not_found`, motiv `not-registered` | Contul nu are cheie. |
| `pqc_key_not_found`, motiv `no-match` | O cheie este înregistrată, dar niciun candidat nu este egal cu ea. |
| `pqc_account_index_mismatch`, motiv `no-match` | Niciun candidat nu se potrivește, iar adresa nu este nici adresa `m/44'/118'/0'/0/i` (formă Cosmos sau eth-style), nici adresa eth-native `m/44'/60'/0'/0/i` de la `accountIndex`-ul dat. De obicei indexul este greșit sau fraza aparține altui cont. |

Al treilea tip este un subtip al erorii not-found, deci codul care prinde acel tip
îl prinde în continuare. Codul care compară șirul tipului cu `pqc_key_not_found`
trebuie să accepte și `pqc_account_index_mismatch`. Verificarea nu necesită niciun
apel de rețea suplimentar. O eroare de rețea sau HTTP este raportată ca eroare
diferită, niciodată ca `not-registered`.

O opțiune `cache` reține regula și generația potrivite pentru fiecare adresă. Nu
păstrează niciodată material de cheie. În TypeScript este potrivit un `Map`. Dacă
cheia de pe lanț s-a schimbat, intrarea este eliminată, iar căutarea completă
rulează din nou.

### Rotește către generația următoare {#pqc-next-rotation}

`nextPqcKeyRotation` dă regula și generația următoare, iar
`derivePqcNextRotation` derivă și perechea de chei. Rotația rămâne în cadrul
regulii cheii curente. O cheie cu ortografie brută la generația `n` trece la regula 1
generația `n`, iar o cheie legacy trece la regula 1 generația 0.

```ts
import {
  resolvePqcKey, derivePqcNextRotation, rotationSignBytes, rotatePqcKeyMsg, pqcSign,
} from "@qorechain/sdk";

// address is the lower-case qor1 form.
const current = await resolvePqcKey(address, phrase, { rest });
const next = derivePqcNextRotation(address, phrase, current);

const bytes = new TextEncoder().encode(
  rotationSignBytes(chainId, 1, address, current.keypair.publicKey, next.keypair.publicKey),
);
const msg = rotatePqcKeyMsg({
  sender: address,
  oldPublicKey: current.keypair.publicKey,
  newPublicKey: next.keypair.publicKey,
  oldSignature: pqcSign(current.keypair.secretKey, bytes),
  newSignature: pqcSign(next.keypair.secretKey, bytes),
});
// Broadcast msg from the account, hybrid-signed with current.keypair.
```

Generația 32 este ultima. Dincolo de ea apelul aruncă
`pqc_generation_exhausted`. Nu există revenire de la început: mută fondurile într-un
cont nou. O rotație revocă și permisiunile delegate (v3.3.0): vezi
[Cheia nu se potrivește](/developer-guide/key-registration#mismatch).

### Numele în fiecare limbaj {#pqc-rule-names}

| Limbaj | Reguli | Rezolvator | Rotația următoare |
| --- | --- | --- | --- |
| TypeScript | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |
| Python | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_async`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Go (package `authenticator`) | `DerivePQCPhraseRule`, `DerivePQCPathRule`, `DerivePQCPathRuleFromNodeKey`, `PQCPathRuleNodeKey`, `DerivePQCKeyByRule` | `ResolvePQCKey`, `ResolvePQCKeyOffline` | `NextPQCKeyRotation`, `DerivePQCNextRotation` |
| Rust | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Java (din 0.17.0, clasa `PqcRules`) | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |

### Aceeași frază, portofele diferite {#pqc-wallet-accounts}

Regulile de mai sus aleg cheia post-cuantică a unei adrese. Adresa în sine vine din
cheia clasică. Conturile de tip Cosmos sunt aceleași în orice portofel. Conturile
eth-native pot diferi: SDK-ul și QoreX le derivă la `m/44'/60'/0'/0/i`, în timp ce
unii semnatari bazați pe cale, cum sunt portofelele hardware, folosesc
`m/44'/118'/0'/0/i` cu o adresă în stil eth. Asta dă un cont diferit pentru aceeași
frază, care nu este portabil în QoreX sau în SDK.

### Trimiterea pe lane-ul Native cu cheia eth

Un cont unificat semnează tranzacțiile pe calea Native cu schema
`eth_secp256k1`: semnătura clasică este secp256k1 peste **keccak256** al
bytes-ilor SignDoc (nu sha256), iar cheia publică din `SignerInfo` folosește
URL-ul de tip `/cosmos.evm.crypto.v1.ethsecp256k1.PubKey`. Calea hibridă
(`signHybridEth`, sau `EthNativeSigner` cu `signMode: "hybrid"` implicit)
atașează suplimentar extensia `PQCHybridSignature` ML-DSA-87, obligatorie pe
rețelele live.

Sunt necesare două lucruri înainte de primul transfer hibrid. Mai întâi, cheia
ML-DSA-87 a contului trebuie **înregistrată** (o singură dată). Înregistrarea
este singura tranzacție semnată clasic și scutită de regula hibridă: semneaz-o
cu `signMode: "classical"`. `publicKey` al contului este un șir hex `0x`, deci
decodează-l în bytes pentru `ecdsaPubkey`. În al doilea rând, transmite `rest`
semnatarului, ca să poată întreba rețeaua ce
[formă a sign-bytes](#sign-bytes-versions) verifică (pe `qorechain-vladi` și
`qorechain-diana` aruncă o eroare în loc să ghicească). Necesită SDK 0.8.1 sau
mai nou (0.9.0 pentru funcțiile ajutătoare de dovadă de posesie) și
`npm i @cosmjs/stargate`:

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  createClient,
  deriveUnifiedAccount,
  EthNativeSigner,
  buildRegisterPqcKeyMsg,
  signProofOfPossession,
  toBase,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";
const CHAIN_ID = "qorechain-vladi";

const client = createClient({ network: "mainnet", endpoints: { rest: REST, rpc: RPC } });
const transport = await StargateClient.connect(RPC);
const account = await deriveUnifiedAccount(mnemonic);

// The REST account record carries the number and sequence (the account must
// exist, that is, have received funds).
async function authInfo() {
  const { account: base } = await client.rest.get<{
    account: { account_number: string; sequence: string };
  }>(`/cosmos/auth/v1beta1/accounts/${account.cosmos}`);
  return { accountNumber: BigInt(base.account_number), sequence: BigInt(base.sequence) };
}

// 1) Register the ML-DSA-87 key once (classical-signed, exempt from the hybrid rule).
const classical = new EthNativeSigner(account, { signMode: "classical" });
await classical.signAndBroadcast(transport, {
  chainId: CHAIN_ID,
  ...(await authInfo()),
  messages: [
    buildRegisterPqcKeyMsg(account.cosmos, {
      pqcKeypair: account.pqc,
      ecdsaPubkey: Uint8Array.from(Buffer.from(account.publicKey.slice(2), "hex")),
      // Since v3.2.3 (SDK 0.9.0+) the new key signs a proof that its owner holds the
      // secret. Required for every new registration on both networks from v3.3.0
      // (optional before).
      // it. Leave it out on a network that has not applied v3.2.3, because an older
      // node refuses the whole transaction when the field is set.
      proofOfPossession: signProofOfPossession({
        chainId: CHAIN_ID,
        account: account.cosmos,
        keypair: account.pqc,
      }),
    }),
  ],
  fee: { amount: [{ denom: "uqor", amount: "60000" }], gas: "600000" }, // the 2,592-byte key needs about 600k gas
});

// 2) Send with the hybrid signature (the default signMode).
const signer = new EthNativeSigner(account, { rest: REST });
const res = await signer.bankSend(
  transport,
  "qor1recipient…",
  [{ denom: "uqor", amount: toBase("1.5") }],
  {
    chainId: CHAIN_ID,
    ...(await authInfo()),
    fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" }, // 0.1 uqor per gas is the floor
  },
);
console.log(res.transactionHash);
```

Pentru control la nivel inferior, `signHybridEth(params)` /
`signClassicalEth(params)` returnează bytes-ii `TxRaw` asamblați și
artefactele de semnare, iar `accountAuthInfo(baseAccount)` citește
`account_number` / `sequence` dintr-un `BaseAccount` protobuf a cărui cheie
publică on-chain folosește URL-ul de tip `eth_secp256k1` (un cont REST JSON
are nevoie ca mai întâi câmpurile să-i fie mapate, așa cum face `authInfo` mai
sus).

:::caution Actualizează la SDK 0.6.1+ pentru tranzacții hibride
SDK **0.6.1** a corectat o eroare de codificare critică pentru consens:
extensia de tx-body `/qorechain.pqc.v1.PQCHybridSignature` era serializată
JSON în `Any.value`, iar chain-ul **respingea aceste tranzacții la CheckTx**
(eroare de parsare a tranzacției). Acum este codificată protobuf (valoarea
extensiei începe cu `0x08`) în toate cele cinci limbaje. Orice tranzacție
hibridă — inclusiv lane-ul eth-native — construită cu SDK ≤ 0.6.0 este
respinsă on-chain: actualizează la 0.6.1 sau o versiune ulterioară.
:::

### Phantom și alte portofele externe {#phantom}

:::danger Eliminat în SDK 0.8.0
SDK-urile 0.6.0 - 0.7.0 conțineau `connectPhantomUnified()` și `unifiedAccountFromPhantomSignature()` (eliminate în 0.8.0; în Python și Rust, `unified_account_from_phantom_signature`, în Go, `unified.UnifiedAccountFromPhantomSignature`, în Java, `UnifiedAccounts.unifiedAccountFromPhantomSignature`), care derivau cheia de cheltuire a unui cont dintr-o semnătură Phantom peste mesajul fix `QoreChain unified account derivation v1` urmat de cheia publică base58 a portofelului.
O semnătură ed25519 este deterministă și orice site poate cere portofelului să semneze același mesaj, deci oricine a obținut vreodată semnătura poate reconstrui cheile secp256k1 și ML-DSA ale contului. Ambele funcții aruncă acum o eroare.

Dacă ați creat un cont astfel, considerați-l compromis de acum: creați un cont nou dintr-un mnemonic, mutați fondurile în el și apoi legați Phantom de noul cont ca autentificator (vezi mai jos). Contul vechi nu poate fi reparat, pentru că adresa lui este legată de cheia expusă, iar o rotire a cheii PQC înlocuiește doar jumătatea post-cuantică. Folosiți SDK 0.8.2 sau mai nou.
:::

Ca o cheie Phantom (sau MetaMask) să cheltuiască dintr-un cont, folosiți **benzile de autentificator**: înregistrați cheia portofelului cu `MsgRegisterAuthenticator`, apoi cheltuiți din contul PQC canonic prin `MsgExecuteCosmos` / `MsgExecuteEVM` sub o permisiune și o `SpendingRule`. Contul își păstrează propriile chei derivate din mnemonic, iar cheia portofelului poate fi revocată oricând. Vezi [Autentificatori și cheltuieli delegate](/sdk/guides/authenticators). Rețineți că modulul `abstractaccount` care oferă aceste benzi este oprit pe mainnet (`GET /qorechain/abstractaccount/v1/config` arată `enabled: false`; pe testnet este activat), deci o cheie de portofel nu poate fi încă legată pe mainnet; până atunci folosiți direct noul cont din mnemonic.

## Criptografie post-cuantică (PQC)

QoreChain suportă semnături **ML-DSA-87** (Dilithium-5, FIPS 204). SDK-ul
expune primitivele direct.

```ts
import {
  generatePqcKeypair,
  pqcSign,
  pqcVerify,
  ML_DSA_87_PUBLIC_KEY_LENGTH,
  ML_DSA_87_SIGNATURE_LENGTH,
} from "@qorechain/sdk";

const keypair = generatePqcKeypair();
const message = new TextEncoder().encode("hello");

const signature = pqcSign(keypair.secretKey, message);
const ok = pqcVerify(keypair.publicKey, message, signature);
```

Constantele de lungime exportate (`ML_DSA_87_PUBLIC_KEY_LENGTH`,
`ML_DSA_87_SECRET_KEY_LENGTH`, `ML_DSA_87_SIGNATURE_LENGTH`,
`ML_DSA_87_SEED_LENGTH`) îți permit să validezi dimensiunile buffer-elor.

> Dedesubt, primitivele PQC provin din
> [**qorechain-pqc**](/developer-guide/post-quantum-signing) — biblioteca
> open-source, bazată exclusiv pe standarde, care încapsulează implementări
> auditate FIPS-204/203/202 în spatele unui API unic și consistent, în șase
> limbaje (JavaScript/TypeScript, Rust, Go, C, Python, Java). Apelează-o
> direct atunci când ai nevoie de primitivele brute sau de formatarea
> `hybridSignBytes` în afara SDK-ului.

### Semnatari pluggable

Pentru compoziție, SDK-ul oferă o abstracție `Signer`, plus implementările
`PqcSigner` și `HybridSigner`, și un tip `SignatureMode` (`"classical" | "pqc" |
"hybrid"`). Folosește-le atunci când vrei să conectezi semnarea PQC în propriul
tău flux, în loc să apelezi direct primitivele.

## Semnarea hibridă {#hybrid-signing}

O tranzacție **hibridă** poartă atât o semnătură clasică secp256k1, cât și o
semnătură ML-DSA-87, astfel încât rămâne validă sub verificare clasică, în
timp ce câștigă protecție post-cuantică. Partea post-cuantică călătorește ca
o extensie `PQCHybridSignature` pe tranzacție.

:::caution Semnarea hibridă este obligatorie pe calea Native
Începând cu versiunea de chain **v3.2.0** (ambele rețele rulează v3.3.0), valoarea implicită a rețelei este `hybrid_signature_mode = required`,
cu `allow_classical_fallback = false`. Semnarea hibridă prin `buildHybridTx` /
`signAndBroadcastHybrid` (transmite `rest`), sau `signHybridEth` /
`EthNativeSigner` pentru conturile unificate eth-native, este **obligatorie**
pentru tranzacțiile pe calea Native; tranzacțiile Native doar-clasice sunt
respinse on-chain. Tranzacțiile EVM sunt un lane separat, dar începând cu
v3.2.0 sunt admise doar de la un cont cu o cheie ML-DSA-87 înregistrată și cu o
[fereastră de autorizare](/sdk/guides/evm#evm-window) deschisă.
:::

:::caution Tranzacțiile hibride cu SDK ≤ 0.6.0 sunt respinse
Versiunea 0.6.1 a corectat codificarea extensiei `PQCHybridSignature` (JSON →
protobuf, critică pentru consens). Tranzacțiile hibride construite cu SDK
0.6.0 sau anterior eșuează la CheckTx cu o eroare de parsare a tranzacției —
actualizează la 0.6.1+.
:::

Constructorul end-to-end pentru un cont coin-type-118 este
`signAndBroadcastHybrid` (sau `buildHybridTx` pentru a construi fără a
difuza). Are nevoie de semnatarul clasic, de perechea de chei ML-DSA-87 a
contului, de numărul contului și de sequence, precum și de `rest`.
Pentru un cont coin-type-118 în TypeScript, cea mai scurtă cale este `TxClient`-ul
hibrid (SDK 0.9.0): transmite perechea de chei la conectare și fiecare
tranzacție este semnată hibrid, iar `fee: "auto"` simulează chiar tranzacția
hibridă (doar înregistrarea rămâne clasică):

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  toBase,
} from "@qorechain/sdk";

const client = createClient({
  network: "mainnet",
  endpoints: { rest: "https://api.qore.host", rpc: "https://rpc.qore.host", evmRpc: "https://evm.qore.host" },
});
const account = await deriveNativeAccount(mnemonic);                  // coin type 118
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);     // the key registered on-chain

const tx = await client.connectTx(signer, { pqcKeypair });            // signs every transaction hybrid
await tx.bankSend("qor1recipient…", [{ denom: "uqor", amount: toBase("1.5") }]);
```

Pentru control explicit asupra taxei, a numărului contului și a sequence, folosește
`signAndBroadcastHybrid` (SDK 0.8.1 sau mai nou, `npm i @cosmjs/stargate`):

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  signAndBroadcastHybrid,
  qorechainRegistry,
  MSG_SEND_TYPE_URL,
  toBase,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";

const account = await deriveNativeAccount(mnemonic);                  // coin type 118
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);     // the key registered on-chain
const transport = await StargateClient.connect(RPC);
const info = await transport.getSequence(account.address);            // { accountNumber, sequence }

const result = await signAndBroadcastHybrid({
  registry: qorechainRegistry(),
  signer,
  pqcKeypair,
  messages: [
    {
      typeUrl: MSG_SEND_TYPE_URL,
      value: {
        fromAddress: account.address,
        toAddress: "qor1recipient…",
        amount: [{ denom: "uqor", amount: toBase("1.5") }],
      },
    },
  ],
  fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" }, // 0.1 uqor per gas is the floor
  chainId: "qorechain-vladi",
  accountNumber: info.accountNumber,
  sequence: info.sequence,
  rest: REST,        // lets the SDK pick the v1/v2 PQC sign-bytes form
  transport,
});
```

### Condiție prealabilă on-chain

Înainte ca o tranzacție hibridă să poată fi verificată PQC, cheia publică PQC a
semnatarului trebuie să fie **înregistrată** prin `MsgRegisterPQCKeyV2`
(semnată clasic, scutită de regula hibridă pentru un cont care nu are încă nicio
cheie). O fac
`ensurePqcRegistered` / `buildRegisterPqcKeyMsg` din SDK,
`qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`
(`<name>` este cheia locală din `gen-key` sau `recover-key`; comanda funcționează de la
v3.2.3) sau un portofel QoreChain. Comanda mai veche `tx pqc register-key` este
legacy și nu poate purta o dovadă de posesie, așa că de la v3.3.0 ambele rețele o refuză.
`includePqcPublicKey: true` doar încapsulează cheia în extensie; **nu** o
înregistrează, iar chain-ul nu înregistrează o cheie la prima utilizare. Începând
cu v3.2.3, chain-ul refuză cheile slabe, degenerate și refolosite și acceptă o
dovadă de posesie, care a fost opțională până la v3.3.0 și este
obligatorie pentru fiecare înregistrare nouă pe ambele rețele de la v3.3.0 (o dovadă lipsă este refuzată înainte de a intra într-un bloc, deci nu se percepe comision; o dovadă invalidă într-un bloc este codul `pqc` 231 și costă comisionul; vezi
[Reguli de integritate a cheii](/architecture/post-quantum-security#key-integrity)). În SDK
0.9.0, `ensurePqcRegistered` atașează singur dovada odată ce rețeaua a aplicat
v3.2.3, iar `signProofOfPossession` / `verifyProofOfPossession` sunt exportate
pentru înregistrările construite manual; constructorii 0.8.x înregistrează fără
dovadă, ceea ce ambele rețele acceptau înainte de v3.3.0 și refuză de la v3.3.0.

### Ce formă a sign-bytes? {#sign-bytes-versions}

Jumătatea ML-DSA-87 a unei tranzacții hibride este semnată peste una dintre
două forme de bytes, iar o rețea o verifică exact pe una la un anumit height:

```text
v1: BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
v2: "qorechain-pqc-hybrid-v2" ‖ BE64(len chainId) ‖ chainId ‖ BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
```

`B0` este corpul tranzacției fără extensia PQC, iar `A` sunt bytes-ii
`AuthInfo`. `qorechain-vladi` și `qorechain-diana` verifică ambele **v2**.
Trecerea a fost înregistrată sub numele de upgrade `v3.2.0` pe mainnet și sub
`v3.1.98` (apoi `v3.2.0`) pe testnet. Un client citește mai întâi funcția de protocol
`pqc-sign-bytes-v2` la `GET /qorechain/pqc/v1/protocol_features`. Doar când ruta aceea nu
poate fi citită întreabă `GET /cosmos/upgrade/v1beta1/applied_plan/{name}` pentru **ambele**
nume și folosește v2 dacă oricare dintre height-uri este peste zero (SDK 0.13.0 și
ulterior funcționează astfel). SDK-ul face acest
lucru pentru tine: fiecare constructor hibrid primește `signBytesVersion`
(`"auto"` implicit, sau `"v1"` / `"v2"`), iar `"auto"` are nevoie de URL-ul REST
al rețelei (`rest`) pe aceste două chain-uri: aruncă o eroare în loc să
ghicească. Căile de nivel înalt reapelează rezolvarea și reîncearcă o dată
când chain-ul refuză semnătura cu codul `pqc` 21. În testele unitare,
transmite `signBytesVersion` explicit, ca testul să nu depindă de un nod live.
Vezi și [Depanarea codului 21](/developer-guide/post-quantum-signing#code-21).

### Contractul tranzacției hibride (nivel general)

Semnătura ML-DSA-87 este calculată prima, peste sign-bytes-ii hibrizi (corpul
**fără** extensia PQC), și atașată ca extensia `PQCHybridSignature`. Semnătura
clasică este apoi făcută peste bytes-ii standard de semnare ai corpului final,
extensia **inclusă**. Funcțiile ajutătoare de nivel inferior
(`encodeHybridExtension`, `attachHybridExtension`,
`buildHybridSignatureExtension`, `HYBRID_SIG_TYPE_URL`) și constructorii
end-to-end (`buildHybridTx`, `signAndBroadcastHybrid`) sunt exportate pentru
utilizare avansată.

> Trimiterea tranzacției hibride este calea obligatorie pe rețeaua live
> pentru tranzacțiile cosmos. Primitivele locale de semnare/verificare și
> funcțiile ajutătoare de construire a tranzacțiilor sunt disponibile deja
> astăzi.

## Rotația cheii PQC

Începând cu SDK 0.7.0, un cont își poate roti cheia ML-DSA-87 către o cheie
nouă, de **același algoritm** — migrând canonic o cheie legacy
`shake256(mnemonic)` către cheia legată de adresă
`shake256("qorechain:pqc:v1|addr|mnemonic")` — prin
`rotatePqcKeyMsgFromMnemonic` (ambele chei semnează dual bytes-ii rotației).
Vezi [Rotația cheii](/sdk/guides/authenticators#key-rotation) în ghidul
Autentificatori pentru un exemplu complet. Pentru a roti de la o generație la următoarea, vezi
[Rotește către generația următoare](#pqc-next-rotation).

## Identificatori de algoritm

SDK-ul exportă ID-uri de algoritm și funcții ajutătoare pentru lucrul la
nivel de protocol: `AlgorithmUnspecified`, `AlgorithmDilithium5`,
`AlgorithmMLKEM1024`, `algorithmName(id)` și `isSignatureAlgorithm(id)`.
