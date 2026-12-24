---
slug: /appendix/chain-parameters
title: Parametri della chain
sidebar_label: Parametri della chain
sidebar_position: 2
---

# Parametri della chain

Riferimento consolidato dei parametri di modulo delle reti QoreChain, raggruppati per modulo. I parametri possono essere interrogati con `qorechaind query <module> params` quando il modulo dispone di una query params (`pqc`, `amm`, `crossvm`, `lightnode`, `multilayer`, `reputation`, `rlconsensus`; `ai`, `qca`, `rdk`, `bridge`, `abstractaccount` e `gasabstraction` usano `config`), e tramite REST solo per le route elencate nel [riferimento REST / gRPC](/api-reference/rest-grpc-endpoints). I parametri di `x/inflation` sono serviti anche tramite REST sulla mainnet dalla v3.2.3 (`/qorechain/inflation/v1/params`). L'11 dicembre 2026 le configurazioni di `ai` e `fairblock` e i parametri di `xqore` hanno risposto via REST su entrambe le reti; la configurazione di `qca` non è servita via REST (501). Dalla v3.2.6 (mainnet, 4 novembre 2026) i parametri di `pqc`, `rlconsensus` e `reputation` sono serviti tramite REST su entrambe le reti, e i parametri di `crossvm` e `rdk` sono serviti su entrambe dalla v3.2.5.

