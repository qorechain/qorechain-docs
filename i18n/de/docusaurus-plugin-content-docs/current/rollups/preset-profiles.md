---
slug: /rollups/preset-profiles
title: Preset-Profile
sidebar_label: Preset-Profile
sidebar_position: 2
---

# Preset-Profile

Das RDK liefert **Preset-Profile** mit, die schlüsselfertige Rollup-Konfigurationen bereitstellen, abgestimmt auf gängige Anwendungskategorien. Ein Preset bündelt einen Settlement-Modus, einen Sequencer-Modus, ein Data-Availability-Backend und Ausführungsparameter, sodass Sie ein Rollup starten können, ohne jede Option einzeln auswählen zu müssen.

Ein Profil wird positionell an `create-rollup` übergeben:

```bash
qorechaind tx rdk create-rollup [rollup-id] [profile] [stake-amount]
```

:::note
Die untenstehenden Werte pro Preset entsprechen den ausgelieferten Profil-Standardwerten von **`@qorechain/rdk`**, die die veröffentlichte Profiltabelle des Netzwerks widerspiegeln. Im Mainnet wurde kein Rollup erstellt. Das Testnet hat Rollups, darunter SNARK-Rollups mit finalisierten Batches (geprüft am 11. Dezember 2026). Fragen Sie die aktuellen Modulparameter mit `qorechaind query rdk config` ab (oder `rdk.params()` aus `@qorechain/rdk`, das `GET /qorechain/rdk/v1/params` liest, in beiden Netzwerken bereitgestellt), um die maßgebliche Konfiguration zu erhalten, und validieren Sie auf dem **`qorechain-diana`**-Testnet, bevor Sie ins Mainnet gehen.
:::

---

## Die Preset-Profile

Jedes Preset bündelt ein Settlement-Paradigma (und das Beweissystem, das dieses Settlement erfordert), einen Sequencer-Modus, ein Data-Availability-Backend, ein Gas-Modell und eine VM:

| Profil | Settlement (Beweis) | Sequencer | DA | Gas-Modell | VM | Vorgesehener Anwendungsfall |
| ------- | ------------------ | --------- | -- | --------- | -- | ----------------- |
| **`defi`** | zk (SNARK); **nicht produktionsreif, siehe unten** | dedicated | native | EIP-1559 | EVM | DeFi- und AMM-artige Anwendungen — Lending-Märkte, DEXs und Derivate, bei denen schnelle Finalität und vorhersehbare Gebühren zählen |
| **`gaming`** | based | based | native | flat | custom | Spielzustände mit hohem Durchsatz und niedriger Latenz sowie In-Game-Ökonomien |
| **`nft`** | optimistic (fraud) | based | native (Celestia DA geplant) | standard | QoreChain Native (`native`) | NFT-Minting, Marktplätze und digitale Sammlerstücke |
| **`enterprise`** | based | based | native | subsidized | EVM | Permissioned- und Konsortiums-Deployments mit gesponserten (subventionierten) Gebühren |
| **`custom`** | vollständig parametrierbar (Standard: optimistic / fraud) | vollständig parametrierbar (neue optimistische Rollups: based) | vollständig parametrierbar | vollständig parametrierbar | vollständig parametrierbar (Standard: EVM) | Jedes Feld ist benutzerdefiniert — beginnen Sie bei null und legen Sie jede Option selbst fest |

