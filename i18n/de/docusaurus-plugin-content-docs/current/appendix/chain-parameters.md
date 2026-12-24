---
slug: /appendix/chain-parameters
title: Chain-Parameter
sidebar_label: Chain-Parameter
sidebar_position: 2
---

# Chain-Parameter

Konsolidierte Referenz der Modulparameter der QoreChain-Netzwerke, nach Modul gruppiert. Die Parameter können mit `qorechaind query <module> params` abgefragt werden, sofern das Modul eine Params-Abfrage besitzt (`pqc`, `amm`, `crossvm`, `lightnode`, `multilayer`, `reputation`, `rlconsensus`; `ai`, `qca`, `rdk`, `bridge`, `abstractaccount` und `gasabstraction` verwenden `config`), und über REST nur für die in der [REST- / gRPC-Referenz](/api-reference/rest-grpc-endpoints) aufgeführten Routen. Die Parameter von `x/inflation` werden im Mainnet seit v3.2.3 ebenfalls über REST bereitgestellt (`/qorechain/inflation/v1/params`). Am 11. Dezember 2026 antworteten die Konfigurationen von `ai` und `fairblock` sowie die `xqore`-Parameter in beiden Netzwerken über REST; die `qca`-Konfiguration wird nicht über REST bereitgestellt (501). Seit v3.2.6 (Mainnet, 4. November 2026) werden die Parameter von `pqc`, `rlconsensus` und `reputation` in beiden Netzwerken über REST bereitgestellt, und die Parameter von `crossvm` und `rdk` werden seit v3.2.5 in beiden bereitgestellt.

