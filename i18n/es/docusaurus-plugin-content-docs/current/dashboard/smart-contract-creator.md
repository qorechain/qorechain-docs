---
slug: /dashboard/smart-contract-creator
title: Contract Studio
sidebar_label: Contract Studio
sidebar_position: 6
---

# Contract Studio

**Contract Studio** (barra lateral **Build**) es un flujo único con tres pasos: **Describe**, **Audit** y **Deploy**. Describes lo que quieres en lenguaje natural, **QCAIA**, el asistente de IA de QoreChain, escribe el contrato, lo auditas y después lo despliegas o descargas el código fuente. Sustituye a las entradas separadas Smart Contract Creator y Contract Auditor. Está pensado para quienes construyen y quieren un primer borrador de un token, una colección NFT, una bóveda o un multisig, o de un contrato en un lenguaje que no escriben a diario, y que después lo revisan, prueban y despliegan ellos mismos.

## Dónde puede ejecutarse cada contrato {#availability}

La tabla **Where it can run** en la parte superior del estudio se lee en vivo de cada red. Según la lectura del 22 de diciembre de 2026:

| Tipo de contrato | Mainnet | Testnet |
| --- | --- | --- |
| EVM (Solidity) | Disponible | Disponible |
| QoreChain Native (CosmWasm) | Opens after governance vote | Testnet, solo códigos aprobados por gobernanza |
| SVM (programas de Solana) | Opens after governance vote | Testnet |
| Otras cadenas | Solo generar y auditar | Solo generar y auditar |

Una celda que dice **Opens after governance vote** significa que esa red no ha abierto ese carril. Aun así puedes generar, auditar y descargar el código.

:::tip Revisa y prueba siempre
El código generado es un excelente punto de partida, no un sustituto de la revisión. Lee el contrato, pruébalo en la [testnet](/getting-started/connecting-to-testnet) y pásalo por el [paso Audit](/dashboard/contract-auditor) antes de desplegar cualquier cosa de valor.
:::

## Innovaciones {#innovations}

