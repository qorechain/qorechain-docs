---
slug: /rollups/data-availability
title: Disponibilità dei Dati
sidebar_label: Disponibilità dei Dati
sidebar_position: 4
---

# Disponibilità dei Dati

La disponibilità dei dati (DA, data availability) è la garanzia che i dati di transazione alla base dello stato di un rollup siano pubblicati da qualche parte dove chiunque possa leggerli — in modo che chiunque possa ricostruire e verificare in modo indipendente lo stato del rollup. L'RDK definisce tre backend DA; oggi è implementato solo `native`.

| Backend | Di cosa si tratta | Stato |
| ------- | ---------- | ------ |
| **`native`** | Archiviazione di blob on-chain all'interno di QoreChain stessa | Implementato; dalla v3.2.8 i dati vengono pubblicati con `MsgPostRollupData` (vedi sotto) |
| **`celestia`** | Disponibilità dei dati tramite IBC verso Celestia, un livello DA modulare dedicato | Non implementato |
| **`both`** | Native e Celestia insieme, per ridondanza | Si comporta esattamente come `native` oggi |

:::caution Capacità in fase iniziale
Nessun rollup è stato creato sulla mainnet (la testnet ha rollup; verificato l'11 dicembre 2026), e i backend DA sono implementati solo in parte. Lo stato di ciascun backend è indicato di seguito; verifica sulla testnet **`qorechain-diana`** prima di affidarti a uno qualsiasi di essi.
:::

---

## DA nativa (archiviazione di blob on-chain)

La DA nativa è l'archivio di blob on-chain all'interno di `x/rdk`: ogni blob è identificato dall'ID del rollup e dall'indice del blob, porta con sé un **commitment SHAKE-256** dei propri byte, e viene sottoposto a pruning dopo la finestra di conservazione mentre il suo commitment viene mantenuto.

:::note Pubblicazione dei dati (v3.2.8 e successive)
Dalla release v3.2.8 (testnet dal 12 novembre 2026, mainnet dal 18 novembre 2026) i dati vengono pubblicati con `MsgPostRollupData` (`tx rdk post-data`). I byte restano nella transazione, e la chain conserva un commitment SHA-256 sotto il successivo numero di sequenza inbox del rollup. Un batch di un rollup con DA nativa che non sia based può indicare un post conservato con `data_hash` uguale a quello SHA-256; un batch di un rollup based porta l'hash dell'intervallo inbox. Altrimenti lascia `data_hash` vuoto. Vedi [Pubblicazione dei dati dei rollup](/rollups/rdk-v328#posting-data).

Prima della v3.2.8 non esisteva alcun messaggio di transazione per pubblicare i dati, quindi un batch su un rollup `native` o `both` doveva lasciare `data_hash` vuoto. Il controllo `dataHashError` dell'RDK e i template dalla 0.6.1 seguono quella regola precedente.
:::

Concetti chiave:

* **Blob.** Un blob è associato a un ID di rollup e a un indice di blob.
* **Commitment.** Ogni blob porta con sé un commitment SHAKE-256 di 32 byte dei propri dati, in modo che un blob possa essere verificato rispetto a ciò che è stato committato, senza fidarsi di chi lo archivia. (L'helper TypeScript `buildDaBlob()` calcolava l'hash con SHA-256 nella 0.6.2 e precedenti, quindi il suo `dataHash` non corrispondeva al commitment della chain; dalla 0.7.0 il suo commitment è lo SHAKE-256 della chain.)
* **Namespace.** I blob possono portare un namespace specifico del rollup, mantenendo i dati di ciascun rollup logicamente separati all'interno dell'archiviazione condivisa.
* **Conservazione e pruning.** I blob nativi vengono conservati per `blob_retention_blocks` (432.000 blocchi — circa 24 giorni con l'attuale block time della mainnet di ≈4,8 s; la cifra varia con il block time) e poi sottoposti a pruning per mantenere sostenibile l'archiviazione on-chain. Dalla chain v3.2.8 la conservazione predefinita dei dati pubblicati è di 648.000 blocchi (massimo 25.920.000) e non è mai più breve della finestra di contestazione. Dopo il pruning, i dati grezzi del blob vengono rimossi mentre i metadati del commitment vengono conservati, così il commitment storico rimane verificabile anche se i byte non sono più archiviati on-chain.

La dimensione massima del blob e la finestra di conservazione sono governate dai parametri del modulo attivi. Interrogali prima di progettare basandoti su un limite specifico:

```bash
qorechaind query rdk config
```

I metadati del blob (non i byte) sono leggibili via REST all'indirizzo `/qorechain/rdk/v1/blob/{rollup_id}/{blob_index}`, servito da entrambe le reti; includono `expires_at_height`.

---

## DA Celestia (IBC verso Celestia)

La DA Celestia **non è implementata**. Un rollup il cui backend DA è `celestia` non può pubblicare dati (il modulo restituisce un errore). Il design previsto pubblica la disponibilità dei dati tramite IBC verso **Celestia**, una rete DA modulare dedicata, pur ancorando comunque il settlement su QoreChain; sulla mainnet non è aperto alcun canale IBC, e i canali aperti sulla testnet (dieci, verificato l'11 dicembre 2026) sono canali di trasferimento di token (`ics20-1`), non canali di disponibilità dei dati (vedi [Architettura del Bridge](/architecture/bridge-architecture)). Usa `native`.

---

## Both (ridondanza)

Il backend `both` è pensato per scrivere su **native e Celestia insieme**. Oggi `both` si comporta esattamente come `native`: viene archiviata solo la copia nativa, e la metà Celestia viene saltata con un avviso registrato nei log. Non considerarlo come due copie indipendenti.

---

## Scegliere un backend

| Se vuoi... | Scegli |
| -------------- | ------ |
| L'opzione più semplice, completamente on-chain, che eredita la sicurezza di QoreChain | **`native`** |
| Scaricare la DA su un livello modulare dedicato | **`celestia`** — non implementato |
| Ridondanza su due archivi | **`both`** — uguale a `native` oggi |

Per come la DA si inserisce nel quadro più ampio del settlement, vedi **[Panoramica dei Rollup](/rollups/overview)**. Per il riferimento di modulo di livello più basso, vedi la pagina **[Rollup Development Kit](/architecture/rollup-development-kit)**.
