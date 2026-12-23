---
slug: /sdk/install
title: Instalación
sidebar_label: Instalación
sidebar_position: 2
---

# Instalación

Instala el SDK para tu lenguaje. El núcleo TypeScript (`@qorechain/sdk`), los
adaptadores EVM y SVM (`@qorechain/evm`, `@qorechain/svm`), el kit de React
(`@qorechain/react`) y los clientes de Python, Go, Rust y Java están todos
**publicados** en sus registros con paridad completa con la cadena nativa
(mensajes tipados, consultas, el ciclo de vida de las transacciones,
transacciones PQC híbridas y suscripciones WebSocket). La versión
actual es la **0.17.1**, publicada el 23 de diciembre de 2026;
el SDK de Java está en la **0.16.1** (17 de diciembre de 2026), y Java 0.16.2, la 0.17.0 y la 0.17.1 llegan después del
1 de enero de 2027 (comprobado contra los registros el 23 de diciembre de 2026):

| Registro | Paquete | Versión |
| --- | --- | --- |
| npm | `@qorechain/sdk`, `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm`, `create-qorechain-dapp` | 0.17.1 |
| PyPI | `qorechain-sdk` (import `qorsdk`) | 0.17.1 |
| crates.io | `qorechain-sdk` (import `qorechain`) | 0.17.1 |
| Proxy de módulos de Go | `github.com/qorechain/qorechain-sdk/packages/go` | v0.17.1 |
| Maven Central | `io.github.qorechain:qorechain-sdk` | 0.16.1 (JDK 17 o posterior) |

