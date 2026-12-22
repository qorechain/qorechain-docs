---
slug: /cli-reference/query-commands
title: Commandes de requête
sidebar_label: Commandes de requête
sidebar_position: 3
---

# Commandes de requête

Toutes les commandes de requête suivent le modèle :

```bash
qorechaind query <module> <command> [args] [flags]
```

:::note
Les requêtes s'exécutent sur le nœud vers lequel pointe `--node`. Utilisez un point d'accès RPC du mainnet **`qorechain-vladi`** pour des données en direct (par exemple `--node https://rpc.qore.host:443`), ou un point d'accès du testnet **`qorechain-diana`** (`--node https://rpc-testnet.qore.host:443`) pour les tests. La valeur par défaut `tcp://localhost:26657` cible un nœud que vous exécutez vous-même. Le mainnet exécute la version de nœud v3.3.0 depuis le 22 décembre 2026 (appliquée à la hauteur 4 881 500 par la proposition de gouvernance 22 ; la v3.2.10 a été appliquée à la hauteur 4 653 500 le 9 décembre 2026 par la proposition de gouvernance accélérée 21 ; la v3.2.9 a été appliquée à la hauteur 4 420 000 le 26 novembre 2026 ; la v3.2.8 a été appliquée à la hauteur 4 273 000 le 18 novembre 2026 ; la v3.2.7 a été appliquée à la hauteur 4 164 600 le 12 novembre 2026 ; la v3.2.6 a été appliquée à la hauteur 4 020 000 le 4 novembre 2026 ; la v3.2.5 a été appliquée à la hauteur 3 906 833 le 29 octobre 2026 et la v3.2.4 à la hauteur 3 742 566 le 23 octobre 2026) ; le testnet exécute la v3.3.0 depuis le 8 décembre 2026, après la v3.2.10 du 24 novembre, la v3.2.9 du 20 novembre et la v3.2.8 du 12 novembre (v3.2.4 depuis le 19 octobre 2026, v3.2.5 depuis le 26 octobre, v3.2.6 depuis le 27 octobre, v3.2.7 depuis le 6 novembre). La version v3.2.4 ajoute quelques routes et commandes (signalées **v3.2.4** ci-dessous) : elles fonctionnent sur les deux réseaux, et un nœud encore sur une version antérieure y répond par `Not Implemented`. La version v3.2.6 ajoute deux commandes (signalées **v3.2.6**, sur les deux réseaux). Les commandes de cette page ont été vérifiées avec le binaire de la version v3.2.3, exécuté sur `https://rpc.qore.host:443` ; les routes v3.2.4 ont été vérifiées via REST le 23 octobre 2026 et les commandes v3.2.6 par rapport au code source de la v3.2.6 ; les routes REST correspondantes ont été vérifiées sur les deux réseaux (mainnet le 4 novembre 2026).
:::

Des indicateurs communs s'appliquent à chaque sous-commande `query` :

| Indicateur | Type   | Description                                                  |
| ---------- | ------ | ------------------------------------------------------------ |
| `--node`   | string | Point d'accès RPC (par défaut : `tcp://localhost:26657`)     |
| `--output` | string | Format de sortie : `json` ou `text`                          |
| `--height` | int    | Interroge l'état à une hauteur de bloc spécifique            |

Tous les modules n'ont pas de requête CLI. Lorsqu'une commande manque, utilisez le point d'accès REST (`https://api.qore.host/...`) ; voir [API REST](/api-reference/rest-grpc-endpoints).

---

## bank

```bash
qorechaind query bank balances <address>
qorechaind query bank total-supply
qorechaind query bank total-supply-of uqor
qorechaind query bank spendable-balances <address>
```

