---
slug: /rollups/preset-profiles
title: Profils prédéfinis
sidebar_label: Profils prédéfinis
sidebar_position: 2
---

# Profils prédéfinis

Le RDK est livré avec des **profils prédéfinis** qui fournissent des configurations de rollup clés en main, adaptées aux catégories d'applications courantes. Un profil prédéfini regroupe un mode de règlement, un mode de séquenceur, un backend de disponibilité des données et des paramètres d'exécution, ce qui vous permet de lancer un rollup sans devoir choisir chaque option manuellement.

Un profil est passé en argument positionnel à `create-rollup` :

```bash
qorechaind tx rdk create-rollup [rollup-id] [profile] [stake-amount]
```

:::note
Les valeurs par profil ci-dessous correspondent aux valeurs par défaut des profils livrés avec **`@qorechain/rdk`**, qui reflètent la table de profils publiée du réseau. Aucun rollup n'a été créé sur le mainnet. Le testnet a des rollups, dont des rollups SNARK avec des batches finalisés (vérifié le 11 décembre 2026). Interrogez les paramètres du module en direct avec `qorechaind query rdk config` (ou `rdk.params()` depuis `@qorechain/rdk`, qui lit `GET /qorechain/rdk/v1/params`, servi sur les deux réseaux) pour obtenir la configuration faisant autorité, et validez sur le testnet **`qorechain-diana`** avant le mainnet.
:::

---

## Les profils prédéfinis

Chaque profil prédéfini regroupe un paradigme de règlement (et le système de preuve que ce règlement exige), un mode de séquenceur, un backend de disponibilité des données, un modèle de gas et une VM :

| Profil | Règlement (preuve) | Séquenceur | DA | Modèle de gas | VM | Cas d'usage prévu |
| ------- | ------------------ | --------- | -- | --------- | -- | ----------------- |
| **`defi`** | zk (SNARK) ; **pas prêt pour la production, voir ci-dessous** | dedicated | native | EIP-1559 | EVM | Applications DeFi et de type AMM — marchés de prêt, DEX et produits dérivés, où la finalité rapide et des frais prévisibles sont essentiels |
| **`gaming`** | based | based | native | flat | custom | État de jeu à haut débit et faible latence, et économies intra-jeu |
| **`nft`** | optimistic (fraud) | based | native (Celestia DA prévu) | standard | QoreChain Native (`native`) | Frappe de NFT, places de marché et objets de collection numériques |
| **`enterprise`** | based | based | native | subsidized | EVM | Déploiements permissionnés et de consortium avec des frais pris en charge (subventionnés) |
| **`custom`** | entièrement paramétrable (par défaut : optimistic / fraud) | entièrement paramétrable (nouveaux rollups optimistic : based) | entièrement paramétrable | entièrement paramétrable | entièrement paramétrable (par défaut : EVM) | Chaque champ est défini par l'utilisateur — partez de zéro et configurez chaque option vous-même |

