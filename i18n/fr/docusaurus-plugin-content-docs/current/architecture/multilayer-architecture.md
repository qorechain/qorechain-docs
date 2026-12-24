---
slug: /architecture/multilayer-architecture
title: Architecture multicouche
sidebar_label: Architecture multicouche
sidebar_position: 5
---

# Architecture multicouche

QoreChain met en œuvre une **architecture de chaînes hiérarchique à 4 niveaux** via le module `x/multilayer`. La chaîne principale sert de racine de règlement et de confiance, tandis que les couches subsidiaires (sidechains, paychains et rollups) prennent en charge des charges de travail spécialisées avec différents compromis de performance et de sécurité.

:::caution Capacité à un stade précoce
Le module est déployé sur le mainnet (version de chaîne **v3.3.0** depuis le 22 décembre 2026, après la v3.2.10 à partir du 9 décembre 2026) et sur le testnet (**v3.3.0** depuis le 8 décembre 2026). **Aucune couche et aucune ancre n'existe sur le mainnet** (vérifié le 11 décembre 2026 : `GET /qorechain/multilayer/v1/layers` y renvoie une liste vide). Le testnet a des couches et des ancres ; interrogez la même route pour la liste actuelle. Tout ce qui suit décrit le module tel qu'il est construit ; les paramètres sont les valeurs en vigueur. Sur le mainnet, le message `MsgUpdateLayerStatus` est actuellement désactivé par le disjoncteur (voir [Paramètres de la chaîne](/appendix/chain-parameters#circuit-breaker)) ; sur le testnet, il ne l'est pas.
:::

---

## Vue d'ensemble du système

La hiérarchie à 4 niveaux ci-dessous présente la chaîne principale comme racine de règlement et de confiance, avec trois types de couches subsidiaires ancrant leurs racines d'état vers celle-ci via des schémas d'engagement hiérarchiques (HCS).

```mermaid
flowchart TD
    M["MAIN CHAIN<br/>Settlement + Routing<br/>Full CPoS, post-quantum<br/>account signatures<br/>QCAI routing engine"]
    M --> S["SIDECHAINS<br/>Compute<br/>3-10 validators<br/>1,000 QOR min"]
    M --> P["PAYCHAINS<br/>MicroTX<br/>500ms blocks<br/>100 QOR min"]
    M --> R["ROLLUPS<br/>App-Specific<br/>4 settlement modes<br/>10,000 QOR min"]
    S -. state anchors (HCS) .-> M
    P -. state anchors (HCS) .-> M
    R -. state anchors (HCS) .-> M
```

```
                    +---------------------------+
                    |       MAIN CHAIN          |
                    |  (Settlement + Routing)   |
                    |  Full CPoS consensus      |
                    |  Dilithium-5 account sigs |
                    |  QCAI routing engine       |
                    +------+------+------+------+
                           |      |      |
              +------------+      |      +------------+
              |                   |                    |
    +---------v--------+ +-------v--------+ +---------v---------+
    |   SIDECHAINS     | |   PAYCHAINS    | |     ROLLUPS       |
    |  (Compute)       | |  (MicroTX)     | |  (App-Specific)   |
    |  3-10 validators | |  500ms blocks  | |  4 settlement     |
    |  1,000 QOR min   | |  100 QOR min   | |    modes          |
    |  Max: 10         | |  Max: 50       | |  10,000 QOR min   |
    +------------------+ +----------------+ |  Max: 100 (x/rdk) |
                                            +-------------------+
```

---

## Types de couches

### Chaîne principale

La chaîne principale est la racine de confiance de l'ensemble de l'écosystème QoreChain.

| Propriété       | Valeur                                                                          |
| --------------- | ------------------------------------------------------------------------------ |
| Consensus       | Consensus QoreChain (voir [Mécanisme de consensus](/architecture/consensus-mechanism) pour ce qui est branché aujourd'hui) |
| Sécurité        | Signatures de comptes post-quantiques (Dilithium-5) ; signatures de blocs des validateurs avec ML-DSA-65 à côté d'Ed25519 |
| Rôle            | Couche de règlement, stockage des ancres d'état, moteur de routage QCAI, racine de confiance |
| Temps de bloc   | Variable selon le réseau : environ 4,8 secondes sur le mainnet, environ 1,5 seconde sur le testnet (mesuré le 11 décembre 2026) |

Toutes les couches subsidiaires ancrent périodiquement leurs racines d'état à la chaîne principale via des schémas d'engagement hiérarchiques (HCS).

### Sidechains

Les sidechains prennent en charge les **opérations à forte intensité de calcul** telles que les protocoles DeFi, les moteurs de jeu et le traitement de données IoT.

| Paramètre                  | Valeur            |
| -------------------------- | ----------------- |
| Validateurs minimum        | 3                 |
| Validateurs maximum        | 10                |
| Mise minimale du créateur  | 1,000 QOR         |
| Sidechains actives maximum | 10                |
| Domaines cibles            | DeFi, Gaming, IoT |

### Paychains

Les paychains sont optimisées pour les **microtransactions à haute fréquence** avec une latence minimale.

| Paramètre                  | Valeur                                  |
| -------------------------- | --------------------------------------- |
| Temps de bloc cible        | 500 ms                                  |
| Paychains actives maximum  | 50                                      |
| Mise minimale du créateur  | 100 QOR                                 |
| Domaines cibles            | Paiements, streaming, micro-transactions |

### Rollups

Les rollups sont des **chaînes spécifiques à une application** déployées via le Rollup Development Kit (`x/rdk`). Lorsqu'un rollup est créé, le RDK enregistre une couche pour lui dans le module multilayer (comme couche de type `sidechain`, voir ci-dessous).

| Paramètre                 | Valeur                                      |
| ------------------------- | ------------------------------------------- |
| Modes de règlement        | 4 (optimistic, zk, based, sovereign)        |
| Rollups enregistrés maximum | 100 (`max_rollups` ; testnet 200) ; les couches de type sidechain sont limitées par `max_sidechains` (10 sur le mainnet, 64 sur le testnet), ce qui limite aussi le nombre de rollups pouvant avoir une couche ancrable |
| Mise minimale du créateur | 10,000 QOR pour le rollup, plus 1,000 QOR de mise d'enregistrement de la couche (`min_sidechain_stake`) |
| Type de couche            | Les rollups enregistrés via le RDK utilisent le type de couche `sidechain` (le type de couche `rollup` est défini mais n'est pas encore utilisé par `x/rdk`) |
| Domaines cibles           | DeFi, Gaming, NFT, Enterprise               |

Le déploiement et la configuration des rollups sont traités en détail dans le [Rollup Development Kit](/architecture/rollup-development-kit).

---

## Routage des transactions QCAI

Le routeur QCAI évalue toutes les couches actives pour chaque transaction entrante et sélectionne la destination optimale à l'aide d'un modèle de notation pondérée à 4 facteurs.

### Formule de notation

Chaque couche candidate reçoit un score composite (plus élevé est meilleur) :

```
Score = w_congestion * (1 - Congestion) + w_capability * Capability + w_cost * (1 - Cost) + w_latency * (1 - Latency)
```

| Facteur     | Poids  | Description                                                                  |
| ----------- | ------ | ---------------------------------------------------------------------------- |
| Congestion  | 0.30   | Niveau de charge actuel (inversé : moins de congestion = score plus élevé)   |
| Capacité    | 0.40   | Adéquation de la couche aux exigences de la transaction                      |
| Coût        | 0.20   | Multiplicateur de frais par rapport à la chaîne principale (inversé : coût plus faible = score plus élevé) |
| Latence     | 0.10   | Temps de finalité attendu (inversé : latence plus faible = score plus élevé) |

### Seuil de confiance

Le routeur exige un score de confiance minimum de **0.6** avant de router une transaction vers une couche subsidiaire. Si aucune couche n'atteint ce seuil, la transaction est par défaut dirigée vers la chaîne principale.

Une indication de couche préférée peut être fournie par l'expéditeur de la transaction. Si la couche préférée obtient un score d'au moins 80 % du seuil de confiance (soit 0.48), elle est acceptée comme cible de routage.

### Heuristiques de charge utile

Lorsque les métadonnées détaillées de la transaction ne sont pas disponibles, le routeur utilise la taille de la charge utile comme signal de classification :

| Taille de charge utile | Couche préférée  | Justification                                |
| ---------------------- | ---------------- | -------------------------------------------- |
| &lt; 256 bytes         | Paychain         | Probablement un transfert simple ou une microtransaction |
| 256 - 1,024 bytes      | Chaîne principale | Complexité de transaction standard           |
| > 1,024 bytes          | Sidechain        | Probablement une interaction de contrat complexe |

---

## Schémas d'engagement hiérarchiques (HCS)

Les couches subsidiaires engagent périodiquement leur état sur la chaîne principale via des **ancres d'état**. Chaque ancre contient une preuve cryptographique de l'état de la chaîne subsidiaire à une hauteur donnée.

### Contenu d'une ancre

| Champ                     | Description                                          |
| ------------------------- | ---------------------------------------------------- |
| `layer_id`                | Identifiant de la couche subsidiaire                 |
| `layer_height`            | Hauteur de bloc sur la chaîne subsidiaire            |
| `state_root`              | Racine de Merkle de l'arbre d'état de la chaîne subsidiaire |
| `validator_set_hash`      | Hachage de l'ensemble des validateurs ayant signé l'engagement |
| `pqc_aggregate_signature` | Signature agrégée Dilithium-5 sur les données de l'ancre |
| `transaction_count`       | Nombre de transactions depuis la dernière ancre      |
| `compressed_state_proof`  | Preuve compressée de transition d'état               |

### Identifiants de couche et de rollup {#id-grammar}

Depuis la v3.2.2, un **nouvel** identifiant de couche (et un identifiant de rollup, qu'un rollup partage avec sa couche) doit respecter `^[a-z0-9][a-z0-9._-]{2,63}$` : de 3 à 64 caractères, lettres minuscules, chiffres, `.`, `_` et `-`, commençant par une lettre ou un chiffre. Le keeper le vérifie lors de la création de la couche, et une transaction qui échoue à cette vérification paie tout de même ses frais ; validez donc les identifiants côté client d'abord. Les identifiants créés avant la v3.2.2 ne sont pas affectés.

### Soumission d'une ancre {#anchor-submission}

Les ancres sont soumises à la chaîne principale via `MsgAnchorState`. Le keeper valide l'ancre selon les étapes suivantes :

1. **La couche existe et est active** — Le keeper vérifie que la couche existe dans l'état et possède actuellement le statut `active`.
2. **Intervalle minimal d'ancrage écoulé** — Le keeper vérifie qu'au moins `min_anchor_interval` blocs (par défaut : 100) se sont écoulés depuis la dernière ancre de cette couche.
3. **Signature agrégée PQC** — Le keeper s'assure que la signature agrégée PQC est présente et valide pour les données de l'ancre. La signature est vérifiée par rapport à la clé ML-DSA-87 enregistrée du **créateur de la couche** ; une ancre est refusée lorsque le créateur n'a enregistré aucune clé.

Une **ancre de règlement** écrite via `x/rdk` (un lot soumis avec une `anchor_signature`, depuis la v3.2.2) est un cas particulier : elle saute la vérification de l'intervalle minimal parce que les lots arrivent dans l'ordre, elle peut ancrer une couche encore à l'état `proposed` (rien sur la chaîne ne promeut une couche enregistrée par un rollup RDK), et elle n'est acceptée que si l'émetteur est le créateur de la couche lui-même. La vérification de la signature est la même.

### Période de contestation

Chaque ancre entre dans une **période de contestation** de **24 heures** (86,400 secondes, configurable par couche). Pendant cette période, toute partie peut contester l'ancre en soumettant une preuve de fraude via `MsgChallengeAnchor`. Si la preuve de fraude est valide, l'ancre est invalidée et l'état de la chaîne subsidiaire est ramené à l'ancre précédente.

Une fois la période de contestation expirée sans contestation aboutie, l'ancre est considérée comme finalisée.

### Lecture des ancres {#reading-anchors}

Les ancres sont **lisibles** via le service de requête multilayer. Deux requêtes exposent l'état des ancres à la fois via gRPC et REST :

* **`Anchor`** (`/qorechain/multilayer/v1/anchor/{layer_id}`) — renvoie la dernière ancre d'état d'une couche.
* **`Anchors`** (`/qorechain/multilayer/v1/anchors/{layer_id}`) — renvoie l'historique des ancres d'une couche.

Chaque ancre porte une signature Dilithium-5 (ML-DSA-87) du créateur de la couche. Le message signé dépend de la hauteur à laquelle l'ancre est soumise :

* **À partir de la v3.2.2 (hauteur mainnet 3,556,788, hauteur testnet 6,905,034) : v2.** Chaque champ de longueur variable est précédé d'une longueur sur 8 octets en big-endian, l'identifiant de chaîne fait partie du message, et le nombre de transactions ainsi que la preuve d'état compressée sont couverts :

```text
"qorechain-multilayer-anchor-v2"
‖ BE64(len(chain_id))            ‖ chain_id
‖ BE64(len(layer_id))            ‖ layer_id
‖ BE64(layer_height)
‖ BE64(len(state_root))          ‖ state_root
‖ BE64(len(validator_set_hash))  ‖ validator_set_hash
‖ BE64(transaction_count)
‖ BE64(len(compressed_state_proof)) ‖ compressed_state_proof
```

* **Avant la v3.2.2 : v1** (`layer_id ‖ layer_height (8-byte big-endian) ‖ state_root ‖ validator_set_hash`, sans préfixe de longueur et sans identifiant de chaîne, de sorte qu'une signature v1 est valide sur toutes les chaînes). La chaîne n'accepte plus d'ancre v1 à partir de la hauteur de la v3.2.2.

Le message pouvant changer d'une version à l'autre, un client doit choisir la forme d'après la hauteur du plan appliqué (`GET /cosmos/upgrade/v1beta1/applied_plan/v3.2.2` ; `"height":"0"` signifie non appliqué) plutôt que de la coder en dur. Pour un lot RDK, la correspondance est la suivante : `layer_id` = l'identifiant de couche du rollup, `layer_height` = l'indice du lot, `state_root` = la racine d'état du lot, `transaction_count` = le nombre de transactions du lot et une `compressed_state_proof` vide. `qorechaind query rdk anchor-sign-bytes <layer-id> <batch-index> <state-root-hex> --chain-id <id>` affiche ces octets hors ligne. Une signature prouve que la clé enregistrée du créateur a signé ces octets ; l'existence de l'ancre est une question qui relève de la chaîne, de sorte qu'un vérificateur doit lire l'ancre auprès d'un nœud de confiance. Aucune couche ni aucune ancre n'existe sur le mainnet (vérifié le 11 décembre 2026). Il s'agit de la primitive on-chain qui sous-tend les [reçus de règlement](/rollups/settlement-receipts) du Rollup Development Kit.

---

## Regroupement de frais inter-couches (CLFB)

Le CLFB permet à un paiement de frais unique sur la couche source de couvrir l'exécution sur plusieurs couches dans un chemin de transaction inter-couches.

### Calcul des frais

```
avgMultiplier = sum(layer_multiplier_i) / num_layers
bundledFee = (totalGas / 1000) * avgMultiplier
```

Où :

* `layer_multiplier_i` est le multiplicateur de frais de base pour chaque couche du chemin de transaction (chaîne principale = 1.0).
* `totalGas` est la consommation totale de gaz estimée sur l'ensemble des couches.
* Le résultat est libellé en **uqor** avec un frais minimum de 1 uqor.

### Exemple

Une transaction inter-couches touche trois couches : la chaîne principale (multiplicateur 1.0), une sidechain (multiplicateur 0.5) et une paychain (multiplicateur 0.1).

```
avgMultiplier = (1.0 + 0.5 + 0.1) / 3 = 0.533
bundledFee = (150,000 / 1000) * 0.533 = 80 uqor
```

Le CLFB peut être activé ou désactivé globalement via le paramètre `cross_layer_fee_bundling`, et chaque couche peut s'en exclure via son indicateur de configuration `cross_layer_fee_bundling_enabled`.

---

## Cycle de vie d'une couche

Chaque couche subsidiaire évolue à travers un cycle de vie bien défini :

```
Proposed --> Active --> Suspended --> Decommissioned
                  \                /
                   +-- Active <--+
```

| Statut             | Description                                                                     | Transitions autorisées    |
| ------------------ | ------------------------------------------------------------------------------- | ------------------------- |
| **Proposed**       | La couche a été enregistrée mais n'est pas encore activée                       | Active, Decommissioned    |
| **Active**         | La couche est opérationnelle et accepte les transactions                        | Suspended, Decommissioned |
| **Suspended**      | La couche est temporairement suspendue (par ex. pour maintenance ou pour des raisons de sécurité) | Active, Decommissioned    |
| **Decommissioned** | La couche est définitivement arrêtée (état terminal)                            | Aucune                    |

Les transitions de statut sont imposées par le keeper. Les transitions invalides (par ex. de Decommissioned à Active) sont rejetées.

---

## Paramètres

| Paramètre                      | Type   | Défaut          | Description                                             |
| ------------------------------ | ------ | --------------- | ------------------------------------------------------- |
| `max_sidechains`               | uint64 | `10` (mainnet), `64` (testnet) | Nombre maximum de sidechains actives                   |
| `max_paychains`                | uint64 | `50`            | Nombre maximum de paychains actives                    |
| `min_anchor_interval`          | uint64 | `100`           | Nombre minimum de blocs entre les ancres d'état        |
| `max_anchor_interval`          | uint64 | `1,000`         | Nombre maximum de blocs entre les ancres d'état (ancre forcée) |
| `default_challenge_period`     | uint64 | `86,400`        | Période de contestation par défaut en secondes (24 heures) |
| `min_sidechain_stake`          | string | `1,000,000,000` | Mise minimale pour créer une sidechain (1,000 QOR en uqor) |
| `min_paychain_stake`           | string | `100,000,000`   | Mise minimale pour créer une paychain (100 QOR en uqor) |
| `routing_enabled`              | bool   | `true`          | Activer le routage des transactions basé sur QCAI      |
| `routing_confidence_threshold` | string | `0.6`           | Confiance minimale pour les décisions de routage QCAI  |
| `cross_layer_fee_bundling`     | bool   | `true`          | Activer le regroupement de frais inter-couches global  |

Ce sont les valeurs renvoyées par `qorechaind query multilayer params` (REST : `/qorechain/multilayer/v1/params`) sur le mainnet et le testnet le 23 octobre 2026 ; lu le 11 décembre 2026, le `max_sidechains` du testnet est de 64. Depuis la v3.2.2, le `MsgUpdateParams` du module peut être routé, de sorte qu'une proposition de gouvernance peut les modifier.
