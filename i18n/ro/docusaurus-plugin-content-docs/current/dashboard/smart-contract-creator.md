---
slug: /dashboard/smart-contract-creator
title: Contract Studio
sidebar_label: Contract Studio
sidebar_position: 6
---

# Contract Studio

**Contract Studio** (bara laterală **Build**) este un singur flux cu trei pași: **Describe**, **Audit** și **Deploy**. Descrii în limbaj natural ce vrei, **QCAIA**, asistentul AI al QoreChain, scrie contractul, îl auditezi, apoi îl implementezi sau descarci codul sursă. Înlocuiește intrările separate Smart Contract Creator și Contract Auditor. Este destinat constructorilor care vor o primă versiune pentru un token, o colecție NFT, un seif sau un multisig, ori pentru un contract într-un limbaj pe care nu îl scriu zilnic, și care apoi îl analizează, îl testează și îl implementează singuri.

## Unde poate rula fiecare contract {#availability}

Tabelul **Where it can run** din partea de sus a studioului este citit în timp real din fiecare rețea. Așa cum a fost citit la 22 decembrie 2026:

| Tip de contract | Mainnet | Testnet |
| --- | --- | --- |
| EVM (Solidity) | Disponibil | Disponibil |
| QoreChain Native (CosmWasm) | Opens after governance vote | Testnet, doar coduri aprobate prin guvernanță |
| SVM (programe Solana) | Opens after governance vote | Testnet |
| Alte chain-uri | Doar generare și audit | Doar generare și audit |

O celulă pe care scrie **Opens after governance vote** înseamnă că rețeaua respectivă nu a deschis acel lane. Poți totuși să generezi, să auditezi și să descarci codul.

:::tip Analizează și testează întotdeauna
Codul generat este un punct de plecare solid, nu un substitut pentru analiză. Citește contractul, testează-l pe [testnet](/getting-started/connecting-to-testnet) și trece-l prin [pasul Audit](/dashboard/contract-auditor) înainte de a implementa ceva de valoare.
:::

## Inovații {#innovations}

