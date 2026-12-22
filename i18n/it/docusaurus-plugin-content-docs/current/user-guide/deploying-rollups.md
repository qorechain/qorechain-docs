---
slug: /user-guide/deploying-rollups
title: Distribuzione dei Rollup
sidebar_label: Distribuzione dei Rollup
sidebar_position: 6
---

# Distribuzione dei Rollup

Questa guida è una breve introduzione al lancio di un rollup specifico per applicazione che effettua il settlement su QoreChain con il Rollup Development Kit (RDK). I comandi passo passo si trovano in **[Distribuire un Rollup](/rollups/deploying-a-rollup)**; questa pagina copre ciò di cui hai bisogno prima di iniziare.

:::caution Funzionalità in fase iniziale
Nessun rollup è stato creato sulla mainnet. La testnet ha rollup, inclusi rollup SNARK con batch finalizzati (verificato l'11 dicembre 2026). La mainnet (**`qorechain-vladi`**, EVM chain ID **9801**) esegue la versione della chain **v3.3.0** dal 22 dicembre 2026 (la v3.2.10 dal 9 dicembre, la v3.2.9 dal 26 novembre, la v3.2.8 dal 18 novembre, la v3.2.7 dal 12 novembre, la v3.2.6 dal 4 novembre, la v3.2.5 dal 29 ottobre), che porta le regole di settlement descritte in [comportamento della chain v3.2.5](/rollups/overview#v325) (qualsiasi account può risolvere una challenge, i batch si finalizzano in ordine) e le [modifiche della v3.2.8](/rollups/rdk-v328); la testnet (**`qorechain-diana`**, EVM chain ID **9800**) esegue la v3.3.0 dall'8 dicembre 2026, dopo la v3.2.10 dal 24 novembre, e la sua finestra di contestazione predefinita è di 1 ora anziché di 7 giorni. Convalida prima sulla testnet; il comportamento della finestra di contestazione è descritto in [Rollup Development Kit](/architecture/rollup-development-kit#optimistic-settlement).
:::

---

## Cos'è un rollup qui {#what-a-rollup-is-here}

Un rollup QoreChain è una chain specifica per applicazione che **esegue off-chain** e usa QoreChain per il **settlement**: registri il rollup on-chain, pubblichi batch di state root e (facoltativamente) blob di dati e commitment di prelievo. Il record on-chain riporta un profilo, una modalità di settlement, una modalità di sequencer, un backend di disponibilità dei dati, un modello gas e un'etichetta VM; la chain host non esegue le transazioni del tuo rollup.

---

## Profili Preimpostati {#preset-profiles}

L'RDK viene fornito con cinque profili preimpostati, ciascuno ottimizzato per una categoria applicativa comune:

| Profilo        | Settlement (proof)  | Sequencer | DA              | Modello gas    | VM       | Caso d'uso previsto |
| -------------- | ------------------- | --------- | --------------- | ------------ | -------- | ----------------- |
| **defi**       | zk (SNARK)          | dedicated | native          | EIP-1559     | EVM      | Applicazioni DeFi/AMM (lending, DEX, derivati) |
| **gaming**     | based               | based     | native          | flat         | custom   | Stato di gioco ad alto throughput ed esperienze in tempo reale |
| **nft**        | optimistic (fraud)  | based | native (Celestia DA pianificato) | standard | QoreChain Native | Minting NFT e workload di marketplace |
| **enterprise** | based               | based     | native          | subsidized   | EVM      | Distribuzioni permissioned e consortium con commissioni sponsorizzate |
| **custom**     | default: optimistic (fraud) | based | native | standard | EVM | Default di partenza; modifica ciò che il messaggio consente |

I nuovi rollup `nft` e `custom` richiedono `--execution-vm qledger-v1 --sequencing based` (dalla v3.2.8). Vedi [Profili Preimpostati](/rollups/preset-profiles) per i dettagli e le note sulla maturità (ad esempio, sulla mainnet non esiste alcun rollup ZK, e quindi alcun rollup `defi`, e il settlement ZK non è pronto per la produzione).

---

## Requisiti {#requirements}

| Requisito | Dettagli |
| ----------- | ------- |
| **Stake del rollup** | Almeno 10.000 QOR (`min_stake_for_rollup`, 10.000.000.000 uqor). Leggi il valore corrente: `qorechaind query rdk config` |
| **Burn di creazione** | L'1 % dello stake che fornisci viene bruciato alla creazione; il resto viene messo in escrow in un registro per singolo rollup. Quando fermi il rollup ottieni indietro ciò che vi resta (i prelievi e le ricompense per le fraud proof pagati da esso riducono il rimborso) |
| **Id del rollup** | Da 3 a 64 caratteri: lettere minuscole, cifre, `.`, `_` e `-`, che inizia con una lettera o una cifra. Un id che non rispetta queste regole viene rifiutato dopo che hai pagato la commissione, quindi controllalo prima (l'RDK TypeScript 0.6.0 lo controlla prima di trasmettere) |
| **Stake di registrazione del layer** | La creazione di un rollup registra anche un layer presso il modulo multilayer, che blocca ulteriori 1.000 QOR del creatore (restituiti quando il rollup viene fermato). Senza quel saldo il layer non viene creato e il rollup non può essere ancorato |
| **Account** | Un account finanziato con una chiave post-quantum registrata (ogni transazione sulla lane nativa è firmata in modo ibrido) |

---

## Suggerimenti {#tips}

* Inizia con un profilo preimpostato. I preset impostano la modalità di settlement, il sequencer, il backend di disponibilità dei dati e la VM; `create-rollup` accetta l'id, il profilo e lo stake, più i flag facoltativi `--vm`, `--sequencing`, `--execution-vm`, `--privacy` e `--verification-key-file`.
* Il burn di creazione dell'1 % si applica allo stake che fornisci.
* I batch vengono regolati senza un'ancora a meno che tu non invii con essi la firma post-quantum del creatore (`--anchor-signature` su `tx rdk submit-batch`, disponibile dalla v3.2.2). Vedi [State Anchoring](/architecture/rollup-development-kit#state-anchoring).
* I prelievi verso L1 (`tx rdk execute-withdrawal`) vengono pagati dal registro di escrow del tuo rollup e funzionano sulla mainnet dalla v3.2.3; richiedono un batch finalizzato con una withdrawals root e usano solo `uqor`. Sui rollup `qledger-v1` gli utenti depositano con `MsgDepositToRollup`, e i prelievi vengono pagati da quel pool di depositi, non dall'escrow del creatore.
* Chi invia i batch dipende dal rollup. Su un rollup `qledger-v1` può inviare qualsiasi account che detenga un bond di submitter (1,000 QOR); vedi [Sequencing based](/rollups/rdk-v328#based-sequencing). Dove invia solo il sequencer e non ne è impostato nessuno, quello è il creatore, quindi custodisci al sicuro la chiave del creatore. Un rollup based viene messo in pausa, ripreso e fermato solo dalla governance; sugli altri rollup lo fa il creatore.
* L'RDK è pubblicato in cinque linguaggi (versione 0.10.0 su npm, PyPI, crates.io e sul proxy dei moduli Go, e 0.9.1 su Maven Central con Java su Maven Central da inizio gennaio; verificato il 22 dicembre 2026). Dalla 0.8.0 tutti e cinque i client firmano transazioni ibride quando gli fornisci la tua coppia di chiavi post-quantistiche, e la CLI `qorollup` lo fa dalla 0.7.1; le versioni precedenti firmano solo in modo classico, cosa che entrambe le reti rifiutano. Java richiede Java 21. Vedi [Modifiche e limiti dell'RDK](/rollups/deploying-a-rollup#rdk-050-limits).
* L'helper `suggest-profile` al momento restituisce un fallback fisso `defi` sugli endpoint pubblici, quindi scegli dalla tabella dei profili.

---

## Prossimi passi {#next-steps}

* [Distribuire un Rollup](/rollups/deploying-a-rollup) — crea, gestisci e ferma un rollup dalla CLI o da TypeScript.
* [Panoramica dei Rollup](/rollups/overview) — modalità di settlement, sequencer, sistemi di proof.
* [Disponibilità dei Dati](/rollups/data-availability) e [ZK / STARK e Prelievi](/rollups/zk-stark-withdrawals).
