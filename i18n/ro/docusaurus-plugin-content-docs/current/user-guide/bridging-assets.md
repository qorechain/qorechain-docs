---
slug: /user-guide/bridging-assets
title: Punți pentru active
sidebar_label: Punți pentru active
sidebar_position: 5
---

# Punți pentru active

Acest ghid descrie cum este proiectată mutarea activelor între QoreChain și alte rețele blockchain. Stratul de interoperabilitate al QoreChain este construit în jurul a **37 de configurații de lanț** (36 de lanțuri externe plus Injective, accesat prin IBC) și până la **8 contrapărți IBC** pentru lanțurile din ecosistemul Cosmos.

:::caution Nu este activ pe nicio rețea
Modulul de punte este implementat pe mainnet și testnet, dar **nicio rută de punte nu este activă**: toate cele 37 de configurații de lanț sunt în starea `pending`, fără niciun contract de punte setat, și nu a fost creată vreodată nicio operațiune de punte. Mainnet-ul nu are niciun validator de punte și niciun canal IBC. Testnet-ul are trei validatori de punte înregistrați pentru testare și zece canale ICS-20 deschise către rețele publice de test (vezi [IBC](#ibc-test-channel)). Tot ce urmează descrie designul intenționat. Nu trimite active așteptând să fie transferate prin punte. Vezi [Arhitectura punții](/architecture/bridge-architecture) pentru tabelul stării curente.
:::

:::note
Comenzile de mai jos folosesc testnet-ul **`qorechain-diana`** (EVM chain ID **9800**, versiunea de lanț **v3.3.0** din 8 decembrie 2026, după v3.2.10 din 24 noiembrie). Mainnet-ul (**`qorechain-vladi`**, EVM chain ID **9801**) rulează versiunea de lanț **v3.2.10** (din 9 decembrie 2026, înălțimea 4.653.500, propunerea de guvernanță 21; v3.2.9 din 26 noiembrie, v3.2.8 din 18 noiembrie). Înlocuiește chain ID-ul și endpoint-urile de mainnet din pagina **Conectarea la Mainnet** după ce o rută este activată. Stare verificată la 11 decembrie 2026: toate cele 37 de configurații de lanț sunt `pending` pe ambele rețele.
:::

---

## Starea cu v3.3.0 {#status-v330}

Puntea QCB este încorporată în v3.3.0 și se deschide pe mainnet pas cu pas prin guvernanță. Folosește propriii clienți light ai QoreChain pentru Ethereum, Base, BNB Chain și Solana și cere un comitet de atestare post-cuantică. Pe mainnet este închisă la upgrade; depunerile de intrare se deschid primele, iar transferurile de ieșire și wQOR rămân dezactivate până după un audit extern. Pe testnet, verificat la 20 decembrie 2026, software-ul este live, trei validatori de punte sunt înregistrați pentru testare, iar toate cele patru rute sunt încă `pending`, cu depunerile închise. Citiți [QCB: QoreChain Bridge cu clienți light proprii](/developer-guide/qcb-bridge) pentru cum funcționează. Unele numere și pași de mai jos pe această pagină provin din designul anterior și sunt înlocuite de acea pagină.

---

## Prezentare generală a conexiunilor

QoreChain este proiectat să ofere două protocoale de punte:

| Protocol                                 | Conexiuni                          | Caz de utilizare                                                                 |
| ---------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------ |
| **IBC** (Inter-Blockchain Communication) | până la 8 canale (niciunul pe mainnet) | Interoperabilitate nativă cu lanțuri compatibile IBC                          |
| **QCB** (QoreChain Bridge)               | 37 de configurații (toate pending) | Transferuri cross-chain cu rețele non-IBC prin atestări securizate PQC |

O enumerare completă a fiecărei configurații de lanț se găsește pe pagina **Arhitectura punții**. Acest ghid se concentrează pe modul în care este proiectat să funcționeze un transfer prin punte.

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

| | Mainnet `qorechain-vladi` (acum v3.2.10) | Testnet `qorechain-diana` (acum v3.3.0) |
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

## Endpoint-uri ale punții QCB

Puntea QoreChain este proiectată să se conecteze la lanțuri externe care acoperă mai multe tipuri de ecosisteme. O selecție reprezentativă a conexiunilor planificate (toate sunt `pending` astăzi):

| Lanț      | Tip de lanț |
| --------- | ---------- |
| Ethereum  | EVM        |
| BSC       | EVM        |
| Solana    | Solana     |
| Avalanche | EVM        |
| Polygon   | EVM        |
| Arbitrum  | EVM        |
| TON       | TON        |
| Sui       | Sui Move   |
| Optimism  | EVM        |
| Base      | EVM        |
| Aptos     | Aptos      |
| Bitcoin   | Bitcoin    |
| NEAR      | NEAR       |
| Cardano   | Cardano    |
| Polkadot  | Polkadot   |
| Tezos     | Tezos      |
| Tron      | Tron       |

Nu este publicată nicio listă de active: configurațiile de lanț nu au încă un registru de active. Consultă pagina **Arhitectura punții** pentru lista completă a configurațiilor de lanț.

---

## Fluxul de depunere (de la un lanț extern către QoreChain)

Secvența proiectată pentru o depunere de la un lanț extern în QoreChain:

1. **Blocare** — Blochezi tokenurile pe lanțul extern trimițându-le către contractul sau adresa punții QCB.
2. **Atestare** — Validatorii punții observă tranzacția de blocare și produc atestări semnate PQC.
3. **Prag** — Odată ce sunt colectate **7 din 10** atestări ale validatorilor, puntea finalizează depunerea.
4. **Emitere** — Tokenurile înfășurate echivalente sunt emise pe QoreChain și creditate în adresa ta `qor1...`.

Nu există nicio comandă rulată de utilizator pentru „a începe o depunere”: blochezi pe lanțul extern, iar atestările validatorilor punții creditează contul tău. (Comanda `qorechaind tx bridge deposit` a lanțului creditează o depunere deja atestată și necesită semnăturile validatorilor punții; nu este modalitatea prin care un utilizator începe o depunere.)

---

## Fluxul de retragere (de la QoreChain către un lanț extern)

Secvența proiectată pentru o retragere de la QoreChain către un lanț extern:

1. **Ardere** — Arzi tokenurile înfășurate pe QoreChain.
2. **Atestare** — Validatorii punții observă arderea și produc atestări semnate PQC.
3. **Prag** — Odată ce sunt colectate **7 din 10** atestări, retragerea este finalizată.
4. **Deblocare** — Tokenurile originale sunt eliberate pe lanțul extern către adresa de destinație specificată.

**Comandă CLI** (blocată astăzi: niciun lanț nu este activ, deci tranzacția ar fi refuzată):

```bash
# 1. Build the unsigned transaction
qorechaind tx bridge withdraw [destination-chain] [destination-address] [asset] [amount] \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 300000 --fees 30000uqor \
  --generate-only > withdraw.json

# 2. Attach the post-quantum co-signature and broadcast
qorechaind tx pqc cosign withdraw.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Fiecare tranzacție pe lane-ul nativ necesită co-semnătura post-cuantică hibridă și o taxă de cel puțin 0.1 uqor pe unitate de gaz; vezi [Prima tranzacție](/getting-started/first-transaction).

---

## Modelul de securitate {#security-model}

Puntea QoreChain este proiectată să fie protejată prin mai multe straturi de apărare:

| Mecanism                     | Descriere                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Multisig PQC 7-din-10**    | Fiecare operațiune de punte necesită atestări de la cel puțin 7 din 10 validatori ai punții, fiecare folosind semnături criptografice post-cuantice.  |
| **Perioadă de contestare de 24 de ore** | Transferurile care depășesc pragul pentru transferuri mari (100,000 QOR) intră într-o fereastră de contestare de 24 de ore, în care validatorii sau observatorii pot semnala tranzacții frauduloase. |
| **Întrerupătoare automate**  | Proiectate pentru puntea QCB: limitatoare automate opresc operațiunile punții dacă sunt detectate volume anormale sau tipare suspecte, iar operațiunile sunt reluate după o verificare manuală. Se aplică punții QCB, nu IBC; limita de rată IBC există pe ambele rețele și este setată de guvernanță. Mainnet-ul nu are limite și niciun canal; testnet-ul limitează QOR la 1% din ofertă la 24 de ore pe fiecare canal. |

---

## Interogarea stării punții

Citește starea punții:

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain ethereum
qorechaind query bridge validators
qorechaind query bridge operations
qorechaind query bridge operation [id]
```

Aceleași date sunt disponibile prin REST sub `/qorechain/bridge/v1/` (vezi [Arhitectura punții](/architecture/bridge-architecture#rest-api-endpoints)).

---

## Sfaturi

* Verifică întotdeauna ca formatul adresei de destinație să corespundă lanțului țintă (de ex., `0x...` pentru lanțurile EVM, base58 pentru Solana).
* Transferurile mari (peste 100,000 QOR) sunt proiectate să declanșeze automat perioada de contestare de 24 de ore.
* Comisioanele punții sunt arse prin canalul de ardere `bridge_fee` (vezi [Operațiuni cu tokenul](/user-guide/token-operations)).
