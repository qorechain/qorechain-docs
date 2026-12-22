---
slug: /user-guide/governance
title: Governance
sidebar_label: Governance
sidebar_position: 3
---

# Governance

Dieser Leitfaden erklärt, wie die On-Chain-Governance bei QoreChain funktioniert: wie Stimmen ausgezählt werden, wie man Vorschläge einreicht und wie man abstimmt.

:::note
Die folgenden Befehle verwenden das **`qorechain-diana`**-Testnet (EVM-Chain-ID **9800**). Das Mainnet (**`qorechain-vladi`**, EVM-Chain-ID **9801**; erstmals am 7. Juni 2026 gestartet; erster Block der aktuellen Chain am 29. Juni 2026) läuft seit dem 22. Dezember 2026 auf Release **v3.3.0** (angewendet auf Höhe 4.881.500 durch Governance-Vorschlag 22; v3.2.10 ab dem 9. Dezember, v3.2.9 ab dem 26. November, v3.2.8 ab dem 18. November, v3.2.7 ab dem 12. November, v3.2.6 ab dem 4. November, v3.2.5 ab dem 29. Oktober, v3.2.4 ab dem 23. Oktober); das Testnet läuft seit dem 8. Dezember 2026 mit **v3.3.0** (Testnet-Vorschlag 73), nach v3.2.10 ab dem 24. November (v3.2.9 ab dem 20. November, v3.2.8 ab dem 12. November, v3.2.7 ab dem 6. November, v3.2.6 ab dem 27. Oktober). Ersetze die Chain-ID und Endpunkte des Mainnets gemäß der Seite **Connecting to Mainnet**, wenn du an der Governance im Mainnet teilnimmst.
:::

