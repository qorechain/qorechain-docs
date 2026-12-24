---
slug: /user-guide/quantum-vault
title: Quantum Vault
sidebar_label: Quantum Vault
---

# Quantum Vault

Der Quantum Vault ist ein Tresor für Assets auf QoreChain. Ihr Konto ist bereits durch einen hybriden Post-Quanten-Schlüssel geschützt. Ein Vault fügt diesem Schlüssel zwei Dinge hinzu: Zeit und Trennung. Coins in einem Vault verlassen ihn nie sofort. Jede Auszahlung wartet eine von Ihnen gewählte Verzögerung ab, in der Sie (oder jeder, der für Sie aufpasst) sie sehen und abbrechen können. Ein zweiter, Offline-Schlüssel kann den Vault einfrieren oder alles an eine sichere Adresse überführen (sweep), wenn der Kontoschlüssel verloren geht oder gestohlen wird.

:::note Wo er live ist
**Testnet (`qorechain-diana`): jetzt live.** Der Governance-Vorschlag 75 wurde am 11. Dezember 2026 angenommen, und die Vault-Erstellung ist offen. Am 20. Dezember 2026 um 22:34 UTC lieferte `GET /qorechain/qvault/v1/params` auf der öffentlichen Testnet-API `creation_enabled: true`.

**Mainnet (`qorechain-vladi`): in v3.3.0 eingebaut, öffnet im Mainnet Schritt für Schritt per Governance.** Die Vault-Erstellung ist im Mainnet mit dem Upgrade geschlossen und öffnet erst nach einer getrennten Governance-Abstimmung. Am 20. Dezember 2026 um 22:34 UTC, vor dem Upgrade, antwortete dieselbe Route auf der Mainnet-API mit `501 Not Implemented`, weil das Modul noch nicht in der laufenden Version war. Das Mainnet führt seit dem 22. Dezember 2026 v3.3.0 aus (Höhe 4,881,500, Governance-Vorschlag 22), und die Vault-Erstellung ist dort geschlossen (`creation_enabled` ist `false`, gelesen am 22. Dezember 2026). Lesen Sie `creation_enabled` auf der Params-Route, um den aktuellen Zustand zu sehen.
:::

---

## Was daran neu ist {#innovations}

* **Zwei unabhängige Post-Quanten-Familien.** Der Owner-Schlüssel ist der normale hybride Kontoschlüssel (ML-DSA-87, ein Gitterverfahren, plus secp256k1). Der Recovery-Schlüssel ist SLH-DSA-SHA2-128s (FIPS 205), ein hashbasiertes Verfahren, das auf anderer Mathematik beruht. Eine Familie zu brechen reicht nicht, um die Coins zu nehmen.
* **Verzögerte Auszahlungen, die der Owner abbrechen kann.** Eine Auszahlung ist zuerst eine Anfrage. Sie reift nach Ihrer Verzögerung (1 Stunde bis 30 Tage, standardmäßig 2 Tage) und zahlt dann nur an das in der Anfrage festgelegte Ziel.
* **Adressbuch mit kürzerer Verzögerung.** Im Voraus aufgeführte Adressen können eine kürzere Verzögerung nutzen (mindestens 1 Stunde), mit optionalen Tageslimits pro Asset.
* **Sofortiges Einfrieren.** Der Owner-Schlüssel oder der Recovery-Schlüssel kann den Vault sofort einfrieren.
* **Recovery-Sweep.** Der Offline-Recovery-Schlüssel bewegt alles in einem Schritt an eine Recovery-Adresse, die beim Einrichten des Vaults in der Richtlinie festgelegt wurde.
* **Optionaler zweiter Faktor.** Ein zweiter SLH-DSA-Schlüssel kann für große Auszahlungen (über einem Schwellenwert, den Sie pro Asset setzen) oder für jede Owner-Aktion verlangt werden.
* **Ein Ledger, den niemand sonst anfassen kann.** Vault-Coins liegen in einem Modul-Account mit einem Ledger pro Vault. Kein anderes Modul, keine Lane einer virtuellen Maschine (EVM, SVM, QoreChain Native), kein IBC-Pfad, kein Cross-VM-Aufruf, keine authz-Berechtigung und keine einfache Überweisung kann sie bewegen. Owner-Aktionen zählen nur als Top-Level-Nachrichten einer Transaktion, nie, wenn sie in einer anderen Nachricht verpackt sind oder von einem Contract aufgerufen werden.
* **Die Governance kann Ihre Coins nicht bewegen.** Die Governance kann Parameter innerhalb fester Grenzen ändern, neue Auszahlungsanfragen pausieren und die Verzögerung ausstehender Einträge um höchstens 7 Tage pro Vorfall verlängern. Sie hat keine Nachricht, die die Coins eines Vaults bewegt, entsperrt oder umleitet, und eine Pause stoppt nie die Wiederherstellung.

