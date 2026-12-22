---
slug: /developer-guide/cross-vm-interoperability
title: Interoperabilitate între VM-uri
sidebar_label: Interoperabilitate între VM-uri
sidebar_position: 5
---

# Interoperabilitate între VM-uri

QoreChain rulează trei mașini virtuale: EVM, QoreChain Native (runtime-ul CosmWasm) și SVM. Modulul `x/crossvm` și precompile-ul punții CrossVM permit unui apelant de pe una dintre ele să apeleze cod pe alta. Nu există toate direcțiile, iar răspunsul diferă între cele două rețele, așa că începe cu tabelul de mai jos.

## Cine poate apela ce {#who-can-call-what}

**Mainnet `qorechain-vladi` (versiunea v3.3.0):** nu se poate face niciun apel între VM-uri. Căile de apel sunt incluse în v3.3.0 și se deschid pe mainnet pas cu pas prin guvernanță; deocamdată niciuna nu este deschisă. `MsgCrossVMCall` este oprit de circuit breaker, precompile-ul punții CrossVM nu este activ, lista de permisiuni a punții este goală, iar lane-ul SVM este închis (verificat prima dată la 11 decembrie 2026 pe v3.2.10, încă închis după aplicarea v3.3.0 la 22 decembrie 2026).

**Testnet `qorechain-diana` (versiunea v3.3.0, din 8 decembrie 2026):** direcțiile adăugate de v3.3.0 sunt marcate. Ele au fost citite din regulile versiunii și din comutatoarele de funcționalități live la 11 decembrie 2026, iar pentru această pagină nu a fost trimisă nicio tranzacție prin ele.

| Apelant | Către QoreChain Native | Către EVM | Către SVM |
| ------- | ---------------------- | --------- | --------- |
| Contract EVM | Da, prin precompile-ul `0x0901`, contracte din lista de permisiuni | Același lane | Da, prin `0x0901`, programe din lista de permisiuni |
| Cont EVM | Da, prin `0x0901`, contracte din lista de permisiuni | Același lane | Da, prin `0x0901`, programe din lista de permisiuni, cu o fereastră EVM **și** o fereastră SVM |
| Cont nativ (adresă de 20 de octeți) | Da, cu `MsgCrossVMCall` | Da, cu `MsgCrossVMCall` | Da, cu `MsgCrossVMCall` |
| Contract QoreChain Native | Același lane | Da, cu `MsgCrossVMCall` | Da, cu `MsgCrossVMCall` (din v3.3.0) |
| Program SVM | Doar programele enumerate de guvernanță (din v3.3.0); **niciunul enumerat** | La fel ca pentru QoreChain Native | Același lane |

