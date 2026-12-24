---
slug: /getting-started/connecting-to-testnet
title: Conexión a la red de pruebas
sidebar_label: Conexión a la red de pruebas
sidebar_position: 4
---

# Conexión a la red de pruebas

Únete a la red de pruebas activa QoreChain Diana configurando tu nodo con el archivo génesis, los pares y la configuración de red correctos.

:::note
Esta página cubre la red de pruebas **`qorechain-diana`** (ID de cadena EVM **9800**). La red principal (**`qorechain-vladi`**, ID de cadena EVM **9801**; lanzada por primera vez el 7 de junio de 2026; primer bloque de la cadena actual el 29 de junio de 2026) ejecuta la versión **v3.3.0** desde el 22 de diciembre de 2026 y tiene su propia página dedicada **Conexión a la red principal** con génesis, pares y detalles de conexión independientes. La red de pruebas la recibió primero: ejecuta la **v3.3.0** desde el 8 de diciembre de 2026 (altura 11,529,500), después de la v3.2.10 desde el 24 de noviembre (ejecutó la v3.2.9 desde el 20 de noviembre, la v3.2.8 desde el 12 de noviembre, la v3.2.7 desde el 6 de noviembre y la v3.2.6 desde el 27 de octubre); su manifiesto de versión está en [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json).
:::

## Endpoints públicos

Si solo necesitas **consultar la red de pruebas o difundir transacciones**, utiliza los endpoints públicos:

