---
slug: /getting-started/first-transaction
title: Primera Transacción
sidebar_label: Primera Transacción
sidebar_position: 5
---

# Primera Transacción

Esta guía explica cómo enviar tokens QOR, consultar transacciones e interactuar con QoreChain a través de sus interfaces nativa, EVM y SVM.

:::note
Los comandos siguientes usan la testnet **`qorechain-diana`** (chain ID EVM **9800**). La mainnet (**`qorechain-vladi`**, chain ID EVM **9801**) se lanzó por primera vez el 7 de junio de 2026 (primer bloque de la cadena actual el 29 de junio de 2026) y ejecuta la versión v3.2.10 desde el 9 de diciembre de 2026 (la testnet ejecuta v3.3.0 desde el 8 de diciembre de 2026). Sustituye el chain ID y los endpoints de mainnet indicados en la página **Conexión a Mainnet** al operar en mainnet.
:::

## Consultar tu Saldo

Antes de enviar tokens, verifica el saldo de tu cuenta:

```bash
qorechaind query bank balances qor1youraddress... --output json
```

La respuesta incluye todas las denominaciones de tokens que posee la cuenta. Los saldos de QOR se muestran en `uqor` (micro-QOR), donde **1 QOR = 1.000.000 uqor**.

## Enviar QOR {#send-qor}