* **Lista de permisiuni a guvernanței se aplică precompile-ului.** Ea limitează la ce poate ajunge lane-ul EVM prin `0x0901`. Un cont care își semnează propriul `MsgCrossVMCall` nu este limitat de această listă.
* **Un contract QoreChain Native poate apela în SVM începând cu v3.3.0.** Semnează pe partea SVM ca o adresă derivată pentru acel contract și ca nimic altceva.
* **Programele SVM apelează celelalte două lane-uri doar dacă guvernanța le enumeră** în `svm_outbound_programs`. La 11 decembrie 2026 lista era goală, deci niciun program SVM nu putea. Puntea nu are o cale în coadă către SVM.
* **Un apel nativ în SVM** trebuie să fie mesajul propriu al contului: este refuzat când alt cont îl trimite în baza unei permisiuni authz. Nu poate transporta fonduri și este refuzat cât timp lane-ul SVM sau mesajele sale sunt oprite de circuit breaker. Observat pe testnet la 23 noiembrie 2026: un apel în programul Memo (tranzacția `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, înălțimea 10.632.139, cod 0).
* **Reintrare.** Începând cu v3.3.0 pe testnet, un contract QoreChain Native la care s-a ajuns prin `0x0901` poate apela înapoi în EVM; înainte de acea versiune, în EVM se putea intra o singură dată într-un lanț de apeluri. Un apel în propriul lane al apelantului este refuzat.

---

:::note
Endpoint-urile de mai jos folosesc implicit un nod local. Pe mainnet, folosește endpoint-urile RPC **`qorechain-vladi`** (Cosmos RPC **26657**, EVM JSON-RPC **8545**); testnet-ul este **`qorechain-diana`**.
:::

---

## Căi {#paths}

| Cale             | De la și către  | Sincronizare     | Mecanism                        |
| ---------------- | --------------- | ---------------- | ------------------------------- |
| **Precompile**   | EVM către QoreChain Native sau SVM | Aceeași tranzacție | Precompile la `0x0000...0901` (doar testnet) |
| **Mesaj, implicit** | Conturi native și contracte QoreChain Native, ca în tabelul de mai sus | Aceeași tranzacție | `MsgCrossVMCall`; un eșec anulează întreaga tranzacție |
| **Mesaj, în coadă** | `MsgCrossVMCall` cu `async` setat; indisponibil de la puntea EVM către SVM | Blocul următor (sau mai târziu) | Mesajul așteaptă în coadă |

---

## Calea sincronă (EVM către QoreChain Native) {#synchronous-path-evm-to-qorechain-native}

Calea sincronă folosește un **precompile** EVM la adresa `0x0000000000000000000000000000000000000901`. Este conceput pentru a permite contractelor Solidity să apeleze contracte QoreChain Native și să primească un răspuns în cadrul aceleiași tranzacții.

:::warning Inactiv pe mainnet; activ pe testnet, cu listă de permisiuni
Precompile-ul CrossVM bridge **nu este activ** pe `qorechain-vladi`: un apel către `0x…0901` reușește acolo și întoarce date goale. Pe `qorechain-diana` se află în lista `active_static_precompiles`. Precompile-ul refuză un `STATICCALL`, contorizează apelul imbricat din gazul cadrului apelant și îl jurnalizează, astfel încât un revert EVM anulează și cealaltă parte, ajunge numai la ținte aflate pe lista aprobată și respectă circuit breaker-ul cross-VM. Rulează numai acolo unde o propunere de guvernanță l-a adăugat în lista activă, adică doar pe testnet. Pe mainnet, care rulează v3.3.0, precompile-ul și apelurile cross-VM rămân oprite până când guvernanța le deschide. Exemplul de mai jos este structura pe care o decodează nodul; pe testnet poate fi apelat în limitele listei aprobate (secțiunea următoare). Vezi [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
:::

### Exemplu Solidity

Nodul decodifică intrarea precompile-ului ca un selector de 4 octeți urmat de argumentele codificate ABI ale `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (selector `0x3c11078c`). Un contract care vrea ca ținta să îl poată apela înapoi în aceeași tranzacție folosește în schimb `executeCrossVMCallWithCallback(uint8,string,bytes)` (selector `0xe152b7a0`, aceleași argumente și același rezultat); setarea bitului `0x80` pe `targetVM` cu selectorul vechi (`0x81`, `0x82`) este refuzată. Vezi [Apeluri cross-VM cu callback](/developer-guide/cross-vm-callback). `targetVM` este `1` pentru un contract QoreChain Native (QoreChain Native este runtime-ul CosmWasm) și `2` pentru un program SVM (testnet, vezi [EVM către SVM](#evm-to-svm)); `0` este EVM, pe care puntea îl refuză ca țintă. Pentru o țintă QoreChain Native, `targetContract` este adresa bech32 a contractului ca șir, iar `payload` este mesajul de execuție al contractului ca octeți JSON UTF-8. Începând cu v3.2.5, precompile-ul returnează răspunsul țintei ca `abi.encode(bytes)`; decodează-l cu `abi.decode(ret, (bytes))`.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CrossVMCaller {
    address constant CROSSVM = 0x0000000000000000000000000000000000000901;
    uint8 constant TARGET_QORECHAIN_NATIVE = 1;

    function callQoreChainNative(string calldata contractAddr, bytes calldata executeMsg)
        external
        returns (bytes memory)
    {
        bytes memory data = abi.encodeWithSignature(
            "executeCrossVMCall(uint8,string,bytes)",
            TARGET_QORECHAIN_NATIVE,
            contractAddr,
            executeMsg
        );
        (bool ok, bytes memory ret) = CROSSVM.call(data);
        require(ok, "cross-VM call failed");
        // While the precompile is not active, the call succeeds with empty data
        // and nothing executes; treat an empty reply as a failure.
        require(ret.length > 0, "cross-VM precompile not active or empty reply");
        return abi.decode(ret, (bytes));
    }
}
```

Aceasta este structura pe care o decodifică nodul; este aceeași structură pe care o construiește encoderul `@qorechain/rdk`, iar contractul de mai sus corespunde șablonului de pornire din [Multi-VM](/rollups/multi-vm). Până la v3.3.0, fondurile nu pot fi atașate prin precompile; pe testnet, începând cu v3.3.0, QOR trimis odată cu un apel către o țintă QoreChain Native devine fondurile apelului (doar uqor întreg) (calea prin mesajul `MsgCrossVMCall` acceptă `--funds`). Exemplul nu poate face nimic pe mainnet astăzi, deoarece precompile-ul nu este activ acolo. Pe testnet funcționează în limitele listei de permisiuni descrise în continuare; contractul de exemplu în sine nu a fost implementat pentru această pagină, apelul de mai jos a fost făcut direct cu `eth_call`.

Acolo unde este activ, precompile-ul execută imediat contractul QoreChain Native și returnează rezultatul. (Helperul `encodeCrossVmCalldata` din `@qorechain/rdk`, disponibil din 0.6.0, construiește calldata; vezi [Multi-VM](/rollups/multi-vm).) Cost de gaz: **50.000 de bază + 4 per octet de intrare + costul execuției**.

### Lista de permisiuni pe testnet {#testnet-allowlist}

Pe `qorechain-diana`, precompile-ul ajunge doar la țintele din lista de permisiuni a punții, pe care o întreține guvernanța testnet-ului. `GET /qorechain/crossvm/v1/params` le listează în `bridge_allowed_targets`: contractele QoreChain Native ca `cosmwasm:qor1...`, iar programele SVM ca `svm:<program>`. Lista se schimbă prin propuneri de guvernanță, așa că citește-o în direct. La 11 decembrie 2026 conținea opt contracte QoreChain Native și un program SVM, programul System (`svm:11111111111111111111111111111111`).

Două cereri `eth_call` doar pentru citire către `0x…0901`, cu `executeCrossVMCall(1, target, 0x7b7d)`, rulate pe 7 noiembrie 2026, arată cele două rezultate:

* **Țintă în afara listei de permisiuni:** se anulează cu `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted`.
* **Țintă din lista de permisiuni:** apelul ajunge la contract (nodul raportează eroarea proprie a contractului pentru mesajul gol `{}`: `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

Pe mainnet, precompile-ul (`0x…0901`) și apelurile cross-VM rămân **dezactivate**, iar lista de permisiuni este goală.

### EVM către SVM (testnet) {#evm-to-svm}

Începând cu v3.2.10, un contract sau un cont EVM de pe testnet poate apela un program SVM din lista de permisiuni prin `0x0901`, cu `targetVM` `2`.

* **Cum se apelează.** Un `CALL` simplu, fără valoare; `STATICCALL` și `DELEGATECALL` sunt refuzate. Apelul rulează în aceeași tranzacție, iar un revert EVM anulează efectul său pe partea SVM.
* **Cine semnează pe partea SVM.** Un contract acționează ca propria sa adresă SVM canonică și poate marca drept semnatar doar acea adresă.
* **Un cont fără cod** (inclusiv unul cu o delegare EIP-7702) are nevoie atât de o [fereastră EVM](/developer-guide/evm-window-reference) care listează `0x0901`, cât și de o [fereastră SVM](/developer-guide/svm-testnet-v329) care admite programul și are un buget de punte. Bugetul de punte se setează când contul deschide chiar el fereastra SVM (`qorechaind tx pqc open-svm-window` cu `--bridge-max-txs` și `--bridge-max-value`); o fereastră deschisă fără el, sau înainte de v3.2.10, nu are niciunul. Bugetul on-behalf nu este folosit niciodată pentru aceasta.
* **Fixarea programelor.** O intrare din lista de permisiuni fixează hash-ul codului programului și slotul de deployment, cu excepția cazului în care doar guvernanța poate actualiza programul. Programele care folosesc ABI-ul vechi (legacy) sunt refuzate.
* **Taxe.** Un apel reușit plătește taxa fixă SVM (1.400 uqor implicit) și o taxă per octet pentru răspuns, pe lângă gazul EVM.
* **Circuit breaker.** Apelul este refuzat cât timp `MsgCrossVMCall`, `MsgExecuteProgram` sau `MsgSolanaTransaction` este oprit.

Observat pe testnet: de la un contract, tranzacția `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584` (înălțimea 10.657.956); de la un cont cu ambele ferestre, tranzacția `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba` (înălțimea 10.657.933).

### Ce schimbă v3.2.7 pentru apelurile cross-VM {#v327}

Acestea se aplică pe testnet din 6 noiembrie 2026 și pe mainnet din 12 noiembrie 2026 (apelul cross-VM în sine rămâne dezactivat pe mainnet, deci acolo contează doar dacă este pornit):

* Un apel care eșuează în VM-ul țintă eșuează acum curat: este eșecul acelui apel, iar coada continuă cu mesajul următor.
* Țintele malformate sunt refuzate la momentul trimiterii, cu codul 5 în codespace-ul `crossvm`.
* Un apel cross-VM nu mai poate viza o adresă de precompile EVM.

---

## Calea prin mesaj (`MsgCrossVMCall`)

Conturile native și contractele QoreChain Native fac apeluri între VM-uri cu mesajul `MsgCrossVMCall`. Chain-ul determină lane-ul sursă pornind de la expeditor, așa că mesajul conține doar VM-ul țintă, contractul țintă, payload-ul și fondurile opționale. Implicit, apelul se execută imediat în cadrul tranzacției, iar întreaga tranzacție este anulată dacă ținta eșuează. Cu flag-ul `async`, mesajul este pus în coadă și tratat de trecerea cozii de end-block a modulului într-un bloc ulterior (vezi ciclul de viață de mai jos). După cum s-a menționat mai sus, acest mesaj este oprit pe mainnet.

### CLI

`tx crossvm call` primește VM-ul țintă (`evm`, `cosmwasm` sau `svm`) și contractul țintă ca argumente poziționale, cu payload-ul în hex. CLI-ul nu cere VM-ul sursă: chain-ul deduce lane-ul apelantului din stare și ignoră câmpul declarat (CLI-ul completează o valoare provizorie pentru ca mesajul să treacă de propria validare):

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

Alte flag-uri: `--funds <coins>` (doar pentru ținte QoreChain Native) și `--async` pentru a pune apelul în coadă în loc să fie executat acum. Semnează și transmite `tx.json` cu `tx pqc cosign` (vezi [Semnare post-cuantică](/developer-guide/post-quantum-signing)); pragul taxei este de 0.1 uqor per gaz. Un apel către propriul lane al apelantului este refuzat (începând cu v3.2.3). Pentru direcțiile care există, vezi [Cine poate apela ce](#who-can-call-what).

### Payload pentru un program SVM {#svm-payload}

Pentru ținta `svm`, payload-ul nu este transmis programului așa cum este. Acesta enumeră conturile pe care programul le poate folosi, apoi datele instrucțiunii:

| Parte | Dimensiune |
| --- | --- |
| Numărul de conturi | 8 octeți, big-endian |
| Pentru fiecare cont: adresa, apoi indicatorii (`1` semnatar, `2` cu drept de scriere) | 32 + 1 octeți |
| Lungimea datelor | 8 octeți, big-endian |
| Datele instrucțiunii | atâția octeți câți spune lungimea |

Niciun cont și datele `hello` dau `0000000000000000` + `0000000000000005` + `68656c6c6f`:

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

Un payload care nu respectă această structură, de exemplu cu o lungime greșită a datelor sau cu octeți rămași în plus, este refuzat cu codul 15 (`invalid instruction data`).

:::caution Dezactivat pe mainnet
`MsgCrossVMCall` este oprit pe mainnet de circuit breaker, deci comanda nu poate reuși acolo astăzi. (Binarele de release anterioare v3.2.3 construiau și un mesaj care nu trecea de propria validare, deoarece VM-ul sursă era gol; binarele ulterioare corectează acest lucru.) Pe testnet mesajul este activat, iar lane-ul SVM este deschis, în limitele regulilor din [Cine poate apela ce](#who-can-call-what).
:::

---

## Ciclul de viață al unui mesaj {#message-lifecycle}

Fiecare mesaj între VM-uri aflat în coadă trece printr-un set definit de stări:

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| Stare         | Descriere                                                 |
| ------------- | --------------------------------------------------------- |
| **Submitted** | Mesaj acceptat în coadă                                   |
| **Pending**   | În așteptarea execuției în următoarea trecere EndBlocker  |
| **Executed**  | Contractul țintă a fost apelat cu succes; răspuns înregistrat |
| **Failed**    | Execuția contractului țintă a fost anulată (revert); eroare înregistrată |
| **Timed Out** | Mesajul a depășit `queue_timeout_blocks` fără execuție    |

Începând cu v3.2.3, un apel din coadă care eșuează este anulat în întregime: rămâne doar înregistrarea sa `Failed`, iar fondurile atașate unui apel QoreChain Native eșuat nu mai sunt mutate în contract. Cât timp modulul este dezactivat sau `MsgCrossVMCall` este oprit de circuit breaker, coada **nu este executată**: mesajele din coadă rămân în așteptare și expiră la termenul lor, cu excepția cazului în care comutatorul este ridicat mai întâi.

### Apeluri asincrone către CosmWasm (v3.2.8) {#async-calls}

Începând cu release-ul v3.2.8 (pe ambele rețele; pe mainnet `MsgCrossVMCall` este deocamdată în pauză), un apel asincron către CosmWasm este plătit în avans și pus în coadă cu limite:

| Câmp `MsgCrossVMCall` | Semnificație |
| --------------------- | ------------ |
| `async_gas_limit` (8)  | Unitățile de gas de contract pe care le rezervați pentru apelul din coadă (implicit 500.000) |
| `async_max_factor` (9) | Cel mai mare factor de congestie pe care îl acceptați pentru el (implicit 4x); apelul este refuzat dacă factorul în vigoare este mai mare |

- **Escrow.** Expeditorul plătește în avans unități de gas x factor x preț de gas într-un cont escrow. La valorile implicite, aceasta înseamnă 500.000 x 4 x 0,1 uqor, aproximativ 0,2 QOR. Ce nu folosește apelul este returnat când rulează.
- **Taxa pentru locul în coadă.** Punerea unui apel în coadă plătește și o mică taxă de loc.
- **Cel mult 100 de apeluri în așteptare per expeditor.** Un apel suplimentar este refuzat până când unul se termină sau expiră.
- **Apelurile eșuate sunt taxate.** Un apel care eșuează plătește totuși munca efectuată.
- **Apeluri grele:** măriți `async_gas_limit` și `async_max_factor` pentru contractele care încarcă cod mare; un contract de dimensiunea unui cw721 nu încape în valorile implicite la primul său apel dintr-un bloc.
- **Din cod.** SDK 0.14.0 primește ambele câmpuri în fiecare limbaj (TypeScript: `asyncGasLimit` și `asyncMaxFactor`, cu `validateCrossVmAsyncGas` care le verifică; `asyncMaxFactor` este în milionimi, deci 1.000.000 înseamnă 1x). Returnează, de asemenea, fiecare pagină a interogării paginate pentru apelurile în așteptare. Nu a fost rulat pe testnet.

---

## Parametri

| Parametru              | Valoare      | Descriere                                      |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | Comutator la nivel de modul (mesajul de apel în sine este oprit separat pe mainnet) |
| `max_message_size`     | 65.536 octeți | Dimensiunea maximă a payload-ului per mesaj   |
| `max_queue_size`       | 1.000        | Numărul maxim de mesaje în așteptare în coadă  |
| `queue_timeout_blocks` | 100          | Blocuri înainte ca un mesaj neprocesat să expire |

---

## Evenimente

Modulul `x/crossvm` emite următoarele evenimente:

| Eveniment          | Atribute                                                            | Descriere                             |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | Mesaj nou între VM-uri trimis         |
| `crossvm_response` | `message_id`, `status` și `error` la un apel eșuat              | Mesaj executat (succes sau eșec)      |
| `crossvm_timeout`  | `message_id`                                                        | Mesaj expirat fără execuție           |

Abonează-te la evenimente prin WebSocket:

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## Interogarea mesajelor

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# List pending messages (from v3.2.8 one page of at most 100; follow the next key for more)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **Doar testnet pe endpoint-urile publice:** la 29 noiembrie 2026, endpoint-ul EVM public al testnet-ului servea namespace-ul `qor_`, iar endpoint-ul EVM public de mainnet a returnat `-32601` (metodă negăsită). Vezi [namespace-ul `qor_`](/api-reference/json-rpc-qor_-namespace).

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getCrossVMMessage",
    "params": ["<message-id>"],
    "id": 1
  }'
```

### Formatul răspunsului

```json
{
  "message_id": "crossvm-00000042",
  "source_vm": "cosmwasm",
  "target_vm": "evm",
  "target_contract": "0x1234...abcd",
  "sender": "qor1sender...",
  "payload": "...",
  "status": "executed",
  "result": "0x...",
  "created_height": 12345,
  "executed_height": 12346
}
```

---

## Considerații de proiectare

**Atomicitate:** Un apel sincron este atomic: dacă oricare parte eșuează, întreaga tranzacție este anulată. Un apel prin precompile este jurnalizat împreună cu cadrul EVM, astfel încât un revert în contractul apelant anulează și partea QoreChain Native sau SVM; precompile-ul este activ doar pe testnet. Apelurile asincrone **nu sunt atomice** între blocuri; proiectează-ți contractele astfel încât să gestioneze cu eleganță stările `Failed` și `Timed Out`.

**Ordonare:** Mesajele din coadă sunt procesate FIFO în cadrul fiecărei treceri EndBlocker. Nu există o ordonare garantată între diferitele VM-uri sursă.

**Codificarea payload-ului:** Formatul payload-ului depinde de VM-ul țintă:

* **Ținte EVM:** apeluri de funcții codificate ABI
* **Ținte QoreChain Native:** mesaje execute codificate JSON
* **Ținte SVM:** o instrucțiune cu conturile ei, împachetată astfel: numărul de conturi (8 octeți, big-endian), apoi pentru fiecare cont adresa sa de 32 de octeți și un octet de flag-uri (1 semnatar, 2 scriere), apoi lungimea datelor instrucțiunii (8 octeți, big-endian) și datele. Doar adresa SVM proprie a apelantului poate fi marcată ca semnatar, iar octeții în plus de la final sunt refuzați.

---

## Pașii următori

* [Precompile EVM](/developer-guide/evm-precompiles) — Starea precompile-ului sincron CrossVM și a celorlalte precompile-uri planificate
* [Dezvoltare EVM](/developer-guide/evm-development) — Dezvoltare Solidity pe QoreChain
* [Dezvoltare QoreChain Native](/developer-guide/cosmwasm-development) — Dezvoltare de contracte Rust/Wasm
* [Dezvoltare SVM](/developer-guide/svm-development) — Implementarea programelor BPF
