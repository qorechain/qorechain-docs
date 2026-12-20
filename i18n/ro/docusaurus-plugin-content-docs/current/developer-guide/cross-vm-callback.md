---
slug: /developer-guide/cross-vm-callback
title: Apeluri cross-VM cu callback
sidebar_label: Apeluri cross-VM cu callback
---

# Apeluri cross-VM cu callback

Un contract Solidity apelează un contract QoreChain Native sau un program SVM prin precompilarea punții CrossVM de la `0x0000000000000000000000000000000000000901`. Începând cu v3.3.0, precompilarea are un al doilea punct de intrare, `executeCrossVMCallWithCallback`, pentru contractele care vor ca cealaltă parte să le poată apela înapoi în aceeași tranzacție. Această pagină arată când se folosește, cum se construiește payload-ul, plus un contract și un script care au fost rulate pe testnet.

## Unde este activ {#where-live}

| Rețea | Stare |
| --- | --- |
| Testnet `qorechain-diana` (v3.3.0) | Activ acum. Precompilarea `0x0901` este activă și răspunde. Verificat la 21 decembrie 2026 cu o tranzacție reală (mai jos). |
| Mainnet `qorechain-vladi` | Funcția este inclusă în v3.3.0 (aplicată la înălțimea 4,881,500). Apelurile cross-VM din EVM rămân închise pe mainnet până la voturi de guvernanță separate: precompilarea `0x0901` nu este activă, iar lista de permisiuni a punții este goală la upgrade. Inclusă în v3.3.0, se deschide pe mainnet pas cu pas prin guvernanță. |

## Cele două funcții {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

Ambele primesc aceleași argumente și returnează același rezultat. `targetVM` este `1` pentru un contract QoreChain Native și `2` pentru un program SVM. Selectorii sunt primii patru octeți ai hash-ului Keccak-256 al fiecărei semnături; ambii au fost recalculați pentru această pagină.

Diferența este o singură regulă:

* **`executeCrossVMCall`**: contractul apelant este suspendat cât timp rulează apelul. Nimic atins prin punte nu poate intra din nou în el.
* **`executeCrossVMCallWithCallback`**: contractul apelant spune, prin alegerea acestui selector, că poate fi reintrat. Un contract QoreChain Native sau un program SVM la care ajunge apelul îl poate apoi apela înapoi, ca o rulare EVM imbricată în aceeași tranzacție. Utilizări tipice sunt un callback de swap sau un callback de flash loan.

### De ce ar trebui contractele să o aleagă explicit {#why}

Alegerea o face codul propriu al contractului, niciodată apelantul lui. Un contract care transmite alegerea `targetVM` sau a metodei făcută de un apelant către `executeCrossVMCall` nu devine niciodată reintrabil, indiferent ce transmite apelantul.

Vechiul mod de a cere un callback, setarea bitului `0x80` în `targetVM` (deci `0x81` sau `0x82`) la `executeCrossVMCall`, este refuzat: testnet-ul răspunde `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` (apel doar în citire, 21 decembrie 2026). Folosește în schimb noul selector.

### Reguli care se aplică în continuare unui callback {#rules}

Un callback este o rulare EVM imbricată, cu toate regulile reintrării:

* se aplică lista de permisiuni a punții și circuit breaker-ul;
* fereastra EVM a contului apelant trebuie să admită tranzacțiile;
* adâncimea imbricării este limitată la 4, cu un singur cadru cross-VM per contract;
* o rulare imbricată nu se poate autodistruge (self-destruct);
* callback-ul vede storage-ul pe care apelantul l-a scris înainte de apelul prin punte, deci un lacăt de reintrare setat înainte de apel ține, iar apelantul vede ce a scris callback-ul când apelul se întoarce, ca după orice apel reintrant pe Ethereum;
* log-urile rulării imbricate apar în chitanța tranzacției.

