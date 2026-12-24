---
slug: /appendix/chain-parameters
title: Paramètres de la chaîne
sidebar_label: Paramètres de la chaîne
sidebar_position: 2
---

# Paramètres de la chaîne

Référence consolidée des paramètres de module des réseaux QoreChain, regroupés par module. Les paramètres peuvent être interrogés avec `qorechaind query <module> params` lorsque le module dispose d'une requête params (`pqc`, `amm`, `crossvm`, `lightnode`, `multilayer`, `reputation`, `rlconsensus` ; `ai`, `qca`, `rdk`, `bridge`, `abstractaccount` et `gasabstraction` utilisent `config`), et via REST uniquement pour les routes listées dans la [référence REST / gRPC](/api-reference/rest-grpc-endpoints). Les paramètres de `x/inflation` sont également servis via REST sur le mainnet depuis v3.2.3 (`/qorechain/inflation/v1/params`). Le 11 décembre 2026, les configurations `ai` et `fairblock` et les paramètres `xqore` ont répondu via REST sur les deux réseaux ; la configuration `qca` n'est pas servie via REST (501). Depuis la v3.2.6 (mainnet, 4 novembre 2026), les paramètres de `pqc`, `rlconsensus` et `reputation` sont servis via REST sur les deux réseaux, et les paramètres de `crossvm` et `rdk` sont servis sur les deux depuis la v3.2.5.

