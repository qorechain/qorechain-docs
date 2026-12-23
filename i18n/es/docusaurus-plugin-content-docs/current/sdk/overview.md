---
slug: /sdk/overview
title: Visión general del SDK de QoreChain
sidebar_label: Visión general
sidebar_position: 1
---

# SDK de QoreChain

El SDK de QoreChain es el kit de desarrollo oficial multilenguaje para construir
aplicaciones descentralizadas sobre **QoreChain**, una red Layer 1 de triple VM
con firmas híbridas ML-DSA-87 (FIPS 204).

Esta documentación cubre cómo instalar el SDK, conectarse a la red, leer el
estado on-chain, derivar cuentas, firmar y enviar transacciones, y trabajar con
cada una de las máquinas virtuales de QoreChain.

## ¿Qué es QoreChain?

QoreChain es una blockchain Layer 1 con tres entornos de ejecución de contratos
inteligentes de primera clase en una sola cadena:

- **QoreChain Native** — contratos inteligentes Wasm mediante el Cosmos SDK (el runtime CosmWasm).
- **QoreChain EVM Engine** — ejecución compatible con Ethereum (Solidity, viem,
  JSON-RPC estándar).
- **SVM** — un runtime compatible con Solana con un JSON-RPC al estilo de Solana.

Las cuentas, los saldos y los tokens se comparten entre los runtimes, y la
cadena incluye el módulo IBC para la interoperabilidad entre cadenas (no hay ningún
canal IBC abierto en mainnet; la testnet tiene diez canales `transfer` abiertos hacia
cadenas de prueba, comprobado el 11 de diciembre de 2026).

