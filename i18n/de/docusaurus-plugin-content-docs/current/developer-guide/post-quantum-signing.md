---
slug: /developer-guide/post-quantum-signing
title: Post-Quanten-Signierung
sidebar_label: Post-Quanten-Signierung
sidebar_position: 8
---

# Post-Quanten-Signierung

`qorechain-pqc` ist die quelloffene, **ausschließlich standardbasierte** Post-Quanten-Kryptographie-Bibliothek hinter QoreChain. Sie stellt Wallets, Integratoren und Tooling exakt die Primitiven bereit, die die Chain verwendet — in sechs Sprachen, mit einer konsistenten API, **nachweislich byte-kompatibel** dank einer gemeinsamen sprachübergreifenden Testvektor-Suite.

Die Bibliothek kapselt auditierte Implementierungen der **finalen NIST-Standards**. Sie erfindet **kein** eigenes Verfahren: Eine nicht-standardkonforme Variante ist genau das, was Interoperabilität zerstört (eine an einer Stelle erzeugte Signatur würde an anderer Stelle nicht verifizieren). Jedes Binding wird gegen dieselben Vektoren validiert, sodass eine in einer Sprache erzeugte ML-DSA-Signatur in jeder anderen verifiziert, ML-KEM-Shared-Secrets über alle sechs Sprachen übereinstimmen und SHAKE-256-Digests identisch sind.

