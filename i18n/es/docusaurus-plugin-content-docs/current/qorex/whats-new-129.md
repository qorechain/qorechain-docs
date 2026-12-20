---
slug: /qorex/whats-new-129
title: QoreX 1.2.9
sidebar_label: Novedades de 1.2.9
---

# QoreX 1.2.9 {#whats-new-129}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

Estos cambios están en la app QoreX 1.2.9 (iOS y Android), la extensión 0.4.9 (Chrome y Firefox) y Safari 1.8.6. Van junto con QoreChain v3.3.0.

## Clave de cifrado ML-KEM {#kem}

Puedes publicar una clave pública de cifrado ML-KEM-1024 para tu cuenta, reemplazarla o retirarla. Otros la usan para enviarte datos que solo tú puedes abrir. No firma nada y no puede mover fondos. La clave se genera a partir de tu frase de recuperación, así que no hay una copia de seguridad aparte.

Los pasos, las pantallas, los errores y la regla de derivación están en [Registro de claves ML-KEM: QoreX 1.2.9](/developer-guide/kem-keys#qorex). El registro de claves ML-KEM está en vivo en la mainnet desde v3.2.5; las cuentas multisig pueden tener una clave KEM desde v3.3.0. Las cuentas Ledger y multisig no tienen pantalla ML-KEM en 1.2.9.

## Confirmación única de la clave {#pop}

La red ahora pide una prueba de posesión cuando se registra una clave poscuántica (consulta [Registro de claves](/developer-guide/key-registration)). Las cuentas nuevas la demuestran al registrarse. Si tu clave poscuántica se registró antes de que la red exigiera esto, QoreX te la confirma una sola vez, justo antes de tu siguiente transacción, cuando la red active el requisito.

* La pantalla de revisión lo muestra como una confirmación única de la clave con su comisión (0.0825 QOR, 550,000 de gas fijos).
* Es una pequeña transacción aparte que se envía primero. Después se envía tu propia transacción.
* Después de eso no se añade nada más. Las cuentas ya confirmadas y las cuentas nuevas no ven nada.
* Si la confirmación se envía pero no se confirma a tiempo (por ejemplo durante una pausa de la red), QoreX lo indica y no envía nada más. El siguiente intento lo comprueba de nuevo.

## Autorizaciones legibles para claves vinculadas {#linked}

Cuando un sitio pide a la clave de una wallet vinculada (estilo Phantom o estilo MetaMask, vinculada a una cuenta de QoreChain) que firme un texto "QoreChain authorization v1" o su forma EIP-712, QoreX muestra de qué se trata: una autorización de gasto para esa cuenta en esa red, dentro de los límites de la clave, con los detalles del texto. Requiere una segunda pulsación.

* Si el sitio no dio detalles (solo permiso), QoreX añade que el sitio no describió lo que hace.
* Si la cuenta no es una de las cuentas de esta wallet, QoreX lo indica.
* Una autorización para otra red, o un texto que empieza como una pero no tiene la forma exacta, se rechaza antes de abrir ninguna ventana. Nunca se firma un digest de 32 bytes sin más.

Las claves de wallet vinculadas (cuentas abstractas) están desactivadas en la mainnet por ahora. Esta ventana está integrada y se abre mediante gobernanza, así que todavía no se aplica a la mainnet. Consulta [Abstracción de cuentas](/developer-guide/account-abstraction).
