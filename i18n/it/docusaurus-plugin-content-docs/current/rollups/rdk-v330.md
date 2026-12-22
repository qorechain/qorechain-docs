---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 e v3.3.0"
sidebar_label: "RDK per v3.3.0"
sidebar_position: 12
---

# RDK 0.10.0 e v3.3.0

QoreChain v3.3.0 cambia quattro cose per chi costruisce rollup con l'RDK: un nuovo account registra la propria chiave post-quantistica con una prova di possesso prima di qualsiasi altra cosa, le commissioni hanno un valore predefinito in ogni kit, i based rollup possono pagare ricompense per i batch a prover e proposer, e un contratto Solidity può chiedere di essere richiamato tra una VM e l'altra. RDK 0.10.0 è la versione del kit che supporta tutte e quattro. Questa pagina spiega cosa è cambiato, come usarlo e dove ciascuna parte è attiva.

:::note Dove v3.3.0 è attiva

* **Mainnet `qorechain-vladi`**: v3.3.0 è applicata all'altezza 4,881,500 (aggiornamento tramite governance). La prova di possesso, la firma ibrida e la funzione di callback cross-VM fanno parte di quell'aggiornamento.
* **Testnet `qorechain-diana`**: v3.3.0 è in esecuzione da settimane, e le verifiche di questa pagina sono state lette da essa il 21 dicembre 2026.
* **Chiamate cross-VM su mainnet**: incluse in v3.3.0, si aprono su mainnet per gradi tramite governance. Vedi [Chiamate cross-VM con callback](#callback).

:::

## Cosa è cambiato in sintesi {#at-a-glance}

| Area | Comportamento da v3.3.0 |
| --- | --- |
| Registrazione della chiave | Un nuovo account può inviare solo `MsgRegisterPQCKeyV2`, che contiene una prova di possesso. I kit la inviano in una transazione a sé stante prima della prima transazione vera e propria. |
| Rifiuti | Codici nuovi o più chiari: pqc 8, pqc 20, pqc 231 e sdk 13. |
| Commissioni | Il prezzo minimo del gas è 0.1 uqor per gas. Una chiamata che non indica alcuna commissione viene simulata e prezzata dal kit. |
| Ricompense dei batch | Un based rollup può pagare una quota della commissione sui dati all'account che si è impegnato su un batch prima che venisse inviato. |
| Callback cross-VM | `executeCrossVMCallWithCallback(uint8,string,bytes)`, selettore `0xe152b7a0`. |
| Controlli sulle chiavi | Il kit rifiuta in locale una chiave post-quantistica composta da soli zeri, e anche la chain rifiuta una chiave di soli zeri (le chiavi deboli vengono rifiutate). |

## Installare RDK 0.10.0 {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| Linguaggio | Pacchetto | Stato di 0.10.0 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | Disponibile |
| Python | `qorechain-rdk` | Disponibile |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | Disponibile (`v0.10.0`) |
| Rust | `qorechain-rdk` | Disponibile |
| Java | `io.github.qorechain:qorechain-rdk` | La 0.9.1 è ora su Maven Central; la 0.10.0 arriva a inizio gennaio |

Verificato sui registry il 22 dicembre 2026. La riga Java qui sopra installa la 0.10.0 solo quando sarà su Maven Central (inizio gennaio); fino ad allora usa la 0.9.1. I kit per v3.3.0 richiedono l'SDK nella serie 0.10.x (TypeScript `^0.10.0`) e `qorechain-pqc` 0.2.x. I progetti creati da `create-qorechain-rollup` 0.10.0 dipendono da `@qorechain/rdk` `^0.10.0`. Le note di release sono su [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

## Registrare prima la chiave, con una prova di possesso {#registration}

Da v3.3.0 un account senza chiave post-quantistica può inviare una sola cosa: `MsgRegisterPQCKeyV2`, che contiene una prova di possesso (la firma della chiave stessa sull'id della chain e sull'account). Ogni altro messaggio di quell'account viene rifiutato finché la chiave non è registrata. I kit lo fanno al posto tuo: quando l'account non ha una chiave on-chain, costruiscono la registrazione con la sua prova e la inviano in una transazione a sé stante, poi inviano la tua prima transazione vera e propria. Una chiave già registrata viene usata così com'è.

La guida alla registrazione della chiave contiene il flusso completo, il formato della prova e le istruzioni per ogni errore: [Registrazione della chiave](/developer-guide/key-registration). Le regole di firma sono in [Firma post-quantistica](/developer-guide/post-quantum-signing).

Rifiuti che puoi incontrare, con il significato esatto:

| Codice | Significato | Cosa fare |
| --- | --- | --- |
| pqc 231 | La prova di possesso manca o non risulta valida. Una prova mancante viene rifiutata in CheckTx senza addebito di commissione; una prova non valida che arriva in un blocco costa la commissione. | Firma la prova con la chiave che si sta registrando, sull'id della chain e sull'account. |
| pqc 8 | L'account non ha ancora una chiave post-quantistica, quindi può inviare solo la propria registrazione della chiave (la chain dice "classical fallback not allowed"). Rifiutata prima dell'inclusione, nessuna commissione. | Registra prima la chiave. |
| pqc 20 | L'account ha una chiave, quindi ogni transazione richiede la firma ibrida (la chain dice "hybrid PQC signature required"). Rifiutata prima dell'inclusione, nessuna commissione. | Firma sia con la chiave post-quantistica sia con quella classica. |
| sdk 13 | La commissione è inferiore al prezzo minimo del gas di 0.1 uqor per gas. Rifiutata prima dell'inclusione, nulla viene addebitato. | Aumenta la commissione, oppure lascia che sia il kit a prezzarla. |
| pqc 7 | La chiave è già registrata. Accettata quando la chiave on-chain è quella dell'account stesso; altrimenti usa `MsgRotatePQCKey`. | Niente, oppure ruota la chiave di proposito. |

Ogni kit decodifica un rifiuto in fase di simulazione in un codice, un tipo, un messaggio e un suggerimento. Se la simulazione viene rifiutata, non viene inviato nulla.

## Commissioni predefinite {#fees}

La chain applica un prezzo minimo del gas di 0.1 uqor per gas. È un'impostazione del nodo su entrambe le reti. Sulla testnet, `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` ha restituito `minimum_gas_price` `0.100000000000000000uqor` il 21 dicembre 2026. Leggilo dal nodo che usi invece di scriverlo fisso nel codice.

Quando una chiamata non indica alcuna commissione, tutti e cinque i kit fanno lo stesso:

1. Simulano la transazione.
2. Pagano il gas stimato moltiplicato per 1.4, al prezzo minimo del gas.
3. Se il nodo non fornisce una stima, ripiegano su 200000 gas. Spesso è troppo poco (un deposito ibrido ne richiede di più), quindi la transazione esaurisce il gas e la commissione viene comunque pagata. Indica tu stesso una commissione quando la simulazione non è disponibile.

In TypeScript questo è `fee: "auto"`, ed è il valore predefinito. Python, Go, Rust e Java hanno ottenuto lo stesso comportamento in 0.10.0. Puoi comunque passare una commissione tua.

Il modulo dei rollup ha parametri propri, che sono pubblici. Leggili dal vivo: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. Includono la commissione per byte dei dati pubblicati, la garanzia minima del submitter e le impostazioni delle ricompense dei batch qui sotto.

## Ricompense dei batch per i based rollup {#batch-rewards}

Un based rollup è un rollup in cui è la chain a ordinare le transazioni (vedi [RDK su v3.2.8](/rollups/rdk-v328)). Da v3.3.0 un rollup di questo tipo trattiene una parte della commissione sui dati di ogni pubblicazione per i batch che la consumano. La quota del prover va a un prover su un rollup zk. La quota del proposer va al proposer su qualsiasi altro rollup.

Sulla testnet, `GET /qorechain/rdk/v1/params` ha restituito quanto segue il 21 dicembre 2026:

| Parametro | Valore letto | Significato |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | Quota del prover, in punti base (10%). |
| `proposer_reward_bps` | 1000 | Quota del proposer, in punti base (10%). |
| `batch_rewards_off` | false | Le ricompense sono attive. |
| `batch_reward_commit_ttl_blocks` | 1200 | Blocchi prima che un impegno scada. |

Non scriverli fissi nel codice. Leggili dal nodo che usi. Se `batch_rewards_off` è true, la chain rifiuta i messaggi di ricompensa con rdk 56.

### Come funziona {#batch-rewards-flow}

1. **Impegno.** L'account che vuole essere pagato invia `MsgCommitBatchReward`, con un impegno calcolato sull'id della chain, sull'intero contenuto del batch e sul proprio indirizzo.
2. **Invio.** In un blocco successivo, il batch viene inviato con `reward_to` impostato su quell'account. La chain verifica l'impegno rispetto al batch così come è stato inviato.
3. **Pagamento.** Quando il batch è definitivo, la ricompensa va a `reward_to`.
4. **Riscossione, se serve.** Un batch inviato senza `reward_to` viene riscosso una sola volta, dopo che è definitivo, con `MsgClaimBatchReward` dall'account che si era impegnato.

Due regole si applicano contemporaneamente all'impegno:

* deve indicare un indice di batch dal successivo fino a 15 in avanti (da next a next+15);
* scade dopo `batch_reward_commit_ttl_blocks` blocchi, letti dai parametri. Gli impegni scaduti vengono eliminati alcuni per blocco.

Poiché l'impegno copre il contenuto del batch, nessuno può copiare un batch in attesa nel mempool e prenderne la ricompensa. Un batch su cui nessuno si è impegnato si conclude come al solito e non paga nessuno.

| Codice | Significato | Cosa fare |
| --- | --- | --- |
| rdk 56 | Le ricompense dei batch non sono attive a questa altezza. | Attendi che la rete le attivi. |
| rdk 57 | Impegno di ricompensa del batch non valido. | Impegnati in un blocco precedente, su un indice al massimo 15 in avanti, sul batch esattamente come verrà inviato. |
| rdk 58 | La ricompensa non può essere riscossa, perché il beneficiario è stato vincolato all'invio e il batch è definitivo. | Solo l'account impegnato riscuote, una volta, e solo quando l'invio non indicava un beneficiario. |

## Esempi minimi {#examples}

Questi mostrano la forma di una chiamata con i kit 0.10.0. Lo stesso flusso è stato eseguito sulla testnet il 20 dicembre 2026 con la build 0.10.0 in tutti e cinque i linguaggi (vedi [Eseguito sulla testnet](#evidence)).

TypeScript, prima la registrazione della chiave con la sua prova, poi un batch con `rewardTo`:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

Tieni la mnemonica e la chiave post-quantistica in variabili d'ambiente o in un key store, mai nel file sorgente.

## Chiamate cross-VM con callback {#callback}

Un contratto che deve essere richiamato dopo una chiamata cross-VM usa `executeCrossVMCallWithCallback(uint8,string,bytes)` (selettore `0xe152b7a0`) al posto del semplice `executeCrossVMCall`. Gli argomenti e la risposta sono gli stessi. Un contratto di questo tipo deve essere scritto per poter essere rientrato. La chiamata semplice non cambia. In TypeScript, codificala con `encodeCrossVmCalldata({ ..., callback: true })`. Non impostare mai il bit 0x80 sulla VM di destinazione per chiedere un callback: la chain rifiuta quella destinazione.

Dove è attiva: sulla testnet già ora. Su mainnet è inclusa in v3.3.0 e si apre per gradi tramite governance. La guida completa per i contratti, con una transazione realmente eseguita, è [Chiamate cross-VM con callback](/developer-guide/cross-vm-callback). Gli helper RDK per le chiamate semplici sono in [Multi-VM](/rollups/multi-vm).

## Anche in 0.10.0 {#also}

* **Reinvio sicuro** dopo un esito sconosciuto della trasmissione (`checkBeforeResend`): il kit cerca la transazione prima di inviarla di nuovo.
* **Burn alla creazione del rollup**: il kit legge l'evento di burn in entrambe le forme. Dall'altezza mainnet 4,881,500 l'evento contiene `rollup_id`; i blocchi precedenti no.
* **Ricevute di settlement** per i batch non ancora definitivi. Vedi [Ricevute di settlement](/rollups/settlement-receipts).

## Eseguito sulla testnet {#evidence}

Sulla testnet `qorechain-diana`, il 20 dicembre 2026, la registrazione della chiave con prova è stata eseguita in tutti e cinque i linguaggi con la build 0.10.0. La registrazione e il primo deposito hanno restituito entrambi il codice 0 (prefisso e suffisso dell'hash, altezza del blocco):

| Linguaggio | Registrazione | Deposito |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

Un batch con `reward_to` è stato sottoposto a commit (E10FF1E3…5826 @12,210,203) e inviato (B432759C…8408 @12,210,207), con una richiesta di ricompensa di 7577 uqor. Il burn alla creazione del rollup (7D7AFC7B…8DEC @12,210,182) contiene `rollup_id`. L'esecuzione Java ha usato la build 0.10.0; la release su Maven Central segue a inizio gennaio.

## Limiti {#limits}

* Java su Maven Central resta alla 0.9.1 fino a inizio gennaio. Controlla il registry prima di affidarti a una versione.
* Le ricompense dei batch dipendono dal fatto che il rollup sia based e che la rete le abbia attivate (`batch_rewards_off` false).
* Le chiamate cross-VM non sono ancora aperte su mainnet.