(Il n'existe pas de `query bank total`.)

---

## staking

```bash
qorechaind query staking validator <validator_address>
qorechaind query staking validators
qorechaind query staking validators --status BOND_STATUS_BONDED
qorechaind query staking delegation <delegator_address> <validator_address>
qorechaind query staking delegations <delegator_address>
qorechaind query staking delegations-to <validator_address>
qorechaind query staking unbonding-delegation <delegator_address> <validator_address>
qorechaind query staking unbonding-delegations <delegator_address>
qorechaind query staking redelegation <delegator_address> <src_validator> <dst_validator>
qorechaind query staking params
qorechaind query staking pool
```

`--status` prend le nom complet de l'énumération : `BOND_STATUS_BONDED`, `BOND_STATUS_UNBONDING` ou `BOND_STATUS_UNBONDED` (`--status bonded` est rejeté).

---

## distribution

```bash
qorechaind query distribution rewards <delegator_address>
qorechaind query distribution commission <validator_address>
qorechaind query distribution validator-outstanding-rewards <validator_address>
qorechaind query distribution community-pool
qorechaind query distribution params
```

---

## gov

```bash
qorechaind query gov proposals
qorechaind query gov proposals --proposal-status voting-period
qorechaind query gov proposal <proposal_id>
qorechaind query gov votes <proposal_id>
qorechaind query gov vote <proposal_id> <voter_address>
qorechaind query gov tally <proposal_id>
qorechaind query gov params
```

`--proposal-status` accepte `deposit-period`, `voting-period`, `passed`, `rejected` ou `failed`. Autres filtres : `--voter`, `--depositor`.

---

## tx

```bash
qorechaind query tx <txhash>
qorechaind query txs --query "message.sender='<address>'"
```

---

## pqc

```bash
qorechaind query pqc account <address>
qorechaind query pqc algorithms
qorechaind query pqc algorithm dilithium5
qorechaind query pqc stats
qorechaind query pqc params
qorechaind query pqc migration <algorithm_id>
qorechaind query pqc hybrid-mode
qorechaind query pqc evm-window <address>
qorechaind query pqc evm-delegation-consent <address>
```

- `algorithm` prend un nom d'algorithme (`dilithium5`, `mlkem1024`) ou un ID numérique.
- `migration` prend un **ID d'algorithme** (par exemple `1`), et non une adresse, et renvoie `No active migration` lorsqu'aucune n'est en cours.
- `account` indique la clé enregistrée. Outre la clé, `key_type` et `algorithm_name`, l'enregistrement contient `classical_key_source` (`stored`, `auth_account` ou `none` : d'où provient la clé publique classique). À partir de la v3.2.4 (mainnet depuis le 23 octobre 2026, testnet depuis le 19 octobre 2026), il contient aussi `possession_proven`, qui vaut `true` lorsque la clé a été enregistrée avec une preuve de possession vérifiée.
- `evm-window` indique si l'adresse dispose d'une fenêtre d'autorisation ouverte sur la voie EVM et combien de blocs, de transactions et de valeur il reste (`found`, `live`, `remaining_blocks`, `remaining_txs`, `remaining_value`), ainsi que le périmètre de la fenêtre (`native_only`, `allowed_targets` ; depuis la v3.2.3 du mainnet). REST : `GET /qorechain/pqc/v1/evm_window/{address}`.
- `evm-delegation-consent` indique le consentement de délégation EIP-7702 de l'adresse (`found`, `live`, `delegate`, `granted_height`, `expiry_height`), sa délégation actuelle et son nonce EVM. REST : `GET /qorechain/pqc/v1/evm_delegation_consent/{address}`.
- `params` et `hybrid-mode` indiquent `hybrid_signature_mode` (`2` = requis sur les deux réseaux) et `allow_classical_fallback` (`false`).

---

## burn

Le module burn n'a pas de requête CLI. Utilisez REST :

```bash
curl -s https://api.qore.host/qorechain/burn/v1/params
curl -s https://api.qore.host/qorechain/burn/v1/stats
curl -s https://api.qore.host/qorechain/burn/v1/records
curl -s https://api.qore.host/qorechain/burn/v1/milestone
curl -s https://api.qore.host/qorechain/burn/v1/stranded_rewards
```

`stranded_rewards` indique la part des stakers qui a été déposée dans le module de distribution sans adosser de réclamation (`reserved`, `released`, `snapshot_height`). Elle ne peut être libérée que par un vote de gouvernance. La réserve a été enregistrée pour la première fois lors de la mise à niveau v3.2.0 et recalculée à la hauteur de la mise à niveau v3.2.3 ; lisez donc les valeurs en direct plutôt qu'un chiffre cité ailleurs.

`stats` ventile le burn cumulé par source, y compris `failed_tx`, qui est non nul depuis la mise à niveau v3.2.2.

---

## mint et inflation

`qorechaind query mint params|inflation|annual-provisions` lit le module mint standard, dont le taux est `0` sur les deux réseaux ; il ne rapporte **pas** le calendrier d'émission du protocole. Il n'existe pas de commande CLI `query inflation`. Les paramètres d'émission propres au protocole et leur progression sont servis via REST depuis la v3.2.2 :

