---
slug: /developer-guide/node-operators-v330
title: "Exploiter un nœud en v3.3.0"
sidebar_label: Opérateurs de nœuds v3.3.0
sidebar_position: 10
---

# Exploiter un nœud en v3.3.0

La version **v3.3.0** change ce que fait un opérateur de nœud à cinq endroits : la mise à niveau elle-même (un nouveau binaire et un nouveau dossier `lib/`), un second fichier de clé de validateur pour le consensus post-quantique, une poignée de main p2p post-quantique hybride, une racine de confiance post-quantique pour le state sync, et une limite sur les très grosses réponses de `tx_search` et `block_search`. Cette page liste les étapes dans l'ordre et les erreurs à éviter.

**Où elle tourne.** Le testnet `qorechain-diana` exécute la v3.3.0 depuis le 8 décembre 2026 (hauteur 11,529,500). Sur le mainnet `qorechain-vladi`, la v3.3.0 a été appliquée à la hauteur **4,881,500** (le mardi 22 décembre 2026, 09:50 UTC, proposition de gouvernance 22 ; la v3.2.10 y tournait depuis le 9 décembre à la hauteur 4,653,500, proposition 21). Aucun solde, aucune adresse, aucun denom (`uqor`, 6 décimales) ni aucun chain id ne change, et rien n'est migré. Pour toute la version, voir [Mise à niveau vers la v3.3.0](/developer-guide/upgrade-v330). Pour la liste de contrôle précédente des nœuds, voir [Opérateurs de nœuds v3.2.8](/developer-guide/node-operators-v328).

## Les étapes en un coup d'œil {#steps}

| Quand | Qui | Étape |
| --- | --- | --- |
| Avant la hauteur | chaque nœud | Rester sur la version précédente (v3.2.10 sur le mainnet). Télécharger le paquet v3.3.0, vérifier son sha256, le décompresser dans un dossier temporaire, y lancer `check-libs`. |
| Avant la hauteur | validateurs | Sauvegarder `config/priv_validator_key.json` et, une fois qu'il existe, `config/priv_validator_pq_key.json`. |
| Avant la hauteur | plateformes d'échange, Docker, nouveaux nœuds | Décider du réglage du state sync (`trust_pq_hash` ou `allow_classical_only`), voir [state sync](#state-sync). |
| À la hauteur | chaque nœud | Le nœud s'arrête avec `UPGRADE "v3.3.0" NEEDED`. Remplacer `qorechaind` et tout le dossier `lib/`, redémarrer. |
| À la hauteur | utilisateurs de cosmovisor | Placer le binaire et `lib/` dans le dossier de mise à niveau `v3.3.0` avant la hauteur ; le basculement est automatique. |
| Après, le même jour | chaque nœud | `qorechaind check-libs` affiche `NATIVE_LIBS_OK` ; le nœud produit ou suit les blocs ; ajouter `allow_classical_peers` à `config.toml`. |
| Après | validateurs | `tx pqc register-consensus-key --from <operator>`, puis surveiller `query pqc consensus-status` jusqu'à ce que `missing` soit vide. |
| Après, quand la flotte est en v3.3.0 | validateurs, puis sentries | Mettre `allow_classical_peers = false` dans l'ordre indiqué dans [p2p hybride](#hybrid-p2p). |
| À tout moment | explorateurs, plateformes d'échange, indexeurs | Interroger `tx_search` avec une plage de hauteurs, voir [recherche RPC](#rpc-search). |

## 1. Mettre à niveau le binaire {#upgrade}

**Restez sur la version précédente jusqu'à l'arrêt.** La version est une mise à niveau de gouvernance coordonnée. La mise à niveau est appliquée à la hauteur du plan par le binaire qui tourne à ce moment ; un nœud garde donc son ancienne version en marche jusque-là. Sur le mainnet, à la hauteur 4,881,500, un nœud encore sur la v3.2.10 s'est arrêté avec le message `UPGRADE "v3.3.0" NEEDED`. C'est le comportement voulu. Pendant le basculement, il y a une courte pause sans blocs, et les endpoints RPC, REST, EVM et SVM se figent ou répondent avec des erreurs. Les services qui lisent depuis votre nœud doivent tenir le coup.

