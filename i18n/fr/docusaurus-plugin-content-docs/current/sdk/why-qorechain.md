---
slug: /sdk/why
title: Pourquoi le SDK QoreChain
sidebar_label: Pourquoi le SDK QoreChain
sidebar_position: 2
---

# Pourquoi le SDK QoreChain

Le SDK QoreChain vous offre tout ce qu'un SDK multi-chaînes moderne propose — des
messages typés pour chaque module, des requêtes typées, des comptes pour trois VM
à partir d'un seul mnémonique, le gas automatique, le décodage des erreurs, les
abonnements, les wallets et un kit React.

Mais cinq capacités ne sont **possibles que sur QoreChain**, car elles reposent
sur des fonctionnalités de protocole qu'aucune autre Layer 1 ne possède : l'IA
on-chain, trois VM co-résidentes avec un pont natif, une cryptographie
post-quantique obligatoire, une identité unique de 20 octets sur les trois voies
VM, et des dépenses déléguées compatibles PQC pour les clés de wallets externes.
Voilà les raisons de construire ici.

---

## 1. Évaluation de risque IA avant envoi

**Analysez une transaction avec l'IA on-chain avant de la diffuser** (nécessite
que les precompiles IA soient actifs sur le réseau cible, ce qui n'est pas encore
le cas sur les réseaux publics).

