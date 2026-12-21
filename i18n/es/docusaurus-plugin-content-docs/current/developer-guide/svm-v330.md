---
slug: /developer-guide/svm-v330
title: "SVM en la v3.3.0: herramientas de Solana, Anchor y direcciones cross-VM"
sidebar_label: SVM en la v3.3.0
sidebar_position: 12
---

# SVM en la v3.3.0: herramientas de Solana, Anchor y direcciones cross-VM

La versión **v3.3.0** incluye la vía SVM (la vía que ejecuta programas de Solana) y todas las direcciones cross-VM entre la EVM, la SVM y QoreChain Native. Esta página explica qué cambia la v3.3.0 para un desarrollador que usa herramientas de Solana, qué partes puedes usar hoy y cuáles no están abiertas en mainnet.

No repite la guía paso a paso. Para la prueba de clave, los comandos de ventana, el despliegue y la llamada, lee [SVM en la testnet (v3.2.9)](/developer-guide/svm-testnet-v329). Esta página añade los hechos de la v3.3.0, la comisión que se aplica ahora, lo que se probó el 21 de diciembre de 2026 y un mapa de Solana a EVM y Native.

## Dónde está activo {#status}

| Red | Estado de la vía SVM |
| ------- | --------------------- |
| Testnet `qorechain-diana` (v3.3.0) | **Activa ahora.** `GET /qorechain/svm/v1/params` devolvió `enabled: true` y `deploy_mode: PERMISSIONLESS` el 21 de diciembre de 2026 |
| Mainnet `qorechain-vladi` | **Cerrada.** La misma consulta devolvió `enabled: false` el 21 de diciembre de 2026, antes de la actualización. La vía está integrada en la v3.3.0 y **empieza cerrada en mainnet en la actualización**. Se abre en mainnet paso a paso mediante gobernanza, con votaciones separadas. No hay fecha fijada |

Todo lo que puedes ejecutar a continuación se ejecuta contra la testnet. No planifiques un lanzamiento en mainnet en torno a la SVM hasta que una votación de gobernanza la haya abierto, y lee primero los parámetros en vivo:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

La primera respuesta (testnet, 21 de diciembre de 2026) tenía `enabled` `true`, `deploy_mode` `PERMISSIONLESS`, `max_cpi` `4`, `max_program_size` y `max_account_data_size` ambos `10485760` (10 MiB), y `compute_budget_max` `1400000`. La segunda (mainnet) tenía `enabled` `false`.

## Qué cambia la v3.3.0 para los desarrolladores SVM {#changes}

