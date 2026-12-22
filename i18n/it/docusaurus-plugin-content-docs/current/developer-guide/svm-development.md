---
slug: /developer-guide/svm-development
title: Sviluppo SVM
sidebar_label: Sviluppo SVM
sidebar_position: 4
---

# Sviluppo SVM

QoreChain include un ambiente di esecuzione **Solana Virtual Machine (SVM)**, che consente agli sviluppatori di distribuire ed eseguire programmi SBF/BPF utilizzando gli strumenti Solana con cui hanno già familiarità. Il modulo SVM espone un'interfaccia JSON-RPC compatibile con Solana sulla **porta 8899**, che `qorechaind start` avvia automaticamente (vedi [JSON-RPC Server](#json-rpc-server) qui sotto).

:::note
I comandi seguenti utilizzano la mainnet **`qorechain-vladi`** (lanciata per la prima volta il 7 giugno 2026; primo blocco della chain attuale il 29 giugno 2026), che esegue la release del nodo **v3.3.0** dal 22 dicembre 2026 (proposta di governance 22, altezza 4.881.500; la v3.2.10 dal 9 dicembre 2026, proposta di governance accelerata 21, altezza 4.653.500; la v3.2.9 dal 26 novembre 2026, proposta di governance 18, altezza 4.420.000; la v3.2.8 dal 18 novembre 2026; la v3.2.7 dal 12 novembre 2026; la v3.2.6 dal 4 novembre 2026; la v3.2.5 dal 29 ottobre 2026, la v3.2.4 dal 23 ottobre 2026). Sostituisci con `--chain-id qorechain-diana` per la testnet, che esegue la v3.3.0 (dall'8 dicembre 2026; la v3.2.10 dal 24 novembre, la v3.2.9 dal 20 novembre, la v3.2.8 dal 12 novembre, la v3.2.4 dal 19 ottobre 2026). **Le transazioni SVM sono aperte sulla testnet** (proposta di governance 37) e **spente sulla mainnet**, quindi i comandi `tx svm` di questa pagina possono andare a buon fine solo sulla testnet; per il percorso completo sulla testnet vedi [SVM sulla Testnet (v3.2.9)](/developer-guide/svm-testnet-v329).
:::

---

:::note Stato della lane SVM
Sulla testnet **`qorechain-diana`** la lane SVM è **aperta** dalla proposta di governance 37 (12 novembre 2026), e la release v3.2.9 ha aggiunto le transazioni wire Solana e le finestre SVM: vedi [SVM sulla Testnet](/developer-guide/svm-testnet-v329). Sulla mainnet **`qorechain-vladi`** la lane è **spenta**: qualsiasi transazione `x/svm` lì restituisce `code 11, "SVM module is disabled"`. Leggi `GET /qorechain/svm/v1/params` e controlla `enabled` prima di sviluppare.
:::

## Panoramica

Il modulo `x/svm` fornisce:

* **QOR nativo come asset SVM di prima classe** — il saldo unificato dell'account, visibile in lamport
* Distribuzione ed esecuzione di programmi SBF/BPF
* Creazione e gestione di data account
* Un endpoint JSON-RPC compatibile con Solana
* Mappatura bidirezionale degli indirizzi tra i formati QoreChain e Solana
* Misurazione del compute budget ed economia dello storage basata sulla rent

---

## QOR nativo sull'interfaccia SVM {#native-qor}

A partire dalla versione della chain **v3.1.82**, l'interfaccia SVM è un'**interfaccia nativa in QOR di prima classe**, non un saldo separato in un sandbox. L'unico saldo unificato dell'account — gli stessi fondi visibili come `uqor` sull'interfaccia Cosmos e come wei a 18 decimali sull'EVM — appare sul lato SVM in **lamport** (9 decimali):

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** restituiscono il QOR nativo dell'account (in lamport).
* **`getSignaturesForAddress`** restituisce la cronologia delle transazioni che riguardano un indirizzo — utilizzabile per il rilevamento dei depositi con gli strumenti Solana standard.
* **I trasferimenti del System Program spostano QOR nativo** — un'istruzione di trasferimento in stile Solana sposta gli stessi fondi che sposterebbe un `MsgSend` Cosmos o un trasferimento EVM.
* **Forma dell'indirizzo SVM** — l'indirizzo SVM di un account sono i suoi 20 byte dell'account allineati a destra fino a 32 byte e codificati in base58. Tutte e tre le forme di indirizzo (`qor1...`, `0x...`, base58) fanno riferimento allo stesso account.

**Release v3.2.8 (testnet dal 12 novembre 2026, mainnet dal 18 novembre 2026).** L'upgrade ha chiuso la lane SVM su `qorechain-diana` (le scritture SVM fallivano, `MsgRegisterSVMPQCKey` veniva rifiutato e il JSON-RPC SVM rifiutava i metodi di scrittura sugli id di chain pubblici), finché la proposta di governance 37 non l'ha riaperta lì. Sulla mainnet la lane è spenta (`enabled` `false`, verificato il 29 novembre 2026). I client dovrebbero leggere lo stato della lane dai parametri del modulo SVM (`enabled`) prima di proporre azioni SVM.

Gli endpoint pubblici (`https://svm.qore.host`, `https://svm-testnet.qore.host`) servono le letture. Un gateway fa da relay a `sendTransaction` solo quando ha una chiave relayer impostata. Per i modi di inviare transazioni sulla testnet senza il gateway pubblico (invia tu stesso la transazione di trasporto, oppure esegui il tuo nodo sulla porta 8899), vedi [SVM sulla testnet](/developer-guide/svm-testnet-v329#relay). Sulla mainnet la lane è spenta.

---

## JSON-RPC Server {#json-rpc-server}

Il server JSON-RPC compatibile con Solana viene **avviato da `qorechaind start`** ed è **abilitato di default**. Viene configurato tramite una sezione `[svm-rpc]` in `app.toml`:

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

I valori predefiniti sono `enable = true` e `address = "127.0.0.1:8899"`, quindi un nodo appena avviato serve già l'interfaccia JSON-RPC Solana sulla porta 8899 — `@solana/web3.js` si connette a `http://127.0.0.1:8899` senza configurazioni aggiuntive. `getVersion` riporta `1.18.0-qorechain`, e `getBalance` / `getAccountInfo` restituiscono account SVM on-chain live.

| Proprietà      | Valore                     |
| ------------- | ------------------------- |
| URL predefinito   | `http://127.0.0.1:8899`   |
| Abilitato       | Sì, di default           |
| Avviato da    | `qorechaind start`        |
| Compatibilità | Solana JSON-RPC (subset)  |
| `getVersion`  | `1.18.0-qorechain`        |

### Metodi supportati

| Metodo                              | Descrizione                               |
| ----------------------------------- | ----------------------------------------- |
| `getAccountInfo`                    | Recupera i dati dell'account e il saldo in lamport |
| `getBalance`                        | Ottiene il saldo dell'account in lamport (QOR nativo) |
| `getSignaturesForAddress`           | Cronologia delle transazioni per un indirizzo        |
| `getSlot`                           | Numero dello slot corrente                |
| `getMinimumBalanceForRentExemption` | Saldo minimo per una data dimensione dei dati     |
| `getVersion`                        | Informazioni sulla versione del runtime SVM        |
| `getHealth`                         | Controllo dello stato dell'endpoint SVM         |
| `getGenesisHash`                    | Hash di genesi del cluster (dalla v3.2.7: testnet dal 6 novembre 2026, mainnet dal 12 novembre 2026; base58) |

Dalla v3.2.9 il server implementa anche l'insieme più ampio dei metodi Solana; vedi [JSON-RPC compatibile con Solana](/api-reference/json-rpc-solana-compatible).

**Identità del cluster (v3.2.7).** I wallet che seguono il Wallet Standard hanno bisogno di un'identità del cluster stabile. Dalla release v3.2.7 (testnet dal 6 novembre 2026, mainnet dal 12 novembre 2026) il nodo serve l'hash di genesi del cluster e il suo chain id del Wallet Standard. Sulla testnet il 7 novembre 2026, `GET /qorechain/svm/v1/cluster_info` ha risposto con `chain_id` `qorechain-diana`, un `genesis_hash`, un `caip2_chain_id` (`solana:` seguito dai primi 32 caratteri dell'hash di genesi) e `execution_enabled` `false`, e `getGenesisHash` su `https://svm-testnet.qore.host` ha restituito lo stesso hash di genesi. L'hash è derivato dal chain id, non da un vero cluster Solana. A quella data l'esecuzione SVM era disattivata su entrambe le reti; oggi è aperta sulla testnet e disattivata sulla mainnet. La route in sé serve solo a identificare il cluster. Il 12 novembre 2026 la stessa route sulla mainnet ha risposto `200` con `chain_id` `qorechain-vladi`, un proprio hash di genesi e `execution_enabled` `false`.

---

## Distribuzione e interazione con i programmi

:::info
**Esecuzione SBF moderna.** Il motore di esecuzione SVM è stato modernizzato su **solana-sbpf 0.21.1**, quindi i programmi SBF compilati di recente con l'attuale toolchain Solana (**platform-tools v1.53 / agave 4.x**) vengono sia **distribuiti che eseguiti** su QoreChain — l'esecuzione è pienamente supportata, non solo la distribuzione. I programmi compilati con `cargo build-sbf --arch v0` o `--arch v3` sono entrambi supportati.
:::

1. **Distribuire un programma SBF** — Compila il tuo programma Solana in un shared object SBF con l'attuale platform-tools (v1.53 / agave 4.x), quindi distribuiscilo su QoreChain:

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   Su una rete in cui la lane è abilitata, ogni comando `tx svm` è una transazione della lane Cosmos: firma e trasmetti `tx.json` con `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` e imposta un limite di gas esplicito con una commissione di almeno gas × 0,1 uqor. La risposta della transazione include il **program ID** in formato base58.

2. **Eseguire un'istruzione** — Chiama un programma BPF on-chain con dati di istruzione:

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parametro           | Formato            | Descrizione                    |
   | ------------------- | ----------------- | ------------------------------ |
   | `program-id-base58` | Stringa base58     | L'indirizzo del programma distribuito |
   | `data-hex`          | Byte codificati in hex | Dati dell'istruzione serializzati    |

3. **Creare un data account** — I programmi spesso hanno bisogno di account per memorizzare lo stato. Creane uno con una dimensione e un owner specificati:

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parametro      | Descrizione                                        |
   | -------------- | -------------------------------------------------- |
   | `owner-base58` | Il programma proprietario di questo account (base58)        |
   | `space`        | Dimensione del campo dati in byte                    |
   | `lamports`     | Saldo iniziale (deve soddisfare il minimo di esenzione dalla rent) |

   Interroga il saldo minimo esente da rent per una data dimensione:

   ```bash
   # RPC: getMinimumBalanceForRentExemption
   curl -X POST http://localhost:8899 \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getMinimumBalanceForRentExemption",
       "params": [1024]
     }'
   ```

4. **Utilizzo di @solana/web3.js** — L'SDK JavaScript di Solana funziona direttamente con l'endpoint SVM di QoreChain:

   ```javascript
   import { Connection, PublicKey } from "@solana/web3.js";

   const connection = new Connection("http://127.0.0.1:8899");

   // Check health
   const health = await connection.getHealth();
   console.log("SVM health:", health);

   // Get slot
   const slot = await connection.getSlot();
   console.log("Current slot:", slot);

   // Get account info
   const pubkey = new PublicKey("YourBase58ProgramId...");
   const accountInfo = await connection.getAccountInfo(pubkey);
   console.log("Account data:", accountInfo);

   // Get balance
   const balance = await connection.getBalance(pubkey);
   console.log("Balance (lamports):", balance);
   ```

---

## Mappatura degli indirizzi

QoreChain mantiene una **mappatura bidirezionale degli indirizzi** tra gli indirizzi Bech32 nativi (`qor1...`) e gli indirizzi base58 in stile Solana:

| Direzione     | Esempio                                                    |
| ------------- | ---------------------------------------------------------- |
| Da nativo a SVM | `qor1abc...xyz` viene mappato su un indirizzo base58 deterministico     |
| Da SVM a nativo | Gli indirizzi di programma base58 vengono mappati sugli equivalenti `qor1...` |

La mappatura è deterministica ed è gestita dal modulo `x/svm`. Entrambe le rappresentazioni fanno riferimento allo stesso account sottostante.

---

## Modello di rent

Il modulo SVM utilizza un **modello di storage basato sulla rent** per prevenire il bloat dello stato:

| Parametro                  | Valore      |
| -------------------------- | ---------- |
| Lamport per byte all'anno | `3,480`    |
| Moltiplicatore di esenzione dalla rent  | `2.0`      |
| Frequenza di riscossione       | Ogni epoch |

* Gli account che detengono almeno `(data_size + 128) * 3480 * 2` lamport sono **esenti dalla rent** (128 byte sono l'header dell'account) e non vengono mai addebitati.
* Gli account **al di sotto** della soglia di esenzione dalla rent vengono addebitati a ogni epoch. Se il saldo raggiunge lo zero, l'account viene eliminato.

:::info
**Best practice:** finanzia sempre i data account al di sopra del minimo di esenzione dalla rent per evitare l'eliminazione imprevista dell'account.
:::

---

## Compute Budget

Ogni esecuzione di istruzione viene misurata con unità di calcolo:

| Parametro                                | Valore       |
| ---------------------------------------- | ----------- |
| Massimo di unità di calcolo per istruzione        | `1,400,000` |
| Profondità massima di CPI (cross-program invocation) | `4`         |
| Dimensione massima del programma         | `10 MB`     |
| Dimensione massima dei dati dell'account    | `10 MB`     |

I programmi che superano il compute budget vengono interrotti e la transazione viene annullata.

---

## Riepilogo dei parametri

| Parametro                   | Valore        |
| --------------------------- | ------------ |
| `max_program_size`          | 10 MB        |
| `max_account_data_size`     | 10 MB        |
| `compute_budget_max`        | 1,400,000 CU |
| `max_cpi_depth`             | 4            |
| `lamports_per_byte_year`    | 3,480        |
| `rent_exemption_multiplier` | 2.0          |
| Porta JSON-RPC               | 8899         |

---

## Interoperabilità Cross-VM

I programmi SVM chiamano l'EVM o i contratti QoreChain Native solo se la governance li elenca (testnet, dalla v3.3.0); l'11 dicembre 2026 nessuno era elencato. Le chiamate nell'altra direzione, **verso** un programma SVM, esistono solo sulla testnet:

* un contratto o un account EVM, tramite la precompile del bridge `0x0901`, verso un programma presente nell'allowlist della governance (vedi [Da EVM a SVM](/developer-guide/cross-vm-interoperability#evm-to-svm));
* un account QoreChain Native con indirizzo di 20 byte, con `MsgCrossVMCall`.

Dalla v3.3.0 un contratto QoreChain Native può anche chiamare l'SVM con `MsgCrossVMCall` (testnet). Sulla mainnet non è possibile effettuare alcuna chiamata cross-VM e la lane SVM è spenta. Vedi [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what) per la tabella completa e le regole.

---

## Prossimi passi

* [Interoperabilità Cross-VM](/developer-guide/cross-vm-interoperability#who-can-call-what) — Quali chiamate cross-VM esistono, comprese quelle verso l'SVM
* [Sviluppo EVM](/developer-guide/evm-development) — Smart contract Solidity su QoreChain
* [Sviluppo QoreChain Native](/developer-guide/cosmwasm-development) — Contratti WebAssembly basati su Rust
