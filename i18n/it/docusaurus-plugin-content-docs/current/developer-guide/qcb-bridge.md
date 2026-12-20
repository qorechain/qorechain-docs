---
slug: /developer-guide/qcb-bridge
title: "QCB: il bridge di QoreChain con light client propri"
sidebar_label: Bridge QCB
---

# QCB: il bridge di QoreChain con light client propri {#qcb}

QCB (QoreChain Bridge) sposta asset tra QoreChain ed Ethereum, Base, BNB Chain e Solana. Gli asset per cui è progettato sono ETH, USDC, USDT, WBTC, BNB e SOL. Su ciascuna di queste chain un vault custodisce le monete depositate e QoreChain emette un token bridged corrispondente.

:::caution Stato
**QCB è integrato in v3.3.0 e si apre sulla mainnet passo dopo passo tramite la governance.** Sulla mainnet è chiuso all'aggiornamento: nessuna route è aperta e nessun asset è elencato finché voti di governance separati non lo decidono. È **attivo ora sulla testnet** come software, ma anche sulla testnet ogni route è ancora `pending` con i depositi chiusi (vedi [Stato della testnet](#testnet-state)). Non inviare monete a nessun indirizzo solo perché qualcuno ti ha detto che è un vault QCB. Controlla la pagina della governance e la pagina ufficiale del bridge, mai un link ricevuto in una chat.
:::

## Cosa distingue QCB {#innovations}

