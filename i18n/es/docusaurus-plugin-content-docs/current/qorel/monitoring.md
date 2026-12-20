---
slug: /qorel/monitoring
title: Monitorización de QORel
sidebar_label: Monitorización
sidebar_position: 7
---

# Monitorización

Un relayer que se detiene sin avisar deja paquetes pendientes, así que conviene vigilarlo. Esta página enumera lo que QORel expone (telemetría de Prometheus, un endpoint REST opcional, registros y comandos) y sobre qué configurar alertas. Está dirigida a operadores que ejecutan un relayer para un canal que les importa.

## Innovaciones {#innovations}

- **Una comprobación del estado de la clave poscuántica que puedes automatizar.** `qorel keys pqc-status` imprime un objeto JSON cuyo campo `ready_to_relay` es `true` solo cuando la clave está registrada en la cadena y coincide con la clave local. Una alerta sobre ese campo detecta una clave ausente o modificada antes de que se rechace al relayer.
- **Fallos que no detienen el relé en silencio.** Los workers de paquetes siguen en marcha y reintentan en cada intervalo de despeje tras un intento fallido de relé o de despeje, de modo que un límite de peticiones breve aparece como avisos en el registro y no como un canal bloqueado.
- **Una comprobación previa al envío con motivo.** Cuando la comprobación previa rechaza una transacción (clave no registrada, clave que no coincide, versión de los bytes de firma desconocida), no se envía nada y el motivo se registra y lo muestra `qorel health-check`.

## Cómo se usa {#how-to-use}

### Telemetría {#telemetry}

Actívala en la configuración:

```toml
[telemetry]
enabled = true
host = '127.0.0.1'
port = 3001
```

Las métricas se sirven en formato Prometheus en `http://127.0.0.1:3001/metrics`. Son las métricas de Hermes; Prometheus muestra los contadores con el sufijo `_total`. Las que merece la pena graficar:

| Métrica | Por qué |
|---|---|
| `workers` | Número de workers en ejecución por tipo; una caída significa que un worker se ha detenido. |
| `backlog_size`, `backlog_oldest_sequence` | Paquetes en espera en un canal y la secuencia más antigua que sigue esperando. |
| `wallet_balance` | El saldo del relayer en cada cadena. |
| `receive_packets_confirmed`, `acknowledgment_packets_confirmed`, `timeout_packets_confirmed` | Paquetes retransmitidos. Una línea plana mientras crece el backlog indica un bloqueo. |
| `client_updates_submitted`, `client_misbehaviours_submitted` | Mantenimiento del cliente ligero e informes de comportamiento indebido. |
| `broadcast_errors`, `simulate_errors` | Transacciones rechazadas o que fallaron al simular. |
| `ws_reconnect` | Reconexiones de WebSocket; muchas seguidas apuntan a un endpoint inestable. |
| `tx_latency_submitted`, `tx_latency_confirmed` | Cuánto tardan las transacciones. |