:::note
Les valeurs affichées ont été lues en direct sur le mainnet **`qorechain-vladi`** (EVM chain ID **9801**, il exécute désormais la version **v3.3.0**, appliquée à la hauteur 4,881,500 le 22 décembre 2026 par la proposition de gouvernance 22 ; la v3.2.10 a été appliquée à la hauteur 4,653,500 le 9 décembre 2026 par la proposition de gouvernance accélérée 21 ; la v3.2.9 a été appliquée à la hauteur 4,420,000 le 26 novembre 2026 par la proposition 18, la v3.2.8 a été appliquée à la hauteur 4,273,000 le 18 novembre 2026 par la proposition 17, la v3.2.7 a été appliquée à la hauteur 4,164,600 le 12 novembre 2026 par la proposition 16, la v3.2.6 a été appliquée à la hauteur 4,020,000 le 4 novembre 2026 et la v3.2.5 à la hauteur 3,906,833 le 29 octobre 2026) le 23 octobre 2026 (valeurs du genesis, sauf si une proposition de gouvernance les a modifiées ; ces cas sont signalés), les lignes des modules cœur ont été relues le 27 octobre 2026, les lignes qui dépendent de la v3.2.5 ont été relues le 30 octobre 2026, et les tableaux de paramètres de `pqc`, `reputation` et `rlconsensus` ont été comparés aux réponses REST du mainnet le 4 novembre 2026, en v3.2.6 (aucune valeur ne différait ; ces lectures précèdent les v3.2.7, v3.2.8 et v3.2.9, hormis les lignes qui portent une date postérieure, et la date de chaque ligne est celle de sa dernière lecture). Le testnet **`qorechain-diana`** (EVM chain ID **9800**) exécute la version **v3.3.0** (appliquée le 8 décembre 2026 à la hauteur 11,529,500 ; il a exécuté la v3.2.10 à partir du 24 novembre, la v3.2.9 à partir du 20 novembre, la v3.2.8 à partir du 12 novembre, la v3.2.7 à partir du 6 novembre et la v3.2.6 à partir du 27 octobre 2026 ; les valeurs ci-dessous ont été lues sur des versions antérieures, sauf là où une ligne indique une date postérieure). Ses valeurs sont identiques à celles du mainnet sauf indication contraire ; les différences restantes sont regroupées dans [Différences entre testnet et mainnet](#testnet-differences). Les durées exprimées en blocs sont converties au temps de bloc mesuré du mainnet, d'environ 4,8 secondes (le testnet produit un bloc environ toutes les 1,5 secondes ; les deux mesurés le 11 décembre 2026).
:::

---

## Module PQC (`x/pqc`)

| Paramètre                  | Valeur                     | Description                                                              |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | Les signatures post-quantiques sont le schéma principal                  |
| `allow_classical_fallback` | `false`                    | Le repli en mode classique uniquement est fermé ; les transactions de la voie Cosmos doivent être hybrides |
| `min_security_level`       | `5`                        | Niveau de sécurité NIST minimal pour un algorithme enregistré            |
| `default_migration_blocks` | `1,000,000`                | Durée par défaut d'une migration d'algorithme lancée par la gouvernance (environ 56 jours à des blocs de ≈4,8 s) |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2` (requis)               | Mode d'application : 0=désactivé, 1=optionnel, 2=requis                  |

Le registre des algorithmes (id 1 `dilithium5`, id 2 `mlkem1024`) fait partie de l'état de la chaîne et non d'un paramètre. Les clés sont enregistrées explicitement avec `MsgRegisterPQCKey` ou `MsgRegisterPQCKeyV2` ; il n'existe pas d'enregistrement automatique. Depuis v3.2.3, la chaîne refuse les clés publiques faibles, dégénérées et déjà utilisées, et `MsgRegisterPQCKeyV2` accepte une preuve de possession (`tx pqc register-key-v2 ... --pqc-key <name>`) que la chaîne vérifie lorsqu'elle est présente. Elle était facultative jusqu'à la v3.3.0. À partir de la v3.3.0 (testnet depuis le 8 décembre 2026, mainnet à partir de la hauteur 4,881,500), elle est requise pour tout nouvel enregistrement sur les deux réseaux : un enregistrement sans elle est refusé avant d'entrer dans un bloc (aucun frais), une preuve invalide qui atteint un bloc est refusée avec le code `pqc` 231 et les frais sont prélevés, et l'ancien `MsgRegisterPQCKey` est refusé. Les clés enregistrées auparavant continuent de fonctionner et peuvent être prouvées plus tard avec `tx pqc prove-key`.

### Limites de la fenêtre d'autorisation EVM {#evm-window-limits}

Les bornes d'une [fenêtre d'autorisation EVM](/getting-started/first-transaction#evm-window) sont des constantes du protocole et non des paramètres de module :

| Borne | Valeur |
| ----- | ----- |
| `blocks` maximal | 17,280 (environ 23 heures à des blocs de ≈4,8 s) |
| `max_txs` maximal | 1,000 |
| `max_value` | supérieur à 0 (uqor ; valeur transférée plus les frais maximaux de chaque transaction) |
| `allowed_targets` maximal | 16 adresses de destinataires (périmètre facultatif, v3.2.3) |

Depuis v3.2.3, une fenêtre peut aussi être restreinte avec `native_only` (transferts de QOR natif simples uniquement). `allowed_targets` limite quels contrats et tokens peuvent être touchés, pas combien : un token listé admet n'importe quel montant, y compris `approve`. Les fenêtres ne bornent que les transactions de la voie EVM signées de façon classique ; les messages Cosmos signés en hybride (appels cross-VM, authz) sont hors de leur champ.

---

## Module IA (`x/ai`)

La configuration du module (`qorechaind query ai config`) :

| Paramètre           | Valeur                 | Description                                                                 |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | Score d'anomalie au-delà duquel l'ante handler signale une transaction      |
| `routing_strategy`  | `reputation_weighted`  | Stratégie de routage                                                        |
| `risk_threshold`    | `0.8`                  | Seuil du score de risque                                                    |
| `max_tx_per_minute` | `600`                  | Limite de transactions par émetteur sur la voie Cosmos, comptée sur une fenêtre de 30 blocs (environ 144 s à des blocs de ≈4,8 s ; le nom est historique). Appliquée depuis v3.2.0 ; la valeur par défaut est 10 |
| `max_evm_tx_per_minute` | non défini (`0`) | Limite distincte par émetteur pour la voie EVM ; `0` signifie que `max_tx_per_minute` s'applique. Le décompte est partagé par les deux voies |
| `anomaly_action` | non défini (flag) | `flag` note, enregistre et émet un événement sans refuser ; `reject` refuse aussi une transaction dont le score dépasse `anomaly_threshold` |

Les poids de scoring de fraude et les seuils de gravité décrits sur la page [Moteur d'IA](/architecture/ai-engine) sont des constantes du détecteur, et non des paramètres de module.

---

## Module Réputation (`x/reputation`)

| Paramètre   | Valeur | Description                                          |
| ----------- | ------ | ---------------------------------------------------- |
| `alpha`     | `0.30` | Poids du score de disponibilité (S\_i) dans la formule de réputation |
| `beta`      | `0.35` | Poids du score de participation (P\_i)               |
| `gamma`     | `0.20` | Poids du score communautaire (C\_i)                  |
| `delta`     | `0.15` | Poids du score d'ancienneté (T\_i)                   |
| `lambda`    | `1000` | Échelle de décroissance temporelle pour les scores historiques |
| `min_score` | `0.10` | Plancher d'un score de réputation                    |

Formule de réputation : `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i` avec une décroissance temporelle appliquée aux scores historiques.

---

## Module QCA (`x/qca`)

:::note Implémenté, pas encore actif
La logique CPoS à triple pool est implémentée dans `x/qca` et ces paramètres sont enregistrés on-chain, mais ils ne sont **pas encore intégrés à la production de blocs, aux récompenses, au slashing ni au décompte de la gouvernance**. Le slashing en vigueur est celui du module standard `x/slashing` (voir [Staking, slashing, gouvernance, frais et EVM](#core-modules)). Voir [Mécanisme de consensus](/architecture/consensus-mechanism).
:::

La configuration (`qorechaind query qca config`) :

| Paramètre                       | Valeur              | Description                                           |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | Paramètre du genesis pour la pondération par la réputation |
| `min_reputation_score`          | `0.1`               | Score de réputation minimal                           |
| `pool_classification_interval`  | `1000` blocs        | Blocs entre deux classifications des pools            |
| `pool_weight_rpos`              | `0.40`              | Poids de proposition du pool RPoS                     |
| `pool_weight_dpos`              | `0.35`              | Poids de proposition du pool DPoS                     |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | Délégation minimale pour le pool DPoS (10 000 QOR)  |
| `pool_rep_percentile_rpos`      | `70`                | Percentile de réputation pour le pool RPoS            |
| `bonding_alpha`                 | `0.1`               | Paramètre de la courbe de bonding                     |
| `bonding_beta`                  | `1.0`               | Paramètre de la courbe de bonding                     |
| `bonding_phase_multiplier`      | `1.5`               | Multiplicateur de phase de la courbe de bonding       |
| `slashing_base_rate`            | `0.01`              | Taux de base du slashing progressif                   |
| `slashing_escalation_factor`    | `1.5`               | Facteur d'escalade du slashing progressif             |
| `slashing_max_penalty`          | `0.33`              | Pénalité maximale du slashing progressif              |
| `slashing_decay_halflife`       | `100,000` blocs     | Demi-vie de décroissance du slashing progressif       |
| `qdrw_enabled`                  | `false`             | Le décompte QDRW est désactivé                        |
| `qdrw_xqore_multiplier`         | `2.0`               | Poids de xQORE dans la formule QDRW                   |
| `qdrw_rep_min_multiplier`       | `0.5`               | Borne inférieure du multiplicateur de réputation      |
| `qdrw_rep_max_multiplier`       | `2.0`               | Borne supérieure du multiplicateur de réputation      |

---

## Module Burn (`x/burn`)

| Paramètre              | Valeur                       | Description                                           |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | Fraction du collecteur de frais brûlée                |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | Frais de burn forfaitaires pour la création d'un contrat |
| `ai_service_burn_rate` | `0.50`                       | Fraction des frais des services d'IA brûlée           |
| `bridge_burn_rate`     | `1.00`                       | Fraction des frais de bridge brûlée                   |
| `failed_tx_burn_rate`  | `0.10`                       | Fraction du gas des transactions échouées brûlée (appliquée par la chaîne depuis v3.2.2) |
| `validator_share`      | `0.37`                       | Fraction distribuée aux validateurs                   |
| `treasury_share`       | `0.20`                       | Fraction envoyée à la trésorerie                      |
| `staker_share`         | `0.10`                       | Fraction distribuée aux stakers                       |
| `light_node_share`     | `0.03`                       | Fraction distribuée aux nœuds légers                  |
| `enabled`              | `true`                       | Indicateur d'activation du module                     |

La répartition des frais est de **37 / 30 / 20 / 10 / 3** entre validateurs, burn, trésorerie, stakers et nœuds légers ; les parts doivent totaliser `1.00`. Un `milestone_burn_schedule` existe également. Voir [Tokenomics](/architecture/tokenomics).

Les valeurs ci-dessus sont celles du mainnet. Le testnet (v3.3.0, lu le 14 décembre 2026) a `gas_burn_rate` `0.10`, `validator_share` `0.40`, `staker_share` `0.12` et une `developer_share` supplémentaire de `0.15` (versée au pool communautaire tant que `developer_address` est vide, comme c'est le cas sur le testnet) ; il répartit aussi l'émission séparément des frais. Voir [Différences entre testnet et mainnet](#testnet-differences).

---

## Module xQORE (`x/xqore`)

:::caution Pas encore disponible on-chain
La comptabilité du module xQORE existe, mais il n'existe **aucune transaction de verrouillage ou de déverrouillage** sur aucun des deux réseaux : aucun QOR ne peut actuellement être verrouillé et aucun xQORE n'a été émis. Seules des requêtes de lecture existent (`GET /qorechain/xqore/v1/params`, `/position/{address}` et `/totals`, ainsi que `qorechaind query xqore`), et les totaux sont à zéro (vérifié le 11 décembre 2026). Les valeurs ci-dessous correspondent à la configuration du genesis.
:::

| Paramètre                 | Valeur                 | Description                                          |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | Multiplicateur de pouvoir de vote pour les détenteurs de xQORE |
| `min_lock_amount`         | `1,000,000 uqor`       | Montant minimal à verrouiller (1 QOR)                |
| `penalty_burn_rate`       | `0.0`                  | Fraction des pénalités de sortie brûlée (toutes sont redistribuées) |
| `rebase_interval`         | `100` blocs            | Blocs entre deux événements de rebase PvP            |
| `enabled`                 | `true`                 | Indicateur d'activation du module                    |

Pénalités de sortie : 50 % (verrouillage de moins de 30 jours), 35 % (30–90 jours), 15 % (90–180 jours), 0 % (plus de 180 jours). Multiplicateurs de verrouillage : 1,0 / 1,2 / 1,4 / 1,7 / 2,0 à 0 / 90 / 180 / 365 / 730 jours.

---

## Module Inflation (`x/inflation`)

| Paramètre              | Valeur                  | Description                                           |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule` (historique) ou `fixed` (depuis v3.1.94)   |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86 000 QOR) | Émis par époque en mode fixe (16 239 QOR avant la proposition de gouvernance 10, 19 octobre 2026) |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590 000 000 QOR) | Plafond cumulé strict (114 285 714 QOR avant la proposition 10) |
| `epoch_length`         | `43,200` blocs          | Blocs par époque (environ 57,6 heures à des blocs de ≈4,8 s) |
| `schedule`             | 17,5 %, 11 %, 7 %, 7 %, 2 % | Taux annuels historiques, inutilisés en mode fixe |
| `enabled`              | `true`                  | Indicateur d'activation du module                     |