- **Una generación sin cuenta.** Un visitante nuevo puede generar una vez y ve el contrato completo. Está limitada por visitante y por un tope diario global. Un resultado de prueba gratuita no tiene **Deploy** ni un **Edit** que funcione; después, la página ofrece **Create a free account**.
- **Una generación gratuita cada día UTC con sesión iniciada.** La primera generación de cada día UTC es gratuita en ambas redes. Después, en testnet cada generación se paga con QOR de prueba desde tu billetera de prueba, tras un diálogo "Confirm Contract Generation" que muestra el "Generation Cost". En mainnet el Dashboard no guarda claves, por lo que las generaciones adicionales se rechazan hasta el siguiente día UTC.
- **Ejemplos que rellenan todo.** **Token**, **NFT collection**, **Locked vault** y **2-of-3 multisig** rellenan cada uno una descripción completa, fijan QoreChain como destino y eligen una plantilla. Las plantillas "PQC Token" y "PQC NFT" describen contratos para cuentas que firman con ML-DSA-87.
- **17 blockchains de destino,** cada una con sus propias plantillas más "Custom (describe in prompt)": QoreChain, Cosmos, Ethereum, Solana, Avalanche, NEAR, Polygon, BSC, TON, Cardano, Polkadot, Tezos, Arbitrum, Optimism, Sui, Aptos y Tron.
- **Despliegue sin custodia en EVM de mainnet.** El Dashboard compila el contrato y devuelve datos de despliegue **sin firmar**. Tu billetera los firma y los difunde, y el Dashboard registra la dirección después. La billetera necesita una clave poscuántica registrada y una ventana EVM abierta, que la **extensión de navegador QoreX** proporciona cuando apruebas (consulta [más abajo](#deploy-mainnet)).
- **Contratos aprobados de QoreChain Native en testnet.** Durante el fest de testnet, las subidas de contratos se revisan mediante gobernanza, por lo que el código generado no se sube. Instancias un contrato aprobado, con la lista leída en vivo desde la cadena: token CW20 (cw20-base), colección NFT (cw721-base), Member group (cw4-group), Multisig (cw3-fixed-multisig) y ejemplo Counter (qore-counter). El mensaje de instanciación viene rellenado y es editable.
- **Retroalimentación de compilación en el diálogo.** Los errores se muestran en línea, el diálogo pide los argumentos del constructor que no puede deducir, y los campos del token se leen previamente del código o de la descripción.
- **Privado por defecto, con fork cuando es público.** El propietario alterna entre **Public** y **Private**; quien no es propietario de un contrato público puede hacer **Fork** de él.

## Cómo usarlo {#how-to-use}

### Generar un contrato

1. Abre **Contract Studio**. Empiezas en el paso **Describe**.
2. **Empieza con un ejemplo o describe el tuyo.** Bajo "Or start from an example:" elige un ejemplo, o escribe el tuyo en **Contract Description**. Cuanto más específico seas, mejor será el resultado.
3. Elige la **Target Blockchain**. El lenguaje y la categoría aparecen debajo ("Language: ... | Category: ..."). Al cambiar de cadena se elige automáticamente la primera plantilla de esa cadena, así que elige tú mismo **Custom (describe in prompt)** en **Contract Type** si quieres que solo tu descripción determine el resultado.
4. Solo con sesión iniciada: elige un **Generation Tier** (Standard o Premium). Premium no está disponible en mainnet.
5. Selecciona **Generate Smart Contract**. Con sesión iniciada, sigue un diálogo "Confirm Contract Generation" (muestra el "Generation Cost" y el estado de gratuidad de hoy). El resultado lleva la etiqueta "Generated by QCAIA Standard".

### Revisar el resultado

El contrato se muestra en una vista con resaltado de sintaxis con estas acciones:

- **Audit this contract**, que te lleva al [paso Audit](/dashboard/contract-auditor),
- **Deploy** (en el paso **Deploy**),
- **Edit Now**,
- **Download File** (en el formato adecuado para la cadena elegida),
- **Copy Code**.

Los detalles y la instrucción que usaste están en la propia página del contrato (más abajo), no en el resultado.

### La página del contrato

Cada contrato guardado tiene una página en `/smart-contract-creator/<id>` con Copy, **Public / Private**, Download, Edit o Fork, una fila de estadísticas (Created, Lines, Size, Gen Time, Tokens, AI Model), el "Generation Prompt" y "Download from Cloud" (el enlace caduca a las 24 horas). Abrir la página de un contrato requiere iniciar sesión, incluso si el contrato es público.

La página **Edit** ofrece **Save Changes** (propietario) o **Save as New Contract** (al hacer fork), además de **Deploy**. Existe una acción **Export PDF** en la lista de contratos de tu Perfil, no en el resultado.

### Desplegar tu contrato {#deploy}

Deploy es el tercer paso del estudio; un contrato guardado también puede desplegarse desde su página de edición. Se recomienda auditar, pero puedes elegir **Skip the audit**. Audit y Deploy requieren iniciar sesión. El diálogo muestra un banner "Target: TESTNET ... 9800" o "Target: MAINNET ... 9801".

#### En mainnet (EVM), sin custodia {#deploy-mainnet}

El Dashboard nunca retiene tus claves ni firma en tu nombre.

1. Con el encabezado en **Mainnet**, abre el paso **Deploy** (o selecciona **Deploy** en un contrato guardado) para un contrato que se ejecute en el EVM de QoreChain.
2. Usa la **extensión de navegador QoreX**. Cuando apruebas el despliegue, conserva tu clave ML-DSA-87 y abre ella misma la ventana de autorización EVM. La app de QoreX para teléfono todavía no puede desplegar desde este diálogo.
3. Cada transacción EVM en QoreChain necesita una clave ML-DSA-87 registrada y una ventana de autorización EVM activa para el remitente. Otra billetera inyectada, como MetaMask, no puede añadir la firma poscuántica, así que solo funciona si la cuenta ya tiene ambas, con una ventana que permita crear contratos. En caso contrario, el Dashboard rechaza antes de que se firme nada (consulta [Enviar con MetaMask](/dashboard/wallet#send-metamask)).
4. Espera "Confirm in your wallet..." y revisa red, gas y datos. El límite de gas nunca supera el `tx_max_gas` de la cadena (16,777,216 desde v3.3.0); un contrato que necesite más no puede desplegarse en una sola transacción.
5. Una vez confirmada, el Dashboard registra la dirección del contrato junto a tus contratos guardados.

En mainnet, los despliegues de QoreChain Native y de SVM no están abiertos: el estudio muestra **Opens after governance vote**, y puedes descargar el código fuente.

#### En testnet, con un clic {#deploy-testnet}

- **EVM:** selecciona **Deploy to Testnet**. La billetera de prueba del Dashboard firma y envía el despliegue; si tiene éxito se muestra "Deployed on Testnet". Itera con tokens del [Faucet](/dashboard/faucet) antes de pasar a mainnet.
- **QoreChain Native:** durante el fest de testnet, las subidas de contratos se revisan mediante gobernanza, así que en lugar de subir tu código generado instancias un contrato aprobado. En el diálogo:
  1. Elige un **Approved contract**. La lista se lee en vivo desde la cadena y actualmente ofrece token CW20 (cw20-base), colección NFT (cw721-base), Member group (cw4-group), Multisig (cw3-fixed-multisig) y ejemplo Counter (qore-counter).
  2. Revisa el **Instantiate message (JSON)**. Viene rellenado a partir de los campos de tu token y es editable; un código aprobado que el Dashboard no reconoce aparece con un mensaje vacío.
  3. Define el **Label \***, y luego selecciona **Instantiate on Testnet**. Se firma con tu wallet de testnet, y el resultado muestra la dirección del contrato y la transacción.
  
  Los contratos personalizados van al EVM de QoreChain (Solidity). Cuando la carga de código se decide por gobernanza, el estudio también ofrece **Propose this code**, que envía tu archivo `.wasm` compilado como propuesta de gobernanza con un depósito.
- **SVM:** en el paso **Deploy**, un programa de Solana se compila en la nube (alrededor de 1 a 2 minutos) y se despliega en el carril SVM de testnet.
- Un contrato escrito para otra cadena EVM (Polygon, BSC, Arbitrum, etc.) se despliega en el EVM de QoreChain, no en la red propia de esa cadena; los contratos para otras cadenas no EVM solo se pueden generar, auditar y descargar.

**Ejemplo mínimo (testnet):** selecciona **Token**, **Generate Smart Contract**, Confirm, **Audit this contract** o salta a **Deploy**, elige "CW20 token (cw20-base)", Label `my-token`, **Instantiate on Testnet**.

### Compartir y reutilizar

Los contratos son **privados por defecto**. Como propietario, pon un contrato en **Public** para que otros usuarios con sesión iniciada puedan abrirlo y hacer fork, y de nuevo en **Private** para retirarlo. **Fork** copia un contrato público en tu cuenta para continuar desde ahí.

## Cómo acceder {#how-to-access}

- **URL:** [dashboard.qorechain.io/smart-contract-creator](https://dashboard.qorechain.io/smart-contract-creator) (también **Create Smart Contract** en la página de inicio). La dirección `/audit` ahora abre el paso Audit: `/smart-contract-creator?step=audit`.
- **Cuenta:** la página de inicio y una generación gratuita funcionan sin cuenta. Todo lo demás (más generaciones, contratos guardados, las páginas de contrato y de edición, el despliegue) requiere iniciar sesión; consulta [Iniciar sesión](/dashboard/overview#sign-in).
- **Red:** la generación funciona en ambas. Los despliegues en testnet usan tu billetera de prueba del Dashboard; los despliegues EVM en mainnet usan tu propia billetera.
- **Costes:** la primera generación de cada día UTC es gratuita. Después, las generaciones en testnet se pagan con QOR de prueba; las de mainnet esperan al siguiente día UTC. Los despliegues pagan gas de red.

## Dónde está publicado {#where-published}

| Superficie | Dirección | Redes |
| --- | --- | --- |
| Contract Studio y contratos guardados | `dashboard.qorechain.io/smart-contract-creator` | Generación en ambas redes |
| Despliegue EVM | Paso Deploy y página de edición | Un clic en testnet; desde tu propia billetera en mainnet |
| Despliegue de QoreChain Native | Paso Deploy y página de edición | Testnet, códigos aprobados; mainnet tras una votación de gobernanza |
| Despliegue SVM | Paso Deploy y página de edición | Testnet; mainnet tras una votación de gobernanza |

## Límites y problemas conocidos {#limits}

- **No se ofrece:** despliegues de QoreChain Native y de SVM en mainnet hasta que la gobernanza los abra, despliegues en redes públicas de otras cadenas, despliegues desde la app de QoreX para teléfono, y Premium en mainnet.
- **Los despliegues de Native en testnet** solo instancian códigos aprobados por gobernanza; tu código fuente generado no se sube.
- **Los resultados de prueba gratuita** no tienen Deploy ni Edit.
- **Revisa todo** antes de desplegar; el código generado puede contener errores.

## Relacionado

- [Contract Studio: Auditoría](/dashboard/contract-auditor) - ejecuta un análisis de seguridad sobre un contrato.
- [Desarrollo EVM](/developer-guide/evm-development) - despliegue de contratos en los entornos de ejecución de QoreChain.
- [Desarrollo CosmWasm](/developer-guide/cosmwasm-development) - el entorno de ejecución QoreChain Native.
