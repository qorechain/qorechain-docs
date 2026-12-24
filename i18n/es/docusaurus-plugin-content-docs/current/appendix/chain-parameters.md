---
slug: /appendix/chain-parameters
title: Parámetros de la cadena
sidebar_label: Parámetros de la cadena
sidebar_position: 2
---

# Parámetros de la cadena

Referencia consolidada de los parámetros de módulo de las redes de QoreChain, agrupados por módulo. Los parámetros pueden consultarse con `qorechaind query <module> params` cuando el módulo tiene una consulta de params (`pqc`, `amm`, `crossvm`, `lightnode`, `multilayer`, `reputation`, `rlconsensus`; `ai`, `qca`, `rdk`, `bridge`, `abstractaccount` y `gasabstraction` usan `config`), y por REST únicamente en las rutas enumeradas en la [referencia REST / gRPC](/api-reference/rest-grpc-endpoints). Los parámetros de `x/inflation` también se sirven por REST en la mainnet desde v3.2.3 (`/qorechain/inflation/v1/params`). El 11 de diciembre de 2026 las configuraciones de `ai` y `fairblock` y los parámetros de `xqore` respondieron por REST en ambas redes; la configuración de `qca` no se sirve por REST (501). Desde v3.2.6 (mainnet, 4 de noviembre de 2026) los parámetros de `pqc`, `rlconsensus` y `reputation` se sirven por REST en ambas redes, y los parámetros de `crossvm` y `rdk` se sirven en ambas redes desde v3.2.5.

