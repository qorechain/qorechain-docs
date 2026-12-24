---
slug: /getting-started/connecting-to-testnet
title: Connessione alla Testnet
sidebar_label: Connessione alla Testnet
sidebar_position: 4
---

# Connessione alla Testnet

Unisciti alla testnet Diana di QoreChain configurando il tuo nodo con il file genesis, i peer e le impostazioni di rete corretti.

:::note
Questa pagina riguarda la testnet **`qorechain-diana`** (chain ID EVM **9800**). La mainnet (**`qorechain-vladi`**, chain ID EVM **9801**; lanciata per la prima volta il 7 giugno 2026; primo blocco della chain attuale il 29 giugno 2026) esegue la release **v3.3.0** dal 22 dicembre 2026 e dispone di una pagina dedicata **Connessione alla Mainnet** con genesis, peer e dettagli di connessione separati. La testnet l'ha ricevuta per prima: esegue la **v3.3.0** dall'8 dicembre 2026 (altezza 11.529.500), dopo la v3.2.10 dal 24 novembre (ha eseguito la v3.2.9 dal 20 novembre, la v3.2.8 dal 12 novembre, la v3.2.7 dal 6 novembre e la v3.2.6 dal 27 ottobre); il suo manifesto di rilascio si trova all'indirizzo [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json).
:::

## Endpoint Pubblici

Se hai solo bisogno di **interrogare la testnet o trasmettere transazioni**, utilizza gli endpoint pubblici:

