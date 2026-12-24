---
slug: /user-guide/quantum-vault
title: Quantum Vault
sidebar_label: Quantum Vault
---

# Quantum Vault

Il Quantum Vault è una cassaforte per gli asset su QoreChain. Il tuo account è già protetto da una chiave ibrida post-quantistica. Un vault aggiunge due cose a quella chiave: tempo e separazione. Le monete in un vault non escono mai tutte in una volta. Ogni prelievo attende un ritardo che hai scelto tu, durante il quale tu (o chiunque controlli per te) può vederlo e annullarlo. Una seconda chiave, offline, può congelare il vault o trasferire tutto a un indirizzo sicuro se la chiave dell'account viene persa o rubata.

:::note Dove è attivo
**Testnet (`qorechain-diana`): attivo ora.** La proposta di governance 75 è passata l'11 dicembre 2026 e la creazione di vault è aperta. Il 20 dicembre 2026 alle 22:34 UTC, `GET /qorechain/qvault/v1/params` sull'API pubblica della testnet ha restituito `creation_enabled: true`.

**Mainnet (`qorechain-vladi`): integrato in v3.3.0, si apre sulla mainnet passo dopo passo tramite la governance.** La creazione di vault è chiusa sulla mainnet all'aggiornamento e si apre solo dopo un voto di governance separato. Il 20 dicembre 2026 alle 22:34 UTC, prima dell'aggiornamento, la stessa route sull'API della mainnet ha risposto `501 Not Implemented`, perché il modulo non era ancora nella versione in esecuzione. La mainnet esegue la v3.3.0 dal 22 dicembre 2026 (altezza 4.881.500, proposta di governance 22) e la creazione di vault vi è chiusa (`creation_enabled` è `false`, letto il 22 dicembre 2026). Leggi `creation_enabled` sulla route dei parametri per vedere lo stato attuale.
:::

---

## Cosa c'è di nuovo {#innovations}

* **Due famiglie post-quantistiche indipendenti.** La chiave del proprietario è la normale chiave ibrida dell'account (ML-DSA-87, uno schema a reticolo, più secp256k1). La chiave di recupero è SLH-DSA-SHA2-128s (FIPS 205), uno schema basato su hash che poggia su una matematica diversa. Rompere una famiglia non basta per prendere le monete.
* **Prelievi ritardati che il proprietario può annullare.** Un prelievo è prima di tutto una richiesta. Matura dopo il tuo ritardo (da 1 ora a 30 giorni, 2 giorni per impostazione predefinita) e poi paga solo la destinazione fissata nella richiesta.
* **Rubrica con un ritardo più breve.** Gli indirizzi che elenchi in anticipo possono usare un ritardo più breve (almeno 1 ora), con limiti giornalieri opzionali per asset.
* **Congelamento immediato.** La chiave del proprietario o la chiave di recupero possono congelare subito il vault.
* **Sweep di recupero.** La chiave di recupero offline sposta tutto in un solo passaggio verso un indirizzo di recupero che è stato fissato nella policy quando il vault è stato creato.
* **Secondo fattore opzionale.** Una seconda chiave SLH-DSA può essere richiesta per i prelievi grandi (sopra una soglia che imposti per asset) o per ogni azione del proprietario.
* **Un registro che nessun altro può toccare.** Le monete del vault stanno in un module account con un registro per vault. Nessun altro modulo, nessuna lane di macchina virtuale (EVM, SVM, QoreChain Native), nessun percorso IBC, nessuna chiamata cross-VM, nessuna concessione authz e nessun trasferimento semplice può muoverle. Le azioni del proprietario contano solo come messaggi di primo livello di una transazione, mai se avvolte in un altro messaggio o chiamate da un contratto.
* **La governance non può muovere le tue monete.** La governance può cambiare i parametri entro limiti fissi, mettere in pausa le nuove richieste di prelievo e allungare il ritardo degli elementi in sospeso di al massimo 7 giorni per incidente. Non ha nessun messaggio che muova, sblocchi o reindirizzi le monete di un vault, e una pausa non ferma mai il recupero.

---

## Come funziona {#how-it-works}

