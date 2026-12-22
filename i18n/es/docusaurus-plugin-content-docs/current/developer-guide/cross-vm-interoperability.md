---
slug: /developer-guide/cross-vm-interoperability
title: Interoperabilidad entre VM
sidebar_label: Interoperabilidad entre VM
sidebar_position: 5
---

# Interoperabilidad entre VM

QoreChain ejecuta tres máquinas virtuales: EVM, QoreChain Native (el runtime CosmWasm) y SVM. El módulo `x/crossvm` y el precompilado del puente CrossVM permiten que un llamador de una de ellas llame a código de otra. No existen todas las direcciones, y la respuesta difiere entre las dos redes, así que empieza por la tabla siguiente.

## Quién puede llamar a qué {#who-can-call-what}

**Mainnet `qorechain-vladi` (versión v3.3.0):** no se puede hacer ninguna llamada cross-VM. Las rutas de llamada están integradas en v3.3.0 y se abren en la mainnet paso a paso mediante gobernanza; ninguna está abierta todavía. `MsgCrossVMCall` está desactivado por el disyuntor (circuit breaker), el precompilado del puente CrossVM no está activo, la lista de permitidos del puente está vacía y el lane SVM está cerrado (comprobado por primera vez el 11 de diciembre de 2026 en v3.2.10, y sigue cerrado tras aplicarse v3.3.0 el 22 de diciembre de 2026).

**Testnet `qorechain-diana` (versión v3.3.0, desde el 8 de diciembre de 2026):** las direcciones añadidas por v3.3.0 están marcadas. Se leyeron de las reglas de la versión y de los interruptores de funcionalidad en vivo el 11 de diciembre de 2026, y para esta página no se envió ninguna transacción a través de ellas.

| Llamador | A QoreChain Native | A EVM | A SVM |
| -------- | ------------------ | ----- | ----- |
| Contrato EVM | Sí, a través del precompilado `0x0901`, contratos de la lista de permitidos | Mismo lane | Sí, a través de `0x0901`, programas de la lista de permitidos |
| Cuenta EVM | Sí, a través de `0x0901`, contratos de la lista de permitidos | Mismo lane | Sí, a través de `0x0901`, programas de la lista de permitidos, con una ventana EVM **y** una ventana SVM |
| Cuenta nativa (dirección de 20 bytes) | Sí, con `MsgCrossVMCall` | Sí, con `MsgCrossVMCall` | Sí, con `MsgCrossVMCall` |
| Contrato QoreChain Native | Mismo lane | Sí, con `MsgCrossVMCall` | Sí, con `MsgCrossVMCall` (desde v3.3.0) |
| Programa SVM | Solo los programas incluidos en la lista por la gobernanza (desde v3.3.0); **ninguno incluido** | Igual que para QoreChain Native | Mismo lane |