:::note
I valori mostrati sono stati letti in diretta dalla mainnet **`qorechain-vladi`** (EVM chain ID **9801**; ora esegue la release **v3.3.0**, applicata all'altezza 4.881.500 il 22 dicembre 2026 dalla proposta di governance 22; la v3.2.10 era stata applicata all'altezza 4.653.500 il 9 dicembre 2026 dalla proposta di governance accelerata 21; la v3.2.9 era stata applicata all'altezza 4.420.000 il 26 novembre 2026 dalla proposta 18, la v3.2.8 era stata applicata all'altezza 4.273.000 il 18 novembre 2026 dalla proposta 17, la v3.2.7 era stata applicata all'altezza 4.164.600 il 12 novembre 2026 dalla proposta 16, la v3.2.6 era stata applicata all'altezza 4.020.000 il 4 novembre 2026 e la v3.2.5 all'altezza 3.906.833 il 29 ottobre 2026) il 23 ottobre 2026 (valori del genesis, salvo che una proposta di governance li abbia modificati; tali casi sono segnalati), le righe dei moduli principali sono state rilette il 27 ottobre 2026, le righe che dipendono dalla v3.2.5 sono state rilette il 30 ottobre 2026 e le tabelle dei parametri di `pqc`, `reputation` e `rlconsensus` sono state confrontate con le risposte REST della mainnet il 4 novembre 2026, sulla v3.2.6 (nessun valore differiva; queste letture precedono la v3.2.7, la v3.2.8 e la v3.2.9, salvo le righe che riportano una data successiva, e la data su ogni riga è l'ultima volta in cui è stata letta). La testnet **`qorechain-diana`** (EVM chain ID **9800**) esegue la release **v3.3.0** (applicata l'8 dicembre 2026 all'altezza 11.529.500; ha eseguito la v3.2.10 dal 24 novembre, la v3.2.9 dal 20 novembre, la v3.2.8 dal 12 novembre, la v3.2.7 dal 6 novembre e la v3.2.6 dal 27 ottobre 2026; i valori qui sotto sono stati letti su release precedenti, salvo le righe che riportano una data successiva). I suoi valori sono identici a quelli della mainnet salvo diversa indicazione; le differenze rimanenti sono raccolte in [Differenze tra testnet e mainnet](#testnet-differences). Le durate espresse in blocchi sono convertite al tempo di blocco misurato sulla mainnet, di circa 4,8 secondi (la testnet produce un blocco circa ogni 1,5 secondi; entrambi misurati l'11 dicembre 2026).
:::

---

## Modulo PQC (`x/pqc`)

| Parametro                  | Valore                     | Descrizione                                                              |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | Le firme post-quantistiche sono lo schema primario                       |
| `allow_classical_fallback` | `false`                    | Il fallback solo classico è chiuso; le tx della lane Cosmos devono essere ibride |
| `min_security_level`       | `5`                        | Livello di sicurezza NIST minimo per un algoritmo registrato             |
| `default_migration_blocks` | `1,000,000`                | Durata predefinita di una migrazione di algoritmo avviata dalla governance (circa 56 giorni con blocchi da ≈4,8 s) |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2` (richiesto)            | Modalità di applicazione: 0=disattivata, 1=opzionale, 2=richiesta        |

Il registro degli algoritmi (id 1 `dilithium5`, id 2 `mlkem1024`) è stato della chain e non un parametro. Le chiavi vengono registrate esplicitamente con `MsgRegisterPQCKey` o `MsgRegisterPQCKeyV2`; non esiste alcuna registrazione automatica. Dalla v3.2.3 la chain rifiuta chiavi pubbliche deboli, degeneri e già utilizzate, e `MsgRegisterPQCKeyV2` accetta una prova di possesso (`tx pqc register-key-v2 ... --pqc-key <name>`) che la chain verifica quando è presente. Era opzionale fino alla v3.3.0. Dalla v3.3.0 (testnet dall'8 dicembre 2026, mainnet dall'altezza 4.881.500) è obbligatoria per ogni nuova registrazione su entrambe le reti: una registrazione senza di essa viene rifiutata prima di entrare in un blocco (nessuna commissione), una prova non valida che arriva in un blocco viene rifiutata con codice `pqc` 231 e la commissione viene addebitata, e il vecchio `MsgRegisterPQCKey` viene rifiutato. Le chiavi registrate in precedenza continuano a funzionare e possono essere dimostrate in seguito con `tx pqc prove-key`.

### Limiti della finestra di autorizzazione EVM {#evm-window-limits}

I limiti di una [finestra di autorizzazione EVM](/getting-started/first-transaction#evm-window) sono costanti di protocollo e non parametri di modulo:

| Limite | Valore |
| ----- | ----- |
| `blocks` massimo | 17,280 (circa 23 ore con blocchi da ≈4,8 s) |
| `max_txs` massimo | 1,000 |
| `max_value` | maggiore di 0 (uqor; valore trasferito più la commissione massima di ciascuna transazione) |
| `allowed_targets` massimo | 16 indirizzi destinatari (ambito opzionale, v3.2.3) |

Dalla v3.2.3 una finestra può essere ristretta anche con `native_only` (solo trasferimenti nativi semplici di QOR). `allowed_targets` limita quali contratti e token possono essere toccati, non quanto: un token elencato ammette qualsiasi importo, incluso `approve`. Le finestre vincolano solo le transazioni della lane EVM firmate in modo classico; i messaggi Cosmos con firma ibrida (chiamate cross-VM, authz) ne restano fuori.

---

## Modulo AI (`x/ai`)

La configurazione del modulo (`qorechaind query ai config`):

| Parametro           | Valore                 | Descrizione                                                                 |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | Punteggio di anomalia oltre il quale l'ante handler segnala una transazione |
| `routing_strategy`  | `reputation_weighted`  | Strategia di routing                                                        |
| `risk_threshold`    | `0.8`                  | Soglia del punteggio di rischio                                             |
| `max_tx_per_minute` | `600`                  | Limite di transazioni per mittente sulla lane Cosmos, conteggiato su una finestra di 30 blocchi (circa 144 s con blocchi da ≈4,8 s; il nome è storico). Applicato dalla v3.2.0; il valore predefinito è 10 |
| `max_evm_tx_per_minute` | non impostato (`0`) | Limite separato per mittente sulla lane EVM; `0` significa che vale `max_tx_per_minute`. Il conteggio è condiviso da entrambe le lane |
| `anomaly_action` | non impostato (flag) | `flag` assegna il punteggio, lo registra ed emette un evento senza rifiutare; `reject` rifiuta anche una transazione con punteggio superiore a `anomaly_threshold` |

I pesi dello scoring di frode e le soglie di gravità descritti nella pagina [AI Engine](/architecture/ai-engine) sono costanti del rilevatore, non parametri di modulo.

---

## Modulo Reputation (`x/reputation`)

| Parametro   | Valore | Descrizione                                          |
| ----------- | ------ | ---------------------------------------------------- |
| `alpha`     | `0.30` | Peso del punteggio di uptime (S\_i) nella formula di reputazione |
| `beta`      | `0.35` | Peso del punteggio di partecipazione (P\_i)          |
| `gamma`     | `0.20` | Peso del punteggio di comunità (C\_i)                |
| `delta`     | `0.15` | Peso del punteggio di anzianità (T\_i)               |
| `lambda`    | `1000` | Scala del decadimento temporale per i punteggi storici |
| `min_score` | `0.10` | Soglia minima di un punteggio di reputazione         |

Formula di reputazione: `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i` con decadimento temporale applicato ai punteggi storici.

---

## Modulo QCA (`x/qca`)

:::note Implementato, non ancora attivo
La logica CPoS a triplo pool è implementata in `x/qca` e questi parametri sono on-chain, ma **non sono ancora collegati alla produzione dei blocchi, ai reward, allo slashing né al conteggio della governance**. Lo slashing in vigore è quello del modulo standard `x/slashing` (vedi [Staking, slashing, governance, commissioni ed EVM](#core-modules)). Vedi [Meccanismo di consenso](/architecture/consensus-mechanism).
:::

La configurazione (`qorechaind query qca config`):

| Parametro                       | Valore              | Descrizione                                           |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | Impostazione del genesis per la ponderazione tramite reputazione |
| `min_reputation_score`          | `0.1`               | Punteggio di reputazione minimo                       |
| `pool_classification_interval`  | `1000` blocchi      | Blocchi tra una classificazione dei pool e l'altra    |
| `pool_weight_rpos`              | `0.40`              | Peso di proposta del pool RPoS                        |
| `pool_weight_dpos`              | `0.35`              | Peso di proposta del pool DPoS                        |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | Delega minima per il pool DPoS (10.000 QOR)         |
| `pool_rep_percentile_rpos`      | `70`                | Percentile di reputazione per il pool RPoS            |
| `bonding_alpha`                 | `0.1`               | Parametro della bonding curve                         |
| `bonding_beta`                  | `1.0`               | Parametro della bonding curve                         |
| `bonding_phase_multiplier`      | `1.5`               | Moltiplicatore di fase della bonding curve            |
| `slashing_base_rate`            | `0.01`              | Tasso base dello slashing progressivo                 |
| `slashing_escalation_factor`    | `1.5`               | Fattore di escalation dello slashing progressivo      |
| `slashing_max_penalty`          | `0.33`              | Penale massima dello slashing progressivo             |
| `slashing_decay_halflife`       | `100,000` blocchi   | Emivita di decadimento dello slashing progressivo     |
| `qdrw_enabled`                  | `false`             | Il conteggio QDRW è disattivato                       |
| `qdrw_xqore_multiplier`         | `2.0`               | Peso di xQORE nella formula QDRW                      |
| `qdrw_rep_min_multiplier`       | `0.5`               | Limite inferiore del moltiplicatore di reputazione    |
| `qdrw_rep_max_multiplier`       | `2.0`               | Limite superiore del moltiplicatore di reputazione    |

---

## Modulo Burn (`x/burn`)

| Parametro              | Valore                       | Descrizione                                           |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | Frazione del fee collector bruciata                   |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | Commissione di burn fissa per la creazione di un contratto |
| `ai_service_burn_rate` | `0.50`                       | Frazione delle commissioni dei servizi AI bruciata    |
| `bridge_burn_rate`     | `1.00`                       | Frazione delle commissioni del bridge bruciata        |
| `failed_tx_burn_rate`  | `0.10`                       | Frazione del gas delle transazioni fallite bruciata (applicata dalla chain dalla v3.2.2) |
| `validator_share`      | `0.37`                       | Frazione distribuita ai validatori                    |
| `treasury_share`       | `0.20`                       | Frazione inviata alla treasury                        |
| `staker_share`         | `0.10`                       | Frazione distribuita agli staker                      |
| `light_node_share`     | `0.03`                       | Frazione distribuita ai light node                    |
| `enabled`              | `true`                       | Flag di attivazione del modulo                        |

La suddivisione delle commissioni è **37 / 30 / 20 / 10 / 3** tra validatori, burn, treasury, staker e light node; le quote devono sommare a `1.00`. Esiste anche un `milestone_burn_schedule`. Vedi [Tokenomics](/architecture/tokenomics).

I valori qui sopra sono quelli della mainnet. La testnet (v3.3.0, letto il 14 dicembre 2026) ha `gas_burn_rate` `0.10`, `validator_share` `0.40`, `staker_share` `0.12` e una ulteriore `developer_share` di `0.15` (versata al community pool finché `developer_address` è vuoto, come lo è lì); inoltre ripartisce l'emissione separatamente dalle commissioni. Vedi [Differenze tra testnet e mainnet](#testnet-differences).

---

## Modulo xQORE (`x/xqore`)

:::caution Non ancora disponibile on-chain
La contabilità del modulo xQORE esiste, ma **non esiste alcuna transazione di lock o unlock** su nessuna delle due reti: al momento non è possibile bloccare alcun QOR e non è stato coniato alcun xQORE. Esistono solo query di lettura (`GET /qorechain/xqore/v1/params`, `/position/{address}` e `/totals`, e `qorechaind query xqore`), e i totali sono pari a zero (verificato l'11 dicembre 2026). I valori seguenti sono la configurazione del genesis.
:::

| Parametro                 | Valore                 | Descrizione                                          |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | Moltiplicatore del potere di voto per i detentori di xQORE |
| `min_lock_amount`         | `1,000,000 uqor`       | Importo minimo da bloccare (1 QOR)                   |
| `penalty_burn_rate`       | `0.0`                  | Frazione delle penali di uscita bruciata (tutte vengono ridistribuite) |
| `rebase_interval`         | `100` blocchi          | Blocchi tra gli eventi di rebase PvP                 |
| `enabled`                 | `true`                 | Flag di attivazione del modulo                       |

Penali di uscita: 50 % (blocco inferiore a 30 giorni), 35 % (30–90 giorni), 15 % (90–180 giorni), 0 % (oltre 180 giorni). Moltiplicatori di blocco: 1,0 / 1,2 / 1,4 / 1,7 / 2,0 a 0 / 90 / 180 / 365 / 730 giorni.

---

## Modulo Inflation (`x/inflation`)

| Parametro              | Valore                  | Descrizione                                           |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule` (legacy) o `fixed` (dalla v3.1.94)         |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86.000 QOR) | Coniato per epoca in modalità fixed (16.239 QOR prima della proposta di governance 10, 19 ottobre 2026) |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590.000.000 QOR) | Tetto cumulativo rigido (114.285.714 QOR prima della proposta 10) |
| `epoch_length`         | `43,200` blocchi        | Blocchi per epoca (circa 57,6 ore con blocchi da ≈4,8 s) |
| `schedule`             | 17,5 %, 11 %, 7 %, 7 %, 2 % | Tassi legacy su base annua, inutilizzati in modalità fixed |
| `enabled`              | `true`                  | Flag di attivazione del modulo                        |

