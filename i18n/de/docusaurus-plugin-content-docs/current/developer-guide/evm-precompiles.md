---
slug: /developer-guide/evm-precompiles
title: EVM-Precompiles
sidebar_label: EVM-Precompiles
sidebar_position: 6
---

# EVM-Precompiles

QoreChain erweitert die QoreChain-EVM-Engine um **sechs benutzerdefinierte precompiled Contracts**, die Protokollfunktionen auf Protokollebene direkt für Solidity zugänglich machen. Diese Precompiles bieten On-Chain-Zugriff auf Post-Quanten-Kryptografie, KI-Risikobewertung, Cross-VM-Messaging und PRISM-Konsensparameter.

:::warning Nicht aktiv im Mainnet; zwölf Precompiles aktiv im Testnet
Die sechs untenstehenden QoreChain-Precompiles sind **in den Knoten kompiliert**, aber die EVM ruft nur Adressen auf, die im Parameter `active_static_precompiles` stehen. Im **`qorechain-vladi`**-Mainnet (EVM-Chain-ID **9801**) ist diese Liste zum Zeitpunkt der Erstellung leer, daher ist dort **keines aktiv**. Im **`qorechain-diana`**-Testnet (EVM-Chain-ID **9800**) sind PQC Verify, PQC Key Status und PRISM Consensus Params aktiv, aktiviert durch den Testnet-Governance-Vorschlag 21 (angenommen am 27. Oktober 2026), und die CrossVM Bridge (`0x…0901`) steht ebenfalls in der Liste (gelesen am 7. November 2026; sie läuft mit einer Allowlist geprüfter Contracts, siehe [Netzwerkstatus](#network-status)). Die beiden KI-Precompiles sind in keinem der beiden Netzwerke aktiv. Seit dem 13. Dezember 2026 (Testnet-Governance-Vorschlag 78) enthält die Testnet-Liste außerdem die [Standard-Precompiles](#standard-precompiles). Ein Aufruf einer Adresse, die nicht in der Liste steht, **gelingt und liefert leere Daten (`0x`)**; er revertiert nicht und liefert keinen Fehler. Siehe [Netzwerkstatus](#network-status), bevor Sie sich auf eines davon verlassen.
:::

## Netzwerkstatus {#network-status}

| Precompile | Adresse | `qorechain-vladi` (Mainnet) | `qorechain-diana` (Testnet) |
| --- | --- | --- | --- |
| CrossVM Bridge | `0x…0901` | Nicht aktiv | **Aktiv** mit einer Allowlist (Liste gelesen am 7. November 2026; ein `eth_call` nach dem v3.2.7-Upgrade erreichte einen Contract auf der Allowlist und wurde für einen außerhalb der Liste abgelehnt; siehe [Multi-VM](/rollups/multi-vm)). Seit v3.2.10 erreicht es auch SVM-Programme auf der Allowlist ([EVM zu SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)) |
| PQC Verify | `0x…0A01` | Nicht aktiv | **Aktiv** (seit 27. Oktober 2026) |
| PQC Key Status | `0x…0A02` | Nicht aktiv | **Aktiv** (seit 27. Oktober 2026) |
| AI Risk Score | `0x…0B01` | Nicht aktiv | Nicht aktiv |
| AI Anomaly Check | `0x…0B02` | Nicht aktiv | Nicht aktiv |
| PRISM Consensus Params | `0x…0C01` | Nicht aktiv | **Aktiv** (seit 27. Oktober 2026) |

Status, wie er am 27. Oktober 2026 aus dem Live-Parameter `active_static_precompiles` gelesen wurde (das Mainnet am 4. November 2026 nach v3.2.6 erneut gelesen: weiterhin leer; beide Netzwerke am 7. November 2026 erneut gelesen: Mainnet leer, Testnet mit `0x…0901`, `0x…0A01`, `0x…0A02` und `0x…0C01`). Es ist ein per Governance geänderter Chain-Parameter, daher ändert sich die Liste jedes Netzwerks nur, wenn ein Governance-Vorschlag angenommen wird; die Testnet-Liste wurde durch Vorschlag 21 gesetzt. Das Release v3.2.3 (Mainnet, 20. Oktober 2026) hat die gehärteten Versionen der CrossVM Bridge und des AI-Anomaly-Precompiles hinter einem Protokoll-Feature in die Binärdatei aufgenommen, aber kein Precompile aktiviert, und weder v3.2.4 (Mainnet seit dem 23. Oktober 2026, Testnet seit dem 19. Oktober 2026) noch v3.2.6 (Mainnet seit dem 4. November 2026) noch v3.2.7 (Testnet seit dem 6. November 2026, Mainnet seit dem 12. November 2026) noch v3.2.8 (Testnet seit dem 12. November 2026, Mainnet seit dem 18. November 2026) ändert daran etwas: Die Mainnet-Liste wurde am 12. November 2026 erneut gelesen und war weiterhin leer. Am 29. November 2026, als das Mainnet v3.2.9 ausführte, war sie ebenfalls leer. Diese Tabelle führt nur auf, was angewendet ist: Ein Vorschlag, der sich noch in der Abstimmungsphase befindet, ist kein Status. Am 14. Dezember 2026 enthielt die Testnet-Liste außerdem die Standard-Precompiles `0x…0100`, `0x…0400`, `0x…0800`, `0x…0801`, `0x…0802`, `0x…0804`, `0x…0805` und `0x…0806`, hinzugefügt durch Testnet-Vorschlag 78; die Mainnet-Liste war leer.

Prüfen Sie die aktuelle Liste selbst (eine leere Liste bedeutet: keines ist aktiv):

```bash
curl -s https://api.qore.host/cosmos/evm/vm/v1/params | jq .params.active_static_precompiles
curl -s https://api-testnet.qore.host/cosmos/evm/vm/v1/params | jq .params.active_static_precompiles
```

### Schutz gegen leere Rückgabedaten {#guard}

Da eine inaktive (oder nicht zu QoreChain gehörende) Adresse Erfolg ohne Daten zurückgibt, lesen Sie die rohen Rückgabe-Bytes eines Low-Level-Aufrufs niemals, ohne ihre Länge zu prüfen. `abi.decode` und typisierte Interface-Aufrufe revertieren bei leeren Daten, was das sichere Ergebnis ist; ein selbst geschriebener Low-Level-Aufruf muss dies explizit prüfen:

```solidity
(bool ok, bytes memory ret) = address(0x0000000000000000000000000000000000000a02)
    .staticcall(abi.encodeWithSignature("pqcKeyStatus(address)", account));
require(ok && ret.length >= 128, "precompile not active");
(bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven) =
    abi.decode(ret, (bool, uint8, bytes, bool));
require(registered && possessionProven, "key not registered with proof of possession");
```

`pqcKeyStatus` liefert vier Werte (`registered`, `algorithmId`, `pubkey`, `possessionProven`); dekodieren Sie alle vier. Ein Contract, der einem registrierten Schlüssel als Identität vertraut, sollte zusätzlich `possessionProven` verlangen: Vor v3.3.0 registrierte Schlüssel können unbewiesen sein (der Besitznachweis war damals optional; jede neue Registrierung seit v3.3.0 trägt einen), ohne diese Prüfung kann ein Konto, das früher registriert wurde, also einen von jemand anderem kopierten Public Key halten.

**Reihenfolge der Argumente.** Der Precompile ist `pqcVerify(bytes pubkey, bytes signature, bytes message)`. Der lokale SDK-Helper `pqcVerify(publicKey, message, signature)` aus `@qorechain/sdk` nimmt die Nachricht als zweites und die Signatur als drittes Argument. Übergeben Sie dem Precompile keine Argumente in der SDK-Reihenfolge (und umgekehrt): Der Aufruf liefert dann `false`. Der EVM-Helper `pqcVerify(client, { pubkey, signature, message })` aus `@qorechain/evm` nimmt benannte Felder und ruft den Precompile in dessen eigener Reihenfolge auf.

Senden Sie keinen Wert an diese Adressen. Sie sind nicht payable, und an eine inaktive Precompile-Adresse gesendeter Wert bleibt dort und kann nicht wiederhergestellt werden.

Im Testnet prüfen Sie so schnell, ob drei der aktiven Precompiles antworten (mit `cast` von Foundry; im Mainnet liefern diese Adressen stattdessen leere Daten):

```bash
RPC=https://evm-testnet.qore.host
cast call 0x0000000000000000000000000000000000000c01 "rlConsensusParams()(uint256,uint256,uint256,uint256)" --rpc-url $RPC
cast call 0x0000000000000000000000000000000000000a02 "pqcKeyStatus(address)(bool,uint8,bytes,bool)" 0x0000000000000000000000000000000000000001 --rpc-url $RPC
```

---

## Standard-Precompiles {#standard-precompiles}

Neben den sechs QoreChain-Precompiles enthält der Knoten die Standard-Precompiles von cosmos/evm. Für sie gilt dieselbe Regel: Sie laufen nur dort, wo die Governance ihre Adresse in `active_static_precompiles` aufgeführt hat, und der Community-Build des Knotens enthält sie nicht. Alle in dieser Tabelle sind im Testnet seit dem 13. Dezember 2026 aktiv, und keines ist im Mainnet aktiv.

| Adresse | Precompile |
| --- | --- |
| `0x…0100` | P-256 (zustandslos) |
| `0x…0400` | Bech32 (zustandslos) |
| `0x…0800` | Staking |
| `0x…0801` | Distribution |
| `0x…0802` | IBC-Transfer (ICS-20) |
| `0x…0804` | Bank (schreibgeschützt) |
| `0x…0805` | Governance |
| `0x…0806` | Slashing |

`0x…0803` (Vesting) ist im Upstream reserviert und **nicht implementiert**: An dieser Adresse befindet sich nichts. Staking, Delegation und Validator-Operationen sind auf QoreChain nur auf der nativen Lane möglich (siehe [Staking und Validatoren](/dashboard/staking-and-validators)); bauen Sie daher keine Staking-Abläufe auf dem Staking-Precompile auf. Quelle: `docs/EVM_PRECOMPILES.md` im öffentlichen Core-Repository beim Tag v3.2.8.

---

## Adresskarte der Precompiles

Die Gas-Angaben sind das, was der Knoten berechnet, sobald ein Precompile aktiv ist (pro Byte bedeutet pro Byte der Aufrufeingabe).

| Precompile               | Adresse                                       | Basis-Gas        | Beschreibung                                        |
| ------------------------ | ---------------------------------------------- | ----------------- | ---------------------------------------------------- |
| **CrossVM Bridge**       | `0x0000000000000000000000000000000000000901` | 50.000 + 4/Byte | Synchrone Cross-VM-Aufrufe (EVM zu QoreChain Native; im Testnet auch zur SVM) |
| **PQC Verify**           | `0x0000000000000000000000000000000000000a01` | 25.000 + 8/Byte   | Verifiziert ML-DSA-87-Post-Quanten-Signaturen        |
| **PQC Key Status**       | `0x0000000000000000000000000000000000000a02` | 2.500             | Prüft, ob ein Konto einen registrierten PQC-Schlüssel hat |
| **AI Risk Score**        | `0x0000000000000000000000000000000000000b01` | 50.000            | Ruft den KI-generierten Risikoscore für Transaktionsdaten ab |
| **AI Anomaly Check**     | `0x0000000000000000000000000000000000000b02` | 40.000            | Prüft, ob ein Transfer als anomal markiert ist       |
| **PRISM Consensus Params** | `0x0000000000000000000000000000000000000c01` | 1.500          | Liest die aktuellen PRISM-abgestimmten Konsensparameter |

---

## Solidity-Schnittstellen

### IQorePQC.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQorePQC {
    /// @notice Verify an ML-DSA-87 (Dilithium-5) signature
    /// @param pubkey The 2592-byte ML-DSA-87 public key
    /// @param signature The 4627-byte ML-DSA-87 signature
    /// @param message The original message bytes
    /// @return valid True if the signature is valid
    function pqcVerify(
        bytes calldata pubkey,
        bytes calldata signature,
        bytes calldata message
    ) external view returns (bool valid);

    /// @notice Check if an account has a registered PQC public key
    /// @param account The Ethereum-style address to check
    /// @return registered True if a PQC key is registered
    /// @return algorithmId The PQC algorithm identifier (1 = ML-DSA-87)
    /// @return pubkey The registered public key bytes (empty if not registered)
    /// @return possessionProven True only if the key was registered with a verified proof of possession
    function pqcKeyStatus(address account)
        external
        view
        returns (bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven);
}
```

Ab v3.2.4 (Mainnet seit dem 23. Oktober 2026, Testnet seit dem 19. Oktober 2026) trägt die Ausgabe von `pqcKeyStatus` einen vierten Ausgabewert, `bool possessionProven`, nach `pubkey`: ob der aktuelle Schlüssel des Kontos durch einen verifizierten Besitznachweis belegt wurde (siehe [Post-Quantum-Signierung](/developer-guide/post-quantum-signing#proof-of-possession)). Er wird überall zurückgegeben, wo das Precompile aktiv ist: Im Testnet ist er live (ein Aufruf für ein Konto ohne Schlüssel liefert `false, 0, 0x, false`), im Mainnet, sobald ein Upgrade das Precompile aktiviert. Die obige Schnittstelle listet alle vier Ausgaben. Ein Contract, der dem Schlüssel vertrauen muss, muss die vierte prüfen: Vor v3.3.0 registrierte Schlüssel können unbewiesen sein, daher genügt `registered` allein nicht.

### IQoreAI.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreAI {
    /// @notice Get the AI-generated risk score for transaction data
    /// @param txData The transaction data to evaluate
    /// @return score Risk score in basis points (0-10000)
    /// @return level Risk level: 0=SAFE, 1=LOW, 2=MEDIUM, 3=HIGH, 4=CRITICAL
    function aiRiskScore(bytes calldata txData)
        external
        view
        returns (uint256 score, uint8 level);

    /// @notice Check if a transfer is flagged as anomalous
    /// @param sender The sender address
    /// @param amount The transfer amount in wei
    /// @return anomalyScore The anomaly score (higher = more anomalous)
    /// @return flagged True if the transfer exceeds the anomaly threshold
    function aiAnomalyCheck(address sender, uint256 amount)
        external
        view
        returns (uint256 anomalyScore, bool flagged);
}
```

### IQoreConsensus.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreConsensus {
    /// @notice Get current PRISM-tuned consensus parameters
    /// @return blockTime Current target block time in milliseconds
    /// @return baseGasPrice Current base gas price in wei
    /// @return validatorSetSize Current active validator set size
    /// @return epoch Current PRISM epoch number
    function rlConsensusParams()
        external
        view
        returns (
            uint256 blockTime,
            uint256 baseGasPrice,
            uint256 validatorSetSize,
            uint256 epoch
        );
}
```

---

## Anwendungsbeispiele

### PQC Verify — Verifizierung einer Post-Quanten-Signatur

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./interfaces/IQorePQC.sol";

contract PQCVerifier {
    IQorePQC constant PQC = IQorePQC(0x0000000000000000000000000000000000000a01);

    /// @notice Verify a PQC signature and revert if invalid
    function verifyOrRevert(
        bytes calldata pubkey,
        bytes calldata signature,
        bytes calldata message
    ) external view {
        bool valid = PQC.pqcVerify(pubkey, signature, message);
        require(valid, "PQC signature verification failed");
    }
}
```