### Télécharger et vérifier {#download}

| Paquet | sha256 |
| --- | --- |
| [`qorechaind-v3.3.0-linux-amd64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz) | `ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd` |
| [`qorechaind-v3.3.0-linux-arm64.tar.gz`](https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-arm64.tar.gz) | `3b2e275ae124c862de93488fef6d0ad4dd80823e583d4f65d07ffdec1e9ab99d` |

Le manifeste [`https://download.qore.host/mainnet/latest.json`](https://download.qore.host/mainnet/latest.json) nomme le paquet amd64 et son sha256 (`binary.url`, `binary.sha256`), la hauteur de mise à niveau (`upgradeHeight`) et `minCompatible`. Lu le 22 décembre 2026 : dans le manifeste, `version` est `3.3.0`, `upgradeType` `height`, `upgradeHeight` 4,881,500 et `minCompatible` `3.2.10`, et le bundle fait 109,615,585 octets. Le manifeste ne liste que le paquet amd64 ; le sha256 arm64 ci-dessus est celui publié avec la version.

```bash
curl -fLO https://download.qore.host/mainnet/qorechaind-v3.3.0-linux-amd64.tar.gz
echo "ca3edad2f35056a1ab2c00614f19d8c8ddce2c3947e66360218ae68adaa059dd  qorechaind-v3.3.0-linux-amd64.tar.gz" | sha256sum -c -
mkdir -p ~/stage-v3.3.0 && tar -xzf qorechaind-v3.3.0-linux-amd64.tar.gz -C ~/stage-v3.3.0
```

Le paquet contient `qorechaind` et un dossier `lib/` avec les bibliothèques partagées `libqorepqc`, `libqoresvm` et `libwasmvmqore_v1` (le dossier peut recevoir des fichiers dans des versions ultérieures). Vérifiez la copie préparée avec l'utilisateur du nœud, avant la hauteur, sans toucher au nœud en cours d'exécution (adaptez le chemin à l'endroit où l'archive a été décompressée) :

```bash
LD_LIBRARY_PATH=~/stage-v3.3.0/lib ~/stage-v3.3.0/qorechaind check-libs
# the last line must read: NATIVE_LIBS_OK
```

### Remplacement manuel {#manual}

Après l'arrêt, remplacez le binaire **et tout le dossier `lib/`**, puis redémarrez. Les données du nœud restent.

```bash
sudo systemctl stop qorechaind            # already halted; make sure it is stopped
sudo cp ~/stage-v3.3.0/qorechaind /usr/local/bin/qorechaind
sudo rm -rf /opt/qorechain/lib && sudo cp -r ~/stage-v3.3.0/lib /opt/qorechain/lib
qorechaind check-libs                     # NATIVE_LIBS_OK
sudo systemctl start qorechaind
```

Les chemins sont un modèle : utilisez les emplacements de votre propre installation, et le même réglage de chemin des bibliothèques (`LD_LIBRARY_PATH` ou une entrée `ld.so.conf.d`) que vous utilisez déjà.

### Organisation avec cosmovisor {#cosmovisor}

Avec cosmovisor, créez avant la hauteur le dossier de mise à niveau nommé d'après le plan et placez-y le binaire et le dossier des bibliothèques, côte à côte, exactement comme dans le paquet :

```text
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/bin/qorechaind
$DAEMON_HOME/cosmovisor/upgrades/v3.3.0/lib/        (the whole folder from the package)
```

Assurez-vous que le dossier `lib/` est trouvé par le processus que cosmovisor lance (le même réglage de chemin des bibliothèques que pour la version actuelle, pointant vers le `lib/` de la mise à niveau). Lancez `check-libs` une fois depuis ce dossier avant la hauteur.

### Après le redémarrage {#after-restart}

1. `qorechaind check-libs` affiche `NATIVE_LIBS_OK`.
2. `GET /cosmos/upgrade/v1beta1/applied_plan/v3.3.0` renvoie la hauteur (`0` signifie pas encore appliquée).
3. `GET /status` sur le RPC montre la hauteur qui augmente.

## 2. Validateurs : le fichier de clé post-quantique {#validator-key}

À partir de la v3.3.0, un validateur a un second fichier de clé à côté de son fichier classique : `config/priv_validator_pq_key.json` (ML-DSA-65). Il signe la moitié post-quantique de chaque vote de bloc une fois que le consensus post-quantique est actif.

- **Sauvegardez-le comme `priv_validator_key.json`**, aux mêmes endroits, dès qu'il existe. Après l'activation, un validateur ne peut pas signer sans lui.
- Un nœud qui a une clé classique mais **pas de fichier de clé post-quantique refuse de démarrer.** Restaurez la sauvegarde.
- Seulement s'il n'y a pas de sauvegarde : démarrez le nœud **une fois, à la main,** avec `--pqc-generate-new-key`, puis enregistrez la nouvelle clé (section suivante). Ne mettez jamais cet indicateur dans une unité de service ou un fichier d'environnement : c'est une action unique, et un nœud qui crée une nouvelle clé à chaque démarrage signerait avec une clé que la chaîne ne connaît pas.
- Une clé que le nœud a refusée n'est jamais supprimée : elle est déplacée vers `config/priv_validator_pq_key.refused-*.json` et le message indique la commande `mv` qui la remet en place.
- Vous pouvez aussi créer le fichier vous-même : `qorechaind tx pqc gen-consensus-key` (il refuse d'écraser un fichier existant).
- Un signataire distant sur tcp demande `priv_validator_signer_id` sur le nœud et `--node-id` sur `qore-pq-signer` ; un socket unix est préférable. Le signataire distant est livré avec le nœud, dans la même version.

## 3. Consensus post-quantique {#pq-consensus}

À partir de l'activation, chaque bloc est signé deux fois : avec la clé classique du validateur (le commit que voient les partenaires, les clients légers et IBC, inchangé) et avec sa clé ML-DSA-65 (un second commit porté dans le bloc sous le nom `pq_last_commit`).

### Enregistrer la clé de consensus {#register-consensus-key}

Lancez ces commandes sur l'hôte du validateur, après la mise à niveau. Le compte opérateur doit pouvoir payer les frais.

```bash
# 1. create config/priv_validator_pq_key.json (skip if it exists)
qorechaind tx pqc gen-consensus-key --home ~/.qorechain

# 2. register it; the transaction is signed by the operator account
qorechaind tx pqc register-consensus-key --from <operator> \
  --chain-id qorechain-vladi --gas-prices 0.1uqor --gas auto --gas-adjustment 1.5
```

Si la clé de l'opérateur se trouve sur une autre machine, construisez la transaction sur l'hôte du validateur et signez-la là où se trouve la clé :

```bash
qorechaind tx pqc register-consensus-key --from <operator> --generate-only > reg.json
# on the machine with the operator key:
qorechaind tx pqc cosign reg.json --from <operator> --pqc-key <name> --chain-id qorechain-vladi
```

Les deux clés signent une preuve qui lie la chaîne, le compte opérateur et la clé exacte, de sorte qu'un enregistrement ne peut pas être copié par quelqu'un d'autre. Un enregistrement coûte 100,000 de gas pour ses deux vérifications de preuve. Un nouveau validateur enregistre sa clé **avant** `create-validator`. `--pqc-key` désigne la propre clé post-quantique du compte opérateur (créée avec `tx pqc gen-key`) ; ce n'est pas la clé de consensus du validateur. Lancez `qorechaind tx pqc cosign --help` pour tous les indicateurs.

### Surveiller le statut {#consensus-status}

```bash
qorechaind query pqc consensus-status
qorechaind query pqc consensus-key <cons-address>      # hex or valcons address
```

Les mêmes données par REST : `GET /qorechain/pqc/v1/consensus_status` et `GET /qorechain/pqc/v1/consensus_key/<cons-address>` (hex de 20 octets ou adresse valcons). Le statut montre les paramètres (`activation_height`, `activation_grace_blocks`, `key_change_min_blocks`), l'état (`activated_height`, `enforced_height`), `registered_keys`, `bonded_power`, `covered_power` et une liste `missing` des validateurs bonded sans clé. L'activation exige que `covered_power` soit égal à `bonded_power`.

Exemple réel, testnet, lu le 20 décembre 2026 :

```json
{"params":{"activation_height":"11572700","allowed_algorithms":[3],"activation_grace_blocks":"17280","key_change_min_blocks":"0"},
 "state":{"activated_height":"11572698","enforced_height":"11572700"},
 "registered_keys":"4","bonded_power":"338170861955","covered_power":"338170861955","missing":[],"feature_enabled":true}
```

Ce jour-là, le bloc du testnet à la hauteur 12,210,257 portait un `pq_last_commit` avec 4 signatures à côté des 4 du `last_commit` classique (`GET /block` sur le RPC), et `GET /pq_commit?height=<h>` renvoyait `required: true` avec `pq_enable_height` 11,572,700 et un `missing_pq_signatures` vide. `key_change_min_blocks` vaut `0` ici, ce qui signifie la valeur par défaut de 17,280 blocs.

### La règle d'activation {#activation-rule}

- L'activation intervient au plus tôt **43,200 blocs après la hauteur du plan de mise à niveau** (environ 2,4 jours) et **seulement quand 100 % de la puissance bonded a des clés enregistrées.** D'ici là, la chaîne fonctionne comme avant et le moteur journalise les validateurs manquants.
- Une activation refusée reste en attente et se réalise au premier bloc dont l'ensemble de clés couvre les validateurs. La gouvernance peut déplacer `activation_height`.
- **Après l'activation**, un validateur bonded sans clé est jailed à la fin d'un bloc (raison d'événement `in_set`), et créer ou unjail un validateur exige une clé. La chaîne ne s'arrête que si des validateurs détenant plus d'un tiers de la puissance ne peuvent pas signer en même temps.
- **Changer une clé :** un validateur bonded peut changer sa clé post-quantique au plus une fois par `key_change_min_blocks` (17,280 blocs, environ un jour ; la gouvernance peut l'abaisser). **Une clé remplacée ne peut jamais être enregistrée de nouveau.** Une rotation va toujours vers une nouvelle clé, et une sauvegarde plus ancienne de la clé remplacée devient inutile. Créez la clé suivante avec `gen-consensus-key --next` et enregistrez-la avec `register-consensus-key --next` ; le nœud bascule de lui-même deux blocs après l'enregistrement.
- Après l'activation, les preuves d'attaque sur client léger sont refusées, une attaque sur client léger ne peut donc plus être signalée on-chain. La double signature reste punie par les preuves de vote en double, les deux votes étant vérifiés de façon post-quantique.

Note mainnet : le consensus post-quantique est actif. La hauteur d'activation est 4 924 700, et le [bloc 4 924 701](https://rpc.qore.host/block?height=4924701) (24 décembre 2026, 19:38:13 UTC) est le premier bloc qui porte `pq_last_commit`. Depuis le bloc 4 924 700, chaque vote de validateur doit porter une signature Ed25519 valide et une signature ML-DSA-65 valide, les votes uniquement classiques sont refusés, et un bloc a besoin de signatures post-quantiques de plus des deux tiers du pouvoir de vote. Sur les 216 premiers blocs, les 8 validateurs ont tous signé chaque bloc avec les deux clés. Consultez l'état actuel sur [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status). Note testnet : il est aussi actif sur le testnet (voir le statut ci-dessus).

## 4. p2p hybride {#hybrid-p2p}

Deux nœuds v3.3.0 ouvrent leur connexion chiffrée avec un échange hybride (X25519 plus ML-KEM-768). Un nœud v3.3.0 et un nœud plus ancien se connectent avec la poignée de main classique tant que `allow_classical_peers` vaut true, de sorte qu'un nœud qui démarre tôt ou tard n'est pas coupé, et qu'un nœud peut se synchroniser par blocs depuis un ancien snapshot avec la v3.2.10 jusqu'à la hauteur du plan.

```toml
[p2p]
allow_classical_peers = true     # default; false refuses classical peers
pq_peer_pins = "<node_id>:<fingerprint>,<node_id>:<fingerprint>"
```

- **Un `config.toml` écrit par une version antérieure n'a pas de ligne `allow_classical_peers`.** La valeur par défaut (true) s'applique alors. Ajoutez la ligne sous `[p2p]` pour la contrôler.
- `pq_peer_pins` liste des paires `node_id:fingerprint`. Un pair épinglé est toujours hybride et authentifié par sa clé de nœud post-quantique. Chaque nœud journalise son empreinte au démarrage et la garde dans `config/node_pq_key.json`. Épinglez chaque validateur à ses sentries, et chaque sentry à son validateur et aux autres sentries, et gardez `pex = false` sur les validateurs.
- Protection contre la rétrogradation : une offre hybride amputée est refusée (`post-quantum handshake downgrade detected`). Cela tient face à un attaquant classique. Face à un attaquant capable de casser l'échange classique, seuls `pq_peer_pins` ou `allow_classical_peers = false` protègent. Les nœuds RPC publics et d'archive laissés à `true` restent ouverts à une rétrogradation.
- Le réglage s'applique à tout le processus. Avec `false`, un signataire distant tcp tiers sans l'échange hybride est refusé aussi ; `qore-pq-signer` sur tcp est uniquement hybride.

### L'ordre sûr {#p2p-order}

1. Mettez à niveau chaque nœud et laissez la flotte se stabiliser sur la v3.3.0.
2. Surveillez la jauge Prometheus des pairs classiques (son nom se termine par `p2p_classical_peers`) et la ligne de journal `Peer connected with the classical handshake`.
3. **Les validateurs d'abord, et seulement quand** cette jauge vaut **0** sur le validateur **et** que chacun de ses sentries tourne en v3.3.0. Un validateur avec `pex = false` dont les sentries sont encore classiques se retrouve sans pairs, manque des blocs et peut être jailed pour indisponibilité.
4. Mettez `allow_classical_peers = false` sur le validateur et redémarrez-le.
5. **Les sentries en dernier,** une fois que les validateurs derrière eux sont faits.
6. Les nœuds RPC publics et d'archive peuvent rester à `true` pour que les nœuds tardifs puissent encore se synchroniser jusqu'à la hauteur du plan.

**Retour arrière :** mettez `true` et redémarrez.

## 5. State sync {#state-sync}

Un nouveau nœud qui rejoint par state sync a besoin d'une racine de confiance post-quantique, car le client léger classique seul ne peut pas vérifier un commit post-quantique. Dans `config.toml` :

```toml
[statesync]
enable = true
rpc_servers = "https://<rpc-1>:443,https://<rpc-2>:443"
trust_height = <recent height>
trust_hash = "<block hash at that height>"
trust_pq_hash = "<64 hex characters>"      # after the post-quantum activation (both networks)
# allow_classical_only = true               # only before any activation is scheduled
```

- **`trust_pq_hash` :** la seconde moitié (64 caractères hexadécimaux) de `keys.binding` dans la réponse de `GET /pq_commit?height=<trust_height>`, lue sur deux nœuds de confiance, comme `trust_hash`. Utilisez un `trust_height` égal ou postérieur à la hauteur d'activation (mainnet 4 924 700, testnet 11 572 700).
- **`allow_classical_only = true` :** seulement tant que le réseau n'a jamais programmé le consensus post-quantique. Un snapshot d'une chaîne où il est actif est refusé avec ce réglage.
- Sans aucun des deux réglages, un nœud avec le state sync activé ne démarre pas. Définir les deux est refusé dans un fichier modifié à la main.
- Docker : `docker-compose.node.yml` transmet `TRUST_PQ_HASH`, `ALLOW_CLASSICAL_ONLY` et `TRUST_PERIOD` (par défaut `168h0m0s`) à `join-network.sh`. Quand `TRUST_PQ_HASH` et `ALLOW_CLASSICAL_ONLY` sont tous deux définis, la racine post-quantique l'emporte. Voir le [guide pour plateformes d'échange](/developer-guide/exchange-integration#v330-node-settings).

## 6. Limites de recherche RPC {#rpc-search}

`tx_search` et `block_search` refusent désormais une requête qui correspond à plus de `max_search_matches` transactions ou blocs, avant d'en lire aucun. La valeur par défaut est **100,000** (`config.toml`, `[rpc]` ; un `config.toml` écrit par une version antérieure garde aussi cette valeur par défaut). `0` supprime la limite. Le refus sur le testnet, lu le 20 décembre 2026 :

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E0%22&per_page=1"
# error: "the query matches too many results: more than 100000 transactions;
#         narrow it (for example with a height range)"
```

Interrogez plutôt par plage de hauteurs. C'est environ 15 fois moins coûteux qu'une requête sans plage qui correspond à 100,000 résultats :

```bash
curl -s "https://rpc-testnet.qore.host/tx_search?query=%22tx.height%3E%3D12200000%20AND%20tx.height%3C%3D12200010%22&per_page=10"
# answers with total_count 2 (read on 20 December 2026)
```

Le texte de la requête est `tx.height >= A AND tx.height <= B`, éventuellement avec `AND message.sender='<address>'` ou un autre filtre d'événement. Une requête d'historique de compte (un hot wallet) qui correspond à moins de 100,000 transactions continue de fonctionner sans plage. Sur `block_search`, utilisez `block.height >= A AND block.height <= B` ; une plage étroite a renvoyé des blocs sur le testnet. Un `block_search` large tel que `block.height>1` n'a pas répondu en 60 secondes sur le nœud testnet public ; ne comptez pas sur des requêtes `block_search` larges.

Autres réglages du nœud :

| Réglage | Où | Par défaut | Signification |
| --- | --- | --- | --- |
| `max_search_matches` | `config.toml` `[rpc]` | 100000 | Les correspondances au-delà sont refusées. 0 le supprime. |
| `max_concurrent_searches` | `config.toml` `[rpc]` | 8 | Les recherches suivantes attendent un créneau. 0 le supprime. |
| `tx-search-max-concurrent` | `app.toml` `[qorechain]` | 2 | Nombre de recherches de transactions REST/gRPC simultanées ; les autres attendent jusqu'à `tx-search-wait-timeout` (5 s par défaut), puis reçoivent `ResourceExhausted` et peuvent réessayer. Une valeur de 0 ou moins signifie la valeur par défaut. |

Les fonctions de recherche publiées des SDK acceptent une plage de hauteurs sous forme de deux conditions supplémentaires dans la requête d'événements : `tx.height>=A` et `tx.height<=B`.

## Erreurs fréquentes (FAQ) {#faq}

**Le nœud redémarre en boucle avec un message sur une bibliothèque manquante ou une mauvaise version de bibliothèque.** Vous avez remplacé `qorechaind` mais laissé l'ancien dossier `lib/`. Remplacez les deux : le dossier entier, pas des fichiers isolés, puis lancez `qorechaind check-libs`. Il doit afficher `NATIVE_LIBS_OK`.

**Le validateur refuse de démarrer et parle de `priv_validator_pq_key.json`.** Le nœud a une clé classique mais pas de fichier de clé post-quantique. Restaurez `config/priv_validator_pq_key.json` depuis votre sauvegarde. Seulement si vous n'avez pas de sauvegarde, démarrez une fois à la main avec `--pqc-generate-new-key` puis lancez `register-consensus-key`. Tant que la clé n'est pas enregistrée et active, le validateur ne peut pas signer de votes post-quantiques.

**J'ai enregistré une nouvelle clé et maintenant l'ancienne est refusée.** Une clé remplacée ne peut jamais être enregistrée de nouveau, et vous ne pouvez changer de clé qu'une fois par `key_change_min_blocks`. Gardez la sauvegarde de la clé enregistrée actuellement, pas d'une plus ancienne.

**La mise à niveau semble bloquée à la hauteur.** C'est l'arrêt. Un nœud v3.2.10 s'arrête avec `UPGRADE "v3.3.0" NEEDED` jusqu'à ce que vous remplaciez le binaire et `lib/`. Un nœud qui reste en v3.2.10 après la hauteur n'est pas sur la chaîne.

**Mon validateur a perdu tous ses pairs après que j'ai mis `allow_classical_peers = false`.** Un sentry était encore en v3.2.10 ou sur des pairs classiques, et le validateur (avec `pex = false`) n'avait pas d'autre route. Remettez la valeur à `true`, redémarrez, mettez à niveau les sentries, vérifiez la jauge des pairs classiques, puis réessayez. Ordre : les validateurs d'abord quand leurs sentries tournent en v3.3.0, puis les sentries.

**J'ai défini le réglage mais rien n'a changé.** Un ancien `config.toml` n'a pas de ligne `allow_classical_peers`. Ajoutez-la sous `[p2p]`.

**Un nouveau nœud refuse de démarrer avec le state sync activé.** Ni `trust_pq_hash` ni `allow_classical_only = true` n'est défini. Voir [state sync](#state-sync).

**`tx_search` renvoie "more than 100000 transactions".** Ajoutez `tx.height >= A AND tx.height <= B` à la requête, ou augmentez `max_search_matches` sur un nœud que vous exploitez vous-même.

**Le validateur a été jailed après l'activation.** Un validateur bonded sans clé de consensus enregistrée est jailed dès que le consensus post-quantique est actif. Enregistrez la clé, puis unjail (`tx slashing unjail` ; l'unjail exige aussi une clé).

## Limites {#limits}

- Le consensus post-quantique concerne les signatures de blocs des validateurs. Le commit classique que voient les clients légers et IBC est inchangé, et cela ne rend post-quantiques ni IBC, ni les ponts, ni les relayeurs, ni les connexions des partenaires.
- Le p2p hybride protège contre une attaque qui enregistre la connexion pour la déchiffrer plus tard. Il n'authentifie pas un pair non épinglé au-delà de son node id.
- Cette page ne couvre pas les fonctionnalités intégrées à la v3.3.0 mais ouvertes sur le mainnet pas à pas par la gouvernance (la voie compatible Solana, le bridge QCB, le Quantum Vault, IBC via QORel, le gas en USDT et des precompiles EVM supplémentaires). Elles sont actives sur le testnet dès maintenant. Elles ne changent rien aux étapes ci-dessus.
- Non testé pour cette page : le paquet arm64 (somme de contrôle prise de la version, le fichier lui-même n'a pas été téléchargé), une mise à niveau cosmovisor, `register-consensus-key` sur un validateur en cours d'exécution, et l'envoi des transactions de clé de consensus (ce sont les validateurs qui les envoient ; l'aide des commandes a été vérifiée sur le build de la version v3.3.0).
