---
slug: /sdk/concepts/accounts-pqc
title: Comptes et signature PQC
sidebar_label: Comptes et PQC
sidebar_position: 2
---

# Comptes et signature PQC

Les comptes QoreChain sont dérivés d'un unique mnémonique BIP-39. Il existe deux
modèles de compte, tous deux entièrement pris en charge :

- **Dérivation HD par voie (legacy/défaut)** — le même mnémonique produit un
  compte natif (coin type 118), un compte EVM (coin type 60) et un compte SVM
  (coin type 501) via des chemins de dérivation indépendants. Trois clés, trois
  adresses.
- **Comptes unifiés eth-natifs** (SDK 0.6.0, chaîne v3.1.83) — UNE seule clé
  `eth_secp256k1` constitue UNE identité de 20 octets rendue sous les trois
  encodages d'adresse, avec un solde partagé unique. Voir
  [Comptes unifiés](#unified-accounts).

## Dérivation HD (legacy/défaut, coin type 118)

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

Le mnémonique est validé (mots **et** somme de contrôle) avant toute dérivation
de clé : une faute de frappe lève donc une erreur au lieu de produire
silencieusement un mauvais compte. Vous pouvez le valider explicitement avec
`validateMnemonic(mnemonic)`.

### Schémas de dérivation

| Type | Courbe | Chemin | Adresse |
| --- | --- | --- | --- |
| native | secp256k1 | `m/44'/118'/0'/0/{i}` | bech32 `qor` de `ripemd160(sha256(pubkey))` |
| evm | secp256k1 | `m/44'/60'/0'/0/{i}` | `0x` + `keccak256(pubkey)[-20:]`, EIP-55 |
| svm | ed25519 | `m/44'/501'/{i}'/0'` | base58 de la clé publique de 32 octets |

Passez un index de compte pour dériver des comptes supplémentaires. En
TypeScript :

```ts
const second = await deriveNativeAccount(mnemonic, { accountIndex: 1 });
```

En Python/Go/Rust, l'index est un argument positionnel
(`derive_native_account(mnemonic, 1)` / `DeriveNativeAccount(mnemonic, 1)` /
`derive_native_account(&mnemonic, 1)`).

### Note sur les vecteurs de test (known-answer)

Les schémas de dérivation sont déterministes et couverts par des tests à
réponse connue (known-answer) dans les quatre SDK : le même mnémonique produit
donc des adresses identiques en TypeScript, Python, Go et Rust. Vous pouvez
ainsi dériver dans un langage et vérifier dans un autre.

> Cette dérivation par voie (`deriveNativeAccount` au coin type 118, plus
> `deriveEvmAccount` / `deriveSvmAccount`) est le modèle **legacy/défaut** et
> reste prise en charge sans changement. Les comptes unifiés ci-dessous sont un
> modèle d'identité supplémentaire, en opt-in.

## Comptes unifiés (eth-natifs) {#unified-accounts}

Depuis le SDK **0.6.0** (chaîne v3.1.83), `deriveUnifiedAccount(mnemonic, index = 0)`
dérive UNE clé `eth_secp256k1` sur le chemin HD Ethereum `m/44'/60'/0'/0/{index}`
dont les 20 octets d'adresse (`keccak256(pubkey)[12:]`) constituent la MÊME
identité rendue de trois manières :

| Voie | Encodage |
| --- | --- |
| Native | bech32 avec le préfixe `qor` (`qor1…`) |
| EVM | `0x` + hexadécimal en casse mixte avec somme de contrôle EIP-55 |
| SVM | base58 des 20 octets complétés à droite par 12 octets nuls (32 octets) |

Un dépôt vers **n'importe laquelle** des trois adresses arrive dans **un seul**
solde, et la clé unique est le signataire sur les voies Native et EVM (sur la voie EVM, à
l'intérieur d'une [fenêtre d'autorisation](/sdk/guides/evm#evm-window)). La voie SVM est
fermée sur le mainnet, donc la SVM y est en lecture seule ; sur le testnet, elle est ouverte, et une clé
Solana (ed25519) n'agit pour le compte qu'à l'intérieur d'une
[fenêtre SVM](/developer-guide/svm-testnet-v329#window) :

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

`unifiedAccountFromSeed(seed32, { recoveryCode })` fait la même chose à partir d'une clé
privée secp256k1 brute de 32 octets. Depuis le SDK 0.13.0, le chemin par graine exige
exactement l'un des deux éléments suivants : un code de récupération `QRC1`
(`generatePqcRecoveryCode()`, créé une seule fois et conservé séparément de la
graine) ou un secret PQC indépendant de 32 octets ; la clé ML-DSA-87 est
dérivée de cette seconde entrée, et un autre code donne une autre clé. Sans
option, ou avec plus d'une, l'appel lève une erreur. Un compte dont la clé PQC
a été enregistrée avec la 0.12 ou une version antérieure charge cette clé avec `{ legacySeedDerivation: true }`
(Python `legacy_seed_derivation=True`, Go `LegacySeedDerivation`, Rust
`SeedPqcOptions::legacy_seed_derivation()`, Java `SeedPqcOptions.legacy()`) afin de
pouvoir la faire pivoter avec `MsgRotatePQCKey` ; n'utilisez pas cette option pour de nouveaux comptes. Les comptes
dérivés d'un mnémonique sont inchangés. Voir
[Ce que change la 0.13.0](/sdk/install#whats-new-0130).

### La dérivation de la graine PQC

La paire de clés ML-DSA-87 du compte est dérivée de façon déterministe et
**liée à l'adresse** :

```text
pqcSeed = shake256("qorechain:pqc:v1|" + cosmosAddress + "|" + mnemonic, 32)
```

Elle est donc récupérable à partir de `{ address, mnemonic }` et identique dans
tous les SDK de langage de QoreChain. (Pour `unifiedAccountFromSeed` avant la 0.13.0,
l'emplacement du mnémonique était `"seed:" + hex(seed32)` ; depuis la 0.13.0, le chemin par graine dérive la clé du code de récupération ou du secret PQC, voir ci-dessus.) Depuis le SDK 0.8.3,
`derivePqcCanonical(account, mnemonic)` commence par ramener `account` à sa
forme `qor1…` en minuscules (`canonicalAccount`) : un bech32 en majuscules ou la
forme `0x` du même compte produit donc la même clé. Chaque langage dispose de la
même fonction (Python `derive_pqc_canonical`, Go
`authenticator.DerivePQCCanonical`, Rust `try_derive_pqc_canonical`, Java
`Authenticator.derivePqcCanonical` ; voir le
[tableau du guide Signature hybride](/sdk/guides/quantum-safe#canonical-derivation)),
et le même `{ address, mnemonic }` donne la même clé dans tous (vérifié pour
TypeScript, Python, Go et Rust en octobre 2026).

Il s'agit de la génération 0 de la règle de la phrase, la clé qu'un nouveau compte
enregistre. Un compte dont la clé a été tournée, ou qui a été créé par un wallet
utilisant la règle du chemin, a une clé enregistrée différente : voir
[Les deux règles de dérivation](#pqc-derivation-rules).

### Envoyer sur la voie Native avec la clé eth

Un compte unifié signe les transactions du chemin Native avec le schéma
`eth_secp256k1` : la signature classique est une signature secp256k1 sur
**keccak256** des octets du SignDoc (et non sha256), et la clé publique du
`SignerInfo` utilise l'URL de type
`/cosmos.evm.crypto.v1.ethsecp256k1.PubKey`. Le chemin hybride
(`signHybridEth`, ou `EthNativeSigner` avec son `signMode: "hybrid"` par défaut)
attache en plus l'extension `PQCHybridSignature` ML-DSA-87, qui est obligatoire
sur les réseaux en production.

Deux choses sont nécessaires avant le premier envoi hybride. D'abord, la clé
ML-DSA-87 du compte doit être **enregistrée** (une seule fois). L'enregistrement
est l'unique transaction signée classiquement et exemptée de la règle hybride :
signez-la avec `signMode: "classical"`. La `publicKey` du compte est une chaîne
hexadécimale `0x` ; décodez-la donc en octets pour `ecdsaPubkey`. Ensuite,
passez `rest` au signeur afin qu'il puisse demander au réseau quelle
[forme d'octets de signature](#sign-bytes-versions) il vérifie (sur
`qorechain-vladi` et `qorechain-diana`, il lève une erreur au lieu de deviner).
Nécessite le SDK 0.8.1 ou ultérieur (0.9.0 pour les assistants de preuve de
possession) et `npm i @cosmjs/stargate` :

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
      // (optional before). Leave it out on a network that has not applied v3.2.3, because an older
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

Pour un contrôle de plus bas niveau, `signHybridEth(params)` /
`signClassicalEth(params)` retournent les octets `TxRaw` assemblés et les
artefacts de signature, et `accountAuthInfo(baseAccount)` lit
`account_number` / `sequence` depuis un `BaseAccount` protobuf dont la clé
publique on-chain utilise l'URL de type `eth_secp256k1` (un compte au format
JSON REST doit d'abord voir ses champs convertis, comme le fait `authInfo`
ci-dessus).

:::caution Passez au SDK 0.6.1+ pour les transactions hybrides
Le SDK **0.6.1** a corrigé un bug d'encodage critique pour le consensus :
l'extension de corps de transaction `/qorechain.pqc.v1.PQCHybridSignature`
était sérialisée en JSON dans `Any.value`, et la chaîne **rejetait ces
transactions à CheckTx** (une erreur d'analyse de transaction). Elle est
désormais encodée en protobuf (la valeur de l'extension commence par `0x08`)
dans les cinq langages. Toute transaction hybride — y compris sur la voie
eth-native — construite avec un SDK ≤ 0.6.0 est rejetée on-chain : passez à la
version 0.6.1 ou ultérieure.
:::

### Phantom et autres wallets externes {#phantom}

:::danger Supprimé dans le SDK 0.8.0
Les SDK 0.6.0 à 0.7.0 fournissaient `connectPhantomUnified()` et `unifiedAccountFromPhantomSignature()` (supprimées en 0.8.0 ; Python et Rust : `unified_account_from_phantom_signature`, Go : `unified.UnifiedAccountFromPhantomSignature`, Java : `UnifiedAccounts.unifiedAccountFromPhantomSignature`), qui dérivaient la clé de dépense d'un compte à partir d'une signature Phantom sur le message fixe `QoreChain unified account derivation v1` suivi de la clé publique base58 du wallet.
Une signature ed25519 est déterministe et n'importe quel site web peut demander au wallet de signer ce même message : toute personne ayant un jour obtenu la signature peut donc reconstruire les clés secp256k1 et ML-DSA du compte. Les deux fonctions lèvent désormais une erreur.

Si vous avez créé un compte de cette façon, considérez-le dès maintenant comme compromis : créez un nouveau compte à partir d'une mnémonique, transférez-y les fonds, puis liez Phantom au nouveau compte en tant qu'authenticator (voir ci-dessous). L'ancien compte ne peut pas être réparé, car son adresse est liée à la clé exposée et une rotation de clé PQC ne remplace que la moitié post-quantique. Utilisez le SDK 0.8.2 ou ultérieur.
:::

Pour qu'une clé Phantom (ou MetaMask) dépense depuis un compte, utilisez les **voies d'authenticator** : enregistrez la clé du wallet avec `MsgRegisterAuthenticator`, puis dépensez depuis le compte PQC canonique via `MsgExecuteCosmos` / `MsgExecuteEVM` sous une permission et une `SpendingRule`. Le compte conserve ses propres clés dérivées de la mnémonique, et la clé du wallet peut être révoquée à tout moment. Voir [Authenticators et dépenses déléguées](/sdk/guides/authenticators). Notez que le module `abstractaccount` qui fournit ces voies est désactivé sur le mainnet (`GET /qorechain/abstractaccount/v1/config` indique `enabled: false` ; il est activé sur le testnet) : une clé de wallet ne peut donc pas encore être liée sur le mainnet ; d'ici là, utilisez directement le nouveau compte issu de la mnémonique.

## Cryptographie post-quantique (PQC)

QoreChain prend en charge les signatures **ML-DSA-87** (Dilithium-5, FIPS 204).
Le SDK expose directement les primitives.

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

Les constantes de longueur exportées (`ML_DSA_87_PUBLIC_KEY_LENGTH`,
`ML_DSA_87_SECRET_KEY_LENGTH`, `ML_DSA_87_SIGNATURE_LENGTH`,
`ML_DSA_87_SEED_LENGTH`) vous permettent de valider les tailles de tampons.

> En dessous, les primitives PQC proviennent de [**qorechain-pqc**](/developer-guide/post-quantum-signing) — la bibliothèque open source, strictement conforme aux standards, qui encapsule des implémentations auditées de FIPS-204/203/202 derrière une API cohérente dans six langages (JavaScript/TypeScript, Rust, Go, C, Python, Java). Utilisez-la directement lorsque vous avez besoin des primitives brutes ou du cadrage `hybridSignBytes` en dehors du SDK.

### Signeurs enfichables

Pour la composition, le SDK fournit une abstraction `Signer` avec les
implémentations `PqcSigner` et `HybridSigner`, ainsi qu'un type
`SignatureMode` (`"classical" | "pqc" | "hybrid"`). Utilisez-les lorsque vous
voulez intégrer la signature PQC dans votre propre flux plutôt que d'appeler
les primitives directement.

## Signature hybride {#hybrid-signing}

Une transaction **hybride** porte à la fois une signature classique secp256k1
et une signature ML-DSA-87 : elle reste donc valide sous vérification
classique tout en gagnant une protection post-quantique. La partie
post-quantique voyage sous forme d'extension `PQCHybridSignature` sur la
transaction.

:::caution La signature hybride est obligatoire sur le chemin Native
Depuis la version **v3.2.0** de la chaîne (les deux réseaux
exécutent la v3.3.0), la valeur par défaut du réseau est
`hybrid_signature_mode = required` avec `allow_classical_fallback = false`. La
signature hybride via `buildHybridTx` / `signAndBroadcastHybrid` (passez
`rest`), ou `signHybridEth` / `EthNativeSigner` pour les comptes unifiés
eth-natifs, est **obligatoire** pour les transactions du chemin Native ; les
transactions Native uniquement classiques sont rejetées on-chain. Les
transactions EVM constituent une voie distincte, mais depuis la v3.2.0 elles ne
sont admises que depuis un compte disposant d'une clé ML-DSA-87 enregistrée et
d'une [fenêtre d'autorisation](/sdk/guides/evm#evm-window) ouverte.
:::

:::caution Les transactions hybrides des SDK ≤ 0.6.0 sont rejetées
La version 0.6.1 a corrigé l'encodage de l'extension `PQCHybridSignature`
(JSON → protobuf, critique pour le consensus). Les transactions hybrides
construites avec le SDK 0.6.0 ou antérieur échouent à CheckTx avec une erreur
d'analyse de transaction — passez à la version 0.6.1+.
:::

Le constructeur de bout en bout pour un compte de coin type 118 est
`signAndBroadcastHybrid` (ou `buildHybridTx` pour construire sans diffuser). Il
a besoin du signeur classique, de la paire de clés ML-DSA-87 du compte, du
numéro de compte et de la séquence, ainsi que de `rest`.
Pour un compte de coin type 118 en TypeScript, le chemin le plus court est le
`TxClient` hybride (SDK 0.9.0) : passez la paire de clés lors de la connexion et
chaque transaction est signée en mode hybride, `fee: "auto"` simulant la
transaction hybride elle-même (l'enregistrement seul reste classique) :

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

Pour un contrôle explicite des frais, du numéro de compte et de la séquence,
utilisez `signAndBroadcastHybrid` (SDK 0.8.1 ou ultérieur, `npm i
@cosmjs/stargate`) :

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

### Prérequis on-chain

Avant qu'une transaction hybride puisse être vérifiée en PQC, la clé publique
PQC du signataire doit être **enregistrée** avec `MsgRegisterPQCKeyV2` (signée
classiquement, exemptée de la règle hybride pour un compte qui n'a pas encore de
clé). Les fonctions
`ensurePqcRegistered` / `buildRegisterPqcKeyMsg` du SDK, `qorechaind tx pqc
register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`
(`<name>` est la clé locale issue de `gen-key` ou `recover-key` ; la commande
fonctionne à partir de la v3.2.3) ou un wallet QoreChain s'en chargent. L'ancienne
commande `tx pqc register-key` est héritée et ne peut pas porter de preuve de
possession ; à partir de la v3.3.0, les deux réseaux la refusent donc.
`includePqcPublicKey: true`
ne fait qu'intégrer la clé dans l'extension ; cela ne l'enregistre **pas**, et
la chaîne n'enregistre pas de clé à la première utilisation. Depuis la v3.2.3, la
chaîne refuse les clés faibles, dégénérées et réutilisées, et accepte une preuve
de possession, qui était facultative jusqu'à la v3.3.0 et est requise pour tout nouvel
enregistrement sur les deux réseaux à partir de la v3.3.0 (une preuve manquante est refusée avant d'entrer dans un bloc, donc aucun frais n'est prélevé ; une preuve invalide dans un bloc donne le code `pqc` 231 et coûte les frais ; voir
[Règles d'intégrité des clés](/architecture/post-quantum-security#key-integrity)).
Dans le SDK 0.9.0, `ensurePqcRegistered` joint la preuve de lui-même une fois
que le réseau a appliqué la v3.2.3, et `signProofOfPossession` /
`verifyProofOfPossession` sont exportées pour les enregistrements construits à la
main ; les constructeurs 0.8.x enregistrent sans preuve, ce que les deux réseaux acceptaient avant la v3.3.0
et refusent à partir de la v3.3.0.

### Quelle forme d'octets de signature ? {#sign-bytes-versions}

La moitié ML-DSA-87 d'une transaction hybride est signée sur l'une de deux
formes d'octets, et un réseau n'en vérifie qu'une seule à une hauteur donnée :

```text
v1: BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
v2: "qorechain-pqc-hybrid-v2" ‖ BE64(len chainId) ‖ chainId ‖ BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
```

`B0` est le corps de la transaction sans l'extension PQC et `A` les octets
`AuthInfo`. `qorechain-vladi` et `qorechain-diana` vérifient tous deux la
forme **v2**. Le basculement a été enregistré sous le nom de mise à niveau
`v3.2.0` sur le mainnet et sous `v3.1.98` (puis `v3.2.0`) sur le testnet. Un
client lit d'abord la fonctionnalité de protocole `pqc-sign-bytes-v2` à
`GET /qorechain/pqc/v1/protocol_features`. C'est seulement lorsque cette route ne
peut pas être lue qu'il interroge
`GET /cosmos/upgrade/v1beta1/applied_plan/{name}` pour **les deux** noms et
utilise la forme v2 si l'une des hauteurs est supérieure à zéro (le SDK 0.13.0 et
les versions ultérieures fonctionnent ainsi). Le SDK le
fait pour vous : chaque constructeur hybride accepte `signBytesVersion`
(`"auto"` par défaut, ou `"v1"` / `"v2"`), et `"auto"` exige l'URL REST du
réseau (`rest`) sur ces deux chaînes : il lève une erreur plutôt que de
deviner. Les chemins de haut niveau re-résolvent la forme et réessaient une
fois lorsque la chaîne refuse la signature avec le code `pqc` 21. Dans les
tests unitaires, passez `signBytesVersion` explicitement afin que le test ne
dépende pas d'un nœud en ligne. Voir aussi
[Dépannage du code 21](/developer-guide/post-quantum-signing#code-21).

### Contrat de la transaction hybride (vue d'ensemble)

La signature ML-DSA-87 est calculée en premier, sur les sign-bytes hybrides
(corps **sans** l'extension PQC), et attachée en tant qu'extension
`PQCHybridSignature`. La signature classique est ensuite faite sur les octets
de signature standard du corps final, extension **comprise**. Les assistants de plus bas
niveau (`encodeHybridExtension`, `attachHybridExtension`,
`buildHybridSignatureExtension`, `HYBRID_SIG_TYPE_URL`) et les constructeurs de
bout en bout (`buildHybridTx`, `signAndBroadcastHybrid`) sont exportés pour un
usage avancé.

> La soumission de transactions hybrides est le chemin obligatoire sur le
> réseau en production pour les transactions cosmos. Les primitives locales de
> signature/vérification et les assistants de construction de transactions sont
> disponibles dès aujourd'hui.

## Les deux règles de dérivation de clé ML-DSA {#pqc-derivation-rules}

Depuis le SDK **0.17.0**, deux règles officielles dérivent la clé ML-DSA-87 d'un
compte à partir de sa phrase de récupération. Java les reçoit avec Java 0.17.0,
après le 1er janvier 2027. Le SDK **0.17.1** corrige la façon dont les règles sont appliquées (voir
[Ce que change la 0.17.1](/sdk/install#whats-new-0171)), et cette section décrit la
0.17.1 ; Java reçoit ces correctifs avec Java 0.17.1. Dans les deux règles, `address` est l'adresse `qor1` du
compte en minuscules (une adresse `0x` est lue sous sa forme `qor1`) et `n` est la
génération, écrite en décimal.

**La règle 1, la règle de la phrase**, est destinée aux wallets qui détiennent les
mots de la phrase. `phrase` est l'orthographe BIP-39 canonique (minuscules,
espaces simples).

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

La génération 0 est la clé canonique ci-dessus (`derivePqcCanonical`). Les
générations 1 à 32 servent à la rotation.

**La règle 2, la règle du chemin**, est destinée aux wallets qui reçoivent des
nœuds BIP-32 mais jamais la phrase.

```text
node = BIP-32 secp256k1 node m/44'/118'/0'/20561'/i'   (i = account index, BIP-39 seed with an empty passphrase)
seed = SHAKE-256("qorechain:pqc:path:v1|" + address + "|" + n + "|" || private key of the node, 32)
n    = 0..32
```

`||` signifie que les octets du texte sont suivis des 32 octets de la clé privée
du nœud.

La règle 2 n'est définie que pour l'adresse de la clé classique
`m/44'/118'/0'/0/i`, sous forme Cosmos ou de style eth. Le résolveur ne
l'essaie pour aucune autre adresse, comme l'adresse eth-native `m/44'/60'/0'/0/i`.
`derivePqcPathRule` et ses équivalents dérivent tout de même une clé pour toute adresse que vous
leur donnez.

### Trouver la clé qu'utilise un compte {#pqc-key-resolver}

Ne supposez pas la génération 0 pour un compte existant. `resolvePqcKey` lit la
clé enregistrée depuis `GET /qorechain/pqc/v1/account/{address}` et renvoie la
règle, la génération et la paire de clés qui y correspondent.

```ts
import { resolvePqcKey } from "@qorechain/sdk";

const { rule, generation, keypair } = await resolvePqcKey(address, phrase, {
  accountIndex: 0, // the index the address was derived at (default 0)
  rest: "https://api.qore.host",
});
```

Les candidats sont essayés dans cet ordre, 100 au total :

1. règle 1, génération 0 ;
2. règle 1, générations 1 à 32 ;
3. règle 2, générations 0 à 32, uniquement lorsque l'adresse est l'adresse
   `m/44'/118'/0'/0/i` (forme Cosmos ou de style eth) à l'`accountIndex` donné ;
4. la clé legacy, `SHAKE-256` de la phrase telle qu'elle est stockée ;
5. les clés d'orthographe brute, générations 0 à 32 : les formules de la règle 1 sur la
   phrase exactement telle qu'elle a été saisie, uniquement lorsque cette orthographe n'est pas déjà canonique.

Pour une clé d'orthographe brute, `phrase` ci-dessous désigne le texte exactement tel qu'il est stocké :

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

Les deux derniers types sont seulement reconnus, jamais créés, et exigent une phrase
BIP-39 valide. Si vous avez déjà la clé publique enregistrée,
`resolvePqcKeyOffline(address, phrase, registeredPublicKey)` effectue la même
recherche sans le réseau.

Le résolveur n'utilise que l'`accountIndex` que vous passez (0 par défaut). Il
ne cherche pas dans les autres index : passez donc l'index auquel l'adresse a été dérivée. Un wallet qui
ne le connaît pas peut essayer lui-même une plage d'index (par exemple 0 à 99).

Lorsque rien ne correspond, l'appel lève une erreur de type « introuvable ». **Ne signez pas.**

| Genre | Quand |
| --- | --- |
| `pqc_key_not_found`, raison `not-registered` | Le compte n'a pas de clé. |
| `pqc_key_not_found`, raison `no-match` | Une clé est enregistrée mais aucun candidat ne lui est égal. |
| `pqc_account_index_mismatch`, raison `no-match` | Aucun candidat ne correspond, et l'adresse n'est ni l'adresse `m/44'/118'/0'/0/i` (forme Cosmos ou de style eth) ni l'adresse eth-native `m/44'/60'/0'/0/i` à l'`accountIndex` donné. En général, l'index est faux, ou la phrase appartient à un autre compte. |

Le troisième genre est un sous-type de l'erreur « introuvable », de sorte que le code qui intercepte ce
type l'intercepte toujours. Le code qui compare la chaîne du genre à
`pqc_key_not_found` doit aussi accepter `pqc_account_index_mismatch`. La vérification
ne demande aucun appel réseau supplémentaire. Une défaillance réseau ou HTTP est signalée comme une erreur
différente, jamais comme `not-registered`.

Une option `cache` facultative mémorise la règle et la génération trouvées pour
chaque adresse. Elle ne contient jamais de matériel de clé. Une `Map` convient en
TypeScript. Si la clé sur la chaîne a changé, l'entrée est supprimée et la
recherche complète est relancée.

### Passer à la génération suivante {#pqc-next-rotation}

`nextPqcKeyRotation` donne la règle et la génération suivantes, et
`derivePqcNextRotation` dérive aussi la paire de clés correspondante. La rotation
reste dans la règle de la clé actuelle. Une clé d'orthographe brute à la génération `n`
passe à la règle 1, génération `n`, et une clé legacy passe à la règle 1, génération 0.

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

La génération 32 est la dernière. Au-delà, l'appel lève
`pqc_generation_exhausted`. Il n'y a pas de retour au début : transférez les fonds
vers un nouveau compte. Une rotation révoque aussi les permissions déléguées
(v3.3.0) : voir
[La clé ne correspond pas](/developer-guide/key-registration#mismatch).

### Les noms dans chaque langage {#pqc-rule-names}

| Langage | Règles | Résolveur | Rotation suivante |
| --- | --- | --- | --- |
| TypeScript | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |
| Python | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_async`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Go (package `authenticator`) | `DerivePQCPhraseRule`, `DerivePQCPathRule`, `DerivePQCPathRuleFromNodeKey`, `PQCPathRuleNodeKey`, `DerivePQCKeyByRule` | `ResolvePQCKey`, `ResolvePQCKeyOffline` | `NextPQCKeyRotation`, `DerivePQCNextRotation` |
| Rust | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Java (à partir de la 0.17.0, classe `PqcRules`) | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |

### Même phrase, wallets différents {#pqc-wallet-accounts}

Les règles ci-dessus choisissent la clé post-quantique d'une adresse. L'adresse
elle-même vient de la clé classique. Les comptes de type Cosmos sont les mêmes
dans tous les wallets. Les comptes eth-natifs peuvent différer : le SDK et QoreX
les dérivent sur `m/44'/60'/0'/0/i`, tandis que certains signataires fondés sur un
chemin, comme les portefeuilles matériels, utilisent `m/44'/118'/0'/0/i` avec une
adresse de style eth. Cela donne un compte différent pour la même phrase, qui
n'est pas portable vers QoreX ni vers le SDK.

## Rotation de clé PQC

Depuis le SDK 0.7.0, un compte peut faire tourner sa clé ML-DSA-87 vers une
nouvelle clé du **même algorithme** — en migrant canoniquement une clé legacy
`shake256(mnemonic)` vers la clé liée à l'adresse
`shake256("qorechain:pqc:v1|addr|mnemonic")` — via
`rotatePqcKeyMsgFromMnemonic` (les deux clés co-signent les octets de
rotation). Voir [Rotation de clé](/sdk/guides/authenticators#key-rotation) dans
le guide Authentificateurs pour un exemple complet. Pour passer d'une génération à la suivante, voir
[Passer à la génération suivante](#pqc-next-rotation).

## Identifiants d'algorithmes

Le SDK exporte des identifiants d'algorithmes et des assistants pour le travail
au niveau protocole : `AlgorithmUnspecified`, `AlgorithmDilithium5`,
`AlgorithmMLKEM1024`, `algorithmName(id)` et `isSignatureAlgorithm(id)`.