Hermes documenta el conjunto completo en su [guía de telemetría](https://hermes.informal.systems/documentation/telemetry/operators.html). El listener está en `127.0.0.1` en la configuración de ejemplo; coloca tu recolector de Prometheus en el mismo host o cambia `host` deliberadamente.

### Sobre qué configurar alertas {#alerts}

| Qué | Dónde |
|---|---|
| Proceso activo | El endpoint de telemetría responde |
| Paquetes y confirmaciones pendientes en tus canales | `qorel query packet pending --chain <id> --port transfer --channel <channel>` |
| Saldo del relayer en cada cadena | `qorel keys balance --chain <id>`, o `wallet_balance` |
| Clave poscuántica lista | `qorel keys pqc-status` informa `ready_to_relay: true` |
| Tiempo restante antes de que expire un cliente | Periodo de confianza menos la antigüedad del último estado de consenso del cliente, en ambos lados de cada canal; véase [Tiempo restante antes de que expire un cliente](#client-expiry) |
| Errores | `broadcast_errors` y `simulate_errors` en aumento |

Una pequeña comprobación del estado de la clave, adecuada para cron o un agente de monitorización:

```bash
qorel --json keys pqc-status --chain qorechain-diana | jq -e '.result.ready_to_relay == true'
```

Termina con un código distinto de cero cuando la clave no está lista.

### Tiempo restante antes de que expire un cliente {#client-expiry}

QORel actualiza un cliente a un tercio de su periodo de confianza. Si la actualización se detiene, el cliente expira cuando pasa el periodo de confianza, y el canal se detiene con él. Vigilar la antigüedad de la última actualización no basta, porque el periodo de confianza difiere según el cliente. Vigila el tiempo restante:

```text
time left = trusting period - (now - timestamp of the client's latest consensus state)
```

Alertas recomendadas:

1. **Queda menos de la mitad del periodo de confianza.** La actualización se ha detenido.
2. **Quedan menos de 6 horas.** Actualiza a mano ahora: `qorel update client --host-chain <chain> --client <client>`.
3. **Un cliente que no se puede leer.** Trata una lectura fallida como una alerta, para que un fallo silencioso de la sonda no oculte un cliente a punto de expirar.

Cuenta ambos lados de cada canal: el cliente en QoreChain y el cliente en la cadena socia. Cada lado se lee del endpoint REST de esa cadena.

Una comprobación que funciona contra REST público. Lee el estado del cliente (`trusting_period` y `latest_height`) de `/ibc/core/client/v1/client_states/{client}`, luego la marca de tiempo del estado de consenso en esa altura, y termina con un código distinto de cero cuando se aplica una alerta o falla una lectura:

```bash
#!/usr/bin/env bash
# usage: client-left.sh <rest-url> <client-id>
set -euo pipefail
API="$1"; CLIENT="$2"
cs=$(curl -sf "$API/ibc/core/client/v1/client_states/$CLIENT") || { echo "UNREADABLE client state"; exit 2; }
trusting=$(echo "$cs" | jq -r '.client_state.trusting_period' | tr -d s)
rev=$(echo "$cs" | jq -r '.client_state.latest_height.revision_number')
h=$(echo "$cs" | jq -r '.client_state.latest_height.revision_height')
ts=$(curl -sf "$API/ibc/core/client/v1/consensus_states/$CLIENT/revision/$rev/height/$h" | jq -r '.consensus_state.timestamp') || { echo "UNREADABLE consensus state"; exit 2; }
last=$(python3 -c "import sys,datetime;print(int(datetime.datetime.fromisoformat(sys.argv[1].split('.')[0].rstrip('Z')).replace(tzinfo=datetime.timezone.utc).timestamp()))" "$ts")
now=$(date -u +%s)
left=$(( trusting - (now - last) ))
echo "client=$CLIENT trusting_period=${trusting}s last_update=$ts left=${left}s ($((left/3600))h)"
if   [ "$left" -lt 21600 ];           then echo "ALERT: less than 6 hours left"; exit 1
elif [ "$left" -lt $((trusting/2)) ]; then echo "WARN: less than half the trusting period left"; exit 1
else echo OK; fi
```

Para encontrar el cliente de un canal, léelo desde el canal (aquí `channel-0`, el canal de prueba de Cosmos Hub) y luego ejecuta el script con el id de cliente que devuelve:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels/channel-0/ports/transfer/client_state | jq -r '.identified_client_state.client_id'
./client-left.sh https://api-testnet.qore.host 07-tendermint-0
```

Salida en la testnet de QoreChain, leída el 20 de diciembre de 2026 a las 22:40 UTC:

```text
07-tendermint-0
client=07-tendermint-0 trusting_period=1209600s last_update=2026-12-20T22:38:26.913417381Z left=1209455s (335h)
OK
```

El periodo de confianza de este cliente es de 14 días (1,209,600 s), y se había actualizado dos minutos antes. Ejecuta el mismo script con el endpoint REST de la cadena socia y el id de cliente del lado de la socia para cubrir la otra mitad. Solo se ejecutó el lado de QoreChain para esta página.

### Registros {#logs}

`log_level = 'info'` en `[global]` es el valor por defecto. Con el paquete de systemd, los registros van al journal:

```bash
journalctl -u qorel -f
```

Aparece una línea de registro que empieza por `post-quantum sign bytes` cuando QORel lee de la cadena la versión de los bytes de firma y esta cambia. Los avisos sobre respuestas `429` de un endpoint significan que el endpoint aplica un límite de peticiones; QORel reintenta.

### Endpoint REST {#rest}

El servidor REST opcional (`[rest]` en la configuración, puerto 3000 en el ejemplo, desactivado por defecto) expone el estado del relayer para inspeccionarlo. Déjalo enlazado a `127.0.0.1`.

### Comprobaciones manuales {#by-hand}

```bash
qorel health-check
qorel keys pqc-status --chain qorechain-diana
qorel query packet pending --chain qorechain-diana --port transfer --channel channel-0
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
```

## Cómo acceder {#how-to-access}

- La telemetría y REST son locales al host del relayer; ambos quedan fuera de la red pública salvo que los expongas.
- Los comandos `qorel` leen el mismo archivo de configuración que el relayer.
- El endpoint REST público de la testnet de QoreChain (`https://api-testnet.qore.host`) muestra el estado de canales y de las trazas de tokens; consulta [Conectarse a la testnet](/getting-started/connecting-to-testnet).

## Dónde se publica {#where-published}

La monitorización forma parte del binario `qorel`; no hay nada aparte que instalar. Código fuente y guía de telemetría de Hermes: [qorechain/QORel](https://github.com/qorechain/QORel), [hermes.informal.systems](https://hermes.informal.systems).

## Límites y problemas conocidos {#limits}

- **Sin panel alojado.** QORel no incluye paneles ni reglas de alerta; constrúyelos a partir de las métricas anteriores.
- **Los nombres de las métricas son los de Hermes.** QORel no añade métricas poscuánticas en 0.1.0; usa `keys pqc-status` para ese estado.
- **Los límites de peticiones son normales en endpoints públicos.** Configura alertas sobre un backlog sostenido, no sobre avisos `429` aislados.
- **Solo testnet.** Nada de esto se ha ejecutado contra un canal de mainnet.
