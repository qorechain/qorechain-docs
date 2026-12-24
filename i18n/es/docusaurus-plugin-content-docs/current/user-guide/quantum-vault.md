---
slug: /user-guide/quantum-vault
title: Quantum Vault
sidebar_label: Quantum Vault
---

# Quantum Vault

La Quantum Vault es una caja fuerte para activos en QoreChain. Tu cuenta ya está protegida por una clave híbrida post-cuántica. Una bóveda añade dos cosas sobre esa clave: tiempo y separación. Las monedas de una bóveda nunca salen de golpe. Cada retirada espera un retraso que tú elegiste, durante el cual tú (o quien vigile por ti) puedes verla y cancelarla. Una segunda clave, fuera de línea, puede congelar la bóveda o barrer todo hacia una dirección segura si la clave de la cuenta se pierde o se roba.

:::note Dónde está activa
**Testnet (`qorechain-diana`): activa ahora.** La propuesta de gobernanza 75 se aprobó el 11 de diciembre de 2026 y la creación de bóvedas está abierta. El 20 de diciembre de 2026 a las 22:34 UTC, `GET /qorechain/qvault/v1/params` en la API pública de la testnet devolvió `creation_enabled: true`.

**Mainnet (`qorechain-vladi`): integrada en la v3.3.0, se abre en mainnet paso a paso mediante gobernanza.** La creación de bóvedas está cerrada en mainnet en la actualización y se abre solo tras una votación de gobernanza separada. El 20 de diciembre de 2026 a las 22:34 UTC, antes de la actualización, la misma ruta en la API de mainnet respondió `501 Not Implemented`, porque el módulo aún no estaba en la versión en ejecución. La mainnet ejecuta la v3.3.0 desde el 22 de diciembre de 2026 (altura 4,881,500, propuesta de gobernanza 22) y la creación de bóvedas está cerrada allí (`creation_enabled` es `false`, leído el 22 de diciembre de 2026). Lee `creation_enabled` en la ruta de parámetros para ver el estado actual.
:::

---

## Qué tiene de nuevo {#innovations}

* **Dos familias post-cuánticas independientes.** La clave de propietario es la clave híbrida normal de la cuenta (ML-DSA-87, un esquema de retículos, más secp256k1). La clave de recuperación es SLH-DSA-SHA2-128s (FIPS 205), un esquema basado en hashes que se apoya en matemáticas distintas. Romper una familia no basta para llevarse las monedas.
* **Retiradas retrasadas que el propietario puede cancelar.** Una retirada es primero una solicitud. Madura tras tu retraso (de 1 hora a 30 días, 2 días por defecto) y entonces paga solo al destino fijado en la solicitud.
* **Libreta de direcciones con un retraso menor.** Las direcciones que listas de antemano pueden usar un retraso más corto (de al menos 1 hora), con límites diarios opcionales por activo.
* **Congelación instantánea.** La clave de propietario o la clave de recuperación pueden congelar la bóveda de inmediato.
* **Barrido de recuperación.** La clave de recuperación fuera de línea mueve todo en un solo paso a una dirección de recuperación que se fijó en la política cuando se configuró la bóveda.
* **Segundo factor opcional.** Puede exigirse una segunda clave SLH-DSA para retiradas grandes (por encima de un umbral que fijas por activo) o para cada acción del propietario.
* **Un libro mayor que nadie más puede tocar.** Las monedas de la bóveda están en una cuenta de módulo con un libro mayor por bóveda. Ningún otro módulo, ninguna vía de máquina virtual (EVM, SVM, QoreChain Native), ninguna ruta IBC, ninguna llamada cross-VM, ninguna concesión authz y ninguna transferencia simple puede moverlas. Las acciones del propietario solo cuentan como mensajes de nivel superior de una transacción, nunca cuando van envueltas en otro mensaje o las llama un contrato.
* **La gobernanza no puede mover tus monedas.** La gobernanza puede cambiar parámetros dentro de límites fijos, pausar nuevas solicitudes de retirada y alargar el retraso de los elementos pendientes como máximo 7 días por incidente. No tiene ningún mensaje que mueva, desbloquee o redirija las monedas de una bóveda, y una pausa nunca detiene la recuperación.

---