QoreChain intègre l'analyse de risque par IA dans des precompiles EVM. Le SDK les
appelle pour vous et renvoie le gas ainsi qu'un verdict de risque et d'anomalie
en un seul appel — un wallet ou une dApp peut donc avertir (ou bloquer) *avant*
la signature. Les precompiles IA ne sont **pas encore actifs** sur le mainnet ni
sur le testnet (voir
[Precompiles EVM : état du réseau](/developer-guide/evm-precompiles#network-status)).

```ts
import { createEvmClient, simulateWithRiskScore } from "@qorechain/evm";

const { publicClient } = await createEvmClient({ endpoints: { evmRpc } });

const preflight = await simulateWithRiskScore(publicClient, {
  from: account.address,
  to: contractAddress,
  data: calldata,
  value: 0n,
});

console.log(preflight.gas);            // estimated gas
console.log(preflight.risk.level);     // on-chain risk level
console.log(preflight.anomaly.flagged);// anomalous pattern?
if (!preflight.safe) {
  // advisory verdict — set your own policy
  console.warn("Transaction flagged by on-chain AI risk scoring");
}
```

**Pourquoi c'est différent :** le scoring est conçu pour s'exécuter *à l'intérieur
de la chaîne* sous forme de precompile déterministe (`aiRiskScore` à `0x…0B01`,
`aiAnomalyCheck` à `0x…0B02`), et non comme un service off-chain. Tant que ces
precompiles ne sont pas activés, les helpers ci-dessus échouent sur les réseaux
publics (`returned no data ("0x")` ; les precompiles actifs du testnet
ne comprennent pas ces deux-là). Voir
[Pré-vérification IA](/sdk/guides/ai-preflight).

---

## 2. Appels cross-VM depuis une seule interface du SDK

**Construisez des appels d'une VM vers une autre, et regroupez-en plusieurs dans une seule transaction.**

QoreChain exécute des contrats QoreChain Native, EVM et SVM sur la même chaîne avec un
pont cross-VM natif. Le SDK expose une interface unique pour `MsgCrossVMCall` et peut
regrouper plusieurs appels de ce type dans une seule transaction signée une seule fois. Tous les sens n'existent pas :
sur le testnet, ceux qui sont autorisés sont listés dans
[Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what), et sur
le mainnet, aucun appel cross-VM ne peut être effectué.

```ts
import { connectQueryClients, createCrossVMClient } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const crossVM = createCrossVMClient(tx, { query: connectQueryClients(rpcClient).crossvm });

// Call an EVM contract from a native account (payload ABI-encoded for you).
await crossVM.call({
  targetVm: "evm",
  targetContract: "0xToken…",
  evm: { abi, functionName: "transfer", args: [recipient, amount] },
});

// One signature, two calls, one transaction (testnet, from a native 20-byte account).
await crossVM.callAtomic([
  { targetVm: "evm", targetContract: "0x…", evm: { abi, functionName: "approve", args } },
  { targetVm: "cosmwasm", targetContract: "qor1…", cosmwasm: { swap: {} } },
]);
```

**Pourquoi c'est différent :** QoreChain exécute trois VM co-résidentes avec un
module de pont natif (`crossvm`, plus le precompile `CrossVMBridge`, qui n'est pas actif sur le mainnet
et est actif sur le testnet avec une liste d'autorisation), de sorte qu'une seule interface du SDK couvre le
pont. Aujourd'hui, la portée d'un appel dépend du réseau, de l'appelant et de la cible :
sur le mainnet, `MsgCrossVMCall` est désactivé, la voie SVM est fermée et le precompile
n'est pas actif ; sur le testnet, suivez [Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what).
Le téléversement et l'instanciation QoreChain Native sont soumis à autorisation (l'instanciation est ouverte sur le
testnet). Voir [Appels cross-VM](/sdk/guides/cross-vm).

---

## 3. Signature hybride par défaut

**Enregistrez la clé ML-DSA-87 d'un signataire en un seul appel.**

QoreChain impose des signatures post-quantiques hybrides (ML-DSA-87 +
classiques) au niveau du protocole. Le SDK réduit leur adoption à une seule
ligne : vérifier, enregistrer et migrer vers la signature hybride — avec un
badge React qui indique si une adresse a une clé enregistrée.

```ts
import { ensurePqcRegistered, migrateToHybrid } from "@qorechain/sdk";

// Registers the signer's ML-DSA-87 key on-chain unless the chain already has it:
// it reads the status over REST first and never registers blind.
const rest = "https://api.qore.host";
const { alreadyRegistered, txHash } = await ensurePqcRegistered(tx, { pqcKeypair, rest });

// Switch the signing path to hybrid (classical + post-quantum).
const hybrid = await migrateToHybrid(tx, { pqcKeypair, rest });
await hybrid.signAndBroadcastHybrid({
  registry, signer, messages, fee, chainId, accountNumber, sequence,
  rest: "https://api.qore.host", // resolves the v1/v2 PQC sign-bytes form
  transport,
});
```

```tsx
import { PqcStatusBadge } from "@qorechain/react";

// Shows a status badge when the address has a registered PQC key
// (read over REST, so it works on the public endpoints from `@qorechain/react` 0.9.0 and later).
<PqcStatusBadge address={account.address} />
```

**Pourquoi c'est important :** la cryptographie post-quantique est native et
obligatoire sur la voie Native de QoreChain, pas une expérimentation, et le SDK
réduit son adoption à un appel d'enregistrement plus un chemin d'envoi hybride.
L'enregistrement est explicite : il n'y a pas d'enregistrement automatique à la
première transaction. Voir [Signature hybride](/sdk/guides/quantum-safe).

---

## 4. Comptes eth-natifs unifiés — une clé, trois adresses, un solde

**Une clé `eth_secp256k1` est une identité unique de 20 octets sur les trois
voies.** (SDK 0.6.0, chaîne v3.1.83.) La voie de transaction SVM est fermée sur le mainnet et ouverte sur le
testnet, et la voie EVM nécessite une
[fenêtre d'autorisation](/sdk/guides/evm#evm-window) ; le solde partagé et la
correspondance des adresses restent valables dans tous les cas.

```ts
import { deriveUnifiedAccount } from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);
account.cosmos; // "qor1…"  bech32 — Native lane
account.evm;    // "0x…"    EIP-55 — EVM lane
account.svm;    // base58   — SVM lane (same 20 bytes + 12 zero bytes)
// A deposit to ANY of the three lands in ONE balance,
// and the same key signs on the Native (signHybridEth) and EVM lanes.
```

**Pourquoi c'est unique :** sur les configurations multi-VM ailleurs, chaque
runtime possède son propre espace de comptes et les fonds restent bloqués par
voie. QoreChain restitue une même identité de 20 octets de trois manières avec
un solde unique partagé — un wallet n'a jamais « des fonds sur une voie mais pas
sur une autre ». Un wallet externe comme Phantom peut être lié à cette identité en tant
qu'authenticator limité ([Authenticators](/sdk/guides/authenticators)). Voir
[Comptes unifiés](/sdk/concepts/accounts-pqc#unified-accounts).

---

## 5. Voies d'authentificateurs — dépenses déléguées sans renoncer au PQC

**Une clé Phantom ou MetaMask liée dépense depuis le compte canonique soumis au
PQC, sous limites, via un relayeur.** (SDK 0.7.0, chaîne v3.1.85.)

:::caution Pas encore disponible sur le mainnet
Le module `abstractaccount` est désactivé sur `qorechain-vladi`
(`GET /qorechain/abstractaccount/v1/config` renvoie `"enabled": false`), et à
partir de la chaîne v3.2.0 ce drapeau est appliqué sur tous les chemins : sur le
mainnet, une clé ne peut donc pas être liée et les voies ci-dessous ne peuvent pas
être utilisées. Le module est activé sur le testnet `qorechain-diana` (vérifié le
27 octobre 2026). Voir le
[guide des authentificateurs](/sdk/guides/authenticators).
:::

```ts
import { buildPhantomExecuteCosmos } from "@qorechain/sdk";

// The Phantom key signs a domain-separated digest; a relayer pays fees and
// broadcasts. The external key NEVER produces an ML-DSA co-signature.
const msg = await buildPhantomExecuteCosmos({
  wallet: window.solana,
  relayer: relayerAddress,
  chainId: "qorechain-vladi",
  account: canonicalAccount, // the PQC-required owner
  to: recipient,
  amount: "100uqor",
  nonce, // per-authenticator sequence
});
```

**Pourquoi c'est important :** une fois le module activé, chaque dépense d'une clé liée est
bornée par une taxonomie de permissions on-chain, des limites `SpendingRule` et
une expiration — moindre privilège et révocable — tandis que le compte lui-même
reste protégé en post-quantique. Voir
[Authentificateurs et dépenses déléguées](/sdk/guides/authenticators).

---

## Et tout le reste aussi

Au-delà des cinq différenciateurs, le SDK couvre toute la surface de la chaîne
en **TypeScript, Python, Go, Rust et Java** : des composeurs typés pour chaque
module (y compris les sidechains/paychains via `multilayer` et les rollups via
`rdk`), des requêtes typées, le cycle de vie des transactions, les abonnements,
les wallets de navigateur et le kit de hooks
[`@qorechain/react`](/sdk/guides/react).

Prêt à construire ? Commencez par le [Démarrage rapide](/sdk/quickstart).