**Gaskosten:** 25.000 Basis + 8 Gas pro Byte Eingabedaten. Die Eingabe ist der ABI-kodierte Aufruf (Public Key mit 2592 Bytes, Signatur mit 4627 Bytes, die Nachricht sowie ABI-Offsets und Padding), sodass eine typische ML-DSA-87-Verifizierung ungefähr 85.000-90.000 Gas kostet.

### PQC Key Status — Prüfung der Kontoregistrierung

```solidity
contract PQCChecker {
    IQorePQC constant PQC_STATUS = IQorePQC(0x0000000000000000000000000000000000000a02);

    function requirePQCKey(address account) external view {
        (bool registered, , , bool possessionProven) = PQC_STATUS.pqcKeyStatus(account);
        require(registered, "Account must have a registered PQC key");
        require(possessionProven, "The key was registered without a proof of possession");
    }
}
```

:::caution possessionProven prüfen
Vor v3.3.0 registrierte Schlüssel können unbewiesen sein (der Besitznachweis war damals optional), daher zeigt `registered` allein nicht, dass das Konto den Schlüssel kontrolliert. Ein Contract, der sich auf einen registrierten Post-Quanten-Schlüssel stützt, muss zusätzlich verlangen, dass `possessionProven` wahr ist.
:::

**Gaskosten:** 2.500 pauschal.