* **Una firma de Solana cuesta 0.05 QOR.** La transacción portadora de una firma de Solana se tarifica en 500,000 de gas, que son 0.05 QOR al precio mínimo de gas de la cadena de 0.1 uqor por gas. `getFeeForMessage` devolvió 50,000,000 lamports para una transferencia de una firma el 21 de diciembre de 2026. En QoreChain 1 "SOL" en pantalla es 1 QOR. Antes de la v3.3.0 esta comisión era de 0.045 QOR.
* **Las direcciones cross-VM están activadas.** En la testnet, un contrato de QoreChain Native puede llamar a un programa SVM, un programa SVM puede llamar a la EVM o a un contrato Native (solo si la gobernanza lo lista), y el puente EVM puede volver a llamar al llamante. Consulta [Direcciones cross-VM](#crossvm).
* **Existen límites para los flujos de valor de la SVM.** Los parámetros correspondientes están en la testnet y fijados en `0`, lo que significa desactivados. Consulta [Guardianes y límites](#guardians).
* **Política de despliegue.** La vía de la testnet tiene un modo de despliegue. Allí es `PERMISSIONLESS` (cualquiera puede desplegar). En mainnet, la vía se abre con el modo que fije la gobernanza en la votación de apertura.
* **Profundidad máxima de llamadas de programa (CPI): 4.** El parámetro en vivo `max_cpi` es 4 en ambas redes.

## Conectar herramientas de Solana {#connect}

El endpoint SVM es `https://svm-testnet.qore.host`. Apunta la línea de comandos de Solana hacia él:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Usa un archivo de configuración separado (`solana -C <file>`) si también trabajas en Solana mismo, para que tu configuración normal quede intacta.

### Métodos probados {#methods}

Estas llamadas se enviaron a `https://svm-testnet.qore.host` el 21 de diciembre de 2026 y devolvieron una respuesta normal:

| Método | Respuesta observada |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, con el id de cadena `qorechain-diana` y el hash de génesis |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | la altura de la cadena (12,210,197 en la primera llamada). Un slot es un bloque |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | un blockhash en base58 y `lastValidBlockHeight` 150 bloques por delante |
| `getBalance` | en lamports; para el programa System fue 1 |
| `getAccountInfo` (base64) | la cuenta del programa System, `executable` true |
| `getMinimumBalanceForRentExemption` | 8,017,920 lamports para 1,024 bytes |
| `getRecentPrioritizationFees` | una entrada con comisión 0 |
| `getFeeForMessage` | 50,000,000 lamports para una transferencia de una firma |
| `simulateTransaction` | la comisión real, los logs y las unidades consumidas, tanto con un programa Anchor como con el programa System |
| `getTransaction` | `null` para una firma que la cadena no conoce |
| un método desconocido | error `-32601`, `method not found` |

La línea de comandos de Solana también funcionó con `solana program show`, `solana program show --buffers`, `solana program dump` y `solana balance`. La lista completa de métodos está en [JSON-RPC compatible con Solana](/api-reference/json-rpc-solana-compatible). Los métodos que no figuran en la tabla anterior no se probaron en esta pasada. La página no afirma más compatibilidad que la de la tabla.

### Enviar una transacción {#send}

El **endpoint público retransmite transacciones de Solana**: `sendTransaction` en `https://svm-testnet.qore.host` se acepta cuando la clave de firma tiene una ventana abierta (ver abajo). El 21 de diciembre de 2026 el operador del endpoint envió transferencias de prueba a través de él con la línea de comandos de Solana y se finalizaron con la transacción portadora `MsgSolanaTransaction` con código 0 (por ejemplo la firma de Solana `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, slot 12,240,642). Antes ese mismo día, uno de los dos nodos detrás del endpoint no tenía clave de relayer y respondía `-32603` (`this node relays no Solana transactions`); eso se corrigió, y si alguna vez ves esa respuesta, vuelve a enviar la solicitud. También puedes retransmitir desde la línea de comandos o ejecutar tu propia pasarela, como se explica en [Enviar sin la pasarela pública](/developer-guide/svm-testnet-v329#relay).

Lo que necesita la ruta de retransmisión por línea de comandos, medido el 21 de diciembre de 2026:

* Gas del portador: `--gas 500000 --fees 50000uqor` llevó una transferencia de una firma (399,312 de gas usado). `--gas 400000` se quedó sin gas.
* Un portador que necesita más de 500,000 de gas, como la instrucción de despliegue de un programa, necesita que la transacción de Solana firme una comisión más alta, porque el portador no puede costar más de lo que firmó la transacción de Solana. `solana program deploy ... --with-compute-unit-price 30000000000` lo hizo. Su portador usó 1,054,047 de gas. El error de la pasarela indica el precio exacto que hay que fijar, consulta [Comisiones](/developer-guide/svm-testnet-v329#fees).

### La ventana de autorización y la prueba de clave {#window}

Una clave de Solana actúa por tu cuenta de QoreChain solo dentro de una ventana que abres con tu clave post-cuántica. La v3.3.0 no cambia ninguna de las reglas de ventana de la v3.2.9: bloques 1 a 17,280, transacciones 1 a 1,000, un límite de valor, hasta 16 programas listados y una prueba de clave que la propia clave de Solana firma. El texto de la prueba y los comandos están en [SVM en la testnet](/developer-guide/svm-testnet-v329#step-proof).

Observado el 21 de diciembre de 2026:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` seguido de `tx pqc cosign` abrió una ventana (transacción `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, altura 12,210,249). La ventana se leyó de vuelta con `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000 (uqor).
* Abrir una segunda ventana para la misma clave funcionó y el comando leyó el siguiente nonce por sí mismo (`key_proof_nonce` era `1` tras la primera ventana). La nueva ventana sustituye a la anterior.
* La ventana cuenta la comisión de cada transacción admitida. Un despliegue de unas 130 transacciones de escritura a 0.05 QOR cada una agotó una ventana de 10 QOR en un solo despliegue, así que planifica el valor para las escrituras, la renta y las transferencias.
* Una ventana necesita una clave post-cuántica registrada. Consulta [Registro de claves](/developer-guide/key-registration).

Úsalo desde una wallet: **Phantom y otras wallets Wallet Standard no se probaron en esta pasada.** Tu wallet firma una transacción Ed25519 como cualquier transacción de Solana, pero la clave debe tener antes una ventana abierta.

## Desplegar un programa Anchor {#anchor}

Cadena de herramientas usada el 21 de diciembre de 2026: `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0 (platform tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build` produjo `target/deploy/hello.so` de 127,816 bytes. El id del programa es el de `declare_id!` y el de `target/deploy/hello-keypair.json`.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

Por qué estos flags: `--skip-feature-verify` porque la herramienta de otro modo comprueba el ELF contra un conjunto de funciones de la propia Solana, `--use-rpc` para que la confirmación consulte por HTTP, `--with-compute-unit-price` para la gran instrucción de despliegue (ver arriba). La clave del desplegador es una clave ordinaria de Solana que financiaste desde la ventana, como en la guía paso a paso.

Qué ocurrió en la testnet (21 de diciembre de 2026), con una cuenta desechable:

| Elemento | Valor |
| ---- | ----- |
| Id del programa | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| Tamaño | 127,816 bytes, leídos de vuelta idénticos con `solana program dump` |
| Coste de escritura | 0.05 QOR por transacción de escritura; el búfer necesitó unas 130 escrituras |
| Renta retenida por los datos del programa | 0.89080344 QOR (reembolsable al cerrar el programa) |
| Transacción de despliegue (portador) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, altura 12,211,146, código 0, 1,054,047 de gas |
| Firma de Solana del despliegue | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

Notas de esta ejecución:

* **Cuando hice esta ejecución, el endpoint público aún no retransmitía** (retransmite desde más tarde el 21 de diciembre de 2026), así que cada escritura pasó por una pequeña pasarela local que entregaba cada transacción firmada a la retransmisión por línea de comandos (`tx svm solana-tx`, luego `tx pqc cosign`). Eso es una configuración de prueba mía, no una función del producto. Una configuración normal ejecuta una pasarela con una clave de relayer, consulta el enlace anterior.
* **Las escrituras pueden rechazarse si las envías rápido.** 37 de unas 130 escrituras fallaron una vez en mi ejecución y `solana` imprimió la frase semilla del búfer para reanudar con `--buffer`. Tras recuperar la clave del búfer y reanudar, el despliegue se completó. Escribe primero el búfer, compruébalo y luego despliega desde el búfer, como dice la guía paso a paso.
* **`anchor deploy` en sí no se ejecutó en esta pasada.** El programa se desplegó con `solana program deploy`, que es lo que llama `anchor deploy`. Trata `anchor deploy` como no probado aquí.
* **Llamar al programa:** una simulación de la instrucción `initialize` de la plantilla sin sus cuentas ejecutó el programa y devolvió el error de Anchor `AccountNotEnoughKeys` (3005), tras 1,920 unidades de cómputo. Eso muestra que el programa se cargó y se ejecutó. **No** se hizo en esta pasada una llamada exitosa de una instrucción con las cuentas correctas.

## Direcciones cross-VM {#crossvm}

Las llamadas cross-VM se ejecutan en una sola transacción. Si falla cualquier tramo, todo lo de esa transacción se revierte. La cola (`async`) es una vía separada, consulta [Referencia de llamadas Cross-VM](/developer-guide/cross-vm-reference). El límite de mensaje es de 65,536 bytes y una llamada en cola caduca tras 100 bloques. Las llamadas no están abiertas a todo contrato: la lista de permitidos de gobernanza `bridge_allowed_targets` decide a qué contratos y programas puede llegar el puente EVM.

Leído en la testnet el 21 de diciembre de 2026:

* `GET /qorechain/crossvm/v1/params`: `enabled` `true`, ocho entradas `cosmwasm:` y `svm:11111111111111111111111111111111` (el programa System) en `bridge_allowed_targets`, y **`svm_outbound_programs` vacío**.
* La lista del cortacircuitos contenía solo `/cosmwasm.wasm.v1.MsgStoreCode`, así que `MsgCrossVMCall`, `MsgExecuteProgram` y `MsgSolanaTransaction` no estaban detenidos.
* El precompilado del puente EVM `0x0901` estaba en la lista de precompilados activos. `0x0A01`, `0x0A02` y `0x0C01` también estaban activos.
* Todos los interruptores de protocolo cross-VM de la v3.3.0 figuraban como activados, incluido el interruptor del callback y el que permite a un programa SVM pagar valor desde su propia autoridad.

| Dirección | Testnet (v3.3.0) | Mainnet en la actualización |
| --------- | ---------------- | ---------------------- |
| Cuenta o contrato EVM a SVM, mediante `0x0901` | Disponible para programas de la lista de permitidos; una cuenta sin código necesita una ventana EVM y una ventana SVM con un presupuesto de puente | Cerrada: ningún precompilado estático está activo en la actualización, la lista de permitidos está vacía y la vía SVM está cerrada |
| Contrato EVM a SVM con callback, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | La función existe en la v3.3.0, `targetVM` es 1 (QoreChain Native) o 2 (SVM). **No se llamó en esta pasada** | La función se incluye en la actualización, pero se alcanza mediante `0x0901`, que está cerrado, así que todavía no puede usarse en mainnet |
| Cuenta Native (dirección de 20 bytes) a SVM, `MsgCrossVMCall` | Disponible, como mensaje propio de la cuenta | Cerrada (`MsgCrossVMCall` está detenido, la vía SVM está cerrada) |
| Contrato de QoreChain Native a SVM | Disponible; el contrato firma en el lado SVM como una dirección derivada para él | Cerrada con la vía SVM |
| Programa SVM a EVM o QoreChain Native | Solo para los programas que la gobernanza lista en `svm_outbound_programs`; **ninguno estaba listado el 21 de diciembre de 2026**, así que ningún programa puede | Cerrada |

Cómo se hace la llamada desde un programa SVM: el programa invoca el programa nativo `QoreXVM111111111111111111111111111111111111` mediante CPI. Su única cuenta es una PDA por la que firma el programa que llama. Nunca se acepta ahí un firmante de wallet. Como máximo 4 de estas llamadas por instrucción. La respuesta del destino no se devuelve al programa, aparece en eventos. Esta dirección **no se ejecutó** en esta pasada, porque ningún programa está listado.

Prueba realizada el 21 de diciembre de 2026: un `MsgCrossVMCall` desde mi cuenta al programa Memo (`qorechaind tx crossvm call svm <program> --payload <hex>`) llegó al motor SVM y el programa rechazó mi payload (`svm error 15: invalid instruction data`, transacción `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, altura 12,211,181). El payload de una llamada cross-VM a un programa SVM es la codificación de instrucción cross-VM (cuentas con indicadores de firmante y escribible, luego los datos de la instrucción), y envié texto sin formato. Una llamada con una codificación correcta al programa Memo tuvo éxito el 23 de noviembre de 2026 (consulta [Interoperabilidad Cross-VM](/developer-guide/cross-vm-interoperability#who-can-call-what)). No la repetí en esta pasada.

## Guardianes y límites {#guardians}

* **Los guardianes pueden detener un flujo. Solo la gobernanza puede reabrirlo.** Un flujo detenido es una entrada del cortacircuitos. En la testnet la lista tenía una entrada el 21 de diciembre de 2026 (subida de contratos), así que ningún flujo SVM ni cross-VM estaba detenido. En esta pasada no se probó una detención por un guardián.
* **Existen límites para los flujos de valor de la SVM y están desactivados en la testnet.** Los parámetros `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor` y `max_account_outflow_share_bps` leían todos `0` en la testnet el 21 de diciembre de 2026. `0` significa que el límite está desactivado. Un valor superior a 0 lo activa. En mainnet la vía está cerrada, y la gobernanza fija estos límites cuando la abra.
* Los parámetros de custodia `max_custody_uqor`, `max_custody_hard_uqor` y `max_account_excess_uqor` tienen valores distintos de cero en la testnet; lee los valores en vivo antes de depender de ellos.

## Estado en mainnet {#mainnet}

* Vía SVM: **cerrada** (`enabled: false`). Forma parte de la v3.3.0 y empieza cerrada en la actualización. Se abre paso a paso mediante gobernanza, con votaciones separadas. Hasta entonces, `sendTransaction`, los despliegues y todas las direcciones SVM de las llamadas cross-VM se rechazan.
* Llamadas cross-VM hacia la SVM: cerradas con la vía.
* `executeCrossVMCallWithCallback` se incluye en la actualización; el precompilado del puente por el que pasa no está activo en mainnet en la actualización.
* Nada más cambia: los saldos, las direcciones, la denominación (`uqor`, 6 decimales) y el id de cadena siguen igual.

## No probado en esta pasada {#not-tested}

* Phantom y otras wallets Wallet Standard.
* `anchor deploy` (el programa se desplegó con `solana program deploy`).
* Una llamada exitosa de una instrucción del programa Anchor desplegado.
* `executeCrossVMCallWithCallback` y EVM a SVM mediante `0x0901` bajo la v3.3.0.
* SVM a EVM y SVM a QoreChain Native (ningún programa está listado).
* Una detención por un guardián y un límite superior a 0.

## Véase también {#see-also}

* [SVM en la testnet (v3.2.9)](/developer-guide/svm-testnet-v329): el recorrido completo, prueba de clave, ventana, errores.
* [Vía SVM (v3.2.8)](/developer-guide/svm-lane-v328): estado de la vía, renta y límites de custodia.
* [Interoperabilidad Cross-VM](/developer-guide/cross-vm-interoperability) y [Referencia de llamadas Cross-VM](/developer-guide/cross-vm-reference).
* [Actualización a v3.3.0](/developer-guide/upgrade-v330).
* [Firma post-cuántica](/developer-guide/post-quantum-signing) y [Registro de claves](/developer-guide/key-registration).
