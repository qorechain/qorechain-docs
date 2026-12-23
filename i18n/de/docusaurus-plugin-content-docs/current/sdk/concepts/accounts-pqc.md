---
slug: /sdk/concepts/accounts-pqc
title: Konten & PQC-Signierung
sidebar_label: Konten & PQC
sidebar_position: 2
---

# Konten & PQC-Signierung

QoreChain-Konten werden aus einer einzigen BIP-39-Mnemonic abgeleitet. Es gibt
zwei Kontomodelle, die beide vollständig unterstützt werden:

- **Pro-Lane-HD-Ableitung (Legacy/Standard)** — dieselbe Mnemonic erzeugt über
  unabhängige Ableitungspfade ein Native-Konto (Coin-Type 118), ein
  EVM-Konto (Coin-Type 60) und ein SVM-Konto (Coin-Type 501). Drei Schlüssel,
  drei Adressen.
- **Unified Eth-native-Konten** (SDK 0.6.0, Chain v3.1.83) — EIN
  `eth_secp256k1`-Schlüssel ist EINE 20-Byte-Identität, die als alle drei
  Adresscodierungen dargestellt wird, mit einem gemeinsamen Guthaben. Siehe
  [Unified Accounts](#unified-accounts).

## HD-Ableitung (Legacy/Standard, Coin-Type 118)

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

Die Mnemonic wird (Wörter **und** Prüfsumme) validiert, bevor irgendein
Schlüssel abgeleitet wird, sodass ein Tippfehler einen Fehler auslöst, statt
stillschweigend ein falsches Konto zu erzeugen. Sie können explizit mit
`validateMnemonic(mnemonic)` validieren.

### Ableitungsschemata

| Typ | Kurve | Pfad | Adresse |
| --- | --- | --- | --- |
| native | secp256k1 | `m/44'/118'/0'/0/{i}` | bech32 `qor` von `ripemd160(sha256(pubkey))` |
| evm | secp256k1 | `m/44'/60'/0'/0/{i}` | `0x` + `keccak256(pubkey)[-20:]`, EIP-55 |
| svm | ed25519 | `m/44'/501'/{i}'/0'` | base58 des 32-Byte-Public-Keys |

Übergeben Sie einen Kontoindex, um weitere Konten abzuleiten. In TypeScript:

```ts
const second = await deriveNativeAccount(mnemonic, { accountIndex: 1 });
```

In Python/Go/Rust ist der Index ein Positionsargument
(`derive_native_account(mnemonic, 1)` / `DeriveNativeAccount(mnemonic, 1)` /
`derive_native_account(&mnemonic, 1)`).

### Hinweis zu Known-Answer-Tests

Die Ableitungsschemata sind deterministisch und werden in allen vier SDKs
durch Known-Answer-Tests abgedeckt, sodass dieselbe Mnemonic in TypeScript,
Python, Go und Rust identische Adressen erzeugt. Dadurch können Sie in einer
Sprache ableiten und in einer anderen verifizieren.

> Diese Pro-Lane-Ableitung (`deriveNativeAccount` mit Coin-Type 118, plus
> `deriveEvmAccount` / `deriveSvmAccount`) ist das **Legacy-/Standard**-Modell
> und bleibt unverändert unterstützt. Die Unified Accounts weiter unten sind
> ein zusätzliches, optionales Identitätsmodell.

## Unified Accounts (Eth-native) {#unified-accounts}

Seit SDK **0.6.0** (Chain v3.1.83) leitet `deriveUnifiedAccount(mnemonic, index = 0)`
EINEN `eth_secp256k1`-Schlüssel auf dem Ethereum-HD-Pfad `m/44'/60'/0'/0/{index}`
ab, dessen 20 Adressbytes (`keccak256(pubkey)[12:]`) DIESELBE Identität sind,
die auf drei Arten dargestellt wird:

| Lane | Codierung |
| --- | --- |
| Native | bech32 mit dem `qor`-Präfix (`qor1…`) |
| EVM | `0x` + EIP-55-Mixed-Case-Prüfsummen-Hex |
| SVM | base58 der 20 Bytes, rechts aufgefüllt mit 12 Null-Bytes (32 Bytes) |

Eine Einzahlung auf **eine beliebige** der drei Lanes landet in **einem**
Guthaben, und der eine Schlüssel ist auf der Native- und der EVM-Lane der Signer (auf der
EVM-Lane innerhalb eines [Autorisierungsfensters](/sdk/guides/evm#evm-window)).
Die SVM-Lane ist im Mainnet geschlossen, SVM ist dort also nur lesbar; im Testnet ist
sie offen, und ein Solana-Schlüssel (ed25519) handelt für das Konto nur innerhalb
eines [SVM-Fensters](/developer-guide/svm-testnet-v329#window):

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

`unifiedAccountFromSeed(seed32, { recoveryCode })` macht dasselbe ausgehend von einem rohen
32-Byte-secp256k1-Private-Key. Seit SDK 0.13.0 braucht der Seed-Pfad genau eines von beidem:
einen `QRC1`-Wiederherstellungscode (`generatePqcRecoveryCode()`, einmal erzeugt und getrennt
vom Seed aufbewahrt) oder ein unabhängiges 32-Byte-PQC-Geheimnis; der ML-DSA-87-Schlüssel wird
aus dieser zweiten Eingabe abgeleitet, und ein anderer Code ergibt einen anderen Schlüssel. Ohne
Option oder mit mehr als einer löst der Aufruf einen Fehler aus. Ein Konto, dessen PQC-Schlüssel
mit 0.12 oder früher registriert wurde, lädt diesen Schlüssel mit `{ legacySeedDerivation: true }`
(Python `legacy_seed_derivation=True`, Go `LegacySeedDerivation`, Rust
`SeedPqcOptions::legacy_seed_derivation()`, Java `SeedPqcOptions.legacy()`), damit er mit
`MsgRotatePQCKey` rotiert werden kann; verwenden Sie diese Option nicht für neue Konten. Konten,
die aus einer Mnemonic abgeleitet werden, bleiben unverändert. Siehe
[Was 0.13.0 ändert](/sdk/install#whats-new-0130).

### Die PQC-Seed-Ableitung

Das ML-DSA-87-Schlüsselpaar des Kontos wird deterministisch und
**adressgebunden** abgeleitet:

```text
pqcSeed = shake256("qorechain:pqc:v1|" + cosmosAddress + "|" + mnemonic, 32)
```

sodass es aus `{ address, mnemonic }` wiederherstellbar und über alle
Sprach-SDKs von QoreChain identisch ist. (Bei `unifiedAccountFromSeed` lautete
vor 0.13.0 der Mnemonic-Slot `"seed:" + hex(seed32)`; seit 0.13.0 leitet der Seed-Pfad den Schlüssel stattdessen aus dem Wiederherstellungscode oder dem PQC-Geheimnis ab, siehe oben.) Seit SDK 0.8.3 löst
`derivePqcCanonical(account, mnemonic)` `account` zuerst in seine kleingeschriebene
`qor1…`-Form auf (`canonicalAccount`), sodass eine großgeschriebene bech32-Adresse
oder die `0x`-Form desselben Kontos denselben Schlüssel ergibt.
Jede Sprache hat dieselbe Funktion (Python `derive_pqc_canonical`, Go
`authenticator.DerivePQCCanonical`, Rust `try_derive_pqc_canonical`, Java
`Authenticator.derivePqcCanonical`; siehe die
[Tabelle im Leitfaden Hybrides Signieren](/sdk/guides/quantum-safe#canonical-derivation)),
und dieselben `{ address, mnemonic }` ergeben in allen denselben Schlüssel (für
TypeScript, Python, Go und Rust im Oktober 2026 geprüft).

Dies ist Generation 0 der Phrasenregel, der Schlüssel, den ein neues Konto
registriert. Ein Konto, dessen Schlüssel rotiert wurde oder das von einer Wallet
mit der Pfadregel erstellt wurde, hat einen anderen registrierten Schlüssel: siehe
[Die beiden Ableitungsregeln](#pqc-derivation-rules).

### Senden auf der Native-Lane mit dem Eth-Key

Ein Unified Account signiert Transaktionen auf dem Native-Pfad mit dem
`eth_secp256k1`-Schema: Die klassische Signatur ist secp256k1 über
**keccak256** der SignDoc-Bytes (nicht sha256), und der `SignerInfo`-Public-Key
verwendet die Type-URL `/cosmos.evm.crypto.v1.ethsecp256k1.PubKey`. Der
Hybrid-Pfad (`signHybridEth` oder `EthNativeSigner` mit seinem Standard
`signMode: "hybrid"`) hängt zusätzlich die ML-DSA-87-`PQCHybridSignature`-
Erweiterung an, die auf den Live-Netzwerken erforderlich ist.

Vor dem ersten Hybrid-Versand sind zwei Dinge nötig. Erstens muss der
ML-DSA-87-Schlüssel des Kontos (einmalig) **registriert** werden. Die
Registrierung ist die eine klassisch signierte, vom Hybrid ausgenommene
Transaktion: Signieren Sie sie mit `signMode: "classical"`. Der `publicKey`
des Kontos ist ein `0x`-Hex-String, decodieren Sie ihn daher für `ecdsaPubkey`
zu Bytes. Zweitens übergeben Sie `rest` an den Signer, damit dieser das
Netzwerk fragen kann, welche [Sign-Bytes-Form](#sign-bytes-versions) es
verifiziert (auf `qorechain-vladi` und `qorechain-diana` wirft er einen
Fehler, statt zu raten). Erfordert SDK 0.8.1 oder neuer (0.9.0
für die Helfer zum Besitznachweis) und `npm i @cosmjs/stargate`:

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

Für Kontrolle auf niedrigerer Ebene liefern `signHybridEth(params)` /
`signClassicalEth(params)` die zusammengesetzten `TxRaw`-Bytes und die
Signier-Artefakte, und `accountAuthInfo(baseAccount)` liest `account_number` /
`sequence` aus einem protobuf-`BaseAccount`, dessen On-Chain-Pubkey die
Type-URL `eth_secp256k1` verwendet (ein REST-JSON-Konto muss zuerst auf diese
Felder abgebildet werden, wie `authInfo` oben es tut).

:::caution Auf SDK 0.6.1+ aktualisieren für Hybrid-Transaktionen
SDK **0.6.1** hat einen konsenskritischen Kodierungsfehler behoben: Die
Tx-Body-Erweiterung `/qorechain.pqc.v1.PQCHybridSignature` wurde
JSON-serialisiert in `Any.value` abgelegt, und die Chain **lehnte diese
Transaktionen bei CheckTx ab** (ein Tx-Parse-Fehler). Sie ist jetzt in allen
fünf Sprachen protobuf-kodiert (der Erweiterungswert beginnt mit `0x08`). Jede
mit SDK ≤ 0.6.0 erstellte Hybrid-Transaktion — einschließlich der
Eth-native-Lane — wird On-Chain abgelehnt: aktualisieren Sie auf 0.6.1 oder
neuer.
:::

### Phantom und andere externe Wallets {#phantom}

:::danger Entfernt in SDK 0.8.0
SDK 0.6.0 bis 0.7.0 enthielten `connectPhantomUnified()` und `unifiedAccountFromPhantomSignature()` (in 0.8.0 entfernt; Python und Rust: `unified_account_from_phantom_signature`, Go: `unified.UnifiedAccountFromPhantomSignature`, Java: `UnifiedAccounts.unifiedAccountFromPhantomSignature`), die den Ausgabeschlüssel eines Kontos aus einer Phantom-Signatur über die feste Nachricht `QoreChain unified account derivation v1` plus den base58-Public-Key der Wallet ableiteten.
Eine ed25519-Signatur ist deterministisch, und jede Website kann die Wallet bitten, genau diese Nachricht zu signieren. Wer die Signatur je erhalten hat, kann daher die secp256k1- und ML-DSA-Schlüssel des Kontos rekonstruieren. Beide Funktionen werfen jetzt einen Fehler.

Wenn Sie ein Konto auf diese Weise erstellt haben, behandeln Sie es ab sofort als kompromittiert: Erstellen Sie ein neues Konto aus einer Mnemonic, verschieben Sie die Mittel dorthin und verknüpfen Sie Phantom anschließend als Authenticator mit dem neuen Konto (siehe unten). Das alte Konto lässt sich nicht reparieren, weil seine Adresse an den offengelegten Schlüssel gebunden ist und eine PQC-Schlüsselrotation nur die Post-Quanten-Hälfte ersetzt. Verwenden Sie SDK 0.8.2 oder neuer.
:::

Damit ein Phantom- (oder MetaMask-)Schlüssel von einem Konto ausgeben kann, nutzen Sie die **Authenticator-Lanes**: Registrieren Sie den Wallet-Schlüssel mit `MsgRegisterAuthenticator` und geben Sie dann vom kanonischen PQC-Konto über `MsgExecuteCosmos` / `MsgExecuteEVM` unter einer Berechtigung und einer `SpendingRule` aus. Das Konto behält seine eigenen, aus der Mnemonic abgeleiteten Schlüssel, und der Wallet-Schlüssel kann jederzeit widerrufen werden. Siehe [Authenticators & delegiertes Ausgeben](/sdk/guides/authenticators). Beachten Sie, dass das `abstractaccount`-Modul hinter diesen Lanes im Mainnet abgeschaltet ist (`GET /qorechain/abstractaccount/v1/config` zeigt `enabled: false`; im Testnet ist es aktiviert); ein Wallet-Schlüssel kann im Mainnet also noch nicht verknüpft werden. Bis dahin verwenden Sie das neue Mnemonic-Konto direkt.

## Post-Quanten-Kryptografie (PQC)

QoreChain unterstützt **ML-DSA-87**-Signaturen (Dilithium-5, FIPS 204). Das
SDK stellt die Primitiven direkt bereit.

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

Mit den exportierten Längenkonstanten (`ML_DSA_87_PUBLIC_KEY_LENGTH`,
`ML_DSA_87_SECRET_KEY_LENGTH`, `ML_DSA_87_SIGNATURE_LENGTH`,
`ML_DSA_87_SEED_LENGTH`) können Sie Puffergrößen validieren.

> Darunter stammen die PQC-Primitiven aus [**qorechain-pqc**](/developer-guide/post-quantum-signing) — der Open-Source-Bibliothek, die ausschließlich auf Standards setzt und geprüfte FIPS-204/203/202-Implementierungen hinter einer einheitlichen API in sechs Sprachen (JavaScript/TypeScript, Rust, Go, C, Python, Java) kapselt. Greifen Sie direkt darauf zu, wenn Sie die rohen Primitiven oder das `hybridSignBytes`-Framing außerhalb des SDK benötigen.

### Austauschbare Signer (Pluggable Signers)

Zur Komposition stellt das SDK eine `Signer`-Abstraktion sowie die
Implementierungen `PqcSigner` und `HybridSigner` und einen `SignatureMode`-Typ
(`"classical" | "pqc" | "hybrid"`) bereit. Verwenden Sie diese, wenn Sie
PQC-Signierung in Ihren eigenen Ablauf einklinken möchten, statt die
Primitiven direkt aufzurufen.

## Hybrid-Signierung {#hybrid-signing}

Eine **Hybrid**-Transaktion trägt sowohl eine klassische secp256k1-Signatur
als auch eine ML-DSA-87-Signatur, sodass sie unter klassischer Verifikation
gültig bleibt und gleichzeitig Post-Quanten-Schutz erhält. Der Post-Quanten-
Teil wird als `PQCHybridSignature`-Erweiterung an der Transaktion mitgeführt.

:::caution Hybrid-Signierung ist auf dem Native-Pfad erforderlich
Ab Chain-Version **v3.2.0** (beide Netzwerke laufen mit v3.3.0) ist die
Netzwerk-Voreinstellung `hybrid_signature_mode = required` mit
`allow_classical_fallback = false`. Hybrid-Signierung über `buildHybridTx` /
`signAndBroadcastHybrid` (übergeben Sie `rest`) oder `signHybridEth` /
`EthNativeSigner` für Unified-Eth-native-Konten ist für Transaktionen auf dem
Native-Pfad **zwingend erforderlich**; rein klassische Native-Transaktionen
werden On-Chain abgelehnt. EVM-Transaktionen sind eine separate Lane, werden
aber seit v3.2.0 nur noch von einem Konto mit registriertem ML-DSA-87-Schlüssel
und einem offenen [Autorisierungsfenster](/sdk/guides/evm#evm-window)
zugelassen.
:::

:::caution Hybrid-Transaktionen mit SDK ≤ 0.6.0 werden abgelehnt
Das Release 0.6.1 hat die Kodierung der `PQCHybridSignature`-Erweiterung
korrigiert (JSON → protobuf, konsenskritisch). Mit SDK 0.6.0 oder älter
erstellte Hybrid-Transaktionen scheitern bei CheckTx mit einem
Tx-Parse-Fehler — aktualisieren Sie auf 0.6.1+.
:::

Der End-to-End-Builder für ein Konto mit Coin-Type 118 ist
`signAndBroadcastHybrid` (oder `buildHybridTx`, um ohne Broadcast zu bauen). Er
benötigt den klassischen Signer, das ML-DSA-87-Schlüsselpaar des Kontos,
Kontonummer und Sequenz sowie `rest`.
Für ein Konto mit Coin-Type 118 in TypeScript ist der kürzeste Weg der hybride
`TxClient` (SDK 0.9.0): Übergeben Sie das Schlüsselpaar beim Verbinden, und jede Transaktion wird
hybrid signiert, wobei `fee: "auto"` die hybride Transaktion selbst simuliert
(nur die Registrierung bleibt klassisch):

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

Mit expliziter Kontrolle über Gebühr, Kontonummer und Sequenz verwenden Sie
`signAndBroadcastHybrid` (SDK 0.8.1 oder neuer, `npm i @cosmjs/stargate`):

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

### On-Chain-Voraussetzung

Damit eine Hybrid-Transaktion PQC-verifiziert wird, muss der PQC-Public-Key des
Signers mit `MsgRegisterPQCKeyV2` **registriert** sein (klassisch signiert,
vom Hybrid ausgenommen für ein Konto, das noch keinen Schlüssel hat). Das
erledigen `ensurePqcRegistered` /
`buildRegisterPqcKeyMsg` des SDK, `qorechaind tx pqc
register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`
(`<name>` ist der lokale Schlüssel aus `gen-key` oder `recover-key`; der Befehl
funktioniert ab v3.2.3) oder eine QoreChain-Wallet. Der ältere Befehl `tx pqc register-key` ist
veraltet (Legacy) und kann keinen Besitznachweis mitführen, daher lehnen ihn ab v3.3.0 beide Netzwerke ab. `includePqcPublicKey: true` bettet
den Schlüssel nur in die Erweiterung ein; es registriert ihn **nicht**, und die
Chain registriert einen Schlüssel nicht bei der ersten Verwendung. Seit v3.2.3
verweigert die Chain schwache, degenerierte und wiederverwendete Schlüssel und
akzeptiert einen Besitznachweis, der bis v3.3.0 optional war und ab v3.3.0
für jede neue Registrierung in beiden Netzwerken verlangt wird (ein fehlender Nachweis wird abgelehnt, bevor er in einen Block gelangt, es wird also keine Gebühr erhoben; ein ungültiger Nachweis in einem Block ist `pqc`-Code 231 und kostet die Gebühr; siehe
[Regeln zur Schlüsselintegrität](/architecture/post-quantum-security#key-integrity)). Im SDK
0.9.0 hängt `ensurePqcRegistered` den Nachweis selbst an, sobald das Netzwerk
v3.2.3 angewendet hat, und `signProofOfPossession` / `verifyProofOfPossession` werden
für von Hand gebaute Registrierungen exportiert; die Builder von 0.8.x registrieren ohne Nachweis, was
beide Netzwerke vor v3.3.0 akzeptierten und ab v3.3.0 ablehnen.

### Welche Sign-Bytes-Form? {#sign-bytes-versions}

Die ML-DSA-87-Hälfte einer Hybrid-Transaktion wird über eine von zwei
Byte-Formen signiert, und ein Netzwerk verifiziert bei jeder Höhe genau eine:

```text
v1: BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
v2: "qorechain-pqc-hybrid-v2" ‖ BE64(len chainId) ‖ chainId ‖ BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A
```

`B0` ist der Transaktions-Body ohne die PQC-Erweiterung und `A` die
`AuthInfo`-Bytes. `qorechain-vladi` und `qorechain-diana` verifizieren beide
**v2**. Der Wechsel wurde im Mainnet unter dem Upgrade-Namen `v3.2.0` und im
Testnet unter `v3.1.98` (dann `v3.2.0`) festgehalten. Ein Client liest zuerst das
Protokollmerkmal `pqc-sign-bytes-v2` unter `GET /qorechain/pqc/v1/protocol_features`.
Nur wenn diese Route nicht gelesen werden kann, fragt er
`GET /cosmos/upgrade/v1beta1/applied_plan/{name}` für **beide** Namen ab und
verwendet v2, wenn eine der Höhen größer als null ist (SDK 0.13.0 und neuer arbeiten so). Das SDK erledigt
das für Sie: Jeder Hybrid-Builder akzeptiert `signBytesVersion` (standardmäßig
`"auto"`, oder `"v1"` / `"v2"`), und `"auto"` benötigt auf diesen beiden Chains
die REST-URL des Netzwerks (`rest`): Es wirft einen Fehler, statt zu raten. Die
High-Level-Pfade lösen erneut auf und wiederholen einmal, wenn die Chain die
Signatur mit `pqc`-Code 21 verweigert. Übergeben Sie in Unit-Tests
`signBytesVersion` explizit, damit der Test nicht von einem Live-Node abhängt.
Siehe auch
[Fehlerbehebung Code 21](/developer-guide/post-quantum-signing#code-21).

### Hybrid-Tx-Vertrag (auf hoher Ebene)

Die ML-DSA-87-Signatur wird zuerst berechnet, und zwar über die hybriden
Sign-Bytes (Body **ohne** die PQC-Erweiterung), und als
`PQCHybridSignature`-Erweiterung angehängt. Die klassische Signatur wird dann
über die Standard-Sign-Bytes des endgültigen Bodys erstellt, Erweiterung
**eingeschlossen**. Die
Low-Level-Hilfsfunktionen (`encodeHybridExtension`, `attachHybridExtension`,
`buildHybridSignatureExtension`, `HYBRID_SIG_TYPE_URL`) sowie die
End-to-End-Builder (`buildHybridTx`, `signAndBroadcastHybrid`) sind für
fortgeschrittene Anwendungsfälle exportiert.

> Die Übermittlung von Hybrid-Transaktionen ist der erforderliche Pfad im
> Live-Netzwerk für Cosmos-Transaktionen. Die lokalen Sign-/Verify-Primitiven
> und Tx-Building-Hilfsfunktionen stehen bereits heute zur Verfügung.

## Die beiden Ableitungsregeln für ML-DSA-Schlüssel {#pqc-derivation-rules}

Seit SDK **0.17.0** gibt es zwei offizielle Regeln, die den ML-DSA-87-Schlüssel
eines Kontos aus seiner Wiederherstellungsphrase ableiten. Java erhält sie mit
Java 0.17.0, nach dem 1. Januar 2027. SDK **0.17.1** korrigiert, wie die Regeln angewendet
werden (siehe [Was 0.17.1 ändert](/sdk/install#whats-new-0171)), und dieser
Abschnitt beschreibt 0.17.1; Java erhält diese Korrekturen mit Java 0.17.1. In beiden Regeln ist `address` die
`qor1`-Adresse des Kontos in Kleinbuchstaben (eine `0x`-Adresse wird als ihre
`qor1`-Form gelesen) und `n` die Generation, dezimal geschrieben.

**Regel 1, die Phrasenregel**, ist für Wallets, die die Wörter der Phrase
besitzen. `phrase` ist die kanonische BIP-39-Schreibweise (Kleinbuchstaben,
einzelne Leerzeichen).

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

Generation 0 ist der kanonische Schlüssel von oben (`derivePqcCanonical`). Die
Generationen 1 bis 32 werden für die Rotation verwendet.

**Regel 2, die Pfadregel**, ist für Wallets, die BIP-32-Knoten erhalten, aber nie
die Phrase.

```text
node = BIP-32 secp256k1 node m/44'/118'/0'/20561'/i'   (i = account index, BIP-39 seed with an empty passphrase)
seed = SHAKE-256("qorechain:pqc:path:v1|" + address + "|" + n + "|" || private key of the node, 32)
n    = 0..32
```

`||` bedeutet, dass auf die Textbytes die 32 Bytes des privaten Schlüssels des
Knotens folgen.

Regel 2 ist nur für die Adresse des klassischen Schlüssels
`m/44'/118'/0'/0/i` definiert, in Cosmos- oder eth-artiger Form. Der Resolver
probiert sie für keine andere Adresse, etwa die eth-native Adresse
`m/44'/60'/0'/0/i`. `derivePqcPathRule` und seine Entsprechungen leiten weiterhin
für jede Adresse, die Sie ihnen geben, einen Schlüssel ab.

### Den Schlüssel finden, den ein Konto verwendet {#pqc-key-resolver}

Nehmen Sie für ein bestehendes Konto nicht Generation 0 an. `resolvePqcKey` liest
den registrierten Schlüssel aus `GET /qorechain/pqc/v1/account/{address}` und
gibt die Regel, die Generation und das dazu passende Schlüsselpaar zurück.

```ts
import { resolvePqcKey } from "@qorechain/sdk";

const { rule, generation, keypair } = await resolvePqcKey(address, phrase, {
  accountIndex: 0, // the index the address was derived at (default 0)
  rest: "https://api.qore.host",
});
```

Die Kandidaten werden in dieser Reihenfolge geprüft, insgesamt 100:

1. Regel 1, Generation 0;
2. Regel 1, Generationen 1 bis 32;
3. Regel 2, Generationen 0 bis 32, nur wenn die Adresse beim angegebenen
   `accountIndex` die Adresse `m/44'/118'/0'/0/i` ist (Cosmos- oder eth-artige
   Form);
4. der Legacy-Schlüssel, `SHAKE-256` der Phrase wie gespeichert;
5. die Schlüssel der Roh-Schreibweise, Generationen 0 bis 32: die Formeln der
   Regel 1 über die Phrase genau wie eingegeben, nur wenn diese Schreibweise nicht
   bereits kanonisch ist.

Bei einem Schlüssel der Roh-Schreibweise ist `phrase` unten der Text genau wie
gespeichert:

```text
generation 0      seed = SHAKE-256("qorechain:pqc:v1|" + address + "|" + phrase, 32)
generations 1..32 seed = SHAKE-256("qorechain:pqc:rotate:v1|" + address + "|" + n + "|" + phrase, 32)
```

Die letzten beiden Arten werden nur erkannt, nie erzeugt, und brauchen eine gültige
BIP-39-Phrase. Wenn Sie den registrierten öffentlichen Schlüssel bereits haben,
führt `resolvePqcKeyOffline(address, phrase, registeredPublicKey)` dieselbe Suche
ohne das Netzwerk durch.

Der Resolver verwendet nur den `accountIndex`, den Sie übergeben (Standard 0). Er
durchsucht keine anderen Indizes, übergeben Sie also den Index, bei dem die Adresse
abgeleitet wurde. Eine Wallet, die ihn nicht kennt, kann selbst einen Bereich von
Indizes ausprobieren (zum Beispiel 0 bis 99).

Wenn nichts passt, löst der Aufruf einen Nicht-gefunden-Fehler aus.
**Signieren Sie nicht.**

| Art | Wann |
| --- | --- |
| `pqc_key_not_found`, Grund `not-registered` | Das Konto hat keinen Schlüssel. |
| `pqc_key_not_found`, Grund `no-match` | Ein Schlüssel ist registriert, aber kein Kandidat entspricht ihm. |
| `pqc_account_index_mismatch`, Grund `no-match` | Kein Kandidat passt, und die Adresse ist beim angegebenen `accountIndex` weder die Adresse `m/44'/118'/0'/0/i` (Cosmos- oder eth-artige Form) noch die eth-native Adresse `m/44'/60'/0'/0/i`. Meist ist der Index falsch, oder die Phrase gehört zu einem anderen Konto. |

Die dritte Art ist ein Untertyp des Nicht-gefunden-Fehlers, sodass Code, der diesen
Typ abfängt, ihn weiterhin abfängt. Code, der die Zeichenfolge der Art mit
`pqc_key_not_found` vergleicht, muss auch `pqc_account_index_mismatch`
akzeptieren. Die Prüfung braucht keinen zusätzlichen Netzwerkaufruf. Ein Netzwerk-
oder HTTP-Fehler wird als anderer Fehler gemeldet, nie als `not-registered`.

Eine optionale Option `cache` merkt sich die gefundene Regel und Generation je
Adresse. Sie speichert nie Schlüsselmaterial. In TypeScript passt eine `Map`. Wenn
sich der Schlüssel auf der Chain geändert hat, wird der Eintrag entfernt und die
vollständige Suche läuft erneut.

### Zur nächsten Generation rotieren {#pqc-next-rotation}

`nextPqcKeyRotation` liefert die nächste Regel und Generation, und
`derivePqcNextRotation` leitet auch das zugehörige Schlüsselpaar ab. Die Rotation
bleibt innerhalb der Regel des aktuellen Schlüssels. Ein Schlüssel der
Roh-Schreibweise in Generation `n` wechselt zu Regel 1 Generation `n`, und ein
Legacy-Schlüssel wechselt zu Regel 1 Generation 0.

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

Generation 32 ist die letzte. Danach löst der Aufruf `pqc_generation_exhausted`
aus. Es gibt keinen Überlauf zum Anfang: Übertragen Sie die Mittel auf ein neues
Konto. Eine Rotation widerruft außerdem delegierte Berechtigungen (v3.3.0): siehe
[Der Schlüssel passt nicht](/developer-guide/key-registration#mismatch).

### Namen in den einzelnen Sprachen {#pqc-rule-names}

| Sprache | Regeln | Resolver | Nächste Rotation |
| --- | --- | --- | --- |
| TypeScript | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |
| Python | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_async`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Go (Paket `authenticator`) | `DerivePQCPhraseRule`, `DerivePQCPathRule`, `DerivePQCPathRuleFromNodeKey`, `PQCPathRuleNodeKey`, `DerivePQCKeyByRule` | `ResolvePQCKey`, `ResolvePQCKeyOffline` | `NextPQCKeyRotation`, `DerivePQCNextRotation` |
| Rust | `derive_pqc_phrase_rule`, `derive_pqc_path_rule`, `derive_pqc_path_rule_from_node_key`, `pqc_path_rule_node_key`, `derive_pqc_key_by_rule` | `resolve_pqc_key`, `resolve_pqc_key_offline` | `next_pqc_key_rotation`, `derive_pqc_next_rotation` |
| Java (ab 0.17.0, Klasse `PqcRules`) | `derivePqcPhraseRule`, `derivePqcPathRule`, `derivePqcPathRuleFromNodeKey`, `pqcPathRuleNodeKey`, `derivePqcKeyByRule` | `resolvePqcKey`, `resolvePqcKeyOffline` | `nextPqcKeyRotation`, `derivePqcNextRotation` |

### Gleiche Phrase, verschiedene Wallets {#pqc-wallet-accounts}

Die obigen Regeln wählen den Post-Quanten-Schlüssel einer Adresse. Die Adresse
selbst stammt aus dem klassischen Schlüssel. Konten der Cosmos-Art sind in jeder
Wallet gleich. Eth-native Konten können abweichen: Das SDK und QoreX leiten sie
unter `m/44'/60'/0'/0/i` ab, während manche pfadbasierten Signierer, etwa
Hardware-Wallets, `m/44'/118'/0'/0/i` mit einer Adresse im eth-Stil verwenden. Das
ergibt für dieselbe Phrase ein anderes Konto, das nicht nach QoreX oder ins SDK
übertragbar ist.

## PQC-Schlüsselrotation

Seit SDK 0.7.0 kann ein Konto seinen ML-DSA-87-Schlüssel auf einen neuen
Schlüssel **desselben Algorithmus** rotieren — dies migriert kanonisch einen
alten `shake256(mnemonic)`-Schlüssel auf den adressgebundenen
`shake256("qorechain:pqc:v1|addr|mnemonic")`-Schlüssel — über
`rotatePqcKeyMsgFromMnemonic` (beide Schlüssel signieren die Rotationsbytes
gemeinsam). Ein vollständiges Beispiel finden Sie unter
[Schlüsselrotation](/sdk/guides/authenticators#key-rotation) im
Authenticators-Guide. Um von einer Generation zur nächsten zu rotieren, siehe
[Zur nächsten Generation rotieren](#pqc-next-rotation).

## Algorithmus-Identifikatoren

Das SDK exportiert Algorithmus-IDs und Hilfsfunktionen für die Arbeit auf
Protokollebene: `AlgorithmUnspecified`, `AlgorithmDilithium5`,
`AlgorithmMLKEM1024`, `algorithmName(id)` und `isSignatureAlgorithm(id)`.
