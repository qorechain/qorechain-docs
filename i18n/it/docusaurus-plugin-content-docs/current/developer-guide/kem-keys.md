---
slug: /developer-guide/kem-keys
title: Registro delle chiavi ML-KEM
sidebar_label: Registro delle chiavi ML-KEM
---

# Registro delle chiavi ML-KEM {#kem-registry}

Il registro delle chiavi ML-KEM permette a un account di pubblicare on-chain una **chiave pubblica di cifratura**. Chiunque può leggerla e cifrare dati per l'account. Solo chi possiede la chiave segreta corrispondente può leggere quei dati.

La chain memorizza solo la chiave pubblica. La chiave segreta resta con te.

## A cosa serve {#purpose}

* Gli altri possono cifrare dati per il tuo account senza un canale a parte per chiederti prima una chiave.
* Le app costruite sul pacchetto [QoreSeal](#qoreseal) lo usano per cifrare per un account con ML-KEM-1024.
* La chiave **non** è una chiave di firma. Il tuo account continua a firmare con la sua chiave ML-DSA-87 (vedi [Firma post-quantistica](/developer-guide/post-quantum-signing)).

## Dove è attivo {#liveness}

| Parte | Mainnet (`qorechain-vladi`) | Testnet (`qorechain-diana`) |
| --- | --- | --- |
| Registrare, sostituire, rimuovere una chiave per account (`pqc-kem-registry`) | Attivo. La funzionalità era già abilitata quando è stata letta il 21 dic 2026, prima dell'aggiornamento v3.3.0. | Attivo |
| Account multisig che detengono una chiave (`pqc-multisig-kem-key`) | Attivo con l'aggiornamento v3.3.0 (non abilitato sulla mainnet quando è stato letto il 21 dic 2026) | Attivo |

Controlla entrambi tu stesso:

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

Cerca `pqc-kem-registry` e `pqc-multisig-kem-key` con `"enabled":true`.

## Come funziona {#how}

Ogni account ha al massimo una chiave pubblicata. Tre azioni:

| Azione | Messaggio | Effetto |
| --- | --- | --- |
| Pubblicare | `MsgRegisterKEMKey` | Memorizza la chiave. |
| Sostituire | di nuovo `MsgRegisterKEMKey` | Sostituisce la chiave pubblicata. La risposta ha `replaced: true`. |
| Ritirare | `MsgRemoveKEMKey` | Rimuove la chiave, così i nuovi mittenti non possono trovarla. |

Ritirare la chiave non rende illeggibili per te i dati già cifrati per essa. Chi possiede la chiave segreta può ancora leggerli.

Entrambi i messaggi richiedono la **firma ibrida** dell'account (secp256k1 classica più ML-DSA-87). L'account deve già avere una chiave di firma post-quantistica registrata (vedi [Registrazione delle chiavi](/developer-guide/key-registration)). Un account senza chiave non può pubblicare una chiave KEM.

## Campi dei messaggi {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey`:

| Campo | Tipo | Significato |
| --- | --- | --- |
| `sender` | string | L'indirizzo dell'account (bech32). |
| `algorithm_id` | uint32 | L'algoritmo di incapsulamento della chiave. ML-KEM-1024 è `2`. |
| `public_key` | bytes | La chiave di incapsulamento esattamente come la codifica FIPS 203. 1.568 byte per ML-KEM-1024. |

La risposta ha un solo campo, `replaced` (bool): se una chiave precedente è stata sostituita.

`/qorechain.pqc.v1.MsgRemoveKEMKey`:

| Campo | Tipo | Significato |
| --- | --- | --- |
| `sender` | string | L'indirizzo dell'account (bech32). |

## Dimensione della chiave e controlli {#validation}

Una chiave pubblica ML-KEM-1024 è di **1.568 byte**. La chain rifiuta una chiave di dimensione sbagliata, una chiave vuota e le chiavi deboli. Viene rifiutato anche l'id di un algoritmo di firma: le chiavi di firma passano da `register-key-v2`.

## Usare la CLI {#cli}

I comandi qui sotto vengono da `qorechaind tx pqc --help` e dall'aiuto di ciascun comando. I flussi di registrazione e rimozione qui sotto sono stati controllati fino alla transazione non firmata (vedi [Cosa è stato testato](#tested)).

1. Genera una coppia di chiavi. La chiave segreta viene scritta in `<home>/pqc/<name>.mlkem1024` (modo 0600) e la chiave pubblica accanto, come `<name>.mlkem1024.pub`. Il comando stampa la chiave pubblica in esadecimale e si rifiuta di sovrascrivere una chiave esistente.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   Fai il backup della chiave segreta. Perderla significa perdere l'accesso a tutto ciò che è cifrato per la chiave pubblicata.

2. Costruisci la registrazione come transazione non firmata, poi aggiungi la firma ibrida con `cosign` e trasmettila. `--pqc-key` è il nome della tua chiave ML-DSA-87 creata con `tx pqc gen-key`.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key` accetta anche la chiave pubblica come argomento esadecimale al posto di `--kem-key`. Il flag `--algorithm` ha come predefinito `mlkem1024`.

3. Rileggila (qualsiasi indirizzo, nessuna firma necessaria):

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. Per sostituire la chiave, genera una nuova coppia con un nuovo nome ed esegui di nuovo il passaggio 2.

5. Per ritirarla:

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

Inviare una transazione semplice firmata solo in modo classico non funziona: entrambi i messaggi richiedono la firma ibrida, e non fanno parte dell'insieme di sola registrazione che un account senza chiave può inviare.

## Leggere una chiave (query) {#query}

La stessa risposta è disponibile in quattro modi. L'indirizzo è bech32 (`qor1...`) o esadecimale `0x`.

| Interfaccia | Richiesta |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (endpoint EVM) | `qor_getKEMKey` con l'indirizzo come unico parametro |

REST sulla testnet, per un indirizzo che non ha pubblicato nulla:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

Quando una chiave esiste la risposta è `found: true` e un oggetto `key` con `address`, `algorithm_id`, `algorithm_name`, `public_key` (base64 in REST) e `registered_height` (l'altezza della registrazione che ha pubblicato la chiave attuale; una sostituzione la azzera). Un indirizzo malformato restituisce HTTP 400.

Il metodo JSON-RPC risponde sull'endpoint EVM con la chiave in esadecimale `0x`:

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## Account multisig {#multisig}

Anche un account multisig post-quantistico può avere una chiave KEM. La funzionalità del protocollo è `pqc-multisig-kem-key`. Si usano gli stessi due messaggi, firmati con la firma k-di-n propria del multisig: almeno k membri sul livello classico e almeno k sul livello post-quantistico, gli stessi membri su entrambi. Un membro da solo non può pubblicare, sostituire o ritirare la chiave. Il multisig deve prima avere registrato il proprio insieme di membri post-quantistici con `tx pqc multisig-register`.

I passaggi della CLI sono il flusso multisig di `qorechaind tx pqc`:

1. Costruisci il messaggio dal multisig: `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. Ogni membro post-quantistico esegue `multisig-sign`, e le firme vengono unite con `multisig-combine`.
3. I membri classici eseguono ciascuno `multisig-classical-sign`, e `multisig-assemble` trasmette il risultato.

Questi comandi esistono nell'aiuto della CLI. Questa sequenza per un messaggio KEM **non è stata eseguita** sulla testnet (vedi [Cosa è stato testato](#tested)).

Modello di fiducia: la chain registra quale chiave ha pubblicato la soglia. Non può dividere la decifratura. ML-KEM ha una sola chiave segreta, e chi la detiene legge tutto ciò che è cifrato per il multisig. I membri decidono come viene custodito quel segreto (un custode, quote o un servizio a soglia). I mittenti devono considerare i dati cifrati per un multisig come leggibili da chiunque detenga quel segreto. Quando la custodia cambia, la soglia pubblica una nuova chiave. I dati cifrati per la vecchia chiave restano leggibili al suo detentore.

## Gas e commissioni {#gas}

Entrambi i messaggi sono transazioni ordinarie. Il limite di gas predefinito della CLI è 200.000 e le commissioni seguono le normali regole del prezzo del gas (vedi [Parametri della chain](/appendix/chain-parameters)). Gas usato sulla testnet il 21 dic 2026, con una firma ibrida: registrazione 247.040, sostituzione 253.670, rimozione 168.208 (includono il controllo della firma). Usa `--gas auto` o `--dry-run` per stimare per il tuo account.

## Errori {#errors}

Codespace `pqc`. Questi sono i codici che un messaggio KEM può restituire, dalle registrazioni degli errori del modulo. I codici 252 e 253 sono stati visti sulla testnet come rifiuti alla simulazione (vedi [Cosa è stato testato](#tested)); gli altri non sono stati provocati.

| Codice | Messaggio | Quando |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | La funzionalità `pqc-kem-registry` è spenta. |
| 251 | invalid KEM public key | Dimensione sbagliata, vuota o chiave debole. |
| 252 | no KEM key published for this account | `MsgRemoveKEMKey` senza nulla di pubblicato. |
| 253 | this KEM key is already published for this account | Pubblicazione della stessa chiave di nuovo. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | Il mittente non ha una chiave di firma (o è un multisig prima di `pqc-multisig-kem-key`). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | Il messaggio KEM di un multisig non è firmato da k membri su entrambi i livelli. |

Un messaggio viene rifiutato anche all'interno di una concessione authz: solo l'account stesso gestisce la propria chiave.

## Da TypeScript {#sdk}

Con `@qorechain/sdk` 0.16.1 (la chiave dell'account deve già essere registrata, per esempio con `ensurePqcRegistered`):

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` usa ML-KEM-1024 come predefinito e controlla la chiave prima dell'invio. Gli altri linguaggi dell'SDK hanno gli stessi messaggi e un helper di lettura (Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). Per un multisig, usa lo stesso messaggio con `sender` impostato all'account multisig, firmato tramite il percorso ibrido multi-firmatario.

## Per le dApp: trovare una chiave e cifrare per essa {#dapps}

1. Leggi la chiave del destinatario con la route REST o `qor_getKEMKey`. Se `found` è false, il destinatario non ne ha pubblicata una.
2. Decodifica `public_key` (base64 in REST, esadecimale `0x` in JSON-RPC) in byte. Controlla che la lunghezza sia 1.568.
3. Incapsula verso di essa, poi usa il segreto condiviso di 32 byte come chiave del tuo cifrario simmetrico. Invia il testo cifrato (1.568 byte) con il tuo messaggio.
4. Il destinatario decapsula con la chiave segreta e ottiene lo stesso segreto condiviso.

Un esempio locale con `@qorechain/pqc` 0.2.5, eseguito il 21 dic 2026:

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

Il segreto condiviso è una chiave, non un messaggio. Non inviarlo, e ricava da esso una chiave del cifrario con una corretta derivazione di chiavi.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal` (versione 0.2.1 su npm al momento del controllo) lo fa per te: ML-KEM-1024 con una modalità ibrida X25519, buste multi-destinatario e helper per leggere il registro (`@qorechain/qoreseal/network`). Un ciclo locale di sigillatura e apertura, eseguito il 21 dic 2026:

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

Solo il payload è riservato. Indirizzi, importi, tempi e dimensioni restano pubblici. Il pacchetto dichiara che la sua costruzione attende una revisione esterna prima della 1.0. Leggi il suo README prima di fare affidamento su di esso.

## QoreX 1.2.9: finestra della chiave ML-KEM {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9 (app iOS e Android), 0.4.9 (estensione Chrome e Firefox) e 1.8.6 (Safari) possono pubblicare, sostituire e ritirare una chiave ML-KEM-1024 per il tuo account. Il registro delle chiavi ML-KEM è attivo sulla mainnet dalla v3.2.5; gli account multisig possono avere una chiave KEM dalla v3.3.0. Vedi anche [Novità di QoreX 1.2.9](/qorex/whats-new-129).

La chiave è una chiave pubblica di cifratura. Gli altri la usano per inviare all'account dati che solo il suo proprietario può aprire. Non firma nulla e non può spostare fondi.

### Come QoreX crea la chiave {#qorex-derivation}

QoreX crea la chiave dalla tua frase di recupero, quindi nulla di segreto viene memorizzato da nessuna parte e non esiste un backup separato. Questa è la regola che usa QoreX:

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` sono i byte dell'indirizzo dell'account (i byte decodificati bech32 dell'indirizzo `qor1`, non il testo).
* Il seed BIP-39 è il seed standard della frase di recupero (frase in forma canonica: NFKD, spazi singoli, minuscolo), con passphrase vuota.
* `generation` è 0 per la prima chiave e sale di uno a ogni sostituzione. Non è memorizzata on-chain. Un lettore ricalcola le generazioni da 0 a 63 e tiene quella che coincide con la chiave pubblicata.
* Il livello è ML-KEM-1024 (id algoritmo `2`), chiave pubblica di 1.568 byte.

**Vettore di test.** La frase di test pubblica BIP-39 (la parola `abandon` 23 volte, poi `art`, passphrase vuota) con il suo primo account nativo, `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (coin type 118, percorso `m/44'/118'/0'/0/0`), dà:

| Generazione | Primi 16 byte di `seed64` | Primi 16 byte della chiave pubblica | SHA-256 della chiave pubblica di 1.568 byte |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

Non usare mai questa frase per un account reale. Riprodotto il 21 dicembre 2026 con `@noble/hashes`, `@scure/bip39` e `@noble/post-quantum` (`ml_kem1024.keygen(seed64)`):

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

Questa è la regola di QoreX. Altri strumenti possono oggi derivare le chiavi in modo diverso, quindi una chiave creata da un altro strumento non è la stessa chiave. Se ti serve la stessa chiave fuori da QoreX, usa il flusso di recupero di QoreX (ripristina la stessa frase di recupero in QoreX) oppure segui esattamente la regola qui sopra.

### Pubblicare, sostituire, ritirare {#qorex-flow}

Nell'estensione, apri **Encryption key (ML-KEM)** dalla schermata iniziale. Nell'app, apri la schermata **Security**; la sezione della chiave compare quando la chiave post-quantistica dell'account è registrata. La schermata spiega la chiave e legge la rete.

1. **Pubblica.** Senza chiave, la schermata dice "No encryption key is published for this account." Tocca **Publish key**. Il pulsante diventa **Tap again to confirm**. Il secondo tocco firma e invia. L'app chiede anche Face ID o la tua impronta.

   ![La schermata dell'estensione senza chiave pubblicata](/img/qorex/qorex-kem-1-no-key.png)

   ![La stessa schermata dopo il primo tocco, con Tap again to confirm](/img/qorex/qorex-kem-2-confirm.png)

2. **Fatto.** La schermata dice "Published. Network fee: X." Poi dice che la chiave è pubblicata, con l'altezza del blocco, e offre **Replace key** e **Withdraw key**. Misurato sulla testnet, la pubblicazione costa circa 0,048 QOR.

   ![La schermata dell'estensione dopo la pubblicazione](/img/qorex/qorex-kem-3-published.png)

3. **Sostituisci.** Pubblica la chiave successiva (generazione successiva). Stessi due tocchi.

4. **Ritira.** Rimuove la chiave dal registro. QoreX dice "Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase."

   ![La schermata dell'estensione dopo il ritiro](/img/qorex/qorex-kem-4-withdrawn.png)

Le schermate vengono dall'estensione sulla testnet (il banner arancione segnala i token di test).

Se l'account detiene una chiave ML-KEM che questa frase di recupero non ha creato, l'estensione dice: "This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours."

Se ruoti la tua chiave di firma post-quantistica mentre una chiave ML-KEM è ancora pubblicata, QoreX dice: "Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too."

### Errori {#qorex-errors}

Gli errori compaiono sotto il testo e non viene inviato nulla. I casi sono: nessun QOR per la commissione ("This account has no QOR on this network yet, so it cannot pay the network fee."), la rete non è raggiungibile, oppure la rete rifiuta il messaggio (mostrato in parole semplici).

### Limiti in QoreX 1.2.9 {#qorex-limits}

* Gli account Ledger e multisig non hanno una schermata ML-KEM nella 1.2.9.
* Ritirare la chiave non rende illeggibili i dati già inviati alla vecchia chiave: la tua frase di recupero può ancora aprirli.

## Limiti {#limits}

* Una chiave per account. Una nuova registrazione sostituisce la vecchia.
* La chain memorizza solo la chiave pubblica. Non può recuperare una chiave segreta persa.
* Ritirare una chiave non protegge i dati già cifrati per essa.
* Una chiave non è una prova che il suo proprietario possa decifrare: un account che pubblica una chiave che non può usare impedisce solo a se stesso di ricevere.
* La cifratura protegge solo il payload. Chi parla con chi, quando e quanto resta visibile on-chain.

## Cosa è stato testato {#tested}

Il 21 dic 2026, sulla testnet `qorechain-diana`, da un account di test finanziato:

* Generazione della coppia di chiavi con `gen-kem-key` (chiave pubblica di 1.568 byte; una seconda esecuzione con lo stesso nome si rifiuta di sovrascrivere). Le transazioni non firmate `register-kem-key` e `remove-kem-key` costruite con `--generate-only`.
* Firmato con l'SDK TypeScript (ibrido): registrazione all'altezza 12.210.268 (tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), la query ha restituito la chiave, sostituzione con una seconda chiave all'altezza 12.210.270 (tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), la query ha restituito la seconda chiave, rimozione all'altezza 12.210.273 (tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* La pubblicazione della stessa chiave di nuovo, e la rimozione senza nulla di pubblicato, sono state rifiutate con i messaggi dei codici 253 e 252.
* Letture REST, CLI e `qor_getKEMKey`; letture delle funzionalità di protocollo su entrambe le reti; gli esempi locali di `@qorechain/pqc` e `@qorechain/qoreseal`.

Non testati: il percorso di trasmissione `cosign` della CLI per questi messaggi, il flusso multisig e i codici di errore 250, 251, 254 e 360.
