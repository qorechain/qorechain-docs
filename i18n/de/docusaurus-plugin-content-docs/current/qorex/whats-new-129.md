---
slug: /qorex/whats-new-129
title: QoreX 1.2.9
sidebar_label: Neu in 1.2.9
---

# QoreX 1.2.9 {#whats-new-129}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

Diese Änderungen stecken in der QoreX-App 1.2.9 (iOS und Android), der Erweiterung 0.4.9 (Chrome und Firefox) und Safari 1.8.6. Sie gehören zu QoreChain v3.3.0.

## ML-KEM-Verschlüsselungsschlüssel {#kem}

Sie können einen öffentlichen ML-KEM-1024-Verschlüsselungsschlüssel für Ihr Konto veröffentlichen, ersetzen oder zurückziehen. Andere nutzen ihn, um Ihnen Daten zu senden, die nur Sie öffnen können. Er signiert nichts und kann keine Gelder bewegen. Der Schlüssel wird aus Ihrer Wiederherstellungsphrase erzeugt, daher gibt es keine separate Sicherung.

Schritte, Bildschirme, Fehler und die Ableitungsregel stehen unter [ML-KEM-Schlüsselregister: QoreX 1.2.9](/developer-guide/kem-keys#qorex). Das ML-KEM-Schlüsselregister ist seit v3.2.5 im Mainnet live; Multisig-Konten können ab v3.3.0 einen KEM-Schlüssel halten. Ledger- und Multisig-Konten haben in 1.2.9 keinen ML-KEM-Bildschirm.

## Einmalige Schlüsselbestätigung {#pop}

Das Netzwerk verlangt nun einen Besitznachweis, wenn ein Post-Quanten-Schlüssel registriert wird (siehe [Schlüsselregistrierung](/developer-guide/key-registration)). Neue Konten weisen ihn bei der Registrierung nach. Wurde Ihr Post-Quanten-Schlüssel registriert, bevor das Netzwerk dies verlangte, bestätigt QoreX ihn für Sie, einmalig, direkt vor Ihrer nächsten Transaktion, wenn das Netzwerk die Anforderung einschaltet.

* Der Prüfbildschirm zeigt dies als einmalige Schlüsselbestätigung mit ihrer Gebühr (0.0825 QOR, fest 550,000 Gas).
* Es ist eine separate kleine Transaktion, die zuerst gesendet wird. Danach geht Ihre eigene Transaktion raus.
* Danach wird nichts mehr hinzugefügt. Bereits bestätigte Konten und neue Konten sehen nichts.
* Wird die Bestätigung gesendet, aber nicht rechtzeitig bestätigt (zum Beispiel bei einer Netzwerkpause), sagt QoreX das und sendet nichts weiter. Der nächste Versuch prüft erneut.

## Lesbare Autorisierungen für verknüpfte Schlüssel {#linked}

Wenn eine Website einen verknüpften Wallet-Schlüssel (Phantom-artig oder MetaMask-artig, mit einem QoreChain-Konto verknüpft) bittet, einen Text „QoreChain authorization v1" oder dessen EIP-712-Form zu signieren, zeigt QoreX, worum es geht: eine Ausgabeautorisierung für dieses Konto in diesem Netzwerk, innerhalb der Limits des Schlüssels, mit den Details aus dem Text. Sie braucht einen zweiten Tipp.

* Hat die Website keine Details angegeben (nur Berechtigung), ergänzt QoreX, dass die Website nicht beschrieben hat, was sie tut.
* Gehört das Konto nicht zu den Konten dieser Wallet, sagt QoreX das.
* Eine Autorisierung für ein anderes Netzwerk oder ein Text, der wie eine beginnt, aber nicht exakt die Form hat, wird abgelehnt, bevor sich ein Fenster öffnet. Ein bloßer 32-Byte-Digest wird nie signiert.

Verknüpfte Wallet-Schlüssel (abstrakte Konten) sind im Mainnet vorerst aus. Dieses Fenster ist eingebaut und öffnet sich per Governance, gilt also noch nicht für das Mainnet. Siehe [Kontoabstraktion](/developer-guide/account-abstraction).
