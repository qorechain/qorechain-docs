---
slug: /user-guide/bridging-assets
title: Trasferimento di Asset tramite Bridge
sidebar_label: Trasferimento di Asset tramite Bridge
sidebar_position: 5
---

# Trasferimento di Asset tramite Bridge

Gli asset possono spostarsi tra QoreChain e altre reti in due modi: tramite **IBC**, per le chain dell'ecosistema Cosmos, e tramite **QCB**, il QoreChain Bridge, per Ethereum, Base, BNB Chain e Solana. Questa pagina spiega a che punto si trova ciascuno oggi e come funziona IBC sulla testnet. Come funziona QCB è descritto nella sua pagina dedicata: [QCB: QoreChain Bridge con light client propri](/developer-guide/qcb-bridge).

:::caution Non aperto sulla mainnet
La mainnet `qorechain-vladi` non ha **alcun canale IBC aperto né alcuna rotta QCB aperta**. Entrambi sono integrati nella v3.3.0 e si aprono sulla mainnet passo dopo passo tramite governance. Sulla testnet `qorechain-diana` ci sono dieci canali ICS-20 aperti verso reti di test pubbliche e quattro rotte QCB ancora `pending` con i depositi chiusi (verificato il 20 dicembre 2026). Nulla in questa pagina sposta valore reale.
:::

:::note
I comandi seguenti usano la testnet **`qorechain-diana`** (chain ID EVM **9800**). La mainnet è **`qorechain-vladi`** (chain ID EVM **9801**); entrambe usano la v3.3.0. Vedi [Reti](/appendix/networks) per gli endpoint.
:::

---

## Panoramica delle Connessioni {#connection-overview}

| Protocollo | Per | Stato |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Chain dell'ecosistema Cosmos | Dieci canali di test sulla testnet; nessuno sulla mainnet |
| **QCB** (QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | Integrato nella v3.3.0; rotte `pending` sulla testnet, chiuse sulla mainnet |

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

| | Mainnet `qorechain-vladi` (v3.3.0) | Testnet `qorechain-diana` (v3.3.0) |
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

---

## QCB: dove leggerne {#qcb}

QCB verifica l'altra chain con i light client propri di QoreChain e richiede un comitato di attestazione post-quantistico per ogni deposito. I depositi in ingresso si aprono per primi; i trasferimenti in uscita e il QOR wrapped restano disattivati fino a dopo un audit esterno. La descrizione completa, il flusso utente una volta aperta una rotta e le funzioni di sicurezza si trovano in [QCB: QoreChain Bridge con light client propri](/developer-guide/qcb-bridge). Contesto sull'architettura: [Architettura del Bridge](/architecture/bridge-architecture).

## Sicurezza {#security-model}

I limiti di sicurezza, i ritardi e il circuit breaker del bridge sono descritti nella [pagina QCB](/developer-guide/qcb-bridge). IBC ha un proprio limite di frequenza, separato, fissato dalla governance (vedi [sopra](#ibc-testnet-v326)).

## Interrogazione dello stato del bridge {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

Gli stessi dati sono disponibili via REST sotto `/qorechain/bridge/v1/` (vedi [Architettura del Bridge](/architecture/bridge-architecture#rest-api-endpoints)). Leggi sempre lo stato in tempo reale prima di fare affidamento su una rotta: una rotta è utilizzabile solo se il suo stato non è `pending`.
