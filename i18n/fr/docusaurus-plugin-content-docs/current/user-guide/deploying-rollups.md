---
slug: /user-guide/deploying-rollups
title: Déploiement de rollups
sidebar_label: Déploiement de rollups
sidebar_position: 6
---

# Déploiement de rollups

Ce guide est une courte présentation du lancement d'un rollup spécifique à une application qui se règle sur QoreChain à l'aide du Rollup Development Kit (RDK). Les commandes pas à pas se trouvent dans **[Déployer un rollup](/rollups/deploying-a-rollup)** ; cette page couvre ce dont vous avez besoin avant de commencer.

:::caution Capacité à un stade précoce
Aucun rollup n'a été créé sur le mainnet. Le testnet a des rollups, dont des rollups SNARK avec des lots finalisés (vérifié le 11 décembre 2026). Le mainnet (**`qorechain-vladi`**, EVM chain ID **9801**) exécute la version de chaîne **v3.3.0** depuis le 22 décembre 2026 (v3.2.10 depuis le 9 décembre, v3.2.9 depuis le 26 novembre, v3.2.8 depuis le 18 novembre, v3.2.7 depuis le 12 novembre, v3.2.6 depuis le 4 novembre, v3.2.5 depuis le 29 octobre), qui porte les règles de règlement décrites dans [comportement de la chaîne v3.2.5](/rollups/overview#v325) (tout compte peut trancher une contestation, les lots sont finalisés dans l'ordre) et les [changements de la v3.2.8](/rollups/rdk-v328) ; le testnet (**`qorechain-diana`**, EVM chain ID **9800**) exécute la v3.3.0 depuis le 8 décembre 2026, après la v3.2.10 du 24 novembre, et sa fenêtre de contestation par défaut est de 1 heure plutôt que de 7 jours. Validez d'abord sur le testnet ; le comportement de la fenêtre de contestation est décrit dans [Rollup Development Kit](/architecture/rollup-development-kit#optimistic-settlement).
:::

---

## Ce qu'est un rollup ici {#what-a-rollup-is-here}

Un rollup QoreChain est une chaîne spécifique à une application qui **s'exécute hors chaîne** et utilise QoreChain pour le **règlement** : vous enregistrez le rollup on-chain, publiez des lots de racines d'état et (facultativement) des blobs de données et des engagements de retrait. L'enregistrement on-chain contient un profil, un mode de règlement, un mode de séquenceur, un backend de disponibilité des données, un modèle de gas et un label de VM ; la chaîne hôte n'exécute pas les transactions de votre rollup.

---

## Profils prédéfinis {#preset-profiles}

Le RDK est livré avec cinq profils prédéfinis, chacun réglé pour une catégorie d'application courante :

| Profil        | Règlement (preuve)  | Séquenceur | DA              | Modèle de gas | VM       | Cas d'usage prévu |
| -------------- | ------------------- | --------- | --------------- | ------------ | -------- | ----------------- |
| **defi**       | zk (SNARK)          | dédié | natif          | EIP-1559     | EVM      | Applications DeFi/AMM (prêt, DEX, dérivés) |
| **gaming**     | based               | based     | natif           | forfaitaire         | custom   | État de jeu à haut débit et expériences en temps réel |
| **nft**        | optimistic (fraude)  | based | natif (DA Celestia prévue) | standard | QoreChain Native | Charges de travail de frappe et de place de marché NFT |
| **enterprise** | based               | based     | natif          | subventionné   | EVM      | Déploiements avec permissions et consortiums, avec frais sponsorisés |
| **custom**     | valeurs par défaut : optimistic (fraude) | based | natif | standard | EVM | Valeurs par défaut de départ ; ajustez ce que le message permet |

Les nouveaux rollups `nft` et `custom` exigent `--execution-vm qledger-v1 --sequencing based` (depuis la v3.2.8). Voir [Profils prédéfinis](/rollups/preset-profiles) pour les détails et les notes de maturité (par exemple, aucun rollup ZK, et donc aucun rollup `defi`, n'existe sur le mainnet, et le règlement ZK n'est pas prêt pour la production).

---

## Prérequis {#requirements}

