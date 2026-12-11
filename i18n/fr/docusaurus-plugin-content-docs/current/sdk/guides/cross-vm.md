---
slug: /sdk/guides/cross-vm
title: Guide Cross-VM
sidebar_label: Cross-VM
sidebar_position: 4
---

# Guide Cross-VM

QoreChain exécute **EVM, SVM et QoreChain Native côte à côte**, et le module `x/crossvm`
permet à un appelant de l'une d'elles d'appeler du code sur une autre. Tous les sens n'existent pas :
voir [Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what). Le SDK
fournit un assistant de haut niveau `createCrossVMClient` pour construire, signer et diffuser
ces appels, y compris en empaquetant plusieurs d'entre eux dans **une seule transaction**, plus des assistants de lecture
typés pour suivre l'état des messages. Les appels initiés *depuis l'intérieur de l'EVM* s'exécutent sur la chaîne via
le **précompilé du pont cross-VM** dans `@qorechain/evm`.

:::caution Ce qui fonctionne aujourd'hui
- Sur le **mainnet**, aucun appel cross-VM ne peut être effectué : `MsgCrossVMCall` est désactivé par le
  disjoncteur de la chaîne
  (`GET /cosmos/circuit/v1/disable_list` liste `/qorechain.crossvm.v1.MsgCrossVMCall`),
  le précompilé de pont EVM n'est pas actif (voir
  [Précompilés EVM](/developer-guide/evm-precompiles#network-status)), la liste d'autorisation
  du pont est vide et la voie SVM est fermée (vérifié le 29 novembre 2026).
- Sur le **testnet**, le message est activé, le précompilé est actif avec une liste d'autorisation
  et la voie SVM est ouverte. Un compte natif de 20 octets peut appeler QoreChain Native, l'EVM et
  la SVM. Un contrat QoreChain Native peut appeler l'EVM mais **pas** la SVM, et les programmes
  SVM ne peuvent pas appeler les autres VM. Un appel SVM avec ce message doit être le propre
  message du compte (non envoyé sous un grant authz) et ne peut pas transporter de fonds.
- Le téléversement et l'instanciation QoreChain Native sont soumis à permission (et il n'y a aucun contrat
  sur le mainnet ; l'instanciation est ouverte sur le testnet).
- Les passerelles publiques servent les routes REST qu'appellent les assistants de lecture typés ci-dessous.
  Les assistants n'ont pas été exécutés contre elles pour cette page ; le client de requête typé
  (`connectQueryClients(rpc).crossvm`) lit via le RPC de consensus.
- Comme toute transaction du chemin Native, un appel cross-VM doit porter la signature
  hybride : connectez le client de signature avec la paire de clés du compte
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 ou ultérieur) afin que le client cross-VM
  signe en mode hybride (voir [Comptes et signature PQC](/sdk/concepts/accounts-pqc#hybrid-signing)).
  Les versions antérieures à la 0.9.0 le signent de façon classique et les réseaux publics le refusent.
:::

## Appels cross-VM unifiés

`createCrossVMClient` encapsule `MsgCrossVMCall` (URL de type
`/qorechain.crossvm.v1.MsgCrossVMCall`) de sorte que vous n'ayez jamais à construire manuellement un `{ typeUrl,
value }` ni à encoder une charge utile vous-même. L'expéditeur du client est l'adresse du
`TxClient` connecté ; `sourceVm` vaut par défaut `"evm"`, ou `"cosmwasm"` lorsque la cible est l'EVM (SDK 0.15.0 ; sur les versions antérieures, définissez-le vous-même pour une cible EVM).

```ts
import { createClient, createCrossVMClient } from "@qorechain/sdk";

const client = createClient({ network: "testnet", endpoints: { rpc, rest } });
const tx = await client.connectTx(signer, { pqcKeypair }); // hybrid-signed (SDK 0.9.0)
const xvm = createCrossVMClient(tx);

// Call an EVM contract from a native account — the payload is ABI-encoded.
const { messageId, result } = await xvm.call({
  sourceVm: "cosmwasm",
  targetVm: "evm",
  targetContract: "0xToken",
  evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 1n] },
});
```

`VMType` est l'un de `"evm" | "cosmwasm" | "svm"` (également exporté sous forme du tableau
`VM_TYPES`).

### Encodage de la charge utile par VM

Choisissez exactement **une** forme de charge utile par appel :

| Forme | Encodage |
|---|---|
| `{ payload: Uint8Array \| Hex }` | octets bruts, transmis tels quels |
| `{ evm: { abi, functionName, args } }` | encodé en ABI avec `encodeFunctionData` de viem (sélecteur + args) |
| `{ cosmwasm: object }` | `JSON.stringify` puis octets UTF-8 (la convention execute-msg de QoreChain Native) |
| `{ svm: { data: Uint8Array \| Hex } }` | octets bruts (un blob d'instruction SVM) |

Pour une cible SVM, `svm.data` est l'instruction encodée elle-même et le SDK la transmet telle quelle. Construisez-la ainsi : le nombre de comptes (8 octets, big-endian), puis pour chaque compte son adresse de 32 octets et un octet de drapeaux (1 signataire, 2 modifiable), puis la longueur des données de l'instruction (8 octets, big-endian) et les données. Voir [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

Le chemin EVM importe `viem` de façon paresseuse ; le pair optionnel `viem` n'est donc nécessaire
que lorsque vous utilisez réellement une charge utile `{ evm: ... }`.

### Construction seule (hors ligne)

`buildCall` renvoie l'`EncodeObject` sans le diffuser — pratique pour
l'inspection, le regroupement manuel ou la signature ailleurs. (Les charges utiles EVM sont
encodées en ABI de façon asynchrone ; pour celles-ci, utilisez donc `call`/`callAtomic`, ou encodez-les au préalable
et passez `{ payload }`.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## Plusieurs appels dans une transaction

`callAtomic` empaquette plusieurs messages `MsgCrossVMCall` dans **un seul corps de
transaction** sous une seule signature. Avec les appels synchrones par défaut, ils aboutissent tous ensemble
ou pas du tout (les appels `async` en file d'attente ne sont pas atomiques d'un bloc à l'autre). Chaque appel
doit suivre un sens que l'expéditeur est autorisé à emprunter, voir
[Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what). L'exemple
appelle l'EVM et QoreChain Native depuis un compte natif :

```ts
const { messageIds, result } = await xvm.callAtomic([
  {
    targetVm: "evm",
    targetContract: "0xToken",
    evm: { abi: erc20Abi, functionName: "transfer", args: ["0xRecipient", 2n] },
  },
  { targetVm: "cosmwasm", targetContract: "qor1c...", cosmwasm: { ping: {} } },
]);
```

## Relire un message

`getMessage` lit un message cross-VM par identifiant, en privilégiant le client de requête typé
et en se rabattant sur la méthode JSON-RPC `qor_getCrossVMMessage` (que le point d'accès
EVM public du mainnet ne sert pas). Donnez-lui le client de requête typé, qui lit via le
RPC de consensus :

```ts
import { connectQueryClients } from "@qorechain/sdk";