## Cómo funciona {#how-it-works}

1. **Crea las claves.** La clave de tu cuenta es la clave de propietario. Crea la clave de recuperación fuera de línea con `qorechaind tx qvault slhdsa-keygen` y anota la copia de seguridad. Añade una clave de segundo factor si lo deseas.
2. **Crea la bóveda.** Eliges un nivel (Personal, Business o Institutional), el retraso de retirada, una libreta de direcciones y límites diarios opcionales, el modo de segundo factor y la dirección de recuperación. Firmas con la clave híbrida de tu cuenta.
3. **Deposita.** El propietario (o un depositante listado en la política) deposita monedas con un mensaje de depósito. La cadena rechaza una transferencia simple al módulo de la bóveda.
4. **Solicita una retirada.** Indicas el activo, el importe y el destino. La cadena registra un elemento pendiente y devuelve su `pending_id` y `executable_at`.
5. **Espera.** Un elemento pendiente madura solo cuando se cumplen ambas condiciones: ha pasado el tiempo real `executable_at` y se ha alcanzado la altura de bloque `executable_height`. Tras una parada de la cadena, aún debe pasar un número mínimo de bloques nuevos antes de que una solicitud pueda ejecutarse. Cuenta con el retraso real.
6. **Cancela o déjalo correr.** Si la solicitud es tuya, no hagas nada. Si no es tuya, cancélala o congela la bóveda. La clave de propietario o la clave de recuperación pueden hacer cualquiera de las dos cosas.
7. **Ejecuta.** Tras la madurez cualquiera puede enviar el mensaje de ejecución (un vigilante puede hacerlo por ti). Las monedas van al destino fijado en el paso 4 y a ningún otro.

Algunas reglas que importan:

* **Cambios de política.** Los cambios más estrictos (un retraso más largo, una libreta de direcciones más pequeña, límites más bajos) se aplican de inmediato, y un retraso más largo se aplica también a lo que ya está pendiente. Los cambios más laxos esperan el retraso de la bóveda, como una retirada, y pueden cancelarse. Con una clave de segundo factor, todo cambio de política necesita su firma.
* **La política siempre debe fijar un retraso de libreta de direcciones.** El campo de política `allowlist_delay_seconds` debe estar fijado (entre el retraso mínimo de 3,600 segundos y `delay_seconds`) incluso cuando la libreta de direcciones está vacía.
* **Descongelar.** La clave de recuperación descongela de inmediato. La clave de propietario descongela solo tras el retraso de la bóveda, de modo que un ladrón con la clave de propietario no puede descongelar y vaciarla rápidamente.
* **Cambio de propietario.** La clave de recuperación puede iniciar un cambio de propietario. Espera al menos 7 días, y al menos el retraso de retirada más un día. El propietario actual puede verlo y detenerlo.
* **Emergencia cuántica.** Si se sospecha una ruptura de la parte clásica de las firmas, los guardianes fijados por la gobernanza pueden pasar las bóvedas a un modo solo post-cuántico. Entonces las acciones del propietario necesitan la firma del segundo factor, y una bóveda sin él actúa solo mediante su clave de recuperación. El cambio de un guardián termina por sí solo tras 7 días (un parámetro), y la gobernanza puede terminarlo antes. La clave de recuperación sigue funcionando en todo momento.

Los comandos, el formato del archivo de política, los resúmenes de firma y los códigos de error están en la [guía de CLI de Quantum Vault](/developer-guide/quantum-vault-cli). Las transacciones se firman de forma híbrida como cualquier otro mensaje: consulta [Firma post-cuántica](/developer-guide/post-quantum-signing).

---

## Qué consigue el atacante con cada ataque {#threats}

