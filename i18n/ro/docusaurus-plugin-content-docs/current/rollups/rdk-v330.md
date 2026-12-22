---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 și v3.3.0"
sidebar_label: "RDK pentru v3.3.0"
sidebar_position: 12
---

# RDK 0.10.0 și v3.3.0

QoreChain v3.3.0 schimbă patru lucruri pentru cei care construiesc rollup-uri cu RDK: un cont nou își înregistrează cheia post-cuantică cu o dovadă de posesie înainte de orice altceva, taxele au o valoare implicită în fiecare kit, rollup-urile based pot plăti recompense de batch provers și proposers, iar un contract Solidity poate cere să fie apelat înapoi între VM-uri. RDK 0.10.0 este versiunea kitului care le susține pe toate patru. Această pagină spune ce s-a schimbat, cum se folosește și unde este fiecare parte live.

:::note Unde este live v3.3.0

* **Mainnet `qorechain-vladi`**: v3.3.0 este aplicat la înălțimea 4,881,500 (upgrade prin guvernanță). Dovada de posesie, semnarea hibridă și funcția de callback cross-VM fac parte din acel upgrade.
* **Testnet `qorechain-diana`**: v3.3.0 rulează de săptămâni, iar verificările de pe această pagină au fost citite de acolo la 21 decembrie 2026.
* **Apeluri cross-VM pe mainnet**: incluse în v3.3.0, se deschid pe mainnet pas cu pas prin guvernanță. Vezi [Apeluri cross-VM cu callback](#callback).

:::

## Ce s-a schimbat, pe scurt {#at-a-glance}

| Zonă | Comportament începând cu v3.3.0 |
| --- | --- |
| Înregistrarea cheii | Un cont nou poate trimite doar `MsgRegisterPQCKeyV2`, care poartă o dovadă de posesie. Kiturile o trimit într-o tranzacție separată, înaintea primei tranzacții reale. |
| Refuzuri | Coduri noi sau mai clare: pqc 8, pqc 20, pqc 231 și sdk 13. |
| Taxe | Prețul minim al gazului este 0.1 uqor per gaz. Un apel care nu specifică nicio taxă este simulat, iar taxa o stabilește kitul. |
| Recompense de batch | Un rollup based poate plăti o parte din taxa de date contului care s-a angajat pentru un batch înainte ca acesta să fie trimis. |
| Callback cross-VM | `executeCrossVMCallWithCallback(uint8,string,bytes)`, selector `0xe152b7a0`. |
| Verificarea cheilor | Kitul refuză local o cheie post-cuantică formată numai din zerouri, iar și lanțul refuză o astfel de cheie (cheile slabe sunt refuzate). |

## Instalează RDK 0.10.0 {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| Limbaj | Pachet | Starea versiunii 0.10.0 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | Live |
| Python | `qorechain-rdk` | Live |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | Live (`v0.10.0`) |
| Rust | `qorechain-rdk` | Live |
| Java | `io.github.qorechain:qorechain-rdk` | 0.9.1 este acum pe Maven Central; 0.10.0 vine la începutul lui ianuarie |

Verificat pe registre la 22 decembrie 2026. Linia Java de mai sus instalează 0.10.0 doar după ce ajunge pe Maven Central (începutul lui ianuarie); până atunci folosește 0.9.1. Kiturile pentru v3.3.0 au nevoie de SDK în intervalul 0.10.x (TypeScript `^0.10.0`) și de `qorechain-pqc` 0.2.x. Proiectele create de `create-qorechain-rollup` 0.10.0 depind de `@qorechain/rdk` `^0.10.0`. Notele de lansare sunt la [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

## Înregistrează mai întâi cheia, cu o dovadă de posesie {#registration}

Începând cu v3.3.0, un cont fără cheie post-cuantică poate trimite un singur lucru: `MsgRegisterPQCKeyV2`, care poartă o dovadă de posesie (semnătura cheii însăși peste chain id și cont). Orice alt mesaj de la acel cont este refuzat până când cheia este înregistrată. Kiturile fac asta pentru tine: când contul nu are cheie pe lanț, ele construiesc înregistrarea cu dovada ei și o trimit într-o tranzacție separată, apoi trimit prima ta tranzacție reală. O cheie deja înregistrată este folosită ca atare.

Ghidul de înregistrare a cheii are fluxul complet, formatul dovezii și explicații pentru fiecare eroare: [Înregistrarea cheii](/developer-guide/key-registration). Regulile de semnare sunt în [Semnarea post-cuantică](/developer-guide/post-quantum-signing).

Refuzurile pe care le poți întâlni, cu sensul exact:

| Cod | Semnificație | Ce faci |
| --- | --- | --- |
| pqc 231 | Dovada de posesie lipsește sau nu se verifică. O dovadă lipsă este refuzată în CheckTx, fără taxă; o dovadă invalidă care ajunge într-un bloc costă taxa. | Semnează dovada cu cheia care se înregistrează, peste chain id și cont. |
| pqc 8 | Contul nu are încă o cheie post-cuantică, deci poate trimite doar înregistrarea cheii (lanțul spune "classical fallback not allowed"). Refuzat înainte de includere, fără taxă. | Înregistrează mai întâi cheia. |
| pqc 20 | Contul are o cheie, deci fiecare tranzacție cere semnătura hibridă (lanțul spune "hybrid PQC signature required"). Refuzat înainte de includere, fără taxă. | Semnează cu ambele chei, cea post-cuantică și cea clasică. |
| sdk 13 | Taxa este sub prețul minim al gazului de 0.1 uqor per gaz. Refuzat înainte de includere, nimic taxat. | Mărește taxa sau lasă kitul să o stabilească. |
| pqc 7 | Cheia este deja înregistrată. Acceptat când cheia de pe lanț este chiar a contului; altfel folosește `MsgRotatePQCKey`. | Nimic, sau rotește intenționat. |

Fiecare kit decodează un refuz de la simulare într-un cod, un tip, un mesaj și un indiciu. Nu se trimite nimic când simularea este refuzată.

## Taxe implicite {#fees}

Lanțul impune un preț minim al gazului de 0.1 uqor per gaz. Este o setare de nod pe ambele rețele. Pe testnet, `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` a returnat `minimum_gas_price` `0.100000000000000000uqor` la 21 decembrie 2026. Citește-l de la nodul pe care îl folosești, în loc să îl scrii fix în cod.

Când un apel nu specifică nicio taxă, toate cele cinci kituri fac același lucru:

1. Simulează tranzacția.
2. Plătesc gazul estimat înmulțit cu 1.4, la prețul minim al gazului.
3. Dacă nodul nu oferă nicio estimare, revin la 200000 gaz. Adesea este prea puțin (un depozit hibrid cere mai mult), așa că tranzacția rămâne fără gaz, iar taxa se plătește oricum. Specifică tu o taxă când simularea nu este disponibilă.

În TypeScript aceasta este `fee: "auto"` și este valoarea implicită. Python, Go, Rust și Java au primit același comportament în 0.10.0. Poți în continuare să transmiți o taxă proprie.

Modulul rollup are propriii parametri, care sunt publici. Citește-i live: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. Includ taxa per octet pentru datele postate, garanția minimă a submitter-ului și setările recompenselor de batch de mai jos.

## Recompense de batch pentru rollup-uri based {#batch-rewards}

Un rollup based este unul în care lanțul ordonează tranzacțiile (vezi [RDK pe v3.2.8](/rollups/rdk-v328)). Începând cu v3.3.0, un astfel de rollup reține o parte din taxa de date a fiecărei postări pentru batch-urile care o consumă. Partea prover-ului merge la un prover pe un rollup zk. Partea proposer-ului merge la proposer pe orice alt rollup.

Pe testnet, `GET /qorechain/rdk/v1/params` a returnat următoarele la 21 decembrie 2026:

| Parametru | Valoare citită | Semnificație |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | Partea prover-ului, în puncte de bază (10%). |
| `proposer_reward_bps` | 1000 | Partea proposer-ului, în puncte de bază (10%). |
| `batch_rewards_off` | false | Recompensele sunt activate. |
| `batch_reward_commit_ttl_blocks` | 1200 | Blocuri până când un angajament expiră. |

Nu scrie aceste valori fix în cod. Citește-le de la nodul pe care îl folosești. Dacă `batch_rewards_off` este true, lanțul refuză mesajele de recompensă cu rdk 56.

### Cum funcționează {#batch-rewards-flow}

1. **Angajează-te (commit).** Contul care vrea să fie plătit trimite `MsgCommitBatchReward`, cu un angajament peste chain id, conținutul complet al batch-ului și adresa proprie.
2. **Trimite (submit).** Într-un bloc ulterior, batch-ul este trimis cu `reward_to` setat la acel cont. Lanțul verifică angajamentul față de batch-ul așa cum a fost trimis.
3. **Primești plata.** Când batch-ul este final, recompensa merge la `reward_to`.
4. **Revendică, dacă e nevoie.** Un batch trimis fără `reward_to` este revendicat o singură dată, după ce este final, cu `MsgClaimBatchReward`, de către contul care s-a angajat.

Două reguli se aplică în același timp angajamentului:

* trebuie să numească un index de batch de la următorul până la 15 înainte (next până la next+15);
* expiră după `batch_reward_commit_ttl_blocks` blocuri, citite din parametri. Angajamentele expirate sunt șterse câteva pe bloc.

Deoarece angajamentul acoperă conținutul batch-ului, nimeni nu poate copia un batch aflat în mempool și nu îi poate lua recompensa. Un batch la care nimeni nu s-a angajat se decontează ca de obicei și nu plătește pe nimeni.

| Cod | Semnificație | Ce faci |
| --- | --- | --- |
| rdk 56 | Recompensele de batch nu sunt activate la această înălțime. | Așteaptă ca rețeaua să le activeze. |
| rdk 57 | Angajament de recompensă de batch invalid. | Angajează-te într-un bloc anterior, la un index cu cel mult 15 înainte, la batch-ul exact așa cum va fi trimis. |
| rdk 58 | Recompensa nu poate fi revendicată, deoarece beneficiarul a fost legat la trimitere, iar batch-ul este final. | Revendică doar contul care s-a angajat, o singură dată, și doar când trimiterea nu a numit un beneficiar. |

## Exemple minime {#examples}

Acestea arată forma unui apel cu kiturile 0.10.0. Același flux a fost rulat pe testnet pe 20 decembrie 2026 cu build-ul 0.10.0 în toate cele cinci limbaje (vezi [Rulat pe testnet](#evidence)).

TypeScript, mai întâi înregistrarea cheii cu dovada ei, apoi un batch cu `rewardTo`:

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

Păstrează mnemonicul și cheia post-cuantică în variabile de mediu sau într-un key store, niciodată în fișierul sursă.

## Apeluri cross-VM cu callback {#callback}

Un contract care trebuie apelat înapoi după un apel cross-VM folosește `executeCrossVMCallWithCallback(uint8,string,bytes)` (selector `0xe152b7a0`) în loc de `executeCrossVMCall` simplu. Argumentele și răspunsul sunt aceleași. Un astfel de contract trebuie scris astfel încât să poată fi reintrat. Apelul simplu rămâne neschimbat. În TypeScript, îl codifici cu `encodeCrossVmCalldata({ ..., callback: true })`. Nu seta niciodată bitul 0x80 pe VM-ul țintă pentru a cere un callback: lanțul refuză o astfel de țintă.

Unde este live: pe testnet acum. Pe mainnet este inclus în v3.3.0, deschizându-se pe mainnet pas cu pas prin guvernanță. Ghidul complet pentru contracte, cu o tranzacție care a fost rulată, este [Apeluri cross-VM cu callback](/developer-guide/cross-vm-callback). Helperii RDK pentru apelurile simple sunt pe [Multi-VM](/rollups/multi-vm).

## Tot în 0.10.0 {#also}

* **Retrimitere sigură** după un rezultat necunoscut al broadcast-ului (`checkBeforeResend`): kitul caută tranzacția înainte să trimită din nou.
* **Arderea la crearea rollup-ului**: kitul citește evenimentul de ardere în ambele forme. De la înălțimea mainnet 4,881,500 evenimentul poartă `rollup_id`; blocurile mai vechi nu.
* **Chitanțe de decontare** pentru batch-urile care nu sunt încă finale. Vezi [Chitanțe de decontare](/rollups/settlement-receipts).

## Rulat pe testnet {#evidence}

Pe testnetul `qorechain-diana`, 20 decembrie 2026, înregistrarea cheii cu dovadă a fost rulată în toate cele cinci limbaje cu build-ul 0.10.0. Înregistrarea și primul depozit au returnat fiecare codul 0 (prefix și sufix de hash, înălțimea blocului):

| Limbaj | Înregistrare | Depozit |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

Un batch cu `reward_to` a fost comis (E10FF1E3…5826 @12,210,203) și trimis (B432759C…8408 @12,210,207), cu o revendicare de recompensă de 7577 uqor. Arderea la crearea rollup-ului (7D7AFC7B…8DEC @12,210,182) poartă `rollup_id`. Rularea Java a folosit build-ul 0.10.0; lansarea pe Maven Central urmează la începutul lui ianuarie.

## Limite {#limits}

* Java pe Maven Central rămâne la 0.9.1 până la începutul lui ianuarie. Verifică registrul înainte să te bazezi pe o versiune.
* Recompensele de batch depind de faptul că rollup-ul este based și de faptul că rețeaua le are activate (`batch_rewards_off` false).
* Apelurile cross-VM nu sunt încă deschise pe mainnet.
