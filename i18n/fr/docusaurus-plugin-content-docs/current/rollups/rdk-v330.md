---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 et v3.3.0"
sidebar_label: "RDK pour la v3.3.0"
sidebar_position: 12
---

# RDK 0.10.0 et v3.3.0

QoreChain v3.3.0 change quatre choses pour celles et ceux qui construisent des rollups avec le RDK : un nouveau compte enregistre sa clé post-quantique avec une preuve de possession avant toute autre action, les frais ont une valeur par défaut dans chaque kit, les rollups basés (based) peuvent verser des récompenses de batch aux prouveurs et aux proposeurs, et un contrat Solidity peut demander à être rappelé entre VM. Le RDK 0.10.0 est la version du kit qui prend en charge ces quatre points. Cette page explique ce qui a changé, comment l'utiliser et où chaque élément est actif.

:::note Où la v3.3.0 est active

* **Mainnet `qorechain-vladi`** : la v3.3.0 est appliquée à la hauteur 4,881,500 (mise à jour par gouvernance). La preuve de possession, la signature hybride et la fonction de rappel entre VM font partie de cette mise à jour.
* **Testnet `qorechain-diana`** : la v3.3.0 fonctionne depuis des semaines, et les vérifications de cette page ont été lues sur ce réseau le 21 décembre 2026.
* **Appels entre VM sur le mainnet** : intégrés à la v3.3.0, ils s'ouvrent progressivement sur le mainnet par la gouvernance. Voir [Appels entre VM avec rappel](#callback).

:::

## Ce qui change en un coup d'œil {#at-a-glance}

| Domaine | Comportement à partir de la v3.3.0 |
| --- | --- |
| Enregistrement de clé | Un nouveau compte ne peut envoyer que `MsgRegisterPQCKeyV2`, qui porte une preuve de possession. Les kits l'envoient dans une transaction à part avant la première transaction réelle. |
| Refus | Codes nouveaux ou plus clairs : pqc 8, pqc 20, pqc 231 et sdk 13. |
| Frais | Le prix minimal du gas est de 0.1 uqor par gas. Un appel qui n'indique aucun frais est simulé et chiffré par le kit. |
| Récompenses de batch | Un rollup basé peut verser une part des frais de données au compte qui s'est engagé sur un batch avant sa soumission. |
| Rappel entre VM | `executeCrossVMCallWithCallback(uint8,string,bytes)`, sélecteur `0xe152b7a0`. |
| Contrôles de clé | Le kit refuse localement une clé post-quantique entièrement nulle, et la chaîne refuse aussi une clé entièrement nulle (les clés faibles sont refusées). |

## Installer le RDK 0.10.0 {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| Langage | Paquet | État de la 0.10.0 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | En ligne |
| Python | `qorechain-rdk` | En ligne |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | En ligne (`v0.10.0`) |
| Rust | `qorechain-rdk` | En ligne |
| Java | `io.github.qorechain:qorechain-rdk` | La 0.9.1 est sur Maven Central pour l'instant ; la 0.10.0 arrive début janvier |

Vérifié sur les registres le 22 décembre 2026. La ligne Java ci-dessus n'installe la 0.10.0 que lorsqu'elle sera sur Maven Central (début janvier) ; d'ici là, utilisez la 0.9.1. Les kits pour la v3.3.0 ont besoin du SDK dans la série 0.10.x (TypeScript `^0.10.0`) et de `qorechain-pqc` 0.2.x. Les projets créés par `create-qorechain-rollup` 0.10.0 dépendent de `@qorechain/rdk` `^0.10.0`. Les notes de version sont sur [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

## Enregistrer d'abord la clé, avec une preuve de possession {#registration}

À partir de la v3.3.0, un compte sans clé post-quantique ne peut envoyer qu'une seule chose : `MsgRegisterPQCKeyV2`, qui porte une preuve de possession (la signature de la clé elle-même sur l'identifiant de chaîne et le compte). Tout autre message de ce compte est refusé tant que la clé n'est pas enregistrée. Les kits s'en chargent pour vous : quand le compte n'a pas de clé sur la chaîne, ils construisent l'enregistrement avec sa preuve et l'envoient dans une transaction à part, puis envoient votre première transaction réelle. Une clé déjà enregistrée est utilisée telle quelle.

Le guide d'enregistrement de clé donne le déroulement complet, le format de la preuve et le pas à pas pour chaque erreur : [Enregistrement de clé](/developer-guide/key-registration). Les règles de signature sont dans [Signature post-quantique](/developer-guide/post-quantum-signing).