| Situación | Qué puede hacer el atacante | Qué lo detiene |
|---|---|---|
| Te roban la clave de tu wallet (propietario) | Solicitar una retirada o un cambio de política. Una retirada o una política más laxa esperan el retraso, así que las monedas no pueden moverse de inmediato. | Ves el elemento pendiente y lo cancelas, congelas la bóveda o usas la clave de recuperación. Trata un cambio de política que no hiciste con la misma seriedad que una retirada. Si además pierdes la clave, la clave de recuperación barre todo hacia la dirección de recuperación. |
| Te roban la clave de recuperación | Congelar o cancelar. Barrer hacia la dirección de recuperación que está fijada en la política, no hacia una dirección que elija el ladrón. Iniciar un cambio de propietario. | El destino del barrido se fijó de antemano. Cancelas un cambio de propietario con tu clave de propietario (con la firma del segundo factor si la bóveda tiene uno). Una clave de segundo factor añade otra barrera. |
| Se rompe la familia de retículos (ML-DSA) | La clave de propietario podría falsificarse. | Una acción que necesita el segundo factor (SLH-DSA) lo sigue necesitando, y la clave de recuperación se basa en hashes. Los retrasos siguen aplicándose. |
| Se rompe la familia basada en hashes (SLH-DSA) | La firma de recuperación o del segundo factor podría falsificarse. | La clave de propietario es de otra familia. El destino de un barrido sigue fijado en la política. Los retrasos siguen aplicándose. |
| Un destino malicioso en una solicitud | Ninguno a posteriori: el destino se fija cuando se hace la solicitud. | El retraso te permite leer el destino y cancelar. Una libreta de direcciones con un retraso más corto te permite preaprobar tus propias direcciones. |
| Pierdes la clave de propietario | No puedes actuar como propietario. | La clave de recuperación barre hacia la dirección de recuperación, o inicia un cambio de propietario hacia una clave nueva. |
| Gobernanza | Cambiar parámetros dentro de límites fijos, pausar nuevas solicitudes, alargar los retrasos pendientes como máximo 7 días por incidente. | No tiene ningún mensaje que mueva, desbloquee o redirija monedas, y su dirección se rechaza en toda acción de la bóveda. Una pausa nunca bloquea la recuperación. |
| Una dApp o un contrato comprometido | No puede actuar por ti: las acciones del propietario cuentan solo como mensajes de nivel superior, nunca mediante authz, un contrato, una llamada cross-VM u otro módulo. | Las monedas de la bóveda no pueden moverse por ningún otro módulo ni vía de VM. Una dApp todavía puede pedirte que firmes una solicitud mala, así que lee lo que firmas. |