Einige Einschränkungen ergeben sich aus der [Settlement-→-Beweis-Matrix](/rollups/overview): `optimistic`-Settlement verwendet `fraud`-Beweise, `zk` verwendet `snark` (STARK-Schlüssel und -Batches werden seit v3.2.8 abgelehnt), und `based` sowie `sovereign` tragen keinen Beweis. `based`-Settlement wird immer mit dem `based`-Sequencer-Modus kombiniert. Seit v3.2.8 muss ein neuer `nft`- oder `custom`-Rollup (optimistisch) mit `--execution-vm qledger-v1 --sequencing based` erstellt werden; siehe [RDK auf v3.2.8](/rollups/rdk-v328#qledger-v1). Das `nft`-Preset settelt heute nativ, mit **Celestia DA geplant**.

Seit RDK v0.4.2 heißt die Wasm-VM-Option (die Laufzeitumgebung, die QoreChain Native-Verträge ausführt) **`native`** — QoreChain Native. `cosmwasm` bleibt als Legacy-Alias akzeptiert, und beide werden auf der Leitung auf `cosmwasm` abgebildet, sodass Chain, Explorer und Dashboard unverändert bleiben.

:::note
Die Konfiguration pro Preset wurde anhand der Profiltabelle der Chain im Quellcode von v3.2.3 verifiziert; die Tabelle ist im Quellcode von v3.2.4 und im Quellcode von v3.2.6 (Testnet) unverändert, geprüft am 27. Oktober 2026; das Mainnet läuft seit dem 4. November 2026 mit v3.2.6 und seit dem 12. November mit v3.2.7, und beide Netzwerke sind inzwischen auf spätere Releases gewechselt, sodass die Profiltabelle nicht erneut gegen diese Quellcodes gelesen wurde. Darin wendet `create-rollup` das Preset des Profils automatisch an: **`defi` = zk + EVM, `gaming` = based + custom VM, `nft` = optimistic + QoreChain Native (Wasm), `enterprise` = based + EVM, `custom` = optimistic + EVM (Standardwerte)**. Das `custom`-Preset lässt jedes Feld offen — die gezeigten Werte sind seine Ausgangs-Standardwerte.
:::

Betrachten Sie die vier Domänen-Presets als sinnvolle Ausgangspunkte und das **`custom`**-Profil als die vollständig offene Option. Die genauen gebündelten Parameter können sich zwischen Releases ändern — fragen Sie `rdk config` (unten) für die maßgeblichen Werte ab, starten Sie dann vom nächstliegenden Preset und verfeinern Sie es.

Die CLI [`create-qorechain-rollup`](/rollups/deploying-a-rollup#scaffold-a-project-with-create-qorechain-rollup) erzeugt ein lauffähiges Starterprojekt — eine Vorlage pro Profil (`defi-rollup`, `gaming-rollup`, `nft-rollup`, `enterprise-rollup`, `custom-rollup`) — sodass Sie mit einem einzigen Befehl von einem Profil zu funktionierendem Create-/Query-Code gelangen.

---

## Was ein Preset on-chain mitbringt {#what-a-preset-carries}

Einige Details nimmt man leicht als gegeben an, und es lohnt sich, sie vor der Wahl eines Profils zu kennen:

* **`defi` ist nicht produktionsreif.** Es settlet mit einem ZK-Proof, der einen für das Rollup registrierten Verifying Key benötigt (`MsgSetVerificationKey`; im Mainnet seit Chain v3.2.7 aktiviert). Im Testnet wurden SNARK-Batches finalisiert; im Mainnet existiert kein ZK-Rollup. Der Demo-Circuit der Vorlage besteht die Beweisprüfung der Chain nicht, und ab RDK 0.7.0 bricht die Vorlage vor dem Senden eines Batches ab, damit keine Gebühr verschwendet wird. Siehe [ZK / STARK & Auszahlungen](/rollups/zk-stark-withdrawals).
* **`nft` und `custom`** settlen optimistisch mit einer Challenge-Bond von 1.000 QOR und einem Challenge-Fenster von 100.800 Blöcken im Mainnet vor v3.2.4 (die Standard-604.800 „Sekunden“, umgerechnet mit festen 6 Sekunden pro Block; etwa 5,6 Tage bei den aktuellen ≈4,8-s-Blöcken des Mainnets). Ab v3.2.4 erhält ein Batch stattdessen ein in Sekunden Blockzeit gemessenes Fenster: im Testnet ab Höhe 8.337.253 (19. Oktober 2026), im Mainnet ab Höhe 3.742.566 (23. Oktober 2026). Das Standardfenster des Moduls beträgt im Mainnet 604.800 Sekunden und im Testnet 3.600 Sekunden (gelesen am 27. Oktober 2026); prüfen Sie daher `GET /qorechain/rdk/v1/params` auf dem Netzwerk, auf das Sie zielen.
* **`gaming` und `enterprise`** verwenden `based`-Settlement, bei dem nur der Sequencer des Rollups (sein Ersteller, wenn keiner gesetzt ist) Batches einreicht.
* **Blockzeit und Transaktionslimits** (zum Beispiel `defi` 500 ms, `gaming` 200 ms, `nft` 2.000 ms, `enterprise` und `custom` 1.000 ms) werden im On-Chain-Eintrag gespeichert. Sie beschreiben die eigene Chain des Rollups und werden von der Host-Chain nicht erzwungen.

---

## Ein Profil auswählen {#getting-a-recommendation}

Die Query `suggest-profile` und der Helfer `suggestProfile()` des RDK sollen anhand einer Beschreibung in natürlicher Sprache ein Preset empfehlen. Sie stützen sich auf die JSON-RPC-Methode `qor_suggestRollupProfile`. Der öffentliche Mainnet-EVM-Endpunkt stellt den Namespace `qor_` nicht bereit (das Testnet stellte ihn am 29. November 2026 bereit; der Helfer wurde für diese Seite nicht dagegen getestet). Kann `suggestProfile()` keine Antwort erhalten, gibt es `defi` als **Fallback** zurück, und `qorechaind query rdk suggest-profile` gibt lediglich einen Verweis auf diese RPC ausgibt. Wählen Sie stattdessen ein Profil anhand der obigen Tabelle aus und prüfen Sie es anhand Ihrer Anforderungen (Settlement-Garantien, Sequencer-Vertrauensmodell, Data-Availability-Bedarf und VM).

---

## Preset-Konfiguration on-chain inspizieren

Da die Preset-Details on-chain aufgelöst werden, ist der maßgebliche Weg, um zu sehen, wozu ein Profil aufgelöst wird, die Abfrage des Moduls und des erstellten Rollups:

```bash
# Module-level parameters that govern rollup creation and defaults
qorechaind query rdk config

# After creation, inspect the resolved configuration of a specific rollup
qorechaind query rdk rollup [rollup-id]

# List all registered rollups
qorechaind query rdk list-rollups
```

Dieses Muster — `config` vor dem Deployment abfragen, danach `rollup` abfragen — lässt Sie genau bestätigen, was Ihr gewähltes Preset erzeugt hat, statt sich auf dokumentierte Werte zu verlassen, die sich weiterentwickeln können.

---

## Nächste Schritte

* **[Ein Rollup deployen](/rollups/deploying-a-rollup)** — erstellen Sie ein Rollup aus einem Preset über das Dashboard oder die CLI und verwalten Sie anschließend seinen Lebenszyklus.
* **[Rollups-Überblick](/rollups/overview)** — die Settlement-Paradigmen und Sequencer-Modi, die ein Preset bündelt.
* **[Rollup Development Kit](/architecture/rollup-development-kit)** — die tiefergehende Modulreferenz.