```bash
curl -s https://api.qore.host/qorechain/inflation/v1/params       # emission_mode, fixed_epoch_emission, max_total_emission, epoch_length
curl -s https://api.qore.host/qorechain/inflation/v1/epoch_info   # current_epoch, next_epoch_height, total_minted, remaining_emission
```

Sur le mainnet, ces routes indiquent `emission_mode: "fixed"`, une émission fixe de 86 000 QOR par époque de 43 200 blocs et un plafond cumulé de 590 000 000 QOR (proposition de gouvernance 10, adoptée le 19 octobre 2026 ; la première époque au nouveau montant commence au bloc 3 672 000). Les montants sont en `uqor`. Le testnet indique ses propres valeurs, différentes : il a basculé vers l'autre mode d'émission qu'a ajouté la v3.2.4 (`target_apy`) par sa propre gouvernance (proposition 14, adoptée le 20 octobre 2026). Un réseau ne change de mode que par son propre vote de gouvernance ; le mainnet conserve donc `fixed` tant qu'un tel vote n'a pas été adopté (vérifié le 27 octobre 2026).

---

## ai

```bash
qorechaind query ai config
qorechaind query ai stats
```

---

## reputation et qca

```bash
qorechaind query reputation params
qorechaind query qca config
```

La CLI n'a pas de requête de réputation par validateur ; utilisez `GET /qorechain/reputation/v1/validator/{address}`. Il n'existe pas de requête de classification des pools.

`query reputation params` (REST `GET /qorechain/reputation/v1/params`) répond sur les deux réseaux depuis la v3.2.6 (vérifié sur le mainnet le 4 novembre 2026 : `200`, avec `alpha` 0.3, `beta` 0.35, `gamma` 0.2, `delta` 0.15, `lambda` 1000 et `min_score` 0.1). Un nœud antérieur à la v3.2.6 répond `Not Implemented`.

---

## lightnode

```bash
qorechaind query lightnode params
qorechaind query lightnode stats
qorechaind query lightnode light-nodes
qorechaind query lightnode light-node <operator_address>
qorechaind query lightnode rewards <operator_address>
qorechaind query lightnode reward-pool
```

`reward-pool` indique comment le solde de récompenses du module se répartit en `reserved`, `outstanding`, `payable` et `distributable`, ainsi que les bornes par nœud : `max_reward_per_block_per_node` et, depuis la v3.2.3, `max_reward_per_month_per_node` (2 000 QOR, au prorata du temps de bloc et de la disponibilité). À partir de la v3.2.4 (mainnet depuis le 23 octobre 2026, testnet depuis le 19 octobre 2026), il indique aussi `monthly_cap_active`, `last_distribution_time` et `last_distribution_height`.

---

## license

```bash
qorechaind query license check <grantee_address> <feature_id>
qorechaind query license holders <feature_id>
qorechaind query license list <grantee_address>
```

`check` renvoie une erreur `NotFound` lorsque le bénéficiaire ne détient aucune licence pour la fonctionnalité.

---

## bridge

```bash
qorechaind query bridge config
qorechaind query bridge chains
qorechaind query bridge chain <chain_id>
qorechaind query bridge validators
qorechaind query bridge operations
qorechaind query bridge operation <operation_id>
```

---

## crossvm

```bash
qorechaind query crossvm message <message_id>
qorechaind query crossvm pending
qorechaind query crossvm params
```

---

## svm

```bash
qorechaind query svm account <base58_address>
qorechaind query svm program <base58_address>
qorechaind query svm params
qorechaind query svm slot
```

---

## multilayer

```bash
qorechaind query multilayer layer <layer_id>
qorechaind query multilayer layers
qorechaind query multilayer routing-stats
qorechaind query multilayer params
```

---

## rdk

```bash
qorechaind query rdk config
qorechaind query rdk rollup <rollup_id>
qorechaind query rdk list-rollups
qorechaind query rdk batch <rollup_id>            # latest batch
qorechaind query rdk batch <rollup_id> --index 42 # a specific batch
```

```bash
qorechaind query rdk batches <rollup_id> [--start 0] [--limit 100]   # batches in index order
qorechaind query rdk anchor-sign-bytes <layer_id> <batch_index> <state_root_hex> --tx-count <n> --validator-set-hash <hex>
```

