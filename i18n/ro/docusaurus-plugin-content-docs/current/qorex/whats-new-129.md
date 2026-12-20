---
slug: /qorex/whats-new-129
title: QoreX 1.2.9
sidebar_label: Noutăți în 1.2.9
---

# QoreX 1.2.9 {#whats-new-129}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

Aceste schimbări sunt în aplicația QoreX 1.2.9 (iOS și Android), extensia 0.4.9 (Chrome și Firefox) și Safari 1.8.6. Merg împreună cu QoreChain v3.3.0.

## Cheia de criptare ML-KEM {#kem}

Puteți publica o singură cheie publică de criptare ML-KEM-1024 pentru contul dumneavoastră, o puteți înlocui sau o puteți retrage. Alții o folosesc ca să vă trimită date pe care doar dumneavoastră le puteți deschide. Nu semnează nimic și nu poate muta fonduri. Cheia este făcută din fraza de recuperare, deci nu există o copie de rezervă separată.

Pașii, ecranele, erorile și regula de derivare sunt pe [Registrul de chei ML-KEM: QoreX 1.2.9](/developer-guide/kem-keys#qorex). Registrul de chei ML-KEM este activ pe mainnet din v3.2.5; conturile multisig pot avea o cheie KEM începând cu v3.3.0. Conturile Ledger și multisig nu au ecran ML-KEM în 1.2.9.

## Confirmarea unică a cheii {#pop}

Rețeaua cere acum o dovadă a deținerii când se înregistrează o cheie post-cuantică (vezi [Înregistrarea cheii](/developer-guide/key-registration)). Conturile noi o dovedesc la înregistrare. Dacă cheia dumneavoastră post-cuantică a fost înregistrată înainte ca rețeaua să ceară asta, QoreX o confirmă pentru dumneavoastră, o singură dată, chiar înainte de următoarea tranzacție, când rețeaua activează cerința.

* Ecranul de verificare o arată ca o confirmare unică a cheii, cu comisionul ei (0.0825 QOR, 550,000 de gaz fix).
* Este o mică tranzacție separată, trimisă prima. Apoi pleacă tranzacția dumneavoastră.
* După aceea nu se mai adaugă nimic. Conturile deja confirmate și conturile noi nu văd nimic.
* Dacă confirmarea este trimisă, dar nu este confirmată la timp (de exemplu în timpul unei pauze a rețelei), QoreX spune asta și nu trimite nimic altceva. Următoarea încercare verifică din nou.

## Autorizări lizibile pentru chei legate {#linked}

Când un site cere unei chei de portofel legate (de tip Phantom sau MetaMask, legată de un cont QoreChain) să semneze un text „QoreChain authorization v1" sau forma lui EIP-712, QoreX arată ce este: o autorizare de cheltuire pentru acel cont, pe acea rețea, în limitele cheii, cu detaliile din text. Cere o a doua atingere.

* Dacă site-ul nu a dat detalii (doar permisiunea), QoreX adaugă că site-ul nu a descris ce face.
* Dacă contul nu este unul dintre conturile acestui portofel, QoreX spune asta.
* O autorizare pentru altă rețea, sau un text care începe ca una dar nu are forma exactă, este refuzată înainte să se deschidă vreo fereastră. Un digest simplu de 32 de octeți nu este niciodată semnat.

Cheile de portofel legate (conturile abstracte) sunt oprite pe mainnet deocamdată. Această fereastră este inclusă și se deschide prin guvernanță, deci nu se aplică încă pe mainnet. Vezi [Abstractizarea contului](/developer-guide/account-abstraction).