Le module émet cette émission vers le collecteur de frais jusqu'à ce que le plafond soit atteint. La première époque à 86 000 QOR commence au bloc 3,672,000. Le 23 octobre 2026 (époque 86), 105 420 896,21 QOR avaient été émis et il restait 484 579 103,79 QOR sous le plafond (`GET /qorechain/inflation/v1/epoch_info`). Voir [Tokenomics](/architecture/tokenomics#supply-and-emission).

---

## Module Consensus RL (`x/rlconsensus`)

Le module `x/rlconsensus` implémente **PRISM**, la couche d'optimisation par apprentissage par renforcement. Sur le mainnet, il est en mode observation : aucun poids de politique n'est chargé, il n'ajuste donc rien, et les quatre messages de contrôle de PRISM sont désactivés par le disjoncteur (voir [État du disjoncteur](#circuit-breaker)). Sur le testnet, l'agent fonctionne en **mode shadow** avec une petite politique de démonstration chargée : il observe tous les 10 blocs et enregistre une action proposée sans modifier aucune valeur. Le tableau donne les valeurs du mainnet ; le testnet ne diffère que par `agent_mode` (`0`, shadow). Les deux réseaux les servent via REST (`GET /qorechain/rlconsensus/v1/params`, depuis la v3.2.6 ; le mainnet a répondu 200 avec les valeurs ci-dessous le 4 novembre 2026). L'agent du mainnet n'a effectué aucun pas (`total_steps` `0`).

