---
slug: /introduction/whats-new-v330
title: Novità della v3.3.0
sidebar_label: Novità della v3.3.0
---

# Novità della v3.3.0

La release v3.3.0 estende la protezione post-quantistica a tutto ciò che entra nella rete: account, blocchi, connessioni tra nodi, relay IBC e depositi del bridge. Aggiunge anche il Quantum Vault, la lane compatibile con Solana, il QoreChain Bridge e la possibilità di pagare il gas in USDT. La mainnet `qorechain-vladi` è passata dalla v3.2.10 alla v3.3.0 all'altezza 4.881.500 il 22 dicembre 2026 (proposta di governance 22); la testnet `qorechain-diana` la esegue dall'8 dicembre 2026.

Nessun saldo, indirizzo, denominazione (`uqor`, 6 decimali) o chain id cambia e nulla viene migrato.

:::note Due gruppi di funzionalità
**Attive sulla mainnet all'aggiornamento:** le voci della [prima tabella](#live-on-mainnet). **Integrate nella v3.3.0, con apertura graduale sulla mainnet tramite governance:** le voci della [seconda tabella](#governance-opens). Sono attive sulla testnet e restano chiuse sulla mainnet dall'aggiornamento. Ogni pagina collegata qui sotto indica su quale rete è attiva una funzionalità.
:::

## Attive sulla mainnet all'aggiornamento {#live-on-mainnet}

| Modifica | Cosa significa per te | Leggi |
| --- | --- | --- |
| Prova di possesso | Una nuova registrazione di chiave post-quantistica (`register-key-v2`) deve includere una prova che chi registra possiede la chiave. Il vecchio `register-key` viene rifiutato. Le chiavi già registrate continuano a funzionare. | [Registrazione delle chiavi](/developer-guide/key-registration) |
| Firma ibrida, senza eccezioni | Ogni transazione sulla lane Cosmos porta le firme ML-DSA-87 e secp256k1. Un account senza chiave può inviare solo la propria registrazione della chiave. | [Firma post-quantistica](/developer-guide/post-quantum-signing) |
| Consenso post-quantistico | I validatori registrano una chiave di consenso ML-DSA dopo l'aggiornamento. La firma ibrida dei blocchi parte al più presto 43.200 blocchi dopo l'aggiornamento e solo quando ogni validatore bonded ha una chiave. Gli header dei blocchi visti da partner e IBC mantengono il proprio formato. Sulla mainnet l'altezza di attivazione è 4.924.700 (24 dicembre 2026). | [Operatori di nodo](/developer-guide/node-operators-v330) |
| Connessioni ibride tra nodi | I nodi sulla v3.3.0 si connettono con X25519 e ML-KEM-768 e un'identità ML-DSA-65. | [Operatori di nodo](/developer-guide/node-operators-v330) |
| Registro delle chiavi ML-KEM | Un account pubblica una sola chiave pubblica di cifratura, così altri possono cifrare dati per lui. Anche gli account multisig possono averne una. | [Chiavi ML-KEM](/developer-guide/kem-keys) |
| Limite di gas EVM | Una transazione può usare al massimo 16.777.216 di gas (prima 30.000.000). | [Sviluppo EVM](/developer-guide/evm-development) |
| Callback cross-VM | I contratti chiamano tra VM diverse con `executeCrossVMCallWithCallback`. | [Chiamate cross-VM con callback](/developer-guide/cross-vm-callback) |
| Autorizzazione leggibile | Una chiave di wallet collegata firma un testo leggibile o dati EIP-712, mai un digest nudo. Gli account astratti restano per ora disattivati sulla mainnet. | [Chiavi collegate](/developer-guide/linked-key-signing) |
| Limiti di ricerca | `tx_search` e `block_search` rifiutano una query che corrisponde a più di 100.000 risultati. Interroga per intervallo di altezze. | [Operatori di nodo](/developer-guide/node-operators-v330#rpc-search) |
| Nessuna precompile EVM statica attiva | Sulla mainnet nessuna delle precompile statiche è attiva all'aggiornamento. Ognuna si apre solo con una successiva proposta di governance. | [Precompile EVM](/developer-guide/evm-precompiles) |

## Integrate nella v3.3.0, con apertura graduale sulla mainnet tramite governance {#governance-opens}

Queste funzionalità sono nel binario v3.3.0 e oggi girano sulla testnet. Sulla mainnet partono chiuse e si aprono solo con voti di governance separati. Nulla qui è aperto agli utenti della mainnet all'aggiornamento.

| Funzionalità | In una riga | Leggi |
| --- | --- | --- |
| Quantum Vault | Una cassaforte con prelievi ritardati, una chiave di recupero offline di una seconda famiglia post-quantistica e un congelamento istantaneo. | [Quantum Vault](/user-guide/quantum-vault), [Guida CLI](/developer-guide/quantum-vault-cli) |
| Lane compatibile con Solana (SVM) | Programmi e wallet Solana su QoreChain, con chiamate cross-VM tra EVM, SVM e QoreChain Native. | [SVM nella v3.3.0](/developer-guide/svm-v330) |
| Bridge QCB | Un bridge verificato dai light client propri di QoreChain per Ethereum, Base, BNB Chain e Solana. Prima in ingresso; in uscita e QOR wrapped solo dopo un audit esterno. | [Bridge QCB](/developer-guide/qcb-bridge) |
| IBC tramite QORel | Il relayer di QoreChain firma transazioni ibride; un comitato può attestare gli header dei partner una volta che la governance ne imposta uno. | [QORel](/qorel/overview) |
| Gas in USDT | Il meccanismo per pagare le commissioni in USDT è installato e spento. | [Pagare il gas in USDT](/developer-guide/usdt-gas) |

## Wallet e strumenti

- **QoreX 1.2.9** dimostra automaticamente, una sola volta, il possesso di una chiave più vecchia; mostra alle chiavi collegate un'autorizzazione leggibile; e aggiunge una finestra per la chiave ML-KEM. Vedi [Chiavi ML-KEM](/developer-guide/kem-keys#qorex).
- **SDK:** [SDK 0.17.1](/sdk/install#whats-new-0171) in TypeScript, Python, Go e Rust (Java 0.16.1; 0.16.2, 0.17.0 e 0.17.1 arrivano dopo il 1° gennaio 2027; il supporto client per la v3.3.0 è arrivato con la [0.16.2](/sdk/install#whats-new-0160)), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2 e QoreSeal 0.2.2.

## Il giorno dell'aggiornamento

Operatori ed exchange: segui [Gestire un nodo sulla v3.3.0](/developer-guide/node-operators-v330). Utenti e sviluppatori: [Aggiornamento della mainnet alla v3.3.0](/developer-guide/upgrade-v330). Durante il passaggio c'è una breve pausa senza blocchi; gli endpoint RPC, REST ed EVM si bloccano o restituiscono errori finché i blocchi non riprendono, quindi i servizi devono attendere e riprovare invece di segnalare un guasto o inviare due volte una transazione.
