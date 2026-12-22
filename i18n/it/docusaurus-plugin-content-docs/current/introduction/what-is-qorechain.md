---
slug: /introduction/what-is-qorechain
title: Cos'è QoreChain?
sidebar_label: Cos'è QoreChain?
sidebar_position: 1
---

# Cos'è QoreChain?

QoreChain è la prima blockchain Layer 1 costruita con crittografia post-quantistica fin dal genesis, elaborazione delle transazioni nativa per l'IA e un runtime a tripla VM che esegue programmi EVM, QoreChain Native (il runtime CosmWasm) e SVM su un'unica chain. Anziché innestare la resistenza quantistica su un protocollo esistente, QoreChain è stata progettata da zero per aggiungere una protezione post-quantistica all'autorizzazione degli account, offrendo al contempo l'esperienza di sviluppo e l'interoperabilità attese da una blockchain generalista moderna.

La mainnet (`qorechain-vladi`, EVM chain ID **9801**) è stata lanciata pubblicamente per la prima volta il 7 giugno 2026; la chain è stata successivamente riavviata e il blocco 1 della chain attuale è datato 29 giugno 2026. Esegue la versione della chain **v3.3.0** dal 22 dicembre 2026 (applicata dalla proposta di governance 22 all'altezza 4.881.500; la v3.2.10 dal 9 dicembre all'altezza 4.653.500, proposta 21). Una testnet pubblica (`qorechain-diana`, EVM chain ID **9800**, sulla v3.3.0 dall'8 dicembre 2026) opera in parallelo per lo staging e i test di integrazione. Il token nativo è **QOR** (visualizzazione) / **uqor** (unità base, 10^6), con prefissi Bech32 `qor` per gli account e `qorvaloper` per i validatori. La chain è costruita sul Cosmos SDK v0.53.

## Innovazioni principali

### 1. Crittografia post-quantistica

QoreChain utilizza ML-DSA-87 (Dilithium-5) standardizzato dal NIST per le firme digitali, ML-KEM-1024 per l'incapsulamento delle chiavi e SHAKE-256 come hash predefinito per i commitment che QoreChain stessa produce e verifica. Le firme ibride sono ora **obbligatorie per impostazione predefinita** sul percorso di transazione cosmos: ogni transazione sul percorso cosmos deve portare una firma Dilithium-5 (ML-DSA-87) come estensione della transazione *insieme* alla firma classica secp256k1 (ECDSA). Le transazioni cosmos solo classiche vengono rifiutate — il percorso di downgrade è chiuso (sono esenti solo i gentx del genesis, le transazioni di registrazione/migrazione delle chiavi PQC e un unjail da un account operatore che non ha alcuna chiave registrata). La corsia EVM mantiene la firma standard `eth_secp256k1`, quindi gli strumenti Ethereum firmano senza modifiche, ma dalla v3.2.0 una transazione EVM viene ammessa solo da un account che abbia una chiave ML-DSA-87 registrata e una **finestra di autorizzazione EVM** aperta — un permesso limitato aperto con un messaggio della corsia Cosmos firmato in modalità post-quantistica (vedi [Finestra di autorizzazione EVM](/getting-started/first-transaction#evm-window)). Una chiave classica da sola non può più spostare fondi sulla corsia EVM. Un account è protetto in modo post-quantistico solo dopo aver registrato la sua chiave ML-DSA-87; quella prima registrazione è firmata con la sola chiave classica (il bootstrap documentato), quindi registrala prima che l'account detenga fondi significativi. Restano disponibili tre modalità di applicazione controllate dalla governance (disabilitata, opzionale, obbligatoria), ma l'impostazione predefinita attuale della rete è **obbligatoria**. Un framework di agilità algoritmica garantisce che gli schemi di firma possano essere aggiornati tramite proposte di governance man mano che gli standard crittografici evolvono.

### 2. Elaborazione nativa per l'IA

**PRISM** (Policy-driven Reinforcement-learning for Intelligent State Machines) è un livello di reinforcement learning on-chain — una rete di policy PPO a virgola fissa con 73.733 parametri e limiti di sicurezza con circuit breaker — integrato nel ciclo di vita del blocco. Attualmente funziona in modalità osservazione: le reti live registrano osservazioni e ricompense ogni 10 blocchi e non è caricata alcuna policy addestrata, quindi oggi nessun parametro di consenso viene regolato da PRISM. Il rilevamento statistico delle anomalie tramite isolation forest e il risk scoring multidimensionale valutano ogni transazione nella catena dell'ante handler, segnalando pattern fraudolenti prima dell'esecuzione. Uno stimatore delle fee suggerisce le fee in base alle condizioni della rete; non modifica la base fee. Tutta l'inferenza IA on-chain è progettata per essere pienamente deterministica tra i validatori — input identici producono output identici, senza alcuna dipendenza da oracoli esterni.

### 3. Runtime a tripla VM

QoreChain è l'unica Layer 1 che esegue nativamente tre macchine virtuali all'interno di un unico consenso:

* **EVM** — Piena compatibilità con Ethereum, con pricing del gas EIP-1559 e JSON-RPC sulla porta 8545. Distribuisci contratti Solidity utilizzando strumenti standard (Hardhat, Foundry, Remix).
* **QoreChain Native** — Smart contract WebAssembly scritti in Rust con pieno supporto del ciclo di vita (instantiate, execute, query, migrate).
* **SVM** — Distribuzione ed esecuzione di programmi BPF con un server JSON-RPC compatibile con Solana sulla porta 8899. Le letture funzionano con i client Solana su entrambe le reti; le transazioni sono aperte solo sulla testnet (vedi [SVM sulla testnet](/developer-guide/svm-testnet-v329)).

Le chiamate cross-VM permettono ai runtime di comunicare, ma non in tutte le direzioni. Sulla testnet, i contratti e gli account EVM chiamano QoreChain Native e SVM tramite la precompile del bridge CrossVM entro un'allowlist della governance (le chiamate verso l'SVM richiedono un'ulteriore autorizzazione per un account senza codice), gli account nativi chiamano tutti e tre con `MsgCrossVMCall` e i contratti QoreChain Native chiamano l'EVM. Dalla v3.3.0 sulla testnet, i contratti QoreChain Native possono chiamare anche l'SVM, e i programmi SVM possono chiamare gli altri due solo se la governance li elenca (nessuno elencato l'11 dicembre 2026). Vedi [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what). Oggi sulla mainnet non è possibile effettuare alcuna chiamata cross-VM: la lane SVM è chiusa, nessuna precompile EVM è attiva e il messaggio di chiamata cross-VM è disattivato, e lì il caricamento e l'istanziazione di codice QoreChain Native sono disabilitati. Sulla testnet la lane SVM è aperta, il caricamento di codice QoreChain Native passa dalla governance e sono attive quattro precompile EVM.