| Paramètre                        | Valeur         | Description                                                   |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | Indicateur d'activation du module                             |
| `observation_interval`           | `10`           | Blocs entre les échantillons d'observation de PRISM           |
| `agent_mode`                     | `1` (conservative) | Mode de l'agent : 0=shadow, 1=conservative, 2=autonomous, 3=paused |
| `max_change_conservative`        | `0.10`         | Changement de paramètre maximal par action en mode conservative |
| `max_change_autonomous`          | `0.25`         | Changement de paramètre maximal par action en mode autonomous |
| `circuit_breaker_window`         | `50`           | Fenêtre du disjoncteur                                        |
| `circuit_breaker_threshold`      | `0.50`         | Seuil du disjoncteur                                          |
| `reward_weight_throughput`       | `0.30`         | Poids de récompense pour le débit                             |
| `reward_weight_finality`         | `0.25`         | Poids de récompense pour la finalité                          |
| `reward_weight_decentralization` | `0.20`         | Poids de récompense pour la décentralisation                  |
| `reward_weight_mev`              | `0.15`         | Poids de récompense pour le MEV                               |
| `reward_weight_failed_txs`       | `0.10`         | Poids de récompense pour les transactions échouées            |
| `default_block_time_ms`          | `5000`         | Temps de bloc par défaut dans la base d'observation (et non le temps de bloc réel) |
| `default_base_gas_price`         | `100`          | Prix de base du gas par défaut dans la base d'observation     |
| `default_validator_set_size`     | `100`          | Taille par défaut de l'ensemble de validateurs dans la base d'observation |

---

## Module Bridge (`x/bridge`)

:::caution Pas en production
Les 37 configurations de chaînes sont en statut `pending` sur les deux réseaux, et aucune opération de bridge n'a été créée. Le mainnet n'a aucun validateur de bridge ni aucun canal IBC. Le testnet a trois validateurs de bridge enregistrés à des fins de test et dix canaux de transfert ICS-20 ouverts vers des réseaux de test publics (vérifié le 11 décembre 2026). Voir [Architecture du bridge](/architecture/bridge-architecture).
:::

`GET /qorechain/bridge/v1/config` :

| Paramètre                  | Valeur                      | Description                                       |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | Validateurs requis pour l'ensemble d'attestation  |
| `attestation_threshold`    | `7`                         | Attestations requises                             |
| `challenge_period_secs`    | `86400`                     | Période de contestation (24 heures)               |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100 000 QOR) | Les transferts supérieurs à ce montant attendent la fin de la période de contestation |
| `enabled`                  | `true`                      | Indicateur d'activation du module                 |

Les paramètres propres à chaque chaîne (`min_confirmations`, `max_single_transfer`, `daily_limit`) se trouvent dans la configuration de chaque chaîne, et non dans les paramètres du module.

---

## Module Multicouche (`x/multilayer`)

| Paramètre                      | Valeur           | Description                                       |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10` (testnet : `64`) | Nombre maximal de sidechains enregistrées    |
| `max_paychains`                | `50`             | Nombre maximal de paychains enregistrées          |
| `min_anchor_interval`          | `100`            | Intervalle d'ancrage minimal (blocs)              |
| `max_anchor_interval`          | `1000`           | Intervalle d'ancrage maximal (blocs)              |
| `default_challenge_period`     | `86400` s        | Période de contestation par défaut (1 jour)       |
| `min_sidechain_stake`          | `1,000,000,000`  | Stake minimal pour enregistrer une sidechain (1 000 QOR) |
| `min_paychain_stake`           | `100,000,000`    | Stake minimal pour enregistrer une paychain (100 QOR) |
| `routing_enabled`              | `true`           | Routage inter-couches activé                      |
| `routing_confidence_threshold` | `0.6`            | Seuil de confiance pour le routage automatique    |
| `cross_layer_fee_bundling`     | `true`           | Un seul paiement de frais peut couvrir plusieurs couches |

---

## Module Cross-VM (`x/crossvm`)

| Paramètre             | Valeur  | Description                                    |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | Taille maximale d'un message cross-VM en octets (64 Ko) |
| `max_queue_size`      | `1000`  | Nombre maximal de messages en attente dans la file cross-VM |
| `queue_timeout_blocks`| `100`   | Blocs avant l'expiration d'un message en attente |
| `enabled`             | `true`  | Indicateur d'activation du module              |
| `bridge_allowed_targets` | `[]` (vide) sur le mainnet ; sur le testnet, huit entrées `cosmwasm:qor1...` et une entrée `svm:`, le System program `svm:11111111111111111111111111111111` (lu le 11 décembre 2026 ; la liste évolue avec la gouvernance) | Liste d'autorisation, gérée par la gouvernance, des contrats cibles que le pont cross-VM peut appeler (v3.2.5) ; une liste vide n'en autorise aucun |
| `bridge_target_pins` | vide sur le mainnet ; une entrée par contrat épinglé sur le testnet | Lie une entrée de la liste d'autorisation au code que le contrat doit exécuter |
| `max_pending_per_sender` | `100` | Nombre maximal d'appels en file d'attente qu'un même émetteur peut avoir en attente |
| `max_cosmos_tx_gas` | `50000000` | Limite de gas maximale qu'une transaction de la voie Cosmos peut déclarer |
| `record_retention_blocks` | `100000` | Durée de conservation des enregistrements d'appels en file d'attente terminés |
| `max_block_wasm_gas` | `3000000` | Budget d'exécution QoreChain Native par bloc |
| `max_tx_wasm_share_bps` | `5000` | Part de ce budget qu'une transaction peut utiliser (points de base) |
| `max_block_level_wasm_gas` | `10000000` | Limite pour un appel de contrat effectué en dehors d'une transaction |
| `queue_wasm_reserve_bps` | `2500` | Part du budget du bloc réservée à la file d'attente |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | Utilisation du budget au-delà de laquelle le facteur de congestion augmente, et son plafond (`wasm_congestion_factor_micro` indique le facteur actuel ; `1000000` vaut 1,0) |
| `max_block_upload_bps` | `5000` | Réserve de dépôt de code par bloc, en part du budget de transactions |
| `max_queue_timeouts_per_block` | `100` | Nombre maximal d'appels en file d'attente expirés dans un même bloc |

Sur le testnet, la proposition de gouvernance 32 (adoptée le 3 novembre 2026) a activé le precompile du pont EVM vers QoreChain Native à `0x...0901` et rempli la liste d'autorisation ; il est testé, voir [Historique des versions](/appendix/version-history#v327). Depuis la v3.2.10, le pont du testnet atteint aussi les programmes SVM de la liste d'autorisation (voir [De l'EVM vers la SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `MsgCrossVMCall` est toujours désactivé sur le mainnet par le disjoncteur et ne figure pas sur la liste du testnet (les deux listes lues le 29 novembre 2026). Les sens qui existent sont listés dans [Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what). Depuis la v3.2.5, les deux réseaux servent ces valeurs via REST (`GET /qorechain/crossvm/v1/params`) ; avant la v3.2.5, le mainnet répondait 501.

---

## Module SVM (`x/svm`)

Valeurs du genesis :

| Paramètre               | Valeur       | Description                                  |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | Taille binaire maximale d'un programme en octets (10 Mo) |
| `max_account_data_size` | `10485760`   | Taille maximale des données d'un compte en octets (10 Mo) |
| `compute_budget_max`    | `1400000`    | Unités de calcul maximales par transaction (1,4 M) |
| `lamports_per_byte`     | `3480`       | Coût de loyer par octet en lamports          |
| `rent_exemption_multi`  | `2.0`        | Années de loyer requises pour l'exemption    |
| `enabled`               | `true`       | Indicateur d'activation du module            |
| `svm_slot_offset`       | `0`          | Décalage de slot                             |
| `default_sig_scheme`    | `0`          | Schéma de signature par défaut               |
| `max_cpi`               | `4`          | Profondeur maximale d'invocation inter-programmes |

Le tableau indique les valeurs du genesis. Le 29 novembre 2026, `GET /qorechain/svm/v1/params` indiquait `enabled` `false` sur le mainnet, où la voie de transactions SVM est fermée, et `enabled` `true` sur le testnet, où elle est ouverte (voir [Réseaux](/appendix/networks)).

Les deux réseaux indiquent aussi des limites sur la valeur que la SVM détient et déplace. Au 14 décembre 2026 :

| Paramètre | Mainnet | Testnet | Description |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000` (10 000 QOR) | Plafond des uqor que le compte du module SVM détient ; `0` signifie aucun plafond |
| `max_custody_hard_uqor` | `0` | `1000000000000` (1 000 000 QOR) | Plafond absolu sur le même solde ; `0` signifie aucun plafond |
| `max_account_excess_uqor` | `0` | `10000000000` (10 000 QOR) | Plafond de ce qu'un compte détient au-dessus de son minimum exempté de loyer ; `0` signifie aucun plafond |

