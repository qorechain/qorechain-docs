---
slug: /qorex/my-money
title: "I miei soldi"
sidebar_label: I miei soldi
---

# I miei soldi

**I miei soldi** è un centro nell'app QoreX (iPhone e Android, dalla **1.2.6**) per pianificare cosa fai con i tuoi fondi: obiettivi di risparmio, un calendario di ciò che si sblocca e di ciò che scade, promemoria di pagamento, la divisione di una spesa, un riepilogo mensile, wallet osservati, avvisi e aiuto con un pagamento che non compare. Aprilo dalle **Impostazioni** o dalla scheda **I miei soldi** sotto i tuoi asset nella schermata iniziale. Le estensioni per browser e Safari non lo hanno.

## Innovazioni {#innovations}

- **Una pianificazione che resta sul telefono.** Obiettivi, promemoria e riepiloghi sono conservati sul tuo dispositivo. Nessun server viene a conoscere i tuoi obiettivi, né quando e chi intendi pagare.
- **Obiettivi che non spostano mai monete.** Un obiettivo di risparmio è un'etichetta su un saldo che già possiedi. QoreX ti avvisa prima che un pagamento usi soldi che hai messo da parte.
- **Promemoria che non possono pagare da soli.** Un promemoria compila solo il modulo di invio. Controlli il pagamento e lo confermi con la tua biometria, come per qualsiasi altro invio.
- **"Pagato" significa che lo dice la chain.** Un promemoria o una quota di una spesa divisa risulta pagato solo quando QoreX trova il pagamento corrispondente on-chain.
- **Promemoria programmati dal telefono stesso.** Non è coinvolto alcun server push, e un avviso non mostra mai un importo o un indirizzo sulla schermata di blocco.
- **Altri wallet senza le loro chiavi.** Puoi osservare un indirizzo e vederne il saldo. QoreX non ne detiene alcuna chiave e non può inviare da esso.
- **Controlli fissi per un pagamento mancante.** La schermata di aiuto fa alcune domande, legge la rete e dà una risposta chiara. Non è un assistente IA.

## Come si usa {#how-to-use}

### Obiettivi di risparmio {#goals}

Crea un obiettivo con un nome, un asset del tuo portafoglio, un importo da raggiungere e, se vuoi, una data. **Metti da parte** e **Riprendi** cambiano solo l'etichetta: i soldi restano nel tuo account e possono ancora essere inviati. L'avanzamento non conta più del tuo saldo reale, e QoreX ti dice quando il saldo contiene meno di quanto hai messo da parte. Quando un pagamento userebbe soldi messi da parte, la revisione dell'invio indica gli obiettivi interessati. Non blocca il pagamento.

### Calendario dei soldi {#calendar}

I prossimi tre mesi, giorno per giorno: unstaking che si completano, blocchi di stake che terminano, sblocchi di vesting, i tuoi promemoria di pagamento e le date degli obiettivi. Un unstaking senza un momento di completamento noto è elencato come **Data non ancora nota**. Se qualcosa non è stato letto dalla rete, il calendario dice che alcune voci potrebbero mancare.

### Promemoria di pagamento {#reminders}

Imposta un pagamento a un indirizzo `qor1…` o a un @handle: una volta, ogni settimana o ogni mese, all'orario che scegli. Un giorno mensile che un mese corto non ha cade nel suo ultimo giorno. Quando un pagamento è in scadenza:

- **Paga ora** compila il modulo di invio. Lo controlli e lo confermi tu.
- **L'ho pagato** lo segna come pagato solo quando la tua cronologia mostra un pagamento corrispondente.
- Puoi anche saltarne uno, mettere in pausa il promemoria o eliminarlo. Vengono proposti al massimo tre pagamenti mancati.

QoreX non paga mai da solo.

### Dividere una spesa {#split}

Inserisci quanto hai pagato e chi divide la spesa, con quote uguali o personalizzate, con o senza una quota tua. Dopo un'unica richiesta biometrica, QoreX crea per ogni persona un link di [richiesta di pagamento](/qorex/send-and-receive#payment-requests) firmata in QOR. Un link lascia il tuo telefono solo quando lo condividi. **Controlla pagamenti** legge la chain per vedere chi ha pagato.

### Riepilogo mensile {#summary}

Per l'account in uso: cosa hai ricevuto e inviato, le commissioni pagate, le ricompense di staking, cosa hai messo in staking, il numero di transazioni e quelle fallite (una transazione fallita costa comunque la sua commissione). Il riepilogo copre **solo QoreChain** e legge fino a 300 voci di cronologia. Se la cronologia non arriva all'inizio di un mese, il mese è segnato come incompleto.

### Wallet osservati {#watched}

Aggiungi un indirizzo per vederne il saldo senza importare alcuna chiave: un indirizzo `qor1…`, un indirizzo `0x…` sulle reti EVM incluse in QoreX, un indirizzo Solana, oppure un indirizzo Cosmos Hub, Osmosis o Celestia. Vedi la moneta della rete e i token inclusi in QoreX. Un saldo che non può essere letto è mostrato come non disponibile, mai come zero.

### Avvisi {#alerts}

Attiva o disattiva ogni tipo: fondi sbloccati, promemoria di pagamento e date degli obiettivi (un giorno prima). È il tuo telefono stesso a programmarli. Un iPhone ne tiene fino a 60 alla volta. Su Android un avviso può arrivare in ritardo, e QoreX li reimposta dopo il riavvio del telefono, usando il permesso di esecuzione all'avvio. Gli avvisi per i QOR in arrivo sono le [notifiche push](/qorex/send-and-receive#home-extras), separate.

### Aiuto con un pagamento {#payment-help}

Scegli **Ho inviato soldi e non li vedono** oppure **Aspetto dei soldi e non li vedo**. Fornisci l'hash della transazione o scegli un pagamento recente, e l'indirizzo che ti è stato dato, se ce l'hai. QoreX controlla la rete e dice cosa ha trovato, per esempio che il pagamento è andato a buon fine, è andato a un indirizzo diverso, è fallito (con il motivo), non è ancora on-chain o non è stato possibile leggerlo, con un link all'explorer.

## Cosa legge dalla rete {#data}

I miei soldi non aggiunge alcun server proprio. Il calendario, il riepilogo, i controlli sulle spese divise e l'aiuto con i pagamenti leggono dagli endpoint QoreChain che l'app già usa. Un indirizzo osservato viene inviato al servizio pubblico della sua rete per leggerne il saldo, come avviene per i tuoi indirizzi. Un @handle in un promemoria viene cercato nel registro degli @handle. Vedi [Cosa invia QoreX in rete](/qorex/overview#data-and-privacy).

## Come accedervi e dove è pubblicato {#how-to-access}

I miei soldi fa parte dell'app gratuita QoreX, versione 1.2.6 e successive, dall'App Store e da Google Play. Vedi [Quale versione è attiva dove](/qorex/overview#versions).

## Limiti {#limits}

- Solo nell'app. Le estensioni per browser e Safari non hanno I miei soldi.
- Un obiettivo di risparmio non blocca né sposta fondi.
- I promemoria non pagano nulla. Se non apri e confermi un pagamento, non viene inviato nulla.
- Il riepilogo mensile non include altre reti.
- Obiettivi, promemoria e wallet osservati sono conservati sul dispositivo. La tua frase di recupero non li ripristina.
- La rimozione del wallet attivo o l'eliminazione dell'account cancella i suoi promemoria dal telefono.