---

## So funktioniert es {#how-it-works}

1. **Die Schlüssel erzeugen.** Ihr Kontoschlüssel ist der Owner-Schlüssel. Erzeugen Sie den Recovery-Schlüssel offline mit `qorechaind tx qvault slhdsa-keygen` und schreiben Sie die Sicherung auf. Fügen Sie einen Schlüssel für den zweiten Faktor hinzu, wenn Sie einen wollen.
2. **Den Vault erstellen.** Sie wählen eine Stufe (Personal, Business oder Institutional), die Auszahlungsverzögerung, ein optionales Adressbuch und Tageslimits, den Modus des zweiten Faktors und die Recovery-Adresse. Sie signieren mit Ihrem hybriden Kontoschlüssel.
3. **Einzahlen.** Der Owner (oder ein in der Richtlinie aufgeführter Einzahler) zahlt Coins mit einer Einzahlungsnachricht ein. Eine einfache Überweisung an das Vault-Modul wird von der Chain abgelehnt.
4. **Eine Auszahlung anfragen.** Sie nennen Asset, Betrag und Ziel. Die Chain erfasst einen ausstehenden Eintrag und gibt dessen `pending_id` und `executable_at` zurück.
5. **Warten.** Ein ausstehender Eintrag reift nur, wenn beide Bedingungen gelten: Die echte Zeit `executable_at` ist verstrichen, und die Blockhöhe `executable_height` ist erreicht. Nach einem Halt der Chain muss noch eine Mindestzahl neuer Blöcke vergehen, bevor eine Anfrage ausgeführt werden kann. Planen Sie die echte Verzögerung ein.
6. **Abbrechen oder laufen lassen.** Ist die Anfrage von Ihnen, tun Sie nichts. Ist sie nicht von Ihnen, brechen Sie sie ab oder frieren den Vault ein. Der Owner-Schlüssel oder der Recovery-Schlüssel kann beides.
7. **Ausführen.** Nach der Reife kann jeder die Execute-Nachricht senden (ein Watcher kann es für Sie tun). Die Coins gehen an das in Schritt 4 festgelegte Ziel und nirgendwohin sonst.

Ein paar Regeln, die zählen:

* **Richtlinienänderungen.** Strengere Änderungen (eine längere Verzögerung, ein kleineres Adressbuch, niedrigere Limits) gelten sofort, und eine längere Verzögerung gilt auch für das, was bereits aussteht. Lockerere Änderungen warten die Verzögerung des Vaults ab, wie eine Auszahlung, und können abgebrochen werden. Mit einem Schlüssel für den zweiten Faktor braucht jede Richtlinienänderung dessen Signatur.
* **Die Richtlinie muss immer eine Adressbuch-Verzögerung setzen.** Das Richtlinienfeld `allowlist_delay_seconds` muss gesetzt sein (zwischen der Mindestverzögerung von 3,600 Sekunden und `delay_seconds`), auch wenn das Adressbuch leer ist.
* **Entfrieren.** Der Recovery-Schlüssel entfriert sofort. Der Owner-Schlüssel entfriert erst nach der Verzögerung des Vaults, damit ein Dieb mit dem Owner-Schlüssel nicht entfrieren und schnell abziehen kann.
* **Owner-Wechsel.** Der Recovery-Schlüssel kann einen Wechsel des Owners starten. Er wartet mindestens 7 Tage und mindestens die Auszahlungsverzögerung plus einen Tag. Der aktuelle Owner kann ihn sehen und stoppen.
* **Quanten-Notfall.** Wird ein Bruch des klassischen Teils der Signaturen vermutet, können von der Governance bestimmte Guardians Vaults in einen reinen Post-Quanten-Modus schalten. Owner-Aktionen brauchen dann die Signatur des zweiten Faktors, und ein Vault ohne einen solchen handelt nur über seinen Recovery-Schlüssel. Ein Guardian-Schalter endet von selbst nach 7 Tagen (ein Parameter), und die Governance kann ihn früher beenden. Der Recovery-Schlüssel funktioniert durchgehend weiter.