Le testnet (v3.3.0) indique d'autres champs : `deploy_mode` (`PERMISSIONLESS`), `xvm_link_allow_upgradeable` (`true`), `xvm_bridge_any_cpi` (`false`) et des limites de valeur par transaction, par signataire, pour toute la chaîne et par fenêtre, toutes à `0` (aucune limite). La voie SVM du mainnet est fermée.

---

## Module RDK (`x/rdk`)

`qorechaind query rdk config` :

| Paramètre                   | Valeur               | Description                                   |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100` (testnet : `200`) | Nombre maximal de rollups enregistrés      |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| Stake minimal d'un opérateur (10 000 QOR)     |
| `rollup_creation_burn_rate` | `0.01`               | Fraction du stake de création brûlée (1 %)    |
| `default_challenge_window`  | `604,800` s (testnet : `3,600` s) | Fenêtre de contestation par défaut (7 jours ; 1 heure sur le testnet) |
| `max_da_blob_size`          | `2,097,152`          | Taille maximale d'un blob DA en octets (2 Mo) |
| `blob_retention_blocks`     | `432,000`            | Blocs de conservation des blobs DA (environ 24 jours à des blocs de ≈4,8 s) |
| `max_batches_per_block`     | `10`                 | Nombre maximal de lots traités par bloc       |

Les mêmes valeurs sont servies via REST à `GET /qorechain/rdk/v1/params` sur les deux réseaux depuis la v3.2.5 (vérifié le 30 octobre 2026). Depuis la v3.2.5, ces paramètres du RDK sont modifiés par la gouvernance. Aucun rollup n'a été créé sur le mainnet ; le testnet a des rollups (30 listés, dont 27 actifs, le 11 décembre 2026).

---

## Module FairBlock (`x/fairblock`)

Valeurs du genesis. `GET /qorechain/fairblock/v1/config` répond sur les deux réseaux et affichait les mêmes valeurs le 11 décembre 2026 :

| Paramètre            | Valeur  | Description                                 |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | Le chiffrement tIBE de FairBlock est désactivé |
| `tibe_threshold`     | `5`     | Nombre minimal de parts de clé de déchiffrement requises |
| `decryption_delay`   | `3`     | Blocs après finalisation avant déchiffrement |
| `max_encrypted_size` | `65536` | Taille maximale de la charge utile chiffrée en octets |

---

## Module d'abstraction du gas (`x/gasabstraction`)

Configuration du genesis (`enabled = true`, `native_denom = uqor`) :

| Dénomination du jeton | Taux de conversion | Description            |
| --------------------- | ------------------ | ---------------------- |
| `uqor`                | `1.0`              | Jeton natif QOR (1:1)  |
| `ibc/USDC`            | `1.0`              | USDC ponté via IBC     |
| `ibc/ATOM`            | `10.0`             | ATOM ponté via IBC     |

Le taux de conversion est le taux utilisé lors de la conversion de frais payés dans ce jeton.

:::note Aucun jeton de frais IBC accepté
Aucun canal IBC n'est ouvert sur le mainnet, donc aucun `ibc/USDC` ni `ibc/ATOM` ne peut y exister . Le testnet a des canaux IBC, mais sa liste de jetons acceptés est elle aussi `uqor` uniquement (la liste en vigueur sur les deux réseaux ne contient que `uqor`). Les frais sont payés en `uqor`.
:::

---

## Module Nœud léger (`x/lightnode`)

| Paramètre                | Valeur             | Description                                          |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | Frais d'enregistrement d'un nœud léger         |
| `heartbeat_interval`     | `1000` blocs       | Blocs entre deux heartbeats requis (environ 80 minutes à des blocs de ≈4,8 s) |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1 000 QOR) | Stake minimal délégué par l'opérateur |
| `reward_share`           | `0.03`             | Part du collecteur de frais réservée aux nœuds légers |
| `min_uptime_for_rewards` | `0.80`             | Fraction de disponibilité minimale pour être éligible aux récompenses |
| `max_light_nodes`        | `10,000`           | Nombre maximal de nœuds légers enregistrés           |
| `heartbeat_grace_period` | `100` blocs        | Période de grâce pour un heartbeat en retard         |

La comptabilité des récompenses est active. `GET /qorechain/lightnode/v1/reward_pool` indique le pool (`balance`, `reserved`, `outstanding`, `payable`, `distributable`) et la borne de récompense par nœud. Depuis v3.2.3, cette borne est `max_reward_per_month_per_node`, soit **2 000 QOR (`2000000000` uqor) par nœud et par période de 30 jours**, calculée au prorata du temps de bloc et pondérée par la disponibilité du nœud ; l'ancienne valeur par bloc (`max_reward_per_block_per_node`, `1713` uqor) est toujours indiquée. Le 11 décembre 2026, le pool du mainnet détenait une réserve d'environ 10 325,9 QOR (`reserved`). L'enregistrement est ouvert et soumis à licence : à cette date, douze licences `lightnode_operator` avaient été accordées sur chaque réseau et quatre nœuds légers étaient enregistrés sur chacun (dont trois actifs sur le mainnet) (`GET /qorechain/license/v1/holders/lightnode_operator`, `GET /qorechain/lightnode/v1/stats`). Voir [Nœud léger](/light-node/overview#reward-program-status) et [Tokenomics](/architecture/tokenomics#stranded-and-reserve).

---

## Module AMM (`x/amm`)

| Paramètre               | Valeur                        | Description                         |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | Frais de swap (0,30 %)              |
| `protocol_fee_bps`      | `10`                          | Part des frais de protocole (0,10 %) |
| `min_liquidity`         | `1000`                        | Liquidité minimale                  |
| `max_pools_per_creator` | `50`                          | Nombre maximal de pools par créateur |
| `lp_token_decimals`     | `6`                           | Décimales d'affichage des parts LP (les parts sont des entrées de registre, pas des jetons) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | Frais de création d'un pool         |
| `max_swap_impact_bps`   | `500`                         | Impact de prix maximal d'un swap (5 %) |
| `enabled`               | `true`                        | Indicateur d'activation du module   |

Le mainnet n'a aucun pool ; le testnet en a (7 au 11 décembre 2026). `MsgPausePool` / `MsgResumePool` sont désactivés sur le mainnet.

---

## Comptes intelligents (`x/abstractaccount`)

:::caution Désactivé sur le mainnet
Sur le mainnet, `enabled` vaut `false` (sur le testnet il vaut `true`, vérifié le 27 octobre 2026) : l'enregistrement d'un authentificateur, l'exécution via un authentificateur et la création d'un compte intelligent sont tous refusés tant que le module est désactivé. Vérifiez `GET /qorechain/abstractaccount/v1/config` avant de construire sur ces fonctionnalités.
:::

| Paramètre             | Valeur   | Description                      |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false` (testnet : `true`) | Indicateur d'activation du module |
| `max_session_keys`    | `10`     | Nombre maximal de clés de session par compte |
| `max_spending_rules`  | `5`      | Nombre maximal de règles de dépense |
| `default_session_ttl` | `86400` s| Durée de vie par défaut d'une clé de session |