No existe una 0.11.0 para Python, Rust, Go ni Java: los paquetes de npm tuvieron una 0.11.0 el
29 de octubre de 2026 (el kit de desarrollo de la cadena, consulta más abajo) y todos los lenguajes pasaron
de la 0.10.0 a la 0.12.0 a la vez. La 0.13.0 llegó el 11 de noviembre de 2026 y la 0.14.0 el 12 de noviembre de 2026 en todos los lenguajes, y
la 0.15.0 y la 0.15.1 después (consulta [Qué cambian la 0.15.0 y la 0.15.1](#whats-new-0150)),
y luego la 0.16.0, la 0.16.1 y la 0.16.2 (consulta [Qué cambian de la 0.16.0 a la 0.16.2](#whats-new-0160)),
y la 0.17.0 y la 0.17.1 el 23 de diciembre de 2026 (consulta [Qué cambia la 0.17.0](#whats-new-0170)
y [Qué cambia la 0.17.1](#whats-new-0171)).

Elige tu lenguaje a continuación.

## Notas de actualización {#upgrade}

:::danger Usa el SDK 0.8.1 o posterior en las redes en producción
Ambas redes públicas verifican la forma de **sign-bytes híbridos v2** (con etiqueta
de dominio y vinculada al chain id) y rechazan la forma antigua con el código `pqc` 21.
Todas las versiones del SDK anteriores a la **0.8.0** firman la forma antigua, y la **0.8.0**
busca el cambio bajo uno solo de los dos nombres de actualización que usaron las redes
(mainnet lo registró como `v3.2.0`, la testnet como `v3.1.98` y más tarde `v3.2.0`), por lo
que firma la forma equivocada en mainnet. Usa la versión actual (o al menos la **0.8.1**) en todos los
lenguajes; se necesita la **0.8.2 o posterior** para abrir una
[ventana de autorización EVM](/sdk/guides/evm#evm-window). Los constructores
híbridos aceptan una opción `signBytesVersion` (`"auto"` | `"v1"` | `"v2"`); `"auto"`
consulta a la red y por tanto necesita el endpoint REST (`rest`) en
`qorechain-vladi` / `qorechain-diana`: lanza un error en lugar de adivinar. Consulta
[¿Qué forma de sign-bytes?](/sdk/concepts/accounts-pqc#sign-bytes-versions).
La forma no cambió en la v3.2.3 ni en la v3.2.4 de la cadena (v3.2.4 se ejecuta en la testnet desde el 19 de octubre de 2026 y en la mainnet desde el 23 de octubre de 2026; la v3.2.5 y la v3.2.6 no cambiaron nada aquí; la mainnet ejecutó la v3.2.7 desde el 12 de noviembre de 2026, la v3.2.8 desde el 18 de noviembre, la v3.2.9 desde el 26 de noviembre, la v3.2.10 desde el 9 de diciembre y ejecuta la v3.3.0 desde el 22 de diciembre de 2026): `"auto"`
se resuelve en v2 en ambas redes, porque ambas aplicaron la actualización que cambió a esa forma.
:::

## Qué cambia la 0.17.0 {#whats-new-0170}

La 0.17.0 (23 de diciembre de 2026) está en TypeScript, Python, Go y Rust. El SDK de Java en
Maven Central está en la 0.16.1; Java 0.16.2, la 0.17.0 y la 0.17.1 llegan después del 1 de enero de 2027.

**Cambio de comportamiento (solo TypeScript).** La comprobación independiente
`structureProbeVerifiesMlDsa87` vuelve a dar la misma respuesta que la cadena y los demás
SDK para todas las claves, con cualquier versión de `@qorechain/pqc` instalada. Para ello,
`@qorechain/sdk` ahora depende directamente de `@noble/post-quantum`. Las comprobaciones de
claves que se hacen en el registro, la rotación y la verificación no cambian, y Python, Go,
Rust y Java no cambian.

**Novedades de la 0.17.0:**

- Las [dos reglas oficiales de derivación de claves ML-DSA-87](/sdk/concepts/accounts-pqc#pqc-derivation-rules),
  la regla de la frase y la regla de ruta, en los cinco lenguajes del SDK.
- Un resolutor de claves (`resolvePqcKey`, `resolvePqcKeyOffline`) que averigua qué regla
  y qué generación produjeron la clave registrada, con una caché opcional.
- Ayudantes para la siguiente rotación (`nextPqcKeyRotation`, `derivePqcNextRotation`).
- Segundos nombres para la comprobación de estructura de claves, que coinciden con
  `@qorechain/qoresign` y con los bindings `qorechain-pqc`: TypeScript y Java
  `keyStructureProbeSignature`, `keyStructureProbeVerifies`, `keyStructureProbeMlDsa87` y
  `keyStructureProbeVerifiesMlDsa87`; Go `pqc.KeyStructureProbeSignature`,
  `KeyStructureProbeVerifies`, `KeyStructureProbeMLDSA87` y
  `KeyStructureProbeVerifiesMLDSA87`; Python y Rust
  `key_structure_probe_signature`, `key_structure_probe_verifies`,
  `key_structure_probe_mldsa87` y `key_structure_probe_verifies_mldsa87`. Son alias de las
  funciones `structureProbe`, que siguen siendo los nombres principales.

### Qué cambia la 0.17.1 {#whats-new-0171}

La 0.17.1 (23 de diciembre de 2026) está en TypeScript, Python, Go y Rust; el SDK de Java la
recibe después del 1 de enero de 2027. Corrige las reglas de claves y el resolutor añadidos en la 0.17.0.

**Cambios de comportamiento. Léelos antes de actualizar desde la 0.17.0.**

- **Nuevo tipo de error `pqc_account_index_mismatch`.** Sustituye a
  `pqc_key_not_found` cuando nada coincide y la dirección no procede de la
  frase en el índice de cuenta que pasaste. Es un subtipo del error de no encontrado,
  así que el código que captura ese tipo sigue funcionando. El código que compara la cadena del tipo
  también debe aceptar el valor nuevo. Consulta [Encontrar la clave](/sdk/concepts/accounts-pqc#pqc-key-resolver).
- **La regla de ruta solo se prueba para la dirección `m/44'/118'/0'/0/i`**, en forma
  Cosmos o de estilo eth. Ya no se prueba para otras direcciones, como la
  eth-native `m/44'/60'/0'/0/i`.
- **El orden de búsqueda tiene 100 entradas** (tenía 68).
- **Una clave de ortografía sin procesar en la generación `n` ahora rota a la generación
  `n` de la regla de la frase.** Una clave heredada sigue rotando a la generación 0 de la regla de la frase.

**Corregido.** El resolutor ahora también encuentra claves de ortografía sin procesar en las generaciones 1 a 32
(solo probaba la generación 0).

## Qué cambian de la 0.16.0 a la 0.16.2 {#whats-new-0160}

La 0.16.0 (15 de diciembre de 2026) añade soporte de cliente para la cadena v3.2.9 y v3.2.10 y
para varios firmantes post-cuánticos en una sola transacción. La 0.16.1 (17 de diciembre de 2026)
comprueba la cadena y las direcciones antes de firmar y añade la prueba de posesión para
una clave registrada anteriormente. La 0.16.2 (22 de diciembre de 2026) añade soporte de cliente para la cadena
**v3.3.0**, que ejecutan ambas redes públicas. El SDK de Java en Maven Central está en la
0.16.1, así que todavía no tiene los elementos de la 0.16.2; llegan con Java 0.16.2
después del 1 de enero de 2027.

**Cambios de comportamiento que requieren actuar.** Los nombres de abajo son de TypeScript; los demás lenguajes
tienen equivalentes.

| Desde | Qué cambió | Qué hacer |
| --- | --- | --- |
| 0.16.0 | Abrir una ventana EVM necesita un alcance | Pasa `nativeOnly` o un `allowedTargets` no vacío; una ventana sin alcance necesita un `unscoped: true` explícito |
| 0.16.0 | `buildMetaMaskExecuteEvm` y `buildMetaMaskExecuteCosmos` necesitan saber qué forma verifica la red | Pasa `rest` o `authorizationForm` |
| 0.16.0 | El límite de gas EVM que se usa cuando no se consulta la red es 16,777,216 | Mantén los límites de gas EVM dentro de él |
| 0.16.0 | Las cuentas unificadas leen la frase en una sola forma canónica; un índice de dirección de 2^31 o más se rechaza | Si se registró una clave PQC a partir de otra escritura de la frase, rótala (`rotatePqcKeyMsgFromRawSpelling`) |
| 0.16.1 | Firmar mediante `connectTx` o `TxClient` lanza `ChainIdMismatchError` cuando el nodo informa de otra cadena | En una red local pasa `chainId` o `checkChainId: false` |
| 0.16.1 | Un monedero EVM debe estar en la cadena EVM de la red (9801 o 9800), o se lanza `EvmChainMismatchError` | Deja que el monedero cambie de red; `allowAnyChain: true` restaura el comportamiento anterior |
| 0.16.1 | Los ayudantes de direcciones son estrictos: 20 bytes y el prefijo `qor` donde se espera una cuenta; bech32 con mayúsculas y minúsculas mezcladas se rechaza | Valida las direcciones antes de construir un mensaje |
| 0.16.1 | El `Error` de Rust tiene variantes nuevas; las estimaciones de comisión de Go y Rust solo aceptan un entero positivo acotado | Añade las nuevas ramas de `match` |
| 0.16.2 | Una transacción lleva como máximo una firma post-cuántica: los constructores multifirmante rechazan firmantes con dos o más claves distintas | Envía una transacción por cada firmante post-cuántico, o usa una cuenta multifirma post-cuántica |
| 0.16.2 | Difundir y esperar envía una sola vez y después busca la transacción por hash; un `tx_inclusion_timeout` lleva el hash | Busca el hash más tarde; no vuelvas a enviar la transacción |
| 0.16.2 | Una simulación rechazada lanza el error de transacción decodificado con kind, codespace y code | Compara por el kind, no por el texto del error ni por la clase de error de cosmjs. El `broadcast()` de bajo nivel de Python y el `broadcast` de Rust siguen devolviendo un rechazo de CheckTx como respuesta: pasa `raise_on_refusal=True` o llama a `broadcast_checked` |
| 0.16.2 | Una búsqueda de tx que coincide con más de 100,000 transacciones lanza `search_too_many_matches` | Pasa un rango de alturas |
| 0.16.2 | Los codificadores de `executeCrossVMCall` rechazan un targetVM con el bit 0x80 activado | Usa `executeCrossVMCallWithCallback` |
| 0.16.2 | Construir un registro con prueba de posesión necesita el chain id | Pasa `chainId` |
| 0.16.2 | `directSignerFromPrivateKey` usa por defecto el prefijo `qor` | Pasa el prefijo si dependías de `cosmos` |
| 0.16.2 | El `Error` de Rust tiene una variante nueva, `Error::Kind` | Añade la rama de `match` |
| 0.16.2 | Las claves públicas ML-DSA-87, ML-DSA-65 y ML-KEM-1024 con una estructura no válida se rechazan antes de enviar nada | Nada para las claves de una generación de claves normal |

**Novedades de la 0.16.2:**

- La constante de plan `CHAIN_UPGRADE_V3_3_0`.
- `executeCrossVMCallWithCallback` (selector `0xe152b7a0`; targetVM 1 es
  CosmWasm, 2 es SVM). El precompilado puente `0x0901` solo responde una vez
  que la gobernanza lo abre; en la mainnet permanece cerrado hasta entonces.
- Búsqueda de tx por rango de alturas (`searchTxsByHeightRange`,
  `iterateTxsByHeightWindows`).
- Ayudantes para difundir una sola vez y esperar por hash (`broadcastTxBytesAndWait`,
  `txHashOf`, `TxInclusionTimeoutError`).
- `EvmGasCapExceededError` y `estimateEvmGas`: el límite es de 16,777,216 de gas.
- Autorizaciones EIP-712 de claves vinculadas (`authorizationTypedData`,
  `authorizationTypedDataHash`).
- Una comprobación de la estructura de la clave, `hasWeakKeyStructure`: las claves débiles se rechazan.
- Tipos de error como `pqc_single_hybrid_extension`,
  `pqc_possession_already_proven`, `pqc_key_in_use`, `pqc_key_invalid_length`
  y `evm_gas_cap_exceeded`.

La 0.16.0 y la 0.16.1 también añadieron los constructores híbridos multifirmante
(`buildMultiSignerHybridTx`), los constructores de ventana SVM y del puente QCB, los codificadores
de llamadas de EVM a SVM de la v3.2.10, las autorizaciones legibles de claves vinculadas y
`ensurePqcPossessionProven`.

## Qué cambian la 0.15.0 y la 0.15.1 {#whats-new-0150}

El SDK 0.15.0 (19 de noviembre de 2026; los paquetes de npm el 9 de diciembre de 2026) es una
versión de correcciones y refuerzo en los cinco lenguajes:

- La forma de sign-bytes y la prueba de posesión en el registro se eligen primero a partir de
  los interruptores de funciones del protocolo.
- La derivación PQC canónica normaliza la mnemónica y rechaza una no válida.
  En Rust `derive_pqc_canonical` devuelve un `Result` (un cambio incompatible).
- Las llamadas cross-VM toman correctamente la VM de origen por defecto.
- Las suscripciones se cierran limpiamente.
- Los ejemplos `send-qor` y `cross-vm-call` firman en modo híbrido.

La 0.15.1 (24 de noviembre de 2026, solo Go y Java) corrige la normalización de la mnemónica en Go y
la decodificación Base58 en Java.

## Qué cambia la 0.14.0 {#whats-new-0140}

El SDK 0.14.0 (12 de noviembre de 2026) es una sola versión para todos los lenguajes:
TypeScript, Python, Go, Rust y Java, con `@qorechain/react`, `@qorechain/evm`,
`@qorechain/svm` y `create-qorechain-dapp` (que también incluye las correcciones de
plantillas de la 0.13.1). Añade soporte de cliente para la cadena **v3.2.8**. Las reglas
nuevas se aplican en una red cuando ejecuta la v3.2.8: la testnet `qorechain-diana` la
ejecuta desde el 12 de noviembre de 2026 y la mainnet desde el 18 de noviembre de 2026 (altura 4,273,000, propuesta de gobernanza 17). En las redes
anteriores los campos nuevos siguen siendo opcionales.

| Área | En la 0.14.0 |
| --- | --- |
| Vincular una clave | Necesita una prueba de posesión. Los constructores y firmantes para ed25519, secp256k1 y EIP-191 (`personal_sign`) firman un mensaje de vínculo de texto plano que nombra la cadena, la cuenta, el esquema y la clave. Los compositores de registro rechazan una prueba vacía |
| Claves que mueven valor | Una clave con `send`, `evm`, `deploy`, `svm` o `all` necesita que la primera regla de gasto habilitada de la cuenta acote cada denominación. Un ayudante construye la actualización de la regla de gasto y el vínculo como un par en una sola transacción firmada por el propietario, y comprueba la regla |
| Parámetros de gobernanza | Los compositores `MsgUpdateParams` de crossvm, svm y rdk necesitan todos los campos (la cadena reemplaza los parámetros por completo). Nuevos ayudantes construyen la actualización a partir de los parámetros actuales leídos de la red. El compositor de svm rechaza `enabled` mientras el techo estricto de custodia sea 0 |
| Consulta de pendientes cross-VM | La consulta paginada ahora devuelve todas las páginas |
| Resultados de ejecución | `MsgExecuteEVM` y `MsgExecuteCosmos` pueden fallar con `success=false` dentro de una transacción con code 0 (el nonce se consume). Nuevos ayudantes decodifican las respuestas y el motivo del fallo, y lanzan un error ante una ejecución fallida |
| Llamadas asíncronas cross-VM | Admiten `async_gas_limit` y `async_max_factor` |
| Alcance de la ventana EVM | Nuevos campos `validators`, `staking_validators` e `ibc_receivers` |
| Gas | Las transacciones EVM por encima del `tx_max_gas` de la red (leído de `evm_limits`: 16,777,216 en ambas redes; la mainnet tenía 30,000,000 hasta v3.3.0 el 22 de diciembre de 2026) y las transacciones de Cosmos por encima de 50,000,000 se rechazan antes de firmar. Las transacciones de CosmWasm y cross-VM reciben al menos 1.3 veces el gas simulado y nunca un valor de reserva fijo |
| Precio mínimo del gas | Ayudantes opcionales leen el precio mínimo del gas de la red; el precio de gas por defecto no cambia |
| Protos | El código generado en los cinco lenguajes sigue la v3.2.8 |

El lado del monedero de este mismo cambio está en
[`@qorechain/wallet-adapter` 0.6.0](/developer-tools/wallet-adapter#whats-new-060).

## Qué cambia la 0.13.0 {#whats-new-0130}

El SDK 0.13.0 (11 de noviembre de 2026) es una sola versión para todos los lenguajes:
TypeScript, Python, Go, Rust y Java, con `@qorechain/react`, `@qorechain/evm`,
`@qorechain/svm` y `create-qorechain-dapp`. Tiene un cambio incompatible, en el
ayudante de cuenta de la ruta de semilla. Las cuentas derivadas de una mnemónica no
cambian, ni tampoco el formato de firma híbrida ni el comportamiento de la cadena: una
transacción construida con la 0.12.0 sigue siendo válida.

**Cambio incompatible.** Los ayudantes de la ruta de semilla `unifiedAccountFromSeed`
(TypeScript), `unified_account_from_seed` (Python, Rust), `unified.UnifiedAccountFromSeed`
(Go) y `UnifiedAccounts.unifiedAccountFromSeed` (Java) ahora necesitan exactamente una de
dos entradas: un código de recuperación `QRC1`, o un secreto PQC independiente de 32 bytes.
La clave ML-DSA-87 se deriva de ese segundo secreto. Llamar al ayudante sin ninguna opción,
o con más de una, lanza un error.

La opción `legacySeedDerivation` (Python `legacy_seed_derivation=True`, Go
`LegacySeedDerivation`, Rust `SeedPqcOptions::legacy_seed_derivation()`, Java
`SeedPqcOptions.legacy()`) es opcional. Úsala solo para recuperar la clave PQC de una cuenta
creada antes de la 0.13.0 y poder rotarla con `MsgRotatePQCKey`; no es para cuentas nuevas.

| Área | En la 0.13.0 |
| --- | --- |
| Ayudantes de la ruta de semilla | Necesitan un código de recuperación `QRC1` o un secreto PQC independiente de 32 bytes (exactamente uno); sin opción, o con más de una, lanzan un error. Las cuentas de mnemónica no cambian |
| `legacySeedDerivation` | Opcional, solo para recuperar la clave PQC de una cuenta creada antes de la 0.13.0 y poder rotarla con `MsgRotatePQCKey` |
| Códigos de recuperación `QRC1` | Añadidos en todos los lenguajes: `generatePqcRecoveryCode`, `isValidRecoveryCode`, `normalizeRecoveryCode`, `pqcKeyFromRecoveryCode`, `pqcRecoveryCodeFromSecret` (en snake_case en Python y Rust; en Go `GeneratePQCRecoveryCode`, `IsValidRecoveryCode`, `PQCKeyFromRecoveryCode`, `PQCRecoveryCodeFromSecret`) |
| `migrateToHybrid` | Informa `keyVerified` |
| Plantillas | `pnpm window recovery-code` imprime un código nuevo. Con `PRIVATE_KEY`, `pnpm window` lee `QORE_PQC_RECOVERY_CODE` y se detiene con un mensaje si falta; con `QORE_MNEMONIC` no cambia nada. Las plantillas de Foundry y Hardhat dependen de `^0.13.0` |
| Versión de sign-bytes `"auto"` | Lee primero la función de protocolo `pqc-sign-bytes-v2` en `/qorechain/pqc/v1/protocol_features`, y recurre a los planes de actualización aplicados solo si esa lectura falla |
| `getPqcStatus` / `get_pqc_status` | Lanzan un error cuando la respuesta del nodo no trae el indicador de registro, en lugar de informar «no registrada» |
| Python | Interpreta con rigor los códigos de resultado de las transacciones y los campos `found` y `live` de la ventana EVM; `wait_for_tx` trata una respuesta sin `tx_response` o `txhash` como aún pendiente |

**Opciones de la ruta de semilla en cada lenguaje**. Pasa exactamente una de las tres:

| Lenguaje | Llamada | Código de recuperación | Secreto independiente de 32 bytes | Clave antigua, solo recuperación |
| --- | --- | --- | --- | --- |
| TypeScript | `unifiedAccountFromSeed(seed32, opts)` | `{ recoveryCode }` (una cadena `"QRC1-..."`) | `{ pqcSecret }` (un `Uint8Array` de 32 bytes, independiente de `seed32`) | `{ legacySeedDerivation: true }` |
| Python | `unified_account_from_seed(seed32, ...)` | `recovery_code=...` | `pqc_secret=...` | `legacy_seed_derivation=True` |
| Go | `unified.UnifiedAccountFromSeed(seed32, opts)` | `unified.SeedPQCOptions{RecoveryCode: ...}` | `unified.SeedPQCOptions{PQCSecret: ...}` | `unified.SeedPQCOptions{LegacySeedDerivation: true}` |
| Rust | `unified_account_from_seed(seed32, opts)` | `SeedPqcOptions::recovery_code(code)` | `SeedPqcOptions::pqc_secret(secret32)` | `SeedPqcOptions::legacy_seed_derivation()` |
| Java | `UnifiedAccounts.unifiedAccountFromSeed(seed32, opts)` | `SeedPqcOptions.withRecoveryCode(code)` | `SeedPqcOptions.withPqcSecret(secret32)` | `SeedPqcOptions.legacy()` |

Las opciones de Python son solo por palabra clave. Un `pqcSecret` da la misma clave que el código de recuperación creado a partir de él con `pqcRecoveryCodeFromSecret(secret32)`. TypeScript también tiene `pqcKeyFromRecoveryCode(code, qor1)`.

**Migrar (TypeScript).** Crea un código de recuperación una sola vez y guárdalo aparte de
la semilla:

```ts
import { generatePqcRecoveryCode, unifiedAccountFromSeed } from "@qorechain/sdk";

const recoveryCode = generatePqcRecoveryCode(); // once; store it apart from the seed
const account = unifiedAccountFromSeed(seed32, { recoveryCode });
```

Una cuenta que registró su clave PQC con la 0.12 o anterior carga la clave antigua con
`{ legacySeedDerivation: true }` y la rota con `rotatePqcKeyMsg`:

```ts
const old = unifiedAccountFromSeed(seed32, { legacySeedDerivation: true });
// rotate it with rotatePqcKeyMsg, then use { recoveryCode } from then on
```

Conserva el código de recuperación: un código distinto da una clave distinta.

## Qué añade la 0.12.0 {#whats-new-0120}

El SDK 0.12.0 es la versión de cliente para la cadena **v3.2.5**, que la mainnet aplicó
en la altura 3,906,833 el 29 de octubre de 2026 (la testnet la aplicó el 26 de octubre).
La mainnet ejecutó la v3.2.6 desde el 4 de noviembre, la v3.2.7 desde el 12 de noviembre, la v3.2.8 desde el 18 de noviembre, la v3.2.9 desde el 26 de noviembre, la v3.2.10 desde el 9 de diciembre y ejecuta la v3.3.0 desde el 22 de diciembre; la testnet ejecutó la v3.2.6 desde el 27 de octubre, la v3.2.7 desde el 6 de noviembre, la v3.2.8 desde el 12 de noviembre, la v3.2.9 desde el 20 de noviembre, la v3.2.10 desde el 24 de noviembre y ejecuta la v3.3.0 desde el 8 de diciembre; el formato de firma híbrida, las direcciones, los decimales y los memos no
cambiaron, así que una transacción construida con la 0.10.0 sigue siendo válida.
TypeScript, Python, Go, Rust y Java pasan todos a la 0.12.0, junto con `@qorechain/react`,
`@qorechain/evm`, `@qorechain/svm` y `create-qorechain-dapp`. La versión se comprobó
en todos los lenguajes con un envío bancario híbrido en la testnet y con una clave KEM
registrada, leída de vuelta y retirada allí, además de lecturas en la mainnet.

| Área | En la 0.12.0 |
| --- | --- |
| Endpoints públicos por defecto | Los preajustes `mainnet` y `testnet` ahora apuntan a los endpoints públicos (REST, RPC de consenso y JSON-RPC de EVM en ambas, y además el WebSocket de EVM en la testnet) en lugar de localhost. Por tanto, un `createClient()` sin argumentos se comunica con la testnet pública. Consulta [Red y endpoints](/sdk/reference/network#public-endpoints) |
| Preajuste `localnet` | Los puertos de localhost que usaban todos los preajustes antes de la 0.12.0, con el chain id `qorechain-devnet`. Selecciónalo con `createClient({ network: "localnet" })` para conservar el comportamiento anterior |
| Gas exacto para transacciones híbridas | En una red que haya aplicado la v3.2.5, la comisión `"auto"` de una transacción nativa híbrida es `ceil(simulated x 1.02) + 2000`, porque la simulación ahora cobra por sí misma la verificación poscuántica. Un envío bancario híbrido pide unos 171,600 de gas en lugar de unos 289,000, y la comisión baja con él. Las redes anteriores, las transacciones clásicas y una consulta de plan fallida conservan la regla anterior; un multiplicador que pases sustituye a cualquiera de las dos reglas. `exactHybridGas` (y sus equivalentes en cada lenguaje) y, en TypeScript, `estimateGasDetails` (informa de la simulación, del límite de gas y de qué regla lo fijó). Java ganó la ruta de gas automático |
| Registro de claves ML-KEM-1024 | Una cuenta publica una clave de encapsulación ML-KEM-1024 (algoritmo 2, 1,568 bytes) para que cualquiera pueda cifrar hacia ella: `msg.pqc.registerKemKey` y `msg.pqc.removeKemKey` (la clave se comprueba primero: tamaño, cada coeficiente por debajo de 3329, no todo ceros), `validateKemPublicKey`, y la lectura `fetchKemKey` de `/qorechain/pqc/v1/kem/{address}` (bech32 o `0x`). Ambos mensajes necesitan la firma híbrida. La ruta responde en la mainnet y en la testnet. El SDK no cifra: para cargas selladas consulta [QoreSeal](/developer-tools/qoreseal) |
| Cuentas abstractas | Lecturas de las reglas de gasto almacenadas de una cuenta y de sus claves vinculadas (incluidas las revocadas), `MsgUpdateConfig` (el mensaje de gobernanza que activa o desactiva el módulo) y `authenticators_count` en la vista de la cuenta |
| Comprobaciones de reglas de gasto | Las reglas se comprueban como las comprueba la cadena: un denom `erc20/`, `erc721/` o `erc1155/` debe nombrar una dirección de contrato `0x`. Los códigos 8 (regla de gasto no válida) y 9 (módulo deshabilitado) de `abstractaccount` tienen nombre |
| Parámetros de gobernanza | El `MsgUpdateParams` de cross-VM (incluidos los contratos CosmWasm a los que puede llamar el precompilado del puente EVM) y el `MsgUpdateParams` de rollup, cada uno comprobado contra los límites de la cadena antes de firmar. La lectura de parámetros de cross-VM incluye `bridge_allowed_targets` |
| Constante de actualización y protos | `CHAIN_UPGRADE_V3_2_5`; definiciones protobuf sincronizadas con la cadena v3.2.5 |
| Kit de desarrollo de la cadena | Desde la 0.11.0, solo en npm, e incluido en la 0.12.0: `@qorechain/evm` exporta las cadenas de viem `qorechain` (9801) y `qorechainTestnet` (9800) y los auxiliares de la ventana de autorización EVM (`evmWindowStatus`, `openEvmWindowMessage`, también como `@qorechain/evm/window` sin viem). `create-qorechain-dapp` tiene las plantillas `foundry`, `hardhat`, `viem-wagmi` y `cosmwasm`. `@qorechain/react` tiene `PqcStatusBadge` (los nombres antiguos `QuantumSafeBadge` se conservan como alias obsoletos) |
| Correcciones | `@qorechain/svm`, al recibir endpoints sin `svmRpc`, usaba localhost; ahora indica que el endpoint no está configurado. La generación de código de Python apunta las importaciones entre protos de QoreChain al paquete |

**Cambio de comportamiento que debes revisar al actualizar.** Si tu código dependía del
valor predeterminado de localhost, selecciona `localnet` o pasa `endpoints`. Los endpoints
públicos de la testnet tienen un límite de peticiones por IP, así que el tráfico de producción
debería ejecutar o usar su propio nodo. Ningún preajuste define un endpoint de gRPC ni de SVM
en las redes públicas, y la mainnet no tiene un
WebSocket de EVM público: el código que necesite alguno de ellos falla con un error que nombra el
endpoint que hay que pasar, en lugar de recurrir a localhost. En Rust los endpoints opcionales
ahora son `Option<String>`; en Python, Go y Java un endpoint sin establecer es `None`, una
cadena vacía y `null`.

Los nodos no informan de la versión de su binario. Para detectar una funcionalidad, pregunta a
`isUpgradeApplied` por cada nombre de actualización que la incluye, o lee `.version` de
`https://download.qore.host/<net>/latest.json`.

## Qué añadió la 0.10.0 {#whats-new-0100}

El SDK 0.10.0 es la versión de cliente para la cadena **v3.2.4**, que la mainnet
aplicó en la altura 3,742,566 el 23 de octubre de 2026 (la testnet la aplicó en la
altura 8,337,253 el 19 de octubre). El formato de firma, las direcciones, los
decimales, los memos y las comisiones no cambiaron, y una transacción construida con
la 0.9.0 sigue siendo válida. La versión se comprobó en todos los lenguajes con
transacciones reales en la testnet. No tenía constructores para nada introducido
después de la v3.2.4; las novedades de la v3.2.5 llegaron con la
[0.12.0](#whats-new-0120). La mainnet ejecutó la v3.2.7 desde el 12 de noviembre de 2026 (altura
4,164,600, propuesta de gobernanza 16; la v3.2.6 desde el 4 de noviembre en la altura 4,020,000; antes la v3.2.5, desde el 29 de octubre en la altura
3,906,833), ejecutó la v3.2.8 desde el 18 de noviembre de 2026 (altura 4,273,000, propuesta 17), la v3.2.9 desde el 26 de noviembre de 2026 (altura 4,420,000, propuesta 18), ejecutó la v3.2.10 desde el 9 de diciembre de 2026 (altura 4,653,500, propuesta 21) y ejecuta la v3.3.0 desde el 22 de diciembre de 2026 (altura 4,881,500, propuesta 22); la 0.10.0 se construyó para la v3.2.4 y el formato de firma no
cambió hasta la v3.2.7. La testnet aplicó la v3.2.5 y la v3.2.6 el 26 y el 27 de octubre de 2026, la v3.2.7 el 6 de noviembre, la v3.2.8 el 12 de noviembre, la v3.2.9 el 20 de noviembre, la v3.2.10 el 24 de noviembre y la v3.3.0 el 8 de diciembre (ninguna versión del SDK tiene constructores para los mensajes de la v3.2.7, que están en la mainnet desde el 12 de noviembre de 2026). Lo que trajo la 0.10.0
(todo sigue en la versión actual):

| Área | En la 0.10.0 |
| --- | --- |
| Niveles de staking (`x/stakingtier`) | Compositores `lockDelegation` (las comprobaciones propias de la cadena: un plazo de 3, 6 o 12 meses y una cantidad entera positiva), `unlockEarly`, `claimBonus` y `updateParams`; lecturas de los parámetros del módulo, de los bloqueos de un titular y del fondo de bonos (`fetchStakingTierParams`, `fetchStakingLocks`, `fetchStakingTierPool`); los códigos de error del módulo. Lo que hace el módulo se describe en [Staking y delegación](/user-guide/staking-and-delegation) |
| Nonce del authenticator | `fetchAuthNonce({ rest, address, pubkey })` lee la secuencia que una clave vinculada debe firmar a continuación para `MsgExecuteEVM` / `MsgExecuteCosmos` desde `/qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`, en lugar de llevarla a mano. Ambas redes sirven la ruta; el propio módulo `abstractaccount` está desactivado en mainnet (activado en la testnet), así que un gasto en mainnet se rechaza antes de comprobar ningún nonce |
| Interruptores de funciones del protocolo | `fetchProtocolFeatures` e `isProtocolFeatureEnabled` leen, por nombre, qué reglas de consenso aplica una red desde `/qorechain/pqc/v1/protocol_features` (ambas redes la sirven). Una red por debajo de la v3.2.4 no sirve la ruta; usa `isUpgradeApplied` allí |
| `possessionProven` | El estado PQC indica si la clave de la cuenta se registró con una prueba de posesión |
| `ibcTimeoutTimestamp(seconds)` | Un timeout IBC absoluto en la unidad que usa `MsgTransfer` (nanosegundos Unix). Los timeouts IBC son tiempos absolutos; los paquetes de IBC v2 usan segundos Unix absolutos, y un valor relativo allí se rechaza después de cobrar la comisión. No hay ningún canal IBC abierto en la mainnet (comprobado el 27 de octubre de 2026) |
| Constante de actualización y protos | `CHAIN_UPGRADE_V3_2_4`; definiciones protobuf sincronizadas con la cadena v3.2.4 (campos nuevos en el registro de validadores del puente, en las consultas de nodo ligero y en las de rollup) |
| `ensurePqcRegistered` | Comparaba como coincidencia un estado sin clave pública; ahora lee la clave por `rest` y la compara. Si no tiene de dónde leerla, el resultado informa `keyVerified: false` en lugar de afirmar que la clave es la de quien llama |
| Rechazos durante la simulación de comisión | Un rechazo de la cadena que llega solo como texto (por ejemplo «no bonus to claim») ahora se nombra a partir de las descripciones de error registradas en la cadena en todos los lenguajes: `decodeTxError` (TypeScript), `SimulationRefusedError` (Python), `tx.DecodeRefusalText` (Go), `tx::decode_refusal_text` (Rust), `TxError.decode` (Java) |

`@qorechain/react` y `create-qorechain-dapp` pasaron a la 0.10.0 con ella; ambos
están ahora en la 0.17.1.

## Qué añadió la 0.9.0 {#whats-new-090}

El SDK 0.9.0 fue la versión de cliente para la cadena **v3.2.2** y **v3.2.3** (mainnet
las aplicó en las alturas 3,556,788 y 3,662,051; la mainnet ejecutó la v3.2.4 desde el 23 de octubre de 2026 (altura 3,742,566), ejecutó la v3.2.5 desde el 29 de octubre, ejecutó la v3.2.6 desde el 4 de noviembre y la v3.2.7 desde el 12 de noviembre de 2026, ejecutó la v3.2.8 desde el 18 de noviembre, la v3.2.9 desde el 26 de noviembre, la v3.2.10 desde el 9 de diciembre y ejecuta la v3.3.0 desde el 22 de diciembre de 2026, y la testnet ejecuta la v3.2.4 o posterior desde el 19 de octubre de 2026). El
formato de firma, las direcciones, los decimales, los memos y las comisiones no
cambiaron, así que la forma de sign-bytes híbridos v2 que firman la 0.8.1 y las
posteriores sigue siendo la correcta. Lo nuevo:

| Área | En la 0.9.0 (y posteriores) |
| --- | --- |
| `TxClient` híbrido (TypeScript) | Pasa el keypair de la cuenta: `client.connectTx(signer, { pqcKeypair })` o `TxClient.connect({ …, pqcKeypair, rest })`. Entonces cada transacción se firma de forma híbrida y `fee: "auto"` simula la propia transacción híbrida; un registro de clave por sí solo sigue siendo clásico (la vía de arranque de la cadena). `bankSend` y los clientes de rollup, multilayer y cross-VM del SDK lo usan. Sin un keypair no cambia nada |
| Clave PQC recuperable | `derivePqcCanonical(address, mnemonic)` y sus equivalentes en cada lenguaje (consulta [Firma híbrida](/sdk/guides/quantum-safe#canonical-derivation)) |
| `ensurePqcRegistered` | Lee primero el estado de la clave por REST (`rest`), se niega a registrar cuando no puede saberlo, lanza `PqcKeyMismatchError` cuando la cuenta ya tiene una clave distinta y trata el rechazo «ya registrada» de la cadena como un éxito. Desde la v3.2.3 de la cadena firma y adjunta por sí mismo la **prueba de posesión**; antes de la v3.2.3 deja el campo vacío |
| Ventanas EVM con alcance | `openEvmWindowMsg` acepta `nativeOnly` y `allowedTargets` (como máximo 16, sin duplicados); `fetchEvmWindow` lee ambos de vuelta (consulta la [guía de EVM](/sdk/guides/evm#evm-window)) |
| Consentimiento EIP-7702 | `authorizeEvmDelegationMsg`, `clearEvmDelegationMsg`, `fetchEvmDelegationConsent`, `evmDelegationTupleNonce`, `classifyEvmDelegationRejection` |
| Integridad de claves | Los constructores de registro rechazan `classical_only`, una clave vacía y una clave ML-DSA-87 degenerada, que la cadena rechaza desde la v3.2.3. Se exportan `signProofOfPossession` / `verifyProofOfPossession`; `migratePqcKeyHybrid` envía el `MsgMigratePQCKey` con firma híbrida que las cuentas con clave necesitan desde la v3.2.3 |
| Digest v2 de cuenta abstracta | `evmAuthSignBytesV2` (vincula el límite de gas de la llamada) y `resolveEvmAuthDigestVersion`. El módulo `abstractaccount` está desactivado en mainnet (activado en la testnet), así que en mainnet esto es solo de referencia |
| Detección de actualizaciones | `isUpgradeApplied`, `requireUpgradeApplied`: los campos opcionales nuevos solo se establecen después de que `applied_plan` informe de la versión, porque un nodo que no ha aplicado una versión rechaza la transacción completa cuando se establece uno de los campos nuevos de esa versión |
| Decodificación de errores | Un fallo dentro de un bloque conserva su codespace (por ejemplo `pqc` 231, no `sdk_231`); se decodifican `rate_limited` y los códigos de delegación; `decodeTxError` lee el log o el mensaje de un error lanzado |
| Reglas de gasto | `validateSpendingRules` se ejecuta en los constructores de `MsgUpdateSpendingRules` y rechaza una regla que no limita nada |
| Correcciones | La ruta de cuenta PQC es la singular `/qorechain/pqc/v1/account/{address}` en todos los SDK (y en `client.rest.getPqcAccount`, `isPqcRegistered` y `getPqcStatus` cuando se les da el cliente compuesto); el `VERSION` exportado coincide con el paquete; los clientes de Go y Rust creados por el SDK agotan el tiempo de espera en lugar de quedarse colgados; las plantillas de `create-qorechain-dapp` dependen de la versión con la que se distribuyen |

La derivación PQC heredada para claves nuevas (`derivePqcLegacy`, `"bridge"`) está
obsoleta: no está vinculada a la cuenta, así que un mismo mnemónico daría una misma
clave a todas las cuentas. Los helpers de rotación la rechazan como clave **nueva**;
recuperar una clave heredada existente o rotarla hacia otra sigue funcionando.

## Versiones anteriores a la 0.9.0 {#before-090}

Si estás en la 0.8.x, sigue firmando la forma que verifican ambas redes y funciona en
mainnet y en la testnet antes de v3.3.0; desde v3.3.0 ambas redes rechazan un primer registro de clave sin
prueba de posesión, así que regístrate con la 0.9.0 o posterior, o con la CLI. Estos son
los límites que eliminó la 0.9.0, y algunos cuestan una comisión si no se conocen:

| Versión anterior a la 0.9.0 | Qué hacer en su lugar |
| --- | --- |
| Sin constructores de prueba de posesión, de ventana con alcance ni de consentimiento EIP-7702 | Usa `qorechaind tx pqc register-key-v2 … --pqc-key <name>`, `open-evm-window --native-only` / `--allowed-targets` y `authorize-evm-delegation` / `clear-evm-delegation` (consulta [Ventana de autorización EVM](/getting-started/first-transaction#evm-window), [Delegaciones EIP-7702](/architecture/post-quantum-security#eip-7702)) |
| `ensurePqcRegistered` sin un `status` difundía el registro sin comprobar, e informaba éxito cuando había registrada una clave distinta | Un segundo registro para una cuenta que ya tiene una clave es rechazado **después de cobrar la comisión**. Lee primero `GET /qorechain/pqc/v1/account/{address}` y pasa `status: { registered: found }` |
| `client.rest.getPqcAccount`, `isPqcRegistered`, `getPqcStatus` | Llamaban a una ruta `/accounts/` en plural o al espacio de nombres `qor_`, que los endpoints públicos no servían entonces (HTTP 501, `-32601`). Lee la ruta REST en singular indicada arriba |
| `TxClient` / `bankSend` y los clientes de rollup, multilayer y cross-VM firmaban solo de forma clásica | Las redes lo rechazan para cualquier cuenta que tenga una clave. Envía mediante `signAndBroadcastHybrid` |
| Las transacciones fallidas dentro de un bloque perdían su codespace | Lee la transacción desde `GET /cosmos/tx/v1beta1/txs/{hash}` |
| La constante exportada `VERSION` de la 0.8.3 informaba `0.8.0` | Lee la versión instalada desde `package.json` |
| `create-qorechain-dapp` 0.8.0 fijaba `@qorechain/sdk` / `@qorechain/evm` en `^0.3.0` (un caret sobre una versión 0.x se queda dentro de la 0.3) | Ejecuta `npm i @qorechain/sdk@latest` tras generar el proyecto |
| `@qorechain/react` 0.8.x dejaba ilegible el estado de la clave registrada en los endpoints públicos | Usa `@qorechain/react` 0.9.0 o posterior |

:::caution Correcciones anteriores
El SDK **0.6.1** corrigió un error crítico para el consenso: la extensión del
cuerpo de la transacción `/qorechain.pqc.v1.PQCHybridSignature` se serializaba
en JSON dentro de `Any.value` y era **rechazada por la cadena en CheckTx**. Las
transacciones híbridas (PQC + clásica) construidas con SDK ≤ 0.6.0 son
rechazadas en la cadena. La **0.8.0** eliminó las utilidades de cuenta basadas en firmas de wallet (consulta
[Cuentas y firma PQC](/sdk/concepts/accounts-pqc#phantom)).
:::

## TypeScript

El paquete principal:

```bash
npm i @qorechain/sdk
```

Está dirigido a Node.js 20+ y se distribuye con ESM, CommonJS y definiciones de
tipos. Los ejemplos de transacciones híbridas de esta documentación también importan
`StargateClient` de `@cosmjs/stargate` (`npm i @cosmjs/stargate`).

### Adaptador EVM

`@qorechain/evm` es un adaptador ligero y con tipado seguro sobre
[viem](https://viem.sh). viem es una **peer dependency** — instálalo junto al
paquete:

```bash
npm i @qorechain/evm viem
```

Publicado en npm en la versión `0.17.1`. Exporta las cadenas de viem `qorechain` (chain id 9801) y `qorechainTestnet` (9800) y los auxiliares de la [ventana de autorización EVM](/sdk/guides/evm#evm-window).

### Adaptador SVM

`@qorechain/svm` es un adaptador ligero sobre
[`@solana/web3.js`](https://solana.com/docs/clients/javascript), que es una
**peer dependency**:

```bash
npm i @qorechain/svm @solana/web3.js
```

Publicado en npm en la versión `0.17.1`.

### Kit de React

`@qorechain/react` es la capa oficial de React sobre `@qorechain/sdk` — un
provider, hooks y los componentes `ConnectButton` / `PqcStatusBadge`.
`react` (>=18) es una peer dependency:

```bash
npm i @qorechain/react
```

Publicado en npm en la versión `0.17.1`; depende de `@qorechain/sdk` `^0.17.1`. Consulta la
[guía del kit de React](/sdk/guides/react).

### Generador de proyectos

`create-qorechain-dapp` (npm, `0.17.1`) genera una dApp lista para ejecutar:

```bash
npm create qorechain-dapp@latest my-dapp
```

Los archivos `package.json` generados dependen de la versión del SDK con la que se
distribuye el generador (`@qorechain/sdk` `^0.17.1`; las plantillas EVM usan `@qorechain/evm` `^0.17.1`). La versión 0.13.1 cambió solo las plantillas y las versiones posteriores incluyen esas correcciones; consulta [Generadores y CLI](/developer-tools/scaffolders-and-cli#template-fixes-0131). También tiene las plantillas `foundry`, `hardhat`, `viem-wagmi` y `cosmwasm` para trabajar con contratos.
La versión 0.8.0 del generador escribía rangos `^0.3.0`, que sobre una versión 0.x se
quedan dentro de la 0.3 y no pueden firmar para las redes en producción; si generaste
el proyecto con la 0.8.0, ejecuta `npm i @qorechain/sdk@latest`. Consulta la
[referencia de la CLI](/sdk/reference/cli).

## Python

```bash
pip install qorechain-sdk
```

Requiere Python 3.10+. El paquete incluye type hints y un marcador `py.typed`.

> La distribución se instala como `qorechain-sdk` (publicada en PyPI en la
> versión `0.17.1`) pero **se importa como `qorsdk`**:
>
> ```python
> import qorsdk
> ```

## Go

```bash
go get github.com/qorechain/qorechain-sdk/packages/go/...
```

Requiere Go 1.23+. Importa los subpaquetes que necesites, por ejemplo:

```go
import (
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/client"
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/accounts"
)
```

Publicado como un módulo Go autocontenido (etiquetado `packages/go/v0.17.1`). Fija la versión
de forma explícita: `go get github.com/qorechain/qorechain-sdk/packages/go@v0.17.1`.

## Rust

```bash
cargo add qorechain-sdk
```

O, para seguir la cabecera del repositorio:

```toml
[dependencies]
qorechain-sdk = { git = "https://github.com/qorechain/qorechain-sdk" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

Requiere Rust 1.74+. Los clientes de lectura son asíncronos (Tokio). El crate
se importa como `qorechain` (`use qorechain;`).

> Publicado en crates.io como `qorechain-sdk` (0.17.1); `cargo add qorechain-sdk`
> instala la última versión.

## Java

Maven (`pom.xml`):

```xml
<dependency>
  <groupId>io.github.qorechain</groupId>
  <artifactId>qorechain-sdk</artifactId>
  <version>0.16.1</version>
</dependency>
```

O Gradle:

```groovy
implementation 'io.github.qorechain:qorechain-sdk:0.16.1'
```

> Publicado en Maven Central como `io.github.qorechain:qorechain-sdk` (la 0.16.1 es la versión actual; la 0.16.2, la 0.17.0 y la 0.17.1 llegan después del 1 de enero de 2027). Necesita JDK 17 o posterior. Central no tiene
> una compilación 0.8.0 ni 0.8.1, así que en las redes en producción usa la 0.8.2 o
> posterior. La 0.9.1 fue una versión solo de Java que actualizó Bouncy Castle de la 1.80
> a la 1.85, sin cambios de API.

## Paquetes relacionados {#related-packages}

| Paquete | Finalidad | Versión |
| --- | --- | --- |
| `@qorechain/wallet-adapter` | Utilidades del lado de la wallet: generación de wallets (`generateQoreWallet`), firma híbrida `eth_secp256k1` (`signHybridEth`, `QoreChainSigner`), registro de la red en MetaMask (`addQoreEvmToWallet`), constructores de mensajes de autenticadores y de ventanas EVM (se requiere un alcance de ventana EVM desde la 0.6.2), el digest v2 de cuenta abstracta. Desde la 0.6.2 `registerPqcKeyMsg` construye el registro de clave con su prueba de posesión. Peer dependencies: `@cosmjs/proto-signing` y `@cosmjs/stargate` `^0.32` (el SDK usa cosmjs 0.39, así que instalar ambos en un mismo proyecto hace que npm informe un conflicto de peer dependencies, `ERESOLVE`; mantenlos en proyectos separados o pasa `--legacy-peer-deps`) | 0.6.4 |
| `@qorechain/chain-bridge` | Worker del lado del servidor para backends: deriva la clave PQC, firma de forma híbrida y difunde (`sendTokens`, `registerPqc` y más). Pasa `cosmosRest`: con él, un registro lleva la prueba de posesión una vez que la red ha aplicado la v3.2.3 (ambas redes la exigen para todo registro nuevo desde v3.3.0), y un rechazo con aspecto de PQC se contrasta con la cadena antes de cualquier nuevo registro (una clave registrada distinta lanza `pqc_key_mismatch` en lugar de pagar un segundo registro) | 0.2.5 |
| `@qorechain/pqc` | Primitivas ML-DSA / ML-KEM / SHAKE-256 que siguen solo los estándares y `hybridSignBytes` (consulta [Firma poscuántica](/developer-guide/post-quantum-signing)); también en PyPI, crates.io, Maven Central y el proxy de Go (Go `v0.2.6`); Maven Central está en la 0.2.5 | 0.2.6 |
| `@qorechain/handles` | Resolución verificada de `@handle` (`HandleClient`): tú aportas la clave pública del registro y un almacén de anclajes, y anclas después de que el usuario haya visto la dirección; el paquete nunca ancla por sí solo. Consulta [Chain bridge y handles](/developer-tools/chain-bridge#handles) | 0.1.0 |
| `@qorechain/connect` | **Obsoleto en npm y sin mantenimiento; no lo uses en trabajo nuevo. Usa en su lugar [`@qorechain/wallet-adapter`](/developer-tools/wallet-adapter) (los reemplazos para la conexión con QoreX están en la [visión general de las herramientas para desarrolladores](/developer-tools/overview#group-connect)).** Un único conector para wallets EVM, Cosmos y SVM, construido sobre el wallet adapter (su rango de peer dependency es `@qorechain/wallet-adapter` `^0.2.1`, que no incluye la 0.6.x). No abre una [ventana de autorización EVM](/sdk/guides/evm#evm-window), por lo que un envío EVM a través de él es rechazado hasta que la cuenta tenga una clave registrada y una ventana abierta | 0.2.1 |
| `@qorechain/rdk` | Cliente del Rollup Development Kit (consulta [Rollups](/rollups/why)). Desde la 0.7.0 depende de `@qorechain/sdk` `^0.10.0` y de `@qorechain/evm` `^0.8.0` (comprobado en npm, 4 de noviembre de 2026). Un caret sobre una versión 0.x se queda dentro de esa versión menor, así que una aplicación con el SDK 0.17.1 obtiene para el kit una segunda copia anidada del SDK 0.10.x; mantén ambos separados (no pases un cliente de una copia a la otra) hasta que una versión del kit pase a un SDK actual. Firma de forma híbrida solo cuando pasas un `pqcKeypair`; las lecturas funcionan sin él. También se publica como `qorechain-rdk` en PyPI, crates.io y Maven Central y como módulo de Go (fija `@v0.10.0`); desde la 0.8.0 esos cuatro clientes también firman de forma híbrida (las versiones anteriores firmaban solo de forma clásica; Java necesita Java 21; Java en Maven Central se queda en la 0.9.1 hasta principios de enero). Consulta [RDK 0.8.0: cambios y límites](/rollups/deploying-a-rollup#rdk-050-limits) y [RDK 0.10.0 y v3.3.0](/rollups/rdk-v330) | 0.10.0 |
| `@qorechain/rdk-cli` | La CLI de operador `qorollup` para el RDK. Desde la 0.7.1 sus comandos de transacción (`create`, `pause`, `resume`, `stop`, `withdraw`) firman de forma híbrida (la 0.7.0 y anteriores firmaban solo de forma clásica y las redes las rechazaban); instalada desde npm se ejecuta y `--version` muestra la versión instalada (la 0.6.1 y anteriores no mostraban nada) | 0.10.0 |
| `@qorechain/qoreseal` | QoreSeal: cifra una carga útil hacia las claves ML-KEM-1024 que las cuentas publican en el registro KEM (el SDK 0.12.0 y posteriores registran y leen las claves; QoreSeal hace el cifrado). También en PyPI (`qorechain-qoreseal`; ruedas para macOS, Linux y Windows), crates.io, Maven Central (0.2.1; `io.github.qorechain:qoreseal` y `qoreseal-android`; los consumidores de Kotlin necesitan Kotlin 2.3 o posterior), el proxy de módulos de Go (`github.com/qorechain/qoreseal/go`, Go `v0.2.2`) y como paquete de Swift. Consulta [QoreSeal](/developer-tools/qoreseal) | 0.2.2 |
| `@qorechain/asset-kit` | Asset Kit: herramientas para tokens de activos del mundo real con permisos en el EVM Engine, con clientes en TypeScript, Python, Java y Go y contratos Solidity (`forge install qorechain/qorechain-asset-kit@v0.1.0`). Apache-2.0, salvo los scripts y las pruebas de ERC-3643 (GPL-3.0-or-later). Los módulos nativos que describe son una propuesta, no están construidos. También `qorechain-asset-kit` en PyPI y `io.github.qorechain:asset-kit` en Maven Central. Consulta [Asset Kit](/developer-tools/asset-kit) | 0.1.0 |
| `@qorechain/qoresign` | QoreSign: firma de wallets y de backend, e `inspectTransaction` para comprobar la capa poscuántica de una transacción confirmada. También en PyPI, crates.io y Maven Central (0.3.1 allí). Consulta [QoreSign](/qoresign/overview) | 0.3.2 |
| `create-qorechain-rollup` | Generador de proyectos de rollup; sus plantillas dependen de `@qorechain/rdk` `^0.10.0` y firman de forma híbrida cuando pueden resolver tu clave poscuántica desde `QORE_MNEMONIC` o `QORE_PQC_SEED_HEX` | 0.10.0 |

## Siguiente paso

Continúa con el [Inicio rápido](/sdk/quickstart) para conectarte y leer el
estado en la cadena.
