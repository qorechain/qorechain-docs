---
slug: /introduction/what-is-qorechain
title: ¿Qué es QoreChain?
sidebar_label: ¿Qué es QoreChain?
sidebar_position: 1
---

# ¿Qué es QoreChain?

QoreChain es la primera blockchain de Capa 1 construida con criptografía poscuántica desde el génesis, procesamiento de transacciones nativo de IA y un entorno de ejecución triple-VM que ejecuta programas EVM, QoreChain Native (el runtime CosmWasm) y SVM en una sola cadena. En lugar de adaptar la resistencia cuántica a un protocolo existente, QoreChain se diseñó desde cero para añadir protección poscuántica a la autorización de cuentas, al tiempo que ofrece la experiencia de desarrollo y la interoperabilidad que se espera de una blockchain moderna de propósito general.

La mainnet (`qorechain-vladi`, EVM chain ID **9801**) se lanzó públicamente por primera vez el 7 de junio de 2026; la cadena se reinició más tarde y el bloque 1 de la cadena actual está fechado el 29 de junio de 2026. Ejecuta la versión de cadena **v3.3.0** desde el 22 de diciembre de 2026 (aplicada en la altura 4,881,500 por la propuesta de gobernanza 22; v3.2.10 desde el 9 de diciembre en la altura 4,653,500, propuesta 21). Una testnet pública (`qorechain-diana`, EVM chain ID **9800**, que ejecuta v3.3.0 desde el 8 de diciembre de 2026) se ejecuta en paralelo para pruebas de staging e integración. El token nativo es **QOR** (visualización) / **uqor** (base, 10^6), con prefijos Bech32 `qor` para cuentas y `qorvaloper` para validadores. La cadena está construida sobre Cosmos SDK v0.53.

## Innovaciones principales

### 1. Criptografía poscuántica

