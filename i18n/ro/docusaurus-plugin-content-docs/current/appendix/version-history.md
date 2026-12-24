---
slug: /appendix/version-history
title: Istoric versiuni
sidebar_label: Istoric versiuni
sidebar_position: 3
---

# Istoric versiuni

Istoricul public al versiunilor QoreChain. Mainnet-ul **`qorechain-vladi`** (ID chain EVM **9801**; lansat prima dată la 7 iunie 2026; primul bloc al lanțului actual la 29 iunie 2026) rulează **v3.3.0** (aplicată prin propunerea de guvernanță expedited 22 la înălțimea 4.881.500, pe 22 decembrie 2026; vezi [v3.3.0](#v330)). Versiunea anterioară, v3.2.10, a fost aplicată la înălțimea 4.653.500, pe 9 decembrie 2026, prin propunerea 21, v3.2.9 a fost aplicată la înălțimea 4.420.000, pe 26 noiembrie 2026, prin propunerea 18, v3.2.8 la înălțimea 4.273.000, pe 18 noiembrie 2026, prin propunerea 17, v3.2.7 la înălțimea 4.164.600, pe 12 noiembrie 2026, prin propunerea 16, v3.2.6 la înălțimea 4.020.000, pe 4 noiembrie 2026, v3.2.5 la înălțimea 3.906.833, pe 29 octombrie 2026, v3.2.4 la înălțimea 3.742.566, pe 23 octombrie 2026, iar v3.2.3 la înălțimea 3.662.051, pe 20 octombrie 2026. Testnetul **`qorechain-diana`** (ID chain EVM **9800**) rulează **v3.3.0** din 8 decembrie 2026 (aplicată prin propunerea de guvernanță expedited 73 a testnet-ului la înălțimea 11.529.500; vezi [v3.3.0](#v330)). Înainte, testnet-ul a rulat v3.2.10 din 24 noiembrie 2026 (înălțimea 10.654.800), v3.2.9 din 20 noiembrie 2026 (înălțimea 10.424.000; vezi [v3.2.9](#v329)) și v3.2.8 din 12 noiembrie 2026 (înălțimea 9.929.500; vezi [v3.2.8](#v328)); v3.2.4 a ajuns pe el la înălțimea 8.337.253 (19 octombrie 2026), v3.2.5 la înălțimea 8.890.800 (26 octombrie 2026), v3.2.6 la înălțimea 8.970.638 (27 octombrie 2026) și v3.2.7 la înălțimea 9.594.600 (6 noiembrie 2026, vezi [v3.2.7](#v327)).

:::note
Intrările de mai jos sunt rezumate de nivel înalt ale capabilităților. Intrările `v1.x` mai vechi sunt păstrate ca înregistrare istorică a liniei de lansări testnet care a precedat mainnet-ul. Manifestul de lansare ([Conectarea la Mainnet](/getting-started/connecting-to-mainnet)) este promovat separat de etichetare (tagging) și poate rămâne în urma unui tag pentru o perioadă — verificați-l direct pentru a afla ce descarcă efectiv o instalare nouă.
:::

## Cronologia guvernanței mainnet {#governance-timeline}

Propunerile de guvernanță de pe mainnet pentru lanțul aflat în funcțiune începând cu 14 octombrie 2026. Propunerile de la 7 la 14, 16, 17, 19, 21 și 22 au fost expedited (perioadă de votare de o zi); propunerile 15, 18 și 20 au folosit perioada normală de votare de două zile. Cincisprezece au trecut cu tot stake-ul bonded care a votat în favoare; propunerea 20 a fost respinsă. Lista completă se află la `GET /cosmos/gov/v1/proposals` pe `https://api.qore.host`.

| Propunere | Ce face | Votare | Rezultat |
| --- | --- | --- | --- |
| 7 | Aplică v3.2.2 la înălțimea 3.556.788 | 14–15 octombrie 2026 (se încheie la 21:24 UTC) | Adoptată; aplicată pe 16 octombrie 2026 |
| 8 | Eliberează rezerva light node (3.156.983,796395 QOR) către fundație | 18–19 octombrie 2026 (se încheie la 19:15 UTC) | Adoptată |
| 9 | Eliberează cota blocată a stakerilor (6.693.045,921330 QOR) către fundație | 18–19 octombrie 2026 (se încheie la 19:15 UTC) | Adoptată |
| 10 | Emisiune: stabilește emisiunea fixă la 86.000 QOR per epocă și plafonul cumulativ la 590.000.000 QOR (lungimea epocii rămâne neschimbată; prima epocă de 86.000 QOR începe la blocul 3.672.000) | 18–19 octombrie 2026 (se încheie la 19:15 UTC) | Adoptată |
| 11 | Aplică v3.2.3 la înălțimea 3.662.051 | 18–19 octombrie 2026 (se încheie la 19:15 UTC) | Adoptată; aplicată pe 20 octombrie 2026 |
| 12 | Eliberează cota blocată corectată a stakerilor (3.807.496,785528 QOR, recalculată la înălțimea v3.2.3) către fundație | 20 octombrie 2026, 20:01 UTC, până la 21 octombrie 2026, 20:01 UTC | Adoptată |
| 13 | Upgrade coordonat la v3.2.4 la înălțimea 3.742.566: staking opțional cu blocare în timp, limita de recompensă a light node-urilor numărată de la înregistrare, un flag de deținere pentru cheile post-cuantice, dovada deținerii pentru validatorii de bridge, fereastra de contestare RDK în timp de bloc și consolidare locală nodului | 20 octombrie 2026, 21:18 UTC, până la 21 octombrie 2026, 21:18 UTC | Adoptată; aplicată pe 23 octombrie 2026, la înălțimea 3.742.566 |
| 14 | Upgrade coordonat la v3.2.5 (build 2) la înălțimea 3.906.833 (nodurile au rămas pe v3.2.4 până la acea înălțime, s-au oprit acolo și au repornit pe v3.2.5; semnarea tranzacțiilor rămâne neschimbată). Conținutul este enumerat la [v3.2.5](#v325) | 27 octombrie 2026, 00:29 UTC, până la 28 octombrie 2026, 00:29 UTC | A trecut; aplicată pe 29 octombrie 2026 la înălțimea 3.906.833 |
| 15 | Upgrade coordonat la v3.2.6 (build 3) la înălțimea 4.020.000 (nodurile au rămas pe v3.2.5 până la acea înălțime, s-au oprit acolo și au repornit pe v3.2.6; semnarea tranzacțiilor rămâne neschimbată). Conținutul este enumerat la [v3.2.6](#v326) | 1 noiembrie 2026, 21:36 UTC, până la 3 noiembrie 2026, 21:36 UTC | A trecut; aplicată pe 4 noiembrie 2026 la înălțimea 4.020.000 |
| 16 | Upgrade coordonat la v3.2.7 (build 3) la înălțimea 4.164.600 (nodurile au rămas pe v3.2.6 până la acea înălțime, s-au oprit acolo și au repornit pe v3.2.7; semnarea tranzacțiilor rămâne neschimbată). Conținutul este enumerat la [v3.2.7](#v327) | 9 noiembrie 2026, 23:08 UTC, până la 10 noiembrie 2026, 23:08 UTC | A trecut; aplicată pe 12 noiembrie 2026 la înălțimea 4.164.600 |
| 17 | Upgrade coordonat la v3.2.8 (build 3) la înălțimea 4.273.000 (nodurile au rămas pe v3.2.7 până la acea înălțime, s-au oprit acolo și au repornit pe v3.2.8; semnarea tranzacțiilor rămâne neschimbată). Conținutul este enumerat la [v3.2.8](#v328) | 15 noiembrie 2026, 20:23 UTC, până la 16 noiembrie 2026, 20:23 UTC | A trecut; aplicată pe 18 noiembrie 2026 la înălțimea 4.273.000 |
| 18 | Upgrade coordonat la v3.2.9 la înălțimea 4.420.000. Conținutul este enumerat la [v3.2.9](#v329) | 24 noiembrie 2026 18:15 UTC până la 26 noiembrie 2026 18:15 UTC | Trecută; aplicată la 26 noiembrie 2026 la înălțimea 4.420.000 |
| 19 | Stabilește o limită de gas per bloc de 500.000.000 (înainte, limita era nelimitată) | 5 decembrie 2026 21:53 UTC până la 6 decembrie 2026 21:53 UTC | Trecută |
| 20 | Upgrade coordonat la v3.2.10 la înălțimea 4.652.000 | 6 decembrie 2026 01:20 UTC până la 8 decembrie 2026 01:20 UTC | Respinsă (nu s-a exprimat niciun vot) |
| 21 | Upgrade coordonat la v3.2.10 la înălțimea 4.653.500. Conținutul este enumerat la [v3.2.10](#v3210) | 8 decembrie 2026 09:45 UTC până la 9 decembrie 2026 09:45 UTC | Trecută; aplicată la 9 decembrie 2026 la înălțimea 4.653.500 |
| 22 | Upgrade coordonat la v3.3.0 la înălțimea 4.881.500. Conținutul este enumerat la [v3.3.0](#v330) | 20 decembrie 2026 21:47 UTC până la 21 decembrie 2026 21:47 UTC | Trecută; aplicată la 22 decembrie 2026 la înălțimea 4.881.500 |

Vezi [Tokenomics](/architecture/tokenomics#stranded-and-reserve) pentru ce înseamnă eliberările și [Guvernanță](/user-guide/governance) pentru cum se votează.

---

## Semnături de bloc post-cuantice pe mainnet (24 decembrie 2026) {#pq-consensus-mainnet}

Nu există o versiune nouă: este consensul post-cuantic din [v3.3.0](#v330) care intră în vigoare pe mainnet `qorechain-vladi`.

* **Activare.** Înălțimea de activare 4,924,700. De acolo, fiecare validator semnează cu ML-DSA-65 alături de Ed25519. Semnăturile pentru blocul H sunt purtate în blocul H+1, în `pq_last_commit`, așa că [blocul 4,924,701](https://rpc.qore.host/block?height=4924701) (19:38:13 UTC) este primul bloc care le poartă.
* **Obligatoriu de la activare.** De la blocul 4,924,700, fiecare vot de validator trebuie să poarte o semnătură Ed25519 validă și o semnătură ML-DSA-65 validă, iar voturile doar clasice sunt refuzate. Un bloc are nevoie de semnături post-cuantice de la mai mult de două treimi din puterea de vot.
* **Observat.** În primele 216 blocuri, toți cei 8 validatori au semnat fiecare bloc cu ambele chei. Cheile înregistrate și orice validator lipsă sunt listate la [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status).
* **Domeniu.** Aceasta privește semnăturile de bloc ale validatorilor. Commit-ul clasic pe care îl văd clienții ușori și IBC este neschimbat, iar aceasta nu face post-cuantice conexiunile IBC, punțile, relayerii sau conexiunile partenerilor.
* **State sync.** Un nod nou de mainnet care folosește state sync trebuie să seteze `trust_pq_hash`. Vezi [Rularea unui nod](/developer-guide/running-a-node#fast-bootstrap).

---

## v3.3.0: Semnături post-cuantice ale validatorilor (mainnet și testnet) {#v330}

v3.3.0 rulează pe testnet-ul `qorechain-diana` din 8 decembrie 2026 și pe mainnet-ul `qorechain-vladi` din 22 decembrie 2026.

Testnet: aplicată prin propunerea de guvernanță expedited 73 a testnet-ului la înălțimea 11.529.500, pe 8 decembrie 2026 (ora blocului în jurul 22:33 UTC). Manifestul testnet-ului (`https://download.qore.host/testnet/latest.json`, citit la 11 decembrie 2026) setează `version` și `minCompatible` la 3.3.0 și `upgradeHeight` la 11529500, cu pachetul `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109.289.458 de octeți, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`).

* **Semnăturile validatorilor.** De la blocul 11,572,700 (9 decembrie 2026, 15:56 UTC), fiecare validator trebuie să semneze cu ML-DSA-65 alături de Ed25519. Mainnet a urmat la 24 decembrie 2026, vezi [semnăturile de bloc post-cuantice pe mainnet](#pq-consensus-mainnet).
* **Apeluri cross-VM.** Un contract QoreChain Native poate apela în SVM, un contract atins prin `0x0901` poate apela înapoi în EVM, QOR poate fi atașat la un apel prin punte către un contract QoreChain Native, iar programele SVM enumerate de guvernanță pot apela celelalte lane-uri (niciunul enumerat la 11 decembrie 2026). Vezi [Cine poate apela ce](/developer-guide/cross-vm-interoperability#who-can-call-what).
* **State sync.** Un nod nou care folosește state sync trebuie să seteze și `trust_pq_hash`. Vezi [Conectarea la testnet](/getting-started/connecting-to-testnet#trust-pq-hash).
* **Înregistrarea cheilor.** O primă înregistrare a unei chei post-cuantice fără dovadă de posesie este refuzată (`pqc` code 231, fără comision). Folosește `tx pqc register-key-v2` cu `--pqc-key`.
* **Limite și comisioane.** Plafonul de gas EVM per tranzacție este 16.777.216 (mainnet: 30.000.000), iar taxa de bază SVM este 0,05 QOR per semnătură (mainnet: 0,045 QOR).

---

## v3.2.10: Apeluri cross-VM din EVM către SVM (mainnet și testnet) {#v3210}

:::note Live pe mainnet și testnet
v3.2.10 a ajuns pe testnet-ul `qorechain-diana` la 24 noiembrie 2026 și pe mainnet-ul `qorechain-vladi` la 9 decembrie 2026. Pe mainnet, lane-ul SVM și apelurile cross-VM rămân oprite, deci calea EVM către SVM nu poate fi folosită acolo.
:::

Mainnet: aplicată prin propunerea de guvernanță expedited 21 la înălțimea 4.653.500, pe 9 decembrie 2026 (ora blocului în jurul 17:43 UTC). O propunere anterioară pentru aceeași versiune, la înălțimea 4.652.000 (propunerea 20), a fost respinsă. Manifestul mainnet-ului (`https://download.qore.host/mainnet/latest.json`, citit la 11 decembrie 2026) setează `version` 3.2.10, `minCompatible` 3.2.9 și `upgradeHeight` 4653500, cu pachetul `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111.889.348 de octeți, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`). Operatorii de noduri înlocuiesc `qorechaind` și întregul folder `lib/`; starea este păstrată. `qorechaind check-libs` verifică un nod pregătit.

Testnet: aplicată prin propunerea de guvernanță expedited 43 a testnet-ului la înălțimea 10.654.800, pe 24 noiembrie 2026 (ora blocului în jurul 07:32 UTC). Manifestul testnet-ului, citit la 29 noiembrie 2026, seta `version` și `minCompatible` la 3.2.10 și `upgradeHeight` la 10654800, cu pachetul `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111.890.694 de octeți, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`).

* **Întărire.** Upgrade-ul activează întărirea protocolului pentru înregistrarea și verificarea cheilor post-cuantice, retragerile și datele rollup, limitele conturilor abstracte, gas abstraction, prețul minim al gazului EVM și calea cross-VM spre lane-ul SVM, corectează modul în care propunerile de rate-limit IBC sunt afișate prin REST și adaugă un timeout local, la nivel de nod, pentru verificarea tranzacțiilor. Gazul pentru tipurile de tranzacții existente este neschimbat.
* **EVM către SVM.** Un contract sau un cont EVM poate apela un program SVM din lista de permisiuni a guvernanței prin puntea `0x0901`, în aceeași tranzacție. Un cont fără cod are nevoie atât de o fereastră EVM, cât și de o fereastră SVM cu un buget de punte. Vezi [EVM către SVM](/developer-guide/cross-vm-interoperability#evm-to-svm).
* **Cine poate apela ce.** Direcțiile care există între cele trei mașini virtuale sunt enumerate în [Interoperabilitate cross-VM](/developer-guide/cross-vm-interoperability#who-can-call-what). În v3.2.10, un contract QoreChain Native nu poate apela în SVM, iar programele SVM nu fac apeluri către celelalte două lane-uri.

---

## v3.2.9: Tranzacții Solana pe lanț, fereastra de autorizare SVM, liste în interogarea ferestrei, reguli cross-VM pentru SVM (mainnet și testnet) {#v329}

:::note Live pe mainnet și testnet
v3.2.9 a rulat mai întâi pe testnet-ul `qorechain-diana` din 20 noiembrie 2026 și rulează pe mainnet-ul `qorechain-vladi` din 26 noiembrie 2026. Pe mainnet, lane-ul compatibil Solana rămâne oprit, apelurile cross-VM rămân suspendate, iar încărcarea contractelor rămâne doar prin guvernanță, deci elementele de mai jos care au nevoie de ele nu pot fi folosite acolo. Listele din interogarea ferestrei funcționează pe ambele rețele.
:::

**Focus lansare:** Lane-ul compatibil Solana de pe testnet acceptă tranzacțiile semnate de un wallet Solana, un cont poate autoriza o cheie Solana pentru o utilizare limitată, interogarea ferestrei EVM întoarce întregul domeniu, iar apelurile cross-VM către SVM urmează aceleași reguli ca apelurile către EVM.

Testnet: aplicată prin propunerea 39 de guvernanță la înălțimea 10.424.000, pe 20 noiembrie 2026 (ora blocului în jurul 08:58 UTC; verificat pe REST-ul testnet-ului live la 22 noiembrie 2026, când propunerea apărea ca trecută, cu tot stake-ul bonded care a votat în favoare). Mainnet: aplicată prin propunerea de guvernanță 18 la înălțimea 4.420.000, pe 26 noiembrie 2026 (ora blocului în jurul 18:38 UTC). Manifestul mainnet-ului (`https://download.qore.host/mainnet/latest.json`, citit la 29 noiembrie 2026) setează `version` și `minCompatible` la 3.2.9 și `upgradeHeight` la 4420000, cu pachetul `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111.751.202 octeți, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`). Gazul pentru tipurile de tranzacții existente este neschimbat. Operatorii de noduri copiază întregul folder `lib/` al pachetului versiunii, ca la v3.2.8.

* **Tranzacții Solana pe lanț.** O tranzacție semnată de un wallet Solana este purtată pe lanț în `MsgSolanaTransaction`. Lanțul verifică fiecare semnătură Solana, blockhash-ul recent și plătitorul taxei, rulează instrucțiunile în ordine și într-un singur pas și refuză o semnătură pe care a mai văzut-o. Mesajul rulează doar ca mesaj de nivel superior al propriei tranzacții purtătoare: este refuzat sub authz și atunci când un contract îl trimite. JSON-RPC-ul compatibil Solana al unui nod acceptă o tranzacție semnată prin `sendTransaction` și semnează și trimite tranzacția purtătoare în locul tău când are o cheie de relayer setată. Pentru relay-ul din linia de comandă, vezi [SVM pe testnet](/developer-guide/svm-testnet-v329#relay).
* **Limita taxei tranzacției purtătoare.** Taxa tranzacției care poartă o tranzacție Solana trebuie plătită în QOR și trebuie acoperită de ceea ce plătesc tranzacțiile Solana din interiorul ei. O tranzacție purtătoare a cărei taxă nu este acoperită este refuzată înainte să se rețină ceva.
* **Fereastra de autorizare SVM cu dovada cheii.** `MsgOpenSVMWindow` și `MsgCloseSVMWindow` permit unui cont care are o cheie post-cuantică să autorizeze o cheie Solana pentru un număr limitat de blocuri, tranzacții și QOR, opțional restrânsă la programe enumerate. Deschiderea unei ferestre cere o dovadă că deții cheia Solana (câmpul 7, `svm_key_proof`). Două câmpuri opționale stabilesc un buget separat pentru execuțiile trimise în numele tău sub un grant authz (`on_behalf_max_txs`, `on_behalf_max_value`); dacă le omiți, astfel de execuții sunt refuzate. Sumele de tokeni nu sunt numărate în limita de valoare a ferestrei, iar o fereastră fără listă de programe refuză acordările durabile de tokeni, precum aprobarea unui delegat.
* **Liste de domeniu în interogarea ferestrei EVM.** Pe ambele rețele, interogarea ferestrei (`GET /qorechain/pqc/v1/evm_window/{address}` și interogarea gRPC și din linia de comandă corespunzătoare) întoarce acum cele trei liste cu care a fost deschisă o fereastră: `validators` (câmpul 14), `staking_validators` (câmpul 15) și `ibc_receivers` (câmpul 16). Înainte de v3.2.9, citirea întorcea doar `allowed_targets`. Vezi [Referința ferestrei EVM](/developer-guide/evm-window-reference#window-query-lists).
* **Toate metodele JSON-RPC `qor_` sunt servite.** Celelalte 25 de metode ale spațiului de nume `qor_` (fiecare metodă enumerată pe [pagina spațiului de nume qor_](/api-reference/json-rpc-qor_-namespace), cu excepția `qor_getKEMKey`, care era deja servită) răspund pe endpoint-ul EVM public al testnet-ului. Pe 22 noiembrie 2026, niciunul dintre cele 26 de nume nu a întors method-not-found acolo. Pe 29 noiembrie 2026, endpoint-ul EVM public de mainnet a întors method-not-found pentru toate cele 26.
* **Reguli cross-VM pentru SVM.** Trimite mesajele SVM ca mesaje de nivel superior ale tranzacției. Un `MsgExecuteProgram` învelit într-o execuție authz, cu contul însuși ca grantee, se consideră trimis în numele contului și cere atunci o fereastră cu buget în numele altcuiva. Un `MsgCrossVMCall` către SVM trimis în numele tău de un alt cont este refuzat; acordă în schimb `MsgExecuteProgram`. Un apel eșuat către SVM raportează `svm execution failed` cu codul și o scurtă descriere, iar datele returnate sunt ale programului apelat.
* **Adrese în mesajele noi.** Fiecare tip de mesaj nou în v3.2.9 refuză o adresă bech32 care nu este în forma ei canonică cu litere mici.
* **Limite de relay.** O tranzacție Solana trimisă printr-un gateway se numără pentru plătitorul ei de taxă: 600 la 30 de blocuri (aproximativ un minut) la valoarea implicită. Un deploy mare de program de la o singură cheie o poate depăși; scrie mai întâi bufferul programului, așteaptă un minut și fă deploy din buffer.

---

## v3.2.8: Taxe pentru contracte, plafoane de gaz, opțiuni pentru fereastra EVM, escrow cross-VM asincron, dovezi RDK (mainnet și testnet) {#v328}

:::note Live pe mainnet și pe testnet
v3.2.8 rulează pe testnet-ul `qorechain-diana` din 12 noiembrie 2026 și pe mainnet-ul `qorechain-vladi` din 18 noiembrie 2026. Elementele care depind de un mesaj pe care întrerupătorul de circuit al mainnet-ului îl suspendă în continuare (încărcarea și instanțierea contractelor, apelurile cross-VM și celelalte mesaje suspendate enumerate în [Parametrii lanțului](/appendix/chain-parameters#circuit-breaker)) rămân deocamdată suspendate pe mainnet, iar lane-ul compatibil Solana rămâne oprit acolo.
:::

**Focus lansare:** Taxe pentru contractele inteligente care urmează munca reală, plafoane de gaz pe tranzacție, liste opționale pentru fereastra de autorizare EVM, un apel cross-VM asincron cu escrow și limite, un Rollup Development Kit mai complet, conturi abstracte mai stricte și lane-ul compatibil Solana închis pe testnet.

Testnet: aplicată prin propunerea 36 de guvernanță la înălțimea 9.929.500, pe 12 noiembrie 2026 (nodurile s-au oprit în jurul orei 03:35 UTC și toate rulau v3.2.8 până la 03:37 UTC); mainnet: aplicată prin propunerea 17 de guvernanță la înălțimea 4.273.000, pe 18 noiembrie 2026 (ora blocului în jurul 15:01 UTC). Manifestul mainnet-ului (`https://download.qore.host/mainnet/latest.json`, citit pe 19 noiembrie 2026) setează `version` la 3.2.8, `minCompatible` la 3.2.7 și `upgradeHeight` la 4273000, cu pachetul `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107.091.599 de octeți, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Pe 19 noiembrie 2026, mainnet-ul raporta 30.000.000 de gaz pe tranzacție EVM și 16.384 de octeți de intrare pentru precompilări.

* **Taxele contractelor inteligente urmează munca reală.** Execuția CosmWasm, încărcările, încărcarea codului și memoria sunt tarifate. Există un buget de contract pe bloc și o tarifare la congestie care crește doar când blocurile sunt pline. Estimați mereu gazul prin simulare. Vezi [CosmWasm în SDK](/sdk/guides/cosmwasm#gas).
* **Plafoane de gaz.** 50.000.000 pe tranzacție Cosmos și 30.000.000 pe tranzacție EVM (`GET /qorechain/pqc/v1/evm_limits`).
* **Ferestre de autorizare EVM.** O fereastră poate purta liste opționale de validatori, validatori de staking și destinatari IBC. Contractele Cosmos încorporate accesibile printr-o fereastră sunt limitate la o scurtă listă sigură. Semnăturile pe care un contract le verifică pe lanț (permit-uri, EIP-712) cer ca respectivul contract să fie în fereastră. Rotirea sau reînregistrarea unei chei închide fereastra. Vezi [Opțiuni pentru fereastra EVM](/developer-guide/evm-development#evm-window-v328).
* **Apeluri cross-VM asincrone.** Un apel asincron reține un escrow rambursabil, primește `async_gas_limit` și `async_max_factor` și este plafonat la 100 de apeluri în așteptare per expeditor; interogarea apelurilor în așteptare este paginată. Vezi [Apeluri asincrone](/developer-guide/cross-vm-interoperability#async-calls).
* **RDK.** Postarea datelor, secvențiere bazată (based), rollup-uri optimistic `qledger-v1` cu dovezi de fraudă (o dovadă de fraudă arde jumătate din garanția penalizată prin slashing și plătește jumătate contestatarului) și rollup-uri private cu plicuri ML-KEM-1024. Decontarea STARK este oprită până la următoarea versiune. Intrările SNARK sunt reduse modulo câmpul BLS12-381 acolo unde lanțul le fixează.
* **Conturi abstracte.** Legarea unei chei cere o dovadă de posesie, iar cheile care pot muta valoare au nevoie de o regulă de cheltuială. O execuție eșuată este raportată ca eșuată.
* **Lane-ul compatibil Solana este închis pe testnet** până când un vot de guvernanță îl redeschide (propunerea 37 de guvernanță a testnet-ului l-a redeschis pe 12 noiembrie 2026). Pe mainnet lane-ul rămâne oprit, iar endpoint-urile sale publice sunt doar pentru citire.
* **Operatori de noduri.** Copiați întregul folder `lib/` din pachetul versiunii (adaugă o bibliotecă de runtime pentru contracte lângă cele existente) și păstrați cache-ul de memorie al contractelor la 256 MiB sau mai mult. Rută nouă: `GET /qorechain/svm/v1/params`.
* **Clienți.** Gazul prin simulare pentru contracte este tratat în [CosmWasm în SDK](/sdk/guides/cosmwasm#gas), opțiunile ferestrei în [Opțiuni pentru fereastra EVM](/developer-guide/evm-development#evm-window-v328), iar apelurile asincrone în [Apeluri asincrone](/developer-guide/cross-vm-interoperability#async-calls).

---

## v3.2.7: Multisig post-cuantic, semnare textuală, rute APR de staking, punte cross-VM activă (mainnet și testnet) {#v327}

:::note Live pe mainnet din 12 noiembrie 2026
v3.2.7 rulează pe testnet din 6 noiembrie 2026 și pe mainnet din 12 noiembrie 2026. **Mainnet: aplicată prin propunerea 16 de guvernanță la înălțimea 4.164.600, pe 12 noiembrie 2026** (blocurile au reluat în jurul orei 15:01 UTC; toate cele 10 noduri rulează același build și toți cei 8 validatori semnau). Manifestul mainnet (`https://download.qore.host/mainnet/latest.json`) setează `version` și `minCompatible` la 3.2.7 și `upgradeHeight` la 4164600, cu pachetul `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 de octeți, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Unsprezece comutatoare de protocol s-au activat la acea înălțime (`evm-window-used-event`, `pqc-multisig`, `pqc-verify-gas-calibrated`, `rdk-zk-verification-key`, `svm-addr-canonical-identity`, `svm-addr-map-canonical`, `crossvm-panic-contained`, `crossvm-address-shapes`, `evm-precompile-call-limit-exact`, `evm-internal-gas-accounting` și `evm-selfdestruct-staking-guard`), iar mainnet-ul listează acum 101 funcționalități de protocol. Verificat pe `https://api.qore.host` pe 12 noiembrie 2026: `GET /qorechain/pqc/v1/multisig/{address}`, `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` și `GET /qorechain/svm/v1/cluster_info` au răspuns cu `200`, iar `POST /qorechain/pqc/v1/textual_sign_doc` era rutată (un corp gol a returnat `400`). Rămân dezactivate pe mainnet: lane-ul SVM, apelul cross-VM și încărcarea și instanțierea CosmWasm. Notele pe element de mai jos, citite pe testnet pe 7 noiembrie 2026, păstrează acea dată.
:::

**Focus lansare:** Pe testnet, propunerea 33 de guvernanță a aplicat v3.2.7 (build 3) la înălțimea **9.594.600**, pe 6 noiembrie 2026 (în jurul orei 15:00 UTC). Manifestul testnet-ului (`https://download.qore.host/testnet/latest.json`) setează `version` și `minCompatible` la 3.2.7 și `upgradeHeight` la 9594600, cu pachetul `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99.472.930 de octeți, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Un nod aflat încă pe v3.2.6 se oprește la acea înălțime: înlocuiește `qorechaind` și bibliotecile partajate și pornește-l din nou; starea este păstrată și nu este nevoie de resincronizare. Formatul de semnare (sign-bytes v2), adresele, zecimalele și taxele rămân neschimbate.

* **Multisig hibrid post-cuantic k-din-n.** Un mesaj nou, `/qorechain.pqc.v1.MsgRegisterPQCMultisig`, înregistrează un multisig al cărui set post-cuantic urmează membrii și cheile multisig-ului clasic curent al contului. `GET /qorechain/pqc/v1/multisig/{address}` îl citește (`{"found":false,"multisig":null}` pentru un cont fără multisig; verificat la 7 noiembrie 2026). Pe testnet nu este încă înregistrat niciun multisig, deci mesajul nu a fost văzut pe lanț.
* **Semnare textuală pentru wallet-urile hardware.** SIGN_MODE_TEXTUAL funcționează cu extensia post-cuantică. `qorechaind tx pqc cosign` o suportă, iar wallet-urile web pot construi documentul de semnat cu `POST /qorechain/pqc/v1/textual_sign_doc` (verificat la 7 noiembrie 2026: a returnat documentul și ecranele sale pentru un transfer de test). Vezi [Endpoint-uri REST / gRPC](/api-reference/rest-grpc-endpoints#pqc-multisig-textual).
* **Gaz de verificare post-cuantică calibrat.** Gazul perceput pentru verificarea unei semnături post-cuantice este acum stabilit pe baza unor măsurători, nu a unei estimări.
* **Rute APR de staking.** `GET /qorechain/stakingtier/v1/apr`, `/apr/{delegator}` și `/pool` raportează rata de bază și bonusurile pe niveluri (citite la 7 noiembrie 2026). Ratele sunt citiri ale ultimei decontări: **nu sunt garantate** și nu sunt o promisiune de randament de niciun fel.
* **RDK: chei de verificare pentru rollup-urile ZK.** Un rollup ZK își poate înregistra cheia de verificare (`MsgSetVerificationKey`, ulterior `MsgUpdateVerificationKey`), iar un lot ZK pentru un rollup fără cheie este refuzat înainte de plata taxei. Decontarea ZK rămâne doar pe testnet și nu este pe mainnet. Pe testnet nu este înregistrat niciun rollup ZK și nicio rută REST nu citește o cheie, deci acest lucru nu a fost exersat cap-coadă aici.
* **Eveniment pentru fereastra EVM.** O tranzacție EVM care consumă fereastra de autorizare emite `pqc_evm_window_used` (atribute `address`, `evm_address`, `window_open_height`, `used_txs`, `used_value`, `tx_value` și `source`). Unsprezece astfel de tranzacții au fost indexate pe testnet la 7 noiembrie 2026.
* **Identitatea clusterului SVM.** `GET /qorechain/svm/v1/cluster_info` și JSON-RPC SVM (`getGenesisHash`, câmpuri suplimentare în `getVersion`) raportează genesis hash-ul clusterului și ID-ul de lanț Wallet Standard. SVM rămâne dezactivat (`execution_enabled` este `false`, iar `MsgExecuteProgram` este în continuare oprit de întrerupătorul de circuit).
* **Puntea cross-VM activă pe testnet.** Precompile-ul punții EVM către QoreChain Native de la `0x0000000000000000000000000000000000000901` se află în lista precompile-urilor active ale testnet-ului (propunerea 32 de guvernanță a testnet-ului, 3 noiembrie 2026), cu o listă de permisiuni de trei contracte `cosmwasm:` revizuite, și a fost testat după upgrade cu `eth_call` (7 noiembrie 2026). ABI-ul său este `executeCrossVMCall(uint8,string,bytes)` (selector `0x3c11078c`). Un apel cu tipul de VM 1 și o țintă din afara listei de permisiuni este refuzat cu `is not allowlisted`; o țintă din lista de permisiuni este atinsă (apelul eșuează apoi în interiorul contractului când payload-ul nu este unul pe care acesta îl înțelege); tipurile de VM diferite de 1 sunt refuzate (`only 1 (CosmWasm) is reachable`). Pe mainnet, `0x0901` și apelurile cross-VM rămân oprite (întrerupător de circuit) după upgrade-ul la v3.2.7, până la o decizie separată de guvernanță.
* **Părți locale nodului.** Semnarea textuală și interogarea documentului de semnare textual, interogările APR de staking, ruta SVM `cluster_info`, corecțiile liniei de comandă erc20 și chitanțele lizibile pentru tranzacțiile EVM anulate sunt în binarul v3.2.7 și nu au comutator de protocol, deci sunt disponibile pe mainnet din 12 noiembrie 2026.
* **JSON-RPC.** `eth_getBlockByNumber`, `eth_getBlockReceipts` și `eth_feeHistory` sunt mai fiabile, inclusiv pentru blocurile care conțin o tranzacție EVM eșuată.
* **Niciun precompile de la `0x08xx` nu era activ** pe nicio rețea la acea versiune; lista activă a testnet-ului era `0x0901`, `0x0A01`, `0x0A02` și `0x0C01`, iar cea a mainnet-ului era goală.
* **Clienți.** Acest manual nu documentează constructori pentru mesajele noi din v3.2.7 (înregistrarea multisig-ului, semnarea textuală, cheile de verificare) în clienții publici SDK sau RDK; nu presupune că există.

---

<a id="testnet-v326"></a>

## v3.2.6: Rute de interogare, limite de rată și redirecționare IBC, valori PRISM live (mainnet) {#v326}

**Focus lansare:** Versiunea de mainnet din 4 până la 12 noiembrie 2026 (v3.2.7 a înlocuit-o; testnetul rulează [v3.2.8](#v328) din 12 noiembrie 2026). Propunerea 15 de guvernanță a aplicat-o pe mainnet la înălțimea **4.020.000**, pe 4 noiembrie 2026 (în jurul orei 14:45 UTC): nodurile au rămas pe v3.2.5 până la acel bloc, s-au oprit acolo și au repornit pe v3.2.6. Testnetul `qorechain-diana` a primit-o primul, prin propunerea 28 de guvernanță a testnet-ului la înălțimea 8.970.638 (27 octombrie 2026, 16:58 UTC). La acel moment, manifestul mainnet seta `version` și `minCompatible` la 3.2.6, cu `upgradeHeight` 4020000, deci un nod care se alătura atunci mainnet-ului avea nevoie de v3.2.6 (nodurile noi urmează acum manifestul v3.2.7). Formatul de semnare (sign-bytes v2), adresele, zecimalele, memo-urile și taxele rămân neschimbate.

* **Rute noi de citire, acum servite pe mainnet.** Verificate pe mainnet la 4 noiembrie 2026: `GET /qorechain/pqc/v1/params`, setul complet de interogări PRISM (`x/rlconsensus`) de sub `/qorechain/rlconsensus/v1/` (`agent`, `params`, `observation`, `reward`, `policy`, `applied_params`, `last_action`), rutele reputation de sub `/qorechain/reputation/v1/` (`params`, `validators` și `validator/{address}`) și rutele clientului IBC v2 `/ibc/core/client/v2/config/{client_id}` și `/ibc/core/client/v2/counterparty_info/{client_id}`. Toate au răspuns cu HTTP 200 pe `https://api.qore.host`, cu excepția `counterparty_info`, care răspunde 404 pentru un client fără contraparte (mainnet-ul nu are încă niciun client IBC). Înainte de v3.2.6, mainnet-ul răspundea 501 pe aceste rute. Rutele AMM de sub `/qorechain/amm/v1/` răspund pe ambele rețele. Vezi [Referința REST / gRPC](/api-reference/rest-grpc-endpoints).
* **PRISM pe mainnet rămâne în modul de observație.** Rutele noi expun agentul de pe mainnet așa cum era: mod conservator, nicio pondere de politică încărcată, niciun pas făcut (`current_epoch` și `total_steps` indicau `0` la 4 noiembrie 2026), iar cele patru mesaje de control PRISM rămân dezactivate de întrerupătorul de circuit. Pe testnet agentul rulează în mod shadow (setat prin propunerea 29 de guvernanță a testnet-ului): observă la fiecare 10 blocuri și înregistrează o acțiune propusă fără să schimbe nicio valoare. Vezi [PRISM](/architecture/prism-consensus-engine).
* **Valori PRISM live în EVM.** Precompilarea `rlConsensusParams` (adresa `0x0000000000000000000000000000000000000c01`) returnează acum valorile aplicate ale modulului, în loc de numere fixe. Nicio precompilare EVM nu este activă pe mainnet (lista celor active este încă goală), așa că efectul apare acolo doar când guvernanța o activează; pe testnet este activă.
* **Dezdelegarea stake-ului blocat este refuzată mai devreme.** Un nod refuză o dezdelegare sau o redelegare a stake-ului blocat pe nivel înainte ca aceasta să ajungă în mempool, deci nu costă nicio taxă; o simulare de tranzacție refuzată păstrează codul de eroare al modulului în corpul răspunsului, iar metadatele gRPC binare nu mai sunt trimise ca trailere REST.
* **RDK.** Interogările de batch primesc un câmp `withdrawals_bound`.
* **Limită de rată IBC.** Un limitator de rată per canal pentru transferurile IBC: cotele sunt un procent întreg din ofertă pe fereastră de ore. **Guvernanța stabilește limitele; nimic nu este automat și nu este setată nicio limită astăzi** (un set gol înseamnă nelimitat). Un pachet redirecționat este taxat pe ambele canale, iar o rambursare returnează cota. Mainnet-ul nu are încă niciun canal IBC.
* **Redirecționarea pachetelor IBC.** Un transfer IBC v1 primit poate purta un memo `forward` (receptor, port, canal) care îl trimite mai departe pe alt canal, cu rambursări către expeditor dacă un hop eșuează. Nu există reîncercări, iar timeout-ul implicit al unui hop este de 10 minute; un token care se convertește într-un ERC-20 la sosire nu poate fi redirecționat.
* **Clienți ușori 08-wasm.** Mesajele clienților ușori 08-wasm (stocarea, migrarea și eliminarea unui binar de client) sunt adăugate, doar pentru autoritate. Tipurile de client permise conțin în continuare doar clientul standard (`07-tendermint` pe mainnet), deci nu se poate crea niciun client ușor wasm până când guvernanța adaugă `08-wasm`.
* **Tokenuri de test Fest (doar testnet).** Trei contracte ERC-20 implementate pentru fest-ul builderilor au fost înregistrate prin guvernanța testnet-ului (propunerea 26) ca denominații bank: fUSD (6 zecimale), fETH (18) și fBTC (8). Sunt tokenuri de test doar pentru testnet, fără valoare, și nu există pe mainnet. Vezi [Faucet](/dashboard/faucet#fest-tokens).

---

## v3.2.5: Registrul nativ de chei, cross-VM și contracte guvernate, contestări RDK deschise (mainnet) {#v325}

**Focus lansare:** Versiunea de mainnet din 29 octombrie până la 4 noiembrie 2026 (v3.2.6 a înlocuit-o). Propunerea 14 de guvernanță a aplicat-o pe mainnet la înălțimea **3.906.833**, pe 29 octombrie 2026 (în jurul orei 16:04 UTC): nodurile au rămas pe v3.2.4 până la acel bloc, s-au oprit acolo și au repornit pe v3.2.5, iar semnarea tranzacțiilor rămâne neschimbată. Testnetul `qorechain-diana` a primit-o primul, prin propunerea 15 de guvernanță a testnet-ului la înălțimea 8.890.800 (26 octombrie 2026); testnetul a trecut la v3.2.6 pe 27 octombrie. Cât timp v3.2.5 a fost versiunea curentă, manifestul mainnet a setat `minCompatible` la 3.2.5; acum este 3.2.6 (vezi [v3.2.6](#v326)). Upgrade-ul activează funcționalitățile sale de protocol la înălțimea upgrade-ului (83 sunt activate pe mainnet, enumerate la `GET /qorechain/pqc/v1/protocol_features`). **Acest upgrade nu activează nicio precompilare EVM**: fiecare are nevoie de propriul vot de guvernanță, iar lista precompilărilor statice active pe mainnet este încă goală.

* **Registrul nativ de chei ML-KEM.** Un cont poate înregistra pe lanț o cheie de criptare post-cuantică (ML-KEM), astfel încât alții să o poată căuta după adresă.
* **Conturi abstracte sub guvernanță.** Guvernanța controlează configurația conturilor abstracte, iar regulile de cheltuire sunt verificate mai strict: o regulă care nu limitează nimic este refuzată, iar o intrare de limită goală sau cu toate valorile zero nu mai elimină limitele reale. Conturile inteligente sunt încă dezactivate pe mainnet (`enabled` este `false`).
* **Apeluri cross-VM sub guvernanță.** Lista de permisiuni a contractelor pe care puntea cross-VM le poate apela este gestionată prin guvernanță și servită la `GET /qorechain/crossvm/v1/params` (înainte de v3.2.5, mainnet-ul răspundea 501). Apelul cross-VM are un format canonic de răspuns (`abi.encode(bytes)`, cu `Error(string)` la refuz), rulează atomic cu execuție mărginită, iar intrările terminate sunt eliminate. Lista de permisiuni este goală, precompilarea cross-VM `0x...0901` nu este activă, iar `MsgCrossVMCall` este în continuare dezactivat de întrerupătorul de circuit, deci deocamdată nimic nu poate apela între VM-uri pe mainnet.
* **Implementarea CosmWasm guvernată.** Încărcarea contractelor rămâne doar prin guvernanță; instanțierea codului aprobat este calea intenționată. Pe mainnet, instanțierea este încă dezactivată de întrerupătorul de circuit, iar permisiunea implicită de instanțiere este încă `Nobody`.
* **Decontarea RDK.** Batch-urile rollup-urilor se decontează în ordine, orice cont poate rezolva o contestare (lanțul verifică el însuși dovada de fraudă), retragerile sunt legate în dovezile de fraudă, iar parametrii RDK sunt guvernabili și serviți la `GET /qorechain/rdk/v1/params`. Consultați [comportamentul lanțului v3.2.5 pentru rollup-uri](/rollups/overview#v325). Niciun rollup nu a fost creat încă pe mainnet.
* **Propunerile accelerate își păstrează voturile.** O propunere accelerată care eșuează la numărătoarea scurtă și se convertește într-o propunere obișnuită păstrează voturile deja exprimate.
* **Reguli pentru precompilările EVM.** Apelurile către precompilări sunt delimitate de fereastra de autorizare EVM, iar întrerupătorul de circuit li se aplică.
* **Verificarea post-cuantică se taxează o dată per semnatar**, iar **gazul de simulare este exact**: gazul raportat de o simulare de tranzacție corespunde acum cu cel folosit de tranzacție.
* **Suport pentru clienți.** SDK 0.12.0 (30 octombrie 2026, în toate cele cinci limbaje) este versiunea de client pentru această versiune: gaz exact pentru tranzacțiile hibride, constructori pentru registrul de chei ML-KEM și citirea lui, citiri ale conturilor abstracte, iar endpoint-urile publice ca valori implicite ale preset-urilor. Vezi [Ce aduce 0.12.0](/sdk/install#whats-new-0120).
* **Consolidare** în urma a două audituri de securitate, acoperind lane-ul compatibil Solana (SVM), cross-VM, rollup-urile și prețul comisioanelor: comisioanele plătite în alte tokenuri sunt calculate din tipul potrivit de pool, arderea la o tranzacție eșuată folosește comisionul convertit, iar implementările SVM, execuția și calculul sunt mărginite.

## v3.2.4 — Fereastra de înregistrare a light node-urilor și staking opțional cu blocare în timp

**Focus lansare:** Versiunea de mainnet din 23 octombrie până pe 29 octombrie 2026. A rulat mai întâi pe testnetul `qorechain-diana`: propunerea 13 de guvernanță a testnet-ului a aplicat-o la înălțimea **8.337.253** (19 octombrie 2026). Pe mainnet, propunerea 13 de guvernanță a aplicat-o la înălțimea **3.742.566**, pe 23 octombrie 2026: nodurile au rămas pe v3.2.3 până la acel bloc, s-au oprit acolo și au repornit pe v3.2.4, iar semnarea tranzacțiilor rămâne neschimbată. Fiecare funcționalitate de mai jos este live pe mainnet și pe testnet.

* **Fereastra de înregistrare a light node-urilor.** Limita de recompensă a unui light node începe la cea mai târzie dintre decontarea anterioară și propria înregistrare a nodului, astfel încât o înregistrare nouă nu încasează o sumă acumulată înainte de alăturarea sa.
* **Staking opțional cu blocare în timp (`x/stakingtier`, un modul nou).** Un delegator poate bloca o parte dintr-o delegare pentru 3, 6 sau 12 luni; partea blocată nu poate fi dezdelegată sau redelegată, iar deblocarea anticipată este permisă cu o penalitate care este arsă. Blocarea minimă este de 10 QOR. Vezi [Staking și delegare](/user-guide/staking-and-delegation#time-locked-staking).
* **Mod nou de emisiune.** `x/inflation` primește un al treilea mod de emisiune, `target_apy`, cu un parametru `target_apy_bps` (`0` pe ambele rețele; modul în vigoare pe mainnet este în continuare `fixed`). Modificarea modului de emisiune al unei rețele este o decizie separată de guvernanță; modul în vigoare este afișat la `/qorechain/inflation/v1/params`.
* **Flag-ul `possession_proven`** pe înregistrările de cont post-cuantice; dovada deținerii pentru cheile de cont rămâne opțională.
* **Dovada deținerii pentru validatorii de bridge.** Înregistrarea unui validator de bridge necesită o dovadă a deținerii și o cheie pe care nu o folosește niciun alt validator de bridge.
* **Fereastra de contestare RDK în timp de bloc.** Fereastra optimistă de contestare este numărată în timp de bloc, nu într-un număr de blocuri derivat din acesta.
* **Consolidare locală nodului** (limite pentru cererile JSON-RPC, buget pentru fragmentele state-sync, verificări prealabile la înregistrarea cheilor) și interogări noi (`protocol_features`, `auth_nonce` și câmpurile suplimentare ale pool-ului de recompense light node, precum `monthly_cap_active`).

## v3.2.3 — Al doilea lot de securitate din octombrie

**Focus lansare:** Al doilea lot de consolidare din octombrie, aplicat pe mainnet prin propunerea 11 de guvernanță la înălțimea **3.662.051** (20 octombrie 2026, 16:01 UTC); aplicat mai devreme pe testnet la înălțimea 8.003.746 (15 octombrie). Upgrade-ul activează 52 de funcționalități de protocol la acea înălțime; formatul de semnare, adresele, zecimalele, memo-urile și taxele rămân neschimbate.

* **Integritatea cheilor post-cuantice.** Cheile slabe, degenerate și deja folosite sunt refuzate la înregistrare; întreținerea cheilor hibride este strânsă; mesajele de management al cheilor post-cuantice nu mai pot rula prin authz; un cont nu își poate elimina ultimul algoritm de semnare. Înregistrarea (`MsgRegisterPQCKeyV2`, `tx pqc register-key-v2 ... --pqc-key <name>`) acceptă o **dovadă opțională a deținerii**, verificată atunci când este prezentă.
* **Ferestre EVM cu domeniu restrâns.** `MsgOpenEVMWindow` primește câmpurile opționale `native_only` (doar transferuri simple de QOR nativ) și `allowed_targets` (până la 16 destinatari) care restrâng o fereastră. Vezi [Fereastra de autorizare EVM](/getting-started/first-transaction#evm-window).
* **Registru escrow pentru rollup-uri** în RDK, o **coadă cross-VM atomică** cu precompile consolidate și **autorizare canonică a stake-ului**.
* **Creare de vesting doar pentru sine.** Crearea unui cont de vesting poate finanța doar propriul cont al creatorului (cele trei mesaje de vesting rămân, de asemenea, oprite prin circuit breaker).
* **Corecții de economie.** Anul de emisiune este derivat din lungimea epocii; munca AMM la sfârșit de bloc este limitată; înregistrările de burn sunt tăiate (pruned); cota blocată înregistrată a stakerilor a fost recalculată la înălțimea upgrade-ului, de la 0 la 3.807.496,79 QOR (vezi [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Limita lunară pentru light node.** Limita de recompensă per nod este acum exprimată lunar: 2.000 QOR per nod la 30 de zile, proporțional cu timpul de bloc și uptime-ul.
* **Autoritate de licențiere guvernabilă.** Un nou `MsgUpdateAuthority` permite guvernanței să înlocuiască autoritatea care acordă licențe.
* **Build-urile publice refuză rețelele publice.** Un binar construit din arborele sursă public se oprește dacă este îndreptat către o rețea live.
* **Rute de citire noi.** Parametrii `x/inflation` și înregistrarea epocii sunt servite prin REST pe mainnet (`/qorechain/inflation/v1/params`, `/epoch_info`).

## v3.2.2 — Actualizare de dependențe și primul lot de securitate din octombrie (mainnet)

**Focus lansare:** Un upgrade coordonat aplicat pe mainnet prin propunerea 7 de guvernanță la înălțimea **3.556.788** (16 octombrie 2026, 17:59 UTC); aplicat pe testnet la înălțimea 6.905.034 (2 octombrie). Formatul de semnare este neschimbat.

* **Dependențe.** Cosmos SDK v0.53.8, motor de consens v0.38.26 și ibc-go v10.7.
* **26 de funcționalități de protocol** se activează la înălțimea upgrade-ului, printre care: delegarea EIP-7702 necesită un consimțământ post-cuantic (`MsgAuthorizeEVMDelegation`, anulat prin `MsgClearEVMDelegation` sau `MsgCloseEVMWindow`); limitele multisig sunt aplicate în execuția blocului; admiterea validatorilor este verificată pe fiecare cale; verificări de integritate AMM; conturile de modul nu pot fi revendicate prin EVM; tranzacțiile pre-EIP-155 sunt refuzate; înregistrarea cheii post-cuantice validează cheia clasică; mesajul de ancorare RDK și multilayer trece la o a doua formă (v2); și este aplicat canalul de burn pentru tranzacțiile eșuate.

## v3.2.1 — Consolidarea nodurilor

**Focus lansare:** O lansare de securitate locală nodului pentru mainnet (14 octombrie 2026): **fără înălțime de upgrade, fără modificare de consens și fără vot de guvernanță**. Nodurile pe v3.2.0 continuă să urmeze chain-ul.

* Întărește limitele de resurse ale API-ului public, limitează EVM JSON-RPC și mempool-ul și propagă (gossip) tranzacțiile EVM promovate.
* Fixează EVM chain ID în configurația nodului și îl verifică încrucișat cu chain ID-ul Cosmos; operatorii trebuie să seteze `evm-chain-id = 9801` în `app.toml` (o valoare diferită este înregistrată ca eroare).
* Actualizează dependența motorului de consens; mențineți ceasul sistemului sincronizat prin NTP (o abatere de peste 60 de secunde oprește nodul).
* Recomandată pentru fiecare operator; `minCompatible` din manifestul mainnet era 3.2.0 la acel moment.

v3.2.1 a fost aplicată nod cu nod și nu are înălțime de upgrade; a fost înlocuită pe mainnet de v3.2.2 (16 octombrie), v3.2.3 (20 octombrie), v3.2.4 (23 octombrie), v3.2.5 (29 octombrie), v3.2.6 (4 noiembrie) și v3.2.7 (12 noiembrie).

## v3.2.0 — Fereastra de autorizare EVM și corecții de contabilitate

**Focus lansare:** Fă cerința post-cuantică valabilă pe fiecare lane și închide două goluri de contabilitate. Aplicată pe mainnet prin propunerea de guvernanță #6 la înălțimea **2.981.742** (25 septembrie 2026, 12:07 UTC); aplicată pe testnet la înălțimea 5.920.000.

* **Fereastra de autorizare EVM (breaking pentru portofelele EVM).** O tranzacție EVM este acum admisă doar de la un cont care are o cheie ML-DSA-87 înregistrată **și** o fereastră deschisă. Fereastra se deschide cu un mesaj de pe lane-ul Cosmos (`MsgOpenEVMWindow`, cu o semnătură hibridă ML-DSA-87 (FIPS 204)) și este delimitată de blocuri (≤ 17.280), tranzacții (≤ 1.000) și valoare totală (valoarea transferată plus taxa maximă a fiecărei tranzacții); `MsgCloseEVMWindow` o revocă. Semnarea Ethereum standard rămâne neschimbată în interiorul unei ferestre. Lane-ul EVM, care fusese oprit pe mainnet prin circuit breaker din 16 septembrie, a fost redeschis în același bloc în care a intrat în vigoare regula. Vezi [Fereastra de autorizare EVM](/getting-started/first-transaction#evm-window).
* **Semnătura hibridă v2.** Semnăturile post-cuantice se fac acum peste octeți de semnat etichetați pe domeniu și legați de chain; prima formă este refuzată începând de la înălțimea upgrade-ului. Clienții verifică planurile de upgrade aplicate ale nodului pentru a alege forma; CLI-ul (`--sign-bytes auto`), SDK 0.8.x și wallet-adapter 0.2.x fac acest lucru. Payload-urile de migrare a cheilor și de atestare a bridge-ului au trecut la aceeași schemă. Vezi [Securitate post-cuantică](/architecture/post-quantum-security#sign-bytes-v2).
* **Cota stakerilor plătită.** Cota de 10 % a stakerilor din distribuția taxelor era depusă într-un loc unde nu susținea nicio creanță; de la acest upgrade este plătită ca recompensă normală de staking. Suma deja acumulată (6.693.045,92 QOR pe mainnet) este înregistrată on-chain (`GET /qorechain/burn/v1/stranded_rewards`) și putea fi mutată doar printr-un vot de guvernanță (`MsgReleaseStrandedRewards`); guvernanța a eliberat-o în octombrie 2026 (vezi [cronologia guvernanței](#governance-timeline) și [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Rezerva de recompense pentru light node.** Cota de 3 % pentru light node care s-a acumulat cât timp niciun nod nu era eligibil (3.156.009,33 QOR pe mainnet) este înregistrată ca rezervă (`GET /qorechain/lightnode/v1/reward_pool`), exclusă din distribuție și mutabilă doar prin guvernanță (eliberată în octombrie 2026); ulterior, distribuția plătește doar ce s-a acumulat de la rularea anterioară, cu limită per nod. Înregistrarea light node-urilor era încă închisă la această lansare și s-a deschis între timp (vezi [Light Node](/light-node/overview#reward-program-status)).
* **Limita de tranzacții per expeditor** este acum aplicată (600 de tranzacții la 30 de blocuri per expeditor, astfel încât relayer-ii să poată funcționa).
* **Harta versiunilor modulelor din upgrade** listează acum fiecare modul (48), remediind un gol care ar fi afectat migrările ulterioare.
* De asemenea: modulul de cont și payload-urile de atestare ale bridge-ului consolidate, blocuri propuse validate, decontarea rollup-urilor restricționată la sequencer-ul rollup-ului, cu escrow per rollup și un burn de creare efectiv, stake-ul creatorului multilayer blocat la înregistrare și returnat la dezafectare, flag-ul `enabled` al contului inteligent aplicat pe fiecare cale, iar căile de admitere a validatorilor și de creare a vesting-ului închise față de imbricarea authz.

## v3.1.96 + v3.1.97 — Blocarea accesului QoreChain Native

**Focus lansare:** Închiderea încărcării și instanțierii permisionless de cod de contract, în urma unui avertisment de securitate la nivel de industrie pentru CosmWasm, runtime-ul pe care este construit QoreChain Native.

* **Încărcarea și instanțierea contractelor necesită acum permisiune explicită.** `code_upload_access` și `instantiate_default_permission` sunt setate la `Nobody` atât pe mainnet, cât și pe testnet — verificat live, indiferent de care dintre aceste două taguri rulează un anumit nod, deoarece este un parametru on-chain, nu ceva aplicat doar de binarele mai noi. Vezi [Dezvoltare QoreChain Native](/developer-guide/cosmwasm-development) pentru ce înseamnă acest lucru dacă dezvoltați un contract. Contractele deja instanțiate rămân neafectate — `execute` și `query` funcționează ca înainte. Ambele rețele au, de asemenea, cele trei mesaje QoreChain Native de încărcare și instanțiere oprite prin circuit breaker.
* **Build-uri de lansare cu poziție independentă (PIE)**, conform aceluiași ghid de întărire (hardening) din avertisment, astfel încât adresa de memorie pe care ar trebui să o ghicească un exploit este randomizată per proces. Binarele legate dinamic au avut nevoie doar de un flag de build; verificat că nu rupe starea (state-breaking).

## v3.1.95 — Consolidare EVM Cosmos

**Focus lansare:** Actualizare de securitate în flux (rolling) pentru biblioteca de contabilizare a soldurilor EVM.

* **Consolidare la overflow** — O cale de actualizare a soldului EVM eșuează acum în siguranță, în loc să se înfășoare (wrap) silențios la o condiție extremă de overflow. Livrată ca actualizare în flux (rolling), fără a rupe consensul — nu a fost necesar niciun vot de guvernanță sau înălțime de oprire coordonată.

## v3.1.94 — Plafon de emisiune și consolidarea mesajelor administrative

**Focus lansare:** Aducerea emisiunii recompenselor de staking în linie cu condițiile reale ale rețelei și strângerea verificărilor de autorizare pe mesajele administrative privilegiate.

* **Plafon de emisiune** — O propunere de guvernanță, adoptată cu susținerea integrală a stake-ului bonded și aplicată la înălțimea 2.122.074 (26 august 2026), a înlocuit programul original de emisiune în declin cu o sumă fixă per epocă, sub un plafon cumulativ dur. Programul original fusese calibrat pentru o rețea mult mai matură, complet bonded; raportat la stake-ul bonded real, plătea mult mai rapid decât se intenționase. Suma per epocă și plafonul au fost majorate prin propunerea de guvernanță 10, pe 19 octombrie 2026. Vezi [Tokenomics](/architecture/tokenomics#staking-reward-schedule) pentru cifrele curente.
* **Consolidarea mesajelor administrative** — Un set de mesaje administrative privilegiate, controlate prin autoritate, își verifică acum semnatarul față de adresa proprie a modulului de guvernanță, în loc să aibă încredere într-o valoare purtată în mesajul însuși.
* De asemenea, include corecția de fiabilitate la onboarding-ul nodurilor din v3.1.92, pentru orice nod care face upgrade direct la această versiune.

## v3.1.92 — Fiabilitatea sincronizării nodurilor

**Focus lansare:** Onboarding mai fiabil al nodurilor din snapshot-uri și din arhiva publică a chain-ului.

* **Corecție de sincronizare snapshot și arhivă** — A fost rezolvată o problemă în care un nod care se restaura dintr-un snapshot de state-sync sau din arhiva publică a chain-ului putea eșua să finalizeze sincronizarea dincolo de anumite blocuri istorice. Onboarding-ul prin oricare dintre cele două căi se finalizează acum în mod fiabil.

## v3.1.90 — Contabilizarea uptime-ului pentru light node

**Focus lansare:** Uptime-ul măsurat pentru eligibilitatea recompenselor light node se acumulează acum consistent în timp.

* **Acumulare progresivă a uptime-ului** — Uptime-ul de eligibilitate pentru recompense al unui light node este acum calculat prin acumularea progresivă a numărului de heartbeat-uri așteptate, pornind de la propria înregistrare, la orice interval de heartbeat era în vigoare în fiecare moment, în loc de recalcularea întregului istoric sub intervalul aflat în vigoare în prezent. O schimbare de guvernanță a intervalului de heartbeat afectează deci uptime-ul doar de la acel moment înainte și nu reevaluează niciodată retroactiv performanța trecută a unui nod.

## v3.1.86 — Protecție la recuperarea validatorilor

**Focus lansare:** Un validator nu mai poate fi blocat permanent din recuperarea dintr-o închisoare (jail) pentru downtime.

* **Corecție blocaj jail** — Un cont de operator de validator fără o cheie post-cuantică înregistrată poate acum întotdeauna să trimită `MsgUnjail` pentru a se recupera dintr-o închisoare (jail) de downtime, chiar și atunci când aplicarea semnăturii hibride este setată la obligatorie, cu fallback-ul clasic dezactivat. Anterior, un astfel de cont nu avea nicio cale de recuperare, deoarece dezînchiderea (unjail) necesita trimiterea unei tranzacții pe care contul era blocat să o trimită.
* **Snapshot-uri state-sync** — Generarea de snapshot-uri este activată la nivelul întregii rețele, permițând validatorilor și nodurilor complete noi să se alăture rapid prin state sync în locul unei redări istorice complete.

## v3.1.85 — Cheltuire delegată prin portofele conectate

**Focus lansare:** O cheie de portofel extern conectat (Phantom, MetaMask) poate acum să **cheltuiască** din contul post-cuantic canonic unic — sub permisiuni cu privilegiu minim, limite de cheltuire și revocare instantanee.

* **Lane-uri de execuție pentru autenticator** — Două mesaje noi permit unui autenticator înregistrat să autorizeze transferuri din contul canonic fără ca proprietarul contului să fie prezent: **`MsgExecuteEVM`** (un apel/transfer EVM din adresa `0x…` a contului) și **`MsgExecuteCosmos`** (o trimitere bancară pe lane-ul nativ). Un **relayer** trimite și plătește plicul (envelope) — propria sa semnătură hibridă PQC satisface cerințele tranzacției — în timp ce semnătura autenticatorului asupra unor octeți de semnat separați pe domeniu și legați de anti-replay reprezintă autorizarea. Cheia externă nu are niciodată nevoie de o co-semnătură ML-DSA.
* **MetaMask ca autenticator** — Autenticatorii secp256k1 pot fi acum înregistrați prin **adresa Ethereum pe 20 de octeți** și verificați prin **EIP-191 `personal_sign`** (pe lângă forma de cheie comprimată pe 33 de octeți), astfel încât un cont MetaMask standard poate fi conectat și poate cheltui sub limite.
* **Aplicare pe toate cele trei lane-uri** — Domeniile de permisiune și limitele de valoare din **SpendingRule** (plafoane per tranzacție + zilnice) sunt aplicate pe lane-urile Native, EVM și SVM; mesajele de management al cheilor nu pot fi niciodată delegate. Coduri de eroare distincte permit portofelelor să afișeze mesajul corect: `5` limită de cheltuire depășită, `6` autenticator expirat, `10` permisiune refuzată, `11` replay respins.
* **Interogare schemă de permisiuni** — `GET /qorechain/abstractaccount/v1/permission_schema` (disponibil și prin gRPC/CLI) returnează taxonomia canonică de permisiuni (11 permisiuni), maparea mesaj→permisiune și lista mesajelor nedelegabile, astfel încât portofelele să valideze domeniile fără a le codifica dur (hardcoding).
* **Rotația cheii PQC în același algoritm** — Noul mesaj **`MsgRotatePQCKey`** rotește cheia ML-DSA-87 a unui cont în cadrul aceluiași algoritm (semnat dublu de cheia veche și cea nouă), permițând migrarea cheilor derivate în formă veche către derivarea canonică legată de adresă și retragerea unei chei compromise. CLI nou: `tx pqc rotate-key` și `tx pqc recover-key` (recuperare deterministă a cheii dintr-un mnemonic).
* **Tranzacțiile cu cheia rădăcină rămân neafectate** — Modificările sunt aditive; fluxurile normale de portofel și de exchange rămân neschimbate. Operatorii de noduri trebuie să fie pe **v3.1.85** până la înălțimea upgrade-ului de rețea.
* **Stare curentă** — Funcționalitățile de cont inteligent și de portofel conectat sunt implementate, dar în prezent sunt **oprite pe mainnet** (`abstractaccount.enabled = false`) și activate pe testnet (verificat la 27 octombrie 2026); pe mainnet, începând cu v3.2.0, fiecare cale de autenticator este refuzată cât timp flag-ul este oprit. Verifică `GET /qorechain/abstractaccount/v1/config` înainte de a oferi un flux de conectare.

## v3.1.84 — Permisiuni și limite de cheltuire pentru autenticator

**Focus lansare:** Modelul de permisiuni din spatele cheltuirii delegate.

* **Taxonomie canonică de permisiuni** — Unsprezece permisiuni (`all`, `send`, `delegate`, `withdraw`, `vote`, `evm`, `wasm`, `svm`, `amm`, `ibc`, `deploy`) cu o mapare mesaj→permisiune fail-closed: un tip de mesaj care nu este mapat este refuzat, iar mesajele de management al cheilor nu pot fi niciodată delegate.
* **Aplicarea SpendingRule** — Plafoanele de cheltuire per tranzacție și per zi (UTC), împreună cu listele de denominări permise, sunt aplicate și înregistrate per pereche (cont, autenticator).
* **Autorizare pe lane-ul SVM** — Acțiunile autorizate de o cheie dintr-o schemă externă (de ex. Phantom ed25519) pe lane-ul SVM trec prin aceeași poartă centrală de autorizare.

## v3.1.83 — Semnare unificată a contului pe toate cele trei interfețe

**Focus lansare:** O singură cheie, un singur cont — o identitate unificată unică ce poate acum să **semneze**, nu doar să dețină un sold, pe interfețele Cosmos, EVM și SVM.

* **O singură cheie semnează pe fiecare lane** — Un cont creat eth-native (adresă = keccak al cheii sale publice secp256k1) semnează acum tranzacțiile de pe lane-ul Cosmos cu schema `eth_secp256k1`, pe lângă tranzacțiile EVM. Formele sale `qor1…` (Cosmos), `0x…` (EVM) și Solana-VM (base58) sunt o singură identitate pe 20 de octeți care atât **deține un singur sold**, cât și **cheltuiește pe toate cele trei lane-uri** — inclusiv tranzacții Cosmos hibride post-cuantice (ML-DSA-87).
* **Semnarea post-cuantică rămâne neschimbată** — Contul unificat își înregistrează în continuare cheia ML-DSA-87 și poartă semnătura hibridă FIPS-204 cerută de chain; partea clasică este `eth_secp256k1` (keccak) în loc de schema coinType-118. Conturile coinType-118 existente rămân neafectate.
* **Upgrade continuu, neutru din punct de vedere al consensului** — Livrat ca upgrade continuu al binarului pe ambele rețele, **fără regeneză și fără oprirea chain-ului**. Soldurile conturilor, istoricul și geneza rămân neschimbate.
* **Unelte client** — `@qorechain/wallet-adapter` 0.1.5 adaugă semnarea Cosmos eth-native (`signClassicalEth` / `signHybridEth`), generarea unificată a celor 3 adrese și `walletFromSeed` (derivă contul canonic din orice seed de 32 de octeți — de exemplu o semnătură Phantom); `@qorechain/chain-bridge` primește o cale de semnare `eth_secp256k1`.

:::caution Operatori de noduri — upgrade necesar
Nodurile complete trebuie să ruleze **v3.1.83+**. Un nod pre-3.1.83 nu poate decoda o tranzacție eth-native (`eth_secp256k1`) și se va opri din sincronizare imediat ce una apare într-un bloc. Descărcați pachetul curent de la [download.qore.host](https://download.qore.host).
:::

## v3.1.82 — QOR nativ pe SVM live + activare pentru integratori

**Focus lansare:** Unificarea QOR nativ pe SVM rulând pe ambele rețele, plus tot ce are nevoie un exchange sau un integrator pentru a se conecta.

* **Sold QOR nativ unificat live pe toate cele trei interfețe** — Unificarea SVM (v3.1.81) este confirmată live pe mainnet și testnet: același cont deține un sold unic vizibil ca `uqor` (6 zecimale) pe Cosmos, în stil wei cu 18 zecimale pe EVM și în lamports (9 zecimale; 1 uqor = 1.000 lamports) pe interfața compatibilă Solana.
* **Endpoint-uri publice verificate** — Endpoint-uri HTTPS publice pentru RPC de consens, REST, EVM JSON-RPC și SVM JSON-RPC pe ambele rețele, plus [exploratorul public de blocuri](https://explore.qore.network). Vezi [Rețele](/appendix/networks).
* **Descărcări** — Pachete binare de nod versionate, geneza mainnet-ului și snapshot-uri proaspete de date ale chain-ului (cu sume de control SHA-256) publicate la [download.qore.host](https://download.qore.host).
* **Semnare post-cuantică deterministă în tot stack-ul client** — `@qorechain/pqc` 0.1.1 semnează ML-DSA-87 în mod determinist (FIPS-204 §3.4) în toate cele șase legături de limbaj (language bindings), potrivindu-se cu ceea ce acceptă chain-ul; `@qorechain/wallet-adapter` 0.1.2 se bazează pe aceasta pentru semnarea tranzacțiilor hibride.
* **Ghid pentru integratori** — Noul [Ghid pentru exchange-uri și integratori](/developer-guide/exchange-integration) acoperă depuneri, retrageri și operațiuni de nod pe cele trei interfețe.

## v3.1.81 — Unificarea QOR nativ pe SVM

**Focus lansare:** QOR nativ ca activ de prim rang pe interfața compatibilă Solana.

* **QOR nativ pe SVM** — Runtime-ul SVM afișează acum direct soldul QOR nativ al contului (în lamports), în loc să urmărească un sold separat, specific SVM. `getBalance` și `getSignaturesForAddress` operează asupra fondurilor native, iar transferurile System Program mută QOR nativ.
* **Mapare a adresei SVM** — Adresa SVM a unui cont este derivată din cei 20 de octeți ai contului (completați la dreapta până la 32 de octeți, codificați base58), astfel încât adresele Cosmos, EVM și SVM ale unei chei se referă la aceleași fonduri.

## v3.1.80 — Interogări ale ancorei de stare multilayer

**Focus lansare:** Ancore de decontare lizibile, verificabile offline, pentru rollup-uri.

* **Interogări de citire a ancorei** — Serviciul de interogare `x/multilayer` expune acum `Anchor` (cea mai recentă ancoră de stare pentru un layer) și `Anchors` (istoricul ancorelor unui layer), astfel încât clienții pot prelua ancora de decontare a unui layer și o pot verifica independent.
* **Gateway REST pentru multilayer** — Fiecare interogare multilayer (`params`, `layers`, `layers/{layer_id}`, `anchor/{layer_id}`, `anchors/{layer_id}`, `routing-stats`) este acum disponibilă prin REST, pe lângă gRPC.
* **Chitanțe de decontare ML-DSA-87 deblocate** — Fiecare ancoră poartă o semnătură **ML-DSA-87 (Dilithium-5)** asupra câmpurilor sale canonice, oferind baza on-chain pentru verificarea offline a chitanțelor de decontare din Rollup Development Kit.

## v3.1.79 — Auto-provizionare validatori pentru rețelele de bridge

**Focus lansare:** Participare turnkey pe rețelele conectate pentru validatorii licențiați.

* **Cadru de driver de rețea** — Un cadru declarativ de driver permite ca un validator QoreChain care deține licența relevantă `validator_<chain>` (sau `qcb_bridge`) să aibă clientul rețelei externe corespunzătoare provizionat, configurat și rulat pe același nod, sub orchestrarea QoreChain — doar după activarea licenței.
* **Drivere pentru toate cele 37 de rețele de bridge** — Acoperirea se întinde pe fiecare rețea conectată, clasificată după modelul de participare (validator permisionless, capat/ales/prin admitere, nod complet L2 și roluri non-staking/listă de încredere). Stake-ul și cheile de semnare pentru rețeaua externă rămân furnizate de operator pentru fiecare rețea; QoreChain livrează cadrul și poarta de licență aplicată.

## v3.1.78 — Pregătire pre-deploy

**Focus lansare:** Portofele, bridge-uri, IBC și licențierea funcționează toate la lansare — fără guvernanță post-deploy.

* **Activare fără încredere (trustless) a bridge-ului post-deploy** — O cheie `bridge_admin` (sau deținătorul licenței `qcb_bridge`) poate activa bridge-ul oricărui chain conectat printr-o singură tranzacție semnată (`tx bridge update-chain-config` / `set-verifier-bootstrap`) — setând adresa contractului, confirmările, arhitectura, statusul, verificatorul activ și rădăcina de încredere a verificatorului — fără propunere de guvernanță sau upgrade de chain.
* **Poartă de licență pentru rețeaua de validatori** — Orchestratorul aplică acum licența `validator_<chain>` / `qcb_bridge` (fail-closed) înainte de a porni orice client de rețea externă.
* **Pachete de integrare portofel** — `@qorechain/wallet-adapter` și `@qorechain/connect` publicate pe npm (v0.1.0), adăugând înregistrarea rețelei MetaMask dintr-un singur apel (EIP-3085, QOR nativ cu **18 zecimale** pe rail-ul EVM) și configurarea prețului gazului pentru Keplr.
* **Relayer turnkey pentru IBC** — Configurație de relayer gata de rulat și unelte de bootstrap al canalelor pentru cei opt parteneri IBC, astfel încât canalele să pornească post-deploy fără o configurare personalizată.

## v3.1.77 — Endpoint-uri REST pentru bridge și burn

**Focus lansare:** Acces REST doar-citire pentru modulele cross-chain și de supply.

* **Endpoint-uri REST pentru bridge** — Endpoint-uri HTTP de interogare doar-citire pentru modulul de bridge, expunând starea bridge-ului prin REST standard, pe lângă gRPC.
* **Endpoint-uri REST pentru burn** — Endpoint-uri HTTP de interogare doar-citire pentru modulul de burn, făcând datele de distribuție a taxelor și de supply interogabile prin REST standard.

## v3.1.76 — Modernizarea toolchain-ului SVM

**Focus lansare:** Actualizarea compatibilității Solana Virtual Machine.

* **Suport pentru programe cu toolchain-ul curent** — Execuția SVM a fost modernizată astfel încât programele construite cu toolchain-ul Solana curent rulează pe runtime-ul SVM al QoreChain.

## v3.1.75 — SVM JSON-RPC implicit

**Focus lansare:** RPC compatibil Solana disponibil din start.

* **JSON-RPC compatibil Solana** — Serverul SVM JSON-RPC este acum activat implicit (port **8899**) și pornit automat odată cu nodul, oferind o interfață RPC compatibilă Solana pentru uneltele SVM.

## v3.1.74 — Preset-uri de profil pentru rollup

**Focus lansare:** Utilizabilitatea și decontarea Rollup Development Kit.

* **Aplicarea preset-ului de profil** — Crearea unui rollup aplică acum preset-ul profilului selectat (DeFi, gaming, NFT, enterprise sau complet personalizat), astfel încât rollup-urile noi moștenesc valori implicite potrivite pentru cazul lor de utilizare.
* **Decontare optimistă** — Calea de decontare optimistă (trimitere în lot și contestare) este operațională de la un capăt la altul.

## v3.1.73 — Baseline hash post-cuantic

**Focus lansare:** Finalizarea baseline-ului criptografic post-cuantic implicit.

* **SHAKE-256 hash implicit** — SHAKE-256 (familia SHA-3) este adoptat ca hash implicit al aplicației, finalizând baseline-ul post-cuantic implicit format din semnături **ML-DSA-87 (Dilithium-5)**, încapsulare de chei **ML-KEM-1024** și hashing **SHAKE-256**.

## v3.1.72 — Stabilitate și mentenanță

**Focus lansare:** Mentenanță de rutină a stabilității și a pipeline-ului de build.

* **Îmbunătățiri de stabilitate** — Mentenanță internă de stabilitate, dependințe și pipeline de build, fără schimbări de comportament vizibile extern.

## v3.1.71 — Semnături hibride PQC aplicate implicit

**Focus lansare:** Securitate post-cuantică activă implicit pe calea de tranzacții Cosmos.

* **Semnături hibride obligatorii implicit** — Semnăturile hibride post-cuantice sunt acum aplicate implicit pe calea de tranzacții Cosmos: fiecare tranzacție poartă o semnătură post-cuantică **ML-DSA-87 (Dilithium-5)** alături de semnătura clasică **secp256k1**.
* **Aplicare controlată prin guvernanță** — Modul de aplicare rămâne controlat prin guvernanță, cu valoarea implicită setată la **obligatoriu**.

## v3.1.70 — Consolidare pentru producție

**Focus lansare:** Consolidare pentru producție și optimizarea consensului pentru mainnet-ul live.

* **Optimizarea consensului PRISM** — Îmbunătățiri continue ale stratului de optimizare prin învățare prin întărire PRISM pentru ajustarea adaptivă a parametrilor în condiții de rețea live, cu controale de siguranță de tip circuit-breaker.
* **Performanță și stabilitate** — Rafinări de throughput, latență și utilizare a resurselor pe validatori și noduri complete.
* **Unelte operaționale** — Ergonomie îmbunătățită de monitorizare, interogare și operare a nodurilor pentru operatorii de mainnet.
* **Aliniere Tokenomics v2.1** — Mecanica distribuției taxelor și a emisiunii aliniată cu modelul economic cu emisiune finită și plafonată (rafinat ulterior de plafonul de emisiune din v3.1.94).

## v3.0.0 — Geneza mainnet-ului

**Focus lansare:** Lansarea mainnet-ului și evenimentul de generare a token-ului.

* **Lansarea mainnet-ului.** Mainnet-ul QoreChain (`qorechain-vladi`, ID chain EVM 9801) a fost lansat public prima dată pe **7 iunie 2026**, cu evenimentul de generare a token-ului (TGE) la geneză. Lanțul a fost repornit ulterior: primul bloc al lanțului `qorechain-vladi` actual este din **29 iunie 2026** (17:03 UTC).
* **Distribuție a taxelor în cinci direcții** — Distribuția taxelor de protocol pe validatori, burn, trezorerie, stakeri și light node-uri (**37 / 30 / 20 / 10 / 3**), adăugând o cotă dedicată pentru light node-uri.
* **AMM on-chain** — Modul nativ de automated-market-maker (`x/amm`) pentru pool-uri de lichiditate și swap-uri on-chain.
* **Licențiere pe chain** — Modul de licențiere on-chain (`x/license`) pentru înregistrarea și gestionarea drepturilor de protocol.
* **Paradigme de decontare consolidate** — Modurile de decontare RDK finalizate ca optimist, zk, based și sovereign.

## v1.4.0 — Extindere pre-mainnet

**Focus lansare:** Acoperire cross-chain și stabilizare release-candidate înaintea mainnet-ului.

* **Acoperire cross-chain extinsă** — Conectivitate IBC și de bridge suplimentară către un set mai larg de rețele externe.
* **Participarea light node-urilor** — Introducerea light node-urilor și a bazei pentru recompensele lor din cota de taxe.
* **Consolidare release-candidate** — Testare, audituri și stabilizare extinse pe toate modulele de bază, în pregătirea genezei mainnet-ului.

## v1.3.0 — Rollup Development Kit

**Focus lansare:** Infrastructură nativă de rollup pentru desfășurări de rollup sovereign și cu securitate partajată.

* **Modulul x/rdk** — Rollup Development Kit complet cu patru paradigme de decontare: optimist, zk, based și sovereign
* **5 profiluri preset** — Șabloane de rollup preconfigurate pentru cazurile de utilizare DeFi, gaming, NFT, enterprise și complet personalizat
* **Disponibilitate nativă a datelor** — Strat de disponibilitate a datelor (DA) on-chain, cu stocare de blob-uri, gestionarea retenției și ciclu de viață de pruning
* **Auto-finalizare EndBlocker** — Finalizare automată a loturilor la expirarea ferestrei de contestare, fără intervenția operatorului
* **Selecție de profil asistată de AI** — Interogarea `suggest-profile` recomandă o configurație optimă de rollup pe baza cazului de utilizare intenționat
* **Integrare multilayer** — Rollup-urile se înregistrează ca layere în arhitectura multilayer, moștenind mecanicile de rutare, ancorare și contestare
* **Ciclu de viață escrow bancar** — Stake-ul operatorului este ținut în escrow pe durata operării rollup-ului și eliberat la o oprire curată sau confiscat în caz de slashing

## v1.2.0 — IBC și bridge-uri

**Focus lansare:** Conectivitate cross-chain și abstractizări avansate de cont.

* *(Proiectat; stratul cross-chain este încă în așteptare — vezi [Arhitectura bridge-ului](/architecture/bridge-architecture).)* **25 de conexiuni cross-chain** — 8 canale IBC și 17 conexiuni QoreChain Bridge (QCB) către rețele externe
* **Modulul x/babylon** — Integrare de restaking BTC, permițând deținătorilor de Bitcoin să participe la securitatea prin staking a QoreChain
* **Modulul x/abstractaccount** — Cadru de conturi inteligente cu reguli de cheltuire programabile, chei de sesiune și logică de autentificare personalizată
* **Modulul x/fairblock** — Criptare prin identitate cu prag (tIBE) pentru criptarea tranzacțiilor rezistentă la MEV
* **Modulul x/gasabstraction** — Design de plată a gazului cu mai multe token-uri, suportând QOR nativ, USDC bridge-uit prin IBC și ATOM bridge-uit prin IBC (niciun canal IBC nu este încă deschis)
* **Prioritizare TX pe 5 lane-uri** — Definiții de lane-uri pentru prioritizarea spațiului din bloc (doar configurație; neaplicată de mempool-ul live)
* **Configurații de relayer IBC** — Configurări de relayer preconfigurate pentru toate canalele IBC suportate
* **Integrare bridge-la-burn** — Taxele de bridge sunt rutate prin distribuția de taxe a modulului de burn

## v1.1.0 — Semnături hibride PQC

**Focus lansare:** Securitate criptografică post-cuantică și agilitate a algoritmilor.

* **Semnături duale secp256k1 (ECDSA) + ML-DSA-87** — Fiecare tranzacție poartă atât o semnătură clasică, cât și una post-cuantică, verificate în lanțul AnteHandler
* **3 moduri de aplicare** — Aplicare configurabilă a semnăturii hibride: dezactivat (modul 0), permisiv (modul 1, PQC opțional), obligatoriu (modul 2, PQC necesar)
* **Înregistrarea cheii** — Build-urile timpurii înregistrau automat o cheie publică PQC la prima tranzacție hibridă; acel comportament a fost eliminat, iar acum o cheie se înregistrează explicit cu `MsgRegisterPQCKeyV2` (vezi [Prima tranzacție](/getting-started/first-transaction#register-pqc-key))
* **Fundație de hash SHAKE-256** — Toate operațiunile de hashing legate de PQC folosesc SHAKE-256 (familia SHA-3) pentru derivarea de adrese
* **Interfețe de atestare TEE** — Suport pentru atestare Trusted Execution Environment, pentru a demonstra integritatea generării cheilor PQC
* **Cadru de agilitate a algoritmilor** — Registru de algoritmi conectabil (pluggable), permițând adăugarea de algoritmi PQC viitori prin guvernanță, fără upgrade de chain

## v1.0.0 — Geneză (motor de tokenomics)

**Focus lansare:** Lansarea inițială a protocolului, cu tokenomics complet, execuție multi-VM și operațiuni asistate de AI.

* **Modulul x/burn** — Mecanism de ardere a taxelor pe mai multe canale, cu o distribuție în patru direcții pe validatori, burn, trezorerie și stakeri
* **Modulul x/xqore** — Derivativ de staking pentru guvernanță, cu penalități pe niveluri pentru deblocare anticipată și redistribuire prin rebase PvP
* **Modulul x/inflation** — Emisiune bazată pe epoci, cu declin anual (înlocuită în v3.1.94 cu o sumă fixă per epocă sub un plafon cumulativ dur)
* **Stratul de consens PRISM** — Optimizare prin învățare prin întărire (PPO) pentru ajustarea dinamică a parametrilor chain-ului, cu controale de siguranță de tip circuit-breaker
* **CPoS cu trei pool-uri** — Composite Proof-of-Stake cu pool-uri de validatori RPoS, DPoS și PoS, ponderate după scoruri de reputație (implementat în `x/qca`; încă neconectat la producția de blocuri)
* **Guvernanță QDRW** — Formula de putere de vot Quadratic Delegation with Reputation Weighting (implementată; dezactivată pe rețelele live)
* **Runtime-uri EVM + QoreChain Native + SVM** — Trei medii de execuție concurente: motorul EVM QoreChain, contractele inteligente QoreChain Native și Solana Virtual Machine
* **Bridge cross-VM** — Transmitere de mesaje și transferuri de active între runtime-urile EVM, QoreChain Native și SVM în cadrul aceluiași bloc
* **Criptografie post-cuantică** — Semnare ML-DSA-87, susținută de o bibliotecă PQC de înaltă performanță
* **QCAI** — Analiză euristică on-chain, cu un sidecar opțional off-chain pentru detectarea fraudei, estimarea taxelor și optimizarea rețelei
* **Desfășurare containerizată** — Desfășurare completă de testnet multi-validator, cu serviciu sidecar și indexer de blocuri
* **Indexer de blocuri** — Ascultător de blocuri (block listener) cu stocare persistentă pentru interogări istorice și analiză