Die Befehle, das Format der Richtliniendatei, die Signatur-Digests und die Fehlercodes stehen in der [Quantum-Vault-CLI-Anleitung](/developer-guide/quantum-vault-cli). Transaktionen werden wie jede andere Nachricht hybrid signiert: siehe [Post-Quanten-Signieren](/developer-guide/post-quantum-signing).

---

## Was jeder Angriff dem Angreifer bringt {#threats}

| Situation | Was der Angreifer tun kann | Was ihn aufhält |
|---|---|---|
| Ihr Wallet-Schlüssel (Owner) wird gestohlen | Eine Auszahlung oder eine Richtlinienänderung anfragen. Eine Auszahlung oder eine lockerere Richtlinie wartet die Verzögerung ab, sodass Coins nicht sofort bewegt werden können. | Sie sehen den ausstehenden Eintrag und brechen ihn ab, frieren den Vault ein oder nutzen den Recovery-Schlüssel. Nehmen Sie eine Richtlinienänderung, die Sie nicht vorgenommen haben, so ernst wie eine Auszahlung. Verlieren Sie auch den Schlüssel, überführt der Recovery-Schlüssel alles an die Recovery-Adresse. |
| Ihr Recovery-Schlüssel wird gestohlen | Einfrieren oder abbrechen. An die in der Richtlinie festgelegte Recovery-Adresse überführen, nicht an eine Adresse, die der Dieb wählt. Einen Owner-Wechsel starten. | Das Ziel des Sweeps wurde im Voraus festgelegt. Sie brechen einen Owner-Wechsel mit Ihrem Owner-Schlüssel ab (mit der Signatur des zweiten Faktors, wenn der Vault einen hat). Ein Schlüssel für den zweiten Faktor fügt eine weitere Barriere hinzu. |
| Die Gitterfamilie (ML-DSA) wird gebrochen | Der Owner-Schlüssel könnte gefälscht werden. | Eine Aktion, die den zweiten Faktor (SLH-DSA) braucht, braucht ihn weiterhin, und der Recovery-Schlüssel ist hashbasiert. Verzögerungen gelten weiter. |
| Die hashbasierte Familie (SLH-DSA) wird gebrochen | Die Signatur von Recovery oder zweitem Faktor könnte gefälscht werden. | Der Owner-Schlüssel ist eine andere Familie. Das Ziel eines Sweeps ist weiterhin in der Richtlinie festgelegt. Verzögerungen gelten weiter. |
| Ein bösartiges Ziel in einer Anfrage | Nichts im Nachhinein: Das Ziel wird beim Stellen der Anfrage festgelegt. | Die Verzögerung lässt Sie das Ziel lesen und abbrechen. Ein Adressbuch mit kürzerer Verzögerung lässt Sie Ihre eigenen Adressen vorab freigeben. |
| Sie verlieren den Owner-Schlüssel | Sie können nicht als Owner handeln. | Der Recovery-Schlüssel überführt an die Recovery-Adresse oder startet einen Owner-Wechsel zu einem neuen Schlüssel. |
| Governance | Parameter innerhalb fester Grenzen ändern, neue Anfragen pausieren, ausstehende Verzögerungen um höchstens 7 Tage pro Vorfall verlängern. | Sie hat keine Nachricht, die Coins bewegt, entsperrt oder umleitet, und ihre Adresse wird bei jeder Vault-Aktion abgelehnt. Eine Pause blockiert nie die Wiederherstellung. |
| Eine kompromittierte dApp oder ein Contract | Kann nicht für Sie handeln: Owner-Aktionen zählen nur als Top-Level-Nachrichten, nie über authz, einen Contract, einen Cross-VM-Aufruf oder ein anderes Modul. | Vault-Coins können von keinem anderen Modul oder keiner VM-Lane bewegt werden. Eine dApp kann Sie immer noch bitten, eine schlechte Anfrage zu signieren, also lesen Sie, was Sie signieren. |

