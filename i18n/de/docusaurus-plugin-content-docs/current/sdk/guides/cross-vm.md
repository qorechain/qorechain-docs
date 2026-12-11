---
slug: /sdk/guides/cross-vm
title: Cross-VM-Leitfaden
sidebar_label: Cross-VM
sidebar_position: 4
---

# Cross-VM-Leitfaden

QoreChain betreibt **EVM, SVM und QoreChain Native nebeneinander**, und das `x/crossvm`-Modul
ermöglicht es einem Aufrufer auf einer davon, Code auf einer anderen aufzurufen. Nicht jede Richtung existiert:
siehe [Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what). Das SDK
bietet einen High-Level-Helfer `createCrossVMClient`, um diese Aufrufe zu erstellen, zu signieren und zu senden —
einschließlich des Bündelns mehrerer Aufrufe in **eine Transaktion**, plus typisierte Lese-Helfer, um den Nachrichtenzustand zu verfolgen. Aufrufe, die *innerhalb der EVM* initiiert werden, laufen on-chain über das **Cross-VM-Bridge-Precompile**
in `@qorechain/evm`.

:::caution Was heute funktioniert
- Im **Mainnet** kann kein Cross-VM-Aufruf ausgeführt werden: `MsgCrossVMCall` ist durch den
  Circuit Breaker der Chain abgeschaltet
  (`GET /cosmos/circuit/v1/disable_list` listet `/qorechain.crossvm.v1.MsgCrossVMCall` auf),
  das EVM-Bridge-Precompile ist nicht aktiv (siehe
  [EVM-Precompiles](/developer-guide/evm-precompiles#network-status)), die Allowlist
  der Bridge ist leer und die SVM-Lane ist geschlossen (geprüft am 29. November 2026).
- Im **Testnet** ist die Nachricht aktiviert, das Precompile ist mit einer Allowlist aktiv
  und die SVM-Lane ist offen. Ein natives 20-Byte-Konto kann QoreChain Native, EVM und
  SVM aufrufen. Ein QoreChain-Native-Contract kann die EVM aufrufen, aber **nicht** die SVM, und
  SVM-Programme können die anderen VMs nicht aufrufen. Ein SVM-Aufruf mit dieser Nachricht muss die
  eigene Nachricht des Kontos sein (nicht unter einer Authz-Berechtigung gesendet) und kann keine Gelder mitführen.
- QoreChain-Native-Upload und -Instanziierung sind berechtigungsbeschränkt (und im
  Mainnet gibt es keine Contracts; die Instanziierung ist im Testnet offen).
- Die öffentlichen Gateways stellen die REST-Routen bereit, die die folgenden typisierten Lese-Helfer aufrufen. Die
  Helfer wurden für diese Seite nicht gegen sie ausgeführt; der typisierte Query-Client
  (`connectQueryClients(rpc).crossvm`) liest über den Konsens-RPC.
- Wie jede Transaktion auf dem Native-Pfad muss ein Cross-VM-Aufruf die hybride
  Signatur tragen: Verbinde den signierenden Client mit dem Schlüsselpaar des Kontos
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 oder neuer), damit der Cross-VM-Client
  hybrid signiert (siehe [Konten & PQC-Signierung](/sdk/concepts/accounts-pqc#hybrid-signing)).
  Releases vor 0.9.0 signieren ihn klassisch, und die öffentlichen Netzwerke lehnen ihn ab.
:::

## Vereinheitlichte Cross-VM-Aufrufe

`createCrossVMClient` umschließt `MsgCrossVMCall` (Type-URL
`/qorechain.crossvm.v1.MsgCrossVMCall`), sodass du niemals ein `{ typeUrl,
value }` von Hand baust oder selbst einen Payload kodierst. Der Sender des Clients ist die Adresse des verbundenen
`TxClient`; `sourceVm` ist standardmäßig `"evm"`, oder `"cosmwasm"`, wenn das Ziel die EVM ist (SDK
0.15.0; setze es bei früheren Releases für ein EVM-Ziel selbst).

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

`VMType` ist eines von `"evm" | "cosmwasm" | "svm"` (auch als das `VM_TYPES`-Array
exportiert).

### Payload-Kodierung pro VM

Wähle genau **eine** Payload-Form pro Aufruf:

| Form | Kodierung |
|---|---|
| `{ payload: Uint8Array \| Hex }` | rohe Bytes, unverändert durchgereicht |
| `{ evm: { abi, functionName, args } }` | ABI-kodiert mit viems `encodeFunctionData` (Selector + Args) |
| `{ cosmwasm: object }` | `JSON.stringify`, dann UTF-8-Bytes (die QoreChain Native-Execute-Msg-Konvention) |
| `{ svm: { data: Uint8Array \| Hex } }` | rohe Bytes (ein SVM-Instruktions-Blob) |

Bei einem SVM-Ziel ist `svm.data` die kodierte Instruktion selbst; das SDK reicht sie unverändert weiter. Bauen Sie sie so auf: die Anzahl der Konten (8 Byte, Big-Endian), dann je Konto seine 32 Byte lange Adresse und ein Flag-Byte (1 Signer, 2 beschreibbar), dann die Länge der Instruktionsdaten (8 Byte, Big-Endian) und die Daten. Siehe [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

Der EVM-Pfad importiert `viem` lazy, sodass der optionale `viem`-Peer nur benötigt wird,
wenn du tatsächlich einen `{ evm: ... }`-Payload verwendest.

### Nur erstellen (offline)

`buildCall` gibt das `EncodeObject` ohne Senden zurück — praktisch für die
Inspektion, manuelles Batching oder das Signieren an anderer Stelle. (EVM-Payloads werden
asynchron ABI-kodiert, verwende für diese also `call`/`callAtomic`, oder kodiere vorab
und übergib `{ payload }`.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## Mehrere Aufrufe in einer Transaktion

`callAtomic` packt mehrere `MsgCrossVMCall`-Nachrichten in **einen Transaktions-Body**,
unter einer einzigen Signatur. Mit den standardmäßigen synchronen Aufrufen landen sie alle
zusammen oder gar nicht (eingereihte `async`-Aufrufe sind über Blöcke hinweg nicht atomar). Jeder Aufruf
muss eine Richtung sein, die der Absender nutzen darf, siehe
[Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what). Das Beispiel
ruft die EVM und QoreChain Native von einem nativen Konto aus auf:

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

## Eine Nachricht zurücklesen

`getMessage` liest eine Cross-VM-Nachricht anhand der ID, wobei der typisierte Query-Client
bevorzugt wird und auf die `qor_getCrossVMMessage`-JSON-RPC-Methode zurückgegriffen wird (die der öffentliche Mainnet-EVM-Endpunkt nicht bereitstellt). Übergib ihm den typisierten Query-Client, der über den
Konsens-RPC liest:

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

## Cross-VM-Nachrichtenzustand lesen

`@qorechain/sdk` exportiert typisierte REST-Wrapper über `x/crossvm`. Sie rufen
`/qorechain/crossvm/v1/{message/{id},pending,params}` auf, was die öffentlichen Gateways
`api.qore.host` und `api-testnet.qore.host` bereitstellen. Die Wrapper wurden für diese Seite
nicht gegen sie ausgeführt; schlägt einer fehl, verwende oben `connectQueryClients`.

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

Diese geben typisierte Formen zurück: `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse` und `CrossVmParamsResponse`.

Du kannst eine Nachricht auch über den `qor_`-JSON-RPC-Namensraum lesen, auf einem Node,
der ihn bereitstellt:

> **Auf den öffentlichen Endpunkten nur im Testnet:** Am 29. November 2026 stellte der öffentliche Testnet-EVM-Endpunkt den Namespace `qor_` bereit, und der öffentliche Mainnet-EVM-Endpunkt lieferte `-32601` (Methode nicht gefunden). Siehe [den `qor_`-Namespace](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## Das EVM-Bridge-Precompile

Aufrufe aus der EVM werden on-chain über das Cross-VM-Bridge-Precompile ausgeführt,
das in `@qorechain/evm` bereitgestellt wird:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **Im Mainnet nicht aktiv; im Testnet aktiv.** Das Cross-VM-Bridge-Precompile
> steht nicht in der Liste der aktiven Precompiles des Mainnets, ein Aufruf an `0x…0901` liefert dort
> also leere Daten zurück und routet nichts. Die Liste des Testnets enthält es (gelesen am 7. November 2026);
> am 7. November 2026 erreichte ein schreibgeschützter `eth_call` darauf einen Contract der Allowlist und wurde für jedes andere Ziel abgelehnt („is not allowlisted“). Siehe
> [EVM-Precompiles: Netzwerkstatus](/developer-guide/evm-precompiles#network-status).

Wo es aktiv ist (heute im Testnet), ruft ein Solidity-Vertrag (oder viem) das
Precompile unter dieser Adresse auf, um in derselben Transaktion einen QoreChain-Native-Contract
oder ein SVM-Programm auf der Allowlist auszuführen (siehe
[EVM zu SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)).
Siehe den [EVM-Leitfaden](/sdk/guides/evm) für die vollständige Precompile-Liste.