### AI Risk Score — Bewertung des Transaktionsrisikos

```solidity
import "./interfaces/IQoreAI.sol";

contract RiskGate {
    IQoreAI constant AI = IQoreAI(0x0000000000000000000000000000000000000b01);

    uint8 constant MAX_ALLOWED_RISK = 2; // Allow up to MEDIUM

    function executeIfSafe(bytes calldata txData) external {
        (uint256 score, uint8 level) = AI.aiRiskScore(txData);
        require(level <= MAX_ALLOWED_RISK, "Risk level too high");

        // Proceed with execution...
    }
}
```

**Risikostufen:**

| Stufe    | Wert  |
| -------- | ----- |
| SAFE     | 0     |
| LOW      | 1     |
| MEDIUM   | 2     |
| HIGH     | 3     |
| CRITICAL | 4     |

Die Stufe stammt aus dem Schweregrad-Label der KI-Engine für die Transaktion; der Score wird in Basispunkten zurückgegeben (0 - 10000). Es gibt keine feste Zuordnung von Score-Bereichen zu Stufen, prüfen Sie daher anhand von `level` statt anhand von Score-Schwellen.

**Gaskosten:** 50.000 pauschal.

### AI Anomaly Check — Markierung verdächtiger Transfers

```solidity
contract AnomalyGuard {
    IQoreAI constant AI = IQoreAI(0x0000000000000000000000000000000000000b02);

    function safeTransfer(address sender, uint256 amount) external view {
        (uint256 anomalyScore, bool flagged) = AI.aiAnomalyCheck(sender, amount);

        if (flagged) {
            revert("Transfer flagged as anomalous");
        }
    }
}
```

