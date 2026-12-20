---
slug: /developer-guide/linked-key-signing
title: "Claves vinculadas: autorización legible y EIP-712"
sidebar_label: Firma con claves vinculadas
---

# Claves vinculadas: autorización legible y EIP-712

Una **clave vinculada** es una clave de wallet (por ejemplo MetaMask o Phantom) que el propietario de una cuenta de QoreChain ha vinculado a esa cuenta, de modo que la clave pueda gastar desde ella dentro de un conjunto de permisos, una caducidad y una regla de gasto. Consulta [Abstracción de cuentas](/developer-guide/account-abstraction) para el módulo en sí.

Desde la **v3.3.0**, una clave vinculada de tipo MetaMask (una dirección Ethereum de 20 bytes) ya no firma un resumen opaco de 32 bytes. Firma un **texto legible** que dice qué se está autorizando, o los mismos campos como **datos tipados EIP-712**. Un resumen simple se rechaza con el codespace `abstractaccount`, código `11`.

:::danger Las cuentas abstractas están desactivadas en mainnet
Comprobado el 20 de diciembre de 2026: `GET https://api.qore.host/qorechain/abstractaccount/v1/config` devuelve `enabled: false` en la mainnet `qorechain-vladi`, y la actualización v3.3.0 no cambia eso. Solo una decisión de gobernanza puede activar el módulo. En la testnet `qorechain-diana` la misma ruta devuelve `enabled: true`, y la testnet lleva semanas ejecutando la v3.3.0. Todo lo que sigue puede probarse hoy en la testnet; en mainnet se aplica solo cuando la gobernanza active el módulo.
:::

## Por qué cambió

Una wallet de navegador muestra un resumen de 32 bytes como una cadena hexadecimal. Un sitio malicioso podría pedir al usuario que firme uno y luego gastar desde la cuenta vinculada hasta el límite de la regla de gasto de la clave. Firmar texto legible pone delante del usuario la acción, el destinatario, el importe y el nonce.

## Qué está activo y dónde

| Elemento | Testnet `qorechain-diana` (v3.3.0) | Mainnet `qorechain-vladi` |
| --- | --- | --- |
| Cuentas abstractas | activadas (`enabled: true`) | desactivadas (`enabled: false`), solo por gobernanza |
| Función de protocolo `aa-eth-sign-typed` (las claves con dirección Ethereum de 20 bytes firman texto legible o EIP-712) | habilitada | activada por la actualización v3.3.0 (aún no figura antes de la actualización) |
| Función de protocolo `aa-ed25519-sign-readable` (Phantom, ed25519) | listada, **preparada, no habilitada** | no activa |
| Clave secp256k1 de 33 bytes | firma el resumen | firma el resumen |

Lee los interruptores tú mismo:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

El 20 de diciembre de 2026 la testnet respondió `aa-eth-sign-typed`: `enabled: true, staged: false`, y `aa-ed25519-sign-readable`: `enabled: false, staged: true`. La lista de mainnet aún no contenía `aa-eth-sign-typed`, que es el estado previo a la actualización.

## ¿Qué forma firma cada clave?

| Clave vinculada | Forma |
| --- | --- |
| Dirección Ethereum de 20 bytes (MetaMask) | texto legible con `personal_sign`, o datos tipados EIP-712 con `eth_signTypedData_v4`; nunca el resumen simple |
| ed25519 (Phantom) | el resumen simple hoy. El texto legible para ed25519 (`signMessage` sobre el texto UTF-8) está integrado en la v3.3.0 pero su interruptor está preparado, así que no está activo. |
| secp256k1 de 33 bytes | el resumen simple |