1. **Crea le chiavi.** La chiave del tuo account è la chiave del proprietario. Crea la chiave di recupero offline con `qorechaind tx qvault slhdsa-keygen` e annota il backup. Aggiungi una chiave di secondo fattore se vuoi.
2. **Crea il vault.** Scegli un livello (Personal, Business o Institutional), il ritardo di prelievo, una rubrica e limiti giornalieri opzionali, la modalità del secondo fattore e l'indirizzo di recupero. Firmi con la tua chiave ibrida dell'account.
3. **Deposita.** Il proprietario (o un depositante elencato nella policy) deposita monete con un messaggio di deposito. Un semplice trasferimento al modulo del vault viene rifiutato dalla chain.
4. **Richiedi un prelievo.** Indichi asset, importo e destinazione. La chain registra un elemento in sospeso e restituisce il suo `pending_id` e `executable_at`.
5. **Attendi.** Un elemento in sospeso matura solo quando valgono entrambe le condizioni: l'orario reale `executable_at` è passato e l'altezza di blocco `executable_height` è stata raggiunta. Dopo un arresto della chain, deve comunque passare un numero minimo di nuovi blocchi prima che una richiesta possa essere eseguita. Pianifica il ritardo reale.
6. **Annulla o lascia correre.** Se la richiesta è tua, non fare nulla. Se non è tua, annullala o congela il vault. La chiave del proprietario o la chiave di recupero possono fare l'una o l'altra cosa.
7. **Esegui.** Dopo la maturazione chiunque può inviare il messaggio di esecuzione (un watcher può farlo per te). Le monete vanno alla destinazione fissata al passo 4 e da nessun'altra parte.

Alcune regole che contano:

* **Modifiche alla policy.** Le modifiche più restrittive (un ritardo più lungo, una rubrica più piccola, limiti più bassi) si applicano subito, e un ritardo più lungo si applica anche a ciò che è già in sospeso. Le modifiche più permissive attendono il ritardo del vault, come un prelievo, e possono essere annullate. Con una chiave di secondo fattore, ogni modifica alla policy richiede la sua firma.
* **La policy deve sempre impostare un ritardo per la rubrica.** Il campo della policy `allowlist_delay_seconds` deve essere impostato (tra il ritardo minimo di 3,600 secondi e `delay_seconds`) anche quando la rubrica è vuota.
* **Sblocco.** La chiave di recupero sblocca subito. La chiave del proprietario sblocca solo dopo il ritardo del vault, così un ladro con la chiave del proprietario non può sbloccare e svuotare in fretta.
* **Cambio di proprietario.** La chiave di recupero può avviare un cambio di proprietario. Attende almeno 7 giorni, e almeno il ritardo di prelievo più un giorno. Il proprietario attuale può vederlo e fermarlo.
* **Emergenza quantistica.** Se si sospetta una rottura della parte classica delle firme, i guardiani impostati dalla governance possono portare i vault in una modalità solo post-quantistica. Le azioni del proprietario richiedono allora la firma del secondo fattore, e un vault che non ne ha uno agisce solo tramite la sua chiave di recupero. Un'attivazione da parte dei guardiani termina da sola dopo 7 giorni (un parametro), e la governance può terminarla prima. La chiave di recupero continua a funzionare per tutto il tempo.

I comandi, il formato del file di policy, i digest di firma e i codici di errore sono nella [guida CLI del Quantum Vault](/developer-guide/quantum-vault-cli). Le transazioni sono firmate in modo ibrido come ogni altro messaggio: vedi [Firma post-quantistica](/developer-guide/post-quantum-signing).

---

## Cosa ottiene l'attaccante con ciascun attacco {#threats}

