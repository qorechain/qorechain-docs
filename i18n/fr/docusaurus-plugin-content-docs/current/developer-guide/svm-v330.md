---
slug: /developer-guide/svm-v330
title: "SVM dans la v3.3.0 : outils Solana, Anchor et directions cross-VM"
sidebar_label: SVM dans la v3.3.0
sidebar_position: 12
---

# SVM dans la v3.3.0 : outils Solana, Anchor et directions cross-VM

La version **v3.3.0** embarque la voie SVM (celle qui exécute les programmes Solana) et toutes les directions cross-VM entre l'EVM, la SVM et QoreChain Native. Cette page explique ce que la v3.3.0 change pour un développeur qui utilise les outils Solana, quelles parties sont utilisables dès aujourd'hui et lesquelles ne sont pas ouvertes sur le mainnet.

Elle ne reprend pas le guide pas à pas. Pour la preuve de clé, les commandes de fenêtre, le déploiement et l'appel, lisez [SVM on the Testnet (v3.2.9)](/developer-guide/svm-testnet-v329). Cette page ajoute les faits de la v3.3.0, les frais qui s'appliquent désormais, ce qui a été testé le 21 décembre 2026, et une carte Solana vers EVM et Native.

## Où c'est actif {#status}

| Réseau | État de la voie SVM |
| ------- | --------------------- |
| Testnet `qorechain-diana` (v3.3.0) | **Actif dès maintenant.** `GET /qorechain/svm/v1/params` a renvoyé `enabled: true` et `deploy_mode: PERMISSIONLESS` le 21 décembre 2026 |
| Mainnet `qorechain-vladi` | **Fermé.** La même requête a renvoyé `enabled: false` le 21 décembre 2026, avant la mise à niveau. La voie est intégrée à la v3.3.0 et **démarre fermée sur le mainnet lors de la mise à niveau**. Elle s'ouvre sur le mainnet étape par étape par la gouvernance, avec des votes distincts. Aucune date n'est fixée |

Tout ce qui est exécutable ci-dessous l'est sur le testnet. Ne planifiez pas un lancement sur le mainnet autour de la SVM tant qu'un vote de gouvernance ne l'a pas ouverte, et lisez d'abord les paramètres en direct :

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

La première réponse (testnet, 21 décembre 2026) avait `enabled` `true`, `deploy_mode` `PERMISSIONLESS`, `max_cpi` `4`, `max_program_size` et `max_account_data_size` tous deux à `10485760` (10 MiB), et `compute_budget_max` à `1400000`. La seconde (mainnet) avait `enabled` `false`.

## Ce que la v3.3.0 change pour les développeurs SVM {#changes}

