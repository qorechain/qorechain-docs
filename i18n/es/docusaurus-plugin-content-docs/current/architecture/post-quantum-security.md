---
slug: /architecture/post-quantum-security
title: Seguridad Post-Cuántica
sidebar_label: Seguridad Post-Cuántica
sidebar_position: 3
---

# Seguridad Post-Cuántica

QoreChain está construida con **criptografía post-cuántica (PQC) desde el génesis** — no añadida posteriormente como una actualización. El módulo `x/pqc` proporciona firmas digitales basadas en retículos y encapsulamiento de claves como primitivas criptográficas principales, con un marco de agilidad de algoritmos controlado por gobernanza para una resiliencia a largo plazo.

La base completa de PQC — **Dilithium-5 (firmas) + ML-KEM-1024 (KEM) + SHAKE-256 (hash)** — está ahora completa y es el valor por defecto de la red. En las redes en producción, las firmas híbridas son **requeridas por defecto** en la ruta de transacción cosmos: `hybrid_signature_mode = required` y `allow_classical_fallback = false`. Cada transacción de la ruta cosmos debe llevar una firma Dilithium-5 junto a su firma clásica secp256k1; las transacciones solo clásicas desde una cuenta PQC se rechazan, y la ruta de degradación clásica está cerrada. Una cuenta queda protegida de forma post-cuántica solo después de registrar su clave ML-DSA-87; ese primer registro se firma únicamente con la clave clásica (el arranque documentado), así que regístrela antes de que la cuenta tenga fondos importantes. La mainnet ejecuta v3.3.0 desde el 22 de diciembre de 2026 (v3.2.10 desde el 9 de diciembre) y la testnet v3.3.0 desde el 8 de diciembre de 2026 (los valores de abajo se leyeron en la testnet el 27 de octubre y en la mainnet el 4 de noviembre de 2026, en v3.2.6); lo que las versiones v3.2.2 y v3.2.3 añadieron a las reglas post-cuánticas (integridad de claves, prueba de posesión, ventanas EVM con alcance, consentimiento de EIP-7702) se describe en [Reglas de integridad de claves](#key-integrity), [Prueba de posesión](#proof-of-possession) y [Delegaciones EIP-7702](#eip-7702).

## Principios de Diseño

* **PQC requerida por defecto**: Las firmas post-cuánticas son obligatorias en la ruta cosmos. Las firmas clásicas secp256k1 por sí solas ya no son suficientes — `allow_classical_fallback = false`.
* **Híbrida por defecto**: Las transacciones cosmos llevan simultáneamente tanto una firma clásica secp256k1 como una firma PQC Dilithium-5. El respaldo solo clásico está cerrado.
* **Agilidad de algoritmos**: El registro de algoritmos criptográficos está controlado por gobernanza, lo que permite a la red adoptar nuevos algoritmos o desaprobar los comprometidos sin hard forks.
* **Verificación determinista**: Toda la verificación de firmas es determinista y reproducible en todos los nodos validadores.

## Algoritmos Soportados

| Algoritmo       | Estándar             | Categoría          | Nivel NIST | Clave Pública  | Clave Privada | Firma / Texto Cifrado | Secreto Compartido |
| --------------- | -------------------- | ----------------- | ---------- | ----------- | ----------- | ---------------------- | ------------- |
| **Dilithium-5** | ML-DSA-87 (FIPS 204) | Firma         | 5          | 2,592 bytes | 4,896 bytes | 4,627 bytes            | --            |
| **ML-KEM-1024** | FIPS 203             | Encapsulamiento de Claves | 5          | 1,568 bytes | 3,168 bytes | 1,568 bytes            | 32 bytes      |

Ambos algoritmos operan en el **Nivel de Seguridad NIST 5**, la categoría de seguridad estandarizada más alta, proporcionando una protección equivalente a AES-256 frente a adversarios tanto clásicos como cuánticos.

## Backend Criptográfico

Las operaciones PQC se implementan en un backend criptográfico de alto rendimiento y seguro en memoria que expone la firma basada en retículos, la verificación y el encapsulamiento de claves al runtime de QoreChain. El backend proporciona:

Operaciones específicas de algoritmo:

* Generación de claves, firma y verificación de Dilithium-5
* Generación de claves, encapsulamiento y desencapsulamiento de ML-KEM-1024
* Generación de baliza aleatoria determinista (`seed`, `epoch`)

Operaciones conscientes del algoritmo:

* `Keygen(algorithmID)` — Genera un par de claves para cualquier algoritmo registrado
* `Sign(algorithmID, privkey, message)` — Crea una firma
* `Verify(algorithmID, pubkey, message, signature)` — Verifica una firma
* `AlgorithmInfo(algorithmID)` — Consulta los tamaños de clave/salida
* `ListAlgorithms()` — Enumera todos los algoritmos soportados

Todas las operaciones de firma y verificación son deterministas y producen resultados idénticos en todos los nodos validadores y plataformas soportadas.

Estas mismas primitivas — ML-DSA (FIPS-204), ML-KEM (FIPS-203) y SHAKE-256 (FIPS-202) — están disponibles para wallets e integradores a través de la biblioteca de código abierto [**qorechain-pqc**](https://github.com/qorechain/qorechain-pqc), que proporciona una API consistente y compatible byte a byte en seis lenguajes (JavaScript/TypeScript, Rust, Go, C, Python, Java). Consulta [Firma Post-Cuántica](/developer-guide/post-quantum-signing).

## Registro de Claves {#key-registration}

Las cuentas registran claves PQC de forma explícita mediante `MsgRegisterPQCKey` (legacy, por defecto Dilithium-5) o `MsgRegisterPQCKeyV2` (consciente del algoritmo); la cadena nunca registra una clave por sí sola, y el flujo por CLI es `qorechaind tx pqc gen-key <name>` seguido de `qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`, donde `<name>` es la clave local de `gen-key` o `recover-key`. El comando antiguo `register-key` (`MsgRegisterPQCKey`) no puede llevar una prueba de posesión, así que desde v3.3.0 ambas redes lo rechazan. Las cuentas que ya están registradas no necesitan hacer nada (consulta [Primera Transacción](/getting-started/first-transaction#register-pqc-key)). Cada mensaje incluye:

* **Sender**: La dirección de la cuenta que registra la clave.
* **PublicKey**: Los bytes de la clave pública PQC.
* **AlgorithmID**: El identificador del algoritmo PQC (solo v2).
* **ProofOfPossession**: Firma de la nueva clave (solo v2, desde v3.2.3), obligatoria para todo registro nuevo en ambas redes desde v3.3.0 (opcional desde v3.2.3 hasta entonces); consulta [Prueba de posesión](#proof-of-possession).
* **KeyType**: Uno de `hybrid` o `pqc_only` (un tercer valor, `classical_only`, sigue existiendo en el esquema pero se rechaza desde v3.2.3):

| Tipo de Clave    | Descripción                                                              |
| ---------------- | ------------------------------------------------------------------------ |
| `hybrid`         | Claves tanto clásica (ECDSA) como PQC. Las transacciones llevan firmas duales. |
| `pqc_only`       | Se registra igual que `hybrid`: la firma clásica secp256k1 se sigue verificando con las comprobaciones de firma estándar, y además se requiere la firma PQC. |
| `classical_only` | **Rechazado desde v3.2.3.** Un registro con este tipo de clave no deja constancia de ninguna clave post-cuántica utilizable y dejaría a la cuenta incapaz de firmar, por lo que la cadena lo rechaza. |

### Reglas de integridad de claves (v3.2.3) {#key-integrity}

Desde la actualización v3.2.3 (altura 3,662,051 en la mainnet, 20 de octubre de 2026; altura 8,003,746 en la testnet) la cadena aplica estas reglas a las claves post-cuánticas. Por debajo de esa altura ninguna de ellas se aplicaba.

| Regla | Comportamiento |
| --- | --- |
| Sin claves débiles | Se rechaza un registro si el tipo de clave es `classical_only`, la clave está vacía o la clave es degenerada: una clave de la longitud correcta cuya estructura no ofrece ninguna protección post-cuántica. Genera las claves con `tx pqc gen-key` o con la biblioteca `qorechain-pqc` y registra lo que impriman |
| Sin reutilización de claves | Se rechaza una rotación o migración si la nueva clave es una que la cuenta ya ha usado antes. La cadena recuerda un hash de cada clave de la que una cuenta ha rotado o migrado |
| Las cuentas con clave necesitan la firma híbrida | Una cuenta que ya tiene una clave utilizable también debe llevar su firma híbrida en una transacción de registro o de migración. La exención de solo clásica ahora cubre únicamente a una cuenta **sin** clave registrada, o cuyo registro almacenado no contiene ninguna clave utilizable (que `MsgRegisterPQCKeyV2` puede entonces reemplazar) |
| Sin extensión sin clave | En modo `required`, una cuenta sin clave registrada no puede pasar adjuntando una extensión híbrida que nada puede verificar; solo un registro puede pasar sin una |
| Una sola extensión | Una transacción lleva como máximo una extensión de firma híbrida |
| Sin mensajes de claves a través de authz | `MsgRegisterPQCKey`, `MsgRegisterPQCKeyV2`, `MsgRotatePQCKey` y `MsgMigratePQCKey` no pueden ejecutarse en nombre de una cuenta a través de `x/authz`; se requiere la propia firma de la cuenta |
| Salvaguardas de gobernanza de algoritmos | Desaprobar o desactivar un algoritmo no puede dejar a la cadena sin un algoritmo de firma activo, y el algoritmo de reemplazo debe poder firmar |

v3.2.2 añadió una comprobación relacionada: un registro valida el `ecdsa_pubkey` clásico que lleva y lo vincula a la cuenta firmante, de modo que una cuenta no puede registrar una clave clásica que no sea suya.

Los nodos también filtran estos casos en el mempool, de modo que una transacción que solo puede fallar no se retransmite y no cuesta ninguna comisión.

### Prueba de posesión {#proof-of-possession}

`MsgRegisterPQCKeyV2` tiene un campo `proof_of_possession`, y desde v3.3.0 **todo registro nuevo debe llevarla, en ambas redes** (la testnet desde el 8 de diciembre de 2026, la mainnet desde la altura 4,881,500). Un registro sin ella se rechaza antes de entrar en un bloque, así que no se cobra comisión; una prueba no válida que llega a un bloque se rechaza con `ErrInvalidProofOfPossession` (código 231 en el módulo `pqc`) y se cobra la comisión. Desde v3.2.3 hasta v3.3.0 la cadena verificaba una prueba cuando estaba presente y era opcional. Las claves registradas antes siguen funcionando sin plazo y pueden demostrarse más tarde con `tx pqc prove-key` (`MsgProvePQCKeyPossession`). La prueba es una firma de la clave que se registra sobre

```text
qorechain-pqc-pop-v1|<chain-id>|<algorithm-id>|<account-address>|<hex(public-key)>
```

de modo que una prueba hecha para una cuenta o cadena no demuestra nada en otra. La CLI la construye por ti cuando indicas el archivo de clave local:

```bash
qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid \
  --pqc-key mypqc --from mykey --chain-id qorechain-vladi --gas 600000 --fees 60000uqor
```

El registro está exento del requisito híbrido solo para una cuenta sin clave, así que esta transacción se firma únicamente con la clave clásica de la cuenta. Una prueba mal formada se rechaza con `ErrInvalidProofOfPossession` (código 231 en el módulo `pqc`).

**Desde la v3.2.4 (mainnet desde el 23 de octubre de 2026, testnet desde el 19 de octubre de 2026):** el registro de la cuenta gana un booleano `possession_proven`, devuelto por `GET /qorechain/pqc/v1/account/{address}`. Es `true` cuando la clave actual se registró con una prueba válida, o llegó mediante una rotación o migración (ambas verifican una firma de la nueva clave sobre bytes que nombran la cadena, la cuenta y la clave); un registro sin prueba registra `false`, y una clave que cambia sin ella borra el indicador. La prueba sigue siendo opcional para las claves de cuenta con la v3.2.4.

## Firmas Híbridas {#hybrid-signatures}

El sistema de firmas híbridas requiere que las transacciones de la ruta cosmos lleven **tanto** una firma clásica como una firma PQC simultáneamente. Esto proporciona defensa en profundidad: incluso si un esquema se rompe, el otro protege la transacción.

Con el valor por defecto de la red `hybrid_signature_mode = required`, cada transacción de la ruta cosmos debe incluir la extensión Dilithium-5 junto a la firma secp256k1. Las únicas exenciones (para el arranque) son los **gentxs de génesis (altura 0)**, el **registro de clave PQC** (`MsgRegisterPQCKey`, `MsgRegisterPQCKeyV2`) desde una cuenta que no tiene ninguna clave registrada (o cuyo registro no contiene ninguna clave utilizable), al que se le permite ser solo clásico para que la cuenta pueda registrar su primera clave PQC, y un unjail desde una cuenta de operador que no tiene ninguna clave registrada. Desde v3.2.3, un registro o una migración desde una cuenta que ya tiene una clave utilizable necesita la firma híbrida como cualquier otra transacción (consulta [Reglas de integridad de claves](#key-integrity)).

**Quién firma una transacción que mueve los fondos de una cuenta.** En el carril Cosmos los fondos de una cuenta solo se mueven en una transacción con firma híbrida **del propietario, o de un beneficiario (grantee) bajo una concesión firmada por el propietario**. Con una concesión de `x/authz`, la transacción que gasta es el `MsgExec` del beneficiario, y la firma ML-DSA-87 que lleva es la del beneficiario, no la del propietario; la autorización post-cuántica del propietario es la firma híbrida del `MsgGrant` que creó la concesión, que limita lo que el beneficiario puede hacer y que el propietario puede revocar. Conceda solo a partes en las que confíe para lo que la concesión permite. (En mainnet el circuit breaker rechaza actualmente los mensajes `MsgGrant` nuevos; consulte la lista en `GET /cosmos/circuit/v1/disable_list`.)

**El carril EVM se protege en su lugar con una ventana de autorización.** Una transacción EVM no puede llevar una segunda firma (ML-DSA) — los wallets estándar firman una única firma secp256k1 sobre una transacción de Ethereum y no ofrecen ninguna forma de adjuntar otra. Así, la autorización post-cuántica viaja *por delante* de la transacción: la cuenta abre una **ventana de autorización EVM** acotada con un mensaje del carril Cosmos (`MsgOpenEVMWindow`), que lleva la firma híbrida ordinaria, y el carril EVM admite entonces solo las transacciones cubiertas por una ventana activa. Desde v3.2.0 se rechaza una transacción EVM salvo que su remitente (1) tenga una clave post-cuántica registrada y (2) tenga una ventana activa con bloques, transacciones y valor restantes. Dentro de una ventana, una transacción ordinaria de MetaMask/ethers/Hardhat funciona sin modificaciones, porque la comprobación lee el estado de la cadena, no la transacción. Consulta [Ventana de autorización EVM](/getting-started/first-transaction#evm-window).

Desde v3.2.3 una ventana también puede tener **alcance** al abrirse: `--native-only` la limita a transferencias simples de QOR nativo (sin calldata, sin creación de contratos, sin destinatario que lleve código, sin autorización EIP-7702), y `--allowed-targets 0x…,0x…` admite solo los destinatarios listados y rechaza la creación de contratos. Una ventana abierta sin alcance admite lo que siempre admitió. El alcance forma parte de `MsgOpenEVMWindow` (`native_only`, `allowed_targets`). `allowed_targets` limita **qué** contratos y tokens puede tocar una ventana, no **cuánto**. Un token listado admite cualquier cantidad de ese token, incluido `approve`, y un contrato listado puede mover lo que permitan su código y sus aprobaciones existentes, así que no liste contratos genéricos de reenvío o de router. Una ventana acota solo las transacciones del carril EVM (firmadas de forma clásica); los mensajes de Cosmos firmados con la firma híbrida PQC, como las llamadas entre VM y authz, quedan fuera de ella.

### Delegaciones EIP-7702 {#eip-7702}

Una tupla de autorización EIP-7702 instala código en la cuenta que la firmó, y esa firma es una firma clásica secp256k1 que cualquiera puede llevar en una transacción de tipo 4. Por eso, desde v3.2.2 (altura 3,556,788 en la mainnet) el carril EVM admite una transacción de tipo 4 solo si **cada autoridad cuya tupla entraría en vigor** tiene una clave post-cuántica registrada y ha **dado su consentimiento**, con un mensaje del carril Cosmos firmado de forma híbrida, exactamente a la delegación que instala la tupla.

| Elemento | Detalle |
| --- | --- |
| Dar consentimiento | `qorechaind tx pqc authorize-evm-delegation <delegate-0x-address> <blocks>` (`MsgAuthorizeEVMDelegation`): nombra la dirección delegada que debe llevar la tupla y cuánto tiempo sigue siendo utilizable el consentimiento (como máximo 17,280 bloques, el mismo límite que una ventana) |
| Borrar una delegación | La dirección cero como delegada consiente en borrar. `tx pqc clear-evm-delegation` (`MsgClearEVMDelegation`) borra una delegación existente sin ninguna transacción EVM |
| Un solo uso | Un consentimiento se agota con la transacción que instala la delegación, reemplaza cualquier consentimiento anterior de la cuenta y se revoca con `MsgCloseEVMWindow` |
| Consultarlo | `qorechaind query pqc evm-delegation-consent <address>`, o `GET /qorechain/pqc/v1/evm_delegation_consent/{address}` (campos `live`, `delegate`, `granted_height`, `expiry_height`, `current_delegate`, `nonce`) |
| Límites | Como máximo 8 autorizaciones por transacción de tipo 4. El valor que sale de una cuenta delegada se carga a su propia ventana. Una transacción de tipo 4 fallida conserva las autorizaciones que aplicó |
| Delegación patrocinada | Sigue funcionando: el patrocinador paga desde su propia ventana, y la autoridad solo consiente de antemano |

### Flujo de Cofirma

Para producir una transacción cosmos conforme, primero se calcula una firma Dilithium-5 sobre los bytes firmados v2 (consulta [Bytes firmados (v2)](#sign-bytes-v2) más abajo, que usan el cuerpo sin la extensión PQC) y se adjunta como la extensión `PQCHybridSignature`. Después se calcula la firma clásica secp256k1 sobre los sign bytes estándar del cuerpo final, extensión incluida. Las herramientas estándar de CosmJS / relayer deben producir esta extensión para transaccionar en la ruta cosmos. Hoy esto se hace mediante:

* `qorechaind tx pqc gen-key <name>` — genera una clave Dilithium-5.
* `qorechaind tx pqc cosign <unsigned_tx_file> --from <key> --pqc-key <name>` — adjunta la cofirma Dilithium-5 a una transacción construida con `--generate-only`.
* La firma híbrida del SDK de QoreChain — `buildHybridTx`. La clave de la cuenta ya debe estar registrada con `MsgRegisterPQCKeyV2`.
* [QoreX](/qorex/overview), que hace ambas cosas por ti.

*Una transacción firmada con secp256k1 (ECDSA) más ML-DSA-87 (Dilithium-5), verificada por el ante handler bajo el modo de aplicación de toda la cadena.*

```mermaid
flowchart TD
    A["Transaction<br/>secp256k1 (ECDSA) signature<br/>+ ML-DSA-87 (Dilithium-5) extension"] --> B["PQCHybridVerifyDecorator"]
    B --> C{"Account has<br/>registered PQC key?"}
    C -- "Yes, extension present" --> D["Verify PQC signature<br/>against registered key"]
    C -- "No extension" --> F{"Hybrid mode"}
    F -- "Disabled / Optional" --> G["Allow classical-only tx"]
    F -- "Required" --> H["Reject transaction"]
    D --> I["Accept"]
    G --> I
```

### Bytes firmados (v2) {#sign-bytes-v2}

La firma ML-DSA cubre bytes etiquetados por dominio y ligados a la cadena. Desde v3.2.0 la cadena verifica **únicamente** esta forma:

```text
"qorechain-pqc-hybrid-v2" ‖ BE64(len(chainID)) ‖ chainID ‖
BE32(len(B0)) ‖ B0 ‖ BE32(len(authInfo)) ‖ authInfo
```

donde `B0` es el cuerpo de la transacción serializado **sin** la extensión PQC y `authInfo` son los bytes de AuthInfo tal cual (`‖` es concatenación, las longitudes son big-endian). La etiqueta de dominio impide que una firma hecha en otro contexto (un desafío de inicio de sesión, una solicitud de firma de mensaje) sea válida como firma de transacción, y ligar el chain ID hace que la propia firma post-cuántica sea inválida en cualquier otra red. La primera forma (`BE32(len(B0)) ‖ B0 ‖ BE32(len(authInfo)) ‖ authInfo`) solo se verificaba por debajo de la altura de actualización; ningún bloque acepta ambas. Las cargas de migración de claves y de atestación del puente pasaron al mismo esquema etiquetado por dominio y ligado a la cadena.

**¿Qué forma verifica mi red?** Pregunta al nodo si la actualización se ha aplicado:

```bash
curl -s https://api.qore.host/cosmos/upgrade/v1beta1/applied_plan/v3.2.0         # height 2981742 on mainnet
curl -s https://api-testnet.qore.host/cosmos/upgrade/v1beta1/applied_plan/v3.2.0 # height 5920000 on testnet
```

(`"height":"0"` significa que no se ha aplicado.) Ambas redes aplicaron el cambio hace tiempo, así que un cliente actual firma la forma v2 en todas partes; la comprobación importa cuando reproduces o verificas bloques antiguos. La CLI lo hace con `--sign-bytes auto`, y las versiones actuales del SDK y de wallet-adapter hacen lo mismo. Un cliente con la forma equivocada produce un digest que la cadena rechaza — falla de forma segura (fail closed).

### Formato de la Extensión de TX

Las firmas PQC se adjuntan a las transacciones como una **extensión de TX** con la URL de tipo `/qorechain.pqc.v1.PQCHybridSignature`:

```text
{
  "algorithm_id": 1,
  "pqc_signature": "<4627 bytes for Dilithium-5>",
  "pqc_public_key": "<2592 bytes, optional>"
}
```

El campo `pqc_public_key` es opcional e informativo; las claves solo se registran mediante un mensaje de registro explícito (consulta [Registro de Claves](#key-registration)).

### PQCHybridVerifyDecorator

El ante handler `PQCHybridVerifyDecorator` procesa las firmas híbridas con una lógica de verificación de tres vías:

| Escenario | La Cuenta Tiene Clave PQC | Extensión Presente | Clave Pública en la Extensión | Resultado                                              |
| -------- | ------------------- | ----------------- | ----------------------- | --------------------------------------------------- |
| Path 1   | Sí                 | Sí               | --                      | Verifica la firma PQC contra la clave registrada    |
| Path 3a  | No                 | No               | --                      | **Modo opcional**: Permite transacción solo clásica |
| Path 3b  | No                 | No               | --                      | **Modo requerido**: Rechaza la transacción          |
| Path 4   | Sí                 | No               | --                      | Gestionado por el PQCVerifyDecorator estándar       |

Una clave debe estar registrada con `MsgRegisterPQCKey` / `MsgRegisterPQCKeyV2` antes de que la cuenta envíe transacciones firmadas de forma híbrida; el campo `pqc_public_key` de la extensión no registra nada.

### Modos de Firma Híbrida

El nivel de aplicación híbrida de toda la cadena es configurable por gobernanza. El **valor por defecto actual de la red es `required`**:

| Modo         | ID | Por Defecto | Comportamiento                                                                                                   |
| ------------ | -- | ------- | ----------------------------------------------------------------------------------------------------------------- |
| **Disabled** | 0  | No      | Solo firmas clásicas. Las extensiones PQC se ignoran.                                                            |
| **Optional** | 1  | No      | Las extensiones PQC se verifican si están presentes. Las cuentas sin claves PQC pueden transaccionar solo con firmas clásicas. |
| **Required** | 2  | **Sí** | Todas las transacciones de la ruta cosmos deben llevar firmas tanto clásicas como PQC. Las transacciones sin extensión PQC se rechazan. |

En mainnet, la vía Cosmos (nativa) está en **Required** desde el génesis (`hybrid_signature_mode = 2`, `allow_classical_fallback = false`). Las cuentas registran su clave post-cuántica después del génesis, y ese primer registro se firma con la clave clásica. La vía EVM obtuvo su ventana de autorización post-cuántica con v3.2.0 el 25 de septiembre de 2026. Los tres modos siguen controlados por gobernanza y pueden ajustarse mediante propuesta.

**Firmas de los validadores.** Los validadores firman los bloques con ML-DSA-65 junto a Ed25519. Las firmas del bloque H viajan en el bloque H+1, en `pq_last_commit`. En la mainnet la altura de activación es 4,924,700, y el [bloque 4,924,701](https://rpc.qore.host/block?height=4924701) (24 de diciembre de 2026, 19:38:13 UTC) es el primer bloque que las lleva. Desde el bloque 4,924,700 cada voto de validador debe llevar una firma Ed25519 válida y una firma ML-DSA-65 válida, los votos solo clásicos se rechazan y un bloque necesita firmas poscuánticas de más de dos tercios del poder de voto. En la testnet la firma ML-DSA-65 es obligatoria desde el bloque 11,572,700 (9 de diciembre de 2026, 15:56 UTC). Las firmas de las cuentas usan ML-DSA-87 y son un asunto aparte. El commit clásico que ven los clientes ligeros y el IBC no cambia, así que esto no convierte en poscuánticos el IBC, los puentes ni los relayers.

## Marco de Agilidad de Algoritmos

El marco de agilidad de algoritmos proporciona un registro controlado por gobernanza para los algoritmos PQC, permitiendo a la red añadir nuevos algoritmos, desaprobar los vulnerables y migrar cuentas — todo sin hard forks.

### Ciclo de Vida del Algoritmo

Cada algoritmo registrado tiene un estado de ciclo de vida:

```
active --> migrating --> deprecated --> disabled
```

| Estado         | Descripción                                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Active**     | Totalmente operativo. Se aceptan nuevos registros de claves y verificaciones.                                                               |
| **Migrating**  | El período de doble firma está activo. Se anima a las cuentas a migrar al algoritmo de reemplazo. Se aceptan tanto las firmas antiguas como las nuevas. |
| **Deprecated** | Las firmas existentes todavía pueden verificarse, pero no se aceptan nuevos registros de claves.                                            |
| **Disabled**   | Interruptor de emergencia. El algoritmo no puede verificar ninguna firma. Se usa cuando se descubre una vulnerabilidad.                     |

### Migración por Doble Firma

Cuando un algoritmo se desaprueba, comienza un **período de migración** (por defecto: 1,000,000 bloques — unos 55 días con el tiempo de bloque de mainnet de unos 4,8 s, medido el 11 de diciembre de 2026). Durante este período:

1. Las cuentas con claves que usan el algoritmo desaprobado deben migrar al reemplazo.
2. La migración requiere firmas duales (`MsgMigratePQCKey`): una de la clave antigua y una de la clave nueva, probando la propiedad de ambas.
3. Ambos algoritmos se aceptan para la verificación durante todo el período de migración.

### Mensajes

| Mensaje                 | Descripción                                                                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MsgRegisterPQCKey` / `MsgRegisterPQCKeyV2` | Registra la clave PQC de una cuenta (consulta [Registro de Claves](#key-registration)). Puede firmarse de forma clásica para que una cuenta nueva pueda arrancar. |
| `MsgMigratePQCKey`      | Migración con doble firma de la clave de un algoritmo a la de otro durante un período de migración. Rechaza una clave que la cuenta ya usó antes (v3.2.3). |
| `MsgRotatePQCKey`       | Rota la clave ML-DSA-87 de la cuenta dentro del mismo algoritmo (firmada por la clave antigua y la nueva; `tx pqc rotate-key`). Rechaza una clave que la cuenta ya usó antes (v3.2.3). |
| `MsgOpenEVMWindow` / `MsgCloseEVMWindow` | Abre o cierra la ventana de autorización EVM (v3.2.0; alcance opcional desde v3.2.3); consulta [Ventana de autorización EVM](/getting-started/first-transaction#evm-window). |
| `MsgAuthorizeEVMDelegation` / `MsgClearEVMDelegation` | Consiente o borra una delegación EIP-7702 de la propia cuenta del remitente (v3.2.2); consulta [Delegaciones EIP-7702](#eip-7702). |
| `MsgDeprecateAlgorithm` | Mensaje de gobernanza: inicia el proceso de desaprobación de un algoritmo. Especifica el algoritmo de reemplazo y el período de migración en bloques. |
| `MsgDisableAlgorithm`   | Mensaje de gobernanza: desactiva de emergencia un algoritmo inmediatamente. Requiere una cadena de motivo. Se usa cuando se descubre una vulnerabilidad criptográfica. |

`MsgDeprecateAlgorithm` y `MsgDisableAlgorithm` están actualmente desactivados en mainnet por el circuit breaker (consulta [Parámetros de la Cadena](/appendix/chain-parameters#circuit-breaker)); no están desactivados en la testnet. En ambas redes, desde v3.2.3, se aplican las salvaguardas de gobernanza de algoritmos de las [Reglas de integridad de claves](#key-integrity).

### Extensibilidad

Añadir un algoritmo requiere una versión de software que lo implemente detrás de la interfaz unificada de firma y verificación; el registro y el ciclo de vida de desaprobación/desactivación están controlados por gobernanza.

## Hash SHAKE-256

A partir de v3.1.73, **SHAKE-256** (función de salida extensible SHA-3) es el hash por defecto de los compromisos que QoreChain produce y verifica (raíces de estado y de transición, compromisos de retiro y de disponibilidad de datos, identificadores cross-VM y SVM), proporcionado por el paquete `qorehash`. El hashing de bloques, transacciones y árbol de estado de los frameworks subyacentes, y keccak256 de la EVM, no cambian. SHAKE-256 completa la base criptográfica junto a las firmas Dilithium-5 y el encapsulamiento de claves ML-KEM-1024. El módulo `x/pqc` proporciona utilidades SHAKE-256 en Go puro:

| Función                            | Descripción                       | Salida           |
| ---------------------------------- | --------------------------------- | ---------------- |
| `SHAKE256Hash(data, outputLen)`    | Resumen SHAKE-256 de longitud variable | Longitud arbitraria |
| `SHAKE256Hash32(data)`             | Resumen SHAKE-256 estándar de 256 bits | 32 bytes         |
| `SHAKE256ConcatHash(left, right)`  | Hash de entradas concatenadas     | 32 bytes         |
| `SHAKE256DomainHash(domain, data)` | Hash con separación de dominio    | 32 bytes         |

Estas utilidades respaldan ese valor por defecto y se utilizan para:

* Raíces Merkle que construyen los propios módulos de QoreChain
* Compromisos hash en atestaciones entre capas
* Separación de dominios para diferentes contextos de hash (p. ej., `"leaf:"` vs `"node:"`)

## PQC del Puente

Las atestaciones del puente están diseñadas para usar firmas **Dilithium-5** (ML-DSA-87), de modo que la seguridad entre cadenas no se degrade por el uso de criptografía clásica en la infraestructura del puente. Esto es una intención de diseño: describe cómo se pretende que atesten los validadores del puente, no un comportamiento que pueda ejercitarse hoy en una red en vivo. No hay ninguna ruta de puente activa (consulta [Arquitectura del Puente](/architecture/bridge-architecture#current-status)); desde la v3.2.4 (mainnet desde el 23 de octubre de 2026, testnet desde el 19 de octubre de 2026), registrar un validador del puente requiere además una prueba de posesión de su clave PQC.

## Parámetros del Módulo

| Parámetro                  | Tipo                | Por Defecto       | Descripción                                           |
| -------------------------- | ------------------- | ----------------- | ----------------------------------------------------- |
| `pqc_primary`              | bool                | `true`            | PQC es el esquema de firma principal                  |
| `allow_classical_fallback` | bool                | `false`           | El respaldo solo clásico está cerrado; las txs cosmos deben ser híbridas |
| `min_security_level`       | int32               | `5`               | Nivel de seguridad NIST mínimo para algoritmos aceptados |
| `default_migration_blocks` | int64               | `1,000,000`       | Período de migración por doble firma por defecto en bloques |
| `default_signature_algo`   | AlgorithmID         | `1` (Dilithium-5) | Algoritmo de firma por defecto para nuevos registros de claves |
| `hybrid_signature_mode`    | HybridSignatureMode | `2` (Required)    | Nivel de aplicación de firma híbrida de toda la cadena |

La testnet devuelve estos mismos valores (comprobado el 27 de octubre de 2026). Desde la v3.2.6, ambas redes también los sirven por REST en `GET /qorechain/pqc/v1/params`: la mainnet respondió `200` el 4 de noviembre de 2026 con `pqc_primary` `true`, `allow_classical_fallback` `false`, `min_security_level` `5`, Dilithium-5 como algoritmo por defecto y modo híbrido `required`. En un nodo anterior a v3.2.6 se leen con `qorechaind query pqc params`.

**Versión v3.2.7 (testnet desde el 6 de noviembre de 2026, mainnet desde el 12 de noviembre de 2026).** Tres cambios en la capa post-cuántica forman parte de v3.2.7: multisig híbrido k-de-n para cuentas con multisig clásico (mensaje `MsgRegisterPQCMultisig`, ruta `GET /qorechain/pqc/v1/multisig/{address}`), un coste de verificación fijo de 2,000 de gas por firma post-cuántica, calibrado con mediciones (ML-DSA-87 es aproximadamente 1.8 veces más lento de verificar que secp256k1 en los servidores de la flota) y compatibilidad con SIGN_MODE_TEXTUAL para wallets de hardware y web. Las funcionalidades de protocolo que lo habilitan (`pqc-multisig`, `pqc-verify-gas-calibrated`) figuraban como habilitadas en la testnet el 7 de noviembre de 2026 y se activaron en la mainnet en la altura 4,164,600 (12 de noviembre de 2026). El 12 de noviembre de 2026 `GET /qorechain/pqc/v1/multisig/{address}` respondió `200` en `https://api.qore.host` (`{"found":false,"multisig":null}` para una cuenta sin multisig) y `POST /qorechain/pqc/v1/textual_sign_doc` estaba enrutada (un cuerpo vacío devolvió `400`); todavía no se ha registrado ningún multisig en la mainnet, así que allí no se ha visto en la cadena el mensaje de registro. La compatibilidad con SIGN_MODE_TEXTUAL está en el propio binario de nodo v3.2.7. Los detalles y las formas REST están en [Firma poscuántica](/developer-guide/post-quantum-signing#v327).

## Relacionado

* [Firma Post-Cuántica](/developer-guide/post-quantum-signing) — la biblioteca de código abierto `qorechain-pqc` (seis lenguajes) para estas primitivas y la firma híbrida.
* [Configuración de Wallet](/getting-started/wallet-setup) — crea y gestiona cuentas respaldadas por PQC.
* [Cuentas y firma PQC del SDK](/sdk/concepts/accounts-pqc) — claves y firma post-cuántica desde código.
* [Parámetros de la Cadena](/appendix/chain-parameters) — algoritmos por defecto y configuración de migración.
* [Arquitectura del Puente](/architecture/bridge-architecture) — verificación PQC en paquetes entre cadenas.
