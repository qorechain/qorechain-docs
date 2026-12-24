---
title: "Upgrade-ul mainnet-ului la v3.3.0"
---

# Upgrade-ul mainnet-ului la v3.3.0

Mainnet-ul `qorechain-vladi` rulează v3.3.0 din 2026-12-22, aplicată la înălțimea 4,881,500 prin propunerea de guvernanță 22. Testnet-ul `qorechain-diana` o rulează din 8 decembrie 2026. Această pagină enumeră ce trebuie să schimbe utilizatorii, dezvoltatorii, bursele și operatorii de noduri.

## Ce este activ, pe fiecare rețea {#status}

| Funcționalitate | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Semnături hibride ML-DSA-87 ale conturilor (lane-ul Native) | obligatorii | obligatorii |
| Semnături ML-DSA-65 ale validatorilor alături de Ed25519 | active de la blocul 4,924,700, vezi [validatori](#validators) | active |
| Conexiuni post-cuantice între noduri | între nodurile v3.3.0 | între nodurile v3.3.0 |
| SVM | închis | deschis |
| Crearea de Quantum Vault | închisă | deschisă |
| Apeluri cross-VM | neaccesibile utilizatorilor | deschise, în limita [regulilor](/developer-guide/cross-vm-interoperability#who-can-call-what) |
| Gaz plătit în USDT | oprit | oprit |
| Transferuri de punte către exterior și QOR împachetat | oprite | oprite |

O funcționalitate marcată ca închisă sau oprită pe mainnet se află în software-ul nodului, dar nu poate fi folosită. Se deschide doar dacă guvernanța decide acest lucru.

## Pentru toți cei care trimit tranzacții {#users}

**Înregistrarea unei chei post-cuantice necesită o dovadă a deținerii.** O dovadă a deținerii lipsă este refuzată înainte de a intra într-un bloc, deci nu se percepe niciun comision. O dovadă invalidă care ajunge într-un bloc este refuzată cu `pqc` codul 231, iar comisionul se percepe. Vechea comandă `register-key`, care nu poate purta o dovadă, este refuzată. Conturile care au deja o cheie nu sunt afectate.

- QoreX: actualizați la cea mai recentă versiune înainte de a înregistra un cont nou.
- CLI: `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- SDK-ul TypeScript 0.9.0 și mai nou: `ensurePqcRegistered` atașează dovada. Cu `@qorechain/wallet-adapter` folosiți 0.6.2 sau mai nou, iar cu `@qorechain/chain-bridge` 0.2.3 sau mai nou.

Un cont fără cheie care trimite fără semnătura hibridă primește `pqc` codul 8. Un cont cu cheie care face același lucru primește codul 20. Vezi [codurile de refuz](/developer-guide/post-quantum-signing#pqc-codes). Fiecare caz, pas cu pas: [Înregistrarea și dovedirea cheii post-cuantice](/developer-guide/key-registration).

**Ordinea semnării.** Semnătura ML-DSA-87 acoperă corpul fără extensia post-cuantică. Semnătura clasică acoperă corpul final, extensia inclusă. O cheie nu este niciodată înregistrată automat din extensie.

**Rotirea unei chei revocă permisiuni.** Începând cu v3.3.0, rotirea cheii dumneavoastră post-cuantice revocă și fiecare autorizare authz și fiecare alocație de comision pe care le-a dat contul, precum și fiecare cheie legată.

**Conturi legate de MetaMask.** Un digest simplu este refuzat (codul 11): clientul trebuie să semneze forma lizibilă. Conturile legate sunt oprite astăzi pe mainnet. Pe testnet folosiți SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 sau mai nou.

## Pentru dezvoltatorii EVM {#evm}

**Plafonul de gaz per tranzacție.** Este 16,777,216 (2^24, ca în EIP-7825), în scădere de la 30,000,000. O tranzacție peste el este refuzată, deci împărțiți loturile mari. Citiți valoarea în vigoare de la `GET /qorechain/pqc/v1/evm_limits`.

**Precompile-uri inactive.** Un apel către un precompile care nu este activ returnează date goale și contează ca succes. Nu interpretați un răspuns gol ca pe un rezultat. Pe mainnet, niciun precompile static nu este activ la upgrade. Fiecare se deschide doar printr-o propunere de guvernanță ulterioară.

**Callback-uri între VM-uri.** Un contract care vrea să fie apelat înapoi apelează `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` (selector `0xe152b7a0`). Setarea bitului `0x80` pe vechiul selector nu funcționează: `0x81` și `0x82` sunt refuzate. Apelurile cross-VM nu sunt deschise utilizatorilor pe mainnet, deci aceasta se aplică astăzi testnet-ului.

**Payload SVM.** Pentru o țintă SVM, payload-ul enumeră conturile și apoi datele. Vezi [structura și un exemplu funcțional](/developer-guide/cross-vm-interoperability#svm-payload).

## Pentru burse, exploratoare și indexatori {#indexers}

**Limita de căutare.** `tx_search` și `block_search` returnează o eroare când o interogare potrivește mai mult de 100,000 de elemente:

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

Interogați după un interval de înălțimi, ceea ce este și mult mai rapid:

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

Pe propriul nod, limita este `max_search_matches` sub `[rpc]` în `config.toml`.

**State sync.** Un nod nou care folosește state sync trebuie să seteze și `trust_pq_hash` odată ce consensul post-cuantic este activ. Acest lucru se aplică pe ambele rețele. Vezi [Rularea unui nod](/developer-guide/running-a-node#fast-bootstrap) pentru modul în care se citește.

## Pentru validatori și operatori de noduri {#validators}

Fiecare nod rulează v3.3.0 de la înălțimea upgrade-ului: validatori, sentries, noduri RPC, de arhivă și de burse.

1. La oprire, înlocuiți binarul și copiați întregul dosar `lib/` din pachetul aflat în [manifestul de release](/getting-started/connecting-to-mainnet).
2. Un validator are nevoie de o a doua cheie de consens, ML-DSA-65, în `config/priv_validator_pq_key.json`. Nodul o creează la pornire dacă lipsește. Pentru a o crea în avans, rulați `qorechaind tx pqc gen-consensus-key`.
3. Faceți o copie de rezervă a fișierului ca pentru `priv_validator_key.json`. După activare, un validator nu poate semna fără el.
4. După upgrade, înregistrați-o: `qorechaind tx pqc register-consensus-key --from <operator-key>`. Cu `--generate-only`, tranzacția poate fi semnată acolo unde se află cheia operatorului.
5. Verificați `qorechaind query pqc consensus-status` până când lista `missing` este goală.

**Când încep semnăturile post-cuantice.** Cel mai devreme la 43,200 de blocuri după înălțimea upgrade-ului și doar când toată puterea de vot bonded are o cheie înregistrată. Până atunci, blocurile sunt semnate ca înainte. Un validator fără cheie este pus în jail odată ce semnăturile sunt active.

Pe mainnet, înălțimea de activare este 4,924,700 (24 decembrie 2026). De la acel bloc, fiecare vot de validator trebuie să poarte o semnătură Ed25519 validă și o semnătură ML-DSA-65 validă, iar voturile doar clasice sunt refuzate.

**Conexiunile între noduri.** Două noduri v3.3.0 se conectează printr-un schimb post-cuantic; cu un nod mai vechi se conectează clasic cât timp `allow_classical_peers = true` sub `[p2p]` (valoarea implicită). Odată ce întregul dumneavoastră set de noduri rulează v3.3.0, setați-o pe `false` la validatori și sentries și reporniți. Un fișier de configurare dintr-o versiune anterioară nu are o astfel de linie: adăugați-o.

## Fereastra de upgrade {#window}

- Lanțul se oprește la înălțimea upgrade-ului și nu produce blocuri până când suficienți validatori rulează noua versiune. Endpoint-urile RPC, REST și EVM se pot bloca sau pot returna erori.
- Nu retrimiteți automat. Căutați mai întâi tranzacția după hash, ca nimic să nu fie trimis de două ori.
- Primul apel către un contract CosmWasm după upgrade este mai lent, deoarece nodul compilează din nou contractul.
- Serviciile care rulează după un program (plăți, relayere, faucet-uri) este bine să fie puse în pauză pe durata opririi.