### 4. Tokenomics a emissione limitata

Il motore di burn definisce **quattordici fonti di burn** (fee di gas, creazione di contratti, fee dei servizi IA, fee del bridge, buyback del treasury, transazioni fallite, penalità xQORE, buyback automatizzato, il burn del TGE, creazione di rollup, traguardi sul numero di transazioni, AMM, penalità per lo sblocco anticipato dello staking e slashing dei rollup) che alimentano un modulo centrale di contabilità dei burn; sulla mainnet solo le fonti delle fee di gas, delle transazioni fallite e delle penalità per lo sblocco anticipato dello staking hanno registrato burn. Tutto ciò che entra nel fee collector viene suddiviso **37% ai validatori, 30% bruciato permanentemente, 20% al treasury, 10% agli staker e 3% ai light node**. La suddivisione si applica sia alle fee di transazione sia all'emissione di epoca. Queste sono le quote della mainnet; la testnet ne usa attualmente di diverse (leggi `/qorechain/burn/v1/params`). Il design di staking di governance xQORE consente agli utenti di bloccare QOR per un peso di governance raddoppiato, con le penalità di uscita anticipata redistribuite ai possessori rimanenti; le transazioni di lock e unlock non sono ancora collegate alle reti live.

QOR ha un **percorso di offerta finito**: **4.420.000.000 QOR** al genesis (4.500.000.000 QOR era l'allocazione prevista; la sua Burn Reserve di 80.000.000 QOR non è mai stata coniata), un'emissione di staking coniata entro un **tetto cumulativo rigido di 590.000.000 QOR** e il motore di burn, che rimuove permanentemente i token. Il modulo `x/inflation` conia una quantità fissa per epoca di 43.200 blocchi (86.000 QOR dalla proposta di governance 10 di ottobre 2026) fino al raggiungimento del tetto, dopodiché le ricompense provengono solo dalle fee di transazione. Consulta [Tokenomics](/architecture/tokenomics#supply-and-emission) per le cifre aggiornate e il programma.

### 5. Connettività cross-chain

QoreChain è progettata per connettersi a un ampio insieme di ecosistemi blockchain tramite due protocolli complementari: IBC nativo e il QoreChain Bridge (QCB). Il livello del bridge definisce **37 configurazioni di chain (36 chain esterne più Injective, raggiunta tramite IBC)** e fino a **8 controparti IBC**. Il livello cross-chain **non è live su nessuna delle due reti**: tutte e 37 le configurazioni di chain sono in stato `pending`, e la mainnet non ha alcun canale IBC. La testnet ha dieci canali ICS-20 aperti verso altre reti di test, tra cui le testnet di Cosmos Hub, Osmosis, Injective, Akash e Celestia (verificato l'11 dicembre 2026). Le cifre seguenti descrivono la copertura target.

* **Fino a 8 controparti IBC** — Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon e Injective. Template di relayer preconfigurati con aggiornamenti del client, rilevamento di comportamenti scorretti e clearing automatico dei pacchetti.
* **37 configurazioni di chain QCB (36 chain esterne più Injective tramite IBC)** — ogni endpoint è progettato per includere validazione degli indirizzi per tipo, profondità di conferma configurabile, limiti di volume tramite circuit breaker e attestazioni dei validatori firmate con PQC. Le chain esterne target sono:
  * **Baseline (10):** Ethereum, Solana, TON, BSC, Avalanche, Polygon, Arbitrum, Optimism, Base, Sui
  * **Famiglia EVM (14):** zkSync Era, Linea, Scroll, Blast, Mantle, Hyperliquid, Berachain, Sonic, Sei, Monad, Plasma, Filecoin FVM, Cronos, Kaia
  * **Non-EVM (5):** Starknet, XRP Ledger, Stellar, Hedera, Algorand
  * **In attesa (7):** NEAR, Bitcoin, Cardano, Polkadot, Tezos, Tron, Aptos

L'architettura copre ogni principale tipo di chain — EVM, Solana (SVM), basate su Move (Sui, Aptos), Cosmos/IBC, UTXO e altre famiglie non-EVM — per offrire un'ampia interoperabilità in tutto l'ecosistema.

### 6. Rollup Development Kit

Il modulo `x/rdk` è un framework nativo del protocollo per distribuire rollup specifici per applicazione direttamente sulla host chain di QoreChain. Il supporto ai rollup viene fornito come framework a livello di host chain; le affermazioni specifiche sulla distribuzione vanno considerate come capacità target. Sono supportati quattro paradigmi di settlement:

* **Optimistic** — Fraud proof con una finestra di contestazione di 7 giorni, finalizzati automaticamente dall'EndBlocker.
* **ZK (Zero-Knowledge)** — Proof SNARK con finalità istantanea al momento della verifica (il settlement STARK è rifiutato dalla v3.2.8; il settlement ZK non è pronto per la produzione).
* **Based** — Transazioni sequenziate su L1 con finalità in circa 2 blocchi dell'host.
* **Sovereign** — Chain indipendenti che utilizzano QoreChain esclusivamente per la disponibilità dei dati.

Cinque profili preimpostati (**defi, gaming, nft, enterprise, custom**) consentono la distribuzione con un clic, con modalità di settlement preconfigurate, block time, scelte di VM, backend DA e modelli di gas. Un router DA nativo fornisce storage di blob con commit SHAKE-256 con retention configurabile e pruning automatico. Il modulo di consenso PRISM fornisce metodi consultivi per la configurazione dei rollup assistita dall'IA. Sulla mainnet non esiste alcun rollup (verificato l'11 dicembre 2026); la testnet ha rollup.

### 7. Astrazione degli account e del gas

Gli smart account con tre tipi programmabili (multisig, recupero sociale, basato su sessione) supportano session key con permessi granulari e scadenza, regole di spesa per account e allowlist dei denom. Questo abilita pattern di UX del wallet impossibili con account standard: session key dApp per mobile, recupero sociale come tipo di account di prima classe e limiti di spesa programmabili per le chiavi collegate (le regole di spesa vincolano solo gli authenticator e le session key, non la chiave del proprietario). Le funzionalità di smart account e di wallet collegati sono implementate ma **disattivate sulla mainnet** (`abstractaccount.enabled = false`) e attive sulla testnet (consulta `GET /qorechain/abstractaccount/v1/config`). L'astrazione del gas è progettata per consentire agli utenti di pagare le fee in un token non nativo accettato (per esempio `ibc/USDC` o `ibc/ATOM`); l'elenco live dei token accettati contiene solo `uqor`: nessun token IBC è accettato per le fee, quindi le fee si pagano in QOR.

## Ecosistema

QoreChain viene distribuita con **48 moduli di genesis, 20 dei quali specifici di QoreChain**, che coprono sicurezza (pqc), IA (ai, reputation, rlconsensus), consenso (qca), macchine virtuali (svm, crossvm), tokenomics (burn, xqore, inflation), liquidità (amm), licenze (license), bridge (bridge, babylon, multilayer), estensioni di governance (abstractaccount, fairblock, gasabstraction), rollup (rdk) e light node (lightnode); upgrade successivi hanno aggiunto `x/stakingtier`. Tra le aggiunte recenti figurano `x/amm` per l'AMM / liquidità on-chain e `x/license` per la licenza della chain. La chain segue un'architettura open-core — il repository core è open source e alcune estensioni non lo sono.

## Correlati

* [Panoramica dell'architettura](/introduction/architecture-overview) — come i livelli si integrano end to end.
* [Funzionalità principali](/introduction/key-features) — i punti salienti delle capacità in sintesi.
* [PRISM Consensus Engine](/architecture/prism-consensus-engine) — il consenso assistito dall'IA al centro del sistema.
* [Tokenomics](/architecture/tokenomics) — offerta, burn, rebase ed emissioni di QOR.
* [Quickstart](/getting-started/quickstart) — avvia un nodo locale e inizia a sviluppare.
