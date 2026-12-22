---
slug: /developer-guide/cosmwasm-development
title: QoreChain Native-Entwicklung
sidebar_label: QoreChain Native-Entwicklung
sidebar_position: 3
---

# QoreChain Native-Entwicklung

QoreChain unterstützt **QoreChain Native**-Smart-Contracts. QoreChain Native ist der Name, den QoreChain für seine **CosmWasm**-Runtime verwendet: Entwickler schreiben sichere, sandboxed Programme in Rust gegen die Standard-CosmWasm-Bibliotheken (`cosmwasm-std`) und kompilieren sie zu WebAssembly. QoreChain Native-Contracts laufen innerhalb der Triple-VM-Architektur von QoreChain parallel zu EVM- und SVM-Programmen.

:::note
Die folgenden Befehle verwenden das **`qorechain-vladi`**-Mainnet (erstmals gestartet am 7. Juni 2026; erster Block der aktuellen Chain am 29. Juni 2026), auf dem das Node-Release **v3.3.0** seit dem 22. Dezember 2026 läuft (Governance-Vorschlag 22, Höhe 4.881.500; v3.2.10 ab dem 9. Dezember 2026, beschleunigter Governance-Vorschlag 21, Höhe 4.653.500; v3.2.9 seit dem 26. November 2026, Governance-Vorschlag 18, Höhe 4.420.000; v3.2.8 seit dem 18. November 2026; v3.2.7 seit dem 12. November 2026; v3.2.6 seit dem 4. November 2026; v3.2.5 seit dem 29. Oktober 2026, v3.2.4 seit dem 23. Oktober 2026). Ersetzen Sie `--chain-id qorechain-diana` für das Testnet, auf dem v3.3.0 läuft (seit dem 8. Dezember 2026; v3.2.10 ab dem 24. November, v3.2.9 ab dem 20. November, v3.2.8 ab dem 12. November, v3.2.4 seit dem 19. Oktober 2026).
:::

:::caution Code-Upload und Instanziierung erfordern im Mainnet eine explizite Berechtigung; das Testnet weicht ab
Zum Zeitpunkt der Erstellung dieses Dokuments (geprüft am 27. Oktober 2026) sind `code_upload_access` und `instantiate_default_permission` im **Mainnet** beide auf **`Nobody`** gesetzt — das bedeutet, `MsgStoreCode` und `MsgInstantiateContract` stehen nicht beliebigen Accounts offen, im Anschluss an eine branchenweite Sicherheitswarnung für CosmWasm, die Runtime, auf der QoreChain Native aufbaut. Im **Testnet `qorechain-diana`** weichen die Einstellungen ab: `code_upload_access` ist weiterhin `Nobody` (Code wird nur per Governance gespeichert), aber `instantiate_default_permission` ist **`Everybody`**, von der Testnet-Governance am 27. Oktober 2026 gesetzt, sodass jeder Account einen gespeicherten Code instanziieren kann, dessen eigene Berechtigung dies erlaubt. Sie benötigen eine Governance-Entscheidung, um Ihrem Account (oder einer bestimmten Adressliste) die Upload-/Instanziierungsberechtigung zu erteilen, bevor die untenstehenden Schritte gelingen. Prüfen Sie zunächst die aktuellen Live-Parameter, da genau diese Einstellung durch Governance geändert werden kann (im Mainnet ist derzeit überhaupt kein Contract-Code gespeichert):

```bash
qorechaind query wasm params
# or: curl -s https://api.qore.host/cosmwasm/wasm/v1/codes/params  (substitute api-testnet.qore.host for testnet)
```

Der Circuit Breaker der Chain schaltet außerdem Nachrichtentypen netzwerkweit ab (`qorechaind query circuit disabled-list`). Im **Mainnet** stehen `MsgStoreCode`, `MsgInstantiateContract` und `MsgInstantiateContract2` auf der Liste; die Berechtigung allein zu erweitern genügt daher nicht, solange diese Einträge nicht aufgehoben sind. Im **Testnet** steht nur `MsgStoreCode` auf der Liste: Die Instanziierung ist offen, der Upload nicht.

