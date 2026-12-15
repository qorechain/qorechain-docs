---
slug: /developer-guide/key-registration
title: Enregistrer et prouver votre clé post-quantique
sidebar_label: Guide d'enregistrement des clés
---

# Enregistrer et prouver votre clé post-quantique

Chaque compte qui envoie des transactions sur la voie Cosmos a besoin d'une clé post-quantique (ML-DSA-87) enregistrée on-chain. Cette page parcourt chaque point de départ : un nouveau compte, un compte qui a déjà une clé, un compte soumis à vesting ou multisig, et une clé qui ne correspond plus. Pour le fonctionnement de la signature elle-même, voir [Signature post-quantique](/developer-guide/post-quantum-signing).

:::note Quel réseau fait quoi
La **preuve de possession** (une signature de la nouvelle clé, envoyée avec l'enregistrement) est **requise sur le testnet** `qorechain-diana` (v3.3.0) et **facultative sur le mainnet** `qorechain-vladi` (v3.2.10). Envoyez-la sur les deux réseaux : elle coûte environ 46 000 gas et la même commande fonctionne partout.
:::

## Trouver votre cas {#find-your-case}

Regardez d'abord ce que la chaîne détient pour votre adresse :

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Ce que vous voyez | Que faire |
| --- | --- |
| Aucune clé enregistrée | [Enregistrer votre première clé](#first-registration) |
| Une clé, et c'est celle que détient votre portefeuille ou votre fichier de clé | Rien à enregistrer. Voir [la prouver](#prove) si `possession_proven` vaut `false` |
| Une clé, mais votre portefeuille ou votre outil en dérive une autre | [La clé ne correspond pas](#mismatch) |

Il n'est jamais nécessaire d'enregistrer une seconde fois. Un enregistrement envoyé pour un compte qui a déjà une clé est refusé (`pqc` code 7, ou code 234 s'il a été signé de façon classique). Si la clé enregistrée est la vôtre, considérez-le comme un succès et poursuivez.

## Enregistrer votre première clé {#first-registration}

Avant de commencer, le compte a besoin d'un solde de QOR dépensable pour les frais. Avec `--gas 600000`, les frais minimaux sont de 60000 uqor (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Ce premier enregistrement est la seule transaction de la voie Cosmos signée de façon classique. À partir de là, chaque transaction de la voie Cosmos est signée en mode hybride (`qorechaind tx pqc cosign`, ou un portefeuille ou un SDK qui le fait pour vous).

**Sauvegardez la clé.** Une clé créée par `gen-key` est aléatoire et n'existe que dans son fichier. Si vous voulez une clé que vous pouvez reconstruire à partir de votre mnémonique, utilisez `recover-key` au lieu de `gen-key` à l'étape 1 (voir [dérivation et récupération](/developer-guide/post-quantum-signing#key-derivation)).

QoreX et les SDK enregistrent à votre place. Dans les SDK, appelez `ensurePqcRegistered` (et ses équivalents) : elle ne fait rien lorsque votre clé est déjà enregistrée et joint la preuve lorsqu'elle enregistre. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## Comptes soumis à vesting et autres comptes qui démarrent sans clé {#keyless}

Les comptes soumis à vesting et les autres comptes qui ont été approvisionnés sans jamais envoyer de transaction n'ont aucune clé enregistrée. **Leur première transaction doit être l'enregistrement de la clé.** Toute autre chose est refusée avec `pqc` code 8 (ou code 20 si elle portait une signature post-quantique que rien ne peut vérifier).

- Les frais doivent provenir de coins **dépensables**. Les coins encore verrouillés par un calendrier de vesting ne peuvent pas payer de frais. Si tout le solde est verrouillé, envoyez d'abord un petit montant de QOR au compte, puis enregistrez.
- Enregistrez avant de prévoir de déléguer, de faire un unjail, de réclamer ou de voter. En v3.3.0, `MsgUnjail` exige aussi une clé enregistrée : l'opérateur d'un validateur emprisonné enregistre d'abord, puis fait l'unjail avec une signature hybride.

### Comptes multisig {#multisig}

Chaque membre du multisig enregistre d'abord **sa propre** clé depuis son propre compte, comme ci-dessus. Ce n'est qu'ensuite que l'ensemble de membres post-quantiques du multisig peut être enregistré. Voir [multisig de la chaîne v3.2.7](/developer-guide/post-quantum-signing#v327).

## Prouver une clé enregistrée sans preuve (v3.3.0, testnet) {#prove}

Les clés enregistrées sans preuve continuent de fonctionner. Elles affichent `possession_proven: false`. Vous pouvez en prouver une sans la modifier :

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

La commande refuse de signer si la clé locale n'est pas celle qui est enregistrée.

## La clé ne correspond pas {#mismatch}

Votre outil dérive une clé qui diffère de celle enregistrée, et chaque transaction hybride échoue (`pqc` code 21, ou une erreur de non-correspondance d'un SDK). **N'enregistrez pas à nouveau.** Faites une rotation de l'ancienne clé vers la nouvelle. Vous devez pouvoir produire l'ancienne clé.

| Pourquoi la clé diffère | L'ancienne clé est | Marche à suivre |
| --- | --- | --- |
| Enregistrée par un ancien outil qui dérivait de la seule mnémonique | la dérivation `bridge` | Faites la rotation avec `--old-derivation bridge` (ci-dessous) |
| Enregistrée à partir d'une mnémonique saisie avec des majuscules, des espaces en trop ou des caractères pleine largeur | dérivée de la phrase exactement telle que saisie | Utilisez les assistants du SDK ci-dessous ; saisissez la phrase comme elle l'a été alors |
| Enregistrée à partir d'un fichier de clé aléatoire (`gen-key`) | dans ce fichier uniquement | Signez avec ce fichier. Sans lui, la clé ne peut pas être reconstruite |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Nommez toujours vous-même `--old-derivation` (`bridge` ou `adapter`).

**Orthographe de la mnémonique.** La forme canonique d'une mnémonique est ses mots en minuscules, séparés par des espaces simples. Le `qorechaind` v3.3.0 convertit ce que vous lui donnez en cette forme : il ne peut donc pas reconstruire une clé dérivée d'une autre orthographe. Les SDK le peuvent, à partir de `[SDK VERSIONS]` : `detectPqcDerivation` indique quelle dérivation a produit la clé enregistrée (`canonical`, `raw-spelling`, `legacy` ou `unknown`), et `rotatePqcKeyMsgFromRawSpelling` construit la rotation vers la clé canonique.

:::warning La rotation révoque vos permissions déléguées (v3.3.0)
Lorsqu'un compte fait la rotation de sa clé post-quantique, **chaque autorisation authz et chaque allocation de frais qu'il a accordées, et chaque clé liée, est révoquée dans la même transaction** (testnet depuis la v3.3.0). Notez-les avant la rotation et reconfigurez-les ensuite. Faire une rotation n'est pas la même chose que le unbonding : les coins stakés ne sont pas touchés.
:::

## Refus et que faire {#refusals}

| Refus | Ce que cela signifie | Correctif |
| --- | --- | --- |
| `pqc` 8 | Aucune clé enregistrée, et la transaction n'a pas de signature post-quantique | [Enregistrer d'abord](#first-registration) |
| `pqc` 20 | Une clé enregistrée mais pas de signature post-quantique ; ou une signature d'un compte sans clé | Signez avec `cosign` ou un portefeuille compatible hybride ; s'il n'y a pas de clé, enregistrez |
| `pqc` 21 | La signature post-quantique ne s'est pas vérifiée | Voir [dépannage du code 21](/developer-guide/post-quantum-signing#code-21) ; si la clé diffère, [faites la rotation](#mismatch) |
| `pqc` 231 | La preuve de possession est absente ou ne se vérifie pas. Une preuve de possession absente est refusée avant d'entrer dans un bloc, donc aucuns frais ne sont facturés. Une preuve invalide qui atteint un bloc est refusée avec `pqc` code 231 et les frais sont facturés. | Utilisez `register-key-v2 ... --pqc-key <name>` avec la même clé, sur la même chaîne et depuis le même compte ; mettez à jour un SDK qui n'envoie aucune preuve. Ne renvoyez pas la même transaction |
| `pqc` 7 ou 234 | Le compte a déjà une clé | Rien à enregistrer ; si la clé diffère, [faites la rotation](#mismatch) |
| `pqc` 232 | Ce compte a déjà utilisé cette clé | Générez une nouvelle clé ; les clés retirées ne peuvent pas revenir |
| `abstractaccount` 11 | Une clé de portefeuille de navigateur liée a signé la mauvaise chose : un compteur périmé, ou un condensat brut là où le réseau demande l'autorisation lisible (testnet, clés MetaMask) | Lisez le compteur actuel de la clé et laissez les constructeurs du portefeuille interroger le réseau (passez `rest`), puis signez à nouveau |

## Voir aussi

- [Signature post-quantique](/developer-guide/post-quantum-signing)
- [Commandes de transaction](/cli-reference/transaction-commands)
- [Comptes et signature PQC du SDK](/sdk/concepts/accounts-pqc)
