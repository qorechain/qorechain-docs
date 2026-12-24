---
slug: /user-guide/quantum-vault
title: Quantum Vault
sidebar_label: Quantum Vault
---

# Quantum Vault

Quantum Vault este un seif pentru active pe QoreChain. Contul tău este deja protejat de o cheie hibridă post-cuantică. Un vault adaugă peste acea cheie două lucruri: timp și separare. Monedele dintr-un vault nu pleacă niciodată dintr-o dată. Fiecare retragere așteaptă o întârziere pe care ai ales-o tu, timp în care tu (sau oricine veghează pentru tine) o poți vedea și anula. O a doua cheie, offline, poate îngheța vault-ul sau poate muta totul la o adresă sigură dacă cheia contului este pierdută sau furată.

:::note Unde este activ
**Testnet (`qorechain-diana`): activ acum.** Propunerea de guvernanță 75 a trecut la 11 decembrie 2026, iar crearea de vault-uri este deschisă. La 20 decembrie 2026, ora 22:34 UTC, `GET /qorechain/qvault/v1/params` pe API-ul public al testnet-ului a returnat `creation_enabled: true`.

**Mainnet (`qorechain-vladi`): inclus în v3.3.0, se deschide pe mainnet pas cu pas prin guvernanță.** Crearea de vault-uri este închisă pe mainnet la upgrade și se deschide doar după un vot de guvernanță separat. La 20 decembrie 2026, ora 22:34 UTC, înainte de upgrade, aceeași rută pe API-ul mainnet a răspuns `501 Not Implemented`, deoarece modulul nu era încă în versiunea care rula. Mainnet-ul rulează v3.3.0 din 22 decembrie 2026 (înălțimea 4,881,500, propunerea de guvernanță 22), iar crearea de vault-uri este închisă acolo (`creation_enabled` este `false`, citit la 22 decembrie 2026). Citește `creation_enabled` pe ruta de parametri pentru a vedea starea curentă.
:::

---

## Ce este nou la el {#innovations}

* **Două familii post-cuantice independente.** Cheia proprietarului este cheia hibridă obișnuită a contului (ML-DSA-87, o schemă pe rețele (lattice), plus secp256k1). Cheia de recuperare este SLH-DSA-SHA2-128s (FIPS 205), o schemă bazată pe hash-uri, care se sprijină pe alt tip de matematică. Spargerea unei familii nu este suficientă pentru a lua monedele.
* **Retrageri întârziate pe care proprietarul le poate anula.** O retragere este mai întâi o cerere. Se maturizează după întârzierea ta (de la 1 oră la 30 de zile, implicit 2 zile) și apoi plătește doar destinația fixată în cerere.
* **Agendă de adrese cu întârziere mai scurtă.** Adresele pe care le listezi dinainte pot folosi o întârziere mai scurtă (de cel puțin 1 oră), cu limite zilnice opționale pe activ.
* **Înghețare instantanee.** Cheia proprietarului sau cheia de recuperare pot îngheța vault-ul imediat.
* **Mutare de recuperare (sweep).** Cheia de recuperare offline mută totul într-un singur pas la o adresă de recuperare care a fost fixată în politică la configurarea vault-ului.
* **Al doilea factor opțional.** O a doua cheie SLH-DSA poate fi cerută pentru retrageri mari (peste un prag setat de tine pe activ) sau pentru fiecare acțiune a proprietarului.
* **Un registru pe care nimeni altcineva nu îl poate atinge.** Monedele vault-ului stau într-un cont de modul, cu un registru pe vault. Niciun alt modul, niciun lane de mașină virtuală (EVM, SVM, QoreChain Native), nicio cale IBC, niciun apel cross-VM, nicio permisiune authz și niciun transfer simplu nu le poate muta. Acțiunile proprietarului contează doar ca mesaje de nivel superior ale unei tranzacții, niciodată când sunt învelite în alt mesaj sau apelate de un contract.
* **Guvernanța nu îți poate muta monedele.** Guvernanța poate schimba parametri în limite fixe, poate pune în pauză noile cereri de retragere și poate prelungi întârzierea elementelor în așteptare cu cel mult 7 zile per incident. Nu are niciun mesaj care să mute, să deblocheze sau să redirecționeze monedele unui vault, iar o pauză nu oprește niciodată recuperarea.

---

## Cum funcționează {#how-it-works}

