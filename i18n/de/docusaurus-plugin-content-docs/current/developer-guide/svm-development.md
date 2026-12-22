---
slug: /developer-guide/svm-development
title: SVM-Entwicklung
sidebar_label: SVM-Entwicklung
sidebar_position: 4
---

# SVM-Entwicklung

QoreChain enthält eine **Solana Virtual Machine (SVM)**-Ausführungsumgebung, die es Entwicklern ermöglicht, SBF/BPF-Programme mit vertrauten Solana-Tools bereitzustellen und auszuführen. Das SVM-Modul stellt eine Solana-kompatible JSON-RPC-Schnittstelle auf **Port 8899** bereit, die von `qorechaind start` automatisch gestartet wird (siehe [JSON-RPC-Server](#json-rpc-server) unten).

:::note
Die folgenden Befehle verwenden das **`qorechain-vladi`**-Mainnet (erstmals gestartet am 7. Juni 2026; erster Block der aktuellen Chain am 29. Juni 2026), das das Node-Release **v3.3.0** seit dem 22. Dezember 2026 ausführt (Governance-Vorschlag 22, Höhe 4.881.500; v3.2.10 seit dem 9. Dezember 2026, beschleunigter Governance-Vorschlag 21, Höhe 4.653.500; v3.2.9 seit dem 26. November 2026, Governance-Vorschlag 18, Höhe 4.420.000; v3.2.8 seit dem 18. November 2026; v3.2.7 seit dem 12. November 2026; v3.2.6 seit dem 4. November 2026; v3.2.5 seit dem 29. Oktober 2026, v3.2.4 seit dem 23. Oktober 2026). Ersetzen Sie `--chain-id qorechain-diana` für das Testnet, das v3.3.0 ausführt (seit dem 8. Dezember 2026; v3.2.10 ab dem 24. November, v3.2.9 ab dem 20. November, v3.2.8 ab dem 12. November, v3.2.4 seit dem 19. Oktober 2026). **SVM-Transaktionen sind im Testnet offen** (Governance-Vorschlag 37) und **im Mainnet aus**, daher können die `tx svm`-Befehle auf dieser Seite nur im Testnet gelingen; die vollständige Testnet-Anleitung finden Sie unter [SVM im Testnet (v3.2.9)](/developer-guide/svm-testnet-v329).
:::

---

:::note Status der SVM-Spur
Im Testnet **`qorechain-diana`** ist die SVM-Spur seit dem Governance-Vorschlag 37 (12. November 2026) **offen**, und das Release v3.2.9 hat Solana-Wire-Transaktionen und SVM-Fenster hinzugefügt: siehe [SVM im Testnet](/developer-guide/svm-testnet-v329). Im Mainnet **`qorechain-vladi`** ist die Spur **aus**: Jede dort an `x/svm` gesendete Transaktion liefert `code 11, "SVM module is disabled"`. Lesen Sie `GET /qorechain/svm/v1/params` und prüfen Sie `enabled`, bevor Sie bauen.
:::

## Übersicht

Das Modul `x/svm` bietet:

* **Natives QOR als erstklassiges SVM-Asset** — das einheitliche Guthaben des Kontos, sichtbar in Lamports
* Bereitstellung und Ausführung von SBF/BPF-Programmen
* Erstellung und Verwaltung von Daten-Accounts
* Einen Solana-kompatiblen JSON-RPC-Endpunkt
* Bidirektionales Adress-Mapping zwischen QoreChain- und Solana-Adressformaten
* Compute-Budget-Messung und mietbasierte Speicherökonomie

---

## Natives QOR auf der SVM-Schnittstelle {#native-qor}

Seit Chain-Version **v3.1.82** ist die SVM-Schnittstelle eine **erstklassige native-QOR-Schnittstelle** und kein separates Sandbox-Guthaben mehr. Das eine einheitliche Guthaben des Kontos — dieselben Mittel, die auf der Cosmos-Schnittstelle als `uqor` und auf der EVM als 18-Dezimal-Wei sichtbar sind — erscheint auf der SVM-Seite in **Lamports** (9 Dezimalstellen):

```
1 uqor = 1,000 lamports    ·    1 QOR = 1,000,000,000 lamports
```

* **`getBalance` / `getAccountInfo`** liefern das native QOR-Guthaben des Kontos (in Lamports).
* **`getSignaturesForAddress`** liefert den Transaktionsverlauf einer Adresse — nutzbar zur Erkennung von Einzahlungen mit Standard-Solana-Tools.
* **System-Program-Transfers bewegen natives QOR** — eine Solana-artige Transfer-Instruktion bewegt dieselben Mittel, die ein Cosmos-`MsgSend` oder ein EVM-Transfer bewegen würden.
* **SVM-Adressform** — die SVM-Adresse eines Kontos sind seine 20 Konto-Bytes, rechts auf 32 Bytes aufgefüllt und Base58-kodiert. Alle drei Adressformen (`qor1...`, `0x...`, Base58) beziehen sich auf dasselbe Konto.

**Release v3.2.8 (Testnet seit dem 12. November 2026, Mainnet seit dem 18. November 2026).** Das Upgrade hat die SVM-Spur auf `qorechain-diana` geschlossen (SVM-Schreibvorgänge schlugen fehl, `MsgRegisterSVMPQCKey` wurde abgelehnt, und das SVM-JSON-RPC lehnte Schreibmethoden auf den öffentlichen Chain-IDs ab), bis Governance-Vorschlag 37 sie dort wieder öffnete. Im Mainnet ist die Spur aus (`enabled` `false`, geprüft am 29. November 2026). Clients sollten den Zustand der Spur aus den SVM-Modulparametern (`enabled`) lesen, bevor sie SVM-Aktionen anbieten.

Die öffentlichen Endpunkte (`https://svm.qore.host`, `https://svm-testnet.qore.host`) beantworten Lesezugriffe. Ein Gateway relayt `sendTransaction` nur, wenn es einen Relayer-Schlüssel gesetzt hat. Wie Sie im Testnet ohne das öffentliche Gateway einreichen (die tragende Transaktion selbst senden oder einen eigenen Node auf Port 8899 betreiben), steht unter [SVM im Testnet](/developer-guide/svm-testnet-v329#relay). Im Mainnet ist die Spur aus.

---

## JSON-RPC-Server {#json-rpc-server}

Der Solana-kompatible JSON-RPC-Server wird **von `qorechaind start` gestartet** und ist **standardmäßig aktiviert**. Er wird über einen `[svm-rpc]`-Abschnitt in `app.toml` konfiguriert:

```toml
[svm-rpc]
# Enable the Solana-compatible JSON-RPC server
enable = true
# Address the server listens on
address = "127.0.0.1:8899"
```

Die Standardwerte sind `enable = true` und `address = "127.0.0.1:8899"`, sodass ein frisch gestarteter Node bereits die Solana-JSON-RPC-Schnittstelle auf Port 8899 bereitstellt — `@solana/web3.js` verbindet sich ohne zusätzliche Einrichtung mit `http://127.0.0.1:8899`. `getVersion` meldet `1.18.0-qorechain`, und `getBalance` / `getAccountInfo` liefern live On-Chain-SVM-Accounts.

| Eigenschaft   | Wert                      |
| ------------- | ------------------------- |
| Standard-URL  | `http://127.0.0.1:8899`   |
| Aktiviert     | Ja, standardmäßig         |
| Gestartet von | `qorechaind start`        |
| Kompatibilität | Solana JSON-RPC (Teilmenge) |
| `getVersion`  | `1.18.0-qorechain`        |

### Unterstützte Methoden

| Methode                              | Beschreibung                               |
| ----------------------------------- | ----------------------------------------- |
| `getAccountInfo`                    | Kontodaten und Lamport-Guthaben abrufen |
| `getBalance`                        | Kontoguthaben in Lamports abrufen (natives QOR) |
| `getSignaturesForAddress`           | Transaktionsverlauf für eine Adresse        |
| `getSlot`                           | Aktuelle Slot-Nummer                       |
| `getMinimumBalanceForRentExemption` | Mindestguthaben für eine gegebene Datengröße     |
| `getVersion`                        | Versionsinformationen der SVM-Laufzeit        |
| `getHealth`                         | Health-Check für den SVM-Endpunkt         |
| `getGenesisHash`                    | Genesis-Hash des Clusters (seit v3.2.7: Testnet ab 6. November 2026, Mainnet ab 12. November 2026; base58) |

Ab v3.2.9 implementiert der Server außerdem den breiteren Solana-Methodensatz; siehe [JSON-RPC Solana-kompatibel](/api-reference/json-rpc-solana-compatible).

**Cluster-Identität (v3.2.7).** Wallets, die dem Wallet Standard folgen, brauchen eine stabile Cluster-Identität. Ab Release v3.2.7 (Testnet seit dem 6. November 2026, Mainnet seit dem 12. November 2026) stellt der Node den Genesis-Hash des Clusters und seine Wallet-Standard-Chain-ID bereit. Im Testnet antwortete am 7. November 2026 `GET /qorechain/svm/v1/cluster_info` mit `chain_id` `qorechain-diana`, einem `genesis_hash`, einer `caip2_chain_id` (`solana:` gefolgt von den ersten 32 Zeichen des Genesis-Hashs) und `execution_enabled` `false`, und `getGenesisHash` auf `https://svm-testnet.qore.host` lieferte denselben Genesis-Hash. Der Hash wird aus der Chain-ID abgeleitet, nicht aus einem echten Solana-Cluster. Zu diesem Zeitpunkt war die SVM-Ausführung auf beiden Netzwerken aus; heute ist sie im Testnet offen und im Mainnet aus. Die Route selbst identifiziert nur den Cluster. Am 12. November 2026 antwortete dieselbe Route im Mainnet mit `200`, `chain_id` `qorechain-vladi`, einem eigenen Genesis-Hash und `execution_enabled` `false`.

---

## Programme bereitstellen und mit ihnen interagieren

:::info
**Moderne SBF-Ausführung.** Die SVM-Ausführungs-Engine wurde auf **solana-sbpf 0.21.1** modernisiert, sodass frisch kompilierte SBF-Programme aus der aktuellen Solana-Toolchain (**platform-tools v1.53 / agave 4.x**) auf QoreChain sowohl **bereitgestellt als auch ausgeführt** werden — die Ausführung wird vollständig unterstützt, nicht nur das Deployment. Programme, die mit `cargo build-sbf --arch v0` oder `--arch v3` gebaut wurden, werden unterstützt.
:::

1. **Ein SBF-Programm bereitstellen** — Kompilieren Sie Ihr Solana-Programm mit den aktuellen platform-tools (v1.53 / agave 4.x) zu einem SBF-Shared-Object und stellen Sie es dann auf QoreChain bereit:

   ```bash
   # Build with the current Solana toolchain (--arch v0 or --arch v3)
   cargo build-sbf --arch v3

   # Deploy the compiled program
   qorechaind tx svm deploy-program ./my_program.so \
     --from mykey \
     --gas 2000000 --fees 200000uqor \
     --generate-only > tx.json
   ```

   Auf einem Netzwerk, in dem die Spur aktiviert ist, ist jeder `tx svm`-Befehl eine Transaktion auf dem Cosmos-Pfad: Signieren und übertragen Sie `tx.json` mit `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` und legen Sie ein explizites Gas-Limit fest, mit einer Gebühr von mindestens Gas × 0.1 uqor. Die Transaktionsantwort enthält die **Programm-ID** im Base58-Format.

2. **Eine Instruktion ausführen** — Rufen Sie ein On-Chain-BPF-Programm mit Instruktionsdaten auf:

   ```bash
   # Execute instruction
   qorechaind tx svm execute <program-id-base58> <data-hex> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parameter           | Format            | Beschreibung                    |
   | ------------------- | ----------------- | ------------------------------ |
   | `program-id-base58` | Base58-String     | Die Adresse des bereitgestellten Programms |
   | `data-hex`          | Hex-kodierte Bytes | Serialisierte Instruktionsdaten    |

3. **Ein Daten-Account erstellen** — Programme benötigen oft Accounts, um Zustand zu speichern. Erstellen Sie eines mit einer angegebenen Größe und einem Owner:

   ```bash
   # Create data account
   qorechaind tx svm create-account <owner-base58> <space> <lamports> \
     --from mykey \
     --gas 400000 --fees 40000uqor \
     --generate-only > tx.json
   ```

   | Parameter      | Beschreibung                                        |
   | -------------- | -------------------------------------------------- |
   | `owner-base58` | Das Programm, das dieses Account besitzt (Base58)        |
   | `space`        | Größe des Datenfelds in Bytes                    |
   | `lamports`     | Anfangsguthaben (muss das Mindestmaß der Rent-Befreiung erfüllen) |

   Fragen Sie das mietbefreite Mindestguthaben für eine gegebene Größe ab:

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

4. **Verwendung von @solana/web3.js** — Das Solana-JavaScript-SDK funktioniert direkt mit dem QoreChain-SVM-Endpunkt:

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

## Adress-Mapping

QoreChain unterhält ein **bidirektionales Adress-Mapping** zwischen nativen Bech32-Adressen (`qor1...`) und Solana-artigen Base58-Adressen:

| Richtung      | Beispiel                                                    |
| ------------- | ---------------------------------------------------------- |
| Nativ zu SVM | `qor1abc...xyz` wird auf eine deterministische Base58-Adresse abgebildet     |
| SVM zu Nativ | Base58-Programmadressen werden zurück auf äquivalente `qor1...`-Adressen abgebildet |

Das Mapping ist deterministisch und wird vom Modul `x/svm` verwaltet. Beide Darstellungen beziehen sich auf dasselbe zugrunde liegende Konto.

---

## Rent-Modell

Das SVM-Modul verwendet ein **mietbasiertes Speichermodell**, um Zustandsaufblähung zu verhindern:

| Parameter                  | Wert      |
| -------------------------- | ---------- |
| Lamports pro Byte pro Jahr | `3,480`    |
| Rent-Befreiungsmultiplikator  | `2.0`      |
| Erhebungshäufigkeit       | Jede Epoche |

* Accounts, die mindestens `(data_size + 128) * 3480 * 2` Lamports halten, sind **rent-befreit** (128 Bytes sind der Account-Header) und werden nie belastet.
* Accounts **unter** der Rent-Befreiungsschwelle werden jede Epoche mit Miete belastet. Erreicht das Guthaben null, wird das Account gelöscht.

:::info
**Best Practice:** Statten Sie Daten-Accounts immer mit mehr als dem Rent-Befreiungsminimum aus, um eine unerwartete Kontolöschung zu vermeiden.
:::

---

## Compute-Budget

Jede Instruktionsausführung wird mit Compute-Units gemessen:

| Parameter                                | Wert       |
| ---------------------------------------- | ----------- |
| Max. Compute-Units pro Instruktion        | `1,400,000` |
| Max. CPI-Tiefe (Cross-Program Invocation) | `4`         |
| Max. Programmgröße                         | `10 MB`     |
| Max. Konto-Datengröße                    | `10 MB`     |

Programme, die das Compute-Budget überschreiten, werden angehalten, und die Transaktion wird zurückgesetzt.

---

## Parameterübersicht

| Parameter                   | Wert        |
| --------------------------- | ------------ |
| `max_program_size`          | 10 MB        |
| `max_account_data_size`     | 10 MB        |
| `compute_budget_max`        | 1,400,000 CU |
| `max_cpi_depth`             | 4            |
| `lamports_per_byte_year`    | 3,480        |
| `rent_exemption_multiplier` | 2.0          |
| JSON-RPC-Port               | 8899         |

---

## Cross-VM-Interoperabilität

SVM-Programme rufen die EVM oder QoreChain-Native-Contracts nur auf, wenn die Governance sie auflistet (Testnet, ab v3.3.0); am 11. Dezember 2026 war keines aufgelistet. Aufrufe in die andere Richtung, **in** ein SVM-Programm, gibt es nur im Testnet:

* ein EVM-Contract oder -Konto über das Bridge-Precompile `0x0901` zu einem Programm auf der Allowlist der Governance (siehe [EVM zu SVM](/developer-guide/cross-vm-interoperability#evm-to-svm));
* ein QoreChain-Native-Konto mit 20-Byte-Adresse über `MsgCrossVMCall`.

Ab v3.3.0 kann ein QoreChain-Native-Contract mit `MsgCrossVMCall` auch in die SVM aufrufen (Testnet). Im Mainnet kann kein Cross-VM-Aufruf ausgeführt werden, und die SVM-Spur ist aus. Die vollständige Tabelle und die Regeln finden Sie unter [Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what).

---

## Nächste Schritte

* [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability#who-can-call-what) — Welche Cross-VM-Aufrufe es gibt, einschließlich Aufrufen in die SVM
* [EVM-Entwicklung](/developer-guide/evm-development) — Solidity-Smart-Contracts auf QoreChain
* [QoreChain Native-Entwicklung](/developer-guide/cosmwasm-development) — Rust-basierte WebAssembly-Contracts
