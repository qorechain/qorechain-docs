---
slug: /developer-guide/node-operators-v328
title: "Opérateurs de nœuds : liste de contrôle v3.2.8"
sidebar_label: Opérateurs de nœuds v3.2.8
sidebar_position: 11
---

# Opérateurs de nœuds : liste de contrôle v3.2.8

:::note Les réseaux exécutent des versions plus récentes
Le mainnet `qorechain-vladi` exécute la **v3.3.0** depuis le 22 décembre 2026 (hauteur 4,881,500, proposition de gouvernance 22 ; v3.2.10 à partir du 9 décembre 2026, hauteur 4,653,500, proposition de gouvernance accélérée 21) et le testnet `qorechain-diana` exécute la **v3.3.0** depuis le 8 décembre 2026 (hauteur 11,529,500, proposition accélérée du testnet 73). Un nœud qui rejoint le réseau maintenant installe la version que le [manifeste](#manifest) indique : v3.3.0 sur les deux réseaux. Les réglages de cette page ont été introduits par la v3.2.8.
:::

La version **v3.2.8** a atteint le testnet `qorechain-diana` le 12 novembre 2026 (hauteur 9,929,500) et le mainnet `qorechain-vladi` le 18 novembre 2026 (hauteur 4,273,000, proposition de gouvernance 17). Le mainnet exécutait la v3.2.7 depuis le 12 novembre 2026 (hauteur 4,164,600, proposition de gouvernance 16). Tout ce que dit cette page s'applique aussi à un nœud mainnet ; les exemples utilisent les points de terminaison du testnet sauf indication contraire.

Cette page est la liste courte de ce qu'un opérateur de nœud vérifie et modifie pour la v3.2.8 : les bibliothèques partagées du paquet, les réglages du runtime des contrats, les nouvelles valeurs par défaut de `app.toml`, une nouvelle route REST et les étapes pour mettre à niveau un nœud encore en v3.2.7. Pour le guide complet du nœud, voir [Exécution d'un nœud](/developer-guide/running-a-node).

**Pourquoi c'est important.** La v3.2.8 exécute les contrats intelligents sur une nouvelle bibliothèque de runtime de contrats et facture la mémoire et le chargement du code qu'un appel de contrat utilise. Un nœud qui conserve l'ancien dossier de bibliothèques, ou qui tourne avec trop peu de mémoire pour les contrats, ne démarrera pas ou prendra du retard. Le reste de la liste est un petit travail de configuration.

## 1. Copier tout le dossier `lib/` {#lib-folder}

À partir de la v3.2.8, le paquet de version contient `qorechaind` et un dossier `lib/`. Le paquet v3.2.8 comporte quatre bibliothèques partagées :

| Bibliothèque | Rôle |
| --- | --- |
| `libqorepqc.so` | Vérification des signatures post-quantiques |
| `libqoresvm.so` | Runtime SVM |
| `libwasmvm.x86_64.so` | Bibliothèque de runtime de contrats en amont |
| `libwasmvmqore_v1.x86_64.so` | Nouveau dans la v3.2.8 : la bibliothèque de runtime de contrats de QoreChain |

Copiez le **dossier entier**, pas des fichiers isolés. Une ligne `COPY lib/ ...` dans un Dockerfile ou un `cp -r lib/* ...` sur un hôte bare-metal continue de fonctionner quand une version ultérieure ajoute une bibliothèque ; une liste de fichiers nommés, non.

```bash
# mainnet bundle; on the testnet use the bundle its manifest names
tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz
sudo cp qorechaind /usr/local/bin/qorechaind
sudo cp -r lib/. /opt/qorechain/lib/
```

Avant de basculer sur une version plus récente, vous pouvez vérifier une copie préparée avec l'utilisateur du nœud grâce à `LD_LIBRARY_PATH=<staged>/lib <staged>/qorechaind check-libs` (v3.2.9 et ultérieures). Remplacez `qorechaind` et l'intégralité du dossier `lib/` ; l'état du nœud est conservé.