`config` affiche les paramètres du module (mise minimale, taux de burn à la création, fenêtre de contestation, limites DA). `anchor-sign-bytes` affiche, en hexadécimal, les octets de signature d'ancrage v2 que le créateur d'un rollup signe pour `tx rdk submit-batch --anchor-signature`. Les mêmes requêtes sont servies via REST sous `/qorechain/rdk/v1/...` depuis la v3.2.2 (voir [Points de terminaison REST / gRPC](/api-reference/rest-grpc-endpoints#rdk-module)). `suggest-profile <use_case>` n'interroge pas la chaîne ; il se contente d'afficher un pointeur vers une méthode JSON-RPC que le point d'accès public du mainnet ne sert pas, donc choisissez un profil dans [Profils prédéfinis](/rollups/preset-profiles).

---

## rlconsensus

```bash
qorechaind query rlconsensus agent-status
qorechaind query rlconsensus observation
qorechaind query rlconsensus reward
qorechaind query rlconsensus params
qorechaind query rlconsensus policy
qorechaind query rlconsensus applied-params   # v3.2.6
qorechaind query rlconsensus last-action      # v3.2.6
```

`agent-status` indique le mode, l'époque et le nombre de pas de l'agent ; `policy` indique l'époque et le nombre de poids de la politique enregistrée (pas les poids eux-mêmes). **v3.2.6 (les deux réseaux) :** `applied-params` affiche les valeurs que l'agent détient comme appliquées (temps de bloc, plancher du prix du gas, poids des pools) et `last-action` l'action qu'il a proposée à son dernier pas, enregistrée dans tous les modes, y compris shadow, où rien n'est appliqué. Toutes ces commandes sont aussi servies via REST sur les deux réseaux (voir [Module RL Consensus](/api-reference/rest-grpc-endpoints#rlconsensus-module)) ; sur un nœud antérieur à la v3.2.6, les deux nouvelles commandes répondent `Not Implemented`.

---

## abstractaccount

Le module d'abstraction de compte est désactivé sur le mainnet (`config.enabled` vaut `false`, donc ces requêtes n'y renvoient aucun compte) et activé sur le testnet par la gouvernance (`config.enabled` vaut `true` ; vérifié le 27 octobre 2026).

```bash
qorechaind query abstractaccount config
qorechaind query abstractaccount accounts
qorechaind query abstractaccount account <address>
qorechaind query abstractaccount permission-schema
```

`auth-keygen`, `auth-sign-cosmos <chain_id> <account> <to> <amount> <nonce>` et `auth-sign-evm <chain_id> <account> <to_0x> <value_wei> <data_hex> <nonce>` construisent des signatures d'authentificateur hors ligne. La graine de l'authentificateur n'est jamais un argument : elle est lue depuis `--seed-file <file>` (ou `-` pour l'entrée standard), depuis la variable d'environnement `QORE_AUTH_SEED`, ou depuis une invite sans écho, et `auth-keygen` l'écrit dans un nouveau fichier `0600` (`--out`) au lieu de l'afficher.

---

## gasabstraction

