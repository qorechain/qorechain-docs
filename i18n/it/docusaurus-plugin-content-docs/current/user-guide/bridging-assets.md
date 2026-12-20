---
slug: /user-guide/bridging-assets
title: Trasferimento di Asset tramite Bridge
sidebar_label: Trasferimento di Asset tramite Bridge
sidebar_position: 5
---

# Trasferimento di Asset tramite Bridge

Questa guida descrive come è progettato il funzionamento dello spostamento di asset tra QoreChain e altre reti blockchain. Il livello di interoperabilità di QoreChain è costruito attorno a **37 configurazioni di chain** (36 chain esterne più Injective, raggiunta tramite IBC) e fino a **8 controparti IBC** per le chain dell'ecosistema Cosmos.

:::caution Non attivo su nessuna delle due reti
Il modulo bridge è distribuito su mainnet e testnet, ma **nessuna route del bridge è attiva**: tutte le 37 configurazioni di chain sono in stato `pending` senza alcun contratto bridge impostato, e non è mai stata creata alcuna operazione del bridge. La mainnet non ha alcun validatore del bridge né alcun canale IBC. La testnet ha tre validatori del bridge registrati per i test e dieci canali ICS-20 aperti verso reti di test pubbliche (vedi [IBC](#ibc-test-channel)). Tutto ciò che segue descrive il design previsto. Non inviare asset aspettandoti che vengano trasferiti tramite bridge. Vedi [Architettura del Bridge](/architecture/bridge-architecture) per la tabella dello stato attuale.
:::

:::note
I comandi seguenti utilizzano la testnet **`qorechain-diana`** (chain ID EVM **9800**, versione della chain **v3.3.0** dall'8 dicembre 2026, dopo la v3.2.10 dal 24 novembre). La mainnet (**`qorechain-vladi`**, chain ID EVM **9801**) esegue la versione della chain **v3.2.10** (dal 9 dicembre 2026, altezza 4.653.500, proposta di governance 21; la v3.2.9 dal 26 novembre, la v3.2.8 dal 18 novembre). Sostituisci il chain ID e gli endpoint della mainnet indicati nella pagina **Connessione alla Mainnet** una volta attivata una route. Stato verificato l'11 dicembre 2026: tutte le 37 configurazioni di chain sono `pending` su entrambe le reti.
:::

---

## Stato con la v3.3.0 {#status-v330}

Il bridge QCB è integrato nella v3.3.0, e si apre sulla mainnet passo dopo passo tramite governance. Usa i light client propri di QoreChain per Ethereum, Base, BNB Chain e Solana, e richiede un comitato di attestazione post-quantistico. Sulla mainnet è chiuso all'upgrade; si aprono per primi i depositi in ingresso, mentre i trasferimenti in uscita e wQOR restano disattivati fino a dopo un audit esterno. Sulla testnet, verificato il 20 dicembre 2026, il software è live, tre validator del bridge sono registrati per i test, e tutte e quattro le rotte sono ancora `pending` con i depositi chiusi. Leggi [QCB: QoreChain Bridge con light client propri](/developer-guide/qcb-bridge) per come funziona. Alcuni conteggi e passaggi più avanti in questa pagina provengono dal progetto precedente e vengono sostituiti da quella pagina.

---

## Panoramica delle Connessioni

QoreChain è progettata per offrire due protocolli di bridging:

| Protocollo                               | Connessioni                          | Caso d'Uso                                                                      |
| ---------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------- |
| **IBC** (Inter-Blockchain Communication) | fino a 8 canali (nessuno sulla mainnet)     | Interoperabilità nativa con le chain abilitate a IBC                            |
| **QCB** (QoreChain Bridge)               | 37 configurazioni (tutte in sospeso) | Trasferimenti cross-chain con reti non-IBC tramite attestazioni protette da PQC |

Un elenco completo di ogni configurazione di chain è disponibile nella pagina **Architettura del Bridge**. Questa guida si concentra su come è progettato il funzionamento di un trasferimento tramite bridge.

---

## IBC

IBC fa parte del design (Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). La mainnet non ha alcun canale o client IBC, quindi lì non c'è nulla da trasferire. La testnet ha dieci canali ICS-20 aperti verso reti di test pubbliche: Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora e ixo (verificato l'11 dicembre 2026).

### Novità IBC nella v3.2.6 {#ibc-testnet-v326}

Tre funzionalità IBC sono arrivate con la v3.2.6: sulla testnet dal 27 ottobre 2026, sulla mainnet dal 4 novembre 2026, dove la proposta di governance 15 le ha abilitate come funzionalità di protocollo (l'elenco della mainnet in `/qorechain/pqc/v1/protocol_features` mostra `ibc-rate-limit`, `ibc-packet-forward` e `ibc-wasm-light-client` come abilitate, e `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` rispondeva `200` con un elenco vuoto alla verifica del 4 novembre 2026). Abilitato non significa in uso: la mainnet non ha ancora alcun client o canale IBC, e le impostazioni qui sotto vengono fissate più avanti con voti di governance separati:

* **Limite di frequenza IBC.** La governance può fissare una quota per canale per i trasferimenti IBC (una percentuale intera dell'offerta per finestra di ore). **Non è automatico**: un insieme vuoto significa nessun limite. La mainnet non ha limiti; la testnet limita QOR all'1% dell'offerta ogni 24 ore su ciascuno dei suoi canali. Un pacchetto inoltrato viene addebitato su entrambi i canali e un rimborso restituisce la quota. È distinto dai circuit breaker del bridge descritti in [Modello di sicurezza](#security-model).
* **Inoltro dei pacchetti.** Un trasferimento in arrivo via IBC v1 può portare un memo della forma `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` per essere inviato a un'altra chain, con rimborso al mittente se un salto fallisce. Non ci sono ritentativi e un salto scade per default dopo 10 minuti. Un token che all'arrivo si converte in un ERC-20 non può essere inoltrato.
* **Light client 08-wasm.** Archiviare, migrare e rimuovere il binario di un light client wasm sono operazioni riservate all'autorità, e i tipi di client consentiti contengono solo il client standard finché la governance non aggiunge `08-wasm`.

Leggi i limiti con `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` (l'11 dicembre 2026 `{"rate_limits":[]}` sulla mainnet, e un limite `uqor` per canale sulla testnet).

**Quale rete ha cosa (verificato l'11 dicembre 2026).**

| | Mainnet `qorechain-vladi` (ora v3.2.10) | Testnet `qorechain-diana` (ora v3.3.0) |
|---|---|---|
| Trasferimento ICS-20 (IBC v1) | Integrato, ma nessun canale è aperto | Integrato, dieci canali aperti |
| Limite di frequenza IBC | Abilitato, nessun limite impostato (la query risponde `200`, elenco vuoto) | Un limite QOR dell'1% ogni 24 ore su ciascun canale |
| Inoltro dei pacchetti | Abilitato come funzionalità di protocollo; nessun canale su cui inoltrare | Disponibile (solo IBC v1) |
| Light client 08-wasm | Abilitato come funzionalità di protocollo; elenco dei checksum vuoto, nessun client wasm finché la governance non consente `08-wasm` | Set di messaggi presente, nessun client wasm può essere creato finché la governance non consente `08-wasm` |

### I canali di test sulla testnet {#ibc-test-channel}

La testnet ha dieci canali di trasferimento aperti, da `channel-0` a `channel-9` (porta `transfer`, versione `ics20-1`). Gli esempi seguenti usano `channel-0`, la cui controparte è la testnet del Cosmos Hub (chain ID `provider`, canale `channel-600`). Leggi i canali e le denominazioni attuali con:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

Per inviare sul canale di test, costruisci il trasferimento, poi aggiungi la firma ibrida come per qualsiasi altra transazione sulla corsia nativa:

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Questi sono canali tra reti di test; i token non hanno alcun valore. La consegna di un pacchetto richiede un relayer in esecuzione per il canale. Puoi eseguire il tuo con [QORel](/qorel/overview); questo manuale non promette un servizio di relayer gestito da QoreChain, quindi un trasferimento può restare in sospeso. Non usare i comandi sopra sulla mainnet: la mainnet non ha alcun canale aperto e la transazione fallirebbe.

---

## Endpoint del Bridge QCB

Il QoreChain Bridge è progettato per connettersi a chain esterne appartenenti a più tipologie di ecosistema. Una selezione rappresentativa delle connessioni pianificate (ognuna è oggi `pending`):

| Chain     | Tipo di Chain |
| --------- | ------------- |
| Ethereum  | EVM           |
| BSC       | EVM           |
| Solana    | Solana        |
| Avalanche | EVM           |
| Polygon   | EVM           |
| Arbitrum  | EVM           |
| TON       | TON           |
| Sui       | Sui Move      |
| Optimism  | EVM           |
| Base      | EVM           |
| Aptos     | Aptos         |
| Bitcoin   | Bitcoin       |
| NEAR      | NEAR          |
| Cardano   | Cardano       |
| Polkadot  | Polkadot      |
| Tezos     | Tezos         |
| Tron      | Tron          |

Non è pubblicato alcun elenco di asset: le configurazioni di chain non contengono ancora un registro degli asset. Consulta la pagina **Architettura del Bridge** per l'elenco completo delle configurazioni di chain.

---

## Flusso di Deposito (da Chain Esterna a QoreChain)

La sequenza prevista per un deposito da una chain esterna a QoreChain:

1. **Blocco (Lock)** — Blocca i token sulla chain esterna inviandoli al contratto o all'indirizzo del bridge QCB.
2. **Attestazione** — I validatori del bridge osservano la transazione di blocco e producono attestazioni firmate con PQC.
3. **Soglia** — Una volta raccolte **7 attestazioni su 10** dai validatori, il bridge finalizza il deposito.
4. **Conio (Mint)** — I token wrapped equivalenti vengono coniati su QoreChain e accreditati sul tuo indirizzo `qor1...`.

Non esiste alcun comando "avvia un deposito" eseguibile dall'utente: blocchi sulla chain esterna, e le attestazioni dei validatori del bridge accreditano il tuo account. (Il comando `qorechaind tx bridge deposit` della chain accredita un deposito già attestato e richiede firme dei validatori del bridge; non è il modo in cui un utente avvia un deposito.)

---

## Flusso di Prelievo (da QoreChain a Chain Esterna)

La sequenza prevista per un prelievo da QoreChain verso una chain esterna:

1. **Bruciatura (Burn)** — Brucia i token wrapped su QoreChain.
2. **Attestazione** — I validatori del bridge osservano la bruciatura e producono attestazioni firmate con PQC.
3. **Soglia** — Una volta raccolte **7 attestazioni su 10**, il prelievo viene finalizzato.
4. **Sblocco (Unlock)** — I token originali vengono rilasciati sulla chain esterna verso l'indirizzo di destinazione specificato.

**Comando CLI** (bloccato oggi: nessuna chain è attiva, quindi la transazione verrebbe rifiutata):

```bash
# 1. Build the unsigned transaction
qorechaind tx bridge withdraw [destination-chain] [destination-address] [asset] [amount] \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 300000 --fees 30000uqor \
  --generate-only > withdraw.json

# 2. Attach the post-quantum co-signature and broadcast
qorechaind tx pqc cosign withdraw.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Ogni transazione della lane nativa richiede la co-firma post-quantistica ibrida e una commissione di almeno 0,1 uqor per unità di gas; vedi [Prima Transazione](/getting-started/first-transaction).

---

## Modello di Sicurezza {#security-model}

Il QoreChain Bridge è progettato per essere protetto da più livelli di difesa:

| Meccanismo                                    | Descrizione                                                                                                                                                                                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Multisig PQC 7-su-10**                      | Ogni operazione del bridge richiede attestazioni da almeno 7 dei 10 validatori del bridge, ciascuno utilizzando firme crittografiche post-quantistiche.                                                                      |
| **Periodo di Contestazione di 24 Ore**        | I trasferimenti che superano la soglia di trasferimento elevato (100.000 QOR) entrano in una finestra di contestazione di 24 ore durante la quale i validatori o gli osservatori possono segnalare transazioni fraudolente. |
| **Interruttori Automatici (Circuit Breaker)** | Progettati per il bridge QCB: limitatori automatici bloccano le operazioni del bridge in caso di volumi anomali o pattern sospetti, e le operazioni riprendono dopo una revisione manuale. Si applicano al bridge QCB, non all'IBC; il limite di frequenza IBC esiste su entrambe le reti ed è fissato dalla governance. La mainnet non ha limiti né canali; la testnet limita QOR all'1% dell'offerta ogni 24 ore su ciascun canale. |

---

## Interrogazione dello Stato del Bridge

Leggi lo stato del bridge:

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
qorechaind query bridge validators
qorechaind query bridge operations
qorechaind query bridge operation [id]
```

Gli stessi dati sono disponibili via REST sotto `/qorechain/bridge/v1/` (vedi [Architettura del Bridge](/architecture/bridge-architecture#rest-api-endpoints)).

---

## Suggerimenti

* Verifica sempre che il formato dell'indirizzo di destinazione corrisponda alla chain di destinazione (ad es. `0x...` per le chain EVM, base58 per Solana).
* I trasferimenti di importo elevato (oltre 100.000 QOR) sono progettati per attivare automaticamente il periodo di contestazione di 24 ore.
* Le commissioni del bridge vengono bruciate tramite il canale di bruciatura `bridge_fee` (vedi [Operazioni sul Token](/user-guide/token-operations)).
