---
slug: /introduction/whats-new-v330
title: Novedades de v3.3.0
sidebar_label: Novedades de v3.3.0
---

# Novedades de v3.3.0

La versión v3.3.0 hace que la protección poscuántica cubra todo lo que entra en la red: cuentas, bloques, conexiones entre nodos, relés IBC y depósitos del puente. También añade el Quantum Vault, el carril compatible con Solana, el puente QoreChain Bridge y la posibilidad de pagar el gas en USDT. La mainnet `qorechain-vladi` pasó de v3.2.10 a v3.3.0 en la altura 4,881,500 el 22 de diciembre de 2026 (propuesta de gobernanza 22); la testnet `qorechain-diana` la ejecuta desde el 8 de diciembre de 2026.

No cambia ningún saldo, dirección, denominación (`uqor`, 6 decimales) ni chain id, y no se migra nada.

:::note Dos grupos de funciones
**En vivo en la mainnet con la actualización:** los elementos de [la primera tabla](#live-on-mainnet). **Integradas en v3.3.0 y que se abren en la mainnet paso a paso mediante gobernanza:** los elementos de [la segunda tabla](#governance-opens). Están en vivo en la testnet y permanecen cerradas en la mainnet desde la actualización. Cada página enlazada abajo indica en qué red está en vivo una función.
:::

## En vivo en la mainnet con la actualización {#live-on-mainnet}

| Cambio | Qué significa para ti | Leer |
| --- | --- | --- |
| Prueba de posesión | Un nuevo registro de clave poscuántica (`register-key-v2`) debe llevar una prueba de que quien se registra posee la clave. El antiguo `register-key` se rechaza. Las claves que ya están registradas siguen funcionando. | [Registro de claves](/developer-guide/key-registration) |
| Firma híbrida, sin excepciones | Cada transacción del carril Cosmos lleva las firmas ML-DSA-87 y secp256k1. Una cuenta sin clave solo puede enviar su registro de clave. | [Firma poscuántica](/developer-guide/post-quantum-signing) |
| Consenso poscuántico | Los validadores registran una clave de consenso ML-DSA después de la actualización. La firma híbrida de bloques empieza como pronto 43,200 bloques después de la actualización, y solo cuando todos los validadores en bonding tienen una clave. Las cabeceras de bloque que ven los socios y el IBC mantienen su formato. En la mainnet la altura de activación es 4,924,700 (24 de diciembre de 2026). | [Operadores de nodos](/developer-guide/node-operators-v330) |
| Conexiones híbridas entre nodos | Los nodos en v3.3.0 se conectan con X25519 y ML-KEM-768 y una identidad ML-DSA-65. | [Operadores de nodos](/developer-guide/node-operators-v330) |
| Registro de claves ML-KEM | Una cuenta publica una clave pública de cifrado para que otros puedan cifrarle datos. Las cuentas multisig también pueden tener una. | [Claves ML-KEM](/developer-guide/kem-keys) |
| Límite de gas de la EVM | Una transacción puede usar como máximo 16,777,216 de gas (antes eran 30,000,000). | [Desarrollo EVM](/developer-guide/evm-development) |
| Callback entre VM | Los contratos llaman entre VM con `executeCrossVMCallWithCallback`. | [Llamadas entre VM con callback](/developer-guide/cross-vm-callback) |
| Autorización legible | La clave de una wallet vinculada firma un texto legible o datos EIP-712, nunca un digest sin más. Las cuentas abstractas siguen desactivadas en la mainnet por ahora. | [Claves vinculadas](/developer-guide/linked-key-signing) |
| Límites de búsqueda | `tx_search` y `block_search` rechazan una consulta que coincida con más de 100,000 resultados. Consulta por rango de alturas. | [Operadores de nodos](/developer-guide/node-operators-v330#rpc-search) |
| Ningún precompilado EVM estático activo | En la mainnet ninguno de los precompilados estáticos está activo con la actualización. Cada uno se abre solo mediante una propuesta de gobernanza posterior. | [Precompilados EVM](/developer-guide/evm-precompiles) |

## Integradas en v3.3.0, abriéndose en la mainnet paso a paso mediante gobernanza {#governance-opens}

Estas funciones están en el binario v3.3.0 y hoy funcionan en la testnet. En la mainnet empiezan cerradas y solo se abren mediante votaciones de gobernanza independientes. Nada de esto está abierto a los usuarios de la mainnet con la actualización.

| Función | En una línea | Leer |
| --- | --- | --- |
| Quantum Vault | Una caja fuerte con retiros diferidos, una clave de recuperación sin conexión de una segunda familia poscuántica y un congelamiento instantáneo. | [Quantum Vault](/user-guide/quantum-vault), [Guía de la CLI](/developer-guide/quantum-vault-cli) |
| Carril compatible con Solana (SVM) | Programas y wallets de Solana en QoreChain, con llamadas entre VM entre EVM, SVM y QoreChain Native. | [SVM en v3.3.0](/developer-guide/svm-v330) |
| Puente QCB | Un puente verificado por los propios light clients de QoreChain para Ethereum, Base, BNB Chain y Solana. Primero entrante; saliente y QOR envuelto solo después de una auditoría externa. | [Puente QCB](/developer-guide/qcb-bridge) |
| IBC mediante QORel | El relayer de QoreChain firma transacciones híbridas; un comité puede certificar cabeceras de socios cuando la gobernanza fije uno. | [QORel](/qorel/overview) |
| Gas en USDT | El mecanismo para pagar comisiones en USDT está instalado y desactivado. | [Pagar el gas en USDT](/developer-guide/usdt-gas) |

## Wallets y herramientas

- **QoreX 1.2.9** demuestra automáticamente, una sola vez, una clave más antigua; muestra a las claves vinculadas una autorización legible; y añade una ventana de clave ML-KEM. Consulta [Claves ML-KEM](/developer-guide/kem-keys#qorex).
- **SDK:** [SDK 0.17.1](/sdk/install#whats-new-0171) en TypeScript, Python, Go y Rust (Java 0.16.1; la 0.16.2, la 0.17.0 y la 0.17.1 llegan después del 1 de enero de 2027; el soporte de cliente para v3.3.0 llegó en la [0.16.2](/sdk/install#whats-new-0160)), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2 y QoreSeal 0.2.2.

## Día de la actualización

Operadores y exchanges: sigan [Operar un nodo en v3.3.0](/developer-guide/node-operators-v330). Usuarios y desarrolladores: [Actualización de la mainnet a v3.3.0](/developer-guide/upgrade-v330). Durante el cambio hay una breve pausa sin bloques; los endpoints RPC, REST y EVM se detienen o devuelven errores hasta que se reanudan los bloques, así que los servicios deben esperar y reintentar en lugar de informar de un fallo o enviar una transacción dos veces.
