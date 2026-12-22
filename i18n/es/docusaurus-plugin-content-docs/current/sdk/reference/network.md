---
slug: /sdk/reference/network
title: Red y endpoints
sidebar_label: Red y endpoints
sidebar_position: 1
---

# Referencia de red y endpoints

## Mainnet

| Campo | Valor |
| --- | --- |
| Preajuste de red | `mainnet` |
| Chain id | `qorechain-vladi` (lanzada por primera vez el 7 de junio de 2026; primer bloque de la cadena actual el 29 de junio de 2026) |
| Versión de la cadena | v3.3.0 (desde la altura 4,881,500, 22 de diciembre de 2026, propuesta de gobernanza 22; la v3.2.10 se aplicó en la altura 4,653,500 el 9 de diciembre de 2026, propuesta 21; la v3.2.9 se aplicó en la altura 4,420,000 el 26 de noviembre de 2026, propuesta 18; la v3.2.8 se aplicó en la altura 4,273,000 el 18 de noviembre de 2026, propuesta 17; la v3.2.7 se aplicó en la altura 4,164,600 el 12 de noviembre de 2026, propuesta 16; la v3.2.6 se aplicó en la altura 4,020,000 el 4 de noviembre, la v3.2.5 en la altura 3,906,833 el 29 de octubre y la v3.2.4 en la altura 3,742,566 el 23 de octubre). El SDK 0.14.0 añadió soporte de cliente para v3.2.8 (la versión actual es la 0.15.0, Go y Java 0.15.1); el SDK 0.12.0 es el cliente para v3.2.5 y funciona en v3.2.6 y v3.2.7 (el formato de firma no cambió); la 0.10.0 fue el cliente para v3.2.4 |
| Chain ID de EVM | `9801` |
| Token de visualización | `QOR` |
| Denominación base | `uqor` |
| Unidades base por QOR | `10^6` |
| Prefijo bech32 de cuenta | `qor` |
| Prefijo bech32 de validador | `qorvaloper` |

## Testnet

| Campo | Valor |
| --- | --- |
| Preajuste de red | `testnet` |
| Chain id | `qorechain-diana` (activa) |
| Versión de la cadena | v3.3.0 (desde la altura 11,529,500, 8 de diciembre de 2026, propuesta acelerada de testnet 73; la mainnet aplicó la v3.3.0 el 22 de diciembre de 2026). La v3.2.10 se aplicó en la altura 10,654,800 el 24 de noviembre de 2026 (propuesta 43; la mainnet aplicó la v3.2.10 el 9 de diciembre de 2026). La v3.2.9 se aplicó en la altura 10,424,000 el 20 de noviembre de 2026 (propuesta 39; la mainnet aplicó la v3.2.9 el 26 de noviembre de 2026). La v3.2.8 se aplicó en la altura 9,929,500 el 12 de noviembre de 2026 (la mainnet aplicó la v3.2.8 el 18 de noviembre de 2026). v3.2.7 se aplicó en la altura 9,594,600 el 6 de noviembre; v3.2.6 se aplicó en la altura 8,970,638 el 27 de octubre; v3.2.5 se aplicó en la altura 8,890,800 el 26 de octubre y v3.2.4 en la altura 8,337,253 el 19 de octubre) |
| Chain ID de EVM | `9800` |
| Token de visualización | `QOR` |
| Denominación base | `uqor` |
| Unidades base por QOR | `10^6` |
| Prefijo bech32 de cuenta | `qor` |
| Prefijo bech32 de validador | `qorvaloper` |

## Endpoints públicos {#public-endpoints}

