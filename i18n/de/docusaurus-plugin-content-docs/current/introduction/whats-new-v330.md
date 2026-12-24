---
slug: /introduction/whats-new-v330
title: Neu in v3.3.0
sidebar_label: Neu in v3.3.0
---

# Neu in v3.3.0

Mit dem Release v3.3.0 deckt der Post-Quanten-Schutz alles ab, was ins Netzwerk gelangt: Konten, Blöcke, Node-Verbindungen, IBC-Relays und Bridge-Einzahlungen. Es bringt außerdem den Quantum Vault, die Solana-kompatible Lane, die QoreChain Bridge und die Möglichkeit, Gas in USDT zu bezahlen. Das Mainnet `qorechain-vladi` wechselte bei Höhe 4,881,500 am 22. Dezember 2026 von v3.2.10 auf v3.3.0 (Governance-Vorschlag 22); das Testnet `qorechain-diana` führt es seit dem 8. Dezember 2026 aus.

Es ändern sich keine Guthaben, Adressen, Denomination (`uqor`, 6 Dezimalstellen) oder Chain-ID, und es wird nichts migriert.

:::note Zwei Gruppen von Funktionen
**Mit dem Upgrade im Mainnet live:** die Einträge in [der ersten Tabelle](#live-on-mainnet). **In v3.3.0 eingebaut und im Mainnet schrittweise per Governance geöffnet:** die Einträge in [der zweiten Tabelle](#governance-opens). Diese sind im Testnet live und sind im Mainnet seit dem Upgrade geschlossen. Jede unten verlinkte Seite nennt, in welchem Netzwerk eine Funktion live ist.
:::

## Mit dem Upgrade im Mainnet live {#live-on-mainnet}

| Änderung | Was es für Sie bedeutet | Lesen |
| --- | --- | --- |
| Besitznachweis (Proof of Possession) | Eine neue Registrierung eines Post-Quanten-Schlüssels (`register-key-v2`) muss einen Nachweis tragen, dass der Registrierende den Schlüssel besitzt. Das alte `register-key` wird abgelehnt. Bereits registrierte Schlüssel funktionieren weiter. | [Schlüsselregistrierung](/developer-guide/key-registration) |
| Hybride Signierung, keine Ausnahmen | Jede Transaktion der Cosmos-Lane trägt die Signaturen ML-DSA-87 und secp256k1. Ein Konto ohne Schlüssel darf nur seine Schlüsselregistrierung senden. | [Post-Quanten-Signierung](/developer-guide/post-quantum-signing) |
| Post-Quanten-Konsens | Validatoren registrieren nach dem Upgrade einen ML-DSA-Konsensschlüssel. Die hybride Blocksignierung beginnt frühestens 43,200 Blöcke nach dem Upgrade und nur, wenn jeder gebondete Validator einen Schlüssel hat. Block-Header, die Partner und IBC sehen, behalten ihr Format. Im Mainnet ist die Aktivierungshöhe 4.924.700 (24. Dezember 2026). | [Node-Betreiber](/developer-guide/node-operators-v330) |
| Hybride Node-Verbindungen | Nodes mit v3.3.0 verbinden sich mit X25519 und ML-KEM-768 und einer ML-DSA-65-Identität. | [Node-Betreiber](/developer-guide/node-operators-v330) |
| ML-KEM-Schlüsselregister | Ein Konto veröffentlicht einen öffentlichen Verschlüsselungsschlüssel, damit andere Daten an es verschlüsseln können. Auch Multisig-Konten können einen halten. | [ML-KEM-Schlüssel](/developer-guide/kem-keys) |
| EVM-Gas-Obergrenze | Eine Transaktion darf höchstens 16,777,216 Gas verbrauchen (vorher 30,000,000). | [EVM-Entwicklung](/developer-guide/evm-development) |
| Cross-VM-Callback | Contracts rufen über VMs hinweg mit `executeCrossVMCallWithCallback` auf. | [Cross-VM-Aufrufe mit Callback](/developer-guide/cross-vm-callback) |
| Lesbare Autorisierung | Ein verknüpfter Wallet-Schlüssel signiert einen lesbaren Text oder EIP-712-Daten, nie einen bloßen Digest. Abstrakte Konten bleiben im Mainnet vorerst aus. | [Verknüpfte Schlüssel](/developer-guide/linked-key-signing) |
| Suchlimits | `tx_search` und `block_search` lehnen eine Abfrage ab, die mehr als 100,000 Ergebnisse trifft. Fragen Sie per Höhenbereich ab. | [Node-Betreiber](/developer-guide/node-operators-v330#rpc-search) |
| Kein statischer EVM-Precompile aktiv | Im Mainnet ist beim Upgrade keiner der statischen Precompiles aktiv. Jeder öffnet sich erst durch einen späteren Governance-Vorschlag. | [EVM-Precompiles](/developer-guide/evm-precompiles) |

## In v3.3.0 eingebaut, im Mainnet schrittweise per Governance geöffnet {#governance-opens}

Diese Funktionen sind in der Binärdatei v3.3.0 enthalten und laufen heute im Testnet. Im Mainnet starten sie geschlossen und öffnen sich nur durch einzelne Governance-Abstimmungen. Nichts davon steht Mainnet-Nutzern beim Upgrade offen.

| Funktion | In einer Zeile | Lesen |
| --- | --- | --- |
| Quantum Vault | Ein Tresor mit verzögerten Auszahlungen, einem Offline-Wiederherstellungsschlüssel aus einer zweiten Post-Quanten-Familie und einem sofortigen Einfrieren. | [Quantum Vault](/user-guide/quantum-vault), [CLI-Leitfaden](/developer-guide/quantum-vault-cli) |
| Solana-kompatible Lane (SVM) | Solana-Programme und -Wallets auf QoreChain, mit Cross-VM-Aufrufen zwischen EVM, SVM und QoreChain Native. | [SVM in v3.3.0](/developer-guide/svm-v330) |
| QCB-Bridge | Eine Bridge, die von QoreChains eigenen Light Clients für Ethereum, Base, BNB Chain und Solana verifiziert wird. Zuerst eingehend; ausgehend und gewrapptes QOR erst nach einem externen Audit. | [QCB-Bridge](/developer-guide/qcb-bridge) |
| IBC über QORel | Der QoreChain-Relayer signiert hybride Transaktionen; ein Komitee kann Partner-Header bestätigen, sobald die Governance eines einsetzt. | [QORel](/qorel/overview) |
| USDT-Gas | Der Mechanismus zum Bezahlen von Gebühren in USDT ist installiert und aus. | [Gas in USDT bezahlen](/developer-guide/usdt-gas) |

## Wallets und Werkzeuge

- **QoreX 1.2.9** weist einen älteren Schlüssel automatisch und einmalig nach; zeigt für verknüpfte Schlüssel eine lesbare Autorisierung; und fügt ein ML-KEM-Schlüsselfenster hinzu. Siehe [ML-KEM-Schlüssel](/developer-guide/kem-keys#qorex).
- **SDKs:** [SDK 0.17.1](/sdk/install#whats-new-0171) in TypeScript, Python, Go und Rust (Java 0.16.1; 0.16.2, 0.17.0 und 0.17.1 folgen nach dem 1. Januar 2027; die Client-Unterstützung für v3.3.0 kam mit [0.16.2](/sdk/install#whats-new-0160)), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2 und QoreSeal 0.2.2.

## Upgrade-Tag

Betreiber und Börsen: Folgen Sie [Einen Node mit v3.3.0 betreiben](/developer-guide/node-operators-v330). Nutzer und Entwickler: [Mainnet-Upgrade auf v3.3.0](/developer-guide/upgrade-v330). Beim Wechsel gibt es eine kurze Pause ohne Blöcke; RPC-, REST- und EVM-Endpunkte hängen oder liefern Fehler, bis wieder Blöcke entstehen. Dienste sollten daher warten und es erneut versuchen, statt einen Fehler zu melden oder eine Transaktion doppelt zu senden.
