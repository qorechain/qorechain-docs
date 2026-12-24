---
slug: /appendix/networks
title: Rețele
sidebar_label: Rețele
sidebar_position: 4
---

# Rețele

O referință consolidată pentru rețelele QoreChain — identificatori de lanț, ID-uri de lanț EVM, denominarea token-ului, prefixele de adresă, punctele finale publice și porturile standard de serviciu.

## Pe scurt despre rețele

| | Mainnet | Testnet |
|---|---|---|
| **Stare** | Activă | Testnet activ |
| **ID lanț Cosmos** | `qorechain-vladi` | `qorechain-diana` |
| **ID lanț EVM (EIP-155)** | **9801** (hex `0x2649`) | **9800** (hex `0x2648`) |
| **Activă din** | Prima lansare publică: 7 iunie 2026. Lanțul a fost repornit ulterior: blocul 1 al lanțului actual este din 29 iunie 2026, 17:03 UTC | 1 iulie 2026 (continuu de atunci; fără reset) |
| **Versiune lanț** | v3.3.0 (aplicată la înălțimea 4.881.500, 22 decembrie 2026, propunerea de guvernanță 22). v3.2.10 a fost aplicată la înălțimea 4.653.500 pe 9 decembrie 2026 (propunerea de guvernanță expedited 21), v3.2.9 a fost aplicată la înălțimea 4.420.000 pe 26 noiembrie 2026 (propunerea 18), v3.2.8 la înălțimea 4.273.000 pe 18 noiembrie 2026 (propunerea 17), v3.2.7 la înălțimea 4.164.600 pe 12 noiembrie 2026 (propunerea 16), v3.2.6 la înălțimea 4.020.000 pe 4 noiembrie 2026 (propunerea 15), v3.2.5 la înălțimea 3.906.833 pe 29 octombrie 2026, v3.2.4 la înălțimea 3.742.566 pe 23 octombrie 2026, iar v3.2.3 la înălțimea 3.662.051 pe 20 octombrie 2026 | v3.3.0 (aplicată la înălțimea 11.529.500, 8 decembrie 2026, prin propunerea de guvernanță expedited de testnet 73; testnet-ul a primit-o primul, mainnet-ul a urmat pe 22 decembrie 2026). v3.2.10 a fost aplicată la înălțimea 10.654.800 pe 24 noiembrie 2026 (propunerea 43), v3.2.9 la înălțimea 10.424.000 pe 20 noiembrie 2026 (propunerea 39), v3.2.8 la înălțimea 9.929.500 pe 12 noiembrie 2026, v3.2.7 la înălțimea 9.594.600 pe 6 noiembrie, v3.2.6 la înălțimea 8.970.638 pe 27 octombrie, v3.2.5 la 8.890.800 pe 26 octombrie și v3.2.4 la 8.337.253 pe 19 octombrie |
| **Timp de bloc (medie măsurată)** | aproximativ 4,8 s | aproximativ 1,5 s |
| **Semnăturile de bloc ale validatorilor** | Ed25519 și, alături de ea, ML-DSA-65 de la blocul 4,924,700 (24 decembrie 2026); obligatorie de la acel bloc | Ed25519, iar de la blocul 11,572,700 (9 decembrie 2026) o semnătură ML-DSA-65 obligatorie alături de ea |
| **Manifest de versiune** | [download.qore.host/mainnet/latest.json](https://download.qore.host/mainnet/latest.json) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |
| **Framework** | Cosmos SDK v0.53 | Cosmos SDK v0.53 |
| **Preț minim gas** | `0.1uqor` | `0.1uqor` |
| **Token-uri de test** | Niciunul | Token-urile Fest fUSD, fETH și fBTC (fără valoare; vezi [Faucet Dashboard](/dashboard/faucet#fest-tokens)) |
| **Ghid de conectare** | [Conectarea la Mainnet](/getting-started/connecting-to-mainnet) | [Conectarea la Testnet](/getting-started/connecting-to-testnet) |

Ambele manifeste sunt sursa de adevăr pentru versiunea pe care ar trebui să o ruleze un nod nou. Ambele rețele primesc upgrade-uri coordonate prin guvernanță, așa că fiecare manifest conține `upgradeHeight` pentru versiunea sa curentă și o versiune `minCompatible`. Un nod nou are nevoie de v3.3.0 pe ambele rețele, cu pachetul numit în manifestul propriu fiecărei rețele. Citit la 22 decembrie 2026, manifestul mainnet-ului avea `version` 3.3.0, `minCompatible` 3.2.10, `upgradeHeight` 4881500 și pachetul `qorechaind-v3.3.0-linux-amd64.tar.gz` (109.615.585 de octeți, sha256 `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd`); manifestul testnet-ului (citit tot pe 22 decembrie 2026) avea `version` și `minCompatible` 3.3.0, `upgradeHeight` 11529500 și pachetul `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 de octeți, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`). Testnet-ul primește fiecare versiune primul, așa că un nod care se alătură oricăreia dintre rețele trebuie să urmeze în continuare propriul manifest. Un nod rămas pe v3.2.10 s-a oprit la înălțimea 4,881,500 a mainnet-ului cu `UPGRADE "v3.3.0" NEEDED`. Citiri anterioare: pe 11 decembrie 2026, manifestul mainnet-ului avea `version` 3.2.10, `minCompatible` 3.2.9, `upgradeHeight` 4653500 și pachetul `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111.889.348 de octeți, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`); pe 29 noiembrie 2026, manifestul mainnet-ului numea `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111.751.202 de octeți, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`, `upgradeHeight` 4420000), iar manifestul testnet-ului `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 de octeți, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`, `upgradeHeight` 10654800); pe 19 noiembrie 2026, manifestul mainnet-ului numea pachetul `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 de octeți, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`, `upgradeHeight` 4273000); pe 12 noiembrie 2026 numise `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 de octeți, `upgradeHeight` 4164600), același pachet pe care manifestul testnet-ului l-a numit pe 7 noiembrie 2026, când testnet-ul rula v3.2.7. Citiți numele curent al pachetului și suma de control din manifest și vedeți [Conectarea la testnet](/getting-started/connecting-to-testnet). Nu copia niciodată un binar între cele două rețele.

## Puncte finale publice {#public-endpoints}

Toate punctele finale publice sunt furnizate prin HTTPS.

| Serviciu | Mainnet | Testnet |
|---|---|---|
| RPC de consens | `https://rpc.qore.host` | `https://rpc-testnet.qore.host` |
| WebSocket de consens | `wss://rpc.qore.host/websocket` | `wss://rpc-testnet.qore.host/websocket` |
| REST Cosmos (LCD) | `https://api.qore.host` | `https://api-testnet.qore.host` |
| JSON-RPC EVM | `https://evm.qore.host` | `https://evm-testnet.qore.host` |
| WebSocket EVM | — | `wss://evm-ws-testnet.qore.host` |
| JSON-RPC SVM (compatibil Solana) | `https://svm.qore.host` | `https://svm-testnet.qore.host` |
| Explorator de blocuri | [explore.qore.network](https://explore.qore.network) | [explore.qore.network](https://explore.qore.network) (comută pe Testnet) |
| Descărcări (binar / genesis / instantaneu) | [download.qore.host](https://download.qore.host) | [download.qore.host/testnet/latest.json](https://download.qore.host/testnet/latest.json) |

:::note
Punctul final public SVM de mainnet este **doar pentru citire**. Pentru tranzacții SVM pe testnet, vezi [SVM pe testnet](/developer-guide/svm-testnet-v329). Pentru sarcini de lucru grele sau de producție, rulează propriul nod — vezi [Rularea unui nod](/developer-guide/running-a-node). Nu există un punct final gRPC nativ public (gazdele REST răspund la gRPC-web; vezi [Puncte finale REST / gRPC](/api-reference/rest-grpc-endpoints)) și nici un WebSocket EVM public pentru mainnet. Pe punctele finale publice EVM, `eth_getLogs` acceptă cel mult 10.000 de blocuri per interogare, iar `txpool_content` este dezactivat (un nod auto-găzduit servește întregul namespace); vezi [Namespace-ul eth_](/api-reference/json-rpc-eth_-namespace).
:::

### Istoric pe RPC-ul public de consens {#rpc-history}

Nodurile RPC publice de consens păstrează un istoric limitat, iar indexul lor de blocuri și tranzacții începe de unde nodul care servește a început ultima dată să indexeze (pentru un nod reconstruit prin state sync, de la înălțimea state-sync), nu de la blocul 1. `/status` raportează `earliest_block_height`, iar `/block` sub această înălțime răspunde cu o eroare explicită „not available”. `/block_search` și `/tx_search` nu fac asta: o interogare pentru înălțimi sub începutul indexului returnează `total_count` `0`, fără eroare. Un rezultat de căutare gol de la un RPC public nu dovedește deci că nu s-a întâmplat nimic la acele înălțimi. Pe testnet, indexul începe în prezent la câteva milioane de blocuri după genesis. Pentru istoric complet, interogați un nod arhivă pe care îl rulați singur (cu `pruning = "nothing"` și indexatorul de tranzacții pornit de la genesis) sau folosiți exploratorul de blocuri.

:::tip
Dacă un script primește `403 Forbidden` de la un punct final public, setează explicit un header `User-Agent` (agentul implicit `urllib` din Python este blocat; clienții `requests`, `curl`, Node și Go funcționează ca atare).
:::

:::caution Lane-ul de tranzacții SVM: închis pe mainnet, deschis pe testnet
Pe `qorechain-vladi`, lane-ul de execuție SVM este **închis** (`GET /qorechain/svm/v1/params` a arătat `enabled` `false` la 29 noiembrie 2026). Aceasta include trimiterea prin propriul nod, așa că folosește acolo interfețele Cosmos sau EVM. Pe `qorechain-diana`, lane-ul este **deschis** (`enabled` `true`). Vezi [Dezvoltare SVM](/developer-guide/svm-development) și [SVM pe testnet](/developer-guide/svm-testnet-v329).
:::

## Limite pe punctele finale publice {#public-limits}

Gazdele publice sunt partajate, deci au limite. Lucrează în interiorul lor sau rulează propriul nod (vezi [Rularea unui nod](/developer-guide/running-a-node)) pentru utilizare intensă.

- **Rata cererilor.** Gazdele testnet acceptă 1.200 de cereri la 60 de secunde de la o singură adresă IP; peste această limită adresa este blocată 60 de secunde.
- **SVM JSON-RPC.** `getSignaturesForAddress` returnează cel mult 1.000 de intrări per apel, un batch conține cel mult 100 de cereri, iar corpul unei cereri are cel mult 1 MB.
- **Filtre EVM.** Un client poate ține cel mult 16 de filtre. Limita se numără per utilizator pe ambele rețele (pe mainnet de la upgrade-ul v3.2.8 din 18 noiembrie 2026).
- **Execuție EVM prin JSON-RPC.** Pentru a apela un contract fără a trimite o tranzacție sau pentru a estima gazul, folosește `eth_call` și `eth_estimateGas` pe gazda EVM JSON-RPC (`evm.qore.host`, `evm-testnet.qore.host`). Rutele REST de sub `/cosmos/evm/vm/v1/` pentru `eth_call`, `estimate_gas` și tracing, precum și formele lor gRPC-web, nu sunt disponibile pe punctele finale publice și răspund cu 403. API-urile debug și trace nu sunt oferite nici ele pe punctele finale publice: rulează propriul nod pentru ele. Simularea tranzacțiilor Cosmos (`/cosmos/tx/v1beta1/simulate`) rămâne disponibilă, deci portofelele care estimează gazul prin simulare, inclusiv Keplr, continuă să funcționeze.

## Token și adrese

| Element | Valoare |
|---|---|
| **Denominare de afișare** | QOR |
| **Denominare de bază** | uqor (1 QOR = 10⁶ uqor) |
| **Zecimale pe interfață** | Cosmos **6** (`uqor`) · EVM **18** (stil wei; 1 uqor = 10¹² wei) · SVM **9** (lamports; 1 uqor = 1,000 lamports) |
| **Tip de monedă HD (BIP-44)** | `118` |
| **Prefix Bech32 pentru cont** | `qor` (ex. `qor1...`) |
| **Prefix Bech32 pentru validator** | `qorvaloper` (ex. `qorvaloper1...`) |

Cele trei interfețe expun **un singur sold nativ QOR unificat**: aceeași cheie controlează aceleași fonduri sub formele de adresă `qor1...` (Cosmos), `0x...` (EVM) și base58 (SVM).

## Porturi standard

Acestea sunt porturile standard de serviciu expuse de un nod QoreChain rulat de tine.

| Serviciu | Port |
|---|---|
| RPC Cosmos | 26657 |
| P2P | 26656 |
| REST / API | 1317 |
| gRPC | 9090 |
| JSON-RPC EVM | 8545 |
| JSON-RPC EVM (WebSocket) | 8546 |
| JSON-RPC SVM (compatibil Solana) | 8899 |
| Metrici Prometheus | 26660 |

## Puncte finale și acces

- Pentru conectarea nodului, peers, genesis și instantanee, urmează [Conectarea la Mainnet](/getting-started/connecting-to-mainnet) sau [Conectarea la Testnet](/getting-started/connecting-to-testnet).
- Pentru acces programatic dintr-o aplicație, folosește [QoreChain SDK](/sdk/overview), care rezolvă configurația rețelei pentru tine.
- **Exploratorul de blocuri** public se află la [explore.qore.network](https://explore.qore.network); Dashboard-ul de la [dashboard.qorechain.io](https://dashboard.qorechain.io) include propria vizualizare de explorator, iar **Faucet**-ul de testnet este accesibil de acolo (vezi [Faucet Dashboard](/dashboard/faucet)).
- Această documentație este publicată la [docs.qorechain.io](https://docs.qorechain.io).

## Adăugare în MetaMask

Pentru a adăuga o rețea QoreChain într-un portofel EVM precum MetaMask, folosește ID-urile de lanț EVM de mai sus — **9801** pentru mainnet cu `https://evm.qore.host`, și **9800** pentru testnet cu `https://evm-testnet.qore.host` — cu `https://explore.qore.network` ca URL de explorator de blocuri. Vezi [Configurarea portofelului](/getting-started/wallet-setup) pentru ghidul pas cu pas.

## Legături conexe

* [Conectarea la Mainnet](/getting-started/connecting-to-mainnet) — alătură-te rețelei active `qorechain-vladi`.
* [Conectarea la Testnet](/getting-started/connecting-to-testnet) — alătură-te testnet-ului Diana.
* [Ghid pentru exchange-uri și integratori](/developer-guide/exchange-integration) — depuneri, retrageri și operațiuni de nod pentru integratori.
* [Parametrii lanțului](/appendix/chain-parameters) — configurația canonică a lanțului.
* [Prezentare generală SDK](/sdk/overview) — rezolvă configurația rețelei din cod.