| Prérequis | Détails |
| ----------- | ------- |
| **Mise du rollup** | Au moins 10 000 QOR (`min_stake_for_rollup`, 10 000 000 000 uqor). Lisez la valeur en vigueur : `qorechaind query rdk config` |
| **Brûlage à la création** | 1 % de la mise que vous fournissez est brûlé à la création ; le reste est placé sous séquestre dans un registre propre à chaque rollup. Lorsque vous arrêtez le rollup, vous récupérez ce qu'il en reste (les retraits et les récompenses de preuve de fraude payés sur ce registre réduisent le remboursement) |
| **Id du rollup** | 3 à 64 caractères : lettres minuscules, chiffres, `.`, `_` et `-`, commençant par une lettre ou un chiffre. Un id qui enfreint ces règles est refusé une fois les frais payés ; vérifiez-le donc d'abord (le RDK TypeScript 0.6.0 le vérifie avant de diffuser) |
| **Mise d'enregistrement de la couche** | La création d'un rollup enregistre aussi une couche auprès du module multilayer, ce qui verrouille 1 000 QOR supplémentaires du créateur (restitués à l'arrêt du rollup). Sans ce solde, la couche n'est pas créée et le rollup ne peut pas être ancré |
| **Compte** | Un compte approvisionné avec une clé post-quantique enregistrée (chaque transaction du lane natif est signée en hybride) |

---

## Astuces {#tips}

* Commencez par un profil prédéfini. Les profils prédéfinis fixent le mode de règlement, le séquenceur, le backend de disponibilité des données et la VM ; `create-rollup` prend l'id, le profil et la mise, plus les options facultatives `--vm`, `--sequencing`, `--execution-vm`, `--privacy` et `--verification-key-file`.
* Le brûlage à la création de 1 % s'applique à la mise que vous fournissez.
* Les lots se règlent sans ancrage, sauf si vous leur joignez la signature post-quantique du créateur (`--anchor-signature` sur `tx rdk submit-batch`, disponible depuis la v3.2.2). Voir [Ancrage d'état](/architecture/rollup-development-kit#state-anchoring).
* Les retraits vers L1 (`tx rdk execute-withdrawal`) sont payés depuis le registre de séquestre de votre rollup et fonctionnent sur le mainnet depuis la v3.2.3 ; ils nécessitent un lot finalisé avec une racine de retraits et n'utilisent que `uqor`. Sur les rollups `qledger-v1`, les utilisateurs déposent avec `MsgDepositToRollup`, et les retraits sont payés depuis cette réserve de dépôts, et non depuis l'escrow du créateur.
* Qui soumet les lots dépend du rollup. Sur un rollup `qledger-v1`, tout compte détenant une caution de soumetteur (1,000 QOR) peut soumettre ; voir [Séquencement basé](/rollups/rdk-v328#based-sequencing). Lorsque seul le séquenceur soumet et qu'aucun n'est défini, il s'agit du créateur ; gardez donc la clé du créateur en sécurité. Un rollup based n'est mis en pause, repris et arrêté que par la gouvernance ; sur les autres rollups, c'est le créateur qui le fait.
* Le RDK est publié en cinq langages (version 0.10.0 sur npm, PyPI, crates.io et le proxy de modules Go, et 0.9.1 sur Maven Central, avec Java sur Maven Central à partir de début janvier ; vérifié le 22 décembre 2026). À partir de la 0.8.0, les cinq clients signent des transactions hybrides lorsque vous leur fournissez votre paire de clés post-quantiques, et la CLI `qorollup` le fait à partir de la 0.7.1 ; les versions antérieures signent en classique uniquement, ce que les deux réseaux refusent. Java exige Java 21. Voir [Changements et limites du RDK](/rollups/deploying-a-rollup#rdk-050-limits).
* L'assistant `suggest-profile` renvoie actuellement un repli fixe `defi` sur les points de terminaison publics ; choisissez donc dans le tableau des profils.

---

## Prochaines étapes {#next-steps}

* [Déployer un rollup](/rollups/deploying-a-rollup) — créer, exploiter et arrêter un rollup depuis la CLI ou TypeScript.
* [Présentation des rollups](/rollups/overview) — modes de règlement, séquenceurs, systèmes de preuve.
* [Disponibilité des données](/rollups/data-availability) et [ZK / STARK et retraits](/rollups/zk-stark-withdrawals).
