---
slug: /dashboard/smart-contract-creator
title: Contract Studio
sidebar_label: Contract Studio
sidebar_position: 6
---

# Contract Studio

**Contract Studio** (barra laterale **Build**) è un unico flusso in tre passi: **Describe**, **Audit** e **Deploy**. Descrivi ciò che vuoi in linguaggio naturale, **QCAIA**, l'assistente AI di QoreChain, scrive il contratto, tu ne fai l'audit, poi lo distribuisci o scarichi il codice sorgente. Sostituisce le voci separate Smart Contract Creator e Contract Auditor. È pensato per chi sviluppa e vuole una prima bozza di un token, di una collezione NFT, di un vault o di un multisig, oppure di un contratto in un linguaggio che non scrive ogni giorno, e che poi lo rivede, lo testa e lo distribuisce da sé.

## Dove può girare ciascun contratto {#availability}

La tabella **Where it can run** in cima allo studio viene letta in tempo reale da ciascuna rete. Secondo la lettura del 22 dicembre 2026:

| Tipo di contratto | Mainnet | Testnet |
| --- | --- | --- |
| EVM (Solidity) | Attivo | Attivo |
| QoreChain Native (CosmWasm) | Si apre dopo un voto di governance | Testnet, solo codici approvati dalla governance |
| SVM (programmi Solana) | Si apre dopo un voto di governance | Testnet |
| Altre chain | Solo generazione e audit | Solo generazione e audit |

Una cella che indica **Opens after governance vote** significa che quella rete non ha aperto quella lane. Puoi comunque generare, fare l'audit e scaricare il codice.

:::tip Esamina e testa sempre
Il codice generato è un ottimo punto di partenza, non un sostituto della revisione. Leggi il contratto, testalo sulla [testnet](/getting-started/connecting-to-testnet) e sottoponilo al [passo Audit](/dashboard/contract-auditor) prima di distribuire qualsiasi cosa di valore.
:::

## Innovazioni {#innovations}