Les requêtes d'abstraction de gaz sont servies sur les deux réseaux depuis la v3.2.2 :

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>   # what one unit of a fee token is worth in uqor, and whether it can pay fees
qorechaind query gasabstraction float                     # the conversion float's balances and this block's usage
```

La liste des tokens acceptés ne contient que l'`uqor` natif sur les deux réseaux : les frais se paient donc en `uqor` et aucune conversion n'a lieu ; la gouvernance décide quels autres tokens sont acceptés. REST : `/qorechain/gasabstraction/v1/config`, `/conversion_rate?denom=`, `/float`. Voir [Abstraction de gaz](/user-guide/gas-abstraction).

---

## amm

```bash
qorechaind query amm params
qorechaind query amm pools
qorechaind query amm pool <pool_id>
qorechaind query amm pool-by-denoms <denom_a> <denom_b>
qorechaind query amm lp-balance <pool_id> <address>
qorechaind query amm quote-exact-in <pool_id> <denom_in> <amount_in>
qorechaind query amm quote-exact-out <pool_id> <denom_out> <amount_out>
```

Le mainnet n'a aucun pool ; le testnet en a (7 au 11 décembre 2026). Sur le testnet, les trois jetons de test Fest sont disponibles comme seconde dénomination d'un pool (voir [Jetons de test du testnet](/api-reference/rest-grpc-endpoints#fest-tokens)).

---

## stakingtier (v3.2.4)

```bash
qorechaind query stakingtier params
qorechaind query stakingtier locks <holder_address>
qorechaind query stakingtier pool
```

Le module de paliers de staking fait partie de la version **v3.2.4** : il s'exécute sur le testnet depuis le 19 octobre 2026 et sur le mainnet depuis le 23 octobre 2026 (hauteur 3 742 566, proposition de gouvernance 13). Un nœud sur une version antérieure répond à ces requêtes par `Not Implemented`. REST : `/qorechain/stakingtier/v1/params`, `/locks/{holder}`, `/pool`. Voir [Commandes de transaction](/cli-reference/transaction-commands#stakingtier).

---

## circuit, feemarket, upgrade

```bash
qorechaind query circuit disabled-list        # message types switched off network-wide
qorechaind query feemarket params
qorechaind query feemarket base-fee
qorechaind query upgrade plan
qorechaind query upgrade applied <upgrade_name>
qorechaind query upgrade module-versions
```

`query upgrade applied <name>` permet de lire quand une mise à niveau a pris effet : sur le mainnet, la `v3.2.2` a été appliquée à la hauteur 3 556 788 et la `v3.2.3` à la hauteur 3 662 051 et la `v3.2.4` à la hauteur 3 742 566, la `v3.2.5` à la hauteur 3 906 833 et la `v3.2.6` à la hauteur 4 020 000, la `v3.2.7` à la hauteur 4 164 600 et la `v3.2.8` à la hauteur 4 273 000 et la `v3.2.9` à la hauteur 4 420 000 et la `v3.2.10` à la hauteur 4 653 500 et la `v3.3.0` à la hauteur 4 881 500 ; sur le testnet, la `v3.2.2` à 6 905 034, la `v3.2.3` à 8 003 746, la `v3.2.4` à 8 337 253, la `v3.2.5` à 8 890 800, la `v3.2.6` à 8 970 638, la `v3.2.7` à 9 594 600, la `v3.2.8` à 9 929 500, la `v3.2.9` à 10 424 000, la `v3.2.10` à 10 654 800 et la `v3.3.0` à 11 529 500 (`0` signifie non appliquée). La liste du coupe-circuit du mainnet (`disabled-list`) contient actuellement authz `MsgGrant`, les messages de création de comptes de vesting, le stockage et l'instanciation QoreChain Native, la pause et la reprise des pools AMM, l'appel cross-VM, la mise à jour du statut des couches multilayer, la dépréciation et la désactivation des algorithmes PQC, et les messages de gouvernance du consensus PRISM ; celle du testnet contient uniquement le message QoreChain Native `MsgStoreCode` (les deux listes lues le 29 novembre 2026 ; l'instanciation a été autorisée par la gouvernance du testnet).

---

## evm, erc20, wasm

Les commandes `wasm` lisent QoreChain Native, le nom donné par QoreChain à son environnement d'exécution de contrats intelligents CosmWasm ; les noms de commande et de module conservent l'orthographe `wasm`.

```bash
qorechaind query evm params
qorechaind query evm balance-bank <0x_address> uqor
qorechaind query erc20 token-pairs
qorechaind query wasm params
qorechaind query wasm list-code
qorechaind query wasm list-contract-by-code <code_id>
qorechaind query wasm contract <contract_address>
qorechaind query wasm contract-state smart <contract_address> '<json_query>'
```

`query erc20 token-pairs` est vide sur le mainnet ; sur le testnet, il liste les trois jetons de test Fest (fUSD, fETH, fBTC) ainsi que d'autres jetons ERC-20 et IBC (15 paires au 11 décembre 2026). Les denoms bank des jetons Fest sont `erc20:` suivi de l'adresse de contrat EIP-55 et sont sensibles à la casse ; voir [Jetons de test Fest du testnet](/developer-guide/evm-development#fest-tokens). Sur le testnet, `query wasm params` affiche `code_upload_access` à `Nobody` et `instantiate_default_permission` à `Everybody` ; sur le mainnet, les deux valent `Nobody` (voir [Développement QoreChain Native](/developer-guide/cosmwasm-development)).

---

## Modules sans CLI

`xqore` n'a que des commandes de requête (`position`, `totals`, `params`). `babylon` et `fairblock` n'ont aucune commande CLI. Aucun des trois n'a de commande de transaction.
