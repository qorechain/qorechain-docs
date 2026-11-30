---
slug: /qorex/getting-started
title: Guida introduttiva a QoreX
sidebar_label: Guida introduttiva
sidebar_position: 2
---

# Guida introduttiva a QoreX

L'**app mobile QoreX** (iOS e Android) è il wallet completo di QoreChain nella tua tasca. È pensata per chi vuole detenere e inviare QOR, fare staking, pagare le persone tramite @handle, detenere asset su altre reti e avere un piano di recupero che non dipenda da un'azienda. Questa pagina illustra l'installazione dell'app e la creazione, il ripristino o il collegamento del tuo wallet. Per il wallet desktop, consulta [Estensione del browser](/qorex/browser-extension); per l'intera famiglia, consulta la [panoramica](/qorex/overview).

## Innovazioni {#innovations}

- **Chiavi che non lasciano mai il dispositivo.** Le 24 parole vengono generate sul telefono e sigillate in un vault protetto dall'hardware e vincolato ai dati biometrici (Secure Enclave su iOS, StrongBox su Android). La firma richiede sempre il tuo dato biometrico o il PIN.
- **Lane nativa con firma ibrida.** Ogni trasferimento nativo di QOR viene firmato due volte: con una chiave classica e con ML-DSA-87 (FIPS 204).
- **Chiave ML-DSA-87 dalle stesse 24 parole.** `SHAKE256("qorechain:pqc:v1|" + address + "|" + mnemonic)` la deriva in modo deterministico, quindi non serve un secondo backup. La derivazione è pubblicata in [QoreSign](/qoresign/overview). La chiave viene registrata on-chain automaticamente con la tua prima transazione.
- **Un controllo dopo ogni broadcast.** Il wallet legge la transazione confermata e ti avvisa se manca il livello ML-DSA-87.
- **Finestra di accesso EVM.** QoreX apre, mostra e chiude la finestra che permette a un account in stile Ethereum di inviare sulla lane EVM. Vedi [Sicurezza e recupero](/qorex/security-and-recovery#evm-window).
- **@handle con pinning.** Due firme legano un nome a un indirizzo; il primo indirizzo risolto viene fissato (pinned) e un cambiamento silenzioso viene segnalato.
- **Recupero senza un'azienda.** Recupero sociale (quote cifrate, 2 su 3, timelock di 48 ore), Legacy (un dead-man's switch sui tuoi guardiani) e collegamento dei dispositivi. Vedi [Sicurezza e recupero](/qorex/security-and-recovery).
- **Primo avvio con uno scopo.** Dopo il breve tour, QoreX chiede **Cosa vuoi fare per prima cosa?** e ti accompagna, con anche una breve verifica che la tua frase di recupero sia scritta correttamente. Vedi [Primo avvio](#first-run).
- **La protezione del mio denaro.** Un'unica schermata che controlla il backup, il test di recupero, i guardiani, i siti collegati e le autorizzazioni permanenti. Vedi [Sicurezza e recupero](/qorex/security-and-recovery).
- **Q-Day Scanner.** Un report di esposizione per qualsiasi indirizzo Bitcoin o Ethereum. Per un indirizzo Bitcoin, QoreX interroga un servizio gestito da terzi, che vede l'indirizzo e il tuo indirizzo IP, e solo dopo che hai accettato.
- **Push e widget con un'impronta ridotta.** Il push comunica al server solo i tuoi indirizzi pubblici, e la notifica dice soltanto «QOR received». Il widget mostra il saldo in QOR dell'account in uso.

## Come accedere {#how-to-access}

:::note Disponibilità mobile
- **Android**: Google Play (Android 7.0 o successivo): https://play.google.com/store/apps/details?id=network.qore.qorex
- **iOS**: l'App Store (iOS 15.1 o successivo): https://apps.apple.com/us/app/qorex-wallet/id6791256626
:::

Le versioni attuali sono elencate in [Quale versione è attiva dove](/qorex/overview#versions): l'app iOS e Android è la 1.2.6. L'app è gratuita e non richiede un account. La mainnet `qorechain-vladi` è l'impostazione predefinita; **Impostazioni → Usa la testnet (sviluppatori)** passa a `qorechain-diana`. L'invio e lo staking pagano la normale commissione di rete (soglia minima 0,1 uqor per gas). L'app è disponibile in 10 lingue, incluso l'arabo con layout da destra a sinistra, e segue la lingua del telefono.

## Come usarlo {#how-to-use}

I passaggi seguenti riguardano la configurazione di un wallet. Per l'uso quotidiano, consulta [Invia e ricevi](/qorex/send-and-receive), [Portfolio e staking](/qorex/portfolio-and-staking), [Sicurezza e recupero](/qorex/security-and-recovery) e il [Browser dApp](/qorex/dapp-browser).

## Prima di iniziare: proteggi il tuo dispositivo

Un wallet QoreX può essere creato o importato solo quando il dispositivo ha configurato un **fattore di sblocco forte**. Questo è ciò che protegge le tue chiavi nel vault hardware. È valido uno qualsiasi dei seguenti:

- **iOS** - Face ID o Touch ID.
- **Android** - un dato biometrico di Classe 3 (impronta digitale, iride o sblocco facciale 3D) **oppure** un blocco schermo del dispositivo (PIN, sequenza o password).

:::note Sblocco facciale 2D su Android
Lo sblocco facciale 2D basato su fotocamera (presente su alcuni dispositivi, ad esempio certi modelli Samsung) è considerato un dato biometrico *debole*. Se è l'unico disponibile, QoreX si affida al **PIN / sequenza** sottostante - e il pannello di sistema lo propone automaticamente, quindi resti comunque coperto.
:::

Se non è registrato alcun fattore forte, i pulsanti di creazione/importazione restano disattivati e la schermata spiega cosa attivare. Configura Face ID, un'impronta digitale o un blocco schermo nelle impostazioni di sistema, quindi torna a QoreX.

## Primo avvio

L'app si apre sulla schermata di onboarding **solo quando sul dispositivo non esiste alcun wallet**. Una volta creato un wallet, ogni avvio successivo va direttamente alla scheda Home (Wallet). La visualizzazione dei saldi non richiede alcun dato biometrico; **firmare una transazione lo richiede sempre**.

Hai tre modi per configurare il wallet:

### 1. Crea un nuovo wallet

1. Tocca **Crea un nuovo portafoglio**.
2. QoreX genera una **frase di recupero di 24 parole** sul tuo dispositivo (entropia a 256 bit), la sigilla direttamente nel vault protetto dall'hardware e vincolato ai dati biometrici, e deriva la tua identità QoreChain - coin type 118, un indirizzo `qor1…` (i tuoi account ETH e SOL derivano dallo stesso seed). **L'app non ti mostra la frase mentre crea il wallet.**
3. **Rivela la frase e scrivila subito:** apri **Impostazioni → Sicurezza → Mostra la frase di recupero**, conferma con i dati biometrici o con il PIN del dispositivo e copia le 24 parole su carta, in ordine. Conservale offline. Questa frase è l'**unico** modo per recuperare il tuo wallet se perdi il dispositivo.
4. Controlla ciò che hai scritto: nella schermata che mostra la tua frase, tocca **Verifica il mio backup** e digita le tre parole richieste (vedi [La verifica del backup](#backup-check)).
5. Se vuoi, configura il [recupero sociale](/qorex/security-and-recovery#social-recovery). Nota che la scheda **Stato del backup** nella Home tiene traccia solo del recupero sociale. Se la frase che hai scritto è stata verificata lo mostra **La protezione del mio denaro**.

:::danger Esegui subito il passaggio 3 - non fare affidamento su un promemoria
Poiché l'app non mostra la frase mentre crea il wallet, è facile proseguire senza aver mai scritto la frase. **Fallo prima di ricevere o inviare qualsiasi cosa.** Se perdi o disinstalli l'app, o perdi il telefono, senza la frase scritta o un [recupero sociale](/qorex/security-and-recovery#social-recovery) configurato, nessuno - inclusa QoreChain Association - potrà recuperare i tuoi fondi.
:::

:::caution La tua frase di recupero è tutto
Chiunque possieda le tue 24 parole controlla i tuoi fondi, e nessuno - inclusa QoreChain Association - può recuperarli per te. Non digitare mai la tua frase su un sito web, non condividerla e non conservarla in uno screenshot o in una nota su cloud. **Disinstallare QoreX elimina le chiavi memorizzate su quel dispositivo** - senza la tua frase scritta (o il [recupero sociale](/qorex/security-and-recovery#social-recovery) configurato in anticipo), una disinstallazione significa perdita permanente dell'accesso. Esegui il backup prima di finanziare il wallet, non dopo.
:::

### 2. Ripristina un wallet esistente {#2-restore-an-existing-wallet}

1. Tocca **Ripristina un portafoglio esistente**.
2. Scegli **Frase di recupero** (se hai scritto le tue 24 parole) oppure **Recupero sociale** (se hai configurato dei guardiani e non hai più la frase - vedi [Recupero sociale](/qorex/security-and-recovery#social-recovery)).
3. Per il percorso con la frase di recupero: digita le tue 24 parole in ordine. QoreX normalizza maiuscole/minuscole e spazi superflui, verifica la frase e ti segnala chiaramente se una parola non è corretta, invece di mostrare un errore generico.
4. QoreX ri-deriva gli stessi indirizzi - il tuo wallet appare identico su qualsiasi dispositivo.

:::note Gli account aggiuntivi tornano uno alla volta
Il ripristino dalla frase riporta l'**Account 1**. Se nel vecchio wallet usavi più account, tocca **Aggiungi un account** (Impostazioni → I tuoi account) per recuperare i successivi - derivano dalla stessa frase, quindi riappaiono agli stessi indirizzi. Gli account in stile Ethereum si aggiungono con **Aggiungi un account Ethereum (coin 60)**; vedi [Ripristinare una frase da MetaMask o dalla Dashboard](#restore-dashboard). Aggiungili nello stesso ordine in cui li avevi creati nel vecchio wallet: gli account sono numerati per slot, e un ordine diverso su un nuovo dispositivo può dare un account diverso in uno slot.
:::

### 3. Collega da un altro dispositivo

Se hai già QoreX su un altro telefono o tablet, puoi trasferire il wallet **senza server e senza digitare nulla** - vedi [Collega un nuovo dispositivo](/qorex/security-and-recovery#link-device). Scegli **Collega da un altro dispositivo** sul nuovo dispositivo per iniziare.

## Primo avvio: Cosa vuoi fare per prima cosa? {#first-run}

Una volta per wallet, dopo il breve tour, QoreX chiede **Cosa vuoi fare per prima cosa?** Scegli uno dei tre obiettivi, oppure tocca **Salta per ora**. Puoi riaprirlo in seguito da **Impostazioni → Cosa vuoi fare?** Funziona allo stesso modo su mainnet e testnet (sulla testnet i QOR non hanno valore).

| Obiettivo | In cosa ti accompagna QoreX |
|---|---|
| **Voglio ricevere denaro** | Scegli la moneta che vuoi ricevere, vedi l'indirizzo giusto come codice QR con un avviso di inviare solo quella moneta su quella rete, poi **Crea un link di pagamento** (i link di pagamento chiedono QOR su QoreChain). Vedi [Richieste di pagamento](/qorex/send-and-receive). |
| **Voglio inviare denaro** | **Aggiungi fondi**: il tuo indirizzo QoreChain e il codice QR. **Ottieni un @handle** (oppure vedi quello che hai). **Il tuo primo pagamento**: la commissione, circa quanto è (e la commissione una tantum di registrazione della chiave post-quantistica, se il tuo account non ne ha ancora registrata una), poi **Fai il mio primo pagamento**. Vedi l'importo esatto prima di firmare. |
| **Voglio tenere al sicuro le mie cripto** | **Il tuo indirizzo di deposito**; **Configura il recupero** con i [guardiani](/qorex/security-and-recovery#social-recovery), che non vedono mai la tua frase; poi **Verifica il mio backup**, che mostra se il tuo backup è stato verificato e ti porta alla frase per controllarlo. |

Nell'estensione del browser, la stessa domanda compare dopo che crei o importi un wallet; lì l'obiettivo di sicurezza è l'indirizzo di deposito e la verifica del backup, e gli @handle si rivendicano nell'app. Vedi [Crea o ripristina un wallet](/qorex/browser-extension#wallet).

### La verifica del backup {#backup-check}

La verifica del backup è un breve quiz: QoreX chiede **tre parole della tua frase di recupero**, in posizioni casuali, e tu le digiti come le hai scritte.

- Nell'**app**: apri **Impostazioni → Sicurezza → Mostra la frase di recupero**, conferma con i dati biometrici o il PIN del dispositivo, scrivi le parole, poi tocca **Verifica il mio backup**. Se una parola non corrisponde, confrontala con il tuo foglio e riprova; **Mostra di nuovo la frase** ti riporta alle parole, e **Verifica più tardi** lascia la schermata. Quando superi la verifica, QoreX registra solo che è stata fatta e quando.
- Nell'**estensione**: la verifica segue la schermata che mostra la nuova frase. In seguito **Verifica il mio backup** chiede la password e non mostra la frase.
- **La protezione del mio denaro** ha **Testa la mia frase di recupero**, che chiede tre parole allo stesso modo. Le parole vengono confrontate sul tuo dispositivo; nulla di ciò che digiti viene conservato o inviato.

## Più wallet su un solo dispositivo {#several-wallets}

Ogni wallet ha la **propria frase di recupero**. Puoi tenerne diversi su un solo telefono - ad esempio il tuo wallet principale e uno ripristinato da un altro servizio - e passare dall'uno all'altro con un tocco.

- **Mobile:** Impostazioni → **Wallet** elenca i wallet presenti su questo telefono. Tocca un wallet per renderlo attivo - l'intera app passa a quello (nulla si sposta on-chain). **Aggiungi un wallet** ti permette di crearne uno nuovo, ripristinarne uno dalla sua frase di recupero o collegarne uno da un altro dispositivo; i wallet che hai già restano. Ripristinare una frase già presente sul telefono equivale a passare a quel wallet.
- **Estensione:** la schermata **Wallet** del popup fa lo stesso, con **una sola password** per tutti. Aggiungere o rimuovere un wallet richiede la password una volta, per risigillare il vault, e disattiva lo sblocco con passkey (riattivalo dalla schermata iniziale).
- **Rimuovere un wallet** (*Rimuovi da questo telefono* / *Rimuovi da questo browser*) elimina la chiave di quel wallet dal dispositivo. I tuoi fondi restano on-chain, ma solo la sua frase di recupero può riportarlo - scrivila prima.

## Ripristinare una frase da MetaMask o dalla Dashboard {#restore-dashboard}

Per impostazione predefinita QoreX deriva il tuo indirizzo `qor1…` da una frase di recupero sul coin type **118**. Una frase usata per la prima volta in MetaMask - o in un wallet creato sulla Dashboard di QoreChain - mantiene i suoi QOR a un indirizzo **in stile Ethereum** (coin type **60**), quindi ripristinarla mostra un **Account 1** vuoto. Non è andato perso nulla; aggiungi l'account in stile Ethereum:

1. Aggiorna QoreX alla versione attuale dal tuo store.
2. **Aggiungi un wallet** (Impostazioni → Wallet → *Aggiungi un wallet* → *Ripristina un portafoglio esistente*) e inserisci la frase. Il tuo wallet esistente resta dov'è. Nell'estensione: **Wallet** → ripristina.
3. Apri Impostazioni → **I tuoi account** e tocca **Aggiungi un account Ethereum (coin 60)**. Il primo tocco aggiunge l'account all'indice 0 - lo stesso indirizzo `0x…` che MetaMask mostra per quelle parole, e la stessa chiave del tuo indirizzo QoreChain `qor1…` per quell'account. I tuoi QOR sono lì.
4. Passa a quell'account (è etichettato *Ethereum · coin 60*). Da lì puoi inviare, fare staking e riscuotere. Il primo invio registra anche la chiave ML-DSA-87 di quell'account, il che comporta una piccola commissione una tantum.

Un account in stile Ethereum non ha un @handle (gli handle si rivendicano su un account QoreChain `qor1…` al coin type 118), e i siti web firmano con esso tramite `signAndBroadcast` anziché `signDirect`. È anche il tipo di account per cui la [finestra di accesso EVM](/qorex/security-and-recovery#evm-window) è importante: MetaMask firma con la stessa chiave, quindi le transazioni di MetaMask possono spostarne i QOR una volta aperta una finestra. Ogni tocco su **Aggiungi un account Ethereum (coin 60)** aggiunge l'indice successivo.

## Orientarsi {#find-your-way}

- **Ricerca** - la lente in alto nella Home cerca schermate («stake»), monete («USDC»), persone (un @handle o un indirizzo), memo e l'inizio di un hash di transazione; digitando un @handle o un indirizzo `qor1…` viene proposto direttamente **Invia QOR a …**.
- **Tour** - la prima volta che un wallet si apre sulla Home, cinque brevi schede spiegano cosa fa QoreX e dove si trovano le cose. Viene eseguito una sola volta; rivedilo da Impostazioni → **Rivedi il tour**. Dopo viene [Cosa vuoi fare per prima cosa?](#first-run).
- **Impostazioni** contiene anche **Richieste di pagamento**, **Paga una richiesta**, **Contatti**, **La protezione del mio denaro**, **Assistenza** e **Cosa vuoi fare?** (e, solo sulla testnet, l'invio a un'altra chain e la schermata del QoreChain Bridge - vedi [Funzionalità della testnet](/qorex/testnet-features)).
- **I miei soldi** (app, dalla 1.2.6) - nelle Impostazioni e come scheda sotto i tuoi asset: obiettivi, calendario, promemoria di pagamento, divisione delle spese, riepilogo mensile, wallet osservati, avvisi e aiuto con i pagamenti. Vedi [I miei soldi](/qorex/my-money).
- **Modalità sviluppatore** - un interruttore nelle Impostazioni, disattivato per impostazione predefinita. Quando è attivo, nella barra inferiore compare una scheda **Sviluppo** con l'icona `</>`. Vedi [Modalità sviluppatore](/qorex/developer-mode).
- **Blocco automatico** - dopo un po' di inattività QoreX chiede di nuovo il dato biometrico o il PIN; imposta l'intervallo (1, 5, 15, 30, 60 o 240 minuti, predefinito 15) con **Blocca automaticamente dopo** in Impostazioni → Sicurezza.
- **Stato della rete** - se l'ultimo blocco della chain ha più di un minuto, o la rete non è raggiungibile, un banner lo segnala.

## Facoltativo: rivendica un @handle

Dopo la creazione del wallet puoi rivendicare un **@handle** univoco (ad esempio `@liviu`) in modo che le persone possano inviarti fondi usando il tuo nome invece di un indirizzo `qor1…`. La rivendicazione richiede un [account con accesso effettuato](/qorex/account-and-dashboard#sign-in) e avviene **nell'app mobile** (l'estensione del browser ti rimanda lì). È facoltativa e può essere saltata - il tuo wallet non dipende mai da essa. Un handle è associato a un indirizzo specifico piuttosto che al wallet nel suo insieme, il che diventa rilevante quando hai più di un account - vedi [Più account da una sola frase](/qorex/account-and-dashboard#accounts) e [@handle](/qorex/account-and-dashboard#handle).

## Lingua

QoreX è disponibile in dieci lingue - inglese, rumeno, tedesco, spagnolo, francese, italiano, turco, arabo, giapponese e coreano - e segue automaticamente la lingua del telefono, ripiegando sull'inglese per tutto il resto. Puoi sostituire la lingua rilevata in qualsiasi momento da **Impostazioni → Lingua**; scegliendo l'arabo l'interfaccia passa anche alla modalità da destra a sinistra.

## Prossimi passi

- [Invia e ricevi](/qorex/send-and-receive) - effettua il tuo primo trasferimento con firma ibrida.
- [Sicurezza e recupero](/qorex/security-and-recovery) - configura il recupero sociale per non restare mai bloccato fuori dal wallet.
- [Portfolio e staking](/qorex/portfolio-and-staking) - monitora gli asset e guadagna ricompense di staking.

## Dove è pubblicata {#where-published}

| Store | Scheda | Link |
|---|---|---|
| App Store (iOS) | **QoreX** | [apps.apple.com](https://apps.apple.com/us/app/qorex-wallet/id6791256626) |
| Google Play (Android) | `network.qore.qorex` | [play.google.com](https://play.google.com/store/apps/details?id=network.qore.qorex) |

Il codice sorgente dell'app mobile non è pubblico. Installa sempre dalla scheda ufficiale.

## Limiti e problemi noti {#limits}

- **Lo swap non è disponibile**: è disattivato finché non esiste liquidità nei pool, e non è mostrato su iOS.
- **I firmatari collegati** (Phantom o MetaMask come chiave collegata con limiti di spesa) non sono ancora disponibili all'interno di QoreX.
- **Solo testnet:** l'invio a un'altra chain via IBC, la schermata del QoreChain Bridge e Solana su QoreChain. Vedi [Funzionalità della testnet](/qorex/testnet-features).
- **L'app non mostra la frase mentre crea il wallet.** Rivelala subito da Impostazioni → Sicurezza. La scheda Stato del backup tiene traccia solo del recupero sociale; **La protezione del mio denaro** mostra se il tuo backup è stato verificato.
- **I trasferimenti EVM e SVM non sono coperti dalla firma ibrida.** Una transazione EVM porta solo una firma secp256k1 e richiede una finestra di accesso aperta; i trasferimenti su reti esterne sono solo classici.
- **Il push** è solo per la mainnet; su iPhone consideralo best effort.
- Un wallet perso senza frase scritta e senza recupero sociale non può essere recuperato da nessuno.