- **Una generazione senza account.** Un visitatore alla prima visita può generare una volta e vede l'intero contratto. Il limite è per visitatore e c'è anche un tetto giornaliero globale. Il risultato della prova gratuita non ha **Deploy** né un **Edit** funzionante; in seguito la pagina propone **Create a free account**.
- **Una generazione gratuita ogni giorno UTC, con l'accesso effettuato.** La prima generazione di ogni giorno UTC è gratuita su entrambe le reti. Dopo di essa, su testnet ogni generazione si paga in QOR di test dal tuo wallet di test, dopo una finestra "Confirm Contract Generation" che mostra il "Generation Cost". Su mainnet la Dashboard non custodisce chiavi, quindi le generazioni successive vengono rifiutate fino al giorno UTC seguente.
- **Esempi che compilano tutto.** **Token**, **NFT collection**, **Locked vault** e **2-of-3 multisig** compilano ciascuno un prompt completo, impostano come destinazione QoreChain e scelgono un template. I template "PQC Token" e "PQC NFT" descrivono contratti per account che firmano con ML-DSA-87.
- **17 blockchain di destinazione,** ciascuna con i propri template più "Custom (describe in prompt)": QoreChain, Cosmos, Ethereum, Solana, Avalanche, NEAR, Polygon, BSC, TON, Cardano, Polkadot, Tezos, Arbitrum, Optimism, Sui, Aptos e Tron.
- **Deploy non-custodial su mainnet EVM.** La Dashboard compila il contratto e restituisce i dati di deploy **non firmati**. Il tuo wallet li firma e li trasmette, e in seguito la Dashboard registra l'indirizzo. Il wallet ha bisogno di una chiave post-quantistica registrata e di una finestra EVM aperta, che l'**estensione per browser QoreX** fornisce quando approvi (vedi [sotto](#deploy-mainnet)).
- **Contratti QoreChain Native approvati su testnet.** Durante il fest su testnet i caricamenti di contratti sono vagliati dalla governance, quindi il codice generato non viene caricato. Istanzi un contratto approvato, con l'elenco letto in tempo reale dalla chain: token CW20 (cw20-base), collezione NFT (cw721-base), gruppo di membri (cw4-group), multisig (cw3-fixed-multisig) ed esempio Counter (qore-counter). Il messaggio di istanziazione è precompilato e modificabile.
- **Feedback di compilazione nella finestra.** Gli errori compaiono in linea, la finestra chiede gli argomenti del costruttore che non riesce a dedurre e i campi del token sono letti in anticipo dal codice o dal prompt.
- **Privato per impostazione predefinita, con fork se pubblico.** Il proprietario passa da **Public** a **Private**; chi non è proprietario di un contratto pubblico può effettuarne il **Fork**.

## Come si usa {#how-to-use}

### Genera un contratto

1. Apri **Contract Studio**. Inizi dal passo **Describe**.
2. **Parti da un esempio, oppure descrivi il tuo.** Sotto "Or start from an example:" scegli un esempio, oppure scrivi il tuo in **Contract Description**. Più sei specifico, migliore sarà il risultato.
3. Scegli la **Target Blockchain**. Il linguaggio e la categoria compaiono sotto ("Language: ... | Category: ..."). Cambiando blockchain viene scelto automaticamente il primo template di quella blockchain, quindi seleziona tu **Custom (describe in prompt)** in **Contract Type** se vuoi che sia solo la tua descrizione a guidare il risultato.
4. Solo con l'accesso effettuato: scegli una **Generation Tier** (Standard o Premium). Premium non è disponibile su mainnet.
5. Seleziona **Generate Smart Contract**. Con l'accesso effettuato segue una finestra "Confirm Contract Generation" (mostra il "Generation Cost" e lo stato della generazione gratuita di oggi). Il risultato porta l'etichetta "Generated by QCAIA Standard".

### Esamina il risultato

Il contratto viene mostrato in una vista con evidenziazione della sintassi, con queste azioni:

- **Audit this contract**, che ti porta al [passo Audit](/dashboard/contract-auditor),
- **Deploy** (nel passo **Deploy**),
- **Edit Now**,
- **Download File** (nel formato corretto per la blockchain scelta),
- **Copy Code**.

I dettagli e il prompt che hai usato si trovano nella pagina del contratto (sotto), non nel risultato.

### La pagina del contratto

Ogni contratto salvato ha una pagina a `/smart-contract-creator/<id>` con Copy, **Public / Private**, Download, Edit o Fork, una riga di statistiche (Created, Lines, Size, Gen Time, Tokens, AI Model), il "Generation Prompt" e "Download from Cloud" (il link scade dopo 24 ore). Aprire la pagina di un contratto richiede l'accesso, anche per un contratto pubblico.

La pagina **Edit** offre **Save Changes** (proprietario) oppure **Save as New Contract** (in caso di fork), oltre a **Deploy**. Un'azione **Export PDF** esiste nell'elenco dei contratti del tuo Profilo, non nel risultato.

### Distribuisci il tuo contratto {#deploy}

Deploy è il terzo passo dello studio; un contratto salvato può anche essere distribuito dalla sua pagina di modifica. L'audit è consigliato, ma puoi usare **Skip the audit**. Audit e Deploy richiedono l'accesso. La finestra mostra un banner "Target: TESTNET ... 9800" oppure "Target: MAINNET ... 9801".

#### Su mainnet (EVM), non-custodial {#deploy-mainnet}

La Dashboard non detiene mai le tue chiavi e non firma mai per tuo conto.

1. Con l'intestazione su **Mainnet**, apri il passo **Deploy** (oppure seleziona **Deploy** su un contratto salvato) per un contratto che gira sull'EVM di QoreChain.
2. Usa l'**estensione per browser QoreX**. Quando approvi il deploy, custodisce la tua chiave ML-DSA-87 e apre essa stessa la finestra di autorizzazione EVM. L'app QoreX per telefono non può ancora eseguire il deploy da questa finestra.
3. Ogni transazione EVM su QoreChain richiede una chiave ML-DSA-87 registrata e una finestra di autorizzazione EVM attiva per il mittente. Un altro wallet iniettato, come MetaMask, non può aggiungere la firma post-quantistica, quindi funziona solo se l'account ha già entrambe, con una finestra che consente di creare contratti. Altrimenti la Dashboard rifiuta prima che venga firmato qualsiasi cosa (vedi [Invio con MetaMask](/dashboard/wallet#send-metamask)).
4. Attendi "Confirm in your wallet..." ed esamina rete, gas e dati. Il limite di gas non supera mai il `tx_max_gas` della chain (16,777,216 dalla v3.3.0); un contratto che ne richiede di più non può essere distribuito in una sola transazione.
5. Una volta confermato, la Dashboard registra l'indirizzo del contratto insieme ai tuoi contratti salvati.

Su mainnet, i deploy QoreChain Native e SVM non sono aperti: lo studio mostra **Opens after governance vote**, e puoi scaricare il codice sorgente.

#### Su testnet, con un clic {#deploy-testnet}

- **EVM:** seleziona **Deploy to Testnet**. Il wallet di test della Dashboard firma e invia il deploy; in caso di successo compare "Deployed on Testnet". Itera con i token del [Faucet](/dashboard/faucet) prima di passare alla mainnet.
- **QoreChain Native:** durante il fest su testnet i caricamenti di contratti sono vagliati dalla governance, quindi invece di caricare il codice generato istanzi un contratto approvato. Nella finestra:
  1. Scegli un **Approved contract**. L'elenco è letto in tempo reale dalla chain e al momento offre token CW20 (cw20-base), collezione NFT (cw721-base), gruppo di membri (cw4-group), multisig (cw3-fixed-multisig) ed esempio Counter (qore-counter).
  2. Controlla l'**Instantiate message (JSON)**. È precompilato dai campi del tuo token e modificabile; un codice approvato che la Dashboard non riconosce compare con un messaggio vuoto.
  3. Imposta il **Label \***, poi seleziona **Instantiate on Testnet**. Viene firmato con il tuo wallet di test e il risultato mostra l'indirizzo del contratto e la transazione.
  
  I contratti personalizzati vanno sull'EVM di QoreChain (Solidity). Dove il caricamento del codice è deciso dalla governance, lo studio offre anche **Propose this code**, che invia il tuo file `.wasm` compilato come proposta di governance con un deposito.
- **SVM:** nel passo **Deploy**, un programma Solana viene compilato nel cloud (circa 1-2 minuti) e distribuito sulla lane SVM della testnet.
- Un contratto scritto per un'altra chain EVM (Polygon, BSC, Arbitrum e così via) viene distribuito sull'EVM di QoreChain, non sulla rete di quella chain; i contratti per altre chain non EVM possono solo essere generati, sottoposti ad audit e scaricati.

**Esempio minimo (testnet):** seleziona **Token**, **Generate Smart Contract**, Confirm, **Audit this contract** o passa direttamente a **Deploy**, scegli "CW20 token (cw20-base)", Label `my-token`, **Instantiate on Testnet**.

### Condividi e riutilizza

I contratti sono **privati per impostazione predefinita**. Come proprietario, imposta un contratto su **Public** perché altri utenti con accesso possano aprirlo e fare il fork, e di nuovo su **Private** per ritirarlo. **Fork** copia un contratto pubblico nel tuo account per proseguire da lì.

## Come accedere {#how-to-access}

- **URL:** [dashboard.qorechain.io/smart-contract-creator](https://dashboard.qorechain.io/smart-contract-creator) (anche **Create Smart Contract** nella home). L'indirizzo `/audit` ora apre il passo Audit: `/smart-contract-creator?step=audit`.
- **Account:** la pagina iniziale e una generazione gratuita funzionano senza account. Tutto il resto (ulteriori generazioni, contratti salvati, pagine del contratto e di modifica, deploy) richiede l'accesso; vedi [Accedi](/dashboard/overview#sign-in).
- **Rete:** la generazione funziona su entrambe. I deploy su testnet usano il tuo wallet di test della Dashboard; i deploy EVM su mainnet usano il tuo wallet.
- **Costi:** la prima generazione di ogni giorno UTC è gratuita. Dopo di essa, le generazioni su testnet si pagano in QOR di test; quelle su mainnet attendono il giorno UTC seguente. I deploy pagano il gas di rete.

## Dove è pubblicato {#where-published}

| Superficie | Indirizzo | Reti |
| --- | --- | --- |
| Contract Studio e contratti salvati | `dashboard.qorechain.io/smart-contract-creator` | Generazione su entrambe le reti |
| Deploy EVM | Passo Deploy e pagina di modifica | Testnet con un clic; mainnet dal tuo wallet |
| Deploy QoreChain Native | Passo Deploy e pagina di modifica | Testnet, codici approvati; mainnet dopo un voto di governance |
| Deploy SVM | Passo Deploy e pagina di modifica | Testnet; mainnet dopo un voto di governance |

## Limiti e problemi noti {#limits}

- **Non offerti:** deploy QoreChain Native e SVM su mainnet finché la governance non li apre, deploy sulle reti pubbliche di altre chain, deploy dall'app QoreX per telefono e Premium su mainnet.
- **I deploy Native su testnet** istanziano solo codici approvati dalla governance; il tuo sorgente generato non viene caricato.
- **I risultati della prova gratuita** non hanno Deploy né Edit.
- **Rivedi tutto** prima di distribuire; il codice generato può contenere errori.

## Correlati

- [Contract Studio: Audit](/dashboard/contract-auditor) - esegui un'analisi di sicurezza su un contratto.
- [Sviluppo EVM](/developer-guide/evm-development) - distribuzione di contratti sui runtime di QoreChain.
- [Sviluppo CosmWasm](/developer-guide/cosmwasm-development) - il runtime QoreChain Native.