:::note
Los valores mostrados se leyeron en vivo de la mainnet **`qorechain-vladi`** (EVM chain ID **9801**, ahora ejecuta la versión **v3.3.0**, aplicada en la altura 4,881,500 el 22 de diciembre de 2026 por la propuesta de gobernanza 22; v3.2.10 se aplicó en la altura 4,653,500 el 9 de diciembre de 2026 por la propuesta de gobernanza acelerada 21; v3.2.9 se aplicó en la altura 4,420,000 el 26 de noviembre de 2026 por la propuesta 18, v3.2.8 se aplicó en la altura 4,273,000 el 18 de noviembre de 2026 por la propuesta 17, v3.2.7 se aplicó en la altura 4,164,600 el 12 de noviembre de 2026 por la propuesta 16, v3.2.6 se aplicó en la altura 4,020,000 el 4 de noviembre de 2026 y v3.2.5 en la altura 3,906,833 el 29 de octubre de 2026) el 23 de octubre de 2026 (valores de génesis salvo que una propuesta de gobernanza los haya cambiado; esos casos se indican), las filas de los módulos centrales se volvieron a leer el 27 de octubre de 2026 y las filas que dependen de v3.2.5 se volvieron a leer el 30 de octubre de 2026, y las tablas de parámetros de `pqc`, `reputation` y `rlconsensus` se compararon con las respuestas REST de la mainnet el 4 de noviembre de 2026, en v3.2.6 (ningún valor difirió; estas lecturas son anteriores a v3.2.7, v3.2.8 y v3.2.9, salvo las filas que indican una fecha posterior, y la fecha de cada fila es la última vez que se leyó). La testnet **`qorechain-diana`** (EVM chain ID **9800**) ejecuta la versión **v3.3.0** (aplicada el 8 de diciembre de 2026 en la altura 11,529,500; ejecutó v3.2.10 desde el 24 de noviembre, v3.2.9 desde el 20 de noviembre, v3.2.8 desde el 12 de noviembre, v3.2.7 desde el 6 de noviembre y v3.2.6 desde el 27 de octubre de 2026; los valores siguientes se leyeron en versiones anteriores salvo donde una fila indique una fecha posterior). Sus valores son idénticos a los de la mainnet salvo donde se indique lo contrario; las diferencias que quedan se recogen en [Diferencias entre testnet y mainnet](#testnet-differences). Las duraciones expresadas en bloques se convierten con el tiempo de bloque medido en la mainnet, de unos 4,8 segundos (la testnet produce un bloque aproximadamente cada 1,5 segundos; ambos medidos el 11 de diciembre de 2026).
:::

---

## Módulo PQC (`x/pqc`)

| Parámetro                  | Valor                      | Descripción                                                              |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | Las firmas poscuánticas son el esquema principal                          |
| `allow_classical_fallback` | `false`                    | El respaldo solo clásico está cerrado; las txs del carril Cosmos deben ser híbridas |
| `min_security_level`       | `5`                        | Nivel mínimo de seguridad NIST para un algoritmo registrado               |
| `default_migration_blocks` | `1,000,000`                | Duración predeterminada de una migración de algoritmo iniciada por gobernanza (unos 56 días con bloques de ≈4,8 s) |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2` (requerido)            | Modo de cumplimiento: 0=deshabilitado, 1=opcional, 2=requerido            |

El registro de algoritmos (id 1 `dilithium5`, id 2 `mlkem1024`) es estado de la cadena y no un parámetro. Las claves se registran explícitamente con `MsgRegisterPQCKey` o `MsgRegisterPQCKeyV2`; no existe el registro automático. Desde v3.2.3 la cadena rechaza las claves públicas débiles, degeneradas y ya utilizadas, y `MsgRegisterPQCKeyV2` acepta una prueba de posesión (`tx pqc register-key-v2 ... --pqc-key <name>`) que la cadena verifica cuando está presente. Fue opcional hasta v3.3.0. Desde v3.3.0 (testnet desde el 8 de diciembre de 2026, mainnet desde la altura 4,881,500) es obligatoria para todo registro nuevo en ambas redes: un registro sin ella se rechaza antes de entrar en un bloque (sin comisión), una prueba no válida que llega a un bloque se rechaza con el código 231 de `pqc` y se cobra la comisión, y el antiguo `MsgRegisterPQCKey` se rechaza. Las claves registradas antes siguen funcionando y pueden demostrarse más tarde con `tx pqc prove-key`.

### Límites de la ventana de autorización EVM {#evm-window-limits}

Los límites de una [ventana de autorización EVM](/getting-started/first-transaction#evm-window) son constantes del protocolo y no parámetros de módulo:

| Límite | Valor |
| ----- | ----- |
| `blocks` máximo | 17,280 (unas 23 horas con bloques de ≈4,8 s) |
| `max_txs` máximo | 1,000 |
| `max_value` | mayor que 0 (uqor; valor transferido más la comisión máxima de cada transacción) |
| `allowed_targets` máximo | 16 direcciones de destinatario (ámbito opcional, v3.2.3) |

Desde v3.2.3, una ventana también puede restringirse con `native_only` (solo transferencias simples de QOR nativo). `allowed_targets` limita qué contratos y tokens se pueden tocar, no cuánto: un token listado admite cualquier cantidad, incluido `approve`. Las ventanas acotan solo las transacciones del carril EVM firmadas de forma clásica; los mensajes de Cosmos con firma híbrida (llamadas entre VM, authz) quedan fuera de ellas.

---

## Módulo AI (`x/ai`)

La configuración del módulo (`qorechaind query ai config`):

| Parámetro           | Valor                  | Descripción                                                                 |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | Puntuación de anomalía por encima de la cual el ante handler marca una transacción |
| `routing_strategy`  | `reputation_weighted`  | Estrategia de enrutamiento                                                   |
| `risk_threshold`    | `0.8`                  | Umbral de la puntuación de riesgo                                            |
| `max_tx_per_minute` | `600`                  | Límite de transacciones por remitente en el carril Cosmos, contado sobre una ventana de 30 bloques (unos 144 s con bloques de ≈4,8 s; el nombre es histórico). Se aplica desde v3.2.0; el valor predeterminado es 10 |
| `max_evm_tx_per_minute` | sin definir (`0`) | Límite independiente por remitente para el carril EVM; `0` significa que se aplica `max_tx_per_minute`. El recuento se comparte entre ambos carriles |
| `anomaly_action` | sin definir (flag) | `flag` puntúa, registra y emite un evento sin rechazar; `reject` también rechaza una transacción puntuada por encima de `anomaly_threshold` |

Los pesos de puntuación de fraude y los umbrales de severidad descritos en la página [Motor de IA](/architecture/ai-engine) son constantes del detector, no parámetros del módulo.

---

## Módulo Reputation (`x/reputation`)

| Parámetro   | Valor  | Descripción                                          |
| ----------- | ------ | ---------------------------------------------------- |
| `alpha`     | `0.30` | Peso de la puntuación de disponibilidad (S\_i) en la fórmula de reputación |
| `beta`      | `0.35` | Peso de la puntuación de participación (P\_i)         |
| `gamma`     | `0.20` | Peso de la puntuación comunitaria (C\_i)              |
| `delta`     | `0.15` | Peso de la puntuación de antigüedad (T\_i)            |
| `lambda`    | `1000` | Escala del decaimiento temporal de las puntuaciones históricas |
| `min_score` | `0.10` | Suelo de una puntuación de reputación                 |

Fórmula de reputación: `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i` con decaimiento temporal aplicado a las puntuaciones históricas.

---

## Módulo QCA (`x/qca`)

:::note Implementado, aún no activo
La lógica CPoS de triple pool está implementada en `x/qca` y estos parámetros están en la cadena, pero **aún no están conectados a la producción de bloques, las recompensas, el slashing ni el recuento de gobernanza**. El slashing en vigor es el del módulo estándar `x/slashing` (véase [Staking, slashing, gobernanza, comisiones y EVM](#core-modules)). Véase [Mecanismo de consenso](/architecture/consensus-mechanism).
:::

La configuración (`qorechaind query qca config`):

| Parámetro                       | Valor               | Descripción                                           |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | Ajuste de génesis para la ponderación por reputación  |
| `min_reputation_score`          | `0.1`               | Puntuación mínima de reputación                       |
| `pool_classification_interval`  | `1000` bloques      | Bloques entre clasificaciones de pools                |
| `pool_weight_rpos`              | `0.40`              | Peso de propuesta del pool RPoS                       |
| `pool_weight_dpos`              | `0.35`              | Peso de propuesta del pool DPoS                       |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | Delegación mínima para el pool DPoS (10.000 QOR)    |
| `pool_rep_percentile_rpos`      | `70`                | Percentil de reputación para el pool RPoS             |
| `bonding_alpha`                 | `0.1`               | Parámetro de la curva de vinculación                  |
| `bonding_beta`                  | `1.0`               | Parámetro de la curva de vinculación                  |
| `bonding_phase_multiplier`      | `1.5`               | Multiplicador de fase de la curva de vinculación      |
| `slashing_base_rate`            | `0.01`              | Tasa base del slashing progresivo                     |
| `slashing_escalation_factor`    | `1.5`               | Factor de escalada del slashing progresivo            |
| `slashing_max_penalty`          | `0.33`              | Penalización máxima del slashing progresivo           |
| `slashing_decay_halflife`       | `100,000` bloques   | Semivida de decaimiento del slashing progresivo       |
| `qdrw_enabled`                  | `false`             | El recuento QDRW está deshabilitado                   |
| `qdrw_xqore_multiplier`         | `2.0`               | Peso de xQORE en la fórmula QDRW                      |
| `qdrw_rep_min_multiplier`       | `0.5`               | Límite inferior del multiplicador de reputación       |
| `qdrw_rep_max_multiplier`       | `2.0`               | Límite superior del multiplicador de reputación       |

---

## Módulo Burn (`x/burn`)

| Parámetro              | Valor                        | Descripción                                           |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | Fracción del colector de comisiones que se quema      |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | Comisión fija de quema por la creación de un contrato |
| `ai_service_burn_rate` | `0.50`                       | Fracción de las comisiones de servicios de IA que se quema |
| `bridge_burn_rate`     | `1.00`                       | Fracción de las comisiones del puente que se quema    |
| `failed_tx_burn_rate`  | `0.10`                       | Fracción del gas de transacciones fallidas que se quema (aplicada por la cadena desde v3.2.2) |
| `validator_share`      | `0.37`                       | Fracción distribuida a los validadores                |
| `treasury_share`       | `0.20`                       | Fracción enviada a la tesorería                       |
| `staker_share`         | `0.10`                       | Fracción distribuida a los stakers                    |
| `light_node_share`     | `0.03`                       | Fracción distribuida a los nodos ligeros              |
| `enabled`              | `true`                       | Indicador de activación del módulo                    |

La división de comisiones es **37 / 30 / 20 / 10 / 3** entre validadores, quema, tesorería, stakers y nodos ligeros; las fracciones deben sumar `1.00`. También existe un `milestone_burn_schedule`. Véase [Tokenomics](/architecture/tokenomics).

Los valores anteriores son los de la mainnet. La testnet (v3.3.0, leído el 14 de diciembre de 2026) tiene `gas_burn_rate` `0.10`, `validator_share` `0.40`, `staker_share` `0.12` y un `developer_share` adicional de `0.15` (que se paga al fondo comunitario mientras `developer_address` esté vacío, como lo está allí); además reparte la emisión por separado de las comisiones. Véase [Diferencias entre testnet y mainnet](#testnet-differences).

---

## Módulo xQORE (`x/xqore`)

:::caution Aún no disponible en la cadena
La contabilidad del módulo xQORE existe, pero **no hay ninguna transacción de bloqueo ni de desbloqueo** en ninguna de las dos redes: actualmente no se puede bloquear ningún QOR y no se ha acuñado ningún xQORE. Solo existen consultas de lectura (`GET /qorechain/xqore/v1/params`, `/position/{address}` y `/totals`, y `qorechaind query xqore`), y los totales son cero (comprobado el 11 de diciembre de 2026). Los valores siguientes son la configuración de génesis.
:::

| Parámetro                 | Valor                  | Descripción                                          |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | Multiplicador de poder de voto para los titulares de xQORE |
| `min_lock_amount`         | `1,000,000 uqor`       | Cantidad mínima a bloquear (1 QOR)                   |
| `penalty_burn_rate`       | `0.0`                  | Fracción de las penalizaciones de salida que se quema (todas se redistribuyen) |
| `rebase_interval`         | `100` bloques          | Bloques entre eventos de rebase PvP                  |
| `enabled`                 | `true`                 | Indicador de activación del módulo                   |

Penalizaciones de salida: 50 % (bloqueo inferior a 30 días), 35 % (30–90 días), 15 % (90–180 días), 0 % (más de 180 días). Multiplicadores de bloqueo: 1.0 / 1.2 / 1.4 / 1.7 / 2.0 a 0 / 90 / 180 / 365 / 730 días.

---

## Módulo Inflation (`x/inflation`)

| Parámetro              | Valor                   | Descripción                                           |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule` (heredado) o `fixed` (desde v3.1.94)        |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86.000 QOR) | Acuñado por época en modo fijo (16.239 QOR antes de la propuesta de gobernanza 10, del 19 de octubre de 2026) |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590.000.000 QOR) | Techo acumulado estricto (114.285.714 QOR antes de la propuesta 10) |
| `epoch_length`         | `43,200` bloques        | Bloques por época (unas 57,6 horas con bloques de ≈4,8 s) |
| `schedule`             | 17,5 %, 11 %, 7 %, 7 %, 2 % | Tasas heredadas por año, sin uso en modo fijo     |
| `enabled`              | `true`                  | Indicador de activación del módulo                    |

