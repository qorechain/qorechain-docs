---
title: "Actualización de la mainnet a v3.3.0"
---

# Actualización de la mainnet a v3.3.0

La mainnet `qorechain-vladi` ejecuta v3.3.0 desde 2026-12-22, aplicada en la altura 4,881,500 por la propuesta de gobernanza 22. La testnet `qorechain-diana` la ejecuta desde el 8 de diciembre de 2026. Esta página enumera lo que tienen que cambiar los usuarios, los desarrolladores, los exchanges y los operadores de nodos.

## Qué está activo, por red {#status}

| Función | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Firmas de cuenta híbridas ML-DSA-87 (carril Native) | obligatorias | obligatorias |
| Firmas de validador ML-DSA-65 junto a Ed25519 | activas desde el bloque 4,924,700, véase [validadores](#validators) | activas |
| Conexiones de nodo poscuánticas | entre nodos v3.3.0 | entre nodos v3.3.0 |
| SVM | cerrado | abierto |
| Creación de Quantum Vault | cerrada | abierta |
| Llamadas cross-VM | no abiertas a los usuarios | abiertas, dentro de las [reglas](/developer-guide/cross-vm-interoperability#who-can-call-what) |
| Gas pagado en USDT | desactivado | desactivado |
| Transferencias salientes del bridge y QOR envuelto | desactivado | desactivado |

Una función marcada como cerrada o desactivada en la mainnet está en el software del nodo pero no se puede usar. Solo se abre si la gobernanza lo decide.

## Para todos los que envían transacciones {#users}

**Registrar una clave poscuántica requiere una prueba de posesión.** Una prueba de posesión ausente se rechaza antes de entrar en un bloque, así que no se cobra comisión. Una prueba no válida que llega a un bloque se rechaza con `pqc` código 231 y se cobra la comisión. El antiguo comando `register-key`, que no puede llevar una prueba, se rechaza. Las cuentas que ya tienen una clave no se ven afectadas.

- QoreX: actualiza a la última versión antes de registrar una cuenta nueva.
- CLI: `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- SDK de TypeScript 0.9.0 y posteriores: `ensurePqcRegistered` adjunta la prueba. Con `@qorechain/wallet-adapter` usa 0.6.2 o posterior, y con `@qorechain/chain-bridge` 0.2.3 o posterior.

Una cuenta sin clave que envía sin la firma híbrida recibe `pqc` código 8. Una cuenta con clave que lo hace recibe el código 20. Consulta los [códigos de rechazo](/developer-guide/post-quantum-signing#pqc-codes). Cada caso, paso a paso: [Registrar y demostrar tu clave poscuántica](/developer-guide/key-registration).

**Orden de firma.** La firma ML-DSA-87 cubre el cuerpo sin la extensión poscuántica. La firma clásica cubre el cuerpo final, extensión incluida. Una clave nunca se registra automáticamente a partir de la extensión.

**Rotar una clave revoca permisos.** Desde v3.3.0, rotar tu clave poscuántica también revoca toda concesión authz y todo permiso de comisión (fee allowance) que la cuenta otorgó, y toda clave vinculada.

**Cuentas vinculadas con MetaMask.** Un digest sin formato se rechaza (código 11): el cliente tiene que firmar la forma legible. Las cuentas vinculadas están desactivadas hoy en la mainnet. En la testnet usa SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 o posterior.

## Para desarrolladores de EVM {#evm}

**Límite de gas por transacción.** Es 16,777,216 (2^24, como en EIP-7825), frente a 30,000,000 antes. Una transacción por encima se rechaza, así que divide los lotes grandes. Lee el valor vigente en `GET /qorechain/pqc/v1/evm_limits`.

**Precompiles inactivos.** Una llamada a un precompile que no está activo devuelve datos vacíos y cuenta como éxito. No leas una respuesta vacía como un resultado. En la mainnet ninguno de los precompiles estáticos está activo en la actualización. Cada uno se abre solo mediante una propuesta de gobernanza posterior.

**Callbacks entre VM.** Un contrato que quiere recibir una llamada de vuelta llama a `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` (selector `0xe152b7a0`). Activar el bit `0x80` en el selector antiguo no funciona: `0x81` y `0x82` se rechazan. Las llamadas cross-VM no están abiertas a los usuarios en la mainnet, así que esto se aplica hoy a la testnet.

**Payload de SVM.** Para un destino SVM, el payload enumera las cuentas y después los datos. Consulta [el formato y un ejemplo práctico](/developer-guide/cross-vm-interoperability#svm-payload).

## Para exchanges, exploradores e indexadores {#indexers}

**Límite de búsqueda.** `tx_search` y `block_search` devuelven un error cuando una consulta coincide con más de 100,000 elementos:

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

Consulta por rango de alturas, que además es mucho más rápido:

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

En tu propio nodo el límite es `max_search_matches` bajo `[rpc]` en `config.toml`.

**State sync.** Un nodo nuevo que usa state sync debe además definir `trust_pq_hash` una vez que el consenso poscuántico esté activo. Esto se aplica en ambas redes. Consulta [Ejecutar un Nodo](/developer-guide/running-a-node#fast-bootstrap) para saber cómo se lee.

## Para validadores y operadores de nodos {#validators}

Todos los nodos ejecutan v3.3.0 desde la altura de la actualización: validadores, sentries, RPC, archivo y nodos de exchange.

1. En la parada, sustituye el binario y copia toda la carpeta `lib/` del paquete del [manifiesto de la versión](/getting-started/connecting-to-mainnet).
2. Un validador necesita una segunda clave de consenso, ML-DSA-65, en `config/priv_validator_pq_key.json`. El nodo la crea al arrancar si falta. Para crearla de antemano, ejecuta `qorechaind tx pqc gen-consensus-key`.
3. Haz una copia de seguridad del archivo como de `priv_validator_key.json`. Tras la activación un validador no puede firmar sin él.
4. Tras la actualización, regístrala: `qorechaind tx pqc register-consensus-key --from <operator-key>`. Con `--generate-only` la transacción puede firmarse donde esté la clave del operador.
5. Comprueba `qorechaind query pqc consensus-status` hasta que la lista `missing` esté vacía.

**Cuándo empiezan las firmas poscuánticas.** Como pronto 43,200 bloques después de la altura de la actualización, y solo cuando todo el poder de voto bonded tiene una clave registrada. Hasta entonces los bloques se firman como antes. Un validador sin clave es encarcelado (jailed) una vez que esté activo.

En la mainnet la altura de activación es 4,924,700 (24 de diciembre de 2026). Desde ese bloque cada voto de validador debe llevar una firma Ed25519 válida y una firma ML-DSA-65 válida, y los votos solo clásicos se rechazan.

**Conexiones de nodo.** Dos nodos v3.3.0 se conectan con un intercambio poscuántico; con un nodo más antiguo se conectan de forma clásica mientras `allow_classical_peers = true` bajo `[p2p]` (el valor por defecto). Cuando todo tu conjunto de nodos ejecute v3.3.0, ponlo en `false` en validadores y sentries y reinicia. Un archivo de configuración de una versión anterior no tiene esa línea: añádela.

## La ventana de actualización {#window}

- La cadena se detiene en la altura de la actualización y no produce bloques hasta que suficientes validadores ejecutan la nueva versión. Los endpoints RPC, REST y EVM pueden bloquearse o devolver errores.
- No reenvíes automáticamente. Busca primero la transacción por su hash, para no enviar nada dos veces.
- La primera llamada a un contrato CosmWasm tras la actualización es más lenta, porque el nodo compila de nuevo el contrato.
- Los servicios que se ejecutan de forma programada (pagos, relayers, faucets) conviene pausarlos durante la parada.
