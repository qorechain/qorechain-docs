---
slug: /architecture/multilayer-architecture
title: Arquitectura Multicapa
sidebar_label: Arquitectura Multicapa
sidebar_position: 5
---

# Arquitectura Multicapa

QoreChain implementa una **arquitectura jerárquica de cadenas de 4 niveles** a través del módulo `x/multilayer`. La cadena principal actúa como la raíz de liquidación y de confianza, mientras que las capas subsidiarias (sidechains, paychains y rollups) gestionan cargas de trabajo especializadas con diferentes compromisos de rendimiento y seguridad.

:::caution Capacidad en fase temprana
El módulo está desplegado en la mainnet (versión de cadena **v3.3.0** desde el 22 de diciembre de 2026, después de v3.2.10 desde el 9 de diciembre de 2026) y en la testnet (**v3.3.0** desde el 8 de diciembre de 2026). **No existe ninguna capa ni ningún ancla en la mainnet** (comprobado el 11 de diciembre de 2026: `GET /qorechain/multilayer/v1/layers` devuelve allí una lista vacía). La testnet tiene capas y anclas; consulta la misma ruta para ver la lista actual. Todo lo que sigue describe el módulo tal como está construido; los parámetros son los valores vigentes. En la mainnet el mensaje `MsgUpdateLayerStatus` está actualmente desactivado por el interruptor de circuito (consulta [Parámetros de la cadena](/appendix/chain-parameters#circuit-breaker)); en la testnet no lo está.
:::

---

## Visión General del Sistema

La jerarquía de 4 niveles que se muestra a continuación presenta la cadena principal como la raíz de liquidación y de confianza, con tres tipos de capas subsidiarias que anclan sus raíces de estado de vuelta a ella mediante Esquemas de Compromiso Jerárquico (HCS).

```mermaid
flowchart TD
    M["MAIN CHAIN<br/>Settlement + Routing<br/>Full CPoS, post-quantum<br/>account signatures<br/>QCAI routing engine"]
    M --> S["SIDECHAINS<br/>Compute<br/>3-10 validators<br/>1,000 QOR min"]
    M --> P["PAYCHAINS<br/>MicroTX<br/>500ms blocks<br/>100 QOR min"]
    M --> R["ROLLUPS<br/>App-Specific<br/>4 settlement modes<br/>10,000 QOR min"]
    S -. state anchors (HCS) .-> M
    P -. state anchors (HCS) .-> M
    R -. state anchors (HCS) .-> M
```

```
                    +---------------------------+
                    |       MAIN CHAIN          |
                    |  (Settlement + Routing)   |
                    |  Full CPoS consensus      |
                    |   Dilithium-5 account sigs |
                    |  QCAI routing engine       |
                    +------+------+------+------+
                           |      |      |
              +------------+      |      +------------+
              |                   |                    |
    +---------v--------+ +-------v--------+ +---------v---------+
    |   SIDECHAINS     | |   PAYCHAINS    | |     ROLLUPS       |
    |  (Compute)       | |  (MicroTX)     | |  (App-Specific)   |
    |  3-10 validators | |  500ms blocks  | |  4 settlement     |
    |  1,000 QOR min   | |  100 QOR min   | |    modes          |
    |  Max: 10         | |  Max: 50       | |  10,000 QOR min   |
    +------------------+ +----------------+ |  Max: 100 (x/rdk) |
                                            +-------------------+
```

---

## Tipos de Capa

### Cadena Principal

La cadena principal es la raíz de confianza para todo el ecosistema de QoreChain.

| Propiedad           | Valor                                                                          |
| ------------------- | ------------------------------------------------------------------------------ |
| Consenso            | Consenso de QoreChain (ver [Mecanismo de Consenso](/architecture/consensus-mechanism) para lo que está conectado hoy) |
| Seguridad           | Firmas de cuenta poscuánticas (Dilithium-5); firmas de bloque de los validadores con ML-DSA-65 junto a Ed25519 |
| Función             | Capa de liquidación, almacenamiento de anclas de estado, motor de enrutamiento QCAI, raíz de confianza |
| Tiempo de bloque    | Depende de la red: unos 4,8 segundos en la mainnet y unos 1,5 segundos en la testnet (medido el 11 de diciembre de 2026) |

Todas las capas subsidiarias anclan periódicamente sus raíces de estado a la cadena principal mediante Esquemas de Compromiso Jerárquico (HCS).

### Sidechains

Las sidechains gestionan **operaciones de cómputo intensivo** como protocolos DeFi, motores de videojuegos y procesamiento de datos IoT.

| Parámetro                   | Valor             |
| --------------------------- | ----------------- |
| Validadores mínimos         | 3                 |
| Validadores máximos         | 10                |
| Stake mínimo del creador    | 1,000 QOR         |
| Sidechains activas máximas  | 10                |
| Dominios objetivo           | DeFi, Gaming, IoT |

### Paychains

Las paychains están optimizadas para **microtransacciones de alta frecuencia** con latencia mínima.

| Parámetro                   | Valor                                   |
| --------------------------- | --------------------------------------- |
| Tiempo de bloque objetivo   | 500 ms                                  |
| Paychains activas máximas   | 50                                      |
| Stake mínimo del creador    | 100 QOR                                 |
| Dominios objetivo           | Pagos, streaming, microtransacciones    |

### Rollups

Los rollups son **cadenas específicas de aplicación** desplegadas mediante el Rollup Development Kit (`x/rdk`). Cuando se crea un rollup, el RDK registra una capa para él en el módulo multilayer (como una capa de tipo `sidechain`, véase más abajo).

| Parámetro                | Valor                                       |
| ------------------------ | ------------------------------------------- |
| Modos de liquidación     | 4 (optimistic, zk, based, sovereign)        |
| Rollups registrados máximos | 100 (`max_rollups`; testnet 200); las capas de tipo sidechain están limitadas por `max_sidechains` (10 en la mainnet, 64 en la testnet), que también limita cuántos rollups pueden tener una capa anclable |
| Stake mínimo del creador | 10,000 QOR para el rollup, más 1,000 QOR de stake de registro de la capa (`min_sidechain_stake`) |
| Tipo de capa             | Los rollups registrados a través del RDK usan el tipo de capa `sidechain` (el tipo de capa `rollup` está definido pero todavía no lo usa `x/rdk`) |
| Dominios objetivo        | DeFi, Gaming, NFT, Enterprise               |

El despliegue y la configuración de rollups se tratan en detalle en el [Rollup Development Kit](/architecture/rollup-development-kit).

---

## Enrutamiento de Transacciones QCAI

El enrutador QCAI evalúa todas las capas activas para cada transacción entrante y selecciona el destino óptimo utilizando un modelo de puntuación ponderada de 4 factores.

### Fórmula de Puntuación

Cada capa candidata recibe una puntuación compuesta (cuanto más alta, mejor):

```
Score = w_congestion * (1 - Congestion) + w_capability * Capability + w_cost * (1 - Cost) + w_latency * (1 - Latency)
```

| Factor     | Peso   | Descripción                                                                 |
| ---------- | ------ | --------------------------------------------------------------------------- |
| Congestion | 0.30   | Nivel de carga actual (invertido: menor congestión = mayor puntuación)      |
| Capability | 0.40   | Qué tan bien se ajusta la capa a los requisitos de la transacción           |
| Cost       | 0.20   | Multiplicador de comisiones respecto a la cadena principal (invertido: menor coste = mayor puntuación) |
| Latency    | 0.10   | Tiempo esperado hasta la finalidad (invertido: menor latencia = mayor puntuación) |

### Umbral de Confianza

El enrutador requiere una puntuación de confianza mínima de **0.6** antes de enrutar una transacción a una capa subsidiaria. Si ninguna capa alcanza este umbral, la transacción se dirige por defecto a la cadena principal.

El remitente de la transacción puede proporcionar una sugerencia de capa preferida. Si la capa preferida obtiene al menos el 80% del umbral de confianza (es decir, 0.48), se acepta como el destino de enrutamiento.

### Heurísticas de Carga Útil

Cuando los metadatos detallados de la transacción no están disponibles, el enrutador utiliza el tamaño de la carga útil como señal de clasificación:

| Tamaño de Carga Útil | Capa Preferida  | Justificación                                |
| -------------------- | --------------- | -------------------------------------------- |
| &lt; 256 bytes       | Paychain        | Probablemente una transferencia simple o microtransacción |
| 256 - 1,024 bytes    | Main Chain      | Complejidad de transacción estándar          |
| > 1,024 bytes        | Sidechain       | Probablemente una interacción de contrato compleja |

---

## Esquemas de Compromiso Jerárquico (HCS)

Las capas subsidiarias comprometen periódicamente su estado a la cadena principal mediante **anclas de estado**. Cada ancla contiene una prueba criptográfica del estado de la cadena subsidiaria a una altura dada.

### Contenido del Ancla

| Campo                     | Descripción                                          |
| ------------------------- | ---------------------------------------------------- |
| `layer_id`                | Identificador de la capa subsidiaria                 |
| `layer_height`            | Altura de bloque en la cadena subsidiaria            |
| `state_root`              | Raíz Merkle del árbol de estado de la cadena subsidiaria |
| `validator_set_hash`      | Hash del conjunto de validadores que firmó el compromiso |
| `pqc_aggregate_signature` | Firma agregada Dilithium-5 sobre los datos del ancla |
| `transaction_count`       | Número de transacciones desde el último ancla        |
| `compressed_state_proof`  | Prueba comprimida de transición de estado            |

### Ids de capa y de rollup {#id-grammar}

Desde v3.2.2, un id de capa **nuevo** (y un id de rollup, que un rollup comparte con su capa) debe cumplir `^[a-z0-9][a-z0-9._-]{2,63}$`: de 3 a 64 caracteres, letras minúsculas, dígitos, `.`, `_` y `-`, empezando por una letra o un dígito. El keeper lo comprueba cuando se crea la capa, y una transacción que no lo cumple paga igualmente su comisión, así que valida los ids primero en el cliente. Los ids creados antes de v3.2.2 no se ven afectados.

### Envío de Anclas {#anchor-submission}

Las anclas se envían a la cadena principal mediante `MsgAnchorState`. El keeper valida el ancla según los siguientes pasos:

1. **La capa existe y está activa** — El keeper verifica que la capa existe en el estado y actualmente tiene el estado `active`.
2. **Intervalo mínimo de anclaje transcurrido** — El keeper comprueba que han transcurrido al menos `min_anchor_interval` bloques (por defecto: 100) desde el último ancla de esta capa.
3. **Firma agregada PQC** — El keeper garantiza que la firma agregada PQC está presente y es válida para los datos del ancla. La firma se comprueba con la clave ML-DSA-87 registrada del **creador de la capa**; se rechaza un ancla cuando el creador no tiene ninguna clave registrada.

Un **ancla de liquidación** escrita a través de `x/rdk` (un lote enviado con un `anchor_signature`, desde v3.2.2) es un caso especial: omite la comprobación del intervalo mínimo porque los lotes llegan en orden, puede anclar una capa que sigue en estado `proposed` (nada en la cadena promueve una capa que registró un rollup del RDK) y solo se acepta cuando quien la envía es el propio creador de la capa. La comprobación de la firma es la misma.

### Período de Impugnación

Cada ancla entra en un **período de impugnación** de **24 horas** (86,400 segundos, configurable por capa). Durante este período, cualquier parte puede disputar el ancla enviando una prueba de fraude mediante `MsgChallengeAnchor`. Si la prueba de fraude es válida, el ancla se invalida y el estado de la cadena subsidiaria se revierte al ancla anterior.

Una vez que el período de impugnación expira sin una disputa exitosa, el ancla se considera finalizada.

### Lectura de Anclas {#reading-anchors}

Las anclas son **legibles** a través del servicio de consulta de multilayer. Dos consultas exponen el estado del ancla tanto sobre gRPC como sobre REST:

* **`Anchor`** (`/qorechain/multilayer/v1/anchor/{layer_id}`) — devuelve el último ancla de estado para una capa.
* **`Anchors`** (`/qorechain/multilayer/v1/anchors/{layer_id}`) — devuelve el historial de anclas para una capa.

Cada ancla lleva una firma Dilithium-5 (ML-DSA-87) del creador de la capa. El mensaje firmado depende de la altura a la que se envía el ancla:

* **Desde v3.2.2 (altura 3,556,788 en la mainnet, altura 6,905,034 en la testnet): v2.** Cada campo de longitud variable lleva una longitud de 8 bytes big-endian, el id de la cadena forma parte del mensaje, y quedan cubiertos el número de transacciones y la prueba de estado comprimida:

```text
"qorechain-multilayer-anchor-v2"
‖ BE64(len(chain_id))            ‖ chain_id
‖ BE64(len(layer_id))            ‖ layer_id
‖ BE64(layer_height)
‖ BE64(len(state_root))          ‖ state_root
‖ BE64(len(validator_set_hash))  ‖ validator_set_hash
‖ BE64(transaction_count)
‖ BE64(len(compressed_state_proof)) ‖ compressed_state_proof
```

* **Antes de v3.2.2: v1** (`layer_id ‖ layer_height (8-byte big-endian) ‖ state_root ‖ validator_set_hash`, sin prefijos de longitud ni id de cadena, por lo que una firma v1 es válida en todas las cadenas). La cadena no acepta un ancla v1 a partir de la altura de v3.2.2.

Como el mensaje puede cambiar entre versiones, un cliente debe elegir la forma a partir de la altura del plan aplicado (`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.2`; `"height":"0"` significa no aplicado) en lugar de codificarla de forma fija. Para un lote del RDK la correspondencia es: `layer_id` = el id de capa del rollup, `layer_height` = el índice del lote, `state_root` = la raíz de estado del lote, `transaction_count` = el número de transacciones del lote y un `compressed_state_proof` vacío. `qorechaind query rdk anchor-sign-bytes <layer-id> <batch-index> <state-root-hex> --chain-id <id>` imprime estos bytes sin conexión. Una firma demuestra que la clave registrada del creador firmó esos bytes; si el ancla existe es una cuestión que concierne a la cadena, por lo que un verificador debe leer el ancla desde un nodo en el que confíe. No existe ninguna capa ni ningún ancla en la mainnet (comprobado el 11 de diciembre de 2026). Este es el primitivo on-chain detrás de los [recibos de liquidación](/rollups/settlement-receipts) del Rollup Development Kit.

---

## Agrupación de Comisiones Entre Capas (CLFB)

CLFB permite que un único pago de comisión en la capa de origen cubra la ejecución a través de múltiples capas en una ruta de transacción entre capas.

### Cálculo de Comisiones

```
avgMultiplier = sum(layer_multiplier_i) / num_layers
bundledFee = (totalGas / 1000) * avgMultiplier
```

Donde:

* `layer_multiplier_i` es el multiplicador de comisión base para cada capa en la ruta de la transacción (cadena principal = 1.0).
* `totalGas` es el consumo total estimado de gas a través de todas las capas.
* El resultado se expresa en **uqor** con una comisión mínima de 1 uqor.

### Ejemplo

Una transacción entre capas toca tres capas: cadena principal (multiplicador 1.0), una sidechain (multiplicador 0.5) y una paychain (multiplicador 0.1).

```
avgMultiplier = (1.0 + 0.5 + 0.1) / 3 = 0.533
bundledFee = (150,000 / 1000) * 0.533 = 80 uqor
```

CLFB puede habilitarse o deshabilitarse globalmente mediante el parámetro `cross_layer_fee_bundling`, y las capas individuales pueden optar por excluirse mediante su indicador de configuración `cross_layer_fee_bundling_enabled`.

---

## Ciclo de Vida de la Capa

Cada capa subsidiaria avanza a través de un ciclo de vida bien definido:

```
Proposed --> Active --> Suspended --> Decommissioned
                  \                /
                   +-- Active <--+
```

| Estado             | Descripción                                                                     | Transiciones Permitidas   |
| ------------------ | ------------------------------------------------------------------------------- | ------------------------- |
| **Proposed**       | La capa ha sido registrada pero aún no activada                                 | Active, Decommissioned    |
| **Active**         | La capa está operativa y aceptando transacciones                                | Suspended, Decommissioned |
| **Suspended**      | La capa está pausada temporalmente (p. ej., por mantenimiento o por motivos de seguridad) | Active, Decommissioned    |
| **Decommissioned** | La capa está apagada permanentemente (estado terminal)                          | Ninguna                   |

Las transiciones de estado son aplicadas por el keeper. Las transiciones inválidas (p. ej., de Decommissioned a Active) son rechazadas.

---

## Parámetros

| Parámetro                      | Tipo   | Por Defecto     | Descripción                                            |
| ------------------------------ | ------ | --------------- | ------------------------------------------------------ |
| `max_sidechains`               | uint64 | `10` (mainnet), `64` (testnet) | Número máximo de sidechains activas                    |
| `max_paychains`                | uint64 | `50`            | Número máximo de paychains activas                     |
| `min_anchor_interval`          | uint64 | `100`           | Bloques mínimos entre anclas de estado                 |
| `max_anchor_interval`          | uint64 | `1,000`         | Bloques máximos entre anclas de estado (ancla forzada) |
| `default_challenge_period`     | uint64 | `86,400`        | Período de impugnación por defecto en segundos (24 horas) |
| `min_sidechain_stake`          | string | `1,000,000,000` | Stake mínimo para crear una sidechain (1,000 QOR en uqor) |
| `min_paychain_stake`           | string | `100,000,000`   | Stake mínimo para crear una paychain (100 QOR en uqor) |
| `routing_enabled`              | bool   | `true`          | Habilitar el enrutamiento de transacciones basado en QCAI |
| `routing_confidence_threshold` | string | `0.6`           | Confianza mínima para las decisiones de enrutamiento QCAI |
| `cross_layer_fee_bundling`     | bool   | `true`          | Habilitar la Agrupación de Comisiones Entre Capas global |

Estos son los valores que devuelve `qorechaind query multilayer params` (REST: `/qorechain/multilayer/v1/params`) en la mainnet y en la testnet el 23 de octubre de 2026; en la lectura del 11 de diciembre de 2026, `max_sidechains` de la testnet es 64. Desde v3.2.2 el `MsgUpdateParams` del módulo puede enrutarse, de modo que una propuesta de gobernanza puede cambiarlos.