- **QoreChain verifica da sola l'altra chain.** Per la route Ethereum, QoreChain esegue un proprio light client di Ethereum. Non si affida a una terza parte per sapere che un deposito è avvenuto.
- **Un comitato post-quantistico è obbligatorio.** Ogni deposito deve essere attestato anche da un comitato di validatori del bridge che firmano con ML-DSA-87. Il numero minimo di firmatari post-quantistici è un'impostazione della chain e cresce con la dimensione del comitato.
- **Due tipi di prova devono concordare.** Un deposito viene accreditato solo quando esistono sia l'attestazione del comitato sia la prova indipendente della route. Se manca una delle due, il deposito attende. Non viene mai lasciato passare.
- **Le reti esterne sono solo un fattore aggiuntivo.** Un servizio come Wormhole può essere aggiunto a una route come controllo supplementare. Non può mai sostituire il comitato né la prova propria della route.
- **I cambi di fiducia sono lenti di proposito.** Vedi [Sicurezza](#safety).

## I light client {#light-clients}

| Route | Come QoreChain verifica un deposito |
| --- | --- |
| Ethereum | Un light client a sync committee con firme BLS12-381. La ricevuta del deposito è provata con prove SSZ e Merkle rispetto a un header Ethereum finalizzato e memorizzato. |
| Base | Ancorata a Ethereum tramite lo stack OP: il deposito è provato rispetto al settlement di Base su Ethereum, letto tramite il light client di Ethereum. I depositi su Base sono quindi più lenti degli altri. |
| BNB Chain | Un light client per la fast finality di BNB Chain. |
| Solana | Il programma vault di QoreChain su Solana, vincolato alle stesse regole di attestazione post-quantistica. |

Come funziona il light client di Ethereum:

1. QoreChain memorizza header Ethereum finalizzati. Ciascuno è accettato solo se porta abbastanza firme del sync committee di Ethereum.
2. Chiunque può inviare un aggiornamento di header (`MsgUpdateEthLightClient`). La chain controlla le firme, quindi chi invia non è considerato fidato, e un aggiornamento che non fa avanzare la chain viene rifiutato.
3. Un deposito è provato rispetto a un header memorizzato: l'evento di deposito del vault deve trovarsi in un blocco finalizzato, e importo, token, destinatario e nonce devono coincidere con quanto attestato dal comitato.
4. Se Ethereum pianifica un fork che il light client non conosce, questo smette di accettare aggiornamenti oltre quel fork finché una release di QoreChain non lo conosce. Attende invece di indovinare.

Per Base, BNB Chain e Solana questa pagina descrive il progetto solo a grandi linee. Leggi i dati live delle route sulla testnet (sotto) per sapere cosa è configurato.

## Sicurezza {#safety}

- **Limiti per route.** Ogni asset ha limiti per singolo trasferimento, per giorno e per totale emesso. Sulla mainnet l'admin del bridge può solo abbassarli; alzarli oltre il tetto di governance richiede un voto.
- **Vault con timelock.** I rilasci da un vault passano un ritardo, durante il quale i guardiani possono annullarli.
- **Governance ritardata per i cambi di fiducia.** Le modifiche a route, asset e comitati sono messe in coda dietro un timelock (`172800` secondi sulla testnet, letto il 20 dicembre 2026) e si possono ispezionare mentre attendono (`qcb-pending-changes`). Fanno eccezione le modifiche dell'admin del bridge che stringono soltanto un'impostazione.
- **Circuit breaker e guardiani.** Un guardiano può fermare subito una route. Solo la governance può riaprirla.
- **Prima in entrata.** I depositi (bridging in entrata) si aprono per primi. **I trasferimenti in uscita e wQOR (QOR su altre chain) sono disattivati sulla mainnet e si aprono solo con un voto di governance dopo un audit esterno.** Il bridge ha avuto solo revisioni interne. Non ha avuto un audit esterno.

## Come funzionerà un deposito {#deposit-flow}

Questo è il flusso una volta che una route è aperta. Oggi non è aperta sulla mainnet e sulla testnet nessuna route è aperta (vedi sotto), quindi nessuno di questi passaggi è stato eseguito end to end.

1. Da un wallet sulla chain di origine, chiama il deposito del vault della route con il token, l'importo e un destinatario `qor1...`. La pagina ufficiale del bridge o il wallet costruisce questa chiamata per te.
2. Attendi la finalità sulla chain di origine. Ethereum richiede circa 13-15 minuti. Base richiede di più, perché attende la prova di settlement di Base.
3. Il comitato attesta il deposito, arriva la prova propria della route e passa una breve finestra di contestazione.
4. Il destinatario riceve un token bridged con il denom `qcb/<route>/<SYMBOL>`. Nel denom, la route e il simbolo sono segnaposto, ad esempio la route `ethereum` e il simbolo `USDC`.

Un deposito passa da pending ad attested e poi a minted. Se il destinatario non può ricevere fondi (un module account), il deposito è marcato `undeliverable` e la governance può reindirizzarlo. Se QoreChain si ferma per un aggiornamento, un deposito non va perso: è finale sulla chain di origine e viene emesso dopo la pausa.

Il prelievo è `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]`, firmato con la firma ibrida come ogni transazione sulla lane nativa. È disattivato sulla mainnet finché la governance non lo apre (vedi sopra). Se il bridge non può servire un prelievo, chi lo ha inviato viene rimborsato per intero, commissione inclusa.

## Leggere il bridge {#queries}

Comandi (`qorechaind query bridge ...`) e route REST (base `https://api-testnet.qore.host`; sulla mainnet gli stessi percorsi sull'API della mainnet, una volta che QCB vi è interrogabile):

| Cosa | CLI | REST |
| --- | --- | --- |
| Parametri | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| Route | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| Asset di una route | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Light client di Ethereum | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| Modifiche in attesa del timelock | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| Prelievi di una route | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| Un deposito o un prelievo | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| Validatori del bridge | `validators` | `GET /qorechain/bridge/v1/validators` |

L'`{id}` di un deposito è una stringa esadecimale. Parametri come le commissioni e la loro ripartizione compaiono nell'output; questa pagina non li elenca.

## Stato della testnet {#testnet-state}

Letto live da `qorechain-diana` il 20 dicembre 2026 (circa 22:35 UTC, blocco 12,210,207, versione della chain v3.3.0):

- **Route:** esistono quattro route (`ethereum`, `base`, `bsc`, `solana`, sulle reti di test pubbliche Sepolia, Base Sepolia, BSC testnet e Solana devnet). Tutte e quattro sono `pending`, con `deposits_open` e `withdrawals_open` entrambi `false`. Le loro liste di comitato sono vuote e nessun vault è impostato. **Nessuna route è aperta sulla testnet.**
- **Asset:** le liste di asset delle route `ethereum` e `solana` sono vuote.
- **Validatori del bridge:** tre validatori del bridge sono registrati per i test, ciascuno per tutte e quattro le route.
- **Prelievi:** nessuno (la lista della route `ethereum` è vuota).
- **Modifiche in attesa:** nessuna.
- **Light client di Ethereum:** `bootstrapped: true`, periodo corrente 1,445, slot finalizzato 11,839,296. L'orario di quello slot è 22:19 UTC, circa 16 minuti prima della lettura. È la distanza normale di un header finalizzato dalla testa di Ethereum, quindi il client è allineato allo stato finalizzato di Ethereum.
- **In uscita e wQOR:** i parametri della testnet hanno gli interruttori di uscita e wQOR attivi. Non fanno nulla finché ogni route è `pending` con i prelievi chiusi. Sulla mainnet entrambi sono disattivati.

## Dove è attivo {#where}

| | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Software QCB | Integrato in v3.3.0, si apre passo dopo passo tramite la governance | Attivo, route `pending` (20 dicembre 2026) |
| Route e asset | Chiusi fino ai voti di governance | Quattro route configurate, nessuna aperta |
| In uscita e wQOR | Disattivati fino ai voti di governance, dopo un audit esterno | Attivi nei parametri, nessuna route aperta |

## Limiti {#limits}

- Oggi nessuna route è aperta su nessuna delle due reti. Tutto ciò che sta sotto [Come funzionerà un deposito](#deposit-flow) è il progetto, non un trasferimento testato.
- Non c'è stato un audit esterno. Il bridge ha avuto solo revisioni interne.
- I token bridged sono crediti verso un vault su un'altra chain. La loro sicurezza dipende da quel vault e dalle regole sopra.
- Questa non è un'assicurazione, e il bridge non protegge gli asset una volta che hanno lasciato QoreChain.

Vedi anche [Bridging degli asset](/user-guide/bridging-assets), [Architettura del bridge](/architecture/bridge-architecture) e [Aggiornamento a v3.3.0](/developer-guide/upgrade-v330).