* **Une signature Solana coûte 0.05 QOR.** La transaction porteuse d'une signature Solana est facturée 500,000 de gaz, soit 0.05 QOR au prix minimal du gaz de la chaîne de 0.1 uqor par unité de gaz. `getFeeForMessage` a renvoyé 50,000,000 lamports pour un transfert à une signature le 21 décembre 2026. Sur QoreChain, 1 « SOL » à l'écran vaut 1 QOR. Avant la v3.3.0, ces frais étaient de 0.045 QOR.
* **Les directions cross-VM sont activées.** Sur le testnet, un contrat QoreChain Native peut appeler un programme SVM, un programme SVM peut appeler l'EVM ou un contrat Native (seulement si la gouvernance l'y autorise), et le pont EVM peut rappeler l'appelant. Voir [Directions cross-VM](#crossvm).
* **Des limites sur les flux de valeur SVM existent.** Leurs paramètres sont présents sur le testnet et valent `0`, ce qui signifie désactivé. Voir [Gardiens et limites](#guardians).
* **Politique de déploiement.** La voie du testnet a un mode de déploiement. Il vaut `PERMISSIONLESS` (tout le monde peut déployer). Sur le mainnet, la voie s'ouvre avec le mode que la gouvernance fixe dans le vote d'ouverture.
* **Profondeur maximale des appels de programme (CPI) : 4.** Le paramètre en direct `max_cpi` vaut 4 sur les deux réseaux.

## Connecter les outils Solana {#connect}

Le point d'accès SVM est `https://svm-testnet.qore.host`. Pointez la ligne de commande Solana vers lui :

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Utilisez un fichier de configuration séparé (`solana -C <file>`) si vous travaillez aussi sur Solana lui-même, afin que vos réglages habituels restent intacts.

### Méthodes testées {#methods}

Ces appels ont été envoyés à `https://svm-testnet.qore.host` le 21 décembre 2026 et ont renvoyé une réponse normale :

| Méthode | Réponse observée |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, avec l'identifiant de chaîne `qorechain-diana` et le hash de genèse |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | la hauteur de la chaîne (12,210,197 au premier appel). Un slot correspond à un bloc |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | un blockhash en base58 et `lastValidBlockHeight` 150 blocs plus loin |
| `getBalance` | en lamports ; pour le programme System, 1 |
| `getAccountInfo` (base64) | le compte du programme System, `executable` true |
| `getMinimumBalanceForRentExemption` | 8,017,920 lamports pour 1,024 octets |
| `getRecentPrioritizationFees` | une entrée avec des frais de 0 |
| `getFeeForMessage` | 50,000,000 lamports pour un transfert à une signature |
| `simulateTransaction` | les vrais frais, les journaux et les unités consommées, avec un programme Anchor comme avec le programme System |
| `getTransaction` | `null` pour une signature que la chaîne ne connaît pas |
| une méthode inconnue | erreur `-32601`, `method not found` |

La ligne de commande Solana a aussi fonctionné avec `solana program show`, `solana program show --buffers`, `solana program dump` et `solana balance`. La liste complète des méthodes se trouve sur [Solana-Compatible JSON-RPC](/api-reference/json-rpc-solana-compatible). Les méthodes absentes du tableau ci-dessus n'ont pas été testées dans cette passe. La page ne revendique pas plus de compatibilité que le tableau.

### Envoyer une transaction {#send}

Le **point d'accès public relaie les transactions Solana** : `sendTransaction` sur `https://svm-testnet.qore.host` est accepté dès que la clé de signature a une fenêtre ouverte (voir ci-dessous). Le 21 décembre 2026, l'opérateur du point d'accès y a envoyé des transferts de test avec la ligne de commande Solana et ils ont été finalisés avec la transaction porteuse `MsgSolanaTransaction` au code 0 (par exemple la signature Solana `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, slot 12,240,642). Plus tôt le même jour, l'un des deux nœuds derrière le point d'accès n'avait pas de clé de relayeur et répondait `-32603` (`this node relays no Solana transactions`) ; cela a été corrigé, et si vous voyez un jour cette réponse, renvoyez la requête. Vous pouvez aussi relayer depuis la ligne de commande ou exécuter votre propre passerelle, comme expliqué dans [Sending without the public gateway](/developer-guide/svm-testnet-v329#relay).

Ce dont la route de relais en ligne de commande a besoin, tel que mesuré le 21 décembre 2026 :

* Gaz du porteur : `--gas 500000 --fees 50000uqor` a porté un transfert à une signature (399,312 de gaz utilisés). `--gas 400000` a manqué de gaz.
* Un porteur qui a besoin de plus de 500,000 de gaz, comme l'instruction de déploiement d'un programme, exige que la transaction Solana signe des frais plus élevés, car le porteur ne peut pas coûter plus que ce que la transaction Solana a signé. `solana program deploy ... --with-compute-unit-price 30000000000` l'a fait. Son porteur a utilisé 1,054,047 de gaz. L'erreur de la passerelle indique le prix exact à fixer, voir [Fees](/developer-guide/svm-testnet-v329#fees).

### La fenêtre d'autorisation et la preuve de clé {#window}

Une clé Solana n'agit pour votre compte QoreChain que dans une fenêtre que vous ouvrez avec votre clé post-quantique. La v3.3.0 ne change aucune des règles de fenêtre de la v3.2.9 : blocs 1 à 17,280, transactions 1 à 1,000, une limite de valeur, jusqu'à 16 programmes listés, et une preuve de clé que la clé Solana signe elle-même. Le texte de la preuve et les commandes se trouvent dans [SVM on the Testnet](/developer-guide/svm-testnet-v329#step-proof).

Observé le 21 décembre 2026 :

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` suivi de `tx pqc cosign` a ouvert une fenêtre (transaction `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, hauteur 12,210,249). La fenêtre a été relue avec `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000 (uqor).
* L'ouverture d'une seconde fenêtre pour la même clé a fonctionné et la commande a lu elle-même le nonce suivant (`key_proof_nonce` valait `1` après la première fenêtre). La nouvelle fenêtre remplace l'ancienne.
* La fenêtre comptabilise les frais de chaque transaction admise. Un déploiement d'environ 130 transactions d'écriture à 0.05 QOR chacune a épuisé une fenêtre de 10 QOR en un seul déploiement ; prévoyez donc la valeur pour les écritures, le loyer (rent) et les transferts.
* Une fenêtre exige une clé post-quantique enregistrée. Voir [Key Registration](/developer-guide/key-registration).

Utilisation depuis un portefeuille : **Phantom et les autres portefeuilles Wallet Standard n'ont pas été testés dans cette passe.** Votre portefeuille signe une transaction Ed25519 comme n'importe quelle transaction Solana, mais la clé doit d'abord avoir une fenêtre ouverte.

## Déployer un programme Anchor {#anchor}

Chaîne d'outils utilisée le 21 décembre 2026 : `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0 (platform tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build` a produit `target/deploy/hello.so` de 127,816 octets. L'identifiant du programme est celui de `declare_id!` et de `target/deploy/hello-keypair.json`.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

Pourquoi ces options : `--skip-feature-verify` parce que l'outil vérifie sinon l'ELF par rapport à un ensemble de fonctionnalités de Solana lui-même, `--use-rpc` pour que la confirmation interroge en HTTP, `--with-compute-unit-price` pour la grosse instruction de déploiement (voir ci-dessus). La clé de déploiement est une clé Solana ordinaire que vous avez financée depuis la fenêtre, comme dans le guide pas à pas.

Ce qui s'est passé sur le testnet (21 décembre 2026), avec un compte jetable :

| Élément | Valeur |
| ---- | ----- |
| Identifiant du programme | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| Taille | 127,816 octets, relus à l'identique avec `solana program dump` |
| Coût d'écriture | 0.05 QOR par transaction d'écriture ; le tampon a demandé environ 130 écritures |
| Loyer conservé pour les données du programme | 0.89080344 QOR (remboursable à la fermeture du programme) |
| Transaction de déploiement (porteur) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, hauteur 12,211,146, code 0, 1,054,047 de gaz |
| Signature Solana du déploiement | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

Notes de cette exécution :

* **Quand j'ai fait cette exécution, le point d'accès public ne relayait pas encore** (il relaie depuis plus tard le 21 décembre 2026), donc chaque écriture est passée par une petite passerelle locale qui remettait chaque transaction signée au relais en ligne de commande (`tx svm solana-tx`, puis `tx pqc cosign`). C'est une configuration de test de ma part, pas une fonctionnalité du produit. Une configuration normale exécute une passerelle avec une clé de relayeur, voir le lien ci-dessus.
* **Les écritures peuvent être refusées quand on les envoie vite.** 37 écritures sur environ 130 ont échoué une fois lors de mon exécution et `solana` a affiché la phrase de graine du tampon pour reprendre avec `--buffer`. Après avoir récupéré la clé du tampon et repris, le déploiement a abouti. Écrivez d'abord le tampon, vérifiez-le, puis déployez depuis le tampon, comme le dit le guide pas à pas.
* **`anchor deploy` lui-même n'a pas été exécuté dans cette passe.** Le programme a été déployé avec `solana program deploy`, que `anchor deploy` appelle. Considérez `anchor deploy` comme non testé ici.
* **Appeler le programme :** une simulation de l'instruction `initialize` du modèle sans ses comptes a exécuté le programme et renvoyé l'erreur Anchor `AccountNotEnoughKeys` (3005), après 1,920 unités de calcul. Cela montre que le programme a été chargé et exécuté. Un appel réussi d'une instruction avec les bons comptes n'a **pas** été fait dans cette passe.

## Directions cross-VM {#crossvm}

Les appels cross-VM s'exécutent dans une seule transaction. Si un maillon échoue, tout ce qui figure dans cette transaction est annulé. La file (`async`) est un chemin distinct, voir [Cross-VM Calls Reference](/developer-guide/cross-vm-reference). La limite de message est de 65,536 octets et un appel mis en file expire après 100 blocs. Les appels ne sont pas ouverts à tous les contrats : la liste d'autorisation de gouvernance `bridge_allowed_targets` décide des contrats et programmes que le pont EVM peut atteindre.

Lu sur le testnet le 21 décembre 2026 :

* `GET /qorechain/crossvm/v1/params` : `enabled` `true`, huit entrées `cosmwasm:` et `svm:11111111111111111111111111111111` (le programme System) dans `bridge_allowed_targets`, et **`svm_outbound_programs` vide**.
* La liste du coupe-circuit ne contenait que `/cosmwasm.wasm.v1.MsgStoreCode`, donc `MsgCrossVMCall`, `MsgExecuteProgram` et `MsgSolanaTransaction` n'étaient pas arrêtés.
* Le précompilé de pont EVM `0x0901` figurait dans la liste des précompilés actifs. `0x0A01`, `0x0A02` et `0x0C01` étaient également actifs.
* Tous les commutateurs de protocole cross-VM de la v3.3.0 étaient lus comme activés, y compris le commutateur du rappel et celui qui permet à un programme SVM de payer de la valeur depuis sa propre autorité.

| Direction | Testnet (v3.3.0) | Mainnet lors de la mise à niveau |
| --------- | ---------------- | ---------------------- |
| Compte EVM ou contrat vers SVM, via `0x0901` | Disponible pour les programmes de la liste d'autorisation ; un compte sans code a besoin d'une fenêtre EVM et d'une fenêtre SVM avec un budget de pont | Fermé : aucun précompilé statique n'est actif lors de la mise à niveau, la liste d'autorisation est vide et la voie SVM est fermée |
| Contrat EVM vers SVM avec rappel, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | La fonction existe dans la v3.3.0, `targetVM` vaut 1 (QoreChain Native) ou 2 (SVM). **Non appelée dans cette passe** | La fonction est livrée lors de la mise à niveau, mais on l'atteint via `0x0901`, qui est fermé ; elle ne peut donc pas encore être utilisée sur le mainnet |
| Compte Native (adresse de 20 octets) vers SVM, `MsgCrossVMCall` | Disponible, en tant que message propre au compte | Fermé (`MsgCrossVMCall` est arrêté, la voie SVM est fermée) |
| Contrat QoreChain Native vers SVM | Disponible ; le contrat signe côté SVM sous une adresse dérivée pour lui | Fermé avec la voie SVM |
| Programme SVM vers EVM ou QoreChain Native | Uniquement pour les programmes que la gouvernance liste dans `svm_outbound_programs` ; **aucun n'était listé le 21 décembre 2026**, donc aucun programme ne le peut | Fermé |

Comment l'appel depuis un programme SVM est effectué : le programme invoque le programme natif `QoreXVM111111111111111111111111111111111111` par CPI. Son seul compte est un PDA pour lequel le programme appelant signe. Un signataire de portefeuille n'y est jamais accepté. Au plus 4 appels de ce type par instruction. La réponse de la cible n'est pas renvoyée au programme, elle apparaît dans les événements. Cette direction n'a **pas été exécutée** dans cette passe, car aucun programme n'est listé.

Exécution de test du 21 décembre 2026 : un `MsgCrossVMCall` de mon compte vers le programme Memo (`qorechaind tx crossvm call svm <program> --payload <hex>`) a atteint le moteur SVM et le programme a refusé ma charge utile (`svm error 15: invalid instruction data`, transaction `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, hauteur 12,211,181). La charge utile d'un appel cross-VM vers un programme SVM est l'encodage d'instruction cross-VM (comptes avec indicateurs de signataire et d'inscriptibilité, puis données d'instruction), et j'ai envoyé du texte brut. Un appel avec un encodage correct vers le programme Memo a réussi le 23 novembre 2026 (voir [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability#who-can-call-what)). Je ne l'ai pas répété dans cette passe.

## Gardiens et limites {#guardians}

* **Les gardiens peuvent arrêter un flux. Seule la gouvernance peut le rouvrir.** Un flux arrêté est une entrée du coupe-circuit. Sur le testnet, la liste comptait une entrée le 21 décembre 2026 (téléversement de contrat), donc aucun flux SVM ou cross-VM n'était arrêté. Un arrêt par un gardien n'a pas été testé dans cette passe.
* **Des limites sur les flux de valeur SVM existent et sont désactivées sur le testnet.** Les paramètres `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor` et `max_account_outflow_share_bps` valaient tous `0` sur le testnet le 21 décembre 2026. `0` signifie que la limite est désactivée. Une valeur supérieure à 0 l'active. Sur le mainnet, la voie est fermée, et la gouvernance fixe ces limites quand elle ouvre la voie.
* Les paramètres de garde `max_custody_uqor`, `max_custody_hard_uqor` et `max_account_excess_uqor` ont des valeurs non nulles sur le testnet ; lisez les valeurs en direct avant de vous y fier.

## État sur le mainnet {#mainnet}

* Voie SVM : **fermée** (`enabled: false`). Elle fait partie de la v3.3.0 et démarre fermée lors de la mise à niveau. Elle s'ouvre étape par étape par la gouvernance, avec des votes distincts. D'ici là, `sendTransaction`, les déploiements et chaque direction SVM des appels cross-VM sont refusés.
* Appels cross-VM vers la SVM : fermés avec la voie.
* `executeCrossVMCallWithCallback` est livrée lors de la mise à niveau ; le précompilé de pont par lequel elle passe n'est pas actif sur le mainnet lors de la mise à niveau.
* Rien d'autre ne change : les soldes, les adresses, la dénomination (`uqor`, 6 décimales) et l'identifiant de chaîne restent les mêmes.

## Non testé dans cette passe {#not-tested}

* Phantom et les autres portefeuilles Wallet Standard.
* `anchor deploy` (le programme a été déployé avec `solana program deploy`).
* Un appel réussi d'une instruction du programme Anchor déployé.
* `executeCrossVMCallWithCallback` et EVM vers SVM via `0x0901` sous la v3.3.0.
* SVM vers EVM et SVM vers QoreChain Native (aucun programme n'est listé).
* Un arrêt par un gardien et une limite supérieure à 0.

## Voir aussi {#see-also}

* [SVM on the Testnet (v3.2.9)](/developer-guide/svm-testnet-v329) : le parcours complet, la preuve de clé, la fenêtre, les erreurs.
* [SVM Lane (v3.2.8)](/developer-guide/svm-lane-v328) : état de la voie, loyer et limites de garde.
* [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability) et [Cross-VM Calls Reference](/developer-guide/cross-vm-reference).
* [Upgrade to v3.3.0](/developer-guide/upgrade-v330).
* [Post-Quantum Signing](/developer-guide/post-quantum-signing) et [Key Registration](/developer-guide/key-registration).
