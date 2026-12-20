---
slug: /qorex/whats-new-129
title: QoreX 1.2.9
sidebar_label: Novità della 1.2.9
---

# QoreX 1.2.9 {#whats-new-129}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

Queste modifiche sono nell'app QoreX 1.2.9 (iOS e Android), nell'estensione 0.4.9 (Chrome e Firefox) e in Safari 1.8.6. Vanno insieme a QoreChain v3.3.0.

## Chiave di cifratura ML-KEM {#kem}

Puoi pubblicare una chiave pubblica di cifratura ML-KEM-1024 per il tuo account, sostituirla o ritirarla. Gli altri la usano per inviarti dati che solo tu puoi aprire. Non firma nulla e non può spostare fondi. La chiave viene ricavata dalla tua frase di recupero, quindi non esiste un backup separato.

Passaggi, schermate, errori e regola di derivazione si trovano in [Registro delle chiavi ML-KEM: QoreX 1.2.9](/developer-guide/kem-keys#qorex). Il registro delle chiavi ML-KEM è attivo sulla mainnet dalla v3.2.5; gli account multisig possono avere una chiave KEM dalla v3.3.0. Gli account Ledger e multisig non hanno una schermata ML-KEM nella 1.2.9.

## Conferma una tantum della chiave {#pop}

La rete ora richiede una prova di possesso quando viene registrata una chiave post-quantistica (vedi [Registrazione delle chiavi](/developer-guide/key-registration)). I nuovi account la forniscono alla registrazione. Se la tua chiave post-quantistica è stata registrata prima che la rete lo richiedesse, QoreX la conferma per te, una sola volta, subito prima della tua prossima transazione, quando la rete attiva il requisito.

* La schermata di revisione la mostra come conferma una tantum della chiave, con la sua commissione (0,0825 QOR, gas fisso 550.000).
* È una piccola transazione separata, inviata per prima. Poi parte la tua transazione.
* Dopo, non viene aggiunto più nulla. Gli account già confermati e i nuovi account non vedono nulla.
* Se la conferma viene inviata ma non confermata in tempo (per esempio durante una pausa della rete), QoreX lo dice e non invia altro. Il tentativo successivo controlla di nuovo.

## Autorizzazioni leggibili per le chiavi collegate {#linked}

Quando un sito chiede a una chiave di wallet collegata (in stile Phantom o MetaMask, collegata a un account QoreChain) di firmare un testo "QoreChain authorization v1" o la sua forma EIP-712, QoreX mostra di che cosa si tratta: un'autorizzazione di spesa per quell'account su quella rete, entro i limiti della chiave, con i dettagli presi dal testo. Serve un secondo tocco.

* Se il sito non ha fornito dettagli (solo permesso), QoreX aggiunge che il sito non ha descritto cosa fa.
* Se l'account non è uno degli account di questo wallet, QoreX lo dice.
* Un'autorizzazione per un'altra rete, o un testo che inizia come una di esse ma non è nella forma esatta, viene rifiutato prima che si apra qualsiasi finestra. Un digest nudo di 32 byte non viene mai firmato.

Le chiavi di wallet collegate (account astratti) sono per ora disattivate sulla mainnet. Questa finestra è integrata e si aprirà tramite governance, quindi non si applica ancora alla mainnet. Vedi [Account Abstraction](/developer-guide/account-abstraction).