QoreChain usa ML-DSA-87 (Dilithium-5) estandarizado por NIST para firmas digitales, ML-KEM-1024 para encapsulación de claves y SHAKE-256 como hash predeterminado para los compromisos que la propia QoreChain produce y verifica. Las firmas híbridas ahora son **obligatorias por defecto** en la ruta de transacciones cosmos: toda transacción de la ruta cosmos debe llevar una firma Dilithium-5 (ML-DSA-87) como extensión de transacción *junto con* la firma clásica secp256k1 (ECDSA). Las transacciones cosmos solo clásicas se rechazan: la ruta de degradación está cerrada (solo están exentas las gentxs de génesis, las transacciones de registro/migración de claves PQC y un unjail desde una cuenta de operador que no tiene clave registrada). El carril EVM conserva la firma estándar `eth_secp256k1`, por lo que las herramientas de Ethereum firman sin cambios, pero desde v3.2.0 una transacción EVM solo se admite desde una cuenta que tenga una clave ML-DSA-87 registrada y una **ventana de autorización EVM** abierta — un permiso acotado que se abre con un mensaje del carril Cosmos firmado de forma poscuántica (consulta [Ventana de autorización EVM](/getting-started/first-transaction#evm-window)). Una clave clásica por sí sola ya no puede mover fondos en el carril EVM. Una cuenta solo queda protegida frente a ataques poscuánticos una vez que ha registrado su clave ML-DSA-87; ese primer registro se firma solo con la clave clásica (el arranque documentado), así que regístrala antes de que la cuenta tenga fondos significativos. Siguen disponibles tres modos de aplicación controlados por gobernanza (disabled, optional, required), pero el valor predeterminado actual de la red es **required**. Un framework de agilidad de algoritmos garantiza que los esquemas de firma puedan actualizarse mediante propuestas de gobernanza a medida que evolucionan los estándares criptográficos.

### 2. Procesamiento nativo de IA

**PRISM** (Policy-driven Reinforcement-learning for Intelligent State Machines) es una capa de aprendizaje por refuerzo on-chain — una red de políticas PPO de punto fijo con 73,733 parámetros y límites de seguridad de disyuntor — integrada en el ciclo de vida del bloque. Actualmente funciona en modo de observación: las redes en producción registran observaciones y recompensas cada 10 bloques, y no se carga ninguna política entrenada, por lo que hoy no ajusta ningún parámetro de consenso. La detección estadística de anomalías mediante isolation forest y la puntuación de riesgo multidimensional evalúan cada transacción en la cadena del ante handler, marcando patrones fraudulentos antes de la ejecución. Un estimador de comisiones sugiere comisiones a partir de las condiciones de la red; no cambia la comisión base. Toda la inferencia de IA on-chain está diseñada para ser totalmente determinista en todos los validadores: entradas idénticas producen salidas idénticas sin dependencia de oráculos externos.

### 3. Entorno de ejecución triple-VM

QoreChain es la única Capa 1 que ejecuta de forma nativa tres máquinas virtuales dentro de un mismo consenso:

* **EVM** — Compatibilidad total con Ethereum con precios de gas EIP-1559 y JSON-RPC en el puerto 8545. Despliega contratos Solidity usando herramientas estándar (Hardhat, Foundry, Remix).
* **QoreChain Native** — Contratos inteligentes WebAssembly escritos en Rust con soporte completo del ciclo de vida (instantiate, execute, query, migrate).
* **SVM** — Despliegue y ejecución de programas BPF con un servidor JSON-RPC compatible con Solana en el puerto 8899. Las lecturas funcionan con clientes de Solana en ambas redes; las transacciones están abiertas solo en la testnet (consulta [SVM en la testnet](/developer-guide/svm-testnet-v329)).

Las llamadas entre VMs permiten que los entornos de ejecución se comuniquen, pero no en todas las direcciones. En la testnet, los contratos y las cuentas EVM llaman a QoreChain Native y a la SVM a través del precompile del puente CrossVM dentro de una lista de permitidos de la gobernanza (las llamadas hacia la SVM necesitan autorización adicional para una cuenta sin código), las cuentas nativas llaman a los tres con `MsgCrossVMCall`, y los contratos QoreChain Native llaman a la EVM. Desde v3.3.0 en la testnet, los contratos QoreChain Native también pueden llamar a la SVM, y los programas SVM pueden llamar a los otros dos solo si la gobernanza los incluye en la lista (ninguno en la lista el 11 de diciembre de 2026). Consulta [Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what). En la mainnet hoy no se puede hacer ninguna llamada cross-VM: el carril SVM está cerrado, no hay ningún precompile EVM activo y el mensaje de llamada entre VMs está desactivado, y allí la carga e instanciación de código QoreChain Native están deshabilitadas. En la testnet el carril SVM está abierto, la carga de código QoreChain Native pasa por la gobernanza y hay cuatro precompiles EVM activos.

### 4. Tokenomics de emisión limitada

El motor de quema define **catorce fuentes de quema** (comisiones de gas, creación de contratos, comisiones de servicios de IA, comisiones de puente, recompra de la tesorería, transacciones fallidas, penalizaciones de xQORE, recompra automatizada, la quema del TGE, creación de rollups, hitos de número de transacciones, AMM, penalizaciones por desbloqueo anticipado de staking y slashing de rollups) que alimentan un módulo central de contabilidad de quemas; en mainnet solo las fuentes de comisiones de gas, transacciones fallidas y penalizaciones por desbloqueo anticipado de staking han registrado quemas. Todo lo que entra en el colector de comisiones se reparte **37% a los validadores, 30% quemado de forma permanente, 20% a la tesorería, 10% a los stakers y 3% a los nodos ligeros**. El reparto se aplica por igual a las comisiones de transacción y a la emisión de la época. Estas son las cuotas de la mainnet; la testnet usa actualmente otras distintas (consulta `/qorechain/burn/v1/params`). El diseño de staking de gobernanza xQORE permite a los usuarios bloquear QOR para obtener el doble de peso de gobernanza, con las penalizaciones por salida anticipada redistribuidas a los titulares restantes; las transacciones de bloqueo y desbloqueo todavía no están conectadas a las redes en producción.

QOR tiene una **trayectoria de suministro finita**: **4,420,000,000 QOR** en el génesis (4,500,000,000 QOR era la asignación prevista; su Reserva de Quema de 80,000,000 QOR nunca se acuñó), una emisión de staking acuñada bajo un **tope acumulado estricto de 590,000,000 QOR**, y el motor de quema, que elimina tokens de forma permanente. El módulo `x/inflation` acuña una cantidad fija por época de 43,200 bloques (86,000 QOR desde la propuesta de gobernanza 10 de octubre de 2026) hasta alcanzar el tope, tras lo cual las recompensas provienen únicamente de las comisiones de transacción. Consulta [Tokenomics](/architecture/tokenomics#supply-and-emission) para las cifras en vivo y el calendario.

### 5. Conectividad entre cadenas

QoreChain está diseñada para conectarse a un amplio conjunto de ecosistemas blockchain mediante dos protocolos complementarios: IBC nativo y el QoreChain Bridge (QCB). La capa de puente define **37 configuraciones de cadena (36 cadenas externas más Injective, alcanzada por IBC)** y hasta **8 contrapartes IBC**. La capa entre cadenas **no está activa en ninguna de las dos redes**: las 37 configuraciones de cadena están en estado `pending` y la mainnet no tiene ningún canal IBC. La testnet tiene diez canales ICS-20 abiertos hacia otras redes de prueba, incluidas las testnets de Cosmos Hub, Osmosis, Injective, Akash y Celestia (comprobado el 11 de diciembre de 2026). Las cifras que aparecen a continuación describen la cobertura objetivo.

* **Hasta 8 contrapartes IBC** — Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon e Injective. Plantillas de relayer preconfiguradas con actualizaciones de cliente, detección de comportamiento indebido y limpieza automática de paquetes.
* **37 configuraciones de cadena QCB (36 cadenas externas más Injective por IBC)** — cada endpoint está diseñado para incluir validación de direcciones por tipo, profundidad de confirmación configurable, topes de volumen del disyuntor y atestaciones de validadores firmadas con PQC. Las cadenas externas objetivo son:
  * **Base (10):** Ethereum, Solana, TON, BSC, Avalanche, Polygon, Arbitrum, Optimism, Base, Sui
  * **Familia EVM (14):** zkSync Era, Linea, Scroll, Blast, Mantle, Hyperliquid, Berachain, Sonic, Sei, Monad, Plasma, Filecoin FVM, Cronos, Kaia
  * **No EVM (5):** Starknet, XRP Ledger, Stellar, Hedera, Algorand
  * **Pendientes (7):** NEAR, Bitcoin, Cardano, Polkadot, Tezos, Tron, Aptos

La arquitectura abarca todos los principales tipos de cadena —EVM, Solana (SVM), basadas en Move (Sui, Aptos), Cosmos/IBC, UTXO y otras familias no EVM— para proporcionar una amplia interoperabilidad en todo el ecosistema.

### 6. Rollup Development Kit

El módulo `x/rdk` es un framework nativo del protocolo para desplegar rollups específicos de aplicación directamente sobre la cadena anfitriona de QoreChain. El soporte de rollups se entrega como un framework de la cadena anfitriona; las afirmaciones específicas de despliegue deben tratarse como capacidades objetivo. Se admiten cuatro paradigmas de liquidación:

* **Optimistic** — Pruebas de fraude con una ventana de impugnación de 7 días, autofinalizadas por EndBlocker.
* **ZK (Zero-Knowledge)** — Pruebas SNARK con finalidad instantánea al verificarse (la liquidación STARK se rechaza desde v3.2.8; la liquidación ZK no está lista para producción).
* **Based** — Transacciones secuenciadas por la L1 con finalidad en aproximadamente 2 bloques anfitriones.
* **Sovereign** — Cadenas independientes que usan QoreChain exclusivamente para la disponibilidad de datos.

Cinco perfiles predefinidos (**defi, gaming, nft, enterprise, custom**) permiten un despliegue de un clic con modos de liquidación, tiempos de bloque, elecciones de VM, backends de DA y modelos de gas preconfigurados. Un router de DA nativo proporciona almacenamiento de blobs comprometidos con SHAKE-256, con retención configurable y poda automática. El módulo de consenso PRISM proporciona métodos de asesoramiento para la configuración de rollups asistida por IA. No existe ningún rollup en la mainnet (comprobado el 11 de diciembre de 2026); la testnet tiene rollups.

### 7. Abstracción de cuentas y de gas

Las cuentas inteligentes con tres tipos programables (multifirma, recuperación social, basada en sesión) admiten claves de sesión con permisos granulares y expiración, reglas de gasto por cuenta y listas de permitidos de denoms. Esto habilita patrones de UX de billetera imposibles con cuentas estándar: claves de sesión de dApps para móvil, recuperación social como tipo de cuenta de primera clase y límites de gasto programables para claves vinculadas (las reglas de gasto solo vinculan a los autenticadores y a las claves de sesión, no a la clave propia del titular). Las funciones de cuentas inteligentes y de wallets vinculadas están implementadas pero **desactivadas en mainnet** (`abstractaccount.enabled = false`) y activadas en la testnet (consulta `GET /qorechain/abstractaccount/v1/config`). La abstracción de gas está diseñada para que los usuarios puedan pagar las comisiones con un token no nativo aceptado (por ejemplo `ibc/USDC` o `ibc/ATOM`); la lista de tokens aceptados en las redes activas solo contiene `uqor`: no se acepta ningún token IBC para las comisiones, así que las comisiones se pagan en QOR.

## Ecosistema

QoreChain incluye **48 módulos de génesis, 20 de ellos específicos de QoreChain**, que abarcan seguridad (pqc), IA (ai, reputation, rlconsensus), consenso (qca), máquinas virtuales (svm, crossvm), tokenomics (burn, xqore, inflation), liquidez (amm), licenciamiento (license), puentes (bridge, babylon, multilayer), extensiones de gobernanza (abstractaccount, fairblock, gasabstraction), rollups (rdk) y nodos ligeros (lightnode); actualizaciones posteriores añadieron `x/stakingtier`. Entre las incorporaciones recientes se incluyen `x/amm` para AMM / liquidez on-chain y `x/license` para licenciamiento de cadenas. La cadena sigue una arquitectura open-core: el repositorio principal es de código abierto y algunas extensiones no lo son.

## Relacionado

* [Visión general de la arquitectura](/introduction/architecture-overview) — cómo encajan las capas de extremo a extremo.
* [Características principales](/introduction/key-features) — los aspectos destacados de las capacidades de un vistazo.
* [PRISM Consensus Engine](/architecture/prism-consensus-engine) — el consenso asistido por IA en el núcleo.
* [Tokenomics](/architecture/tokenomics) — suministro, quemas, rebases y emisiones de QOR.
* [Inicio rápido](/getting-started/quickstart) — levanta un nodo local y empieza a construir.
