---
slug: /appendix/networks
title: Redes
sidebar_label: Redes
sidebar_position: 4
---

# Redes

Una referencia consolidada de las redes de QoreChain: identificadores de cadena, IDs de cadena EVM, denominación del token, prefijos de direcciones, endpoints públicos y puertos de servicio estándar.

## Las redes de un vistazo

| | Mainnet | Testnet |
|---|---|---|
| **Estado** | En producción | Testnet activa |
| **Chain ID de Cosmos** | `qorechain-vladi` | `qorechain-diana` |
| **Chain ID de EVM (EIP-155)** | **9801** (hex `0x2649`) | **9800** (hex `0x2648`) |
| **En producción desde** | Primer lanzamiento público el 7 de junio de 2026. La cadena se reinició más tarde: el bloque 1 de la cadena actual es del 29 de junio de 2026, 17:03 UTC | 1 de julio de 2026 (continua desde entonces; sin reinicio) |
| **Versión de la cadena** | v3.3.0 (aplicada en la altura 4,881,500, 22 de diciembre de 2026, propuesta de gobernanza 22). La v3.2.10 se aplicó en la altura 4,653,500 el 9 de diciembre de 2026 (propuesta de gobernanza acelerada 21), la v3.2.9 se aplicó en la altura 4,420,000 el 26 de noviembre de 2026 (propuesta 18), la v3.2.8 se aplicó en la altura 4,273,000 el 18 de noviembre de 2026 (propuesta 17), la v3.2.7 se aplicó en la altura 4,164,600 el 12 de noviembre de 2026 (propuesta 16), la v3.2.6 en la altura 4,020,000 el 4 de noviembre de 2026 (propuesta 15), la v3.2.5 en la altura 3,906,833 el 29 de octubre de 2026, la v3.2.4 en la altura 3,742,566 el 23 de octubre de 2026 y la v3.2.3 en la altura 3,662,051 el 20 de octubre de 2026 | v3.3.0 (aplicada en la altura 11,529,500, 8 de diciembre de 2026, por la propuesta de gobernanza acelerada de testnet 73; la testnet la recibió primero y la mainnet la siguió el 22 de diciembre de 2026). La v3.2.10 se aplicó en la altura 10,654,800 el 24 de noviembre de 2026 (propuesta 43), la v3.2.9 se aplicó en la altura 10,424,000 el 20 de noviembre de 2026 (propuesta 39), la v3.2.8 se aplicó en la altura 9,929,500 el 12 de noviembre de 2026, v3.2.7 en la altura 9,594,600 el 6 de noviembre, v3.2.6 en la altura 8,970,638 el 27 de octubre, v3.2.5 en la 8,890,800 el 26 de octubre y v3.2.4 en la 8,337,253 el 19 de octubre |
| **Tiempo de bloque (promedio medido)** | unos 4,8 s | unos 1,5 s |
| **Firmas de bloque de los validadores** | Ed25519 y, junto a ella, ML-DSA-65 desde el bloque 4,924,700 (24 de diciembre de 2026); obligatoria desde ese bloque | Ed25519 y, desde el bloque 11,572,700 (9 de diciembre de 2026), una firma ML-DSA-65 obligatoria junto a ella |
| **Manifiesto de versión** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **Framework** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **Precio mínimo de gas** | `0.1uqor` | `0.1uqor` |
| **Tokens de prueba** | Ninguno | Fest tokens fUSD, fETH y fBTC (sin valor; véase [Faucet](/dashboard/faucet#fest-tokens)) |
| **Guía de conexión** | [Conexión a Mainnet](/getting-started/connecting-to-mainnet) | [Conexión a Testnet](/getting-started/connecting-to-testnet) |

Ambos manifiestos son la fuente de verdad de la versión que debe ejecutar un nodo nuevo. Ambas redes reciben actualizaciones coordinadas mediante gobernanza, por lo que cada manifiesto incluye el `upgradeHeight` de su versión actual y una versión `minCompatible`. Un nodo nuevo necesita v3.3.0 en ambas redes, con el paquete que nombra el manifiesto de cada red. Según la lectura del 22 de diciembre de 2026, el manifiesto de la mainnet tenía `version` 3.3.0, `minCompatible` 3.2.10, `upgradeHeight` 4881500 y el paquete `qorechaind-v3.3.0-linux-amd64.tar.gz` (109,615,585 bytes, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`); el manifiesto de la testnet (también leído el 22 de diciembre de 2026) tenía `version` y `minCompatible` 3.3.0, `upgradeHeight` 11529500 y el paquete `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109,289,458 bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). La testnet recibe cada versión primero, por lo que un nodo que se une a cualquiera de las dos redes debe seguir su propio manifiesto. Un nodo que seguía en v3.2.10 se detuvo en la altura 4,881,500 de la mainnet con `UPGRADE "v3.3.0" NEEDED`. Lecturas anteriores: el 11 de diciembre de 2026 el manifiesto de la mainnet tenía `version` 3.2.10, `minCompatible` 3.2.9, `upgradeHeight` 4653500 y el paquete `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111,889,348 bytes, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`); el 29 de noviembre de 2026 el manifiesto de la mainnet nombraba `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111,751,202 bytes, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000) y el manifiesto de la testnet `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111,890,694 bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800); el 19 de noviembre de 2026 el manifiesto de la mainnet nombraba el paquete `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107,091,599 bytes, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000); el 12 de noviembre de 2026 había nombrado `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 bytes, `upgradeHeight` 4164600), el mismo paquete que nombraba el manifiesto de la testnet el 7 de noviembre de 2026, cuando la testnet ejecutaba la v3.2.7. Lea el nombre y la suma de comprobación del paquete actual en el manifiesto, y consulte [Conexión a la red de pruebas](/getting-started/connecting-to-testnet). No copie nunca un binario de una red a la otra.