Refus que vous pouvez rencontrer, avec leur sens exact :

| Code | Signification | Que faire |
| --- | --- | --- |
| pqc 231 | La preuve de possession est absente ou ne se vérifie pas. Une preuve absente est refusée en CheckTx sans frais ; une preuve invalide qui arrive dans un bloc coûte les frais. | Signez la preuve avec la clé enregistrée, sur l'identifiant de chaîne et le compte. |
| pqc 8 | Le compte n'a pas encore de clé post-quantique, il ne peut donc envoyer que son enregistrement de clé (la chaîne indique "classical fallback not allowed"). Refusé avant l'inclusion, sans frais. | Enregistrez d'abord la clé. |
| pqc 20 | Le compte a une clé, donc chaque transaction exige la signature hybride (la chaîne indique "hybrid PQC signature required"). Refusé avant l'inclusion, sans frais. | Signez avec la clé post-quantique et la clé classique. |
| sdk 13 | Les frais sont inférieurs au prix minimal du gas de 0.1 uqor par gas. Refusé avant l'inclusion, rien n'est prélevé. | Augmentez les frais, ou laissez le kit les chiffrer. |
| pqc 7 | La clé est déjà enregistrée. Acceptée quand la clé sur la chaîne est celle du compte ; sinon utilisez `MsgRotatePQCKey`. | Rien, ou effectuez une rotation volontaire. |

Chaque kit décode un refus à la simulation en un code, un type, un message et une indication. Rien n'est envoyé quand la simulation est refusée.

## Frais par défaut {#fees}

La chaîne impose un prix minimal du gas de 0.1 uqor par gas. C'est un réglage du nœud sur les deux réseaux. Sur le testnet, `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` a renvoyé `minimum_gas_price` `0.100000000000000000uqor` le 21 décembre 2026. Lisez-le sur le nœud que vous utilisez au lieu de l'écrire en dur.

Quand un appel n'indique aucun frais, les cinq kits font la même chose :

1. Simuler la transaction.
2. Payer le gas estimé multiplié par 1.4, au prix minimal du gas.
3. Si le nœud ne donne aucune estimation, se rabattre sur 200000 de gas. C'est souvent trop peu (un dépôt hybride en demande plus), donc la transaction manque de gas et les frais sont quand même payés. Indiquez vous-même des frais quand la simulation n'est pas disponible.

En TypeScript, c'est `fee: "auto"`, et c'est la valeur par défaut. Python, Go, Rust et Java ont obtenu le même comportement dans la 0.10.0. Vous pouvez toujours passer vos propres frais.

