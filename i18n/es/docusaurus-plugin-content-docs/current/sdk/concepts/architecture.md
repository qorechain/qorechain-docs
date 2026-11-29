---
slug: /sdk/concepts/architecture
title: Arquitectura y Conceptos
sidebar_label: Arquitectura
sidebar_position: 1
---

# Arquitectura y conceptos

QoreChain es una única cadena Layer 1 que ejecuta tres máquinas virtuales de
contratos inteligentes en paralelo, con cuentas compartidas y un token compartido.

## El modelo triple-VM

| VM | Contratos | Superficie de cliente en el SDK |
| --- | --- | --- |
| **QoreChain Native** | Contratos Rust/Wasm (el runtime CosmWasm) | `client.cosmwasm()` y los helpers `queryContractSmart` / `execute` en `@qorechain/sdk` |
| **QoreChain EVM Engine** | Solidity / Vyper | `@qorechain/evm` (un adaptador de viem) |
| **SVM** | Programas de Solana | `@qorechain/svm` (un adaptador de `@solana/web3.js`) |

La capa nativa (Cosmos) gestiona las transferencias bancarias, el staking, la
gobernanza y el módulo `x/crossvm` que enruta mensajes entre runtimes.

## Superficies de lectura

El SDK se comunica con un nodo a través de varios endpoints:

- **Cosmos REST (LCD)** — balances bancarios, información de cuentas, consultas de módulos.
- **Consensus RPC** — usado para firmar/difundir transacciones nativas y para el
  cliente de lectura de QoreChain Native.
- **EVM JSON-RPC** — llamadas `eth_*`, `net_*`, `web3_*` y `txpool_*` estándar en
  los endpoints públicos. El namespace `qor_*` de QoreChain no se sirve en el endpoint público de mainnet, y la testnet sirve todo el espacio de nombres desde v3.2.9 (antes servía solo `qor_getKEMKey`; véase
  más abajo). Los precompilados de EVM `pqcVerify` (`0x0A01`) y `pqcKeyStatus`
  (`0x0A02`) están activos solo en la testnet; ninguno está activo en mainnet (la
  activación requiere una decisión de gobernanza, sin fecha). Consulta
  [Precompilados de EVM](/developer-guide/evm-precompiles#network-status).
- **SVM JSON-RPC**: RPC compatible con Solana para el runtime SVM. Las lecturas
  funcionan en los endpoints públicos. El carril SVM está cerrado en la mainnet y
  abierto en la testnet (consulta
  [SVM en la testnet](/developer-guide/svm-testnet-v329)).

En los nodos que lo habilitan, el namespace JSON-RPC `qor_*` expone lecturas
específicas de QoreChain como tokenómica, estado de las claves PQC, modo de firma
híbrida, mensajes entre VMs y estadísticas de red. En TypeScript estos son
métodos tipados en `client.qor` (`QorClient`); la misma superficie existe en los
SDK de Python, Go y Rust. Frente a los endpoints públicos, usa en su lugar las
rutas REST (por ejemplo `GET /qorechain/pqc/v1/account/{address}` para el estado
de las claves PQC y `GET /qorechain/burn/v1/stats` para las estadísticas de
quema).

> **Solo en la testnet en los endpoints públicos:** el 29 de noviembre de 2026 el endpoint EVM público de la testnet servía el espacio de nombres `qor_` y el endpoint EVM público de la mainnet devolvía `-32601` (método no encontrado). Consulta [el namespace `qor_`](/api-reference/json-rpc-qor_-namespace).

## Tokens y denominaciones

- Token de visualización: **QOR**.
- Denominación base: **uqor**, con **10^6** unidades base por QOR.

Haz siempre las operaciones matemáticas de dinero en unidades base. El SDK
proporciona conversiones exactas para que nunca pierdas precisión por culpa del
punto flotante:

```ts
import { toBase, fromBase } from "@qorechain/sdk";

toBase("1.5");        // "1500000"  (QOR -> uqor)
fromBase("1500000");  // "1.5"      (uqor -> QOR)
```

> Nota: el runtime EVM representa QOR con 18 decimales (la convención de EVM), lo
> cual es distinto de la base `uqor` de Cosmos de 10^6. El cliente
> `@qorechain/evm` usa 18 decimales por defecto para la visualización. Confirma el
> valor para tu red objetivo.

## Direcciones

El mismo material de clave puede expresarse en tres formatos de dirección:

- **native** — bech32 con el prefijo `qor` (`qor1…`); los validadores usan
  `qorvaloper`.
- **EVM** — `0x…`, con checksum EIP-55.
- **SVM** — base58 de la clave pública ed25519.

Consulta [Cuentas y firma PQC](/sdk/concepts/accounts-pqc) para conocer las rutas
de derivación.

## Cross-VM

El módulo `x/crossvm` de QoreChain permite que un llamador de una VM ejecute código
en otra, solo en algunas direcciones y solo en la testnet; consulta
[Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what). Las llamadas desde la
EVM se ejecutan on-chain a través del **precompilado del puente cross-VM** (`@qorechain/evm`; activo
en la testnet con una lista de permitidos, no activo en la mainnet), y el SDK proporciona
helpers tipados de lectura REST (`getCrossVmMessage`, `getPendingCrossVmMessages`,
`getCrossVmParams`) además de `client.qor.getCrossVmMessage(...)` para rastrear el
estado de los mensajes.
El endpoint EVM público de la mainnet no sirve las llamadas `qor_` que hay detrás de `client.qor`;
`connectQueryClients(rpc).crossvm` lee los mensajes a través del RPC de consenso. Consulta la
[guía cross-VM](/sdk/guides/cross-vm).