Quelques contraintes découlent de la [matrice règlement → preuve](/rollups/overview) : le règlement `optimistic` utilise des preuves `fraud`, `zk` utilise `snark` (les clés et les batches STARK sont refusés depuis la v3.2.8), et `based` et `sovereign` ne comportent aucune preuve. Le règlement `based` est toujours associé au mode de séquenceur `based`. Depuis la v3.2.8, un nouveau rollup `nft` ou `custom` (optimistic) doit être créé avec `--execution-vm qledger-v1 --sequencing based` ; voir [RDK sur la v3.2.8](/rollups/rdk-v328#qledger-v1). Le profil `nft` se règle aujourd'hui nativement, avec **Celestia DA prévu**.

Depuis RDK v0.4.2, l'option de VM Wasm (le runtime qui exécute les contrats QoreChain Native) s'appelle **`native`** — QoreChain Native. `cosmwasm` reste un alias hérité accepté, et les deux correspondent à `cosmwasm` sur le réseau, de sorte que la chaîne, l'explorateur et le Dashboard restent inchangés.

:::note
La configuration par profil a été vérifiée par rapport à la table de profils de la chaîne dans le code source de la v3.2.3 ; la table est inchangée dans le code source de la v3.2.4 et de la v3.2.6 (testnet), vérifié le 27 octobre 2026 ; le mainnet exécute la v3.2.6 depuis le 4 novembre 2026 et la v3.2.7 depuis le 12 novembre, et les deux réseaux sont depuis passés à des versions ultérieures ; la table de profils n'a pas été relue par rapport à ces codes sources. Dans celle-ci, `create-rollup` applique automatiquement le préréglage du profil : **`defi` = zk + EVM, `gaming` = based + VM custom, `nft` = optimistic + QoreChain Native (Wasm), `enterprise` = based + EVM, `custom` = optimistic + EVM (valeurs par défaut)**. Le profil `custom` laisse chaque champ ouvert — les valeurs indiquées sont ses valeurs de départ par défaut.
:::

Considérez les quatre profils de domaine comme des points de départ raisonnables et le profil **`custom`** comme l'option entièrement ouverte. Les paramètres regroupés précis peuvent changer d'une version à l'autre — interrogez `rdk config` (ci-dessous) pour obtenir les valeurs faisant autorité, puis partez du profil le plus proche et affinez.

La CLI [`create-qorechain-rollup`](/rollups/deploying-a-rollup#scaffold-a-project-with-create-qorechain-rollup) génère un projet de démarrage exécutable — un modèle par profil (`defi-rollup`, `gaming-rollup`, `nft-rollup`, `enterprise-rollup`, `custom-rollup`) — afin de passer d'un profil à du code de création/requête fonctionnel en une seule commande.

---

## Ce qu'un profil prédéfini porte on-chain {#what-a-preset-carries}

Certains détails sont faciles à présumer et méritent d'être connus avant de choisir un profil :

* **`defi` n'est pas prêt pour la production.** Il se règle avec une preuve ZK, qui exige une clé de vérification enregistrée pour le rollup (`MsgSetVerificationKey` ; activé sur le mainnet depuis la chaîne v3.2.7). Des batches SNARK ont été finalisés sur le testnet ; aucun rollup ZK n'existe sur le mainnet. Le circuit de démonstration du modèle ne passe pas la vérification de preuve de la chaîne, et à partir du RDK 0.7.0 le modèle s'arrête avant d'envoyer un batch, afin qu'aucun frais ne soit gaspillé. Voir [ZK / STARK et retraits](/rollups/zk-stark-withdrawals).
* **`nft` et `custom`** se règlent de manière optimiste avec une caution de contestation de 1 000 QOR et une fenêtre de contestation de 100 800 blocs sur le mainnet avant la v3.2.4 (les 604 800 « secondes » par défaut converties à raison de 6 secondes fixes par bloc ; environ 5,6 jours avec les blocs actuels du mainnet d'environ 4,8 s). À partir de la v3.2.4, un lot reçoit à la place une fenêtre mesurée en secondes de temps de bloc : sur le testnet à partir de la hauteur 8 337 253 (19 octobre 2026), sur le mainnet à partir de la hauteur 3 742 566 (23 octobre 2026). La fenêtre par défaut du module est de 604 800 secondes sur le mainnet et de 3 600 secondes sur le testnet (lue le 27 octobre 2026) ; consultez donc `GET /qorechain/rdk/v1/params` sur le réseau que vous ciblez.
* **`gaming` et `enterprise`** utilisent le règlement `based`, où seul le séquenceur du rollup (son créateur lorsqu'aucun n'est défini) soumet des batches.
* **Le temps de bloc et les limites de transactions** (par exemple `defi` 500 ms, `gaming` 200 ms, `nft` 2 000 ms, `enterprise` et `custom` 1 000 ms) sont stockés dans l'enregistrement on-chain. Ils décrivent la chaîne propre du rollup et ne sont pas appliqués par la chaîne hôte.

---

## Choisir un profil {#getting-a-recommendation}

La requête `suggest-profile` et l'aide `suggestProfile()` du RDK sont destinées à recommander un profil à partir d'une description en langage courant. Elles reposent sur la méthode JSON-RPC `qor_suggestRollupProfile`. Le point de terminaison EVM public du mainnet ne sert pas l'espace de noms `qor_` (le testnet le servait le 29 novembre 2026 ; l'aide n'y a pas été testée pour cette page). Quand `suggestProfile()` ne peut pas obtenir de réponse, il renvoie `defi` comme **valeur de repli**, et `qorechaind query rdk suggest-profile` n'affiche qu'un renvoi vers ce RPC. Choisissez plutôt un profil dans le tableau ci-dessus, et confrontez-le à vos exigences (garanties de règlement, modèle de confiance du séquenceur, besoins en disponibilité des données et VM).

---

## Inspecter la configuration d'un profil on-chain

Comme les détails des profils prédéfinis sont résolus on-chain, la manière faisant autorité de voir ce à quoi un profil se résout est d'interroger le module et le rollup créé :

```bash
# Module-level parameters that govern rollup creation and defaults
qorechaind query rdk config

# After creation, inspect the resolved configuration of a specific rollup
qorechaind query rdk rollup [rollup-id]

# List all registered rollups
qorechaind query rdk list-rollups
```

Ce schéma — interroger `config` avant de déployer, puis interroger `rollup` après — vous permet de confirmer exactement ce que le profil choisi a produit, plutôt que de vous fier à des valeurs documentées susceptibles d'évoluer.

---

## Prochaines étapes

* **[Déployer un rollup](/rollups/deploying-a-rollup)** — créez un rollup à partir d'un profil via le Dashboard ou la CLI, puis gérez son cycle de vie.
* **[Vue d'ensemble des rollups](/rollups/overview)** — les paradigmes de règlement et les modes de séquenceur qu'un profil regroupe.
* **[Rollup Development Kit](/architecture/rollup-development-kit)** — la référence bas niveau du module.