Le module de rollup a ses propres paramètres, qui sont publics. Lisez-les en direct : `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. Ils comprennent les frais de données publiées par octet, la caution minimale du soumissionnaire et les réglages de récompense de batch ci-dessous.

## Récompenses de batch pour les rollups basés {#batch-rewards}

Un rollup basé est un rollup dont la chaîne ordonne les transactions (voir [Le RDK sur la v3.2.8](/rollups/rdk-v328)). À partir de la v3.3.0, un tel rollup conserve une partie des frais de données de chaque publication pour les batches qui la consomment. La part du prouveur va à un prouveur sur un rollup zk. La part du proposeur va au proposeur sur tout autre rollup.

Sur le testnet, `GET /qorechain/rdk/v1/params` a renvoyé ceci le 21 décembre 2026 :

| Paramètre | Valeur lue | Signification |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | Part du prouveur, en points de base (10 %). |
| `proposer_reward_bps` | 1000 | Part du proposeur, en points de base (10 %). |
| `batch_rewards_off` | false | Les récompenses sont activées. |
| `batch_reward_commit_ttl_blocks` | 1200 | Nombre de blocs avant l'expiration d'un engagement. |

Ne les écrivez pas en dur. Lisez-les sur le nœud que vous utilisez. Si `batch_rewards_off` vaut true, la chaîne refuse les messages de récompense avec rdk 56.

### Fonctionnement {#batch-rewards-flow}

1. **Engagement.** Le compte qui veut être payé envoie `MsgCommitBatchReward`, avec un engagement portant sur l'identifiant de chaîne, le contenu complet du batch et sa propre adresse.
2. **Soumission.** Dans un bloc ultérieur, le batch est soumis avec `reward_to` fixé à ce compte. La chaîne vérifie l'engagement par rapport au batch tel que soumis.
3. **Paiement.** Quand le batch est final, la récompense va à `reward_to`.
4. **Réclamation, si besoin.** Un batch soumis sans `reward_to` est réclamé une seule fois, une fois final, avec `MsgClaimBatchReward` par le compte engagé.

Deux règles s'appliquent à l'engagement en même temps :

* il doit désigner un indice de batch compris entre le suivant et 15 plus loin (suivant à suivant+15) ;
* il expire après `batch_reward_commit_ttl_blocks` blocs, lus dans les paramètres. Les engagements expirés sont élagués quelques-uns par bloc.

Comme l'engagement couvre le contenu du batch, personne ne peut copier un batch en attente dans le mempool et prendre sa récompense. Un batch sur lequel personne ne s'est engagé se règle comme d'habitude et ne paie personne.

| Code | Signification | Que faire |
| --- | --- | --- |
| rdk 56 | Les récompenses de batch ne sont pas activées à cette hauteur. | Attendez que le réseau les active. |
| rdk 57 | Engagement de récompense de batch invalide. | Engagez-vous dans un bloc antérieur, sur un indice au plus 15 plus loin, pour le batch exactement tel qu'il sera soumis. |
| rdk 58 | La récompense ne peut pas être réclamée, car le bénéficiaire a été lié à la soumission et le batch est final. | Seul le compte engagé réclame, une seule fois, et seulement quand la soumission n'a pas désigné de bénéficiaire. |

## Exemples minimaux {#examples}

Ils montrent la forme d'un appel avec les kits 0.10.0. Le même flux a été exécuté sur le testnet le 20 décembre 2026 avec la version 0.10.0 dans les cinq langages (voir [Exécuté sur le testnet](#evidence)).

TypeScript, l'enregistrement de clé avec sa preuve d'abord, puis un batch avec `rewardTo` :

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

Python :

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

Gardez la phrase mnémonique et la clé post-quantique dans des variables d'environnement ou un magasin de clés, jamais dans le fichier source.

## Appels entre VM avec rappel {#callback}

Un contrat qui doit être rappelé après un appel entre VM utilise `executeCrossVMCallWithCallback(uint8,string,bytes)` (sélecteur `0xe152b7a0`) au lieu de l'appel simple `executeCrossVMCall`. Les arguments et la réponse sont les mêmes. Un tel contrat doit être écrit pour supporter la réentrance. L'appel simple est inchangé. En TypeScript, encodez-le avec `encodeCrossVmCalldata({ ..., callback: true })`. Ne positionnez jamais le bit 0x80 sur la VM cible pour demander un rappel : la chaîne refuse cette cible.

Où c'est actif : sur le testnet dès maintenant. Sur le mainnet, c'est intégré à la v3.3.0 et cela s'ouvre progressivement par la gouvernance. Le guide complet du contrat, avec une transaction exécutée, est [Appels entre VM avec rappel](/developer-guide/cross-vm-callback). Les aides du RDK pour les appels simples sont sur [Multi-VM](/rollups/multi-vm).

## Aussi dans la 0.10.0 {#also}

* **Renvoi sûr** après une issue de diffusion inconnue (`checkBeforeResend`) : le kit recherche la transaction avant de l'envoyer à nouveau.
* **Burn à la création d'un rollup** : le kit lit l'événement de burn sous ses deux formes. À partir de la hauteur mainnet 4,881,500, l'événement porte `rollup_id` ; les blocs plus anciens ne le portent pas.
* **Reçus de règlement** pour les batches qui ne sont pas encore finaux. Voir [Reçus de règlement](/rollups/settlement-receipts).

## Exécuté sur le testnet {#evidence}

Sur le testnet `qorechain-diana`, le 20 décembre 2026, l'enregistrement de clé avec preuve a été exécuté dans les cinq langages avec la version 0.10.0. L'enregistrement et le premier dépôt ont chacun renvoyé le code 0 (préfixe et suffixe du hash, hauteur de bloc) :

| Langage | Enregistrement | Dépôt |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

Un batch avec `reward_to` a été engagé (E10FF1E3…5826 @12,210,203) et soumis (B432759C…8408 @12,210,207), avec une réclamation de récompense de 7577 uqor. Le burn de création du rollup (7D7AFC7B…8DEC @12,210,182) porte `rollup_id`. L'exécution Java a utilisé la version 0.10.0 ; la publication sur Maven Central suit début janvier.

## Limites {#limits}

* Java sur Maven Central reste en 0.9.1 jusqu'à début janvier. Vérifiez le registre avant de vous appuyer sur une version.
* Les récompenses de batch dépendent du fait que le rollup soit basé et que le réseau les ait activées (`batch_rewards_off` à false).
* Les appels entre VM ne sont pas encore ouverts sur le mainnet.
