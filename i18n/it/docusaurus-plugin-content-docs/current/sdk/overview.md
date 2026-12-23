---
slug: /sdk/overview
title: Panoramica dell'SDK QoreChain
sidebar_label: Panoramica
sidebar_position: 1
---

# QoreChain SDK

Il QoreChain SDK è il kit di sviluppo multilinguaggio ufficiale per creare
applicazioni decentralizzate su **QoreChain** — una rete Layer 1 a tripla VM
con firme ibride ML-DSA-87 (FIPS 204).

Questa documentazione spiega come installare l'SDK, connettersi alla rete,
leggere lo stato on-chain, derivare account, firmare e inviare transazioni e
lavorare con ciascuna delle macchine virtuali di QoreChain.

## Che cos'è QoreChain?

QoreChain è una blockchain Layer 1 con tre runtime di smart contract di prima
classe su un'unica chain:

- **QoreChain Native** — smart contract Wasm tramite il Cosmos SDK (il runtime CosmWasm).
- **QoreChain EVM Engine** — esecuzione compatibile con Ethereum (Solidity, viem,
  JSON-RPC standard).
- **SVM** — un runtime compatibile con Solana con un JSON-RPC in stile Solana.

Account, saldi e token sono condivisi tra i runtime e la chain include il modulo
IBC per l'interoperabilità cross-chain (al momento non è aperto alcun canale IBC
sulla mainnet; la testnet ha dieci canali `transfer` aperti verso chain di test, verificato l'11 dicembre 2026).