* **Repository:** [`github.com/qorechain/qorechain-pqc`](https://github.com/qorechain/qorechain-pqc)
* **Lizenz:** Apache-2.0

## Primitiven

| Primitive | Standard | Rolle | Stufen (Standard in **fett**) |
| --- | --- | --- | --- |
| **ML-DSA** | FIPS-204 | digitale Signaturen | 44 · 65 · **87** |
| **ML-KEM** | FIPS-203 | Schlüsselkapselung | 512 · 768 · **1024** |
| **SHAKE-256** | FIPS-202 | Hash mit erweiterbarer Ausgabe | — |

Dies sind dieselben Primitiven, die QoreChain auf Protokollebene einsetzt: **ML-DSA-87 (Dilithium-5)**-Signaturen, **ML-KEM-1024**-Schlüsselkapselung und **SHAKE-256** als Standard-Anwendungshash. Siehe [Post-Quanten-Sicherheit](/architecture/post-quantum-security) dazu, wie die Chain sie verwendet.

### Größen (Bytes)

Wählen Sie die Sicherheitsstufe nach Ihrem Größen-/Sicherheitsbudget.

| Verfahren | Sicherheit | Öffentlicher Schlüssel | Signatur / Chiffretext |
| --- | --- | --- | --- |
| ML-DSA-44 | L2 | 1312 | 2420 |
| ML-DSA-65 | L3 | 1952 | 3309 |
| **ML-DSA-87** | L5 | 2592 | 4627 |
| ML-KEM-512 | L1 | 800 | 768 |
| ML-KEM-768 | L3 | 1184 | 1088 |
| **ML-KEM-1024** | L5 | 1568 | 1568 |

> Man kann einen NIST-Standard nicht verkleinern und dabei standardkonform bleiben. ML-DSA-87 hat feste Schlüssel-/Signaturgrößen und feste Bytes — eine „Optimierung" erzeugt eine nicht-standardkonforme Variante, die keine andere Implementierung verifizieren kann. Um den On-Chain-Fußabdruck zu verringern, nutzen Sie die unten aufgeführten Hebel, statt das Verfahren zu verändern.

## Sprachen und Pakete

Jede Sprache stellt dieselbe API bereit, jeweils gestützt auf eine andere auditierte Implementierung. Genau das garantiert Byte-Kompatibilität — unabhängige Backends stimmen im Standard überein.

| Sprache | Paket | Installation | Gestützt auf |
| --- | --- | --- | --- |
| JavaScript / TypeScript | `@qorechain/pqc` (npm) | `npm i @qorechain/pqc` | [@noble/post-quantum](https://github.com/paulmillr/noble-post-quantum) |
| Rust | `qorechain-pqc` (crates.io) | `cargo add qorechain-pqc` | `fips204` · `fips203` · `sha3` |
| Python | `qorechain-pqc` (PyPI) | `pip install qorechain-pqc` (Import `qorpqc`) | [liboqs-python](https://github.com/open-quantum-safe/liboqs-python) |
| Go | `github.com/qorechain/qorechain-pqc/go` | `go get github.com/qorechain/qorechain-pqc/go` | [Cloudflare CIRCL](https://github.com/cloudflare/circl) |
| C | `c/` (statische Bibliothek + Header) | Build aus dem [Repo](https://github.com/qorechain/qorechain-pqc) | [liboqs](https://github.com/open-quantum-safe/liboqs) + OpenSSL |
| Java | `io.github.qorechain:qorechain-pqc` (Maven Central) | `io.github.qorechain:qorechain-pqc:0.2.5` | [Bouncy Castle](https://www.bouncycastle.org/) |

:::info Verfügbarkeit
Die Bindings für JavaScript, Rust, Python, Go und Java sind alle **veröffentlicht**: Version **0.2.6** auf npm, crates.io, PyPI und im Go-Modul-Proxy (`v0.2.6`) sowie **0.2.5** auf Maven Central (geprüft am 23. Dezember 2026). Installieren Sie sie mit den obigen Befehlen. Die Python-Distribution wird als `qorechain-pqc` installiert, **importiert aber als `qorpqc`**. Das **Java**-Paket ist `io.github.qorechain:qorechain-pqc:0.2.5` (Bouncy-Castle-Backend). Version **0.2.0** brachte das versionsbewusste `hybridSignBytes` (unten), **0.2.1** korrigierte, welcher Upgrade-Name den Wechsel zu v2 für das Mainnet markiert, und **0.2.2** korrigierte Dokumentation und Kommentare zu hedged gegenüber deterministischer Signierung (die Chain akzeptiert beides; im JavaScript-Binding hat sich im Code nur die Versionskonstante geändert); **0.2.3** aktualisiert die kryptografischen Abhängigkeiten (Bouncy Castle in Java, `@noble/post-quantum` in JavaScript) bei identischer Ausgabe. **0.2.4** bis **0.2.6** ergänzen strengere Prüfungen öffentlicher Schlüssel: Schlüssel mit ungültiger Struktur werden abgelehnt. Verwenden Sie 0.2.1 oder neuer. Das **C**-Binding ist eine statische Bibliothek + Header, die Sie aus [`github.com/qorechain/qorechain-pqc`](https://github.com/qorechain/qorechain-pqc) selbst bauen.
:::

## Deterministische Signierung (Standard) {#deterministic-signing}

Seit Version **0.1.1** (und in jedem späteren Release) erzeugt `sign()` in **allen sechs Bindings** die **deterministische** ML-DSA-Variante (FIPS-204 §3.4, bei der die Signier-Zufälligkeit aus 32 Null-Bytes besteht). Die Chain akzeptiert jede gültige FIPS-204-ML-DSA-87-Signatur, ob hedged oder deterministisch: Die Verifikation ist für beide identisch, und ohne den geheimen Schlüssel kann ein Verifizierer sie nicht unterscheiden. Die Bindings signieren standardmäßig deterministisch, damit dieselbe Transaktion immer dieselbe Signatur und denselben Tx-Hash ergibt und jedes Binding die gemeinsamen Testvektoren trifft.

Kernfakten:

* Die deterministische Ausgabe ist für denselben Schlüssel und dieselbe Nachricht **byte-identisch über alle sechs Bindings**, festgeschrieben durch gemeinsame sprachübergreifende Testvektoren.
* Hedged Signierung bleibt als **explizites Opt-in** pro Binding verfügbar (z. B. `{hedged: true}` in JavaScript, `sign_hedged` in Rust, `mldsaSignHedged` in Java, `sign(..., hedged=True)` in Python). Hedged Signaturen werden **von der Chain akzeptiert** wie jede gültige FIPS-204-Signatur; der einzige Unterschied ist, dass sich die Signatur und damit der Tx-Hash bei jedem Signieren ändert.
* Version 0.1.0 des JavaScript-Bindings signierte standardmäßig hedged. Auch diese Signaturen sind on-chain gültig; aktualisieren Sie auf 0.1.1, wenn Sie reproduzierbare Signaturen wollen, die den gemeinsamen Vektoren entsprechen.

## Schlüssel registrieren {#pqc-key-registration}

Eine Schritt-für-Schritt-Anleitung für jeden Ausgangspunkt (neues Konto, vorhandener Schlüssel, Vesting-Konto, ein Schlüssel, der nicht mehr passt) finden Sie unter [Post-Quanten-Schlüssel registrieren und nachweisen](/developer-guide/key-registration).

Jedes Konto registriert seinen öffentlichen ML-DSA-87-Schlüssel **einmalig und explizit**. Es gibt keine automatische Registrierung: Ein öffentlicher Schlüssel, der in einer späteren hybriden Transaktion eingebettet ist (zum Beispiel über die SDK-Option `includePqcPublicKey`), wird in der Erweiterung mitgeführt, registriert ihn aber **nicht**. Eine **erste** Registrierung ist die eine Cosmos-Lane-Transaktion, die klassisch signiert werden darf, damit ein brandneues Konto seinen ersten Schlüssel bootstrappen kann; ein Konto, das bereits einen Schlüssel hat, muss jede spätere Schlüsselnachricht hybrid signieren. Führen Sie sie mit dem Release-`qorechaind` aus (ein aus dem öffentlichen Quellcode gebautes Binary kann nicht signieren; siehe [Aus dem Quellcode bauen](/developer-guide/building-from-source)), mit QoreX oder mit `ensurePqcRegistered` des SDK:

```bash
# 1. Create a key. It is stored unencrypted under ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register the public key on your account (classical-signed, because the account has no key yet).
#    --pqc-key mypqc also attaches the proof of possession (required on both networks from v3.3.0, see below).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-vladi --gas 600000 --fees 60000uqor -y

# 3. Verify.
qorechaind query pqc account <address>
```

Setzen Sie `--gas` explizit: Der 2.592 Byte große öffentliche Schlüssel kann die standardmäßigen 200.000 Gas überschreiten (Mainnet-Registrierungen haben etwa 220.000 bis 310.000 verbraucht; eine Registrierung mit Besitznachweis trägt eine weitere 4.627 Byte große Signatur, etwa 46.000 Gas mehr), und die Gebühr muss mindestens Gas × 0,1 uqor betragen, sodass `--gas 600000` mindestens `--fees 60000uqor` erfordert. Der Legacy-Befehl `qorechaind tx pqc register-key` kann keinen Besitznachweis transportieren, daher lehnen ihn ab v3.3.0 beide Netzwerke ab; verwenden Sie auf beiden Netzwerken `register-key-v2` mit `--pqc-key` (das funktioniert ab v3.2.3). Bereits registrierte Konten müssen nichts tun. Danach bauen Sie jede Cosmos-Lane-Transaktion mit `--generate-only` und signieren sie mit `qorechaind tx pqc cosign`. Die Schlüsseldatei ist der Post-Quanten-Signierschlüssel des Kontos: Wer sie lesen kann, kann zusammen mit dem klassischen Schlüssel für das Konto kosignieren; sichern Sie sie daher wie die Mnemonic (sie lässt sich aus der Mnemonic neu ableiten, siehe unten).

Ein registrierter Schlüssel ist außerdem die erste von zwei Voraussetzungen für das Senden von EVM-Transaktionen; die zweite ist ein offenes [EVM-Autorisierungsfenster](/developer-guide/evm-development#evm-window).

### Was die Chain bei der Registrierung prüft (Mainnet v3.2.3 und später) {#key-integrity}

Seit dem Upgrade v3.2.3 (auf dem Mainnet angewendet auf Höhe 3,662,051 am 20. Oktober 2026) prüft die Chain den Schlüssel selbst und nicht nur, ob er die richtige Länge hat:

| Regel | Ablehnung (Codespace `pqc`) |
| --- | --- |
| `key_type` muss `hybrid` oder `pqc_only` sein; `classical_only` registriert keinen Post-Quanten-Schlüssel und würde das Konto daran hindern, jemals wieder zu signieren | Code 230 |
| Ein Schlüssel, der keinen Post-Quanten-Schutz bietet (ein degenerierter Schlüssel, für den niemand ein Geheimnis braucht), wird abgelehnt, und zwar bei Registrierung, Rotation und Migration gleichermaßen | Code 230 |
| Ein Schlüssel, den das Konto zuvor schon verwendet hat, kann nicht erneut registriert werden und es kann auch nicht auf ihn zurückrotiert werden (das Konto merkt sich stillgelegte Schlüssel) | Code 232 |
| Der klassische Schlüssel in der Registrierung muss der eigene komprimierte secp256k1-Schlüssel des Signierers sein (seit v3.2.2) | Code 45 |
| Ein Besitznachweis muss, falls vorhanden, verifizieren (ab v3.3.0 muss eine neue Registrierung einen tragen, in beiden Netzwerken) | Code 231 |
| Ein Konto, das bereits einen Schlüssel besitzt, muss jede weitere Schlüsselnachricht (Registrierung, Migration) hybrid signieren; nur die Reparatur eines Eintrags ohne brauchbaren Schlüssel darf klassisch sein | Code 234 |
| Das Veralten oder Deaktivieren eines Algorithmus darf die Chain nicht ohne aktiven Signaturalgorithmus zurücklassen | Code 233 |

Außerdem kann seit v3.2.3 keine der Schlüsselnachrichten (`MsgRegisterPQCKey`, `MsgRegisterPQCKeyV2`, `MsgRotatePQCKey`, `MsgMigratePQCKey`) im Namen eines Kontos über `authz` gesendet werden; eine Transaktion kann höchstens **eine** hybride Signaturerweiterung tragen; und ein Konto, das **keinen** registrierten Schlüssel hat, kann keine hybride Erweiterung mehr anhängen, die nichts hat, wogegen sie verifiziert werden könnte (nur eine Registrierung darf passieren, genau wie ganz ohne Erweiterung).

### Besitznachweis {#proof-of-possession}

Eine Registrierung kann nachweisen, dass der Registrierende das Geheimnis des neuen Schlüssels besitzt. Der Schlüssel signiert `qorechain-pqc-pop-v1|<chain-id>|<algorithm id>|<address>|<public key hex>` (die Algorithmus-ID ist `1` für ML-DSA-87; der öffentliche Schlüssel ist Hex in Kleinbuchstaben), und die Signatur kommt in das Feld `proof_of_possession` von `MsgRegisterPQCKeyV2`. Mit der CLI baut und hängt `register-key-v2 ... --pqc-key <name>` ihn an. Mit dem TypeScript-SDK 0.9.0 und neuer hängt `ensurePqcRegistered` den Nachweis von selbst an, sobald das Netzwerk v3.2.3 angewendet hat (und `signProofOfPossession` / `verifyProofOfPossession` erstellen und prüfen einen von Hand); `@qorechain/chain-bridge` 0.2.3 tut dasselbe, wenn `cosmosRest` übergeben wird. `@qorechain/wallet-adapter` (0.6.1) und SDK-Releases vor 0.9.0 hängen keinen an, daher trägt eine über sie vorgenommene Registrierung keinen, sofern Sie ihn nicht hinzufügen. Ab v3.3.0 ist der Nachweis **für jede neue Registrierung in beiden Netzwerken erforderlich** (das Testnet seit dem 8. Dezember 2026, das Mainnet ab Höhe 4,881,500): Ein fehlender Nachweis wird abgelehnt, bevor er in einen Block gelangt, es wird also keine Gebühr erhoben, und ein ungültiger Nachweis, der in einen Block gelangt, wird mit Code 231 abgelehnt und die Gebühr wird erhoben. Von v3.2.3 bis v3.3.0 verifizierte die Chain einen vorhandenen Nachweis, und er war optional. Früher registrierte Schlüssel funktionieren ohne Frist weiter und lassen sich später mit `tx pqc prove-key` (`MsgProvePQCKeyPossession`) nachweisen. Da die Nachricht die Chain, den Algorithmus, das Konto und den Schlüssel benennt, beweist ein für eines davon erstellter Nachweis nichts für ein anderes.

**Besitz-Flag und Bridge-Validatoren (v3.2.4).** Der Kontoeintrag meldet, ob der aktuelle Schlüssel des Kontos nachgewiesen wurde: `possession_proven`, in `GET /qorechain/pqc/v1/account/{address}`. Er ist `true`, wenn der Schlüssel mit einem verifizierten Besitznachweis registriert oder durch eine Rotation installiert wurde (der neue Schlüssel signiert die Rotation, was ihn nachweist); er bleibt `false` für ein Konto, das ohne Nachweis registriert wurde (nur vor v3.3.0 möglich), bis es mit `prove-key` nachgewiesen wird. Das Flag ändert nichts daran, wer senden oder empfangen darf. Die Registrierung eines **Bridge-Validators** erfordert zusätzlich einen Besitznachweis des Post-Quanten-Schlüssels des Validators (`proof_of_possession` in der Registrierung; der Schlüssel signiert `qorechain-pqc-pop-v1|<chain-id>|1|<validator address>|<public key hex>`, mit der CLI `--pqc-key`), und keine zwei Bridge-Validatoren dürfen denselben Schlüssel registrieren. Die Cross-Chain-Bridge selbst ist nicht in Produktion. Beide Änderungen sind live auf dem Testnet seit dem 19. Oktober 2026 und auf dem Mainnet seit dem 23. Oktober 2026 (v3.2.4, angewendet auf Höhe 3.742.566 durch Governance-Vorschlag 13).

## Ablehnungscodes (Codespace `pqc`) {#pqc-codes}

| Code | Bedeutung |
| --- | --- |
| 8 | Das Konto hat keinen registrierten Schlüssel und die Transaktion trägt keine PQC-Erweiterung (nur eine erste Registrierung und ein Unjail sind ausgenommen): Registrieren Sie zuerst den Schlüssel |
| 20 | Hybride Signatur erforderlich: Ein Konto mit registriertem Schlüssel hat keine PQC-Erweiterung gesendet, oder ein Konto ohne Schlüssel hat eine Erweiterung angehängt, die nichts verifizieren kann |
| 21 | Die ML-DSA-87-Hälfte wurde nicht verifiziert, siehe [unten](#code-21) |
| 26, 27, 28 | EVM-Lane: kein offenes Fenster oder kein Schlüssel / Fenster erschöpft / ungültige Fenstergrenzen, siehe [EVM-Entwicklung](/developer-guide/evm-development#evm-window) |
| 45 | Der klassische Schlüssel in einer Registrierung ist nicht der eigene komprimierte secp256k1-Schlüssel des Signierers |
| 60, 61 | EIP-7702-Delegation: keine Post-Quanten-Zustimmung für diese Delegation / ungültige Delegationsanfrage |
| 62, 63 | Ein delegiertes Konto hat kein Fenster, das die Aktion abdeckt / eine Ethereum-Transaktion wird nur auf der EVM-Lane ausgeführt |
| 230 | Schwacher Schlüssel oder `classical_only`-Registrierung |
| 231 | Besitznachweis verifiziert nicht (ab v3.3.0 auch eine Registrierung mit ungültigem Nachweis; ein fehlender Nachweis wird vor dem Block abgelehnt, keine Gebühr) |
| 232 | Schlüssel wurde von diesem Konto bereits früher verwendet |
| 233 | Es würde kein aktiver Signaturalgorithmus übrig bleiben |
| 234 | Schlüsselpflege von einem Konto mit Schlüssel erfordert die hybride Signatur |

## Fehlerbehebung für `pqc`-Code 21 (`hybrid_verify_failed`) {#code-21}

Code 21 bedeutet, dass die ML-DSA-87-Hälfte einer hybriden Signatur nicht gegen den registrierten Schlüssel des Kontos verifiziert wurde. Die Wahl zwischen hedged und deterministischer Signierung ist **nie** die Ursache. Prüfen Sie in dieser Reihenfolge:

1. **Sign-Bytes-Version.** Die PQC-Signatur deckt entweder die v1- oder die v2-Sign-Bytes ab, und ein Netzwerk verifiziert zu jeder Höhe genau eine Form: `qorechain-diana` wechselte mit seinem Upgrade `v3.1.98` zu v2, `qorechain-vladi` mit seinem Upgrade `v3.2.0`, und später gestartete Chains sind ab Genesis v2. Aktuelle SDKs wählen die Form pro Netzwerk; selbst gebaute Signer müssen den Node fragen, welches Upgrade angewendet ist (siehe [Konten & PQC-Signierung](/sdk/concepts/accounts-pqc)).
2. **Chain-ID in v2-Sign-Bytes.** v2 bindet die Chain-ID, daher verifiziert eine für `qorechain-diana` erstellte Signatur nicht auf `qorechain-vladi` und umgekehrt.
3. **Veraltete PQC-Bibliothek.** Builds aus der Zeit vor dem Standard (vor FIPS-204) erzeugen Signaturen, die ein standardkonformer Verifizierer ablehnt. Verwenden Sie `qorechain-pqc` 0.1.1 oder neuer.
4. **Falscher Schlüssel.** Der öffentliche Schlüssel muss der für das Konto registrierte sein (`GET /qorechain/pqc/v1/account/{address}`). Ein mit einer anderen Ableitung erzeugter Schlüssel (zum Beispiel die alte Bridge-Ableitung `shake256(mnemonic)` statt der adressgebundenen) signiert gültig, passt aber nicht. Siehe [Schlüsselrotation](#key-rotation), um auf den kanonischen Schlüssel zu wechseln.

## Deterministische Schlüsselableitung & Wiederherstellung {#key-derivation}

Die im Ökosystem standardisierte Ableitung bindet den ML-DSA-87-Schlüssel an das Konto, sodass er **allein aus der Mnemonic des Kontos wiederherstellbar** ist:

```
seed = SHAKE-256("qorechain:pqc:v1|" + cosmosAddress + "|" + mnemonic)
(publicKey, secretKey) = mldsa.keygen(seed)
```

`@qorechain/wallet-adapter`, `@qorechain/sdk` und `@qorechain/chain-bridge` (0.1.1 oder neuer) leiten denselben Schlüssel ab, sodass ein neues Konto von jedem davon denselben Schlüssel erhält. Er ist Generation 0 der Phrasenregel. SDK 0.17.0 fügt Rotationsgenerationen und eine zweite Regel für Wallets hinzu, die die Phrase nie sehen, sodass der registrierte Schlüssel eines bestehenden Kontos abweichen kann: siehe [die beiden Ableitungsregeln für ML-DSA-Schlüssel](/sdk/concepts/accounts-pqc#pqc-derivation-rules), und verwenden Sie `resolvePqcKey`, um ihn zu finden. Einen Schlüssel der Generation 0 auf der CLI wiederherstellen (Mnemonic über stdin):

```bash
# the mnemonic is read from stdin; keep it out of shell history by redirecting from a file you delete afterwards
qorechaind tx pqc recover-key mykey qor1youraddress... < mnemonic.txt
# legacy tooling derivation (shake256(mnemonic) only, unbound to the address):
qorechaind tx pqc recover-key mykey qor1youraddress... --derivation bridge < mnemonic.txt
```

Der wiederhergestellte private Schlüssel wird als unverschlüsselter Hex-Wert (Modus 0600) nach `<home>/pqc/mykey.dilithium` geschrieben, zur Verwendung mit `tx pqc cosign`.

## Schlüsselrotation (gleicher Algorithmus) {#key-rotation}

Seit Chain-Version **v3.1.85** rotiert **`MsgRotatePQCKey`** den ML-DSA-87-Schlüssel eines Kontos **innerhalb desselben Algorithmus** — zuvor war die Registrierung einmalig und `MigratePQCKey` wechselte nur zwischen Algorithmen. Nutzen Sie die Rotation, um einen legacy-abgeleiteten Schlüssel auf die kanonische adressgebundene Ableitung zu migrieren oder um einen kompromittierten Schlüssel stillzulegen. Mit SDK 0.17.0 können Sie außerdem zur [nächsten Generation](/sdk/concepts/accounts-pqc#pqc-next-rotation) eines aus Ihrer Phrase abgeleiteten Schlüssels rotieren, sodass der neue Schlüssel wiederherstellbar bleibt.

Die Rotation ist **doppelt signiert**: Sowohl der alte als auch der neue Schlüssel signieren die domänenseparierte Nachricht `"qorechain-pqc-rotate-v1|chainId|algorithm|account|oldPubHex|newPubHex"`. Replay ist strukturell unmöglich — nach der Rotation stimmt der alte Schlüssel nicht mehr mit dem registrierten Schlüssel überein, sodass dieselbe Nachricht nicht erneut angewendet werden kann. Die Rotation ist eine Operation, die **nur mit dem Root-Schlüssel** möglich ist (niemals an einen [Authenticator](/developer-guide/account-abstraction#authenticators) delegierbar), und die Transaktion selbst wird weiterhin hybrid mit dem *alten* Schlüssel signiert, was den aktuellen Besitz nachweist.

Eine fehlgeschlagene Rotation meldet die Fehlercodes, die sie mit der Algorithmusmigration teilt: `pqc`-Code **18** (`PQC key migration failed`), wenn der alte Schlüssel nicht der registrierte ist oder der neue Schlüssel dem aktuellen entspricht, und Code **17** (`dual signature verification failed`), wenn eine der beiden Signaturen nicht verifiziert. Eine erfolgreiche Rotation wird in der Schlüsselmigrationsstatistik des Moduls gezählt.

One-Shot-CLI (Mnemonic über stdin; stellt den alten Schlüssel wieder her, leitet den neuen ab oder generiert ihn, signiert doppelt, sendet):

```bash
# migrate a legacy-derived key to the canonical derivation (mnemonic on stdin):
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-vladi --gas 600000 --fees 60000uqor -o json -y < mnemonic.txt

# rotate to a brand-new random key (compromise recovery); --new-key-out is required and is written before anything is sent:
qorechaind tx pqc rotate-key --old-derivation adapter --new-random --new-key-out mykey-new \
  --from mykey --chain-id qorechain-vladi --gas 600000 --fees 60000uqor -o json -y < mnemonic.txt
```

Die Rotation trägt zwei 2.592 Byte große Schlüssel und drei Signaturen und benötigt daher deutlich mehr Gas als eine Überweisung; behalten Sie das explizite `--gas 600000` und eine Gebühr von mindestens 60.000 uqor bei. `--new-random` ohne `--new-key-out` wird abgelehnt (Node-Release v3.2.1 und später), damit eine Rotation Sie nie ohne den neuen Schlüssel zurücklassen kann.

Im Code stellen `@qorechain/wallet-adapter` (≥0.1.7) und `@qorechain/sdk` (≥0.7.0) denselben Ablauf bereit (synchron; er liefert die Nachricht samt beider Schlüsselpaare zurück):

```js
import { rotatePqcKeyMsgFromMnemonic } from "@qorechain/wallet-adapter";

// Builds the dual-signed MsgRotatePQCKey migrating shake256(mnemonic) -> canonical:
const { msg, oldKeypair, newKeypair } = rotatePqcKeyMsgFromMnemonic({
  account: "qor1youraddress...", mnemonic, chainId: "qorechain-vladi",
});
// Sign & broadcast `msg` with the account's normal hybrid signer, using `oldKeypair` for the envelope's PQC signature.
```

Die Rotations-Helfer von SDK 0.9.0 und später sowie von `@qorechain/wallet-adapter` 0.4.0 und später lehnen die Legacy-Ableitung als **neuen** Schlüssel ab (sie ist nicht an das Konto gebunden); ein Legacy-Schlüssel kann weiterhin der alte Schlüssel sein. Nach einer erfolgreichen Rotation signiert der neue Schlüssel (Code 0) und der alte Schlüssel wird abgelehnt (`pqc`-Code 21). Seit v3.2.3 lehnt eine Rotation (wie eine Migration) einen neuen Schlüssel ab, der keinen Post-Quanten-Schutz bietet (Code 230), sowie einen Schlüssel, den das Konto zuvor schon verwendet hat (Code 232), und sie kann nicht über `authz` gesendet werden.

## Chain v3.2.7: Multisig, textuelles Signieren, Verifikations-Gas {#v327}

:::note Testnet seit dem 6. November 2026, Mainnet seit dem 12. November 2026
Die folgenden Punkte laufen seit dem 6. November 2026 auf `qorechain-diana` (Node-Release v3.2.7, Höhe 9.594.600) und auf `qorechain-vladi` seit dem 12. November 2026 (Höhe 4.164.600, Governance-Vorschlag 16). Im Mainnet sind die Schalter `pqc-multisig`, `pqc-verify-gas-calibrated` und `evm-window-used-event` aktiviert (am 12. November 2026 aus `GET /qorechain/pqc/v1/protocol_features` gelesen, insgesamt 101 Features). Das textuelle Signieren ist in der v3.2.7-Binary enthalten und braucht keinen Schalter. Die Pakete `@qorechain/sdk` 0.12.0 und `@qorechain/rdk` 0.8.0 haben keine Builder für die Multisig- oder Textual-Signing-Punkte (geprüft am 7. November 2026); verwenden Sie dafür die CLI und REST des Nodes.
:::

**Hybrider k-aus-n-Multisig.** Ein klassisches Multisig-Konto kann nun eine Post-Quanten-Signermenge tragen, die ihm folgt. Die neue Nachricht `/qorechain.pqc.v1.MsgRegisterPQCMultisig` registriert die Menge: Die Post-Quanten-Mitglieder und -Schlüssel folgen den Mitgliedern und den aktuellen Schlüsseln des klassischen Multisigs. Die Registrierung einer beliebigen Adresse lesen Sie mit `GET /qorechain/pqc/v1/multisig/{address}`; eine Adresse ohne registrierte Menge antwortet mit `200` und `{"found":false,"multisig":null}` (am 7. November 2026 im Testnet gelesen; im Mainnet antwortete dieselbe Route am 12. November 2026 für eine Adresse ohne Menge mit `200` und diesem Body). Das Protokoll-Feature `pqc-multisig` ist auf beiden Netzwerken aktiviert (`GET /qorechain/pqc/v1/protocol_features`).

**Verifikations-Gas.** Die Verifikation einer Post-Quanten-Signatur in einer Transaktion kostet pauschal 2.000 Gas, kalibriert anhand von Messungen (die ML-DSA-87-Verifikation ist auf den Flotten-Servern etwa 1,8-mal langsamer als secp256k1). Das Feature `pqc-verify-gas-calibrated` ist auf beiden Netzwerken aktiviert.

**Hardware- und Web-Wallets (SIGN_MODE_TEXTUAL).** `qorechaind tx pqc cosign` kann in `SIGN_MODE_TEXTUAL` mit der Post-Quanten-Erweiterung signieren, dem Modus, den Hardware-Wallets brauchen. Für Web-Wallets stellt der Node das zu signierende Dokument bereit: Senden Sie einen `POST` an `/qorechain/pqc/v1/textual_sign_doc` mit der Transaktion als `tx_bytes` oder `tx_json`. Am 7. November 2026 antwortete das Testnet-Gateway auf einen leeren Body mit `400` (`tx_bytes or tx_json is required`) und auf ein `GET` mit `501`, verwenden Sie also `POST`; am 12. November 2026 antwortete das Mainnet-Gateway auf einen leeren `POST` mit `400` und derselben Meldung, die Route wird dort also bedient. Für diese Seite wurde keine Ende-zu-Ende-Signierung mit einer Hardware-Wallet ausgeführt; setzen Sie nicht voraus, dass ein bestimmtes Gerät sie unterstützt.

**Event für EVM-Fenster.** Eine EVM-Transaktion, die das Post-Quanten-Autorisierungsfenster verbraucht, emittiert nun das Event `pqc_evm_window_used` (Attribut `source`); das Feature `evm-window-used-event` ist auf beiden Netzwerken aktiviert.

---

## Konsistente API

Jede Sprache bietet dieselbe Oberfläche:

```text
keygen()                              -> (publicKey, secretKey)
sign(secretKey, message)              -> signature
verify(publicKey, message, signature) -> bool

kem.keygen()                          -> (publicKey, secretKey)
kem.encapsulate(publicKey)            -> (cipherText, sharedSecret)
kem.decapsulate(secretKey, cipherText)-> sharedSecret

shake256(data, outLen=32)             -> digest
```

### Schnellstart (JavaScript / TypeScript)

```js
import { mldsa, mlkem, shake256, pubkeyHash } from '@qorechain/pqc';

// ML-DSA-87 signatures
const { publicKey, secretKey } = mldsa.keygen();
const sig = mldsa.sign(secretKey, message);
mldsa.verify(publicKey, message, sig); // true

// ML-KEM-1024 key encapsulation
const { publicKey: ek, secretKey: dk } = mlkem.keygen();
const { cipherText, sharedSecret } = mlkem.encapsulate(ek);
mlkem.decapsulate(dk, cipherText); // === sharedSecret

// SHAKE-256 + blockchain helpers
shake256(data, 32);        // 32-byte digest
pubkeyHash(publicKey, 20); // pay-to-pubkey-hash
```

Stufenspezifische Exporte stehen bereit, wo der Standard nicht das Gewünschte ist: `mldsa44/65/87` und `mlkem512/768/1024` (`mldsa` / `mlkem` sind die L5-Standards).

Die Bindings für **Rust, Go, C, Python und Java** spiegeln dies exakt wider. Zum Beispiel:

```rust
// Rust
use qorechain_pqc::mldsa::default as mldsa;
let (pk, sk) = mldsa::keygen()?;
let sig = mldsa::sign(&sk, msg)?;
assert!(mldsa::verify(&pk, msg, &sig));
```

```go
// Go
pk, sk, _ := pqc.MLDSA.Keygen()
sig, _ := pqc.MLDSA.Sign(sk, msg)
pqc.MLDSA.Verify(pk, msg, sig) // true
```

## Blockchain-Helfer

Über die reinen Primitiven hinaus stellt die Bibliothek zwei Helfer bereit, die Integratoren für die Interaktion mit QoreChain-Konten und -Transaktionen benötigen.

### `pubkeyHash(pk, len=20)`

Ein **Pay-to-Pubkey-Hash**-Registrierungshelfer. Er erzeugt einen kurzen (20–32 Byte) SHAKE-256-Hash eines öffentlichen Schlüssels. Das Muster: Nur den `pubkeyHash` im Kontostatus speichern und den vollständigen öffentlichen Schlüssel in der Transaktion verlangen. Der Kontostatus bleibt winzig, unabhängig vom 1–2,5 KB großen Schlüssel.

### `hybridSignBytes(version, chainId, bodyWithoutPqcExt, authInfo)`

QoreChains Wallet-kompatibles **Hybrid-Extension-Sign-Bytes-Framing**. Dies erzeugt exakt die Bytes, die mit ML-DSA-87 (Dilithium-5) signiert werden müssen, um die PQC-Hälfte einer hybriden Transaktion zu bilden. Es gibt zwei Formen, und ein Netzwerk verifiziert zu jeder Höhe genau eine: **v1** = `BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A` und **v2** = `"qorechain-pqc-hybrid-v2" ‖ BE64(len chainId) ‖ chainId ‖ BE32(len B0) ‖ B0 ‖ BE32(len A) ‖ A` (`B0` ist der Transaktionskörper ohne die PQC-Erweiterung, `A` die Auth-Info). Beide öffentlichen Netzwerke sind auf **v2**. Die Bibliothek ist rein (pure), daher wählt der Aufrufer die Form: Fragen Sie den Node mit `GET /cosmos/upgrade/v1beta1/applied_plan/{name}` nach **beiden** `v3.2.0` (dem Upgrade-Namen des Mainnets) und `v3.1.98` (dem früheren Namen des Testnets) und verwenden Sie v2, wenn eine der Höhen größer als 0 ist; `signBytesVersionForApplied` und `signBytesVersionFor(chainId, height)` setzen diese Regel um (verwenden Sie `@qorechain/pqc` 0.2.1 oder neuer; die Form mit 2 Argumenten aus 0.1.x wirft einen Fehler).

Dies ist das Element, das Wallets und Integratoren verwenden, um die **erforderliche hybride Signatur** auf dem Cosmos-Transaktionspfad zu erzeugen. Ab der aktuellen Chain-Version sind hybride Signaturen **standardmäßig erforderlich** (`hybrid_signature_mode = required`, `allow_classical_fallback = false`): Jede Transaktion auf dem Cosmos-Pfad muss neben ihrer klassischen secp256k1-Signatur eine Dilithium-5-Signatur tragen. Siehe [Post-Quanten-Sicherheit](/architecture/post-quantum-security) für das Durchsetzungsmodell.

Die beiden Signaturen decken nicht dieselben Bytes ab, und die Reihenfolge ist wichtig. Berechnen Sie zuerst die ML-DSA-87-Signatur über die obigen hybriden Sign-Bytes, die `B0` verwenden, den Body **ohne** die PQC-Erweiterung. Hängen Sie sie als `PQCHybridSignature`-Erweiterung an den Body an. Berechnen Sie dann die klassische secp256k1-Signatur über das Standard-`SignDoc` dieses **endgültigen** Bodys, Erweiterung **eingeschlossen**. Eine klassische Signatur, die erstellt wurde, bevor die Erweiterung angehängt ist, verifiziert nicht.

Im Testnet wird seit v3.3.0 eine Transaktion mit hybrider Signatur außerdem abgelehnt, wenn ihre Body-Bytes nicht die kanonische Protobuf-Kodierung sind. Standard-Protobuf-Bibliotheken erzeugen diese Kodierung.

Es gibt drei Wege, diese hybride Signatur zu erzeugen:

* **Die CLI** — `qorechaind tx pqc cosign` hängt die Dilithium-5-Kosignatur an eine Transaktion an und sendet sie (nach `qorechaind tx pqc gen-key` und der Registrierung des Schlüssels). Sie ist nur Teil des Release-Binaries. Siehe [Transaktionsbefehle](/cli-reference/transaction-commands).
* **Das QoreChain SDK** — `buildHybridTx` / `signAndBroadcastHybrid` (übergeben Sie `rest`, damit die Form der Sign-Bytes aufgelöst wird) erledigen das Äquivalent in TypeScript, Python, Go, Rust und Java; in TypeScript signiert `client.connectTx(signer, { pqcKeypair })` (SDK 0.9.0 und später; 0.17.1 ist das aktuelle Release) jede Transaktion hybrid. Registrieren Sie zuerst Ihren Schlüssel (siehe oben). Siehe [SDK-Konten & PQC-Signierung](/sdk/concepts/accounts-pqc).
* **`qorechain-pqc` direkt** — verwenden Sie `hybridSignBytes`, um die Sign-Bytes zu rahmen, und `mldsa.sign`, um die Dilithium-5-Signatur zu erzeugen, wenn Sie Tooling außerhalb des SDK in einer der sechs unterstützten Sprachen bauen.

## Optimierung des On-Chain-Fußabdrucks

ML-DSA-Schlüssel und -Signaturen sind nach klassischen Maßstäben groß. Da die Bytes eines Standards fest sind, hält man den On-Chain-Fußabdruck klein, indem man diese drei Hebel nutzt — keiner davon verändert den Standard:

1. **Wählen Sie die Sicherheitsstufe bewusst.** ML-DSA-65 (L3)-Signaturen sind ~28 % kleiner als ML-DSA-87 (L5) und bleiben sehr stark; ML-KEM-768-Chiffretexte sind kleiner als bei 1024. Wählen Sie je nach Anwendungsfall.
2. **Pay-to-Pubkey-Hash.** Speichern Sie nur `pubkeyHash(pk)` (20–32 Bytes SHAKE-256) im Kontostatus und verlangen Sie den vollständigen öffentlichen Schlüssel in der Transaktion. Der Kontostatus bleibt winzig, unabhängig von der Schlüsselgröße.
3. **Signaturen verifizieren und verwerfen.** Eine Signatur muss in der Transaktion (Blockdaten) enthalten sein, sollte aber niemals in den persistenten Statusbaum geschrieben werden.

> **Warum kein Falcon?** FN-DSA (Falcon) würde kleinere Signaturen liefern, ist aber bewusst **ausgeschlossen**: FN-DSA ist FIPS-206-*Entwurf* (nicht final), und eine ausschließlich standardbasierte Bibliothek liefert nur finalisierte Standards aus. Das kann erneut geprüft werden, sobald FIPS-206 finalisiert ist.

## Verwandte Themen

* [Post-Quanten-Sicherheit](/architecture/post-quantum-security) — wie die Chain diese Primitiven verwendet und hybride Signaturen durchsetzt.
* [Transaktionsbefehle](/cli-reference/transaction-commands) — der CLI-Ablauf `tx pqc gen-key` / `tx pqc cosign`.
* [SDK-Konten & PQC-Signierung](/sdk/concepts/accounts-pqc) — Schlüssel und hybride Signierung mit dem QoreChain SDK.
* [Wallet-Einrichtung](/getting-started/wallet-setup) — PQC-gestützte Konten erstellen und verwalten.
* [RDK 0.10.0 und v3.3.0](/rollups/rdk-v330) — Schlüsselregistrierung mit einem Besitznachweis in den RDK-Kits.
