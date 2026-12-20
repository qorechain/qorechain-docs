---
slug: /developer-guide/cross-vm-callback
title: Cross-VM-Aufrufe mit Callback
sidebar_label: Cross-VM-Aufrufe mit Callback
---

# Cross-VM-Aufrufe mit Callback

Ein Solidity-Contract ruft über den CrossVM-Bridge-Precompile unter `0x0000000000000000000000000000000000000901` einen QoreChain-Native-Contract oder ein SVM-Programm auf. Ab v3.3.0 hat der Precompile einen zweiten Einstiegspunkt, `executeCrossVMCallWithCallback`, für Contracts, die der anderen Seite erlauben wollen, sie während derselben Transaktion zurückzurufen. Diese Seite zeigt, wann man ihn verwendet, wie man den Payload baut und einen Contract und ein Skript, die im Testnet ausgeführt wurden.

## Wo es live ist {#where-live}

| Netzwerk | Status |
| --- | --- |
| Testnet `qorechain-diana` (v3.3.0) | Jetzt live. Der Precompile `0x0901` ist aktiv und antwortet. Am 21. Dezember 2026 mit einer echten Transaktion geprüft (unten). |
| Mainnet `qorechain-vladi` | Die Funktion wird mit v3.3.0 ausgeliefert (angewendet auf Höhe 4,881,500). Cross-VM-Aufrufe aus der EVM bleiben im Mainnet geschlossen, bis getrennte Governance-Abstimmungen entscheiden: Der Precompile `0x0901` ist nicht aktiv, und die Bridge-Allowlist ist beim Upgrade leer. In v3.3.0 eingebaut, öffnet im Mainnet Schritt für Schritt per Governance. |

## Die zwei Funktionen {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

Beide nehmen dieselben Argumente und liefern dasselbe Ergebnis. `targetVM` ist `1` für einen QoreChain-Native-Contract und `2` für ein SVM-Programm. Die Selektoren sind die ersten vier Bytes des Keccak-256-Hashs jeder Signatur; beide wurden für diese Seite neu berechnet.

Der Unterschied ist eine Regel:

* **`executeCrossVMCall`**: Der aufrufende Contract ist angehalten, solange der Aufruf läuft. Nichts, was über die Bridge erreicht wird, kann ihn erneut betreten.
* **`executeCrossVMCallWithCallback`**: Der aufrufende Contract sagt durch die Wahl dieses Selektors, dass er erneut betreten werden kann. Ein QoreChain-Native-Contract oder ein SVM-Programm, das der Aufruf erreicht, darf ihn dann zurückrufen, als verschachtelter EVM-Lauf innerhalb derselben Transaktion. Typische Einsatzfälle sind ein Swap-Callback oder ein Flash-Loan-Callback.

### Warum Contracts ihn ausdrücklich wählen sollten {#why}

Die Wahl trifft der Code des Contracts selbst, nie sein Aufrufer. Ein Contract, der die `targetVM`- oder Methodenwahl eines Aufrufers an `executeCrossVMCall` weiterreicht, wird nie wiedereintrittsfähig, was der Aufrufer auch übergibt.

Die alte Art, einen Callback anzufordern, das Setzen von Bit `0x80` in `targetVM` (also `0x81` oder `0x82`) bei `executeCrossVMCall`, wird abgelehnt: Das Testnet antwortet `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` (schreibgeschützter Aufruf am 21. Dezember 2026). Verwenden Sie stattdessen den neuen Selektor.

### Regeln, die für einen Callback weiter gelten {#rules}

Ein Callback ist ein verschachtelter EVM-Lauf mit allen Regeln des Wiedereintritts:

* Die Bridge-Allowlist und der Circuit Breaker gelten;
* das EVM-Fenster des aufrufenden Kontos muss die Transaktionen zulassen;
* die Verschachtelungstiefe ist auf 4 begrenzt, mit einem Cross-VM-Frame pro Contract;
* ein verschachtelter Lauf kann sich nicht selbst zerstören (self-destruct);
* der Callback sieht den Storage, den der Aufrufer vor dem Bridge-Aufruf geschrieben hat, daher hält eine vor dem Aufruf gesetzte Reentrancy-Sperre, und der Aufrufer sieht, was der Callback geschrieben hat, wenn der Aufruf zurückkehrt, wie nach jedem wiedereintretenden Aufruf auf Ethereum;
* Logs des verschachtelten Laufs erscheinen im Transaktionsbeleg.

