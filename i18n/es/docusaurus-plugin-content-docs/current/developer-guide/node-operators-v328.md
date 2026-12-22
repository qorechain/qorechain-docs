---
slug: /developer-guide/node-operators-v328
title: "Operadores de nodo: lista de comprobación v3.2.8"
sidebar_label: Operadores de nodo v3.2.8
sidebar_position: 11
---

# Operadores de nodo: lista de comprobación v3.2.8

:::note Las redes ejecutan versiones más recientes
La mainnet `qorechain-vladi` ejecuta **v3.3.0** desde el 22 de diciembre de 2026 (altura 4,881,500, propuesta de gobernanza 22; v3.2.10 desde el 9 de diciembre de 2026, altura 4,653,500, propuesta de gobernanza acelerada 21) y la testnet `qorechain-diana` ejecuta **v3.3.0** desde el 8 de diciembre de 2026 (altura 11,529,500, propuesta acelerada de testnet 73). Un nodo que se una ahora instala la versión que nombra el [manifiesto](#manifest): v3.3.0 en ambas redes. Los ajustes de esta página se introdujeron en v3.2.8.
:::

La versión **v3.2.8** llegó a la testnet `qorechain-diana` el 12 de noviembre de 2026 (altura 9,929,500) y a la mainnet `qorechain-vladi` el 18 de noviembre de 2026 (altura 4,273,000, propuesta de gobernanza 17). La mainnet había ejecutado v3.2.7 desde el 12 de noviembre de 2026 (altura 4,164,600, propuesta de gobernanza 16). Todo lo de esta página se aplica también a un nodo de mainnet; los ejemplos usan los endpoints de la testnet salvo que se indique otra cosa.

Esta página es la lista corta de lo que un operador de nodo comprueba y cambia para v3.2.8: las bibliotecas compartidas del paquete, los ajustes del runtime de contratos, los nuevos valores por defecto de `app.toml`, una ruta REST nueva y los pasos para actualizar un nodo que todavía está en v3.2.7. Para la guía completa de nodos, consulta [Operar un Nodo](/developer-guide/running-a-node).

**Por qué importa.** v3.2.8 ejecuta los contratos inteligentes sobre una nueva biblioteca de runtime de contratos y cobra por la memoria y la carga de código que usa una llamada a un contrato. Un nodo que conserve la carpeta de bibliotecas antigua, o que se ejecute con muy poca memoria para contratos, no arrancará o se quedará atrás. El resto de la lista es un pequeño trabajo de configuración.

## 1. Copia la carpeta `lib/` completa {#lib-folder}

Desde v3.2.8 el paquete de la versión contiene `qorechaind` y una carpeta `lib/`. El paquete de v3.2.8 tiene cuatro bibliotecas compartidas:

| Biblioteca | Función |
| --- | --- |
| `libqorepqc.so` | Verificación de firmas post-cuánticas |
| `libqoresvm.so` | Runtime SVM |
| `libwasmvm.x86_64.so` | Biblioteca del runtime de contratos (upstream) |
| `libwasmvmqore_v1.x86_64.so` | Nueva en v3.2.8: la biblioteca del runtime de contratos de QoreChain |

Copia la **carpeta completa**, no archivos sueltos. Una línea `COPY lib/ ...` en un Dockerfile o un `cp -r lib/* ...` en un host bare-metal sigue funcionando cuando una versión posterior añade una biblioteca; una lista de archivos con nombre no.

```bash
# paquete de la mainnet; en la testnet usa el paquete que nombra su manifiesto
tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz
sudo cp qorechaind /usr/local/bin/qorechaind
sudo cp -r lib/. /opt/qorechain/lib/
```

Antes de sustituir por una versión más reciente, puede comprobar una copia preparada como el usuario del nodo con `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs` (v3.2.9 y posteriores). Sustituya `qorechaind` y toda la carpeta `lib/`; el estado del nodo se conserva.

Apunta el cargador a la carpeta a la que copiaste (la entrada `LD_LIBRARY_PATH` o `ld.so.conf.d` que ya usas) y reinicia. Los comandos de arriba son un patrón; usa las rutas de tu propia instalación.

## 2. Caché de memoria de contratos: al menos 256 MiB {#memory-cache}

El runtime de contratos mantiene los contratos compilados en memoria. En `app.toml`, el ajuste `memory_cache_size` de la sección `[wasm]` debe ser de **256 MiB o más**:

```toml
[wasm]
memory_cache_size = 256
```

Un valor inferior a 256 se eleva a 256 cuando arranca el nodo, y el nodo registra una advertencia. Prevé la memoria extra en máquinas pequeñas.

## 3. El directorio de contratos es ahora `<home>/wasm` {#wasm-directory}

El código de contratos compilado vive ahora en `<home>/wasm`, donde `<home>` es el directorio con el que arrancas el nodo (`--home`). Un nodo cuyo código de contratos sigue en la ubicación antigua continúa usándola y registra una advertencia. Puedes mover la carpeta cuando te convenga; detén el nodo antes.

## 4. Nuevos valores por defecto de `app.toml` {#app-toml-defaults}

Un nodo inicializado con v3.2.8 escribe estos valores por defecto. Los archivos `app.toml` existentes **no se reescriben**, así que un nodo actualizado conserva sus valores antiguos hasta que los cambies.

| Ajuste | Nuevo valor por defecto | Qué hace |
| --- | --- | --- |
| `simulation_gas_limit` | `50000000` | Límite de gas para las transacciones simuladas en este nodo. Las wallets y los SDK simulan antes de enviar, y el límite alto permite simular llamadas grandes a contratos |
| Espacios de nombres `api` de JSON-RPC | `eth,net,web3` | El espacio de nombres `txpool` no se sirve por defecto, porque publica las transacciones pendientes del nodo. Añade `txpool` tú mismo solo si lo necesitas |

```toml
simulation_gas_limit = 50000000

[json-rpc]
api = "eth,net,web3"
```

## 5. Límite de gas de las consultas {#query-gas-limit}

Las consultas a contratos se ejecutan bajo un límite de gas local del nodo que controla la sección `[wasm]` de `app.toml`. El equipo de la cadena recomienda fijarlo en `0` (sin límite) en los validadores:

```toml
[wasm]
query_gas_limit = 0
```

Este ajuste solo cambia lo que tu propio nodo responde a las consultas de contratos; no cambia lo que debe contener ningún bloque. Es la recomendación del equipo de la cadena para los validadores; un nodo que atiende consultas públicas puede preferir un límite finito.

## 6. Ruta nueva: `GET /qorechain/svm/v1/params` {#svm-params}

v3.2.8 añade una ruta de solo lectura para los parámetros del módulo SVM. La sirven los nodos en v3.2.8 y posteriores (por tanto, ambas redes) y responde HTTP `501` en un nodo con una versión anterior. El 29 de noviembre de 2026 los parámetros de la mainnet mostraban `enabled` `false`: el carril SVM está desactivado en la mainnet. En la testnet está abierto.

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
```

Respuesta de la testnet el 12 de noviembre de 2026:

```json
{"params":{"max_program_size":"10485760","max_account_data_size":"10485760","compute_budget_max":"1400000","lamports_per_byte":"3480","rent_exemption_multi":"2.000000000000000000","enabled":false,"svm_slot_offset":"0","default_sig_scheme":0,"max_cpi":4,"max_custody_uqor":"10000000000","max_custody_hard_uqor":"1000000000000","max_account_excess_uqor":"10000000000"}}
```

| Campo | Significado |
| --- | --- |
| `enabled` | Si el carril de transacciones SVM está abierto. La respuesta del 12 de noviembre anterior muestra `false`, leída antes de que la propuesta de gobernanza 37 reabriera el carril en la testnet. Está abierto en la testnet y cerrado en la mainnet |
| `max_program_size`, `max_account_data_size` | Límites de tamaño en bytes (10,485,760 cada uno) |
| `compute_budget_max` | El mayor presupuesto de cómputo que puede pedir una transacción (1,400,000) |
| `lamports_per_byte`, `rent_exemption_multi` | Entradas del precio del almacenamiento |
| `svm_slot_offset`, `default_sig_scheme`, `max_cpi` | Desfase de numeración de slots, esquema de firma por defecto y el límite de profundidad de llamadas entre programas |
| `max_custody_uqor`, `max_custody_hard_uqor`, `max_account_excess_uqor` | Límites del QOR nativo que puede mantener una cuenta SVM, en uqor |

Lee `enabled` antes de mostrar un botón de envío SVM; consulta [Desarrollo SVM](/developer-guide/svm-development). La ruta `GET /qorechain/svm/v1/cluster_info` es una ruta aparte que devuelve la identidad del clúster.

## 7. Comprueba el manifiesto {#manifest}

El manifiesto es la fuente de verdad sobre qué binario instalar:

```bash
curl -s https://download.qore.host/testnet/latest.json | jq '{version, minCompatible, upgradeType, upgradeHeight, binary: .binary.url}'
```

Leídos el 22 de diciembre de 2026 (valores de la testnet sin cambios desde el 11 de diciembre de 2026), los dos manifiestos nombraban:

| Campo | Testnet (`/testnet/latest.json`) | Mainnet (`/mainnet/latest.json`) |
| --- | --- | --- |
| `version` | `3.3.0` | `3.3.0` |
| `minCompatible` | `3.3.0` | `3.2.10` |
| `upgradeHeight` | `11529500` | `4881500` |
| Paquete | `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` | `qorechaind-v3.3.0-linux-amd64.tar.gz` |
| Tamaño en bytes | 109,289,458 | 109,615,585 |
| SHA-256 | `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7` | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |

El manifiesto en vivo es la fuente de verdad. Comprueba `version` frente a `minCompatible` antes de fiarte de `binary.url`, y verifica el archivo contra el `sha256` del mismo fichero.

## 8. Actualiza un nodo que sigue en v3.2.7 {#upgrade-from-v327}

La altura de actualización de v3.2.8 ya ha pasado en ambas redes (testnet 9,929,500; mainnet 4,273,000), así que un nodo que sigue en v3.2.7 se detiene en esa altura con `UPGRADE "v3.2.8" NEEDED`. Su estado se conserva. El manifiesto nombra ahora una versión más reciente, así que un nodo con tanto retraso tiene más alturas de actualización que cruzar después de v3.2.8: en la testnet v3.2.9 en 10,424,000, v3.2.10 en 10,654,800 y v3.3.0 en 11,529,500; en la mainnet v3.2.9 en 4,420,000, v3.2.10 en 4,653,500 y v3.3.0 en 4,881,500 (consulta [Actualizaciones](/developer-guide/running-a-node#upgrades)). Los pasos para la altura de v3.2.8 son:

1. Obtén el archivo de v3.2.8 y verifica su SHA-256 (el paquete de la mainnet era `qorechaind-v3.2.8-b3-linux-amd64.tar.gz`, 107,091,599 bytes, SHA-256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`).
2. Detén el nodo.
3. Sustituye `qorechaind` y copia la carpeta `lib/` completa ([paso 1](#lib-folder)).
4. Comprueba `[wasm] memory_cache_size` ([paso 2](#memory-cache)) y decide sobre `simulation_gas_limit`, los espacios de nombres de JSON-RPC y `query_gas_limit` ([pasos 4 y 5](#app-toml-defaults)).
5. Arranca el nodo y vigila el log. Es esperable una advertencia sobre el directorio de contratos o la caché de memoria si no los has cambiado.
6. Confirma que sigue la cadena:

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params | jq '.params.enabled'
```

Un nodo nuevo no necesita estos pasos: arranca desde la versión que nombra el manifiesto de su red (v3.3.0 en ambas redes); consulta [Conexión a la Testnet](/getting-started/connecting-to-testnet) para el state sync y los peers, y [Operar un Nodo](/developer-guide/running-a-node#upgrades) para el historial de actualizaciones.

## Límites y errores

| Lo que ves | Significado | Qué hacer |
| --- | --- | --- |
| `UPGRADE "v3.2.8" NEEDED` y el nodo se detiene en la altura 9,929,500 (testnet) o 4,273,000 (mainnet) | El nodo sigue con el binario v3.2.7 | Sección 8 |
| Error de arranque por una biblioteca compartida que falta | `lib/` no se copió completa, o el cargador no apunta a ella | Sección 1 |
| Advertencia de que `memory_cache_size` se elevó | El valor configurado es inferior a 256 MiB | Fija 256 o más |
| Advertencia sobre el directorio de contratos | El código de contratos sigue en la ubicación antigua | Muévelo a `<home>/wasm` cuando te convenga |
| `501` desde `/qorechain/svm/v1/params` | El nodo es anterior a v3.2.8 | Actualiza el nodo ([sección 8](#upgrade-from-v327)) |

## Páginas relacionadas

* [Operar un Nodo](/developer-guide/running-a-node), incluido [Runtime de contratos en v3.2.8](/developer-guide/running-a-node#v328-node)
* [Operar un Validador](/developer-guide/running-a-validator)
* [Conexión a la Testnet](/getting-started/connecting-to-testnet)
* [Endpoints REST y gRPC](/api-reference/rest-grpc-endpoints)