Diese Tabelle beschreibt, was das Protokoll tut. Sie ist keine Garantie, dass kein Verlust möglich ist (siehe [Grenzen](#limits)).

---

## Schlüssel und Sicherung {#keys}

| Schlüssel | Art | Wo er liegt | Was er tut |
|---|---|---|---|
| Owner-Schlüssel | Ihr normales QoreChain-Konto (hybrid ML-DSA-87 und secp256k1) | Ihr Wallet | Erstellt den Vault, zahlt ein, fragt Auszahlungen an, bricht ab, friert ein, ändert die Richtlinie |
| Recovery-Schlüssel | SLH-DSA-SHA2-128s (FIPS 205), 32 Byte langer öffentlicher Schlüssel | Offline: Papier, Hardware, ein zweites Gerät. Nie in einem Hot Wallet. | Überführt alles sofort an die Recovery-Adresse, bricht ab, friert ein, entfriert, startet einen Owner-Wechsel |
| Schlüssel für den zweiten Faktor (optional) | SLH-DSA-SHA2-128s, ein anderer Schlüssel als der Recovery-Schlüssel | Ein zweites Gerät | Zeichnet große Auszahlungen (oder alle Owner-Aktionen) und jede Richtlinienänderung mit |

Hinweise:

* Der Recovery-Schlüssel ist das, was Sie am meisten schützen sollten. Erzeugen Sie ihn offline, schreiben Sie ihn auf und bewahren Sie die Sicherung getrennt von Ihrem Wallet auf.
* Machen Sie eine zweite Kopie der Sicherung an einem anderen Ort. Verlieren Sie sowohl den Owner-Schlüssel als auch den Recovery-Schlüssel, kann Ihnen niemand helfen, auch wir nicht.
* Setzen Sie die Recovery-Adresse auf ein Wallet, das Sie kontrollieren und das nicht der Owner-Account ist, am besten ein Cold Wallet.
* Bewahren Sie den Recovery-Schlüssel getrennt vom Schlüssel der Recovery-Adresse auf.
* Testen Sie den Recovery-Schlüssel einmal direkt nach dem Erstellen des Vaults, indem Sie einen Digest damit signieren, bevor Sie echten Wert einzahlen.
* Fügen Sie einen Recovery-Schlüssel oder eine Mnemonic nie in eine Website, einen Chat oder ein Support-Ticket ein.

---

## Was ein Vault hält {#assets}

* **Heute hält der Vault QOR (`uqor`).** Die Chain akzeptiert grundsätzlich andere Asset-Klassen (Denominationen `ibc/`, `qcb/` und `erc20:`), aber nur solche, denen die Governance einen Referenzpreis gegeben hat. Am 20. Dezember 2026 hatte im Testnet nur `uqor` einen, daher kann dort nur `uqor` eingezahlt werden.
* Ob und wann andere Assets hinzukommen, ist eine Governance-Entscheidung, kein Versprechen.

---

## Limits des Moduls {#module-limits}

* Bis zu 20 Vaults pro Owner.
* Bis zu 16 ausstehende Einträge pro Vault.
* Bis zu 32 verschiedene Assets pro Vault.
* Auszahlungsverzögerung: 1 Stunde bis 30 Tage (standardmäßig 2 Tage). Verzögerung des Owner-Wechsels: mindestens 7 Tage.
* Die drei Stufen (Personal, Business, Institutional) unterscheiden sich in den On-Chain-Parametern, die für sie gelten, zum Beispiel darin, wie viele Adressen das Adressbuch hält (20, 100 und 500 im Testnet am 20. Dezember 2026). Die Stufennamen sind die, die die CLI nimmt: `personal`, `business`, `institutional`. Lesen Sie `GET /qorechain/qvault/v1/params` im Netzwerk, das Sie nutzen, für die aktuellen Werte.

---

## Grenzen, die Sie kennen sollten {#limits}

* **Der Schutz endet, wenn Coins QoreChain verlassen.** Ein Vault schützt Coins, solange sie darin sind. Sobald eine Auszahlung ausgeführt wird und die Coins woandershin gehen (ein anderes Konto, eine andere Chain, eine Börse), schützt der Vault sie nicht mehr.
* **Der Verlust von Owner-Schlüssel und Recovery-Schlüssel zugleich verliert den Zugriff.** Es gibt kein Zurücksetzen, und niemand kann einen Vault für Sie wiederherstellen.
* **Nur interne Reviews.** Der Vault hatte interne Reviews. Ein externes Audit gab es noch nicht.
* **Keine Versicherung.** Nichts entschädigt Sie für einen Verlust.
* **Keine Verwahrung.** Sie halten die Schlüssel. QoreChain hält oder verwaltet Ihre Coins nicht für Sie.
* Eine Verzögerung schützt Sie nur, wenn jemand hinsieht. Beobachten Sie Ihren Vault (siehe die CLI-Anleitung) oder nutzen Sie einen Watcher.
* Beta. Parameter, einschließlich der akzeptierten Assets, können sich per Governance ändern.

---

## FAQ {#faq}

**Brauche ich einen Vault, um sicher zu sein?**
Nein. Jedes QoreChain-Konto nutzt bereits einen hybriden Post-Quanten-Schlüssel. Ein Vault ist für Coins, die Sie länger aufbewahren wollen, mit einer Verzögerung und einem zweiten Schlüssel.

**Kann ich eine Auszahlung beschleunigen?**
Nur durch Ändern der Richtlinie (die die Verzögerung abwartet, wenn sie lockert) oder über das Adressbuch, dessen Verzögerung nur 1 Stunde betragen kann. Sie können die Verzögerung nicht überspringen.

**Warum wurde mein ausstehender Eintrag nicht ausgeführt, obwohl die Zeit verstrichen ist?**
Sowohl die Zeit als auch eine Mindest-Blockhöhe müssen erreicht sein. Prüfen Sie `executable_at` und `executable_height` am ausstehenden Eintrag und warten Sie die echte Verzögerung ab.

**Warum lehnt der Vault meine Richtliniendatei ab?**
Eine häufige Ursache ist ein fehlendes `allowlist_delay_seconds`. Es muss zwischen 3,600 und `delay_seconds` gesetzt sein, auch bei leerem Adressbuch. Eine andere ist eine Verzögerung des Owner-Wechsels unter der Auszahlungsverzögerung plus einem Tag.

**Wer kann eine gereifte Auszahlung ausführen?**
Jeder. Die Coins gehen dennoch nur an das in der Anfrage festgelegte Ziel.

**Kann die Governance meine Coins nehmen?**
Nein. Die Governance hat keine Nachricht, die Vault-Coins bewegt, entsperrt oder umleitet. Sie kann neue Anfragen pausieren und ausstehende Verzögerungen um höchstens 7 Tage pro Vorfall verlängern. Eine Pause blockiert nie die Wiederherstellung.

**Schützt mich ein Vault, wenn die Chain angegriffen wird?**
Er schützt vor den Fällen in der [Bedrohungstabelle](#threats). Er macht aus einem Risiko keine Gewissheit. Lesen Sie [Grenzen](#limits).

**Wo kann ich ihn ausprobieren?**
Im Testnet, mit Test-QOR. Siehe die [Quantum-Vault-CLI-Anleitung](/developer-guide/quantum-vault-cli). Verzögerungen laufen in echter Zeit (mindestens eine Stunde), planen Sie eine Sitzung entsprechend.

**Ist er im Mainnet live?**
Er ist in v3.3.0 eingebaut und öffnet im Mainnet Schritt für Schritt per Governance. Die Erstellung ist mit dem Upgrade geschlossen. Prüfen Sie `creation_enabled` auf der Mainnet-Params-Route.
