---
slug: /sdk/install
title: Installation
sidebar_label: Installation
sidebar_position: 2
---

# Installation

Installieren Sie das SDK für Ihre Sprache. Der TypeScript-Kern (`@qorechain/sdk`), die
EVM- und SVM-Adapter (`@qorechain/evm`, `@qorechain/svm`), das React-Kit
(`@qorechain/react`) sowie die Clients für Python, Go, Rust und Java sind allesamt
in ihren jeweiligen Registries **veröffentlicht** und bieten vollständige Parität mit der
nativen Chain (typisierte Nachrichten, Abfragen, der Tx-Lebenszyklus, hybride PQC-Transaktionen
sowie WebSocket-Abonnements). Die aktuelle Release ist **0.17.1**, veröffentlicht am 23. Dezember 2026;
das Java SDK steht bei **0.16.1** (17. Dezember 2026), und Java 0.16.2, 0.17.0 und 0.17.1 folgen nach dem
1. Januar 2027 (am 23. Dezember 2026 gegen die Registries geprüft):

| Registry | Paket | Version |
| --- | --- | --- |
| npm | `@qorechain/sdk`, `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm`, `create-qorechain-dapp` | 0.17.1 |
| PyPI | `qorechain-sdk` (Import `qorsdk`) | 0.17.1 |
| crates.io | `qorechain-sdk` (Import `qorechain`) | 0.17.1 |
| Go-Modul-Proxy | `github.com/qorechain/qorechain-sdk/packages/go` | v0.17.1 |
| Maven Central | `io.github.qorechain:qorechain-sdk` | 0.16.1 (JDK 17 oder neuer) |