## Endpoints públicos {#public-endpoints}

Todos los endpoints públicos se sirven a través de HTTPS.

| Servicio | Mainnet | Testnet |
|---|---|---|
| RPC de consenso | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| WebSocket de consenso | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| REST de Cosmos (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| JSON-RPC de EVM | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| WebSocket de EVM | — | `wss://evm-ws-testnet.qore.host` |
| JSON-RPC de SVM (compatible con Solana) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| Explorador de bloques | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (cambie a Testnet) |
| Descargas (binario / génesis / snapshot) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
El endpoint público de SVM de la mainnet es de **solo lectura**. Para transacciones SVM en la testnet, consulte [SVM en la testnet](/developer-guide/svm-testnet-v329). Para cargas de trabajo intensivas o de producción, ejecute su propio nodo — consulte [Ejecutar un nodo](/developer-guide/running-a-node). No hay un endpoint gRPC nativo público (los hosts REST responden a gRPC-web; consulte [Endpoints REST / gRPC](/api-reference/rest-grpc-endpoints)) ni un WebSocket de EVM público en mainnet. En los endpoints públicos de EVM, `eth_getLogs` acepta como máximo 10,000 bloques por consulta y `txpool_content` está deshabilitado (un nodo autoalojado sirve el namespace completo); consulte [Namespace eth_](/api-reference/json-rpc-eth_-namespace).
:::

### Historial en el RPC de consenso público {#rpc-history}

Los nodos RPC de consenso públicos conservan un historial acotado, y su índice de bloques y transacciones empieza donde el nodo que atiende empezó a indexar por última vez (en un nodo reconstruido por state sync, la altura del state sync), no en el bloque 1. `/status` informa de `earliest_block_height`, y `/block` por debajo de esa altura responde con un error explícito de "no disponible". `/block_search` y `/tx_search` no lo hacen: una consulta de alturas por debajo del inicio del índice devuelve `total_count` `0` sin ningún error. Por tanto, un resultado de búsqueda vacío de un RPC público no demuestra que no ocurriera nada en esas alturas. En la testnet el índice empieza actualmente varios millones de bloques después del génesis. Para un historial completo, consulte un nodo de archivo que ejecute usted mismo (con `pruning = "nothing"` y el indexador de transacciones activado desde el génesis) o use el explorador de bloques.

:::tip
Si un script recibe `403 Forbidden` de un endpoint público, establezca una cabecera `User-Agent` explícita (el agente predeterminado de `urllib` de Python está bloqueado; los clientes `requests`, `curl`, Node y Go funcionan tal cual).
:::

:::caution Lane de transacciones SVM cerrado en la mainnet, abierto en la testnet
En `qorechain-vladi` el lane de ejecución SVM está **cerrado** (`GET /qorechain/svm/v1/params` mostraba `enabled` `false` el 29 de noviembre de 2026). Esto incluye el envío a través de su propio nodo, así que use allí las interfaces de Cosmos o EVM. En `qorechain-diana` el lane está **abierto** (`enabled` `true`). Consulte [Desarrollo SVM](/developer-guide/svm-development) y [SVM en la testnet](/developer-guide/svm-testnet-v329).
:::

## Límites de los endpoints públicos {#public-limits}

Los hosts públicos son compartidos, por lo que tienen límites. Trabaje dentro de ellos o ejecute su propio nodo (consulte [Ejecutar un nodo](/developer-guide/running-a-node)) para un uso más intensivo.

- **Tasa de solicitudes.** Los hosts de la testnet aceptan 1,200 solicitudes por cada 60 segundos desde una misma dirección IP; por encima de ese límite la dirección se bloquea durante 60 segundos.
- **JSON-RPC de SVM.** `getSignaturesForAddress` devuelve como máximo 1,000 entradas por llamada, un lote contiene como máximo 100 solicitudes y el cuerpo de una solicitud pesa como máximo 1 MB.
- **Filtros EVM.** Un cliente puede mantener como máximo 16 filtros. El límite se cuenta por usuario en ambas redes (en la mainnet desde la actualización v3.2.8 del 18 de noviembre de 2026).
- **Ejecución EVM por JSON-RPC.** Para llamar a un contrato sin enviar una transacción, o para estimar el gas, use `eth_call` y `eth_estimateGas` en el host JSON-RPC de EVM (`evm.qore.host`, `evm-testnet.qore.host`). Las rutas REST bajo `/cosmos/evm/vm/v1/` para `eth_call`, `estimate_gas` y trazado, y sus formas gRPC-web, no están disponibles en los endpoints públicos y responden 403. Las API de depuración y trazado tampoco se ofrecen en los endpoints públicos: ejecute su propio nodo para usarlas. La simulación de transacciones de Cosmos (`/cosmos/tx/v1beta1/simulate`) sigue disponible, por lo que las wallets que estiman el gas mediante simulación, Keplr incluida, siguen funcionando.

## Token y direcciones

| Elemento | Valor |
|---|---|
| **Denominación de visualización** | QOR |
| **Denominación base** | uqor (1 QOR = 10⁶ uqor) |
| **Decimales por interfaz** | Cosmos **6** (`uqor`) · EVM **18** (estilo wei; 1 uqor = 10¹² wei) · SVM **9** (lamports; 1 uqor = 1,000 lamports) |
| **Tipo de moneda HD (BIP-44)** | `118` |
| **Prefijo Bech32 de cuentas** | `qor` (p. ej. `qor1...`) |
| **Prefijo Bech32 de validadores** | `qorvaloper` (p. ej. `qorvaloper1...`) |

Las tres interfaces exponen **un único saldo nativo de QOR unificado**: la misma clave controla los mismos fondos bajo sus formas de dirección `qor1...` (Cosmos), `0x...` (EVM) y base58 (SVM).

## Puertos estándar

Estos son los puertos de servicio estándar que expone un nodo QoreChain que usted mismo ejecuta.

| Servicio | Puerto |
|---|---|
| RPC de Cosmos | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| JSON-RPC de EVM | 8545 |
| JSON-RPC de EVM (WebSocket) | 8546 |
| JSON-RPC de SVM (compatible con Solana) | 8899 |
| Métricas de Prometheus | 26660 |

## Endpoints y acceso

- Para la conexión de nodos, peers, génesis y snapshots, siga [Conexión a Mainnet](/getting-started/connecting-to-mainnet) o [Conexión a Testnet](/getting-started/connecting-to-testnet).
- Para el acceso programático desde una aplicación, utilice el [SDK de QoreChain](/sdk/overview), que resuelve la configuración de red por usted.
- El **explorador de bloques** público está en [explore.qore.network](https://explore.qore.network); el Dashboard en [dashboard.qorechain.io](https://dashboard.qorechain.io) incluye su propia vista de explorador, y el **Faucet** de testnet es accesible desde allí (consulte [Faucet del Dashboard](/dashboard/faucet)).
- Esta documentación se publica en [docs.qorechain.io](https://docs.qorechain.io).

## Añadir a MetaMask

Para añadir una red QoreChain a una billetera EVM como MetaMask, utilice los IDs de cadena EVM indicados arriba — **9801** para mainnet con `https://evm.qore.host`, y **9800** para testnet con `https://evm-testnet.qore.host` — con `https://explore.qore.network` como URL del explorador de bloques. Consulte [Configuración de la billetera](/getting-started/wallet-setup) para la guía paso a paso.

## Relacionado

* [Conexión a Mainnet](/getting-started/connecting-to-mainnet) — únase a la red en producción `qorechain-vladi`.
* [Conexión a Testnet](/getting-started/connecting-to-testnet) — únase a la testnet Diana.
* [Guía para exchanges e integradores](/developer-guide/exchange-integration) — depósitos, retiros y operaciones de nodos para integradores.
* [Parámetros de la cadena](/appendix/chain-parameters) — configuración canónica de la cadena.
* [Descripción general del SDK](/sdk/overview) — resuelva la configuración de red desde el código.