1. **Fă cheile.** Cheia contului tău este cheia proprietarului. Creează cheia de recuperare offline cu `qorechaind tx qvault slhdsa-keygen` și notează backup-ul. Adaugă o cheie de al doilea factor dacă vrei.
2. **Creează vault-ul.** Alegi un nivel (Personal, Business sau Institutional), întârzierea retragerii, o agendă de adrese opțională și limite zilnice, modul celui de-al doilea factor și adresa de recuperare. Semnezi cu cheia hibridă a contului.
3. **Depune.** Proprietarul (sau un depunător listat în politică) depune monede cu un mesaj de depunere. Un transfer simplu către modulul vault este refuzat de lanț.
4. **Cere o retragere.** Numești activul, suma și destinația. Lanțul înregistrează un element în așteptare și returnează `pending_id` și `executable_at`.
5. **Așteaptă.** Un element în așteptare se maturizează doar când sunt îndeplinite ambele condiții: timpul real `executable_at` a trecut și înălțimea de bloc `executable_height` a fost atinsă. După o oprire a lanțului, trebuie să mai treacă un număr minim de blocuri noi înainte ca o cerere să poată fi executată. Planifică întârzierea reală.
6. **Anulează sau lasă să ruleze.** Dacă cererea este a ta, nu face nimic. Dacă nu este a ta, anuleaz-o sau îngheață vault-ul. Cheia proprietarului sau cheia de recuperare pot face oricare dintre ele.
7. **Execută.** După maturizare, oricine poate trimite mesajul de execuție (un observator o poate face pentru tine). Monedele merg la destinația fixată la pasul 4 și nicăieri altundeva.

Câteva reguli care contează:

* **Schimbările de politică.** Schimbările mai stricte (o întârziere mai lungă, o agendă mai mică, limite mai mici) se aplică imediat, iar o întârziere mai lungă se aplică și la ce este deja în așteptare. Schimbările mai laxe așteaptă întârzierea vault-ului, ca o retragere, și pot fi anulate. Cu o cheie de al doilea factor, fiecare schimbare de politică are nevoie de semnătura ei.
* **Politica trebuie să seteze întotdeauna o întârziere pentru agendă.** Câmpul de politică `allowlist_delay_seconds` trebuie setat (între întârzierea minimă de 3,600 de secunde și `delay_seconds`) chiar și când agenda este goală.
* **Dezghețarea.** Cheia de recuperare dezgheață imediat. Cheia proprietarului dezgheață doar după întârzierea vault-ului, astfel încât un hoț cu cheia proprietarului nu poate dezgheța și goli rapid.
* **Schimbarea proprietarului.** Cheia de recuperare poate porni o schimbare de proprietar. Aceasta așteaptă cel puțin 7 zile și cel puțin întârzierea retragerii plus o zi. Proprietarul actual o poate vedea și opri.
* **Urgență cuantică.** Dacă se suspectează o spargere a părții clasice a semnăturilor, gardienii setați de guvernanță pot trece vault-urile într-un mod doar post-cuantic. Acțiunile proprietarului au atunci nevoie de semnătura celui de-al doilea factor, iar un vault fără el acționează doar prin cheia de recuperare. O comutare de gardian se încheie singură după 7 zile (un parametru), iar guvernanța o poate încheia mai devreme. Cheia de recuperare continuă să funcționeze pe tot parcursul.

Comenzile, formatul fișierului de politică, digest-urile de semnare și codurile de eroare sunt în [ghidul CLI Quantum Vault](/developer-guide/quantum-vault-cli). Tranzacțiile sunt semnate hibrid ca orice alt mesaj: vezi [Post-quantum signing](/developer-guide/post-quantum-signing).

---

## Ce obține atacatorul în fiecare caz {#threats}

