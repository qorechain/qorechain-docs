---
slug: /developer-guide/node-operators-v330
title: "Operar un nodo en v3.3.0"
sidebar_label: Operadores de nodos v3.3.0
sidebar_position: 10
---

# Operar un nodo en v3.3.0

La versión **v3.3.0** cambia lo que hace un operador de nodo en cinco puntos: la propia actualización (un binario nuevo y una carpeta `lib/` nueva), un segundo archivo de clave de validador para el consenso poscuántico, un handshake p2p poscuántico híbrido, una raíz de confianza poscuántica para el state sync y un límite a las respuestas muy grandes de `tx_search` y `block_search`. Esta página enumera los pasos en orden y los errores que hay que evitar.

**Dónde se ejecuta.** La testnet `qorechain-diana` ejecuta v3.3.0 desde el 8 de diciembre de 2026 (altura 11,529,500). En la mainnet `qorechain-vladi`, v3.3.0 se aplicó en la altura **4,881,500** (martes 22 de diciembre de 2026, 09:50 UTC, propuesta de gobernanza 22; v3.2.10 se ejecutó allí desde el 9 de diciembre en la altura 4,653,500, propuesta 21). No cambia ningún saldo, dirección, denom (`uqor`, 6 decimales) ni chain id, y no se migra nada. Para toda la versión consulta [Actualización a v3.3.0](/developer-guide/upgrade-v330). Para la lista de comprobación anterior de nodos consulta [Operadores de nodos v3.2.8](/developer-guide/node-operators-v328).

## Los pasos de un vistazo {#steps}

