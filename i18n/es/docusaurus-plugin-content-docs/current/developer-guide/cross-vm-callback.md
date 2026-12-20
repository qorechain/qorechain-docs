---
slug: /developer-guide/cross-vm-callback
title: Llamadas cross-VM con callback
sidebar_label: Llamadas cross-VM con callback
---

# Llamadas cross-VM con callback

Un contrato Solidity llama a un contrato de QoreChain Native o a un programa SVM a través del precompilado del puente CrossVM en `0x0000000000000000000000000000000000000901`. Desde la v3.3.0 el precompilado tiene un segundo punto de entrada, `executeCrossVMCallWithCallback`, para los contratos que quieren que el otro lado pueda volver a llamarlos durante la misma transacción. Esta página muestra cuándo usarlo, cómo construir el payload, y un contrato y un script que se ejecutaron en la testnet.

## Dónde está activo {#where-live}

| Red | Estado |
| --- | --- |
| Testnet `qorechain-diana` (v3.3.0) | Activo ahora. El precompilado `0x0901` está activo y responde. Comprobado el 21 de diciembre de 2026 con una transacción real (más abajo). |
| Mainnet `qorechain-vladi` | La función se incluye en la v3.3.0 (aplicada en la altura 4,881,500). Las llamadas cross-VM desde la EVM siguen cerradas en mainnet hasta que votaciones de gobernanza separadas lo decidan: el precompilado `0x0901` no está activo y la lista de permitidos del puente está vacía en la actualización. Integrado en la v3.3.0, se abre en mainnet paso a paso mediante gobernanza. |

## Las dos funciones {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

Ambas toman los mismos argumentos y devuelven el mismo resultado. `targetVM` es `1` para un contrato de QoreChain Native y `2` para un programa SVM. Los selectores son los primeros cuatro bytes del hash Keccak-256 de cada firma; ambos se recalcularon para esta página.

La diferencia es una regla:

* **`executeCrossVMCall`**: el contrato que llama queda suspendido mientras la llamada se ejecuta. Nada alcanzado a través del puente puede volver a entrar en él.
* **`executeCrossVMCallWithCallback`**: el contrato que llama indica, al elegir este selector, que puede ser reentrado. Un contrato de QoreChain Native o un programa SVM alcanzado por la llamada puede entonces volver a llamarlo, como una ejecución EVM anidada dentro de la misma transacción. Usos típicos son un callback de swap o un callback de préstamo flash.

### Por qué los contratos deben elegirlo explícitamente {#why}

La elección la hace el propio código del contrato, nunca quien lo llama. Un contrato que reenvía a `executeCrossVMCall` el `targetVM` o el método elegido por quien lo llama nunca se vuelve reentrable, sea lo que sea lo que pase quien llama.

La antigua forma de pedir un callback, activar el bit `0x80` en `targetVM` (es decir `0x81` o `0x82`) en `executeCrossVMCall`, se rechaza: la testnet responde `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` (llamada de solo lectura el 21 de diciembre de 2026). Usa el nuevo selector.

### Reglas que siguen aplicándose a un callback {#rules}

Un callback es una ejecución EVM anidada con todas las reglas de reentrada:

* se aplican la lista de permitidos del puente y el cortacircuitos;
* la ventana EVM de la cuenta que llama debe admitir las transacciones;
* la profundidad de anidamiento está limitada a 4, con un marco cross-VM por contrato;
* una ejecución anidada no puede autodestruirse;
* el callback ve el almacenamiento que el llamante escribió antes de la llamada al puente, así que un bloqueo de reentrada establecido antes de la llamada se mantiene, y el llamante ve lo que escribió el callback cuando la llamada vuelve, como después de cualquier llamada reentrante en Ethereum;
* los logs de la ejecución anidada aparecen en el recibo de la transacción.

Escribe el contrato como lo harías para cualquier llamada externa en Ethereum: actualiza primero tu estado, mantén un bloqueo y no supongas que el mundo no ha cambiado tras la llamada.

## Payload según el destino {#payload}

### Destino QoreChain Native {#payload-native}

