---
slug: /developer-guide/kem-keys
title: Registrul de chei ML-KEM
sidebar_label: Registrul de chei ML-KEM
---

# Registrul de chei ML-KEM {#kem-registry}

Registrul de chei ML-KEM permite unui cont să publice on-chain o singură **cheie publică de criptare**. Oricine o poate citi și poate cripta date pentru cont. Doar deținătorul cheii secrete corespunzătoare poate citi acele date.

Lanțul stochează doar cheia publică. Cheia secretă rămâne la dumneavoastră.

## La ce folosește {#purpose}

* Alții pot cripta date pentru contul dumneavoastră fără un canal separat în care să vă ceară mai întâi o cheie.
* Aplicațiile construite pe pachetul [QoreSeal](#qoreseal) o folosesc pentru a cripta către un cont cu ML-KEM-1024.
* Cheia **nu** este o cheie de semnare. Contul dumneavoastră continuă să semneze cu cheia lui ML-DSA-87 (vezi [Semnare post-cuantică](/developer-guide/post-quantum-signing)).

## Unde este activ {#liveness}

| Parte | Mainnet (`qorechain-vladi`) | Testnet (`qorechain-diana`) |
| --- | --- | --- |
| Înregistrarea, înlocuirea, eliminarea unei chei pe cont (`pqc-kem-registry`) | Activ. Funcționalitatea era deja activată la citirea din 21 dec 2026, înainte de upgrade-ul v3.3.0. | Activ |
| Conturi multisig care dețin o cheie (`pqc-multisig-kem-key`) | Activ odată cu upgrade-ul v3.3.0 (neactivat pe mainnet la citirea din 21 dec 2026) | Activ |

Verificați singuri pe ambele:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

Căutați `pqc-kem-registry` și `pqc-multisig-kem-key` cu `"enabled":true`.

## Cum funcționează {#how}

Fiecare cont are cel mult o cheie publicată. Trei acțiuni:

| Acțiune | Mesaj | Efect |
| --- | --- | --- |
| Publicare | `MsgRegisterKEMKey` | Stochează cheia. |
| Înlocuire | `MsgRegisterKEMKey` din nou | Înlocuiește cheia publicată. Răspunsul are `replaced: true`. |
| Retragere | `MsgRemoveKEMKey` | Elimină cheia, astfel că expeditorii noi nu o mai găsesc. |

Retragerea nu face ca datele deja criptate pentru cheie să devină ilizibile pentru dumneavoastră. Cine deține cheia secretă le poate citi în continuare.

Ambele mesaje cer **semnătura hibridă** a contului (secp256k1 clasic plus ML-DSA-87). Contul trebuie să dețină deja o cheie de semnare post-cuantică înregistrată (vezi [Înregistrarea cheii](/developer-guide/key-registration)). Un cont fără cheie nu poate publica o cheie KEM.

## Câmpurile mesajelor {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| Câmp | Tip | Înțeles |
| --- | --- | --- |
| `sender` | string | Adresa contului (bech32). |
| `algorithm_id` | uint32 | Algoritmul de încapsulare a cheii. ML-KEM-1024 este `2`. |
| `public_key` | bytes | Cheia de încapsulare exact cum o codifică FIPS 203. 1,568 de octeți pentru ML-KEM-1024. |

Răspunsul are un singur câmp, `replaced` (bool): dacă o cheie anterioară a fost înlocuită.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| Câmp | Tip | Înțeles |
| --- | --- | --- |
| `sender` | string | Adresa contului (bech32). |

## Dimensiunea cheii și verificări {#validation}

O cheie publică ML-KEM-1024 are **1,568 de octeți**. Lanțul refuză o cheie de dimensiune greșită, o cheie goală și chei slabe. Este refuzat și un id de algoritm de semnare: cheile de semnare trec prin `register-key-v2`.

## Folosirea CLI {#cli}

Comenzile de mai jos provin din `qorechaind tx pqc --help` și din ajutorul fiecărei comenzi. Fluxurile de înregistrare și eliminare de mai jos au fost verificate până la tranzacția nesemnată (vezi [Ce a fost testat](#tested)).

1. Generați o pereche de chei. Cheia secretă este scrisă în `<home>/pqc/<name>.mlkem1024` (mod 0600), iar cheia publică lângă ea, ca `<name>.mlkem1024.pub`. Comanda afișează cheia publică în hex și refuză să suprascrie o cheie existentă.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   Faceți o copie de rezervă a cheii secrete. Pierderea ei înseamnă pierderea accesului la tot ce este criptat pentru cheia publicată.

2. Construiți înregistrarea ca tranzacție nesemnată, apoi adăugați semnătura hibridă cu `cosign` și transmiteți-o. `--pqc-key` este numele cheii dumneavoastră ML-DSA-87 făcute cu `tx pqc gen-key`.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key` acceptă și cheia publică ca argument hex în loc de `--kem-key`. Flag-ul `--algorithm` are implicit `mlkem1024`.

3. Citiți-o înapoi (orice adresă, fără semnătură):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. Pentru a înlocui cheia, generați o pereche nouă sub un nume nou și rulați din nou pasul 2.

5. Pentru a o retrage:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

Trimiterea unei tranzacții simple, semnate doar clasic, nu funcționează: ambele mesaje cer semnătura hibridă și nu fac parte din setul doar de înregistrare pe care îl poate trimite un cont fără cheie.

## Citirea unei chei (interogare) {#query}

Același răspuns este disponibil în patru moduri. Adresa este bech32 (`qor1...`) sau hex `0x`.

| Interfață | Cerere |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (endpoint EVM) | `qor_getKEMKey` cu adresa ca unic parametru |

REST pe testnet, pentru o adresă care nu a publicat nimic:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

Când există o cheie, răspunsul este `found: true` și un obiect `key` cu `address`, `algorithm_id`, `algorithm_name`, `public_key` (base64 în REST) și `registered_height` (înălțimea înregistrării care a publicat cheia curentă; o înlocuire o resetează). O adresă malformată întoarce HTTP 400.

Metoda JSON-RPC răspunde pe endpoint-ul EVM cu cheia ca hex `0x`:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## Conturi multisig {#multisig}

Un cont multisig post-cuantic poate avea și el o cheie KEM. Funcționalitatea de protocol este `pqc-multisig-kem-key`. Se folosesc aceleași două mesaje, semnate cu semnătura k-din-n proprie a multisig-ului: cel puțin k membri pe stratul clasic și cel puțin k pe stratul post-cuantic, aceiași membri pe ambele. Un singur membru nu poate publica, înlocui sau retrage cheia. Multisig-ul trebuie mai întâi să-și fi înregistrat setul de membri post-cuantici cu `tx pqc multisig-register`.

Pașii CLI sunt fluxul multisig din `qorechaind tx pqc`:

1. Construiți mesajul din multisig: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. Fiecare membru post-cuantic rulează `multisig-sign`, iar semnăturile se unesc cu `multisig-combine`.
3. Membrii clasici rulează fiecare `multisig-classical-sign`, iar `multisig-assemble` transmite rezultatul.

Aceste comenzi există în ajutorul CLI. Această secvență pentru un mesaj KEM **nu a fost rulată** pe testnet (vezi [Ce a fost testat](#tested)).

Modelul de încredere: lanțul înregistrează ce cheie a publicat pragul. Nu poate împărți decriptarea. ML-KEM are o singură cheie secretă, iar cine o deține citește tot ce este criptat pentru multisig. Membrii decid cum este păstrat acest secret (un custode, părți sau un serviciu cu prag). Expeditorii trebuie să trateze datele criptate pentru un multisig ca fiind lizibile de cine deține acel secret. Când se schimbă custodia, pragul publică o cheie nouă. Datele criptate pentru cheia veche rămân lizibile pentru deținătorul ei.

## Gaz și comisioane {#gas}

Ambele mesaje sunt tranzacții obișnuite. Limita de gaz implicită a CLI este 200,000, iar comisioanele urmează regulile normale de preț al gazului (vezi [Parametrii lanțului](/appendix/chain-parameters)). Gaz folosit pe testnet la 21 dec 2026, cu semnătură hibridă: înregistrare 247,040, înlocuire 253,670, eliminare 168,208 (includ verificarea semnăturii). Folosiți `--gas auto` sau `--dry-run` pentru a estima pentru contul dumneavoastră.

## Erori {#errors}

Codespace `pqc`. Acestea sunt codurile pe care le poate întoarce un mesaj KEM, din înregistrările de erori ale modulului. Codurile 252 și 253 au fost văzute pe testnet ca refuzuri la simulare (vezi [Ce a fost testat](#tested)); celelalte nu au fost declanșate.

| Cod | Mesaj | Când |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | Funcționalitatea `pqc-kem-registry` este oprită. |
| 251 | invalid KEM public key | Dimensiune greșită, goală sau cheie slabă. |
| 252 | no KEM key published for this account | `MsgRemoveKEMKey` fără nimic publicat. |
| 253 | this KEM key is already published for this account | Publicarea din nou a aceleiași chei. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | Expeditorul nu are cheie de semnare (sau este un multisig înainte de `pqc-multisig-kem-key`). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | Mesajul KEM al unui multisig nu este semnat de k membri pe ambele straturi. |

Un mesaj este refuzat și în interiorul unui grant authz: doar contul însuși își gestionează cheia.

## Din TypeScript {#sdk}

Cu `@qorechain/sdk` 0.16.1 (cheia contului trebuie să fie deja înregistrată, de exemplu cu `ensurePqcRegistered`):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` are implicit ML-KEM-1024 și verifică cheia înainte de trimitere. Celelalte limbaje SDK au aceleași mesaje și un helper de citire (Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). Pentru un multisig, folosiți același mesaj cu `sender` setat la contul multisig, semnat prin calea hibridă cu mai mulți semnatari.

## Pentru dApp-uri: găsiți o cheie și criptați către ea {#dapps}

1. Citiți cheia destinatarului cu ruta REST sau `qor_getKEMKey`. Dacă `found` este false, destinatarul nu a publicat una.
2. Decodați `public_key` (base64 în REST, hex `0x` în JSON-RPC) în octeți. Verificați că lungimea este 1,568.
3. Încapsulați către ea, apoi folosiți secretul partajat de 32 de octeți drept cheie a cifrului simetric. Trimiteți textul cifrat (1,568 de octeți) odată cu mesajul.
4. Destinatarul decapsulează cu cheia secretă și obține același secret partajat.

Un exemplu local cu `@qorechain/pqc` 0.2.5, rulat la 21 dec 2026:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

Secretul partajat este o cheie, nu un mesaj. Nu îl trimiteți și derivați din el o cheie de cifru cu o derivare de chei adecvată.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal` (versiunea 0.2.1 pe npm la verificare) face asta pentru dumneavoastră: ML-KEM-1024 cu un mod hibrid X25519, plicuri cu mai mulți destinatari și helperi pentru citirea registrului (`@qorechain/qoreseal/network`). Un ciclu local de seal și open, rulat la 21 dec 2026:

```js
import { generateSealKeys, open, recipientOf, seal } from "@qorechain/qoreseal";

const keys = generateSealKeys();
const envelope = seal({
  chainId: "qorechain-diana",
  purpose: "chat",
  recipients: [recipientOf(keys)],
  plaintext: new TextEncoder().encode("hello"),
});
const out = open({ chainId: "qorechain-diana", purpose: "chat", envelope, keys });
// new TextDecoder().decode(out) === "hello"
```

Doar conținutul este confidențial. Adresele, sumele, momentul și dimensiunile rămân publice. Pachetul precizează că construcția lui așteaptă o revizuire externă înainte de 1.0. Citiți README-ul lui înainte să vă bazați pe el.

## QoreX 1.2.9: fereastra cheii ML-KEM {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9 (aplicația iOS și Android), 0.4.9 (extensia Chrome și Firefox) și 1.8.6 (Safari) pot publica, înlocui și retrage o cheie ML-KEM-1024 pentru contul dumneavoastră. Registrul de chei ML-KEM este activ pe mainnet din v3.2.5; conturile multisig pot avea o cheie KEM începând cu v3.3.0. Vezi și [Noutăți în QoreX 1.2.9](/qorex/whats-new-129).

Cheia este o cheie publică de criptare. Alții o folosesc pentru a trimite contului date pe care doar proprietarul lui le poate deschide. Nu semnează nimic și nu poate muta fonduri.

### Cum face QoreX cheia {#qorex-derivation}

QoreX face cheia din fraza de recuperare, deci nu se stochează nimic secret nicăieri și nu există o copie de rezervă separată. Aceasta este regula pe care o folosește QoreX:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` sunt octeții adresei contului (octeții decodați bech32 ai adresei `qor1`, nu textul).
* Seed-ul BIP-39 este seed-ul standard al frazei de recuperare (fraza în formă canonică: NFKD, spații simple, litere mici), cu o parolă goală.
* `generation` este 0 pentru prima cheie și crește cu unu la fiecare înlocuire. Nu este stocat on-chain. Un cititor recalculează generațiile 0 până la 63 și o păstrează pe cea care este egală cu cheia publicată.
* Nivelul este ML-KEM-1024 (id de algoritm `2`), cheie publică de 1,568 de octeți.

**Vector de test.** Fraza publică de test BIP-39 (cuvântul `abandon` de 23 de ori, apoi `art`, parolă goală) cu primul ei cont nativ, `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (coin type 118, calea `m/44'/118'/0'/0/0`), dă:

| Generația | Primii 16 octeți din `seed64` | Primii 16 octeți din cheia publică | SHA-256 al cheii publice de 1,568 de octeți |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

Nu folosiți niciodată această frază pentru un cont real. Reprodus la 21 decembrie 2026 cu `@noble/hashes`, `@scure/bip39` și `@noble/post-quantum` (`ml_kem1024.keygen(seed64)`):

```js
import { shake256 } from "@noble/hashes/sha3.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToSeedSync } from "@scure/bip39";
import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { bech32 } from "@scure/base";

const phrase = Array(23).fill("abandon").concat(["art"]).join(" ");
const addr = bech32.fromWords(bech32.decode("qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza").words);
const bip39Seed = mnemonicToSeedSync(phrase, "");

for (const generation of [0, 1]) {
  const gen = new Uint8Array(4);
  new DataView(gen.buffer).setUint32(0, generation, false); // big-endian
  const input = Buffer.concat([
    Buffer.from("qorechain-kem-v1"), Buffer.from([addr.length]), Buffer.from(addr), gen, Buffer.from(bip39Seed),
  ]);
  const seed64 = shake256(input, { dkLen: 64 });
  const { publicKey } = ml_kem1024.keygen(seed64);
  console.log(generation, Buffer.from(sha256(publicKey)).toString("hex"));
}
```

Aceasta este regula QoreX. Alte instrumente pot deriva astăzi cheile diferit, deci o cheie făcută de alt instrument nu este aceeași cheie. Dacă aveți nevoie de aceeași cheie în afara QoreX, folosiți fluxul de recuperare al QoreX (restaurați aceeași frază de recuperare în QoreX) sau urmați exact regula de mai sus.

### Publicare, înlocuire, retragere {#qorex-flow}

În extensie, deschideți **Encryption key (ML-KEM)** din ecranul principal. În aplicație, deschideți ecranul **Security**; secțiunea cheii apare când cheia post-cuantică a contului este înregistrată. Ecranul explică cheia și citește rețeaua.

1. **Publicare.** Fără cheie, ecranul spune „No encryption key is published for this account." Atingeți **Publish key**. Butonul devine **Tap again to confirm**. A doua atingere semnează și trimite. Aplicația cere și Face ID sau amprenta.

   ![Ecranul extensiei fără cheie publicată](/img/qorex/qorex-kem-1-no-key.png)

   ![Același ecran după prima atingere, arătând Tap again to confirm](/img/qorex/qorex-kem-2-confirm.png)

2. **Gata.** Ecranul spune „Published. Network fee: X." Apoi spune că cheia este publicată, cu înălțimea blocului, și oferă **Replace key** și **Withdraw key**. Măsurat pe testnet, publicarea costă aproximativ 0.048 QOR.

   ![Ecranul extensiei după publicare](/img/qorex/qorex-kem-3-published.png)

3. **Înlocuire.** Publică următoarea cheie (următoarea generație). Aceleași două atingeri.

4. **Retragere.** Elimină cheia din registru. QoreX spune „Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase."

   ![Ecranul extensiei după retragere](/img/qorex/qorex-kem-4-withdrawn.png)

Capturile de ecran sunt din extensie, pe testnet (bannerul portocaliu marchează tokenurile de test).

Dacă contul deține o cheie ML-KEM pe care această frază de recuperare nu a făcut-o, extensia spune: „This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."

Dacă rotiți cheia de semnare post-cuantică în timp ce o cheie ML-KEM este încă publicată, QoreX spune: „Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."

### Erori {#qorex-errors}

Erorile apar sub text și nu se trimite nimic. Cazurile sunt: lipsa QOR pentru comision („This account has no QOR on this network yet, so it cannot pay the network fee."), rețeaua nu poate fi atinsă sau rețeaua refuză mesajul (afișat în cuvinte simple).

### Limite în QoreX 1.2.9 {#qorex-limits}

* Conturile Ledger și multisig nu au ecran ML-KEM în 1.2.9.
* Retragerea nu face ca datele deja trimise către cheia veche să devină ilizibile: fraza dumneavoastră de recuperare le poate deschide în continuare.

## Limite {#limits}

* O cheie pe cont. O înregistrare nouă o înlocuiește pe cea veche.
* Lanțul stochează doar cheia publică. Nu poate recupera o cheie secretă pierdută.
* Retragerea unei chei nu protejează datele deja criptate pentru ea.
* O cheie nu este dovada că proprietarul ei poate decripta: un cont care publică o cheie pe care nu o poate folosi doar se oprește pe sine din a primi.
* Criptarea protejează doar conținutul. Cine vorbește cu cine, când și cât rămâne vizibil on-chain.

## Ce a fost testat {#tested}

La 21 dec 2026, pe testnet-ul `qorechain-diana`, dintr-un cont de test alimentat:

* Generarea perechii de chei cu `gen-kem-key` (cheie publică de 1,568 de octeți; o a doua rulare cu același nume refuză să suprascrie). Tranzacțiile nesemnate `register-kem-key` și `remove-kem-key` construite cu `--generate-only`.
* Semnat cu SDK-ul TypeScript (hibrid): înregistrare la înălțimea 12,210,268 (tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), interogarea a întors cheia, înlocuire cu o a doua cheie la înălțimea 12,210,270 (tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), interogarea a întors a doua cheie, eliminare la înălțimea 12,210,273 (tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* Publicarea din nou a aceleiași chei și eliminarea fără nimic publicat au fost refuzate cu mesajele codurilor 253 și 252.
* Citiri REST, CLI și `qor_getKEMKey`; citiri ale funcționalităților de protocol pe ambele rețele; exemplele locale `@qorechain/pqc` și `@qorechain/qoreseal`.

Netestat: calea de transmitere `cosign` din CLI pentru aceste mesaje, fluxul multisig și codurile de eroare 250, 251, 254 și 360.
