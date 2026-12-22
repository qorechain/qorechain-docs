---
slug: /developer-guide/evm-development
title: Desarrollo EVM
sidebar_label: Desarrollo EVM
sidebar_position: 2
---

# Desarrollo EVM

QoreChain ejecuta un entorno de ejecución compatible con EVM sobre el QoreChain EVM Engine, lo que te permite desplegar e interactuar con contratos inteligentes en Solidity usando herramientas conocidas. El módulo EVM expone una interfaz JSON-RPC en el **puerto 8545** (WebSocket en el **8546**) que admite los flujos de trabajo estándar de desarrollo de Ethereum.

:::note
Los ejemplos siguientes apuntan a la mainnet **`qorechain-vladi`** (EVM chain ID **9801**), lanzada por primera vez el 7 de junio de 2026; primer bloque de la cadena actual el 29 de junio de 2026), que ejecuta la versión de nodo **v3.3.0** (aplicada por la propuesta de gobernanza 22 en la altura 4,881,500 el 22 de diciembre de 2026; la v3.2.10 se había aplicado por la propuesta de gobernanza acelerada 21 en la altura 4,653,500 el 9 de diciembre de 2026; la v3.2.9 se había aplicado por la propuesta 18 en la altura 4,420,000 el 26 de noviembre de 2026; la v3.2.8 se había aplicado por la propuesta 17 en la altura 4,273,000 el 18 de noviembre de 2026; la v3.2.7 se había aplicado por la propuesta 16 en la altura 4,164,600 el 12 de noviembre de 2026; la v3.2.6 se había aplicado por la propuesta 15 en la altura 4,020,000 el 4 de noviembre de 2026; la v3.2.5 se había aplicado en la altura 3,906,833 el 29 de octubre de 2026 y la v3.2.4 se había aplicado en la altura 3,742,566 el 23 de octubre de 2026 y la v3.2.3 en la altura 3,662,051 el 20 de octubre de 2026). La testnet **`qorechain-diana`** ejecuta la **v3.3.0** desde el 8 de diciembre de 2026 (altura 11,529,500, propuesta acelerada de testnet 73) (v3.2.4 desde la altura 8,337,253 el 19 de octubre de 2026, v3.2.5 en la altura 8,890,800 el 26 de octubre, v3.2.6 en la altura 8,970,638 el 27 de octubre, v3.2.7 en la altura 9,594,600 el 6 de noviembre, v3.2.8 en la altura 9,929,500 el 12 de noviembre, v3.2.9 en la altura 10,424,000 el 20 de noviembre, v3.2.10 en la altura 10,654,800 el 24 de noviembre, v3.3.0 en la altura 11,529,500 el 8 de diciembre); usa allí el EVM chain ID **9800**. Donde esta página describe algo que difiere entre las redes (los precompilados de la testnet, los tokens de prueba Fest), lo indica. Los ejemplos de código usan `http://localhost:8545` para un nodo que ejecutas tú mismo; el endpoint público de mainnet es `https://evm.qore.host` y el de testnet es `https://evm-testnet.qore.host`.
:::