**Testnet: von der Governance gespeicherte, geprüfte Contracts.** Da gewöhnliche Accounts im Testnet keinen Code hochladen können, hat die Governance fünf geprüfte Contracts gespeichert, die jeder instanziieren kann (`instantiate_permission` `Everybody`): cw20-base (Token), cw721-base (NFT-Kollektion), cw4-group, cw3-fixed-multisig und ein kleiner Zähler-Contract. Zum Zeitpunkt der Erstellung sind es die Code-IDs 859 bis 863, in dieser Reihenfolge, aufgelistet von `GET /cosmwasm/wasm/v1/code` mit dem Governance-Modulkonto als Ersteller und anhand ihres `data_hash` erkennbar; lesen Sie die IDs aus der Live-Liste, statt sie fest zu codieren. Sie existieren nur im Testnet. Das Mainnet hat keinen gespeicherten Code.

Diese Einschränkung betrifft bereits instanziierte Contracts nicht — `execute` und `query` gegen einen bestehenden Contract funktionieren unabhängig von dieser Einstellung normal.
:::

:::caution Signieren mit `tx pqc cosign`
Mainnet und Testnet verlangen für jede Transaktion auf der Cosmos-Lane eine hybride post-quantensichere Signatur, daher werden die `tx`-Befehle auf dieser Seite so, wie sie geschrieben sind, nicht gesendet. Sie erstellen die Transaktion mit `--generate-only > tx.json`; signieren und senden Sie sie anschließend mit `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` (die Release-Binärdatei aus dem [Download-Manifest](/developer-guide/running-a-node#fetch-the-manifest) enthält den Signierer; ein Build aus dem öffentlichen Quellcode nicht). Die Netzwerk-Gebührenuntergrenze beträgt **0.1 uqor pro Gas-Einheit**, was `--gas-prices 0.1uqor` ausdrückt; die hybride Signatur fügt etwa 47,000 Gas hinzu, die eine Simulation nicht enthält, daher die Anpassung `1.5`. (Ab v3.2.7, im Testnet seit dem 6. November 2026 und im Mainnet seit dem 12. November 2026, beträgt die Post-Quanten-Verifikationsgebühr pauschal 2.000 Gas.) Siehe [Post-Quanten-Signierung](/developer-guide/post-quantum-signing).
:::

---

## Voraussetzungen

| Abhängigkeit                | Version       | Zweck                          |
| ---------------------------- | ------------- | ------------------------------ |
| **Rust**                     | Aktuell stabil | Contract-Kompilierung          |
| **wasm32-unknown-unknown**   | Target        | WebAssembly-Kompilierungsziel  |
| **cargo-generate**           | Aktuell       | Projekt-Scaffolding            |
| **cosmwasm-std**             | 1.5+          | CosmWasm-Standardbibliothek            |

Installieren Sie das Wasm-Target:

```bash
rustup target add wasm32-unknown-unknown
```

---

## Contract-Lebenszyklus

QoreChain Native-Contracts folgen einem fünfstufigen Lebenszyklus: **Build**, **Store**, **Instantiate**, **Execute** und **Query**.

1. **Build** — Kompilieren Sie Ihren Contract zu optimiertem WebAssembly:

   ```bash
   cd my-contract

   # Standard build
   cargo build --release --target wasm32-unknown-unknown

   # Optimized build (recommended for deployment)
   docker run --rm -v "$(pwd)":/code \
     cosmwasm/rust-optimizer:0.15.0
   ```

   Die optimierte `.wasm`-Datei befindet sich im Verzeichnis `artifacts/`.

2. **Store** — Laden Sie den kompilierten Contract in die Chain hoch:

   ```bash
   qorechaind tx wasm store contract.wasm \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   Nachdem die Transaktion bestätigt wurde (signieren und senden Sie `tx.json` wie oben beschrieben mit `tx pqc cosign`), fragen Sie die gespeicherte Code-ID ab:

   ```bash
   qorechaind query wasm list-code
   ```

3. **Instantiate** — Erstellen Sie eine neue Contract-Instanz aus einer gespeicherten Code-ID:

   ```bash
   qorechaind tx wasm instantiate <code-id> \
     '{"count": 0, "owner": "qor1..."}' \
     --label "my-counter-contract" \
     --from mykey \
     --no-admin \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   | Flag                 | Beschreibung                                        |
   | -------------------- | ---------------------------------------------------- |
   | `<code-id>`          | Numerische ID, die von der Store-Transaktion zurückgegeben wird |
   | `--label`             | Lesbares Label für diese Instanz                     |
   | `--no-admin`          | Keine Admin-Adresse (Contract ist unveränderlich)    |
   | `--admin <address>`   | Legt einen Admin fest, der den Contract migrieren kann |

   Rufen Sie die Contract-Adresse ab:

   ```bash
   qorechaind query wasm list-contract-by-code <code-id>
   ```

4. **Execute** — Rufen Sie den Execute-Einstiegspunkt eines Contracts auf, um den Zustand zu ändern:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"increment": {}}' \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   Execute mit angehängten Mitteln:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"deposit": {}}' \
     --amount 1000000uqor \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

5. **Query** — Lesen Sie den Contract-Zustand aus, ohne eine Transaktion einzureichen:

   ```bash
   qorechaind query wasm contract-state smart <contract-addr> \
     '{"get_count": {}}'
   ```

   Query-Antworten werden als JSON zurückgegeben.

---

## Gas und Upload-Limits (v3.2.8) {#gas-and-limits}

Ab Release v3.2.8 (Testnet seit dem 12. November 2026, Mainnet seit dem 18. November 2026):

- **Die Ausführungs-Gaskosten werden neu bepreist.** Der erste Aufruf eines Contract-Codes in einem Block zahlt Ladekosten (ein cw20-Transfer kostet beim ersten Mal in einem Block etwa 533,000 Gas und bei Wiederholungen etwa 84,000), Aufrufvorbereitung und Speicherwachstum werden berechnet, und ein Auslastungsfaktor skaliert den Preis standardmäßig von 1x bis 20x. Simulieren Sie immer und addieren Sie mindestens 30 %; legen Sie Gas für einen Contract-Aufruf nie fest im Code ab. Siehe [Gas für Contract-Aufrufe](/sdk/guides/cosmwasm#gas).
- **Uploads sind begrenzt und bleiben unter Governance-Kontrolle.** Zuerst wird der Zugriff geprüft, und der Mempool lässt einen Upload nur von einem erlaubten Absender zu. Der Upload zahlt das Gas für seine angegebene Größe im Voraus (etwa 9.9 Millionen Gas für cw20, etwa 22.8 Millionen für cw721). Ein Modul darf höchstens 4,096 Funktionen haben und höchstens auf 32 MiB kompiliert werden, und Gleitkommabefehle werden abgelehnt, sowohl beim Upload als auch beim Aufruf bereits gespeicherten Codes.

## Nützliche Abfragen

```bash
# List all stored code
qorechaind query wasm list-code

# List all instances of a specific code ID
qorechaind query wasm list-contract-by-code <code-id>

# Get contract info (code ID, admin, label)
qorechaind query wasm contract <contract-addr>

# Get raw contract state by key
qorechaind query wasm contract-state raw <contract-addr> <key-hex>

# Get full contract state (all keys)
qorechaind query wasm contract-state all <contract-addr>

# Get contract history (instantiate/migrate events)
qorechaind query wasm contract-history <contract-addr>
```

---

## Contract-Struktur

Ein typischer QoreChain Native-Contract hat drei Einstiegspunkte:

```rust
use cosmwasm_std::{
    entry_point, Binary, Deps, DepsMut, Env, MessageInfo,
    Response, StdResult,
};

#[entry_point]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    msg: InstantiateMsg,
) -> StdResult<Response> {
    // Initialize contract state
    Ok(Response::new().add_attribute("method", "instantiate"))
}

#[entry_point]
pub fn execute(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    msg: ExecuteMsg,
) -> StdResult<Response> {
    // Handle state-changing operations
    Ok(Response::new().add_attribute("method", "execute"))
}

#[entry_point]
pub fn query(
    deps: Deps,
    _env: Env,
    msg: QueryMsg,
) -> StdResult<Binary> {
    // Handle read-only queries
    Ok(Binary::default())
}
```

---

## Cross-VM-Aufrufe

Ein QoreChain-Native-Contract kann die **EVM** aufrufen, indem er eine `MsgCrossVMCall`-Chain-Nachricht mit sich selbst als Absender auslöst, synchron (Standard) oder eingereiht; siehe [QoreChain-Native-Contract zu EVM-Contract](/developer-guide/cross-vm-reference#wasm-to-evm). Dafür gibt es keine eigene contractseitige Anbindung (keine benutzerdefinierte `QoreChainMsg`-Nachricht, die Contracts ausgeben könnten). Ab v3.3.0 (Testnet) kann ein QoreChain-Native-Contract auch in die **SVM** aufrufen. Seit v3.2.3 wird ein Aufruf in die eigene Lane des Aufrufers abgelehnt, und ein eingereihter Aufruf, der fehlschlägt, hinterlässt keine Nebenwirkungen. Ab v3.3.0 kann ein Contract, der selbst über die `0x0901`-Bridge erreicht wurde, zurück in die EVM aufrufen. Alle Richtungen finden Sie unter [Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what).

:::caution Cross-VM-Aufrufe sind im Mainnet abgeschaltet
`MsgCrossVMCall` steht auf der Circuit-Breaker-Liste des Mainnets (`qorechaind query circuit disabled-list`), und die SVM-Lane ist dort aus; im Mainnet kann daher kein Cross-VM-Aufruf ausgeführt werden (geprüft am 29. November 2026). Im Testnet ist die Aufrufnachricht aktiviert.
:::

---

## Modul-Integration

QoreChain Native-Contracts können über standardmäßige Nachrichtenübermittlung mit Cosmos-SDK-Modulen interagieren:

```rust
// Send native tokens via the bank module
let send_msg = BankMsg::Send {
    to_address: "qor1recipient...".to_string(),
    amount: vec![Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    }],
};

// Delegate to a validator via the staking module
let delegate_msg = StakingMsg::Delegate {
    validator: "qorvaloper1...".to_string(),
    amount: Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    },
};
```

---

## Contract-Migration

Wenn der Contract mit einer `--admin`-Adresse instanziiert wurde, kann der Admin ihn zu einer neuen Code-ID migrieren:

```bash
qorechaind tx wasm migrate <contract-addr> <new-code-id> \
  '{"migrate_msg": {}}' \
  --from admin-key \
  --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
  --generate-only > tx.json
```

Dies ruft den `migrate`-Einstiegspunkt des neuen Codes mit dem bestehenden Contract-Zustand auf.

---

## Nächste Schritte

* [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability#who-can-call-what) — Welche Cross-VM-Aufrufe es gibt, einschließlich Aufrufen von QoreChain Native zur EVM
* [SVM-Entwicklung](/developer-guide/svm-development) — BPF-Programme auf QoreChain bereitstellen
* [EVM-Precompiles](/developer-guide/evm-precompiles) — Referenz für die Solidity-Precompiles (im Mainnet ist keines aktiv; vier stehen auf der aktiven Liste des Testnets)