| Situazione | Cosa può fare l'attaccante | Cosa lo ferma |
|---|---|---|
| La chiave del tuo wallet (proprietario) viene rubata | Richiedere un prelievo o una modifica della policy. Un prelievo o una policy più permissiva attende il ritardo, quindi le monete non possono essere mosse subito. | Vedi l'elemento in sospeso e lo annulli, congeli il vault o usi la chiave di recupero. Tratta una modifica della policy che non hai fatto tu con la stessa serietà di un prelievo. Se perdi anche la chiave, la chiave di recupero trasferisce tutto all'indirizzo di recupero. |
| La tua chiave di recupero viene rubata | Congelare o annullare. Trasferire all'indirizzo di recupero fissato nella policy, non a un indirizzo scelto dal ladro. Avviare un cambio di proprietario. | La destinazione dello sweep era stata fissata in anticipo. Annulli un cambio di proprietario con la tua chiave del proprietario (con la firma del secondo fattore se il vault ne ha uno). Una chiave di secondo fattore aggiunge un'ulteriore barriera. |
| La famiglia a reticolo (ML-DSA) viene rotta | La chiave del proprietario potrebbe essere falsificata. | Un'azione che richiede il secondo fattore (SLH-DSA) lo richiede ancora, e la chiave di recupero è basata su hash. I ritardi si applicano comunque. |
| La famiglia basata su hash (SLH-DSA) viene rotta | La firma di recupero o del secondo fattore potrebbe essere falsificata. | La chiave del proprietario è di un'altra famiglia. La destinazione di uno sweep resta fissata nella policy. I ritardi si applicano comunque. |
| Una destinazione malevola in una richiesta | Nessuna a posteriori: la destinazione è fissata quando si fa la richiesta. | Il ritardo ti permette di leggere la destinazione e annullare. Una rubrica con un ritardo più breve ti permette di pre-approvare i tuoi indirizzi. |
| Perdi la chiave del proprietario | Non puoi agire come proprietario. | La chiave di recupero trasferisce all'indirizzo di recupero, oppure avvia un cambio di proprietario verso una nuova chiave. |
| Governance | Cambiare parametri entro limiti fissi, mettere in pausa le nuove richieste, allungare i ritardi in sospeso di al massimo 7 giorni per incidente. | Non ha nessun messaggio che muova, sblocchi o reindirizzi le monete, e il suo indirizzo è rifiutato su ogni azione del vault. Una pausa non blocca mai il recupero. |
| Una dApp o un contratto compromesso | Non può agire per te: le azioni del proprietario contano solo come messaggi di primo livello, mai tramite authz, un contratto, una chiamata cross-VM o un altro modulo. | Le monete del vault non possono essere mosse da nessun altro modulo o lane VM. Una dApp può comunque chiederti di firmare una richiesta sbagliata, quindi leggi ciò che firmi. |