:::note Qué funciona hoy en las redes en vivo (la mainnet y la testnet ejecutan la v3.3.0)
**Funciona:** lecturas en todos los carriles, transacciones Native con firma
híbrida, cuentas unificadas, transacciones EVM dentro de una
[ventana de autorización](/sdk/guides/evm#evm-window) y lecturas de SVM.
**Solo en la testnet:** las transacciones SVM (consulta
[SVM en la testnet](/developer-guide/svm-testnet-v329)), las llamadas cross-VM, en las
direcciones enumeradas en [Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what),
y el espacio de nombres JSON-RPC `qor_` en el endpoint EVM público.
**No disponible en la mainnet:** los precompilados EVM (ninguno está activo allí), las transacciones
SVM, las llamadas cross-VM, el espacio de nombres JSON-RPC `qor_` en el endpoint EVM
público y los flujos de autenticador / cuenta abstracta (módulo desactivado allí,
habilitado en la testnet).
**También limitado:** el par de precompilados de IA está inactivo en ambas redes (la testnet tiene
activos verificación PQC, estado de clave PQC, parámetros de consenso y el puente cross-VM `0x…0901`,
el puente con una lista de permitidos), la subida e instanciación de QoreChain Native no están
abiertas a las cuentas ordinarias (en la testnet, la instanciación está abierta y la subida no), y
xQORE y la abstracción de gas no están disponibles. Cada guía repite la advertencia donde
corresponde.

El SDK publicado (0.17.1; Java 0.16.1) firma en la forma que verifican ambas
redes (sign-bytes híbridos v2, resueltos a partir del estado de la cadena), y el
formato de firma, las direcciones, los decimales, los memos y las comisiones no
cambiaron en la v3.2.3, la v3.2.4, la v3.2.5 ni la v3.2.6 (la mainnet ejecutó la v3.2.7 desde el 12 de noviembre de 2026,
altura 4,164,600, propuesta de gobernanza 16, después de la v3.2.6 el 4 de noviembre, ejecutó la v3.2.8 desde el 18 de noviembre de 2026, altura 4,273,000, propuesta de gobernanza 17, ejecutó la v3.2.9 desde el 26 de noviembre de 2026, altura 4,420,000, propuesta de gobernanza 18, ejecutó la v3.2.10 desde el 9 de diciembre de 2026, altura 4,653,500, propuesta de gobernanza 21, y ejecuta la v3.3.0 desde el 22 de diciembre de 2026, altura 4,881,500, propuesta de gobernanza 22; la testnet aplicó la v3.2.6 el 27 de octubre, la v3.2.7 el 6 de noviembre, la v3.2.8 el 12 de noviembre y la v3.2.9 el 20 de noviembre, la v3.2.10 el 24 de noviembre, y ejecuta la v3.3.0 desde el 8 de diciembre de 2026, altura 11,529,500, propuesta acelerada de testnet 73; el SDK 0.14.0 tiene constructores para las novedades de la v3.2.8, y las reglas nuevas de la v3.2.8 se aplican en ambas redes; los mensajes de la v3.2.7 están en la mainnet desde el 12 de noviembre de 2026). Incluye el lado cliente de las reglas
poscuánticas posteriores (la prueba de posesión en el registro de claves, las ventanas
EVM con alcance, los mensajes de consentimiento EIP-7702) y de la v3.2.4 (niveles
de staking, el nonce del autenticador, interruptores de funciones del protocolo) y de la v3.2.5 (gas exacto para
transacciones híbridas, el registro de claves ML-KEM); las versiones anteriores
a la 0.9.0 no incluyen el primer grupo, consulta [Versiones anteriores a la 0.9.0](/sdk/install#before-090),
[Qué añade la 0.12.0](/sdk/install#whats-new-0120) [Qué cambia la 0.13.0](/sdk/install#whats-new-0130), [Qué cambia la 0.14.0](/sdk/install#whats-new-0140) y [Qué cambian la 0.15.0 y la 0.15.1](/sdk/install#whats-new-0150).

Firma para wallets y backends: consulta [QoreSign](/qoresign/overview).
:::

### Firma híbrida ML-DSA-87

QoreChain proporciona primitivas de criptografía poscuántica (PQC) basadas en
**ML-DSA-87** (Dilithium-5, FIPS 204). Junto a la firma clásica secp256k1, la
cadena admite una postura de firma **híbrida** en la que una transacción lleva
*a la vez* una firma clásica y una firma poscuántica, de modo que sigue siendo
válida bajo verificación clásica hoy mientras gana protección poscuántica.

El SDK expone hoy la generación de claves, la firma y la verificación con
ML-DSA-87, además de los bloques de construcción para transacciones híbridas.
En las redes en vivo, una transacción de la vía Native **debe** tener firma
híbrida y la clave ML-DSA-87 de la cuenta debe estar registrada primero.
Consulta [Cuentas y firma PQC](/sdk/concepts/accounts-pqc) para más detalles.
Aquí no hay afirmaciones de marketing: el SDK expone exactamente las primitivas
que la cadena implementa.

## Qué hace diferente a este SDK

Más allá de la paridad multichain completa, hay tres capacidades que **solo son
posibles en QoreChain**, porque se apoyan en funcionalidades de protocolo que
ninguna otra Layer 1 tiene:

- **Evaluación de riesgo con IA antes del envío** — analiza una transacción con
  IA on-chain antes de difundirla. `simulateWithRiskScore` devuelve el gas más
  un veredicto de riesgo/anomalía procedente de precompilados EVM
  deterministas, de modo que una wallet o dApp puede advertir (o bloquear)
  *antes* de firmar. Los precompilados de IA aún no están activos en mainnet ni en
  testnet. Consulta [AI pre-flight](/sdk/guides/ai-preflight).
- **Llamadas cross-VM desde una sola interfaz** (testnet; no disponible en la mainnet).
  `createCrossVMClient` construye llamadas hacia otra VM y `callAtomic` agrupa varias
  de ellas en una sola transacción firmada una única vez. No existen todas las direcciones, consulta
  [Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what) y la
  [guía de Cross-VM](/sdk/guides/cross-vm).
- **DX de firma híbrida** — registra la clave ML-DSA-87 de un firmante con una
  sola llamada idempotente
  (`ensurePqcRegistered` / `migrateToHybrid`), con una insignia React lista
  para usar. Consulta [Firma híbrida](/sdk/guides/quantum-safe).

Otras dos capacidades a nivel de cadena llegaron en 0.6.0 y 0.7.0 (la segunda
aún no se puede usar en las redes en vivo, véase más abajo):

- **Cuentas unificadas eth-nativas** — una clave `eth_secp256k1` es una única
  identidad de 20 bytes representada como `qor1…`, `0x…` y una dirección SVM en
  base58, todas compartiendo un mismo saldo. Consulta
  [Cuentas unificadas](/sdk/concepts/accounts-pqc#unified-accounts).
- **Carriles de autenticadores** — vincula una clave de Phantom o MetaMask a la
  cuenta canónica que requiere PQC y permite que gaste a través de un relayer
  bajo condiciones de privilegio mínimo, con límites de gasto y revocables. El
  módulo `abstractaccount` que lo sustenta está desactivado en mainnet y habilitado en la testnet.
  Consulta
  [Autenticadores y gasto delegado](/sdk/guides/authenticators).

Un nuevo kit **`@qorechain/react`** (provider, hooks, `ConnectButton`,
`PqcStatusBadge`) convierte la construcción de una dApp con firma híbrida
ML-DSA-87 en el camino por defecto — consulta la
[guía del kit de React](/sdk/guides/react). Para el argumento completo, lee
[Por qué el SDK de QoreChain](/sdk/why).

## La familia del SDK

El SDK se distribuye como una familia de paquetes para que puedas construir en
el lenguaje que prefieras. Comparten los mismos presets de red, esquemas de
derivación, aritmética de denominaciones y superficies de lectura.

| Paquete | Lenguaje | Instalación | Estado |
| --- | --- | --- | --- |
| `@qorechain/sdk` | TypeScript | `npm i @qorechain/sdk` | Publicado (npm, v0.17.1) |
| `qorechain-sdk` | Python | `pip install qorechain-sdk` (se importa como `qorsdk`) | Publicado (PyPI, v0.17.1) |
| `qorechain-sdk` (módulo Go) | Go | `go get github.com/qorechain/qorechain-sdk/packages/go/...` | Publicado (proxy de Go, tag `packages/go/v0.17.1`) |
| `qorechain-sdk` | Rust | `cargo add qorechain-sdk` (se importa como `qorechain`) | Publicado (crates.io, v0.17.1) |
| `io.github.qorechain:qorechain-sdk` | Java | `io.github.qorechain:qorechain-sdk:0.16.1` | Publicado (Maven Central, v0.16.1; JDK 17+) |
| `@qorechain/evm` | TypeScript (adaptador EVM) | `npm i @qorechain/evm viem` | Publicado (npm, v0.17.1) |
| `@qorechain/svm` | TypeScript (adaptador SVM) | `npm i @qorechain/svm @solana/web3.js` | Publicado (npm, v0.17.1) |
| `@qorechain/react` | TypeScript (kit de React) | `npm i @qorechain/react` | Publicado (npm, v0.17.1) |
| `create-qorechain-dapp` | CLI | `npm create qorechain-dapp` | Publicado (npm, v0.17.1) |

> La distribución de Python se instala como `qorechain-sdk` pero **se importa
> como `qorsdk`**. Todos los clientes están publicados en sus registros —
> consulta [Instalación](/sdk/install) para los comandos por lenguaje.

El núcleo en TypeScript (`@qorechain/sdk`) es la base de los ejemplos de esta
documentación. Los clientes de Python, Go, Rust y Java alcanzan **paridad
completa con la cadena nativa** respecto a TypeScript: presets de red,
utilidades de denominación/direcciones, derivación de cuentas HD
(nativa/EVM/SVM), firma PQC (ML-DSA-87), compositores de mensajes tipados para
cada módulo personalizado más los módulos estándar de Cosmos, clientes de
consulta tipados, el ciclo de vida completo de la transacción (auto-gas,
decodificación de errores, seguimiento de tx, búsqueda de bloques/tx),
transacciones poscuánticas híbridas y suscripciones WebSocket. Todos estos
clientes están **publicados**: TypeScript en npm (`@qorechain/sdk` 0.17.1),
Python en PyPI (`qorechain-sdk` 0.17.1, se importa como `qorsdk`), Go en el
proxy de módulos (tag `packages/go/v0.17.1`), Rust en crates.io
(`qorechain-sdk` 0.17.1) y Java en Maven Central
(`io.github.qorechain:qorechain-sdk` 0.16.1; la 0.16.2, la 0.17.0 y la 0.17.1 llegan después del 1 de enero de 2027). Los adaptadores
de ejecución EVM/SVM (`@qorechain/evm`, `@qorechain/svm`, ambos 0.17.1), el kit
`@qorechain/react` (0.17.1) y la CLI de scaffolding `create-qorechain-dapp`
(0.17.1) son solo para TypeScript y también están publicados en npm. Consulta
[Instalación](/sdk/install#related-packages) para los paquetes complementarios.

## Novedades de la 0.6 a la 0.16 {#whats-new-in-06-07-08-09-and-010}

**0.6.0 — cuentas unificadas eth-nativas (cadena v3.1.83).** Una clave
`eth_secp256k1` es una única identidad de 20 bytes representada en las tres
codificaciones de dirección, compartiendo un mismo saldo gastable en todos los
carriles:

```ts
import { deriveUnifiedAccount } from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);
account.cosmos; // "qor1…"   (bech32, Native lane)
account.evm;    // "0x…"     (EIP-55, EVM lane)
account.svm;    // base58    (20 bytes + 12 zero bytes)
```

La firma en el carril nativo con la misma clave se hace con
`signClassicalEth` / `signHybridEth`, y una clave de Phantom o MetaMask se vincula a la cuenta como autenticador
(la derivación a partir de una firma de Phantom se eliminó en 0.8.0). El
método heredado `deriveNativeAccount` con coin type 118 no cambia. Consulta
[Cuentas unificadas](/sdk/concepts/accounts-pqc#unified-accounts).

**0.6.1 — corrección crítica para el consenso.** La extensión del cuerpo de la
tx `PQCHybridSignature` ahora se codifica en protobuf (antes se codificaba en
JSON y era rechazada en CheckTx). Las transacciones híbridas construidas con
SDK ≤ 0.6.0 son **rechazadas on-chain** — actualiza.

**0.7.0 — carriles de autenticadores (cadena v3.1.85).** El módulo
`abstractaccount` que los sustenta está actualmente desactivado en mainnet y habilitado en la testnet
(consulta la [guía de Autenticadores](/sdk/guides/authenticators)). Una clave
vinculada de Phantom (ed25519) o MetaMask (secp256k1, por dirección de 20
bytes) puede gastar desde la cuenta canónica que requiere PQC a través de un
relayer, bajo condiciones de privilegio mínimo, con límites de gasto y
revocables: compositores de `MsgExecuteEVM` / `MsgExecuteCosmos` /
`MsgRotatePQCKey`, helpers byte-exactos `evmAuthSignBytes` /
`cosmosAuthSignBytes` / `rotationSignBytes`, la consulta `permissionSchema`,
códigos de error decodificados y builders de wallet en TypeScript
(`buildPhantomExecuteCosmos`, `buildMetaMaskExecuteEvm`, …). Recorrido completo
con ejemplos listos para copiar y pegar:
[Autenticadores y gasto delegado](/sdk/guides/authenticators).

**0.8.0 – 0.8.3 — sign-bytes híbridos v2 y la ventana de autorización EVM
(cadena v3.2.0).** La mitad poscuántica de una transacción híbrida ahora se
firma en la forma que verifica la red de destino (v1 o v2,
`signBytesVersion: "auto" | "v1" | "v2"`). Ambas redes públicas están en v2, así
que se requiere el SDK **0.8.1 o posterior** para operar en mainnet (usa la versión actual). **0.8.2**
añade `openEvmWindowMsg`, `closeEvmWindowMsg`, `fetchEvmWindow` y
`classifyEvmWindowRejection` para la
[ventana de autorización](/sdk/guides/evm#evm-window) del carril EVM.
**0.8.0** eliminó los helpers de cuenta basados en firma de wallet (`connectPhantomUnified` y
`unifiedAccountFromPhantomSignature`, eliminados en 0.8.0), aplica comprobaciones
estrictas de tamaño de ML-DSA-87 en todos los lenguajes, y añade el flag `async`
y los datos devueltos del callee a las llamadas cross-VM. **0.8.3** corrige la
búsqueda de tx, las condiciones de carrera de los hooks de React, la secuencia de
`migrate_to_hybrid` en Python y la derivación PQC canónica independiente de la
forma de la dirección (`derivePqcCanonical`, `canonicalAccount`). Consulta las
[Notas de actualización](/sdk/install#upgrade).

**0.9.0 — soporte de cliente para la cadena v3.2.2 y v3.2.3.** El `TxClient` de
TypeScript firma de forma híbrida cuando pasas el keypair de la cuenta
(`client.connectTx(signer, { pqcKeypair })`), de modo que `bankSend` y los clientes
de rollup, multilayer y cross-VM del SDK funcionan en las redes públicas.
`ensurePqcRegistered` comprueba primero la clave registrada por REST, se niega a
registrar una segunda clave distinta y adjunta por sí mismo la prueba de posesión
una vez que la red ha aplicado la v3.2.3. Los nuevos constructores cubren las
ventanas EVM con alcance (`nativeOnly`, `allowedTargets`) y los mensajes de
consentimiento EIP-7702, y `derivePqcCanonical(address, mnemonic)` da una clave que
puedes recuperar a partir del mnemónico en todos los lenguajes. La ruta de cuenta
PQC es la singular `/qorechain/pqc/v1/account/{address}`, los fallos dentro de un
bloque conservan su codespace y `create-qorechain-dapp` genera proyectos sobre el
SDK actual. Consulta [Qué añadió la 0.9.0](/sdk/install#whats-new-090).

**0.10.0 — soporte de cliente para la cadena v3.2.4.** Compositores y lecturas de
niveles de staking (`lockDelegation`, `unlockEarly`, `claimBonus`,
`fetchStakingTierParams`, `fetchStakingLocks`), `fetchAuthNonce` para la siguiente
secuencia de una clave vinculada, `fetchProtocolFeatures` / `isProtocolFeatureEnabled`
para las reglas de consenso que una red aplica por nombre, `possessionProven` en el
estado PQC e `ibcTimeoutTimestamp`. `ensurePqcRegistered` ahora compara la clave
registrada en lugar de confiar en un estado sin una, y un rechazo de la cadena que llega como
texto durante la simulación de comisiones se nombra en todos los lenguajes. Consulta
[Qué añadió la 0.10.0](/sdk/install#whats-new-0100).

**0.12.0, soporte de cliente para la cadena v3.2.5.** Los preajustes `mainnet` y `testnet`
ahora usan por defecto los endpoints públicos (un preajuste `localnet`, con el chain id
`qorechain-devnet`, conserva los antiguos puertos de localhost). La comisión `"auto"` de una
transacción híbrida usa la regla de gas exacto en las redes que aplicaron la v3.2.5
(`ceil(simulated x 1.02) + 2000`, unos 171,600 de gas para un envío bancario híbrido en lugar de
unos 289,000). El registro de claves ML-KEM-1024 tiene compositores (`msg.pqc.registerKemKey`,
`msg.pqc.removeKemKey`) y una lectura (`fetchKemKey`), que responde en la mainnet. Hay
lecturas de las reglas de gasto de cuentas abstractas y de las claves vinculadas, y constructores
verificados para las propuestas de parámetros de cross-VM y de rollup. El kit de desarrollo de la cadena
(plantillas de EVM y de QoreChain Native, cadenas de viem para ambas redes) forma parte de ella.
No hubo una 0.11.0 fuera de npm; los demás lenguajes pasaron de la 0.10.0 a la 0.12.0. Consulta
[Qué añade la 0.12.0](/sdk/install#whats-new-0120).

**0.13.0, un cambio en el ayudante de cuenta de la ruta de semilla.** `unifiedAccountFromSeed` y
sus equivalentes en los demás lenguajes ahora necesitan un código de recuperación `QRC1` o un
secreto PQC independiente de 32 bytes; las cuentas derivadas de una mnemónica, el formato de firma
y el comportamiento de la cadena no cambian. Se añadieron ayudantes de códigos de recuperación en
todos los lenguajes, y `migrateToHybrid` informa `keyVerified`. Consulta
[Qué cambia la 0.13.0](/sdk/install#whats-new-0130).

**0.14.0, soporte de cliente para la cadena v3.2.8.** Enlazar una clave necesita una prueba de posesión, las claves que mueven valor necesitan una regla de gasto (un ayudante construye el par), las actualizaciones de parámetros de gobernanza necesitan todos los campos, se pueden leer las ejecuciones autorizadas que fallan, y la ventana EVM admite tres listas más. Las reglas nuevas se aplican cuando una red ejecuta la v3.2.8: la testnet desde el 12 de noviembre de 2026 y la mainnet desde el 18 de noviembre de 2026. Consulta
[Qué cambia la 0.14.0](/sdk/install#whats-new-0140).

**0.15.0 y 0.15.1, correcciones y refuerzo.** La forma de sign-bytes y la prueba de
posesión se eligen primero a partir de los interruptores de funciones del protocolo, la
derivación PQC canónica lee la mnemónica en una sola forma y rechaza una no válida, y las
llamadas cross-VM toman correctamente la VM de origen por defecto. Consulta
[Qué cambian la 0.15.0 y la 0.15.1](/sdk/install#whats-new-0150).

**De la 0.16.0 a la 0.16.2, soporte de cliente para la cadena v3.2.9 a v3.3.0.** Comprobaciones del chain id, de la
cadena EVM y de las direcciones antes de firmar, un alcance obligatorio para la ventana EVM, una firma
post-cuántica por transacción, difusión una sola vez y después espera por hash, y el método de
callback cross-VM. Consulta
[Qué cambian de la 0.16.0 a la 0.16.2](/sdk/install#whats-new-0160).

**0.17.0, dos reglas de derivación de claves ML-DSA.** Un resolutor averigua qué regla y qué
generación produjeron la clave registrada de una cuenta. Consulta
[Qué cambia la 0.17.0](/sdk/install#whats-new-0170).

**0.17.1, correcciones en las reglas de claves y en el resolutor.** Cambia el comportamiento, así que lee
[Qué cambia la 0.17.1](/sdk/install#whats-new-0171) antes de actualizar.

## Próximos pasos

- [Por qué el SDK de QoreChain](/sdk/why) — las cinco capacidades exclusivas de QoreChain.
- [Instalación](/sdk/install) — instrucciones de instalación por lenguaje.
- [Inicio rápido](/sdk/quickstart) — conéctate, lee un saldo, envía una transferencia.
- [Conceptos: Arquitectura](/sdk/concepts/architecture) — el modelo de triple VM.
- [Conceptos: Cuentas y firma PQC](/sdk/concepts/accounts-pqc) — claves y
  firma poscuántica.
- [Guías](/sdk/guides/evm) — tutoriales por VM.
- [Autenticadores y gasto delegado](/sdk/guides/authenticators) — claves
  vinculadas de Phantom/MetaMask gastando a través de un relayer.
- [Referencia de red y endpoints](/sdk/reference/network) — chain id, puertos, token.
- [Ejemplos](/sdk/examples) — fragmentos ejecutables y listos para copiar y pegar.
- La [Referencia de red y endpoints](/sdk/reference/network) también aparece en [Redes](/appendix/networks).