| Servicio | URL |
|---|---|
| RPC de consenso | `https://rpc-testnet.qore.host` (WebSocket: `wss://rpc-testnet.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api-testnet.qore.host` |
| JSON-RPC de EVM | `https://evm-testnet.qore.host` (ID de cadena `9800`) |
| WebSocket de EVM | `wss://evm-ws-testnet.qore.host` |
| JSON-RPC de SVM (compatible con Solana) | `https://svm-testnet.qore.host` |
| Explorador de bloques | [explore.qore.network](https://explore.qore.network) (cambia a Testnet) |

El QOR de la red de pruebas está disponible en el [faucet del panel de control](/dashboard/faucet), que también puede enviar los [tokens de prueba Fest](/dashboard/faucet#fest-tokens) exclusivos de la red de pruebas (fUSD, fETH, fBTC; sin valor).

Hay un solo JSON-RPC de EVM público para la testnet. Para comprobar resultados de forma independiente, ejecuta tu propio nodo: consulta [las preguntas frecuentes](/appendix/faq#testnet-second-evm-rpc).

Los hosts públicos son compartidos y tienen límites (tasa de solicitudes, tamaños del RPC de SVM, filtros EVM); `eth_call` y la estimación de gas pasan por el host JSON-RPC de EVM. Consulte [Límites de los endpoints públicos](/appendix/networks#public-limits).

---

## Instalación

La fuente de verdad canónica para el binario actual de la red de pruebas, el génesis, los pares y el punto de confianza del state sync es el **manifiesto de la red de pruebas**, actualizado en vivo en `https://download.qore.host/testnet/latest.json`. Tiene el mismo formato que el manifiesto de la red principal, por lo que los pasos de instalación son los mismos — descárgalo y usa sus valores en lugar de fijar una versión o un checksum en el código:

```bash
curl -s https://download.qore.host/testnet/latest.json -o latest.json
jq -r '.version, .minCompatible, .upgradeHeight' latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib

qorechaind init my-node --chain-id qorechain-diana
```

La red de pruebas recibe actualizaciones coordinadas mediante propuestas de gobernanza, por lo que su manifiesto incluye un `upgradeHeight` y `minCompatible` es igual a la versión actual. Un nodo que se une ahora necesita la versión indicada en el manifiesto, que es la **v3.3.0** (altura 11,529,500, propuesta de gobernanza acelerada 73 de la testnet, 8 de diciembre de 2026). Según la lectura del 11 de diciembre de 2026, el manifiesto tenía `version` 3.3.0, `minCompatible` 3.3.0 y `upgradeHeight` 11529500, y su binario era `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109,289,458 bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Copia la carpeta `lib/` completa del paquete, y lee del manifiesto `version`, `minCompatible`, `upgradeHeight` y el nombre, el tamaño y el sha256 del paquete. El 29 de noviembre de 2026 (v3.2.10) el manifiesto indicaba `version` 3.2.10, `minCompatible` 3.2.10 y `upgradeHeight` 10654800, y su binario era `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111,890,694 bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`). El 12 de noviembre de 2026 (v3.2.8) el manifiesto indicaba `version` 3.2.8, `minCompatible` 3.2.8 y `upgradeHeight` 9929500, y su binario era `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107,091,599 bytes, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Como referencia, el 7 de noviembre de 2026 (v3.2.7) el manifiesto indicaba `version` 3.2.7, `minCompatible` 3.2.7 y `upgradeHeight` 9594600, y su binario era `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 bytes, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Mantén el reloj del sistema sincronizado por NTP.

**Nodo que sigue en v3.2.7.** Se detiene en la altura 9,929,500. Sustituye `qorechaind` y copia la carpeta `lib/` completa del paquete v3.2.8 (añade una biblioteca junto a las existentes) y vuelve a iniciarlo: el estado se conserva y no hace falta resincronizar.

| Versión | Altura en la red de pruebas | Fecha de aplicación |
| --- | --- | --- |
| v3.2.2 | 6,905,034 | 2 de octubre de 2026 |
| v3.2.3 | 8,003,746 | 15 de octubre de 2026 |
| v3.2.4 | 8,337,253 | 19 de octubre de 2026 |
| v3.2.5 | 8,890,800 | 26 de octubre de 2026 |
| v3.2.6 | 8,970,638 | 27 de octubre de 2026 (16:58 UTC) |
| v3.2.7 | 9,594,600 | 6 de noviembre de 2026 (hacia las 15:00 UTC) |
| v3.2.8 | 9,929,500 | 12 de noviembre de 2026 (hacia las 03:35 UTC) |
| v3.2.9 | 10,424,000 | 20 de noviembre de 2026 (hacia las 08:58 UTC) |
| v3.2.10 | 10,654,800 | 24 de noviembre de 2026 (hacia las 07:32 UTC) |
| v3.3.0 | 11,529,500 | 8 de diciembre de 2026 (hacia las 22:33 UTC) |

La red de pruebas recibe cada versión antes que la red principal. La red principal aplicó v3.2.4 en la altura 3,742,566 el 23 de octubre de 2026, v3.2.5 en la altura 3,906,833 el 29 de octubre de 2026 (propuesta de gobernanza 14), v3.2.6 en la altura 4,020,000 el 4 de noviembre de 2026 (propuesta de gobernanza 15), v3.2.7 en la altura 4,164,600 el 12 de noviembre de 2026 (propuesta de gobernanza 16), v3.2.8 en la altura 4,273,000 el 18 de noviembre de 2026 (propuesta de gobernanza 17), v3.2.9 en la altura 4,420,000 el 26 de noviembre de 2026 (propuesta de gobernanza 18), v3.2.10 en la altura 4,653,500 el 9 de diciembre de 2026 (propuesta de gobernanza 21) y v3.3.0 en la altura 4,881,500 el 22 de diciembre de 2026 (propuesta de gobernanza 22). La red de pruebas recibió v3.3.0 primero, el 8 de diciembre de 2026. Desde el bloque 11,572,700 (9 de diciembre de 2026), un validador de la testnet debe firmar con ML-DSA-65 junto a Ed25519; los validadores de la mainnet deben hacer lo mismo desde el bloque 4,924,700 (24 de diciembre de 2026). Los manifiestos son independientes, así que nunca copies un binario de una red a la otra (las novedades se enumeran en el [Historial de versiones](/appendix/version-history#v330)).

---

## Descargar el génesis

Reemplaza tu archivo génesis local por el génesis oficial de la red de pruebas, usando la URL y el SHA-256 del manifiesto obtenido arriba:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

El mismo archivo también lo sirve en vivo la propia cadena:

```bash
curl -s https://rpc-testnet.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

Este archivo define el estado inicial de la red de pruebas Diana, incluido el conjunto de validadores, las asignaciones de tokens y los parámetros de los módulos.

:::note La red de pruebas se actualiza en su lugar
Diana funciona de forma continua desde el 1 de julio de 2026 y se actualiza mediante propuestas de gobernanza, igual que la red principal. La red de pruebas es una red de staging y puede reiniciarse sin previo aviso: si tu nodo deja de sincronizar, revisa el manifiesto y los anuncios de Discord, luego vuelve a descargar el génesis y empieza desde un directorio de datos limpio. El sentry público conserva solo los bloques recientes, por lo que un nodo nuevo debería usar state sync (abajo) en lugar de reproducir desde el génesis.
:::

---

## Configurar los pares

Lee las listas actuales de pares y seeds desde el manifiesto en lugar de fijar en el código los ID de nodo y los hosts:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Abre `~/.qorechaind/config/config.toml` y asigna a los campos `persistent_peers` (y `seeds`) esos valores:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Configura también el precio mínimo de gas en `~/.qorechaind/config/app.toml` (la red de pruebas usa el mismo mínimo de **0.1uqor** que la red principal):

```toml
minimum-gas-prices = "0.1uqor"
```

### Ajustes recomendados

Un nodo completo no elige el tiempo de bloque — lo eligen los validadores (la red de pruebas produce actualmente un bloque aproximadamente cada 1,5 segundos). Deja los timeouts de consenso en sus valores predeterminados, a menos que operes un validador y el grupo de validadores te haya dado valores. Un ajuste útil de mempool para un nodo RPC público, en `config.toml`:

```toml
[mempool]
size = 5000
```

---

## Arranque rápido (state sync)

El campo `stateSync` del manifiesto contiene un par de altura/hash de confianza que se actualiza con regularidad:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

Configura la sección `[statesync]` de `config.toml` con esos valores y los `rpcServers` del manifiesto. Consulta [Ejecutar un nodo](/developer-guide/running-a-node) para ver el flujo completo.

### Define `trust_pq_hash` {#trust-pq-hash}

En la testnet, el state sync también necesita `trust_pq_hash` en `[statesync]`: sin él, un nodo nuevo se niega a arrancar. El manifiesto no incluye este valor y el script público de incorporación no lo establece, así que añádelo a mano. La altura de confianza debe ser 11,572,700 o posterior. El valor son los últimos 32 bytes de `keys.binding` (base64 de 64 bytes) de la ruta `pq_commit` en tu altura de confianza, escritos como 64 caracteres hexadecimales:

```bash
curl -s "https://rpc-testnet.qore.host/pq_commit?height=${TRUST_HEIGHT}" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<the 64 hex characters>"
```

La ruta y la forma de su respuesta se leyeron del endpoint en vivo el 11 de diciembre de 2026. No se arrancó ningún nodo con el valor para esta página.

---

## Iniciar el nodo

Lanza tu nodo para empezar a sincronizar con la red:

```bash
./qorechaind start
```

El nodo se conecta a los pares y comienza a descargar bloques (desde el génesis, o desde la altura de confianza si usas state sync). El tiempo de sincronización inicial depende de la altura actual de la cadena y de la velocidad de tu red.

---

## Comprobar el estado de sincronización

Verifica que tu nodo se esté poniendo al día con el último bloque:

```bash
curl localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — El nodo todavía se está sincronizando. Espera a que se ponga al día.
* `false` — El nodo está totalmente sincronizado y procesando bloques nuevos.

También puedes comprobar la última altura de bloque:

```bash
curl localhost:26657/status | jq '.result.sync_info.latest_block_height'
```

---

## Monitorización

QoreChain expone varios endpoints para monitorizar la salud y el rendimiento del nodo.

### Métricas de Prometheus

Las métricas en bruto están disponibles en:

```
http://localhost:26660/metrics
```

Estas métricas pueden ser recopiladas por cualquier colector compatible con Prometheus.

### Paneles de Grafana

Si lo ejecutas mediante Docker Compose, Grafana está disponible en:

```
http://localhost:3001
```

En el primer inicio de sesión, establece tus propias credenciales cuando se te solicite — no dejes las predeterminadas. Los paneles preconfigurados muestran la producción de bloques, el rendimiento de transacciones, las conexiones de pares y el uso de recursos.

### Comprobación de estado REST

La API REST proporciona un endpoint de estado rápido:

```
http://localhost:1317
```

---

## Referencia de puertos

| Puerto  | Protocolo | Descripción                                        |
| ------- | --------- | -------------------------------------------------- |
| `26657` | TCP       | RPC — consultar y difundir transacciones           |
| `26656` | TCP       | P2P — comunicación de red entre pares              |
| `1317`  | HTTP      | API REST — consultar el estado de la cadena vía HTTP |
| `9090`  | gRPC      | API gRPC — acceso programático a la cadena         |
| `8545`  | HTTP      | JSON-RPC de EVM — RPC compatible con Ethereum (ID de cadena `9800`) |
| `8546`  | WebSocket | WebSocket de EVM — suscripciones a eventos EVM en tiempo real |
| `8899`  | HTTP      | RPC de SVM: RPC compatible con Solana (el carril de transacciones SVM está abierto en la testnet; consulta [SVM en la testnet](/developer-guide/svm-testnet-v329)) |
| `26660` | HTTP      | Endpoint de métricas de Prometheus                 |

---

## Próximos pasos

* [Configuración de la cartera](/getting-started/wallet-setup) — Configura una cartera para la red de pruebas
* [Tu primera transacción](/getting-started/first-transaction) — Envía tu primera transferencia de QOR
