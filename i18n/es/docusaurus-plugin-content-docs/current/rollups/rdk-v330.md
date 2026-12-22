---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 y v3.3.0"
sidebar_label: "RDK para v3.3.0"
sidebar_position: 12
---

# RDK 0.10.0 y v3.3.0

QoreChain v3.3.0 cambia cuatro cosas para quienes construyen rollups con el RDK: una cuenta nueva registra su clave poscuántica con una prueba de posesión antes que cualquier otra cosa, las comisiones tienen un valor por defecto en todos los kits, los rollups basados pueden pagar recompensas por lote a probadores y proponentes, y un contrato Solidity puede pedir que se le devuelva la llamada entre VM. RDK 0.10.0 es la versión del kit que admite las cuatro. Esta página explica qué cambió, cómo usarlo y dónde está activa cada parte.

:::note Dónde está activa v3.3.0

* **Mainnet `qorechain-vladi`**: v3.3.0 se aplica en la altura 4,881,500 (actualización por gobernanza). La prueba de posesión, la firma híbrida y la función de callback entre VM forman parte de esa actualización.
* **Testnet `qorechain-diana`**: v3.3.0 lleva semanas en funcionamiento, y las comprobaciones de esta página se leyeron de ella el 21 de diciembre de 2026.
* **Llamadas entre VM en mainnet**: incluidas en v3.3.0, se abren en mainnet paso a paso mediante gobernanza. Consulta [Llamadas entre VM con callback](#callback).

:::

## Qué cambió de un vistazo {#at-a-glance}

| Área | Comportamiento desde v3.3.0 |
| --- | --- |
| Registro de claves | Una cuenta nueva solo puede enviar `MsgRegisterPQCKeyV2`, que lleva una prueba de posesión. Los kits la envían en una transacción propia antes de la primera transacción real. |
| Rechazos | Códigos nuevos o más claros: pqc 8, pqc 20, pqc 231 y sdk 13. |
| Comisiones | El precio mínimo del gas es 0.1 uqor por gas. Una llamada que no indica comisión se simula y el kit le pone precio. |
| Recompensas por lote | Un rollup basado puede pagar una parte de la comisión de datos a la cuenta que se comprometió con un lote antes de que se enviara. |
| Callback entre VM | `executeCrossVMCallWithCallback(uint8,string,bytes)`, selector `0xe152b7a0`. |
| Comprobación de claves | El kit rechaza localmente una clave poscuántica con todos los bytes a cero, y la cadena también rechaza una clave así (se rechazan las claves débiles). |

## Instalar RDK 0.10.0 {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| Lenguaje | Paquete | Estado de 0.10.0 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | Disponible |
| Python | `qorechain-rdk` | Disponible |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | Disponible (`v0.10.0`) |
| Rust | `qorechain-rdk` | Disponible |
| Java | `io.github.qorechain:qorechain-rdk` | La 0.9.1 está ahora en Maven Central; la 0.10.0 llega a principios de enero |

Comprobado en los registros el 22 de diciembre de 2026. La línea de Java de arriba instala la 0.10.0 solo cuando esté en Maven Central (principios de enero); hasta entonces usa la 0.9.1. Los kits para v3.3.0 necesitan el SDK de la serie 0.10.x (TypeScript `^0.10.0`) y `qorechain-pqc` 0.2.x. Los proyectos creados con `create-qorechain-rollup` 0.10.0 dependen de `@qorechain/rdk` `^0.10.0`. Las notas de la versión están en [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

## Registra primero la clave, con una prueba de posesión {#registration}

Desde v3.3.0, una cuenta sin clave poscuántica solo puede enviar una cosa: `MsgRegisterPQCKeyV2`, que lleva una prueba de posesión (la firma de la propia clave sobre el id de la cadena y la cuenta). Cualquier otro mensaje de esa cuenta se rechaza hasta que la clave esté registrada. Los kits lo hacen por ti: cuando la cuenta no tiene clave en la cadena, construyen el registro con su prueba y lo envían en una transacción propia, y después envían tu primera transacción real. Una clave que ya está registrada se usa tal cual.

La guía de registro de claves contiene el flujo completo, el formato de la prueba y el recorrido por cada error: [Registro de claves](/developer-guide/key-registration). Las reglas de firma están en [Firma poscuántica](/developer-guide/post-quantum-signing).

Rechazos que puedes encontrar, con su significado exacto:

| Código | Significado | Qué hacer |
| --- | --- | --- |
| pqc 231 | Falta la prueba de posesión o no se verifica. Una prueba ausente se rechaza en CheckTx sin cobrar comisión; una prueba inválida que llega a un bloque cuesta la comisión. | Firma la prueba con la clave que se registra, sobre el id de la cadena y la cuenta. |
| pqc 8 | La cuenta aún no tiene clave poscuántica, así que solo puede enviar su registro de clave (la cadena dice "classical fallback not allowed"). Se rechaza antes de la inclusión, sin comisión. | Registra primero la clave. |
| pqc 20 | La cuenta tiene una clave, así que toda transacción necesita la firma híbrida (la cadena dice "hybrid PQC signature required"). Se rechaza antes de la inclusión, sin comisión. | Firma con la clave poscuántica y con la clásica. |
| sdk 13 | La comisión está por debajo del precio mínimo del gas, 0.1 uqor por gas. Se rechaza antes de la inclusión, sin cobrar nada. | Sube la comisión, o deja que el kit le ponga precio. |
| pqc 7 | La clave ya está registrada. Se acepta cuando la clave en la cadena es la propia de la cuenta; en caso contrario usa `MsgRotatePQCKey`. | Nada, o rota a propósito. |

Cada kit decodifica un rechazo en la simulación en un código, un tipo, un mensaje y una pista. No se envía nada cuando la simulación es rechazada.

## Comisiones por defecto {#fees}

La cadena exige un precio mínimo del gas de 0.1 uqor por gas. Es un ajuste del nodo en ambas redes. En la testnet, `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` devolvió `minimum_gas_price` `0.100000000000000000uqor` el 21 de diciembre de 2026. Léelo del nodo que uses en lugar de fijarlo en el código.

Cuando una llamada no indica comisión, los cinco kits hacen lo mismo:

1. Simulan la transacción.
2. Pagan el gas estimado multiplicado por 1.4, al precio mínimo del gas.
3. Si el nodo no da una estimación, recurren a 200000 de gas. A menudo es poco (un depósito híbrido necesita más), así que la transacción se queda sin gas y la comisión se paga igualmente. Indica tú una comisión cuando la simulación no esté disponible.

En TypeScript esto es `fee: "auto"`, y es el valor por defecto. Python, Go, Rust y Java incorporaron el mismo comportamiento en 0.10.0. Aún puedes pasar una comisión propia.

El módulo de rollups tiene sus propios parámetros, que son públicos. Léelos en vivo: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. Incluyen la comisión por byte de datos publicados, la fianza mínima del remitente y los ajustes de recompensa por lote que se describen abajo.

## Recompensas por lote para rollups basados {#batch-rewards}

Un rollup basado es aquel en el que la cadena ordena las transacciones (consulta [RDK en v3.2.8](/rollups/rdk-v328)). Desde v3.3.0, un rollup así retiene una parte de la comisión de datos de cada publicación para los lotes que la consumen. La parte del probador va a un probador en un rollup zk. La parte del proponente va al proponente en cualquier otro rollup.

En la testnet, `GET /qorechain/rdk/v1/params` devolvió esto el 21 de diciembre de 2026:

| Parámetro | Valor leído | Significado |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | Parte del probador, en puntos básicos (10%). |
| `proposer_reward_bps` | 1000 | Parte del proponente, en puntos básicos (10%). |
| `batch_rewards_off` | false | Las recompensas están activadas. |
| `batch_reward_commit_ttl_blocks` | 1200 | Bloques antes de que caduque un compromiso. |

No fijes estos valores en el código. Léelos del nodo que uses. Si `batch_rewards_off` es true, la cadena rechaza los mensajes de recompensa con rdk 56.

### Cómo funciona {#batch-rewards-flow}

1. **Comprometer.** La cuenta que quiere cobrar envía `MsgCommitBatchReward`, con un compromiso sobre el id de la cadena, el contenido completo del lote y su propia dirección.
2. **Enviar.** En un bloque posterior, el lote se envía con `reward_to` fijado a esa cuenta. La cadena comprueba el compromiso contra el lote tal como se envió.
3. **Cobrar.** Cuando el lote es final, la recompensa va a `reward_to`.
4. **Reclamar, si hace falta.** Un lote enviado sin `reward_to` se reclama una sola vez, cuando es final, con `MsgClaimBatchReward` por la cuenta comprometida.

Dos reglas se aplican a la vez al compromiso:

* debe nombrar un índice de lote desde el siguiente hasta 15 por delante (siguiente a siguiente+15);
* caduca tras `batch_reward_commit_ttl_blocks` bloques, leídos de los parámetros. Los compromisos caducados se eliminan unos pocos por bloque.

Como el compromiso cubre el contenido del lote, nadie puede copiar un lote que espera en el mempool y quedarse con su recompensa. Un lote con el que nadie se comprometió se liquida como siempre y no paga a nadie.

| Código | Significado | Qué hacer |
| --- | --- | --- |
| rdk 56 | Las recompensas por lote no están activadas en esta altura. | Espera a que la red las active. |
| rdk 57 | Compromiso de recompensa por lote no válido. | Comprométete en un bloque anterior, con un índice como máximo 15 por delante, sobre el lote exactamente como se enviará. |
| rdk 58 | La recompensa no se puede reclamar, porque el beneficiario quedó fijado al enviar y el lote es final. | Solo la cuenta comprometida reclama, una vez, y solo cuando el envío no nombró beneficiario. |

## Ejemplos mínimos {#examples}

Muestran la forma de una llamada con los kits 0.10.0. El mismo flujo se ejecutó en la testnet el 20 de diciembre de 2026 con la compilación 0.10.0 en los cinco lenguajes (consulta [Ejecución en la testnet](#evidence)).

TypeScript, primero el registro de clave con su prueba y después un lote con `rewardTo`:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

Guarda la mnemónica y la clave poscuántica en variables de entorno o en un almacén de claves, nunca en el archivo fuente.

## Llamadas entre VM con callback {#callback}

Un contrato al que se le debe devolver la llamada después de una llamada entre VM usa `executeCrossVMCallWithCallback(uint8,string,bytes)` (selector `0xe152b7a0`) en lugar de la simple `executeCrossVMCall`. Los argumentos y la respuesta son los mismos. Un contrato así debe estar escrito para admitir reentradas. La llamada simple no cambia. En TypeScript, codifícala con `encodeCrossVmCalldata({ ..., callback: true })`. Nunca actives el bit 0x80 en la VM de destino para pedir un callback: la cadena rechaza ese destino.

Dónde está activa: en la testnet ahora. En mainnet está incluida en v3.3.0 y se abre paso a paso mediante gobernanza. La guía completa para contratos, con una transacción que se ejecutó, es [Llamadas entre VM con callback](/developer-guide/cross-vm-callback). Los ayudantes del RDK para llamadas simples están en [Multi-VM](/rollups/multi-vm).

## También en 0.10.0 {#also}

* **Reenvío seguro** tras un resultado de difusión desconocido (`checkBeforeResend`): el kit busca la transacción antes de volver a enviar.
* **Quema por creación de rollup**: el kit lee el evento de quema en ambas formas. Desde la altura 4,881,500 de mainnet el evento lleva `rollup_id`; los bloques anteriores no.
* **Recibos de liquidación** para lotes que aún no son finales. Consulta [Recibos de liquidación](/rollups/settlement-receipts).

## Ejecución en la testnet {#evidence}

En la testnet `qorechain-diana`, el 20 de diciembre de 2026, el registro de claves con prueba se ejecutó en los cinco lenguajes con la compilación 0.10.0. El registro y el primer depósito devolvieron cada uno código 0 (prefijo y sufijo del hash, altura de bloque):

| Lenguaje | Registro | Depósito |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

Se confirmó (E10FF1E3…5826 @12,210,203) y se envió (B432759C…8408 @12,210,207) un lote con `reward_to`, con una reclamación de recompensa de 7577 uqor. La quema de creación del rollup (7D7AFC7B…8DEC @12,210,182) lleva `rollup_id`. La ejecución de Java usó la compilación 0.10.0; la versión de Maven Central llega a principios de enero.

## Límites {#limits}

* Java en Maven Central se queda en la 0.9.1 hasta principios de enero. Comprueba el registro antes de depender de una versión.
* Las recompensas por lote dependen de que el rollup sea basado y de que la red las tenga activadas (`batch_rewards_off` false).
* Las llamadas entre VM aún no están abiertas en mainnet.