* **La lista de permitidos de la gobernanza se aplica al precompilado.** Limita lo que el lane EVM puede alcanzar a través de `0x0901`. Una cuenta que firma su propio `MsgCrossVMCall` no está limitada por esa lista.
* **Un contrato QoreChain Native puede llamar hacia la SVM desde v3.3.0.** En el lado SVM firma como una dirección derivada para ese contrato, y como nada más.
* **Los programas SVM llaman a los otros dos lanes solo si la gobernanza los incluye** en `svm_outbound_programs`. El 11 de diciembre de 2026 la lista estaba vacía, así que ningún programa SVM podía hacerlo. El puente no tiene una ruta en cola hacia la SVM.
* **Una llamada nativa hacia la SVM** debe ser el mensaje propio de la cuenta: se rechaza cuando otra cuenta lo envía bajo una autorización authz. No puede transportar fondos, y se rechaza mientras el lane SVM o sus mensajes estén desactivados por el disyuntor. Visto en la testnet el 23 de noviembre de 2026: una llamada al programa Memo (transacción `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, altura 10,632,139, código 0).
* **Reentrada.** Desde v3.3.0 en la testnet, un contrato QoreChain Native al que se llegó a través de `0x0901` puede volver a llamar a la EVM; antes de esa versión solo se podía entrar una vez en la EVM en una cadena de llamadas. Una llamada hacia el propio lane del llamante se rechaza.

---

:::note
Los endpoints siguientes apuntan por defecto a un nodo local. En mainnet, usa los endpoints RPC de **`qorechain-vladi`** (RPC de Cosmos **26657**, JSON-RPC de EVM **8545**); la testnet es **`qorechain-diana`**.
:::

---

## Rutas {#paths}

| Ruta | Desde y hacia | Temporización | Mecanismo |
| ---- | ------------- | ------------- | --------- |
| **Precompilado** | De EVM a QoreChain Native o SVM | Misma transacción | Precompilado en `0x0000...0901` (solo testnet) |
| **Mensaje, por defecto** | Cuentas nativas y contratos QoreChain Native, como en la tabla anterior | Misma transacción | `MsgCrossVMCall`; un fallo revierte toda la transacción |
| **Mensaje, en cola** | `MsgCrossVMCall` con `async` activado; no disponible desde el puente EVM hacia la SVM | Siguiente bloque (o posterior) | El mensaje espera en la cola |

---

## Ruta síncrona (EVM a QoreChain Native) {#synchronous-path-evm-to-qorechain-native}

La ruta síncrona usa un **precompilado** de EVM en la dirección `0x0000000000000000000000000000000000000901`. Está diseñada para que los contratos de Solidity llamen a contratos QoreChain Native y reciban una respuesta dentro de la misma transacción.

:::warning No activo en la mainnet; activo en la testnet con una lista de permitidos
El precompilado CrossVM bridge **no está activo** en `qorechain-vladi`: allí una llamada a `0x…0901` tiene éxito y devuelve datos vacíos. En `qorechain-diana` figura en la lista `active_static_precompiles`. El precompilado rechaza un `STATICCALL`, descuenta su llamada anidada del gas del marco que llama y la registra en el journal para que un revert de la EVM también deshaga el otro lado, solo alcanza destinos de la lista permitida y respeta el circuit breaker cross-VM. Solo funciona donde una propuesta de gobernanza lo ha añadido a la lista activa, lo que ocurre únicamente en la testnet. En mainnet, que ejecuta v3.3.0, el precompilado y las llamadas cross-VM siguen desactivados hasta que la gobernanza los abra. El ejemplo siguiente es el formato que decodifica el nodo; en la testnet se puede llamar dentro de la lista permitida (sección siguiente). Consulta [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
:::

### Ejemplo en Solidity

El nodo decodifica la entrada del precompilado como un selector de 4 bytes seguido de los argumentos codificados en ABI de `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (selector `0x3c11078c`). Un contrato que quiere que el destino pueda llamarlo de vuelta durante la misma transacción usa en su lugar `executeCrossVMCallWithCallback(uint8,string,bytes)` (selector `0xe152b7a0`, mismos argumentos y resultado); activar el bit `0x80` en `targetVM` con el selector antiguo (`0x81`, `0x82`) se rechaza. Véase [Llamadas entre VM con callback](/developer-guide/cross-vm-callback). `targetVM` es `1` para un contrato QoreChain Native y `2` para un programa SVM (testnet, véase [De EVM a SVM](#evm-to-svm)); `0` es la EVM, que el puente rechaza como destino. Para un destino QoreChain Native, `targetContract` es la dirección bech32 del contrato como cadena de texto y `payload` es el mensaje de ejecución del contrato como bytes JSON UTF-8. Desde v3.2.5 el precompilado devuelve la respuesta del destino como `abi.encode(bytes)`; decodifícala con `abi.decode(ret, (bytes))`.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CrossVMCaller {
    address constant CROSSVM = 0x0000000000000000000000000000000000000901;
    uint8 constant TARGET_QORECHAIN_NATIVE = 1;

    function callQoreChainNative(string calldata contractAddr, bytes calldata executeMsg)
        external
        returns (bytes memory)
    {
        bytes memory data = abi.encodeWithSignature(
            "executeCrossVMCall(uint8,string,bytes)",
            TARGET_QORECHAIN_NATIVE,
            contractAddr,
            executeMsg
        );
        (bool ok, bytes memory ret) = CROSSVM.call(data);
        require(ok, "cross-VM call failed");
        // While the precompile is not active, the call succeeds with empty data
        // and nothing executes; treat an empty reply as a failure.
        require(ret.length > 0, "cross-VM precompile not active or empty reply");
        return abi.decode(ret, (bytes));
    }
}
```

Este es el formato que decodifica el nodo; es el mismo que construye el codificador de `@qorechain/rdk`, y el contrato anterior coincide con el starter de [Multi-VM](/rollups/multi-vm). Hasta v3.3.0 no se pueden adjuntar fondos a través del precompilado; en la testnet, desde v3.3.0, el QOR enviado con una llamada a un destino QoreChain Native pasa a ser los fondos de la llamada (solo uqor enteros) (la ruta de mensajes `MsgCrossVMCall` admite `--funds`). El ejemplo no puede hacer nada hoy en la mainnet, porque el precompilado no está activo allí. En la testnet funciona dentro de la lista de permitidos que se describe a continuación; el contrato de ejemplo en sí no se desplegó para esta página, la llamada siguiente se hizo directamente con `eth_call`.

Donde el precompilado está activo, ejecuta el contrato QoreChain Native de inmediato y devuelve el resultado. (El helper `encodeCrossVmCalldata` de `@qorechain/rdk`, disponible desde la 0.6.0, construye el calldata; véase [Multi-VM](/rollups/multi-vm).) Coste de gas: **50.000 base + 4 por byte de entrada + coste de ejecución**.

### Lista de permitidos de la testnet {#testnet-allowlist}

En `qorechain-diana` el precompilado solo alcanza destinos de la lista de permitidos del puente, que mantiene la gobernanza de la testnet. `GET /qorechain/crossvm/v1/params` los lista en `bridge_allowed_targets`: los contratos QoreChain Native como `cosmwasm:qor1...` y los programas SVM como `svm:<program>`. La lista cambia con las propuestas de gobernanza, así que léela en vivo. El 11 de diciembre de 2026 contenía ocho contratos QoreChain Native y un programa SVM, el programa System (`svm:11111111111111111111111111111111`).

Dos solicitudes `eth_call` de solo lectura a `0x…0901` con `executeCrossVMCall(1, target, 0x7b7d)`, ejecutadas el 7 de noviembre de 2026, muestran los dos resultados:

* **Destino fuera de la lista de permitidos:** revierte con `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted`.
* **Destino de la lista de permitidos:** la llamada alcanza el contrato (el nodo informa del error propio del contrato por el mensaje `{}` vacío: `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

En la mainnet el precompilado (`0x…0901`) y las llamadas cross-VM siguen **desactivados**, y la lista de permitidos está vacía.

### De EVM a SVM (testnet) {#evm-to-svm}

Desde v3.2.10 un contrato o una cuenta EVM en la testnet puede llamar a un programa SVM de la lista de permitidos a través de `0x0901` con `targetVM` `2`.

* **Cómo llamar.** Un `CALL` simple, sin valor; `STATICCALL` y `DELEGATECALL` se rechazan. La llamada se ejecuta en la misma transacción, y una reversión en la EVM deshace su efecto en el lado SVM.
* **Quién firma en el lado SVM.** Un contrato actúa como su propia dirección SVM canónica y solo puede marcar esa dirección como firmante.
* **Una cuenta sin código** (incluida una con una delegación EIP-7702) necesita tanto una [ventana EVM](/developer-guide/evm-window-reference) que liste `0x0901` como una [ventana SVM](/developer-guide/svm-testnet-v329) que admita el programa y tenga un presupuesto de puente. El presupuesto de puente se fija cuando la propia cuenta abre la ventana SVM (`qorechaind tx pqc open-svm-window` con `--bridge-max-txs` y `--bridge-max-value`); una ventana abierta sin él, o antes de v3.2.10, no tiene ninguno. El presupuesto en nombre de terceros nunca se usa para ello.
* **Fijación de programas.** Una entrada de la lista de permitidos fija el hash de código y el slot de despliegue del programa, salvo que solo la gobernanza pueda actualizar el programa. Los programas que usan la ABI heredada se rechazan.
* **Comisiones.** Una llamada correcta paga la comisión fija de SVM (1,400 uqor por defecto) y un cargo por byte por la respuesta, además del gas de la EVM.
* **Disyuntor.** La llamada se rechaza mientras `MsgCrossVMCall`, `MsgExecuteProgram` o `MsgSolanaTransaction` estén desactivados.

Visto en la testnet: desde un contrato, transacción `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584` (altura 10,657,956); desde una cuenta con ambas ventanas, transacción `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba` (altura 10,657,933).

### Qué cambia v3.2.7 para las llamadas cross-VM {#v327}

Esto se aplica en la testnet desde el 6 de noviembre de 2026 y en la mainnet desde el 12 de noviembre de 2026 (la llamada cross-VM en sí sigue desactivada en la mainnet, así que allí solo importa si se activa):

* Una llamada que falla en la VM de destino ahora falla de forma limpia: es el fallo de esa llamada y la cola continúa con el mensaje siguiente.
* Los destinos mal formados se rechazan al enviar con el código 5 en el codespace `crossvm`.
* Una llamada cross-VM ya no puede tener como destino la dirección de un precompilado de EVM.

---

## Ruta de mensajes (`MsgCrossVMCall`)

Las cuentas nativas y los contratos QoreChain Native hacen llamadas cross-VM con el mensaje `MsgCrossVMCall`. La cadena determina el lane de origen a partir del remitente, por lo que el mensaje solo lleva la VM de destino, el contrato de destino, el payload y fondos opcionales. Por defecto, la llamada se ejecuta de inmediato dentro de la transacción, y toda la transacción se revierte si el destino falla. Con el indicador `async`, el mensaje se pone en cola y lo gestiona la pasada de la cola de fin de bloque del módulo en un bloque posterior (véase el ciclo de vida más abajo). Como se indicó antes, este mensaje está desactivado en mainnet.

### CLI

`tx crossvm call` recibe la VM de destino (`evm`, `cosmwasm` o `svm`) y el contrato de destino como argumentos posicionales, con el payload en hexadecimal. La CLI no pregunta por la VM de origen: la cadena deduce el lane del llamante a partir del estado e ignora el campo declarado (la CLI rellena un valor provisional para que el mensaje supere su propia validación):

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

Otros indicadores: `--funds <coins>` (solo para destinos QoreChain Native) y `--async` para poner la llamada en cola en lugar de ejecutarla ahora. Firma y difunde `tx.json` con `tx pqc cosign` (consulta [Firma poscuántica](/developer-guide/post-quantum-signing)); el mínimo de comisión es de 0.1 uqor por gas. Una llamada hacia el propio lane del llamante se rechaza (desde v3.2.3). Para las direcciones que existen, consulta [Quién puede llamar a qué](#who-can-call-what).

### Payload para un programa SVM {#svm-payload}

Para el destino `svm` el payload no se pasa al programa tal cual. Enumera las cuentas que el programa puede usar y después los datos de la instrucción:

| Parte | Tamaño |
| --- | --- |
| Número de cuentas | 8 bytes, big-endian |
| Para cada cuenta: dirección, luego indicadores (`1` firmante, `2` escribible) | 32 + 1 bytes |
| Longitud de los datos | 8 bytes, big-endian |
| Datos de la instrucción | tantos bytes como indique la longitud |

Sin cuentas y con los datos `hello` resulta `0000000000000000` + `0000000000000005` + `68656c6c6f`:

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

Un payload que no sigue este formato, por ejemplo con una longitud de datos errónea o bytes sobrantes, se rechaza con el código 15 (`invalid instruction data`).

:::caution Desactivado en mainnet
`MsgCrossVMCall` está desactivado en mainnet por el disyuntor, por lo que el comando hoy no puede tener éxito allí. (Los binarios publicados antes de v3.2.3 además construían un mensaje que no superaba su propia validación porque la VM de origen estaba vacía; los binarios posteriores lo corrigen.) En la testnet el mensaje está habilitado y el lane de SVM está abierto, dentro de las reglas de [Quién puede llamar a qué](#who-can-call-what).
:::

---

## Ciclo de vida del mensaje {#message-lifecycle}

Cada mensaje entre VM en cola transita por un conjunto definido de estados:

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| Estado        | Descripción                                               |
| ------------- | --------------------------------------------------------- |
| **Submitted** | Mensaje aceptado en la cola                               |
| **Pending**   | A la espera de ejecución en la siguiente pasada del EndBlocker |
| **Executed**  | Contrato de destino llamado con éxito; respuesta registrada |
| **Failed**    | La ejecución del contrato de destino revirtió; error registrado |
| **Timed Out** | El mensaje superó `queue_timeout_blocks` sin ejecutarse   |

Desde v3.2.3, una llamada en cola que falla se revierte por completo: solo permanece su registro `Failed`, y los fondos adjuntos a una llamada QoreChain Native fallida ya no se mueven al contrato. Mientras el módulo esté desactivado, o `MsgCrossVMCall` esté desactivado por el disyuntor, la cola **no se ejecuta**: los mensajes en cola permanecen pendientes y caducan al llegar a su tiempo límite, a menos que se levante antes el interruptor.

### Llamadas asíncronas a CosmWasm (v3.2.8) {#async-calls}

Desde la versión v3.2.8 (en ambas redes; en la mainnet `MsgCrossVMCall` está en pausa por ahora) una llamada asíncrona a CosmWasm se paga por adelantado y se encola con límites:

| Campo de `MsgCrossVMCall` | Significado |
| ---------------------- | ------- |
| `async_gas_limit` (8)  | Unidades de gas de contrato que reservas para la llamada en cola (500,000 por defecto) |
| `async_max_factor` (9) | El factor de congestión más alto que aceptas para ella (4x por defecto); la llamada se rechaza si el factor en vigor es mayor |

- **Depósito en garantía.** El remitente paga por adelantado unidades de gas x factor x precio del gas en una cuenta de escrow. Con los valores por defecto son 500,000 x 4 x 0.1 uqor, unos 0.2 QOR. Lo que la llamada no usa se reembolsa cuando se ejecuta.
- **Tarifa de espacio en la cola.** Encolar una llamada también paga una pequeña tarifa de espacio.
- **Como máximo 100 llamadas pendientes por remitente.** Una llamada adicional se rechaza hasta que una termine o caduque.
- **Las llamadas fallidas se cobran.** Una llamada que falla paga igualmente el trabajo realizado.
- **Llamadas pesadas:** aumenta `async_gas_limit` y `async_max_factor` para contratos que cargan código grande; un contrato del tamaño de cw721 no cabe en los valores por defecto en su primera llamada en un bloque.
- **Desde código.** El SDK 0.14.0 admite ambos campos en cada lenguaje (TypeScript: `asyncGasLimit` y `asyncMaxFactor`, con `validateCrossVmAsyncGas` para comprobarlos; `asyncMaxFactor` está en millonésimas, así que 1,000,000 es 1x). También devuelve todas las páginas de la consulta paginada de pendientes. Esto no se ha ejecutado en la testnet.

---

## Parámetros

| Parámetro              | Valor        | Descripción                                    |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | Interruptor a nivel de módulo (el propio mensaje de llamada está desactivado por separado en mainnet) |
| `max_message_size`     | 65.536 bytes | Tamaño máximo de payload por mensaje           |
| `max_queue_size`       | 1.000        | Máximo de mensajes pendientes en la cola       |
| `queue_timeout_blocks` | 100          | Bloques antes de que un mensaje no procesado caduque |

---

## Eventos

El módulo `x/crossvm` emite los siguientes eventos:

| Evento             | Atributos                                                          | Descripción                           |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | Nuevo mensaje entre VM enviado        |
| `crossvm_response` | `message_id`, `status`, y `error` en una llamada fallida          | Mensaje ejecutado (éxito o fallo)     |
| `crossvm_timeout`  | `message_id`                                                        | Mensaje caducado sin ejecución        |

Suscríbete a los eventos vía WebSocket:

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## Consultar mensajes

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# List pending messages (from v3.2.8 one page of at most 100; follow the next key for more)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **Solo en la testnet en los endpoints públicos:** el 29 de noviembre de 2026 el endpoint EVM público de la testnet servía el espacio de nombres `qor_` y el endpoint EVM público de la mainnet devolvía `-32601` (método no encontrado). Consulta [el espacio de nombres `qor_`](/api-reference/json-rpc-qor_-namespace).

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getCrossVMMessage",
    "params": ["<message-id>"],
    "id": 1
  }'
```

### Formato de respuesta

```json
{
  "message_id": "crossvm-00000042",
  "source_vm": "cosmwasm",
  "target_vm": "evm",
  "target_contract": "0x1234...abcd",
  "sender": "qor1sender...",
  "payload": "...",
  "status": "executed",
  "result": "0x...",
  "created_height": 12345,
  "executed_height": 12346
}
```

---

## Consideraciones de diseño

**Atomicidad:** Una llamada síncrona es atómica: si cualquiera de los lados falla, toda la transacción revierte. Una llamada a través del precompilado se registra en el diario junto con el marco EVM, de modo que una reversión en el contrato que llama también deshace el lado de QoreChain Native o SVM; el precompilado está activo solo en la testnet. Las llamadas asíncronas **no son atómicas** entre bloques; diseña tus contratos para manejar con elegancia los estados `Failed` y `Timed Out`.

**Ordenación:** Los mensajes en la cola se procesan en orden FIFO dentro de cada pasada del EndBlocker. No hay ordenación garantizada entre distintas VM de origen.

**Codificación del payload:** El formato del payload depende de la VM de destino:

* **Destinos EVM:** llamadas de función codificadas en ABI
* **Destinos QoreChain Native:** mensajes execute codificados en JSON
* **Destinos SVM:** una instrucción con sus cuentas, empaquetada así: el número de cuentas (8 bytes, big-endian), después, para cada cuenta, su dirección de 32 bytes y un byte de indicadores (1 firmante, 2 escribible), después la longitud de los datos de la instrucción (8 bytes, big-endian) y los datos. Solo la dirección SVM propia del llamante puede marcarse como firmante, y los bytes sobrantes se rechazan.

---

## Próximos pasos

* [Precompilados de EVM](/developer-guide/evm-precompiles) — Estado del precompilado síncrono CrossVM y de los demás precompilados previstos
* [Desarrollo en EVM](/developer-guide/evm-development) — Desarrollo en Solidity sobre QoreChain
* [Desarrollo en QoreChain Native](/developer-guide/cosmwasm-development) — Desarrollo de contratos en Rust/Wasm
* [Desarrollo en SVM](/developer-guide/svm-development) — Despliegue de programas BPF
