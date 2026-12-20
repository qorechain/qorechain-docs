---
slug: /developer-guide/qcb-bridge
title: "QCB: el puente de QoreChain con clientes ligeros propios"
sidebar_label: Puente QCB
---

# QCB: el puente de QoreChain con clientes ligeros propios {#qcb}

QCB (QoreChain Bridge) mueve activos entre QoreChain y Ethereum, Base, BNB Chain y Solana. Los activos para los que está diseñado son ETH, USDC, USDT, WBTC, BNB y SOL. En cada una de esas cadenas una bóveda custodia las monedas depositadas, y QoreChain emite un token puenteado equivalente.

:::caution Estado
**QCB está integrado en la v3.3.0 y se abrirá en mainnet paso a paso mediante gobernanza.** En mainnet queda cerrado en la actualización: ninguna ruta está abierta y ningún activo está listado hasta que votaciones de gobernanza separadas lo decidan. **Ya está activo en la testnet** como software, pero también en la testnet todas las rutas siguen en `pending` con los depósitos cerrados (consulta [Estado de la testnet](#testnet-state)). No envíes monedas a ninguna dirección porque alguien te diga que es una bóveda de QCB. Consulta la página de gobernanza y la página oficial del puente, nunca un enlace recibido en un chat.
:::

## Qué hace diferente a QCB {#innovations}

- **QoreChain verifica la otra cadena por sí misma.** Para la ruta de Ethereum, QoreChain ejecuta su propio cliente ligero de Ethereum. No depende de un tercero que diga que un depósito ocurrió.
- **Un comité post-cuántico es obligatorio.** Todo depósito debe ser atestado además por un comité de validadores del puente que firman con ML-DSA-87. El número mínimo de firmantes post-cuánticos es un ajuste de la cadena y crece con el tamaño del comité.
- **Dos tipos de prueba deben coincidir.** Un depósito se acredita solo cuando existen tanto la atestación del comité como la prueba independiente de la ruta. Si falta cualquiera de las dos, el depósito espera. Nunca se deja pasar.
- **Las redes externas son solo un factor adicional.** Un servicio como Wormhole puede añadirse a una ruta como comprobación adicional. Nunca puede sustituir al comité ni a la prueba propia de la ruta.
- **Los cambios de confianza son lentos a propósito.** Consulta [Seguridad](#safety).

## Los clientes ligeros {#light-clients}

| Ruta | Cómo verifica QoreChain un depósito |
| --- | --- |
| Ethereum | Un cliente ligero de comité de sincronización con firmas BLS12-381. El recibo del depósito se demuestra con pruebas SSZ y de Merkle contra una cabecera de Ethereum finalizada y almacenada. |
| Base | Anclada a Ethereum mediante el OP stack: el depósito se demuestra contra la liquidación de Base en Ethereum, leída a través del cliente ligero de Ethereum. Por eso los depósitos de Base son más lentos que los demás. |
| BNB Chain | Un cliente ligero para la finalidad rápida de BNB Chain. |
| Solana | El programa de bóveda propio de QoreChain en Solana, sujeto a las mismas reglas de atestación post-cuántica. |

Cómo funciona el cliente ligero de Ethereum:

1. QoreChain almacena cabeceras finalizadas de Ethereum. Cada una se acepta solo cuando lleva suficientes firmas del comité de sincronización de Ethereum.
2. Cualquiera puede enviar una actualización de cabecera (`MsgUpdateEthLightClient`). La cadena comprueba las firmas, así que no se confía en quien la envía, y se rechaza una actualización que no hace avanzar la cadena.
3. Un depósito se demuestra contra una cabecera almacenada: el evento de depósito de la bóveda debe estar dentro de un bloque finalizado, y el importe, el token, el destinatario y el nonce deben coincidir con lo que atestó el comité.
4. Si Ethereum programa una bifurcación que el cliente ligero no conoce, deja de aceptar actualizaciones pasada esa bifurcación hasta que una versión de QoreChain la conozca. Espera en lugar de adivinar.

Para Base, BNB Chain y Solana esta página solo describe el diseño a grandes rasgos. Lee los datos de ruta en vivo de la testnet (más abajo) para ver qué está configurado.

## Seguridad {#safety}

- **Límites por ruta.** Cada activo tiene límites por transferencia, por día y de total acuñado. En mainnet el administrador del puente solo puede bajarlos; subirlos por encima del techo de gobernanza requiere una votación.
- **Bóvedas con bloqueo temporal.** Las liberaciones desde una bóveda pasan por un retraso durante el cual los guardianes pueden cancelarlas.
- **Gobernanza retrasada para los cambios de confianza.** Los cambios en rutas, activos y comités se ponen en cola tras un bloqueo temporal (`172800` segundos en la testnet, leído el 20 de diciembre de 2026) y pueden inspeccionarse mientras esperan (`qcb-pending-changes`). Los cambios del administrador del puente que solo endurecen un ajuste son la excepción.
- **Cortacircuitos y guardianes.** Un guardián puede detener una ruta de inmediato. Solo la gobernanza puede reabrirla.
- **Primero la entrada.** Los depósitos (puentear hacia QoreChain) se abren primero. **Las transferencias de salida y wQOR (QOR en otras cadenas) están desactivadas en mainnet y se abren solo mediante una votación de gobernanza tras una auditoría externa.** El puente solo ha tenido revisiones internas. No ha tenido una auditoría externa.

## Cómo funcionará un depósito {#deposit-flow}

Este es el flujo una vez que una ruta esté abierta. Hoy no está abierta en mainnet, y en la testnet ninguna ruta está abierta (ver más abajo), así que ninguno de estos pasos se ejecutó de principio a fin.

1. En una wallet de la cadena de origen, llama al depósito de la bóveda de la ruta con el token, el importe y un destinatario `qor1...`. La página oficial del puente o la wallet construye esta llamada por ti.
2. Espera la finalidad en la cadena de origen. Ethereum tarda unos 13 a 15 minutos. Base tarda más, porque espera la prueba de liquidación de Base.
3. El comité atesta el depósito, llega la prueba propia de la ruta y pasa una breve ventana de desafío.
4. El destinatario recibe un token puenteado con el denom `qcb/<route>/<SYMBOL>`. En el denom, la ruta y el símbolo son marcadores de posición, por ejemplo la ruta `ethereum` y el símbolo `USDC`.

Un depósito pasa de pendiente a atestado y a acuñado. Si el destinatario no puede recibir fondos (una cuenta de módulo), el depósito se marca como `undeliverable` y la gobernanza puede redirigirlo. Si QoreChain se detiene por una actualización, un depósito no se pierde: es final en la cadena de origen y se acuña tras la pausa.

Retirar es `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]`, firmado con la firma híbrida como cualquier transacción de la vía nativa. Está desactivado en mainnet hasta que la gobernanza lo abra (ver arriba). Si el puente no puede atender una retirada, se reembolsa al remitente por completo, comisión incluida.

## Leer el puente {#queries}

Comandos (`qorechaind query bridge ...`) y rutas REST (base `https://api-testnet.qore.host`; en mainnet las mismas rutas en la API de mainnet una vez que QCB se consulte allí):

| Qué | CLI | REST |
| --- | --- | --- |
| Parámetros | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| Rutas | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| Activos de una ruta | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Cliente ligero de Ethereum | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| Cambios a la espera de su bloqueo temporal | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| Retiradas de una ruta | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| Un depósito o una retirada | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| Validadores del puente | `validators` | `GET /qorechain/bridge/v1/validators` |

El `{id}` de un depósito es una cadena hexadecimal. Parámetros como las comisiones y su reparto aparecen en la salida; esta página no los enumera.

## Estado de la testnet {#testnet-state}

Leído en vivo de `qorechain-diana` el 20 de diciembre de 2026 (hacia las 22:35 UTC, bloque 12,210,207, versión de cadena v3.3.0):

- **Rutas:** existen cuatro rutas (`ethereum`, `base`, `bsc`, `solana`, en las redes de prueba públicas Sepolia, Base Sepolia, BSC testnet y Solana devnet). Las cuatro están en `pending`, con `deposits_open` y `withdrawals_open` en `false`. Sus listas de comité están vacías y no hay ninguna bóveda configurada. **Ninguna ruta está abierta en la testnet.**
- **Activos:** las listas de activos de las rutas `ethereum` y `solana` están vacías.
- **Validadores del puente:** hay tres validadores del puente registrados para pruebas, cada uno para las cuatro rutas.
- **Retiradas:** ninguna (la lista de la ruta `ethereum` está vacía).
- **Cambios pendientes:** ninguno.
- **Cliente ligero de Ethereum:** `bootstrapped: true`, periodo actual 1,445, slot finalizado 11,839,296. La hora de ese slot es las 22:19 UTC, unos 16 minutos antes de la lectura. Es la distancia normal de una cabecera finalizada respecto a la cabeza de Ethereum, así que el cliente está a la par del estado finalizado de Ethereum.
- **Salida y wQOR:** los parámetros de la testnet tienen activados los interruptores de salida y de wQOR. No hacen nada mientras todas las rutas estén en `pending` con las retiradas cerradas. En mainnet ambos están desactivados.

## Dónde está activo {#where}

| | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Software de QCB | Integrado en la v3.3.0, se abre paso a paso mediante gobernanza | Activo, rutas en `pending` (20 de diciembre de 2026) |
| Rutas y activos | Cerrados hasta que la gobernanza vote | Cuatro rutas configuradas, ninguna abierta |
| Salida y wQOR | Desactivados hasta que la gobernanza vote, tras una auditoría externa | Activados en los parámetros, ninguna ruta abierta |

## Límites {#limits}

- Hoy ninguna ruta está abierta en ninguna de las dos redes. Todo lo que figura en [Cómo funcionará un depósito](#deposit-flow) es el diseño, no una transferencia probada.
- No ha habido una auditoría externa. El puente solo ha tenido revisiones internas.
- Los tokens puenteados son derechos sobre una bóveda de otra cadena. Su seguridad depende de esa bóveda y de las reglas anteriores.
- Esto no es un seguro, y el puente no protege los activos una vez que han salido de QoreChain.

Consulta también [Puentear activos](/user-guide/bridging-assets), [Arquitectura del puente](/architecture/bridge-architecture) y [Actualización a v3.3.0](/developer-guide/upgrade-v330).
