---
slug: /qorex/my-money
title: "Mein Geld"
sidebar_label: Mein Geld
---

# Mein Geld

**Mein Geld** ist eine Zentrale in der QoreX-App (iPhone und Android, ab **1.2.6**), um zu planen, was Sie mit Ihren Mitteln tun: Sparziele, ein Kalender dessen, was freigegeben wird und was fällig ist, Zahlungserinnerungen, das Teilen einer Ausgabe, eine Monatsübersicht, beobachtete Wallets, Hinweise und Hilfe bei einer Zahlung, die nicht auftaucht. Sie öffnen es in den **Einstellungen** oder über die Karte **Mein Geld** unter Ihren Assets auf dem Startbildschirm. Die Browser- und Safari-Erweiterungen haben es nicht.

## Innovationen {#innovations}

- **Planung, die auf dem Telefon bleibt.** Ziele, Erinnerungen und Übersichten werden auf Ihrem Gerät gespeichert. Kein Server erfährt Ihre Ziele oder wann und an wen Sie zahlen wollen.
- **Ziele, die nie Münzen bewegen.** Ein Sparziel ist eine Markierung auf einem Guthaben, das Sie bereits halten. QoreX warnt Sie, bevor eine Zahlung zurückgelegtes Geld verwenden würde.
- **Erinnerungen, die nicht von selbst zahlen können.** Eine Erinnerung füllt nur das Sendeformular aus. Sie prüfen die Zahlung und bestätigen sie mit Ihrer Biometrie, wie bei jeder anderen Überweisung.
- **"Bezahlt" heißt, dass die Chain es sagt.** Eine Erinnerung oder ein geteilter Anteil gilt nur dann als bezahlt, wenn QoreX die passende Zahlung on-chain findet.
- **Erinnerungen, die das Telefon selbst plant.** Es ist kein Push-Server beteiligt, und ein Hinweis zeigt auf dem Sperrbildschirm nie einen Betrag oder eine Adresse.
- **Andere Wallets ohne ihre Schlüssel.** Sie können eine Adresse beobachten und ihr Guthaben sehen. QoreX hat keinen Schlüssel dafür und kann nicht von ihr senden.
- **Feste Prüfungen bei einer fehlenden Zahlung.** Der Hilfebildschirm stellt ein paar Fragen, liest das Netzwerk und gibt eine klare Antwort. Er ist kein KI-Assistent.

## Verwendung {#how-to-use}

### Sparziele {#goals}

Erstellen Sie ein Ziel mit einem Namen, einem Asset aus Ihrem Portfolio, einem Zielbetrag und, wenn Sie möchten, einem Datum. **Zurücklegen** und **Zurücknehmen** ändern nur die Markierung: Das Geld bleibt in Ihrem Konto und kann weiterhin gesendet werden. Der Fortschritt zählt nicht mehr als Ihr tatsächliches Guthaben, und QoreX sagt Ihnen, wenn das Guthaben kleiner ist als der zurückgelegte Betrag. Würde eine Zahlung zurückgelegtes Geld verwenden, nennt die Prüfansicht beim Senden die betroffenen Ziele. Sie blockiert die Zahlung nicht.

### Geldkalender {#calendar}

Die nächsten drei Monate, Tag für Tag: Unstaking, das abgeschlossen wird, Stake-Sperren, die enden, Vesting-Freigaben, Ihre Zahlungserinnerungen und Zieldaten. Unstaking ohne bekannten Abschlusszeitpunkt wird als **Datum noch nicht bekannt** aufgeführt. Konnte etwas nicht aus dem Netzwerk gelesen werden, sagt der Kalender, dass Einträge fehlen können.

### Zahlungserinnerungen {#reminders}

Legen Sie eine Zahlung an eine `qor1…`-Adresse oder ein @handle an: einmal, jede Woche oder jeden Monat, zu einem Zeitpunkt Ihrer Wahl. Ein monatlicher Tag, den ein kurzer Monat nicht hat, fällt auf dessen letzten Tag. Wenn eine Zahlung fällig ist:

- **Jetzt bezahlen** füllt das Sendeformular aus. Sie prüfen und bestätigen es selbst.
- **Ich habe bezahlt** markiert sie nur dann als bezahlt, wenn Ihr Verlauf eine passende Zahlung zeigt.
- Sie können auch eine überspringen, die Erinnerung pausieren oder löschen. Höchstens drei verpasste Zahlungen werden angeboten.

QoreX zahlt nie von selbst.

### Eine Ausgabe teilen {#split}

