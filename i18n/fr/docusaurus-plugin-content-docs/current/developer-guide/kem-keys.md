---
slug: /developer-guide/kem-keys
title: Registre de clés ML-KEM
sidebar_label: Registre de clés ML-KEM
---

# Registre de clés ML-KEM {#kem-registry}

Le registre de clés ML-KEM permet à un compte de publier on-chain une **clé de chiffrement publique**. Tout le monde peut la lire et chiffrer des données pour le compte. Seul le détenteur de la clé secrète correspondante peut lire ces données.

La chaîne ne stocke que la clé publique. La clé secrète reste chez vous.

## À quoi cela sert {#purpose}

* Les autres peuvent chiffrer des données pour votre compte sans canal annexe pour vous demander d'abord une clé.
* Les applications construites sur le paquet [QoreSeal](#qoreseal) l'utilisent pour chiffrer pour un compte avec ML-KEM-1024.
* La clé n'est **pas** une clé de signature. Votre compte continue de signer avec sa clé ML-DSA-87 (voir [Signature post-quantique](/developer-guide/post-quantum-signing)).

## Où c'est actif {#liveness}

| Élément | Mainnet (`qorechain-vladi`) | Testnet (`qorechain-diana`) |
| --- | --- | --- |
| Enregistrer, remplacer, retirer une clé par compte (`pqc-kem-registry`) | Actif. La fonctionnalité était déjà activée à la lecture du 21 déc. 2026, avant la mise à niveau v3.3.0. | Actif |
| Comptes multisig détenant une clé (`pqc-multisig-kem-key`) | Actif avec la mise à niveau v3.3.0 (non activé sur le mainnet à la lecture du 21 déc. 2026) | Actif |

Vérifiez les deux vous-même :

```bash
curl -s https://api.qore.host/qorechain/pqc/v1/protocol_features
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features
```

Cherchez `pqc-kem-registry` et `pqc-multisig-kem-key` avec `"enabled":true`.

## Fonctionnement {#how}

Chaque compte a au plus une clé publiée. Trois actions :

| Action | Message | Effet |
| --- | --- | --- |
| Publier | `MsgRegisterKEMKey` | Stocke la clé. |
| Remplacer | `MsgRegisterKEMKey` de nouveau | Remplace la clé publiée. La réponse contient `replaced: true`. |
| Retirer | `MsgRemoveKEMKey` | Supprime la clé, afin que les nouveaux expéditeurs ne puissent pas la trouver. |

Retirer la clé ne rend pas illisibles pour vous les données déjà chiffrées pour cette clé. Quiconque détient la clé secrète peut encore les lire.

Les deux messages exigent la **signature hybride** du compte (secp256k1 classique plus ML-DSA-87). Le compte doit déjà détenir une clé de signature post-quantique enregistrée (voir [Enregistrement de clé](/developer-guide/key-registration)). Un compte sans clé ne peut pas publier de clé KEM.

## Champs des messages {#fields}

`/qorechain.pqc.v1.MsgRegisterKEMKey` :

| Champ | Type | Signification |
| --- | --- | --- |
| `sender` | string | L'adresse du compte (bech32). |
| `algorithm_id` | uint32 | L'algorithme d'encapsulation de clé. ML-KEM-1024 vaut `2`. |
| `public_key` | bytes | La clé d'encapsulation exactement telle que l'encode FIPS 203. 1,568 octets pour ML-KEM-1024. |

La réponse a un seul champ, `replaced` (bool) : indique si une clé antérieure a été remplacée.

`/qorechain.pqc.v1.MsgRemoveKEMKey` :

| Champ | Type | Signification |
| --- | --- | --- |
| `sender` | string | L'adresse du compte (bech32). |

## Taille de la clé et contrôles {#validation}

Une clé publique ML-KEM-1024 fait **1,568 octets**. La chaîne refuse une clé de mauvaise taille, une clé vide et les clés faibles. Un identifiant d'algorithme de signature est refusé aussi : les clés de signature passent par `register-key-v2`.

## Utiliser la CLI {#cli}

Les commandes ci-dessous proviennent de `qorechaind tx pqc --help` et de l'aide propre à chaque commande. Les flux d'enregistrement et de retrait ci-dessous ont été vérifiés jusqu'à la transaction non signée (voir [Ce qui a été testé](#tested)).

1. Générez une paire de clés. La clé secrète est écrite dans `<home>/pqc/<name>.mlkem1024` (mode 0600) et la clé publique à côté, sous `<name>.mlkem1024.pub`. La commande affiche la clé publique en hexadécimal et refuse d'écraser une clé existante.

   ```bash
   qorechaind tx pqc gen-kem-key inbox
   ```

   Sauvegardez la clé secrète. La perdre revient à perdre l'accès à tout ce qui a été chiffré pour la clé publiée.

2. Construisez l'enregistrement sous forme de transaction non signée, puis ajoutez la signature hybride avec `cosign` et diffusez-la. `--pqc-key` est le nom de votre clé ML-DSA-87 créée avec `tx pqc gen-key`.

   ```bash
   qorechaind tx pqc register-kem-key --kem-key inbox --from me --generate-only > kem.json
   qorechaind tx pqc cosign kem.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

   `register-kem-key` accepte aussi la clé publique en argument hexadécimal à la place de `--kem-key`. L'indicateur `--algorithm` vaut `mlkem1024` par défaut.

3. Relisez-la (n'importe quelle adresse, aucune signature nécessaire) :

   ```bash
   qorechaind query pqc kem-key <address> --node https://rpc-testnet.qore.host:443
   ```

4. Pour remplacer la clé, générez une nouvelle paire sous un nouveau nom et relancez l'étape 2.

5. Pour la retirer :

   ```bash
   qorechaind tx pqc remove-kem-key --from me --generate-only > rm.json
   qorechaind tx pqc cosign rm.json --from me --pqc-key me-mldsa --chain-id qorechain-diana --node https://rpc-testnet.qore.host:443
   ```

Envoyer une transaction simple (signée uniquement de façon classique) ne fonctionne pas : les deux messages exigent la signature hybride, et ils ne font pas partie de l'ensemble réservé à l'enregistrement qu'un compte sans clé peut envoyer.

## Lire une clé (requête) {#query}

La même réponse est disponible de quatre façons. L'adresse est en bech32 (`qor1...`) ou en hexadécimal `0x`.

| Interface | Requête |
| --- | --- |
| REST | `GET /qorechain/pqc/v1/kem/{address}` |
| gRPC | `qorechain.pqc.v1.Query/KEMKey` |
| CLI | `qorechaind query pqc kem-key <address>` |
| JSON-RPC (endpoint EVM) | `qor_getKEMKey` avec l'adresse comme seul paramètre |

REST sur le testnet, pour une adresse qui n'a rien publié :

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/kem/qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
# {"found":false,"key":null}
```

Quand une clé existe, la réponse est `found: true` et un objet `key` avec `address`, `algorithm_id`, `algorithm_name`, `public_key` (base64 en REST) et `registered_height` (la hauteur de l'enregistrement qui a publié la clé actuelle ; un remplacement la réinitialise). Une adresse mal formée renvoie HTTP 400.

La méthode JSON-RPC répond sur l'endpoint EVM avec la clé en hexadécimal `0x` :

```bash
curl -s -X POST https://evm-testnet.qore.host -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"qor_getKEMKey","params":["qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"]}'
# {"jsonrpc":"2.0","id":1,"result":{"address":"qor1wz64...","found":false}}
```

## Comptes multisig {#multisig}

Un compte multisig post-quantique peut aussi détenir une clé KEM. La fonctionnalité du protocole est `pqc-multisig-kem-key`. Les deux mêmes messages sont utilisés, signés par la propre signature k-sur-n du multisig : au moins k membres sur la couche classique et au moins k sur la couche post-quantique, les mêmes membres sur les deux. Un seul membre ne peut pas publier, remplacer ni retirer la clé. Le multisig doit d'abord avoir enregistré son ensemble de membres post-quantiques avec `tx pqc multisig-register`.

Les étapes CLI sont le flux multisig de `qorechaind tx pqc` :

1. Construisez le message depuis le multisig : `register-kem-key --kem-key <name> --from <multisig> --generate-only`.
2. Chaque membre post-quantique lance `multisig-sign`, et les signatures sont réunies avec `multisig-combine`.
3. Les membres classiques lancent chacun `multisig-classical-sign`, et `multisig-assemble` diffuse le résultat.

Ces commandes existent dans l'aide de la CLI. Cette séquence pour un message KEM **n'a pas été exécutée** sur le testnet (voir [Ce qui a été testé](#tested)).

Modèle de confiance : la chaîne enregistre quelle clé le seuil a publiée. Elle ne peut pas répartir le déchiffrement. ML-KEM a une seule clé secrète, et quiconque la détient lit tout ce qui est chiffré pour le multisig. Les membres décident comment ce secret est détenu (un dépositaire, des parts, ou un service à seuil). Les expéditeurs doivent considérer que les données chiffrées pour un multisig sont lisibles par quiconque détient ce secret. Quand la garde change, le seuil publie une nouvelle clé. Les données chiffrées pour l'ancienne clé restent lisibles par son détenteur.

## Gas et frais {#gas}

Les deux messages sont des transactions ordinaires. La limite de gas par défaut de la CLI est 200,000 et les frais suivent les règles normales de prix du gas (voir [Paramètres de la chaîne](/appendix/chain-parameters)). Gas utilisé sur le testnet le 21 déc. 2026, avec une signature hybride : enregistrement 247,040, remplacement 253,670, retrait 168,208 (ces valeurs incluent la vérification de signature). Utilisez `--gas auto` ou `--dry-run` pour estimer pour votre compte.

## Erreurs {#errors}

Codespace `pqc`. Ce sont les codes qu'un message KEM peut renvoyer, d'après les enregistrements d'erreurs du module. Les codes 252 et 253 ont été vus sur le testnet comme des refus à la simulation (voir [Ce qui a été testé](#tested)) ; les autres n'ont pas été déclenchés.

| Code | Message | Quand |
| --- | --- | --- |
| 250 | the KEM key registry is not enabled on this chain yet | La fonctionnalité `pqc-kem-registry` est désactivée. |
| 251 | invalid KEM public key | Mauvaise taille, vide, ou clé faible. |
| 252 | no KEM key published for this account | `MsgRemoveKEMKey` alors que rien n'est publié. |
| 253 | this KEM key is already published for this account | Publication de la même clé une seconde fois. |
| 254 | publishing a KEM key needs a registered post-quantum signature key | L'expéditeur n'a pas de clé de signature (ou est un multisig avant `pqc-multisig-kem-key`). |
| 360 | the multisig did not make this statement with its own k-of-n signature on both layers | Le message KEM d'un multisig n'est pas signé par k membres sur les deux couches. |

Un message est aussi refusé à l'intérieur d'un authz grant : seul le compte lui-même gère sa clé.

## Depuis TypeScript {#sdk}

Avec `@qorechain/sdk` 0.16.1 (la clé du compte doit déjà être enregistrée, par exemple avec `ensurePqcRegistered`) :

```js
import { msg, fetchKemKey } from "@qorechain/sdk";

// tx: a TxClient connected with the account's pqcKeypair (hybrid signing)
await tx.signAndBroadcast([msg.pqc.registerKemKey({ sender, publicKey })], "auto");
await tx.signAndBroadcast([msg.pqc.removeKemKey({ sender })], "auto");
const found = await fetchKemKey({ rest: "https://api-testnet.qore.host", address: sender });
```

`registerKemKey` utilise ML-KEM-1024 par défaut et vérifie la clé avant l'envoi. Les autres langages du SDK ont les mêmes messages et une fonction de lecture (Python `qorsdk.kem.fetch_kem_key`, Go `messages.NewRegisterKEMKey`, Rust `msg::pqc::register_kem_key`, Java `KemRegistry.registerKemKey`). Pour un multisig, utilisez le même message avec `sender` défini sur le compte multisig, signé par la voie hybride multi-signataires.

## Pour les dApps : trouver une clé et chiffrer pour elle {#dapps}

1. Lisez la clé du destinataire avec la route REST ou `qor_getKEMKey`. Si `found` vaut false, le destinataire n'en a pas publié.
2. Décodez `public_key` (base64 en REST, hexadécimal `0x` en JSON-RPC) en octets. Vérifiez que la longueur est 1,568.
3. Encapsulez vers elle, puis utilisez le secret partagé de 32 octets comme clé de votre chiffrement symétrique. Envoyez le texte chiffré (1,568 octets) avec votre message.
4. Le destinataire décapsule avec la clé secrète et obtient le même secret partagé.

Un exemple local avec `@qorechain/pqc` 0.2.5, exécuté le 21 déc. 2026 :

```js
import { mlkem1024 } from "@qorechain/pqc";

const { publicKey, secretKey } = mlkem1024.keygen();   // publish publicKey; keep secretKey
const { cipherText, sharedSecret } = mlkem1024.encapsulate(publicKey);
const again = mlkem1024.decapsulate(secretKey, cipherText);  // note the argument order
console.log(publicKey.length, cipherText.length, sharedSecret.length); // 1568 1568 32
console.log(Buffer.from(again).equals(Buffer.from(sharedSecret)));     // true
```

Le secret partagé est une clé, pas un message. Ne l'envoyez pas, et dérivez-en une clé de chiffrement avec une vraie fonction de dérivation de clé.

### QoreSeal {#qoreseal}

`@qorechain/qoreseal` (version 0.2.1 sur npm lors de la vérification) fait cela pour vous : ML-KEM-1024 avec un mode hybride X25519, des enveloppes multi-destinataires, et des fonctions pour lire le registre (`@qorechain/qoreseal/network`). Un aller-retour local de scellement et d'ouverture, exécuté le 21 déc. 2026 :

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

Seule la charge utile est confidentielle. Les adresses, les montants, l'horodatage et les tailles restent publics. Le paquet indique que sa construction attend une revue externe avant la 1.0. Lisez son README avant de vous y fier.

## QoreX 1.2.9 : fenêtre de clé ML-KEM {#qorex}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

QoreX 1.2.9 (application iOS et Android), 0.4.9 (extension Chrome et Firefox) et 1.8.6 (Safari) peuvent publier, remplacer et retirer une clé ML-KEM-1024 pour votre compte. Le registre de clés ML-KEM est actif sur le mainnet depuis la v3.2.5 ; les comptes multisig peuvent détenir une clé KEM à partir de la v3.3.0. Voir aussi [Nouveautés de QoreX 1.2.9](/qorex/whats-new-129).

La clé est une clé de chiffrement publique. Les autres l'utilisent pour envoyer au compte des données que seul son propriétaire peut ouvrir. Elle ne signe rien et ne peut pas déplacer de fonds.

### Comment QoreX crée la clé {#qorex-derivation}

QoreX crée la clé à partir de votre phrase de récupération, de sorte que rien de secret n'est stocké nulle part et qu'il n'y a pas de sauvegarde séparée. Voici la règle qu'utilise QoreX :

```text
seed64 = SHAKE-256( "qorechain-kem-v1"
                    || u8 length of addr
                    || addr
                    || u32 big-endian generation
                    || BIP-39 seed )            -> 64 bytes
(encapsulation key, decapsulation key) = ML-KEM-1024 key generation with d || z = seed64 (FIPS 203)
```

* `addr` correspond aux octets de l'adresse du compte (les octets décodés en bech32 de l'adresse `qor1`, pas le texte).
* La seed BIP-39 est la seed standard de la phrase de récupération (phrase sous forme canonique : NFKD, espaces simples, minuscules), avec une passphrase vide.
* `generation` vaut 0 pour la première clé et augmente de un à chaque remplacement. Elle n'est pas stockée on-chain. Un lecteur recalcule les générations 0 à 63 et garde celle qui est égale à la clé publiée.
* Le niveau est ML-KEM-1024 (identifiant d'algorithme `2`), clé publique de 1,568 octets.

**Vecteur de test.** La phrase de test BIP-39 publique (le mot `abandon` 23 fois, puis `art`, passphrase vide) avec son premier compte natif, `qor1r5v5srda7xfth3hn2s26txvrcrntldju0qscza` (coin type 118, chemin `m/44'/118'/0'/0/0`), donne :

| Génération | 16 premiers octets de `seed64` | 16 premiers octets de la clé publique | SHA-256 de la clé publique de 1,568 octets |
| --- | --- | --- | --- |
| 0 | `b96f9364b77d3c85b8f2b3874b6d6965` | `0c692784142e51b402bc87c3d1257ebc` | `3c98b9fc08ce8d79ce2a2d1be4b3128bc6b80b238a12f09935d92567d4ff80c2` |
| 1 | `2694b4ee04bdd0c3c5d9f8077a933420` | `2f936cd9ea134999c571e53890f18eee` | `b1d1f3612d4e5992bf2e7e0663e71fbd7eca5a17c8eee0946a417755a03ab4b6` |

N'utilisez jamais cette phrase pour un vrai compte. Reproduit le 21 décembre 2026 avec `@noble/hashes`, `@scure/bip39` et `@noble/post-quantum` (`ml_kem1024.keygen(seed64)`) :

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

C'est la règle de QoreX. D'autres outils peuvent aujourd'hui dériver les clés autrement, une clé créée par un autre outil n'est donc pas la même clé. Si vous avez besoin de la même clé en dehors de QoreX, utilisez le flux de récupération de QoreX (restaurez la même phrase de récupération dans QoreX) ou suivez exactement la règle ci-dessus.

### Publier, remplacer, retirer {#qorex-flow}

Dans l'extension, ouvrez **Encryption key (ML-KEM)** depuis l'écran d'accueil. Dans l'application, ouvrez l'écran **Security** ; la section de la clé s'affiche lorsque la clé post-quantique du compte est enregistrée. L'écran explique la clé et lit le réseau.

1. **Publier.** Sans clé, l'écran affiche « No encryption key is published for this account. » Appuyez sur **Publish key**. Le bouton devient **Tap again to confirm**. Le second appui signe et envoie. L'application demande aussi Face ID ou votre empreinte digitale.

   ![L'écran de l'extension sans clé publiée](/img/qorex/qorex-kem-1-no-key.png)

   ![Le même écran après le premier appui, affichant Tap again to confirm](/img/qorex/qorex-kem-2-confirm.png)

2. **Terminé.** L'écran affiche « Published. Network fee: X. » Il indique ensuite que la clé est publiée, avec la hauteur de bloc, et propose **Replace key** et **Withdraw key**. Mesuré sur le testnet, la publication coûte environ 0.048 QOR.

   ![L'écran de l'extension après la publication](/img/qorex/qorex-kem-3-published.png)

3. **Remplacer.** Publie la clé suivante (génération suivante). Mêmes deux appuis.

4. **Retirer.** Supprime la clé du registre. QoreX affiche « Withdrawn. Network fee: X. Data already sent to the old key can still be opened with your recovery phrase. »

   ![L'écran de l'extension après le retrait](/img/qorex/qorex-kem-4-withdrawn.png)

Les captures d'écran proviennent de l'extension sur le testnet (la bannière orange signale des tokens de test).

Si le compte détient une clé ML-KEM que cette phrase de récupération n'a pas créée, l'extension affiche : « This account has an ML-KEM key that was not made from this recovery phrase. Replacing it publishes yours. »

Si vous faites une rotation de votre clé de signature post-quantique alors qu'une clé ML-KEM est encore publiée, QoreX affiche : « Your ML-KEM encryption key is still published. If you rotated because of a possible leak, replace or withdraw it too. »

### Erreurs {#qorex-errors}

Les erreurs s'affichent sous le texte et rien n'est envoyé. Les cas sont : pas de QOR pour les frais (« This account has no QOR on this network yet, so it cannot pay the network fee. »), le réseau est injoignable, ou le réseau refuse le message (affiché en termes simples).

### Limites dans QoreX 1.2.9 {#qorex-limits}

* Les comptes Ledger et multisig n'ont pas d'écran ML-KEM dans la 1.2.9.
* Retirer la clé ne rend pas illisibles les données déjà envoyées à l'ancienne clé : votre phrase de récupération peut toujours les ouvrir.

## Limites {#limits}

* Une clé par compte. Un nouvel enregistrement remplace l'ancien.
* La chaîne ne stocke que la clé publique. Elle ne peut pas récupérer une clé secrète perdue.
* Retirer une clé ne protège pas les données déjà chiffrées pour elle.
* Une clé n'est pas la preuve que son propriétaire peut déchiffrer : un compte qui publie une clé qu'il ne peut pas utiliser s'empêche seulement lui-même de recevoir.
* Le chiffrement ne protège que la charge utile. Qui parle à qui, quand et en quelle quantité reste visible on-chain.

## Ce qui a été testé {#tested}

Le 21 déc. 2026, sur le testnet `qorechain-diana`, depuis un compte de test approvisionné :

* Génération de paire de clés avec `gen-kem-key` (clé publique de 1,568 octets ; une seconde exécution avec le même nom refuse d'écraser). Les transactions non signées `register-kem-key` et `remove-kem-key` construites avec `--generate-only`.
* Signé avec le SDK TypeScript (hybride) : enregistrement à la hauteur 12,210,268 (tx `CF096983B80E0357583459A7524AB8B11B28FF9941059C3D1034AA50810193DB`), la requête a renvoyé la clé, remplacement par une seconde clé à la hauteur 12,210,270 (tx `2210B3639533C5AB80B7D33E4AC0760194D95B4D81FC8D8CD0AB548D8A95913F`), la requête a renvoyé la seconde clé, retrait à la hauteur 12,210,273 (tx `FF637FFD5E7C31A85D1126DA75D6B8D71A6B1C46EFC5F0382FA698406C84CDA6`).
* Publier de nouveau la même clé, et retirer alors que rien n'est publié, ont été refusés avec les messages des codes 253 et 252.
* Lectures REST, CLI et `qor_getKEMKey` ; lectures des fonctionnalités du protocole sur les deux réseaux ; les exemples locaux `@qorechain/pqc` et `@qorechain/qoreseal`.

Non testé : le chemin de diffusion `cosign` de la CLI pour ces messages, le flux multisig, et les codes d'erreur 250, 251, 254 et 360.