`targetContract` es la dirección bech32 del contrato (`qor1...`) como cadena. `payload` es el mensaje de ejecución JSON del contrato como bytes UTF-8. Los fondos adjuntos a la llamada se tratan en [el valor adjunto](#value).

### Destino SVM {#payload-svm}

`targetContract` es el programa tal como lo lista la lista de permitidos (por ejemplo el programa System `11111111111111111111111111111111`). `payload` es una instrucción con sus cuentas, empaquetada así:

1. el número de cuentas, 8 bytes big-endian;
2. para cada cuenta, su dirección de 32 bytes seguida de un byte de indicadores (`1` firmante, `2` escribible, `3` ambos);
3. la longitud de los datos de la instrucción, 8 bytes big-endian;
4. los datos de la instrucción.

Solo la propia dirección SVM del contrato que llama puede marcarse como firmante. Se rechaza un payload con bytes después de los datos. En la testnet (21 de diciembre de 2026), dos payloads mal formados enviados al programa System (`0x00`, y un recuento de cero seguido de una longitud errónea) fueron rechazados con `svm error 15: invalid instruction data`. Para esta página no se ejecutó una llamada SVM exitosa con este selector; consulta [EVM a SVM](/developer-guide/cross-vm-interoperability#evm-to-svm) para las ventanas que necesita una cuenta sin código y una transacción que tuvo éxito con el selector anterior.

## Quién puede ser llamado {#allowlist}

No todo contrato puede llamar a todo contrato. El precompilado solo alcanza destinos que la gobernanza ha puesto en la lista de permitidos del puente. Léela en vivo:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

El 21 de diciembre de 2026 la lista de la testnet contenía ocho contratos de QoreChain Native (`cosmwasm:qor1...`) y el programa System (`svm:11111111111111111111111111111111`). Un destino que no está en la lista se rechaza. En mainnet la lista está vacía en la actualización.

## El valor adjunto {#value}

Una llamada simple no lleva fondos. En la testnet desde la v3.3.0, el QOR enviado con una llamada a un destino de QoreChain Native se convierte en los fondos de la llamada, solo en `uqor` enteros (la vía del mensaje `MsgCrossVMCall` acepta `--funds`; consulta [Interoperabilidad Cross-VM](/developer-guide/cross-vm-interoperability)). El ejemplo siguiente no envía ninguno, y para esta página no se ejecutó ninguna llamada con valor.

## El resultado {#result}

El precompilado devuelve la respuesta del destino como `abi.encode(bytes)`, así que la interfaz Solidity declara `returns (bytes memory)` y el compilador la decodifica. Para un destino de QoreChain Native los bytes son el campo `data` de la respuesta del contrato. El destino usado más abajo responde con un registro JSON, que el contrato almacenó y el script decodificó:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender` es el contrato que llama, mostrado como su dirección `qor1...`. Una llamada rechazada o fallida revierte con un motivo `Error(string)`, y una reversión en cualquier punto de la transacción EVM deshace lo que hizo el otro lado.

## Llamadas síncronas y en cola {#queued}

La vía del precompilado es síncrona y atómica: todo ocurre en tu transacción. Una llamada hecha con el mensaje `MsgCrossVMCall` y la bandera `async` toma una vía distinta: se pone en cola y se ejecuta en un bloque posterior, así que no es atómica y no puede volver a llamarte en la misma transacción. Sus límites: un payload de mensaje de como máximo 65,536 bytes (`max_message_size`) y un tiempo de espera de 100 bloques (`queue_timeout_blocks`), tras el cual un mensaje sin procesar se marca como agotado. Lee ambos de `GET /qorechain/crossvm/v1/params`. Consulta [Ciclo de vida del mensaje](/developer-guide/cross-vm-interoperability#message-lifecycle).

## Contrato de ejemplo {#contract}

Este contrato registra una nota en un contrato de QoreChain Native. Establece un bloqueo y actualiza su estado antes de la llamada. Compiló con Solidity 0.8.24 (Foundry `forge build`, 21 de diciembre de 2026) y se desplegó y llamó en la testnet.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

El destino es el contrato `qday-receipts` de la testnet, cuyo mensaje de ejecución es `{"record":{"note":"..."}}` (de 1 a 140 caracteres). No vuelve a llamar a la EVM, así que esta ejecución muestra la llamada y el resultado, no un callback en sí. Un callback necesita un destino que llame a la EVM; ninguno de los contratos de la lista de permitidos lo hace, y subir código es solo por gobernanza en la testnet, así que un viaje de ida y vuelta completo con callback **no se probó** para esta página.

## Ejecútalo en la testnet {#run}

La vía EVM admite una transacción solo de una cuenta que tenga una clave post-cuántica registrada y una ventana EVM abierta. Sigue primero [Registrar y demostrar tu clave post-cuántica](/developer-guide/key-registration) y [la ventana EVM](/developer-guide/evm-development#evm-window). Para esta prueba la ventana se abrió con `qorechaind tx pqc open-evm-window 7200 30 100qor`. Usa una clave desechable con unos pocos QOR; el QOR de la testnet no tiene valor. ID de cadena EVM `9800`, RPC `https://evm-testnet.qore.host`.

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

Con ethers.js, los calldata de la propia llamada al puente se construyen a partir de la firma:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### Qué ocurrió en la testnet (21 de diciembre de 2026) {#evidence}

| Paso | Resultado |
| --- | --- |
| Despliegue | Contrato `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, transacción `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, altura 12,210,446, gas usado 698,768 |
| `record` | Transacción `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, altura 12,210,466, estado correcto. `calls()` leyó 1 y `lastResult()` contenía el registro JSON mostrado arriba |
| `eth_estimateGas` para `record` | 1,012,798 de gas |
| Selector antiguo con `targetVM` 129 | Rechazado con `unsupported target VM type 129` |

## Fijar el límite de gas {#gas}

Una llamada cross-VM ejecuta una segunda VM dentro de tu transacción, así que mídela:

1. Llama a `eth_estimateGas` (`cast estimate`) con los mismos argumentos.
2. Fija el límite de gas en la estimación más un margen. Arriba, una estimación de 1,012,798 se envió con 1,250,000, un 23% más aproximadamente.
3. Mantente en el tope de gas de transacción o por debajo, **16,777,216** desde la v3.3.0 (consulta [Límites de gas](/developer-guide/evm-development#gas-limits)).
4. Recuerda la regla de la comisión: la comisión se cobra sobre el mayor entre el gas usado y la mitad del límite de gas que fijes. La transacción `record` anterior, con un límite de 1,250,000, informó un gas usado de 625,000, que es exactamente la mitad del límite. Un límite mucho más alto de lo necesario te cuesta esa mitad.

## Límites {#limits}

* Mainnet: el precompilado no está activo en la actualización; la lista de permitidos está vacía. Nada de esta página funciona en mainnet hasta que la gobernanza lo abra.
* Un destino debe estar en la lista de permitidos; la gobernanza decide cuáles.
* Para esta página no se ejecutaron un viaje de ida y vuelta completo con callback, una llamada con valor adjunto ni una llamada SVM exitosa con el selector de callback.
* `eth_estimateGas` es una simulación. Una llamada que depende del estado del siguiente bloque puede usar más gas al ejecutarse.