Esta tabla describe lo que hace el protocolo. No es una garantía de que no sea posible ninguna pérdida (consulta [Límites](#limits)).

---

## Claves y copia de seguridad {#keys}

| Clave | Tipo | Dónde vive | Qué hace |
|---|---|---|---|
| Clave de propietario | Tu cuenta normal de QoreChain (híbrida ML-DSA-87 y secp256k1) | Tu wallet | Crea la bóveda, deposita, solicita retiradas, cancela, congela, cambia la política |
| Clave de recuperación | SLH-DSA-SHA2-128s (FIPS 205), clave pública de 32 bytes | Fuera de línea: papel, hardware, un segundo dispositivo. Nunca en una wallet conectada. | Barre todo de inmediato hacia la dirección de recuperación, cancela, congela, descongela, inicia un cambio de propietario |
| Clave de segundo factor (opcional) | SLH-DSA-SHA2-128s, una clave distinta de la de recuperación | Un segundo dispositivo | Cofirma las retiradas grandes (o todas las acciones del propietario) y todo cambio de política |

Consejos:

* La clave de recuperación es lo que más hay que proteger. Genérala fuera de línea, anótala y guarda la copia de seguridad lejos de tu wallet.
* Haz una segunda copia de la copia de seguridad en otro lugar. Si pierdes tanto la clave de propietario como la de recuperación, nadie puede ayudarte, nosotros incluidos.
* Fija la dirección de recuperación en una wallet que controles y que no sea la cuenta de propietario, idealmente una fría.
* Mantén la clave de recuperación separada de la clave de la dirección de recuperación.
* Prueba la clave de recuperación una vez justo después de crear la bóveda, firmando un resumen con ella, antes de poner valor real.
* Nunca pegues una clave de recuperación ni una frase mnemónica en un sitio web, un chat o un ticket de soporte.

---

## Qué guarda una bóveda {#assets}

* **Hoy la bóveda guarda QOR (`uqor`).** La cadena acepta otras clases de activos en principio (denominaciones `ibc/`, `qcb/` y `erc20:`), pero solo las que la gobernanza ha dotado de un precio de referencia. El 20 de diciembre de 2026 solo `uqor` tenía uno en la testnet, así que solo `uqor` puede depositarse allí.
* Si se añaden otros activos y cuándo es una decisión de gobernanza, no una promesa.

---

## Límites del módulo {#module-limits}

* Hasta 20 bóvedas por propietario.
* Hasta 16 elementos pendientes por bóveda.
* Hasta 32 activos distintos por bóveda.
* Retraso de retirada: de 1 hora a 30 días (2 días por defecto). Retraso de cambio de propietario: al menos 7 días.
* Los tres niveles (Personal, Business, Institutional) difieren en los parámetros en cadena que se les aplican, por ejemplo cuántas direcciones cabe en la libreta (20, 100 y 500 en la testnet el 20 de diciembre de 2026). Los nombres de nivel son los que acepta la CLI: `personal`, `business`, `institutional`. Lee `GET /qorechain/qvault/v1/params` en la red que uses para ver los valores actuales.

---

## Límites que debes conocer {#limits}

* **La protección termina cuando las monedas salen de QoreChain.** Una bóveda protege las monedas mientras están en ella. Una vez que una retirada se ejecuta y las monedas van a otro lugar (otra cuenta, otra cadena, un exchange), la bóveda ya no las protege.
* **Perder tanto la clave de propietario como la de recuperación supone perder el acceso.** No hay reinicio, y nadie puede restaurar una bóveda por ti.
* **Solo revisiones internas.** La bóveda ha tenido revisiones internas. Todavía no ha tenido una auditoría externa.
* **No es un seguro.** Nada te compensa por una pérdida.
* **No es custodia.** Tú tienes las claves. QoreChain no guarda ni gestiona tus monedas por ti.
* Un retraso te protege solo si alguien mira. Vigila tu bóveda (consulta la guía de CLI) o usa un vigilante.
* Beta. Los parámetros, incluidos los activos que se aceptan, pueden cambiar mediante gobernanza.

---

## Preguntas frecuentes {#faq}

**¿Necesito una bóveda para estar seguro?**
No. Toda cuenta de QoreChain ya usa una clave híbrida post-cuántica. Una bóveda es para monedas que quieres conservar más tiempo, con un retraso y una segunda clave.

**¿Puedo hacer una retirada más rápida?**
Solo cambiando la política (que espera el retraso si la relaja), o mediante la libreta de direcciones, cuyo retraso puede ser tan corto como 1 hora. No puedes saltarte el retraso.

**¿Por qué mi elemento pendiente no se ejecutó aunque pasó el tiempo?**
Deben alcanzarse tanto el tiempo como una altura de bloque mínima. Comprueba `executable_at` y `executable_height` en el elemento pendiente y espera el retraso real.

**¿Por qué la bóveda rechaza mi archivo de política?**
Una causa común es que falte `allowlist_delay_seconds`. Debe fijarse entre 3,600 y `delay_seconds` incluso con una libreta de direcciones vacía. Otra es un retraso de cambio de propietario inferior al retraso de retirada más un día.

**¿Quién puede ejecutar una retirada madura?**
Cualquiera. Las monedas siguen yendo solo al destino fijado en la solicitud.

**¿Puede la gobernanza quitarme mis monedas?**
No. La gobernanza no tiene ningún mensaje que mueva, desbloquee o redirija las monedas de una bóveda. Puede pausar nuevas solicitudes y alargar los retrasos pendientes como máximo 7 días por incidente. Una pausa nunca bloquea la recuperación.

**¿Me protege una bóveda si la cadena es atacada?**
Protege frente a los casos de la [tabla de amenazas](#threats). No convierte un riesgo en una certeza. Lee [Límites](#limits).

**¿Dónde puedo probarla?**
En la testnet, con QOR de prueba. Consulta la [guía de CLI de Quantum Vault](/developer-guide/quantum-vault-cli). Los retrasos son en tiempo real (de una hora como mínimo), así que planifica la sesión en consecuencia.

**¿Está activa en mainnet?**
Está integrada en la v3.3.0 y se abre en mainnet paso a paso mediante gobernanza. La creación está cerrada en la actualización. Comprueba `creation_enabled` en la ruta de parámetros de mainnet.
