---
slug: /user-guide/bridging-assets
title: Puente de activos
sidebar_label: Puente de activos
sidebar_position: 5
---

# Puente de activos

Los activos pueden moverse entre QoreChain y otras redes de dos maneras: por **IBC**, para las cadenas del ecosistema Cosmos, y por **QCB**, el QoreChain Bridge, para Ethereum, Base, BNB Chain y Solana. Esta página explica en qué punto está cada uno hoy y cómo funciona IBC en la testnet. Cómo funciona QCB está en su propia página: [QCB: QoreChain Bridge con clientes ligeros propios](/developer-guide/qcb-bridge).

:::caution No abierto en la mainnet
La mainnet `qorechain-vladi` **no tiene ningún canal IBC abierto ni ninguna ruta QCB abierta**. Ambos están integrados en v3.3.0 y se abren en la mainnet paso a paso mediante gobernanza. En la testnet `qorechain-diana` hay diez canales ICS-20 abiertos hacia redes de prueba públicas y cuatro rutas QCB que siguen en `pending` con los depósitos cerrados (comprobado el 20 de diciembre de 2026). Nada de esta página mueve valor real.
:::

:::note
Los comandos siguientes usan la testnet **`qorechain-diana`** (ID de cadena EVM **9800**). La mainnet es **`qorechain-vladi`** (ID de cadena EVM **9801**); ambas ejecutan v3.3.0. Consulta [Redes](/appendix/networks) para ver los endpoints.
:::

---

## Resumen de conexiones {#connection-overview}

| Protocolo | Para | Estado |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Cadenas del ecosistema Cosmos | Diez canales de prueba en la testnet; ninguno en la mainnet |
| **QCB** (QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | Integrado en v3.3.0; rutas en `pending` en la testnet, cerradas en la mainnet |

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

| | Mainnet `qorechain-vladi` (v3.3.0) | Testnet `qorechain-diana` (v3.3.0) |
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

---

## QCB: dónde leer sobre él {#qcb}

QCB verifica la otra cadena con los clientes ligeros propios de QoreChain y exige un comité de atestación poscuántica para cada depósito. Los depósitos entrantes se abren primero; las transferencias salientes y el QOR envuelto siguen desactivados hasta después de una auditoría externa. La descripción completa, el flujo de usuario una vez que se abre una ruta y las funciones de seguridad están en [QCB: QoreChain Bridge con clientes ligeros propios](/developer-guide/qcb-bridge). Contexto de arquitectura: [Arquitectura del puente](/architecture/bridge-architecture).

## Seguridad {#security-model}

Los límites de seguridad, los retrasos y el interruptor automático del puente se describen en la [página de QCB](/developer-guide/qcb-bridge). IBC tiene su propio límite de tasa, independiente, fijado por la gobernanza (consulta [más arriba](#ibc-testnet-v326)).

## Consultar el estado del puente {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

Los mismos datos están disponibles por REST bajo `/qorechain/bridge/v1/` (consulta [Arquitectura del puente](/architecture/bridge-architecture#rest-api-endpoints)). Lee siempre el estado en vivo antes de fiarte de una ruta: una ruta solo es utilizable cuando su estado no es `pending`.