:::note
Die angezeigten Werte wurden live aus dem Mainnet **`qorechain-vladi`** (EVM-Chain-ID **9801**; es läuft jetzt mit Release **v3.3.0**, angewendet auf Höhe 4.881.500 am 22. Dezember 2026 durch den Governance-Vorschlag 22; v3.2.10 wurde auf Höhe 4.653.500 am 9. Dezember 2026 durch den beschleunigten Governance-Vorschlag 21 angewendet; v3.2.9 wurde auf Höhe 4.420.000 am 26. November 2026 durch Vorschlag 18 angewendet, v3.2.8 wurde auf Höhe 4.273.000 am 18. November 2026 durch Vorschlag 17 angewendet, v3.2.7 wurde auf Höhe 4.164.600 am 12. November 2026 durch Vorschlag 16 angewendet, v3.2.6 wurde auf Höhe 4.020.000 am 4. November 2026 angewendet und v3.2.5 auf Höhe 3.906.833 am 29. Oktober 2026) am 23. Oktober 2026 ausgelesen (Genesis-Werte, sofern kein Governance-Vorschlag sie geändert hat; solche Fälle sind vermerkt), die Zeilen der Kernmodule wurden am 27. Oktober 2026 erneut ausgelesen, die Zeilen, die von v3.2.5 abhängen, am 30. Oktober 2026, und die Parametertabellen von `pqc`, `reputation` und `rlconsensus` wurden am 4. November 2026 mit den REST-Antworten des Mainnets auf v3.2.6 verglichen (kein Wert wich ab; diese Messungen liegen vor v3.2.7, v3.2.8 und v3.2.9, abgesehen von Zeilen mit späterem Datum, und das Datum jeder Zeile ist der Zeitpunkt der letzten Messung). Das Testnet **`qorechain-diana`** (EVM-Chain-ID **9800**) läuft mit dem Release **v3.3.0** (angewendet am 8. Dezember 2026 auf Höhe 11.529.500; es lief mit v3.2.10 ab dem 24. November, mit v3.2.9 ab dem 20. November, mit v3.2.8 ab dem 12. November, mit v3.2.7 ab dem 6. November und mit v3.2.6 ab dem 27. Oktober 2026; die folgenden Werte wurden auf früheren Releases gelesen, außer wo eine Zeile ein späteres Datum nennt). Seine Werte sind mit denen des Mainnets identisch, sofern nicht anders angegeben; die verbleibenden Unterschiede sind unter [Unterschiede zwischen Testnet und Mainnet](#testnet-differences) zusammengefasst. In Blöcken angegebene Dauern werden mit der gemessenen Mainnet-Blockzeit von etwa 4,8 Sekunden umgerechnet (das Testnet erzeugt etwa alle 1,5 Sekunden einen Block; beide am 11. Dezember 2026 gemessen).
:::

---

## PQC-Modul (`x/pqc`)

| Parameter                  | Wert                       | Beschreibung                                                             |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | Post-Quanten-Signaturen sind das primäre Verfahren                        |
| `allow_classical_fallback` | `false`                    | Rein klassischer Fallback ist geschlossen; Transaktionen auf der Cosmos-Lane müssen hybrid sein |
| `min_security_level`       | `5`                        | Minimales NIST-Sicherheitsniveau für einen registrierten Algorithmus      |
| `default_migration_blocks` | `1,000,000`                | Standardlänge einer per Governance gestarteten Algorithmus-Migration (etwa 56 Tage bei Blöcken von ≈4,8 s) |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2` (erforderlich)         | Durchsetzungsmodus: 0=deaktiviert, 1=optional, 2=erforderlich             |

Die Algorithmus-Registry (ID 1 `dilithium5`, ID 2 `mlkem1024`) ist Chain-State und kein Parameter. Schlüssel werden explizit mit `MsgRegisterPQCKey` oder `MsgRegisterPQCKeyV2` registriert; es gibt keine automatische Registrierung. Seit v3.2.3 weist die Chain schwache, degenerierte und bereits verwendete öffentliche Schlüssel zurück, und `MsgRegisterPQCKeyV2` akzeptiert einen Besitznachweis (`tx pqc register-key-v2 ... --pqc-key <name>`), den die Chain prüft, sofern er vorliegt. Er war bis v3.3.0 optional. Ab v3.3.0 (Testnet seit dem 8. Dezember 2026, Mainnet ab Höhe 4,881,500) ist er für jede neue Registrierung in beiden Netzwerken erforderlich: Eine Registrierung ohne ihn wird abgelehnt, bevor sie in einen Block gelangt (keine Gebühr), ein ungültiger Nachweis, der in einen Block gelangt, wird mit `pqc`-Code 231 abgelehnt und die Gebühr wird erhoben, und das ältere `MsgRegisterPQCKey` wird abgelehnt. Früher registrierte Schlüssel funktionieren weiter und lassen sich später mit `tx pqc prove-key` nachweisen.

### Grenzen des EVM-Autorisierungsfensters {#evm-window-limits}

Die Grenzen eines [EVM-Autorisierungsfensters](/getting-started/first-transaction#evm-window) sind Protokollkonstanten und keine Modulparameter:

| Grenze | Wert |
| ----- | ----- |
| Maximale `blocks` | 17.280 (etwa 23 Stunden bei Blöcken von ≈4,8 s) |
| Maximale `max_txs` | 1.000 |
| `max_value` | größer als 0 (uqor; übertragener Wert plus die maximale Gebühr jeder Transaktion) |
| Maximale `allowed_targets` | 16 Empfängeradressen (optionale Einschränkung, v3.2.3) |

Ein Fenster kann ab v3.2.3 zusätzlich mit `native_only` eingeschränkt werden (nur einfache native QOR-Transfers). `allowed_targets` begrenzt, welche Contracts und Token berührt werden dürfen, nicht wie viel: Ein aufgelisteter Token lässt jeden Betrag zu, einschließlich `approve`. Fenster begrenzen nur klassisch signierte Transaktionen der EVM-Lane; hybrid signierte Cosmos-Nachrichten (VM-übergreifende Aufrufe, authz) liegen außerhalb davon.

---

## AI-Modul (`x/ai`)

Die Konfiguration des Moduls (`qorechaind query ai config`):

| Parameter           | Wert                   | Beschreibung                                                                |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | Anomalie-Score, oberhalb dessen der Ante-Handler eine Transaktion markiert   |
| `routing_strategy`  | `reputation_weighted`  | Routing-Strategie                                                            |
| `risk_threshold`    | `0.8`                  | Schwellenwert für den Risiko-Score                                           |
| `max_tx_per_minute` | `600`                  | Transaktionslimit pro Sender auf der Cosmos-Lane, gezählt über ein Fenster von 30 Blöcken (etwa 144 s bei Blöcken von ≈4,8 s; der Name ist historisch bedingt). Seit v3.2.0 durchgesetzt; der Standardwert ist 10 |
| `max_evm_tx_per_minute` | nicht gesetzt (`0`) | Separates Limit pro Absender für die EVM-Lane; `0` bedeutet, dass `max_tx_per_minute` gilt. Der Zähler wird von beiden Lanes gemeinsam genutzt |
| `anomaly_action` | nicht gesetzt (flag) | `flag` bewertet, protokolliert und gibt ein Event aus, ohne abzulehnen; `reject` lehnt zusätzlich eine Transaktion ab, deren Bewertung über `anomaly_threshold` liegt |

Die auf der Seite [AI Engine](/architecture/ai-engine) beschriebenen Betrugsbewertungsgewichte und Schweregrad-Schwellen sind Konstanten des Detektors, keine Modulparameter.

---

## Reputation-Modul (`x/reputation`)

| Parameter   | Wert   | Beschreibung                                         |
| ----------- | ------ | ---------------------------------------------------- |
| `alpha`     | `0.30` | Gewicht für den Verfügbarkeits-Score (S\_i) in der Reputationsformel |
| `beta`      | `0.35` | Gewicht für den Teilnahme-Score (P\_i)                |
| `gamma`     | `0.20` | Gewicht für den Community-Score (C\_i)                |
| `delta`     | `0.15` | Gewicht für den Zugehörigkeitsdauer-Score (T\_i)      |
| `lambda`    | `1000` | Skala des Zeitverfalls für historische Scores         |
| `min_score` | `0.10` | Untergrenze für einen Reputations-Score               |

Reputationsformel: `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i`, wobei auf historische Scores ein Zeitverfall angewendet wird.

---

## QCA-Modul (`x/qca`)

:::note Implementiert, noch nicht aktiv
Die Triple-Pool-CPoS-Logik ist in `x/qca` implementiert und diese Parameter liegen on-chain, sie sind aber **noch nicht in Blockproduktion, Belohnungen, Slashing oder die Governance-Auszählung eingebunden**. Das geltende Slashing ist das Standardmodul `x/slashing` (siehe [Staking, Slashing, Governance, Gebühren und EVM](#core-modules)). Siehe [Konsensmechanismus](/architecture/consensus-mechanism).
:::

Die Konfiguration (`qorechaind query qca config`):

| Parameter                       | Wert                | Beschreibung                                          |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | Genesis-Einstellung für die Reputationsgewichtung     |
| `min_reputation_score`          | `0.1`               | Minimaler Reputations-Score                           |
| `pool_classification_interval`  | `1000` Blöcke       | Blöcke zwischen Pool-Klassifizierungen                |
| `pool_weight_rpos`              | `0.40`              | Vorschlagsgewicht des RPoS-Pools                      |
| `pool_weight_dpos`              | `0.35`              | Vorschlagsgewicht des DPoS-Pools                      |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | Minimale Delegation für den DPoS-Pool (10.000 QOR)  |
| `pool_rep_percentile_rpos`      | `70`                | Reputations-Perzentil für den RPoS-Pool               |
| `bonding_alpha`                 | `0.1`               | Parameter der Bonding-Kurve                           |
| `bonding_beta`                  | `1.0`               | Parameter der Bonding-Kurve                           |
| `bonding_phase_multiplier`      | `1.5`               | Phasenmultiplikator der Bonding-Kurve                 |
| `slashing_base_rate`            | `0.01`              | Basisrate des progressiven Slashings                  |
| `slashing_escalation_factor`    | `1.5`               | Eskalationsfaktor des progressiven Slashings          |
| `slashing_max_penalty`          | `0.33`              | Maximale Strafe des progressiven Slashings            |
| `slashing_decay_halflife`       | `100,000` Blöcke    | Zerfalls-Halbwertszeit des progressiven Slashings     |
| `qdrw_enabled`                  | `false`             | QDRW-Auszählung ist deaktiviert                       |
| `qdrw_xqore_multiplier`         | `2.0`               | Gewicht von xQORE in der QDRW-Formel                  |
| `qdrw_rep_min_multiplier`       | `0.5`               | Untergrenze des Reputationsmultiplikators             |
| `qdrw_rep_max_multiplier`       | `2.0`               | Obergrenze des Reputationsmultiplikators              |

---

## Burn-Modul (`x/burn`)

| Parameter              | Wert                         | Beschreibung                                          |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | Anteil des Gebühren-Sammelkontos, der verbrannt wird   |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | Pauschale Burn-Gebühr für die Vertragserstellung       |
| `ai_service_burn_rate` | `0.50`                       | Anteil der AI-Servicegebühren, der verbrannt wird      |
| `bridge_burn_rate`     | `1.00`                       | Anteil der Bridge-Gebühren, der verbrannt wird         |
| `failed_tx_burn_rate`  | `0.10`                       | Anteil des Gas fehlgeschlagener Transaktionen, der verbrannt wird (von der Chain seit v3.2.2 angewendet) |
| `validator_share`      | `0.37`                       | An Validatoren verteilter Anteil                      |
| `treasury_share`       | `0.20`                       | An die Treasury gesendeter Anteil                     |
| `staker_share`         | `0.10`                       | An Staker verteilter Anteil                           |
| `light_node_share`     | `0.03`                       | An Light Nodes verteilter Anteil                      |
| `enabled`              | `true`                       | Modul-Aktivierungsflag                                |

Die Gebührenaufteilung beträgt **37 / 30 / 20 / 10 / 3** auf Validatoren, Verbrennung, Treasury, Staker und Light Nodes; die Anteile müssen sich auf `1.00` summieren. Zusätzlich existiert ein `milestone_burn_schedule`. Siehe [Tokenomics](/architecture/tokenomics).

Die obigen Werte sind die des Mainnets. Das Testnet (v3.3.0, gelesen am 14. Dezember 2026) hat `gas_burn_rate` `0.10`, `validator_share` `0.40`, `staker_share` `0.12` und zusätzlich `developer_share` `0.15` (wird an den Community-Pool gezahlt, solange `developer_address` leer ist, wie es dort der Fall ist); außerdem teilt es die Emission getrennt von den Gebühren auf. Siehe [Unterschiede zwischen Testnet und Mainnet](#testnet-differences).

---

## xQORE-Modul (`x/xqore`)

:::caution Noch nicht on-chain verfügbar
Die Buchführung des xQORE-Moduls existiert, aber es gibt in keinem der beiden Netzwerke **keine Sperr- oder Entsperr-Transaktion**: Derzeit kann kein QOR gesperrt werden, und es wurde noch kein xQORE geprägt. Es gibt nur Leseabfragen (`GET /qorechain/xqore/v1/params`, `/position/{address}` und `/totals` sowie `qorechaind query xqore`), und die Summen sind null (geprüft am 11. Dezember 2026). Die folgenden Werte sind die Genesis-Konfiguration.
:::

| Parameter                 | Wert                   | Beschreibung                                         |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | Multiplikator der Stimmkraft für xQORE-Inhaber        |
| `min_lock_amount`         | `1,000,000 uqor`       | Mindestbetrag zum Sperren (1 QOR)                    |
| `penalty_burn_rate`       | `0.0`                  | Anteil der Ausstiegsstrafen, der verbrannt wird (alle werden umverteilt) |
| `rebase_interval`         | `100` Blöcke           | Blöcke zwischen PvP-Rebase-Ereignissen               |
| `enabled`                 | `true`                 | Modul-Aktivierungsflag                               |

Ausstiegsstrafen: 50 % (Sperre kürzer als 30 Tage), 35 % (30–90 Tage), 15 % (90–180 Tage), 0 % (über 180 Tage). Sperr-Multiplikatoren: 1.0 / 1.2 / 1.4 / 1.7 / 2.0 bei 0 / 90 / 180 / 365 / 730 Tagen.

---

## Inflation-Modul (`x/inflation`)

| Parameter              | Wert                    | Beschreibung                                          |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule` (veraltet) oder `fixed` (seit v3.1.94)      |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86.000 QOR) | Pro Epoche im Fixed-Modus geprägt (16.239 QOR vor Governance-Vorschlag 10, 19. Oktober 2026) |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590.000.000 QOR) | Harte kumulative Obergrenze (114.285.714 QOR vor Vorschlag 10) |
| `epoch_length`         | `43,200` Blöcke         | Blöcke pro Epoche (etwa 57,6 Stunden bei Blöcken von ≈4,8 s) |
| `schedule`             | 17,5 %, 11 %, 7 %, 7 %, 2 % | Veraltete jahresbasierte Raten, im Fixed-Modus ungenutzt |
| `enabled`              | `true`                  | Modul-Aktivierungsflag                                |

