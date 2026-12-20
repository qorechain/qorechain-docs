---
slug: /user-guide/bridging-assets
title: Transferencia de activos mediante puente
sidebar_label: Transferencia de activos mediante puente
sidebar_position: 5
---

# Transferencia de activos mediante puente

Esta guía describe cómo está diseñado el movimiento de activos entre QoreChain y otras redes blockchain. La capa de interoperabilidad de QoreChain se construye en torno a **37 configuraciones de cadena** (36 cadenas externas más Injective, a la que se llega por IBC) y hasta **8 contrapartes IBC** para cadenas del ecosistema Cosmos.

:::caution No está activo en ninguna de las dos redes
El módulo del puente está desplegado en mainnet y testnet, pero **ninguna ruta del puente está activa**: las 37 configuraciones de cadena están en estado `pending` sin contrato de puente establecido, y nunca se ha creado ninguna operación del puente. La mainnet no tiene validadores del puente ni ningún canal IBC. La testnet tiene tres validadores del puente registrados para pruebas y diez canales ICS-20 abiertos hacia redes de prueba públicas (consulta [IBC](#ibc-test-channel)). Todo lo que sigue describe el diseño previsto. No envíes activos esperando que se transfieran por el puente. Consulta [Arquitectura del puente](/architecture/bridge-architecture) para ver la tabla de estado actual.
:::

:::note
Los comandos a continuación usan la testnet **`qorechain-diana`** (EVM chain ID **9800**, versión de cadena **v3.3.0** desde el 8 de diciembre de 2026, después de v3.2.10 desde el 24 de noviembre). La mainnet (**`qorechain-vladi`**, EVM chain ID **9801**) ejecuta la versión de cadena **v3.2.10** (desde el 9 de diciembre de 2026, altura 4,653,500, propuesta de gobernanza 21; v3.2.9 desde el 26 de noviembre, v3.2.8 desde el 18 de noviembre). Sustituye el chain ID y los endpoints de mainnet de la página **Conexión a Mainnet** una vez que se active una ruta. Estado comprobado el 11 de diciembre de 2026: las 37 configuraciones de cadena están en `pending` en ambas redes.
:::

---

## Estado con v3.3.0 {#status-v330}

El puente QCB está integrado en v3.3.0 y se abre en la mainnet paso a paso mediante la gobernanza. Usa los clientes ligeros propios de QoreChain para Ethereum, Base, BNB Chain y Solana, y requiere un comité de atestación poscuántico. En la mainnet está cerrado en la actualización; los depósitos entrantes se abren primero, y las transferencias salientes y wQOR siguen desactivados hasta después de una auditoría externa. En la testnet, comprobado el 20 de diciembre de 2026, el software está en vivo, hay tres validadores de puente registrados para pruebas, y las cuatro rutas siguen en `pending` con los depósitos cerrados. Lee [QCB: el puente de QoreChain con clientes ligeros propios](/developer-guide/qcb-bridge) para ver cómo funciona. Algunos recuentos y pasos más abajo en esta página provienen del diseño anterior y están siendo sustituidos por esa página.

---

## Resumen de conexiones

QoreChain está diseñada para ofrecer dos protocolos de puente:

| Protocolo                                 | Conexiones         | Caso de uso                                                              |
| ---------------------------------------- | ------------------ | ------------------------------------------------------------------------ |
| **IBC** (Inter-Blockchain Communication) | hasta 8 canales (ninguno en la mainnet) | Interoperabilidad nativa con cadenas habilitadas para IBC                |
| **QCB** (QoreChain Bridge)               | 37 configuraciones (todas pending) | Transferencias entre cadenas con redes no IBC mediante atestaciones aseguradas con PQC |

Una enumeración completa de cada configuración de cadena se encuentra en la página **Arquitectura del puente**. Esta guía se centra en cómo está diseñada una transferencia por el puente.

---

## IBC

IBC forma parte del diseño (Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). La mainnet no tiene ningún canal ni cliente IBC, así que allí no hay nada que transferir. La testnet tiene diez canales ICS-20 abiertos hacia redes de prueba públicas: Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora e ixo (comprobado el 11 de diciembre de 2026).

### Novedades de IBC en v3.2.6 {#ibc-testnet-v326}

Tres funciones de IBC llegaron con v3.2.6: a la testnet el 27 de octubre de 2026 y a la mainnet el 4 de noviembre de 2026, donde la propuesta de gobernanza 15 las habilitó como funcionalidades de protocolo (la lista de la mainnet en `/qorechain/pqc/v1/protocol_features` muestra `ibc-rate-limit`, `ibc-packet-forward` e `ibc-wasm-light-client` como habilitadas, y `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` respondió `200` con una lista vacía cuando se comprobó el 4 de noviembre de 2026). Habilitado no significa en uso: la mainnet sigue sin tener ningún cliente ni canal IBC, y los ajustes siguientes se fijan más adelante mediante votaciones de gobernanza independientes.

* **Límite de tasa IBC.** La gobernanza puede fijar una cuota por canal para las transferencias IBC (un porcentaje entero del suministro por ventana de horas). **No es automático**: un conjunto vacío significa sin límite. La mainnet no tiene límites; la testnet limita QOR al 1% del suministro cada 24 horas en cada uno de sus canales. Un paquete reenviado se cobra en ambos canales y un reembolso devuelve la cuota. Es independiente de los interruptores automáticos del puente descritos en [Modelo de seguridad](#security-model).
* **Reenvío de paquetes.** Una transferencia que llega por IBC v1 puede llevar un memo con la forma `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` para enviarse a otra cadena, con reembolso al remitente si falla un salto. No hay reintentos y un salto expira por defecto a los 10 minutos. Un token que se convierte en un ERC-20 al llegar no puede reenviarse.
* **Clientes ligeros 08-wasm.** Almacenar, migrar y eliminar un binario de cliente ligero wasm son operaciones solo para la autoridad, y los tipos de cliente permitidos contienen únicamente el cliente estándar hasta que la gobernanza añada `08-wasm`.

Lee los límites con `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` (el 11 de diciembre de 2026 `{"rate_limits":[]}` en la mainnet, y un límite de `uqor` por canal en la testnet).

**Qué red tiene qué (comprobado el 11 de diciembre de 2026).**

| | Mainnet `qorechain-vladi` (ahora v3.2.10) | Testnet `qorechain-diana` (ahora v3.3.0) |
|---|---|---|
| Transferencia ICS-20 (IBC v1) | Integrada, pero no hay ningún canal abierto | Integrada, diez canales abiertos |
| Límite de tasa IBC | Habilitado, sin límites fijados (la consulta responde `200`, lista vacía) | Un límite de QOR del 1% cada 24 horas en cada canal |
| Reenvío de paquetes | Habilitado como funcionalidad de protocolo; no hay ningún canal por el que reenviar | Disponible (solo IBC v1) |
| Clientes ligeros 08-wasm | Habilitados como funcionalidad de protocolo; la lista de checksums está vacía, no hay ningún cliente wasm hasta que la gobernanza permita `08-wasm` | Conjunto de mensajes presente, no se puede crear ningún cliente wasm hasta que la gobernanza permita `08-wasm` |

### Los canales de prueba en la testnet {#ibc-test-channel}

La testnet tiene diez canales de transferencia abiertos, de `channel-0` a `channel-9` (puerto `transfer`, versión `ics20-1`). Los ejemplos siguientes usan `channel-0`, cuya contraparte es la testnet del Cosmos Hub (ID de cadena `provider`, canal `channel-600`). Lee los canales y denoms actuales con:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

Para enviar por el canal de prueba, construye la transferencia y luego añade la firma híbrida como en cualquier otra transacción del carril nativo:

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Estos son canales entre redes de prueba; los tokens no tienen valor. La entrega de un paquete requiere un relayer en ejecución para el canal. Puedes ejecutar el tuyo con [QORel](/qorel/overview); este manual no promete un servicio de relayer operado por QoreChain, así que una transferencia puede quedar pendiente. No uses los comandos anteriores en mainnet: la mainnet no tiene ningún canal abierto y la transacción fallaría.

---

## Endpoints del puente QCB

El QoreChain Bridge está diseñado para conectarse a cadenas externas que abarcan múltiples tipos de ecosistema. Una selección representativa de las conexiones planificadas (todas están hoy en `pending`):

| Cadena    | Tipo de cadena |
| --------- | ---------- |
| Ethereum  | EVM        |
| BSC       | EVM        |
| Solana    | Solana     |
| Avalanche | EVM        |
| Polygon   | EVM        |
| Arbitrum  | EVM        |
| TON       | TON        |
| Sui       | Sui Move   |
| Optimism  | EVM        |
| Base      | EVM        |
| Aptos     | Aptos      |
| Bitcoin   | Bitcoin    |
| NEAR      | NEAR       |
| Cardano   | Cardano    |
| Polkadot  | Polkadot   |
| Tezos     | Tezos      |
| Tron      | Tron       |

No se publica ninguna lista de activos: las configuraciones de cadena todavía no incluyen un registro de activos. Consulta la página **Arquitectura del puente** para ver la lista completa de configuraciones de cadena.

---

## Flujo de depósito (de cadena externa a QoreChain)

La secuencia diseñada para un depósito desde una cadena externa hacia QoreChain:

1. **Bloqueo** — Bloquea los tokens en la cadena externa enviándolos al contrato o dirección del puente QCB.
2. **Atestación** — Los validadores del puente observan la transacción de bloqueo y producen atestaciones firmadas con PQC.
3. **Umbral** — Una vez recopiladas **7 de 10** atestaciones de validadores, el puente finaliza el depósito.
4. **Acuñación** — Los tokens envueltos equivalentes se acuñan en QoreChain y se acreditan a tu dirección `qor1...`.

No existe ningún comando ejecutado por el usuario para "iniciar un depósito": bloqueas en la cadena externa, y las atestaciones de los validadores del puente acreditan tu cuenta. (El comando `qorechaind tx bridge deposit` de la cadena acredita un depósito ya atestado y necesita firmas de validadores del puente; no es la forma en que un usuario inicia un depósito.)

---

## Flujo de retiro (de QoreChain a cadena externa)

La secuencia diseñada para un retiro desde QoreChain a una cadena externa:

1. **Quema** — Quema los tokens envueltos en QoreChain.
2. **Atestación** — Los validadores del puente observan la quema y producen atestaciones firmadas con PQC.
3. **Umbral** — Una vez recopiladas **7 de 10** atestaciones, el retiro se finaliza.
4. **Desbloqueo** — Los tokens originales se liberan en la cadena externa hacia la dirección de destino especificada.

**Comando CLI** (bloqueado hoy: ninguna cadena está activa, por lo que la transacción sería rechazada):

```bash
# 1. Build the unsigned transaction
qorechaind tx bridge withdraw [destination-chain] [destination-address] [asset] [amount] \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 300000 --fees 30000uqor \
  --generate-only > withdraw.json

# 2. Attach the post-quantum co-signature and broadcast
qorechaind tx pqc cosign withdraw.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Toda transacción del carril nativo necesita la cofirma poscuántica híbrida y una comisión de al menos 0.1 uqor por unidad de gas; consulta [Primera transacción](/getting-started/first-transaction).

---

## Modelo de seguridad {#security-model}

El QoreChain Bridge está diseñado para estar protegido por múltiples capas de defensa:

| Mecanismo                    | Descripción                                                                                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Multifirma PQC 7-de-10**   | Cada operación del puente requiere atestaciones de al menos 7 de 10 validadores del puente, cada uno usando firmas criptográficas poscuánticas.       |
| **Período de impugnación de 24 horas** | Las transferencias que superan el umbral de transferencia grande (100,000 QOR) entran en una ventana de impugnación de 24 horas durante la cual los validadores u observadores pueden señalar transacciones fraudulentas. |
| **Interruptores automáticos** | Diseñados para el puente QCB: limitadores automatizados detienen las operaciones del puente si se detectan volúmenes anómalos o patrones sospechosos, y las operaciones se reanudan tras una revisión manual. Se aplican al puente QCB, no a IBC; el límite de tasa IBC existe en ambas redes y lo fija la gobernanza. La mainnet no tiene límites ni canales; la testnet limita QOR al 1% del suministro cada 24 horas en cada canal. |

---

## Consulta del estado del puente

Lee el estado del puente:

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
qorechaind query bridge validators
qorechaind query bridge operations
qorechaind query bridge operation [id]
```

Los mismos datos están disponibles por REST bajo `/qorechain/bridge/v1/` (consulta [Arquitectura del puente](/architecture/bridge-architecture#rest-api-endpoints)).

---

## Consejos

* Verifica siempre que el formato de la dirección de destino coincida con la cadena de destino (por ejemplo, `0x...` para cadenas EVM, base58 para Solana).
* Las transferencias grandes (superiores a 100,000 QOR) están diseñadas para activar automáticamente el período de impugnación de 24 horas.
* Las comisiones del puente se queman a través del canal de quema `bridge_fee` (consulta [Operaciones con tokens](/user-guide/token-operations)).