Questa tabella descrive ciò che fa il protocollo. Non è una garanzia che nessuna perdita sia possibile (vedi [Limiti](#limits)).

---

## Chiavi e backup {#keys}

| Chiave | Tipo | Dove vive | Cosa fa |
|---|---|---|---|
| Chiave del proprietario | Il tuo normale account QoreChain (ibrida ML-DSA-87 e secp256k1) | Il tuo wallet | Crea il vault, deposita, richiede prelievi, annulla, congela, cambia la policy |
| Chiave di recupero | SLH-DSA-SHA2-128s (FIPS 205), chiave pubblica di 32 byte | Offline: carta, hardware, un secondo dispositivo. Mai in un hot wallet. | Trasferisce tutto subito all'indirizzo di recupero, annulla, congela, sblocca, avvia un cambio di proprietario |
| Chiave del secondo fattore (opzionale) | SLH-DSA-SHA2-128s, una chiave diversa dalla chiave di recupero | Un secondo dispositivo | Co-firma i prelievi grandi (o tutte le azioni del proprietario) e ogni modifica alla policy |

Consigli:

* La chiave di recupero è la cosa da proteggere più di tutte. Generala offline, annotala e conserva il backup lontano dal tuo wallet.
* Fai una seconda copia del backup in un altro posto. Se perdi sia la chiave del proprietario sia la chiave di recupero, nessuno può aiutarti, noi compresi.
* Imposta l'indirizzo di recupero su un wallet che controlli e che non sia l'account del proprietario, idealmente uno freddo.
* Tieni la chiave di recupero separata dalla chiave dell'indirizzo di recupero.
* Prova la chiave di recupero una volta subito dopo aver creato il vault, firmando un digest con essa, prima di metterci valore reale.
* Non incollare mai una chiave di recupero o un mnemonico in un sito web, in una chat o in un ticket di supporto.

---

## Cosa contiene un vault {#assets}

* **Oggi il vault contiene QOR (`uqor`).** La chain accetta in linea di principio altre classi di asset (denominazioni `ibc/`, `qcb/` ed `erc20:`), ma solo quelle a cui la governance ha dato un prezzo di riferimento. Il 20 dicembre 2026 solo `uqor` ne aveva uno sulla testnet, quindi solo `uqor` può essere depositato lì.
* Se e quando altri asset vengano aggiunti è una decisione di governance, non una promessa.

---

## Limiti del modulo {#module-limits}

* Fino a 20 vault per proprietario.
* Fino a 16 elementi in sospeso per vault.
* Fino a 32 asset diversi per vault.
* Ritardo di prelievo: da 1 ora a 30 giorni (2 giorni per impostazione predefinita). Ritardo del cambio di proprietario: almeno 7 giorni.
* I tre livelli (Personal, Business, Institutional) differiscono nei parametri on-chain che si applicano a ciascuno, per esempio quanti indirizzi contiene la rubrica (20, 100 e 500 sulla testnet il 20 dicembre 2026). I nomi dei livelli sono quelli che la CLI accetta: `personal`, `business`, `institutional`. Leggi `GET /qorechain/qvault/v1/params` sulla rete che usi per i valori attuali.

---

## Limiti che dovresti conoscere {#limits}

* **La protezione termina quando le monete lasciano QoreChain.** Un vault protegge le monete finché sono al suo interno. Una volta che un prelievo viene eseguito e le monete vanno altrove (un altro account, un'altra chain, un exchange), il vault non le protegge più.
* **Perdere sia la chiave del proprietario sia la chiave di recupero fa perdere l'accesso.** Non esiste un reset, e nessuno può ripristinare un vault per te.
* **Solo revisioni interne.** Il vault ha avuto revisioni interne. Non ha ancora avuto un audit esterno.
* **Non è un'assicurazione.** Nulla ti risarcisce di una perdita.
* **Non è custodia.** Le chiavi le tieni tu. QoreChain non detiene né gestisce le tue monete per te.
* Un ritardo ti protegge solo se qualcuno guarda. Controlla il tuo vault (vedi la guida CLI) o usa un watcher.
* Beta. I parametri, compresi gli asset accettati, possono cambiare tramite la governance.

---

## FAQ {#faq}

**Mi serve un vault per essere al sicuro?**
No. Ogni account QoreChain usa già una chiave ibrida post-quantistica. Un vault serve per le monete che vuoi tenere più a lungo, con un ritardo e una seconda chiave.

**Posso fare un prelievo più veloce?**
Solo cambiando la policy (che attende il ritardo se la allenta), oppure tramite la rubrica, il cui ritardo può essere breve fino a 1 ora. Non puoi saltare il ritardo.

**Perché il mio elemento in sospeso non è stato eseguito anche se il tempo è passato?**
Devono essere raggiunti sia l'orario sia un'altezza minima di blocco. Controlla `executable_at` ed `executable_height` sull'elemento in sospeso e attendi il ritardo reale.

**Perché il vault rifiuta il mio file di policy?**
Una causa comune è un `allowlist_delay_seconds` mancante. Deve essere impostato tra 3,600 e `delay_seconds` anche con una rubrica vuota. Un'altra è un ritardo del cambio di proprietario inferiore al ritardo di prelievo più un giorno.

**Chi può eseguire un prelievo maturato?**
Chiunque. Le monete vanno comunque solo alla destinazione fissata nella richiesta.

**La governance può prendere le mie monete?**
No. La governance non ha nessun messaggio che muova, sblocchi o reindirizzi le monete del vault. Può mettere in pausa le nuove richieste e allungare i ritardi in sospeso di al massimo 7 giorni per incidente. Una pausa non blocca mai il recupero.

**Un vault mi protegge se la chain viene attaccata?**
Protegge dai casi della [tabella delle minacce](#threats). Non trasforma un rischio in una certezza. Leggi [Limiti](#limits).

**Dove posso provarlo?**
Sulla testnet, con QOR di test. Vedi la [guida CLI del Quantum Vault](/developer-guide/quantum-vault-cli). I ritardi sono in tempo reale (almeno un'ora), quindi pianifica di conseguenza una sessione.

**È attivo sulla mainnet?**
È integrato in v3.3.0 e si apre sulla mainnet passo dopo passo tramite la governance. La creazione è chiusa all'aggiornamento. Controlla `creation_enabled` sulla route dei parametri della mainnet.
