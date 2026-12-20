---
slug: /developer-guide/kem-keys
title: Registro de claves ML-KEM
sidebar_label: Registro de claves ML-KEM
---

# Registro de claves ML-KEM {#kem-registry}

El registro de claves ML-KEM permite que una cuenta publique en la cadena una **clave pública de cifrado**. Cualquiera puede leerla y cifrar datos para la cuenta. Solo quien tenga la clave secreta correspondiente puede leer esos datos.

La cadena almacena solo la clave pública. La clave secreta se queda contigo.

## Para qué sirve {#purpose}

* Otros pueden cifrar datos para tu cuenta sin un canal aparte para pedirte primero una clave.
* Las apps construidas sobre el paquete [QoreSeal](#qoreseal) lo usan para cifrar para una cuenta con ML-KEM-1024.
* La clave **no** es una clave de firma. Tu cuenta sigue firmando con su clave ML-DSA-87 (consulta [Firma poscuántica](/developer-guide/post-quantum-signing)).

## Dónde está en vivo {#liveness}

| Parte | Mainnet (`qorechain-vladi`) | Testnet (`qorechain-diana`) |
| --- | --- | --- |
| Registrar, reemplazar y retirar una clave por cuenta (`pqc-kem-registry`) | En vivo. La función ya estaba habilitada cuando se leyó el 21 de dic. de 2026, antes de la actualización a v3.3.0. | En vivo |
| Cuentas multisig que tienen una clave (`pqc-multisig-kem-key`) | En vivo con la actualización a v3.3.0 (no habilitada en la mainnet cuando se leyó el 21 de dic. de 2026) | En vivo |

Compruébalo tú mismo en ambas:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

Busca `pqc-kem-registry` y `pqc-multisig-kem-key` con `"enabled":true`.

## Cómo funciona {#how}

Cada cuenta tiene como máximo una clave publicada. Tres acciones:

| Acción | Mensaje | Efecto |
| --- | --- | --- |
| Publicar | `MsgRegisterKEMKey` | Almacena la clave. |
| Reemplazar | `MsgRegisterKEMKey` de nuevo | Reemplaza la clave publicada. La respuesta tiene `replaced: true`. |
| Retirar | `MsgRemoveKEMKey` | Elimina la clave, de modo que los nuevos remitentes no pueden encontrarla. |

Retirar la clave no hace ilegibles para ti los datos que ya se habían cifrado para ella. Quien tenga la clave secreta aún puede leerlos.

Ambos mensajes necesitan la **firma híbrida** de la cuenta (secp256k1 clásica más ML-DSA-87). La cuenta ya debe tener registrada una clave de firma poscuántica (consulta [Registro de claves](/developer-guide/key-registration)). Una cuenta sin clave no puede publicar una clave KEM.

## Campos del mensaje {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| Campo | Tipo | Significado |
| --- | --- | --- |
| `sender` | string | La dirección de la cuenta (bech32). |
| `algorithm_id` | uint32 | El algoritmo de encapsulación de claves. ML-KEM-1024 es `2`. |
| `public_key` | bytes | La clave de encapsulación exactamente como la codifica FIPS 203. 1,568 bytes para ML-KEM-1024. |

La respuesta tiene un solo campo, `replaced` (bool): si se reemplazó una clave anterior.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| Campo | Tipo | Significado |
| --- | --- | --- |
| `sender` | string | La dirección de la cuenta (bech32). |

## Tamaño de la clave y comprobaciones {#validation}

Una clave pública ML-KEM-1024 tiene **1,568 bytes**. La cadena rechaza una clave de tamaño incorrecto, una clave vacía y las claves débiles. También se rechaza un id de algoritmo de firma: las claves de firma pasan por `register-key-v2`.

## Usar la CLI {#cli}

Los comandos siguientes proceden de `qorechaind tx pqc --help` y de la ayuda de cada comando. Los flujos de registro y retirada de abajo se comprobaron hasta la transacción sin firmar (consulta [Qué se probó](#tested)).

1. Genera un par de claves. La clave secreta se escribe en `<home>/pqc/<name>.mlkem1024` (modo 0600) y la clave pública junto a ella como `<name>.mlkem1024.pub`. El comando imprime la clave pública en hex y se niega a sobrescribir una clave existente.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   Haz una copia de seguridad de la clave secreta. Perderla significa perder el acceso a todo lo cifrado para la clave publicada.

2. Construye el registro como una transacción sin firmar, luego añade la firma híbrida con `cosign` y difúndela. `--pqc-key` es el nombre de tu clave ML-DSA-87 creada con `tx pqc gen-key`.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key` también acepta la clave pública como argumento hex en lugar de `--kem-key`. La opción `--algorithm` tiene por defecto `mlkem1024`.

3. Léela de vuelta (cualquier dirección, sin firma):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. Para reemplazar la clave, genera un par nuevo con un nombre nuevo y ejecuta de nuevo el paso 2.

5. Para retirarla:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

Enviar una transacción firmada de forma simple (solo clásica) no funciona: ambos mensajes necesitan la firma híbrida, y no forman parte del conjunto exclusivo de registro que puede enviar una cuenta sin clave.

## Leer una clave (consulta) {#query}

La misma respuesta está disponible de cuatro maneras. La dirección es bech32 (`qor1...`) o hex `0x`.

| Interfaz | Solicitud |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (endpoint EVM) | `qor_getKEMKey` con la dirección como único parámetro |

REST en la testnet, para una dirección que no ha publicado nada:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

Cuando existe una clave la respuesta es `found: true` y un objeto `key` con `address`, `algorithm_id`, `algorithm_name`, `public_key` (base64 en REST) y `registered_height` (la altura del registro que publicó la clave actual; un reemplazo la reinicia). Una dirección mal formada devuelve HTTP 400.

El método JSON-RPC responde en el endpoint EVM con la clave en hex `0x`:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## Cuentas multisig {#multisig}

Una cuenta multisig poscuántica también puede tener una clave KEM. La función del protocolo es `pqc-multisig-kem-key`. Se usan los mismos dos mensajes, firmados con la propia firma k de n del multisig: al menos k miembros en la capa clásica y al menos k en la capa poscuántica, los mismos miembros en ambas. Un solo miembro no puede publicar, reemplazar ni retirar la clave. El multisig primero debe tener registrado su conjunto de miembros poscuánticos con `tx pqc multisig-register`.

Los pasos de la CLI son el flujo multisig de `qorechaind tx pqc`:

1. Construye el mensaje desde el multisig: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. Cada miembro poscuántico ejecuta `multisig-sign`, y las firmas se unen con `multisig-combine`.
3. Los miembros clásicos ejecutan cada uno `multisig-classical-sign`, y `multisig-assemble` difunde el resultado.

Estos comandos existen en la ayuda de la CLI. Esta secuencia para un mensaje KEM **no se ejecutó** en la testnet (consulta [Qué se probó](#tested)).

Modelo de confianza: la cadena registra qué clave publicó el umbral. No puede dividir el descifrado. ML-KEM tiene una sola clave secreta, y quien la tenga lee todo lo cifrado para el multisig. Los miembros deciden cómo se guarda ese secreto (un custodio, partes o un servicio de umbral). Los remitentes deben tratar los datos cifrados para un multisig como legibles por quien tenga ese secreto. Cuando cambia la custodia, el umbral publica una clave nueva. Los datos cifrados para la clave antigua siguen siendo legibles para su titular.

## Gas y comisiones {#gas}

Ambos mensajes son transacciones ordinarias. El límite de gas por defecto de la CLI es 200,000 y las comisiones siguen las reglas normales de precio del gas (consulta [Parámetros de la cadena](/appendix/chain-parameters)). Gas usado en la testnet el 21 de dic. de 2026, con firma híbrida: registrar 247,040, reemplazar 253,670, retirar 168,208 (incluyen la comprobación de la firma). Usa `--gas auto` o `--dry-run` para estimarlo para tu cuenta.

## Errores {#errors}

Codespace `pqc`. Estos son los códigos que puede devolver un mensaje KEM, según los registros de errores del módulo. Los códigos 252 y 253 se vieron en la testnet como rechazos en la simulación (consulta [Qué se probó](#tested)); los demás no se provocaron.

| Código | Mensaje | Cuándo |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | La función `pqc-kem-registry` está desactivada. |
| 251 | invalid KEM public key | Tamaño incorrecto, vacía o clave débil. |
| 252 | no KEM key published for this account | `MsgRemoveKEMKey` sin nada publicado. |
| 253 | this KEM key is already published for this account | Publicar de nuevo la misma clave. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | El remitente no tiene clave de firma (o es un multisig antes de `pqc-multisig-kem-key`). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | El mensaje KEM de un multisig no está firmado por k miembros en ambas capas. |

Un mensaje también se rechaza dentro de una concesión authz: solo la propia cuenta mantiene su clave.

## Desde TypeScript {#sdk}

Con `@qorechain/sdk` 0.16.1 (la clave de la cuenta ya debe estar registrada, por ejemplo con `ensurePqcRegistered`):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` usa ML-KEM-1024 por defecto y comprueba la clave antes de enviar. Los demás lenguajes del SDK tienen los mismos mensajes y una función de lectura (Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). Para un multisig, usa el mismo mensaje con `sender` establecido en la cuenta multisig, firmado mediante la vía híbrida de varios firmantes.

## Para dApps: encontrar una clave y cifrar para ella {#dapps}

1. Lee la clave del destinatario con la ruta REST o `qor_getKEMKey`. Si `found` es false, el destinatario no ha publicado ninguna.
2. Decodifica `public_key` (base64 en REST, hex `0x` en JSON-RPC) a bytes. Comprueba que la longitud sea 1,568.
3. Encapsula para ella y luego usa el secreto compartido de 32 bytes como clave de tu cifrado simétrico. Envía el texto cifrado (1,568 bytes) con tu mensaje.
4. El destinatario desencapsula con la clave secreta y obtiene el mismo secreto compartido.

Un ejemplo local con `@qorechain/pqc` 0.2.5, ejecutado el 21 de dic. de 2026:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

El secreto compartido es una clave, no un mensaje. No lo envíes, y deriva una clave de cifrado a partir de él con una derivación de claves adecuada.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal` (versión 0.2.1 en npm cuando se comprobó) hace esto por ti: ML-KEM-1024 con un modo híbrido con X25519, sobres para varios destinatarios y funciones para leer el registro (`@qorechain/qoreseal/network`). Un viaje de ida y vuelta local de sellar y abrir, ejecutado el 21 de dic. de 2026:

```js
import { generateSealKeys, open, recipientOf, seal } from "@qorechain/qoreseal";

const keys = generateSealKeys();
const envelope = seal({
  chainId: "qorechain-diana",
  purpose: "chat",
  recipients: [recipientOf(keys)],
  plaintext: new TextEncoder().encode("hello"),
});
const out = open({ chainId: "qorechain-diana", purpose: "chat", envelope, keys });
// new TextDecoder().decode(out) === "hello"
```

Solo el contenido es confidencial. Las direcciones, los importes, los tiempos y los tamaños siguen siendo públicos. El paquete indica que su construcción está pendiente de revisión externa antes de la 1.0. Lee su README antes de depender de él.

## QoreX 1.2.9: ventana de clave ML-KEM {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9 (app iOS y Android), 0.4.9 (extensión de Chrome y Firefox) y 1.8.6 (Safari) pueden publicar, reemplazar y retirar una clave ML-KEM-1024 para tu cuenta. El registro de claves ML-KEM está en vivo en la mainnet desde v3.2.5; las cuentas multisig pueden tener una clave KEM desde v3.3.0. Consulta también [Novedades de QoreX 1.2.9](/qorex/whats-new-129).

La clave es una clave pública de cifrado. Otros la usan para enviar a la cuenta datos que solo su titular puede abrir. No firma nada y no puede mover fondos.

### Cómo QoreX genera la clave {#qorex-derivation}

QoreX genera la clave a partir de tu frase de recuperación, así que no se guarda ningún secreto en ningún sitio y no hay una copia de seguridad aparte. Esta es la regla que usa QoreX:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` son los bytes de la dirección de la cuenta (los bytes decodificados de bech32 de la dirección `qor1`, no el texto).
* La seed BIP-39 es la seed estándar de la frase de recuperación (frase en forma canónica: NFKD, espacios simples, minúsculas), con una passphrase vacía.
* `generation` es 0 para la primera clave y sube de uno en uno con cada reemplazo. No se almacena en la cadena. Un lector recalcula las generaciones de 0 a 63 y se queda con la que coincide con la clave publicada.
* El nivel es ML-KEM-1024 (id de algoritmo `2`), clave pública de 1,568 bytes.

**Vector de prueba.** La frase de prueba pública de BIP-39 (la palabra `abandon` 23 veces, luego `art`, passphrase vacía) con su primera cuenta nativa, `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (coin type 118, ruta `m/44'/118'/0'/0/0`), da:

| Generación | Primeros 16 bytes de `seed64` | Primeros 16 bytes de la clave pública | SHA-256 de la clave pública de 1,568 bytes |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

No uses nunca esta frase para una cuenta real. Reproducido el 21 de diciembre de 2026 con `@noble/hashes`, `@scure/bip39` y `@noble/post-quantum` (`ml_kem1024.keygen(seed64)`):

```js
import { shake256 } from "@noble/hashes/sha3.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToSeedSync } from "@scure/bip39";
import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { bech32 } from "@scure/base";

const phrase = Array(23).fill("abandon").concat(["art"]).join(" ");
const addr = bech32.fromWords(bech32.decode("qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza").words);
const bip39Seed = mnemonicToSeedSync(phrase, "");

for (const generation of [0, 1]) {
  const gen = new Uint8Array(4);
  new DataView(gen.buffer).setUint32(0, generation, false); // big-endian
  const input = Buffer.concat([
    Buffer.from("qorechain-kem-v1"), Buffer.from([addr.length]), Buffer.from(addr), gen, Buffer.from(bip39Seed),
  ]);
  const seed64 = shake256(input, { dkLen: 64 });
  const { publicKey } = ml_kem1024.keygen(seed64);
  console.log(generation, Buffer.from(sha256(publicKey)).toString("hex"));
}
```

Esta es la regla de QoreX. Otras herramientas pueden derivar las claves de otra manera hoy, así que una clave hecha por otra herramienta no es la misma clave. Si necesitas la misma clave fuera de QoreX, usa el flujo de recuperación de QoreX (restaura la misma frase de recuperación en QoreX) o sigue exactamente la regla de arriba.

### Publicar, reemplazar, retirar {#qorex-flow}

En la extensión, abre **Encryption key (ML-KEM)** desde la pantalla de inicio. En la app, abre la pantalla **Security**; la sección de la clave aparece cuando la clave poscuántica de la cuenta está registrada. La pantalla explica la clave y lee la red.

1. **Publicar.** Sin clave, la pantalla dice "No encryption key is published for this account." Pulsa **Publish key**. El botón pasa a **Tap again to confirm**. La segunda pulsación firma y envía. La app también pide Face ID o tu huella.

   ![La pantalla de la extensión sin clave publicada](/img/qorex/qorex-kem-1-no-key.png)

   ![La misma pantalla tras la primera pulsación, mostrando Tap again to confirm](/img/qorex/qorex-kem-2-confirm.png)

2. **Hecho.** La pantalla dice "Published. Network fee: X." Luego indica que la clave está publicada, con la altura del bloque, y ofrece **Replace key** y **Withdraw key**. Medido en la testnet, publicar cuesta unos 0.048 QOR.

   ![La pantalla de la extensión tras publicar](/img/qorex/qorex-kem-3-published.png)

3. **Reemplazar.** Publica la clave siguiente (siguiente generación). Las mismas dos pulsaciones.

4. **Retirar.** Elimina la clave del registro. QoreX dice "Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase."

   ![La pantalla de la extensión tras retirar](/img/qorex/qorex-kem-4-withdrawn.png)

Las capturas son de la extensión en la testnet (el banner naranja marca los tokens de prueba).

Si la cuenta tiene una clave ML-KEM que no generó esta frase de recuperación, la extensión dice: "This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."

Si rotas tu clave de firma poscuántica mientras una clave ML-KEM sigue publicada, QoreX dice: "Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."

### Errores {#qorex-errors}

Los errores se muestran bajo el texto y no se envía nada. Los casos son: no hay QOR para la comisión ("This account has no QOR on this network yet, so it cannot pay the network fee."), no se puede alcanzar la red, o la red rechaza el mensaje (se muestra en palabras sencillas).

### Límites en QoreX 1.2.9 {#qorex-limits}

* Las cuentas Ledger y multisig no tienen pantalla ML-KEM en 1.2.9.
* Retirar la clave no hace ilegibles los datos ya enviados a la clave antigua: tu frase de recuperación aún puede abrirlos.

## Límites {#limits}

* Una clave por cuenta. Un registro nuevo reemplaza al anterior.
* La cadena almacena solo la clave pública. No puede recuperar una clave secreta perdida.
* Retirar una clave no protege los datos ya cifrados para ella.
* Una clave no es prueba de que su titular pueda descifrar: una cuenta que publica una clave que no puede usar solo se impide a sí misma recibir.
* El cifrado protege solo el contenido. Quién habla con quién, cuándo y cuánto sigue siendo visible en la cadena.

## Qué se probó {#tested}

El 21 de dic. de 2026, en la testnet `qorechain-diana`, desde una cuenta de prueba con fondos:

* Generación del par de claves con `gen-kem-key` (clave pública de 1,568 bytes; una segunda ejecución con el mismo nombre se niega a sobrescribir). Las transacciones sin firmar `register-kem-key` y `remove-kem-key` construidas con `--generate-only`.
* Firmado con el SDK de TypeScript (híbrido): registro en la altura 12,210,268 (tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), la consulta devolvió la clave, reemplazo con una segunda clave en la altura 12,210,270 (tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), la consulta devolvió la segunda clave, retirada en la altura 12,210,273 (tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* Publicar de nuevo la misma clave, y retirar sin nada publicado, se rechazaron con los mensajes de los códigos 253 y 252.
* Lecturas por REST, CLI y `qor_getKEMKey`; lecturas de las funciones del protocolo en ambas redes; los ejemplos locales de `@qorechain/pqc` y `@qorechain/qoreseal`.

No probado: la vía de difusión con `cosign` de la CLI para estos mensajes, el flujo multisig y los códigos de error 250, 251, 254 y 360.
