---
slug: /sdk/guides/cross-vm
title: Guida Cross-VM
sidebar_label: Cross-VM
sidebar_position: 4
---

# Guida Cross-VM

QoreChain esegue **EVM, SVM e QoreChain Native fianco a fianco**, e il modulo `x/crossvm`
permette a un chiamante su una di esse di chiamare codice su un'altra. Non tutte le direzioni esistono: vedi [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what). L'SDK
fornisce un helper di alto livello `createCrossVMClient` per costruire, firmare e trasmettere
queste chiamate, incluso il raggruppamento di più chiamate in **un'unica transazione**, più
helper di lettura tipizzati per tracciare lo stato dei messaggi. Le chiamate avviate *dall'interno dell'EVM* vengono eseguite on-chain tramite
il **precompilato del bridge cross-VM** in `@qorechain/evm`.

:::caution Cosa funziona oggi
- Sulla **mainnet** non è possibile effettuare alcuna chiamata cross-VM: `MsgCrossVMCall` è disattivato dal
  circuit breaker della chain
  (`GET /cosmos/circuit/v1/disable_list` elenca `/qorechain.crossvm.v1.MsgCrossVMCall`),
  il precompilato del bridge EVM non è attivo (vedi
  [Precompilati EVM](/developer-guide/evm-precompiles#network-status)), l'allowlist del
  bridge è vuota e la lane SVM è chiusa (verificato il 29 novembre 2026).
- Sulla **testnet** il messaggio è abilitato, il precompilato è attivo con un'allowlist
  e la lane SVM è aperta. Un account nativo di 20 byte può chiamare QoreChain Native, EVM e
  SVM. Un contratto QoreChain Native può chiamare l'EVM ma **non** l'SVM, e i programmi
  SVM non possono chiamare le altre VM. Una chiamata SVM con questo messaggio deve essere un
  messaggio dell'account stesso (non inviato con un'autorizzazione authz) e non può trasportare fondi.
- L'upload e l'istanziazione QoreChain Native sono soggetti a permessi (e sulla mainnet non ci sono
  contratti; sulla testnet l'istanziazione è aperta).
- I gateway pubblici servono le route REST chiamate dagli helper di lettura tipizzati qui sotto.
  Per questa pagina gli helper non sono stati eseguiti su di esse; il client di query tipizzato
  (`connectQueryClients(rpc).crossvm`) legge tramite l'RPC di consenso.
- Come ogni transazione del percorso Native, una chiamata cross-VM deve portare la firma
  ibrida: connetti il client di firma con la coppia di chiavi dell'account
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 o successivo) così che il client cross-VM firmi
  in modalità ibrida (vedi [Account e firma PQC](/sdk/concepts/accounts-pqc#hybrid-signing)).
  Le release precedenti alla 0.9.0 la firmano in modo classico e le reti pubbliche la rifiutano.
:::

## Chiamate cross-VM unificate

`createCrossVMClient` incapsula `MsgCrossVMCall` (type URL
`/qorechain.crossvm.v1.MsgCrossVMCall`) così non devi mai costruire a mano un `{ typeUrl,
value }` né codificare tu stesso un payload. Il mittente del client è l'indirizzo del
`TxClient` connesso; `sourceVm` ha come valore predefinito `"evm"`, oppure `"cosmwasm"` quando il target è l'EVM (SDK
0.15.0; nelle release precedenti impostalo tu per un target EVM).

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

`VMType` è uno tra `"evm" | "cosmwasm" | "svm"` (esportato anche come array
`VM_TYPES`).

### Codifica del payload per ciascuna VM

Scegli esattamente **una** forma di payload per chiamata:

| Forma | Codifica |
|---|---|
| `{ payload: Uint8Array \| Hex }` | byte grezzi, passati invariati |
| `{ evm: { abi, functionName, args } }` | codificato in ABI con `encodeFunctionData` di viem (selector + args) |
| `{ cosmwasm: object }` | `JSON.stringify` poi byte UTF-8 (la convenzione execute-msg di QoreChain Native) |
| `{ svm: { data: Uint8Array \| Hex } }` | byte grezzi (un blob di istruzioni SVM) |

Per una destinazione SVM, `svm.data` è l'istruzione codificata stessa e l'SDK la inoltra senza modificarla. Costruiscila così: il numero di account (8 byte, big-endian), poi per ogni account il suo indirizzo di 32 byte e un byte di flag (1 firmatario, 2 scrivibile), quindi la lunghezza dei dati dell'istruzione (8 byte, big-endian) e i dati. Vedi [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

Il percorso EVM importa `viem` in modo lazy, quindi il peer opzionale `viem` serve solo
quando usi effettivamente un payload `{ evm: ... }`.

### Solo costruzione (offline)

`buildCall` restituisce l'`EncodeObject` senza trasmetterlo — utile per
l'ispezione, per il batching manuale o per firmare altrove. (I payload EVM vengono
codificati in ABI in modo asincrono, quindi per questi usa `call`/`callAtomic`, oppure codificali prima
e passa `{ payload }`.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## Più chiamate in un'unica transazione

`callAtomic` raggruppa più messaggi `MsgCrossVMCall` in **un unico corpo di
transazione** con una sola firma. Con le chiamate sincrone predefinite vanno tutte a
buon fine insieme oppure nessuna (le chiamate `async` in coda non sono atomiche tra blocchi diversi). Ogni chiamata
deve seguire una direzione consentita al mittente, vedi
[Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what). L'esempio
chiama l'EVM e QoreChain Native da un account nativo:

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

## Rileggere un messaggio

`getMessage` legge un messaggio cross-VM per id, preferendo il client di query tipizzato
e ripiegando sul metodo JSON-RPC `qor_getCrossVMMessage` (che l'endpoint
EVM pubblico della mainnet non serve). Passagli il client di query tipizzato, che legge tramite l'RPC
di consenso:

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

## Lettura dello stato dei messaggi cross-VM

`@qorechain/sdk` esporta wrapper REST tipizzati sopra `x/crossvm`. Chiamano
`/qorechain/crossvm/v1/{message/{id},pending,params}`, che i gateway pubblici
`api.qore.host` e `api-testnet.qore.host` servono. Per questa pagina i wrapper non sono stati
eseguiti su di essi; se uno fallisce, usa `connectQueryClients` qui sopra.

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

// Messaggi in attesa. Su una rete che esegue la v3.2.8 o successiva la route è
// paginata (al massimo 100 per pagina) e `payload_hex` è troncato a 1.024 byte
// nella lista: leggi il payload completo con getCrossVmMessage.
const pending = await getPendingCrossVmMessages(client.rest);

// Module parameters.
const params = await getCrossVmParams(client.rest);
```

Questi restituiscono forme tipizzate: `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse` e `CrossVmParamsResponse`.

Puoi anche leggere un messaggio tramite il namespace JSON-RPC `qor_`, su un nodo che lo
serve:

> **Solo testnet sugli endpoint pubblici:** il 29 novembre 2026 l'endpoint EVM pubblico della testnet serviva il namespace `qor_` e l'endpoint EVM pubblico della mainnet restituiva `-32601` (metodo non trovato). Vedi [il namespace `qor_`](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## Il precompilato bridge EVM

Le chiamate dall'EVM vengono eseguite on-chain tramite il precompilato del bridge cross-VM,
esposto in `@qorechain/evm`:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **Non attivo sulla mainnet; attivo sulla testnet.** Il precompilato del
> bridge cross-VM non è nell'elenco attivo della mainnet, quindi una chiamata a `0x…0901`
> lì restituisce dati vuoti e non instrada nulla. L'elenco della testnet lo contiene
> (letto il 7 novembre 2026); il 7 novembre 2026 una `eth_call` in sola lettura verso di esso ha raggiunto un contratto nella allowlist ed è stata rifiutata ("is not allowlisted") per qualsiasi altro target. Vedi
> [Precompilati EVM: stato della rete](/developer-guide/evm-precompiles#network-status).

Dove è attivo (oggi la testnet), un contratto Solidity (o viem) chiama il precompilato
a quell'indirizzo per eseguire nella stessa transazione un contratto QoreChain Native o un programma SVM
in allowlist (vedi
[Da EVM a SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). Vedi la [guida EVM](/sdk/guides/evm) per l'elenco completo dei precompilati.
