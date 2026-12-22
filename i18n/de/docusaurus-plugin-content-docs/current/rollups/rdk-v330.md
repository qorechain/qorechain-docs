---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 und v3.3.0"
sidebar_label: "RDK für v3.3.0"
sidebar_position: 12
---

# RDK 0.10.0 und v3.3.0

QoreChain v3.3.0 ändert für alle, die Rollups mit dem RDK bauen, vier Dinge: Ein neues Konto registriert seinen Post-Quanten-Schlüssel zuerst mit einem Besitznachweis (Proof of Possession), Gebühren haben in jedem Kit einen Standardwert, Based Rollups können Batch-Belohnungen an Prover und Proposer auszahlen, und ein Solidity-Vertrag kann darum bitten, VM-übergreifend zurückgerufen zu werden. RDK 0.10.0 ist das Kit-Release, das alle vier unterstützt. Diese Seite beschreibt, was sich geändert hat, wie man es nutzt und wo jeder Teil aktiv ist.

:::note Wo v3.3.0 aktiv ist

* **Mainnet `qorechain-vladi`**: v3.3.0 wird bei Höhe 4,881,500 angewendet (Governance-Upgrade). Besitznachweis, hybrides Signieren und die Callback-Funktion für VM-übergreifende Aufrufe sind Teil dieses Upgrades.
* **Testnet `qorechain-diana`**: v3.3.0 läuft seit Wochen, und die Prüfungen auf dieser Seite wurden am 21. Dezember 2026 dort gelesen.
* **VM-übergreifende Aufrufe im Mainnet**: in v3.3.0 eingebaut, im Mainnet schrittweise per Governance geöffnet. Siehe [VM-übergreifende Aufrufe mit Callback](#callback).

:::

## Was sich auf einen Blick geändert hat {#at-a-glance}

| Bereich | Verhalten ab v3.3.0 |
| --- | --- |
| Schlüsselregistrierung | Ein neues Konto darf nur `MsgRegisterPQCKeyV2` senden, die einen Besitznachweis enthält. Die Kits senden sie in einer eigenen Transaktion vor der ersten echten. |
| Ablehnungen | Neue oder klarere Codes: pqc 8, pqc 20, pqc 231 und sdk 13. |
| Gebühren | Der minimale Gaspreis beträgt 0.1 uqor pro Gas. Ein Aufruf ohne Gebührenangabe wird simuliert und vom Kit bepreist. |
| Batch-Belohnungen | Ein Based Rollup kann einen Anteil der Datengebühr an das Konto zahlen, das sich vor der Einreichung auf einen Batch festgelegt hat. |
| VM-übergreifender Callback | `executeCrossVMCallWithCallback(uint8,string,bytes)`, Selektor `0xe152b7a0`. |
| Schlüsselprüfungen | Das Kit lehnt einen Post-Quanten-Schlüssel aus lauter Nullen lokal ab, und die Chain lehnt ebenfalls einen Schlüssel aus lauter Nullen ab (schwache Schlüssel werden abgelehnt). |

## RDK 0.10.0 installieren {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| Sprache | Paket | Status von 0.10.0 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | Live |
| Python | `qorechain-rdk` | Live |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | Live (`v0.10.0`) |
| Rust | `qorechain-rdk` | Live |
| Java | `io.github.qorechain:qorechain-rdk` | 0.9.1 ist jetzt auf Maven Central; 0.10.0 kommt Anfang Januar |

In den Registries am 22. Dezember 2026 geprüft. Die Java-Zeile oben installiert 0.10.0 erst, wenn es auf Maven Central ist (Anfang Januar); bis dahin verwenden Sie 0.9.1. Die Kits für v3.3.0 benötigen das SDK im Bereich 0.10.x (TypeScript `^0.10.0`) und `qorechain-pqc` 0.2.x. Von `create-qorechain-rollup` 0.10.0 erzeugte Projekte hängen von `@qorechain/rdk` `^0.10.0` ab. Die Release-Hinweise stehen unter [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

## Zuerst den Schlüssel registrieren, mit Besitznachweis {#registration}

Ab v3.3.0 darf ein Konto ohne Post-Quanten-Schlüssel nur eine einzige Sache senden: `MsgRegisterPQCKeyV2`, die einen Besitznachweis enthält (die eigene Signatur des Schlüssels über die Chain-ID und das Konto). Jede andere Nachricht dieses Kontos wird abgelehnt, bis der Schlüssel registriert ist. Die Kits erledigen das für Sie: Hat das Konto keinen Schlüssel auf der Chain, bauen sie die Registrierung mit ihrem Nachweis und senden sie in einer eigenen Transaktion, dann senden sie Ihre erste echte Transaktion. Ein bereits registrierter Schlüssel wird unverändert verwendet.

Die Anleitung zur Schlüsselregistrierung enthält den vollständigen Ablauf, das Nachweisformat und die Schritt-für-Schritt-Hinweise zu jedem Fehler: [Schlüsselregistrierung](/developer-guide/key-registration). Die Signierregeln stehen unter [Post-Quanten-Signierung](/developer-guide/post-quantum-signing).

Ablehnungen, auf die Sie stoßen können, mit der genauen Bedeutung:

| Code | Bedeutung | Was zu tun ist |
| --- | --- | --- |
| pqc 231 | Der Besitznachweis fehlt oder lässt sich nicht verifizieren. Ein fehlender Nachweis wird in CheckTx abgelehnt, ohne dass eine Gebühr anfällt; ein ungültiger Nachweis, der in einen Block gelangt, kostet die Gebühr. | Signieren Sie den Nachweis mit dem zu registrierenden Schlüssel, über die Chain-ID und das Konto. |
| pqc 8 | Das Konto hat noch keinen Post-Quanten-Schlüssel und darf daher nur seine Schlüsselregistrierung senden (die Chain meldet "classical fallback not allowed"). Vor der Aufnahme abgelehnt, keine Gebühr. | Registrieren Sie zuerst den Schlüssel. |
| pqc 20 | Das Konto hat einen Schlüssel, daher braucht jede Transaktion die hybride Signatur (die Chain meldet "hybrid PQC signature required"). Vor der Aufnahme abgelehnt, keine Gebühr. | Signieren Sie sowohl mit dem Post-Quanten- als auch mit dem klassischen Schlüssel. |
| sdk 13 | Die Gebühr liegt unter dem minimalen Gaspreis von 0.1 uqor pro Gas. Vor der Aufnahme abgelehnt, nichts berechnet. | Erhöhen Sie die Gebühr oder lassen Sie das Kit sie bepreisen. |
| pqc 7 | Der Schlüssel ist bereits registriert. Wird akzeptiert, wenn der Schlüssel auf der Chain der eigene des Kontos ist; andernfalls verwenden Sie `MsgRotatePQCKey`. | Nichts, oder bewusst rotieren. |

Jedes Kit entschlüsselt eine Ablehnung bei der Simulation in einen Code, eine Art, eine Meldung und einen Hinweis. Wird die Simulation abgelehnt, wird nichts gesendet.

## Standardgebühren {#fees}

Die Chain erzwingt einen minimalen Gaspreis von 0.1 uqor pro Gas. Das ist eine Knoteneinstellung in beiden Netzwerken. Im Testnet lieferte `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` am 21. Dezember 2026 `minimum_gas_price` `0.100000000000000000uqor`. Lesen Sie den Wert vom verwendeten Knoten, statt ihn fest einzutragen.

Nennt ein Aufruf keine Gebühr, verfahren alle fünf Kits gleich:

1. Die Transaktion simulieren.
2. Das geschätzte Gas multipliziert mit 1.4 zahlen, zum minimalen Gaspreis.
3. Liefert der Knoten keine Schätzung, auf 200000 Gas zurückfallen. Das ist oft zu wenig (eine hybride Einzahlung braucht mehr), sodass der Transaktion das Gas ausgeht und die Gebühr trotzdem bezahlt wird. Nennen Sie selbst eine Gebühr, wenn keine Simulation verfügbar ist.

In TypeScript ist das `fee: "auto"`, und es ist der Standard. Python, Go, Rust und Java haben dasselbe Verhalten in 0.10.0 erhalten. Sie können weiterhin eine eigene Gebühr übergeben.

Das Rollup-Modul hat eigene Parameter, die öffentlich sind. Lesen Sie sie live: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. Dazu gehören die Gebühr für abgelegte Daten pro Byte, die minimale Einreicher-Kaution und die unten genannten Einstellungen für Batch-Belohnungen.

## Batch-Belohnungen für Based Rollups {#batch-rewards}

Ein Based Rollup ist eines, bei dem die Chain die Transaktionen ordnet (siehe [RDK unter v3.2.8](/rollups/rdk-v328)). Ab v3.3.0 hält ein solches Rollup für die Batches, die einen Post verbrauchen, einen Teil der Datengebühr jedes Posts zurück. Der Prover-Anteil geht bei einem zk-Rollup an einen Prover. Der Proposer-Anteil geht bei jedem anderen Rollup an den Proposer.

Im Testnet lieferte `GET /qorechain/rdk/v1/params` am 21. Dezember 2026 Folgendes:

| Parameter | Gelesener Wert | Bedeutung |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | Prover-Anteil in Basispunkten (10%). |
| `proposer_reward_bps` | 1000 | Proposer-Anteil in Basispunkten (10%). |
| `batch_rewards_off` | false | Belohnungen sind aktiviert. |
| `batch_reward_commit_ttl_blocks` | 1200 | Blöcke, bis eine Festlegung verfällt. |

Tragen Sie diese Werte nicht fest ein. Lesen Sie sie vom verwendeten Knoten. Ist `batch_rewards_off` true, lehnt die Chain Belohnungsnachrichten mit rdk 56 ab.

### Wie es funktioniert {#batch-rewards-flow}

1. **Festlegen (Commit).** Das Konto, das bezahlt werden will, sendet `MsgCommitBatchReward`, mit einer Verpflichtung über die Chain-ID, den vollständigen Inhalt des Batches und die eigene Adresse.
2. **Einreichen.** In einem späteren Block wird der Batch mit `reward_to` auf dieses Konto eingereicht. Die Chain prüft die Verpflichtung gegen den Batch, wie er eingereicht wurde.
3. **Bezahlt werden.** Ist der Batch final, geht die Belohnung an `reward_to`.
4. **Bei Bedarf einfordern.** Ein Batch, der ohne `reward_to` eingereicht wurde, wird nach der Finalität einmal mit `MsgClaimBatchReward` vom festgelegten Konto eingefordert.

Zwei Regeln gelten gleichzeitig für die Verpflichtung:

* Sie muss einen Batch-Index nennen, vom nächsten bis zu 15 voraus (next bis next+15);
* sie verfällt nach `batch_reward_commit_ttl_blocks` Blöcken, gelesen aus den Parametern. Abgelaufene Verpflichtungen werden zu einigen pro Block entfernt.

Da die Verpflichtung den Batch-Inhalt abdeckt, kann niemand einen im Mempool wartenden Batch kopieren und dessen Belohnung nehmen. Ein Batch, auf den sich niemand festgelegt hat, wird wie gewohnt abgewickelt und zahlt niemanden aus.

| Code | Bedeutung | Was zu tun ist |
| --- | --- | --- |
| rdk 56 | Batch-Belohnungen sind bei dieser Höhe nicht aktiviert. | Warten Sie, bis das Netzwerk sie aktiviert. |
| rdk 57 | Ungültige Batch-Belohnungs-Verpflichtung. | Legen Sie sich in einem früheren Block fest, auf einen Index höchstens 15 voraus, auf den Batch genau so, wie er eingereicht wird. |
| rdk 58 | Die Belohnung kann nicht eingefordert werden, weil der Empfänger bei der Einreichung gebunden wurde und der Batch final ist. | Nur das festgelegte Konto fordert ein, einmal, und nur wenn die Einreichung keinen Empfänger genannt hat. |

## Minimale Beispiele {#examples}

Diese zeigen die Form eines Aufrufs mit den 0.10.0-Kits. Derselbe Ablauf wurde am 20. Dezember 2026 im Testnet mit dem 0.10.0-Build in allen fünf Sprachen ausgeführt (siehe [Im Testnet ausgeführt](#evidence)).

TypeScript, zuerst die Schlüsselregistrierung mit Nachweis, dann ein Batch mit `rewardTo`:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

Bewahren Sie die Mnemonic und den Post-Quanten-Schlüssel in Umgebungsvariablen oder einem Schlüsselspeicher auf, nie in der Quelldatei.

## VM-übergreifende Aufrufe mit Callback {#callback}

Ein Vertrag, der nach einem VM-übergreifenden Aufruf zurückgerufen werden muss, verwendet `executeCrossVMCallWithCallback(uint8,string,bytes)` (Selektor `0xe152b7a0`) statt des einfachen `executeCrossVMCall`. Die Argumente und die Antwort sind dieselben. Ein solcher Vertrag muss so geschrieben sein, dass er erneut betreten werden kann (Reentrancy). Der einfache Aufruf bleibt unverändert. In TypeScript kodieren Sie ihn mit `encodeCrossVmCalldata({ ..., callback: true })`. Setzen Sie niemals Bit 0x80 auf der Ziel-VM, um einen Callback anzufordern: Die Chain lehnt dieses Ziel ab.

Wo es aktiv ist: im Testnet jetzt. Im Mainnet ist es in v3.3.0 eingebaut und wird dort schrittweise per Governance geöffnet. Die vollständige Vertragsanleitung mit einer tatsächlich ausgeführten Transaktion ist [VM-übergreifende Aufrufe mit Callback](/developer-guide/cross-vm-callback). Die RDK-Helfer für einfache Aufrufe stehen unter [Multi-VM](/rollups/multi-vm).

## Außerdem in 0.10.0 {#also}

* **Sicheres Erneut-Senden** nach unbekanntem Broadcast-Ergebnis (`checkBeforeResend`): Das Kit schlägt die Transaktion nach, bevor es erneut sendet.
* **Burn bei der Rollup-Erstellung**: Das Kit liest das Burn-Ereignis in beiden Formen. Ab Mainnet-Höhe 4,881,500 enthält das Ereignis `rollup_id`; ältere Blöcke nicht.
* **Settlement-Belege** für Batches, die noch nicht final sind. Siehe [Settlement-Belege](/rollups/settlement-receipts).

## Im Testnet ausgeführt {#evidence}

Im Testnet `qorechain-diana` wurde am 20. Dezember 2026 die Schlüsselregistrierung mit Nachweis in allen fünf Sprachen mit dem 0.10.0-Build ausgeführt. Registrierung und erste Einzahlung gaben jeweils Code 0 zurück (Hash-Anfang und -Ende, Blockhöhe):

| Sprache | Registrierung | Einzahlung |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

Ein Batch mit `reward_to` wurde committet (E10FF1E3…5826 @12,210,203) und eingereicht (B432759C…8408 @12,210,207), mit einem Belohnungsanspruch von 7577 uqor. Der Burn bei der Rollup-Erstellung (7D7AFC7B…8DEC @12,210,182) trägt `rollup_id`. Der Java-Lauf verwendete den 0.10.0-Build; das Release auf Maven Central folgt Anfang Januar.

## Grenzen {#limits}

* Java auf Maven Central bleibt bis Anfang Januar bei 0.9.1. Prüfen Sie die Registry, bevor Sie sich auf eine Version verlassen.
* Batch-Belohnungen setzen voraus, dass das Rollup ein Based Rollup ist und das Netzwerk sie aktiviert hat (`batch_rewards_off` false).
* VM-übergreifende Aufrufe sind im Mainnet noch nicht geöffnet.
