---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: guía paso a paso y referencia de la CLI"
sidebar_label: CLI de Quantum Vault
---

# Quantum Vault: guía paso a paso y referencia de la CLI {#top}

Un Quantum Vault guarda monedas detrás de una espera. Cada retiro es una solicitud que aguarda el retardo que elegiste, y durante ese tiempo tú (o una torre de vigilancia) puedes verla y detenerla. Una segunda clave, guardada sin conexión, puede barrer la bóveda hacia una dirección fija de inmediato. Esta página es la guía de línea de comandos: cada comando, en el orden de la vida de una bóveda, y después las consultas, las rutas REST, los mensajes, los eventos, los códigos de error, el formato del digest, un script de torre de vigilancia y una tabla de solución de problemas.

Para saber qué es una bóveda, de qué protege y de qué no, lee primero la página del concepto: [Quantum Vault](/user-guide/quantum-vault).

:::note Dónde está activo
- **Testnet `qorechain-diana`:** activo ahora. La creación de bóvedas está abierta (la abrió una votación de gobernanza en la testnet). Los retardos son en tiempo real, de al menos 1 hora.
- **Mainnet `qorechain-vladi`:** incluido en v3.3.0, que se abrirá en mainnet paso a paso mediante gobernanza. En la actualización, la creación de bóvedas permanece cerrada hasta que una votación de gobernanza aparte la active.
:::

:::caution Límites, dichos con claridad
- Las monedas no están protegidas una vez que salen de QoreChain. Un retiro a una dirección que no controlas, o hacia otra cadena, es definitivo una vez ejecutado.
- Si pierdes la clave del propietario y la clave de recuperación, pierdes el acceso a la bóveda.
- La bóveda solo ha tenido revisiones internas. Todavía no hay auditoría externa.
- No es un seguro ni un servicio de custodia: las claves las tienes tú.
:::

## Cómo se probó esta página {#how-tested}

