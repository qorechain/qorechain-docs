---
slug: /qorex/my-money
title: "Banii mei"
sidebar_label: Banii mei
---

# Banii mei

**Banii mei** este un hub în aplicația QoreX (iPhone și Android, de la **1.2.6**) pentru planificarea a ceea ce faci cu fondurile tale: obiective de economisire, un calendar cu ce se deblochează și ce este scadent, mementouri de plată, împărțirea unei cheltuieli, un rezumat lunar, portofele urmărite, alerte și ajutor cu o plată care nu apare. Îl deschizi din **Setări** sau din cardul **Banii mei** de sub activele tale de pe ecranul principal. Extensiile de browser și Safari nu îl au.

## Inovații {#innovations}

- **Planificare care rămâne pe telefon.** Obiectivele, mementourile și rezumatele sunt păstrate pe dispozitivul tău. Niciun server nu îți află obiectivele sau când și pe cine plănuiești să plătești.
- **Obiective care nu mută niciodată monede.** Un obiectiv de economisire este o etichetă pe un sold pe care îl ai deja. QoreX te avertizează înainte ca o plată să folosească bani pe care i-ai pus deoparte.
- **Mementouri care nu pot plăti singure.** Un memento doar completează formularul de trimitere. Verifici plata și o confirmi cu biometria, ca la orice altă trimitere.
- **„Plătit” înseamnă că așa spune lanțul.** Un memento sau o parte dintr-o cheltuială împărțită este considerată plătită doar când QoreX găsește pe lanț plata care se potrivește.
- **Mementouri programate chiar de telefon.** Nu este implicat niciun server push, iar o alertă nu arată niciodată o sumă sau o adresă pe ecranul de blocare.
- **Alte portofele fără cheile lor.** Poți urmări o adresă și îi poți vedea soldul. QoreX nu are nicio cheie pentru ea și nu poate trimite de pe ea.
- **Verificări fixe pentru o plată care lipsește.** Ecranul de ajutor pune câteva întrebări, citește rețeaua și dă un răspuns clar. Nu este un asistent AI.

## Cum se folosește {#how-to-use}

### Obiective de economisire {#goals}

Creezi un obiectiv cu un nume, un activ din portofoliul tău, o sumă țintă și, dacă vrei, o dată. **Pune deoparte** și **Ia înapoi** schimbă doar eticheta: banii rămân în contul tău și pot fi trimiși în continuare. Progresul nu numără mai mult decât soldul tău real, iar QoreX îți spune când soldul conține mai puțin decât ai pus deoparte. Când o plată ar folosi bani puși deoparte, verificarea trimiterii numește obiectivele afectate. Nu blochează plata.

### Calendarul banilor {#calendar}

Următoarele trei luni, zi cu zi: unstaking-ul care se încheie, blocările de stake care expiră, deblocările de vesting, mementourile tale de plată și datele obiectivelor. Unstaking-ul fără o oră de finalizare cunoscută apare la **Data nu se știe încă**. Dacă ceva nu a putut fi citit din rețea, calendarul spune că pot lipsi elemente.

### Mementouri de plată {#reminders}

Programezi o plată către o adresă `qor1…` sau un @handle: o singură dată, în fiecare săptămână sau în fiecare lună, la ora pe care o alegi. O zi din lună pe care o lună mai scurtă nu o are cade în ultima ei zi. Când o plată este scadentă:

- **Plătește acum** completează formularul de trimitere. Tu verifici și confirmi.
- **Am plătit** o marchează ca plătită doar când istoricul tău arată o plată care se potrivește.
- Poți și să sari peste una, să pui mementoul pe pauză sau să îl ștergi. Sunt oferite cel mult trei plăți ratate.

QoreX nu plătește niciodată singur.

### Împarte o cheltuială {#split}

Introduci ce ai plătit și cine participă, cu părți egale sau personalizate, cu sau fără o parte a ta. După o singură solicitare biometrică, QoreX face pentru fiecare persoană câte un link semnat de [cerere de plată](/qorex/send-and-receive#payment-requests) în QOR. Un link pleacă de pe telefon doar când îl distribui. **Verifică plățile** citește lanțul ca să vadă cine a plătit.

### Rezumat lunar {#summary}

Pentru contul folosit: ce ai primit și ce ai trimis, comisioanele plătite, recompensele din staking, ce ai pus în staking, numărul de tranzacții și cele eșuate (o tranzacție eșuată costă totuși comisionul). Rezumatul acoperă **doar QoreChain** și citește cel mult 300 de intrări din istoric. Dacă istoricul nu ajunge până la începutul unei luni, luna este marcată ca incompletă.

### Portofele urmărite {#watched}

Adaugi o adresă ca să îi vezi soldul fără să imporți vreo cheie: o adresă `qor1…`, o adresă `0x…` pe rețelele EVM incluse în QoreX, o adresă Solana sau o adresă Cosmos Hub, Osmosis ori Celestia. Vezi moneda proprie a rețelei și tokenurile incluse în QoreX. Un sold care nu poate fi citit este arătat ca indisponibil, niciodată ca zero.

### Alerte {#alerts}

Activezi sau dezactivezi fiecare tip: fonduri deblocate, mementouri de plată și datele obiectivelor (cu o zi înainte). Telefonul le programează singur. Un iPhone păstrează cel mult 60 deodată. Pe Android o alertă poate ajunge cu întârziere, iar QoreX le programează din nou după repornirea telefonului, folosind permisiunea de a rula la pornire. Alertele pentru QOR primiți sunt [notificările push](/qorex/send-and-receive#home-extras), separate.

### Ajutor cu o plată {#payment-help}

Alegi **Am trimis bani și destinatarul nu îi vede** sau **Aștept bani și nu îi văd**. Dai hash-ul tranzacției sau alegi o plată recentă, plus adresa care ți-a fost dată, dacă o ai. QoreX verifică rețeaua și spune ce a găsit, de exemplu că plata a trecut, a ajuns la altă adresă, a eșuat (cu motivul), nu este încă pe lanț sau nu a putut fi citită, cu un link către explorer.

## Ce citește din rețea {#data}

Banii mei nu adaugă niciun server propriu. Calendarul, rezumatul, verificările cheltuielilor împărțite și ajutorul cu o plată citesc de la endpoint-urile QoreChain pe care aplicația le folosește deja. O adresă urmărită este trimisă serviciului public al rețelei ei ca să i se citească soldul, la fel ca adresele tale. Un @handle dintr-un memento este căutat în registrul de @handle-uri. Vezi [Ce trimite QoreX prin rețea](/qorex/overview#data-and-privacy).

## Cum îl accesezi și unde este publicat {#how-to-access}

Banii mei face parte din aplicația gratuită QoreX, versiunea 1.2.6 și ulterioară, din App Store și Google Play. Vezi [Ce versiune este disponibilă unde](/qorex/overview#versions).

## Limite {#limits}

- Doar în aplicație. Extensiile de browser și Safari nu au Banii mei.
- Un obiectiv de economisire nu blochează și nu mută fonduri.
- Mementourile nu plătesc nimic. Dacă nu deschizi și nu confirmi o plată, nu se trimite nimic.
- Rezumatul lunar nu include alte rețele.
- Obiectivele, mementourile și portofelele urmărite sunt păstrate pe dispozitiv. Fraza ta de recuperare nu le restaurează.
- Eliminarea portofelului activ sau ștergerea contului îi șterge mementourile de pe telefon.
