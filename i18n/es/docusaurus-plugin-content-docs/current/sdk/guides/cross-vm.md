---
slug: /sdk/guides/cross-vm
title: Guía Cross-VM
sidebar_label: Cross-VM
sidebar_position: 4
---

# Guía Cross-VM

QoreChain ejecuta **EVM, SVM y QoreChain Native en paralelo**, y el módulo `x/crossvm`
permite que un llamador de una de ellas llame a código de otra. No existen todas las direcciones:
consulta [Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what). El
SDK proporciona un ayudante de alto nivel `createCrossVMClient` para construir,
firmar y difundir estas llamadas, incluso empaquetando varias en **una
transacción**, además de ayudantes de lectura
tipados para seguir el estado de los mensajes. Las llamadas iniciadas
*desde dentro de la EVM* se ejecutan en la cadena a través del **precompilado
del puente cross-VM** en `@qorechain/evm`.

:::caution Qué funciona hoy
- En la **mainnet** no se puede hacer ninguna llamada cross-VM: `MsgCrossVMCall` está desactivado por el
  circuit breaker de la cadena
  (`GET /cosmos/circuit/v1/disable_list` lista `/qorechain.crossvm.v1.MsgCrossVMCall`),
  el precompilado del puente EVM no está activo (consulta
  [Precompilados EVM](/developer-guide/evm-precompiles#network-status)), la lista de
  permitidos del puente está vacía y el carril SVM está cerrado (comprobado el 29 de noviembre de 2026).
- En la **testnet** el mensaje está habilitado, el precompilado está activo con una lista de permitidos
  y el carril SVM está abierto. Una cuenta nativa de 20 bytes puede llamar a QoreChain Native, EVM y
  SVM. Un contrato QoreChain Native puede llamar a la EVM pero **no** a la SVM, y los programas SVM
  no pueden llamar a las otras VMs. Una llamada SVM con este mensaje debe ser el mensaje propio
  de la cuenta (no enviado bajo una autorización authz) y no puede transportar fondos.
- La subida e instanciación de QoreChain Native requieren permisos (y no hay contratos
  en la mainnet; la instanciación está abierta en la testnet).
- Las pasarelas públicas sirven las rutas REST a las que llaman los ayudantes de lectura tipados de abajo. Los
  ayudantes no se ejecutaron contra ellas para esta página; el cliente de consulta tipado
  (`connectQueryClients(rpc).crossvm`) lee a través del RPC de consenso.
- Como toda transacción de la ruta Native, una llamada cross-VM debe llevar la firma
  híbrida: conecta el cliente de firma con el par de claves de la cuenta
  (`client.connectTx(signer, { pqcKeypair })`, SDK 0.9.0 o posterior) para que el cliente
  cross-VM firme de forma híbrida (consulta
  [Cuentas y firma PQC](/sdk/concepts/accounts-pqc#hybrid-signing)).
  Las versiones anteriores a la 0.9.0 la firman de forma clásica y las redes
  públicas la rechazan.
:::

## Llamadas cross-VM unificadas

`createCrossVMClient` envuelve `MsgCrossVMCall` (URL de tipo
`/qorechain.crossvm.v1.MsgCrossVMCall`) para que nunca tengas que construir a mano
un `{ typeUrl,
value }` ni codificar una carga útil por tu cuenta. El emisor del
cliente es la dirección del `TxClient` conectado; `sourceVm` toma por defecto el
valor `"evm"`, o `"cosmwasm"` cuando el destino es la EVM (SDK 0.15.0; en
versiones anteriores defínelo tú para un destino EVM).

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

`VMType` es uno de `"evm" | "cosmwasm" | "svm"` (también exportado como el array
`VM_TYPES`).

### Codificación de la carga útil por VM

Elige exactamente **una** forma de carga útil por llamada:

| Forma | Codificación |
|---|---|
| `{ payload: Uint8Array \| Hex }` | bytes en bruto, pasados sin cambios |
| `{ evm: { abi, functionName, args } }` | codificada en ABI con `encodeFunctionData` de viem (selector + args) |
| `{ cosmwasm: object }` | `JSON.stringify` y luego bytes UTF-8 (la convención de mensaje de ejecución de QoreChain Native) |
| `{ svm: { data: Uint8Array \| Hex } }` | bytes en bruto (un blob de instrucción SVM) |

Para un destino SVM, `svm.data` es la propia instrucción codificada y el SDK la envía sin cambios. Constrúyala así: el número de cuentas (8 bytes, big-endian), después, por cada cuenta, su dirección de 32 bytes y un byte de indicadores (1 firmante, 2 escribible), y por último la longitud de los datos de la instrucción (8 bytes, big-endian) y los datos. Consulte [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

La ruta EVM importa `viem` de forma diferida, por lo que el par opcional `viem`
solo se necesita cuando realmente usas una carga útil `{ evm: ... }`.

### Solo construcción (sin conexión)

`buildCall` devuelve el `EncodeObject` sin difundirlo: práctico para inspección,
para agrupar a mano o para firmar en otro lugar. (Las cargas útiles EVM se
codifican en ABI de forma asíncrona, así que para esas usa `call`/`callAtomic`, o
precodifica y pasa `{ payload }`.)

```ts
const msg = xvm.buildCall({
  targetVm: "svm",
  targetContract: "Prog...",
  svm: { data: new Uint8Array([1, 2, 3]) },
});
```

## Varias llamadas en una transacción

`callAtomic` empaqueta varios mensajes `MsgCrossVMCall` en **un único cuerpo de
transacción** bajo una sola firma. Con las llamadas síncronas por defecto, todas
aterrizan juntas o ninguna (las llamadas `async` en cola no son atómicas entre bloques). Cada llamada
debe ser una dirección que el remitente tenga permitido usar, consulta
[Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what). El ejemplo
llama a la EVM y a QoreChain Native desde una cuenta nativa:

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

## Volver a leer un mensaje

`getMessage` lee un mensaje cross-VM por id, prefiriendo el cliente de consulta
tipado y recurriendo al método JSON-RPC `qor_getCrossVMMessage` (que el endpoint EVM público
de la mainnet no sirve). Pásale el cliente de consulta tipado, que lee a través del
RPC de consenso:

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

## Lectura del estado de los mensajes cross-VM

`@qorechain/sdk` exporta envoltorios REST tipados sobre `x/crossvm`. Llaman a
`/qorechain/crossvm/v1/{message/{id},pending,params}`, que las pasarelas públicas
`api.qore.host` y `api-testnet.qore.host` sirven. Los envoltorios no se ejecutaron contra
ellas para esta página; si alguno falla, usa `connectQueryClients`, descrito arriba.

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

Estos devuelven formas tipadas: `CrossVmMessage`, `CrossVmMessageResponse`,
`PendingCrossVmMessagesResponse` y `CrossVmParamsResponse`.

También puedes leer un mensaje a través del espacio de nombres JSON-RPC `qor_`, en un nodo que
lo sirva:

> **Solo en la testnet en los endpoints públicos:** el 29 de noviembre de 2026 el endpoint EVM público de la testnet servía el espacio de nombres `qor_` y el endpoint EVM público de la mainnet devolvía `-32601` (método no encontrado). Consulta [el espacio de nombres `qor_`](/api-reference/json-rpc-qor_-namespace).

```ts
const m = await client.qor.getCrossVmMessage(messageId);
```

## El precompilado del puente EVM

Las llamadas desde la EVM se ejecutan en la cadena a través del precompilado del
puente cross-VM, expuesto en `@qorechain/evm`:

```ts
import { PRECOMPILE_ADDRESSES } from "@qorechain/evm";

console.log(PRECOMPILE_ADDRESSES.crossVmBridge);
// 0x0000000000000000000000000000000000000901
```

> **No activo en mainnet; activo en la testnet.** El precompilado del puente
> cross-VM no está en la lista de activos de mainnet, así que una llamada a `0x…0901` allí
> devuelve datos vacíos y no enruta nada. La lista de la testnet lo contiene (leída el 7 de noviembre de 2026);
> el 7 de noviembre de 2026 un `eth_call` de solo lectura a él llegó a un contrato de la lista de permitidos y fue rechazado ("is not allowlisted") para cualquier otro destino. Consulta
> [Precompilados EVM: Estado de la red](/developer-guide/evm-precompiles#network-status).

Donde está activo (hoy la testnet), un contrato de Solidity (o viem) llama al
precompilado en esa dirección para ejecutar en la misma transacción un contrato QoreChain Native
o un programa SVM de la lista de permitidos (consulta
[De EVM a SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). Consulta la [guía de EVM](/sdk/guides/evm) para ver la lista completa de precompilados.
