---
slug: /sdk/guides/cross-vm
title: Ghid Cross-VM
sidebar_label: Cross-VM
sidebar_position: 4
---

# Ghid Cross-VM

QoreChain rulează **EVM, SVM și QoreChain Native una lângă alta**, iar modulul `x/crossvm`
permite unui apelant de pe una dintre ele să apeleze cod pe alta. Nu există toate direcțiile:
vezi [Cine poate apela ce](/developer-guide/cross-vm-interoperability#who-can-call-what). SDK-ul
oferă un utilitar de nivel înalt `createCrossVMClient` pentru a construi, semna și
difuza aceste apeluri, inclusiv împachetarea mai multora într-o **singură
tranzacție**, plus utilitare de citire tipizate pentru a urmări starea mesajelor. Apelurile
inițiate *din interiorul EVM-ului* rulează on-chain prin
**precompile-ul bridge cross-VM** din `@qorechain/evm`.

:::caution Ce funcționează astăzi
- Pe **mainnet** nu se poate face niciun apel cross-VM: `MsgCrossVMCall` este oprit de
  circuit breaker-ul lanțului
  (`GET /cosmos/circuit/v1/disable_list` listează `/qorechain.crossvm.v1.MsgCrossVMCall`),
  precompile-ul bridge EVM nu este activ (vezi
  [Precompile-uri EVM](/developer-guide/evm-precompiles#network-status)), lista de
  permisiuni a punții este goală, iar lane-ul SVM este închis (verificat la 29 noiembrie 2026).
- Pe **testnet** mesajul este activat, precompile-ul este activ cu o listă de permisiuni,
  iar lane-ul SVM este deschis. Un cont nativ de 20 de octeți poate apela QoreChain Native, EVM și
  SVM. Un contract QoreChain Native poate apela EVM, dar **nu** și SVM, iar programele SVM
  nu pot apela celelalte VM-uri. Un apel SVM cu acest mesaj trebuie să fie mesajul propriu
  al contului (nu trimis în baza unei permisiuni authz) și nu poate transporta fonduri.
- Încărcarea și instanțierea QoreChain Native sunt cu permisiuni (și nu există contracte
  pe mainnet; instanțierea este deschisă pe testnet).
- Gateway-urile publice servesc rutele REST pe care le apelează utilitarele tipizate de citire de mai jos.
  Utilitarele nu au fost rulate pe ele pentru această pagină; clientul de interogare tipizat
  (`connectQueryClients(rpc).crossvm`) citește prin RPC-ul de consens.
- Ca orice tranzacție pe calea Native, un apel cross-VM trebuie să poarte semnătura
  hibridă: conectează clientul de semnare cu perechea de chei a contului
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 sau mai nou), astfel încât clientul
  cross-VM să semneze hibrid (vezi
  [Conturi și semnare PQC](/sdk/concepts/accounts-pqc#hybrid-signing)).
  Versiunile anterioare lui 0.9.0 îl semnează clasic, iar rețelele publice îl refuză.
:::

## Apeluri cross-VM unificate

`createCrossVMClient` încapsulează `MsgCrossVMCall` (URL de tip
`/qorechain.crossvm.v1.MsgCrossVMCall`) astfel încât să nu construiești niciodată
manual un `{ typeUrl,
value }` și să nu codifici tu însuți un payload. Expeditorul
clientului este adresa `TxClient`-ului conectat; `sourceVm` are valoarea implicită
`"evm"`, sau `"cosmwasm"` când ținta este EVM (SDK
0.15.0; setați-o singur pe versiunile anterioare pentru o țintă EVM).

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

`VMType` este una dintre `"evm" | "cosmwasm" | "svm"` (exportată și ca tabloul
`VM_TYPES`).

### Codificarea payload-ului per VM

Alege exact **o** singură formă de payload per apel:

| Formă | Codificare |
|---|---|
| `{ payload: Uint8Array \| Hex }` | octeți bruți, transmiși nemodificați |
| `{ evm: { abi, functionName, args } }` | codificat ABI cu `encodeFunctionData` din viem (selector + args) |
| `{ cosmwasm: object }` | `JSON.stringify` apoi octeți UTF-8 (convenția execute-msg QoreChain Native) |
| `{ svm: { data: Uint8Array \| Hex } }` | octeți bruți (un blob de instrucțiune SVM) |

Pentru o țintă SVM, `svm.data` este chiar instrucțiunea codificată, iar SDK-ul o trimite neschimbată. Construiește-o așa: numărul de conturi (8 octeți, big-endian), apoi pentru fiecare cont adresa de 32 de octeți și un octet de flag-uri (1 semnatar, 2 inscriptibil), apoi lungimea datelor instrucțiunii (8 octeți, big-endian) și datele. Vezi [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

Calea EVM importă `viem` în mod leneș (lazy), deci peer-ul opțional `viem` este
necesar doar atunci când folosești efectiv un payload `{ evm: ... }`.

### Doar construire (offline)

`buildCall` returnează `EncodeObject` fără a difuza — util pentru inspecție,
grupare manuală sau semnare în altă parte. (Payload-urile EVM sunt codificate ABI
asincron, deci pentru acestea folosește `call`/`callAtomic`, sau pre-codifică și
transmite `{ payload }`.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## Mai multe apeluri într-o singură tranzacție

`callAtomic` împachetează mai multe mesaje `MsgCrossVMCall` într-un **singur corp
de tranzacție** sub o singură semnătură. Cu apelurile sincrone implicite, toate
ajung împreună sau deloc (apelurile `async` puse în coadă nu sunt atomice între blocuri). Fiecare apel
trebuie să fie într-o direcție pe care expeditorul are voie să o facă, vezi
[Cine poate apela ce](/developer-guide/cross-vm-interoperability#who-can-call-what). Exemplul
apelează EVM și QoreChain Native dintr-un cont nativ:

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

## Citirea înapoi a unui mesaj

`getMessage` citește un mesaj cross-VM după id, preferând clientul de interogare
tipizat și revenind la metoda JSON-RPC `qor_getCrossVMMessage` (pe care endpoint-ul EVM
public de mainnet nu o servește). Transmite-i clientul de interogare tipizat, care citește prin
RPC-ul de consens:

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

## Citirea stării mesajelor cross-VM

`@qorechain/sdk` exportă învelișuri REST tipizate peste `x/crossvm`. Acestea apelează
`/qorechain/crossvm/v1/{message/{id},pending,params}`, pe care gateway-urile publice
`api.qore.host` și `api-testnet.qore.host` le servesc. Învelișurile nu au fost rulate pe
ele pentru această pagină; dacă unul eșuează, folosește `connectQueryClients` de mai sus.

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

Acestea returnează forme tipizate: `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse` și `CrossVmParamsResponse`.

De asemenea, poți citi un mesaj prin spațiul de nume JSON-RPC `qor_`, pe un nod care
îl servește:

> **Doar testnet pe endpoint-urile publice:** la 29 noiembrie 2026, endpoint-ul EVM public al testnet-ului servea spațiul de nume `qor_`, iar endpoint-ul EVM public de mainnet a returnat `-32601` (metodă negăsită). Vezi [spațiul de nume `qor_`](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## Precompile-ul bridge EVM

Apelurile din EVM se execută on-chain prin precompile-ul bridge cross-VM, expus în
`@qorechain/evm`:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **Nu este activ pe mainnet; activ pe testnet.** Precompile-ul bridge
> cross-VM nu se află în lista activă a mainnet-ului, deci un apel către `0x…0901`
> acolo returnează date goale și nu rutează nimic. Lista testnet-ului îl conține
> (citit la 7 noiembrie 2026); pe 7 noiembrie 2026 un `eth_call` doar-citire către el a ajuns la un contract din lista permisă și a fost refuzat („is not allowlisted") pentru orice altă țintă. Vezi
> [Precompile-uri EVM: Starea rețelei](/developer-guide/evm-precompiles#network-status).

Acolo unde este activ (astăzi pe testnet), un contract Solidity (sau viem) apelează
precompile-ul la acea adresă pentru a rula un contract QoreChain Native sau un program SVM din
lista de permisiuni în aceeași tranzacție (vezi
[EVM către SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). Vezi [ghidul EVM](/sdk/guides/evm) pentru lista completă de
precompile-uri.