| Servizio | URL |
|---|---|
| RPC di consenso | `https://rpc-testnet.qore.host` (WebSocket: `wss://rpc-testnet.qore.host/websocket`) |
| Cosmos REST (LCD) | `https://api-testnet.qore.host` |
| EVM JSON-RPC | `https://evm-testnet.qore.host` (chain ID `9800`) |
| EVM WebSocket | `wss://evm-ws-testnet.qore.host` |
| SVM JSON-RPC (compatibile con Solana) | `https://svm-testnet.qore.host` |
| Block explorer | [explore.qore.network](https://explore.qore.network) (passa a Testnet) |

I QOR di testnet sono disponibili tramite il [Faucet della Dashboard](/dashboard/faucet), che può inviare anche i [token di test Fest](/dashboard/faucet#fest-tokens) solo testnet (fUSD, fETH, fBTC; senza valore).

Per la testnet c'è un solo EVM JSON-RPC pubblico. Per verificare i risultati in modo indipendente, esegui un tuo nodo: vedi [la FAQ](/appendix/faq#testnet-second-evm-rpc).

Gli host pubblici sono condivisi e hanno dei limiti (frequenza delle richieste, dimensioni delle RPC SVM, filtri EVM); `eth_call` e la stima del gas passano dall'host EVM JSON-RPC. Vedi [Limiti sugli endpoint pubblici](/appendix/networks#public-limits).

---

## Installazione

La fonte canonica di riferimento per il binario attuale della testnet, il genesis, i peer e il punto di fiducia dello state-sync è il **manifesto della testnet**, aggiornato in tempo reale all'indirizzo `https://download.qore.host/testnet/latest.json`. Ha la stessa struttura del manifesto della mainnet, quindi i passaggi di installazione sono gli stessi — scaricalo e usa i suoi valori invece di fissare nel codice una versione o un checksum:

```bash
curl -s https://download.qore.host/testnet/latest.json -o latest.json
jq -r '.version, .minCompatible, .upgradeHeight' latest.json

BINARY_URL=$(jq -r .binary.url latest.json)
BINARY_SHA256=$(jq -r .binary.sha256 latest.json)

curl -fsSL "$BINARY_URL" -o qore.tgz
echo "${BINARY_SHA256}  qore.tgz" | sha256sum -c -

tar xzf qore.tgz
sudo install -m0755 qorechaind /usr/local/bin/
sudo mkdir -p /opt/qorechain/lib && sudo cp lib/*.so /opt/qorechain/lib/
export LD_LIBRARY_PATH=/opt/qorechain/lib

qorechaind init my-node --chain-id qorechain-diana
```

La testnet adotta aggiornamenti coordinati tramite proposte di governance, quindi il suo manifesto riporta un campo `upgradeHeight` e `minCompatible` è uguale alla versione attuale. Un nodo che si unisce ora ha bisogno della release indicata nel manifesto, che è la **v3.3.0** (altezza 11.529.500, proposta di governance accelerata 73 della testnet, 8 dicembre 2026). Letto l'11 dicembre 2026, il manifesto aveva `version` 3.3.0, `minCompatible` 3.3.0 e `upgradeHeight` 11529500, e il suo binario era `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 byte, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Copia l'intera cartella `lib/` del bundle, e leggi `version`, `minCompatible`, `upgradeHeight` e nome, dimensione e sha256 del bundle dal manifesto. Il 29 novembre 2026 (v3.2.10) il manifesto riportava `version` 3.2.10, `minCompatible` 3.2.10 e `upgradeHeight` 10654800, e il suo binario era `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 byte, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`). Il 12 novembre 2026 (v3.2.8) il manifesto riportava `version` 3.2.8, `minCompatible` 3.2.8 e `upgradeHeight` 9929500, e il suo binario era `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 byte, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Come riferimento, il 7 novembre 2026 (v3.2.7) il manifesto riportava `version` 3.2.7, `minCompatible` 3.2.7 e `upgradeHeight` 9594600, e il suo binario era `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 byte, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Mantieni l'orologio di sistema sincronizzato via NTP.

**Nodo ancora sulla v3.2.7.** Si ferma all'altezza 9.929.500. Sostituisci `qorechaind` e copia l'intera cartella `lib/` del bundle v3.2.8 (aggiunge una libreria accanto a quelle esistenti), poi riavvialo: lo stato viene mantenuto e non serve una nuova sincronizzazione.

| Release | Altezza sulla testnet | Data di applicazione |
| --- | --- | --- |
| v3.2.2 | 6.905.034 | 2 ottobre 2026 |
| v3.2.3 | 8.003.746 | 15 ottobre 2026 |
| v3.2.4 | 8.337.253 | 19 ottobre 2026 |
| v3.2.5 | 8.890.800 | 26 ottobre 2026 |
| v3.2.6 | 8.970.638 | 27 ottobre 2026 (16:58 UTC) |
| v3.2.7 | 9.594.600 | 6 novembre 2026 (circa 15:00 UTC) |
| v3.2.8 | 9.929.500 | 12 novembre 2026 (circa 03:35 UTC) |
| v3.2.9 | 10.424.000 | 20 novembre 2026 (circa 08:58 UTC) |
| v3.2.10 | 10.654.800 | 24 novembre 2026 (circa 07:32 UTC) |
| v3.3.0 | 11.529.500 | 8 dicembre 2026 (circa 22:33 UTC) |

La testnet adotta ogni release prima della mainnet. La mainnet ha applicato la v3.2.4 all'altezza 3.742.566 il 23 ottobre 2026, la v3.2.5 all'altezza 3.906.833 il 29 ottobre 2026 (proposta di governance 14), la v3.2.6 all'altezza 4.020.000 il 4 novembre 2026 (proposta di governance 15), la v3.2.7 all'altezza 4.164.600 il 12 novembre 2026 (proposta di governance 16), la v3.2.8 all'altezza 4.273.000 il 18 novembre 2026 (proposta di governance 17), la v3.2.9 all'altezza 4.420.000 il 26 novembre 2026 (proposta di governance 18), la v3.2.10 all'altezza 4.653.500 il 9 dicembre 2026 (proposta di governance 21) e la v3.3.0 all'altezza 4.881.500 il 22 dicembre 2026 (proposta di governance 22). La testnet ha adottato la v3.3.0 per prima, l'8 dicembre 2026. Dal blocco 11.572.700 (9 dicembre 2026) un validatore della testnet deve firmare con ML-DSA-65 accanto a Ed25519; i validatori della mainnet devono fare lo stesso dal blocco 4.924.700 (24 dicembre 2026). I manifesti sono separati, quindi non copiare mai un binario da una rete all'altra (le aggiunte sono elencate in [Cronologia delle Versioni](/appendix/version-history#v330)).

---

## Scaricare il Genesis

Sostituisci il tuo file genesis locale con il genesis ufficiale della testnet, usando l'URL e lo SHA-256 del manifesto scaricato sopra:

```bash
GENESIS_URL=$(jq -r .genesis.url latest.json)
GENESIS_SHA256=$(jq -r .genesis.sha256 latest.json)

curl -fsSL "$GENESIS_URL" -o ~/.qorechaind/config/genesis.json
echo "${GENESIS_SHA256}  $HOME/.qorechaind/config/genesis.json" | sha256sum -c -
```

Lo stesso file è servito anche in tempo reale dalla chain stessa:

```bash
curl -s https://rpc-testnet.qore.host/genesis | jq '.result.genesis' > /tmp/genesis-live.json
```

Questo file definisce lo stato iniziale della testnet Diana, incluso il set di validatori, le allocazioni dei token e i parametri dei moduli.

:::note La testnet si aggiorna sul posto
Diana è in esecuzione ininterrotta dal 1° luglio 2026 e viene aggiornata tramite proposte di governance, come la mainnet. La testnet è una rete di staging e può essere reimpostata senza preavviso: se il tuo nodo smette di sincronizzarsi, controlla il manifesto e gli annunci su Discord, poi scarica nuovamente il genesis e riparti da una directory dati pulita. Il sentry pubblico conserva solo i blocchi recenti, quindi un nuovo nodo dovrebbe usare lo state-sync (qui sotto) invece di rieseguire la chain dal genesis.
:::

---

## Configurare i Peer

Leggi gli elenchi attuali di peer e seed dal manifesto invece di fissare nel codice gli ID dei nodi e gli host:

```bash
PEERS=$(jq -r '.peers | join(",")' latest.json)
SEEDS=$(jq -r '.seeds | join(",")' latest.json)
```

Apri `~/.qorechaind/config/config.toml` e imposta i campi `persistent_peers` (e `seeds`) con quei valori:

```toml
persistent_peers = "<value of $PEERS>"
seeds = "<value of $SEEDS>"
```

Imposta anche la soglia minima delle commissioni in `~/.qorechaind/config/app.toml` (la testnet utilizza lo stesso prezzo minimo del gas di **0.1uqor** della mainnet):

```toml
minimum-gas-prices = "0.1uqor"
```

### Impostazioni Consigliate

Un full node non sceglie il tempo di blocco — lo scelgono i validatori (la testnet produce attualmente un blocco circa ogni 1,5 secondi). Lascia i timeout di consenso ai valori predefiniti, a meno che tu non gestisca un validatore e il gruppo dei validatori ti abbia fornito dei valori. Un'impostazione utile del mempool per un nodo RPC pubblico, in `config.toml`:

```toml
[mempool]
size = 5000
```

---

## Bootstrap Rapido (State Sync)

Il campo `stateSync` del manifesto contiene una coppia altezza/hash di fiducia aggiornata regolarmente:

```bash
TRUST_HEIGHT=$(jq -r .stateSync.trustHeight latest.json)
TRUST_HASH=$(jq -r .stateSync.trustHash latest.json)
```

Imposta la sezione `[statesync]` di `config.toml` con quei valori e gli `rpcServers` del manifesto. Consulta [Eseguire un Nodo](/developer-guide/running-a-node) per il flusso di lavoro completo.

### Impostare `trust_pq_hash` {#trust-pq-hash}

Sulla testnet, lo state sync richiede anche `trust_pq_hash` in `[statesync]`: senza, un nuovo nodo rifiuta di avviarsi. Il manifest non riporta questo valore e lo script pubblico di adesione non lo imposta, quindi aggiungilo a mano. L'altezza di trust deve essere 11.572.700 o successiva. Il valore è costituito dagli ultimi 32 byte di `keys.binding` (base64 di 64 byte) dalla route `pq_commit` alla tua altezza di trust, scritti come 64 caratteri esadecimali:

```bash
curl -s "https://rpc-testnet.qore.host/pq_commit?height=${TRUST_HEIGHT}" \
  | jq -r .result.keys.binding | base64 -d | tail -c 32 | od -An -tx1 | tr -d ' \n'
```

```toml
[statesync]
trust_pq_hash = "<the 64 hex characters>"
```

La route e la forma della sua risposta sono state lette dall'endpoint live l'11 dicembre 2026. Per questa pagina non è stato avviato alcun nodo con il valore.

---

## Avviare il Nodo

Avvia il tuo nodo per iniziare la sincronizzazione con la rete:

```bash
./qorechaind start
```

Il nodo si connette ai peer e inizia a scaricare i blocchi (dal genesis, oppure dall'altezza di fiducia se usi lo state-sync). Il tempo di sincronizzazione iniziale dipende dall'altezza attuale della chain e dalla velocità della tua rete.

---

## Verificare lo Stato di Sincronizzazione

Verifica che il tuo nodo si stia allineando all'ultimo blocco:

```bash
curl localhost:26657/status | jq '.result.sync_info.catching_up'
```

* `true` — Il nodo si sta ancora sincronizzando. Attendi che completi l'allineamento.
* `false` — Il nodo è completamente sincronizzato e sta elaborando nuovi blocchi.

Puoi anche controllare l'altezza dell'ultimo blocco:

```bash
curl localhost:26657/status | jq '.result.sync_info.latest_block_height'
```

---

## Monitoraggio

QoreChain espone diversi endpoint per monitorare la salute e le prestazioni del nodo.

### Metriche Prometheus

Le metriche grezze sono disponibili all'indirizzo:

```
http://localhost:26660/metrics
```

Queste metriche possono essere raccolte da qualsiasi collector compatibile con Prometheus.

### Dashboard Grafana

Se esegui il nodo tramite Docker Compose, Grafana è disponibile all'indirizzo:

```
http://localhost:3001
```

Al primo accesso, imposta le tue credenziali quando richiesto — non lasciare quelle predefinite. Le dashboard preconfigurate mostrano la produzione dei blocchi, il throughput delle transazioni, le connessioni ai peer e l'utilizzo delle risorse.

### Controllo di Stato REST

L'API REST fornisce un endpoint di stato rapido:

```
http://localhost:1317
```

---

## Riferimento delle Porte

| Porta   | Protocollo | Descrizione                                        |
| ------- | ---------- | -------------------------------------------------- |
| `26657` | TCP        | RPC — interrogazione e trasmissione delle transazioni |
| `26656` | TCP        | P2P — comunicazione di rete peer-to-peer           |
| `1317`  | HTTP       | REST API — interrogazione dello stato della chain via HTTP |
| `9090`  | gRPC       | gRPC API — accesso programmatico alla chain        |
| `8545`  | HTTP       | EVM JSON-RPC — RPC compatibile con Ethereum (chain ID `9800`) |
| `8546`  | WebSocket  | EVM WebSocket — sottoscrizioni in tempo reale agli eventi EVM |
| `8899`  | HTTP       | SVM RPC: RPC compatibile con Solana (la corsia delle transazioni SVM è aperta sulla testnet; vedi [SVM sulla testnet](/developer-guide/svm-testnet-v329)) |
| `26660` | HTTP       | Endpoint delle metriche Prometheus                 |

---

## Prossimi Passi

* [Configurazione del Wallet](/getting-started/wallet-setup) — Configura un wallet per la testnet
* [La Tua Prima Transazione](/getting-started/first-transaction) — Invia il tuo primo trasferimento di QOR