| Cuándo | Quién | Paso |
| --- | --- | --- |
| Antes de la altura | todos los nodos | Permanece en la versión anterior (v3.2.10 en la mainnet). Descarga el paquete v3.3.0, comprueba su sha256, descomprímelo en una carpeta de preparación y ejecuta `check-libs` allí. |
| Antes de la altura | validadores | Haz una copia de seguridad de `config/priv_validator_key.json` y, cuando exista, de `config/priv_validator_pq_key.json`. |
| Antes de la altura | exchanges, Docker, nodos nuevos | Decide la opción de state sync (`trust_pq_hash` o `allow_classical_only`), consulta [state sync](#state-sync). |
| En la altura | todos los nodos | El nodo se detiene con `UPGRADE "v3.3.0" NEEDED`. Sustituye `qorechaind` y toda la carpeta `lib/`, y reinicia. |
| En la altura | usuarios de cosmovisor | Coloca el binario y `lib/` en la carpeta de actualización `v3.3.0` antes de la altura; el cambio es automático. |
| Después, el mismo día | todos los nodos | `qorechaind check-libs` imprime `NATIVE_LIBS_OK`; el nodo produce o sigue bloques; añade `allow_classical_peers` a `config.toml`. |
| Después | validadores | `tx pqc register-consensus-key --from <operator>`, y luego vigila `query pqc consensus-status` hasta que `missing` esté vacío. |
| Después, cuando la flota esté en v3.3.0 | validadores, luego sentries | Establece `allow_classical_peers = false` en el orden indicado en [p2p híbrido](#hybrid-p2p). |
| En cualquier momento | exploradores, exchanges, indexadores | Consulta `tx_search` con un rango de alturas, consulta [búsqueda RPC](#rpc-search). |

## 1. Actualizar el binario {#upgrade}

**Permanece en la versión anterior hasta la detención.** La versión es una actualización coordinada por gobernanza. La actualización la aplica en la altura del plan el binario que se ejecuta allí, así que un nodo mantiene su versión anterior en ejecución hasta entonces. En la mainnet, en la altura 4,881,500, un nodo que seguía en v3.2.10 se detuvo con el mensaje `UPGRADE "v3.3.0" NEEDED`. Ese es el comportamiento previsto. Durante el cambio hay una breve pausa sin bloques, y los endpoints RPC, REST, EVM y SVM se detienen o responden con errores. Los servicios que leen de tu nodo deben aguantarlo.

### Descargar y comprobar {#download}

| Paquete | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

El manifiesto [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) nombra el paquete amd64 y su sha256 (`binary.url`, `binary.sha256`), la altura de la actualización (`upgradeHeight`) y `minCompatible`. Leído el 22 de diciembre de 2026: en el manifiesto `version` es `3.3.0`, `upgradeType` `height`, `upgradeHeight` 4,881,500 y `minCompatible` `3.2.10`, y el paquete pesa 109,615,585 bytes. El manifiesto lista solo el paquete amd64; el sha256 de arm64 de arriba es el publicado con la versión.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

El paquete contiene `qorechaind` y una carpeta `lib/` con las bibliotecas compartidas `libqorepqc`, `libqoresvm` y `libwasmvmqore_v1` (la carpeta puede ganar archivos en versiones posteriores). Comprueba la copia preparada como el usuario del nodo, antes de la altura, sin tocar el nodo en ejecución (ajusta la ruta a donde se descomprimió el archivo):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### Cambio manual {#manual}

Tras la detención, sustituye el binario **y toda la carpeta `lib/`**, y reinicia. Los datos del nodo se conservan.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

Las rutas son un patrón: usa las ubicaciones de tu propia instalación, y la misma opción de ruta de bibliotecas (`LD_LIBRARY_PATH` o una entrada de `ld.so.conf.d`) que ya usas.

### Estructura de cosmovisor {#cosmovisor}

Con cosmovisor, crea antes de la altura la carpeta de actualización con el nombre del plan y coloca en ella el binario y la carpeta de bibliotecas, uno junto al otro, exactamente como en el paquete:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

Asegúrate de que el proceso que inicia cosmovisor encuentra la carpeta `lib/` (la misma opción de ruta de bibliotecas que para la versión actual, apuntando al `lib/` de la actualización). Ejecuta `check-libs` una vez desde esa carpeta antes de la altura.

### Después del reinicio {#after-restart}

1. `qorechaind check-libs` imprime `NATIVE_LIBS_OK`.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` devuelve la altura (`0` significa que aún no se ha aplicado).
3. `GET /status` en el RPC muestra la altura subiendo.

## 2. Validadores: el archivo de clave poscuántica {#validator-key}

Desde v3.3.0 un validador tiene un segundo archivo de clave junto al clásico: `config/priv_validator_pq_key.json` (ML-DSA-65). Firma la mitad poscuántica de cada voto de bloque una vez que el consenso poscuántico está activo.

- **Haz una copia de seguridad como la de `priv_validator_key.json`**, en los mismos lugares, en cuanto exista. Tras la activación un validador no puede firmar sin él.
- Un nodo que tiene una clave clásica pero **ningún archivo de clave poscuántica se niega a arrancar.** Restaura la copia de seguridad.
- Solo si no hay copia de seguridad: arranca el nodo **una vez, a mano,** con `--pqc-generate-new-key`, y luego registra la nueva clave (siguiente sección). Nunca pongas esa opción en una unidad de servicio ni en un archivo de entorno: es una acción de una sola vez, y un nodo que crea una clave nueva en cada arranque firmaría con una clave que la cadena no conoce.
- Una clave que el nodo rechazó nunca se borra: se mueve a `config/priv_validator_pq_key.refused-*.json` y el mensaje te indica el `mv` que la devuelve a su sitio.
- También puedes crear tú mismo el archivo: `qorechaind tx pqc gen-consensus-key` (se niega a sobrescribir un archivo existente).
- Un firmante remoto por tcp necesita `priv_validator_signer_id` en el nodo y `--node-id` en `qore-pq-signer`; se prefiere un socket unix. El firmante remoto se entrega con el nodo, en la misma versión.

## 3. Consenso poscuántico {#pq-consensus}

Desde la activación, cada bloque se firma dos veces: con la clave clásica del validador (el commit que ven los socios, los light clients y el IBC, sin cambios) y con su clave ML-DSA-65 (un segundo commit que viaja en el bloque como `pq_last_commit`).

### Registrar la clave de consenso {#register-consensus-key}

Ejecuta esto en el host del validador, después de la actualización. La cuenta del operador debe poder pagar la comisión.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

Si la clave del operador está en otra máquina, construye la transacción en el host del validador y fírmala donde está la clave:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

Ambas claves firman una prueba que vincula la cadena, la cuenta del operador y la clave exacta, de modo que otra persona no puede copiar un registro. Un registro cuesta 100,000 de gas por sus dos comprobaciones de prueba. Un validador nuevo registra su clave **antes** de `create-validator`. `--pqc-key` nombra la propia clave poscuántica de la cuenta del operador (creada con `tx pqc gen-key`); no es la clave de consenso del validador. Ejecuta `qorechaind tx pqc cosign --help` para ver todas las opciones.

### Vigilar el estado {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

Los mismos datos por REST: `GET /qorechain/pqc/v1/consensus_status` y `GET /qorechain/pqc/v1/consensus_key/<cons-address>` (hex de 20 bytes o dirección valcons). El estado muestra los parámetros (`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), el estado (`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power` y una lista `missing` de validadores en bonding sin clave. La activación necesita que `covered_power` sea igual a `bonded_power`.

Ejemplo real, testnet, leído el 20 de diciembre de 2026:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

Ese día el bloque de la testnet en la altura 12,210,257 llevaba un `pq_last_commit` con 4 firmas junto a las 4 del `last_commit` clásico (`GET /block` en el RPC), y `GET /pq_commit?height=<h>` devolvió `required: true` con `pq_enable_height` 11,572,700 y `missing_pq_signatures` vacío. `key_change_min_blocks` indica `0` allí, lo que significa el valor por defecto de 17,280 bloques.

### La regla de activación {#activation-rule}

- La activación llega como pronto **43,200 bloques después de la altura del plan de actualización** (unos 2.4 días) y **solo cuando el 100 % del poder en bonding tiene claves registradas.** Hasta entonces la cadena funciona como antes y el motor registra en el log los validadores que faltan.
- Una activación rechazada queda pendiente y se completa en el primer bloque cuyo conjunto de claves cubra a los validadores. La gobernanza puede mover `activation_height`.
- **Tras la activación** un validador en bonding sin clave es encarcelado (jailed) al final de un bloque (motivo del evento `in_set`), y crear o liberar (unjail) un validador necesita una clave. La cadena solo se detiene si validadores que tienen más de un tercio del poder no pueden firmar al mismo tiempo.
- **Cambiar una clave:** un validador en bonding puede cambiar su clave poscuántica como máximo una vez cada `key_change_min_blocks` (17,280 bloques, aproximadamente un día; la gobernanza puede reducirlo). **Una clave reemplazada nunca puede registrarse de nuevo.** Una rotación siempre va a una clave nueva, y una copia de seguridad anterior de la clave reemplazada no sirve después. Crea la siguiente clave con `gen-consensus-key --next` y regístrala con `register-consensus-key --next`; el nodo cambia por sí solo dos bloques después del registro.
- Tras la activación se rechaza la evidencia de ataque a light clients, así que un ataque a light clients ya no puede reportarse en la cadena. La doble firma sigue castigándose mediante evidencia de voto duplicado, con ambos votos verificados de forma poscuántica.

Nota sobre la mainnet: el consenso poscuántico está activo. La altura de activación es 4,924,700, y el [bloque 4,924,701](https://rpc.qore.host/block?height=4924701) (24 de diciembre de 2026, 19:38:13 UTC) es el primer bloque que lleva `pq_last_commit`. Desde el bloque 4,924,700 cada voto de validador debe llevar una firma Ed25519 válida y una firma ML-DSA-65 válida, los votos solo clásicos se rechazan y un bloque necesita firmas poscuánticas de más de dos tercios del poder de voto. En los primeros 216 bloques los 8 validadores firmaron todos los bloques con ambas claves. Consulta el estado actual en [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status). Nota sobre la testnet: también está activo en la testnet (consulta el estado de arriba).

## 4. p2p híbrido {#hybrid-p2p}

Dos nodos v3.3.0 abren su conexión cifrada con un intercambio híbrido (X25519 más ML-KEM-768). Un nodo v3.3.0 y un nodo más antiguo se conectan con el handshake clásico mientras `allow_classical_peers` sea true, así que un nodo que arranca pronto o tarde no queda aislado, y un nodo puede sincronizar bloques desde un snapshot antiguo con v3.2.10 hasta la altura del plan.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- **Un `config.toml` escrito por una versión anterior no tiene la línea `allow_classical_peers`.** Entonces se aplica el valor por defecto (true). Añade la línea bajo `[p2p]` para controlarlo.
- `pq_peer_pins` lista pares `node_id:fingerprint`. Un peer fijado es siempre híbrido y se autentica con su clave de nodo poscuántica. Cada nodo registra su huella al arrancar y la guarda en `config/node_pq_key.json`. Fija cada validador a sus sentries y cada sentry a su validador y a los demás sentries, y mantén `pex = false` en los validadores.
- Protección contra degradación: una oferta híbrida eliminada se rechaza (`post-quantum handshake downgrade detected`). Esto se mantiene frente a un atacante clásico. Frente a un atacante capaz de romper el intercambio clásico, solo protegen `pq_peer_pins` o `allow_classical_peers = false`. Los nodos RPC públicos y de archivo que se dejan en `true` siguen abiertos a una degradación.
- La opción afecta a todo el proceso. Con `false`, también se rechaza un firmante remoto tcp de terceros sin el intercambio híbrido; `qore-pq-signer` sobre tcp es solo híbrido.

### El orden seguro {#p2p-order}

1. Actualiza todos los nodos y deja que la flota se estabilice en v3.3.0.
2. Vigila el gauge de Prometheus de peers clásicos (su nombre termina en `p2p_classical_peers`) y la línea de log `Peer connected with the classical handshake`.
3. **Primero los validadores, y solo cuando** ese gauge sea **0** en el validador **y** todos sus sentries ejecuten v3.3.0. Un validador con `pex = false` cuyos sentries siguen siendo clásicos se queda sin peers, pierde bloques y puede ser encarcelado por inactividad.
4. Establece `allow_classical_peers = false` en el validador y reinícialo.
5. **Los sentries al final,** cuando los validadores que tienen detrás ya estén hechos.
6. Los nodos RPC públicos y de archivo pueden quedarse en `true` para que los nodos tardíos aún puedan sincronizar hasta la altura del plan.

**Reversión:** pon `true` y reinicia.

## 5. State sync {#state-sync}

Un nodo nuevo que se une por state sync necesita una raíz de confianza poscuántica, porque el light client clásico por sí solo no puede comprobar un commit poscuántico. En `config.toml`:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- **`trust_pq_hash`:** la segunda mitad (64 caracteres hex) de `keys.binding` en la respuesta de `GET /pq_commit?height=<trust_height>`, leída de dos nodos de confianza, igual que `trust_hash`. Usa un `trust_height` igual o posterior a la altura de activación (mainnet 4,924,700, testnet 11,572,700).
- **`allow_classical_only = true`:** solo mientras la red nunca haya programado el consenso poscuántico. Un snapshot de una cadena donde está activo se rechaza con esta opción.
- Sin ninguna de las dos opciones, un nodo con state sync habilitado no arranca. Establecer ambas se rechaza en un archivo editado a mano.
- Docker: `docker-compose.node.yml` pasa `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY` y `TRUST_PERIOD` (por defecto `168h0m0s`) a `join-network.sh`. Con `TRUST_PQ_HASH` y `ALLOW_CLASSICAL_ONLY` establecidos a la vez, gana la raíz poscuántica. Consulta la [guía para exchanges](/developer-guide/exchange-integration#v330-node-settings).

## 6. Límites de búsqueda RPC {#rpc-search}

`tx_search` y `block_search` ahora rechazan una consulta que coincida con más de `max_search_matches` transacciones o bloques, antes de leer ninguno. El valor por defecto es **100,000** (`config.toml`, `[rpc]`; un `config.toml` escrito por una versión anterior también conserva este valor por defecto). `0` elimina el límite. El rechazo en la testnet, leído el 20 de diciembre de 2026:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

Consulta en su lugar por rango de alturas. Es unas 15 veces más barato que una consulta sin rango que coincida con 100,000 resultados:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

El texto de la consulta es `tx.height >= A AND tx.height <= B`, opcionalmente con `AND message.sender='<address>'` u otro filtro de eventos. Una consulta de historial de cuenta (una hot wallet) que coincida con menos de 100,000 transacciones sigue funcionando sin rango. En `block_search`, usa `block.height >= A AND block.height <= B`; un rango estrecho devolvió bloques en la testnet. Un `block_search` amplio como `block.height>1` no respondió en 60 segundos en el nodo público de la testnet; no confíes en consultas amplias de `block_search`.

Otras opciones del nodo:

| Opción | Dónde | Por defecto | Significado |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | Las coincidencias por encima de esto se rechazan. 0 lo elimina. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | Las búsquedas adicionales esperan un hueco. 0 lo elimina. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | Número de búsquedas de transacciones REST/gRPC a la vez; las demás esperan hasta `tx-search-wait-timeout` (por defecto 5 s), y luego reciben `ResourceExhausted` y pueden reintentar. Un valor de 0 o menor significa el valor por defecto. |

Las funciones de búsqueda publicadas de los SDK aceptan un rango de alturas como dos condiciones adicionales en la consulta de eventos: `tx.height>=A` y `tx.height<=B`.

## Errores que vemos (FAQ) {#faq}

**El nodo se reinicia en bucle con un mensaje sobre una biblioteca que falta o una versión de biblioteca incorrecta.** Sustituiste `qorechaind` pero dejaste la carpeta `lib/` antigua. Sustituye ambos: la carpeta entera, no archivos sueltos, y luego ejecuta `qorechaind check-libs`. Debe imprimir `NATIVE_LIBS_OK`.

**El validador se niega a arrancar y habla de `priv_validator_pq_key.json`.** El nodo tiene una clave clásica pero ningún archivo de clave poscuántica. Restaura `config/priv_validator_pq_key.json` desde tu copia de seguridad. Solo si no tienes copia de seguridad, arranca una vez a mano con `--pqc-generate-new-key` y luego ejecuta `register-consensus-key`. Hasta que la clave esté registrada y activa, el validador no puede firmar votos poscuánticos.

**Registré una clave nueva y ahora se rechaza la antigua.** Una clave reemplazada nunca puede registrarse de nuevo, y solo puedes cambiar una clave una vez por `key_change_min_blocks`. Conserva la copia de seguridad de la clave que está registrada ahora, no de una anterior.

**La actualización parece atascada en la altura.** Esa es la detención. Un nodo v3.2.10 se detiene con `UPGRADE "v3.3.0" NEEDED` hasta que cambies el binario y `lib/`. Un nodo que permanece en v3.2.10 después de la altura no está en la cadena.

**Mi validador perdió todos sus peers después de establecer `allow_classical_peers = false`.** Un sentry seguía en v3.2.10 o con peers clásicos, y el validador (con `pex = false`) no tenía otra ruta. Vuelve a poner el valor en `true`, reinicia, actualiza los sentries, comprueba el gauge de peers clásicos y vuelve a intentarlo. Orden: primero los validadores cuando sus sentries ejecuten v3.3.0, luego los sentries.

**Establecí la opción pero no cambió nada.** Un `config.toml` más antiguo no tiene la línea `allow_classical_peers`. Añádela bajo `[p2p]`.

**El nodo nuevo se niega a arrancar con state sync activado.** No está establecido ni `trust_pq_hash` ni `allow_classical_only = true`. Consulta [state sync](#state-sync).

**`tx_search` devuelve "more than 100000 transactions".** Añade `tx.height >= A AND tx.height <= B` a la consulta, o aumenta `max_search_matches` en un nodo que ejecutes tú mismo.

**El validador fue encarcelado tras la activación.** Un validador en bonding sin clave de consenso registrada es encarcelado una vez que el consenso poscuántico está activo. Registra la clave y luego libéralo (`tx slashing unjail`; unjail también necesita una clave).

## Límites {#limits}

- El consenso poscuántico se refiere a las firmas de bloque de los validadores. El commit clásico que ven los clientes ligeros y el IBC no cambia, y esto no convierte en poscuánticas las conexiones IBC, los puentes, los relayers ni las conexiones de los socios.
- El p2p híbrido protege contra un ataque de grabar ahora y descifrar después en la conexión. No autentica a un peer que no esté fijado más allá de su node id.
- Esta página no cubre las funciones que están integradas en v3.3.0 pero se abren en la mainnet paso a paso mediante gobernanza (el carril compatible con Solana, el puente QCB, el Quantum Vault, el IBC mediante QORel, el gas en USDT y precompilados EVM adicionales). Están en vivo en la testnet ahora. No cambian nada de los pasos anteriores.
- No probado para esta página: el paquete arm64 (checksum tomado de la versión, el archivo en sí no se descargó), una actualización con cosmovisor, `register-consensus-key` contra un validador en ejecución y el envío de las transacciones de clave de consenso (las envían los validadores; la ayuda de los comandos se comprobó en la compilación de la versión v3.3.0).
