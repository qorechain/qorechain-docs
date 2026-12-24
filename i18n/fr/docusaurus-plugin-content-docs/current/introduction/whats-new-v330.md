---
slug: /introduction/whats-new-v330
title: Nouveautés de la v3.3.0
sidebar_label: Nouveautés de la v3.3.0
---

# Nouveautés de la v3.3.0

La version v3.3.0 étend la protection post-quantique à tout ce qui entre dans le réseau : comptes, blocs, connexions entre nœuds, relais IBC et dépôts du bridge. Elle ajoute aussi le Quantum Vault, la voie compatible Solana, le QoreChain Bridge et la possibilité de payer le gas en USDT. Le mainnet `qorechain-vladi` est passé de la v3.2.10 à la v3.3.0 à la hauteur 4,881,500 le 22 décembre 2026 (proposition de gouvernance 22) ; le testnet `qorechain-diana` l'exécute depuis le 8 décembre 2026.

Aucun solde, aucune adresse, aucune dénomination (`uqor`, 6 décimales) ni aucun chain id ne change, et rien n'est migré.

:::note Deux groupes de fonctionnalités
**Actives sur le mainnet lors de la mise à niveau :** les éléments du [premier tableau](#live-on-mainnet). **Intégrées à la v3.3.0, ouvertes sur le mainnet pas à pas par la gouvernance :** les éléments du [second tableau](#governance-opens). Elles sont actives sur le testnet et sont fermées sur le mainnet depuis la mise à niveau. Chaque page liée ci-dessous indique sur quel réseau une fonctionnalité est active.
:::

## Actif sur le mainnet lors de la mise à niveau {#live-on-mainnet}

| Changement | Ce que cela signifie pour vous | Lire |
| --- | --- | --- |
| Preuve de possession | Un nouvel enregistrement de clé post-quantique (`register-key-v2`) doit comporter une preuve que la personne qui l'enregistre détient la clé. L'ancien `register-key` est refusé. Les clés déjà enregistrées continuent de fonctionner. | [Enregistrement de clé](/developer-guide/key-registration) |
| Signature hybride, sans exception | Chaque transaction de la voie Cosmos porte les signatures ML-DSA-87 et secp256k1. Un compte sans clé ne peut envoyer que son enregistrement de clé. | [Signature post-quantique](/developer-guide/post-quantum-signing) |
| Consensus post-quantique | Les validateurs enregistrent une clé de consensus ML-DSA après la mise à niveau. La signature hybride des blocs démarre au plus tôt 43,200 blocs après la mise à niveau, et seulement quand chaque validateur bonded a une clé. Les en-têtes de bloc vus par les partenaires et par IBC gardent leur format. Sur le mainnet, la hauteur d'activation est 4 924 700 (24 décembre 2026). | [Opérateurs de nœuds](/developer-guide/node-operators-v330) |
| Connexions hybrides entre nœuds | Les nœuds en v3.3.0 se connectent avec X25519 et ML-KEM-768 et une identité ML-DSA-65. | [Opérateurs de nœuds](/developer-guide/node-operators-v330) |
| Registre de clés ML-KEM | Un compte publie une clé publique de chiffrement pour que d'autres puissent lui chiffrer des données. Les comptes multisig peuvent en détenir une aussi. | [Clés ML-KEM](/developer-guide/kem-keys) |
| Plafond de gas EVM | Une transaction peut utiliser au plus 16,777,216 de gas (contre 30,000,000 auparavant). | [Développement EVM](/developer-guide/evm-development) |
| Callback inter-VM | Les contrats appellent d'une VM à l'autre avec `executeCrossVMCallWithCallback`. | [Appels inter-VM avec callback](/developer-guide/cross-vm-callback) |
| Autorisation lisible | Une clé de portefeuille liée signe un texte lisible ou des données EIP-712, jamais un condensat brut. Les comptes abstraits restent désactivés sur le mainnet pour l'instant. | [Clés liées](/developer-guide/linked-key-signing) |
| Limites de recherche | `tx_search` et `block_search` refusent une requête qui correspond à plus de 100,000 résultats. Interrogez par plage de hauteurs. | [Opérateurs de nœuds](/developer-guide/node-operators-v330#rpc-search) |
| Aucun precompile EVM statique actif | Sur le mainnet, aucun des precompiles statiques n'est actif lors de la mise à niveau. Chacun ne s'ouvre que par une proposition de gouvernance ultérieure. | [Precompiles EVM](/developer-guide/evm-precompiles) |

## Intégré à la v3.3.0, ouvert sur le mainnet pas à pas par la gouvernance {#governance-opens}

Ces fonctionnalités sont dans le binaire v3.3.0 et tournent aujourd'hui sur le testnet. Sur le mainnet, elles démarrent fermées et ne s'ouvrent que par des votes de gouvernance distincts. Rien ici n'est ouvert aux utilisateurs du mainnet lors de la mise à niveau.

| Fonctionnalité | En une ligne | Lire |
| --- | --- | --- |
| Quantum Vault | Un coffre avec retraits différés, une clé de récupération hors ligne issue d'une seconde famille post-quantique et un gel instantané. | [Quantum Vault](/user-guide/quantum-vault), [Guide CLI](/developer-guide/quantum-vault-cli) |
| Voie compatible Solana (SVM) | Programmes et portefeuilles Solana sur QoreChain, avec des appels inter-VM entre EVM, SVM et QoreChain Native. | [SVM dans la v3.3.0](/developer-guide/svm-v330) |
| Bridge QCB | Un bridge vérifié par les clients légers propres à QoreChain pour Ethereum, Base, BNB Chain et Solana. Entrant d'abord ; sortant et QOR enveloppé seulement après un audit externe. | [Bridge QCB](/developer-guide/qcb-bridge) |
| IBC via QORel | Le relayeur QoreChain signe des transactions hybrides ; un comité peut attester les en-têtes de partenaires une fois que la gouvernance en a défini un. | [QORel](/qorel/overview) |
| Gas en USDT | Le mécanisme pour payer les frais en USDT est installé et désactivé. | [Payer le gas en USDT](/developer-guide/usdt-gas) |

## Portefeuilles et outils

- **QoreX 1.2.9** prouve automatiquement, une seule fois, une clé plus ancienne ; montre aux clés liées une autorisation lisible ; et ajoute une fenêtre de clé ML-KEM. Voir [Clés ML-KEM](/developer-guide/kem-keys#qorex).
- **SDK :** [SDK 0.17.1](/sdk/install#whats-new-0171) en TypeScript, Python, Go et Rust (Java 0.16.1 ; 0.16.2, 0.17.0 et 0.17.1 arrivent après le 1er janvier 2027 ; la prise en charge côté client de la v3.3.0 est arrivée avec la [0.16.2](/sdk/install#whats-new-0160)), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2 et QoreSeal 0.2.2.

## Jour de la mise à niveau

Opérateurs et plateformes d'échange : suivez [Exploiter un nœud en v3.3.0](/developer-guide/node-operators-v330). Utilisateurs et développeurs : [Mise à niveau du mainnet vers la v3.3.0](/developer-guide/upgrade-v330). Pendant le basculement, il y a une courte pause sans blocs ; les endpoints RPC, REST et EVM se figent ou renvoient des erreurs jusqu'à la reprise des blocs. Les services doivent donc attendre et réessayer, au lieu de signaler un échec ou d'envoyer une transaction deux fois.