Il modulo conia questa emissione nel fee collector fino al raggiungimento del tetto. La prima epoca a 86.000 QOR inizia al blocco 3,672,000. Il 23 ottobre 2026 (epoca 86) erano stati coniati 105.420.896,21 QOR e ne restavano 484.579.103,79 sotto il tetto (`GET /qorechain/inflation/v1/epoch_info`). Vedi [Tokenomics](/architecture/tokenomics#supply-and-emission).

---

## Modulo RL Consensus (`x/rlconsensus`)

Il modulo `x/rlconsensus` implementa **PRISM**, il livello di ottimizzazione basato sul reinforcement learning. Sulla mainnet è in modalità osservazione: non sono caricati pesi di policy, quindi non regola nulla, e i quattro messaggi di controllo di PRISM sono disattivati dal circuit breaker (vedi [Stato del circuit breaker](#circuit-breaker)). Sulla testnet l'agente funziona in **modalità shadow** con una piccola policy dimostrativa caricata: osserva ogni 10 blocchi e registra un'azione proposta senza modificare alcun valore. La tabella riporta i valori della mainnet; la testnet differisce solo per `agent_mode` (`0`, shadow). Entrambe le reti li servono tramite REST (`GET /qorechain/rlconsensus/v1/params`, dalla v3.2.6; la mainnet ha risposto 200 con i valori qui sotto il 4 novembre 2026). L'agente della mainnet non ha compiuto alcun passo (`total_steps` `0`).

| Parametro                        | Valore         | Descrizione                                                   |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | Flag di attivazione del modulo                                |
| `observation_interval`           | `10`           | Blocchi tra i campioni di osservazione di PRISM               |
| `agent_mode`                     | `1` (conservative) | Modalità agente: 0=shadow, 1=conservative, 2=autonomous, 3=paused |
| `max_change_conservative`        | `0.10`         | Variazione massima del parametro per azione in modalità conservative |
| `max_change_autonomous`          | `0.25`         | Variazione massima del parametro per azione in modalità autonomous |
| `circuit_breaker_window`         | `50`           | Finestra del circuit breaker                                  |
| `circuit_breaker_threshold`      | `0.50`         | Soglia del circuit breaker                                    |
| `reward_weight_throughput`       | `0.30`         | Peso del reward per il throughput                             |
| `reward_weight_finality`         | `0.25`         | Peso del reward per la finalità                               |
| `reward_weight_decentralization` | `0.20`         | Peso del reward per la decentralizzazione                     |
| `reward_weight_mev`              | `0.15`         | Peso del reward per l'MEV                                     |
| `reward_weight_failed_txs`       | `0.10`         | Peso del reward per le transazioni fallite                    |
| `default_block_time_ms`          | `5000`         | Tempo di blocco predefinito nella baseline di osservazione (non il tempo di blocco reale) |
| `default_base_gas_price`         | `100`          | Prezzo base del gas predefinito nella baseline di osservazione |
| `default_validator_set_size`     | `100`          | Dimensione predefinita del set di validatori nella baseline di osservazione |

---

## Modulo Bridge (`x/bridge`)

:::caution Non attivo
Tutte le 37 configurazioni di chain sono in stato `pending` su entrambe le reti e non è stata creata alcuna operazione di bridge. La mainnet non ha alcun validatore del bridge né alcun canale IBC. La testnet ha tre validatori del bridge registrati per i test e dieci canali di trasferimento ICS-20 aperti verso reti di test pubbliche (verificato l'11 dicembre 2026). Vedi [Architettura del bridge](/architecture/bridge-architecture).
:::

`GET /qorechain/bridge/v1/config`:

| Parametro                  | Valore                      | Descrizione                                       |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | Validatori richiesti per il set di attestazione   |
| `attestation_threshold`    | `7`                         | Attestazioni richieste                            |
| `challenge_period_secs`    | `86400`                     | Periodo di contestazione (24 ore)                 |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100.000 QOR) | I trasferimenti superiori a questo importo attendono il periodo di contestazione |
| `enabled`                  | `true`                      | Flag di attivazione del modulo                    |

Le impostazioni per singola chain (`min_confirmations`, `max_single_transfer`, `daily_limit`) risiedono nella configurazione di ciascuna chain, non nei parametri del modulo.

---

## Modulo Multilayer (`x/multilayer`)

| Parametro                      | Valore           | Descrizione                                       |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10` (testnet: `64`) | Numero massimo di sidechain registrate        |
| `max_paychains`                | `50`             | Numero massimo di paychain registrate             |
| `min_anchor_interval`          | `100`            | Intervallo di ancoraggio minimo (blocchi)         |
| `max_anchor_interval`          | `1000`           | Intervallo di ancoraggio massimo (blocchi)        |
| `default_challenge_period`     | `86400` s        | Periodo di contestazione predefinito (1 giorno)   |
| `min_sidechain_stake`          | `1,000,000,000`  | Stake minimo per registrare una sidechain (1.000 QOR) |
| `min_paychain_stake`           | `100,000,000`    | Stake minimo per registrare una paychain (100 QOR) |
| `routing_enabled`              | `true`           | Routing cross-layer abilitato                     |
| `routing_confidence_threshold` | `0.6`            | Soglia di confidenza per il routing automatico    |
| `cross_layer_fee_bundling`     | `true`           | Un unico pagamento di commissioni può coprire più layer |

---

## Modulo Cross-VM (`x/crossvm`)

| Parametro             | Valore  | Descrizione                                    |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | Dimensione massima del messaggio cross-VM in byte (64 KB) |
| `max_queue_size`      | `1000`  | Numero massimo di messaggi in attesa nella coda cross-VM |
| `queue_timeout_blocks`| `100`   | Blocchi prima che un messaggio in attesa vada in timeout |
| `enabled`             | `true`  | Flag di attivazione del modulo                 |
| `bridge_allowed_targets` | `[]` (vuota) sulla mainnet; sulla testnet otto voci `cosmwasm:qor1...` e una voce `svm:`, il programma System `svm:11111111111111111111111111111111` (letto l'11 dicembre 2026; l'elenco cambia con la governance) | Allowlist, gestita dalla governance, dei contratti di destinazione che il bridge cross-VM può chiamare (v3.2.5); una lista vuota non ne consente nessuno |
| `bridge_target_pins` | vuoto sulla mainnet; una voce per ogni contratto vincolato sulla testnet | Lega una voce dell'allowlist al codice che il contratto deve eseguire |
| `max_pending_per_sender` | `100` | Numero massimo di chiamate in coda che un mittente può avere in attesa |
| `max_cosmos_tx_gas` | `50000000` | Limite massimo di gas che una transazione della lane Cosmos può dichiarare |
| `record_retention_blocks` | `100000` | Per quanto tempo si conservano i record delle chiamate in coda concluse |
| `max_block_wasm_gas` | `3000000` | Budget di esecuzione di QoreChain Native per blocco |
| `max_tx_wasm_share_bps` | `5000` | Quota di quel budget che una transazione può usare (punti base) |
| `max_block_level_wasm_gas` | `10000000` | Limite per una chiamata a un contratto fatta fuori da una transazione |
| `queue_wasm_reserve_bps` | `2500` | Quota del budget del blocco riservata alla coda |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | Uso del budget oltre il quale il fattore di congestione sale, e il suo massimo (`wasm_congestion_factor_micro` riporta il fattore attuale; `1000000` vale 1,0) |
| `max_block_upload_bps` | `5000` | Pool per il caricamento di codice per blocco, come quota del budget delle transazioni |
| `max_queue_timeouts_per_block` | `100` | Numero massimo di chiamate in coda scadute in un blocco |

Sulla testnet la proposta di governance 32 (approvata il 3 novembre 2026) ha attivato il precompile del bridge da EVM a QoreChain Native a `0x...0901` e ha riempito l'allowlist; è testato, vedi [Cronologia delle versioni](/appendix/version-history#v327). Dalla v3.2.10 il bridge della testnet raggiunge anche i programmi SVM in allowlist (vedi [Da EVM a SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `MsgCrossVMCall` è ancora disattivato sulla mainnet dal circuit breaker e non è nell'elenco della testnet (entrambi gli elenchi letti il 29 novembre 2026). Le direzioni esistenti sono elencate in [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what). Dalla v3.2.5 entrambe le reti servono questi valori tramite REST (`GET /qorechain/crossvm/v1/params`); prima della v3.2.5 la mainnet rispondeva 501.

---

## Modulo SVM (`x/svm`)

Valori del genesis:

| Parametro               | Valore       | Descrizione                                  |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | Dimensione massima del binario del programma in byte (10 MB) |
| `max_account_data_size` | `10485760`   | Dimensione massima dei dati di un account in byte (10 MB) |
| `compute_budget_max`    | `1400000`    | Unità di calcolo massime per transazione (1,4M) |
| `lamports_per_byte`     | `3480`       | Costo di rent per byte in lamport            |
| `rent_exemption_multi`  | `2.0`        | Anni di rent richiesti per l'esenzione       |
| `enabled`               | `true`       | Flag di attivazione del modulo               |
| `svm_slot_offset`       | `0`          | Offset dello slot                            |
| `default_sig_scheme`    | `0`          | Schema di firma predefinito                  |
| `max_cpi`               | `4`          | Profondità massima di cross-program-invocation |

La tabella mostra i valori del genesis. Il 29 novembre 2026 `GET /qorechain/svm/v1/params` mostrava `enabled` `false` sulla mainnet, dove la lane di transazioni SVM è chiusa, ed `enabled` `true` sulla testnet, dove è aperta (vedi [Reti](/appendix/networks)).

Entrambe le reti riportano anche limiti sul valore che l'SVM detiene e sposta. Al 14 dicembre 2026:

| Parametro | Mainnet | Testnet | Descrizione |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000` (10.000 QOR) | Tetto agli uqor detenuti dall'account di modulo SVM; `0` significa nessun tetto |
| `max_custody_hard_uqor` | `0` | `1000000000000` (1.000.000 QOR) | Limite assoluto sullo stesso saldo; `0` significa nessun limite |
| `max_account_excess_uqor` | `0` | `10000000000` (10.000 QOR) | Tetto a quanto un account detiene oltre il proprio minimo esente da rent; `0` significa nessun tetto |

La testnet (v3.3.0) riporta altri campi: `deploy_mode` (`PERMISSIONLESS`), `xvm_link_allow_upgradeable` (`true`), `xvm_bridge_any_cpi` (`false`) e limiti di valore per transazione, per firmatario, a livello di chain e per finestra, tutti `0` (nessun limite). La lane SVM della mainnet è chiusa.

---

## Modulo RDK (`x/rdk`)

`qorechaind query rdk config`:

| Parametro                   | Valore               | Descrizione                                   |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100` (testnet: `200`) | Numero massimo di rollup registrati         |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| Stake minimo dell'operatore (10.000 QOR)      |
| `rollup_creation_burn_rate` | `0.01`               | Frazione dello stake di creazione bruciata (1%) |
| `default_challenge_window`  | `604,800` s (testnet: `3,600` s) | Finestra di contestazione predefinita (7 giorni; 1 ora sulla testnet) |
| `max_da_blob_size`          | `2,097,152`          | Dimensione massima del blob DA in byte (2 MB) |
| `blob_retention_blocks`     | `432,000`            | Blocchi per cui conservare i blob DA (circa 24 giorni con blocchi da ≈4,8 s) |
| `max_batches_per_block`     | `10`                 | Numero massimo di batch elaborati per blocco  |

Gli stessi valori sono serviti tramite REST da `GET /qorechain/rdk/v1/params` su entrambe le reti dalla v3.2.5 (verificato il 30 ottobre 2026). Dalla v3.2.5 questi parametri RDK vengono modificati dalla governance. Nessun rollup è stato creato sulla mainnet; la testnet ha rollup (30 elencati, di cui 27 attivi, l'11 dicembre 2026).

---

## Modulo FairBlock (`x/fairblock`)

Valori del genesis. `GET /qorechain/fairblock/v1/config` risponde su entrambe le reti e l'11 dicembre 2026 mostrava gli stessi valori:

| Parametro            | Valore  | Descrizione                                 |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | La cifratura tIBE di FairBlock è disattivata |
| `tibe_threshold`     | `5`     | Numero minimo di share di chiave di decifratura richieste |
| `decryption_delay`   | `3`     | Blocchi dopo la finalizzazione prima della decifratura |
| `max_encrypted_size` | `65536` | Dimensione massima del payload cifrato in byte |

---

## Modulo Gas Abstraction (`x/gasabstraction`)

Configurazione del genesis (`enabled = true`, `native_denom = uqor`):

| Denom token | Tasso di conversione | Descrizione            |
| ----------- | -------------------- | ---------------------- |
| `uqor`      | `1.0`                | Token nativo QOR (1:1) |
| `ibc/USDC`  | `1.0`                | USDC trasferito via IBC |
| `ibc/ATOM`  | `10.0`               | ATOM trasferito via IBC |

Il tasso di conversione è quello usato quando si converte una commissione pagata in quel token.

:::note Nessun token IBC accettato per le commissioni
Sulla mainnet non è aperto alcun canale IBC, quindi lì non possono esistere `ibc/USDC` né `ibc/ATOM`. La testnet ha canali IBC, ma anche la sua lista dei token accettati è solo `uqor` (la lista in uso su entrambe le reti contiene solo `uqor`). Le commissioni si pagano in `uqor`.
:::

---

## Modulo Light Node (`x/lightnode`)

| Parametro                | Valore             | Descrizione                                          |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | Commissione per registrare un light node       |
| `heartbeat_interval`     | `1000` blocchi     | Blocchi tra gli heartbeat richiesti (circa 80 minuti con blocchi da ≈4,8 s) |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1.000 QOR) | Stake minimo delegato dall'operatore |
| `reward_share`           | `0.03`             | Quota del fee collector accantonata per i light node |
| `min_uptime_for_rewards` | `0.80`             | Frazione minima di uptime per l'idoneità ai reward   |
| `max_light_nodes`        | `10,000`           | Numero massimo di light node registrati              |
| `heartbeat_grace_period` | `100` blocchi      | Periodo di tolleranza per un heartbeat in ritardo    |

La contabilità dei reward è attiva. `GET /qorechain/lightnode/v1/reward_pool` riporta il pool (`balance`, `reserved`, `outstanding`, `payable`, `distributable`) e il limite di reward per nodo. Dalla v3.2.3 il limite è `max_reward_per_month_per_node`, **2.000 QOR (`2000000000` uqor) per nodo ogni 30 giorni**, riproporzionato in base al tempo di blocco e scalato in base all'uptime del nodo; il precedente valore per blocco (`max_reward_per_block_per_node`, `1713` uqor) continua a essere riportato. L'11 dicembre 2026 il pool della mainnet conteneva una riserva di circa 10.325,9 QOR (`reserved`). La registrazione è aperta e subordinata a una licenza: a quella data su ciascuna rete erano state concesse dodici licenze `lightnode_operator` e su ciascuna rete erano registrati quattro light node (tre dei quali attivi sulla mainnet) (`GET /qorechain/license/v1/holders/lightnode_operator`, `GET /qorechain/lightnode/v1/stats`). Vedi [Light Node](/light-node/overview#reward-program-status) e [Tokenomics](/architecture/tokenomics#stranded-and-reserve).

---

## Modulo AMM (`x/amm`)

| Parametro               | Valore                        | Descrizione                         |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | Commissione di swap (0,30%)         |
| `protocol_fee_bps`      | `10`                          | Quota della commissione di protocollo (0,10%) |
| `min_liquidity`         | `1000`                        | Liquidità minima                    |
| `max_pools_per_creator` | `50`                          | Numero massimo di pool per creatore |
| `lp_token_decimals`     | `6`                           | Decimali di visualizzazione delle quote LP (le quote sono voci di registro, non token) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | Commissione per creare un pool      |
| `max_swap_impact_bps`   | `500`                         | Impatto di prezzo massimo di uno swap (5%) |
| `enabled`               | `true`                        | Flag di attivazione del modulo      |

La mainnet non ha alcun pool; la testnet ha pool (7 l'11 dicembre 2026). `MsgPausePool` / `MsgResumePool` sono disattivati sulla mainnet.

---

## Smart Account (`x/abstractaccount`)

:::caution Disattivato sulla mainnet
Sulla mainnet `enabled` è `false` (sulla testnet è `true`, verificato il 27 ottobre 2026): la registrazione di un authenticator, l'esecuzione tramite uno di essi e la creazione di uno smart account sono tutte rifiutate finché è disattivato. Controlla `GET /qorechain/abstractaccount/v1/config` prima di costruire su queste funzionalità.
:::

| Parametro             | Valore   | Descrizione                      |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false` (testnet: `true`) | Flag di attivazione del modulo |
| `max_session_keys`    | `10`     | Numero massimo di session key per account |
| `max_spending_rules`  | `5`      | Numero massimo di regole di spesa |
| `default_session_ttl` | `86400` s| Durata predefinita di una session key |

---

## Modulo di staking a blocco temporale (`x/stakingtier`)

`GET /qorechain/stakingtier/v1/params`, letto il 14 dicembre 2026; uguale su entrambe le reti:

| Parametro | Valore | Descrizione |
| --- | --- | --- |
| `enabled` | `true` | Flag di attivazione del modulo |
| `lock_tiers` | 3, 6 e 12 mesi | Durate del blocco |
| `min_lock_amount` | `10000000` uqor (10 QOR) | Importo minimo di un singolo blocco |
| `early_unlock_penalty_bps` | `500` (5%) | Penale bruciata quando un blocco termina in anticipo |

La risposta contiene anche impostazioni di bonus, che non sono un rendimento promesso e possono essere modificate dalla governance. Vedi [Staking e delega](/user-guide/staking-and-delegation#time-locked-staking).

---

## Staking, slashing, governance, commissioni ed EVM {#core-modules}

Moduli standard del Cosmos SDK e dell'EVM, tutti letti in diretta sulla mainnet il 27 ottobre 2026 (invariati rispetto alle letture precedenti). La testnet coincide, salvo per i periodi di voto della governance, i precompile EVM attivi e il permesso di istanziazione di QoreChain Native (vedi [Differenze tra testnet e mainnet](#testnet-differences)).

| Modulo | Parametro | Valore |
| --- | --- | --- |
| Staking | `unbonding_time` | 1,814,400 s (21 giorni) |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| Slashing | `signed_blocks_window` | 10,000 blocchi (circa 13 ore con blocchi da ≈4,8 s) |
| | `min_signed_per_window` | 5 % (un validatore che firma meno del 5 % della finestra viene messo in jail) |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | 1 % |
| | `slash_fraction_double_sign` | 5 % |
| Governance | `min_deposit` | 10,000,000 uqor (10 QOR) |
| | `max_deposit_period` / `voting_period` | 172,800 s (2 giorni) ciascuno |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| Distribution | `community_tax` | 0.02 |
| Fee market | `min_gas_price` | 0,1 uqor per gas |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| Block | `max_gas` (letto l'11 dicembre 2026) | 500,000,000 |
| EVM | limite di gas per transazione (`GET /qorechain/pqc/v1/evm_limits`, letto l'11 dicembre 2026) | 16,777,216 su entrambe le reti (mainnet letta il 22 dicembre 2026 dopo la v3.3.0; prima era 30,000,000) |
| EVM | `precompile_input_max_bytes` (stessa route, letto il 14 dicembre 2026) | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor` (18 decimali) |
| | accesso alla creazione / chiamata di contratti | senza permessi |
| | `active_static_precompiles` | vuoto sulla mainnet (nessun precompile EVM è attivo; la testnet ne ha dodici attivi, vedi sotto) |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## Stato del circuit breaker {#circuit-breaker}

La chain può disattivare singoli tipi di messaggio tramite il circuit breaker del Cosmos SDK, controllato dall'account delle operazioni della fondazione e dalla governance. Un tipo di messaggio disattivato viene rifiutato all'ante handler su ogni lane. L'elenco in tempo reale si trova in `GET /cosmos/circuit/v1/disable_list`.

**Mainnet (29 novembre 2026, 17 voci):** `MsgGrant` di authz; creazione di account di vesting (`MsgCreateVestingAccount`, `MsgCreatePermanentLockedAccount`, `MsgCreatePeriodicVestingAccount`); QoreChain Native `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2`; AMM `MsgPausePool`, `MsgResumePool`; `crossvm.MsgCrossVMCall`; `multilayer.MsgUpdateLayerStatus`; `pqc.MsgDeprecateAlgorithm`, `pqc.MsgDisableAlgorithm`; e i quattro messaggi di controllo di PRISM (`MsgSetAgentMode`, `MsgUpdatePolicy`, `MsgUpdateRewardWeights`, `MsgResumeAgent`). La lane EVM (`MsgEthereumTx`) è **aperta**: era stata disattivata dal 16 al 25 settembre ed è stata riaperta dall'upgrade v3.2.0.

**Testnet (29 novembre 2026, 1 voce):** `MsgStoreCode` di QoreChain Native (caricamento dei contratti). L'istanziazione non è disattivata lì. In precedenza, il 7 novembre 2026, l'elenco conteneva anche `MsgExecuteProgram` di SVM (messo in pausa dalla proposta di governance 31 della testnet).

Ogni tipo di messaggio che non compare nell'elenco di una rete è abilitato su quella rete, inclusi i messaggi standard di bank, staking, governance, distribution e di registrazione `x/pqc`. Sulla mainnet l'elenco include `MsgGrant` di authz. L'elenco è controllato dalla governance e può cambiare; interrogalo sempre.

---

## Differenze tra testnet e mainnet {#testnet-differences}

Letti in diretta il 27 ottobre 2026 e ricontrollati il 30 ottobre 2026 dopo l'upgrade v3.2.5; le route, le tabelle dei parametri citate sopra, il numero di voci del circuit breaker, l'elenco delle precompile e la proposta sono stati riletti sulla mainnet il 4 novembre 2026 dopo la v3.2.6. La mainnet `qorechain-vladi` esegue la **v3.3.0** (dall'altezza 4.881.500, 22 dicembre 2026, proposta di governance 22; la v3.2.10 è stata applicata all'altezza 4.653.500 il 9 dicembre 2026 dalla proposta di governance accelerata 21, la v3.2.9 era stata applicata all'altezza 4.420.000 il 26 novembre 2026, la v3.2.8 era stata applicata all'altezza 4.273.000 il 18 novembre 2026, la v3.2.7 era stata applicata all'altezza 4.164.600 il 12 novembre 2026, la v3.2.6 all'altezza 4.020.000 il 4 novembre 2026, la v3.2.5 era stata applicata all'altezza 3.906.833 il 29 ottobre 2026 e la v3.2.4 all'altezza 3.742.566 il 23 ottobre 2026). La testnet `qorechain-diana` esegue la **v3.3.0** dall'altezza 11.529.500 (8 dicembre 2026, proposta di testnet accelerata 73), undici giorni prima della mainnet: la v3.2.4 è arrivata all'altezza 8.337.253 (19 ottobre 2026), la v3.2.5 all'altezza 8.890.800 (26 ottobre), la v3.2.6 all'altezza 8.970.638 (27 ottobre), la v3.2.7 all'altezza 9.594.600 (6 novembre), la v3.2.8 all'altezza 9.929.500 (12 novembre), la v3.2.9 all'altezza 10.424.000 (20 novembre), la v3.2.10 all'altezza 10.654.800 (24 novembre) e la v3.3.0 all'altezza 11.529.500 (8 dicembre). I valori della testnet nella tabella sono stati riletti il 7 novembre 2026 (elenco dei precompile, circuit breaker, allowlist cross-VM); il circuit breaker e l'allowlist cross-VM sono stati letti di nuovo su entrambe le reti, con il flag `enabled` di SVM, il 29 novembre 2026; il resto della colonna testnet risale alle letture precedenti. La testnet è una rete di staging che riceve ogni release per prima ed è configurata per i test, quindi i valori qui sotto differiscono da quelli della mainnet. Oltre alla configurazione della testnet e alle scelte di governance, la testnet include le aggiunte della v3.2.7 e della v3.2.8, che sono anche sulla mainnet (la v3.2.7 dal 12 novembre 2026, la v3.2.8 dal 18 novembre 2026; elencate in [Cronologia delle versioni](/appendix/version-history#v328)). Il 19 novembre 2026 il circuit breaker della mainnet sospendeva ancora i messaggi indicati nella tabella qui sotto, quindi le aggiunte su contratti e cross-VM che ne hanno bisogno restano per ora sospese sulla mainnet. I valori di staking, slashing, distribuzione, fee-market, ERC-20, AMM, light node, bridge, gas abstraction e staking con blocco temporale elencati in questa pagina sono stati confrontati uno per uno su release precedenti e coincidevano; la testnet v3.3.0 ha ulteriori campi di parametri che questa tabella non elenca.

| Area | Mainnet | Testnet |
| ---- | ------- | ------- |
| Periodi di voto della governance | `voting_period` 172.800 s (2 giorni); `expedited_voting_period` 86.400 s (1 giorno) | `voting_period` 14.400 s (4 ore); `expedited_voting_period` 3.600 s (1 ora). Depositi, quorum e soglie sono gli stessi |
| `x/inflation` | `emission_mode` `fixed`; `fixed_epoch_emission` 86.000 QOR; `max_total_emission` 590.000.000 QOR; `target_apy_bps` `0` | `emission_mode` `target_apy`; `target_apy_bps` `2000`; `fixed_epoch_emission` 16.239 QOR; `max_total_emission` 3.950.390.341.362.112.750 uqor, già raggiunto (`remaining_emission` `0` su `/qorechain/inflation/v1/epoch_info`, quindi la testnet non conia altro) |
| Limiti e fonte dell'emissione | nessuno riportato | `min_epoch_emission` 100.000 QOR e `max_epoch_emission` 161.795 QOR per epoca; `emission_source` `mint` (letto il 14 dicembre 2026) |
| Precompile statici EVM attivi | nessuno (`[]`) | dodici (letto il 14 dicembre 2026): `0x...0100`, `0x...0400`, i precompile standard di staking (`0x...0800`), distribuzione (`0x...0801`), ICS-20 (`0x...0802`), bank (`0x...0804`), governance (`0x...0805`) e slashing (`0x...0806`) (aggiunti dalla proposta di governance 78 della testnet, 13 dicembre 2026), il bridge cross-VM a `0x...0901` (attivo dalla proposta 32 della testnet, con un'allowlist di contratti verificati), il precompile dei parametri PRISM a `0x...0C01` e i precompile a `0x...0a01` e `0x...0a02` |
| Agente PRISM (`x/rlconsensus`) | Modalità osservazione, nessuna policy caricata; messaggi di controllo disattivati | Modalità shadow con una policy dimostrativa (impostata dalla governance della testnet); `GET /qorechain/rlconsensus/v1/...` risponde su entrambe le reti dalla v3.2.6 |
| Smart account (`x/abstractaccount`) | `enabled` `false` | `enabled` `true` |
| RDK (`x/rdk`) | `max_rollups` 100; `default_challenge_window` 604.800 s | `max_rollups` 200; `default_challenge_window` 3.600 s |
| Multilayer (`x/multilayer`) | `max_sidechains` 10 | `max_sidechains` 64 |
| Permesso di istanziazione di QoreChain Native | `Nobody` | `Everybody` (il caricamento del codice resta `Nobody` su entrambe) |
| Circuit breaker | 17 voci (29 novembre 2026, vedi sopra), inclusi `MsgCrossVMCall`, `MsgInstantiateContract`, `MsgInstantiateContract2` e `MsgGrant` di authz | 1 voce (29 novembre 2026): `MsgStoreCode` di QoreChain Native |
| Lane di transazioni SVM (`x/svm` `enabled`, 29 novembre 2026) | `false` (chiusa) | `true` (aperta) |
| Route dei parametri tramite REST | Come la testnet: `/qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/params`, `/qorechain/reputation/v1/params`, `/qorechain/crossvm/v1/params` e `/qorechain/rdk/v1/params` hanno risposto tutte 200 il 4 novembre 2026 | Le stesse route rispondono |
| Tempo di blocco e validatori | circa 4,8 s; 8 validatori bonded | circa 1,5 s; 4 validatori bonded |
| Firme dei blocchi dei validatori | Ed25519 e, accanto, ML-DSA-65 dal blocco 4.924.700 (24 dicembre 2026); obbligatoria da quel blocco | Ed25519 e, dal blocco 11.572.700 (9 dicembre 2026), una firma ML-DSA-65 obbligatoria accanto |
| Ripartizione delle commissioni (validatori / burn / treasury / staker / light node / sviluppatori), letta l'11 dicembre 2026 | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| Ripartizione dell'emissione (per stake / fissa per validatore / treasury / light node / burn), letta il 14 dicembre 2026 | segue la ripartizione delle commissioni | 77 / 10 / 10 / 3 / 0 |
| Limite di gas EVM per transazione | 16,777,216 (30,000,000 prima della v3.3.0) | 16,777,216 |
| Prima registrazione di una chiave post-quantistica | prova di possesso obbligatoria (dalla v3.3.0, altezza 4.881.500) | prova di possesso obbligatoria |
| Token di test | nessuno | fUSD, fETH e fBTC (vedi [Faucet](/dashboard/faucet#fest-tokens)) |

Entrambe le reti includono le novità della v3.2.4: il modulo opzionale di staking con blocco temporale `x/stakingtier` (49 moduli invece di 48; `GET /qorechain/stakingtier/v1/params`, blocco minimo 10 QOR, penale di sblocco anticipato 5 %), una tredicesima fonte di burn registrata (`staking_tier_penalty`; la v3.2.8 ne ha aggiunta una quattordicesima, `rollup_slash`), campi di reporting aggiuntivi del reward pool dei light node con un limite di reward che parte dalla registrazione del nodo stesso, il flag `possession_proven` sugli account PQC (la prova di possesso è rimasta opzionale per le chiavi degli account fino alla v3.3.0 ed è obbligatoria per le chiavi dei validatori del bridge), la finestra di contestazione RDK conteggiata in tempo di blocco, e le query `protocol_features` e `auth_nonce`. Vedi [Staking e delega](/user-guide/staking-and-delegation#time-locked-staking). Le novità della v3.2.6 sono riassunte nella [Cronologia delle versioni](/appendix/version-history#v326).
