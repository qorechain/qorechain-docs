---
slug: /developer-guide/cross-vm-interoperability
title: Cross-VM-Interoperabilität
sidebar_label: Cross-VM-Interoperabilität
sidebar_position: 5
---

# Cross-VM-Interoperabilität

QoreChain betreibt drei virtuelle Maschinen: EVM, QoreChain Native (die CosmWasm-Laufzeitumgebung) und SVM. Das Modul `x/crossvm` und das CrossVM-Bridge-Precompile ermöglichen es einem Aufrufer auf einer davon, Code auf einer anderen aufzurufen. Nicht jede Richtung existiert, und die Antwort unterscheidet sich zwischen den beiden Netzwerken; beginnen Sie daher mit der folgenden Tabelle.

## Wer was aufrufen kann {#who-can-call-what}

**Mainnet `qorechain-vladi` (Release v3.3.0):** Es kann kein Cross-VM-Aufruf ausgeführt werden. Die Aufrufpfade sind in v3.3.0 eingebaut und werden im Mainnet schrittweise per Governance geöffnet; noch keiner ist offen. `MsgCrossVMCall` ist durch den Circuit Breaker abgeschaltet, das CrossVM-Bridge-Precompile ist nicht aktiv, die Allowlist der Bridge ist leer und die SVM-Lane ist geschlossen (erstmals geprüft am 11. Dezember 2026 auf v3.2.10, nach dem Anwenden von v3.3.0 am 22. Dezember 2026 weiterhin geschlossen).

**Testnet `qorechain-diana` (Release v3.3.0, seit dem 8. Dezember 2026):** Die mit v3.3.0 hinzugekommenen Richtungen sind gekennzeichnet. Sie wurden am 11. Dezember 2026 aus den Release-Regeln und den Live-Feature-Schaltern gelesen; für diese Seite wurde keine Transaktion über sie gesendet.

| Aufrufer | Nach QoreChain Native | Zur EVM | Zur SVM |
| ------ | ------------------- | ------ | ------ |
| EVM-Contract | Ja, über das Precompile `0x0901`, Contracts auf der Allowlist | Gleiche Lane | Ja, über `0x0901`, Programme auf der Allowlist |
| EVM-Konto | Ja, über `0x0901`, Contracts auf der Allowlist | Gleiche Lane | Ja, über `0x0901`, Programme auf der Allowlist, mit einem EVM-Fenster **und** einem SVM-Fenster |
| Natives Konto (20-Byte-Adresse) | Ja, mit `MsgCrossVMCall` | Ja, mit `MsgCrossVMCall` | Ja, mit `MsgCrossVMCall` |
| QoreChain-Native-Contract | Gleiche Lane | Ja, mit `MsgCrossVMCall` | Ja, mit `MsgCrossVMCall` (ab v3.3.0) |
| SVM-Programm | Nur von der Governance aufgelistete Programme (ab v3.3.0); **keines aufgelistet** | Wie bei QoreChain Native | Gleiche Lane |