Schreiben Sie den Contract, wie Sie es für jeden externen Aufruf auf Ethereum tun würden: Aktualisieren Sie zuerst Ihren Zustand, halten Sie eine Sperre und nehmen Sie nicht an, dass die Welt nach dem Aufruf unverändert ist.

## Payload nach Ziel {#payload}

### QoreChain-Native-Ziel {#payload-native}

`targetContract` ist die Bech32-Adresse des Contracts (`qor1...`) als String. `payload` ist die JSON-Execute-Nachricht des Contracts als UTF-8-Bytes. An den Aufruf angehängte Mittel werden unter [Der angehängte Wert](#value) behandelt.

### SVM-Ziel {#payload-svm}

`targetContract` ist das Programm, wie die Allowlist es aufführt (zum Beispiel das System-Programm `11111111111111111111111111111111`). `payload` ist eine Instruktion mit ihren Accounts, gepackt als:

1. die Anzahl der Accounts, 8 Bytes Big-Endian;
2. für jeden Account seine 32-Byte-Adresse gefolgt von einem Flag-Byte (`1` Signer, `2` beschreibbar, `3` beides);
3. die Länge der Instruktionsdaten, 8 Bytes Big-Endian;
4. die Instruktionsdaten.

Nur die eigene SVM-Adresse des aufrufenden Contracts darf als Signer markiert werden. Ein Payload mit Bytes nach den Daten wird abgelehnt. Im Testnet (21. Dezember 2026) wurden zwei fehlerhafte Payloads an das System-Programm (`0x00` und eine Anzahl null gefolgt von einer falschen Länge) mit `svm error 15: invalid instruction data` abgelehnt. Ein erfolgreicher SVM-Aufruf über diesen Selektor wurde für diese Seite nicht ausgeführt; siehe [EVM zu SVM](/developer-guide/cross-vm-interoperability#evm-to-svm) für die Fenster, die ein Account ohne Code braucht, und für eine Transaktion, die mit dem älteren Selektor erfolgreich war.

## Wer aufgerufen werden darf {#allowlist}

Nicht jeder Contract kann jeden Contract aufrufen. Der Precompile erreicht nur Ziele, die die Governance auf die Bridge-Allowlist gesetzt hat. Lesen Sie sie live:

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

Am 21. Dezember 2026 enthielt die Testnet-Liste acht QoreChain-Native-Contracts (`cosmwasm:qor1...`) und das System-Programm (`svm:11111111111111111111111111111111`). Ein Ziel, das nicht auf der Liste steht, wird abgelehnt. Im Mainnet ist die Liste beim Upgrade leer.

## Der angehängte Wert {#value}

Ein einfacher Aufruf trägt keine Mittel. Im Testnet werden ab v3.3.0 QOR, die mit einem Aufruf an ein QoreChain-Native-Ziel gesendet werden, zu den Mitteln des Aufrufs, nur in ganzen `uqor` (der Nachrichtenpfad `MsgCrossVMCall` nimmt `--funds`; siehe [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability)). Das Beispiel unten sendet keine, und für diese Seite wurde kein Aufruf mit Wert ausgeführt.

## Das Ergebnis {#result}

Der Precompile gibt die Antwort des Ziels als `abi.encode(bytes)` zurück, daher deklariert das Solidity-Interface `returns (bytes memory)`, und der Compiler dekodiert es. Bei einem QoreChain-Native-Ziel sind die Bytes das Feld `data` der Antwort des Contracts. Das unten verwendete Ziel antwortet mit einem JSON-Datensatz, den der Contract speicherte und das Skript dekodierte:

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender` ist der aufrufende Contract, dargestellt als seine `qor1...`-Adresse. Ein abgelehnter oder fehlgeschlagener Aufruf wird mit einem `Error(string)`-Grund zurückgerollt (revert), und ein Revert irgendwo in der EVM-Transaktion macht rückgängig, was die andere Seite getan hat.

## Synchrone und eingereihte Aufrufe {#queued}

Der Precompile-Pfad ist synchron und atomar: Alles geschieht in Ihrer Transaktion. Ein Aufruf mit der Nachricht `MsgCrossVMCall` und dem Flag `async` nimmt einen getrennten Pfad: Er wird eingereiht und läuft in einem späteren Block, ist also nicht atomar und kann Sie nicht in derselben Transaktion zurückrufen. Seine Limits: ein Nachrichten-Payload von höchstens 65,536 Bytes (`max_message_size`) und ein Timeout von 100 Blöcken (`queue_timeout_blocks`), nach dem eine nicht verarbeitete Nachricht als abgelaufen markiert wird. Lesen Sie beides aus `GET /qorechain/crossvm/v1/params`. Siehe [Lebenszyklus einer Nachricht](/developer-guide/cross-vm-interoperability#message-lifecycle).

## Beispiel-Contract {#contract}

Dieser Contract zeichnet eine Notiz in einem QoreChain-Native-Contract auf. Er setzt vor dem Aufruf eine Sperre und aktualisiert seinen Zustand. Er kompilierte mit Solidity 0.8.24 (Foundry `forge build`, 21. Dezember 2026) und wurde im Testnet deployt und aufgerufen.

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

Das Ziel ist der Contract `qday-receipts` im Testnet, dessen Execute-Nachricht `{"record":{"note":"..."}}` ist (1 bis 140 Zeichen). Er ruft nicht in die EVM zurück, daher zeigt dieser Lauf den Aufruf und das Ergebnis, nicht einen Callback selbst. Ein Callback braucht ein Ziel, das die EVM aufruft; keiner der Allowlist-Contracts tut das, und das Hochladen von Code ist im Testnet nur per Governance möglich, daher wurde ein vollständiger Callback-Rundlauf für diese Seite **nicht getestet**.

## Im Testnet ausführen {#run}

Die EVM-Lane lässt eine Transaktion nur von einem Account zu, der einen registrierten Post-Quanten-Schlüssel und ein offenes EVM-Fenster hat. Folgen Sie zuerst [Den Post-Quanten-Schlüssel registrieren und nachweisen](/developer-guide/key-registration) und [dem EVM-Fenster](/developer-guide/evm-development#evm-window). Für diesen Test wurde das Fenster mit `qorechaind tx pqc open-evm-window 7200 30 100qor` geöffnet. Verwenden Sie einen Wegwerfschlüssel mit ein paar QOR; Testnet-QOR hat keinen Wert. EVM-Chain-ID `9800`, RPC `https://evm-testnet.qore.host`.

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

Mit ethers.js wird die Calldata für den Bridge-Aufruf selbst aus der Signatur gebaut:

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### Was im Testnet geschah (21. Dezember 2026) {#evidence}

| Schritt | Ergebnis |
| --- | --- |
| Deploy | Contract `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, Transaktion `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, Höhe 12,210,446, verbrauchtes Gas 698,768 |
| `record` | Transaktion `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, Höhe 12,210,466, Status success. `calls()` las 1, und `lastResult()` hielt den oben gezeigten JSON-Datensatz |
| `eth_estimateGas` für `record` | 1,012,798 Gas |
| Alter Selektor mit `targetVM` 129 | Abgelehnt mit `unsupported target VM type 129` |

## Das Gas-Limit setzen {#gas}

Ein Cross-VM-Aufruf führt eine zweite VM innerhalb Ihrer Transaktion aus, also messen Sie ihn:

1. Rufen Sie `eth_estimateGas` (`cast estimate`) mit denselben Argumenten auf.
2. Setzen Sie das Gas-Limit auf die Schätzung plus einen Puffer. Oben wurde eine Schätzung von 1,012,798 mit 1,250,000 gesendet, etwa 23% mehr.
3. Bleiben Sie bei oder unter der Gas-Obergrenze pro Transaktion, **16,777,216** ab v3.3.0 (siehe [Gas-Limits](/developer-guide/evm-development#gas-limits)).
4. Denken Sie an die Gebührenregel: Die Gebühr wird auf das Größere aus dem verbrauchten Gas und der Hälfte des von Ihnen gesetzten Gas-Limits berechnet. Die Transaktion `record` oben meldete mit einem Limit von 1,250,000 ein verbrauchtes Gas von 625,000, genau die Hälfte des Limits. Ein viel zu hohes Limit kostet Sie diese Hälfte.

## Grenzen {#limits}

* Mainnet: Der Precompile ist beim Upgrade nicht aktiv; die Allowlist ist leer. Nichts auf dieser Seite funktioniert im Mainnet, bis die Governance es öffnet.
* Ein Ziel muss auf der Allowlist stehen; die Governance entscheidet, welche.
* Ein vollständiger Callback-Rundlauf, ein Aufruf mit angehängtem Wert und ein erfolgreicher SVM-Aufruf über den Callback-Selektor wurden für diese Seite nicht ausgeführt.
* `eth_estimateGas` ist eine Simulation. Ein Aufruf, der vom Zustand des nächsten Blocks abhängt, kann beim Ausführen mehr Gas verbrauchen.
