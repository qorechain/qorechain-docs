---
slug: /rollups/data-availability
title: Datenverfügbarkeit
sidebar_label: Datenverfügbarkeit
sidebar_position: 4
---

# Datenverfügbarkeit

Datenverfügbarkeit (Data Availability, DA) ist die Garantie, dass die Transaktionsdaten hinter dem Zustand eines Rollups irgendwo veröffentlicht werden, wo jeder sie lesen kann — sodass jeder den Zustand des Rollups unabhängig rekonstruieren und verifizieren kann. Das RDK definiert drei DA-Backends; heute ist nur `native` implementiert.

| Backend | Was es ist | Status |
| ------- | ---------- | ------ |
| **`native`** | On-Chain-Blob-Speicher innerhalb von QoreChain selbst | Implementiert; ab v3.2.8 werden Daten mit `MsgPostRollupData` gesendet (siehe unten) |
| **`celestia`** | Datenverfügbarkeit über IBC zu Celestia, einer dedizierten modularen DA-Schicht | Nicht implementiert |
| **`both`** | Native und Celestia zusammen, zur Redundanz | Verhält sich heute exakt wie `native` |

:::caution Fähigkeit im frühen Stadium
Im Mainnet wurde kein Rollup erstellt (das Testnet hat Rollups; geprüft am 11. Dezember 2026), und die DA-Backends sind nur teilweise implementiert. Der Status jedes Backends ist unten angegeben; validieren Sie auf dem **`qorechain-diana`**-Testnet, bevor Sie sich auf eines davon verlassen.
:::

---

## Native DA (On-Chain-Blob-Speicher)

Native DA ist der On-Chain-Blob-Speicher innerhalb von `x/rdk`: Jeder Blob wird über Rollup-ID und Blob-Index adressiert, trägt ein **SHAKE-256-Commitment** seiner Bytes und wird nach dem Aufbewahrungsfenster geprunt, während sein Commitment erhalten bleibt.

:::note Daten senden (v3.2.8 und später)
Ab dem Release v3.2.8 (im Testnet seit dem 12. November 2026, im Mainnet seit dem 18. November 2026) werden Daten mit `MsgPostRollupData` (`tx rdk post-data`) gesendet. Die Bytes bleiben in der Transaktion, und die Chain hält ein SHA-256-Commitment unter der nächsten Inbox-Sequenz des Rollups. Ein Batch eines Native-DA-Rollups, der nicht Based Sequencing nutzt, darf einen aufbewahrten Beitrag mit einem `data_hash` benennen, der diesem SHA-256 entspricht; ein Batch eines Based-Rollups trägt den Hash des Inbox-Bereichs. Lassen Sie `data_hash` andernfalls leer. Siehe [Rollup-Daten senden](/rollups/rdk-v328#posting-data).

Vor v3.2.8 gab es keine Transaktionsnachricht zum Senden von Daten, sodass ein Batch auf einem `native`- oder `both`-Rollup `data_hash` leer lassen musste. Die Prüfung `dataHashError` des RDK und die Vorlagen ab 0.6.1 folgen dieser älteren Regel.
:::

Schlüsselkonzepte:

* **Blobs.** Ein Blob ist einer Rollup-ID und einem Blob-Index zugeordnet.
* **Commitments.** Jeder Blob trägt ein 32-Byte-SHAKE-256-Commitment seiner Daten, sodass ein Blob gegen das verifiziert werden kann, was committet wurde, ohne dem Speichernden vertrauen zu müssen. (Der TypeScript-Helfer `buildDaBlob()` hashte in 0.6.2 und früher mit SHA-256, sodass sein `dataHash` nicht mit dem Commitment der Chain übereinstimmte; ab 0.7.0 ist sein Commitment das SHAKE-256 der Chain.)
* **Namespaces.** Blobs können einen rollup-spezifischen Namespace tragen, wodurch die Daten jedes Rollups innerhalb des gemeinsam genutzten Speichers logisch getrennt bleiben.
* **Aufbewahrung und Pruning.** Native Blobs werden für `blob_retention_blocks` aufbewahrt (432,000 Blöcke — etwa 24 Tage bei der aktuellen Blockzeit des Mainnets von ≈4.8 s; der Wert ändert sich mit der Blockzeit) und dann geprunt, um den On-Chain-Speicher nachhaltig zu halten. Ab Chain v3.2.8 beträgt die Standard-Aufbewahrung für gesendete Daten 648.000 Blöcke (höchstens 25.920.000) und sie ist nie kürzer als das Challenge-Fenster. Nach dem Pruning werden die rohen Blob-Daten entfernt, während die Commitment-Metadaten erhalten bleiben, sodass das historische Commitment verifizierbar bleibt, auch wenn die Bytes nicht mehr on-chain gespeichert sind.

Die maximale Blob-Größe und das Aufbewahrungsfenster werden durch die Live-Modulparameter geregelt. Fragen Sie sie ab, bevor Sie um ein bestimmtes Limit herum planen:

```bash
qorechaind query rdk config
```

Blob-Metadaten (nicht die Bytes) sind über REST unter `/qorechain/rdk/v1/blob/{rollup_id}/{blob_index}` lesbar, was beide Netzwerke bereitstellen; sie enthalten `expires_at_height`.

---

## Celestia DA (IBC zu Celestia)

Celestia DA ist **nicht implementiert**. Ein Rollup, dessen DA-Backend `celestia` ist, kann keine Daten senden (das Modul gibt einen Fehler zurück). Das geplante Design veröffentlicht Datenverfügbarkeit über IBC zu **Celestia**, einem dedizierten modularen DA-Netzwerk, und verankert das Settlement weiterhin auf QoreChain; im Mainnet ist kein IBC-Kanal geöffnet, und die offenen Kanäle im Testnet (zehn, geprüft am 11. Dezember 2026) sind Token-Transfer-Kanäle (`ics20-1`), keine Datenverfügbarkeits-Kanäle (siehe [Bridge-Architektur](/architecture/bridge-architecture)). Verwenden Sie `native`.

---

## Both (Redundanz)

Das `both`-Backend ist dafür gedacht, **gleichzeitig in native und Celestia** zu schreiben. Heute verhält sich `both` exakt wie `native`: Nur die native Kopie wird gespeichert, und die Celestia-Hälfte wird mit einer protokollierten Warnung übersprungen. Behandeln Sie es nicht als zwei unabhängige Kopien.

---

## Ein Backend wählen

| Wenn Sie ... wünschen | Wählen Sie |
| -------------- | ------ |
| Die einfachste, vollständig On-Chain-Option, die die Sicherheit von QoreChain erbt | **`native`** |
| DA auf eine dedizierte modulare Schicht auszulagern | **`celestia`** — nicht implementiert |
| Redundanz über zwei Speicher | **`both`** — heute wie `native` |

Wie DA in das umfassendere Settlement-Bild passt, erfahren Sie unter **[Rollups – Übersicht](/rollups/overview)**. Für die Referenz auf niedrigerer Modulebene siehe die Seite **[Rollup Development Kit](/architecture/rollup-development-kit)**.