- **Testnet `qorechain-diana`, 20 de diciembre de 2026:** se ejecutó un ciclo de vida completo de una bóveda con retardos reales (1 hora para `delay_seconds` y `allowlist_delay_seconds`). Los hashes de transacción y las alturas están en [la ejecución en testnet](#testnet-run). Los comandos se comportan igual en mainnet cuando la creación esté abierta allí.
- **Devnet local** (build v3.3.0, retardo mínimo de 60 segundos, chain id `qorechain-vault330dev`): los mismos comandos, más el inicio y la cancelación de una rotación de propietario, ejecutados rápido. Las salidas marcadas "devnet" más abajo provienen de ella.
- No se ejercitó: la ruta de la clave de segundo factor, los comandos del guardián y una rotación de propietario completada (la espera es de 7 días o más en las redes activas). Se describen a partir de la ayuda de los comandos y de las definiciones de los mensajes.

## Antes de empezar {#before}

1. Usa el binario `qorechaind` de la versión publicada (incluye el firmante poscuántico). Una compilación desde el código fuente público no puede producir la firma híbrida. Consulta [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. Registra tu clave poscuántica una sola vez: [Key Registration](/developer-guide/key-registration). Sin ello, no se acepta ningún mensaje de la bóveda.
3. Fondea la cuenta con QOR. Crear una bóveda y cada solicitud de retiro cobran una comisión fijada por la gobernanza, pagada en QOR. Lee los valores actuales con `query qvault params` (campo `tiers`) antes de empezar; esta página no los repite.

### Firma: toda transacción de la bóveda es híbrida {#signing}

Construye la transacción con `--generate-only` y fírmala con `tx pqc cosign`. Este es el patrón que se usa en todos los comandos siguientes:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

El gas observado para un mensaje de la bóveda fue de aproximadamente 150,000 a 225,000, así que `--gas 600000` deja margen. El mínimo de comisión es 0.1 uqor por unidad de gas.

Con `-b sync`, `code 0` solo significa que la transacción se ha recibido. `qorechaind query tx <hash> --node $NODE` muestra el resultado.

En el resto de esta página, `SIGN` significa esos dos pasos. Los comandos que no necesitan la firma de tu cuenta (los comandos `query`, `slhdsa-keygen`, `slhdsa-sign`) se ejecutan directamente.

:::note SDK
El SDK de TypeScript (`@qorechain/sdk` 0.16.1) todavía no tiene mensajes de Quantum Vault, y `@qorechain/pqc` 0.2.5 no tiene una función auxiliar para el digest de la bóveda. Usa la CLI o REST como se muestra aquí.
:::

Las consultas usan `--node` (no `--chain-id`):

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. Crear la clave de recuperación (sin conexión) {#recovery-key}

La clave de recuperación es una clave SLH-DSA-SHA2-128s (FIPS 205). Créala en una máquina de confianza, idealmente sin conexión, y haz una copia de seguridad antes de crear la bóveda.

:::caution
Un archivo de clave de recuperación en el mismo ordenador que la cartera le da a un ladrón ambas claves. Para un uso real, la clave de recuperación debe estar sin conexión.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

El comando escribe el par de claves en `recovery.key` (modo 0600, 255 bytes en esta build) e imprime solo la clave pública: 32 bytes, 64 caracteres hexadecimales. El archivo contiene el secreto. Nunca lo subas ni lo pegues en ningún sitio. Si quieres una clave de segundo factor, crea un segundo archivo distinto de la misma manera.

## 2. El archivo de política y create-vault {#create}

Una bóveda se crea a partir de una política en JSON de protobuf. Las claves van en base64. Los enteros de 64 bits son cadenas.

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

Convierte la clave pública de recuperación de hexadecimal a base64 con:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### Campos de la política {#policy-fields}

| Campo | Tipo | Significado |
| --- | --- | --- |
| `allowed_denoms` | lista de cadenas | Lo que la bóveda acepta y libera. Vacío: cualquier denom que el módulo acepte. |
| `delay_seconds` | cadena int64 | Cuánto espera un retiro ordinario. |
| `allowlist` | lista de direcciones | Libreta de direcciones. Los retiros a estas direcciones esperan `allowlist_delay_seconds` en su lugar. |
| `allowlist_delay_seconds` | cadena int64 | Obligatorio incluso cuando `allowlist` está vacía. Debe estar entre el retardo mínimo del módulo y `delay_seconds`. |
| `daily_limits` | lista de monedas | Tope de lo que sale por denom en una ventana de 24 horas, contado cuando se ejecuta un retiro. Un denom que no figura no tiene límite. |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` o `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | lista de monedas | Para el modo por encima del umbral: un retiro de más del umbral de un denom, o de cualquier cantidad de un denom que no figura, necesita el segundo factor. |
| `second_factor_pubkey` | bytes en base64 | Clave pública SLH-DSA-SHA2-128s (32 bytes), distinta de la clave de recuperación. Obligatoria salvo que el modo sea off. |
| `recovery_pubkey` | bytes en base64 | Clave pública SLH-DSA-SHA2-128s (32 bytes), guardada sin conexión. |
| `recovery_address` | dirección | El único destino al que puede enviar un barrido de recuperación. |
| `owner_rotation_delay_seconds` | cadena int64 | Cuánto espera una rotación de propietario. Debe ser al menos `delay_seconds` más 86,400, y al menos el mínimo del módulo. |
| `depositors` | lista de direcciones | Quién puede depositar además del propietario. Vacío: solo el propietario. Añadir uno es un aflojamiento. |

Reglas comprobadas al crear (los tres fallos siguientes se produjeron en la devnet):

- `allowlist_delay_seconds` fuera de rango, o ausente: `invalid vault policy: allowlist delay must be 60..delay seconds` (60 es el mínimo de la devnet; en la testnet el texto muestra 3600).
- Un modo de segundo factor sin clave de segundo factor: `invalid vault policy: a second factor mode needs a second factor key`.
- Un retardo de rotación por debajo del retardo de retiro más un día: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

En esta build, estos fallos de política devuelven el código 1 con ese texto (no el código registrado 7).

La cartera en `recovery_address` necesita su propia clave poscuántica para mover cualquier cosa que reciba. Crea esa clave a partir de su frase de recuperación con `tx pqc recover-key` (la frase se lee desde stdin), no con `tx pqc gen-key`. `gen-key` genera una clave aleatoria que solo existe en su archivo, así que la cartera no podría restaurarse a partir de su frase y las monedas barridas quedarían bloqueadas.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

Elimina `mnemonic.txt` después. Luego registra la clave si la cuenta todavía no tiene ninguna (consulta [Registro de claves](/developer-guide/key-registration)).

### Crear {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

Resultado: código 0 y un evento `qvault_created`. Lee el id de vuelta:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

Una bóveda nueva tiene `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0` y `balance` vacío. Límite por propietario: 20 bóvedas.

## 3. Depositar {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

Solo el propietario o un depositante de la lista puede depositar. A un tercero se le rechaza con el código 33 (ejecución en devnet: `only the owner or a depositor listed in the policy may deposit`). La cadena rechaza una transferencia bancaria simple a la dirección del módulo de la bóveda; solo `deposit` pone monedas en una bóveda.

## 4. Solicitar un retiro {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

Si la política pide el segundo factor, añade `--second-factor-sig sf.sig` (consulta los [digests](#digest)).

La solicitud no mueve monedas. Crea un elemento pendiente. Léelo:

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

**Los ids pendientes son globales para todas las bóvedas**, no se numeran por bóveda: el primer elemento de una bóveda nueva en la testnet tuvo el id 28. Toma siempre el id de `query qvault pending`. `executable_at` es una hora Unix en segundos. `executable_height` es una altura de bloque. **Ambos deben haberse cumplido** antes de que el elemento se ejecute. La regla de la altura es el retardo dividido por un piso de tiempo por bloque (5 segundos por defecto, `seconds_per_block_floor` en los parámetros), de modo que una cadena que corra rápido no puede acortar la espera.

## 5. Ejecutar (cualquiera puede) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

Antes de que el elemento haya madurado, se rechaza con el código 12 (ejecución en devnet):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

Cuando han pasado tanto `executable_at` como `executable_height`, cualquier cuenta puede ejecutar. Las monedas van al destino. Un `query qvault vault 1` posterior muestra el saldo reducido. Deben coincidir el id y el id de la bóveda: un par erróneo da el código 11. Que cualquiera pueda ejecutar es deliberado: una torre de vigilancia puede dar el paso final por ti.

## 6. Cancelar {#cancel}

El propietario cancela con la clave de propietario:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

Cualquiera puede cancelar con una firma de recuperación. Obtén el digest, fírmalo sin conexión y envíalo después con cualquier cuenta:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

Después, `query qvault vault 1` muestra `recovery_nonce: 1`. Una firma es de un solo uso. Enviarla de nuevo falla (en la ejecución en devnet el elemento ya no existía: código 11, `pending item not found`).

## 7. Congelar y descongelar {#freeze}

```bash
SIGN qvault freeze 1
```

Una bóveda congelada (`VAULT_STATUS_FROZEN`) no ejecuta nada. Una nueva solicitud de retiro mientras está congelada se rechaza con el código 10 (`the vault is frozen: vault status does not allow this action`).

Hay dos formas de salir:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

Se ejecutaron ambos caminos en la devnet: tras (a) el estado volvió a `VAULT_STATUS_ACTIVE` cuando el elemento se ejecutó, tras (b) de inmediato.

## 8. Actualizar la política {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- **Endurecer se aplica de inmediato.** Por ejemplo, un retardo de retiro más largo. La ejecución en devnet subió el retardo de 60 a 120 segundos, con el retardo de rotación aumentado para mantener la regla de un día, y el siguiente `query qvault vault 1` mostró los valores nuevos.
- **Aflojar espera.** Bajar el retardo de vuelta creó un elemento pendiente de tipo `PENDING_KIND_POLICY_CHANGE`. Se ejecutó solo después de que pasara el retardo vigente (el anterior, más largo): un `execute` temprano dio el código 12, el ya madurado funcionó. El retardo vigente siempre se aplica, contado desde la solicitud.
- Añadir un depositante es un aflojamiento. Un cambio del segundo factor necesita la firma del segundo factor (`--second-factor-sig`) cuando la bóveda tiene esa clave.

## 9. Rotación del propietario {#rotate-owner}

Una rotación traslada la bóveda a un nuevo propietario. La inicia la **clave de recuperación**, no la clave de propietario, y espera `owner_rotation_delay_seconds` de la política (al menos 7 días en las redes activas; siempre al menos el retardo de retiro más un día).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

El propietario actual puede detenerla mientras espera, solo con la clave de propietario (o con el segundo factor cuando la bóveda tiene uno): `SIGN qvault cancel 1 <pending-id>`. Si un retiro del propietario que maduró a más tardar junto con la rotación sigue pendiente, la rotación se rechaza con el código 34 hasta que ese retiro se ejecute.

En la devnet (retardo de rotación de 86,460 segundos) se ejecutaron el inicio y la cancelación del propietario: el elemento pendiente tenía el tipo `PENDING_KIND_OWNER_ROTATION` y `executable_at` unos 86,400 segundos más adelante. La rotación completada (una espera de 7 días o más en las redes activas) no se ejecutó en la testnet; se describe aquí a partir de la ayuda del comando.

## 10. Recuperar (barrer todo ya) {#recover}

La clave de recuperación barre todas las monedas de la bóveda hacia `recovery_address` de inmediato y cancela todo lo pendiente. Úsala cuando la clave del propietario pueda estar comprometida.

Antes de barrer los fondos, comprueba que la cartera en `recovery_address` tenga una clave poscuántica que puedas restaurar a partir de su frase: consulta [campos de la política](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

Cualquier cuenta puede enviar la transacción; lo que la autoriza es la firma. En la devnet el saldo de la bóveda pasó a `[]`, la dirección de recuperación recibió todo el saldo, `recovery_nonce` pasó de 3 a 4 y se emitió un evento `qvault_recover_sweep`. Enviar de nuevo la misma firma falló con el código 8, `recovery signature does not verify: invalid SLH-DSA signature`.

Las firmas de recuperación se pueden hacer por adelantado y guardar: están ligadas al `recovery_nonce` de la bóveda, y nada de lo que haga la clave de propietario por sí sola cambia ese nonce. La firma sigue siendo válida hasta que se consume una firma de la clave de recuperación.

## 11. Liquidar comisiones y cerrar {#settle-close}

A una bóveda se le cobran las comisiones que fija la gobernanza. Estos dos comandos se ejecutaron en la devnet; aquí no se muestran los importes (léelos en los parámetros).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` devenga y cobra la comisión. Con `--pay-owed` también paga desde tu cuenta lo que la bóveda aún debe.
- `close` solo funciona en una bóveda vacía y sin nada pendiente. En una bóveda con monedas se rechaza con el código 27 (`vault is not empty or has pending items`). En una bóveda vacía que aún debe comisiones se rechaza con el código 22 y el mensaje indica que primero ejecutes `settle-fees --pay-owed`. Después de eso, `close` tuvo éxito y el estado pasó a `VAULT_STATUS_CLOSED`.
- Los depósitos se rechazan con el código 22 mientras las comisiones adeudadas de una bóveda estén fuera del periodo de gracia.

## 12. Consultas {#queries}

Todas aceptan `--node` y `-o json`.

| Comando | Devuelve |
| --- | --- |
| `query qvault params` | Parámetros del módulo, si el módulo está activo, la extensión de retardo activa |
| `query qvault vault 1` | Una bóveda con su política, estado, saldo, `nonce`, `recovery_nonce`, `pending_count` |
| `query qvault vaults-by-owner ADDRESS` | Las bóvedas del propietario (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | Elementos pendientes de una bóveda |
| `query qvault maturing` | Elementos pendientes de todas las bóvedas, primero la maduración más antigua (`--before UNIX_TIME`, `--limit`). La fuente de datos de la torre de vigilancia |
| `query qvault digest 1 ACTION` | Los 32 bytes que firma una clave SLH-DSA (consulta [el digest](#digest)) |
| `query qvault total-held` | Lo que contienen todas las bóvedas en conjunto, su valor de referencia y el tope global |

Campos de `params` que importan a un cliente (testnet, leídos el 20 de diciembre de 2026): `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30 días), `default_delay_seconds` 172800 (2 días), `min_owner_rotation_delay_seconds` 604800 (7 días), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. Un denom solo se acepta además cuando la gobernanza le ha fijado un precio de referencia; en esa fecha solo `uqor` tenía uno.

## 13. Rutas REST {#rest}

Todas las rutas siguientes devolvieron datos en el REST de la testnet (`https://api-testnet.qore.host`) el 20 de diciembre de 2026.

| Ruta | Equivale a |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (paginación: `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

La ruta del digest toma la acción como su **número**, más `recovery_key=true` donde corresponda, y devuelve el digest en base64:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

Otros parámetros de consulta: `amount`, `destination` (retiro), `pending_id` (cancelar), `new_owner` (rotación), `policy_json` (cambio de política). El base64 anterior se decodifica en el mismo hexadecimal que imprimió la CLI para la misma solicitud. Números de acción:

| Número | Acción | Nombre en la CLI |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. El digest {#digest}

Una clave SLH-DSA nunca firma una transacción. Firma un digest de 32 bytes que la cadena calcula para una acción en una bóveda con un nonce. Obtenlo de la consulta `digest`, fírmalo y pasa el archivo de firma al comando.

- **Qué clave.** `signer_key` en la respuesta indica si el digest es para la clave `recovery` o para la clave `second-factor`. Para `cancel`, `freeze` y `unfreeze`, añade `--recovery-key` (REST: `recovery_key=true`) para la clave de recuperación; sin ella obtienes el digest del segundo factor. `recover` y `rotate-owner` siempre usan la clave de recuperación.
- **Qué liga.** El digest es SHA-256 sobre: una cadena de dominio fija, el chain id, el rol de la clave, el id de la bóveda, el nonce de la clave, el número de acción y la carga de la acción (importe y destino para un retiro, el id pendiente para una cancelación, el nuevo propietario para una rotación, la nueva política para un cambio de política). Cada parte variable lleva prefijo de longitud. Como el chain id, el rol, la bóveda, el nonce y la acción están todos dentro, una firma para una acción, bóveda, cadena o clave nunca es válida para otra.
- **Nonces.** La clave de recuperación tiene su propio contador, `recovery_nonce`. La clave de segundo factor tiene `nonce`. Un contador solo avanza cuando se usa una firma de esa clave. Las acciones que usan solo la clave de propietario no mueven ninguno, así que no pueden invalidar una firma guardada.
- **Usa la consulta.** Las codificaciones de la carga son tarea de la cadena. Calcula el digest con la consulta y comprueba que `chain_id` en la respuesta sea la red a la que piensas enviar.
- **La firma.** SLH-DSA-SHA2-128s, modo puro, contexto vacío. Clave pública de 32 bytes, firma de 7,856 bytes. `slhdsa-sign` escribe la firma en hexadecimal: un archivo de 15,712 caracteres.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. Mensajes y eventos {#messages-events}

Las URL de tipo de mensaje tienen el prefijo `/qorechain.qvault.v1.`:

| Mensaje | Lo envía | CLI |
| --- | --- | --- |
| `MsgCreateVault` | propietario | `create-vault` |
| `MsgDeposit` | propietario o depositante de la lista | `deposit` |
| `MsgRequestWithdrawal` | propietario | `request-withdrawal` |
| `MsgExecutePending` | cualquiera | `execute` |
| `MsgCancelPending` | propietario, o cualquiera con una firma de recuperación | `cancel` |
| `MsgFreeze` | propietario, o cualquiera con una firma de recuperación | `freeze` |
| `MsgUnfreeze` | propietario (espera), o cualquiera con una firma de recuperación (de inmediato) | `unfreeze` |
| `MsgRecoverSweep` | cualquiera con una firma de recuperación | `recover` |
| `MsgRotateOwner` | cualquiera con una firma de recuperación | `rotate-owner` |
| `MsgUpdatePolicy` | propietario | `update-policy` |
| `MsgSettleFees` | cualquiera | `settle-fees` |
| `MsgCloseVault` | propietario | `close` |

Las acciones del propietario solo cuentan como mensajes de primer nivel de una transacción. Enviadas mediante authz, un contrato, una llamada entre VM o una propuesta de grupo, se rechazan (código 6). La gobernanza tiene mensajes para los parámetros y para retrasar elementos pendientes; ninguno puede mover, desbloquear ni redirigir las monedas de una bóveda.

Eventos (tipo y luego atributos principales). Cada elemento pendiente lleva su bóveda, id, tipo y maduración, de modo que una torre de vigilancia puede trabajar solo con eventos.

| Evento | Se emite cuando |
| --- | --- |
| `qvault_created` | Se crea una bóveda (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | Un depósito |
| `qvault_pending_created` | Una solicitud queda en espera (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | Se ejecutó un elemento pendiente (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | Se canceló un elemento pendiente (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | Cambios de estado |
| `qvault_recover_sweep` | Un barrido (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | Se aplicó un cambio de política (`applied`) |
| `qvault_fees_charged` | Se cobró una comisión a la bóveda |
| `qvault_closed` | Se cerró una bóveda |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | Eventos de gobernanza y del guardián |

Busca los eventos de una transacción con, por ejemplo, `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` (esta forma se usó en la devnet).

## 16. Códigos de error {#errors}

El codespace es `qvault`. Los códigos nunca se renumeran. Las filas marcadas "yes" se produjeron en las ejecuciones de esta página.

| Código | Significado | Visto |
| --- | --- | --- |
| 2 | Quantum vault no está habilitado | |
| 3 | La creación de bóvedas está deshabilitada | |
| 4 | Bóveda no encontrada | yes |
| 5 | Sin autorización para esta bóveda | yes (un extraño cancelando) |
| 6 | Las acciones del propietario deben ser mensajes de primer nivel de la propia transacción | |
| 7 | Política de bóveda no válida (esta build devolvió el código 1 con el mismo texto) | code 1 |
| 8 | Firma SLH-DSA no válida | yes (firma de recuperación repetida) |
| 9 | Se requiere la firma del segundo factor | |
| 10 | El estado de la bóveda no permite esta acción | yes (solicitud mientras estaba congelada) |
| 11 | Elemento pendiente no encontrado | yes |
| 12 | El elemento pendiente no ha madurado | yes |
| 13 | Demasiados elementos pendientes para esta bóveda | |
| 14 | Demasiadas bóvedas para este propietario | |
| 15 | Denom no aceptado por la bóveda | yes |
| 16 | Se alcanzó el tope de la bóveda | |
| 17 | Se alcanzó el tope global de bóvedas | |
| 18 | Saldo insuficiente en la bóveda | yes |
| 19 | Se alcanzó el límite diario | |
| 20 | Las solicitudes de bóvedas nuevas están en pausa | |
| 21 | Denom de comisión no aceptado | |
| 22 | Las comisiones de la bóveda están vencidas; se rechazan los depósitos hasta que se paguen (también detiene `close`) | yes |
| 23 | Parámetros de bóveda no válidos | |
| 24 | Se requiere la autoridad de gobernanza | |
| 25 | Se requiere el guardián | |
| 26 | El id de incidente ya se usó | |
| 27 | La bóveda no está vacía o tiene elementos pendientes | yes |
| 28 | Emergencia cuántica: se requiere una firma SLH-DSA | |
| 29 | Solicitud de bóveda no válida | |
| 30 | Demasiados denoms en la bóveda | |
| 31 | Transferencia desde o hacia la cuenta de módulo de la bóveda fuera del módulo de la bóveda | |
| 32 | La dirección no puede recibir monedas de la bóveda (cuenta de módulo o bloqueada) | |
| 33 | Solo el propietario o un depositante de la lista puede depositar | yes |
| 34 | Un retiro del propietario que maduró a más tardar junto con esta rotación sigue pendiente | |
| 35 | La emergencia cuántica ya está activa | |
| 36 | Una emergencia iniciada por el guardián terminó hace poco | |

## 17. Una torre de vigilancia {#watchtower}

Una torre de vigilancia observa tus bóvedas y te avisa cuando algo está en espera, para que puedas cancelar o congelar. Este script usa solo las rutas REST anteriores y la biblioteca estándar de Python. Lee la fuente `maturing`, conserva los elementos de tus propias bóvedas y alerta dos veces por elemento: cuando aparece por primera vez y cuando ha madurado. Sustituye `alert()` por un mensaje a tu teléfono, chat o correo.

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

Ejecútalo:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

Ejecución en devnet (sondeo cada 5 segundos, un retiro de 50 QOR solicitado con un retardo de 60 segundos):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

Contra la testnet, el mismo script se ejecutó sin problemas para una dirección sin bóvedas (sin alertas ni errores). Notas:

- La alerta es un aviso para que actúes. Cancelar o congelar necesita tu clave de propietario (o una firma de recuperación guardada), así que ten una forma de firmar rápido.
- Si también quieres que la torre ejecute los elementos maduros, añade una llamada a `qorechaind tx qvault execute` desde una cuenta con fondos. La ejecución está abierta a cualquiera.
- Un elemento pendiente con un retardo largo da un aviso largo. Sondea con la frecuencia suficiente para tu retardo más corto.

## 18. Qué difiere entre la testnet y una devnet local {#live-vs-local}

| | Testnet (activa) | Devnet local |
| --- | --- | --- |
| Retardo mínimo | 3,600 segundos | 60 segundos |
| Retardo mínimo de rotación de propietario | 604,800 segundos | 60 segundos |
| Retardo por defecto | 172,800 segundos | 120 segundos |
| Chain id en los digests | `qorechain-diana` | `qorechain-vault330dev` |
| Ids de elementos pendientes | Globales entre bóvedas (primer elemento de la ejecución: 28) | También globales (solo parecían por bóveda porque era la primera bóveda) |
| Bloques | Unos 5 segundos cada uno; `executable_height` quedó unos 704 bloques después de la solicitud para un retardo de 3,600 segundos | Bloques más rápidos |
| Comisión de creación | Una comisión de creación fijada por la gobernanza, pagada en QOR | La misma regla |
| Errores de política | Código 1 con el texto `invalid vault policy: ...` en la build de devnet; no se volvió a probar en la testnet | Código 1 |

En mainnet se aplican los mismos parámetros una vez que la gobernanza abra la creación. Vuelve a leer `query qvault params` para la red que uses; no te fíes de los números de esta tabla.

## 19. La ejecución en testnet {#testnet-run}

Una bóveda (id 6, nivel Personal, propietario una cuenta de prueba, dirección de recuperación una segunda cuenta de prueba), política: `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, segundo factor desactivado. Ejecutada el 20 de diciembre de 2026. Los hashes están completos; las alturas son las alturas de bloque.

| Paso | Altura | Código | Hash de la transacción |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (elemento 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (elemento 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (elemento 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (id de elemento erróneo) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` endurecer (añadir un límite diario): se aplica de inmediato | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` aflojar (quitarlo): el elemento 31 espera | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` mientras está congelada | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: de inmediato | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` otra vez | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` por el propietario (el elemento 32 espera) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` demasiado pronto | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` por el propietario | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (archivo de firma de 15,712 bytes) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (descongelar, tras 1 hora) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (retiro) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (cambio de política, límite diario eliminado) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` con la misma firma | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

Lo que muestra:

- Los elementos 28, 29 y 30 maduraron una hora después de cada solicitud (`executable_at` 1797810772, 1797810778, 1797810782). La ejecución anticipada se rechaza con el código 12 (`matures at 1797810772 (height 12211642): pending item has not matured`).
- Dos de los primeros intentos de cancelación usaron ids de elemento equivocados (1 y 2, escritos como si los ids se reiniciaran por bóveda) y fallaron con el código 11. Por eso la tabla tiene filas fallidas: los ids son globales.
- La cancelación con firma de recuperación y el descongelado con firma de recuperación movieron cada uno `recovery_nonce` en uno. El barrido de recuperación usó el nonce 2 y lo movió a 3; la misma firma repetida dio el código 8.
- Tras el barrido el saldo de la bóveda quedó vacío y la dirección de recuperación tenía las monedas barridas; después, liquidar y cerrar funcionaron en ese orden, y la bóveda terminó en `VAULT_STATUS_CLOSED`.
- La rotación de propietario no se ejecutó en la testnet (espera de 7 días). En la devnet se ejecutaron el inicio por la clave de recuperación y la cancelación del propietario.

## 20. Solución de problemas {#troubleshooting}

| Síntoma | Causa | Solución |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` ausente o fuera de rango. Es obligatorio incluso con la lista de permitidos vacía | Fíjalo entre el retardo mínimo del módulo y `delay_seconds` |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | El retardo de rotación es demasiado corto para el nuevo `delay_seconds` | Aumenta `owner_rotation_delay_seconds` |
| `invalid vault policy: a second factor mode needs a second factor key` | Modo activado, falta `second_factor_pubkey` | Añade la clave o fija `SECOND_FACTOR_OFF` |
| Código 12 en `execute` | No ha madurado. Deben cumplirse `executable_at` y `executable_height` | Espera; lee ambos de `query qvault pending` |
| Código 10 | La bóveda está congelada | Descongela (firma de recuperación, o el propietario y espera el retardo) |
| Código 8 en `recover` o `cancel` | La firma se hizo para otro nonce, acción, bóveda o cadena, o ya se usó | Obtén un digest nuevo y fírmalo otra vez |
| Código 11 en `cancel` o `execute` | El elemento ya se ejecutó o se canceló | Lee `query qvault pending` |
| Código 22 en `deposit` o `close` | La bóveda debe comisiones | `settle-fees 1 --pay-owed` |
| Código 27 en `close` | La bóveda aún tiene monedas o elementos pendientes | Retira o recupera, espera a los elementos pendientes y luego cierra |
| Código 33 | Depositante no permitido | Usa al propietario, o haz que el propietario añada al depositante (un aflojamiento, espera el retardo) |
| Código 5 | El firmante no es el propietario y no envió una firma de recuperación | Envía desde la cuenta del propietario, o añade `--recovery-sig` |
| Código 6 | Acción de bóveda envuelta en authz, un contrato o una llamada entre VM | Envíala como mensaje de primer nivel |
| `unknown flag: --chain-id` en un comando `query qvault` | Las consultas usan `--node` | Quita `--chain-id` |
| Transacción rechazada antes de cualquier comprobación de la bóveda | No hay clave poscuántica registrada, o no hay firma híbrida | Consulta [Key Registration](/developer-guide/key-registration) y [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Creación rechazada por falta de fondos | La comisión de creación se paga en QOR desde el firmante | Fondea la cuenta; lee `params` para la comisión actual |
| El digest REST responde con un error `ParseInt` | La ruta necesita el número de la acción, no el nombre | Usa `action=4`, consulta [la tabla](#rest) |

Consulta también: [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