**Gaskosten:** 40.000 pauschal.

### PRISM Consensus Params — Auslesen des Konsensstatus

```solidity
contract ConsensusReader {
    IQoreConsensus constant RL = IQoreConsensus(
        0x0000000000000000000000000000000000000c01
    );

    function getBlockTime() external view returns (uint256) {
        (uint256 blockTime, , , ) = RL.rlConsensusParams();
        return blockTime;
    }

    function getCurrentEpoch() external view returns (uint256) {
        (, , , uint256 epoch) = RL.rlConsensusParams();
        return epoch;
    }
}
```

**Gaskosten:** 1.500 pauschal, zuzüglich der Zustandslesezugriffe des Aufrufs zu den Standardkosten.

:::note Was die vier Werte sind
Ab v3.2.6 (beide Netzwerke führen es oder ein späteres Release aus; der Precompile selbst ist nur im Testnet aktiv) liefert `rlConsensusParams` die vom Modul `rlconsensus` gehaltenen Werte statt fester Platzhalter: das angewendete Blockzeit-Ziel in Millisekunden, die angewendete Gaspreis-Untergrenze, die `default_validator_set_size` des Moduls und die aktuelle Epoche des Agenten. Im Testnet lieferte es am 27. Oktober 2026 `5000`, `100`, `100`, `1` (dieselben angewendeten Werte wie `GET /qorechain/rlconsensus/v1/applied_params`, siehe [REST-/gRPC-Endpunkte](/api-reference/rest-grpc-endpoints#rlconsensus-module)). Das sind die eigenen Einstellungen des Moduls, **nicht die gemessene Blockzeit** (etwa 4,8 s im Mainnet und etwa 1,5 s im Testnet), und der Agent läuft im Testnet im Beobachtungsmodus und wendet daher nichts an. Im Mainnet steht die Adresse nicht in der Liste der aktiven: Ein `eth_call` darauf lieferte am 4. November 2026 leere Daten (`0x`), obwohl der v3.2.6-Code in der Binärdatei enthalten ist (`rl-params-precompile-live` ist aktiviert). Auf einem Knoten älter als v3.2.6 liefert derselbe Aufruf feste Platzhalter-Standardwerte.
:::

### CrossVM Bridge — Aufruf von QoreChain Native aus der EVM

:::warning
Das CrossVM-Bridge-Precompile ist im Mainnet **nicht aktiv** und im Testnet aktiv (gelesen am 7. November 2026), wo am 7. November 2026 im Testnet nach dessen v3.2.7-Upgrade ein schreibgeschützter `eth_call` darüber ausgeführt wurde: Ein Ziel auf der Allowlist erreicht den Contract, ein Ziel außerhalb wird mit `is not allowlisted` abgelehnt (Details unter [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability#synchronous-path-evm-to-qorechain-native)). Im Mainnet bleibt es aus, mit den Cross-VM-Aufrufen, auch wenn das Mainnet seit dem 22. Dezember 2026 v3.3.0 ausführt, bis zu einer gesonderten Governance-Entscheidung. Die Binärdatei enthält seit v3.2.3 eine gehärtete Version davon, die: einen `STATICCALL` verweigert; den verschachtelten Aufruf auf einem Gas-Zähler ausführt, der durch das begrenzt ist, was dem aufrufenden Frame noch bleibt, und ihn im Journal führt, sodass ein Revert im aufrufenden Contract auch die QoreChain Native-Seite rückgängig macht; nur QoreChain Native-Ziele auf der Allowlist erreicht (EVM-Ziele werden abgelehnt); und den Cross-VM-Circuit-Breaker beachtet. Bis ein Governance-Vorschlag es im Mainnet aktiviert, gibt es dort keinen synchronen EVM-zu-QoreChain Native-Pfad; siehe [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability) für den Nachrichtenpfad `MsgCrossVMCall`, der im Mainnet derzeit selbst abgeschaltet ist.
:::

Der Knoten dekodiert die Calldata als `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (4-Byte-Selektor, dann die ABI-kodierten Argumente). `targetVM` `1` ist ein QoreChain-Native-Contract. `targetVM` `2` ist ein SVM-Programm, im Testnet seit v3.2.10 (siehe [EVM zu SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `0` (die EVM) wird abgelehnt. Der Rest dieses Abschnitts behandelt QoreChain-Native-Ziele. Der `@qorechain/rdk`-Helfer `encodeCrossVmCalldata` kodiert dieses Layout ab 0.6.0 (frühere Releases kodierten eine andere Funktion), und sein `isCrossVmPrecompileActive` liest die aktuelle Liste `active_static_precompiles`; siehe [Multi-VM](/rollups/multi-vm).

**Gaskosten:** 50.000 Basis + 4 Gas pro Byte Eingabe, zuzüglich der Ausführungskosten des Ziel-Contracts. Details siehe [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability).

---

## Speicherorte der Schnittstellendateien

Die Solidity-Schnittstellendateien stehen im Repository für den direkten Import zur Verfügung:

```
contracts/
  interfaces/
    IQorePQC.sol
    IQoreAI.sol
    IQoreConsensus.sol
```

Installieren Sie sie in Ihrem Hardhat- oder Foundry-Projekt:

```bash
# Copy interfaces to your project
cp -r contracts/interfaces/ my-project/contracts/interfaces/
```

Oder referenzieren Sie sie über den Importpfad in Ihren Solidity-Dateien:

```solidity
import "./interfaces/IQorePQC.sol";
import "./interfaces/IQoreAI.sol";
import "./interfaces/IQoreConsensus.sol";
```

---

## Nächste Schritte

* [Cross-VM-Interoperabilität](/developer-guide/cross-vm-interoperability) — Vollständige Dokumentation zum Cross-VM-Messaging
* [EVM-Entwicklung](/developer-guide/evm-development) — Bereitstellung von Solidity-Contracts
* [Account Abstraction](/developer-guide/account-abstraction) — Authenticators für verknüpfte Wallets und Ausgaberegeln (im Testnet aktiviert, im Mainnet deaktiviert)