---

## Module de staking à verrouillage temporel (`x/stakingtier`)

`GET /qorechain/stakingtier/v1/params`, lu le 14 décembre 2026 ; identique sur les deux réseaux :

| Paramètre | Valeur | Description |
| --- | --- | --- |
| `enabled` | `true` | Indicateur d'activation du module |
| `lock_tiers` | 3, 6 et 12 mois | Durées de verrouillage |
| `min_lock_amount` | `10000000` uqor (10 QOR) | Montant minimal d'un verrouillage |
| `early_unlock_penalty_bps` | `500` (5 %) | Pénalité brûlée lorsqu'un verrouillage est terminé de façon anticipée |

La réponse contient aussi des paramètres de bonus, qui ne constituent pas un rendement promis et peuvent être modifiés par la gouvernance. Voir [Staking à verrouillage temporel](/user-guide/staking-and-delegation#time-locked-staking).

---

## Staking, slashing, gouvernance, frais et EVM {#core-modules}

Modules standard du Cosmos SDK et de l'EVM, tous lus en direct sur le mainnet le 27 octobre 2026 (inchangés par rapport aux lectures précédentes). Le testnet correspond, sauf pour les périodes de vote de gouvernance, les precompiles EVM actifs et la permission d'instanciation de QoreChain Native (voir [Différences entre testnet et mainnet](#testnet-differences)).

| Module | Paramètre | Valeur |
| --- | --- | --- |
| Staking | `unbonding_time` | 1,814,400 s (21 jours) |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| Slashing | `signed_blocks_window` | 10,000 blocs (environ 13 heures à des blocs de ≈4,8 s) |
| | `min_signed_per_window` | 5 % (un validateur qui signe moins de 5 % de la fenêtre est jailed) |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | 1 % |
| | `slash_fraction_double_sign` | 5 % |
| Gouvernance | `min_deposit` | 10,000,000 uqor (10 QOR) |
| | `max_deposit_period` / `voting_period` | 172,800 s (2 jours) chacun |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| Distribution | `community_tax` | 0.02 |
| Marché des frais | `min_gas_price` | 0,1 uqor par gas |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| Block | `max_gas` (lu le 11 décembre 2026) | 500,000,000 |
| EVM | plafond de gas par transaction (`GET /qorechain/pqc/v1/evm_limits`, lu le 11 décembre 2026) | 16,777,216 sur les deux réseaux (mainnet lu le 22 décembre 2026 après la v3.3.0 ; il était à 30,000,000 auparavant) |
| EVM | `precompile_input_max_bytes` (même route, lu le 14 décembre 2026) | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor` (18 décimales) |
| | accès à la création / à l'appel de contrats | sans permission |
| | `active_static_precompiles` | vide sur le mainnet (aucun precompile EVM n'est actif ; le testnet en a douze d'actifs, voir ci-dessous) |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## État du disjoncteur {#circuit-breaker}

La chaîne peut désactiver des types de messages individuels grâce au disjoncteur du Cosmos SDK, contrôlé par le compte d'opérations de la fondation et par la gouvernance. Un type de message désactivé est rejeté au niveau de l'ante handler sur toutes les voies. La liste en direct se trouve à `GET /cosmos/circuit/v1/disable_list`.

**Mainnet (29 novembre 2026, 17 entrées) :** authz `MsgGrant` ; création de comptes de vesting (`MsgCreateVestingAccount`, `MsgCreatePermanentLockedAccount`, `MsgCreatePeriodicVestingAccount`) ; QoreChain Native `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2` ; AMM `MsgPausePool`, `MsgResumePool` ; `crossvm.MsgCrossVMCall` ; `multilayer.MsgUpdateLayerStatus` ; `pqc.MsgDeprecateAlgorithm`, `pqc.MsgDisableAlgorithm` ; et les quatre messages de contrôle de PRISM (`MsgSetAgentMode`, `MsgUpdatePolicy`, `MsgUpdateRewardWeights`, `MsgResumeAgent`). La voie EVM (`MsgEthereumTx`) est **ouverte** : elle a été désactivée du 16 au 25 septembre et rouverte par la mise à niveau v3.2.0.

**Testnet (29 novembre 2026, 1 entrée) :** `MsgStoreCode` de QoreChain Native (envoi de contrat). L'instanciation n'y est pas désactivée. Auparavant, le 7 novembre 2026, la liste contenait aussi `MsgExecuteProgram` de SVM (suspendu par la proposition de gouvernance 31 du testnet).

Tout type de message qui ne figure pas sur la liste d'un réseau y est activé, y compris les messages standard de bank, staking, gouvernance, distribution et d'enregistrement `x/pqc`. Sur le mainnet, la liste comprend authz `MsgGrant`. La liste est contrôlée par la gouvernance et peut changer ; interrogez-la toujours.

---

## Différences entre testnet et mainnet {#testnet-differences}

Lu en direct le 27 octobre 2026 et revérifié le 30 octobre 2026 après la mise à niveau v3.2.5 ; les routes, les tableaux de paramètres cités plus haut, le nombre d'entrées du disjoncteur, la liste des précompilés et la proposition ont été relus sur le mainnet le 4 novembre 2026 après la v3.2.6. Le mainnet `qorechain-vladi` exécute la **v3.3.0** (depuis la hauteur 4,881,500, 22 décembre 2026, proposition de gouvernance 22 ; la v3.2.10 a été appliquée à la hauteur 4,653,500 le 9 décembre 2026 par la proposition de gouvernance accélérée 21, la v3.2.9 a été appliquée à la hauteur 4,420,000 le 26 novembre 2026, la v3.2.8 a été appliquée à la hauteur 4,273,000 le 18 novembre 2026, la v3.2.7 a été appliquée à la hauteur 4,164,600 le 12 novembre 2026, la v3.2.6 à la hauteur 4,020,000 le 4 novembre 2026, la v3.2.5 à la hauteur 3,906,833 le 29 octobre 2026 et la v3.2.4 à la hauteur 3,742,566 le 23 octobre 2026). Le testnet `qorechain-diana` exécute la **v3.3.0** depuis la hauteur 11,529,500 (8 décembre 2026, proposition accélérée du testnet 73), onze jours d'avance sur le mainnet : la v3.2.4 l'a atteint à la hauteur 8,337,253 (19 octobre 2026), la v3.2.5 à la hauteur 8,890,800 (26 octobre), la v3.2.6 à la hauteur 8,970,638 (27 octobre), la v3.2.7 à la hauteur 9,594,600 (6 novembre), la v3.2.8 à la hauteur 9,929,500 (12 novembre), la v3.2.9 à la hauteur 10,424,000 (20 novembre), la v3.2.10 à la hauteur 10,654,800 (24 novembre) et la v3.3.0 à la hauteur 11,529,500 (8 décembre). Les valeurs du testnet dans le tableau ont été relues le 7 novembre 2026 (liste des precompiles, disjoncteur, liste d'autorisation cross-VM) ; le disjoncteur et la liste d'autorisation cross-VM ont été relus sur les deux réseaux, avec l'indicateur SVM `enabled`, le 29 novembre 2026 ; le reste de la colonne testnet date des lectures précédentes. Le testnet est un réseau de préproduction qui reçoit chaque version en premier et est réglé pour les tests ; les valeurs ci-dessous diffèrent donc de celles du mainnet. Outre le réglage du testnet et les choix de la gouvernance, le testnet porte les ajouts de la v3.2.7 et de la v3.2.8, qui sont aussi sur le mainnet (la v3.2.7 depuis le 12 novembre 2026, la v3.2.8 depuis le 18 novembre 2026 ; listés dans [Historique des versions](/appendix/version-history#v328)). Le 19 novembre 2026, le disjoncteur du mainnet suspendait toujours les messages listés dans le tableau ci-dessous ; les ajouts liés aux contrats et au cross-VM qui en ont besoin restent donc suspendus sur le mainnet pour le moment. Les valeurs de staking, de slashing, de distribution, de fee-market, d'ERC-20, d'AMM, de light node, de bridge, de gas-abstraction et de staking à verrouillage temporel listées sur cette page ont été comparées une à une sur des versions antérieures et concordaient ; le testnet v3.3.0 a d'autres champs de paramètres que ce tableau ne liste pas.

| Domaine | Mainnet | Testnet |
| ---- | ------- | ------- |
| Périodes de vote de gouvernance | `voting_period` 172,800 s (2 jours) ; `expedited_voting_period` 86,400 s (1 jour) | `voting_period` 14,400 s (4 heures) ; `expedited_voting_period` 3,600 s (1 heure). Les dépôts, le quorum et les seuils sont identiques |
| `x/inflation` | `emission_mode` `fixed` ; `fixed_epoch_emission` 86,000 QOR ; `max_total_emission` 590,000,000 QOR ; `target_apy_bps` `0` | `emission_mode` `target_apy` ; `target_apy_bps` `2000` ; `fixed_epoch_emission` 16,239 QOR ; `max_total_emission` 3,950,390,341,362,112,750 uqor, déjà atteint (`remaining_emission` `0` à `/qorechain/inflation/v1/epoch_info`, le testnet ne mint donc plus rien) |
| Bornes et source de l'émission | aucune indiquée | `min_epoch_emission` 100 000 QOR et `max_epoch_emission` 161 795 QOR par époque ; `emission_source` `mint` (lu le 14 décembre 2026) |
| Precompiles statiques EVM actifs | aucun (`[]`) | douze (lu le 14 décembre 2026) : `0x...0100`, `0x...0400`, les precompiles standard de staking (`0x...0800`), de distribution (`0x...0801`), ICS-20 (`0x...0802`), de bank (`0x...0804`), de gouvernance (`0x...0805`) et de slashing (`0x...0806`) (ajoutés par la proposition de gouvernance 78 du testnet, 13 décembre 2026), le pont cross-VM à `0x...0901` (actif depuis la proposition 32 du testnet, avec une liste d'autorisation de contrats examinés), le precompile des paramètres PRISM à `0x...0C01` et les precompiles à `0x...0a01` et `0x...0a02` |
| Agent PRISM (`x/rlconsensus`) | Mode observation, aucune politique chargée ; messages de contrôle désactivés | Mode shadow avec une politique de démonstration (définie par la gouvernance du testnet) ; `GET /qorechain/rlconsensus/v1/...` répond sur les deux réseaux depuis la v3.2.6 |
| Comptes intelligents (`x/abstractaccount`) | `enabled` `false` | `enabled` `true` |
| RDK (`x/rdk`) | `max_rollups` 100 ; `default_challenge_window` 604,800 s | `max_rollups` 200 ; `default_challenge_window` 3,600 s |
| Multilayer (`x/multilayer`) | `max_sidechains` 10 | `max_sidechains` 64 |
| Permission d'instanciation de QoreChain Native | `Nobody` | `Everybody` (l'envoi de code reste `Nobody` sur les deux) |
| Disjoncteur | 17 entrées (29 novembre 2026, voir ci-dessus), dont `MsgCrossVMCall`, `MsgInstantiateContract`, `MsgInstantiateContract2` et authz `MsgGrant` | 1 entrée (29 novembre 2026) : `MsgStoreCode` de QoreChain Native |
| Voie de transactions SVM (`x/svm` `enabled`, 29 novembre 2026) | `false` (fermée) | `true` (ouverte) |
| Routes de paramètres via REST | Comme sur le testnet : `/qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/params`, `/qorechain/reputation/v1/params`, `/qorechain/crossvm/v1/params` et `/qorechain/rdk/v1/params` ont toutes répondu 200 le 4 novembre 2026 | Les mêmes routes répondent |
| Temps de bloc et validateurs | environ 4,8 s ; 8 validateurs bondés | environ 1,5 s ; 4 validateurs bondés |
| Signatures de blocs des validateurs | Ed25519, et ML-DSA-65 à ses côtés à partir du bloc 4 924 700 (24 décembre 2026) ; obligatoire à partir de ce bloc | Ed25519, et à partir du bloc 11 572 700 (9 décembre 2026) une signature ML-DSA-65 obligatoire à ses côtés |
| Répartition des frais (validateurs / burn / trésorerie / stakers / light nodes / développeurs), lue le 11 décembre 2026 | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| Répartition de l'émission (par stake / forfait par validateur / trésorerie / nœuds légers / burn), lue le 14 décembre 2026 | suit la répartition des frais | 77 / 10 / 10 / 3 / 0 |
| Plafond de gas EVM par transaction | 16,777,216 (30,000,000 avant la v3.3.0) | 16,777,216 |
| Premier enregistrement d'une clé post-quantique | preuve de possession requise (à partir de la v3.3.0, hauteur 4,881,500) | preuve de possession requise |
| Jetons de test | aucun | fUSD, fETH et fBTC (voir [Faucet](/dashboard/faucet#fest-tokens)) |

Les deux réseaux portent les ajouts de la v3.2.4 : le module facultatif de staking à verrouillage temporel `x/stakingtier` (49 modules au lieu de 48 ; `GET /qorechain/stakingtier/v1/params`, verrouillage minimal de 10 QOR, pénalité de déverrouillage anticipé de 5 %), une treizième source de burn enregistrée (`staking_tier_penalty` ; la v3.2.8 en a ajouté une quatorzième, `rollup_slash`), des champs de reporting supplémentaires pour le pool de récompenses des light nodes avec une borne de récompense qui commence à l'enregistrement propre du nœud, l'indicateur `possession_proven` sur les comptes PQC (la preuve de possession est restée facultative pour les clés de compte jusqu'à la v3.3.0 et est requise pour les clés de validateur de bridge), la fenêtre de contestation RDK comptée en temps de bloc, et les requêtes `protocol_features` et `auth_nonce`. Voir [Staking et délégation](/user-guide/staking-and-delegation#time-locked-staking). Les ajouts de la v3.2.6 sont résumés dans [Historique des versions](/appendix/version-history#v326).
