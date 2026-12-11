---
slug: /rollups/zk-stark-withdrawals
title: ZK / STARK y Retiros
sidebar_label: ZK / STARK y Retiros
sidebar_position: 5
---

# ZK / STARK y Retiros

Esta página cubre dos temas relacionados: los **sistemas de pruebas ZK** (`snark`, y `stark`, que se rechaza desde v3.2.8) utilizados por los rollups liquidados con ZK, y el **flujo de retiro L2 → L1** que mueve fondos desde un rollup de vuelta a QoreChain una vez que un lote se finaliza.

:::caution Capacidad en etapa temprana
No existe ningún rollup ZK en la mainnet. En la testnet, rollups SNARK han finalizado lotes (comprobado el 11 de diciembre de 2026). Los retiros solo pueden tener éxito en mainnet desde v3.2.3 (altura 3,662,051, 20 de octubre de 2026), cuando entró en servicio el libro mayor de escrow por rollup (consulta [De dónde salen los fondos](#where-the-funds-come-from)); antes de eso, todos los retiros fallaban. Un lote ZK sin clave de verificación registrada se rechaza. **Las claves STARK y los lotes STARK se rechazan desde v3.2.8; usa SNARK.** Considera que la liquidación ZK no está lista para producción.
:::

---

## Sistemas de pruebas ZK

Un rollup liquidado con ZK (modo de liquidación `zk`) adjunta una prueba de validez a cada lote de liquidación, demostrando que la transición de estado es correcta sin volver a ejecutar las transacciones del rollup. La liquidación ZK define dos sistemas de pruebas, de los que solo se acepta `snark` desde v3.2.8:

| Sistema de pruebas | Características |
| ------------ | --------------- |
| **`snark`** | Pruebas sucintas (Groth16 sobre BLS12-381), verificadas on-chain contra la verifying key del rollup |
| **`stark`** | Pruebas transparentes, sin configuración de confianza (trusted setup). Las claves y los lotes se rechazan desde v3.2.8 |

El modo de liquidación `zk` se empareja con `snark` o `stark`; el emparejamiento se aplica on-chain cuando se crea el rollup, y desde v3.2.8 usa `snark`. En cambio, la liquidación `optimistic` usa el sistema de pruebas `fraud`, y las liquidaciones `based` y `sovereign` usan `none`. Consulta **[Visión general de Rollups](/rollups/overview)** para ver la matriz de compatibilidad completa.

### Finalidad

A diferencia de los rollups optimistas —que esperan a que transcurra una ventana de impugnación de prueba de fraude— un lote ZK puede finalizarse con la **verificación de una prueba válida**, sin una ventana de disputa. Esta es la compensación central de la liquidación ZK: una finalidad más fuerte y rápida a cambio del coste y la complejidad de generar pruebas.

### Madurez

Los lotes SNARK se verifican on-chain (Groth16 sobre BLS12-381) contra una verification key almacenada con el rollup; las entradas públicas son la raíz de estado anterior, la raíz de estado nueva, el hash de los datos y, cuando está vinculada, la raíz de retiros (consulta [Entradas Groth16](/rollups/rdk-v328#groth16)). Antes de la cadena v3.2.7 no había forma de registrar esa clave, así que un rollup creado con liquidación `zk` no tenía ninguna, y todo lote ZK que enviaba se rechazaba después de pagar su comisión. La cadena v3.2.7 añadió los mensajes de registro, habilitados en la mainnet desde el 12 de noviembre de 2026 (en la testnet desde el 6 de noviembre de 2026), y el RDK 0.9.1 tiene un constructor (`setVerificationKey`). En la testnet se han finalizado lotes SNARK; no existe ningún rollup ZK en la mainnet. El circuito de demostración de la plantilla `defi` (un multiplicador de `snarkjs`) no supera la comprobación de pruebas de la cadena, porque no tiene las entradas públicas que esta comprueba; necesitarás tu propio circuito. Desde el RDK 0.7.0 la plantilla `defi-rollup` se detiene antes de enviar un lote, así que ya no gasta una comisión en uno que la cadena rechaza siempre. La liquidación STARK se rechaza en ambas redes desde v3.2.8, porque la cadena solo verifica una declaración STARK de demostración. Para la liquidación, `optimistic` (los perfiles `nft` y `custom`) es la opción más ejercitada.

---

## Cómo los lotes transportan los retiros

Cuando un rollup liquida un lote, ese lote también puede comprometer los mensajes salientes entre capas del rollup: sus **retiros L2 → L1**. Conceptualmente:

* Un lote finalizado puede transportar un compromiso de su conjunto de retiros (una raíz de Merkle sobre los mensajes de retiro del lote).
* Cada retiro individual es una hoja bajo esa raíz, identificada por su índice de lote y un índice de retiro.
* Una vez que el lote se finaliza, cualquier parte puede demostrar que una hoja de retiro específica está incluida bajo la raíz comprometida y activar el pago.

Por eso los retiros dependen de la liquidación: un retiro solo puede ejecutarse contra un lote **finalizado**, porque es la finalización lo que hace canónica la raíz de retiros comprometida.

Para saber cómo se envían y finalizan los lotes —incluyendo `submit-batch` y la ruta de disputa `challenge-batch` para rollups optimistas— consulta **[Desplegar un Rollup](/rollups/deploying-a-rollup)**.

---

## Ejecutar un retiro: `execute-withdrawal`

El comando `execute-withdrawal` finaliza un retiro L2 → L1 contra la raíz de retiros de un lote finalizado. Demuestra que una hoja de retiro está comprometida en esa raíz y paga al destinatario desde el escrow del módulo rdk. La acción es **sin permisos**: cualquiera puede enviar una prueba válida. Como toda transacción de la lane nativa, necesita la cofirma híbrida post-cuántica, así que constrúyela con `--generate-only` y cofírmala (consulta [Desplegar un Rollup](/rollups/deploying-a-rollup)). No se ha hecho ningún retiro en la mainnet; el equipo del RDK ejecutó uno en la testnet el 12 de noviembre de 2026 (consulta [el flujo resuelto](/rollups/rdk-v328#worked-flow)). Comprueba esto antes de pagar una comisión, porque de lo contrario la cadena rechaza la transacción: el denom debe ser exactamente `uqor`, la cantidad debe ser positiva, la prueba tiene como máximo 64 niveles y cada hermano mide exactamente 32 bytes, el remitente y el destinatario son direcciones `qor1…` válidas, el lote está finalizado y comprometió un `withdrawals_root`, el rollup no está detenido, y esa hoja de retiro no se ha pagado antes. El `@qorechain/rdk` de TypeScript (0.6.0 y posteriores) ejecuta por ti el primer grupo de estas comprobaciones (`withdrawalErrors`: direcciones, denom, cantidad, profundidad de la prueba y longitud de los hermanos), y `executeWithdrawal` lanza un error antes de difundir cuando alguna falla; desde la 0.7.0, `qorollup withdraw --file withdrawal.json [--dry-run]` también construye la prueba a partir de los retiros del lote y se niega, antes de pagar una comisión, cuando el resultado no es el `withdrawals_root` del lote on-chain; las condiciones del lote, del rollup y del libro mayor dependen del estado de la cadena, que esta comprobación no lee.

```bash
qorechaind tx rdk execute-withdrawal \
  [rollup-id] [batch-index] [withdrawal-index] [recipient] [denom] [amount] \
  --proof <sibling-hash-1>,<sibling-hash-2>,... \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 400000 --fees 40000uqor \
  --generate-only > withdrawal.json
qorechaind tx pqc cosign withdrawal.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

**Argumentos posicionales:**

| Argumento | Descripción |
| -------- | ----------- |
| `rollup-id` | El rollup al que pertenece el retiro |
| `batch-index` | El lote finalizado cuya raíz de retiros compromete este retiro |
| `withdrawal-index` | El índice de la hoja de retiro dentro de ese lote |
| `recipient` | La dirección a la que pagar |
| `denom` | La denominación a pagar |
| `amount` | La cantidad a pagar |

**Flag:**

| Flag | Descripción |
| ---- | ----------- |
| `--proof` | Hashes hermanos de Merkle en hexadecimal separados por comas, ordenados de la hoja a la raíz, que demuestran que la hoja de retiro está comprometida en la raíz de retiros del lote |

El valor de `--proof` es la prueba de inclusión: los hashes hermanos a lo largo del camino desde la hoja de retiro hasta la raíz de retiros comprometida del lote. El módulo recalcula la raíz a partir de la hoja y los hermanos proporcionados y la compara con la raíz comprometida del lote finalizado antes de pagar.

### Codificación de hojas y nodos {#leaf-and-node-encoding}

* **Hoja (primera forma, para los lotes anteriores a la v3.2.5 de la cadena)** = SHAKE-256 (32 bytes) de `rollup_id`, un byte `0x00`, el índice de retiro (8 bytes, big-endian), la cadena `recipient`, `0x00`, la cadena `denom`, `0x00` y el `amount` (8 bytes, big-endian).
* **Hoja (segunda forma, desde la v3.2.5 de la cadena en ambas redes)**: para los lotes de la v3.2.5 de la cadena la hoja también nombra el chain id. El RDK construye ambas formas (`withdrawalLeafV1`, `withdrawalLeafV2`).
* **Padre** = SHAKE-256 de `left || right`. En cada nivel, el bit correspondiente del índice de retiro decide el lado: `0` significa que la hoja (o el hash acumulado) es el nodo izquierdo, de modo que la posición de la hoja en el árbol es su índice de retiro.
* Cada hash hermano debe tener exactamente 32 bytes.
* **Raíz de retiros (desde la v3.2.5 de la cadena, ambas redes):** el `withdrawals_root` de un lote está vacío o mide exactamente 32 bytes; antes de v3.2.5 esa regla de longitud no se aplicaba.

No construyas este árbol a mano. `withdrawalsTree` en `@qorechain/rdk` 0.7.0 y posteriores (y sus equivalentes en Python, Go, Rust y Java) construye la raíz de retiros de un lote y cada prueba exactamente como lo hace la cadena, y se comprobó contra el propio verificador de la cadena; `assembleWithdrawalProof` construye por defecto el árbol de la cadena, y los helpers genéricos de Merkle ahora usan SHAKE-256 por defecto.

:::caution Versiones anteriores a la 0.7.0
En `@qorechain/rdk` 0.6.2 y anteriores, los helpers genéricos `binaryMerkleRoot` / `binaryMerkleProof` (y sus equivalentes en Python, Go, Rust y Java) usaban por defecto SHA-256 con nodos impares duplicados y volvían a calcular el hash de cada hoja, mientras que la cadena usa SHAKE-256 y construye sus hojas a partir del retiro, así que una prueba construida con esos valores por defecto nunca se verificó on-chain. Actualiza a la 0.7.0, o sobrescribe el hash y la codificación de hojas con las reglas anteriores, o la prueba no se verificará on-chain.
:::

### De dónde salen los fondos {#where-the-funds-come-from}

Salvo en los rollups `qledger-v1` (consulta el final de esta sección), un retiro se paga desde el **stake en escrow propio del rollup** (el stake menos la quema de creación del 1%). El escrow de todos los rollups está en un único saldo agrupado del módulo, y desde **v3.2.3** un **libro mayor de escrow** por rollup es la cuenta de lo que tiene cada rollup: `create-rollup` lo acredita con el escrow que conserva el rollup, un retiro o una recompensa de prueba de fraude se paga desde él y se debita de él, y un retiro mayor que lo que el rollup aún conserva se rechaza con un error de escrow insuficiente. `stop-rollup` reembolsa solo lo que queda y deja el libro mayor a cero, y un rollup detenido no paga más retiros. Por tanto, un retiro demostrado para un rollup no puede pagarse con el stake de otro rollup. Las consultas del rollup incluyen `escrow_balance` (uqor que aún se conservan para ese rollup). En los rollups `qledger-v1` (v3.2.8 y posteriores) es distinto: los usuarios depositan con `MsgDepositToRollup`, y los retiros se pagan desde ese fondo de depósitos, no desde el escrow del creador.

---

## Flujo de retiro de extremo a extremo

*La ruta de L2 a L1: un lote de liquidación compromete una raíz de retiros, el lote se finaliza, y luego una prueba de inclusión sin permisos libera los fondos en escrow en QoreChain.*

```mermaid
flowchart LR
    A["Rollup (L2)<br/>outbound L2 to L1 messages"] --> B["submit-batch<br/>commits withdrawals root<br/>(Merkle root over withdrawals)"]
    B --> C{"Finalize batch"}
    C -- "zk: valid proof verification" --> D["Withdrawals root canonical"]
    C -- "optimistic: after challenge window" --> D
    D --> E["execute-withdrawal<br/>--proof (Merkle siblings, leaf to root)"]
    E --> F{"Recompute root,<br/>match finalized root?"}
    F -- "yes" --> G["Release funds from<br/>rdk module escrow to recipient"]
    F -- "no" --> H["Reject"]
```

1. **Liquidar un lote.** El operador del rollup envía un lote de liquidación con `submit-batch`. El lote puede comprometer una raíz de retiros sobre sus mensajes salientes L2 → L1.
2. **Finalizar.** El lote se finaliza según el modo de liquidación del rollup: con la verificación de una prueba válida para `zk`, o tras la ventana de impugnación para `optimistic` (durante la cual `challenge-batch` puede disputarlo). Desde la v3.2.5 de la cadena (testnet desde el 26 de octubre de 2026, mainnet desde el 29 de octubre de 2026), los lotes también se finalizan estrictamente en orden de índice, así que un lote espera a cualquier lote anterior que siga en `submitted` o `challenged`. La ventana optimista es de 100,800 bloques por defecto para un lote enviado antes de la actualización v3.2.4; desde v3.2.4 se mide en segundos de tiempo de bloque para los lotes enviados a partir de la altura de la actualización (testnet desde la altura 8,337,253, el 19 de octubre de 2026; mainnet desde la altura 3,742,566, el 23 de octubre de 2026).
3. **Demostrar y ejecutar.** Una vez finalizado, cualquiera envía `execute-withdrawal` con la prueba de inclusión de Merkle (`--proof`) para la hoja de retiro específica. El módulo verifica la inclusión contra la raíz de retiros del lote finalizado y paga al destinatario desde el escrow.

Como el paso 3 es sin permisos y basado en pruebas, un retiro no depende de la cooperación del operador del rollup una vez que el lote que lo transporta está finalizado.

---

## Relacionado

* **[Visión general de Rollups](/rollups/overview)** — paradigmas de liquidación y la matriz de compatibilidad de sistemas de pruebas.
* **[Desplegar un Rollup](/rollups/deploying-a-rollup)** — comandos de operador `submit-batch` y `challenge-batch`.
* **[Rollup Development Kit](/architecture/rollup-development-kit)** — la referencia del módulo de más bajo nivel.
