---
slug: /developer-guide/svm-development
title: Dezvoltare SVM
sidebar_label: Dezvoltare SVM
sidebar_position: 4
---

# Dezvoltare SVM

QoreChain include un mediu de execuție **Solana Virtual Machine (SVM)**, care permite dezvoltatorilor să implementeze și să execute programe SBF/BPF folosind uneltele Solana cu care sunt deja obișnuiți. Modulul SVM expune o interfață JSON-RPC compatibilă cu Solana pe **portul 8899**, pe care `qorechaind start` o pornește automat (vezi [Server JSON-RPC](#json-rpc-server) mai jos).

:::note
Comenzile de mai jos folosesc rețeaua mainnet **`qorechain-vladi`** (lansată prima dată la 7 iunie 2026; primul bloc al lanțului actual la 29 iunie 2026), care rulează versiunea de nod **v3.3.0** din 22 decembrie 2026 (propunerea de guvernanță 22, înălțimea 4.881.500; v3.2.10 din 9 decembrie 2026, propunerea de guvernanță expedited 21, înălțimea 4.653.500; v3.2.9 din 26 noiembrie 2026, propunerea de guvernanță 18, înălțimea 4.420.000; v3.2.8 din 18 noiembrie 2026; v3.2.7 din 12 noiembrie 2026; v3.2.6 din 4 noiembrie 2026; v3.2.5 din 29 octombrie 2026, v3.2.4 din 23 octombrie 2026). Înlocuiți cu `--chain-id qorechain-diana` pentru testnet, care rulează v3.3.0 (din 8 decembrie 2026; v3.2.10 din 24 noiembrie, v3.2.9 din 20 noiembrie, v3.2.8 din 12 noiembrie, v3.2.4 din 19 octombrie 2026). **Tranzacțiile SVM sunt deschise pe testnet** (propunerea de guvernanță 37) și **oprite pe mainnet**, așa că comenzile `tx svm` de pe această pagină pot reuși doar pe testnet; pentru parcursul complet pe testnet vezi [SVM pe testnet (v3.2.9)](/developer-guide/svm-testnet-v329).
:::

---

:::note Starea lane-ului SVM
Pe testnet-ul **`qorechain-diana`**, lane-ul SVM este **deschis** din propunerea de guvernanță 37 (12 noiembrie 2026), iar versiunea v3.2.9 a adăugat tranzacțiile Solana pe lanț și ferestrele SVM: vezi [SVM pe testnet](/developer-guide/svm-testnet-v329). Pe mainnet-ul **`qorechain-vladi`** lane-ul este **oprit**: orice tranzacție `x/svm` de acolo returnează `code 11, "SVM module is disabled"`. Citește `GET /qorechain/svm/v1/params` și verifică `enabled` înainte să construiești.
:::

## Prezentare generală

Modulul `x/svm` oferă:

* **QOR nativ ca activ SVM de prim rang** — soldul unificat al contului, vizibil în lamporți
* Implementare și execuție de programe SBF/BPF
* Creare și gestionare de conturi de date
* Un endpoint JSON-RPC compatibil cu Solana
* Corespondență bidirecțională de adrese între formatele de adrese QoreChain și Solana
* Măsurare a bugetului de calcul și economie de stocare bazată pe chirie

---

## QOR nativ pe interfața SVM {#native-qor}

Începând cu versiunea de chain **v3.1.82**, interfața SVM este o **interfață native-QOR de prim rang**, nu un sold separat de tip sandbox. Soldul unic unificat al contului — aceiași bani vizibili ca `uqor` pe interfața Cosmos și ca wei cu 18 zecimale pe EVM — apare pe partea SVM în **lamporți** (9 zecimale):

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** returnează QOR-ul nativ al contului (în lamporți).
* **`getSignaturesForAddress`** returnează istoricul de tranzacții care implică o adresă — utilizabil pentru detectarea depunerilor cu uneltele standard Solana.
* **Transferurile din System Program mută QOR nativ** — o instrucțiune de transfer în stil Solana mută aceiași bani pe care i-ar muta un `MsgSend` Cosmos sau un transfer EVM.
* **Forma adresei SVM** — adresa SVM a unui cont este cei 20 de bytes ai contului, completați la dreapta până la 32 de bytes și codificați base58. Toate cele trei forme de adresă (`qor1...`, `0x...`, base58) se referă la același cont.

**Release v3.2.8 (testnet din 12 noiembrie 2026, mainnet din 18 noiembrie 2026).** Upgrade-ul a închis lane-ul SVM pe `qorechain-diana` (scrierile SVM au eșuat, `MsgRegisterSVMPQCKey` a fost refuzat, iar JSON-RPC SVM a refuzat metodele de scriere pe id-urile de chain publice), până când propunerea de guvernanță 37 l-a redeschis acolo. Pe mainnet, lane-ul este oprit (`enabled` `false`, verificat la 29 noiembrie 2026). Clienții ar trebui să citească starea lane-ului din parametrii modulului SVM (`enabled`) înainte de a oferi acțiuni SVM.

Endpoint-urile publice (`https://svm.qore.host`, `https://svm-testnet.qore.host`) servesc citiri. Un gateway retransmite `sendTransaction` doar când are o cheie de relayer setată. Pentru modurile de a trimite pe testnet fără gateway-ul public (trimiți tu însuți tranzacția purtătoare sau rulezi propriul nod pe portul 8899), vezi [SVM pe testnet](/developer-guide/svm-testnet-v329#relay). Pe mainnet lane-ul este oprit.

---

## Server JSON-RPC {#json-rpc-server}

Serverul JSON-RPC compatibil cu Solana este **pornit de `qorechaind start`** și este **activat implicit**. Este configurat printr-o secțiune `[svm-rpc]` în `app.toml`:

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

Valorile implicite sunt `enable = true` și `address = "127.0.0.1:8899"`, astfel încât un nod pornit recent servește deja interfața JSON-RPC Solana pe portul 8899 — `@solana/web3.js` se conectează la `http://127.0.0.1:8899` fără configurări suplimentare. `getVersion` raportează `1.18.0-qorechain`, iar `getBalance` / `getAccountInfo` returnează conturi SVM live, de pe chain.

| Proprietate      | Valoare                     |
| ------------- | ------------------------- |
| URL implicit   | `http://127.0.0.1:8899`   |
| Activat       | Da, implicit           |
| Pornit de    | `qorechaind start`        |
| Compatibilitate | JSON-RPC Solana (subset)  |
| `getVersion`  | `1.18.0-qorechain`        |

### Metode suportate

| Metodă                              | Descriere                               |
| ----------------------------------- | ----------------------------------------- |
| `getAccountInfo`                    | Preia datele contului și soldul în lamporți |
| `getBalance`                        | Obține soldul contului în lamporți (QOR nativ) |
| `getSignaturesForAddress`           | Istoricul tranzacțiilor pentru o adresă        |
| `getSlot`                           | Numărul slotului curent                     |
| `getMinimumBalanceForRentExemption` | Soldul minim pentru o dimensiune de date dată     |
| `getVersion`                        | Informații despre versiunea runtime-ului SVM        |
| `getHealth`                         | Verificare de sănătate pentru endpoint-ul SVM         |
| `getGenesisHash`                    | Genesis hash-ul clusterului (din v3.2.7: testnet din 6 noiembrie 2026, mainnet din 12 noiembrie 2026; base58) |

De la v3.2.9, serverul implementează și setul mai larg de metode Solana; vezi [JSON-RPC compatibil Solana](/api-reference/json-rpc-solana-compatible).

**Identitatea clusterului (v3.2.7).** Wallet-urile care urmează Wallet Standard au nevoie de o identitate stabilă a clusterului. Începând cu versiunea v3.2.7 (testnet din 6 noiembrie 2026, mainnet din 12 noiembrie 2026), nodul servește genesis hash-ul clusterului și ID-ul său de lanț Wallet Standard. Pe testnet, pe 7 noiembrie 2026, `GET /qorechain/svm/v1/cluster_info` a răspuns cu `chain_id` `qorechain-diana`, un `genesis_hash`, un `caip2_chain_id` (`solana:` urmat de primele 32 de caractere ale genesis hash-ului) și `execution_enabled` `false`, iar `getGenesisHash` pe `https://svm-testnet.qore.host` a returnat același genesis hash. Hash-ul este derivat din chain id, nu dintr-un cluster Solana real. La acea dată, execuția SVM era oprită pe ambele rețele; astăzi este deschisă pe testnet și oprită pe mainnet. Ruta însăși doar identifică clusterul. Pe 12 noiembrie 2026, aceeași rută pe mainnet a răspuns cu `200`, cu `chain_id` `qorechain-vladi`, propriul genesis hash și `execution_enabled` `false`.

---

## Implementarea și interacțiunea cu programe

:::info
**Execuție SBF modernă.** Motorul de execuție SVM a fost modernizat pe **solana-sbpf 0.21.1**, astfel încât programele SBF compilate recent cu toolchain-ul Solana curent (**platform-tools v1.53 / agave 4.x**) atât **se implementează, cât și rulează** pe QoreChain — execuția este complet suportată, nu doar implementarea. Programele construite fie cu `cargo build-sbf --arch v0`, fie cu `--arch v3` sunt suportate.
:::

1. **Implementarea unui program SBF** — Compilați programul Solana într-un obiect partajat SBF cu platform-tools-ul curent (v1.53 / agave 4.x), apoi implementați-l pe QoreChain:

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   Pe o rețea unde lane-ul este activat, fiecare comandă `tx svm` este o tranzacție pe lane-ul Cosmos: semnați și difuzați `tx.json` cu `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` și setați o limită de gaz explicită, cu un comision de cel puțin gaz × 0.1 uqor. Răspunsul tranzacției include **ID-ul programului** în format base58.

2. **Executarea unei instrucțiuni** — Apelați un program BPF de pe chain cu date de instrucțiune:

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parametru           | Format            | Descriere                    |
   | ------------------- | ----------------- | ------------------------------ |
   | `program-id-base58` | Șir base58     | Adresa programului implementat |
   | `data-hex`          | Bytes codificați hex | Date de instrucțiune serializate    |

3. **Crearea unui cont de date** — Programele au adesea nevoie de conturi pentru a stoca starea. Creați unul cu o dimensiune și un proprietar specificate:

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parametru      | Descriere                                        |
   | -------------- | -------------------------------------------------- |
   | `owner-base58` | Programul care deține acest cont (base58)        |
   | `space`        | Dimensiunea câmpului de date în bytes                    |
   | `lamports`     | Soldul inițial (trebuie să atingă minimul de scutire de chirie) |

   Interogați soldul minim scutit de chirie pentru o dimensiune dată:

   ```bash
   # RPC: getMinimumBalanceForRentExemption
   curl -X POST http://localhost:8899 \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getMinimumBalanceForRentExemption",
       "params": [1024]
     }'
   ```

4. **Folosind @solana/web3.js** — SDK-ul JavaScript Solana funcționează direct cu endpoint-ul SVM QoreChain:

   ```javascript
   import { Connection, PublicKey } from "@solana/web3.js";

   const connection = new Connection("http://127.0.0.1:8899");

   // Check health
   const health = await connection.getHealth();
   console.log("SVM health:", health);

   // Get slot
   const slot = await connection.getSlot();
   console.log("Current slot:", slot);

   // Get account info
   const pubkey = new PublicKey("YourBase58ProgramId...");
   const accountInfo = await connection.getAccountInfo(pubkey);
   console.log("Account data:", accountInfo);

   // Get balance
   const balance = await connection.getBalance(pubkey);
   console.log("Balance (lamports):", balance);
   ```

---

## Corespondența adreselor

QoreChain menține o **corespondență bidirecțională de adrese** între adresele Bech32 native (`qor1...`) și adresele base58 în stil Solana:

| Direcție     | Exemplu                                                    |
| ------------- | ---------------------------------------------------------- |
| Nativ către SVM | `qor1abc...xyz` corespunde unei adrese base58 deterministe     |
| SVM către nativ | Adresele de program base58 corespund înapoi echivalentelor `qor1...` |

Corespondența este deterministă și gestionată de modulul `x/svm`. Ambele reprezentări se referă la același cont subiacent.

---

## Modelul de chirie

Modulul SVM folosește un **model de stocare bazat pe chirie** pentru a preveni umflarea stării:

| Parametru                  | Valoare      |
| -------------------------- | ---------- |
| Lamporți pe byte pe an | `3,480`    |
| Multiplicator de scutire de chirie  | `2.0`      |
| Frecvența colectării       | La fiecare epocă |

* Conturile care dețin cel puțin `(data_size + 128) * 3480 * 2` lamporți sunt **scutite de chirie** (128 de octeți reprezintă antetul contului) și nu sunt taxate niciodată.
* Conturile **sub** pragul de scutire de chirie sunt taxate cu chirie la fiecare epocă. Dacă soldul ajunge la zero, contul este eliminat.

:::info
**Bună practică:** Alimentați întotdeauna conturile de date peste minimul de scutire de chirie pentru a evita ștergerea neașteptată a contului.
:::

---

## Bugetul de calcul

Fiecare execuție de instrucțiune este măsurată cu unități de calcul:

| Parametru                                | Valoare       |
| ---------------------------------------- | ----------- |
| Unități de calcul maxime pe instrucțiune        | `1,400,000` |
| Adâncime maximă CPI (invocare cross-program) | `4`         |
| Dimensiune maximă a programului         | `10 MB`     |
| Dimensiune maximă a datelor contului    | `10 MB`     |

Programele care depășesc bugetul de calcul sunt oprite, iar tranzacția este anulată.

---

## Rezumat parametri

| Parametru                   | Valoare        |
| --------------------------- | ------------ |
| `max_program_size`          | 10 MB        |
| `max_account_data_size`     | 10 MB        |
| `compute_budget_max`        | 1,400,000 CU |
| `max_cpi_depth`             | 4            |
| `lamports_per_byte_year`    | 3,480        |
| `rent_exemption_multiplier` | 2.0          |
| Port JSON-RPC               | 8899         |

---

## Interoperabilitate cross-VM

Programele SVM apelează EVM sau contractele QoreChain Native doar dacă guvernanța le enumeră (testnet, din v3.3.0); la 11 decembrie 2026 nu era enumerat niciunul. Apelurile în cealaltă direcție, **către** un program SVM, există doar pe testnet:

* un contract sau un cont EVM, prin precompile-ul punții `0x0901`, către un program din lista de permisiuni a guvernanței (vezi [EVM către SVM](/developer-guide/cross-vm-interoperability#evm-to-svm));
* un cont QoreChain Native cu adresă de 20 de octeți, cu `MsgCrossVMCall`.

De la v3.3.0, un contract QoreChain Native poate apela și în SVM cu `MsgCrossVMCall` (testnet). Pe mainnet nu se poate face niciun apel cross-VM, iar lane-ul SVM este oprit. Vezi [Cine poate apela ce](/developer-guide/cross-vm-interoperability#who-can-call-what) pentru tabelul complet și reguli.

---

## Pașii următori

* [Interoperabilitate cross-VM](/developer-guide/cross-vm-interoperability#who-can-call-what) — Ce apeluri cross-VM există, inclusiv apelurile către SVM
* [Dezvoltare EVM](/developer-guide/evm-development) — Contracte inteligente Solidity pe QoreChain
* [Dezvoltare QoreChain Native](/developer-guide/cosmwasm-development) — Contracte WebAssembly bazate pe Rust