:::caution Mit `tx pqc cosign` signieren
Mainnet und Testnet verlangen für jede Transaktion auf der Cosmos-Lane eine hybride Post-Quantum-Signatur, daher lassen sich die Befehle auf dieser Seite so, wie sie dastehen, nicht senden. Hänge `--generate-only > tx.json` an einen Befehl an und führe dann `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` aus. Siehe [Hybrides Signieren](/cli-reference/transaction-commands#hybrid-signing).
:::

---

## Stimmgewicht {#voting-power}

Vorschläge werden anhand des **gebondeten Stakes** ausgezählt: Jedes QOR, das du an einen gebondeten Validator delegiert hast, zählt als eine Einheit Stimmgewicht, ohne Multiplikator. Wenn du nicht selbst abstimmst, folgt deine Delegation der Stimme deines Validators; gibst du deine eigene Stimme ab, überschreibt sie dies für deinen Stake. Ein Vorschlag wird angenommen, wenn alle folgenden Bedingungen erfüllt sind:

| Regel     | Aktueller Wert | Bedeutung                                                                     |
| --------- | ---------- | ----------------------------------------------------------------------------- |
| Quorum    | 33.4%      | Anteil des gebondeten Stakes, der abstimmen muss                              |
| Schwellenwert | 50%   | Anteil der „Ja“-Stimmen unter den nicht enthaltenen Stimmen, der zur Annahme nötig ist |
| Veto      | 33.4%      | Erreicht „Nein mit Veto“ diesen Anteil, wird der Vorschlag abgelehnt und seine Einzahlung verbrannt |

Diese Werte wurden am 27. Oktober 2026 vom Mainnet ausgelesen. Das Testnet hat dieselben Einlagen, dasselbe Quorum und dieselben Schwellenwerte, aber deutlich kürzere Abstimmungsfristen (Abstimmung 4 Stunden, beschleunigte Abstimmung 1 Stunde); bestätige sie mit `qorechaind query gov params`, da die Governance sie ändern kann.

:::note QDRW ist entworfen, aber nicht aktiv
Das Design von QoreChain sieht eine Stimmgewicht-Formel **Quadratic Delegation-Reputation Weighted (QDRW)** vor, `VP = sqrt(staked + 2 * xQORE) * ReputationMultiplier(r)`, die große Stakes dämpfen und Reputation gewichten würde. Sie ist im Modul `x/qca` implementiert, aber auf beiden Netzwerken **abgeschaltet** (`qdrw_enabled` ist in `qorechaind query qca config` `false`) und nicht Teil der Governance-Auszählung, beeinflusst also heute keine Abstimmung. xQORE ist ebenfalls noch nicht live (siehe [xQORE-Staking](/user-guide/xqore-staking)).
:::

---

## Einen Vorschlag einreichen

Jeder QOR-Halter kann einen Governance-Vorschlag einreichen. Damit der Vorschlag in die Abstimmungsphase eintritt, ist eine Mindesteinzahlung erforderlich.

```bash
qorechaind tx gov submit-proposal <proposal_file.json> \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 400000 --fees 40000uqor
```

**Beispiel für eine Vorschlagsdatei** (`proposal.json`). Ein Vorschlag ist eine Liste von Nachrichten, die das Governance-Modul ausführt, wenn er angenommen wird, plus Titel, Zusammenfassung und Einzahlung. Dieser hier erhöht die maximale Validatorenzahl von 100 auf 150; `authority` ist das Modulkonto der Governance (`qorechaind query auth module-account gov`):

```json
{
  "messages": [
    {
      "@type": "/cosmos.staking.v1beta1.MsgUpdateParams",
      "authority": "qor10d07y265gmmuvt4z0w9aw880jnsr700jwfyxr3",
      "params": {
        "unbonding_time": "1814400s",
        "max_validators": 150,
        "max_entries": 7,
        "historical_entries": 10000,
        "bond_denom": "uqor",
        "min_commission_rate": "0.000000000000000000"
      }
    }
  ],
  "metadata": "",
  "deposit": "10000000uqor",
  "title": "Increase maximum validator count",
  "summary": "Raise the active validator set from 100 to 150 to improve decentralization.",
  "expedited": false
}
```

`MsgUpdateParams` ersetzt den gesamten Parametersatz, kopiere daher die aktuellen Werte aus `qorechaind query staking params` und ändere nur das Feld, das du ändern willst. Ein reiner Text-Vorschlag (Signalvorschlag) verwendet `"messages": []`. `qorechaind tx gov draft-proposal` erzeugt ein Grundgerüst.

---

## Über Vorschläge abstimmen

Sobald ein Vorschlag in die Abstimmungsphase eintritt, kann jeder Staker seine Stimme abgeben:

```bash
qorechaind tx gov vote <proposal_id> <option> \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 400000 --fees 40000uqor
```

**Abstimmungsoptionen:**

| Option         | Beschreibung                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| `yes`          | Den Vorschlag unterstützen                                                                                          |
| `no`           | Den Vorschlag ablehnen                                                                                              |
| `abstain`      | Den Vorschlag zur Kenntnis nehmen, ohne eine Position einzunehmen                                                   |
| `no_with_veto` | Den Vorschlag ablehnen und signalisieren, dass er nicht hätte eingereicht werden dürfen (verbrennt die Einzahlung, falls der Schwellenwert erreicht wird) |

**Beispiel:**

```bash
qorechaind tx gov vote 1 yes \
  --from mykey \
  --chain-id qorechain-diana \
  --gas 400000 --fees 40000uqor
```

---

## Vorschlagstypen

Ein Vorschlag enthält null oder mehr Nachrichten, die ausgeführt werden, wenn er angenommen wird. Häufige Fälle:

| Typ                    | Beschreibung                                                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Text**                | Ein Signalvorschlag ohne Nachrichten und ohne automatische On-Chain-Ausführung. Wird für Stimmungsbilder der Community genutzt. |
| **Parameter Change**    | Die `MsgUpdateParams`-Nachricht eines Moduls, gesendet vom Modulkonto der Governance. Sie ersetzt den gesamten Parametersatz dieses Moduls. |
| **Software Upgrade**    | Eine `MsgSoftwareUpgrade`-Nachricht, die ein koordiniertes Chain-Upgrade zu einer bestimmten Blockhöhe plant. |
| **Community Spend**     | Eine `MsgCommunityPoolSpend`-Nachricht, die Mittel aus dem Community-Pool an eine Empfängeradresse sendet. |
| **Expedited**           | Setze `"expedited": true` für eine kürzere Abstimmungsphase mit höherer Einzahlung und höherem Annahme-Schwellenwert (siehe unten). Seit v3.2.5 (beide Netzwerke) behält ein beschleunigter Vorschlag, der seine Auszählung nicht besteht und in einen regulären Vorschlag umgewandelt wird, die bereits abgegebenen Stimmen; vor v3.2.5 gingen diese Stimmen verloren. |

---

## Vorschläge abfragen

Alle Vorschläge auflisten:

```bash
qorechaind query gov proposals
```

Einen bestimmten Vorschlag anhand der ID abfragen:

```bash
qorechaind query gov proposal <proposal_id>
```

Das aktuelle Abstimmungsergebnis eines Vorschlags prüfen:

```bash
qorechaind query gov tally <proposal_id>
```

Die eigene Stimme zu einem Vorschlag einsehen:

```bash
qorechaind query gov vote <proposal_id> <voter_address>
```

---

## Governance-Parameter

Die aktuellen Governance-Parameter abfragen:

```bash
qorechaind query gov params
```

Wichtige Parameter sind unter anderem:

| Parameter             | Beschreibung                                                                    | Mainnet-Wert (27. Okt. 2026) |
| ---------------------- | ----------------------------------------------------------------------------------- | ------------------------ |
| `min_deposit`          | Mindesteinzahlung, damit ein Vorschlag in die Abstimmung eintritt                   | 10 QOR (`10000000uqor`)  |
| `max_deposit_period`   | Zeitfenster zum Erreichen der Mindesteinzahlung                                     | 2 Tage                   |
| `voting_period`        | Dauer der Abstimmungsphase, sobald ein Vorschlag aktiv ist                          | 2 Tage                   |
| `quorum`               | Mindestbeteiligung, die für eine gültige Abstimmung erforderlich ist                | 0.334                    |
| `threshold`            | Mindestanteil an „Ja“-Stimmen zur Annahme (Enthaltungen ausgenommen)                | 0.5                      |
| `veto_threshold`       | Mindestanteil an „Nein mit Veto“-Stimmen, um abzulehnen und die Einzahlung zu verbrennen | 0.334                    |
| `expedited_voting_period` / `expedited_threshold` / `expedited_min_deposit` | Abstimmungsdauer, Annahme-Schwellenwert und Einzahlung für beschleunigte Vorschläge | 1 Tag / 0.667 / 50 QOR |

---

## Governance im Mainnet bisher {#mainnet-history}

Die Mainnet-Governance wurde für Parameteränderungen, Circuit-Breaker-Entscheidungen, koordinierte Upgrades und seit Oktober 2026 auch für die Freigabe von Beträgen genutzt, die die Chain beim Upgrade v3.2.0 verzeichnet hat. Die Vorschläge 7 bis 14 wurden im Oktober 2026 im Mainnet angenommen und Vorschläge 15, 16, 17 und 18 im November sowie die Vorschläge 19, 21 und 22 im Dezember (Vorschlag 20 wurde abgelehnt), darunter Vorschlag 12 (eine weitere Freigabe, angenommen am 21. Oktober) und Vorschlag 13 (das Upgrade auf v3.2.4, angewendet auf Höhe 3.742.566 am 23. Oktober), Vorschlag 14 (das Upgrade auf v3.2.5, angewendet auf Höhe 3.906.833 am 29. Oktober 2026), Vorschlag 15 (das Upgrade auf v3.2.6, Abstimmung beendet am 3. November, angewendet auf Höhe 4.020.000 am 4. November 2026), Vorschlag 16 (das Upgrade auf v3.2.7, angewendet auf Höhe 4.164.600 am 12. November 2026), Vorschlag 17 (das Upgrade auf v3.2.8, angewendet auf Höhe 4.273.000 am 18. November 2026), Vorschlag 18 (das Upgrade auf v3.2.9, angewendet auf Höhe 4.420.000 am 26. November 2026), Vorschlag 19 (ein Block-Gas-Limit von 500.000.000, angenommen am 6. Dezember 2026) und Vorschlag 21 (das Upgrade auf v3.2.10, angewendet auf Höhe 4.653.500 am 9. Dezember 2026) und Vorschlag 22 (das Upgrade auf v3.3.0, angewendet auf Höhe 4.881.500 am 22. Dezember 2026); die Liste und die Ergebnisse stehen in der [Versionshistorie](/appendix/version-history#governance-timeline), und jeder Vorschlag lässt sich live unter `GET /cosmos/gov/v1/proposals` abrufen.

Im Testnet hat der beschleunigte Vorschlag 73 die Chain am 8. Dezember 2026 auf Höhe 11.529.500 auf v3.3.0 aktualisiert (siehe [Versionshistorie](/appendix/version-history#v330)).

---

:::tip

* Stimme ab, bevor die Abstimmungsphase endet; deine Stimme zählt nur, wenn sie abgegeben wird, während sich der Vorschlag in der Abstimmungsphase befindet.
* Verwende `no_with_veto` mit Bedacht. Wird der Veto-Schwellenwert erreicht, wird die Einzahlung des Vorschlags verbrannt.
* Vorschläge, die innerhalb der Einzahlungsfrist die Mindesteinzahlung nicht erreichen, werden automatisch entfernt.

:::