* **Die Allowlist der Governance gilt für das Precompile.** Sie begrenzt, was die EVM-Lane über `0x0901` erreichen kann. Ein Konto, das seinen eigenen `MsgCrossVMCall` signiert, ist durch diese Liste nicht beschränkt.
* **Ein QoreChain-Native-Contract kann ab v3.3.0 in die SVM aufrufen.** Er signiert auf der SVM-Seite als eine für diesen Contract abgeleitete Adresse und als nichts anderes.
* **SVM-Programme rufen die anderen beiden Lanes nur auf, wenn die Governance sie** in `svm_outbound_programs` **auflistet**. Am 11. Dezember 2026 war die Liste leer, sodass kein SVM-Programm dies konnte. Die Bridge hat keinen Warteschlangenpfad in die SVM.
* **Ein nativer Aufruf in die SVM** muss die eigene Nachricht des Kontos sein: Er wird abgelehnt, wenn ein anderes Konto ihn unter einer Authz-Berechtigung sendet. Er kann keine Gelder mitführen, und er wird abgelehnt, solange die SVM-Lane oder ihre Nachrichten durch den Circuit Breaker abgeschaltet sind. Im Testnet am 23. November 2026 beobachtet: ein Aufruf in das Memo-Programm (Transaktion `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, Höhe 10.632.139, Code 0).
* **Wiedereintritt.** Ab v3.3.0 im Testnet kann ein QoreChain-Native-Contract, der über `0x0901` erreicht wurde, zurück in die EVM aufrufen; vor diesem Release konnte die EVM in einer Aufrufkette nur einmal betreten werden. Ein Aufruf in die eigene Lane des Aufrufers wird abgelehnt.

---

:::note
Die folgenden Endpunkte verweisen standardmäßig auf einen lokalen Knoten. Verwenden Sie im Mainnet die **`qorechain-vladi`**-RPC-Endpunkte (Cosmos RPC **26657**, EVM JSON-RPC **8545**); das Testnet ist **`qorechain-diana`**.
:::

---

## Pfade {#paths}

| Pfad | Von und nach | Zeitpunkt | Mechanismus |
| ---- | ----------- | ------ | --------- |
| **Precompile** | EVM zu QoreChain Native oder SVM | Gleiche Transaktion | Precompile bei `0x0000...0901` (nur Testnet) |
| **Nachricht, Standard** | Native Konten und QoreChain-Native-Contracts, wie in der Tabelle oben | Gleiche Transaktion | `MsgCrossVMCall`; ein Fehler setzt die gesamte Transaktion zurück |
| **Nachricht, in Warteschlange** | `MsgCrossVMCall` mit gesetztem `async`; von der EVM-Bridge in die SVM nicht verfügbar | Nächster Block (oder später) | Die Nachricht wartet in der Warteschlange |

---

## Synchroner Pfad (EVM zu QoreChain Native) {#synchronous-path-evm-to-qorechain-native}

Der synchrone Pfad verwendet ein EVM-**Precompile** an der Adresse `0x0000000000000000000000000000000000000901`. Er soll es Solidity-Contracts ermöglichen, QoreChain Native-Contracts aufzurufen und innerhalb derselben Transaktion eine Antwort zu erhalten.

:::warning Im Mainnet nicht aktiv; im Testnet aktiv, mit Allowlist
Das CrossVM-Bridge-Precompile ist auf `qorechain-vladi` **nicht aktiv**: Ein Aufruf von `0x…0901` gelingt dort und liefert leere Daten. Auf `qorechain-diana` steht es in der Liste `active_static_precompiles`. Das Precompile lehnt einen `STATICCALL` ab, rechnet seinen verschachtelten Aufruf auf das Gas des aufrufenden Frames an und journalisiert ihn, sodass ein EVM-Revert auch die andere Seite rückgängig macht, erreicht nur Ziele auf der Allowlist und beachtet den Cross-VM-Circuit-Breaker. Es läuft nur dort, wo ein Governance-Vorschlag es in die aktive Liste aufgenommen hat, und das ist nur im Testnet der Fall. Im Mainnet, das v3.3.0 ausführt, bleiben das Precompile und Cross-VM-Aufrufe ausgeschaltet, bis die Governance sie öffnet. Das Beispiel unten zeigt das Layout, das der Node dekodiert; im Testnet kann es innerhalb der Allowlist aufgerufen werden (nächster Abschnitt). Siehe [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
:::

### Solidity-Beispiel

Der Knoten dekodiert die Eingabe des Precompiles als 4-Byte-Selektor, gefolgt von den ABI-kodierten Argumenten von `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (Selektor `0x3c11078c`). Ein Contract, dessen Ziel ihn während derselben Transaktion zurückrufen können soll, verwendet stattdessen `executeCrossVMCallWithCallback(uint8,string,bytes)` (Selektor `0xe152b7a0`, gleiche Argumente und gleiches Ergebnis); das Setzen von Bit `0x80` an `targetVM` mit dem alten Selektor (`0x81`, `0x82`) wird abgelehnt. Siehe [VM-übergreifende Aufrufe mit Callback](/developer-guide/cross-vm-callback). `targetVM` ist `1` für einen QoreChain Native-Contract und `2` für ein SVM-Programm (Testnet, siehe [EVM zu SVM](#evm-to-svm)); `0` ist die EVM, die die Bridge als Ziel verweigert. Bei einem QoreChain-Native-Ziel ist `targetContract` die bech32-Adresse des Contracts als String, und `payload` ist die Execute-Nachricht des Contracts als UTF-8-JSON-Bytes. Seit v3.2.5 gibt das Precompile die Antwort des Ziels als `abi.encode(bytes)` zurück; dekodieren Sie sie mit `abi.decode(ret, (bytes))`.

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

Dies ist die Form, die der Knoten dekodiert; es ist dieselbe Form, die der Encoder von `@qorechain/rdk` erzeugt, und der obige Contract entspricht dem Starter unter [Multi-VM](/rollups/multi-vm). Bis v3.3.0 können keine Mittel über das Precompile angehängt werden; im Testnet wird ab v3.3.0 QOR, das mit einem Aufruf an ein QoreChain-Native-Ziel gesendet wird, zu den Mitteln des Aufrufs (nur ganze uqor) (der Nachrichtenpfad `MsgCrossVMCall` akzeptiert `--funds`). Das Beispiel kann heute im Mainnet nichts bewirken, weil das Precompile dort nicht aktiv ist. Im Testnet funktioniert es innerhalb der als Nächstes beschriebenen Allowlist; der Beispiel-Contract selbst wurde für diese Seite nicht deployt, der folgende Aufruf wurde direkt mit `eth_call` ausgeführt.

Wo das Precompile aktiv ist, führt es den QoreChain Native-Contract sofort aus und gibt das Ergebnis zurück. (Der Helfer `encodeCrossVmCalldata` aus `@qorechain/rdk`, verfügbar ab 0.6.0, erzeugt die Calldata; siehe [Multi-VM](/rollups/multi-vm).) Gas-Kosten: **50.000 Basis + 4 pro Eingabe-Byte + Ausführungskosten**.

### Testnet-Allowlist {#testnet-allowlist}

Auf `qorechain-diana` erreicht das Precompile nur Ziele auf der Allowlist der Bridge, die von der Testnet-Governance gepflegt wird. `GET /qorechain/crossvm/v1/params` listet sie in `bridge_allowed_targets` auf: QoreChain-Native-Contracts als `cosmwasm:qor1...` und SVM-Programme als `svm:<program>`. Die Liste ändert sich mit Governance-Vorschlägen, lesen Sie sie daher live. Am 11. Dezember 2026 enthielt sie acht QoreChain-Native-Contracts und ein SVM-Programm, das System-Programm (`svm:11111111111111111111111111111111`).

Zwei schreibgeschützte `eth_call`-Anfragen an `0x…0901` mit `executeCrossVMCall(1, target, 0x7b7d)`, ausgeführt am 7. November 2026, zeigen die beiden Ergebnisse:

* **Ziel außerhalb der Allowlist:** revertiert mit `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted`.
* **Ziel auf der Allowlist:** Der Aufruf erreicht den Contract (der Node meldet den eigenen Fehler des Contracts für die leere Nachricht `{}`: `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

Im Mainnet bleiben das Precompile (`0x…0901`) und Cross-VM-Aufrufe **aus**, und die Allowlist ist leer.

### EVM zu SVM (Testnet) {#evm-to-svm}

Seit v3.2.10 kann ein EVM-Contract oder -Konto im Testnet über `0x0901` mit `targetVM` `2` ein SVM-Programm auf der Allowlist aufrufen.

* **So rufen Sie auf.** Ein einfacher `CALL` ohne Wert; `STATICCALL` und `DELEGATECALL` werden abgelehnt. Der Aufruf läuft in derselben Transaktion, und ein EVM-Revert macht seine Wirkung auf der SVM-Seite rückgängig.
* **Wer auf der SVM-Seite signiert.** Ein Contract handelt als seine eigene kanonische SVM-Adresse und darf nur diese Adresse als Signer markieren.
* **Ein Konto ohne Code** (auch eines mit einer EIP-7702-Delegation) benötigt sowohl ein [EVM-Fenster](/developer-guide/evm-window-reference), das `0x0901` aufführt, als auch ein [SVM-Fenster](/developer-guide/svm-testnet-v329), das das Programm zulässt und ein Bridge-Budget hat. Das Bridge-Budget wird gesetzt, wenn das Konto das SVM-Fenster selbst öffnet (`qorechaind tx pqc open-svm-window` mit `--bridge-max-txs` und `--bridge-max-value`); ein Fenster, das ohne Budget oder vor v3.2.10 geöffnet wurde, hat keines. Das On-behalf-Budget wird dafür nie verwendet.
* **Programm-Pins.** Ein Allowlist-Eintrag fixiert den Code-Hash und den Deployment-Slot des Programms, es sei denn, nur die Governance kann das Programm upgraden. Programme, die die Legacy-ABI verwenden, werden abgelehnt.
* **Gebühren.** Ein erfolgreicher Aufruf zahlt die SVM-Pauschalgebühr (standardmäßig 1,400 uqor) und eine Gebühr pro Byte für die Antwort, zusätzlich zum EVM-Gas.
* **Circuit Breaker.** Der Aufruf wird abgelehnt, solange `MsgCrossVMCall`, `MsgExecuteProgram` oder `MsgSolanaTransaction` abgeschaltet ist.

Im Testnet beobachtet: von einem Contract aus, Transaktion `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584` (Höhe 10.657.956); von einem Konto mit beiden Fenstern aus, Transaktion `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba` (Höhe 10.657.933).

### Was v3.2.7 für Cross-VM-Aufrufe ändert {#v327}

Das gilt im Testnet seit dem 6. November 2026 und im Mainnet seit dem 12. November 2026 (der Cross-VM-Aufruf selbst bleibt im Mainnet aus, sodass es dort nur relevant wird, wenn er eingeschaltet wird):

* Ein Aufruf, der in der Ziel-VM fehlschlägt, schlägt nun sauber fehl: Es ist das Scheitern dieses einen Aufrufs, und die Warteschlange fährt mit der nächsten Nachricht fort.
* Fehlerhafte Ziele werden beim Einreichen mit Code 5 im Codespace `crossvm` abgelehnt.
* Ein Cross-VM-Aufruf kann keine EVM-Precompile-Adresse mehr anvisieren.

---

## Nachrichtenpfad (`MsgCrossVMCall`)

Native Konten und QoreChain-Native-Contracts führen Cross-VM-Aufrufe mit der Nachricht `MsgCrossVMCall` aus. Die Chain ermittelt die Quell-Lane aus dem Absender, daher enthält die Nachricht nur die Ziel-VM, den Ziel-Contract, die Payload und optionale Mittel. Standardmäßig wird der Aufruf sofort innerhalb der Transaktion ausgeführt, und die gesamte Transaktion wird zurückgesetzt, wenn das Ziel fehlschlägt. Mit dem Flag `async` wird die Nachricht stattdessen in die Warteschlange gestellt und vom End-Block-Warteschlangendurchlauf des Moduls in einem späteren Block verarbeitet (siehe den Lebenszyklus unten). Wie oben erwähnt, ist diese Nachricht im Mainnet abgeschaltet.

### CLI

`tx crossvm call` erhält die Ziel-VM (`evm`, `cosmwasm` oder `svm`) und den Ziel-Contract als Positionsargumente, die Payload als Hex. Die CLI fragt nicht nach der Quell-VM: Die Chain leitet die Lane des Aufrufers aus dem Zustand ab und ignoriert das angegebene Feld (die CLI setzt einen Platzhalter ein, damit die Nachricht ihre eigene Validierung besteht):

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

Weitere Flags: `--funds <coins>` (nur bei QoreChain Native-Zielen) und `--async`, um den Aufruf in die Warteschlange zu stellen, statt ihn sofort auszuführen. Signieren und senden Sie `tx.json` mit `tx pqc cosign` (siehe [Post-Quanten-Signierung](/developer-guide/post-quantum-signing)); die Gebühren-Untergrenze beträgt 0.1 uqor pro Gas. Ein Aufruf in die eigene Lane des Aufrufers wird abgelehnt (seit v3.2.3). Die vorhandenen Richtungen finden Sie unter [Wer was aufrufen kann](#who-can-call-what).

### Payload für ein SVM-Programm {#svm-payload}

Für das Ziel `svm` wird der Payload nicht unverändert an das Programm übergeben. Er listet die Konten auf, die das Programm verwenden darf, danach die Instruktionsdaten:

| Teil | Größe |
| --- | --- |
| Anzahl der Konten | 8 Bytes, Big-Endian |
| Für jedes Konto: Adresse, dann Flags (`1` Signierer, `2` beschreibbar) | 32 + 1 Bytes |
| Länge der Daten | 8 Bytes, Big-Endian |
| Instruktionsdaten | so viele Bytes, wie die Länge angibt |

Keine Konten und die Daten `hello` ergeben `0000000000000000` + `0000000000000005` + `68656c6c6f`:

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

Ein Payload, der diesem Aufbau nicht folgt, etwa mit falscher Datenlänge oder übrig gebliebenen Bytes, wird mit Code 15 (`invalid instruction data`) abgelehnt.

:::caution Im Mainnet deaktiviert
`MsgCrossVMCall` ist im Mainnet durch den Circuit Breaker abgeschaltet, daher kann der Befehl dort heute nicht erfolgreich sein. (Release-Binärdateien vor v3.2.3 bauten außerdem eine Nachricht, die ihre eigene Validierung nicht bestand, weil die Quell-VM leer war; spätere Binärdateien beheben das.) Im Testnet ist die Nachricht aktiviert und die SVM-Lane offen, im Rahmen der Regeln unter [Wer was aufrufen kann](#who-can-call-what).
:::

---

## Nachrichten-Lebenszyklus {#message-lifecycle}

Jede Cross-VM-Nachricht in der Warteschlange durchläuft eine definierte Reihe von Zuständen:

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| Zustand       | Beschreibung                                              |
| ------------- | --------------------------------------------------------- |
| **Submitted** | Nachricht in die Warteschlange aufgenommen                |
| **Pending**   | Wartet auf die Ausführung im nächsten EndBlocker-Durchlauf |
| **Executed**  | Ziel-Contract erfolgreich aufgerufen; Antwort aufgezeichnet |
| **Failed**    | Ausführung des Ziel-Contracts zurückgesetzt; Fehler aufgezeichnet |
| **Timed Out** | Nachricht hat `queue_timeout_blocks` ohne Ausführung überschritten |

Seit v3.2.3 wird ein fehlgeschlagener Aufruf in der Warteschlange als Ganzes zurückgerollt: Nur sein `Failed`-Eintrag bleibt bestehen, und die an einen fehlgeschlagenen QoreChain Native-Aufruf angehängten Mittel werden nicht mehr in den Contract bewegt. Solange das Modul deaktiviert ist oder `MsgCrossVMCall` durch den Circuit Breaker abgeschaltet ist, wird die Warteschlange **nicht ausgeführt**: Nachrichten in der Warteschlange bleiben ausstehend und laufen zu ihrem Timeout ab, sofern der Schalter nicht vorher wieder umgelegt wird.

### Asynchrone Aufrufe in CosmWasm (v3.2.8) {#async-calls}

Ab Release v3.2.8 (in beiden Netzwerken; im Mainnet ist `MsgCrossVMCall` vorerst pausiert) wird ein asynchroner Aufruf in CosmWasm im Voraus bezahlt und mit Limits in die Warteschlange gestellt:

| Feld von `MsgCrossVMCall` | Bedeutung |
| ------------------------- | --------- |
| `async_gas_limit` (8)     | Contract-Gaseinheiten, die Sie für den Aufruf in der Warteschlange reservieren (Standard 500,000) |
| `async_max_factor` (9)    | Der höchste Auslastungsfaktor, den Sie akzeptieren (Standard 4x); der Aufruf wird abgelehnt, wenn der geltende Faktor darüber liegt |

- **Escrow.** Der Absender zahlt Gaseinheiten x Faktor x Gaspreis im Voraus in ein Escrow-Konto. Bei den Standardwerten sind das 500,000 x 4 x 0.1 uqor, etwa 0.2 QOR. Was der Aufruf nicht verbraucht, wird bei seiner Ausführung zurückerstattet.
- **Gebühr für den Warteschlangenplatz.** Das Einreihen eines Aufrufs kostet zusätzlich eine kleine Platzgebühr.
- **Höchstens 100 ausstehende Aufrufe pro Absender.** Ein weiterer Aufruf wird abgelehnt, bis einer abgeschlossen ist oder abläuft.
- **Fehlgeschlagene Aufrufe werden berechnet.** Ein Aufruf, der fehlschlägt, zahlt trotzdem für die geleistete Arbeit.
- **Aufwendige Aufrufe:** Erhöhen Sie `async_gas_limit` und `async_max_factor` für Contracts, die großen Code laden; ein Contract in der Größe von cw721 passt beim ersten Aufruf in einem Block nicht in die Standardwerte.
- **Im Code.** SDK 0.14.0 nimmt beide Felder in jeder Sprache entgegen (TypeScript: `asyncGasLimit` und `asyncMaxFactor`, geprüft von `validateCrossVmAsyncGas`; `asyncMaxFactor` steht in Millionsteln, 1,000,000 ist also 1x). Es gibt außerdem jede Seite der seitenweisen Abfrage ausstehender Aufrufe zurück. Das wurde nicht im Testnet ausgeführt.

---

## Parameter

| Parameter              | Wert         | Beschreibung                                   |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | Schalter auf Modulebene (die Aufrufnachricht selbst ist im Mainnet separat abgeschaltet) |
| `max_message_size`     | 65.536 bytes | Maximale Payload-Größe pro Nachricht           |
| `max_queue_size`       | 1.000        | Maximale Anzahl ausstehender Nachrichten in der Warteschlange |
| `queue_timeout_blocks` | 100          | Blöcke, bevor eine unverarbeitete Nachricht abläuft |

---

## Events

Das Modul `x/crossvm` emittiert die folgenden Events:

| Event              | Attribute                                                          | Beschreibung                          |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | Neue Cross-VM-Nachricht eingereicht   |
| `crossvm_response` | `message_id`, `status` und `error` bei einem fehlgeschlagenen Aufruf | Nachricht ausgeführt (Erfolg oder Fehler) |
| `crossvm_timeout`  | `message_id`                                                        | Nachricht ohne Ausführung abgelaufen  |

Abonnieren Sie Events über WebSocket:

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## Nachrichten abfragen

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

> **Auf den öffentlichen Endpunkten nur im Testnet:** Am 29. November 2026 stellte der öffentliche Testnet-EVM-Endpunkt den Namespace `qor_` bereit, und der öffentliche Mainnet-EVM-Endpunkt lieferte `-32601` (Methode nicht gefunden). Siehe [den Namespace `qor_`](/api-reference/json-rpc-qor_-namespace).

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

### Antwortformat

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

## Designüberlegungen

**Atomarität:** Ein synchroner Aufruf ist atomar: Schlägt eine der beiden Seiten fehl, wird die gesamte Transaktion zurückgesetzt. Ein Aufruf über das Precompile wird im Journal des EVM-Frames geführt, sodass ein Revert im aufrufenden Contract auch die QoreChain-Native- oder SVM-Seite rückgängig macht; das Precompile ist nur im Testnet aktiv. Asynchrone Aufrufe sind über Blöcke hinweg **nicht atomar**; gestalten Sie Ihre Contracts so, dass sie die Zustände `Failed` und `Timed Out` ordnungsgemäß behandeln.

**Reihenfolge:** Nachrichten in der Warteschlange werden innerhalb jedes EndBlocker-Durchlaufs nach dem FIFO-Prinzip verarbeitet. Es gibt keine garantierte Reihenfolge über verschiedene Quell-VMs hinweg.

**Payload-Kodierung:** Das Payload-Format hängt von der Ziel-VM ab:

* **EVM-Ziele:** ABI-kodierte Funktionsaufrufe
* **QoreChain Native-Ziele:** JSON-kodierte Execute-Nachrichten
* **SVM-Ziele:** eine Instruktion mit ihren Konten, gepackt als: die Anzahl der Konten (8 Bytes, Big-Endian), dann für jedes Konto seine 32-Byte-Adresse und ein Flag-Byte (1 Signer, 2 beschreibbar), dann die Länge der Instruktionsdaten (8 Bytes, Big-Endian) und die Daten. Nur die eigene SVM-Adresse des Aufrufers darf als Signer markiert werden, und nachfolgende Bytes werden abgelehnt.

---

## Nächste Schritte

* [EVM-Precompiles](/developer-guide/evm-precompiles) — Status des synchronen CrossVM-Precompiles und der anderen geplanten Precompiles
* [EVM-Entwicklung](/developer-guide/evm-development) — Solidity-Entwicklung auf QoreChain
* [QoreChain Native-Entwicklung](/developer-guide/cosmwasm-development) — Rust/Wasm-Contract-Entwicklung
* [SVM-Entwicklung](/developer-guide/svm-development) — BPF-Programmbereitstellung