// rpcClient: a connected consensus-RPC client (the CosmJS RPC client type).
const queries = connectQueryClients(rpcClient);
const reader = createCrossVMClient(tx, { query: queries.crossvm });

const msg = await reader.getMessage(messageId);

// Module parameters and the pending queue, over the same typed client:
const params = await queries.crossvm.params();
const pending = await queries.crossvm.pendingMessages();
```

## Lire l'état des messages cross-VM

`@qorechain/sdk` exporte des wrappers REST typés au-dessus de `x/crossvm`. Ils appellent
`/qorechain/crossvm/v1/{message/{id},pending,params}`, que les passerelles publiques
`api.qore.host` et `api-testnet.qore.host` servent. Les wrappers n'ont pas été exécutés contre
elles pour cette page ; si l'un d'eux échoue, utilisez `connectQueryClients` ci-dessus.

```ts
import {
  createClient,
  getCrossVmMessage,
  getPendingCrossVmMessages,
  getCrossVmParams,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host" },
});

// A single message by id.
const msg = await getCrossVmMessage(client.rest, messageId);

// Pending messages. On a network running v3.2.8 or later the route is paginated
// (at most 100 per page) and `payload_hex` is cut to 1,024 bytes in the list:
// read the full payload with getCrossVmMessage.
const pending = await getPendingCrossVmMessages(client.rest);

// Module parameters.
const params = await getCrossVmParams(client.rest);
```

Ils renvoient des formes typées : `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse` et `CrossVmParamsResponse`.

Vous pouvez également lire un message via l'espace de noms JSON-RPC `qor_`, sur un nœud qui
le sert :

> **Testnet uniquement sur les points d'accès publics :** le 29 novembre 2026, le point d'accès EVM public du testnet servait l'espace de noms `qor_` et le point d'accès EVM public du mainnet renvoyait `-32601` (méthode introuvable). Voir [l'espace de noms `qor_`](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## Le précompilé du pont EVM

Les appels depuis l'EVM s'exécutent sur la chaîne via le précompilé du pont cross-VM,
exposé dans `@qorechain/evm` :

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **Non actif sur le mainnet ; actif sur le testnet.** Le précompilé du pont cross-VM
> ne figure pas dans la liste active du mainnet, donc un appel à `0x…0901` y renvoie
> des données vides et ne route rien. La liste du testnet le contient (lu le 7 novembre 2026) ;
> le 7 novembre 2026, un `eth_call` en lecture seule vers celui-ci a atteint un contrat de la liste d'autorisation et a été refusé (« is not allowlisted ») pour toute autre cible. Voir
> [Précompilés EVM : état du réseau](/developer-guide/evm-precompiles#network-status).

Là où il est actif (aujourd'hui le testnet), un contrat Solidity (ou viem) appelle le précompilé
à cette adresse pour exécuter un contrat QoreChain Native ou un programme SVM de la liste d'autorisation dans la
même transaction (voir
[De l'EVM vers la SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). Voir le [guide EVM](/sdk/guides/evm) pour la liste complète des précompilés.
