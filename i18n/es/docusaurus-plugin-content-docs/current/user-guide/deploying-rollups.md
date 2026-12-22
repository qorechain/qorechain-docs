---
slug: /user-guide/deploying-rollups
title: Despliegue de rollups
sidebar_label: Despliegue de rollups
sidebar_position: 6
---

# Despliegue de rollups

Esta guía es una breve orientación para lanzar un rollup específico de aplicación que se liquida en QoreChain con el Rollup Development Kit (RDK). Los comandos paso a paso están en **[Desplegar un Rollup](/rollups/deploying-a-rollup)**; esta página cubre lo que necesitas antes de empezar.

:::caution Capacidad en una fase temprana
No se ha creado ningún rollup en la mainnet. La testnet tiene rollups, incluidos rollups SNARK con lotes finalizados (comprobado el 11 de diciembre de 2026). Mainnet (**`qorechain-vladi`**, EVM chain ID **9801**) ejecuta la versión de cadena **v3.3.0** desde el 22 de diciembre de 2026 (v3.2.10 desde el 9 de diciembre, v3.2.9 desde el 26 de noviembre, v3.2.8 desde el 18 de noviembre, v3.2.7 desde el 12 de noviembre, v3.2.6 desde el 4 de noviembre, v3.2.5 desde el 29 de octubre), que incluye las reglas de liquidación de [comportamiento de la cadena v3.2.5](/rollups/overview#v325) (cualquier cuenta puede resolver un desafío, los lotes se finalizan en orden) y los [cambios de la v3.2.8](/rollups/rdk-v328); la testnet (**`qorechain-diana`**, EVM chain ID **9800**) ejecuta v3.3.0 desde el 8 de diciembre de 2026, después de v3.2.10 desde el 24 de noviembre, y su ventana de desafío por defecto es de 1 hora en lugar de 7 días. Valida primero en testnet; el comportamiento de la ventana de desafío se describe en [Rollup Development Kit](/architecture/rollup-development-kit#optimistic-settlement).
:::

---

## Qué es un rollup aquí {#what-a-rollup-is-here}

Un rollup de QoreChain es una cadena específica de aplicación que **ejecuta fuera de la cadena** y usa QoreChain para la **liquidación**: registras el rollup on-chain, publicas lotes de raíces de estado y, opcionalmente, blobs de datos y compromisos de retirada. El registro on-chain contiene un perfil, un modo de liquidación, un modo de secuenciador, un backend de disponibilidad de datos, un modelo de gas y una etiqueta de VM; la cadena anfitriona no ejecuta las transacciones de tu rollup.

---

## Perfiles preestablecidos {#preset-profiles}

El RDK incluye cinco perfiles preestablecidos, cada uno ajustado para una categoría de aplicación común:

| Perfil         | Liquidación (prueba)  | Secuenciador | DA              | Modelo de gas | VM       | Caso de uso previsto |
| -------------- | ------------------- | --------- | --------------- | ------------ | -------- | ----------------- |
| **defi**       | zk (SNARK)          | dedicado | nativo          | EIP-1559     | EVM      | Aplicaciones DeFi/AMM (préstamos, DEX, derivados) |
| **gaming**     | based               | based     | nativo          | plano        | custom   | Estado de juego de alto rendimiento y experiencias en tiempo real |
| **nft**        | optimista (fraude)  | based | nativo (DA de Celestia planeado) | estándar | QoreChain Native | Acuñación de NFT y cargas de trabajo de marketplace |
| **enterprise** | based               | based     | nativo          | subvencionado | EVM      | Despliegues permisionados y de consorcio con comisiones patrocinadas |
| **custom**     | valores por defecto: optimista (fraude) | based | nativo | estándar | EVM | Valores iniciales por defecto; ajusta lo que el mensaje permita |

Los rollups `nft` y `custom` nuevos necesitan `--execution-vm qledger-v1 --sequencing based` (desde v3.2.8). Consulta [Perfiles preestablecidos](/rollups/preset-profiles) para ver los detalles y las notas de madurez (por ejemplo, no existe ningún rollup ZK en la mainnet, y por tanto tampoco ningún rollup `defi`, y la liquidación ZK no está lista para producción).

---

## Requisitos {#requirements}

| Requisito | Detalles |
| ----------- | ------- |
| **Stake del rollup** | Al menos 10,000 QOR (`min_stake_for_rollup`, 10,000,000,000 uqor). Consulta el valor vigente: `qorechaind query rdk config` |
| **Quema de creación** | El 1 % del stake que aportes se quema al crear el rollup; el resto se mantiene en depósito (escrow) en un libro por rollup. Cuando detienes el rollup recuperas lo que quede en él (las retiradas y las recompensas de pruebas de fraude pagadas desde él reducen el reembolso) |
| **Id del rollup** | De 3 a 64 caracteres: letras minúsculas, dígitos, `.`, `_` y `-`, empezando por una letra o un dígito. Un id que incumpla esto se rechaza después de que hayas pagado la comisión, así que compruébalo primero (el RDK de TypeScript 0.6.0 lo comprueba antes de difundir) |
| **Stake de registro de la capa** | Crear un rollup también registra una capa en el módulo multilayer, que bloquea otros 1,000 QOR del creador (se devuelven cuando se detiene el rollup). Sin ese saldo no se crea la capa y el rollup no puede anclarse |
| **Cuenta** | Una cuenta financiada con una clave poscuántica registrada (cada transacción del carril nativo se firma de forma híbrida) |

---

## Consejos {#tips}

* Empieza con un perfil preestablecido. Los preajustes fijan el modo de liquidación, el secuenciador, el backend de disponibilidad de datos y la VM; `create-rollup` recibe el id, el perfil y el stake, además de los flags opcionales `--vm`, `--sequencing`, `--execution-vm`, `--privacy` y `--verification-key-file`.
* La quema de creación del 1 % se aplica al stake que aportes.
* Los lotes se liquidan sin ancla a menos que envíes con ellos la firma poscuántica del creador (`--anchor-signature` en `tx rdk submit-batch`, disponible desde v3.2.2). Consulta [Anclaje de estado](/architecture/rollup-development-kit#state-anchoring).
* Las retiradas a L1 (`tx rdk execute-withdrawal`) se pagan desde el libro de depósito de tu rollup y funcionan en mainnet desde v3.2.3; necesitan un lote finalizado con una raíz de retiradas y usan solo `uqor`. En los rollups `qledger-v1` los usuarios depositan con `MsgDepositToRollup`, y las retiradas se pagan desde ese fondo de depósitos, no desde el escrow del creador.
* Quién envía los lotes depende del rollup. En un rollup `qledger-v1` puede enviar cualquier cuenta que tenga una fianza de remitente (1,000 QOR); consulta [Secuenciación based](/rollups/rdk-v328#based-sequencing). Donde solo envía el secuenciador y no hay ninguno configurado, ese es el creador, así que mantén a salvo la clave del creador. Un rollup based solo lo pausa, reanuda y detiene la gobernanza; en los demás rollups lo hace el creador.
* El RDK se publica en cinco lenguajes (versión 0.10.0 en npm, PyPI, crates.io y el proxy de módulos de Go, y 0.9.1 en Maven Central con Java en Maven Central desde principios de enero; comprobado el 22 de diciembre de 2026). Desde la 0.8.0 los cinco clientes firman transacciones híbridas cuando les proporcionas tu par de claves poscuánticas, y la CLI `qorollup` lo hace desde la 0.7.1; las versiones anteriores firman solo en modo clásico, y ambas redes lo rechazan. Java necesita Java 21. Consulta [Cambios y límites del RDK](/rollups/deploying-a-rollup#rdk-050-limits).
* El asistente `suggest-profile` devuelve actualmente un valor de respaldo fijo `defi` en los endpoints públicos, así que elige a partir de la tabla de perfiles.

---

## Próximos pasos {#next-steps}

* [Desplegar un Rollup](/rollups/deploying-a-rollup) — crea, opera y detén un rollup desde la CLI o TypeScript.
* [Resumen de Rollups](/rollups/overview) — modos de liquidación, secuenciadores, sistemas de prueba.
* [Disponibilidad de datos](/rollups/data-availability) y [ZK / STARK y retiradas](/rollups/zk-stark-withdrawals).
