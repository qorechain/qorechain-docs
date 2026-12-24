---
slug: /developer-guide/node-operators-v330
title: "Gestire un nodo sulla v3.3.0"
sidebar_label: Operatori di nodo v3.3.0
sidebar_position: 10
---

# Gestire un nodo sulla v3.3.0

La release **v3.3.0** cambia il lavoro di un operatore di nodo in cinque punti: l'aggiornamento stesso (un nuovo binario e una nuova cartella `lib/`), un secondo file di chiave del validatore per il consenso post-quantistico, un handshake p2p ibrido post-quantistico, una radice di fiducia post-quantistica per lo state sync e un limite alle risposte molto grandi di `tx_search` e `block_search`. Questa pagina elenca i passaggi in ordine e gli errori da evitare.

**Dove gira.** La testnet `qorechain-diana` esegue la v3.3.0 dall'8 dicembre 2026 (altezza 11.529.500). Sulla mainnet `qorechain-vladi`, la v3.3.0 è stata applicata all'altezza **4.881.500** (martedì 22 dicembre 2026, 09:50 UTC, proposta di governance 22; la v3.2.10 vi girava dal 9 dicembre all'altezza 4.653.500, proposta 21). Nessun saldo, indirizzo, denom (`uqor`, 6 decimali) o chain id cambia e nulla viene migrato. Per l'intera release vedi [Aggiornamento alla v3.3.0](/developer-guide/upgrade-v330). Per la checklist precedente dei nodi vedi [Operatori di nodo v3.2.8](/developer-guide/node-operators-v328).

## I passaggi in sintesi {#steps}

| Quando | Chi | Passaggio |
| --- | --- | --- |
| Prima dell'altezza | ogni nodo | Resta sulla release precedente (v3.2.10 sulla mainnet). Scarica il pacchetto v3.3.0, controlla il suo sha256, decomprimilo in una cartella di staging, esegui lì `check-libs`. |
| Prima dell'altezza | validatori | Fai il backup di `config/priv_validator_key.json` e, appena esiste, di `config/priv_validator_pq_key.json`. |
| Prima dell'altezza | exchange, Docker, nuovi nodi | Decidi l'impostazione dello state sync (`trust_pq_hash` oppure `allow_classical_only`), vedi [state sync](#state-sync). |
| All'altezza | ogni nodo | Il nodo si ferma con `UPGRADE "v3.3.0" NEEDED`. Sostituisci `qorechaind` e l'intera cartella `lib/`, riavvia. |
| All'altezza | utenti di cosmovisor | Metti il binario e `lib/` nella cartella di aggiornamento `v3.3.0` prima dell'altezza; il passaggio è automatico. |
| Dopo, lo stesso giorno | ogni nodo | `qorechaind check-libs` stampa `NATIVE_LIBS_OK`; il nodo produce o segue i blocchi; aggiungi `allow_classical_peers` a `config.toml`. |
| Dopo | validatori | `tx pqc register-consensus-key --from <operator>`, poi osserva `query pqc consensus-status` finché `missing` non è vuoto. |
| Dopo, quando la flotta è sulla v3.3.0 | validatori, poi sentry | Imposta `allow_classical_peers = false` nell'ordine indicato in [p2p ibrido](#hybrid-p2p). |
| In qualsiasi momento | explorer, exchange, indexer | Interroga `tx_search` con un intervallo di altezze, vedi [ricerca RPC](#rpc-search). |

## 1. Aggiorna il binario {#upgrade}

**Resta sulla release precedente fino all'arresto.** La release è un aggiornamento di governance coordinato. L'aggiornamento viene applicato all'altezza del piano dal binario che gira lì, quindi un nodo continua a eseguire la sua vecchia release fino ad allora. Sulla mainnet, all'altezza 4.881.500, un nodo ancora sulla v3.2.10 si è fermato con il messaggio `UPGRADE "v3.3.0" NEEDED`. È il comportamento previsto. Durante il passaggio c'è una breve pausa senza blocchi, e gli endpoint RPC, REST, EVM e SVM si bloccano o rispondono con errori. I servizi che leggono dal tuo nodo devono attraversarla.

### Scarica e controlla {#download}

| Pacchetto | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

Il manifest [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) indica il pacchetto amd64 e il suo sha256 (`binary.url`, `binary.sha256`), l'altezza dell'aggiornamento (`upgradeHeight`) e `minCompatible`. Letto il 22 dicembre 2026: nel manifest `version` è `3.3.0`, `upgradeType` `height`, `upgradeHeight` 4.881.500 e `minCompatible` `3.2.10`, e il bundle è di 109.615.585 byte. Il manifest elenca solo il pacchetto amd64; lo sha256 arm64 qui sopra è quello pubblicato con la release.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

Il pacchetto contiene `qorechaind` e una cartella `lib/` con le librerie condivise `libqorepqc`, `libqoresvm` e `libwasmvmqore_v1` (la cartella può acquisire file nelle release successive). Controlla la copia in staging come utente del nodo, prima dell'altezza, senza toccare il nodo in esecuzione (adatta il percorso a dove si è decompresso l'archivio):

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### Sostituzione a mano {#manual}

Dopo l'arresto, sostituisci il binario **e l'intera cartella `lib/`**, poi riavvia. I dati del nodo restano.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

I percorsi sono un modello: usa le posizioni della tua installazione e la stessa impostazione del percorso delle librerie (`LD_LIBRARY_PATH` o una voce `ld.so.conf.d`) che già usi.

### Struttura per cosmovisor {#cosmovisor}

Con cosmovisor, crea prima dell'altezza la cartella di aggiornamento con il nome del piano e mettici dentro il binario e la cartella delle librerie, una accanto all'altra, esattamente come nel pacchetto:

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

Assicurati che la cartella `lib/` sia trovata dal processo che cosmovisor avvia (la stessa impostazione del percorso delle librerie della release attuale, puntata alla `lib/` dell'aggiornamento). Esegui `check-libs` una volta da quella cartella prima dell'altezza.

### Dopo il riavvio {#after-restart}

1. `qorechaind check-libs` stampa `NATIVE_LIBS_OK`.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` restituisce l'altezza (`0` significa non ancora applicato).
3. `GET /status` sull'RPC mostra l'altezza che sale.

## 2. Validatori: il file della chiave post-quantistica {#validator-key}

Dalla v3.3.0 un validatore ha un secondo file di chiave accanto a quello classico: `config/priv_validator_pq_key.json` (ML-DSA-65). Firma la metà post-quantistica di ogni voto di blocco una volta attivo il consenso post-quantistico.

- **Fanne il backup come per `priv_validator_key.json`**, negli stessi posti, appena esiste. Dopo l'attivazione un validatore non può firmare senza.
- Un nodo che ha una chiave classica ma **nessun file di chiave post-quantistica si rifiuta di avviarsi.** Ripristina il backup.
- Solo se non c'è un backup: avvia il nodo **una sola volta, a mano,** con `--pqc-generate-new-key`, poi registra la nuova chiave (sezione successiva). Non mettere mai quel flag in una unit di servizio o in un file di ambiente: è un'azione una tantum, e un nodo che crea una nuova chiave a ogni avvio firmerebbe con una chiave che la chain non conosce.
- Una chiave rifiutata dal nodo non viene mai cancellata: viene spostata in `config/priv_validator_pq_key.refused-*.json` e il messaggio indica il `mv` che la rimette a posto.
- Puoi anche creare tu il file: `qorechaind tx pqc gen-consensus-key` (si rifiuta di sovrascrivere un file esistente).
- Un signer remoto su tcp richiede `priv_validator_signer_id` sul nodo e `--node-id` su `qore-pq-signer`; è preferibile un socket unix. Il signer remoto è fornito con il nodo, nella stessa release.

## 3. Consenso post-quantistico {#pq-consensus}

Dall'attivazione, ogni blocco è firmato due volte: con la chiave classica del validatore (il commit che partner, light client e IBC vedono, invariato) e con la sua chiave ML-DSA-65 (un secondo commit trasportato nel blocco come `pq_last_commit`).

### Registra la chiave di consenso {#register-consensus-key}

Esegui questi comandi sull'host del validatore, dopo l'aggiornamento. L'account operatore deve poter pagare la commissione.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

Se la chiave dell'operatore sta su un'altra macchina, costruisci la transazione sull'host del validatore e firmala dove si trova la chiave:

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

Entrambe le chiavi firmano una prova che lega la chain, l'account operatore e la chiave esatta, quindi una registrazione non può essere copiata da qualcun altro. Una registrazione costa 100.000 di gas per i suoi due controlli di prova. Un nuovo validatore registra la propria chiave **prima** di `create-validator`. `--pqc-key` indica la chiave post-quantistica propria dell'account operatore (creata con `tx pqc gen-key`); non è la chiave di consenso del validatore. Esegui `qorechaind tx pqc cosign --help` per tutti i flag.

### Osserva lo stato {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

Gli stessi dati via REST: `GET /qorechain/pqc/v1/consensus_status` e `GET /qorechain/pqc/v1/consensus_key/<cons-address>` (hex di 20 byte o indirizzo valcons). Lo stato mostra i parametri (`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), lo stato (`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power` e un elenco `missing` dei validatori bonded senza chiave. L'attivazione richiede che `covered_power` sia uguale a `bonded_power`.

Esempio dal vivo, testnet, letto il 20 dicembre 2026:

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

Quel giorno il blocco della testnet all'altezza 12.210.257 portava un `pq_last_commit` con 4 firme accanto alle 4 del `last_commit` classico (`GET /block` sull'RPC), e `GET /pq_commit?height=<h>` restituiva `required: true` con `pq_enable_height` 11.572.700 e `missing_pq_signatures` vuoto. Lì `key_change_min_blocks` indica `0`, che significa il valore predefinito di 17.280 blocchi.

### La regola di attivazione {#activation-rule}

- L'attivazione arriva al più presto **43.200 blocchi dopo l'altezza del piano di aggiornamento** (circa 2,4 giorni) e **solo quando il 100% della potenza bonded ha chiavi registrate.** Fino ad allora la chain gira come prima e il motore registra nel log i validatori mancanti.
- Un'attivazione rifiutata resta in sospeso e si completa al primo blocco il cui insieme di chiavi copre i validatori. La governance può spostare `activation_height`.
- **Dopo l'attivazione** un validatore bonded senza chiave viene messo in jail alla fine di un blocco (motivo dell'evento `in_set`), e creare o rimettere in attività (unjail) un validatore richiede una chiave. La chain si ferma solo se validatori con più di un terzo della potenza non possono firmare nello stesso momento.
- **Cambiare una chiave:** un validatore bonded può cambiare la propria chiave post-quantistica al massimo una volta ogni `key_change_min_blocks` (17.280 blocchi, circa un giorno; la governance può abbassarlo). **Una chiave sostituita non può mai essere registrata di nuovo.** Una rotazione va sempre a una nuova chiave, e un backup più vecchio della chiave sostituita poi è inutile. Crea la chiave successiva con `gen-consensus-key --next` e registrala con `register-consensus-key --next`; il nodo passa da solo due blocchi dopo la registrazione.
- Dopo l'attivazione, le prove di attacco al light client vengono rifiutate, quindi un attacco al light client non può più essere segnalato on-chain. Il doppio sign viene comunque punito tramite le prove di voto duplicato, con entrambi i voti verificati in modo post-quantistico.

Nota sulla mainnet: il consenso post-quantistico è attivo. L'altezza di attivazione è 4.924.700, e il [blocco 4.924.701](https://rpc.qore.host/block?height=4924701) (24 dicembre 2026, 19:38:13 UTC) è il primo blocco che contiene `pq_last_commit`. Dal blocco 4.924.700 ogni voto di validatore deve portare una firma Ed25519 valida e una firma ML-DSA-65 valida, i voti solo classici vengono rifiutati e un blocco richiede firme post-quantistiche di oltre due terzi del voting power. Nei primi 216 blocchi tutti gli 8 validatori hanno firmato ogni blocco con entrambe le chiavi. Leggi lo stato attuale in [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status). Nota sulla testnet: è attivo anche sulla testnet (vedi lo stato qui sopra).

## 4. P2P ibrido {#hybrid-p2p}

Due nodi v3.3.0 aprono la loro connessione cifrata con uno scambio ibrido (X25519 più ML-KEM-768). Un nodo v3.3.0 e un nodo più vecchio si connettono con l'handshake classico finché `allow_classical_peers` è true, quindi un nodo che parte presto o tardi non viene tagliato fuori, e un nodo può fare block sync da un vecchio snapshot con la v3.2.10 fino all'altezza del piano.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- **Un `config.toml` scritto da una release precedente non ha la riga `allow_classical_peers`.** Si applica allora il valore predefinito (true). Aggiungi la riga sotto `[p2p]` per controllarlo.
- `pq_peer_pins` elenca coppie `node_id:fingerprint`. Un peer fissato (pinned) è sempre ibrido e autenticato dalla sua chiave di nodo post-quantistica. Ogni nodo registra nel log la sua impronta all'avvio e la conserva in `config/node_pq_key.json`. Fissa ogni validatore ai suoi sentry e ogni sentry al suo validatore e agli altri sentry, e tieni `pex = false` sui validatori.
- Protezione dal downgrade: un'offerta ibrida eliminata viene rifiutata (`post-quantum handshake downgrade detected`). Vale contro un attaccante classico. Contro un attaccante in grado di rompere lo scambio classico, proteggono solo `pq_peer_pins` o `allow_classical_peers = false`. Gli RPC pubblici e i nodi archivio lasciati su `true` restano aperti a un downgrade.
- L'impostazione vale per tutto il processo. Con `false`, viene rifiutato anche un signer remoto tcp di terze parti senza lo scambio ibrido; `qore-pq-signer` su tcp è solo ibrido.

### L'ordine sicuro {#p2p-order}

1. Aggiorna ogni nodo e lascia che la flotta si assesti sulla v3.3.0.
2. Osserva il gauge Prometheus dei peer classici (il suo nome termina con `p2p_classical_peers`) e la riga di log `Peer connected with the classical handshake`.
3. **Prima i validatori, e solo quando** quel gauge è **0** sul validatore **e** ognuno dei suoi sentry esegue la v3.3.0. Un validatore con `pex = false` i cui sentry sono ancora classici resta senza peer, salta blocchi e può finire in jail per inattività.
4. Imposta `allow_classical_peers = false` sul validatore e riavvialo.
5. **I sentry per ultimi,** quando i validatori dietro di loro hanno finito.
6. Gli RPC pubblici e i nodi archivio possono restare su `true` così i nodi in ritardo possono ancora sincronizzarsi fino all'altezza del piano.

**Rollback:** imposta `true` e riavvia.

## 5. State sync {#state-sync}

Un nuovo nodo che entra con lo state sync ha bisogno di una radice di fiducia post-quantistica, perché il solo light client classico non può verificare un commit post-quantistico. In `config.toml`:

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- **`trust_pq_hash`:** la seconda metà (64 caratteri esadecimali) di `keys.binding` nella risposta di `GET /pq_commit?height=<trust_height>`, letta da due nodi di cui ti fidi, come `trust_hash`. Usa un `trust_height` pari o successivo all'altezza di attivazione (mainnet 4.924.700, testnet 11.572.700).
- **`allow_classical_only = true`:** solo finché la rete non ha mai programmato il consenso post-quantistico. Con questa impostazione, lo snapshot di una chain dove è attivo viene rifiutato.
- Senza nessuna delle due impostazioni, un nodo con lo state sync abilitato non si avvia. Impostarle entrambe viene rifiutato in un file modificato a mano.
- Docker: `docker-compose.node.yml` passa `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY` e `TRUST_PERIOD` (predefinito `168h0m0s`) a `join-network.sh`. Con `TRUST_PQ_HASH` e `ALLOW_CLASSICAL_ONLY` entrambi impostati, vince la radice post-quantistica. Vedi la [guida per gli exchange](/developer-guide/exchange-integration#v330-node-settings).

## 6. Limiti della ricerca RPC {#rpc-search}

`tx_search` e `block_search` ora rifiutano una query che corrisponde a più di `max_search_matches` transazioni o blocchi, prima di leggerne alcuno. Il valore predefinito è **100.000** (`config.toml`, `[rpc]`; anche un `config.toml` scritto da una release precedente mantiene questo valore predefinito). `0` toglie il limite. Il rifiuto sulla testnet, letto il 20 dicembre 2026:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

Interroga invece per intervallo di altezze. Costa circa 15 volte meno di una query senza intervallo che corrisponde a 100.000 risultati:

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

Il testo della query è `tx.height >= A AND tx.height <= B`, eventualmente con `AND message.sender='<address>'` o un altro filtro sugli eventi. Una query sulla cronologia di un account (un hot wallet) che corrisponde a meno di 100.000 transazioni continua a funzionare senza intervallo. Su `block_search`, usa `block.height >= A AND block.height <= B`; un intervallo stretto ha restituito blocchi sulla testnet. Un `block_search` ampio come `block.height>1` non ha risposto entro 60 secondi sul nodo testnet pubblico; non fare affidamento su query `block_search` ampie.

Altre impostazioni del nodo:

| Impostazione | Dove | Predefinito | Significato |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | Le corrispondenze oltre questo valore vengono rifiutate. 0 lo toglie. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | Le ricerche ulteriori attendono uno slot. 0 lo toglie. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | Numero di ricerche di transazioni REST/gRPC contemporanee; le altre attendono fino a `tx-search-wait-timeout` (predefinito 5 s), poi ricevono `ResourceExhausted` e possono riprovare. Un valore pari o inferiore a 0 significa il valore predefinito. |

Gli helper di ricerca pubblicati degli SDK accettano un intervallo di altezze come due condizioni aggiuntive nella query degli eventi: `tx.height>=A` e `tx.height<=B`.

## Errori che vediamo (FAQ) {#faq}

**Il nodo si riavvia in un ciclo con un messaggio su una libreria mancante o su una versione di libreria sbagliata.** Hai sostituito `qorechaind` ma hai lasciato la vecchia cartella `lib/`. Sostituisci entrambi: l'intera cartella, non singoli file, poi esegui `qorechaind check-libs`. Deve stampare `NATIVE_LIBS_OK`.

**Il validatore si rifiuta di avviarsi e parla di `priv_validator_pq_key.json`.** Il nodo ha una chiave classica ma nessun file di chiave post-quantistica. Ripristina `config/priv_validator_pq_key.json` dal tuo backup. Solo se non hai un backup, avvia una volta a mano con `--pqc-generate-new-key` e poi esegui `register-consensus-key`. Finché la chiave non è registrata e attiva, il validatore non può firmare voti post-quantistici.

**Ho registrato una nuova chiave e ora quella vecchia viene rifiutata.** Una chiave sostituita non può mai essere registrata di nuovo, e puoi cambiare una chiave solo una volta ogni `key_change_min_blocks`. Conserva il backup della chiave che è registrata adesso, non di una più vecchia.

**L'aggiornamento sembra bloccato all'altezza.** È l'arresto. Un nodo v3.2.10 si ferma con `UPGRADE "v3.3.0" NEEDED` finché non sostituisci il binario e `lib/`. Un nodo che resta sulla v3.2.10 dopo l'altezza non è sulla chain.

**Il mio validatore ha perso tutti i peer dopo che ho impostato `allow_classical_peers = false`.** Un sentry era ancora sulla v3.2.10 o su peer classici, e il validatore (con `pex = false`) non aveva altra via. Rimetti il valore su `true`, riavvia, aggiorna i sentry, controlla il gauge dei peer classici, poi riprova. Ordine: prima i validatori quando i loro sentry eseguono la v3.3.0, poi i sentry.

**Ho impostato la configurazione ma non è cambiato nulla.** Un vecchio `config.toml` non ha la riga `allow_classical_peers`. Aggiungila sotto `[p2p]`.

**Il nuovo nodo si rifiuta di avviarsi con lo state sync attivo.** Non è impostato né `trust_pq_hash` né `allow_classical_only = true`. Vedi [state sync](#state-sync).

**`tx_search` restituisce "more than 100000 transactions".** Aggiungi `tx.height >= A AND tx.height <= B` alla query, oppure alza `max_search_matches` su un nodo che gestisci tu.

**Il validatore è finito in jail dopo l'attivazione.** Un validatore bonded senza una chiave di consenso registrata viene messo in jail quando il consenso post-quantistico è attivo. Registra la chiave, poi esegui l'unjail (`tx slashing unjail`; anche l'unjail richiede una chiave).

## Limiti {#limits}

- Il consenso post-quantistico riguarda le firme dei blocchi dei validatori. Il commit classico che vedono i light client e IBC è invariato, e ciò non rende post-quantistici IBC, i bridge, i relayer o le connessioni dei partner.
- Il p2p ibrido protegge da un attacco in cui la connessione viene registrata e decifrata più tardi. Non autentica un peer non fissato oltre il suo node id.
- Questa pagina non copre le funzionalità integrate nella v3.3.0 ma con apertura graduale sulla mainnet tramite governance (la lane compatibile con Solana, il bridge QCB, il Quantum Vault, IBC tramite QORel, il gas in USDT e altre precompile EVM). Sono attive oggi sulla testnet. Non cambiano nulla nei passaggi qui sopra.
- Non testato per questa pagina: il pacchetto arm64 (checksum preso dalla release, il file stesso non è stato scaricato), un aggiornamento con cosmovisor, `register-consensus-key` su un validatore in esecuzione, e l'invio delle transazioni della chiave di consenso (le inviano i validatori; l'aiuto dei comandi è stato controllato sulla build di release v3.3.0).