El mensaje de vinculación de clave ("QoreChain authenticator link v1", consulta [Abstracción de cuentas](/developer-guide/account-abstraction#link-text)) ya era legible y no cambia.

## Pregunta a la red qué forma quiere

Una wallet o dApp no debe adivinar. `resolveAuthorizationForm` en `@qorechain/sdk` (0.16.1) lee las funciones de protocolo y responde `"readable"` o `"digest"` para una clave. Lanza `ProtocolFeaturesUnavailableError` si no se puede consultar a la red.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

Resultado de estas tres llamadas en la testnet, 20 de diciembre de 2026: `readable`, `digest`, `digest`. Los constructores de wallet (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) aceptan una opción `rest` y preguntan por ti, o un `authorizationForm: "readable" | "digest"` explícito.

## El texto legible

Las líneas se unen con un único `\n`, sin salto de línea final, en UTF-8:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

El resumen es el mismo que la cadena siempre ha verificado (vincula la cadena, la cuenta, la clave, los datos completos de la llamada y el nonce). Las líneas de detalle son lo que muestra la wallet. La cadena reconstruye el texto a partir del mensaje y comprueba la firma sobre él, así que cada valor debe coincidir exactamente con el mensaje.

| Vía (mensaje) | `action` | Líneas de detalle |
| --- | --- | --- |
| Nativa (`MsgExecuteCosmos`) | `send` | `to`, `amount` (cadena canónica de monedas), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, o `evm deploy` cuando `to` está vacío | `to` (la dirección 0x, o `none (contract creation)`), `value` como `<QOR> QOR (<wei> wei)`, `data` (`none`, o `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

La clave de MetaMask lo firma con `personal_sign` (EIP-191 sobre el texto), firma de 65 bytes.

### Forma EIP-712

Los mismos campos como datos tipados para `eth_signTypedData_v4`:

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "name", "type": "string" },
      { "name": "version", "type": "string" }
    ],
    "QoreChainAuthorization": [
      { "name": "action", "type": "string" },
      { "name": "chain", "type": "string" },
      { "name": "account", "type": "string" },
      { "name": "details", "type": "string" },
      { "name": "digest", "type": "bytes32" }
    ]
  },
  "primaryType": "QoreChainAuthorization",
  "domain": { "name": "QoreChain", "version": "1" },
  "message": {
    "action": "send",
    "chain": "qorechain-diana",
    "account": "qor1...",
    "details": "to: qor1...\namount: 1500000uqor\nnonce: 4",
    "digest": "0x..."
  }
}
```

`details` son las líneas de detalle unidas con `\n`. El dominio no tiene `chainId`, así que MetaMask lo firma en cualquier red a la que esté conectada; el id de la cadena es un campo del mensaje.

## Ejemplo práctico: construir el texto de un envío

Este script construye el texto de un envío con `MsgExecuteCosmos`. No necesita firmar ni fondos. Usa `authorizationText` y los ayudantes de vista de `@qorechain/sdk` 0.16.1.

```ts
import { authorizationText, cosmosAuthorizationView, cosmosAuthSignBytes } from "@qorechain/sdk";

const chainId = "qorechain-diana";
const account = "qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"; // the account the key is linked to
const pubkey = new Uint8Array(20).fill(0xab);                   // the linked 20-byte address
const to = "qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q";

const digest = cosmosAuthSignBytes({ chainId, account, pubkey, to, amount: "1500000uqor", nonce: 4 });
const view = cosmosAuthorizationView({ to, amount: "1500000uqor", nonce: 4 });
console.log(authorizationText({ view, chainId, account, digest }));
```

Salida real (ejecutada el 20 de diciembre de 2026), que es exactamente lo que MetaMask muestra al usuario:

```text
QoreChain authorization v1
action: send
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q
amount: 1500000uqor
nonce: 4
digest: 0x175676412947958b4b4a1cdd8a31e7285a0f115a31021053e36673b627b5f68d
```

Para un envío EVM de 1.5 QOR (`evmAuthorizationView` con `evmAuthSignBytesV2`, límite de gas 100000, nonce 0, sin datos de llamada) el texto es:

```text
QoreChain authorization v1
action: evm call
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: 0x00000000000000000000000000000000000000c1
value: 1.5 QOR (1500000000000000000 wei)
data: none
gas limit: 100000
nonce: 0
digest: 0x07ad48e0435ed93d50de5598df10adcdf5490a3ec25d577599587edfd1f019f7
```

## Firmar y enviar

1. Lee la secuencia de la clave: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. Pregunta a la red por la forma (`resolveAuthorizationForm`).
3. Construye el resumen y luego el texto (o los datos tipados) con los mismos valores, y muéstralo.
4. Firma con la wallet y pon la firma en el mensaje. Con el SDK, `buildMetaMaskExecuteCosmos` y `buildMetaMaskExecuteEvm` hacen los pasos 2 a 4 con `personal_sign`; para EIP-712, firma tú mismo los datos tipados y pasa la firma a `executeCosmosMsg` o `executeEvmMsg`.
5. Un relayer envuelve el mensaje en su propia transacción firmada de forma híbrida y la difunde. Consulta [Abstracción de cuentas](/developer-guide/account-abstraction#execute-messages).

Soporte de clientes, según lo informado por la versión del SDK (no se ejecutó para esta página salvo los ayudantes de TypeScript anteriores): `@qorechain/sdk` 0.16.1 y `@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) firman la forma legible; los demás SDK tienen constructores de texto y una comprobación de legibilidad (Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable`; Go `authenticator.AuthorizationIsReadable`; Rust `authorization::authorization_is_readable`; Java `Authorization.isReadable`).

## Nonce por clave

El `nonce` es la **secuencia del autenticador de la clave vinculada** para la cuenta, mantenida por el módulo. **No** es el nonce EVM de la cuenta (`eth_getTransactionCount`) ni la secuencia de cuenta de Cosmos. Empieza en 0 y avanza con cada autorización aceptada, incluida una que falla después de que la firma fuera aceptada. Léelo de `auth_nonce` antes de cada firma.

## Errores

Codespace `abstractaccount`:

| Código | Significado | Qué hacer |
| --- | --- | --- |
| `5` | Límite de gasto superado | Espera al siguiente día UTC, o sube la regla |
| `6` | Autenticador caducado | Vincula la clave de nuevo |
| `8` | Regla de gasto no válida | Corrige la regla |
| `9` | Módulo desactivado (mainnet) | Las claves vinculadas no están disponibles en esta red |
| `10` | Permiso denegado | La clave carece del permiso, o el mensaje es un mensaje de gestión de claves |
| `11` | Desajuste del vínculo de repetición | Nonce obsoleto, **o** una firma sobre el resumen simple cuando se exige la forma legible. Vuelve a leer el nonce, consulta `resolveAuthorizationForm` y firma de nuevo |
| `21` | El cortacircuitos detuvo el mensaje | Espera hasta que se levante |

Un fallo posterior a la aceptación de la firma se devuelve como código 0 con `success=false` y el evento `abstractaccount_execution_failed`. Consulta [Abstracción de cuentas](/developer-guide/account-abstraction#link-execution-result).

## Qué se probó

Ejecutado en la testnet (`qorechain-diana`, v3.3.0) el 20 de diciembre de 2026 con `@qorechain/sdk` 0.16.1 y una wallet `ethers` desechable como clave de tipo MetaMask. El propietario de la cuenta actuó también como relayer. La clave vinculada tenía los permisos `send` y `evm`, una caducidad de 3 horas y una regla de gasto (1,000,000 uqor por transacción, 5,000,000 uqor diarios, solo `uqor`). Cada clave se vinculó con `linkAuthenticatorMsgs`.

| Paso | Resultado |
| --- | --- |
| Configuración del módulo, lista de funciones de protocolo, `resolveAuthorizationForm`, constructor de texto | como se muestra arriba |
| Vincular la clave (regla y autenticador en una transacción firmada por el propietario) | código 0, altura 12,210,309, hash `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`, firma sobre el **resumen simple** (nonce 0) | rechazado durante la simulación, antes de cualquier bloque: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. El error lleva el texto registrado para `abstractaccount` código 11. El nonce de la clave se mantuvo en 0. |
| `MsgExecuteCosmos`, texto legible con `personal_sign` (nonce 0, 1000 uqor) | código 0, `success: true`, altura 12,210,312, hash `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`, datos tipados EIP-712 (nonce 1, 1000 uqor) | código 0, `success: true`, altura 12,210,314, hash `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`, texto legible (nonce 2, 0.000001 QOR, límite de gas 100000) | código 0, `success: true`, 21,000 de gas EVM, altura 12,210,317, hash `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

El nonce de la clave leyó 0, 1, 2 y luego 3 tras las tres ejecuciones aceptadas, y no se movió con el resumen simple rechazado. Eso confirma que es la secuencia por clave y no el nonce EVM.

**No probado:** la vía EVM con EIP-712 (solo se ejecutó la vía Cosmos con datos tipados), una cuenta relayer separada (propietario y relayer eran la misma cuenta), revocar la clave (caduca a las 3 horas) y la forma legible de ed25519, que no está activa. Los ayudantes de Python, Go, Rust y Java no se ejecutaron.