Una cuenta de QoreChain envía por la vía Cosmos con una **firma híbrida**: la firma clásica secp256k1 más una firma ML-DSA-87 (Dilithium-5). Un simple `qorechaind tx bank send ... -y` es rechazado, así que la transferencia se construye sin firmar y después se cofirma. Necesitas tener una clave post-cuántica registrada en tu cuenta una sola vez (consulta [Registra tu clave post-cuántica](#register-pqc-key) más abajo) y el binario oficial de `qorechaind` de [download.qore.host](https://download.qore.host) (un binario compilado a partir del árbol de código público no puede crear ni aplicar una firma Dilithium).

```bash
# 1. Build the unsigned transaction (the fee is fixed here, because cosign signs the fee in this file)
qorechaind tx bank send mykey qor1recipient... 1000000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --generate-only > tx.json

# 2. Add the ML-DSA-87 signature and broadcast
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

Esto envía **1 QOR** (1.000.000 uqor) a la dirección de destino y paga una comisión de 60.000 uqor (0,06 QOR). El mínimo de la red es de **0,1 uqor por unidad de gas**, de modo que la comisión debe ser al menos el límite de gas multiplicado por 0,1: `--gas 400000` requiere `--fees 40000uqor` o más. Los ejemplos pagan 0,15 uqor por unidad de gas (`--fees 60000uqor`): desde v3.2.8 el mempool ordena las transacciones por comisión por unidad de gas, de modo que una transferencia que paga exactamente el mínimo espera detrás de otras cuando los bloques están ocupados. Una transferencia con firma híbrida suele usar entre 160.000 y 240.000 de gas porque la firma añade unos 4,7 KB a la transacción. `cosign` pregunta al nodo qué forma de bytes firmados verifica la red, por lo que el mismo comando funciona en ambas redes.

### Registra tu clave post-cuántica {#register-pqc-key}

Una clave post-cuántica se **registra de forma explícita**, una vez por cuenta. La cadena no la registra por ti en tu primera transacción. La propia transacción de registro (y la migración de clave) puede firmarse solo con la clave clásica para que una cuenta recién creada pueda arrancar:

```bash
# generate the ML-DSA-87 key (stored under ~/.qorechaind/pqc/mypqc.dilithium, mode 0600, not encrypted)
qorechaind tx pqc gen-key mypqc

# registra la clave pública impresa para tu cuenta, con una prueba de posesión
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

`--pqc-key` indica la clave local creada con `gen-key` o `recover-key`, y la CLI la usa para adjuntar una **prueba de posesión**. Este comando funciona en ambas redes (desde la v3.2.3). Desde v3.3.0 (la testnet desde el 8 de diciembre de 2026, la mainnet desde la altura 4,881,500) ambas redes exigen la prueba: un registro sin ella se rechaza antes de entrar en un bloque, así que no se cobra comisión, y una prueba no válida que llega a un bloque se rechaza con el código 231 de `pqc` y se cobra la comisión. El comando heredado `tx pqc register-key` no puede llevar una prueba, así que ambas redes lo rechazan. Una cuenta que ya tiene una clave registrada no tiene que hacer nada. Desde v3.2.3 la cadena también rechaza claves débiles, degeneradas o ya utilizadas.

Haz una copia de seguridad del archivo de clave PQC con el mismo cuidado que tu frase de recuperación; puede volver a derivarse de la frase con `qorechaind tx pqc recover-key`. [QoreX](/qorex/overview) y el SDK de QoreChain realizan el registro de la clave por ti. Consulta [Configuración de la Wallet](/getting-started/wallet-setup) para ver el flujo híbrido completo.

:::caution Las transferencias en Cosmos requieren una firma híbrida PQC
En la vía Cosmos la configuración de la red es `hybrid_signature_mode = required` (en ambas redes). Una transacción solo clásica es **rechazada**. Para producir la firma híbrida fuera de la CLI, la librería de código abierto [**qorechain-pqc**](/developer-guide/post-quantum-signing) (`hybridSignBytes`) y el SDK de QoreChain hacen lo equivalente en código.
:::

Una vez aceptada la transacción cofirmada, la CLI devuelve un hash de transacción.

## La primera transacción de una cuenta nueva {#first-tx-pqc}

Desde la versión **v3.2.8** (testnet desde el 12 de noviembre de 2026, mainnet desde el 18 de noviembre de 2026) la primera transacción de una cuenta recién creada debe ser el **registro de su clave post-cuántica**, firmado solo con la clave clásica: `MsgRegisterPQCKey` (V1) o `MsgRegisterPQCKeyV2`. Desde v3.3.0 la prueba de posesión es obligatoria en ambas redes (mainnet desde la altura 4,881,500), así que solo se acepta V2; antes de v3.3.0 era opcional en la mainnet. Los pasos siguientes la adjuntan, y una clave probada queda registrada como `possession_proven` (lo que los contratos pueden exigir, consulta [Prueba de posesión](/architecture/post-quantum-security#proof-of-possession)). Cualquier otra primera transacción de una cuenta que no tiene una clave registrada se rechaza. Esto se aplica a una cuenta nueva que ha recibido fondos pero nunca ha enviado nada; una cuenta que ya tiene una clave registrada no se ve afectada.

**Por qué importa.** Cada transacción posterior en la vía Cosmos se firma de forma híbrida (secp256k1 más ML-DSA-87), y la cadena solo puede verificar la parte ML-DSA-87 frente a una clave que ya conoce. El registro es la única transacción que todavía no puede llevar esa firma, así que es la única transacción que la cadena acepta con una firma solo clásica, y tiene que ir primero. Si envías una transferencia, una delegación o una llamada a un contrato antes de registrar, la transacción se rechaza y registras primero.

### Registra la clave

Con la CLI, usa `register-key-v2` exactamente como en [Registra tu clave post-cuántica](#register-pqc-key) más arriba (la clave debe generarse antes con `qorechaind tx pqc gen-key mypqc`):

```bash
qorechaind tx pqc register-key-v2 dilithium5 <public_key_hex> hybrid --from mykey --pqc-key mypqc \
  --chain-id qorechain-diana --gas 600000 --fees 90000uqor
```

Con el SDK de TypeScript (0.9.0 o posterior), `ensurePqcRegistered` lee primero el estado de la clave, omite la transacción cuando tu clave ya está registrada, adjunta la prueba de posesión y envía el registro de forma clásica por sí mismo:

```ts
import {
  createClient,
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  ensurePqcRegistered,
} from "@qorechain/sdk";

const client = createClient({
  endpoints: { rest: "https://api-testnet.qore.host", rpc: "https://rpc-testnet.qore.host" },
});
const account = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const tx = await client.connectTx(signer, { pqcKeypair });

const res = await ensurePqcRegistered(tx, {
  pqcKeypair,
  rest: client.network.endpoints.rest,
  fee: { amount: [{ denom: "uqor", amount: "90000" }], gas: "600000" },
});
console.log(res.alreadyRegistered ? "already registered" : res.txHash);
```

Si solo necesitas el mensaje (por ejemplo, para meterlo en el cuerpo de tu propia transacción), `buildRegisterPqcKeyMsg(sender, { pqcKeypair, ecdsaPubkey, proofOfPossession })` devuelve el `MsgRegisterPQCKeyV2` sin enviarlo.

Los demás SDK tienen el mismo ayudante idempotente, y todos leen primero el estado de la clave por REST y nunca registran a ciegas:

| Lenguaje | Ayudante |
| --- | --- |
| Python | `qorsdk.pqc_dx.ensure_pqc_registered(account=..., pqc_keypair=..., chain_id=..., account_number=..., sequence=..., rest_url=..., fee=...)` |
| Go | `pqcdx.New(pqcdx.Signer{...}, pqcdx.Options{}).EnsurePQCRegistered(pqcdx.RegisterOptions{})` |
| Rust | `PqcDx::ensure_pqc_registered().await` |
| Java | `PqcDx.ensurePqcRegistered(signer, broadcaster, qor, new PqcDx.EnsureOptions())` |

Para la configuración completa del firmante en cada lenguaje, consulta la referencia del SDK de ese lenguaje. El registro necesita que la cuenta tenga suficiente QOR para pagar la comisión, así que da fondos a la cuenta nueva antes de registrar.

### Estima la comisión con la firma incluida

Una firma híbrida añade unos **4,7 KB** a la transacción y la cadena cobra una **comisión de verificación** por ella, de modo que una comisión estimada a partir de una copia sin firmar o con firma solo clásica de la transacción queda corta. Simula la transacción con la firma híbrida incluida, o deja que lo haga el SDK: la comisión por defecto del cliente de TypeScript es `"auto"`, que simula la transacción híbrida y fija el límite de gas a partir del resultado.

```ts
import { toBase } from "@qorechain/sdk";

// "auto" is the default: the client simulates the hybrid transaction itself.
await tx.bankSend("qor1recipientaddress...", [{ denom: "uqor", amount: toBase("1.5") }]);
```

| Transacción | Gas típico | Comisión de ejemplo a 0.15 uqor por unidad de gas |
| --- | --- | --- |
| Transferencia con firma híbrida | de unos 160,000 a 240,000 | de 24,000 a 36,000 uqor |
| Registro de clave | unos 600,000 (límite a fijar) | 90,000 uqor |

**Probado en la testnet.** El 12 de noviembre de 2026 (versión v3.2.8) una cuenta eth-native nueva con 500 QOR envió primero el registro (SDK 0.13.0, firmado de forma clásica, con la prueba de posesión): code 0, 299,233 de gas usado con un límite de 600,000 y una comisión de 90,000 uqor. Su primera transferencia con firma híbrida usó después 187,494 de gas con un límite de 400,000 (comisión de 60,000 uqor). Al leer la transacción de nuevo desde `GET /cosmos/tx/v1beta1/txs/{hash}` se vio code 0, la extensión `/qorechain.pqc.v1.PQCHybridSignature` con una firma ML-DSA-87 de 4,627 bytes y los eventos `pqc_verify` (`hybrid_mode=required`) y `pqc_hybrid_verify` (`status=verified`). La regla de que el registro tiene que ser la primera transacción se tomó del equipo de la cadena; no se probó una primera transacción de otro tipo.

El mínimo de la red es de 0.1 uqor por unidad de gas; desde v3.2.8 el mempool ordena las transacciones por comisión por unidad de gas, así que pagar algo por encima del mínimo evita que una transacción espere detrás de otras cuando los bloques están ocupados.

### Lo que ves si omites el registro

| Lo que ves | Significado | Qué hacer |
| --- | --- | --- |
| Un rechazo que dice que la cuenta no tiene clave PQC registrada o que debe incluir una firma híbrida (módulo `pqc`, código 8; el SDK informa `pqc_key_required`) | La cuenta todavía no tiene clave registrada | Registra la clave como se indica arriba y envía de nuevo |
| Registro rechazado como `already registered` (módulo `pqc`, código 7) | La cuenta ya tiene una clave | No hay nada que hacer; lee el registro con `GET /qorechain/pqc/v1/account/{address}` o usa `ensurePqcRegistered` (lanza `PqcKeyMismatchError` si la clave es distinta) |

Consulta también la [guía rápida del SDK](/sdk/quickstart), [Firma post-cuántica](/developer-guide/post-quantum-signing) y [Configuración de la Wallet](/getting-started/wallet-setup).

## Consultar una Transacción

Busca una transacción completada por su hash:

```bash
qorechaind query tx <txhash>
```

La salida incluye el estado de la transacción, el gas consumido, la altura del bloque y todos los eventos emitidos durante la ejecución.

Para obtener la salida en JSON:

```bash
qorechaind query tx <txhash> --output json
```

## Usando JSON-RPC (EVM)

El entorno de ejecución EVM de QoreChain expone una interfaz JSON-RPC estándar de Ethereum en el puerto `8545`.

:::caution Las transacciones EVM necesitan una ventana de autorización
La firma estándar de Ethereum (MetaMask, ethers.js, ...) sigue funcionando sin modificaciones, pero desde v3.2.0 la vía EVM solo admite una transacción de una cuenta que tenga una **clave post-cuántica registrada** y una **ventana de autorización EVM abierta**. Abre una primero (es una transacción de la vía Cosmos, firmada con tu clave ML-DSA) — consulta [Ventana de autorización EVM](#evm-window) más abajo. Sin ella el nodo responde `no open EVM authorisation window`. Leer el estado (`eth_blockNumber`, `eth_getBalance`, `eth_call`, `eth_estimateGas`) no necesita ventana.
:::

### Obtener el Número del Último Bloque

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_blockNumber",
    "params": [],
    "id": 1
  }' | jq '.result'
```

### Consultar el Saldo de una Cuenta

```bash
curl -s -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getBalance",
    "params": ["0xYourEVMAddress", "latest"],
    "id": 1
  }' | jq '.result'
```

El saldo se devuelve como un valor en hexadecimal en la denominación más pequeña.

### Ventana de autorización EVM {#evm-window}

Desde la versión de cadena **v3.2.0** (altura de mainnet 2.981.742, 25 de septiembre de 2026; altura de testnet 5.920.000) la vía EVM solo admite una transacción de una cuenta que

1. tenga una **clave post-cuántica registrada** (ML-DSA-87), y
2. tenga una **ventana de autorización EVM abierta** con espacio todavía para la transacción.

**Tipo de clave: una clave de Ethereum o una clave vinculada.** La vía EVM necesita una cuenta cuya clave sea una clave `eth_secp256k1` (el tipo de clave de Ethereum, coin type 60), porque la dirección EVM de una cuenta `qor1…` son sus 20 bytes de cuenta, y solo una clave `eth_secp256k1` firma para esa dirección. Una cuenta creada con los valores por defecto (`qorechaind keys add <name>`, tipo de clave `secp256k1`, coin type 118, también la cuenta por defecto en QoreX) no puede enviar transacciones EVM en absoluto: su saldo está en una dirección EVM que ninguna firma de Ethereum puede producir, así que una ventana abierta sobre ella no sirve de nada y sus transacciones EVM fallan con `insufficient funds`. Sus fondos están a salvo y sus transacciones de Cosmos funcionan. Para la vía EVM, crea la cuenta con `qorechaind keys add <name> --key-type eth_secp256k1 --coin-type 60` (en QoreX, **Add an Ethereum account (coin 60)**), o conserva la cuenta `secp256k1` y deja que una clave vinculada actúe por ella con `MsgExecuteEVM` (consulta [Gastar mediante una clave vinculada](/developer-guide/account-abstraction#execute-messages); el módulo de cuentas abstractas solo está activado hoy en la testnet).

Todo lo demás de la vía EVM permanece igual: sigues firmando con MetaMask, ethers.js, Hardhat o Foundry, y `eth_estimateGas` y otras simulaciones funcionan sin ventana. Los despliegues de contratos cuentan como cualquier otra transacción EVM, así que se necesita una ventana antes de desplegar.

**¿Por qué una ventana?** Una wallet estándar firma una única firma secp256k1 sobre una transacción de Ethereum y no ofrece a las aplicaciones ninguna forma de adjuntar una segunda firma, post-cuántica. Por eso la autorización post-cuántica viaja *por delante* de la transacción: abres una ventana acotada con una transacción normal de la vía Cosmos, que sí lleva tu firma ML-DSA, y la vía EVM admite entonces las transacciones cubiertas por ella. Una clave clásica por sí sola nunca puede abrir una ventana, de modo que una clave clásica robada solo puede actuar, en la vía EVM, dentro de lo que permita una ventana ya abierta. Funciona como una aprobación: autorizas un número acotado de transacciones y una cantidad acotada de QOR nativo durante un tiempo acotado y luego operas con normalidad. La ventana no limita las cantidades de tokens ni las aprobaciones que un contrato ya tiene.

**Qué acota una ventana.** Se aplican tres límites a la vez; el primero que se agote cierra la ventana.

| Límite | Significado | Rango permitido |
| --- | --- | --- |
| `blocks` | Cuánto tiempo permanece abierta la ventana, contado desde el bloque que la abre | 1 – 17.280 |
| `max-txs` | Cuántas transacciones EVM admite | 1 – 1.000 |
| `max-value` | Salida total que admite, en uqor: valor transferido **más** la comisión máxima que podría pagar cada transacción (límite de gas × tope de comisión), redondeado hacia arriba | mayor que 0 |

* 17.280 bloques son unas 23 horas en mainnet (unos 4,8 s por bloque) y unas 7 horas en la testnet (aproximadamente 1,5 s por bloque).
* Una transacción que se admite y luego falla consume igualmente su hueco y su presupuesto de valor.
* Abrir una nueva ventana **reemplaza** a la anterior; el consumo vuelve a empezar desde cero.
* La CLI acepta `max-value` en `uqor` o `qor` (`1000qor` = 1.000.000.000 uqor).
* El límite de valor cuenta solo QOR nativo: una transferencia de tokens, una aprobación o cualquier otra llamada a un contrato lleva valor cero. El alcance (más abajo) restringe qué destinatarios admite la ventana; no limita las cantidades de tokens.

**Paso 1 — registra tu clave post-cuántica** (una vez): consulta [Registra tu clave post-cuántica](#register-pqc-key) más arriba.

**Paso 2 — abre una ventana.** Abrir una ventana es una transacción de la vía Cosmos, así que se genera sin firmar y después se cofirma:

```bash
# at most 1000 QOR in total, at most 20 transactions, for 7,200 blocks (about 9.6 hours on mainnet)
qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json

qorechaind tx pqc cosign window.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**Restringir el alcance (v3.2.3 y posteriores).** Dos flags opcionales restringen lo que admite una ventana abierta: `--native-only` admite únicamente transferencias simples de QOR nativo (sin calldata, sin creación de contratos, sin destinatario que lleve código), y `--allowed-targets 0xAAA...,0xBBB...` admite solo transacciones hacia esos destinatarios (como máximo 16; la creación de contratos queda entonces rechazada). Por ejemplo:

```bash
qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
  --chain-id qorechain-diana --gas 400000 --fees 60000uqor --generate-only > window.json
```

`--allowed-targets` limita **qué** contratos y tokens puede tocar la ventana, no **cuánto**. Un token listado admite cualquier cantidad de ese token, incluido `approve`, y un contrato listado puede mover lo que permitan su código y sus aprobaciones existentes, así que no listes contratos genéricos de reenvío o de router. Una ventana acota solo las transacciones de la vía EVM (firmadas de forma clásica); los mensajes de Cosmos firmados con la firma híbrida PQC, como las llamadas entre VM y authz, quedan fuera de ella.

En mainnet, abrir una ventana ha usado unos 180.000 de gas. En [QoreX](/qorex/security-and-recovery#evm-window) el mismo paso es **Ajustes → Seguridad → Ventana de acceso EVM** (app) o el botón **Ventana de acceso EVM** (extensión). Abrir la ventana avanza el nonce de tu cuenta, así que ábrela **antes** de preparar la transacción EVM en tu wallet.

**Paso 3 — comprueba lo que queda:**

```bash
qorechaind query pqc evm-window qor1youraddress...
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/evm_window/qor1youraddress...
```

La respuesta REST nunca falla para una dirección sin ventana; devuelve `found: false`. Los campos son `found`, `live`, `opened_height`, `expiry_height`, `max_txs`, `used_txs`, `max_value`, `used_value`, `remaining_blocks`, `remaining_txs` y `remaining_value` (enteros en uqor, devueltos como cadenas). En mainnet usa `https://api.qore.host`.

**Paso 4 — usa la vía EVM con normalidad.** Envía desde MetaMask o tus herramientas como de costumbre. Cada transacción consume un hueco de transacción y (valor + comisión máxima) de la ventana.

**Cerrar una ventana antes de tiempo.** Si sospechas que tu clave clásica está comprometida, cierra la ventana; lo que aún admitiera se rechaza a partir del siguiente bloque. Cerrarla también revoca cualquier consentimiento de delegación EIP-7702 pendiente (desde v3.2.2; una transacción de tipo 4 que cambia el código de una cuenta solo se admite tras un consentimiento post-cuántico `authorize-evm-delegation`):

```bash
qorechaind tx pqc close-evm-window --from mykey --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor --generate-only > close.json
qorechaind tx pqc cosign close.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**Errores**

| Lo que ves | Significado | Qué hacer |
| --- | --- | --- |
| `no open EVM authorisation window; open one with MsgOpenEVMWindow ...` (módulo `pqc`, código 26) | No hay ventana para esta cuenta | Paso 2 |
| `... has no registered post-quantum key; the EVM lane requires one` (código 26 en la vía EVM; código 28 si intentas abrir una ventana) | No hay clave ML-DSA registrada | Paso 1 |
| `the EVM authorisation window for ... does not admit this transaction (remaining: ...)` (código 27) | Caducada o agotada; el mensaje indica qué límite | Abre una nueva ventana |
| `invalid EVM authorisation window` (código 28) | Límites fuera de rango (`blocks` de 1 a 17.280, `max-txs` de 1 a 1.000, `max-value` > 0). Desde v3.2.9 un nodo rechaza esa transacción al entrar en la mempool, así que no se cobra nada; antes de v3.2.9 los límites solo se comprobaban en la ejecución, así que la transacción se incluía en un bloque y se cobraba su comisión | Corrige los argumentos |

Desde código, el SDK de QoreChain y `@qorechain/wallet-adapter` pueden componer los mensajes de apertura y cierre y leer el estado de la ventana; consulta la [documentación del SDK](/sdk/overview).

La ventana se aplica solo a la vía EVM. Las transacciones de la vía Cosmos ya llevan la firma híbrida en cada transacción, y si nunca abres una ventana tus transacciones EVM se rechazan mientras que nada más cambia.

## Usando SVM RPC

El entorno de ejecución SVM de QoreChain expone una interfaz RPC compatible con Solana en el puerto `8899`. El carril de transacciones SVM está cerrado en la mainnet, así que estos métodos de lectura son la parte que puedes usar allí. En la testnet el carril está abierto; para enviar transacciones, consulta [SVM en la testnet](/developer-guide/svm-testnet-v329).

### Obtener el Slot Actual

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getSlot",
    "id": 1
  }' | jq '.result'
```

### Consultar el Saldo de una Cuenta

```bash
curl -s -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["YourSVMPublicKey"],
    "id": 1
  }' | jq '.result'
```

## Patrones Comunes de la CLI

Al trabajar con la CLI `qorechaind`, estas flags se usan con frecuencia:

| Flag                | Descripción                          | Ejemplo                        |
| ------------------- | ------------------------------------- | ------------------------------ |
| `--chain-id`        | Especifica la cadena de destino       | `--chain-id qorechain-diana`   |
| `--fees`            | Comisión de la transacción en uqor (límite de gas × al menos 0,1) | `--fees 40000uqor` |
| `--from`            | Nombre de la clave o dirección firmante | `--from mykey`                 |
| `--output`          | Formato de la respuesta               | `--output json`                |
| `--node`            | Endpoint RPC al que conectarse        | `--node tcp://localhost:26657` |
| `--gas`             | Límite de gas para la transacción     | `--gas 400000` (o `--gas auto`) |
| `--gas-adjustment`  | Multiplicador para el gas estimado    | `--gas-adjustment 1.5`         |
| `--gas-prices`      | Precio del gas en lugar de `--fees`   | `--gas-prices 0.1uqor`         |
| `--generate-only`   | Imprime la transacción sin firmar (necesario antes de `tx pqc cosign`) | `--generate-only` |
| `-y`                | Omite el aviso de confirmación        | `-y`                           |

### Ejemplo: Comando Completo con Todas las Flags Comunes

```bash
qorechaind tx bank send mykey qor1recipient... 500000uqor \
  --chain-id qorechain-diana \
  --gas 400000 --fees 60000uqor \
  --node tcp://localhost:26657 \
  --output json \
  --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

## Próximos Pasos

Ahora que has enviado tu primera transacción, explora más de lo que ofrece QoreChain:

* **Staking y Delegación** — Haz staking de QOR para ayudar a asegurar la red y recibe recompensas de staking
* **Puente de Activos** — Mueve activos entre cadenas
* **Desarrollo EVM** — Despliega contratos inteligentes en Solidity en QoreChain