Scrie contractul așa cum ai scrie pentru orice apel extern pe Ethereum: actualizează-ți mai întâi starea, ține un lacăt și nu presupune că lumea este neschimbată după apel.

## Payload în funcție de țintă {#payload}

### Țintă QoreChain Native {#payload-native}

`targetContract` este adresa bech32 a contractului (`qor1...`) ca șir. `payload` este mesajul JSON de execute al contractului, ca octeți UTF-8. Fondurile atașate apelului sunt tratate în [valoarea atașată](#value).

### Țintă SVM {#payload-svm}

`targetContract` este programul așa cum îl listează lista de permisiuni (de exemplu programul System `11111111111111111111111111111111`). `payload` este o instrucțiune cu conturile ei, împachetată astfel:

1. numărul de conturi, 8 octeți big-endian;
2. pentru fiecare cont, adresa lui de 32 de octeți urmată de un octet de flag-uri (`1` signer, `2` writable, `3` ambele);
3. lungimea datelor instrucțiunii, 8 octeți big-endian;
4. datele instrucțiunii.

Doar adresa SVM proprie a contractului apelant poate fi marcată ca signer. Un payload cu octeți după date este refuzat. Pe testnet (21 decembrie 2026), două payload-uri malformate trimise programului System (`0x00` și un număr zero urmat de o lungime greșită) au fost refuzate cu `svm error 15: invalid instruction data`. Un apel SVM reușit prin acest selector nu a fost rulat pentru această pagină; vezi [EVM to SVM](/developer-guide/cross-vm-interoperability#evm-to-svm) pentru ferestrele de care are nevoie un cont fără cod și o tranzacție care a reușit cu selectorul mai vechi.

## Cine poate fi apelat {#allowlist}

Nu orice contract poate apela orice contract. Precompilarea ajunge doar la ținte pe care guvernanța le-a pus în lista de permisiuni a punții. Citește-o live:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

La 21 decembrie 2026, lista testnet-ului conținea opt contracte QoreChain Native (`cosmwasm:qor1...`) și programul System (`svm:11111111111111111111111111111111`). O țintă care nu este în listă este refuzată. Pe mainnet lista este goală la upgrade.

## Valoarea atașată {#value}

Un apel simplu nu poartă fonduri. Pe testnet, începând cu v3.3.0, QOR trimis odată cu un apel către o țintă QoreChain Native devine fondurile apelului, doar în `uqor` întregi (calea mesajului `MsgCrossVMCall` primește `--funds`; vezi [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability)). Exemplul de mai jos nu trimite nimic, iar niciun apel cu valoare nu a fost rulat pentru această pagină.

## Rezultatul {#result}

Precompilarea returnează răspunsul țintei ca `abi.encode(bytes)`, deci interfața Solidity declară `returns (bytes memory)`, iar compilatorul îl decodează. Pentru o țintă QoreChain Native, octeții sunt câmpul `data` al răspunsului contractului. Ținta folosită mai jos răspunde cu o înregistrare JSON, pe care contractul a stocat-o, iar scriptul a decodat-o:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender` este contractul apelant, afișat ca adresa lui `qor1...`. Un apel refuzat sau eșuat se întoarce cu un revert cu motiv `Error(string)`, iar un revert oriunde în tranzacția EVM anulează ce a făcut cealaltă parte.

## Apeluri sincrone și puse la coadă {#queued}

Calea prin precompilare este sincronă și atomică: totul se petrece în tranzacția ta. Un apel făcut cu mesajul `MsgCrossVMCall` și flag-ul `async` urmează o cale separată: este pus la coadă și rulează într-un bloc ulterior, deci nu este atomic și nu te poate apela înapoi în aceeași tranzacție. Limitele lui: un payload de mesaj de cel mult 65,536 de octeți (`max_message_size`) și un timeout de 100 de blocuri (`queue_timeout_blocks`), după care un mesaj neprocesat este marcat ca expirat. Citește ambele din `GET /qorechain/crossvm/v1/params`. Vezi [Message Lifecycle](/developer-guide/cross-vm-interoperability#message-lifecycle).

## Contract exemplu {#contract}

Acest contract înregistrează o notă într-un contract QoreChain Native. Setează un lacăt și își actualizează starea înainte de apel. A fost compilat cu Solidity 0.8.24 (Foundry `forge build`, 21 decembrie 2026) și a fost implementat și apelat pe testnet.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

Ținta este contractul `qday-receipts` de pe testnet, al cărui mesaj de execute este `{"record":{"note":"..."}}` (1 până la 140 de caractere). Nu apelează înapoi în EVM, deci această rulare arată apelul și rezultatul, nu un callback propriu-zis. Un callback are nevoie de o țintă care apelează EVM; niciunul dintre contractele din lista de permisiuni nu o face, iar încărcarea de cod este doar prin guvernanță pe testnet, deci un ciclu complet de callback **nu a fost testat** pentru această pagină.

## Rulează-l pe testnet {#run}

Lane-ul EVM admite o tranzacție doar de la un cont care are o cheie post-cuantică înregistrată și o fereastră EVM deschisă. Urmează [Registering and Proving Your Post-Quantum Key](/developer-guide/key-registration) și [fereastra EVM](/developer-guide/evm-development#evm-window) mai întâi. Pentru acest test, fereastra a fost deschisă cu `qorechaind tx pqc open-evm-window 7200 30 100qor`. Folosește o cheie de unică folosință cu câțiva QOR; QOR de testnet nu are valoare. EVM chain ID `9800`, RPC `https://evm-testnet.qore.host`.

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

Cu ethers.js, calldata-ul pentru apelul prin punte se construiește din semnătură:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### Ce s-a întâmplat pe testnet (21 decembrie 2026) {#evidence}

| Pas | Rezultat |
| --- | --- |
| Implementare | Contractul `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, tranzacția `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, înălțimea 12,210,446, gaz folosit 698,768 |
| `record` | Tranzacția `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, înălțimea 12,210,466, stare success. `calls()` a citit 1, iar `lastResult()` conținea înregistrarea JSON arătată mai sus |
| `eth_estimateGas` pentru `record` | 1,012,798 gaz |
| Selectorul vechi cu `targetVM` 129 | Refuzat cu `unsupported target VM type 129` |

## Stabilirea limitei de gaz {#gas}

Un apel cross-VM rulează un al doilea VM în interiorul tranzacției tale, deci măsoară-l:

1. Apelează `eth_estimateGas` (`cast estimate`) cu aceleași argumente.
2. Setează limita de gaz la estimare plus o marjă. Mai sus, o estimare de 1,012,798 a fost trimisă cu 1,250,000, cu aproximativ 23% mai mult.
3. Rămâi la sau sub plafonul de gaz al tranzacției, **16,777,216** începând cu v3.3.0 (vezi [Gas limits](/developer-guide/evm-development#gas-limits)).
4. Ține minte regula comisionului: comisionul se percepe pe valoarea mai mare dintre gazul folosit și jumătate din limita de gaz setată de tine. Tranzacția `record` de mai sus, cu o limită de 1,250,000, a raportat gaz folosit 625,000, adică exact jumătate din limită. O limită mult prea mare te costă acea jumătate.

## Limite {#limits}

* Mainnet: precompilarea nu este activă la upgrade; lista de permisiuni este goală. Nimic din această pagină nu funcționează pe mainnet până când guvernanța îl deschide.
* O țintă trebuie să fie în lista de permisiuni; guvernanța decide care.
* Un ciclu complet de callback, un apel cu valoare atașată și un apel SVM reușit prin selectorul cu callback nu au fost rulate pentru această pagină.
* `eth_estimateGas` este o simulare. Un apel care depinde de starea blocului următor poate folosi mai mult gaz când rulează.
