---
slug: /rollups/data-availability
title: Disponibilitatea datelor
sidebar_label: Disponibilitatea datelor
sidebar_position: 4
---

# Disponibilitatea datelor

Disponibilitatea datelor (DA) este garanția că datele tranzacțiilor din spatele stării unui rollup sunt publicate undeva unde oricine le poate citi — astfel încât oricine să poată reconstrui și verifica independent starea rollup-ului. RDK definește trei backend-uri DA; astăzi este implementat doar `native`.

| Backend | Ce este | Stare |
| ------- | ---------- | ------ |
| **`native`** | Stocare de blob-uri on-chain în cadrul QoreChain însuși | Implementat; din v3.2.8 datele sunt postate cu `MsgPostRollupData` (vezi mai jos) |
| **`celestia`** | Disponibilitatea datelor prin IBC către Celestia, un strat DA modular dedicat | Neimplementat |
| **`both`** | Native și Celestia împreună, pentru redundanță | Se comportă exact ca `native` astăzi |

:::caution Capabilitate în fază incipientă
Niciun rollup nu a fost creat pe mainnet (testnet-ul are rollup-uri; verificat la 11 decembrie 2026), iar backend-urile DA sunt implementate doar parțial. Starea fiecărui backend este indicată mai jos; validează pe testnet-ul **`qorechain-diana`** înainte de a te baza pe oricare dintre ele.
:::

---

## DA native (stocare de blob-uri on-chain)

DA native este depozitul de blob-uri on-chain din `x/rdk`: fiecare blob este indexat după ID-ul rollup-ului și indexul blob-ului, poartă un **commitment SHAKE-256** al octeților săi și este curățat după fereastra de reținere, în timp ce commitment-ul său este păstrat.

:::note Postarea datelor (v3.2.8 și ulterior)
Din versiunea v3.2.8 (pe testnet din 12 noiembrie 2026, pe mainnet din 18 noiembrie 2026) datele sunt postate cu `MsgPostRollupData` (`tx rdk post-data`). Octeții rămân în tranzacție, iar lanțul păstrează un commitment SHA-256 sub următoarea secvență din inbox a rollup-ului. Un lot al unui rollup cu DA nativ care nu este based poate indica o postare reținută prin `data_hash` egal cu acel SHA-256; un lot al unui rollup based poartă hash-ul intervalului din inbox. În rest, lăsați `data_hash` gol. Vezi [Postarea datelor de rollup](/rollups/rdk-v328#posting-data).

Înainte de v3.2.8 nu exista niciun mesaj de tranzacție pentru postarea datelor, deci un lot pe un rollup `native` sau `both` trebuia să lase `data_hash` gol. Verificarea `dataHashError` din RDK și șabloanele de la 0.6.1 urmează această regulă mai veche.
:::

Concepte cheie:

* **Blob-uri.** Un blob este asociat cu un ID de rollup și un index de blob.
* **Commitment-uri.** Fiecare blob poartă un commitment SHAKE-256 de 32 de octeți al datelor sale, astfel încât un blob să poată fi verificat în raport cu ceea ce a fost comis, fără a avea încredere în cel care îl stochează. (Helperul TypeScript `buildDaBlob()` calcula hash-ul cu SHA-256 în 0.6.2 și versiunile anterioare, deci `dataHash` al său nu corespundea commitment-ului lanțului; de la 0.7.0, commitment-ul său este SHAKE-256 al lanțului.)
* **Namespace-uri.** Blob-urile pot purta un namespace specific rollup-ului, păstrând datele fiecărui rollup separate logic în cadrul stocării partajate.
* **Reținere și curățare.** Blob-urile native sunt reținute pentru `blob_retention_blocks` (432.000 de blocuri — aproximativ 24 de zile la timpul actual de bloc al mainnet-ului de ≈4,8 s; cifra se modifică odată cu timpul de bloc) și apoi curățate pentru a menține stocarea on-chain sustenabilă. Începând cu lanțul v3.2.8, retenția implicită pentru datele postate este de 648.000 de blocuri (maximum 25.920.000) și nu este niciodată mai scurtă decât fereastra de contestare. După curățare, datele brute ale blob-ului sunt eliminate, în timp ce metadatele commitment-ului sunt reținute, astfel încât commitment-ul istoric rămâne verificabil chiar dacă byte-urile nu mai sunt stocate on-chain.

Dimensiunea maximă a blob-ului și fereastra de reținere sunt guvernate de parametrii live ai modulului. Interoghează-i înainte de a proiecta în jurul oricărei limite specifice:

```bash
qorechaind query rdk config
```

Metadatele blob-ului (nu și octeții) pot fi citite prin REST la `/qorechain/rdk/v1/blob/{rollup_id}/{blob_index}`, pe care îl servesc ambele rețele; acestea includ `expires_at_height`.

---

## DA Celestia (IBC către Celestia)

DA Celestia **nu este implementat**. Un rollup al cărui backend DA este `celestia` nu poate posta date (modulul întoarce o eroare). Designul planificat publică disponibilitatea datelor prin IBC către **Celestia**, o rețea DA modulară dedicată, ancorând în continuare settlement-ul pe QoreChain; pe mainnet nu este deschis niciun canal IBC, iar canalele deschise pe testnet (zece, verificat la 11 decembrie 2026) sunt canale de transfer de tokenuri (`ics20-1`), nu canale de disponibilitate a datelor (vezi [Arhitectura Bridge](/architecture/bridge-architecture)). Folosește `native`.

---

## Both (redundanță)

Backend-ul `both` este menit să scrie atât în **native, cât și în Celestia împreună**. Astăzi `both` se comportă exact ca `native`: este stocată doar copia native, iar jumătatea Celestia este omisă cu un avertisment în jurnal. Nu o trata ca pe două copii independente.

---

## Alegerea unui backend

| Dacă vrei... | Alege |
| -------------- | ------ |
| Cea mai simplă opțiune, complet on-chain, care moștenește securitatea QoreChain | **`native`** |
| Să descarci DA către un strat modular dedicat | **`celestia`** — neimplementat |
| Redundanță între două stocări | **`both`** — la fel ca `native` astăzi |

Pentru modul în care DA se încadrează în imaginea mai largă a settlement-ului, vezi **[Prezentarea generală a rollup-urilor](/rollups/overview)**. Pentru referința modulului de nivel inferior, vezi pagina **[Rollup Development Kit](/architecture/rollup-development-kit)**.