:::note Cosa funziona oggi sulle reti attive (la mainnet e la testnet eseguono entrambe la v3.3.0)
**Funziona:** le letture su ogni corsia, le transazioni Native firmate in modo ibrido, gli account
unificati, le transazioni EVM all'interno di una
[finestra di autorizzazione](/sdk/guides/evm#evm-window) e le letture SVM.
**Solo sulla testnet:** le transazioni SVM (vedi
[SVM sulla testnet](/developer-guide/svm-testnet-v329)), le chiamate cross-VM, nelle
direzioni elencate in [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what),
e il namespace JSON-RPC `qor_` sull'endpoint EVM pubblico.
**Non disponibile sulla mainnet:** i precompilati EVM (nessuno è attivo lì), le transazioni
SVM, le chiamate cross-VM, il namespace JSON-RPC `qor_` sull'endpoint EVM pubblico,
e i flussi authenticator / account astratto (modulo disattivato lì,
abilitato sulla testnet).
**Limitato anche:** la coppia di precompilati AI è inattiva su entrambe le reti (la testnet ha
attivi verifica PQC, stato chiave PQC, parametri di consenso e il bridge cross-VM `0x…0901`,
il bridge con un'allowlist), il caricamento e l'istanziazione QoreChain Native non sono
aperti agli account ordinari (sulla testnet l'istanziazione è aperta e il caricamento no), e
xQORE e l'astrazione del gas non sono disponibili. Ogni guida ripete l'avvertenza dove si
applica.

L'SDK pubblicato (0.17.1; Java 0.16.1) firma nella forma che entrambe le reti verificano
(sign-bytes ibridi v2, risolti dallo stato della chain), e il formato di firma,
gli indirizzi, i decimali, i memo e le commissioni non sono cambiati nella v3.2.3, v3.2.4, v3.2.5 né v3.2.6 (la mainnet ha eseguito la v3.2.7 dal 12 novembre 2026,
altezza 4.164.600, proposta di governance 16, dopo la v3.2.6 del 4 novembre, ha eseguito la v3.2.8 dal 18 novembre 2026, altezza 4.273.000, proposta di governance 17, ha eseguito la v3.2.9 dal 26 novembre 2026, altezza 4.420.000, proposta di governance 18, ha eseguito la v3.2.10 dal 9 dicembre 2026, altezza 4.653.500, proposta di governance 21, ed esegue la v3.3.0 dal 22 dicembre 2026, altezza 4.881.500, proposta di governance 22; la testnet ha applicato la v3.2.6 il 27 ottobre, la v3.2.7 il 6 novembre, la v3.2.8 il 12 novembre e la v3.2.9 il 20 novembre, la v3.2.10 il 24 novembre, ed esegue la v3.3.0 dall'8 dicembre 2026, altezza 11.529.500, proposta accelerata 73 della testnet; l'SDK 0.14.0 ha i builder per le aggiunte della v3.2.8, e le nuove regole della v3.2.8 valgono su entrambe le reti; i messaggi della v3.2.7 sono sulla mainnet dal 12 novembre 2026). Include
il lato client delle successive regole post-quantistiche (la prova di possesso alla registrazione
della chiave, le finestre EVM con ambito limitato, i messaggi di consenso EIP-7702) e della v3.2.4 (tier di staking,
il nonce dell'authenticator, gli interruttori delle funzionalità del protocollo) e della v3.2.5 (gas esatto per le
transazioni ibride, il registro delle chiavi ML-KEM); le versioni precedenti alla 0.9.0
non portano il primo gruppo, vedi [Versioni precedenti alla 0.9.0](/sdk/install#before-090),
[Cosa aggiunge la 0.12.0](/sdk/install#whats-new-0120) [Cosa cambia la 0.13.0](/sdk/install#whats-new-0130), [Cosa cambia la 0.14.0](/sdk/install#whats-new-0140) e [Cosa cambiano la 0.15.0 e la 0.15.1](/sdk/install#whats-new-0150).

Firma per wallet e backend: vedi [QoreSign](/qoresign/overview).
:::

### Firma ibrida ML-DSA-87

QoreChain fornisce primitive di crittografia post-quantistica (PQC) basate su
**ML-DSA-87** (Dilithium-5, FIPS 204). Accanto alla firma classica secp256k1,
la chain supporta una modalità di firma **ibrida** in cui una transazione porta
con sé *sia* una firma classica *sia* una firma post-quantistica, restando così
valida oggi con la verifica classica e guadagnando al contempo la protezione
post-quantistica.

L'SDK espone già oggi la generazione di chiavi, la firma e la verifica
ML-DSA-87, oltre ai mattoni fondamentali per le transazioni ibride. Sulle reti
attive una transazione sulla corsia Native **deve** essere firmata in modo ibrido e la chiave
ML-DSA-87 dell'account deve essere registrata prima. Consulta
[Account e firma PQC](/sdk/concepts/accounts-pqc) per i dettagli. Nessuna
affermazione di marketing qui — l'SDK espone esattamente le primitive che la
chain implementa.

## Cosa rende diverso questo SDK

Oltre alla piena parità multi-chain, tre funzionalità sono **possibili solo su
QoreChain**, perché sono costruite su caratteristiche di protocollo che nessun
altro Layer 1 possiede:

- **Valutazione del rischio AI pre-volo** — analizza una transazione con l'AI
  on-chain prima di trasmetterla. `simulateWithRiskScore` restituisce il gas più
  un verdetto di rischio/anomalia proveniente da precompile EVM deterministici,
  così un wallet o una dApp può avvisare (o bloccare) *prima* della firma.
  I precompilati AI non sono ancora attivi su mainnet né su testnet. Vedi [AI pre-flight](/sdk/guides/ai-preflight).
- **Chiamate cross-VM da un'unica interfaccia** (testnet; non disponibili sulla mainnet).
  `createCrossVMClient` costruisce chiamate verso un'altra VM e `callAtomic` ne raggruppa
  diverse in un'unica transazione firmata una sola volta. Non tutte le direzioni esistono, vedi
  [Chi può chiamare cosa](/developer-guide/cross-vm-interoperability#who-can-call-what) e la
  [guida Cross-VM](/sdk/guides/cross-vm).
- **DX della firma ibrida** — registra la chiave ML-DSA-87 di un signer con una
  sola chiamata idempotente (`ensurePqcRegistered` / `migrateToHybrid`), con un
  badge React pronto all'uso. Vedi [Firma ibrida](/sdk/guides/quantum-safe).

Altre due funzionalità a livello di chain sono arrivate nelle versioni 0.6.0 e
0.7.0 (la seconda non è ancora utilizzabile sulle reti attive, vedi sotto):

- **Account eth-native unificati** — una chiave `eth_secp256k1` è un'unica
  identità di 20 byte resa come `qor1…`, `0x…` e un indirizzo SVM base58, tutti
  con un unico saldo condiviso. Vedi
  [Account unificati](/sdk/concepts/accounts-pqc#unified-accounts).
- **Corsie authenticator** — collega una chiave Phantom o MetaMask all'account
  canonico che richiede PQC e lasciala spendere tramite un relayer secondo
  termini a privilegio minimo, con limiti di spesa e revocabili. Il modulo
  `abstractaccount` che le sostiene è oggi disattivato sulla mainnet e abilitato sulla testnet. Vedi
  [Authenticator e spesa delegata](/sdk/guides/authenticators).

Un nuovo kit **`@qorechain/react`** (provider, hook, `ConnectButton`,
`PqcStatusBadge`) rende la costruzione di una dApp con firma ibrida ML-DSA-87 il percorso
predefinito — vedi la [guida al kit React](/sdk/guides/react). Per
l'argomentazione completa, leggi [Perché QoreChain SDK](/sdk/why).

## La famiglia SDK

L'SDK è distribuito come una famiglia di pacchetti, così puoi sviluppare nel
linguaggio che preferisci. Condividono gli stessi preset di rete, schemi di
derivazione, aritmetica delle denominazioni e superfici di lettura.

| Pacchetto | Linguaggio | Installazione | Stato |
| --- | --- | --- | --- |
| `@qorechain/sdk` | TypeScript | `npm i @qorechain/sdk` | Pubblicato (npm, v0.17.1) |
| `qorechain-sdk` | Python | `pip install qorechain-sdk` (import `qorsdk`) | Pubblicato (PyPI, v0.17.1) |
| `qorechain-sdk` (modulo Go) | Go | `go get github.com/qorechain/qorechain-sdk/packages/go/...` | Pubblicato (proxy Go, tag `packages/go/v0.17.1`) |
| `qorechain-sdk` | Rust | `cargo add qorechain-sdk` (import `qorechain`) | Pubblicato (crates.io, v0.17.1) |
| `io.github.qorechain:qorechain-sdk` | Java | `io.github.qorechain:qorechain-sdk:0.16.1` | Pubblicato (Maven Central, v0.16.1; JDK 17+) |
| `@qorechain/evm` | TypeScript (adapter EVM) | `npm i @qorechain/evm viem` | Pubblicato (npm, v0.17.1) |
| `@qorechain/svm` | TypeScript (adapter SVM) | `npm i @qorechain/svm @solana/web3.js` | Pubblicato (npm, v0.17.1) |
| `@qorechain/react` | TypeScript (kit React) | `npm i @qorechain/react` | Pubblicato (npm, v0.17.1) |
| `create-qorechain-dapp` | CLI | `npm create qorechain-dapp` | Pubblicato (npm, v0.17.1) |

> La distribuzione Python si installa come `qorechain-sdk` ma **si importa come
> `qorsdk`**. Tutti i client sono pubblicati sui rispettivi registri — vedi
> [Installazione](/sdk/install) per i comandi specifici per linguaggio.

Il core TypeScript (`@qorechain/sdk`) è la base degli esempi in questa
documentazione. I client Python, Go, Rust e Java raggiungono la **piena parità
native-chain** con TypeScript: preset di rete, utilità per denom/indirizzi,
derivazione HD degli account (native/EVM/SVM), firma PQC (ML-DSA-87),
compositori di messaggi tipizzati per ogni modulo personalizzato oltre ai
moduli Cosmos standard, client di query tipizzati, il ciclo di vita completo
delle transazioni (auto-gas, decodifica degli errori, tracciamento delle tx,
ricerca di blocchi/tx), transazioni post-quantistiche ibride e sottoscrizioni
WebSocket. Tutti questi client sono **pubblicati**: TypeScript su npm
(`@qorechain/sdk` 0.17.1), Python su PyPI (`qorechain-sdk` 0.17.1, import
`qorsdk`), Go sul module proxy (tag `packages/go/v0.17.1`), Rust su
crates.io (`qorechain-sdk` 0.17.1) e Java su Maven Central
(`io.github.qorechain:qorechain-sdk` 0.16.1; la 0.16.2, la 0.17.0 e la 0.17.1 arrivano dopo il 1° gennaio 2027). Gli adapter di esecuzione EVM/SVM
(`@qorechain/evm`, `@qorechain/svm`, entrambi 0.17.1), il kit `@qorechain/react`
(0.17.1) e la CLI di scaffolding `create-qorechain-dapp` (0.17.1) sono solo
TypeScript e anch'essi pubblicati su npm. Vedi
[Installazione](/sdk/install#related-packages) per i pacchetti complementari.

## Novità nelle versioni da 0.6 a 0.16 {#whats-new-in-06-07-08-09-and-010}

**0.6.0 — account eth-native unificati (chain v3.1.83).** Una chiave
`eth_secp256k1` è un'unica identità di 20 byte resa in tutte e tre le codifiche
di indirizzo, con un unico saldo spendibile su ogni corsia:

```ts
import { deriveUnifiedAccount } from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);
account.cosmos; // "qor1…"   (bech32, Native lane)
account.evm;    // "0x…"     (EIP-55, EVM lane)
account.svm;    // base58    (20 bytes + 12 zero bytes)
```

La firma sulla corsia Native con la stessa chiave avviene con
`signClassicalEth` / `signHybridEth`, e una chiave Phantom o MetaMask si collega all'account come authenticator
(la derivazione da una firma Phantom è stata rimossa nella 0.8.0). Il legacy
`deriveNativeAccount` con coin-type 118 resta invariato. Vedi
[Account unificati](/sdk/concepts/accounts-pqc#unified-accounts).

**0.6.1 — correzione critica per il consenso.** L'estensione del tx-body
`PQCHybridSignature` è ora codificata in protobuf (era codificata in JSON e
veniva rifiutata a CheckTx). Le transazioni ibride costruite con SDK ≤ 0.6.0
vengono **rifiutate on-chain** — esegui l'aggiornamento.

**0.7.0 — corsie authenticator (chain v3.1.85).** Il modulo `abstractaccount`
che le sostiene è attualmente disattivato sulla mainnet e abilitato sulla testnet (vedi la
[guida agli Authenticator](/sdk/guides/authenticators)). Una chiave collegata Phantom
(ed25519) o MetaMask (secp256k1, tramite indirizzo di 20 byte) può spendere
dall'account canonico che richiede PQC attraverso un relayer, secondo termini a
privilegio minimo, con limiti di spesa e revocabili: compositori
`MsgExecuteEVM` / `MsgExecuteCosmos` / `MsgRotatePQCKey`, helper byte-exact
`evmAuthSignBytes` / `cosmosAuthSignBytes` / `rotationSignBytes`, la query
`permissionSchema`, codici di errore decodificati e builder TypeScript per
wallet (`buildPhantomExecuteCosmos`, `buildMetaMaskExecuteEvm`, …).
Guida completa con esempi pronti da copiare e incollare:
[Authenticator e spesa delegata](/sdk/guides/authenticators).

**0.8.0 – 0.8.3 — sign-bytes ibridi v2 e finestra di autorizzazione EVM (chain
v3.2.0).** La metà post-quantistica di una transazione ibrida viene ora firmata nella forma
che la rete di destinazione verifica (v1 o v2, `signBytesVersion: "auto" | "v1" | "v2"`).
Entrambe le reti pubbliche sono su v2, quindi serve l'SDK **0.8.1 o successivo** per
operare su mainnet (usa la release corrente). **0.8.2** aggiunge `openEvmWindowMsg`, `closeEvmWindowMsg`,
`fetchEvmWindow` e `classifyEvmWindowRejection` per la
[finestra di autorizzazione](/sdk/guides/evm#evm-window) della corsia EVM.
**0.8.0** ha rimosso gli helper di account basati sulla firma del wallet (`connectPhantomUnified` e
`unifiedAccountFromPhantomSignature`, rimossi nella 0.8.0), applica controlli rigorosi sulle dimensioni ML-DSA-87
in ogni linguaggio e aggiunge il flag `async` e i dati restituiti dal callee
alle chiamate cross-VM. **0.8.3** corregge la ricerca delle tx, le race condition degli hook React, la sequenza di
`migrate_to_hybrid` in Python e la derivazione PQC canonica indipendente dalla forma dell'indirizzo
(`derivePqcCanonical`, `canonicalAccount`). Vedi
[Note di aggiornamento](/sdk/install#upgrade).

**0.9.0 — supporto client per la chain v3.2.2 e v3.2.3.** Il `TxClient` TypeScript
firma in modo ibrido quando passi la coppia di chiavi dell'account
(`client.connectTx(signer, { pqcKeypair })`), così `bankSend` e i client rollup,
multilayer e cross-VM dell'SDK funzionano sulle reti pubbliche. `ensurePqcRegistered`
controlla prima via REST la chiave registrata, rifiuta di registrare una seconda chiave
diversa e allega da sé la prova di possesso una volta che la rete ha applicato la
v3.2.3. Nuovi builder coprono le finestre EVM con ambito limitato (`nativeOnly`, `allowedTargets`) e
i messaggi di consenso EIP-7702, e `derivePqcCanonical(address, mnemonic)` fornisce una
chiave recuperabile dalla mnemonic in ogni linguaggio. La route dell'account PQC è
la `/qorechain/pqc/v1/account/{address}` al singolare, i fallimenti all'interno di un blocco mantengono
il loro codespace e `create-qorechain-dapp` genera i progetti sull'SDK corrente. Vedi
[Cosa ha aggiunto la 0.9.0](/sdk/install#whats-new-090).

**0.10.0 — supporto client per la chain v3.2.4.** Composer e letture dei tier di staking
(`lockDelegation`, `unlockEarly`, `claimBonus`, `fetchStakingTierParams`,
`fetchStakingLocks`), `fetchAuthNonce` per la sequenza successiva di una chiave collegata,
`fetchProtocolFeatures` / `isProtocolFeatureEnabled` per le regole di consenso che una
rete applica per nome, `possessionProven` nello stato PQC e
`ibcTimeoutTimestamp`. `ensurePqcRegistered` ora confronta la chiave registrata
invece di fidarsi di uno stato privo di essa, e un rifiuto della chain che arriva come
testo durante la simulazione delle commissioni è nominato in ogni linguaggio. Vedi
[Cosa ha aggiunto la 0.10.0](/sdk/install#whats-new-0100).

**0.12.0, supporto client per la chain v3.2.5.** I preset `mainnet` e `testnet`
ora usano per default gli endpoint pubblici (un preset `localnet`, chain id
`qorechain-devnet`, mantiene le vecchie porte localhost). La commissione `"auto"`
di una transazione ibrida usa la regola del gas esatto sulle reti che hanno applicato la v3.2.5
(`ceil(simulated x 1.02) + 2000`, circa 171,600 di gas per un invio bancario ibrido invece di
circa 289,000). Il registro delle chiavi ML-KEM-1024 ha dei composer (`msg.pqc.registerKemKey`,
`msg.pqc.removeKemKey`) e una lettura (`fetchKemKey`), che risponde sulla mainnet. Ci
sono letture per le regole di spesa degli account astratti e per le chiavi collegate, e builder verificati
per le proposte di parametri cross-VM e rollup. Ne fa parte il kit di sviluppo della catena
(template EVM e QoreChain Native, chain viem per entrambe le reti).
Non è esistita una 0.11.0 fuori da npm; gli altri linguaggi sono passati dalla 0.10.0 alla 0.12.0. Vedi
[Cosa aggiunge la 0.12.0](/sdk/install#whats-new-0120).

**0.13.0, una modifica all'helper di account per il percorso da seed.** `unifiedAccountFromSeed` e i
suoi equivalenti negli altri linguaggi richiedono ora un codice di recupero `QRC1` oppure un
segreto PQC indipendente di 32 byte; gli account derivati da un mnemonico, il formato di firma e il
comportamento della chain non cambiano. Sono stati aggiunti helper per i codici di recupero in
ogni linguaggio, e `migrateToHybrid` riporta `keyVerified`. Vedi
[Cosa cambia la 0.13.0](/sdk/install#whats-new-0130).

**0.14.0, supporto client per la chain v3.2.8.** Il collegamento di una chiave richiede una prova di possesso, le chiavi che muovono valore richiedono una regola di spesa (un helper costruisce la coppia), gli aggiornamenti dei parametri di governance richiedono tutti i campi, le esecuzioni autorizzate fallite possono essere lette e la finestra EVM accetta tre liste in più. Le nuove regole valgono una volta che una rete esegue la v3.2.8: la testnet dal 12 novembre 2026 e la mainnet dal 18 novembre 2026. Vedi
[Cosa cambia la 0.14.0](/sdk/install#whats-new-0140).

**0.15.0 e 0.15.1, correzioni e rafforzamento.** La forma dei sign-bytes e la prova di
possesso vengono scelte prima in base agli interruttori delle funzionalità di protocollo, la derivazione
PQC canonica legge la mnemonic in un'unica forma e ne rifiuta una non valida, e le chiamate
cross-VM impostano correttamente la VM di origine predefinita. Vedi
[Cosa cambiano la 0.15.0 e la 0.15.1](/sdk/install#whats-new-0150).

**Dalla 0.16.0 alla 0.16.2, supporto client per la chain dalla v3.2.9 alla v3.3.0.** Controlli
del chain id, della chain EVM e degli indirizzi prima della firma, un ambito obbligatorio per la
finestra EVM, una sola firma post-quantistica per transazione, trasmissione una sola volta e poi
attesa tramite hash, e il metodo di callback cross-VM. Vedi
[Cosa cambiano le versioni dalla 0.16.0 alla 0.16.2](/sdk/install#whats-new-0160).

**0.17.0, due regole di derivazione delle chiavi ML-DSA.** Un resolver trova quale regola e
quale generazione hanno prodotto la chiave registrata per un account. Vedi
[Cosa cambia la 0.17.0](/sdk/install#whats-new-0170).

**0.17.1, correzioni alle regole delle chiavi e al resolver.** Cambia il comportamento, quindi leggi
[Cosa cambia la 0.17.1](/sdk/install#whats-new-0171) prima di aggiornare.

## Dove andare adesso

- [Perché QoreChain SDK](/sdk/why) — le cinque funzionalità uniche di QoreChain.
- [Installazione](/sdk/install) — istruzioni di installazione per linguaggio.
- [Quickstart](/sdk/quickstart) — connettiti, leggi un saldo, invia un trasferimento.
- [Concetti: Architettura](/sdk/concepts/architecture) — il modello a tripla VM.
- [Concetti: Account e firma PQC](/sdk/concepts/accounts-pqc) — chiavi e firma
  post-quantistica.
- [Guide](/sdk/guides/evm) — guide pratiche per ciascuna VM.
- [Authenticator e spesa delegata](/sdk/guides/authenticators) — chiavi
  Phantom/MetaMask collegate che spendono tramite un relayer.
- [Riferimento rete ed endpoint](/sdk/reference/network) — chain id, porte, token.
- [Esempi](/sdk/examples) — snippet eseguibili e pronti da copiare e incollare.
- Il [riferimento rete ed endpoint](/sdk/reference/network) è disponibile anche in [Reti](/appendix/networks).