:::caution Una transacción EVM necesita una clave PQC registrada y una ventana de autorización abierta
Desde la actualización v3.2.0 (altura 2,981,742 en mainnet, altura 5,920,000 en testnet), el carril EVM admite una transacción solo de una cuenta que tenga **(1) una clave poscuántica ML-DSA-87 registrada** y **(2) una ventana de autorización EVM abierta** que aún tenga espacio para ella. Firmas con herramientas habituales (MetaMask, ethers.js, Hardhat, Foundry), pero sin una clave registrada y una ventana abierta `eth_sendRawTransaction` es rechazada (codespace `pqc`, códigos 26, 27 o 28). Las lecturas, `eth_call` y la estimación de gas no necesitan ninguna de las dos cosas. Consulta [Ventana de autorización EVM](#evm-window) más abajo y la guía paso a paso en [Tu primera transacción](/getting-started/first-transaction#evm-window).

Desde v3.2.2 se aplican dos reglas más en mainnet: **se rechazan las transacciones sin protección (anteriores a EIP-155)**, tanto en el mempool del nodo como en la ejecución de bloques, así que firma con un chain id (todas las carteras y bibliotecas actuales lo hacen); y **las cuentas de módulo no pueden reclamarse a través del EVM**.
:::

---

## Endpoint JSON-RPC

| Propiedad             | Valor                                      |
| -------------------- | ------------------------------------------ |
| URL por defecto       | `http://localhost:8545`                    |
| URL de WebSocket      | `ws://localhost:8546`                      |
| Espacios de nombres admitidos | `eth_`, `web3_`, `net_`, `txpool_` |
| Chain ID (mainnet)   | `9801` (`qorechain-vladi`)                 |
| Chain ID (testnet)   | `9800` (`qorechain-diana`)                 |
| Símbolo de la moneda      | `QOR`                                      |

Las lecturas específicas de QoreChain se sirven por REST (`api.qore.host`). El espacio de nombres JSON-RPC `qor_` descrito [más abajo](#custom-qor_-namespace) lo sirve el endpoint EVM público de la testnet, pero no el de la mainnet (29 de noviembre de 2026), y no está en la configuración predeterminada del nodo. La lista `api` predeterminada de un nodo recién inicializado (v3.2.3 y posteriores) es `eth,net,web3`; `txpool` es opcional, porque publica las transacciones pendientes del nodo.

Desde la versión de nodo v3.2.4 (mainnet desde el 23 de octubre de 2026, testnet desde el 19 de octubre de 2026), un nodo acota su propio servidor JSON-RPC: se rechazan los cuerpos de solicitud de más de 256 KiB (HTTP 413), no se atienden más de 256 solicitudes a la vez (HTTP 503 por encima de ese límite), y se rechaza un filtro de `eth_getLogs` o `eth_newFilter` con más de 4 posiciones de topics, 1000 alternativas en una posición o 1000 direcciones. Los límites son ajustes locales del nodo en la sección `[json-rpc]` de `app.toml`; consulta [Operar un Nodo](/developer-guide/running-a-node#exposing-endpoints-for-integration).

---

## Configuración de la cartera (MetaMask)

Añade QoreChain como red personalizada en MetaMask:

| Campo              | Valor de mainnet             | Valor de testnet           |
| ------------------ | ------------------------- | ----------------------- |
| Nombre de la red       | QoreChain (qorechain-vladi) | QoreChain Diana       |
| URL de RPC            | `https://evm.qore.host`   | `https://evm-testnet.qore.host` |
| Chain ID           | `9801`                    | `9800`                  |
| Símbolo de la moneda    | `QOR`                     | `QOR`                   |
| URL del explorador de bloques | `https://explore.qore.network` | *(opcional)* |

Enviar desde MetaMask requiere además una clave PQC registrada y una [ventana de autorización EVM](#evm-window) abierta en la cuenta.

---

## Hardhat

Instala Hardhat y configura tu `hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.24",
  networks: {
    qorechain: {
      url: "http://localhost:8545",
      accounts: ["0xYOUR_PRIVATE_KEY_HEX"],
      chainId: 9801, // mainnet qorechain-vladi (use 9800 for qorechain-diana testnet)
    },
  },
};
```

Despliega un contrato (la cuenta que despliega necesita una clave PQC registrada y una [ventana de autorización](#evm-window) abierta; un despliegue cuenta como una transacción EVM dentro de la ventana):

```bash
npx hardhat run scripts/deploy.js --network qorechain
```

Ejecuta pruebas contra el EVM de QoreChain:

```bash
npx hardhat test --network qorechain
```

---

## Foundry

Crea y despliega un contrato con Foundry:

```bash
# Create a new project
forge init my-project && cd my-project

# Build
forge build

# Deploy
forge create --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX \
  src/MyContract.sol:MyContract

# Interact
cast call <contract-address> "myFunction()" --rpc-url http://localhost:8545
cast send <contract-address> "setValue(uint256)" 42 \
  --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX
```

---

## Ethers.js

```javascript
import { ethers } from "ethers";

// Connect to QoreChain EVM
const provider = new ethers.JsonRpcProvider("http://localhost:8545");

// Get chain info
const network = await provider.getNetwork();
console.log("Chain ID:", network.chainId); // 9801n on mainnet (9800n on testnet)

// Read balance
const balance = await provider.getBalance("0xYourAddress");
console.log("Balance:", ethers.formatEther(balance), "QOR");

// Send transaction
const wallet = new ethers.Wallet("0xYOUR_PRIVATE_KEY_HEX", provider);
const tx = await wallet.sendTransaction({
  to: "0xRecipientAddress",
  value: ethers.parseEther("1.0"),
});
await tx.wait();
```

---

## Modelo de gas

QoreChain utiliza un modelo de **tarifa base dinámica EIP-1559** para las transacciones EVM:

* La tarifa base se ajusta por bloque según la utilización
* Los usuarios pueden establecer `maxFeePerGas` y `maxPriorityFeePerGas`
* Las tarifas de prioridad van al proponente del bloque

### Límites de gas {#gas-limits}

Desde la versión v3.2.8 (ambas redes, la mainnet desde el 18 de noviembre de 2026) una sola transacción EVM puede fijar un límite de gas de como máximo **30,000,000** en la mainnet hasta v3.3.0 y **16,777,216** desde v3.3.0 (la testnet desde el 8 de diciembre de 2026; la mainnet desde la altura 4,881,500 el 22 de diciembre de 2026), y las ejecuciones EVM iniciadas por un mensaje de Cosmos (una llamada cross-VM, una conversión ERC-20, la transferencia de un paquete IBC entrante) comparten ese mismo presupuesto. Una transacción por encima del límite se rechaza antes de ejecutarse. Lee los valores en vigor en `GET /qorechain/pqc/v1/evm_limits` (gRPC `EVMLimitsQuery/EVMLimits`) y limita el gas que envían tus herramientas, en particular el gas que una dApp pasa a tu cartera sin comprobar. Una transacción de Cosmos tiene su propio límite de 50,000,000 de gas. Las transferencias simples (21,000 de gas) y las llamadas ordinarias a tokens están muy por debajo de ambos.

Leído el 21 de diciembre de 2026: `GET /qorechain/pqc/v1/evm_limits` respondió `tx_max_gas` 16,777,216 en la testnet y 30,000,000 en la mainnet (entonces aún v3.2.10; la mainnet responde 16,777,216 desde que se aplicó v3.3.0 el 22 de diciembre de 2026).

**Qué hizo la testnet con el tope (21 de diciembre de 2026).** Una transacción firmada con un límite de gas de 16,777,217 fue rechazada al difundirla (`EVM transaction asks for 16777217 gas; the most one transaction may ask for is 16777216`); una con 16,777,216 fue aceptada (transacción `0xb50e4d10d662545b16f8961ba4c7af88cd4d3199ab99e6b786fc426cfc81e34b`, altura 12,210,490). `eth_estimateGas` para un trabajo que necesita más que el tope debe responder `gas required exceeds allowance`; esa respuesta no se reprodujo para esta página. Una petición que fija un campo `gas` por encima del tope no siempre se rechaza: en la testnet, una transferencia simple estimada con `gas` 0x1c9c380 (30,000,000) aún respondió 21,000 (`0x5208`). Es un límite conocido del endpoint, así que limita tú mismo el gas que envías en lugar de confiar en que la estimación lo rechace.

**Elegir un límite de gas.** Ejecuta `eth_estimateGas` para la llamada exacta, añade un margen (alrededor del 20 al 25 % es habitual en llamadas que cruzan VM) y mantente por debajo del tope. La comisión se cobra sobre el mayor entre el gas usado y 0.5 veces el límite de gas, así que un límite muy por encima de la necesidad sigue costando la mitad: la transferencia de 21,000 de gas enviada con un límite de 16,777,216 informó un gas usado de 8,388,608. Véase [Llamadas entre VM con callback](/developer-guide/cross-vm-callback#gas) para un ejemplo completo.

### Puente de denominación

El token nativo QOR tiene **6 posiciones decimales** (`uqor`), mientras que el EVM espera **18 posiciones decimales**. El módulo `x/precisebank` gestiona la conversión de forma transparente:

| Contexto      | Denominación | Decimales | Ejemplo                |
| ------------ | ------------ | -------- | ---------------------- |
| Cadena nativa | `uqor`       | 6        | `1000000 uqor = 1 QOR` |
| EVM          | wei          | 18       | `1e18 wei = 1 QOR`     |

Esta conversión es transparente: cuando consultas un saldo mediante `eth_getBalance`, la respuesta se expresa en wei de 18 decimales. Cuando se consulta la misma cuenta a través del módulo bank nativo, el saldo aparece en `uqor` de 6 decimales.

---

## Pares de tokens ERC-20 {#erc20-token-pairs}

El módulo `x/erc20` proporciona **pares de tokens** entre denominaciones nativas de Cosmos SDK y contratos ERC-20:

* Los tokens nativos pueden usarse dentro de contratos EVM como ERC-20
* Los tokens ERC-20 desplegados en el EVM pueden convertirse a denominaciones nativas
* La conversión es bidireccional y se gestiona a nivel de protocolo

```bash
# Register a native ERC-20 contract as a token pair (permissioned: `permissionless_registration` is false)
qorechaind tx erc20 register-erc20 <contract-addr> --from mykey

# Convert native tokens to ERC-20
qorechaind tx erc20 convert-coin 1000000uqor --from mykey --gas 400000 --fees 40000uqor

# Convert ERC-20 back to native
qorechaind tx erc20 convert-erc20 <contract-addr> 1000000000000000000 --from mykey --gas 400000 --fees 40000uqor
```

Estas son transacciones del carril Cosmos: en las redes en vivo también necesitan la cofirma híbrida poscuántica (constrúyelas con `--generate-only` y luego `qorechaind tx pqc cosign`; consulta [Firma poscuántica](/developer-guide/post-quantum-signing)). Desde v3.2.7 `convert-erc20` escribe el remitente en forma `qor1` (las versiones anteriores escribían `0x`, que la cadena rechazaba); consulta [Convertir entre las dos formas](#fest-convert). Los pares de tokens se registran bajo una política con permisos (los registra la gobernanza). En el momento de redactar esto no existe ninguno en mainnet; la testnet tiene los tokens de prueba Fest en [la sección siguiente](#fest-tokens).

## Tokens de prueba Fest y conversión ERC20 {#fest-tokens}

:::note Solo testnet, sin valor
Los tokens de esta sección existen solo en la testnet `qorechain-diana` (EVM chain ID 9800). Son tokens de prueba para builders y no tienen valor. La mainnet no tiene ningún par de tokens ERC-20 (comprobado el 27 de octubre de 2026), así que ninguna de las denominaciones siguientes existe allí.
:::

El 27 de octubre de 2026 la gobernanza de la testnet (propuesta 26) registró tres contratos ERC-20 como pares de tokens. Dan a los builders un segundo token para emparejar con QOR en un [pool AMM](/api-reference/rest-grpc-endpoints#amm-module):

| Token | Contrato ERC-20 (EIP-55) | Decimales | Denominación bank |
| ----- | ------------------------ | -------- | ---------- |
| fUSD (FestUSD) | `0x97143B771D34ddb9130b807b135Ae675A5a963CA` | 6  | `erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA` |
| fETH (FestETH) | `0x02292293c13880a26242690eb70a0e42B8E91c28` | 18 | `erc20:0x02292293c13880a26242690eb70a0e42B8E91c28` |
| fBTC (FestBTC) | `0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` | 8  | `erc20:0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` |

* **La denominación bank es `erc20:<address>` con dos puntos, y la dirección debe estar en la grafía exacta EIP-55 con mayúsculas y minúsculas que se muestra.** Las denominaciones distinguen mayúsculas de minúsculas: `erc20:0x97143b771d34...` (en minúsculas) es una cadena distinta, y una consulta por ella responde `404`. Copia la denominación de `GET https://api-testnet.qore.host/cosmos/bank/v1beta1/denoms_metadata`, que lista los tres tokens con su `symbol` (`fUSD`, `fETH`, `fBTC`), su nombre `display` (`FestUSD`, `FestETH`, `FestBTC`) y sus decimales.
* **El faucet paga monedas bank.** Para usar un token Fest desde EVM (MetaMask, Solidity), convierte primero la moneda bank a su forma ERC-20 con `MsgConvertCoin`; para devolver un saldo ERC-20 a la forma bank (por ejemplo para emparejarlo en el AMM), usa `MsgConvertERC20`. Ambos se describen a continuación.
* **Los tokens existen en dos formas.** Un saldo ERC-20 se lee con el `balanceOf` del contrato por JSON-RPC de EVM; el saldo convertido es una moneda bank, que se lee con `GET /cosmos/bank/v1beta1/balances/{address}`. Solo la forma de moneda bank puede emparejarse en el AMM. Convertir mueve valor entre las dos formas; no lo crea.
* **Los importes usan los decimales propios del token** (6, 18 y 8 para fUSD, fETH y fBTC), no los 6 decimales de `uqor`.

```bash
curl -s https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs
curl -s "https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs/0x97143B771D34ddb9130b807b135Ae675A5a963CA"
```

### Convertir entre las dos formas {#fest-convert}

Ambos mensajes de conversión son transacciones del carril Cosmos: necesitan tu clave poscuántica registrada y la cofirma híbrida, como cualquier otra transacción nativa (constrúyela y luego `qorechaind tx pqc cosign`; consulta [Firma poscuántica](/developer-guide/post-quantum-signing)). Las comisiones deben ser al menos gas × 0.1 uqor.

:::note Qué se ha ejecutado
Las lecturas REST de esta página (`token_pairs`, `denoms_metadata`) se ejecutaron contra la testnet el 27 de octubre de 2026. Los dos comandos de conversión que siguen **no** se ejecutaron de extremo a extremo para esta página: la forma de sus mensajes y la regla del remitente proceden del código fuente del nodo v3.2.6 y de la referencia del equipo de la cadena. Trátalos como la forma documentada y confírmalos primero con una cantidad pequeña.
:::

**Moneda bank a ERC-20: `MsgConvertCoin`.** El `coin` es la denominación bank exacta, que distingue mayúsculas de minúsculas (`erc20:<EIP-55 address>`), el `sender` es tu dirección `qor1...` (quien firma) y el `receiver` es una dirección `0x...` que mantendrá el ERC-20. Usa unos 432,000 de gas; fija un límite de gas de 600,000.

```bash
# Write the message by hand (not run for this page)
cat > convert-coin.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertCoin",
      "coin": { "denom": "erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA", "amount": "1000000" },
      "receiver": "0xYOUR_EVM_ADDRESS",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-coin.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**ERC-20 a moneda bank: `MsgConvertERC20`.** Su campo `sender` también debe ser la dirección bech32 `qor1...` de la cuenta. Un remitente `0x` se rechaza con `decoding bech32 failed`. En la versión de nodo v3.2.6 y anteriores el comando de la CLI `qorechaind tx erc20 convert-erc20` (el ejemplo simple de [Pares de tokens ERC-20](#erc20-token-pairs)) escribe el remitente en forma `0x`, por lo que se rechaza por ese motivo: no lo uses allí. Desde v3.2.7 (testnet desde el 6 de noviembre de 2026, mainnet desde el 12 de noviembre de 2026) el comando escribe el remitente en forma `qor1`. En cualquiera de las dos versiones puedes construir el mensaje tú mismo con la dirección `qor1` como remitente, del mismo modo que arriba:

```bash
# Workaround: write the message with a qor1 sender (not run for this page)
cat > convert-erc20.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertERC20",
      "contract_address": "0x97143B771D34ddb9130b807b135Ae675A5a963CA",
      "amount": "1000000",
      "receiver": "qor1youraddr...",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-erc20.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

Aquí `receiver` es la cuenta `qor1...` que recibe la moneda bank (el módulo acepta la forma bech32 para el receptor de una conversión a moneda bank). El importe está en las unidades base propias del token (6, 18 u 8 decimales). Copia la denominación para `MsgConvertCoin` solo de `denoms_metadata`; la forma en minúsculas se rechaza con `token pair not found`.

---

## PQC y compatibilidad con EVM

Las transacciones EVM se firman con **ECDSA clásico (secp256k1)**, de modo que MetaMask, Hardhat, Foundry, ethers.js y otras herramientas estándar las construyen y firman sin modificaciones. Lo que cambió en la **v3.2.0** es la *admisión*: una transacción solo se acepta si su remitente tiene una clave poscuántica registrada y una ventana de autorización vigente (siguiente sección). Registrar una clave y abrir una ventana son transacciones del carril Cosmos y necesitan la firma híbrida (ML-DSA-87 + secp256k1).

Para seguridad poscuántica dentro de los contratos:

* El **precompilado PQC Verify** (`0x0000...0A01`) verifica firmas ML-DSA-87 en cadena desde Solidity. Está **activo en la testnet** (activado por la propuesta de gobernanza 21, aprobada el 27 de octubre de 2026) y **no está activo en mainnet** en el momento de redactar esto. Consulta [Precompilados EVM: estado de la red](/developer-guide/evm-precompiles#network-status).
* Las **llamadas entre VM** desde la EVM pasan por el precompilado del puente `0x0901` dentro de una transacción EVM, así que la cuenta necesita una ventana EVM que lo liste (solo testnet; en la mainnet no se puede hacer ninguna llamada cross-VM). Una llamada hacia la SVM desde una cuenta sin código también necesita una ventana SVM. Consulta [Quién puede llamar a qué](/developer-guide/cross-vm-interoperability#who-can-call-what).

Desde la versión de nodo v3.2.7 (testnet desde el 6 de noviembre de 2026, mainnet desde el 12 de noviembre de 2026), `eth_getBlockByNumber`, `eth_getBlockReceipts` y `eth_feeHistory` son más fiables, también para bloques que contienen una transacción EVM fallida. El 7 de noviembre de 2026 los tres métodos respondieron con normalidad en el endpoint público de la testnet (no se repitió en la mainnet tras su actualización del 12 de noviembre de 2026).

---

## Ventana de autorización EVM {#evm-window}

**Tipo de clave.** El carril EVM y la ventana solo funcionan con una clave `eth_secp256k1`, el tipo de clave de Ethereum (coin type 60). Una clave estándar secp256k1 de Cosmos (coin type 118, la cuenta `qor1…` por defecto en QoreX) no puede firmar para su dirección EVM, así que una ventana abierta en una cuenta así no logra nada. En QoreX usa **Add an Ethereum account (coin 60)** en Your accounts; consulta [Restaurar una frase de MetaMask o del Dashboard](/qorex/getting-started#restore-dashboard).

Desde v3.2.7 (testnet desde el 6 de noviembre de 2026, mainnet desde el 12 de noviembre de 2026) una transacción EVM que consume la ventana emite el evento `pqc_evm_window_used`, con un atributo `source` que indica qué ruta la usó.

Una firma poscuántica no puede viajar *con* una transacción de Ethereum (carteras como MetaMask no pueden adjuntar una segunda firma), así que viaja *antes* que ella. La cuenta abre una ventana acotada con el mensaje del carril Cosmos `MsgOpenEVMWindow`; el carril EVM admite entonces solo las transacciones cubiertas por una ventana vigente. Una clave clásica robada por sí sola no puede abrir una ventana, de modo que en el carril EVM solo puede actuar dentro de lo que permita una ventana ya abierta (la ventana no limita las cantidades de tokens ni las aprobaciones existentes).

| Límite      | Rango              | Significado |
| ----------- | ------------------ | ------- |
| `blocks`    | 1 – 17,280         | Cuánto tiempo permanece abierta la ventana, contado en bloques desde el bloque que la abre |
| `max-txs`   | 1 – 1,000          | Cuántas transacciones EVM admite |
| `max-value` | mayor que 0, en `uqor` | Salida total que admite: el valor transferido **más** la comisión máxima que podría pagar cada transacción (límite de gas × comisión máxima por gas), convertido a `uqor` y redondeado hacia arriba |

El límite que se agote primero cierra la ventana. Los tres límites son obligatorios; abrir una ventana sustituye a la existente; una transacción que se admite y luego falla consume igualmente su hueco y su presupuesto de valor; los despliegues de contratos cuentan como cualquier otra transacción. `blocks` es un número de bloques, no una duración: 17,280 bloques son unas 23 horas en mainnet (unos 4.8 s por bloque) y unas 7 horas en testnet (unos 1.5 s por bloque, medido el 11 de diciembre de 2026; los tiempos de bloque varían).

**El límite de valor cuenta solo QOR nativo.** Una transferencia de tokens, una aprobación o cualquier otra llamada a un contrato lleva valor cero, así que no se cuenta contra `max-value` (solo su comisión máxima). El **alcance** de la ventana (mainnet v3.2.3 y posteriores) restringe qué destinatarios admite, pero no limita las cantidades de tokens:

| Opción de alcance (flag de la CLI) | Campo del mensaje | Qué admite la ventana |
| ----------------------- | ------------- | ---------------------- |
| `--native-only`         | `native_only` | Solo transferencias simples de QOR nativo: sin calldata, sin creación de contratos, sin destinatario que contenga código, sin autorización EIP-7702 |
| `--allowed-targets 0xA,0xB` | `allowed_targets` | Solo transacciones cuyo destinatario sea una de las direcciones de 20 bytes listadas; se rechaza la creación de contratos |

`allowed_targets` limita **qué** contratos y tokens puede tocar una ventana, no **cuánto**. Un token listado admite cualquier cantidad de ese token, incluido `approve`, y un contrato listado puede mover lo que permitan su código y sus aprobaciones existentes, así que no listes contratos genéricos de reenvío o de router. Una ventana acota solo las transacciones del carril EVM (firmadas de forma clásica). Los mensajes de Cosmos firmados con la firma híbrida PQC quedan fuera de ella. Antes de v3.2.8 eso incluía las llamadas entre VM y authz; desde v3.2.8 (ambas redes, la mainnet desde el 18 de noviembre de 2026) una llamada cross-VM hacia la EVM y una conversión ERC-20 enviadas bajo una concesión authz usan la ventana del **otorgante**, y el precompile de puente `0x0901` necesita una ventana que lo liste.

Una ventana abierta sin alcance se comporta exactamente como antes. Una transacción fuera del alcance se rechaza con el código 27 (el mensaje dice que la ventana "does not admit this transaction"). `GET /qorechain/pqc/v1/evm_window/{address}` y `qorechaind query pqc evm-window` reportan `native_only` y `allowed_targets`, y el evento `pqc_evm_window_opened` los incluye cuando están establecidos.

**Pasos** (el recorrido completo está en [Tu primera transacción](/getting-started/first-transaction#evm-window)):

1. Registra tu clave ML-DSA-87 una sola vez (`qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`, con `--gas 600000 --fees 60000uqor`; esta única transacción está exenta del requisito híbrido, de modo que una cuenta nueva puede arrancar). Consulta [Firma poscuántica](/developer-guide/post-quantum-signing#pqc-key-registration).
2. Abre una ventana. Es una transacción del carril Cosmos, así que produce la transacción sin firmar y cofírmala con tu clave ML-DSA (`max-value` acepta `uqor` o `qor`; `1000qor` son 1,000 QOR):

   ```bash
   qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   qorechaind tx pqc cosign w.json --from mykey --pqc-key mypqc --chain-id qorechain-vladi

   # the same window narrowed to plain QOR transfers (mainnet v3.2.3 and later):
   qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   ```

3. Comprueba lo que queda: `qorechaind query pqc evm-window <address>` o `GET /qorechain/pqc/v1/evm_window/{address}` (responde `found: false` cuando no hay ninguna).
4. Envía tus transacciones EVM con normalidad. Abrir una ventana es una transacción del carril Cosmos y avanza el número de secuencia de la cuenta, que es también su nonce EVM, así que lee el nonce **después** de que la ventana esté abierta y firma entonces.
### Opciones de ventana añadidas en v3.2.8 {#evm-window-v328}

Desde la versión v3.2.8 (ambas redes, la mainnet desde el 18 de noviembre de 2026) `MsgOpenEVMWindow` lleva tres listas opcionales de hasta 16 entradas cada una. Una ventana sin ellas se comporta como antes, salvo por la regla de denegación por defecto de abajo.

| Campo del mensaje | Flag de la CLI | Qué nombra |
| ------------- | -------- | ------------- |
| `validators` (7) | `--validators` | Contratos cuya comprobación de la firma de la cuenta cuenta para sus acciones: un módulo validador al que llama un contrato de cartera, o el entry point de ERC-4337 |
| `staking_validators` (8) | `--staking-validators` | Direcciones de operador de validador (`qorvaloper…`) a las que la cuenta puede delegar o redelegar a través de la ventana |
| `ibc_receivers` (9) | `--ibc-receivers` | Pares exactos `<channel>/<receiver>` a los que puede ir una transferencia IBC de QOR nativo; el canal y el receptor se comparan byte a byte (`channel-0`, receptor bech32 en minúsculas) |

**Los precompiles estándar son de denegación por defecto.** Para una cuenta que autoriza una ventana, un método de un precompile estándar (staking, distribution, ICS-20, gov, slashing, precompiles de tokens ERC-20) se rechaza salvo que esté en la tabla siguiente y la ventana liste el precompile en `allowed_targets`.

| Precompile | Método | Se admite cuando |
| ---------- | ------ | ------------- |
| distribution | `claimRewards`, `withdrawDelegatorRewards` | las recompensas se pagan a la propia cuenta |
| distribution | `withdrawValidatorCommission` | el validador es el de la propia cuenta y paga a la propia cuenta |
| distribution | `depositValidatorRewardsPool` | el validador está en `staking_validators` y todas las monedas son QOR nativo |
| staking | `delegate`, `redelegate` | el validador de destino está en `staking_validators` |
| ICS-20 | `transfer` | QOR nativo, por el puerto `transfer`, sin memo, a un par de `ibc_receivers` |
| precompiles de tokens ERC-20 | `transfer`, `transferFrom`, `approve` | QOR nativo; otro token solo cuando la ventana lista la dirección de ese token |

Los precompilados de staking (`0x…0800`) y distribution (`0x…0801`), como los demás precompilados estándar de esta tabla, **están activos en la testnet** desde el 13 de diciembre de 2026 (propuesta de gobernanza 78 de la testnet) y **no están activos en mainnet**; la gobernanza puede activarlos allí. Una llamada a la dirección de un precompilado inactivo llega a una dirección sin código: tiene éxito, no hace nada y aun así paga gas. Los campos de ventana `staking_validators`, `validators` e `ibc_receivers` se aplican cuando un precompilado está activo. Para hacer staking y reclamar recompensas, usa los mensajes nativos de Cosmos (QoreX, o los comandos de staking y distribution de qorechaind). Cuando un precompilado está activo, sus importes van en `uqor` (6 decimales), no en unidades EVM de 18 decimales.

Todo lo demás se rechaza a través de una ventana: desdelegar, votar y otras acciones de gobernanza, cambiar la dirección de retirada, crear o editar un validador, financiar el community pool. Envíalo como transacciones de Cosmos firmadas con firma poscuántica.

**Las firmas comprobadas en la cadena necesitan el contrato verificador en la ventana.** Un permit EIP-2612, una transferencia de Permit2, una orden EIP-712 o una meta-transacción las comprueba un contrato con `ecrecover`. Desde v3.2.8 (ambas redes) esa comprobación tiene éxito para una cuenta con una clave poscuántica utilizable solo mientras la ventana activa de la propia cuenta admita el contrato verificador, que es el propio token o Permit2, no el router que reenvía la llamada. Lístalo en `allowed_targets` y abre la ventana **antes** de que el usuario firme. Sin esa ventana la firma se trata como inválida y el contrato la rechaza. Un permit o una aprobación concedidos dentro de una ventana permanecen después de que la ventana se cierre, así que revisa y revoca las aprobaciones cuando termine la sesión.

**Los cambios de clave cierran la ventana.** Rotar, migrar o volver a registrar la clave poscuántica de la cuenta elimina su ventana abierta y su consentimiento EIP-7702; abre la ventana de nuevo después. Una ventana y los mensajes de consentimiento deben ser el mensaje de nivel superior de la propia cuenta, firmado con firma poscuántica: no pueden enviarse mediante authz ni concederse a otra cuenta.


Cierra una ventana antes de tiempo con `qorechaind tx pqc close-evm-window` (mismo patrón de `--generate-only` y `cosign`), por ejemplo si sospechas que la clave clásica está expuesta: lo que la ventana aún admitía se rechaza a partir del siguiente bloque.

### Delegaciones EIP-7702 {#eip-7702}

Desde v3.2.2, una delegación EIP-7702 de tu cuenta (una transacción de tipo 4) solo surte efecto con el consentimiento poscuántico de tu propia cuenta. Registra primero el consentimiento con el mensaje del carril Cosmos `MsgAuthorizeEVMDelegation`, firmado de forma híbrida (`qorechaind tx pqc authorize-evm-delegation <delegate_0x> <blocks>`); es de un solo uso, caduca tras el número de bloques indicado y lo revoca `close-evm-window`. El valor que sale de una cuenta delegada se carga a la ventana de **esa** cuenta, una transacción de tipo 4 fallida conserva las autorizaciones que aplicó, y `qorechaind tx pqc clear-evm-delegation` elimina una delegación. Una delegación rechazada responde con los códigos 60 a 63. Lee el consentimiento con `GET /qorechain/pqc/v1/evm_delegation_consent/{address}`.

| Rechazo (codespace `pqc`) | Significado |
| ------------------------- | ------- |
| código 26 | No hay ventana abierta para el remitente, o el remitente no tiene clave PQC registrada |
| código 27 | La ventana ha caducado o se ha agotado (el mensaje indica qué límite), o la transacción está fuera del alcance de la ventana |
| código 28 | Límites de ventana no válidos al abrirla, o no hay clave registrada en ese momento |

Con el SDK de TypeScript (0.8.2 y posteriores): `openEvmWindowMsg`, `closeEvmWindowMsg`, `fetchEvmWindow({ rest, address })` y `classifyEvmWindowRejection(err)` (`"no-pqc-key" | "no-window" | "exhausted" | "invalid"`). El SDK 0.9.0 y posteriores (la 0.15.0 es la versión actual) añaden las opciones de alcance (`nativeOnly`, `allowedTargets`) a `openEvmWindowMsg` y los constructores del consentimiento EIP-7702 (`authorizeEvmDelegationMsg`, `clearEvmDelegationMsg`, `fetchEvmDelegationConsent`); las versiones anteriores a la 0.9.0 construyen solo la ventana sin alcance, así que usa `qorechaind` para el resto (consulta la [guía EVM del SDK](/sdk/guides/evm#evm-window-scope)).

---

## Espacio de nombres personalizado `qor_` {#custom-qor_-namespace}

QoreChain amplía el JSON-RPC con un espacio de nombres `qor_` para consultas específicas de la cadena. Ejemplos de sus métodos:

:::warning Testnet, no mainnet
El 29 de noviembre de 2026 el endpoint EVM público de la testnet servía los 26 métodos `qor_`, y el endpoint EVM público de la mainnet devolvía `-32601` (método no encontrado) para los 26. Consulta [el espacio de nombres `qor_`](/api-reference/json-rpc-qor_-namespace) para ver la lista de métodos y las alternativas REST (por ejemplo `GET /qorechain/pqc/v1/account/{address}` para el estado de la clave PQC).
:::

| Método                      | Descripción                                                       |
| --------------------------- | ----------------------------------------------------------------- |
| `qor_getPQCKeyStatus`       | Comprueba si una cuenta tiene registrada una clave pública PQC               |
| Estadísticas de IA (previsto) | Recupera estadísticas del motor de IA (recuentos de anomalías, distribución de riesgo); el nombre del método no es definitivo |
| `qor_getCrossVMMessage`     | Consulta el estado de un mensaje entre VM por ID                  |
| `qor_getPoolClassification` | Obtiene la clasificación de pool del validador (RPoS/DPoS/PoS)                 |
| `qor_getReputationScore`    | Consulta la puntuación de reputación de un validador                       |
| `qor_getAbstractAccount`    | Recupera la configuración de cuenta abstracta                   |

Ejemplo con `curl`:

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getPQCKeyStatus",
    "params": ["qor1youraddress..."],
    "id": 1
  }'
```

El método recibe la dirección bech32 `qor1...` de la cuenta, no una dirección `0x`: convierte primero una dirección `0x` a `qor1...` (el helper del SDK lo hace automáticamente desde el SDK 0.16.x). Una cuenta con clave registrada responde con `found` y el objeto `account` (leído del endpoint de la testnet el 15 de diciembre de 2026; la clave está abreviada aquí):

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "found": true,
    "account": {
      "address": "qor1...",
      "public_key": "aAB4grTDRx... (base64, 2,592 bytes)",
      "algorithm_id": 1,
      "algorithm_name": "dilithium5",
      "ecdsa_pubkey": "AhCu7zJN2BC8hoKgXBLSJOHxMfO2n3CljvMLxPkyAVw3",
      "key_type": "hybrid",
      "created_at_height": 8004075,
      "classical_key_source": "auth_account"
    }
  }
}
```

Una cuenta sin clave registrada responde con un objeto vacío: `"result": {}`. Una dirección `0x` se rechaza con el error `invalid bech32 address`.

---

## Próximos pasos

* [Precompilados EVM](/developer-guide/evm-precompiles) — Referencia de las interfaces de precompilados de QoreChain (seis precompilados de QoreChain, cuatro de ellos en la lista de activos de la testnet junto a los estándar; ninguno en la mainnet)
* [Interoperabilidad entre VM](/developer-guide/cross-vm-interoperability) — Llamadas entre VM y su disponibilidad actual
* [Abstracción de cuentas](/developer-guide/account-abstraction) — Autenticadores de carteras vinculadas y reglas de gasto (activado en la testnet, desactivado en mainnet)
