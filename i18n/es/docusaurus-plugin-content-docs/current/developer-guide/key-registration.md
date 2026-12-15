---
slug: /developer-guide/key-registration
title: Registrar y demostrar tu clave poscuántica
sidebar_label: Guía de registro de claves
---

# Registrar y demostrar tu clave poscuántica

Toda cuenta que envía transacciones del carril Cosmos necesita una clave poscuántica (ML-DSA-87) registrada on-chain. Esta página recorre cada punto de partida: una cuenta nueva, una cuenta que ya tiene una clave, una cuenta de vesting o multisig, y una clave que ya no coincide. Para saber cómo funciona la firma en sí, consulta [Firma poscuántica](/developer-guide/post-quantum-signing).

:::note Qué hace cada red
La **prueba de posesión** (una firma de la nueva clave, enviada con el registro) es **obligatoria en la testnet** `qorechain-diana` (v3.3.0) y **opcional en la mainnet** `qorechain-vladi` (v3.2.10). Envíala en ambas redes: cuesta unos 46,000 de gas y el mismo comando funciona en todas partes.
:::

## Encuentra tu caso {#find-your-case}

Primero mira qué guarda la cadena para tu dirección:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Lo que ves | Qué hacer |
| --- | --- |
| Ninguna clave registrada | [Registra tu primera clave](#first-registration) |
| Una clave, y es la que tiene tu billetera o tu archivo de claves | No hay nada que registrar. Consulta [demuéstrala](#prove) si `possession_proven` es `false` |
| Una clave, pero tu billetera o herramienta deriva otra distinta | [La clave no coincide](#mismatch) |

Registrar por segunda vez nunca hace falta. Un registro enviado para una cuenta que ya tiene una clave se rechaza (`pqc` código 7, o código 234 si se firmó de forma clásica). Si la clave registrada es la tuya, considéralo un éxito y sigue adelante.

## Registra tu primera clave {#first-registration}

Antes de empezar, la cuenta necesita un saldo de QOR disponible para la comisión. Con `--gas 600000` la comisión mínima es 60000 uqor (0.06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Este primer registro es la única transacción del carril Cosmos que se firma de forma clásica. A partir de entonces toda transacción del carril Cosmos se firma en modo híbrido (`qorechaind tx pqc cosign`, o una billetera o SDK que lo haga por ti).

**Haz una copia de seguridad de la clave.** Una clave creada con `gen-key` es aleatoria y existe solo en su archivo. Si quieres una clave que puedas reconstruir a partir de tu mnemónico, usa `recover-key` en lugar de `gen-key` en el paso 1 (consulta [derivación y recuperación](/developer-guide/post-quantum-signing#key-derivation)).

QoreX y los SDK registran por ti. En los SDK llama a `ensurePqcRegistered` (y a sus equivalentes): no hace nada cuando tu clave ya está registrada y adjunta la prueba cuando registra. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## Vesting y otras cuentas que empiezan sin clave {#keyless}

Las cuentas de vesting y otras cuentas que se financiaron sin haber enviado nunca una transacción no tienen ninguna clave registrada. **Su primera transacción debe ser el registro de la clave.** Cualquier otra cosa se rechaza con `pqc` código 8 (o código 20 si llevaba una firma poscuántica que nada puede verificar).

- La comisión tiene que salir de monedas **disponibles**. Las monedas que aún están bloqueadas por un calendario de vesting no pueden pagar comisiones. Si todo el saldo está bloqueado, envía primero a la cuenta una pequeña cantidad de QOR y después registra.
- Registra antes de planear delegar, hacer unjail, reclamar o votar. En v3.3.0, `MsgUnjail` también necesita una clave registrada: el operador de un validador encarcelado registra primero y después hace unjail con una firma híbrida.

### Cuentas multisig {#multisig}

Cada miembro del multisig registra primero **su propia** clave desde su propia cuenta, como arriba. Solo entonces se puede registrar el conjunto de miembros poscuánticos del multisig. Consulta [multisig de la cadena v3.2.7](/developer-guide/post-quantum-signing#v327).

## Demostrar una clave registrada sin prueba (v3.3.0, testnet) {#prove}

Las claves registradas sin prueba siguen funcionando. Muestran `possession_proven: false`. Puedes demostrar una sin cambiarla:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

El comando se niega a firmar si la clave local no es la registrada.

## La clave no coincide {#mismatch}

Tu herramienta deriva una clave distinta de la registrada, y toda transacción híbrida falla (`pqc` código 21, o un error de discrepancia de un SDK). **No registres de nuevo.** Rota de la clave antigua a la nueva. Necesitas poder producir la clave antigua.

| Por qué difiere la clave | La clave antigua es | Cómo seguir |
| --- | --- | --- |
| Registrada con una herramienta antigua que derivaba solo del mnemónico | la derivación `bridge` | Rota con `--old-derivation bridge` (abajo) |
| Registrada a partir de un mnemónico escrito con mayúsculas, espacios de más o caracteres de ancho completo | derivada de la frase exactamente como se escribió | Usa los helpers del SDK de abajo; escribe la frase igual que se escribió entonces |
| Registrada a partir de un archivo de clave aleatoria (`gen-key`) | solo en ese archivo | Firma con ese archivo. Sin él la clave no se puede reconstruir |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Nombra siempre tú mismo `--old-derivation` (`bridge` o `adapter`).

**Ortografía del mnemónico.** La forma canónica de un mnemónico son sus palabras en minúsculas, separadas por un solo espacio. El `qorechaind` de v3.3.0 convierte lo que le das a esa forma, así que no puede reconstruir una clave que se derivó de otra ortografía. Los SDK sí pueden, desde `[SDK VERSIONS]`: `detectPqcDerivation` indica qué derivación produjo la clave registrada (`canonical`, `raw-spelling`, `legacy` o `unknown`), y `rotatePqcKeyMsgFromRawSpelling` construye la rotación a la clave canónica.

:::warning Rotar revoca tus permisos delegados (v3.3.0)
Cuando una cuenta rota su clave poscuántica, **toda concesión authz y todo permiso de comisión (fee allowance) que otorgó, y toda clave vinculada, se revocan en la misma transacción** (testnet desde v3.3.0). Anótalos antes de rotar y vuelve a configurarlos después. Rotar no es lo mismo que hacer unbonding: las monedas en staking no se tocan.
:::

## Rechazos y qué hacer {#refusals}

| Rechazo | Qué significa | Solución |
| --- | --- | --- |
| `pqc` 8 | No hay clave registrada, y la transacción no tiene firma poscuántica | [Registra primero](#first-registration) |
| `pqc` 20 | Hay una clave registrada pero no hay firma poscuántica; o una firma de una cuenta sin clave | Firma con `cosign` o una billetera compatible con firma híbrida; si no hay clave, registra |
| `pqc` 21 | La firma poscuántica no se verificó | Consulta [solución de problemas del código 21](/developer-guide/post-quantum-signing#code-21); si la clave difiere, [rota](#mismatch) |
| `pqc` 231 | Falta la prueba de posesión o no se verifica. Una prueba de posesión ausente se rechaza antes de entrar en un bloque, así que no se cobra comisión. Una prueba no válida que llega a un bloque se rechaza con `pqc` código 231 y se cobra la comisión. | Usa `register-key-v2 ... --pqc-key <name>` con la misma clave, en la misma cadena y desde la misma cuenta; actualiza un SDK que no envía prueba. No reenvíes la misma transacción |
| `pqc` 7 o 234 | La cuenta ya tiene una clave | No hay nada que registrar; si la clave difiere, [rota](#mismatch) |
| `pqc` 232 | Esta cuenta usó esa clave antes | Genera una clave nueva; las claves retiradas no pueden volver |
| `abstractaccount` 11 | Una clave de billetera de navegador vinculada firmó algo incorrecto: un contador obsoleto, o un digest sin formato donde la red pide la autorización legible (testnet, claves de MetaMask) | Lee el contador actual de la clave y deja que los constructores de la billetera consulten la red (pasa `rest`), y firma de nuevo |

## Relacionado

- [Firma poscuántica](/developer-guide/post-quantum-signing)
- [Comandos de transacción](/cli-reference/transaction-commands)
- [Cuentas y firma PQC del SDK](/sdk/concepts/accounts-pqc)