Faites pointer le chargeur vers le dossier de destination (l'entrée `LD_LIBRARY_PATH` ou `ld.so.conf.d` que vous utilisez déjà) et redémarrez. Les commandes ci-dessus sont un modèle ; utilisez les chemins de votre propre installation.

## 2. Cache mémoire des contrats : au moins 256 MiB {#memory-cache}

Le runtime des contrats garde les contrats compilés en mémoire. Dans `app.toml`, le réglage `memory_cache_size` de la section `[wasm]` doit valoir **256 MiB ou plus** :

```toml
[wasm]
memory_cache_size = 256
```

Une valeur inférieure à 256 est relevée à 256 au démarrage du nœud, et le nœud écrit un avertissement dans son journal. Prévoyez la mémoire supplémentaire sur les petites machines.

## 3. Le dossier des contrats est désormais `<home>/wasm` {#wasm-directory}

Le code de contrat compilé se trouve désormais dans `<home>/wasm`, où `<home>` est le répertoire avec lequel vous démarrez le nœud (`--home`). Un nœud dont le code de contrat est encore à l'ancien emplacement continue de l'utiliser et écrit un avertissement. Vous pouvez déplacer le dossier quand cela vous arrange ; arrêtez d'abord le nœud.

## 4. Nouvelles valeurs par défaut de `app.toml` {#app-toml-defaults}

Un nœud initialisé avec la v3.2.8 écrit ces valeurs par défaut. Les fichiers `app.toml` existants **ne sont pas réécrits** : un nœud mis à niveau garde donc ses anciennes valeurs jusqu'à ce que vous les changiez.

| Réglage | Nouvelle valeur par défaut | Ce qu'il fait |
| --- | --- | --- |
| `simulation_gas_limit` | `50000000` | Limite de gas des transactions simulées sur ce nœud. Les portefeuilles et les SDK simulent avant d'envoyer, et cette limite élevée permet de simuler de gros appels de contrat |
| Espaces de noms `api` du JSON-RPC | `eth,net,web3` | L'espace de noms `txpool` n'est pas servi par défaut, car il publie les transactions en attente du nœud. N'ajoutez `txpool` vous-même que si vous en avez besoin |

```toml
simulation_gas_limit = 50000000

[json-rpc]
api = "eth,net,web3"
```

## 5. Limite de gas des requêtes {#query-gas-limit}

Les requêtes de contrat s'exécutent sous une limite de gas locale au nœud, contrôlée par la section `[wasm]` de `app.toml`. L'équipe de la chaîne recommande de la fixer à `0` (aucune limite) sur les validateurs :

```toml
[wasm]
query_gas_limit = 0
```

Ce réglage ne change que ce que votre propre nœud répond aux requêtes de contrat ; il ne change rien à ce que doit contenir un bloc. C'est la recommandation de l'équipe de la chaîne pour les validateurs ; un nœud qui sert des requêtes publiques peut préférer une limite finie.

## 6. Nouvelle route : `GET /qorechain/svm/v1/params` {#svm-params}

La v3.2.8 ajoute une route en lecture seule pour les paramètres du module SVM. Elle est servie par les nœuds en v3.2.8 et ultérieure (donc par les deux réseaux) et répond HTTP `501` sur un nœud qui exécute une version plus ancienne. Le 29 novembre 2026, les paramètres du mainnet indiquaient `enabled` `false` : la lane SVM est désactivée sur le mainnet. Sur le testnet, elle est ouverte.

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
```

Réponse du testnet le 12 novembre 2026 :

```json
{"params":{"max_program_size":"10485760","max_account_data_size":"10485760","compute_budget_max":"1400000","lamports_per_byte":"3480","rent_exemption_multi":"2.000000000000000000","enabled":false,"svm_slot_offset":"0","default_sig_scheme":0,"max_cpi":4,"max_custody_uqor":"10000000000","max_custody_hard_uqor":"1000000000000","max_account_excess_uqor":"10000000000"}}
```

| Champ | Signification |
| --- | --- |
| `enabled` | Indique si la voie de transactions SVM est ouverte. La réponse du 12 novembre ci-dessus montre `false`, lue avant que la proposition de gouvernance 37 ne rouvre la voie sur le testnet. Elle est ouverte sur le testnet et fermée sur le mainnet |
| `max_program_size`, `max_account_data_size` | Limites de taille en octets (10,485,760 chacune) |
| `compute_budget_max` | Plus grand budget de calcul qu'une transaction peut demander (1,400,000) |
| `lamports_per_byte`, `rent_exemption_multi` | Paramètres du prix de stockage |
| `svm_slot_offset`, `default_sig_scheme`, `max_cpi` | Décalage de numérotation des slots, schéma de signature par défaut et limite de profondeur des appels entre programmes |
| `max_custody_uqor`, `max_custody_hard_uqor`, `max_account_excess_uqor` | Limites du QOR natif qu'un compte SVM peut détenir, en uqor |

Lisez `enabled` avant d'afficher un bouton d'envoi SVM ; voir [Développement SVM](/developer-guide/svm-development). La route `GET /qorechain/svm/v1/cluster_info` est une route distincte qui renvoie l'identité du cluster.

## 7. Vérifier le manifeste {#manifest}

Le manifeste est la source de vérité pour savoir quel binaire installer :

```bash
curl -s https://download.qore.host/testnet/latest.json | jq '{version, minCompatible, upgradeType, upgradeHeight, binary: .binary.url}'
```

Lus le 22 décembre 2026 (valeurs du testnet inchangées depuis le 11 décembre 2026), les deux manifestes indiquaient :

| Champ | Testnet (`/testnet/latest.json`) | Mainnet (`/mainnet/latest.json`) |
| --- | --- | --- |
| `version` | `3.3.0` | `3.3.0` |
| `minCompatible` | `3.3.0` | `3.2.10` |
| `upgradeHeight` | `11529500` | `4881500` |
| Paquet | `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` | `qorechaind-v3.3.0-linux-amd64.tar.gz` |
| Taille en octets | 109,289,458 | 109,615,585 |
| SHA-256 | `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7` | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |

Le manifeste en direct fait foi. Comparez `version` avec `minCompatible` avant de vous fier à `binary.url`, et contrôlez l'archive avec le `sha256` du même fichier.

## 8. Mettre à niveau un nœud encore en v3.2.7 {#upgrade-from-v327}

La hauteur de mise à niveau v3.2.8 est dépassée sur les deux réseaux (testnet 9,929,500 ; mainnet 4,273,000) : un nœud encore en v3.2.7 s'arrête donc à cette hauteur avec `UPGRADE "v3.2.8" NEEDED`. Son état est conservé. Le manifeste indique désormais une version plus récente : un nœud aussi en retard a donc d'autres hauteurs de mise à niveau à franchir après la v3.2.8 : sur le testnet, la v3.2.9 à 10,424,000, la v3.2.10 à 10,654,800 et la v3.3.0 à 11,529,500 ; sur le mainnet, la v3.2.9 à 4,420,000, la v3.2.10 à 4,653,500 et la v3.3.0 à 4,881,500 (voir [Mises à niveau](/developer-guide/running-a-node#upgrades)). Les étapes pour la hauteur v3.2.8 sont :

1. Procurez-vous l'archive v3.2.8 et vérifiez son SHA-256 (le paquet du mainnet était `qorechaind-v3.2.8-b3-linux-amd64.tar.gz`, 107,091,599 octets, SHA-256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`).
2. Arrêtez le nœud.
3. Remplacez `qorechaind` et copiez le dossier `lib/` en entier ([étape 1](#lib-folder)).
4. Vérifiez `[wasm] memory_cache_size` ([étape 2](#memory-cache)) et décidez de `simulation_gas_limit`, des espaces de noms JSON-RPC et de `query_gas_limit` ([étapes 4 et 5](#app-toml-defaults)).
5. Démarrez le nœud et surveillez le journal. Un avertissement sur le dossier des contrats ou sur le cache mémoire est normal si vous ne les avez pas modifiés.
6. Confirmez qu'il suit la chaîne :

```bash
curl -s localhost:26657/status | jq '.result.sync_info.catching_up'
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params | jq '.params.enabled'
```

Un nouveau nœud n'a pas besoin de ces étapes : il démarre avec la version que le manifeste de son réseau indique (v3.3.0 sur les deux réseaux) ; voir [Connexion au testnet](/getting-started/connecting-to-testnet) pour la synchronisation d'état et les pairs, et [Exécution d'un nœud](/developer-guide/running-a-node#upgrades) pour l'historique des mises à niveau.

## Limites et erreurs

| Ce que vous voyez | Signification | Que faire |
| --- | --- | --- |
| `UPGRADE "v3.2.8" NEEDED` et le nœud s'arrête à la hauteur 9,929,500 | Le nœud est encore sur le binaire v3.2.7 | Section 8 |
| Erreur au démarrage à propos d'une bibliothèque partagée manquante | `lib/` n'a pas été copié en entier, ou le chargeur ne pointe pas dessus | Section 1 |
| Avertissement indiquant que `memory_cache_size` a été relevé | La valeur configurée est inférieure à 256 MiB | Fixez 256 ou plus |
| Avertissement à propos du dossier des contrats | Le code de contrat est encore à l'ancien emplacement | Déplacez-le vers `<home>/wasm` quand cela vous arrange |
| `501` sur `/qorechain/svm/v1/params` | Le nœud est antérieur à la v3.2.8 | Mettez le nœud à niveau ([section 8](#upgrade-from-v327)) |

## Pages associées

* [Exécution d'un nœud](/developer-guide/running-a-node), dont [Runtime des contrats dans la v3.2.8](/developer-guide/running-a-node#v328-node)
* [Exécution d'un validateur](/developer-guide/running-a-validator)
* [Connexion au testnet](/getting-started/connecting-to-testnet)
* [Points de terminaison REST et gRPC](/api-reference/rest-grpc-endpoints)