| Endpoint | Mainnet (`qorechain-vladi`) | Testnet (`qorechain-diana`) |
| --- | --- | --- |
| Cosmos REST (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| Consensus RPC | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| EVM JSON-RPC (`eth_*`) | `https://evm.qore.host` (chain ID 9801) | `https://evm-testnet.qore.host` (chain ID 9800) |
| EVM WebSocket | — | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC | `https://svm.qore.host` | `https://svm-testnet.qore.host` |

Los endpoints de EVM sirven `eth_`, `net_`, `web3_` y `txpool_`. El 29 de noviembre de 2026
el endpoint de la testnet servía además el namespace `qor_`, y el endpoint de la mainnet
devolvía `-32601` (método no encontrado) para los 26 métodos `qor_`. Las lecturas de SVM funcionan en
ambas redes; el carril SVM está cerrado en la mainnet y abierto en la testnet. Consulta también [Redes](/appendix/networks#public-endpoints).

Desde el SDK 0.12.0 los preajustes `mainnet` y `testnet` usan por defecto estas URL de REST, RPC de consenso y
JSON-RPC de EVM (y el WebSocket de EVM de la testnet). Los preajustes **no** definen ningún endpoint
de gRPC ni **ningún** endpoint de SVM, aunque existan las URL de SVM de arriba: el código que necesite alguno de ellos falla con un error que
nombra el endpoint que hay que pasar. Los endpoints de la testnet tienen un límite de peticiones por IP; ejecuta o
usa tu propio nodo para el tráfico de producción. Antes de la 0.12.0 todos los preajustes usaban localhost
por defecto.

### Diferencias exclusivas de la testnet que importan a un cliente {#testnet-only}

La testnet es una red de preproducción y va por delante de mainnet, por lo que algunas
cosas que se pueden leer allí no están en mainnet (comprobado el 27 de octubre de 2026;
la lista completa está en
[Diferencias entre testnet y mainnet](/appendix/chain-parameters#testnet-differences)):

* **Rutas REST.** `GET /qorechain/rlconsensus/v1/{agent,params,observation,reward,policy,applied_params,last_action}`, `GET /qorechain/pqc/v1/params` y `GET /qorechain/crossvm/v1/params` responden en la testnet. La mainnet respondía HTTP 501 para ellas hasta la cadena v3.2.6; desde que aplicó la v3.2.6 (4 de noviembre de 2026), todas esas rutas respondieron HTTP 200 en la mainnet al comprobarlas ese día. Las rutas del AMM bajo `/qorechain/amm/v1/` (`pools`, `params`) responden en ambas redes.
* **Rutas de la cadena v3.2.7.** El 7 de noviembre de 2026 la testnet respondió HTTP 200 a `GET /qorechain/pqc/v1/multisig/{address}` (`{"found":false,"multisig":null}` para una dirección sin ninguna), `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` y `GET /qorechain/svm/v1/cluster_info`; la mainnet respondió HTTP 501 a todas excepto `/qorechain/stakingtier/v1/pool` (200) ese día, antes de aplicar la v3.2.7. Desde que la mainnet aplicó la v3.2.7 (12 de noviembre de 2026) estas rutas responden allí: el 12 de noviembre de 2026 `GET /qorechain/pqc/v1/multisig/{address}`, `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` y `GET /qorechain/svm/v1/cluster_info` respondieron HTTP 200 en la mainnet (la ruta multisig devolvió `{"found":false,"multisig":null}` para una dirección sin ninguno; `cluster_info` informa `execution_enabled` false, porque la vía SVM está desactivada en mainnet). La consulta del documento de firma textual es una ruta POST: `GET /qorechain/pqc/v1/textual_sign_doc` responde 501, y un POST con un cuerpo vacío respondió 400 ("tx_bytes or tx_json is required") en la mainnet, por lo que está enrutada. Las rutas `GET /qorechain/pqc/v1/evm_limits` y `GET /qorechain/svm/v1/params` (v3.2.8) respondieron 501 en la mainnet antes de que aplicara la v3.2.8 el 18 de noviembre de 2026; el 19 de noviembre de 2026 `GET /qorechain/pqc/v1/evm_limits` respondió en la mainnet (`tx_max_gas` 30000000, `precompile_input_max_bytes` 16384), y la ruta `svm/v1/params` no se volvió a leer. El SDK 0.12.0 no tiene constructor ni cliente tipado para ninguna de las rutas de la v3.2.7.
* **Tokens de prueba.** Tres tokens sin valor existen solo en la testnet, como denominaciones de bank llamadas `erc20:<EIP-55 contract address>` (sensibles a mayúsculas): fUSD (6 decimales), fETH (18) y fBTC (8). `GET https://api-testnet.qore.host/cosmos/bank/v1beta1/denoms_metadata` los lista. La única denominación de bank de mainnet es `uqor`. Consulta [Tokens de prueba de testnet (Fest)](/api-reference/rest-grpc-endpoints#fest-tokens).
* **Módulos activados.** El módulo `abstractaccount` está habilitado en la testnet y desactivado en mainnet, hay precompilados de EVM activos en la testnet (tres el 27 de octubre, cuatro el 4 de noviembre) y ninguno en mainnet, la instanciación de QoreChain Native está abierta en la testnet, y el carril SVM está abierto en la testnet y cerrado en la mainnet.

## Puertos por defecto (el preajuste `localnet`) {#default-ports}

El preajuste `localnet` (chain id `qorechain-devnet`, sin chain id de EVM definido) usa estos
puertos de localhost, para un nodo en tu propia máquina. Antes del SDK 0.12.0 todos los preajustes los usaban
por defecto; desde la 0.12.0 solo lo hace `localnet`. Sobrescribe `endpoints` para apuntar a
otro nodo.

| Endpoint | Puerto | Propósito |
| --- | --- | --- |
| Cosmos REST (LCD) | `1317` | saldos de bank, información de cuenta, consultas de módulo |
| gRPC | `9090` | consultas gRPC |
| Consensus RPC | `26657` | firma/difusión de txs native, lecturas de QoreChain Native |
| EVM JSON-RPC | `8545` | `eth_*` (y `qor_*` / precompilados en los nodos que los habilitan) |
| EVM JSON-RPC (WS) | `8546` | suscripciones WebSocket de EVM |
| SVM JSON-RPC | `8899` | RPC compatible con Solana |

```ts
const local = createClient({ network: "localnet" }); // a node on this machine
```

Ejemplo con endpoints explícitos:

```ts
import { createClient } from "@qorechain/sdk";

const client = createClient({
  endpoints: {
    rest: "https://api-testnet.qore.host",        // REST (LCD)
    rpc: "https://rpc-testnet.qore.host",         // consensus RPC
    evmRpc: "https://evm-testnet.qore.host",      // EVM JSON-RPC (eth_*)
    evmWs: "wss://evm-ws-testnet.qore.host",      // EVM WebSocket
  },
});
```

El SDK expone preajustes de red y helpers de búsqueda (exportados desde el módulo
networks) para que puedas listar y resolver redes de forma programática. En Python/Go/Rust
los equivalentes son `create_client` / `CreateClient` / `ClientBuilder` más el
módulo `networks`.

## Apuntar a mainnet

Selecciona `mainnet` para apuntar a ella. Desde el SDK 0.12.0 el preajuste ya incluye las URL
públicas, así que los endpoints de abajo son los valores por defecto; pasa `endpoints` solo para tu propio nodo
(un SDK anterior a la 0.12.0 usa localhost por defecto y los necesita):

```ts
const main = createClient({
  network: "mainnet",       // chain id qorechain-vladi
  endpoints: {
    rest: "https://api.qore.host",
    rpc: "https://rpc.qore.host",
    evmRpc: "https://evm.qore.host",
  },
});
```
