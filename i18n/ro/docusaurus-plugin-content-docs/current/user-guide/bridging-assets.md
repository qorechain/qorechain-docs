---
slug: /user-guide/bridging-assets
title: Punți pentru active
sidebar_label: Punți pentru active
sidebar_position: 5
---

# Punți pentru active

Activele se pot muta între QoreChain și alte rețele în două moduri: prin **IBC**, pentru lanțurile din ecosistemul Cosmos, și prin **QCB**, puntea QoreChain, pentru Ethereum, Base, BNB Chain și Solana. Această pagină explică unde se află fiecare astăzi și cum funcționează IBC pe testnet. Cum funcționează QCB este descris pe pagina proprie: [QCB: QoreChain Bridge cu clienți light proprii](/developer-guide/qcb-bridge).

:::caution Nu este deschis pe mainnet
Mainnet-ul `qorechain-vladi` **nu are niciun canal IBC deschis și nicio rută QCB deschisă**. Ambele sunt încorporate în v3.3.0 și se deschid pe mainnet pas cu pas prin guvernanță. Pe testnet-ul `qorechain-diana` există zece canale ICS-20 deschise către rețele publice de test și patru rute QCB încă `pending`, cu depunerile închise (verificat la 20 decembrie 2026). Nimic de pe această pagină nu mută valoare reală.
:::

:::note
Comenzile de mai jos folosesc testnet-ul **`qorechain-diana`** (EVM chain ID **9800**). Mainnet-ul este **`qorechain-vladi`** (EVM chain ID **9801**); ambele rulează v3.3.0. Vezi [Rețele](/appendix/networks) pentru endpoint-uri.
:::

---

## Prezentare generală a conexiunilor {#connection-overview}

| Protocol | Pentru | Stare |
| --- | --- | --- |
| **IBC** (Inter-Blockchain Communication) | Lanțuri din ecosistemul Cosmos | Zece canale de test pe testnet; niciunul pe mainnet |
| **QCB** (QoreChain Bridge) | Ethereum, Base, BNB Chain, Solana | Încorporat în v3.3.0; rute `pending` pe testnet, închise pe mainnet |

---

## IBC

IBC face parte din design (Cosmos Hub, Osmosis, Noble, Celestia, Stride, Akash, Babylon, Injective). Mainnet-ul nu are niciun canal sau client IBC, deci acolo nu există nimic prin care să se poată transfera. Testnet-ul are zece canale ICS-20 deschise către rețele publice de test: Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora și ixo (verificat la 11 decembrie 2026).

### Completări IBC în v3.2.6 {#ibc-testnet-v326}

Trei funcționalități IBC au sosit cu v3.2.6: pe testnet din 27 octombrie 2026, pe mainnet din 4 noiembrie 2026, unde propunerea de guvernanță 15 le-a activat ca funcționalități de protocol (lista mainnet-ului de la `/qorechain/pqc/v1/protocol_features` arată `ibc-rate-limit`, `ibc-packet-forward` și `ibc-wasm-light-client` ca activate, iar `/Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` a răspuns cu `200` și o listă goală când a fost verificat la 4 noiembrie 2026). Activat nu înseamnă folosit: mainnet-ul tot nu are niciun client sau canal IBC, iar setările de mai jos se stabilesc ulterior prin voturi separate de guvernanță.