- **O generare fără cont.** Un vizitator nou poate genera o dată și vede întregul contract. Este limitată pe vizitator și printr-un plafon zilnic global. Un rezultat din încercarea gratuită nu are **Deploy** și nu are **Edit** funcțional; pagina oferă după aceea **Create a free account**.
- **O generare gratuită în fiecare zi UTC, când ești autentificat.** Prima generare din fiecare zi UTC este gratuită pe ambele rețele. După aceea, pe testnet fiecare generare se plătește în QOR de test din portofelul tău de test, după o fereastră „Confirm Contract Generation” care afișează „Generation Cost”. Pe mainnet Panoul nu deține chei, așa că generările suplimentare sunt refuzate până în următoarea zi UTC.
- **Exemple de pornire care completează tot.** **Token**, **NFT collection**, **Locked vault** și **2-of-3 multisig** completează fiecare o descriere completă, setează ținta la QoreChain și aleg un șablon. Șabloanele „PQC Token” și „PQC NFT” descriu contracte pentru conturi care semnează cu ML-DSA-87.
- **17 blockchain-uri țintă,** fiecare cu propriile șabloane plus „Custom (describe in prompt)”: QoreChain, Cosmos, Ethereum, Solana, Avalanche, NEAR, Polygon, BSC, TON, Cardano, Polkadot, Tezos, Arbitrum, Optimism, Sui, Aptos și Tron.
- **Implementare non-custodială pe EVM de mainnet.** Panoul compilează contractul și returnează date de implementare **nesemnate**. Portofelul tău le semnează și le transmite, iar Panoul înregistrează adresa după aceea. Portofelul are nevoie de o cheie post-cuantică înregistrată și de o fereastră EVM deschisă, pe care **QoreX browser extension** le oferă când aprobi (vezi [mai jos](#deploy-mainnet)).
- **Contracte QoreChain Native aprobate, pe testnet.** În timpul fest-ului testnet, încărcările de contracte sunt analizate prin guvernanță, deci codul generat nu este încărcat. Instanțiezi un contract aprobat, cu lista citită direct din chain: token CW20 (cw20-base), colecție NFT (cw721-base), grup de membri (cw4-group), multisig (cw3-fixed-multisig) și exemplul Counter (qore-counter). Mesajul de instanțiere este precompletat și editabil.
- **Feedback de compilare în fereastră.** Erorile apar direct în fereastră, fereastra cere argumentele constructorului pe care nu le poate deduce, iar câmpurile tokenului sunt citite în prealabil din cod sau din prompt.
- **Privat în mod implicit, cu fork când este public.** Proprietarul comută între **Public** și **Private**; un non-proprietar al unui contract public îl poate **Fork**-ui.

## Cum se folosește {#how-to-use}

### Generează un contract

1. Deschide **Contract Studio**. Începi la pasul **Describe**.
2. **Pornește de la un exemplu sau descrie-l pe al tău.** Sub „Or start from an example:” alege un exemplu de pornire sau scrie propria descriere în **Contract Description**. Cu cât ești mai specific, cu atât rezultatul este mai bun.
3. Alege **Target Blockchain**. Limbajul și categoria apar sub el („Language: ... | Category: ...”). Schimbarea blockchain-ului alege automat primul șablon al acelui blockchain, așa că alege tu însuți **Custom (describe in prompt)** în **Contract Type** dacă vrei ca doar descrierea ta să determine rezultatul.
4. Doar autentificat: alege un **Generation Tier** (Standard sau Premium). Premium nu este disponibil pe mainnet.
5. Selectează **Generate Smart Contract**. Autentificat, urmează o fereastră „Confirm Contract Generation” (afișează „Generation Cost” și starea gratuității de azi). Rezultatul este etichetat „Generated by QCAIA Standard”.

### Analizează rezultatul

Contractul apare într-o vizualizare cu evidențiere de sintaxă, cu aceste acțiuni:

- **Audit this contract**, care te duce la [pasul Audit](/dashboard/contract-auditor),
- **Deploy** (la pasul **Deploy**),
- **Edit Now**,
- **Download File** (în formatul potrivit pentru blockchain-ul ales),
- **Copy Code**.

Detaliile și promptul folosit se află pe pagina proprie a contractului (mai jos), nu pe rezultat.

### Pagina contractului

Fiecare contract salvat are o pagină la `/smart-contract-creator/<id>` cu Copy, **Public / Private**, Download, Edit sau Fork, un rând de statistici (Created, Lines, Size, Gen Time, Tokens, AI Model), „Generation Prompt” și „Download from Cloud” (linkul expiră după 24 de ore). Deschiderea paginii unui contract necesită autentificare, chiar și pentru un contract public.

Pagina **Edit** oferă **Save Changes** (proprietar) sau **Save as New Contract** (la fork), plus **Deploy**. O acțiune **Export PDF** există în lista de contracte din Profilul tău, nu pe rezultat.

### Implementează contractul {#deploy}

Implementarea este al treilea pas din studio; un contract salvat poate fi implementat și din pagina lui de editare. Auditul este recomandat, dar îl poți sări cu **Skip the audit**. Audit și Deploy necesită autentificare. Fereastra afișează un banner „Target: TESTNET ... 9800” sau „Target: MAINNET ... 9801”.

#### Pe mainnet (EVM), non-custodial {#deploy-mainnet}

Panoul nu îți deține niciodată cheile și nu semnează niciodată în numele tău.

1. Cu antetul pe **Mainnet**, deschide pasul **Deploy** (sau selectează **Deploy** pe un contract salvat) pentru un contract care rulează pe EVM-ul QoreChain.
2. Folosește **QoreX browser extension**. Când aprobi implementarea, extensia deține cheia ta ML-DSA-87 și deschide singură fereastra de autorizare EVM. Aplicația QoreX pentru telefon nu poate încă implementa din această fereastră de dialog.
3. Orice tranzacție EVM pe QoreChain are nevoie de o cheie ML-DSA-87 înregistrată și de o fereastră de autorizare EVM activă pentru expeditor. Un alt portofel injectat, cum ar fi MetaMask, nu poate adăuga semnătura post-cuantică, așa că funcționează doar dacă contul le are deja pe amândouă, cu o fereastră care permite crearea de contracte. Altfel, Panoul refuză înainte să se semneze ceva (vezi [Trimiterea cu MetaMask](/dashboard/wallet#send-metamask)).
4. Așteaptă „Confirm in your wallet...” și analizează rețeaua, gas-ul și datele. Limita de gas nu depășește niciodată `tx_max_gas` al chain-ului (16,777,216 de la v3.3.0); un contract care are nevoie de mai mult nu poate fi implementat într-o singură tranzacție.
5. Odată confirmată, Panoul înregistrează adresa contractului alături de contractele tale salvate.

Pe mainnet, implementările QoreChain Native și SVM nu sunt deschise: studioul afișează **Opens after governance vote**, iar codul sursă îl poți descărca.

#### Pe testnet, un singur clic {#deploy-testnet}

- **EVM:** selectează **Deploy to Testnet**. Portofelul de test al Panoului semnează și trimite implementarea; succesul afișează „Deployed on Testnet”. Iterează cu tokenuri de la [Faucet](/dashboard/faucet) înainte de a trece pe mainnet.
- **QoreChain Native:** în timpul fest-ului testnet, încărcările de contracte sunt analizate prin guvernanță, așa că în loc să încarci codul generat, instanțiezi un contract aprobat. În fereastră:
  1. Alege un **Approved contract**. Lista este citită direct din chain și oferă în prezent token CW20 (cw20-base), colecție NFT (cw721-base), grup de membri (cw4-group), multisig (cw3-fixed-multisig) și exemplul Counter (qore-counter).
  2. Verifică **Instantiate message (JSON)**. Este precompletat din câmpurile tokenului tău și editabil; un cod aprobat pe care Panoul nu îl recunoaște apare cu un mesaj gol.
  3. Setează **Label \***, apoi selectează **Instantiate on Testnet**. Este semnat cu portofelul tău de test, iar rezultatul afișează adresa contractului și tranzacția.
  
  Contractele personalizate merg pe EVM-ul QoreChain (Solidity). Acolo unde încărcarea codului este decisă prin guvernanță, studioul oferă și **Propose this code**, care trimite fișierul tău `.wasm` compilat ca propunere de guvernanță cu un depozit.
- **SVM:** la pasul **Deploy**, un program Solana se compilează în cloud (aproximativ 1-2 minute) și se implementează pe lane-ul SVM de testnet.
- Un contract scris pentru alt chain EVM (Polygon, BSC, Arbitrum și așa mai departe) se implementează pe EVM-ul QoreChain, nu în rețeaua proprie a acelui chain; contractele pentru alte chain-uri non-EVM pot fi doar generate, auditate și descărcate.

**Exemplu minimal (testnet):** selectează **Token**, **Generate Smart Contract**, Confirm, **Audit this contract** sau treci direct la **Deploy**, alege „CW20 token (cw20-base)”, Label `my-token`, **Instantiate on Testnet**.

### Partajează și reutilizează

Contractele sunt **private în mod implicit**. Ca proprietar, setează un contract pe **Public** pentru ca alți utilizatori autentificați să îl poată deschide și fork-ui, și înapoi pe **Private** pentru a-l retrage. **Fork** copiază un contract public în contul tău pentru a continua de acolo.

## Cum se accesează {#how-to-access}

- **URL:** [dashboard.qorechain.io/smart-contract-creator](https://dashboard.qorechain.io/smart-contract-creator) (și **Create Smart Contract** pe pagina de start). Adresa `/audit` deschide acum pasul Audit: `/smart-contract-creator?step=audit`.
- **Cont:** pagina de start și o generare gratuită funcționează fără cont. Tot restul (generări suplimentare, contracte salvate, paginile contractului și de editare, implementare) necesită autentificare; vezi [Autentificare](/dashboard/overview#sign-in).
- **Rețea:** generarea funcționează pe ambele. Implementările pe testnet folosesc portofelul tău de test din Panou; implementările EVM pe mainnet folosesc portofelul tău propriu.
- **Costuri:** prima generare din fiecare zi UTC este gratuită. După aceea, generările pe testnet se plătesc în QOR de test; generările pe mainnet așteaptă următoarea zi UTC. Implementările plătesc gas de rețea.

## Unde este publicat {#where-published}

| Suprafață | Adresă | Rețele |
| --- | --- | --- |
| Contract Studio și contracte salvate | `dashboard.qorechain.io/smart-contract-creator` | Generare pe ambele rețele |
| Implementare EVM | Pasul Deploy și pagina de editare | Un singur clic pe testnet; pe mainnet din portofelul tău propriu |
| Implementare QoreChain Native | Pasul Deploy și pagina de editare | Testnet, coduri aprobate; mainnet după un vot de guvernanță |
| Implementare SVM | Pasul Deploy și pagina de editare | Testnet; mainnet după un vot de guvernanță |

## Limite și probleme cunoscute {#limits}

- **Nu se oferă:** implementări QoreChain Native și SVM pe mainnet până când guvernanța le deschide, implementări în rețelele publice ale altor chain-uri, implementări din aplicația QoreX pentru telefon și Premium pe mainnet.
- **Implementările Native pe testnet** instanțiază doar coduri aprobate prin guvernanță; sursa generată de tine nu este încărcată.
- **Rezultatele din încercarea gratuită** nu au Deploy și nici Edit.
- **Analizează tot** înainte de implementare; codul generat poate conține greșeli.

## Înrudite

- [Contract Studio: Audit](/dashboard/contract-auditor) - rulează o analiză de securitate asupra unui contract.
- [Dezvoltare EVM](/developer-guide/evm-development) - implementarea contractelor în runtime-urile QoreChain.
- [Dezvoltare CosmWasm](/developer-guide/cosmwasm-development) - runtime-ul QoreChain Native.