El módulo acuña esta emisión en el colector de comisiones hasta alcanzar el tope. La primera época con 86.000 QOR comienza en el bloque 3,672,000. El 23 de octubre de 2026 (época 86) se habían acuñado 105.420.896,21 QOR y quedaban 484.579.103,79 QOR bajo el tope (`GET /qorechain/inflation/v1/epoch_info`). Véase [Tokenomics](/architecture/tokenomics#supply-and-emission).

---

## Módulo RL Consensus (`x/rlconsensus`)

El módulo `x/rlconsensus` implementa **PRISM**, la capa de optimización por aprendizaje por refuerzo. En la mainnet está en modo de observación: no se carga ningún peso de política, por lo que no ajusta nada, y los cuatro mensajes de control de PRISM están desactivados por el disyuntor (véase [Estado del disyuntor](#circuit-breaker)). En la testnet el agente funciona en **modo sombra** con una pequeña política de demostración cargada: observa cada 10 bloques y registra una acción propuesta sin cambiar ningún valor. La tabla muestra los valores de la mainnet; la testnet difiere solo en `agent_mode` (`0`, sombra). Ambas redes los sirven por REST (`GET /qorechain/rlconsensus/v1/params`, desde v3.2.6; la mainnet respondió 200 con los valores siguientes el 4 de noviembre de 2026). El agente de la mainnet no ha dado ningún paso (`total_steps` `0`).

| Parámetro                        | Valor          | Descripción                                                   |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | Indicador de activación del módulo                            |
| `observation_interval`           | `10`           | Bloques entre muestras de observación de PRISM                |
| `agent_mode`                     | `1` (conservador) | Modo del agente: 0=sombra, 1=conservador, 2=autónomo, 3=en pausa |
| `max_change_conservative`        | `0.10`         | Cambio máximo de parámetro por acción en modo conservador     |
| `max_change_autonomous`          | `0.25`         | Cambio máximo de parámetro por acción en modo autónomo        |
| `circuit_breaker_window`         | `50`           | Ventana del disyuntor                                         |
| `circuit_breaker_threshold`      | `0.50`         | Umbral del disyuntor                                          |
| `reward_weight_throughput`       | `0.30`         | Peso de recompensa para el rendimiento                        |
| `reward_weight_finality`         | `0.25`         | Peso de recompensa para la finalidad                          |
| `reward_weight_decentralization` | `0.20`         | Peso de recompensa para la descentralización                  |
| `reward_weight_mev`              | `0.15`         | Peso de recompensa para MEV                                   |
| `reward_weight_failed_txs`       | `0.10`         | Peso de recompensa para las transacciones fallidas            |
| `default_block_time_ms`          | `5000`         | Tiempo de bloque predeterminado en la línea base de observación (no es el tiempo de bloque real) |
| `default_base_gas_price`         | `100`          | Precio base de gas predeterminado en la línea base de observación |
| `default_validator_set_size`     | `100`          | Tamaño predeterminado del conjunto de validadores en la línea base de observación |

---

## Módulo Bridge (`x/bridge`)

:::caution No está en vivo
Las 37 configuraciones de cadena están en estado `pending` en ambas redes y no se ha creado ninguna operación de puente. La mainnet no tiene ningún validador de puente ni ningún canal IBC. La testnet tiene tres validadores de puente registrados para pruebas y diez canales de transferencia ICS-20 abiertos hacia redes de prueba públicas (comprobado el 11 de diciembre de 2026). Véase [Arquitectura del puente](/architecture/bridge-architecture).
:::

`GET /qorechain/bridge/v1/config`:

| Parámetro                  | Valor                       | Descripción                                       |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | Validadores requeridos para el conjunto de atestación |
| `attestation_threshold`    | `7`                         | Atestaciones requeridas                           |
| `challenge_period_secs`    | `86400`                     | Periodo de desafío (24 horas)                     |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100.000 QOR) | Las transferencias por encima de este valor esperan el periodo de desafío |
| `enabled`                  | `true`                      | Indicador de activación del módulo                |

Los ajustes por cadena (`min_confirmations`, `max_single_transfer`, `daily_limit`) residen en la configuración de cada cadena, no en los parámetros del módulo.

---

## Módulo Multilayer (`x/multilayer`)

| Parámetro                      | Valor            | Descripción                                       |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10` (testnet: `64`) | Número máximo de sidechains registradas       |
| `max_paychains`                | `50`             | Número máximo de paychains registradas            |
| `min_anchor_interval`          | `100`            | Intervalo mínimo de anclaje (bloques)             |
| `max_anchor_interval`          | `1000`           | Intervalo máximo de anclaje (bloques)             |
| `default_challenge_period`     | `86400` s        | Periodo de desafío predeterminado (1 día)         |
| `min_sidechain_stake`          | `1,000,000,000`  | Stake mínimo para registrar una sidechain (1.000 QOR) |
| `min_paychain_stake`           | `100,000,000`    | Stake mínimo para registrar una paychain (100 QOR)    |
| `routing_enabled`              | `true`           | Enrutamiento entre capas habilitado               |
| `routing_confidence_threshold` | `0.6`            | Umbral de confianza para el enrutamiento automático |
| `cross_layer_fee_bundling`     | `true`           | Un solo pago de comisión puede cubrir varias capas |

---

## Módulo Cross-VM (`x/crossvm`)

| Parámetro             | Valor   | Descripción                                    |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | Tamaño máximo de mensaje cross-VM en bytes (64 KB) |
| `max_queue_size`      | `1000`  | Máximo de mensajes pendientes en la cola cross-VM |
| `queue_timeout_blocks`| `100`   | Bloques antes de que expire un mensaje pendiente |
| `enabled`             | `true`  | Indicador de activación del módulo             |
| `bridge_allowed_targets` | `[]` (vacía) en la mainnet; en la testnet, ocho entradas `cosmwasm:qor1...` y una entrada `svm:`, el programa System `svm:11111111111111111111111111111111` (leído el 11 de diciembre de 2026; la lista cambia con la gobernanza) | Lista de contratos de destino que el puente cross-VM puede llamar, gestionada por la gobernanza (v3.2.5); una lista vacía no permite ninguno |
| `bridge_target_pins` | vacío en la mainnet; una entrada por contrato fijado en la testnet | Vincula una entrada de la lista de permitidos al código que debe ejecutar el contrato |
| `max_pending_per_sender` | `100` | Máximo de llamadas en cola que un remitente puede tener pendientes |
| `max_cosmos_tx_gas` | `50000000` | Límite máximo de gas que puede declarar una transacción del carril Cosmos |
| `record_retention_blocks` | `100000` | Cuánto tiempo se conservan los registros de llamadas en cola ya terminadas |
| `max_block_wasm_gas` | `3000000` | Presupuesto de ejecución de QoreChain Native por bloque |
| `max_tx_wasm_share_bps` | `5000` | Parte de ese presupuesto que puede usar una transacción (puntos básicos) |
| `max_block_level_wasm_gas` | `10000000` | Límite para una llamada a un contrato hecha fuera de una transacción |
| `queue_wasm_reserve_bps` | `2500` | Parte del presupuesto del bloque reservada para la cola |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | Uso del presupuesto por encima del cual sube el factor de congestión, y su techo (`wasm_congestion_factor_micro` indica el factor actual; `1000000` es 1.0) |
| `max_block_upload_bps` | `5000` | Reserva para subida de código por bloque, como parte del presupuesto de transacciones |
| `max_queue_timeouts_per_block` | `100` | Máximo de llamadas en cola que caducan en un bloque |

En la testnet, la propuesta de gobernanza 32 (aprobada el 3 de noviembre de 2026) activó el precompile del puente de EVM a QoreChain Native en `0x...0901` y rellenó la lista de permitidos; está probado, consulte [Historial de versiones](/appendix/version-history#v327). Desde v3.2.10 el puente de la testnet también alcanza programas SVM de la lista de permitidos (consulte [De EVM a SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `MsgCrossVMCall` sigue desactivado en la mainnet por el disyuntor y no está en la lista de la testnet (ambas listas leídas el 29 de noviembre de 2026). Las direcciones que existen se enumeran en [Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what). Desde v3.2.5 ambas redes sirven estos valores por REST (`GET /qorechain/crossvm/v1/params`); antes de v3.2.5 la mainnet respondía 501.

---

## Módulo SVM (`x/svm`)

Valores de génesis:

| Parámetro               | Valor        | Descripción                                  |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | Tamaño máximo del binario del programa en bytes (10 MB) |
| `max_account_data_size` | `10485760`   | Tamaño máximo de los datos de cuenta en bytes (10 MB) |
| `compute_budget_max`    | `1400000`    | Máximo de unidades de cómputo por transacción (1,4M) |
| `lamports_per_byte`     | `3480`       | Coste de renta por byte en lamports          |
| `rent_exemption_multi`  | `2.0`        | Años de renta requeridos para la exención    |
| `enabled`               | `true`       | Indicador de activación del módulo           |
| `svm_slot_offset`       | `0`          | Desplazamiento de slot                       |
| `default_sig_scheme`    | `0`          | Esquema de firma predeterminado              |
| `max_cpi`               | `4`          | Profundidad máxima de invocación entre programas (cross-program invocation) |

La tabla muestra los valores de génesis. El 29 de noviembre de 2026 `GET /qorechain/svm/v1/params` mostraba `enabled` `false` en la mainnet, donde el carril de transacciones SVM está cerrado, y `enabled` `true` en la testnet, donde está abierto (véase [Redes](/appendix/networks)).

Ambas redes informan también de límites sobre el valor que el SVM retiene y mueve. El 14 de diciembre de 2026:

| Parámetro | Mainnet | Testnet | Descripción |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000` (10,000 QOR) | Tope de uqor que retiene la cuenta de módulo del SVM; `0` es sin tope |
| `max_custody_hard_uqor` | `0` | `1000000000000` (1,000,000 QOR) | Techo absoluto de ese mismo saldo; `0` es sin techo |
| `max_account_excess_uqor` | `0` | `10000000000` (10,000 QOR) | Tope de lo que una cuenta retiene por encima de su mínimo exento de renta; `0` es sin tope |

La testnet (v3.3.0) informa de más campos: `deploy_mode` (`PERMISSIONLESS`), `xvm_link_allow_upgradeable` (`true`), `xvm_bridge_any_cpi` (`false`) y límites de valor por transacción, por firmante, de toda la cadena y por ventana, todos `0` (sin límite). El carril SVM de la mainnet está cerrado.

---

## Módulo RDK (`x/rdk`)

`qorechaind query rdk config`:

| Parámetro                   | Valor                | Descripción                                   |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100` (testnet: `200`) | Máximo de rollups registrados               |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| Stake mínimo del operador (10.000 QOR)        |
| `rollup_creation_burn_rate` | `0.01`               | Fracción del stake de creación que se quema (1 %) |
| `default_challenge_window`  | `604,800` s (testnet: `3,600` s) | Ventana de desafío predeterminada (7 días; 1 hora en la testnet) |
| `max_da_blob_size`          | `2,097,152`          | Tamaño máximo de blob de DA en bytes (2 MB)   |
| `blob_retention_blocks`     | `432,000`            | Bloques durante los que se retienen los blobs de DA (unos 24 días con bloques de ≈4,8 s) |
| `max_batches_per_block`     | `10`                 | Máximo de lotes procesados por bloque         |

Los mismos valores se sirven por REST en `GET /qorechain/rdk/v1/params` en ambas redes desde v3.2.5 (comprobado el 30 de octubre de 2026). Desde v3.2.5 estos parámetros del RDK los cambia la gobernanza. No se ha creado ningún rollup en la mainnet; la testnet tiene rollups (30 listados, 27 de ellos activos, el 11 de diciembre de 2026).

---

## Módulo FairBlock (`x/fairblock`)

Valores de génesis. `GET /qorechain/fairblock/v1/config` responde en ambas redes y mostró los mismos valores el 11 de diciembre de 2026:

| Parámetro            | Valor   | Descripción                                 |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | El cifrado tIBE de FairBlock está deshabilitado |
| `tibe_threshold`     | `5`     | Mínimo de fragmentos de clave de descifrado requeridos |
| `decryption_delay`   | `3`     | Bloques tras la finalización antes del descifrado |
| `max_encrypted_size` | `65536` | Tamaño máximo de la carga útil cifrada en bytes |

---

## Módulo Gas Abstraction (`x/gasabstraction`)

Configuración de génesis (`enabled = true`, `native_denom = uqor`):

| Denom del token | Tasa de conversión | Descripción            |
| --------------- | ------------------ | ---------------------- |
| `uqor`          | `1.0`              | Token nativo QOR (1:1) |
| `ibc/USDC`      | `1.0`              | USDC puenteado vía IBC |
| `ibc/ATOM`      | `10.0`             | ATOM puenteado vía IBC |

La tasa de conversión es la que se usa al convertir una comisión pagada en ese token.

:::note Ningún token de comisión IBC aceptado
No hay ningún canal IBC abierto en la mainnet, por lo que no puede existir allí ningún `ibc/USDC` ni `ibc/ATOM`. La testnet tiene canales IBC, pero su lista de tokens aceptados también es solo `uqor` (la lista en vivo en ambas redes contiene únicamente `uqor`). Las comisiones se pagan en `uqor`.
:::

---

## Módulo Light Node (`x/lightnode`)

| Parámetro                | Valor              | Descripción                                          |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | Comisión para registrar un nodo ligero         |
| `heartbeat_interval`     | `1000` bloques     | Bloques entre latidos requeridos (unos 80 minutos con bloques de ≈4,8 s) |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1.000 QOR) | Stake mínimo delegado por el operador  |
| `reward_share`           | `0.03`             | Parte del colector de comisiones reservada para los nodos ligeros |
| `min_uptime_for_rewards` | `0.80`             | Fracción mínima de disponibilidad para ser elegible a recompensas |
| `max_light_nodes`        | `10,000`           | Máximo de nodos ligeros registrados                  |
| `heartbeat_grace_period` | `100` bloques      | Periodo de gracia para un latido tardío              |

La contabilidad de recompensas está en vivo. `GET /qorechain/lightnode/v1/reward_pool` informa del pool (`balance`, `reserved`, `outstanding`, `payable`, `distributable`) y del límite de recompensa por nodo. Desde v3.2.3 el límite es `max_reward_per_month_per_node`, **2.000 QOR (`2000000000` uqor) por nodo cada 30 días**, prorrateado por tiempo de bloque y escalado según la disponibilidad del nodo; el valor anterior por bloque (`max_reward_per_block_per_node`, `1713` uqor) sigue apareciendo en el informe. El 11 de diciembre de 2026 el pool de la mainnet tenía una reserva de unos 10.325,9 QOR (`reserved`). El registro está abierto y sujeto a licencia: en esa fecha se habían concedido doce licencias `lightnode_operator` en cada red y había cuatro nodos ligeros registrados en cada una (tres de ellos activos en la mainnet) (`GET /qorechain/license/v1/holders/lightnode_operator`, `GET /qorechain/lightnode/v1/stats`). Véase [Nodo ligero](/light-node/overview#reward-program-status) y [Tokenomics](/architecture/tokenomics#stranded-and-reserve).

---

## Módulo AMM (`x/amm`)

| Parámetro               | Valor                         | Descripción                         |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | Comisión de swap (0,30 %)           |
| `protocol_fee_bps`      | `10`                          | Parte de la comisión de protocolo (0,10 %) |
| `min_liquidity`         | `1000`                        | Liquidez mínima                     |
| `max_pools_per_creator` | `50`                          | Máximo de pools por creador         |
| `lp_token_decimals`     | `6`                           | Decimales de visualización de las participaciones LP (las participaciones son entradas de un libro mayor, no tokens) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | Comisión por crear un pool          |
| `max_swap_impact_bps`   | `500`                         | Impacto máximo en el precio de un swap (5 %) |
| `enabled`               | `true`                        | Indicador de activación del módulo  |

La mainnet no tiene ningún pool; la testnet tiene pools (7 el 11 de diciembre de 2026). `MsgPausePool` / `MsgResumePool` están desactivados en la mainnet.

---

## Cuentas inteligentes (`x/abstractaccount`)

:::caution Desactivado en la mainnet
En la mainnet `enabled` es `false` (en la testnet está en `true`, comprobado el 27 de octubre de 2026): registrar un autenticador, ejecutar a través de uno y crear una cuenta inteligente se rechazan mientras esté desactivado. Consulte `GET /qorechain/abstractaccount/v1/config` antes de construir sobre estas funciones.
:::

| Parámetro             | Valor    | Descripción                      |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false` (testnet: `true`) | Indicador de activación del módulo |
| `max_session_keys`    | `10`     | Máximo de claves de sesión por cuenta |
| `max_spending_rules`  | `5`      | Máximo de reglas de gasto        |
| `default_session_ttl` | `86400` s| Duración predeterminada de la clave de sesión |

---

## Módulo de staking con bloqueo temporal (`x/stakingtier`)

`GET /qorechain/stakingtier/v1/params`, leído el 14 de diciembre de 2026; igual en ambas redes:

| Parámetro | Valor | Descripción |
| --- | --- | --- |
| `enabled` | `true` | Indicador de activación del módulo |
| `lock_tiers` | 3, 6 y 12 meses | Plazos de bloqueo |
| `min_lock_amount` | `10000000` uqor (10 QOR) | Importe mínimo de un bloqueo |
| `early_unlock_penalty_bps` | `500` (5%) | Penalización quemada cuando un bloqueo se termina antes de tiempo |

La respuesta incluye también ajustes de bonificación, que no son una rentabilidad prometida y la gobernanza puede cambiarlos. Véase [Staking con bloqueo temporal](/user-guide/staking-and-delegation#time-locked-staking).

---

## Staking, slashing, gobernanza, comisiones y EVM {#core-modules}

Módulos estándar del Cosmos SDK y de EVM, todos leídos en vivo en la mainnet el 27 de octubre de 2026 (sin cambios respecto a las lecturas anteriores). La testnet coincide salvo en los periodos de votación de gobernanza, los precompiles de EVM activos y el permiso de instanciación de QoreChain Native (véase [Diferencias entre testnet y mainnet](#testnet-differences)).

| Módulo | Parámetro | Valor |
| --- | --- | --- |
| Staking | `unbonding_time` | 1,814,400 s (21 días) |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| Slashing | `signed_blocks_window` | 10,000 bloques (unas 13 horas con bloques de ≈4,8 s) |
| | `min_signed_per_window` | 5 % (un validador que firme menos del 5 % de la ventana es encarcelado) |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | 1 % |
| | `slash_fraction_double_sign` | 5 % |
| Gobernanza | `min_deposit` | 10,000,000 uqor (10 QOR) |
| | `max_deposit_period` / `voting_period` | 172,800 s (2 días) cada uno |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| Distribución | `community_tax` | 0.02 |
| Mercado de comisiones | `min_gas_price` | 0.1 uqor por gas |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| Block | `max_gas` (leído el 11 de diciembre de 2026) | 500,000,000 |
| EVM | límite de gas por transacción (`GET /qorechain/pqc/v1/evm_limits`, leído el 11 de diciembre de 2026) | 16,777,216 en ambas redes (mainnet leído el 22 de diciembre de 2026 tras v3.3.0; antes era 30,000,000) |
| EVM | `precompile_input_max_bytes` (misma ruta, leído el 14 de diciembre de 2026) | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor` (18 decimales) |
| | acceso para crear / llamar contratos | sin permisos |
| | `active_static_precompiles` | vacío en la mainnet (no hay ningún precompile de EVM activo; la testnet tiene doce activos, véase más abajo) |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## Estado del disyuntor {#circuit-breaker}

La cadena puede desactivar tipos de mensaje concretos con el disyuntor (circuit breaker) del Cosmos SDK, controlado por la cuenta de operaciones de la fundación y por la gobernanza. Un tipo de mensaje desactivado es rechazado por el ante handler en todos los carriles. La lista en vivo está en `GET /cosmos/circuit/v1/disable_list`.

**Mainnet (29 de noviembre de 2026, 17 entradas):** `MsgGrant` de authz; creación de cuentas de vesting (`MsgCreateVestingAccount`, `MsgCreatePermanentLockedAccount`, `MsgCreatePeriodicVestingAccount`); QoreChain Native `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2`; AMM `MsgPausePool`, `MsgResumePool`; `crossvm.MsgCrossVMCall`; `multilayer.MsgUpdateLayerStatus`; `pqc.MsgDeprecateAlgorithm`, `pqc.MsgDisableAlgorithm`; y los cuatro mensajes de control de PRISM (`MsgSetAgentMode`, `MsgUpdatePolicy`, `MsgUpdateRewardWeights`, `MsgResumeAgent`). El carril EVM (`MsgEthereumTx`) está **abierto**: estuvo desactivado del 16 al 25 de septiembre y se reabrió con la actualización v3.2.0.

**Testnet (29 de noviembre de 2026, 1 entrada):** `MsgStoreCode` de QoreChain Native (subida de contratos). La instanciación no está desactivada allí. Anteriormente, el 7 de noviembre de 2026, la lista contenía además `MsgExecuteProgram` de SVM (pausado por la propuesta de gobernanza 31 de la testnet).

Todo tipo de mensaje que no figure en la lista de una red está habilitado allí, incluidos los mensajes estándar de bank, staking, gobernanza, distribución y de registro de `x/pqc`. En la mainnet la lista incluye `MsgGrant` de authz. La lista está controlada por la gobernanza y puede cambiar; consúltela siempre.

---

## Diferencias entre testnet y mainnet {#testnet-differences}

Leído en vivo el 27 de octubre de 2026 y vuelto a comprobar el 30 de octubre de 2026 tras la actualización v3.2.5; las rutas, las tablas de parámetros citadas arriba, el número de entradas del disyuntor, la lista de precompiles y la propuesta se volvieron a leer en la mainnet el 4 de noviembre de 2026 tras v3.2.6. La mainnet `qorechain-vladi` ejecuta **v3.3.0** (desde la altura 4,881,500, 22 de diciembre de 2026, propuesta de gobernanza 22; v3.2.10 se aplicó en la altura 4,653,500 el 9 de diciembre de 2026 por la propuesta de gobernanza acelerada 21, v3.2.9 se aplicó en la altura 4,420,000 el 26 de noviembre de 2026, v3.2.8 se aplicó en la altura 4,273,000 el 18 de noviembre de 2026, v3.2.7 se aplicó en la altura 4,164,600 el 12 de noviembre de 2026, v3.2.6 en la altura 4,020,000 el 4 de noviembre de 2026, v3.2.5 se aplicó en la altura 3,906,833 el 29 de octubre de 2026 y v3.2.4 en la altura 3,742,566 el 23 de octubre de 2026). La testnet `qorechain-diana` ejecuta **v3.3.0** desde la altura 11,529,500 (8 de diciembre de 2026, propuesta acelerada de testnet 73), once días por delante de la mainnet: v3.2.4 llegó a ella en la altura 8,337,253 (19 de octubre de 2026), v3.2.5 en la altura 8,890,800 (26 de octubre), v3.2.6 en la altura 8,970,638 (27 de octubre), v3.2.7 en la altura 9,594,600 (6 de noviembre), v3.2.8 en la altura 9,929,500 (12 de noviembre), v3.2.9 en la altura 10,424,000 (20 de noviembre), v3.2.10 en la altura 10,654,800 (24 de noviembre) y v3.3.0 en la altura 11,529,500 (8 de diciembre). Los valores de la testnet en la tabla se volvieron a leer el 7 de noviembre de 2026 (lista de precompiles, disyuntor, lista de permitidos cross-VM); el disyuntor y la lista de permitidos cross-VM se volvieron a leer en ambas redes, junto con el indicador `enabled` de SVM, el 29 de noviembre de 2026; el resto de la columna de la testnet procede de lecturas anteriores. La testnet es una red de preproducción que recibe cada versión primero y está ajustada para pruebas, por lo que los valores siguientes difieren de los de la mainnet. Además del ajuste de la testnet y de las decisiones de gobernanza, la testnet lleva las novedades de v3.2.7 y v3.2.8, que también están en la mainnet (v3.2.7 desde el 12 de noviembre de 2026, v3.2.8 desde el 18 de noviembre de 2026; listadas en [Historial de versiones](/appendix/version-history#v328)). El 19 de noviembre de 2026 el disyuntor de la mainnet seguía pausando los mensajes de la tabla anterior, por lo que las novedades de contratos y cross-VM que los necesitan siguen pausadas en la mainnet por ahora. Los valores de staking, slashing, distribución, fee-market, ERC-20, AMM, nodos ligeros, puente, abstracción de gas y staking con bloqueo temporal que figuran en esta página se compararon uno por uno en versiones anteriores y coincidían; la testnet en v3.3.0 tiene campos de parámetros adicionales que esta tabla no incluye.

| Área | Mainnet | Testnet |
| ---- | ------- | ------- |
| Periodos de votación de gobernanza | `voting_period` 172,800 s (2 días); `expedited_voting_period` 86,400 s (1 día) | `voting_period` 14,400 s (4 horas); `expedited_voting_period` 3,600 s (1 hora). Los depósitos, el quórum y los umbrales son los mismos |
| `x/inflation` | `emission_mode` `fixed`; `fixed_epoch_emission` 86.000 QOR; `max_total_emission` 590.000.000 QOR; `target_apy_bps` `0` | `emission_mode` `target_apy`; `target_apy_bps` `2000`; `fixed_epoch_emission` 16.239 QOR; `max_total_emission` 3,950,390,341,362,112,750 uqor, ya alcanzado (`remaining_emission` `0` en `/qorechain/inflation/v1/epoch_info`, por lo que la testnet no acuña nada más) |
| Límites y origen de la emisión | no se informa | `min_epoch_emission` 100,000 QOR y `max_epoch_emission` 161,795 QOR por época; `emission_source` `mint` (leído el 14 de diciembre de 2026) |
| Precompiles estáticos activos de EVM | ninguno (`[]`) | doce (leído el 14 de diciembre de 2026): `0x...0100`, `0x...0400`, los precompiles estándar de staking (`0x...0800`), distribución (`0x...0801`), ICS-20 (`0x...0802`), bank (`0x...0804`), gobernanza (`0x...0805`) y slashing (`0x...0806`) (añadidos por la propuesta de gobernanza 78 de la testnet, 13 de diciembre de 2026), el puente cross-VM en `0x...0901` (activo desde la propuesta 32 de la testnet, con una lista de permitidos de contratos revisados), el precompile de parámetros de PRISM en `0x...0C01` y los precompiles en `0x...0a01` y `0x...0a02` |
| Agente PRISM (`x/rlconsensus`) | Modo de observación, sin política cargada; mensajes de control desactivados | Modo sombra con una política de demostración (establecida por la gobernanza de la testnet); `GET /qorechain/rlconsensus/v1/...` responde en ambas redes desde v3.2.6 |
| Cuentas inteligentes (`x/abstractaccount`) | `enabled` `false` | `enabled` `true` |
| RDK (`x/rdk`) | `max_rollups` 100; `default_challenge_window` 604,800 s | `max_rollups` 200; `default_challenge_window` 3,600 s |
| Multilayer (`x/multilayer`) | `max_sidechains` 10 | `max_sidechains` 64 |
| Permiso de instanciación de QoreChain Native | `Nobody` | `Everybody` (la subida de código sigue en `Nobody` en ambas) |
| Disyuntor | 17 entradas (29 de noviembre de 2026, véase arriba), incluidos `MsgCrossVMCall`, `MsgInstantiateContract`, `MsgInstantiateContract2` y `MsgGrant` de authz | 1 entrada (29 de noviembre de 2026): `MsgStoreCode` de QoreChain Native |
| Carril de transacciones SVM (`x/svm` `enabled`, 29 de noviembre de 2026) | `false` (cerrado) | `true` (abierto) |
| Rutas de parámetros por REST | Igual que la testnet: `/qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/params`, `/qorechain/reputation/v1/params`, `/qorechain/crossvm/v1/params` y `/qorechain/rdk/v1/params` respondieron todas 200 el 4 de noviembre de 2026 | Las mismas rutas responden |
| Tiempo de bloque y validadores | unos 4,8 s; 8 validadores bonded | unos 1,5 s; 4 validadores bonded |
| Firmas de bloque de los validadores | Ed25519 y, junto a ella, ML-DSA-65 desde el bloque 4,924,700 (24 de diciembre de 2026); obligatoria desde ese bloque | Ed25519 y, desde el bloque 11,572,700 (9 de diciembre de 2026), una firma ML-DSA-65 obligatoria junto a ella |
| Reparto de comisiones (validadores / quema / tesorería / stakers / nodos ligeros / desarrolladores), leído el 11 de diciembre de 2026 | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| Reparto de la emisión (por stake / fijo por validador / tesorería / nodos ligeros / quema), leído el 14 de diciembre de 2026 | sigue el reparto de comisiones | 77 / 10 / 10 / 3 / 0 |
| Límite de gas EVM por transacción | 16,777,216 (30,000,000 antes de v3.3.0) | 16,777,216 |
| Primer registro de clave poscuántica | prueba de posesión obligatoria (desde v3.3.0, altura 4,881,500) | prueba de posesión obligatoria |
| Tokens de prueba | ninguno | fUSD, fETH y fBTC (véase [Faucet](/dashboard/faucet#fest-tokens)) |

Ambas redes incluyen las novedades de v3.2.4: el módulo opcional de staking con bloqueo temporal `x/stakingtier` (49 módulos en lugar de 48; `GET /qorechain/stakingtier/v1/params`, bloqueo mínimo de 10 QOR, penalización por desbloqueo anticipado del 5 %), una decimotercera fuente de quema registrada (`staking_tier_penalty`; v3.2.8 añadió una decimocuarta, `rollup_slash`), campos adicionales de reporte del pool de recompensas de nodos ligeros con un límite de recompensa que comienza con el propio registro del nodo, el indicador `possession_proven` en las cuentas PQC (la prueba de posesión siguió siendo opcional para las claves de cuenta hasta v3.3.0 y es obligatoria para las claves de validadores del puente), la ventana de desafío de RDK contada en tiempo de bloque y las consultas `protocol_features` y `auth_nonce`. Véase [Staking y delegación](/user-guide/staking-and-delegation#time-locked-staking). Las novedades de v3.2.6 se resumen en el [Historial de versiones](/appendix/version-history#v326).