| Situație | Ce poate face atacatorul | Ce îl oprește |
|---|---|---|
| Cheia wallet-ului tău (proprietar) este furată | Poate cere o retragere sau o schimbare de politică. O retragere sau o politică mai permisivă așteaptă întârzierea, deci monedele nu pot fi mutate imediat. | Vezi elementul în așteptare și îl anulezi, îngheți vault-ul sau folosești cheia de recuperare. Tratează o schimbare de politică pe care nu ai făcut-o la fel de serios ca pe o retragere. Dacă pierzi și cheia, cheia de recuperare mută totul la adresa de recuperare. |
| Cheia ta de recuperare este furată | Poate îngheța sau anula. Poate muta la adresa de recuperare fixată în politică, nu la o adresă aleasă de hoț. Poate porni o schimbare de proprietar. | Destinația mutării a fost fixată dinainte. Anulezi o schimbare de proprietar cu cheia proprietarului (cu semnătura celui de-al doilea factor dacă vault-ul are unul). O cheie de al doilea factor adaugă o barieră suplimentară. |
| Familia pe rețele (ML-DSA) este spartă | Cheia proprietarului ar putea fi falsificată. | O acțiune care necesită al doilea factor (SLH-DSA) tot îl necesită, iar cheia de recuperare se bazează pe hash-uri. Întârzierile se aplică în continuare. |
| Familia bazată pe hash-uri (SLH-DSA) este spartă | Semnătura de recuperare sau a celui de-al doilea factor ar putea fi falsificată. | Cheia proprietarului este o altă familie. Destinația unei mutări este în continuare fixată în politică. Întârzierile se aplică în continuare. |
| O destinație rău intenționată într-o cerere | Niciuna după fapt: destinația este fixată când se face cererea. | Întârzierea îți permite să citești destinația și să anulezi. O agendă de adrese cu întârziere mai scurtă îți permite să pre-aprobi propriile adrese. |
| Pierzi cheia proprietarului | Nu poți acționa ca proprietar. | Cheia de recuperare mută la adresa de recuperare sau pornește o schimbare de proprietar către o cheie nouă. |
| Guvernanța | Schimbă parametri în limite fixe, pune în pauză noile cereri, prelungește întârzierile în așteptare cu cel mult 7 zile per incident. | Nu are niciun mesaj care să mute, să deblocheze sau să redirecționeze monede, iar adresa ei este refuzată la fiecare acțiune a vault-ului. O pauză nu blochează niciodată recuperarea. |
| Un dApp sau un contract compromis | Nu poate acționa în numele tău: acțiunile proprietarului contează doar ca mesaje de nivel superior, niciodată prin authz, un contract, un apel cross-VM sau alt modul. | Monedele vault-ului nu pot fi mutate de niciun alt modul sau lane de VM. Un dApp te poate totuși ruga să semnezi o cerere proastă, așa că citește ce semnezi. |

