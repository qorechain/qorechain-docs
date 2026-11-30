---
slug: /qorex/my-money
title: "Mi dinero"
sidebar_label: Mi dinero
---

# Mi dinero

**Mi dinero** es un centro de la app QoreX (iPhone y Android, desde la **1.2.6**) para planificar lo que haces con tus fondos: objetivos de ahorro, un calendario de lo que se desbloquea y lo que vence, recordatorios de pago, división de un gasto, un resumen mensual, carteras vigiladas, avisos y ayuda con un pago que no aparece. Ábrelo desde **Ajustes**, o desde la tarjeta **Mi dinero** debajo de tus activos en la pantalla de inicio. Las extensiones de navegador y de Safari no lo tienen.

## Innovaciones {#innovations}

- **Una planificación que se queda en el teléfono.** Los objetivos, recordatorios y resúmenes se guardan en tu dispositivo. Ningún servidor conoce tus objetivos, ni cuándo y a quién piensas pagar.
- **Objetivos que nunca mueven monedas.** Un objetivo de ahorro es una etiqueta sobre un saldo que ya tienes. QoreX te avisa antes de que un pago use dinero que apartaste.
- **Recordatorios que no pueden pagar solos.** Un recordatorio solo rellena el formulario de envío. Revisas el pago y lo confirmas con tu biometría, como en cualquier otro envío.
- **"Pagado" significa que lo dice la cadena.** Un recordatorio o una parte de un gasto dividido cuenta como pagado solo cuando QoreX encuentra el pago correspondiente en la cadena.
- **Recordatorios programados por el propio teléfono.** No interviene ningún servidor push, y un aviso nunca muestra una cantidad ni una dirección en la pantalla de bloqueo.
- **Otras carteras sin sus claves.** Puedes vigilar una dirección y ver su saldo. QoreX no tiene ninguna clave de ella y no puede enviar desde ella.
- **Comprobaciones fijas para un pago que falta.** La pantalla de ayuda hace unas preguntas, lee la red y da una respuesta clara. No es un asistente de IA.

## Cómo se usa {#how-to-use}

### Objetivos de ahorro {#goals}

Crea un objetivo con un nombre, un activo de tu portafolio, una cantidad objetivo y, si quieres, una fecha. **Apartar** y **Recuperar** solo cambian la etiqueta: el dinero permanece en tu cuenta y todavía se puede enviar. El progreso no cuenta más que tu saldo real, y QoreX te avisa cuando el saldo tiene menos de lo que apartaste. Cuando un pago usaría dinero apartado, la revisión de Enviar nombra los objetivos afectados. No bloquea el pago.

### Calendario del dinero {#calendar}

Los próximos tres meses, día a día: el unstaking que se completa, los bloqueos de stake que terminan, los desbloqueos de vesting, tus recordatorios de pago y las fechas de tus objetivos. El unstaking sin una hora de finalización conocida aparece como **Fecha aún desconocida**. Si algo no se pudo leer de la red, el calendario dice que pueden faltar elementos.

### Recordatorios de pago {#reminders}

Programa un pago a una dirección `qor1…` o a un @handle: una vez, cada semana o cada mes, a la hora que elijas. Un día mensual que un mes corto no tiene cae en su último día. Cuando vence un pago:

- **Pagar ahora** rellena el formulario de envío. Tú mismo lo revisas y lo confirmas.
- **Ya lo pagué** lo marca como pagado solo cuando tu historial muestra un pago que coincide.
- También puedes saltarte uno, pausar el recordatorio o eliminarlo. Se ofrecen como máximo tres pagos atrasados.

QoreX nunca paga por sí solo.

### Dividir un gasto {#split}

Introduce lo que pagaste y quién lo comparte, con partes iguales o personalizadas, con o sin una parte tuya. Tras una única solicitud biométrica, QoreX crea para cada persona un enlace firmado de [solicitud de pago](/qorex/send-and-receive#payment-requests) en QOR. Un enlace sale de tu teléfono solo cuando lo compartes. **Comprobar pagos** lee la cadena para ver quién ha pagado.

### Resumen mensual {#summary}

Para la cuenta en uso: lo que recibiste y enviaste, las comisiones que pagaste, las recompensas de staking, lo que pusiste en staking, el número de transacciones y las fallidas (una transacción fallida cuesta igualmente su comisión). El resumen cubre **solo QoreChain** y lee hasta 300 entradas del historial. Si el historial no llega al inicio de un mes, el mes se marca como incompleto.

### Carteras vigiladas {#watched}

Añade una dirección para ver su saldo sin importar ninguna clave: una dirección `qor1…`, una dirección `0x…` en las redes EVM que incluye QoreX, una dirección de Solana o una dirección de Cosmos Hub, Osmosis o Celestia. Ves la moneda propia de la red y los tokens que incluye QoreX. Un saldo que no se puede leer se muestra como no disponible, nunca como cero.

### Avisos {#alerts}

Activa o desactiva cada tipo: fondos desbloqueados, recordatorios de pago y fechas de objetivos (un día antes). Tu teléfono los programa por sí mismo. Un iPhone admite hasta 60 a la vez. En Android un aviso puede llegar tarde, y QoreX vuelve a programarlos después de que el teléfono se reinicie, usando el permiso para ejecutarse al arrancar. Los avisos de QOR entrantes son las [notificaciones push](/qorex/send-and-receive#home-extras), que van aparte.

### Ayuda con un pago {#payment-help}

Elige **Envié dinero y no lo ven** o **Espero dinero y no lo veo**. Indica el hash de la transacción o elige un pago reciente, y la dirección que te dieron si la tienes. QoreX comprueba la red y dice lo que encontró, por ejemplo que el pago se completó, fue a otra dirección, falló (con el motivo), todavía no está en la cadena o no se pudo leer, con un enlace al explorador.

## Qué lee de la red {#data}

Mi dinero no añade ningún servidor propio. El calendario, el resumen, las comprobaciones de gastos divididos y la ayuda con un pago leen de los endpoints de QoreChain que la app ya usa. Una dirección vigilada se envía al servicio público de su red para leer su saldo, igual que tus propias direcciones. Un @handle de un recordatorio se busca en el registro de @handles. Consulta [Qué envía QoreX por la red](/qorex/overview#data-and-privacy).

## Cómo acceder y dónde está publicado {#how-to-access}

Mi dinero forma parte de la app gratuita QoreX, versión 1.2.6 y posteriores, de App Store y Google Play. Consulta [Qué versión está disponible en cada plataforma](/qorex/overview#versions).

## Límites {#limits}

- Solo en la app. Las extensiones de navegador y de Safari no tienen Mi dinero.
- Un objetivo de ahorro no bloquea ni mueve fondos.
- Los recordatorios no pagan nada. Si no abres y confirmas un pago, no se envía nada.
- El resumen mensual no incluye otras redes.
- Los objetivos, recordatorios y carteras vigiladas se guardan en el dispositivo. Tu frase de recuperación no los restaura.
- Quitar la cartera activa o eliminar la cuenta borra del teléfono sus recordatorios.