* **Limită de rată IBC.** Guvernanța poate seta o cotă pe canal pentru transferurile IBC (un procent întreg din ofertă pe fereastră de ore). **Nu este automată**: un set gol înseamnă nelimitat. Mainnet-ul nu are limite; testnet-ul limitează QOR la 1% din ofertă la 24 de ore pe fiecare dintre canalele sale. Un pachet redirecționat este taxat pe ambele canale, iar o rambursare returnează cota. Aceasta este separată de întrerupătoarele automate ale punții descrise la [Modelul de securitate](#security-model).
* **Redirecționarea pachetelor (packet forwarding).** Un transfer care sosește prin IBC v1 poate purta un memo de forma `{"forward":{"receiver":"...","port":"transfer","channel":"channel-N"}}` pentru a fi trimis mai departe către alt lanț, cu rambursări către expeditor dacă un hop eșuează. Nu există reîncercări, iar un hop expiră implicit după 10 minute. Un token care se convertește într-un ERC-20 la sosire nu poate fi redirecționat.
* **Clienți light 08-wasm.** Stocarea, migrarea și eliminarea unui binar de client light wasm sunt rezervate autorității, iar tipurile de client permise conțin doar clientul standard până când guvernanța adaugă `08-wasm`.

Citește limitele cu `GET /Stride-Labs/ibc-rate-limiting/ratelimit/ratelimits` (la 11 decembrie 2026 `{"rate_limits":[]}` pe mainnet și o limită `uqor` pe canal pe testnet).

**Ce rețea ce are (verificat la 11 decembrie 2026).**

| | Mainnet `qorechain-vladi` (v3.3.0) | Testnet `qorechain-diana` (v3.3.0) |
|---|---|---|
| Transfer ICS-20 (IBC v1) | Integrat, dar niciun canal nu este deschis | Integrat, zece canale deschise |
| Limită de rată IBC | Activată, fără limite setate (interogarea răspunde `200`, listă goală) | O limită QOR de 1% la 24 de ore pe fiecare canal |
| Redirecționarea pachetelor | Activată ca funcționalitate de protocol; niciun canal pe care să redirecționeze | Disponibilă (doar IBC v1) |
| Clienți light 08-wasm | Activați ca funcționalitate de protocol; lista de checksum-uri este goală, niciun client wasm până când guvernanța permite `08-wasm` | Setul de mesaje există, dar nu se poate crea niciun client wasm până când guvernanța permite `08-wasm` |

### Canalele de test de pe testnet {#ibc-test-channel}

Testnet-ul are zece canale de transfer deschise, de la `channel-0` la `channel-9` (port `transfer`, versiunea `ics20-1`). Exemplele de mai jos folosesc `channel-0`, a cărui contraparte este testnet-ul Cosmos Hub (ID de lanț `provider`, canal `channel-600`). Citește canalele și denominațiile curente cu:

```bash
curl -s https://api-testnet.qore.host/ibc/core/channel/v1/channels
curl -s https://api-testnet.qore.host/ibc/apps/transfer/v1/denoms
```

Pentru a trimite pe canalul de test, construiește transferul, apoi adaugă semnătura hibridă ca la orice altă tranzacție pe lane-ul nativ:

```bash
qorechaind tx ibc-transfer transfer transfer channel-0 <receiver_on_the_hub_testnet> 1000uqor \
  --from mykey --chain-id qorechain-diana --gas 400000 --fees 40000uqor --generate-only > ibc.json
qorechaind tx pqc cosign ibc.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Acestea sunt canale între rețele de test; tokenurile nu au valoare. Livrarea unui pachet necesită un relayer care rulează pentru canal. Poți rula unul propriu cu [QORel](/qorel/overview); acest manual nu promite un serviciu de relayer rulat de QoreChain, așa că un transfer poate rămâne în așteptare. Nu folosi comenzile de mai sus pe mainnet: mainnet-ul nu are niciun canal deschis, iar tranzacția ar eșua.

---

---

## QCB: unde se poate citi despre el {#qcb}

QCB verifică celălalt lanț cu propriii clienți light ai QoreChain și cere un comitet de atestare post-cuantică pentru fiecare depunere. Depunerile de intrare se deschid primele; transferurile de ieșire și QOR învelit rămân dezactivate până după un audit extern. Descrierea completă, fluxul utilizatorului după deschiderea unei rute și funcțiile de siguranță se găsesc la [QCB: QoreChain Bridge cu clienți light proprii](/developer-guide/qcb-bridge). Context de arhitectură: [Arhitectura punții](/architecture/bridge-architecture).

## Securitate {#security-model}

Limitele de siguranță, întârzierile și întrerupătorul automat ale punții sunt descrise pe [pagina QCB](/developer-guide/qcb-bridge). IBC are propria limită de rată, separată, stabilită prin guvernanță (vezi [mai sus](#ibc-testnet-v326)).

## Interogarea stării punții {#querying-bridge-status}

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
```

Aceleași date sunt disponibile prin REST sub `/qorechain/bridge/v1/` (vezi [Arhitectura punții](/architecture/bridge-architecture#rest-api-endpoints)). Citește mereu starea live înainte de a te baza pe o rută: o rută poate fi folosită doar când starea ei nu este `pending`.