Acest tabel descrie ce face protocolul. Nu este o garanție că nicio pierdere nu este posibilă (vezi [Limite](#limits)).

---

## Chei și backup {#keys}

| Cheie | Tip | Unde se află | Ce face |
|---|---|---|---|
| Cheia proprietarului | Contul tău QoreChain obișnuit (hibrid ML-DSA-87 și secp256k1) | Wallet-ul tău | Creează vault-ul, depune, cere retrageri, anulează, îngheață, schimbă politica |
| Cheia de recuperare | SLH-DSA-SHA2-128s (FIPS 205), cheie publică de 32 de octeți | Offline: hârtie, hardware, un al doilea dispozitiv. Niciodată într-un hot wallet. | Mută totul imediat la adresa de recuperare, anulează, îngheață, dezgheață, pornește o schimbare de proprietar |
| Cheia celui de-al doilea factor (opțională) | SLH-DSA-SHA2-128s, o cheie diferită de cea de recuperare | Un al doilea dispozitiv | Co-semnează retragerile mari (sau toate acțiunile proprietarului) și fiecare schimbare de politică |

Sfaturi:

* Cheia de recuperare este lucrul pe care trebuie să îl protejezi cel mai mult. Generează-o offline, notează-o și păstrează backup-ul departe de wallet.
* Fă o a doua copie a backup-ului într-un alt loc. Dacă pierzi atât cheia proprietarului, cât și cheia de recuperare, nimeni nu te poate ajuta, nici noi.
* Setează adresa de recuperare la un wallet pe care îl controlezi și care nu este contul proprietarului, ideal unul rece (cold).
* Ține cheia de recuperare separată de cheia adresei de recuperare.
* Testează cheia de recuperare o dată, imediat după crearea vault-ului, semnând un digest cu ea, înainte să pui valoare reală.
* Nu lipi niciodată o cheie de recuperare sau o mnemonică pe un site, într-un chat sau într-un tichet de suport.

---

## Ce păstrează un vault {#assets}

* **Astăzi vault-ul păstrează QOR (`uqor`).** Lanțul acceptă în principiu și alte clase de active (denominații `ibc/`, `qcb/` și `erc20:`), dar doar pe cele cărora guvernanța le-a dat un preț de referință. La 20 decembrie 2026, doar `uqor` avea unul pe testnet, deci doar `uqor` poate fi depus acolo.
* Dacă și când se adaugă alte active este o decizie de guvernanță, nu o promisiune.

---

## Limitele modulului {#module-limits}

* Până la 20 de vault-uri per proprietar.
* Până la 16 elemente în așteptare per vault.
* Până la 32 de active diferite per vault.
* Întârzierea retragerii: de la 1 oră la 30 de zile (implicit 2 zile). Întârzierea schimbării proprietarului: cel puțin 7 zile.
* Cele trei niveluri (Personal, Business, Institutional) diferă prin parametrii on-chain care li se aplică, de exemplu câte adrese conține agenda (20, 100 și 500 pe testnet la 20 decembrie 2026). Numele nivelurilor sunt cele pe care le acceptă CLI-ul: `personal`, `business`, `institutional`. Citește `GET /qorechain/qvault/v1/params` pe rețeaua pe care o folosești pentru valorile curente.

---

## Limite pe care trebuie să le cunoști {#limits}

* **Protecția se încheie când monedele părăsesc QoreChain.** Un vault protejează monedele cât timp sunt în el. După ce o retragere se execută, iar monedele merg în altă parte (alt cont, alt lanț, un exchange), vault-ul nu le mai protejează.
* **Pierderea atât a cheii proprietarului, cât și a cheii de recuperare înseamnă pierderea accesului.** Nu există resetare și nimeni nu poate restaura un vault pentru tine.
* **Doar verificări interne.** Vault-ul a avut verificări interne. Nu a avut încă un audit extern.
* **Nu este asigurare.** Nimic nu te compensează pentru o pierdere.
* **Nu este custodie.** Tu deții cheile. QoreChain nu păstrează și nu gestionează monedele tale pentru tine.
* O întârziere te protejează doar dacă se uită cineva. Urmărește-ți vault-ul (vezi ghidul CLI) sau folosește un observator.
* Beta. Parametrii, inclusiv ce active sunt acceptate, se pot schimba prin guvernanță.

---

## Întrebări frecvente {#faq}

**Am nevoie de un vault ca să fiu în siguranță?**
Nu. Fiecare cont QoreChain folosește deja o cheie hibridă post-cuantică. Un vault este pentru monedele pe care vrei să le păstrezi mai mult timp, cu o întârziere și o a doua cheie.

**Pot face o retragere mai rapidă?**
Doar schimbând politica (care așteaptă întârzierea dacă o relaxează) sau prin agenda de adrese, a cărei întârziere poate fi de doar 1 oră. Nu poți sări peste întârziere.

**De ce nu s-a executat elementul meu în așteptare, deși timpul a trecut?**
Trebuie atinse atât timpul, cât și o înălțime minimă de bloc. Verifică `executable_at` și `executable_height` pe elementul în așteptare și așteaptă întârzierea reală.

**De ce refuză vault-ul fișierul meu de politică?**
O cauză frecventă este lipsa `allowlist_delay_seconds`. Trebuie setat între 3,600 și `delay_seconds`, chiar și cu o agendă goală. Alta este o întârziere a schimbării proprietarului sub întârzierea retragerii plus o zi.

**Cine poate executa o retragere maturizată?**
Oricine. Monedele merg totuși doar la destinația fixată în cerere.

**Poate guvernanța să îmi ia monedele?**
Nu. Guvernanța nu are niciun mesaj care să mute, să deblocheze sau să redirecționeze monedele vault-ului. Poate pune în pauză noile cereri și poate prelungi întârzierile în așteptare cu cel mult 7 zile per incident. O pauză nu blochează niciodată recuperarea.

**Mă protejează un vault dacă lanțul este atacat?**
Protejează în cazurile din [tabelul de amenințări](#threats). Nu transformă un risc într-o certitudine. Citește [Limite](#limits).

**Unde îl pot încerca?**
Pe testnet, cu QOR de test. Vezi [ghidul CLI Quantum Vault](/developer-guide/quantum-vault-cli). Întârzierile sunt în timp real (cel puțin o oră), așa că planifică sesiunea în consecință.

**Este activ pe mainnet?**
Este inclus în v3.3.0 și se deschide pe mainnet pas cu pas prin guvernanță. Crearea este închisă la upgrade. Verifică `creation_enabled` pe ruta de parametri a mainnet-ului.
