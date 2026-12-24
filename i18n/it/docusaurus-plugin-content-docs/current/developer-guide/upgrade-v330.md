---
title: "Upgrade della mainnet alla v3.3.0"
---

# Upgrade della mainnet alla v3.3.0

La mainnet `qorechain-vladi` esegue la v3.3.0 dal 2026-12-22, applicata all'altezza 4,881,500 dalla proposta di governance 22. La testnet `qorechain-diana` la esegue dall'8 dicembre 2026. Questa pagina elenca che cosa devono cambiare utenti, sviluppatori, exchange e operatori di nodi.

## Che cosa è attivo, per rete {#status}

| Funzionalità | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Firme ibride ML-DSA-87 degli account (lane Native) | obbligatorie | obbligatorie |
| Firme dei validatori ML-DSA-65 accanto a Ed25519 | attive dal blocco 4.924.700, vedi [validatori](#validators) | attive |
| Connessioni dei nodi post-quantistiche | tra nodi v3.3.0 | tra nodi v3.3.0 |
| SVM | chiusa | aperta |
| Creazione di Quantum Vault | chiusa | aperta |
| Chiamate cross-VM | non aperte agli utenti | aperte, entro le [regole](/developer-guide/cross-vm-interoperability#who-can-call-what) |
| Gas pagato in USDT | disattivato | disattivato |
| Trasferimenti bridge in uscita e QOR wrapped | disattivati | disattivati |

Una funzionalità contrassegnata come chiusa o disattivata sulla mainnet è nel software del nodo ma non può essere usata. Si apre solo se la governance lo decide.

## Per chi invia transazioni {#users}

**Registrare una chiave post-quantistica richiede una prova di possesso.** Una prova di possesso mancante viene rifiutata prima di entrare in un blocco, quindi non viene addebitata alcuna commissione. Una prova non valida che arriva in un blocco viene rifiutata con il codice `pqc` 231 e la commissione viene addebitata. Il vecchio comando `register-key`, che non può portare una prova, viene rifiutato. Gli account che hanno già una chiave non sono interessati.

- QoreX: aggiorna all'ultima versione prima di registrare un nuovo account.
- CLI: `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- SDK TypeScript 0.9.0 e successivi: `ensurePqcRegistered` allega la prova. Con `@qorechain/wallet-adapter` usa la 0.6.2 o successiva, e con `@qorechain/chain-bridge` la 0.2.3 o successiva.

Un account senza chiave che invia senza la firma ibrida riceve il codice `pqc` 8. Un account con una chiave che lo fa riceve il codice 20. Vedi i [codici di rifiuto](/developer-guide/post-quantum-signing#pqc-codes). Ogni caso, passo per passo: [Registrare e dimostrare la tua chiave post-quantistica](/developer-guide/key-registration).

**Ordine di firma.** La firma ML-DSA-87 copre il corpo senza l'estensione post-quantistica. La firma classica copre il corpo finale, estensione inclusa. Una chiave non viene mai registrata automaticamente a partire dall'estensione.

**La rotazione di una chiave revoca i permessi.** Dalla v3.3.0, ruotare la tua chiave post-quantistica revoca anche ogni grant authz e ogni fee allowance che l'account ha concesso, e ogni chiave collegata.

**Account collegati a MetaMask.** Un digest nudo viene rifiutato (codice 11): il client deve firmare la forma leggibile. Gli account collegati oggi sono disattivati sulla mainnet. Sulla testnet usa SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 o successive.

## Per gli sviluppatori EVM {#evm}

**Tetto di gas per transazione.** È 16.777.216 (2^24, come in EIP-7825), in calo rispetto a 30.000.000. Una transazione sopra questo valore viene rifiutata, quindi suddividi i batch grandi. Leggi il valore in vigore da `GET /qorechain/pqc/v1/evm_limits`.

**Precompilati non attivi.** Una chiamata a un precompilato non attivo restituisce dati vuoti e conta come riuscita. Non leggere una risposta vuota come un risultato. Sulla mainnet, all'upgrade nessuno dei precompilati statici è attivo. Ciascuno si apre solo con una successiva proposta di governance.

**Callback tra VM.** Un contratto che vuole essere richiamato chiama `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` (selettore `0xe152b7a0`). Impostare il bit `0x80` sul vecchio selettore non funziona: `0x81` e `0x82` vengono rifiutati. Le chiamate cross-VM non sono aperte agli utenti sulla mainnet, quindi oggi questo vale per la testnet.

**Payload SVM.** Per una destinazione SVM, il payload elenca gli account e poi i dati. Vedi [il formato e un esempio funzionante](/developer-guide/cross-vm-interoperability#svm-payload).

## Per exchange, explorer e indicizzatori {#indexers}

**Limite di ricerca.** `tx_search` e `block_search` restituiscono un errore quando una query corrisponde a più di 100.000 elementi:

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

Interroga per intervallo di altezze, che è anche molto più veloce:

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

Sul tuo nodo il limite è `max_search_matches` sotto `[rpc]` in `config.toml`.

**State sync.** Un nuovo nodo che usa lo state sync deve impostare anche `trust_pq_hash` una volta attivo il consenso post-quantistico. Questo vale su entrambe le reti. Vedi [Esecuzione di un nodo](/developer-guide/running-a-node#fast-bootstrap) per come si legge.

## Per validatori e operatori di nodi {#validators}

Ogni nodo esegue la v3.3.0 dall'altezza dell'upgrade: validatori, sentry, nodi RPC, archivio ed exchange.

1. Al halt, sostituisci il binario e copia l'intera cartella `lib/` dal bundle nel [manifesto della release](/getting-started/connecting-to-mainnet).
2. Un validatore ha bisogno di una seconda chiave di consenso, ML-DSA-65, in `config/priv_validator_pq_key.json`. Il nodo la crea all'avvio se manca. Per crearla in anticipo, esegui `qorechaind tx pqc gen-consensus-key`.
3. Fai il backup del file come `priv_validator_key.json`. Dopo l'attivazione un validatore non può firmare senza di esso.
4. Dopo l'upgrade, registrala: `qorechaind tx pqc register-consensus-key --from <operator-key>`. Con `--generate-only` la transazione può essere firmata dove si trova la chiave dell'operatore.
5. Controlla `qorechaind query pqc consensus-status` finché l'elenco `missing` non è vuoto.

**Quando partono le firme post-quantistiche.** Al più presto 43.200 blocchi dopo l'altezza dell'upgrade, e solo quando tutto il voting power bonded ha una chiave registrata. Fino ad allora i blocchi sono firmati come prima. Un validatore senza chiave viene messo in jail una volta che la funzione è attiva.

Sulla mainnet l'altezza di attivazione è 4.924.700 (24 dicembre 2026). Da quel blocco ogni voto di validatore deve portare una firma Ed25519 valida e una firma ML-DSA-65 valida, e i voti solo classici vengono rifiutati.

**Connessioni dei nodi.** Due nodi v3.3.0 si connettono con uno scambio post-quantistico; con un nodo più vecchio si connettono in modo classico finché `allow_classical_peers = true` sotto `[p2p]` (il valore predefinito). Quando tutti i tuoi nodi eseguono la v3.3.0, impostalo a `false` su validatori e sentry e riavvia. Un file di configurazione di una release precedente non ha questa riga: aggiungila.

## La finestra di upgrade {#window}

- La chain si ferma all'altezza dell'upgrade e non produce blocchi finché abbastanza validatori non eseguono la nuova release. Gli endpoint RPC, REST ed EVM possono bloccarsi o restituire errori.
- Non reinviare automaticamente. Cerca prima la transazione tramite il suo hash, in modo che nulla venga inviato due volte.
- La prima chiamata a un contratto CosmWasm dopo l'upgrade è più lenta, perché il nodo compila di nuovo il contratto.
- I servizi che girano a intervalli (pagamenti, relayer, faucet) conviene metterli in pausa durante lo stop.