Geben Sie ein, was Sie bezahlt haben und wer es sich teilt, mit gleichen Anteilen oder eigenen Beträgen, mit oder ohne einen eigenen Anteil. Nach einer einzigen biometrischen Abfrage erstellt QoreX für jede Person einen signierten [Zahlungsanforderungs](/qorex/send-and-receive#payment-requests)-Link in QOR. Ein Link verlässt Ihr Telefon erst, wenn Sie ihn teilen. **Zahlungen prüfen** liest die Chain, um zu sehen, wer bezahlt hat.

### Monatsübersicht {#summary}

Für das verwendete Konto: was Sie erhalten und gesendet haben, die bezahlten Gebühren, die Staking-Belohnungen, was Sie gestakt haben, die Anzahl der Transaktionen und die fehlgeschlagenen (eine fehlgeschlagene Transaktion kostet trotzdem ihre Gebühr). Die Übersicht umfasst **nur QoreChain** und liest bis zu 300 Verlaufseinträge. Reicht der Verlauf nicht bis zum Anfang eines Monats, wird der Monat als unvollständig markiert.

### Beobachtete Wallets {#watched}

Fügen Sie eine Adresse hinzu, um ihr Guthaben ohne importierten Schlüssel zu sehen: eine `qor1…`-Adresse, eine `0x…`-Adresse in den EVM-Netzwerken, die QoreX enthält, eine Solana-Adresse oder eine Adresse von Cosmos Hub, Osmosis oder Celestia. Sie sehen die eigene Münze des Netzwerks und die Token, die QoreX enthält. Ein Guthaben, das nicht gelesen werden kann, wird als nicht verfügbar angezeigt, nie als null.

### Hinweise {#alerts}

Schalten Sie jede Art ein oder aus: freigegebenes Guthaben, Zahlungserinnerungen und Zieldaten (einen Tag vorher). Ihr Telefon plant sie selbst. Ein iPhone hält bis zu 60 davon gleichzeitig. Unter Android kann ein Hinweis verspätet eintreffen, und QoreX richtet sie nach einem Neustart des Telefons erneut ein, mithilfe der Berechtigung, beim Systemstart zu laufen. Hinweise zu eingehenden QOR sind die separaten [Push-Benachrichtigungen](/qorex/send-and-receive#home-extras).

### Hilfe bei einer Zahlung {#payment-help}

Wählen Sie **Ich habe Geld gesendet und der Empfänger sieht es nicht** oder **Ich warte auf Geld und sehe es nicht**. Geben Sie den Transaktions-Hash an oder wählen Sie eine letzte Zahlung, und die Adresse, die Ihnen genannt wurde, falls Sie sie haben. QoreX prüft das Netzwerk und sagt, was es gefunden hat, zum Beispiel, dass die Zahlung durchgegangen ist, an eine andere Adresse ging, fehlgeschlagen ist (mit dem Grund), noch nicht on-chain ist oder nicht gelesen werden konnte, mit einem Link zum Explorer.

## Was aus dem Netzwerk gelesen wird {#data}

Mein Geld fügt keinen eigenen Server hinzu. Der Kalender, die Übersicht, die Prüfungen beim Teilen und die Zahlungshilfe lesen von den QoreChain-Endpunkten, die die App bereits verwendet. Eine beobachtete Adresse wird an den öffentlichen Dienst ihres Netzwerks gesendet, um ihr Guthaben zu lesen, so wie Ihre eigenen Adressen. Ein @handle in einer Erinnerung wird im @handle-Register nachgeschlagen. Siehe [Was QoreX über das Netzwerk sendet](/qorex/overview#data-and-privacy).

## Zugang und wo es veröffentlicht ist {#how-to-access}

Mein Geld ist Teil der kostenlosen QoreX-App, Version 1.2.6 und neuer, aus dem App Store und von Google Play. Siehe [Welche Version wo live ist](/qorex/overview#versions).

## Grenzen {#limits}

- Nur in der App. Die Browser- und Safari-Erweiterungen haben Mein Geld nicht.
- Ein Sparziel sperrt oder bewegt keine Mittel.
- Erinnerungen bezahlen nichts. Wenn Sie eine Zahlung nicht öffnen und bestätigen, wird nichts gesendet.
- Die Monatsübersicht enthält keine anderen Netzwerke.
- Ziele, Erinnerungen und beobachtete Wallets werden auf dem Gerät gespeichert. Ihre Wiederherstellungsphrase stellt sie nicht wieder her.
- Das Entfernen der aktiven Wallet oder das Löschen des Kontos entfernt deren Erinnerungen vom Telefon.
