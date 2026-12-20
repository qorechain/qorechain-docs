---
slug: /developer-guide/qcb-bridge
title: "QCB: puntea QoreChain cu clienți light proprii"
sidebar_label: Puntea QCB
---

# QCB: puntea QoreChain cu clienți light proprii {#qcb}

QCB (QoreChain Bridge) mută active între QoreChain și Ethereum, Base, BNB Chain și Solana. Activele pentru care este construită sunt ETH, USDC, USDT, WBTC, BNB și SOL. Pe fiecare dintre aceste lanțuri, un vault păstrează monedele depuse, iar QoreChain emite un token de punte corespunzător.

:::caution Stare
**QCB este inclusă în v3.3.0 și se deschide pe mainnet pas cu pas, prin guvernanță.** Pe mainnet este închisă la upgrade: nicio rută nu este deschisă și niciun activ nu este listat până când voturi de guvernanță separate spun altfel. Este **activă acum pe testnet** ca software, dar și pe testnet fiecare rută este încă `pending`, cu depunerile închise (vezi [Starea testnet-ului](#testnet-state)). Nu trimite monede la nicio adresă pentru că cineva ți-a spus că este un vault QCB. Verifică pagina de guvernanță și pagina oficială a punții, niciodată un link primit într-un chat.
:::

## Ce este diferit la QCB {#innovations}

- **QoreChain verifică singură celălalt lanț.** Pentru ruta Ethereum, QoreChain rulează propriul client light al Ethereum. Nu se bazează pe o terță parte care să spună că o depunere a avut loc.
- **Un comitet post-cuantic este obligatoriu.** Fiecare depunere trebuie atestată și de un comitet de validatori ai punții care semnează cu ML-DSA-87. Numărul minim de semnatari post-cuantici este o setare a lanțului și crește odată cu dimensiunea comitetului.
- **Două feluri de dovezi trebuie să fie de acord.** O depunere este creditată doar când există atât atestarea comitetului, cât și dovada independentă a rutei. Dacă una lipsește, depunerea așteaptă. Nu este lăsată niciodată să treacă.
- **Rețelele externe sunt doar un factor suplimentar.** Un serviciu precum Wormhole poate fi adăugat unei rute ca verificare suplimentară. Nu poate înlocui niciodată comitetul sau dovada proprie a rutei.
- **Schimbările de încredere sunt lente intenționat.** Vezi [Siguranță](#safety).

## Clienții light {#light-clients}

| Rută | Cum verifică QoreChain o depunere |
| --- | --- |
| Ethereum | Un client light cu sync committee și semnături BLS12-381. Chitanța depunerii este dovedită cu dovezi SSZ și Merkle față de un header Ethereum finalizat, stocat. |
| Base | Ancorată de Ethereum prin stiva OP: depunerea este dovedită față de decontarea Base pe Ethereum, citită prin clientul light Ethereum. De aceea depunerile Base sunt mai lente decât celelalte. |
| BNB Chain | Un client light pentru finalitatea rapidă a BNB Chain. |
| Solana | Propriul program vault al QoreChain pe Solana, legat de aceleași reguli de atestare post-cuantică. |

Cum funcționează clientul light Ethereum:

1. QoreChain stochează headere Ethereum finalizate. Fiecare este acceptat doar dacă poartă suficiente semnături ale sync committee-ului Ethereum.
2. Oricine poate trimite o actualizare de header (`MsgUpdateEthLightClient`). Lanțul verifică semnăturile, deci expeditorul nu este considerat de încredere, iar o actualizare care nu duce lanțul înainte este refuzată.
3. O depunere este dovedită față de un header stocat: evenimentul de depunere al vault-ului trebuie să fie într-un bloc finalizat, iar suma, tokenul, destinatarul și nonce-ul trebuie să corespundă cu ce a atestat comitetul.
4. Dacă Ethereum programează un fork pe care clientul light nu îl cunoaște, acesta nu mai acceptă actualizări dincolo de acel fork până când o versiune QoreChain îl cunoaște. Așteaptă, în loc să ghicească.

Pentru Base, BNB Chain și Solana, această pagină descrie doar pe scurt designul. Citește datele live ale rutelor de pe testnet (mai jos) pentru ce este configurat.

## Siguranță {#safety}

- **Limite pe rută.** Fiecare activ are limite pentru un singur transfer, pe zi și pentru totalul emis. Pe mainnet, administratorul punții le poate doar reduce; ridicarea lor peste plafonul de guvernanță necesită un vot.
- **Vault-uri cu timelock.** Eliberările dintr-un vault trec printr-o întârziere, în care gardienii pot anula.
- **Guvernanță întârziată pentru schimbările de încredere.** Schimbările de rute, active și comitete sunt puse la coadă în spatele unui timelock (`172800` de secunde pe testnet, citit la 20 decembrie 2026) și pot fi inspectate cât așteaptă (`qcb-pending-changes`). Schimbările administratorului punții care doar înăspresc o setare sunt excepția.
- **Circuit breaker și gardieni.** Un gardian poate opri o rută imediat. Numai guvernanța o poate redeschide.
- **Mai întâi intrarea.** Depunerile (bridging în QoreChain) se deschid primele. **Transferurile spre exterior și wQOR (QOR pe alte lanțuri) sunt oprite pe mainnet și se deschid doar printr-un vot de guvernanță, după un audit extern.** Puntea a avut doar verificări interne. Nu a avut un audit extern.

## Cum va funcționa o depunere {#deposit-flow}

Acesta este fluxul după ce o rută este deschisă. Nu este deschisă astăzi pe mainnet, iar pe testnet nicio rută nu este deschisă (vezi mai jos), deci niciunul dintre acești pași nu a fost rulat cap-coadă.

1. Într-un wallet de pe lanțul sursă, apelează depunerea vault-ului rutei, cu tokenul, suma și un destinatar `qor1...`. Pagina oficială a punții sau wallet-ul construiește acest apel pentru tine.
2. Așteaptă finalitatea pe lanțul sursă. Ethereum durează aproximativ 13 până la 15 minute. Base durează mai mult, deoarece așteaptă dovada de decontare a Base.
3. Comitetul atestă depunerea, sosește dovada proprie a rutei și trece o scurtă fereastră de contestare.
4. Destinatarul primește un token de punte cu denominația `qcb/<route>/<SYMBOL>`. În denominație, ruta și simbolul sunt substituenți, de exemplu ruta `ethereum` și simbolul `USDC`.

O depunere trece de la în așteptare, la atestată, la emisă. Dacă destinatarul nu poate primi fonduri (un cont de modul), depunerea este marcată `undeliverable`, iar guvernanța o poate redirecționa. Dacă QoreChain face o pauză pentru un upgrade, o depunere nu se pierde: este finală pe lanțul sursă și este emisă după pauză.

Retragerea se face cu `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]`, semnată cu semnătura hibridă ca orice tranzacție din lane-ul nativ. Este oprită pe mainnet până când guvernanța o deschide (vezi mai sus). Dacă puntea nu poate onora o retragere, expeditorul este rambursat integral, inclusiv comisionul.

## Citirea punții {#queries}

Comenzi (`qorechaind query bridge ...`) și rute REST (baza `https://api-testnet.qore.host`; pe mainnet aceleași căi pe API-ul mainnet, după ce QCB este interogabilă acolo):

| Ce | CLI | REST |
| --- | --- | --- |
| Parametri | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| Rute | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| Activele unei rute | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Clientul light Ethereum | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| Schimbări care așteaptă timelock-ul | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| Retragerile unei rute | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| O depunere sau o retragere | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| Validatorii punții | `validators` | `GET /qorechain/bridge/v1/validators` |

`{id}` al unei depuneri este un șir hexazecimal. Parametri precum comisioanele și împărțirea comisioanelor există în rezultat; această pagină nu îi enumeră.

## Starea testnet-ului {#testnet-state}

Citit live de pe `qorechain-diana` la 20 decembrie 2026 (în jur de 22:35 UTC, blocul 12,210,207, versiunea lanțului v3.3.0):

- **Rute:** există patru rute (`ethereum`, `base`, `bsc`, `solana`, pe rețelele de test publice Sepolia, Base Sepolia, BSC testnet și Solana devnet). Toate patru sunt `pending`, cu `deposits_open` și `withdrawals_open` ambele `false`. Listele lor de comitet sunt goale și nu este setat niciun vault. **Nicio rută nu este deschisă pe testnet.**
- **Active:** listele de active ale rutelor `ethereum` și `solana` sunt goale.
- **Validatorii punții:** trei validatori ai punții sunt înregistrați pentru testare, fiecare pentru toate cele patru rute.
- **Retrageri:** niciuna (lista rutei `ethereum` este goală).
- **Schimbări în așteptare:** niciuna.
- **Clientul light Ethereum:** `bootstrapped: true`, perioada curentă 1,445, slotul finalizat 11,839,296. Ora acelui slot este 22:19 UTC, cu aproximativ 16 minute înainte de citire. Aceasta este distanța normală a unui header finalizat față de capul Ethereum, deci clientul este la nivelul stării finalizate a Ethereum.
- **Outbound și wQOR:** parametrii testnet-ului au comutatoarele pentru outbound și wQOR activate. Nu fac nimic cât timp toate rutele sunt `pending` cu retragerile închise. Pe mainnet ambele sunt oprite.

## Unde este activă {#where}

| | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Software QCB | Inclus în v3.3.0, se deschide pas cu pas prin guvernanță | Activ, rute `pending` (20 decembrie 2026) |
| Rute și active | Închise până la voturile de guvernanță | Patru rute configurate, niciuna deschisă |
| Outbound și wQOR | Oprite până la voturile de guvernanță, după un audit extern | Activate în parametri, nicio rută deschisă |

## Limite {#limits}

- Nicio rută nu este deschisă astăzi pe niciuna dintre rețele. Tot ce se află sub [Cum va funcționa o depunere](#deposit-flow) este designul, nu un transfer testat.
- Un audit extern nu a avut loc. Puntea a avut doar verificări interne.
- Tokenurile de punte sunt creanțe asupra unui vault de pe alt lanț. Siguranța lor depinde de acel vault și de regulile de mai sus.
- Aceasta nu este o asigurare, iar puntea nu protejează activele după ce au părăsit QoreChain.

Vezi și [Bridging Assets](/user-guide/bridging-assets), [Bridge Architecture](/architecture/bridge-architecture) și [Upgrade la v3.3.0](/developer-guide/upgrade-v330).