Das Modul prägt diese Emission in das Gebühren-Sammelkonto, bis die Obergrenze erreicht ist. Die erste Epoche mit 86.000 QOR beginnt bei Block 3.672.000. Am 23. Oktober 2026 (Epoche 86) waren 105.420.896,21 QOR geprägt, und 484.579.103,79 QOR verblieben unter der Obergrenze (`GET /qorechain/inflation/v1/epoch_info`). Siehe [Tokenomics](/architecture/tokenomics#supply-and-emission).

---

## RL-Consensus-Modul (`x/rlconsensus`)

Das Modul `x/rlconsensus` implementiert **PRISM**, die Reinforcement-Learning-Optimierungsschicht. Im Mainnet befindet es sich im Beobachtungsmodus: Es sind keine Policy-Gewichte geladen, es stimmt also nichts ab, und die vier PRISM-Steuernachrichten sind durch den Circuit Breaker abgeschaltet (siehe [Circuit-Breaker-Status](#circuit-breaker)). Im Testnet läuft der Agent im **Schattenmodus** mit einer kleinen geladenen Demonstrations-Policy: Er beobachtet alle 10 Blöcke und hält eine vorgeschlagene Aktion fest, ohne einen Wert zu ändern. Die Tabelle gibt die Mainnet-Werte an; das Testnet unterscheidet sich nur in `agent_mode` (`0`, Schattenmodus). Beide Netzwerke stellen sie über REST bereit (`GET /qorechain/rlconsensus/v1/params`, seit v3.2.6; das Mainnet antwortete am 4. November 2026 mit 200 und den folgenden Werten). Der Mainnet-Agent hat keinen Schritt gemacht (`total_steps` `0`).

| Parameter                        | Wert           | Beschreibung                                                  |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | Modul-Aktivierungsflag                                        |
| `observation_interval`           | `10`           | Blöcke zwischen PRISM-Beobachtungsstichproben                 |
| `agent_mode`                     | `1` (konservativ) | Agentenmodus: 0=Shadow, 1=konservativ, 2=autonom, 3=pausiert |
| `max_change_conservative`        | `0.10`         | Maximale Parameteränderung pro Aktion im konservativen Modus  |
| `max_change_autonomous`          | `0.25`         | Maximale Parameteränderung pro Aktion im autonomen Modus      |
| `circuit_breaker_window`         | `50`           | Fenster des Circuit Breakers                                  |
| `circuit_breaker_threshold`      | `0.50`         | Schwellenwert des Circuit Breakers                            |
| `reward_weight_throughput`       | `0.30`         | Belohnungsgewicht für Durchsatz                               |
| `reward_weight_finality`         | `0.25`         | Belohnungsgewicht für Finalität                               |
| `reward_weight_decentralization` | `0.20`         | Belohnungsgewicht für Dezentralisierung                       |
| `reward_weight_mev`              | `0.15`         | Belohnungsgewicht für MEV                                     |
| `reward_weight_failed_txs`       | `0.10`         | Belohnungsgewicht für fehlgeschlagene Transaktionen           |
| `default_block_time_ms`          | `5000`         | Standard-Blockzeit in der Beobachtungs-Baseline (nicht die tatsächliche Blockzeit) |
| `default_base_gas_price`         | `100`          | Standard-Basis-Gaspreis in der Beobachtungs-Baseline          |
| `default_validator_set_size`     | `100`          | Standardgröße des Validator-Sets in der Beobachtungs-Baseline |

---

## Bridge-Modul (`x/bridge`)

:::caution Nicht live
Alle 37 Chain-Konfigurationen haben in beiden Netzwerken den Status `pending`, und es wurde keine Bridge-Operation erstellt. Das Mainnet hat keinen Bridge-Validator und keinen IBC-Channel. Im Testnet sind zum Testen drei Bridge-Validatoren registriert und zehn ICS-20-Transfer-Channels zu öffentlichen Testnetzwerken offen (geprüft am 11. Dezember 2026). Siehe [Bridge-Architektur](/architecture/bridge-architecture).
:::

`GET /qorechain/bridge/v1/config`:

| Parameter                  | Wert                        | Beschreibung                                      |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | Für das Attestierungs-Set erforderliche Validatoren |
| `attestation_threshold`    | `7`                         | Erforderliche Attestierungen                      |
| `challenge_period_secs`    | `86400`                     | Anfechtungsfrist (24 Stunden)                     |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100.000 QOR) | Transfers oberhalb dieses Werts warten die Anfechtungsfrist ab |
| `enabled`                  | `true`                      | Modul-Aktivierungsflag                            |

Einstellungen pro Chain (`min_confirmations`, `max_single_transfer`, `daily_limit`) liegen in der jeweiligen Chain-Konfiguration, nicht in den Modulparametern.

---

## Multilayer-Modul (`x/multilayer`)

| Parameter                      | Wert             | Beschreibung                                      |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10` (Testnet: `64`) | Maximale Anzahl registrierter Sidechains       |
| `max_paychains`                | `50`             | Maximale Anzahl registrierter Paychains           |
| `min_anchor_interval`          | `100`            | Minimales Verankerungsintervall (Blöcke)          |
| `max_anchor_interval`          | `1000`           | Maximales Verankerungsintervall (Blöcke)          |
| `default_challenge_period`     | `86400` s        | Standard-Anfechtungsfrist (1 Tag)                 |
| `min_sidechain_stake`          | `1,000,000,000`  | Mindest-Stake zur Registrierung einer Sidechain (1.000 QOR) |
| `min_paychain_stake`           | `100,000,000`    | Mindest-Stake zur Registrierung einer Paychain (100 QOR)    |
| `routing_enabled`              | `true`           | Layerübergreifendes Routing aktiviert             |
| `routing_confidence_threshold` | `0.6`            | Konfidenzschwelle für automatisches Routing       |
| `cross_layer_fee_bundling`     | `true`           | Eine Gebührenzahlung kann mehrere Layer abdecken  |

---

## Cross-VM-Modul (`x/crossvm`)

| Parameter             | Wert    | Beschreibung                                   |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | Maximale Cross-VM-Nachrichtengröße in Bytes (64 KB) |
| `max_queue_size`      | `1000`  | Maximal ausstehende Nachrichten in der Cross-VM-Warteschlange |
| `queue_timeout_blocks`| `100`   | Blöcke, bevor eine ausstehende Nachricht abläuft |
| `enabled`             | `true`  | Modul-Aktivierungsflag                         |
| `bridge_allowed_targets` | `[]` (leer) im Mainnet; im Testnet acht Einträge `cosmwasm:qor1...` und ein Eintrag `svm:`, das System-Programm `svm:11111111111111111111111111111111` (gelesen am 11. Dezember 2026; die Liste ändert sich per Governance) | Von der Governance verwaltete Allowlist der Vertragsziele, die die Cross-VM-Brücke aufrufen darf (v3.2.5); eine leere Liste erlaubt keine |
| `bridge_target_pins` | im Mainnet leer; im Testnet ein Eintrag pro angeheftetem Contract | Bindet einen Allowlist-Eintrag an den Code, den der Contract ausführen muss |
| `max_pending_per_sender` | `100` | Maximale Anzahl eingereihter Aufrufe, die ein Absender ausstehend haben darf |
| `max_cosmos_tx_gas` | `50000000` | Maximales Gas-Limit, das eine Transaktion der Cosmos-Lane angeben darf |
| `record_retention_blocks` | `100000` | Wie lange abgeschlossene Datensätze eingereihter Aufrufe aufbewahrt werden |
| `max_block_wasm_gas` | `3000000` | Ausführungsbudget von QoreChain Native pro Block |
| `max_tx_wasm_share_bps` | `5000` | Anteil dieses Budgets, den eine Transaktion nutzen darf (Basispunkte) |
| `max_block_level_wasm_gas` | `10000000` | Limit für einen Contract-Aufruf außerhalb einer Transaktion |
| `queue_wasm_reserve_bps` | `2500` | Anteil des Blockbudgets, der für die Warteschlange reserviert ist |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | Budgetauslastung, ab der der Überlastungsfaktor steigt, und seine Obergrenze (`wasm_congestion_factor_micro` meldet den aktuellen Faktor; `1000000` entspricht 1,0) |
| `max_block_upload_bps` | `5000` | Pool für Code-Uploads pro Block, als Anteil des Transaktionsbudgets |
| `max_queue_timeouts_per_block` | `100` | Maximale Anzahl eingereihter Aufrufe, die in einem Block ablaufen |

Im Testnet hat der Governance-Vorschlag 32 (angenommen am 3. November 2026) den Precompile der Brücke von EVM zu QoreChain Native unter `0x...0901` aktiviert und die Allowlist gefüllt; er ist getestet, siehe [Versionshistorie](/appendix/version-history#v327). Seit v3.2.10 erreicht die Testnet-Brücke auch SVM-Programme auf der Allowlist (siehe [EVM zu SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `MsgCrossVMCall` ist im Mainnet weiterhin durch den Circuit Breaker abgeschaltet und steht nicht auf der Testnet-Liste (beide Listen am 29. November 2026 gelesen). Die vorhandenen Richtungen sind unter [Wer was aufrufen kann](/developer-guide/cross-vm-interoperability#who-can-call-what) aufgeführt. Seit v3.2.5 stellen beide Netzwerke diese Werte über REST bereit (`GET /qorechain/crossvm/v1/params`); vor v3.2.5 antwortete das Mainnet mit 501.

---

## SVM-Modul (`x/svm`)

Genesis-Werte:

| Parameter               | Wert         | Beschreibung                                 |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | Maximale Programm-Binärgröße in Bytes (10 MB) |
| `max_account_data_size` | `10485760`   | Maximale Größe der Kontodaten in Bytes (10 MB) |
| `compute_budget_max`    | `1400000`    | Maximale Recheneinheiten pro Transaktion (1,4 Mio.) |
| `lamports_per_byte`     | `3480`       | Mietkosten pro Byte in Lamports              |
| `rent_exemption_multi`  | `2.0`        | Für die Befreiung erforderliche Mietjahre    |
| `enabled`               | `true`       | Modul-Aktivierungsflag                       |
| `svm_slot_offset`       | `0`          | Slot-Offset                                  |
| `default_sig_scheme`    | `0`          | Standard-Signaturschema                      |
| `max_cpi`               | `4`          | Maximale Tiefe des programmübergreifenden Aufrufs (Cross-Program Invocation) |

Die Tabelle zeigt die Genesis-Werte. Am 29. November 2026 zeigte `GET /qorechain/svm/v1/params` im Mainnet `enabled` `false`, dort ist die SVM-Transaktions-Lane geschlossen, und im Testnet `enabled` `true`, dort ist sie offen (siehe [Netzwerke](/appendix/networks)).

Beide Netzwerke melden außerdem Limits für den Wert, den die SVM hält und bewegt. Am 14. Dezember 2026:

| Parameter | Mainnet | Testnet | Beschreibung |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000` (10,000 QOR) | Obergrenze für die uqor, die das SVM-Modulkonto hält; `0` bedeutet keine Obergrenze |
| `max_custody_hard_uqor` | `0` | `1000000000000` (1,000,000 QOR) | Absolute Obergrenze für dasselbe Guthaben; `0` bedeutet keine Obergrenze |
| `max_account_excess_uqor` | `0` | `10000000000` (10,000 QOR) | Obergrenze für das, was ein Konto über seinem Rent-Exempt-Minimum hält; `0` bedeutet keine Obergrenze |

Das Testnet (v3.3.0) meldet weitere Felder: `deploy_mode` (`PERMISSIONLESS`), `xvm_link_allow_upgradeable` (`true`), `xvm_bridge_any_cpi` (`false`) sowie Wertlimits pro Transaktion, pro Signierer, Chain-weit und pro Fenster, alle `0` (kein Limit). Die SVM-Lane des Mainnets ist geschlossen.

---

## RDK-Modul (`x/rdk`)

`qorechaind query rdk config`:

| Parameter                   | Wert                 | Beschreibung                                  |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100` (Testnet: `200`) | Maximale Anzahl registrierter Rollups       |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| Mindest-Operator-Stake (10.000 QOR)           |
| `rollup_creation_burn_rate` | `0.01`               | Anteil des Erstellungs-Stakes, der verbrannt wird (1 %) |
| `default_challenge_window`  | `604,800` s (Testnet: `3,600` s) | Standard-Anfechtungsfenster (7 Tage; 1 Stunde im Testnet) |
| `max_da_blob_size`          | `2,097,152`          | Maximale DA-Blob-Größe in Bytes (2 MB)        |
| `blob_retention_blocks`     | `432,000`            | Blöcke zur Aufbewahrung von DA-Blobs (etwa 24 Tage bei Blöcken von ≈4,8 s) |
| `max_batches_per_block`     | `10`                 | Maximal pro Block verarbeitete Batches        |

Dieselben Werte werden seit v3.2.5 auf beiden Netzwerken über REST unter `GET /qorechain/rdk/v1/params` bereitgestellt (geprüft am 30. Oktober 2026). Seit v3.2.5 werden diese RDK-Parameter per Governance geändert. Im Mainnet wurde kein Rollup erstellt; im Testnet gibt es Rollups (30 aufgeführt, davon 27 aktiv, am 11. Dezember 2026).

---

## FairBlock-Modul (`x/fairblock`)

Genesis-Werte. `GET /qorechain/fairblock/v1/config` antwortet in beiden Netzwerken und zeigte am 11. Dezember 2026 dieselben Werte:

| Parameter            | Wert    | Beschreibung                                |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | FairBlock-tIBE-Verschlüsselung ist deaktiviert |
| `tibe_threshold`     | `5`     | Mindestanzahl erforderlicher Entschlüsselungsschlüssel-Anteile |
| `decryption_delay`   | `3`     | Blöcke nach Finalisierung vor der Entschlüsselung |
| `max_encrypted_size` | `65536` | Maximale Größe der verschlüsselten Nutzlast in Bytes |

---

## Gas-Abstraction-Modul (`x/gasabstraction`)

Genesis-Konfiguration (`enabled = true`, `native_denom = uqor`):

| Token-Denom | Umrechnungskurs | Beschreibung           |
| ----------- | --------------- | ---------------------- |
| `uqor`      | `1.0`           | Nativer QOR-Token (1:1) |
| `ibc/USDC`  | `1.0`           | Per IBC gebrücktes USDC |
| `ibc/ATOM`  | `10.0`          | Per IBC gebrücktes ATOM |

Der Umrechnungskurs ist der Kurs, der beim Umrechnen einer in diesem Token gezahlten Gebühr verwendet wird.

:::note Kein akzeptierter IBC-Gebührentoken
Im Mainnet ist kein IBC-Kanal offen, daher kann es dort kein `ibc/USDC` oder `ibc/ATOM` geben. Das Testnet hat IBC-Kanäle, aber auch seine Liste akzeptierter Token enthält nur `uqor` (die Live-Liste in beiden Netzwerken enthält nur `uqor`). Gebühren werden in `uqor` bezahlt.
:::

---

## Light-Node-Modul (`x/lightnode`)

| Parameter                | Wert               | Beschreibung                                         |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | Gebühr zur Registrierung eines Light Nodes      |
| `heartbeat_interval`     | `1000` Blöcke      | Blöcke zwischen erforderlichen Heartbeats (etwa 80 Minuten bei Blöcken von ≈4,8 s) |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1.000 QOR) | Vom Betreiber mindestens delegierter Stake |
| `reward_share`           | `0.03`             | Für Light Nodes beiseitegelegter Anteil des Gebühren-Sammelkontos |
| `min_uptime_for_rewards` | `0.80`             | Minimaler Verfügbarkeitsanteil für die Belohnungsberechtigung |
| `max_light_nodes`        | `10,000`           | Maximale Anzahl registrierter Light Nodes            |
| `heartbeat_grace_period` | `100` Blöcke       | Karenzzeit für einen verspäteten Heartbeat           |

Die Belohnungsbuchführung ist live. `GET /qorechain/lightnode/v1/reward_pool` meldet den Pool (`balance`, `reserved`, `outstanding`, `payable`, `distributable`) und die Belohnungsobergrenze pro Node. Seit v3.2.3 lautet die Obergrenze `max_reward_per_month_per_node`, **2.000 QOR (`2000000000` uqor) pro Node und 30 Tage**, anteilig nach Blockzeit berechnet und mit der Verfügbarkeit des Nodes skaliert; der ältere Wert pro Block (`max_reward_per_block_per_node`, `1713` uqor) wird weiterhin gemeldet. Am 11. Dezember 2026 hielt der Mainnet-Pool eine Reserve von etwa 10.325,9 QOR (`reserved`). Die Registrierung ist offen und lizenzpflichtig: An diesem Datum waren in jedem Netzwerk zwölf `lightnode_operator`-Lizenzen vergeben, und in jedem Netzwerk waren vier Light Nodes registriert (drei davon im Mainnet aktiv) (`GET /qorechain/license/v1/holders/lightnode_operator`, `GET /qorechain/lightnode/v1/stats`). Siehe [Light Node](/light-node/overview#reward-program-status) und [Tokenomics](/architecture/tokenomics#stranded-and-reserve).

---

## AMM-Modul (`x/amm`)

| Parameter               | Wert                          | Beschreibung                        |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | Swap-Gebühr (0,30 %)                |
| `protocol_fee_bps`      | `10`                          | Anteil der Protokollgebühr (0,10 %) |
| `min_liquidity`         | `1000`                        | Minimale Liquidität                 |
| `max_pools_per_creator` | `50`                          | Maximale Anzahl Pools pro Ersteller |
| `lp_token_decimals`     | `6`                           | Anzeige-Dezimalstellen der LP-Anteile (Anteile sind Ledger-Einträge, keine Token) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | Gebühr zum Erstellen eines Pools    |
| `max_swap_impact_bps`   | `500`                         | Maximale Preisauswirkung eines Swaps (5 %) |
| `enabled`               | `true`                        | Modul-Aktivierungsflag              |

Das Mainnet hat keinen Pool; das Testnet hat Pools (7 am 11. Dezember 2026). `MsgPausePool` / `MsgResumePool` sind im Mainnet abgeschaltet.

---

## Smart Accounts (`x/abstractaccount`)

:::caution Im Mainnet abgeschaltet
Im Mainnet ist `enabled` `false` (im Testnet ist es `true`, geprüft am 27. Oktober 2026): Das Registrieren eines Authenticators, das Ausführen über einen solchen und das Erstellen eines Smart Accounts werden abgelehnt, solange das Modul ausgeschaltet ist. Prüfen Sie `GET /qorechain/abstractaccount/v1/config`, bevor Sie auf diesen Funktionen aufbauen.
:::

| Parameter             | Wert     | Beschreibung                     |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false` (Testnet: `true`) | Modul-Aktivierungsflag |
| `max_session_keys`    | `10`     | Maximale Anzahl Session Keys pro Konto |
| `max_spending_rules`  | `5`      | Maximale Anzahl Ausgabenregeln   |
| `default_session_ttl` | `86400` s| Standard-Lebensdauer eines Session Keys |

---

## Modul für zeitgesperrtes Staking (`x/stakingtier`)

`GET /qorechain/stakingtier/v1/params`, gelesen am 14. Dezember 2026; in beiden Netzwerken gleich:

| Parameter | Wert | Beschreibung |
| --- | --- | --- |
| `enabled` | `true` | Modul-Aktivierungsflag |
| `lock_tiers` | 3, 6 und 12 Monate | Sperrfristen |
| `min_lock_amount` | `10000000` uqor (10 QOR) | Mindestbetrag einer Sperre |
| `early_unlock_penalty_bps` | `500` (5 %) | Strafe, die verbrannt wird, wenn eine Sperre vorzeitig beendet wird |

Die Antwort enthält außerdem Bonus-Einstellungen; sie sind keine zugesagte Rendite und können per Governance geändert werden. Siehe [Zeitgesperrtes Staking](/user-guide/staking-and-delegation#time-locked-staking).

---

## Staking, Slashing, Governance, Gebühren und EVM {#core-modules}

Standardmodule des Cosmos SDK und EVM-Module, alle am 27. Oktober 2026 live im Mainnet ausgelesen (unverändert gegenüber den früheren Messungen). Das Testnet stimmt überein, mit Ausnahme der Governance-Abstimmungsfristen, der aktiven EVM-Precompiles und der Instanziierungsberechtigung für QoreChain Native (siehe [Unterschiede zwischen Testnet und Mainnet](#testnet-differences)).

| Modul | Parameter | Wert |
| --- | --- | --- |
| Staking | `unbonding_time` | 1,814,400 s (21 Tage) |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| Slashing | `signed_blocks_window` | 10,000 Blöcke (etwa 13 Stunden bei Blöcken von ≈4,8 s) |
| | `min_signed_per_window` | 5 % (ein Validator, der weniger als 5 % des Fensters signiert, wird gejailt) |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | 1 % |
| | `slash_fraction_double_sign` | 5 % |
| Governance | `min_deposit` | 10,000,000 uqor (10 QOR) |
| | `max_deposit_period` / `voting_period` | je 172,800 s (2 Tage) |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| Distribution | `community_tax` | 0.02 |
| Fee Market | `min_gas_price` | 0.1 uqor pro Gas |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| Block | `max_gas` (gelesen am 11. Dezember 2026) | 500,000,000 |
| EVM | Gas-Cap pro Transaktion (`GET /qorechain/pqc/v1/evm_limits`, gelesen am 11. Dezember 2026) | 16,777,216 auf beiden Netzwerken (Mainnet gelesen am 22. Dezember 2026 nach v3.3.0; zuvor waren es 30,000,000) |
| EVM | `precompile_input_max_bytes` (dieselbe Route, gelesen am 14. Dezember 2026) | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor` (18 Dezimalstellen) |
| | Zugriff auf Vertragserstellung / -aufruf | erlaubnisfrei |
| | `active_static_precompiles` | im Mainnet leer (kein EVM-Precompile ist aktiv; das Testnet hat zwölf aktive, siehe unten) |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## Circuit-Breaker-Status {#circuit-breaker}

Die Chain kann einzelne Nachrichtentypen mit dem Circuit Breaker des Cosmos SDK abschalten; gesteuert wird er vom Betriebskonto der Foundation und per Governance. Ein deaktivierter Nachrichtentyp wird vom Ante-Handler auf jeder Lane abgelehnt. Die aktuelle Liste ist unter `GET /cosmos/circuit/v1/disable_list` abrufbar.

**Mainnet (29. November 2026, 17 Einträge):** authz `MsgGrant`; Erstellung von Vesting-Konten (`MsgCreateVestingAccount`, `MsgCreatePermanentLockedAccount`, `MsgCreatePeriodicVestingAccount`); QoreChain Native `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2`; AMM `MsgPausePool`, `MsgResumePool`; `crossvm.MsgCrossVMCall`; `multilayer.MsgUpdateLayerStatus`; `pqc.MsgDeprecateAlgorithm`, `pqc.MsgDisableAlgorithm`; sowie die vier PRISM-Steuernachrichten (`MsgSetAgentMode`, `MsgUpdatePolicy`, `MsgUpdateRewardWeights`, `MsgResumeAgent`). Die EVM-Lane (`MsgEthereumTx`) ist **offen**: Sie war vom 16. bis 25. September abgeschaltet und wurde durch das Upgrade v3.2.0 wieder geöffnet.

**Testnet (29. November 2026, 1 Eintrag):** das QoreChain Native `MsgStoreCode` (Contract-Upload). Die Instanziierung ist dort nicht abgeschaltet. Früher, am 7. November 2026, enthielt die Liste außerdem SVM `MsgExecuteProgram` (durch Testnet-Governance-Vorschlag 31 pausiert).

Jeder Nachrichtentyp, der nicht auf der Liste eines Netzwerks steht, ist dort aktiviert, einschließlich der Standardnachrichten für Bank, Staking, Governance, Distribution und der `x/pqc`-Registrierung. Im Mainnet enthält die Liste authz `MsgGrant`. Die Liste unterliegt der Governance und kann sich ändern; fragen Sie sie immer ab.

---

## Unterschiede zwischen Testnet und Mainnet {#testnet-differences}

Am 27. Oktober 2026 live ausgelesen und am 30. Oktober 2026 nach dem Upgrade v3.2.5 erneut geprüft; die Routen, die oben genannten Parametertabellen, die Anzahl der Circuit-Breaker-Einträge, die Precompile-Liste und der Vorschlag wurden am 4. November 2026 nach v3.2.6 erneut auf dem Mainnet ausgelesen. Das Mainnet `qorechain-vladi` läuft mit **v3.3.0** (seit Blockhöhe 4.881.500, 22. Dezember 2026, Governance-Vorschlag 22; v3.2.10 wurde bei Blockhöhe 4.653.500 am 9. Dezember 2026 durch den beschleunigten Governance-Vorschlag 21 angewendet, v3.2.9 wurde bei Blockhöhe 4.420.000 am 26. November 2026 angewendet, v3.2.8 wurde bei Blockhöhe 4.273.000 am 18. November 2026 angewendet, v3.2.7 wurde bei Blockhöhe 4.164.600 am 12. November 2026 angewendet, v3.2.6 bei Blockhöhe 4.020.000 am 4. November 2026, v3.2.5 wurde bei Blockhöhe 3.906.833 am 29. Oktober 2026 angewendet und v3.2.4 bei Blockhöhe 3.742.566 am 23. Oktober 2026). Das Testnet `qorechain-diana` läuft seit Blockhöhe 11.529.500 (8. Dezember 2026, beschleunigter Testnet-Vorschlag 73) mit **v3.3.0**, elf Tage vor dem Mainnet: v3.2.4 erreichte es bei Blockhöhe 8.337.253 (19. Oktober 2026), v3.2.5 bei Blockhöhe 8.890.800 (26. Oktober), v3.2.6 bei Blockhöhe 8.970.638 (27. Oktober), v3.2.7 bei Blockhöhe 9.594.600 (6. November), v3.2.8 bei Blockhöhe 9.929.500 (12. November), v3.2.9 bei Blockhöhe 10.424.000 (20. November), v3.2.10 bei Blockhöhe 10.654.800 (24. November) und v3.3.0 bei Blockhöhe 11.529.500 (8. Dezember). Die Testnet-Werte in der Tabelle wurden am 7. November 2026 erneut gelesen (Precompile-Liste, Circuit Breaker, Cross-VM-Allowlist); der Circuit Breaker und die Cross-VM-Allowlist wurden am 29. November 2026 auf beiden Netzwerken zusammen mit dem SVM-Flag `enabled` erneut gelesen; der Rest der Testnet-Spalte stammt aus früheren Messungen. Das Testnet ist ein Staging-Netzwerk, das jedes Release als Erstes erhält und für Tests abgestimmt ist; daher weichen die folgenden Werte vom Mainnet ab. Neben der Testnet-Abstimmung und den Entscheidungen der Governance trägt das Testnet die Ergänzungen von v3.2.7 und v3.2.8, die auch im Mainnet sind (v3.2.7 seit dem 12. November 2026, v3.2.8 seit dem 18. November 2026; aufgeführt unter [Versionshistorie](/appendix/version-history#v328)). Am 19. November 2026 pausierte der Mainnet-Circuit-Breaker weiterhin die in der folgenden Tabelle aufgeführten Nachrichten, daher bleiben die Contract- und Cross-VM-Ergänzungen, die sie brauchen, im Mainnet vorerst pausiert. Die auf dieser Seite aufgeführten Werte für Staking, Slashing, Distribution, Fee-Market, ERC-20, AMM, Light-Node, Bridge, Gas-Abstraction und zeitgesperrtes Staking wurden auf früheren Releases einzeln verglichen und stimmten überein; das v3.3.0-Testnet hat weitere Parameterfelder, die diese Tabelle nicht aufführt.

| Bereich | Mainnet | Testnet |
| ---- | ------- | ------- |
| Governance-Abstimmungsfristen | `voting_period` 172,800 s (2 Tage); `expedited_voting_period` 86,400 s (1 Tag) | `voting_period` 14,400 s (4 Stunden); `expedited_voting_period` 3,600 s (1 Stunde). Einlagen, Quorum und Schwellenwerte sind gleich |
| `x/inflation` | `emission_mode` `fixed`; `fixed_epoch_emission` 86.000 QOR; `max_total_emission` 590.000.000 QOR; `target_apy_bps` `0` | `emission_mode` `target_apy`; `target_apy_bps` `2000`; `fixed_epoch_emission` 16.239 QOR; `max_total_emission` 3,950,390,341,362,112,750 uqor, bereits erreicht (`remaining_emission` `0` unter `/qorechain/inflation/v1/epoch_info`, das Testnet prägt also nichts mehr) |
| Grenzen und Quelle der Emission | nicht gemeldet | `min_epoch_emission` 100,000 QOR und `max_epoch_emission` 161,795 QOR pro Epoche; `emission_source` `mint` (gelesen am 14. Dezember 2026) |
| Aktive statische EVM-Precompiles | keine (`[]`) | zwölf (gelesen am 14. Dezember 2026): `0x...0100`, `0x...0400`, die Standard-Precompiles für Staking (`0x...0800`), Distribution (`0x...0801`), ICS-20 (`0x...0802`), Bank (`0x...0804`), Governance (`0x...0805`) und Slashing (`0x...0806`) (hinzugefügt durch Testnet-Governance-Vorschlag 78 am 13. Dezember 2026), die Cross-VM-Brücke unter `0x...0901` (aktiv seit Testnet-Vorschlag 32, mit einer Allowlist geprüfter Contracts), der PRISM-Parameter-Precompile unter `0x...0C01` und die Precompiles unter `0x...0a01` und `0x...0a02` |
| PRISM-Agent (`x/rlconsensus`) | Beobachtungsmodus, keine Policy geladen; Steuernachrichten abgeschaltet | Schattenmodus mit einer Demonstrations-Policy (durch die Testnet-Governance gesetzt); `GET /qorechain/rlconsensus/v1/...` antwortet seit v3.2.6 in beiden Netzwerken |
| Smart Accounts (`x/abstractaccount`) | `enabled` `false` | `enabled` `true` |
| RDK (`x/rdk`) | `max_rollups` 100; `default_challenge_window` 604,800 s | `max_rollups` 200; `default_challenge_window` 3,600 s |
| Multilayer (`x/multilayer`) | `max_sidechains` 10 | `max_sidechains` 64 |
| Instanziierungsberechtigung für QoreChain Native | `Nobody` | `Everybody` (der Code-Upload bleibt auf beiden `Nobody`) |
| Circuit Breaker | 17 Einträge (29. November 2026, siehe oben), darunter `MsgCrossVMCall`, `MsgInstantiateContract`, `MsgInstantiateContract2` und authz `MsgGrant` | 1 Eintrag (29. November 2026): QoreChain Native `MsgStoreCode` |
| SVM-Transaktions-Lane (`x/svm` `enabled`, 29. November 2026) | `false` (geschlossen) | `true` (offen) |
| Parameterrouten über REST | Wie im Testnet: `/qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/params`, `/qorechain/reputation/v1/params`, `/qorechain/crossvm/v1/params` und `/qorechain/rdk/v1/params` antworteten am 4. November 2026 alle mit 200 | Dieselben Routen antworten |
| Blockzeit und Validatoren | etwa 4,8 s; 8 gebondete Validatoren | etwa 1,5 s; 4 gebondete Validatoren |
| Blocksignaturen der Validatoren | Ed25519, und ab Block 4.924.700 (24. Dezember 2026) zusätzlich ML-DSA-65; ab diesem Block verpflichtend | Ed25519, und ab Block 11.572.700 (9. Dezember 2026) zusätzlich eine verpflichtende ML-DSA-65-Signatur |
| Gebührenaufteilung (Validatoren / Burn / Treasury / Staker / Light Nodes / Entwickler), gelesen am 11. Dezember 2026 | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| Aufteilung der Emission (nach Stake / pauschal pro Validator / Treasury / Light Nodes / Burn), gelesen am 14. Dezember 2026 | folgt der Gebührenaufteilung | 77 / 10 / 10 / 3 / 0 |
| EVM-Gas-Cap pro Transaktion | 16,777,216 (30,000,000 vor v3.3.0) | 16,777,216 |
| Erstmalige Registrierung eines Post-Quantum-Schlüssels | Besitznachweis erforderlich (ab v3.3.0, Höhe 4,881,500) | Besitznachweis erforderlich |
| Testtoken | keine | fUSD, fETH und fBTC (siehe [Faucet](/dashboard/faucet#fest-tokens)) |

Beide Netzwerke enthalten die Ergänzungen von v3.2.4: das optionale zeitgesperrte Staking-Modul `x/stakingtier` (49 Module statt 48; `GET /qorechain/stakingtier/v1/params`, Mindestsperre 10 QOR, Strafe bei vorzeitigem Entsperren 5 %), eine dreizehnte erfasste Burn-Quelle (`staking_tier_penalty`; v3.2.8 hat eine vierzehnte, `rollup_slash`, hinzugefügt), zusätzliche Berichtsfelder des Light-Node-Belohnungspools mit einer Belohnungsobergrenze, die bei der eigenen Registrierung eines Nodes beginnt, das Flag `possession_proven` an PQC-Konten (der Besitznachweis blieb für Kontoschlüssel bis v3.3.0 optional und ist für Bridge-Validator-Schlüssel erforderlich), das in Blockzeit gezählte RDK-Anfechtungsfenster sowie die Abfragen `protocol_features` und `auth_nonce`. Siehe [Staking und Delegation](/user-guide/staking-and-delegation#time-locked-staking). Die Ergänzungen von v3.2.6 sind in der [Versionshistorie](/appendix/version-history#v326) zusammengefasst.