Für Python, Rust, Go und Java gibt es kein 0.11.0: Die npm-Pakete hatten am
29. Oktober 2026 ein 0.11.0 (das Chain Developer Kit, siehe unten), und jede Sprache wechselte
gemeinsam von 0.10.0 auf 0.12.0. 0.13.0 folgte am 11. November 2026 und 0.14.0 am 12. November 2026 in jeder Sprache, danach
0.15.0 und 0.15.1 (siehe [Was 0.15.0 und 0.15.1 ändern](#whats-new-0150))
und dann 0.16.0, 0.16.1 und 0.16.2 (siehe [Was 0.16.0 bis 0.16.2 ändern](#whats-new-0160))
sowie 0.17.0 und 0.17.1 am 23. Dezember 2026 (siehe [Was 0.17.0 ändert](#whats-new-0170)
und [Was 0.17.1 ändert](#whats-new-0171)).

Wählen Sie unten Ihre Sprache.

## Upgrade-Hinweise {#upgrade}

:::danger Verwenden Sie auf den Live-Netzwerken SDK 0.8.1 oder neuer
Beide öffentlichen Netzwerke verifizieren die Form der **hybriden v2-Sign-Bytes**
(domänengetaggt und an die Chain-ID gebunden) und lehnen die alte Form mit `pqc`-Code 21 ab.
Jedes SDK-Release vor **0.8.0** signiert die alte Form, und **0.8.0** sucht die Umstellung
nur unter einem der beiden Upgrade-Namen, die die Netzwerke verwendet haben (das Mainnet
hat sie als `v3.2.0` verzeichnet, das Testnet als `v3.1.98` und später `v3.2.0`), und signiert
daher auf dem Mainnet die falsche Form. Verwenden Sie in jeder Sprache das aktuelle Release (oder mindestens
**0.8.1**); **0.8.2 oder neuer** wird benötigt, um ein
[EVM-Autorisierungsfenster](/sdk/guides/evm#evm-window) zu öffnen. Hybride Builder
akzeptieren die Option `signBytesVersion` (`"auto"` | `"v1"` | `"v2"`); `"auto"` fragt das
Netzwerk ab und benötigt daher den REST-Endpunkt (`rest`) auf
`qorechain-vladi` / `qorechain-diana`: Es wirft einen Fehler, statt zu raten. Siehe
[Welche Sign-Bytes-Form?](/sdk/concepts/accounts-pqc#sign-bytes-versions).
Die Form hat sich in Chain v3.2.3 oder v3.2.4 (v3.2.4 läuft im Testnet seit dem 19. Oktober 2026 und im Mainnet seit dem 23. Oktober 2026; v3.2.5 und v3.2.6 haben hier nichts geändert; das Mainnet lief ab dem 12. November 2026 mit v3.2.7, ab dem 18. November mit v3.2.8, ab dem 26. November mit v3.2.9, ab dem 9. Dezember mit v3.2.10 und läuft seit dem 22. Dezember 2026 mit v3.3.0) nicht geändert: `"auto"`
wird auf beiden Netzwerken zu v2 aufgelöst, weil beide das Upgrade angewendet haben, das darauf umgestellt hat.
:::

## Was 0.17.0 ändert {#whats-new-0170}

0.17.0 (23. Dezember 2026) gibt es in TypeScript, Python, Go und Rust. Das Java SDK auf
Maven Central steht bei 0.16.1; Java 0.16.2, 0.17.0 und 0.17.1 folgen nach dem 1. Januar 2027.

**Verhaltensänderung (nur TypeScript).** Die eigenständige Prüfung
`structureProbeVerifiesMlDsa87` gibt für jeden Schlüssel wieder dieselbe Antwort wie die
Chain und die anderen SDKs, unabhängig von der installierten Version von `@qorechain/pqc`.
Dafür hängt `@qorechain/sdk` jetzt direkt von `@noble/post-quantum` ab. Die
Schlüsselprüfungen bei Registrierung, Rotation und Verifikation sind unverändert, und
Python, Go, Rust und Java ändern sich nicht.

**Neu in 0.17.0:**

- Die [beiden offiziellen Ableitungsregeln für ML-DSA-87-Schlüssel](/sdk/concepts/accounts-pqc#pqc-derivation-rules),
  die Phrasenregel und die Pfadregel, in allen fünf SDK-Sprachen.
- Ein Schlüssel-Resolver (`resolvePqcKey`, `resolvePqcKeyOffline`), der findet, welche Regel
  und Generation den registrierten Schlüssel erzeugt hat, mit optionalem Cache.
- Helfer für die nächste Rotation (`nextPqcKeyRotation`, `derivePqcNextRotation`).
- Zweite Namen für die Strukturprüfung von Schlüsseln, passend zu `@qorechain/qoresign` und
  den `qorechain-pqc`-Bindings: TypeScript und Java `keyStructureProbeSignature`,
  `keyStructureProbeVerifies`, `keyStructureProbeMlDsa87` und
  `keyStructureProbeVerifiesMlDsa87`; Go `pqc.KeyStructureProbeSignature`,
  `KeyStructureProbeVerifies`, `KeyStructureProbeMLDSA87` und
  `KeyStructureProbeVerifiesMLDSA87`; Python und Rust
  `key_structure_probe_signature`, `key_structure_probe_verifies`,
  `key_structure_probe_mldsa87` und `key_structure_probe_verifies_mldsa87`. Sie sind
  Aliasse der `structureProbe`-Funktionen, die die Hauptnamen bleiben.

### Was 0.17.1 ändert {#whats-new-0171}

0.17.1 (23. Dezember 2026) gibt es in TypeScript, Python, Go und Rust; das Java SDK erhält
die Version nach dem 1. Januar 2027. Sie korrigiert die in 0.17.0 hinzugefügten Schlüsselregeln und den Resolver.

**Verhaltensänderungen. Lesen Sie diese, bevor Sie von 0.17.0 upgraden.**

- **Neue Fehlerart `pqc_account_index_mismatch`.** Sie ersetzt
  `pqc_key_not_found`, wenn nichts passt und die Adresse nicht aus der Phrase beim
  übergebenen Kontoindex stammt. Sie ist ein Untertyp des Nicht-gefunden-Fehlers,
  sodass Code, der diesen Typ abfängt, weiterhin funktioniert. Code, der die Zeichenfolge der Art
  vergleicht, muss auch den neuen Wert akzeptieren. Siehe [Den Schlüssel finden](/sdk/concepts/accounts-pqc#pqc-key-resolver).
- **Die Pfadregel wird nur für die Adresse `m/44'/118'/0'/0/i` geprüft**, in Cosmos-
  oder eth-artiger Form. Für andere Adressen, etwa die
  eth-native `m/44'/60'/0'/0/i`, wird sie nicht mehr geprüft.
- **Die Suchreihenfolge hat 100 Einträge** (vorher 68).
- **Ein Schlüssel der Roh-Schreibweise in Generation `n` rotiert jetzt zur Generation
  `n` der Phrasenregel.** Ein Legacy-Schlüssel rotiert weiterhin zur Generation 0 der Phrasenregel.

**Behoben.** Der Resolver findet jetzt auch Schlüssel der Roh-Schreibweise in den Generationen 1 bis 32
(bisher prüfte er nur Generation 0).

## Was 0.16.0 bis 0.16.2 ändern {#whats-new-0160}

0.16.0 (15. Dezember 2026) bringt Client-Unterstützung für Chain v3.2.9 und v3.2.10 sowie
für mehrere Post-Quanten-Signierer in einer Transaktion. 0.16.1 (17. Dezember 2026)
prüft die Chain und die Adressen vor dem Signieren und ergänzt den Besitznachweis für
einen früher registrierten Schlüssel. 0.16.2 (22. Dezember 2026) bringt Client-Unterstützung für die Chain
**v3.3.0**, die beide öffentlichen Netzwerke betreiben. Das Java SDK auf Maven Central steht bei
0.16.1, hat also die Neuerungen von 0.16.2 noch nicht; sie kommen mit Java 0.16.2
nach dem 1. Januar 2027.

**Verhaltensänderungen, auf die Sie reagieren müssen.** Die Namen unten sind die von TypeScript; die anderen Sprachen
haben Entsprechungen.

| Seit | Was sich geändert hat | Was zu tun ist |
| --- | --- | --- |
| 0.16.0 | Das Öffnen eines EVM-Fensters braucht einen Umfang | Übergeben Sie `nativeOnly` oder eine nicht leere Liste `allowedTargets`; ein Fenster ohne Umfang braucht ein ausdrückliches `unscoped: true` |
| 0.16.0 | `buildMetaMaskExecuteEvm` und `buildMetaMaskExecuteCosmos` müssen wissen, welche Form das Netzwerk prüft | Übergeben Sie `rest` oder `authorizationForm` |
| 0.16.0 | Die EVM-Gas-Obergrenze, die ohne Abfrage des Netzwerks verwendet wird, ist 16.777.216 | Halten Sie EVM-Gas-Limits innerhalb davon |
| 0.16.0 | Vereinheitlichte Konten lesen die Phrase in einer einzigen kanonischen Form; ein Adressindex ab 2^31 wird abgelehnt | Wurde ein PQC-Schlüssel aus einer anderen Schreibweise der Phrase registriert, rotieren Sie ihn (`rotatePqcKeyMsgFromRawSpelling`) |
| 0.16.1 | Das Signieren über `connectTx` oder `TxClient` wirft `ChainIdMismatchError`, wenn der Node eine andere Chain meldet | In einem lokalen Netzwerk übergeben Sie `chainId` oder `checkChainId: false` |
| 0.16.1 | Eine EVM-Wallet muss auf der EVM-Chain des Netzwerks sein (9801 oder 9800), sonst wird `EvmChainMismatchError` geworfen | Lassen Sie die Wallet wechseln; `allowAnyChain: true` stellt das alte Verhalten wieder her |
| 0.16.1 | Die Adress-Helfer sind strikt: 20 Bytes und das Präfix `qor`, wo ein Konto erwartet wird; bech32 in gemischter Schreibweise wird abgelehnt | Validieren Sie Adressen, bevor Sie eine Nachricht bauen |
| 0.16.1 | Rust `Error` hat neue Varianten; die Gebührenschätzungen in Go und Rust akzeptieren nur eine begrenzte positive Ganzzahl | Ergänzen Sie die neuen `match`-Zweige |
| 0.16.2 | Eine Transaktion trägt höchstens eine Post-Quanten-Signatur: Die Multi-Signer-Builder lehnen Signierer mit zwei oder mehr verschiedenen Schlüsseln ab | Senden Sie eine Transaktion je Post-Quanten-Signierer oder verwenden Sie ein Post-Quanten-Multisig-Konto |
| 0.16.2 | Broadcast-and-wait sendet einmal und sucht die Transaktion dann anhand des Hashs; ein `tx_inclusion_timeout` trägt den Hash | Suchen Sie den Hash später; senden Sie die Transaktion nicht erneut |
| 0.16.2 | Eine abgelehnte Simulation löst den dekodierten Transaktionsfehler mit Art, Codespace und Code aus | Prüfen Sie auf die Art, nicht auf den Fehlertext oder die cosmjs-Fehlerklasse. Die Low-Level-Funktionen `broadcast()` in Python und `broadcast` in Rust liefern eine CheckTx-Ablehnung weiterhin als Antwort: Übergeben Sie `raise_on_refusal=True` oder rufen Sie `broadcast_checked` auf |
| 0.16.2 | Eine Tx-Suche, die mehr als 100.000 Transaktionen trifft, löst `search_too_many_matches` aus | Übergeben Sie einen Höhenbereich |
| 0.16.2 | Die `executeCrossVMCall`-Encoder lehnen eine targetVM mit gesetztem Bit 0x80 ab | Verwenden Sie `executeCrossVMCallWithCallback` |
| 0.16.2 | Das Bauen einer Registrierung mit Besitznachweis braucht die Chain-ID | Übergeben Sie `chainId` |
| 0.16.2 | `directSignerFromPrivateKey` verwendet standardmäßig das Präfix `qor` | Übergeben Sie das Präfix, falls Sie sich auf `cosmos` verlassen haben |
| 0.16.2 | Rust `Error` hat eine neue Variante, `Error::Kind` | Ergänzen Sie den `match`-Zweig |
| 0.16.2 | Öffentliche ML-DSA-87-, ML-DSA-65- und ML-KEM-1024-Schlüssel mit ungültiger Struktur werden abgelehnt, bevor etwas gesendet wird | Für Schlüssel aus einer normalen Schlüsselerzeugung ist nichts zu tun |

**Neu in 0.16.2:**

- Die Plan-Konstante `CHAIN_UPGRADE_V3_3_0`.
- `executeCrossVMCallWithCallback` (Selektor `0xe152b7a0`; targetVM 1 ist
  CosmWasm, 2 ist SVM). Der Bridge-Precompile `0x0901` antwortet erst, sobald
  die Governance ihn öffnet; im Mainnet bleibt er bis dahin geschlossen.
- Tx-Suche nach Höhenbereich (`searchTxsByHeightRange`,
  `iterateTxsByHeightWindows`).
- Helfer für einmaliges Senden und Warten anhand des Hashs (`broadcastTxBytesAndWait`,
  `txHashOf`, `TxInclusionTimeoutError`).
- `EvmGasCapExceededError` und `estimateEvmGas`: Die Obergrenze ist 16.777.216 Gas.
- EIP-712-Autorisierungen für verknüpfte Schlüssel (`authorizationTypedData`,
  `authorizationTypedDataHash`).
- Eine Prüfung der Schlüsselstruktur, `hasWeakKeyStructure`: Schwache Schlüssel werden abgelehnt.
- Fehlerarten wie `pqc_single_hybrid_extension`,
  `pqc_possession_already_proven`, `pqc_key_in_use`, `pqc_key_invalid_length`
  und `evm_gas_cap_exceeded`.

0.16.0 und 0.16.1 haben außerdem die hybriden Multi-Signer-Builder
(`buildMultiSignerHybridTx`), Builder für das SVM-Fenster und die QCB-Bridge, die
EVM-zu-SVM-Aufruf-Encoder von v3.2.10, lesbare Autorisierungen für verknüpfte Schlüssel und
`ensurePqcPossessionProven` ergänzt.

## Was 0.15.0 und 0.15.1 ändern {#whats-new-0150}

SDK 0.15.0 (19. November 2026; die npm-Pakete am 9. Dezember 2026) ist ein Fix- und
Härtungs-Release in allen fünf Sprachen:

- Die Sign-Bytes-Form und der Besitznachweis bei der Registrierung werden zuerst anhand
  der Schalter für Protokoll-Features gewählt.
- Die kanonische PQC-Ableitung normalisiert die Mnemonic und lehnt eine ungültige ab.
  In Rust liefert `derive_pqc_canonical` ein `Result` (inkompatible Änderung).
- Cross-VM-Aufrufe setzen die Quell-VM standardmäßig korrekt.
- Abonnements werden sauber geschlossen.
- Die Beispiele `send-qor` und `cross-vm-call` signieren hybrid.

0.15.1 (24. November 2026, nur Go und Java) behebt die Mnemonic-Normalisierung in Go und
die Base58-Dekodierung in Java.

## Was 0.14.0 ändert {#whats-new-0140}

SDK 0.14.0 (12. November 2026) ist ein Release für alle Sprachen: TypeScript, Python,
Go, Rust und Java, mit `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm` und
`create-qorechain-dapp` (das auch die Vorlagen-Korrekturen von 0.13.1 enthält). Es bringt Client-Unterstützung
für Chain **v3.2.8**. Die neuen Regeln gelten in einem Netzwerk, sobald es v3.2.8 betreibt:
Das Testnet `qorechain-diana` läuft seit dem 12. November 2026 mit ihr; das Mainnet seit dem
18. November 2026 (Höhe 4.273.000, Governance-Vorschlag 17). In früheren Netzwerken bleiben die neuen Felder optional.

| Bereich | In 0.14.0 |
| --- | --- |
| Einen Schlüssel verknüpfen | Braucht einen Besitznachweis. Builder und Signierer für ed25519, secp256k1 und EIP-191 (`personal_sign`) signieren eine Klartext-Verknüpfungsnachricht, die die Chain, das Konto, das Schema und den Schlüssel nennt. Die Register-Composer lehnen einen leeren Nachweis ab |
| Schlüssel, die Werte bewegen | Ein Schlüssel mit `send`, `evm`, `deploy`, `svm` oder `all` braucht eine erste aktivierte Ausgabenregel des Kontos, die jede Denom begrenzt. Ein Helfer baut die Aktualisierung der Ausgabenregel und die Verknüpfung als Paar in einer vom Eigentümer signierten Transaktion und prüft die Regel |
| Governance-Parameter | Die `MsgUpdateParams`-Composer für crossvm, svm und rdk brauchen jedes Feld (die Chain ersetzt Parameter vollständig). Neue Helfer bauen die Aktualisierung aus den aktuellen Parametern, die aus dem Netzwerk gelesen werden. Der svm-Composer lehnt `enabled` ab, solange die harte Verwahrungsobergrenze 0 ist |
| Cross-VM-Abfrage ausstehender Aufrufe | Die seitenweise Abfrage gibt jetzt jede Seite zurück |
| Ausführungsergebnisse | `MsgExecuteEVM` und `MsgExecuteCosmos` können mit `success=false` innerhalb einer Transaktion mit Code 0 fehlschlagen (die Nonce wird verbraucht). Neue Helfer dekodieren die Antworten und den Fehlergrund und werfen bei einer fehlgeschlagenen Ausführung einen Fehler |
| Asynchrone Cross-VM-Aufrufe | Nehmen `async_gas_limit` und `async_max_factor` entgegen |
| Umfang des EVM-Fensters | Neue Felder `validators`, `staking_validators` und `ibc_receivers` |
| Gas | EVM-Transaktionen über dem `tx_max_gas` des Netzwerks (aus `evm_limits` gelesen: 16.777.216 auf beiden Netzwerken; das Mainnet hatte 30.000.000 bis v3.3.0 am 22. Dezember 2026) und Cosmos-Transaktionen über 50.000.000 werden vor dem Signieren abgelehnt. CosmWasm- und Cross-VM-Transaktionen erhalten mindestens das 1,3-Fache des simulierten Gas und nie einen festen Ersatzwert |
| Minimaler Gaspreis | Opt-in-Helfer lesen den minimalen Gaspreis des Netzwerks; der Standard-Gaspreis bleibt unverändert |
| Protos | Der generierte Code in allen fünf Sprachen folgt v3.2.8 |

Die Wallet-Seite derselben Änderung steht unter
[`@qorechain/wallet-adapter` 0.6.0](/developer-tools/wallet-adapter#whats-new-060).

## Was 0.13.0 ändert {#whats-new-0130}

SDK 0.13.0 (11. November 2026) ist ein Release für alle Sprachen: TypeScript, Python,
Go, Rust und Java, mit `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm` und
`create-qorechain-dapp`. Es hat eine inkompatible Änderung, am Konto-Helfer des
Seed-Pfads. Konten, die aus einer Mnemonic abgeleitet werden, sind unverändert, ebenso das
hybride Signaturformat und das Chain-Verhalten: Eine mit 0.12.0 erstellte Transaktion bleibt gültig.

**Inkompatible Änderung.** Die Seed-Pfad-Helfer `unifiedAccountFromSeed` (TypeScript),
`unified_account_from_seed` (Python, Rust), `unified.UnifiedAccountFromSeed` (Go) und
`UnifiedAccounts.unifiedAccountFromSeed` (Java) brauchen nun genau eine von zwei Eingaben: einen
`QRC1`-Wiederherstellungscode oder ein unabhängiges 32-Byte-PQC-Geheimnis. Der ML-DSA-87-Schlüssel wird
aus diesem zweiten Geheimnis abgeleitet. Ruft man den Helfer ohne Option oder mit mehr als
einer auf, löst er einen Fehler aus.

Die Option `legacySeedDerivation` (Python `legacy_seed_derivation=True`, Go
`LegacySeedDerivation`, Rust `SeedPqcOptions::legacy_seed_derivation()`, Java
`SeedPqcOptions.legacy()`) ist optional zuzuschalten. Verwenden Sie sie nur, um den PQC-Schlüssel eines
vor 0.13.0 erstellten Kontos wiederherzustellen, damit Sie ihn mit `MsgRotatePQCKey` rotieren können; sie ist nicht für
neue Konten gedacht.

| Bereich | In 0.13.0 |
| --- | --- |
| Seed-Pfad-Helfer | Brauchen einen `QRC1`-Wiederherstellungscode oder ein unabhängiges 32-Byte-PQC-Geheimnis (genau eines); ohne Option oder mit mehr als einer wird ein Fehler ausgelöst. Mnemonic-Konten sind unverändert |
| `legacySeedDerivation` | Optional zuzuschalten, nur um den PQC-Schlüssel eines vor 0.13.0 erstellten Kontos wiederherzustellen, damit er mit `MsgRotatePQCKey` rotiert werden kann |
| `QRC1`-Wiederherstellungscodes | In jeder Sprache ergänzt: `generatePqcRecoveryCode`, `isValidRecoveryCode`, `normalizeRecoveryCode`, `pqcKeyFromRecoveryCode`, `pqcRecoveryCodeFromSecret` (snake_case in Python und Rust; in Go `GeneratePQCRecoveryCode`, `IsValidRecoveryCode`, `PQCKeyFromRecoveryCode`, `PQCRecoveryCodeFromSecret`) |
| `migrateToHybrid` | Meldet `keyVerified` |
| Vorlagen | `pnpm window recovery-code` gibt einen neuen Code aus. Mit `PRIVATE_KEY` liest `pnpm window` `QORE_PQC_RECOVERY_CODE` und bricht mit einer Meldung ab, wenn er fehlt; mit `QORE_MNEMONIC` ändert sich nichts. Die Vorlagen Foundry und Hardhat hängen von `^0.13.0` ab |
| Sign-Bytes-Version `"auto"` | Liest zuerst die Protokollfunktion `pqc-sign-bytes-v2` aus `/qorechain/pqc/v1/protocol_features` und greift nur auf die angewendeten Upgrade-Pläne zurück, wenn dieser Lesezugriff fehlschlägt |
| `getPqcStatus` / `get_pqc_status` | Lösen einen Fehler aus, wenn die Antwort des Nodes kein Registrierungsflag enthält, statt "nicht registriert" zu melden |
| Python | Parst Transaktions-Ergebniscodes und die EVM-Fenster-Felder `found` und `live` strikt; `wait_for_tx` behandelt eine Antwort ohne `tx_response` oder `txhash` weiterhin als ausstehend |

**Seed-Pfad-Optionen in jeder Sprache**. Übergeben Sie genau eine der drei:

| Sprache | Aufruf | Wiederherstellungscode | Unabhängiges 32-Byte-Geheimnis | Älterer Schlüssel, nur Wiederherstellung |
| --- | --- | --- | --- | --- |
| TypeScript | `unifiedAccountFromSeed(seed32, opts)` | `{ recoveryCode }` (ein `"QRC1-..."`-String) | `{ pqcSecret }` (ein `Uint8Array` mit 32 Bytes, unabhängig von `seed32`) | `{ legacySeedDerivation: true }` |
| Python | `unified_account_from_seed(seed32, ...)` | `recovery_code=...` | `pqc_secret=...` | `legacy_seed_derivation=True` |
| Go | `unified.UnifiedAccountFromSeed(seed32, opts)` | `unified.SeedPQCOptions{RecoveryCode: ...}` | `unified.SeedPQCOptions{PQCSecret: ...}` | `unified.SeedPQCOptions{LegacySeedDerivation: true}` |
| Rust | `unified_account_from_seed(seed32, opts)` | `SeedPqcOptions::recovery_code(code)` | `SeedPqcOptions::pqc_secret(secret32)` | `SeedPqcOptions::legacy_seed_derivation()` |
| Java | `UnifiedAccounts.unifiedAccountFromSeed(seed32, opts)` | `SeedPqcOptions.withRecoveryCode(code)` | `SeedPqcOptions.withPqcSecret(secret32)` | `SeedPqcOptions.legacy()` |

Die Python-Optionen sind nur als Schlüsselwortargumente verwendbar. Ein `pqcSecret` ergibt denselben Schlüssel wie der daraus mit `pqcRecoveryCodeFromSecret(secret32)` erzeugte Wiederherstellungscode. TypeScript bietet zusätzlich `pqcKeyFromRecoveryCode(code, qor1)`.

**Migration (TypeScript).** Erzeugen Sie einmal einen Wiederherstellungscode und bewahren Sie ihn getrennt
vom Seed auf:

```ts
import { generatePqcRecoveryCode, unifiedAccountFromSeed } from "@qorechain/sdk";

const recoveryCode = generatePqcRecoveryCode(); // once; store it apart from the seed
const account = unifiedAccountFromSeed(seed32, { recoveryCode });
```

Ein Konto, das seinen PQC-Schlüssel mit 0.12 oder früher registriert hat, lädt den alten Schlüssel mit
`{ legacySeedDerivation: true }` und rotiert ihn mit `rotatePqcKeyMsg`:

```ts
const old = unifiedAccountFromSeed(seed32, { legacySeedDerivation: true });
// rotate it with rotatePqcKeyMsg, then use { recoveryCode } from then on
```

Bewahren Sie den Wiederherstellungscode auf: Ein anderer Code ergibt einen anderen Schlüssel.

## Was 0.12.0 neu bringt {#whats-new-0120}

SDK 0.12.0 ist das Client-Release für die Chain **v3.2.5**, die das Mainnet bei
Höhe 3.906.833 am 29. Oktober 2026 angewendet hat (das Testnet hat sie am 26. Oktober angewendet). Das Mainnet
lief ab dem 4. November mit v3.2.6, ab dem 12. November mit v3.2.7, ab dem 18. November mit v3.2.8, ab dem 26. November mit v3.2.9, ab dem 9. Dezember mit v3.2.10 und läuft seit dem 22. Dezember mit v3.3.0; das Testnet lief ab dem 27. Oktober mit v3.2.6, ab dem 6. November mit v3.2.7, ab dem 12. November mit v3.2.8, ab dem 20. November mit v3.2.9, ab dem 24. November mit v3.2.10 und läuft seit dem 8. Dezember mit v3.3.0; das
hybride Signaturformat, Adressen, Dezimalstellen und Memos haben sich nicht geändert, sodass eine
mit 0.10.0 erstellte Transaktion gültig bleibt. TypeScript, Python, Go, Rust und Java
wechseln alle auf 0.12.0, ebenso `@qorechain/react`, `@qorechain/evm`, `@qorechain/svm`
und `create-qorechain-dapp`. Das Release wurde in jeder Sprache mit einer
hybriden Bank-Überweisung auf dem Testnet geprüft sowie mit einem KEM-Schlüssel, der dort registriert, zurückgelesen und
entfernt wurde, dazu Lesezugriffe auf dem Mainnet.

| Bereich | In 0.12.0 |
| --- | --- |
| Öffentliche Endpoints als Standard | Die Presets `mainnet` und `testnet` zeigen jetzt auf die öffentlichen Endpoints (REST, Konsens-RPC und EVM-JSON-RPC auf beiden, dazu der EVM-WebSocket auf dem Testnet) statt auf localhost. Ein bloßes `createClient()` spricht daher mit dem öffentlichen Testnet. Siehe [Netzwerk & Endpoints](/sdk/reference/network#public-endpoints) |
| Preset `localnet` | Die localhost-Ports, die jedes Preset vor 0.12.0 verwendete, Chain-ID `qorechain-devnet`. Wählen Sie es mit `createClient({ network: "localnet" })`, um das bisherige Verhalten beizubehalten |
| Exaktes Gas für Hybrid-Transaktionen | Auf einem Netzwerk, das v3.2.5 angewendet hat, ist die `"auto"`-Gebühr einer hybriden nativen Transaktion `ceil(simulated x 1.02) + 2000`, weil die Simulation jetzt die Post-Quanten-Verifikation selbst berechnet. Eine hybride Bank-Überweisung fordert etwa 171.600 Gas statt etwa 289.000, und die Gebühr sinkt entsprechend. Ältere Netzwerke, klassische Transaktionen und eine fehlgeschlagene Plan-Abfrage behalten die frühere Regel; ein von Ihnen übergebener Multiplikator ersetzt beide Regeln. `exactHybridGas` (und seine Entsprechungen in jeder Sprache) und, in TypeScript, `estimateGasDetails` (meldet die Simulation, das Gas-Limit und welche Regel es festgelegt hat). Java erhielt den Auto-Gas-Pfad |
| ML-KEM-1024-Schlüsselregister | Ein Konto veröffentlicht einen ML-KEM-1024-Encapsulation-Schlüssel (Algorithmus 2, 1.568 Bytes), sodass jeder an ihn verschlüsseln kann: `msg.pqc.registerKemKey` und `msg.pqc.removeKemKey` (der Schlüssel wird zuerst geprüft: Größe, jeder Koeffizient unter 3329, nicht komplett null), `validateKemPublicKey` und der Lesezugriff `fetchKemKey` auf `/qorechain/pqc/v1/kem/{address}` (bech32 oder `0x`). Beide Nachrichten brauchen die hybride Signatur. Die Route antwortet auf dem Mainnet und dem Testnet. Das SDK verschlüsselt nicht: für versiegelte Nutzlasten siehe [QoreSeal](/developer-tools/qoreseal) |
| Abstract Accounts | Lesezugriffe auf die gespeicherten Spending-Regeln eines Kontos und auf seine verknüpften Schlüssel (widerrufene eingeschlossen), `MsgUpdateConfig` (die Governance-Nachricht, die das Modul schaltet) und `authenticators_count` in der Kontoansicht |
| Prüfungen der Spending-Regeln | Regeln werden so geprüft, wie die Chain sie prüft: ein Denom `erc20/`, `erc721/` oder `erc1155/` muss eine `0x`-Contract-Adresse nennen. Die `abstractaccount`-Codes 8 (ungültige Spending-Regel) und 9 (Modul deaktiviert) werden benannt |
| Governance-Parameter | Das CrossVM-`MsgUpdateParams` (einschließlich der CosmWasm-Contracts, die der Bridge-Precompile der EVM aufrufen darf) und das Rollup-`MsgUpdateParams`, jeweils vor dem Signieren gegen die Grenzen der Chain geprüft. Der Lesezugriff auf die CrossVM-Parameter enthält `bridge_allowed_targets` |
| Upgrade-Konstante und Protos | `CHAIN_UPGRADE_V3_2_5`; Protobuf-Definitionen, synchronisiert mit Chain v3.2.5 |
| Chain Developer Kit | Aus dem nur auf npm veröffentlichten 0.11.0 und in 0.12.0 enthalten: `@qorechain/evm` exportiert die viem-Chains `qorechain` (9801) und `qorechainTestnet` (9800) sowie die Helfer für das EVM-Autorisierungsfenster (`evmWindowStatus`, `openEvmWindowMessage`, auch als `@qorechain/evm/window` ohne viem). `create-qorechain-dapp` hat die Vorlagen `foundry`, `hardhat`, `viem-wagmi` und `cosmwasm`. `@qorechain/react` hat `PqcStatusBadge` (die alten `QuantumSafeBadge`-Namen bleiben als veraltete Aliase erhalten) |
| Korrekturen | `@qorechain/svm` mit Endpoints ohne `svmRpc` verwendete localhost; jetzt meldet es, dass der Endpoint nicht konfiguriert ist. Die Python-Codegenerierung verweist Importe zwischen QoreChain-Protos in das Paket |

**Verhaltensänderung, die Sie beim Upgrade prüfen sollten.** Wenn Ihr Code sich auf den
localhost-Standard verlassen hat, wählen Sie `localnet` oder übergeben Sie `endpoints`. Die öffentlichen Testnet-Endpoints
sind pro IP ratenbegrenzt, Produktionsverkehr sollte also einen eigenen
Node betreiben oder verwenden. Kein Preset setzt auf den öffentlichen Netzwerken einen gRPC- oder einen SVM-Endpoint, und das Mainnet hat keinen öffentlichen EVM-WebSocket: Code, der
einen davon braucht, schlägt mit einem Fehler fehl, der den zu übergebenden Endpoint nennt, statt auf localhost
zurückzufallen. In Rust sind die optionalen Endpoints jetzt `Option<String>`; in Python, Go
und Java ist ein nicht gesetzter Endpoint `None`, ein leerer String bzw. `null`.

Nodes melden ihre Binärversion nicht. Um ein Feature zu erkennen, fragen Sie `isUpgradeApplied`
für jeden Upgrade-Namen ab, der es mitbringt, oder lesen Sie `.version` aus
`https://download.qore.host/<net>/latest.json`.

## Was 0.10.0 hinzugefügt hat {#whats-new-0100}

SDK 0.10.0 war das Client-Release für die Chain **v3.2.4**, die das Mainnet am 23. Oktober 2026
bei Höhe 3.742.566 angewendet hat (das Testnet hat sie am 19. Oktober bei Höhe 8.337.253
angewendet). Signaturformat, Adressen, Dezimalstellen, Memos und Gebühren haben sich nicht
geändert, und eine mit 0.9.0 erstellte Transaktion bleibt gültig. Das Release wurde in jeder
Sprache mit echten Transaktionen auf dem Testnet geprüft. Es hatte keine Builder für alles,
was nach v3.2.4 eingeführt wurde; die Ergänzungen von v3.2.5 kamen mit
[0.12.0](#whats-new-0120). Das Mainnet lief ab dem 12. November 2026 mit v3.2.7 (Höhe
4.164.600, Governance-Vorschlag 16; v3.2.6 ab dem 4. November bei Höhe 4.020.000; davor v3.2.5, ab dem 29. Oktober bei Höhe
3.906.833), lief ab dem 18. November 2026 mit v3.2.8 (Höhe 4.273.000, Vorschlag 17), ab dem 26. November 2026 mit v3.2.9 (Höhe 4.420.000, Vorschlag 18), ab dem 9. Dezember 2026 mit v3.2.10 (Höhe 4.653.500, Vorschlag 21) und läuft seit dem 22. Dezember 2026 mit v3.3.0 (Höhe 4.881.500, Vorschlag 22); 0.10.0 wurde für v3.2.4 gebaut, und das Signaturformat hat sich bis v3.2.7 nicht
geändert. Das Testnet hat v3.2.5 und v3.2.6 am 26. und 27. Oktober 2026, v3.2.7 am 6. November, v3.2.8 am 12. November, v3.2.9 am 20. November, v3.2.10 am 24. November und v3.3.0 am 8. Dezember angewendet (kein SDK-Release hat Builder für die Nachrichten von v3.2.7, die seit dem 12. November 2026 im Mainnet sind). Was 0.10.0
brachte (alles davon ist weiterhin im aktuellen Release enthalten):

| Bereich | In 0.10.0 |
| --- | --- |
| Staking-Stufen (`x/stakingtier`) | Composer `lockDelegation` (die eigenen Prüfungen der Chain: eine Laufzeit von 3, 6 oder 12 Monaten und ein positiver ganzzahliger Betrag), `unlockEarly`, `claimBonus` und `updateParams`; Lesezugriffe auf die Modulparameter, die Sperren eines Halters und den Bonus-Pool (`fetchStakingTierParams`, `fetchStakingLocks`, `fetchStakingTierPool`); die Fehlercodes des Moduls. Was das Modul tut, steht in [Staking und Delegation](/user-guide/staking-and-delegation) |
| Authenticator-Nonce | `fetchAuthNonce({ rest, address, pubkey })` liest die Sequenz, die ein verknüpfter Schlüssel als Nächstes für `MsgExecuteEVM` / `MsgExecuteCosmos` signieren muss, von `/qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`, statt sie von Hand mitzuführen. Beide Netzwerke stellen die Route bereit; das Modul `abstractaccount` selbst ist im Mainnet abgeschaltet (im Testnet aktiviert), sodass eine Mainnet-Ausgabe abgelehnt wird, bevor eine Nonce geprüft wird |
| Schalter für Protokoll-Features | `fetchProtocolFeatures` und `isProtocolFeatureEnabled` lesen unter `/qorechain/pqc/v1/protocol_features` (beide Netzwerke stellen sie bereit), welche Konsensregeln ein Netzwerk durchsetzt, nach Namen. Ein Netzwerk unterhalb von v3.2.4 stellt die Route nicht bereit; verwenden Sie dort `isUpgradeApplied` |
| `possessionProven` | Der PQC-Status gibt an, ob der Schlüssel des Kontos mit einem Besitznachweis registriert wurde |
| `ibcTimeoutTimestamp(seconds)` | Ein absolutes IBC-Timeout in der Einheit, die `MsgTransfer` verwendet (Unix-Nanosekunden). IBC-Timeouts sind absolute Zeiten; IBC-v2-Pakete nehmen absolute Unix-Sekunden, und ein relativer Wert dort wird abgelehnt, nachdem die Gebühr berechnet wurde. Im Mainnet ist kein IBC-Kanal geöffnet (geprüft am 27. Oktober 2026) |
| Upgrade-Konstante und Protos | `CHAIN_UPGRADE_V3_2_4`; Protobuf-Definitionen, synchronisiert mit Chain v3.2.4 (neue Felder bei der Bridge-Validator-Registrierung sowie bei den Light-Node- und Rollup-Abfragen) |
| `ensurePqcRegistered` | Es verglich einen Status ohne öffentlichen Schlüssel als Übereinstimmung; jetzt liest es den Schlüssel über `rest` und vergleicht ihn. Wenn es nichts zum Lesen gibt, meldet das Ergebnis `keyVerified: false`, statt zu behaupten, der Schlüssel gehöre dem Aufrufer |
| Ablehnungen bei der Gebührensimulation | Eine Ablehnung der Chain, die nur als Text eintrifft (zum Beispiel „no bonus to claim“), wird jetzt in jeder Sprache anhand der registrierten Fehlerbeschreibungen der Chain benannt: `decodeTxError` (TypeScript), `SimulationRefusedError` (Python), `tx.DecodeRefusalText` (Go), `tx::decode_refusal_text` (Rust), `TxError.decode` (Java) |

`@qorechain/react` und `create-qorechain-dapp` sind damit auf 0.10.0 gewechselt; beide
sind jetzt bei 0.17.1.

## Was 0.9.0 brachte {#whats-new-090}

SDK 0.9.0 war das Client-Release für die Chain-Versionen **v3.2.2** und **v3.2.3** (das Mainnet
hat sie bei den Höhen 3,556,788 und 3,662,051 angewendet; das Mainnet lief seit dem 23. Oktober 2026 (Höhe 3.742.566) mit v3.2.4 und lief ab dem 29. Oktober mit v3.2.5, läuft seit dem 4. November mit v3.2.6, lief ab dem 12. November 2026 mit v3.2.7, lief ab dem 18. November mit v3.2.8, ab dem 26. November mit v3.2.9, ab dem 9. Dezember mit v3.2.10 und läuft seit dem 22. Dezember 2026 mit v3.3.0, und das Testnet läuft seit dem 19. Oktober 2026 mit v3.2.4 oder neuer). Signaturformat,
Adressen, Dezimalstellen, Memos und Gebühren haben sich nicht geändert, sodass die hybride
v2-Sign-Bytes-Form, die 0.8.1 und neuer signieren, weiterhin die richtige ist.
Neu ist Folgendes:

| Bereich | In 0.9.0 (und später) |
| --- | --- |
| Hybrider `TxClient` (TypeScript) | Übergeben Sie das Schlüsselpaar des Kontos: `client.connectTx(signer, { pqcKeypair })` oder `TxClient.connect({ …, pqcKeypair, rest })`. Jede Transaktion wird dann hybrid signiert, und `fee: "auto"` simuliert die hybride Transaktion selbst; eine reine Schlüsselregistrierung bleibt klassisch (der Bootstrap-Pfad der Chain). `bankSend` sowie die Rollup-, Multilayer- und Cross-VM-Clients des SDK verwenden ihn. Ohne Schlüsselpaar ändert sich nichts |
| Wiederherstellbarer PQC-Schlüssel | `derivePqcCanonical(address, mnemonic)` und seine Entsprechungen in jeder Sprache (siehe [Hybrides Signieren](/sdk/guides/quantum-safe#canonical-derivation)) |
| `ensurePqcRegistered` | Liest zuerst den Schlüsselstatus über REST (`rest`), verweigert die Registrierung, wenn es ihn nicht bestimmen kann, wirft `PqcKeyMismatchError`, wenn das Konto bereits einen anderen Schlüssel besitzt, und behandelt die Ablehnung „bereits registriert“ der Chain als Erfolg. Ab Chain v3.2.3 signiert und hängt es den **Besitznachweis** selbst an; vor v3.2.3 lässt es das Feld weg |
| Eingeschränkte EVM-Fenster | `openEvmWindowMsg` nimmt `nativeOnly` und `allowedTargets` entgegen (höchstens 16, keine Duplikate); `fetchEvmWindow` liest beides zurück (siehe [EVM-Leitfaden](/sdk/guides/evm#evm-window)) |
| EIP-7702-Zustimmung | `authorizeEvmDelegationMsg`, `clearEvmDelegationMsg`, `fetchEvmDelegationConsent`, `evmDelegationTupleNonce`, `classifyEvmDelegationRejection` |
| Schlüsselintegrität | Die Registrierungs-Builder lehnen `classical_only`, einen leeren Schlüssel und einen degenerierten ML-DSA-87-Schlüssel ab, was die Chain ab v3.2.3 ebenfalls tut. `signProofOfPossession` / `verifyProofOfPossession` werden exportiert; `migratePqcKeyHybrid` sendet die hybrid signierte `MsgMigratePQCKey`, die Konten mit Schlüssel ab v3.2.3 benötigen |
| Abstract-Account-Digest v2 | `evmAuthSignBytesV2` (bindet das Gas-Limit des Aufrufs) und `resolveEvmAuthDigestVersion`. Das Modul `abstractaccount` ist im Mainnet abgeschaltet (im Testnet aktiviert), dies dient im Mainnet daher nur als Referenz |
| Upgrade-Erkennung | `isUpgradeApplied`, `requireUpgradeApplied`: neue optionale Felder werden erst gesetzt, nachdem `applied_plan` das Release meldet, denn ein Node, der ein Release nicht angewendet hat, lehnt die gesamte Transaktion ab, wenn eines der neuen Felder dieses Releases gesetzt ist |
| Fehlerdekodierung | Ein Fehlschlag innerhalb eines Blocks behält seinen Codespace (zum Beispiel `pqc` 231, nicht `sdk_231`); `rate_limited` und die Delegationscodes werden dekodiert; `decodeTxError` liest das Log oder die Nachricht eines geworfenen Fehlers |
| Ausgabenregeln | `validateSpendingRules` läuft in den `MsgUpdateSpendingRules`-Buildern und lehnt eine Regel ab, die nichts begrenzt |
| Korrekturen | Die PQC-Konto-Route ist in jedem SDK die Singular-Route `/qorechain/pqc/v1/account/{address}` (und in `client.rest.getPqcAccount`, `isPqcRegistered` und `getPqcStatus`, wenn der zusammengesetzte Client übergeben wird); die exportierte `VERSION` entspricht dem Paket; vom SDK erzeugte Go- und Rust-Clients laufen in ein Timeout, statt zu hängen; die Vorlagen von `create-qorechain-dapp` hängen von dem Release ab, mit dem sie ausgeliefert werden |

Die Legacy-PQC-Ableitung für neue Schlüssel (`derivePqcLegacy`, `"bridge"`) ist
veraltet: Sie ist nicht an das Konto gebunden, sodass eine Mnemonic jedem
Konto denselben Schlüssel geben würde. Die Rotations-Helfer lehnen sie als **neuen** Schlüssel ab;
das Wiederherstellen eines bestehenden Legacy-Schlüssels oder das Wegrotieren von ihm funktioniert weiterhin.

## Versionen vor 0.9.0 {#before-090}

Wenn Sie 0.8.x einsetzen, signiert es weiterhin die Form, die beide Netzwerke verifizieren, und funktioniert auf
dem Mainnet und dem Testnet vor v3.3.0; ab v3.3.0 lehnen beide Netzwerke eine erstmalige Schlüsselregistrierung ohne
Besitznachweis ab, registrieren Sie daher mit 0.9.0 oder neuer oder mit der CLI. Dies sind
die Einschränkungen, die 0.9.0 beseitigt hat, und einige davon kosten eine Gebühr, wenn man sie nicht kennt:

| Release vor 0.9.0 | Workaround |
| --- | --- |
| Keine Builder für Besitznachweis, eingeschränkte Fenster oder EIP-7702-Zustimmung | Verwenden Sie `qorechaind tx pqc register-key-v2 … --pqc-key <name>`, `open-evm-window --native-only` / `--allowed-targets` und `authorize-evm-delegation` / `clear-evm-delegation` (siehe [EVM-Autorisierungsfenster](/getting-started/first-transaction#evm-window), [EIP-7702-Delegierungen](/architecture/post-quantum-security#eip-7702)) |
| `ensurePqcRegistered` ohne `status` sendete die Registrierung ungeprüft und meldete Erfolg, wenn ein anderer Schlüssel registriert war | Eine zweite Registrierung für ein Konto, das bereits einen Schlüssel besitzt, wird **abgelehnt, nachdem die Gebühr abgezogen wurde**. Lesen Sie zuerst `GET /qorechain/pqc/v1/account/{address}` und übergeben Sie `status: { registered: found }` |
| `client.rest.getPqcAccount`, `isPqcRegistered`, `getPqcStatus` | Sie riefen einen Pfad im Plural `/accounts/` oder den Namensraum `qor_` auf, die die öffentlichen Endpunkte damals nicht bereitstellten (HTTP 501, `-32601`). Lesen Sie die oben genannte REST-Route im Singular |
| `TxClient` / `bankSend` sowie die Rollup-, Multilayer- und Cross-VM-Clients signierten nur klassisch | Die Netzwerke lehnen das für jedes Konto mit Schlüssel ab. Senden Sie über `signAndBroadcastHybrid` |
| Fehlgeschlagene Transaktionen innerhalb eines Blocks verloren ihren Codespace | Lesen Sie die Transaktion über `GET /cosmos/tx/v1beta1/txs/{hash}` |
| Die exportierte Konstante `VERSION` von 0.8.3 meldete `0.8.0` | Lesen Sie die installierte Version aus `package.json` |
| `create-qorechain-dapp` 0.8.0 pinnte `@qorechain/sdk` / `@qorechain/evm` auf `^0.3.0` (ein Caret auf eine 0.x-Version bleibt innerhalb von 0.3) | Führen Sie nach dem Scaffolding `npm i @qorechain/sdk@latest` aus |
| `@qorechain/react` 0.8.x ließ den Status des registrierten Schlüssels auf den öffentlichen Endpunkten unlesbar | Verwenden Sie `@qorechain/react` 0.9.0 oder neuer |

:::caution Ältere Fixes
SDK **0.6.1** behob einen konsenskritischen Bug: Die Tx-Body-Extension
`/qorechain.pqc.v1.PQCHybridSignature` wurde JSON-serialisiert in
`Any.value` geschrieben und **von der Chain bei CheckTx abgelehnt**. Hybride
(PQC + klassische) Transaktionen, die mit SDK ≤ 0.6.0 erstellt wurden, werden
on-chain abgelehnt. **0.8.0** hat die Konto-Helfer für Wallet-Signaturen entfernt (siehe
[Konten & PQC-Signierung](/sdk/concepts/accounts-pqc#phantom)).
:::

## TypeScript

Das Kern-Paket:

```bash
npm i @qorechain/sdk
```

Es zielt auf Node.js 20+ und liefert ESM, CommonJS sowie Typdefinitionen. Die
Beispiele für hybride Transaktionen in dieser Dokumentation importieren außerdem `StargateClient` aus
`@cosmjs/stargate` (`npm i @cosmjs/stargate`).

### EVM-Adapter

`@qorechain/evm` ist ein schlanker, typsicherer Adapter über [viem](https://viem.sh).
viem ist eine **Peer-Abhängigkeit** — installieren Sie es zusätzlich:

```bash
npm i @qorechain/evm viem
```

Veröffentlicht auf npm unter `0.17.1`. Es exportiert die viem-Chains `qorechain` (Chain-ID 9801) und `qorechainTestnet` (9800) sowie die Helfer für das [EVM-Autorisierungsfenster](/sdk/guides/evm#evm-window).

### SVM-Adapter

`@qorechain/svm` ist ein schlanker Adapter über
[`@solana/web3.js`](https://solana.com/docs/clients/javascript), das eine
**Peer-Abhängigkeit** ist:

```bash
npm i @qorechain/svm @solana/web3.js
```

Veröffentlicht auf npm unter `0.17.1`.

### React-Kit

`@qorechain/react` ist die offizielle React-Schicht über `@qorechain/sdk` — ein
Provider, Hooks sowie die Komponenten `ConnectButton` / `PqcStatusBadge`.
`react` (>=18) ist eine Peer-Abhängigkeit:

```bash
npm i @qorechain/react
```

Veröffentlicht auf npm unter `0.17.1`; es hängt von `@qorechain/sdk` `^0.17.1` ab. Siehe den [React-Kit-Leitfaden](/sdk/guides/react).

### Scaffolder

`create-qorechain-dapp` (npm, `0.17.1`) erzeugt eine sofort lauffähige dApp:

```bash
npm create qorechain-dapp@latest my-dapp
```

Die generierten `package.json`-Dateien hängen von dem SDK-Release ab, mit dem der Scaffolder
ausgeliefert wird (`@qorechain/sdk` `^0.17.1`; die EVM-Vorlagen verwenden `@qorechain/evm` `^0.17.1`). Version 0.13.1 änderte nur die Vorlagen und spätere Versionen enthalten diese Korrekturen; siehe [Scaffolder und CLI](/developer-tools/scaffolders-and-cli#template-fixes-0131). Es hat außerdem die Vorlagen `foundry`, `hardhat`, `viem-wagmi` und `cosmwasm` für die Contract-Arbeit.
Version 0.8.0 des Scaffolders schrieb Bereiche `^0.3.0`, die bei einer 0.x-Version
innerhalb von 0.3 bleiben und für die Live-Netzwerke nicht signieren können; wenn Sie mit 0.8.0 ein Scaffolding durchgeführt haben, führen Sie
`npm i @qorechain/sdk@latest` aus. Siehe die [CLI-Referenz](/sdk/reference/cli).

## Python

```bash
pip install qorechain-sdk
```

Erfordert Python 3.10+. Das Paket liefert Type Hints und einen `py.typed`-Marker.

> Die Distribution wird als `qorechain-sdk` installiert (veröffentlicht auf PyPI unter `0.17.1`),
> wird aber **als `qorsdk` importiert**:
>
> ```python
> import qorsdk
> ```

## Go

```bash
go get github.com/qorechain/qorechain-sdk/packages/go/...
```

Erfordert Go 1.23+. Importieren Sie die benötigten Sub-Pakete, zum Beispiel:

```go
import (
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/client"
    "github.com/qorechain/qorechain-sdk/packages/go/qorechain/accounts"
)
```

Veröffentlicht als eigenständiges Go-Modul (getaggt als `packages/go/v0.17.1`). Pinnen Sie die Version
explizit: `go get github.com/qorechain/qorechain-sdk/packages/go@v0.17.1`.

## Rust

```bash
cargo add qorechain-sdk
```

Oder, um den Repository-Stand (Head) zu verfolgen:

```toml
[dependencies]
qorechain-sdk = { git = "https://github.com/qorechain/qorechain-sdk" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

Erfordert Rust 1.74+. Die Lese-Clients sind asynchron (Tokio). Die Crate wird als
`qorechain` importiert (`use qorechain;`).

> Veröffentlicht auf crates.io als `qorechain-sdk` (0.17.1); `cargo add qorechain-sdk`
> installiert das neueste Release.

## Java

Maven (`pom.xml`):

```xml
<dependency>
  <groupId>io.github.qorechain</groupId>
  <artifactId>qorechain-sdk</artifactId>
  <version>0.16.1</version>
</dependency>
```

Oder Gradle:

```groovy
implementation 'io.github.qorechain:qorechain-sdk:0.16.1'
```

> Veröffentlicht auf Maven Central als `io.github.qorechain:qorechain-sdk` (0.16.1 ist die aktuelle Version; 0.16.2, 0.17.0 und 0.17.1 folgen nach dem 1. Januar 2027). Es braucht JDK 17 oder neuer. Central hat keinen Build
> 0.8.0 oder 0.8.1, verwenden Sie daher auf den Live-Netzwerken 0.8.2 oder neuer. 0.9.1 war ein
> reines Java-Release, das Bouncy Castle von 1.80 auf 1.85 hob, ohne API-Änderung.

## Verwandte Pakete {#related-packages}

| Paket | Zweck | Version |
| --- | --- | --- |
| `@qorechain/wallet-adapter` | Wallet-seitige Helfer: Wallet-Erzeugung (`generateQoreWallet`), hybrides Signieren mit `eth_secp256k1` (`signHybridEth`, `QoreChainSigner`), MetaMask-Netzwerkregistrierung (`addQoreEvmToWallet`), Message-Builder für Authenticators und EVM-Fenster (seit 0.6.2 ist ein EVM-Fensterumfang erforderlich), der v2-Abstract-Account-Digest. Seit 0.6.2 baut `registerPqcKeyMsg` die Schlüsselregistrierung samt Besitznachweis. Peer-Abhängigkeiten: `@cosmjs/proto-signing` und `@cosmjs/stargate` `^0.32` (das SDK verwendet cosmjs 0.39, daher meldet npm bei der Installation beider in einem Projekt einen Peer-Konflikt, `ERESOLVE`; halten Sie sie in getrennten Projekten oder übergeben Sie `--legacy-peer-deps`) | 0.6.4 |
| `@qorechain/chain-bridge` | Serverseitiger Worker für Backends: leitet den PQC-Schlüssel ab, signiert hybrid und sendet (`sendTokens`, `registerPqc` und mehr). Übergeben Sie `cosmosRest`: Damit trägt eine Registrierung den Besitznachweis, sobald das Netzwerk v3.2.3 angewendet hat (ab v3.3.0 verlangen ihn beide Netzwerke für jede neue Registrierung), und eine PQC-artige Ablehnung wird vor jeder erneuten Registrierung gegen die Chain geprüft (ein anderer registrierter Schlüssel löst `pqc_key_mismatch` aus, statt eine zweite Registrierung zu bezahlen) | 0.2.5 |
| `@qorechain/pqc` | Rein standardbasierte Primitive für ML-DSA / ML-KEM / SHAKE-256 sowie `hybridSignBytes` (siehe [Post-Quantum Signing](/developer-guide/post-quantum-signing)); auch auf PyPI, crates.io, Maven Central und dem Go-Proxy (Go `v0.2.6`); Maven Central steht bei 0.2.5 | 0.2.6 |
| `@qorechain/handles` | Verifizierte `@handle`-Auflösung (`HandleClient`): Sie liefern den öffentlichen Schlüssel der Registry und einen Pin-Speicher, und Sie pinnen, nachdem der Nutzer die Adresse gesehen hat; das Paket pinnt nie von selbst. Siehe [Chain Bridge und Handles](/developer-tools/chain-bridge#handles) | 0.1.0 |
| `@qorechain/connect` | **Auf npm als veraltet markiert und nicht mehr gepflegt; verwenden Sie es nicht für neue Arbeiten. Verwenden Sie stattdessen [`@qorechain/wallet-adapter`](/developer-tools/wallet-adapter) (Ersatz für die QoreX-Verbindung steht in der [Übersicht der Entwickler-Tools](/developer-tools/overview#group-connect)).** Ein einziger Connector für EVM-, Cosmos- und SVM-Wallets, aufgebaut auf dem Wallet-Adapter (sein Peer-Bereich ist `@qorechain/wallet-adapter` `^0.2.1`, der 0.6.x nicht einschließt). Er öffnet kein [EVM-Autorisierungsfenster](/sdk/guides/evm#evm-window), sodass ein EVM-Versand darüber abgelehnt wird, bis das Konto einen registrierten Schlüssel und ein offenes Fenster hat | 0.2.1 |
| `@qorechain/rdk` | Client des Rollup Development Kit (siehe [Rollups](/rollups/why)). Ab 0.7.0 hängt er von `@qorechain/sdk` `^0.10.0` und `@qorechain/evm` `^0.8.0` ab (auf npm geprüft, 4. November 2026). Ein Caret auf eine 0.x-Version bleibt innerhalb dieser Minor-Version, sodass eine App mit dem SDK 0.17.1 für das Kit eine zweite, verschachtelte SDK-0.10.x-Kopie erhält; halten Sie die beiden getrennt (übergeben Sie keinen Client von einer Kopie an die andere), bis ein Kit-Release auf ein aktuelles SDK wechselt. Signiert nur hybrid, wenn Sie ein `pqcKeypair` übergeben; Lesevorgänge funktionieren ohne. Auch als `qorechain-rdk` auf PyPI, crates.io und Maven Central sowie als Go-Modul veröffentlicht (pinnen Sie `@v0.10.0`); ab 0.8.0 signieren diese vier Clients ebenfalls hybrid (frühere Versionen signierten nur klassisch; Java benötigt Java 21; Java auf Maven Central bleibt bis Anfang Januar bei 0.9.1). Siehe [RDK 0.8.0: Änderungen und Einschränkungen](/rollups/deploying-a-rollup#rdk-050-limits) und [RDK 0.10.0 und v3.3.0](/rollups/rdk-v330) | 0.10.0 |
| `@qorechain/rdk-cli` | Die `qorollup`-Operator-CLI für das RDK. Seit 0.7.1 signieren ihre Transaktionsbefehle (`create`, `pause`, `resume`, `stop`, `withdraw`) hybrid (0.7.0 und früher signierten nur klassisch und wurden von den Netzwerken abgelehnt); von npm installiert läuft sie, und `--version` gibt die installierte Version aus (0.6.1 und früher gaben nichts aus) | 0.10.0 |
| `@qorechain/qoreseal` | QoreSeal: verschlüsselt eine Nutzlast an die ML-KEM-1024-Schlüssel, die Konten im KEM-Register veröffentlichen (SDK 0.12.0 und später registrieren und lesen die Schlüssel; QoreSeal übernimmt die Verschlüsselung). Auch auf PyPI (`qorechain-qoreseal`; Wheels für macOS, Linux und Windows), crates.io, Maven Central (0.2.1; `io.github.qorechain:qoreseal` und `qoreseal-android`; Kotlin-Nutzer brauchen Kotlin 2.3 oder neuer), dem Go-Modul-Proxy (`github.com/qorechain/qoreseal/go`, Go `v0.2.2`) und als Swift-Paket. Siehe [QoreSeal](/developer-tools/qoreseal) | 0.2.2 |
| `@qorechain/asset-kit` | Asset Kit: Werkzeuge für zugangsbeschränkte Real-World-Asset-Token auf der EVM Engine, mit Clients in TypeScript, Python, Java und Go sowie Solidity-Contracts (`forge install qorechain/qorechain-asset-kit@v0.1.0`). Apache-2.0, mit Ausnahme der ERC-3643-Skripte und -Tests (GPL-3.0-or-later). Die nativen Module, die es beschreibt, sind ein Vorschlag und nicht gebaut. Auch `qorechain-asset-kit` auf PyPI und `io.github.qorechain:asset-kit` auf Maven Central. Siehe [Asset Kit](/developer-tools/asset-kit) | 0.1.0 |
| `@qorechain/qoresign` | QoreSign: Wallet- und Backend-Signierung sowie `inspectTransaction`, um die Post-Quanten-Ebene einer bestätigten Transaktion zu prüfen. Auch auf PyPI, crates.io und Maven Central (dort 0.3.1). Siehe [QoreSign](/qoresign/overview) | 0.3.2 |
| `create-qorechain-rollup` | Scaffolder für Rollup-Starter; seine Vorlagen hängen von `@qorechain/rdk` `^0.10.0` ab und signieren hybrid, wenn sie Ihren Post-Quanten-Schlüssel aus `QORE_MNEMONIC` oder `QORE_PQC_SEED_HEX` auflösen können | 0.10.0 |

## Weiter

Fahren Sie mit dem [Schnellstart](/sdk/quickstart) fort, um sich zu verbinden und den On-Chain-Zustand zu lesen.
