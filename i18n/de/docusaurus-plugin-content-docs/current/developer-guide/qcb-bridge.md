---
slug: /developer-guide/qcb-bridge
title: "QCB: QoreChain Bridge mit eigenen Light Clients"
sidebar_label: QCB-Bridge
---

# QCB: QoreChain Bridge mit eigenen Light Clients {#qcb}

QCB (QoreChain Bridge) bewegt Assets zwischen QoreChain und Ethereum, Base, BNB Chain und Solana. Die Assets, für die sie gebaut ist, sind ETH, USDC, USDT, WBTC, BNB und SOL. Auf jeder dieser Chains hält ein Vault die eingezahlten Coins, und QoreChain gibt ein passendes Bridged Token aus.

:::caution Status
**QCB ist in v3.3.0 eingebaut und öffnet im Mainnet Schritt für Schritt per Governance.** Im Mainnet ist sie mit dem Upgrade geschlossen: Keine Route ist offen und kein Asset ist gelistet, bis getrennte Governance-Abstimmungen es beschließen. Im **Testnet ist sie jetzt als Software live**, aber auch dort ist jede Route noch `pending`, und Einzahlungen sind geschlossen (siehe [Testnet-Zustand](#testnet-state)). Senden Sie keine Coins an eine Adresse, nur weil jemand sagt, sie sei ein QCB-Vault. Prüfen Sie die Governance-Seite und die offizielle Bridge-Seite, nie einen Link aus einem Chat.
:::

## Was an QCB anders ist {#innovations}

- **QoreChain prüft die andere Chain selbst.** Für die Ethereum-Route betreibt QoreChain einen eigenen Light Client von Ethereum. Sie verlässt sich nicht auf einen Dritten, der sagt, dass eine Einzahlung stattgefunden hat.
- **Ein Post-Quanten-Komitee ist Pflicht.** Jede Einzahlung muss zusätzlich von einem Komitee aus Bridge-Validatoren bestätigt werden, die mit ML-DSA-87 signieren. Die Mindestzahl der Post-Quanten-Unterzeichner ist eine Chain-Einstellung und wächst mit der Größe des Komitees.
- **Zwei Arten von Nachweis müssen übereinstimmen.** Eine Einzahlung wird erst gutgeschrieben, wenn sowohl die Bestätigung des Komitees als auch der unabhängige Nachweis der Route vorliegen. Fehlt eines von beiden, wartet die Einzahlung. Sie wird nie durchgelassen.
- **Externe Netzwerke sind nur ein zusätzlicher Faktor.** Ein Dienst wie Wormhole kann einer Route als zusätzliche Prüfung hinzugefügt werden. Er kann das Komitee oder den eigenen Nachweis der Route nie ersetzen.
- **Vertrauensänderungen sind absichtlich langsam.** Siehe [Sicherheit](#safety).

## Die Light Clients {#light-clients}

| Route | Wie QoreChain eine Einzahlung prüft |
| --- | --- |
| Ethereum | Ein Sync-Committee-Light-Client mit BLS12-381-Signaturen. Der Einzahlungsbeleg wird mit SSZ- und Merkle-Nachweisen gegen einen gespeicherten, finalisierten Ethereum-Header bewiesen. |
| Base | An Ethereum verankert über den OP-Stack: Die Einzahlung wird gegen die Abwicklung von Base auf Ethereum bewiesen, gelesen über den Ethereum-Light-Client. Einzahlungen von Base sind daher langsamer als die anderen. |
| BNB Chain | Ein Light Client für die schnelle Finalität von BNB Chain. |
| Solana | QoreChains eigenes Vault-Programm auf Solana, gebunden an dieselben Post-Quanten-Bestätigungsregeln. |

So funktioniert der Ethereum-Light-Client:

1. QoreChain speichert finalisierte Ethereum-Header. Jeder wird nur akzeptiert, wenn er genügend Signaturen des Sync-Komitees von Ethereum trägt.
2. Jeder darf ein Header-Update senden (`MsgUpdateEthLightClient`). Die Chain prüft die Signaturen, daher wird dem Absender nicht vertraut, und ein Update, das die Chain nicht voranbringt, wird abgelehnt.
3. Eine Einzahlung wird gegen einen gespeicherten Header bewiesen: Das Einzahlungsereignis des Vaults muss in einem finalisierten Block liegen, und Betrag, Token, Empfänger und Nonce müssen mit dem übereinstimmen, was das Komitee bestätigt hat.
4. Plant Ethereum einen Fork, den der Light Client nicht kennt, hört er auf, Updates nach diesem Fork anzunehmen, bis ein QoreChain-Release ihn kennt. Er wartet, statt zu raten.

Für Base, BNB Chain und Solana beschreibt diese Seite das Design nur in Grundzügen. Lesen Sie die Live-Routendaten im Testnet (unten), um zu sehen, was konfiguriert ist.

## Sicherheit {#safety}

- **Limits pro Route.** Jedes Asset hat Limits für eine einzelne Überweisung, pro Tag und für die insgesamt geminteten Mengen. Im Mainnet kann der Bridge-Admin sie nur senken; sie über die Governance-Obergrenze anzuheben, braucht eine Abstimmung.
- **Vaults mit Timelock.** Auszahlungen aus einem Vault durchlaufen eine Verzögerung, in der Guardians sie abbrechen können.
- **Verzögerte Governance bei Vertrauensänderungen.** Änderungen an Routen, Assets und Komitees werden hinter einem Timelock eingereiht (`172800` Sekunden im Testnet, gelesen am 20. Dezember 2026) und können während des Wartens eingesehen werden (`qcb-pending-changes`). Änderungen des Bridge-Admins, die eine Einstellung nur verschärfen, sind die Ausnahme.
- **Circuit Breaker und Guardians.** Ein Guardian kann eine Route sofort stoppen. Nur die Governance kann sie wieder öffnen.
- **Zuerst eingehend.** Einzahlungen (Bridging hinein) öffnen zuerst. **Ausgehende Transfers und wQOR (QOR auf anderen Chains) sind im Mainnet abgeschaltet und öffnen nur per Governance-Abstimmung nach einem externen Audit.** Die Bridge hatte nur interne Reviews. Ein externes Audit gab es nicht.

## So wird eine Einzahlung ablaufen {#deposit-flow}

Das ist der Ablauf, sobald eine Route offen ist. Im Mainnet ist sie heute nicht offen, und im Testnet ist keine Route offen (siehe unten), daher wurde keiner dieser Schritte Ende zu Ende ausgeführt.

1. Rufen Sie in einem Wallet auf der Quell-Chain die Vault-Einzahlung der Route mit Token, Betrag und einem `qor1...`-Empfänger auf. Die offizielle Bridge-Seite oder das Wallet baut diesen Aufruf für Sie.
2. Warten Sie auf die Finalität auf der Quell-Chain. Ethereum braucht etwa 13 bis 15 Minuten. Base braucht länger, weil es auf den Abwicklungsnachweis von Base wartet.
3. Das Komitee bestätigt die Einzahlung, der eigene Nachweis der Route trifft ein, und ein kurzes Anfechtungsfenster verstreicht.
4. Der Empfänger erhält ein Bridged Token mit dem Denom `qcb/<route>/<SYMBOL>`. Im Denom sind die Route und das Symbol Platzhalter, zum Beispiel die Route `ethereum` und das Symbol `USDC`.

Eine Einzahlung geht von pending über attested zu minted. Kann der Empfänger keine Mittel empfangen (ein Modul-Account), wird die Einzahlung als `undeliverable` markiert, und die Governance kann sie umleiten. Pausiert QoreChain für ein Upgrade, geht eine Einzahlung nicht verloren: Sie ist auf der Quell-Chain final und wird nach der Pause gemintet.

Auszahlen geht mit `qorechaind tx bridge qcb-withdraw [route] [token-hex32] [recipient-hex32] [amount]`, hybrid signiert wie jede Transaktion der Native-Lane. Es ist im Mainnet aus, bis die Governance es öffnet (siehe oben). Kann die Bridge eine Auszahlung nicht bedienen, wird dem Absender alles erstattet, einschließlich der Gebühr.

## Die Bridge lesen {#queries}

Befehle (`qorechaind query bridge ...`) und REST-Routen (Basis `https://api-testnet.qore.host`; im Mainnet dieselben Pfade auf der Mainnet-API, sobald QCB dort abgefragt wird):

| Was | CLI | REST |
| --- | --- | --- |
| Parameter | `qcb-params` | `GET /qorechain/bridge/v1/qcb/params` |
| Routen | `qcb-routes` | `GET /qorechain/bridge/v1/qcb/routes` |
| Assets einer Route | `qcb-assets [route]` | `GET /qorechain/bridge/v1/qcb/assets/{route}` |
| Ethereum-Light-Client | `qcb-eth-light-client` | `GET /qorechain/bridge/v1/qcb/eth_light_client` |
| Änderungen, die auf ihren Timelock warten | `qcb-pending-changes` | `GET /qorechain/bridge/v1/qcb/pending_changes` |
| Auszahlungen einer Route | `qcb-withdrawals [route]` | `GET /qorechain/bridge/v1/qcb/withdrawals/{route}` |
| Eine Einzahlung oder Auszahlung | `qcb-deposit`, `qcb-withdrawal` | `GET /qorechain/bridge/v1/qcb/deposit/{id}`, `.../qcb/withdrawal/{id}` |
| Bridge-Validatoren | `validators` | `GET /qorechain/bridge/v1/validators` |

Die `{id}` einer Einzahlung ist ein Hex-String. Parameter wie Gebühren und Gebührenaufteilungen sind in der Ausgabe vorhanden; diese Seite listet sie nicht auf.

## Testnet-Zustand {#testnet-state}

Live gelesen von `qorechain-diana` am 20. Dezember 2026 (etwa 22:35 UTC, Block 12,210,207, Chain-Version v3.3.0):

- **Routen:** Vier Routen existieren (`ethereum`, `base`, `bsc`, `solana`, auf den öffentlichen Testnetzwerken Sepolia, Base Sepolia, BSC-Testnet und Solana Devnet). Alle vier sind `pending`, mit `deposits_open` und `withdrawals_open` jeweils `false`. Ihre Komitee-Listen sind leer, und es ist kein Vault gesetzt. **Im Testnet ist keine Route offen.**
- **Assets:** Die Asset-Listen der Routen `ethereum` und `solana` sind leer.
- **Bridge-Validatoren:** Drei Bridge-Validatoren sind zum Testen registriert, jeder für alle vier Routen.
- **Auszahlungen:** keine (die Liste der Route `ethereum` ist leer).
- **Ausstehende Änderungen:** keine.
- **Ethereum-Light-Client:** `bootstrapped: true`, aktuelle Periode 1,445, finalisierter Slot 11,839,296. Die Zeit dieses Slots ist 22:19 UTC, etwa 16 Minuten vor dem Lesen. Das ist der normale Abstand eines finalisierten Headers zur Spitze von Ethereum, der Client liegt also gleichauf mit dem finalisierten Zustand von Ethereum.
- **Ausgehend und wQOR:** Die Testnet-Parameter haben die Schalter für ausgehend und wQOR an. Sie bewirken nichts, solange jede Route `pending` ist und Auszahlungen geschlossen sind. Im Mainnet sind beide aus.

## Wo sie live ist {#where}

| | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| QCB-Software | In v3.3.0 eingebaut, öffnet Schritt für Schritt per Governance | Live, Routen `pending` (20. Dezember 2026) |
| Routen und Assets | Geschlossen, bis die Governance abstimmt | Vier Routen konfiguriert, keine offen |
| Ausgehend und wQOR | Aus, bis die Governance abstimmt, nach einem externen Audit | In den Parametern eingeschaltet, keine Route offen |

## Grenzen {#limits}

- Heute ist in keinem der beiden Netzwerke eine Route offen. Alles unter [So wird eine Einzahlung ablaufen](#deposit-flow) ist das Design, kein getesteter Transfer.
- Ein externes Audit hat nicht stattgefunden. Die Bridge hatte nur interne Reviews.
- Bridged Tokens sind Ansprüche auf einen Vault auf einer anderen Chain. Ihre Sicherheit hängt von diesem Vault und den obigen Regeln ab.
- Das ist keine Versicherung, und die Bridge schützt keine Assets, sobald sie QoreChain verlassen haben.

Siehe auch [Assets bridgen](/user-guide/bridging-assets), [Bridge-Architektur](/architecture/bridge-architecture) und [Upgrade auf v3.3.0](/developer-guide/upgrade-v330).
