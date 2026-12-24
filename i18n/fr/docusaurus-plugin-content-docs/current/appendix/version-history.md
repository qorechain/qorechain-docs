---
slug: /appendix/version-history
title: Historique des versions
sidebar_label: Historique des versions
sidebar_position: 3
---

# Historique des versions

Historique public des versions de QoreChain. Le mainnet **`qorechain-vladi`** (EVM chain ID **9801**, premier lancement le 7 juin 2026 ; premier bloc de la chaîne actuelle le 29 juin 2026) exécute **v3.3.0** (appliquée par la proposition de gouvernance accélérée 22 à la hauteur 4 881 500 le 22 décembre 2026 ; voir [v3.3.0](#v330)). La version précédente, v3.2.10, a été appliquée à la hauteur 4 653 500 le 9 décembre 2026 par la proposition 21, v3.2.9 a été appliquée à la hauteur 4 420 000 le 26 novembre 2026 par la proposition 18, v3.2.8 à la hauteur 4 273 000 le 18 novembre 2026 par la proposition 17, v3.2.7 à la hauteur 4 164 600 le 12 novembre 2026 par la proposition 16, v3.2.6 à la hauteur 4 020 000 le 4 novembre 2026, v3.2.5 à la hauteur 3 906 833 le 29 octobre 2026, v3.2.4 à la hauteur 3 742 566 le 23 octobre 2026 et v3.2.3 à la hauteur 3 662 051 le 20 octobre 2026. Le testnet **`qorechain-diana`** (EVM chain ID **9800**) exécute **v3.3.0** depuis le 8 décembre 2026 (appliquée par la proposition de gouvernance accélérée 73 du testnet à la hauteur 11 529 500 ; voir [v3.3.0](#v330)). Auparavant, le testnet exécutait la v3.2.10 à partir du 24 novembre 2026 (hauteur 10 654 800), la v3.2.9 à partir du 20 novembre 2026 (hauteur 10 424 000 ; voir [v3.2.9](#v329)) et la v3.2.8 à partir du 12 novembre 2026 (hauteur 9 929 500 ; voir [v3.2.8](#v328)) ; v3.2.4 l'a atteint à la hauteur 8 337 253 (19 octobre 2026), v3.2.5 à la hauteur 8 890 800 (26 octobre 2026), v3.2.6 à la hauteur 8 970 638 (27 octobre 2026) et v3.2.7 à la hauteur 9 594 600 (6 novembre 2026, voir [v3.2.7](#v327)).

:::note
Les entrées ci-dessous sont des résumés de capacités de haut niveau. Les entrées `v1.x` antérieures sont conservées comme trace historique de la lignée de versions testnet qui a précédé le mainnet. Le manifeste de version ([Se connecter au mainnet](/getting-started/connecting-to-mainnet)) est promu séparément du tag et peut avoir un certain décalage par rapport à celui-ci — vérifiez-le directement pour savoir ce qu'une nouvelle installation télécharge réellement.
:::

## Chronologie de gouvernance du mainnet {#governance-timeline}

Propositions de gouvernance du mainnet sur la chaîne en cours depuis le 14 octobre 2026. Les propositions 7 à 14, 16, 17, 19, 21 et 22 étaient accélérées (période de vote d'un jour) ; les propositions 15, 18 et 20 ont utilisé la période de vote normale de deux jours. Quinze ont été adoptées avec tout le stake bondé votant en faveur ; la proposition 20 a été rejetée. La liste complète se trouve à `GET /cosmos/gov/v1/proposals` sur `https://api.qore.host`.

| Proposition | Ce qu'elle fait | Vote | Résultat |
| --- | --- | --- | --- |
| 7 | Applique v3.2.2 à la hauteur 3 556 788 | 14–15 octobre 2026 (se termine à 21:24 UTC) | Adoptée ; appliquée le 16 octobre 2026 |
| 8 | Libère la réserve des light nodes (3 156 983,796395 QOR) vers la fondation | 18–19 octobre 2026 (se termine à 19:15 UTC) | Adoptée |
| 9 | Libère la part des stakers bloquée (6 693 045,921330 QOR) vers la fondation | 18–19 octobre 2026 (se termine à 19:15 UTC) | Adoptée |
| 10 | Émission : fixe l'émission fixe à 86 000 QOR par époque et le plafond cumulatif à 590 000 000 QOR (durée d'époque inchangée ; la première époque à 86 000 QOR commence au bloc 3 672 000) | 18–19 octobre 2026 (se termine à 19:15 UTC) | Adoptée |
| 11 | Applique v3.2.3 à la hauteur 3 662 051 | 18–19 octobre 2026 (se termine à 19:15 UTC) | Adoptée ; appliquée le 20 octobre 2026 |
| 12 | Libère la part des stakers bloquée corrigée (3 807 496,785528 QOR, recalculée à la hauteur de v3.2.3) vers la fondation | 20 octobre 2026 à 20:01 UTC jusqu'au 21 octobre 2026 à 20:01 UTC | Adoptée |
| 13 | Mise à niveau coordonnée vers v3.2.4 à la hauteur 3 742 566 : staking à verrouillage temporel facultatif, borne de récompense des light nodes comptée depuis l'enregistrement, indicateur de possession pour les clés post-quantiques, preuve de possession pour les validateurs de pont, fenêtre de contestation du RDK exprimée en temps de bloc, et durcissement local au nœud | 20 octobre 2026 à 21:18 UTC jusqu'au 21 octobre 2026 à 21:18 UTC | Adoptée ; appliquée le 23 octobre 2026 à la hauteur 3 742 566 |
| 14 | Mise à niveau coordonnée vers v3.2.5 (build 2) à la hauteur 3 906 833 (les nœuds sont restés sur v3.2.4 jusqu'à cette hauteur, s'y sont arrêtés et ont redémarré sur v3.2.5 ; la signature des transactions est inchangée). Le contenu est listé sous [v3.2.5](#v325) | 27 octobre 2026 à 00:29 UTC jusqu'au 28 octobre 2026 à 00:29 UTC | Adoptée ; appliquée le 29 octobre 2026 à la hauteur 3 906 833 |
| 15 | Mise à niveau coordonnée vers v3.2.6 (build 3) à la hauteur 4 020 000 (les nœuds sont restés sur v3.2.5 jusqu'à cette hauteur, s'y sont arrêtés et ont redémarré sur v3.2.6 ; la signature des transactions est inchangée). Le contenu est listé sous [v3.2.6](#v326) | 1er novembre 2026 à 21:36 UTC jusqu'au 3 novembre 2026 à 21:36 UTC | Adoptée ; appliquée le 4 novembre 2026 à la hauteur 4 020 000 |
| 16 | Mise à niveau coordonnée vers v3.2.7 (build 3) à la hauteur 4 164 600 (les nœuds sont restés sur v3.2.6 jusqu'à cette hauteur, s'y sont arrêtés et ont redémarré sur v3.2.7 ; la signature des transactions est inchangée). Le contenu est listé sous [v3.2.7](#v327) | 9 novembre 2026 à 23:08 UTC jusqu'au 10 novembre 2026 à 23:08 UTC | Adoptée ; appliquée le 12 novembre 2026 à la hauteur 4 164 600 |
| 17 | Mise à niveau coordonnée vers v3.2.8 (build 3) à la hauteur 4 273 000 (les nœuds sont restés sur v3.2.7 jusqu'à cette hauteur, s'y sont arrêtés et ont redémarré sur v3.2.8 ; la signature des transactions est inchangée). Le contenu est listé sous [v3.2.8](#v328) | 15 novembre 2026 à 20:23 UTC jusqu'au 16 novembre 2026 à 20:23 UTC | Adoptée ; appliquée le 18 novembre 2026 à la hauteur 4 273 000 |
| 18 | Mise à niveau coordonnée vers v3.2.9 à la hauteur 4 420 000. Le contenu est listé sous [v3.2.9](#v329) | 24 novembre 2026 à 18:15 UTC jusqu'au 26 novembre 2026 à 18:15 UTC | Adoptée ; appliquée le 26 novembre 2026 à la hauteur 4 420 000 |
| 19 | Fixe une limite de gas par bloc de 500,000,000 (auparavant, la limite était illimitée) | 5 décembre 2026 à 21:53 UTC jusqu'au 6 décembre 2026 à 21:53 UTC | Adoptée |
| 20 | Mise à niveau coordonnée vers v3.2.10 à la hauteur 4 652 000 | 6 décembre 2026 à 01:20 UTC jusqu'au 8 décembre 2026 à 01:20 UTC | Rejetée (aucun vote n'a été exprimé) |
| 21 | Mise à niveau coordonnée vers v3.2.10 à la hauteur 4 653 500. Le contenu est listé sous [v3.2.10](#v3210) | 8 décembre 2026 à 09:45 UTC jusqu'au 9 décembre 2026 à 09:45 UTC | Adoptée ; appliquée le 9 décembre 2026 à la hauteur 4 653 500 |
| 22 | Mise à niveau coordonnée vers v3.3.0 à la hauteur 4 881 500. Le contenu est listé sous [v3.3.0](#v330) | 20 décembre 2026 à 21:47 UTC jusqu'au 21 décembre 2026 à 21:47 UTC | Adoptée ; appliquée le 22 décembre 2026 à la hauteur 4 881 500 |

Voir [Tokenomics](/architecture/tokenomics#stranded-and-reserve) pour la signification de ces libérations et [Gouvernance](/user-guide/governance) pour savoir comment voter.

---

## Signatures de blocs post-quantiques sur le mainnet (24 décembre 2026) {#pq-consensus-mainnet}

Pas de nouvelle version : c'est le consensus post-quantique de la [v3.3.0](#v330) qui prend effet sur le mainnet `qorechain-vladi`.

* **Activation.** Hauteur d'activation 4 924 700. À partir de là, chaque validateur signe avec ML-DSA-65 à côté d'Ed25519. Les signatures du bloc H sont portées par le bloc H+1, dans `pq_last_commit`, si bien que le [bloc 4 924 701](https://rpc.qore.host/block?height=4924701) (19:38:13 UTC) est le premier bloc qui les porte.
* **Obligatoire dès l'activation.** Depuis le bloc 4 924 700, chaque vote de validateur doit porter une signature Ed25519 valide et une signature ML-DSA-65 valide, et les votes uniquement classiques sont refusés. Un bloc a besoin de signatures post-quantiques de plus des deux tiers du pouvoir de vote.
* **Observé.** Sur les 216 premiers blocs, les 8 validateurs ont tous signé chaque bloc avec les deux clés. Les clés enregistrées et tout validateur manquant sont listés sur [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status).
* **Portée.** Ceci concerne les signatures de blocs des validateurs. Le commit classique que voient les clients légers et IBC est inchangé, et cela ne rend post-quantiques ni IBC, ni les ponts, ni les relayeurs, ni les connexions des partenaires.
* **State sync.** Un nouveau nœud mainnet qui utilise le state sync doit définir `trust_pq_hash`. Voir [Exécuter un nœud](/developer-guide/running-a-node#fast-bootstrap).

---

## v3.3.0 : signatures post-quantiques des validateurs (mainnet et testnet) {#v330}

La v3.3.0 s'exécute sur le testnet `qorechain-diana` depuis le 8 décembre 2026 et sur le mainnet `qorechain-vladi` depuis le 22 décembre 2026.

Testnet : appliquée par la proposition de gouvernance accélérée 73 du testnet à la hauteur 11 529 500 le 8 décembre 2026 (heure de bloc vers 22:33 UTC). Le manifeste du testnet (`https://download.qore.host/testnet/latest.json`, lu le 11 décembre 2026) fixe `version` et `minCompatible` à 3.3.0 et `upgradeHeight` à 11529500, avec le bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109 289 458 octets, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`).

* **Signatures des validateurs.** À partir du bloc 11 572 700 (9 décembre 2026, 15:56 UTC), chaque validateur doit signer avec ML-DSA-65 en plus d'Ed25519. Le mainnet a suivi le 24 décembre 2026, voir [signatures de blocs post-quantiques sur le mainnet](#pq-consensus-mainnet).
* **Appels cross-VM.** Un contrat QoreChain Native peut appeler la SVM, un contrat atteint via `0x0901` peut rappeler l'EVM, des QOR peuvent être joints à un appel du pont vers un contrat QoreChain Native, et les programmes SVM listés par la gouvernance peuvent appeler les autres voies (aucun n'était listé le 11 décembre 2026). Voir [Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what).
* **State sync.** Un nouveau nœud qui utilise le state sync doit aussi définir `trust_pq_hash`. Voir [Se connecter au testnet](/getting-started/connecting-to-testnet#trust-pq-hash).
* **Enregistrement de clé.** Un premier enregistrement de clé post-quantique sans preuve de possession est refusé (code `pqc` 231, aucun frais). Utilisez `tx pqc register-key-v2` avec `--pqc-key`.
* **Limites et frais.** Le plafond de gas EVM par transaction est de 16,777,216 (mainnet : 30,000,000) et les frais de base SVM sont de 0.05 QOR par signature (mainnet : 0.045 QOR).

---

## v3.2.10 : appels cross-VM de l'EVM vers la SVM (mainnet et testnet) {#v3210}

:::note En production sur le mainnet et le testnet
La v3.2.10 a atteint le testnet `qorechain-diana` le 24 novembre 2026 et le mainnet `qorechain-vladi` le 9 décembre 2026. Sur le mainnet, la voie SVM et les appels cross-VM restent désactivés ; le chemin de l'EVM vers la SVM ne peut donc pas y être utilisé.
:::

Mainnet : appliquée par la proposition de gouvernance accélérée 21 à la hauteur 4 653 500 le 9 décembre 2026 (heure de bloc vers 17:43 UTC). Une proposition antérieure pour la même version à la hauteur 4 652 000 (proposition 20) a été rejetée. Le manifeste du mainnet (`https://download.qore.host/mainnet/latest.json`, lu le 11 décembre 2026) fixe `version` à 3.2.10, `minCompatible` à 3.2.9 et `upgradeHeight` à 4653500, avec le bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111 889 348 octets, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`). Les opérateurs de nœuds remplacent `qorechaind` et l'intégralité du dossier `lib/` ; l'état est conservé. `qorechaind check-libs` vérifie un nœud préparé.

Testnet : appliquée par la proposition de gouvernance accélérée 43 du testnet à la hauteur 10 654 800 le 24 novembre 2026 (heure de bloc vers 07:32 UTC). Le manifeste du testnet, lu le 29 novembre 2026, fixait `version` et `minCompatible` à 3.2.10 et `upgradeHeight` à 10654800, avec le bundle `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111 890 694 octets, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`).

* **Durcissement.** La mise à niveau active un durcissement du protocole pour l'enregistrement et la vérification des clés post-quantiques, les retraits et les données des rollups, les limites des comptes abstraits, l'abstraction de gas, le prix de gas EVM minimal et le chemin cross-VM vers la voie SVM, corrige la façon dont les propositions de limitation de débit IBC sont affichées via REST, et ajoute un délai maximal de vérification des transactions local au nœud. Le gas des types de transactions existants est inchangé.
* **De l'EVM vers la SVM.** Un contrat ou un compte EVM peut appeler un programme SVM de la liste d'autorisation de la gouvernance via le pont `0x0901`, dans la même transaction. Un compte sans code a besoin à la fois d'une fenêtre EVM et d'une fenêtre SVM avec un budget de pont. Voir [De l'EVM vers la SVM](/developer-guide/cross-vm-interoperability#evm-to-svm).
* **Qui peut appeler quoi.** Les sens qui existent entre les trois machines virtuelles sont listés dans [Interopérabilité cross-VM](/developer-guide/cross-vm-interoperability#who-can-call-what). Dans la v3.2.10, un contrat QoreChain Native ne peut pas appeler la SVM, et les programmes SVM ne font aucun appel vers les deux autres voies.

---

## v3.2.9 : transactions filaires Solana, fenêtre d'autorisation SVM, listes de la requête de fenêtre, règles cross-VM pour le SVM (mainnet et testnet) {#v329}

:::note En production sur le mainnet et le testnet
La v3.2.9 s'est exécutée d'abord sur le testnet `qorechain-diana` à partir du 20 novembre 2026 et s'exécute sur le mainnet `qorechain-vladi` depuis le 26 novembre 2026. Sur le mainnet, la voie compatible Solana reste désactivée, les appels cross-VM restent suspendus et le téléversement de contrats reste soumis à la gouvernance ; les éléments ci-dessous qui en ont besoin n'y sont donc pas utilisables. Les listes de la requête de fenêtre fonctionnent sur les deux réseaux.
:::

**Axe de la version :** La voie compatible Solana du testnet accepte les transactions qu'un portefeuille Solana signe, un compte peut autoriser une clé Solana pour un usage borné, la requête de fenêtre EVM renvoie tout le périmètre, et les appels cross-VM vers le SVM suivent les mêmes règles que les appels vers l'EVM.

Testnet : appliquée par la proposition de gouvernance 39 à la hauteur 10 424 000 le 20 novembre 2026 (heure de bloc vers 08:58 UTC ; vérifié sur le REST du testnet en direct le 22 novembre 2026, la proposition apparaissant comme adoptée avec tout le stake bonded votant en faveur). Mainnet : appliquée par la proposition de gouvernance 18 à la hauteur 4 420 000 le 26 novembre 2026 (heure de bloc vers 18:38 UTC). Le manifeste du mainnet (`https://download.qore.host/mainnet/latest.json`, lu le 29 novembre 2026) fixe `version` et `minCompatible` à 3.2.9 et `upgradeHeight` à 4420000, avec le bundle `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111 751 202 octets, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`). Le gas des types de transaction existants est inchangé. Les opérateurs de nœuds copient tout le dossier `lib/` du bundle de la version, comme pour la v3.2.8.

* **Transactions filaires Solana.** Une transaction signée par un portefeuille Solana est portée on-chain dans `MsgSolanaTransaction`. La chaîne vérifie chaque signature Solana, le blockhash récent et le payeur des frais, exécute les instructions dans l'ordre et en une seule étape, et refuse une signature déjà vue. Le message ne s'exécute que comme message de premier niveau d'une transaction porteuse qui lui est propre : il est refusé sous authz et lorsqu'un contrat le dispatche. Le JSON-RPC compatible Solana d'un nœud accepte une transaction signée via `sendTransaction` et signe et envoie pour vous la transaction porteuse lorsqu'une clé de relayeur est définie. Voir [SVM sur le testnet](/developer-guide/svm-testnet-v329#relay) pour le relais en ligne de commande.
* **Borne des frais de la transaction porteuse signée.** Les frais de la transaction qui porte une transaction Solana doivent être payés en QOR et couverts par ce que paient les transactions Solana qu'elle contient. Une transaction porteuse dont les frais ne sont pas couverts est refusée avant que quoi que ce soit ne soit conservé.
* **Fenêtre d'autorisation SVM avec preuve de clé.** `MsgOpenSVMWindow` et `MsgCloseSVMWindow` permettent à un compte qui possède une clé post-quantique d'autoriser une clé Solana pour un nombre borné de blocs, de transactions et de QOR, éventuellement limitée à des programmes listés. L'ouverture d'une fenêtre exige une preuve que vous détenez la clé Solana (champ 7, `svm_key_proof`). Deux champs facultatifs fixent un budget distinct pour les exécutions envoyées en votre nom sous une autorisation authz (`on_behalf_max_txs`, `on_behalf_max_value`) ; omettez-les et ces exécutions sont refusées. Les montants de jetons ne sont pas comptés dans la limite de valeur de la fenêtre, et une fenêtre sans liste de programmes refuse les autorisations durables de jetons, comme l'approbation d'un délégué.
* **Listes de périmètre dans la requête de fenêtre EVM.** Sur les deux réseaux, la requête de fenêtre (`GET /qorechain/pqc/v1/evm_window/{address}`, ainsi que la requête gRPC et la requête en ligne de commande correspondantes) renvoie désormais les trois listes avec lesquelles une fenêtre a été ouverte : `validators` (champ 14), `staking_validators` (champ 15) et `ibc_receivers` (champ 16). Avant la v3.2.9, la relecture ne renvoyait que `allowed_targets`. Voir [Référence de la fenêtre EVM](/developer-guide/evm-window-reference#window-query-lists).
* **Toutes les méthodes JSON-RPC `qor_` servies.** Les 25 autres méthodes de l'espace de noms `qor_` (toutes celles listées sur la [page de l'espace de noms qor_](/api-reference/json-rpc-qor_-namespace) sauf `qor_getKEMKey`, déjà servie) répondent sur le point de terminaison EVM public du testnet. Le 22 novembre 2026, aucun des 26 noms n'y a renvoyé method-not-found. Le 29 novembre 2026, le point de terminaison EVM public du mainnet a renvoyé method-not-found pour les 26.
* **Règles cross-VM pour le SVM.** Envoyez les messages SVM comme messages de premier niveau de la transaction. Un `MsgExecuteProgram` enveloppé dans une exécution authz dont le bénéficiaire est le compte lui-même compte comme envoyé au nom du compte et exige alors une fenêtre avec un budget on-behalf. Un `MsgCrossVMCall` vers le SVM envoyé en votre nom par un autre compte est refusé ; accordez plutôt `MsgExecuteProgram`. Un appel échoué vers le SVM signale `svm execution failed` avec le code et une courte description, et les données de retour sont celles du programme appelé.
* **Adresses dans les nouveaux messages.** Tout type de message nouveau dans la v3.2.9 refuse une adresse bech32 qui n'est pas sous sa forme canonique en minuscules.
* **Limites du relais.** Une transaction Solana envoyée via une passerelle est comptée contre son payeur de frais : 600 par 30 blocs (environ une minute) par défaut. Un déploiement de gros programme depuis une seule clé peut la dépasser ; écrivez d'abord le tampon du programme, attendez une minute et déployez depuis le tampon.

---

## v3.2.8 : frais des contrats, plafonds de gas, options de fenêtre EVM, escrow cross-VM asynchrone, preuves RDK (mainnet et testnet) {#v328}

:::note En production sur le mainnet et le testnet
v3.2.8 s'exécute sur le testnet `qorechain-diana` depuis le 12 novembre 2026 et sur le mainnet `qorechain-vladi` depuis le 18 novembre 2026. Les éléments qui dépendent d'un message que le disjoncteur du mainnet suspend toujours (dépôt et instanciation de contrats, appels cross-VM et les autres messages suspendus listés dans [Paramètres de la chaîne](/appendix/chain-parameters#circuit-breaker)) restent suspendus sur le mainnet pour le moment, et la voie compatible Solana y reste désactivée.
:::

**Axe de la version :** Des frais de contrats intelligents qui suivent le travail réel, des plafonds de gas par transaction, des listes facultatives pour la fenêtre d'autorisation EVM, un appel cross-VM asynchrone sous escrow et borné, un Rollup Development Kit plus complet, des comptes abstraits plus stricts, et la voie compatible Solana fermée sur le testnet.

Testnet : appliquée par la proposition de gouvernance 36 à la hauteur 9 929 500 le 12 novembre 2026 (les nœuds se sont arrêtés vers 03h35 UTC et tous exécutaient la v3.2.8 à 03h37 UTC) ; mainnet : appliquée par la proposition de gouvernance 17 à la hauteur 4 273 000 le 18 novembre 2026 (heure de bloc vers 15h01 UTC). Le manifeste du mainnet (`https://download.qore.host/mainnet/latest.json`, lu le 19 novembre 2026) fixe `version` à 3.2.8, `minCompatible` à 3.2.7 et `upgradeHeight` à 4273000, avec le bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107 091 599 octets, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). Le 19 novembre 2026, le mainnet indiquait 30 000 000 de gas par transaction EVM et 16 384 octets d'entrée de précompilé.

* **Les frais des contrats intelligents suivent le travail réel.** L'exécution CosmWasm, les envois, le chargement du code et la mémoire sont tarifés. Il existe un budget de contrats par bloc et une tarification de congestion qui ne monte que lorsque les blocs sont pleins. Estimez toujours le gas par simulation. Voir [CosmWasm dans le SDK](/sdk/guides/cosmwasm#gas).
* **Plafonds de gas.** 50,000,000 par transaction Cosmos et 30,000,000 par transaction EVM (`GET /qorechain/pqc/v1/evm_limits`).
* **Fenêtres d'autorisation EVM.** Une fenêtre peut porter des listes facultatives de validateurs, de validateurs de staking et de récepteurs IBC. Les contrats Cosmos intégrés accessibles via une fenêtre se limitent à une courte liste sûre. Les signatures qu'un contrat vérifie on-chain (permits, EIP-712) exigent que le contrat vérificateur figure dans la fenêtre. Faire pivoter ou réenregistrer une clé ferme la fenêtre. Voir [Options de fenêtre EVM](/developer-guide/evm-development#evm-window-v328).
* **Appels asynchrones cross-VM.** Un appel asynchrone détient un escrow remboursable, accepte `async_gas_limit` et `async_max_factor`, et est plafonné à 100 appels en attente par expéditeur ; la requête des appels en attente est paginée. Voir [Appels asynchrones](/developer-guide/cross-vm-interoperability#async-calls).
* **RDK.** Publication de données, séquençage basé, rollups optimistes `qledger-v1` avec preuves de fraude (une preuve de fraude brûle la moitié de la caution confisquée et verse l'autre moitié au contestataire) et rollups privés avec enveloppes ML-KEM-1024. Le règlement STARK est suspendu jusqu'à la prochaine version. Les entrées SNARK sont réduites modulo le corps BLS12-381 lorsque la chaîne les fixe.
* **Comptes abstraits.** Lier une clé exige une preuve de possession, et les clés qui peuvent déplacer de la valeur exigent une règle de dépense. Une exécution échouée est signalée comme échouée.
* **Voie compatible Solana fermée sur le testnet** jusqu'à ce qu'un vote de gouvernance la rouvre (la proposition de gouvernance 37 du testnet l'a rouverte le 12 novembre 2026). Sur le mainnet, la voie reste désactivée et ses endpoints publics sont en lecture seule.
* **Opérateurs de nœuds.** Copiez tout le dossier `lib/` du bundle de la version (il ajoute une bibliothèque d'exécution de contrats à côté des existantes) et gardez le cache mémoire des contrats à 256 MiB ou plus. Nouvelle route : `GET /qorechain/svm/v1/params`.
* **Clients.** Le gas par simulation pour les contrats est traité dans [CosmWasm dans le SDK](/sdk/guides/cosmwasm#gas), les options de fenêtre dans [Options de fenêtre EVM](/developer-guide/evm-development#evm-window-v328) et les appels asynchrones dans [Appels asynchrones](/developer-guide/cross-vm-interoperability#async-calls).

---

## v3.2.7 : multisig post-quantique, signature textuelle, routes APR de staking, pont cross-VM actif (mainnet et testnet) {#v327}

:::note En production sur le mainnet depuis le 12 novembre 2026
v3.2.7 s'exécute sur le testnet depuis le 6 novembre 2026 et sur le mainnet depuis le 12 novembre 2026. **Mainnet : appliquée par la proposition de gouvernance 16 à la hauteur 4 164 600 le 12 novembre 2026** (les blocs ont repris vers 15:01 UTC ; les 10 nœuds exécutent le même build et les 8 validateurs signaient tous). Le manifeste du mainnet (`https://download.qore.host/mainnet/latest.json`) fixe `version` et `minCompatible` à 3.2.7 et `upgradeHeight` à 4164600, avec le bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99 472 930 octets, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Onze interrupteurs de protocole se sont activés à cette hauteur (`evm-window-used-event`, `pqc-multisig`, `pqc-verify-gas-calibrated`, `rdk-zk-verification-key`, `svm-addr-canonical-identity`, `svm-addr-map-canonical`, `crossvm-panic-contained`, `crossvm-address-shapes`, `evm-precompile-call-limit-exact`, `evm-internal-gas-accounting` et `evm-selfdestruct-staking-guard`), et le mainnet liste désormais 101 fonctionnalités de protocole. Vérifié sur `https://api.qore.host` le 12 novembre 2026 : `GET /qorechain/pqc/v1/multisig/{address}`, `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` et `GET /qorechain/svm/v1/cluster_info` ont répondu `200`, et `POST /qorechain/pqc/v1/textual_sign_doc` était routée (un corps vide a renvoyé `400`). Restent désactivés sur le mainnet : la voie SVM, l'appel cross-VM et le téléversement et l'instanciation CosmWasm. Les notes par élément ci-dessous, lues sur le testnet le 7 novembre 2026, gardent cette date.
:::

**Axe de la version :** Sur le testnet, la proposition de gouvernance 33 a appliqué v3.2.7 (build 3) à la hauteur **9 594 600** le 6 novembre 2026 (vers 15:00 UTC). Le manifeste du testnet (`https://download.qore.host/testnet/latest.json`) fixe `version` et `minCompatible` à 3.2.7 et `upgradeHeight` à 9594600, avec le bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99 472 930 octets, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Un nœud encore sur v3.2.6 s'arrête à cette hauteur : remplacez `qorechaind` et les bibliothèques partagées, puis redémarrez-le ; l'état est conservé et aucune resynchronisation n'est nécessaire. Le format de signature (sign-bytes v2), les adresses, les décimales et les frais sont inchangés.

* **Multisig post-quantique hybride k-sur-n.** Un nouveau message, `/qorechain.pqc.v1.MsgRegisterPQCMultisig`, enregistre un multisig dont l'ensemble post-quantique suit les membres et les clés du multisig classique actuel du compte. `GET /qorechain/pqc/v1/multisig/{address}` le lit (`{"found":false,"multisig":null}` pour un compte qui n'en a pas ; vérifié le 7 novembre 2026). Aucun multisig n'est encore enregistré sur le testnet ; le message n'a donc pas été observé on-chain.
* **Signature textuelle pour les wallets matériels.** SIGN_MODE_TEXTUAL fonctionne avec l'extension post-quantique. `qorechaind tx pqc cosign` la prend en charge, et les wallets web peuvent construire le document à signer avec `POST /qorechain/pqc/v1/textual_sign_doc` (vérifié le 7 novembre 2026 : il a renvoyé le document et ses écrans pour un transfert de test). Voir [Points de terminaison REST / gRPC](/api-reference/rest-grpc-endpoints#pqc-multisig-textual).
* **Gas de vérification post-quantique calibré.** Le gas facturé pour vérifier une signature post-quantique est désormais fixé à partir de mesures et non d'une estimation.
* **Routes APR de staking.** `GET /qorechain/stakingtier/v1/apr`, `/apr/{delegator}` et `/pool` indiquent le taux de base et les bonus par palier (lu le 7 novembre 2026). Les taux sont des relevés du dernier règlement : **non garantis**, et ce n'est la promesse d'aucun rendement.
* **RDK : clés de vérification pour les rollups ZK.** Un rollup ZK peut enregistrer sa clé de vérification (`MsgSetVerificationKey`, puis `MsgUpdateVerificationKey`), et un lot ZK pour un rollup sans clé est refusé avant le paiement des frais. Le règlement ZK reste réservé au testnet et n'est pas sur le mainnet. Aucun rollup ZK n'est enregistré sur le testnet et aucune route REST ne lit une clé ; ceci n'a donc pas été exercé de bout en bout ici.
* **Événement de fenêtre EVM.** Une transaction EVM qui consomme la fenêtre d'autorisation émet `pqc_evm_window_used` (attributs `address`, `evm_address`, `window_open_height`, `used_txs`, `used_value`, `tx_value` et `source`). Onze transactions de ce type ont été indexées sur le testnet le 7 novembre 2026.
* **Identité du cluster SVM.** `GET /qorechain/svm/v1/cluster_info` et le JSON-RPC SVM (`getGenesisHash`, champs supplémentaires dans `getVersion`) indiquent le genesis hash du cluster et son identifiant de chaîne Wallet Standard. SVM reste désactivé (`execution_enabled` vaut `false`, et `MsgExecuteProgram` est toujours désactivé par le disjoncteur).
* **Pont cross-VM actif sur le testnet.** Le precompile du pont EVM vers QoreChain Native à `0x0000000000000000000000000000000000000901` figure dans la liste des precompiles actifs du testnet (proposition de gouvernance 32 du testnet, 3 novembre 2026) avec une liste d'autorisation de trois contrats `cosmwasm:` examinés, et a été testé après la mise à niveau avec `eth_call` (7 novembre 2026). Son ABI est `executeCrossVMCall(uint8,string,bytes)` (sélecteur `0x3c11078c`). Un appel avec le type de VM 1 et une cible hors de la liste d'autorisation est refusé avec `is not allowlisted` ; une cible de la liste est atteinte (l'appel échoue ensuite dans le contrat lorsque la charge utile n'est pas comprise) ; les types de VM autres que 1 sont refusés (`only 1 (CosmWasm) is reachable`). Sur le mainnet, `0x0901` et les appels cross-VM restent désactivés (disjoncteur) après la mise à niveau v3.2.7, jusqu'à une décision de gouvernance distincte.
* **Parties locales au nœud.** La signature textuelle et la requête du document de signature textuel, les requêtes APR de staking, la route SVM `cluster_info`, les corrections de la ligne de commande erc20 et les reçus lisibles des transactions EVM annulées sont dans le binaire v3.2.7 et n'ont pas d'interrupteur de protocole ; ils sont donc disponibles sur le mainnet depuis le 12 novembre 2026.
* **JSON-RPC.** `eth_getBlockByNumber`, `eth_getBlockReceipts` et `eth_feeHistory` sont plus fiables, y compris pour les blocs qui contiennent une transaction EVM en échec.
* **Aucun precompile en `0x08xx` n'était actif** sur l'un ou l'autre réseau à cette version ; la liste active du testnet était `0x0901`, `0x0A01`, `0x0A02` et `0x0C01`, celle du mainnet était vide.
* **Clients.** Ce manuel ne documente pas de constructeurs pour les nouveaux messages v3.2.7 (enregistrement de multisig, signature textuelle, clés de vérification) dans les clients SDK ou RDK publics ; ne les supposez pas.

---

<a id="testnet-v326"></a>

## v3.2.6 : routes de requête, limites de débit et transfert IBC, valeurs PRISM en direct (mainnet) {#v326}

**Axe de la version :** La version du mainnet du 4 au 12 novembre 2026 (la v3.2.7 l'a remplacée ; le testnet exécute [v3.2.8](#v328) depuis le 12 novembre 2026). La proposition de gouvernance 15 l'a appliquée sur le mainnet à la hauteur **4 020 000** le 4 novembre 2026 (vers 14:45 UTC) : les nœuds sont restés sur v3.2.5 jusqu'à ce bloc, s'y sont arrêtés et ont redémarré sur v3.2.6. Le testnet `qorechain-diana` l'a reçue en premier, par la proposition de gouvernance 28 du testnet à la hauteur 8 970 638 (27 octobre 2026, 16:58 UTC). À ce moment-là, le manifeste du mainnet fixait `version` et `minCompatible` à 3.2.6 avec `upgradeHeight` 4020000 : un nœud qui rejoignait alors le mainnet avait besoin de v3.2.6 (les nouveaux nœuds suivent désormais le manifeste v3.2.7). Le format de signature (sign-bytes v2), les adresses, les décimales, les mémos et les frais sont inchangés.

* **Nouvelles routes de lecture, désormais servies sur le mainnet.** Vérifié sur le mainnet le 4 novembre 2026 : `GET /qorechain/pqc/v1/params`, l'ensemble complet des requêtes PRISM (`x/rlconsensus`) sous `/qorechain/rlconsensus/v1/` (`agent`, `params`, `observation`, `reward`, `policy`, `applied_params`, `last_action`), les routes reputation sous `/qorechain/reputation/v1/` (`params`, `validators` et `validator/{address}`), et les routes client IBC v2 `/ibc/core/client/v2/config/{client_id}` et `/ibc/core/client/v2/counterparty_info/{client_id}`. Toutes ont répondu HTTP 200 sur `https://api.qore.host`, sauf `counterparty_info`, qui répond 404 pour un client sans contrepartie (le mainnet n'a pas encore de client IBC). Avant la v3.2.6, le mainnet répondait 501 sur ces routes. Les routes AMM sous `/qorechain/amm/v1/` répondent sur les deux réseaux. Voir la [référence REST / gRPC](/api-reference/rest-grpc-endpoints).
* **PRISM sur le mainnet reste en mode observation.** Les nouvelles routes exposent l'agent du mainnet tel qu'il était : mode conservative, aucun poids de politique chargé, aucun pas effectué (`current_epoch` et `total_steps` valaient `0` le 4 novembre 2026), et les quatre messages de contrôle de PRISM sont toujours désactivés par le disjoncteur. Sur le testnet, l'agent fonctionne en mode shadow (défini par la proposition de gouvernance 29 du testnet) : il observe tous les 10 blocs et enregistre une action proposée sans modifier aucune valeur. Voir [PRISM](/architecture/prism-consensus-engine).
* **Valeurs PRISM en direct dans l'EVM.** Le précompilé `rlConsensusParams` (adresse `0x0000000000000000000000000000000000000c01`) renvoie désormais les valeurs appliquées du module au lieu de nombres fixes. Aucun précompilé EVM n'est actif sur le mainnet (la liste des actifs est toujours vide) : cela n'y prend effet que lorsque la gouvernance l'active ; il est actif sur le testnet.
* **Retrait de délégation de stake verrouillé refusé plus tôt.** Un nœud refuse un retrait de délégation ou une redélégation de stake verrouillé par palier avant qu'il n'atteigne le mempool, il ne coûte donc aucuns frais ; une simulation de transaction refusée conserve le code d'erreur du module dans le corps de la réponse, et les métadonnées gRPC binaires ne sont plus envoyées comme trailers REST.
* **RDK.** Les requêtes de lots gagnent un champ `withdrawals_bound`.
* **Limite de débit IBC.** Un limiteur de débit par canal pour les transferts IBC : les quotas correspondent à un pourcentage entier de l'offre par fenêtre de quelques heures. **La gouvernance fixe les limites ; rien n'est automatique, et aucune limite n'est définie aujourd'hui** (un ensemble vide signifie illimité). Un paquet relayé est comptabilisé sur les deux canaux, et un remboursement restitue le quota. Le mainnet n'a pas encore de canal IBC.
* **Transfert de paquets IBC.** Un transfert IBC v1 entrant peut porter un mémo `forward` (destinataire, port, canal) qui l'envoie vers un autre canal, avec remboursement à l'expéditeur si un saut échoue. Il n'y a aucune nouvelle tentative et le délai d'expiration par défaut d'un saut est de 10 minutes ; un jeton qui se convertit en ERC-20 à l'arrivée ne peut pas être transféré.
* **Clients légers 08-wasm.** Les messages de client léger 08-wasm (enregistrer, migrer et supprimer un binaire de client) sont ajoutés, réservés à l'autorité. Les types de client autorisés ne contiennent toujours que le client standard (`07-tendermint` sur le mainnet) : aucun client léger wasm ne peut donc être créé tant que la gouvernance n'ajoute pas `08-wasm`.
* **Jetons de test Fest (testnet uniquement).** Trois contrats ERC-20 déployés pour le fest des builders ont été enregistrés par la gouvernance du testnet (proposition 26) comme dénominations bank : fUSD (6 décimales), fETH (18) et fBTC (8). Ce sont des jetons de test réservés au testnet, sans aucune valeur, et ils n'existent pas sur le mainnet. Voir [Faucet](/dashboard/faucet#fest-tokens).

---

## v3.2.5 : registre natif de clés, cross-VM et contrats sous gouvernance, contestations RDK ouvertes (mainnet) {#v325}

**Axe de la version :** La version du mainnet du 29 octobre au 4 novembre 2026 (v3.2.6 l'a remplacée). La proposition de gouvernance 14 l'a appliquée sur le mainnet à la hauteur **3 906 833** le 29 octobre 2026 (vers 16:04 UTC) : les nœuds sont restés sur v3.2.4 jusqu'à ce bloc, s'y sont arrêtés et ont redémarré sur v3.2.5, et la signature des transactions est inchangée. Le testnet `qorechain-diana` l'a reçue en premier, par la proposition de gouvernance 15 du testnet à la hauteur 8 890 800 (26 octobre 2026) ; le testnet est passé à v3.2.6 le 27 octobre. Tant que v3.2.5 était la version actuelle, le manifeste du mainnet fixait `minCompatible` à 3.2.5 ; il vaut désormais 3.2.6 (voir [v3.2.6](#v326)). La mise à niveau active ses fonctionnalités de protocole à la hauteur de mise à niveau (83 sont activées sur le mainnet, listées à `GET /qorechain/pqc/v1/protocol_features`). **Aucun précompilé EVM n'est activé par cette mise à niveau** : chacun nécessite son propre vote de gouvernance, et la liste des précompilés statiques actifs sur le mainnet est toujours vide.

* **Registre natif de clés ML-KEM.** Un compte peut enregistrer sur la chaîne une clé de chiffrement post-quantique (ML-KEM) afin que d'autres puissent la retrouver par adresse.
* **Comptes abstraits sous gouvernance.** La gouvernance contrôle la configuration des comptes abstraits, et les règles de dépense sont vérifiées plus strictement : une règle qui ne borne rien est refusée, et une entrée de limite vide ou entièrement à zéro ne supprime plus les vraies limites. Les comptes intelligents sont toujours désactivés sur le mainnet (`enabled` vaut `false`).
* **Appels cross-VM sous gouvernance.** La liste d'autorisation des contrats que le pont cross-VM peut appeler est gérée par la gouvernance et servie à `GET /qorechain/crossvm/v1/params` (avant la v3.2.5, le mainnet répondait 501). L'appel cross-VM a un format de réponse canonique (`abi.encode(bytes)`, avec `Error(string)` en cas de refus), s'exécute de façon atomique avec une exécution bornée, et les entrées terminées sont élaguées. La liste d'autorisation est vide, le précompilé cross-VM `0x...0901` n'est pas actif et `MsgCrossVMCall` est toujours désactivé par le disjoncteur : rien ne peut donc encore appeler d'une VM à l'autre sur le mainnet.
* **Déploiement CosmWasm sous gouvernance.** Le téléversement de contrats reste réservé à la gouvernance ; l'instanciation de code approuvé est la voie prévue. Sur le mainnet, l'instanciation est toujours désactivée par le disjoncteur et la permission d'instanciation par défaut reste `Nobody`.
* **Règlement RDK.** Les batches de rollup se règlent dans l'ordre, tout compte peut trancher une contestation (la chaîne vérifie elle-même la preuve de fraude), les retraits sont liés aux preuves de fraude, et les paramètres du RDK sont pilotés par la gouvernance et servis à `GET /qorechain/rdk/v1/params`. Voir [comportement de la chaîne v3.2.5 pour les rollups](/rollups/overview#v325). Aucun rollup n'a encore été créé sur le mainnet.
* **Les propositions accélérées conservent leurs votes.** Une proposition accélérée qui échoue à son décompte court et devient une proposition ordinaire conserve les votes déjà exprimés.
* **Règles des précompilés EVM.** Les appels de précompilés sont limités par la fenêtre d'autorisation EVM, et le disjoncteur s'y applique.
* **Vérification post-quantique facturée une fois par signataire**, et **gaz de simulation exact** : le gaz qu'une simulation de transaction rapporte correspond désormais à celui que la transaction utilise.
* **Prise en charge côté client.** Le SDK 0.12.0 (30 octobre 2026, les cinq langages) est la version cliente de cette version : gaz exact pour les transactions hybrides, constructeurs et lecture du registre de clés ML-KEM, lectures des comptes abstraits, et endpoints publics comme valeurs par défaut des presets. Voir [Ce qu'ajoute la 0.12.0](/sdk/install#whats-new-0120).
* **Durcissement** issu de deux audits de sécurité, couvrant la voie compatible Solana (SVM), le cross-VM, les rollups et la tarification des frais : les frais payés dans d'autres jetons sont tarifés à partir du bon type de pool, la combustion sur une transaction échouée utilise les frais convertis, et les déploiements, l'exécution et le calcul SVM sont bornés.

## v3.2.4 — Fenêtre d'enregistrement des light nodes et staking à verrouillage temporel facultatif

**Axe de la version :** La version du mainnet du 23 au 29 octobre 2026. Elle s'est exécutée d'abord sur le testnet `qorechain-diana` : la proposition de gouvernance 13 du testnet l'a appliquée à la hauteur **8 337 253** (19 octobre 2026). Sur le mainnet, la proposition de gouvernance 13 l'a appliquée à la hauteur **3 742 566** le 23 octobre 2026 : les nœuds sont restés sur v3.2.3 jusqu'à ce bloc, s'y sont arrêtés et ont redémarré sur v3.2.4, et la signature des transactions est inchangée. Chaque fonctionnalité ci-dessous est en production sur le mainnet et sur le testnet.

* **Fenêtre d'enregistrement des light nodes.** La borne de récompense d'un light node commence au plus tardif du règlement précédent et de l'enregistrement du nœud lui-même, de sorte qu'un nouvel enregistrement ne perçoit pas un montant accumulé avant son arrivée.
* **Staking à verrouillage temporel facultatif (`x/stakingtier`, un nouveau module).** Un délégateur peut verrouiller une partie d'une délégation pour 3, 6 ou 12 mois ; la partie verrouillée ne peut être ni retirée de la délégation ni redéléguée, et un déverrouillage anticipé est autorisé moyennant une pénalité qui est brûlée. Le verrouillage minimal est de 10 QOR. Voir [Staking et délégation](/user-guide/staking-and-delegation#time-locked-staking).
* **Nouveau mode d'émission.** `x/inflation` gagne un troisième mode d'émission, `target_apy`, avec un paramètre `target_apy_bps` (`0` sur les deux réseaux ; le mode en vigueur sur le mainnet est toujours `fixed`). Modifier le mode d'émission d'un réseau est une décision de gouvernance distincte ; le mode en vigueur est affiché à `/qorechain/inflation/v1/params`.
* **Indicateur `possession_proven`** sur les enregistrements de compte post-quantiques ; la preuve de possession des clés de compte reste facultative.
* **Preuve de possession des validateurs de pont.** L'enregistrement d'un validateur de pont exige une preuve de possession et une clé qu'aucun autre validateur de pont n'utilise.
* **Fenêtre de contestation RDK en temps de bloc.** La fenêtre de contestation optimiste est comptée en temps de bloc plutôt qu'en un nombre de blocs qui en est dérivé.
* **Durcissement local au nœud** (bornes des requêtes JSON-RPC, budget des chunks de state-sync, pré-vérifications d'enregistrement de clé) et nouvelles requêtes (`protocol_features`, `auth_nonce`, et les champs supplémentaires du pool de récompenses des light nodes tels que `monthly_cap_active`).

## v3.2.3 — Deuxième lot de sécurité d'octobre

**Axe de la version :** Le deuxième lot de durcissement d'octobre, appliqué sur le mainnet par la proposition de gouvernance 11 à la hauteur **3 662 051** (20 octobre 2026, 16:01 UTC) ; appliqué plus tôt sur le testnet à la hauteur 8 003 746 (15 octobre). La mise à niveau active 52 fonctionnalités de protocole à cette hauteur ; le format de signature, les adresses, les décimales, les mémos et les frais sont inchangés.

* **Intégrité des clés post-quantiques.** Les clés faibles, dégénérées et déjà utilisées sont refusées à l'enregistrement ; la maintenance des clés hybrides est renforcée ; les messages de gestion de clés post-quantiques ne peuvent plus passer par authz ; un compte ne peut pas retirer son dernier algorithme de signature. L'enregistrement (`MsgRegisterPQCKeyV2`, `tx pqc register-key-v2 ... --pqc-key <name>`) accepte une **preuve de possession facultative**, vérifiée lorsqu'elle est présente.
* **Fenêtres EVM à portée restreinte.** `MsgOpenEVMWindow` accepte les champs facultatifs `native_only` (transferts de QOR natif simples uniquement) et `allowed_targets` (jusqu'à 16 destinataires) qui restreignent une fenêtre. Voir [Fenêtre d'autorisation EVM](/getting-started/first-transaction#evm-window).
* **Registre d'escrow de rollup** pour le RDK, une **file d'attente cross-VM atomique** avec durcissement des precompiles, et **autorisation de stake canonique**.
* **Création de vesting limitée à soi-même.** La création d'un compte de vesting ne peut alimenter que le propre compte du créateur (les trois messages de vesting restent en outre désactivés sur le disjoncteur).
* **Correctifs d'économie.** L'année d'émission est dérivée de la durée d'époque ; le travail de fin de bloc de l'AMM est borné ; les enregistrements de combustion sont élagués ; la part des stakers bloquée enregistrée a été recalculée à la hauteur de la mise à niveau, de 0 à 3 807 496,79 QOR (voir [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Borne mensuelle des light nodes.** La borne de récompense par nœud est désormais exprimée par mois : 2 000 QOR par nœud par 30 jours, au prorata du temps de bloc et de la disponibilité.
* **Autorité de licence gouvernable.** Un nouveau `MsgUpdateAuthority` permet à la gouvernance de remplacer l'autorité qui accorde les licences.
* **Les builds publics refusent les réseaux publics.** Un binaire construit à partir de l'arborescence source publique s'arrête s'il est pointé vers un réseau en production.
* **Nouvelles routes de lecture.** Les paramètres et l'enregistrement d'époque de `x/inflation` sont servis via REST sur le mainnet (`/qorechain/inflation/v1/params`, `/epoch_info`).

## v3.2.2 — Mise à jour des dépendances et premier lot de sécurité d'octobre (mainnet)

**Axe de la version :** Une mise à niveau coordonnée appliquée sur le mainnet par la proposition de gouvernance 7 à la hauteur **3 556 788** (16 octobre 2026, 17:59 UTC) ; appliquée sur le testnet à la hauteur 6 905 034 (2 octobre). Le format de signature est inchangé.

* **Dépendances.** Cosmos SDK v0.53.8, moteur de consensus v0.38.26 et ibc-go v10.7.
* **26 fonctionnalités de protocole** s'activent à la hauteur de mise à niveau, notamment : la délégation EIP-7702 exige un consentement post-quantique (`MsgAuthorizeEVMDelegation`, annulé par `MsgClearEVMDelegation` ou `MsgCloseEVMWindow`) ; les bornes multisig sont appliquées pendant l'exécution des blocs ; l'admission des validateurs est vérifiée sur chaque chemin ; contrôles d'intégrité de l'AMM ; les comptes de module ne peuvent pas être réclamés via l'EVM ; les transactions pré-EIP-155 sont refusées ; l'enregistrement de clé post-quantique valide la clé classique ; le message d'ancrage RDK et multilayer passe à une seconde forme (v2) ; et le canal de combustion des transactions échouées est appliqué.

## v3.2.1 — Durcissement des nœuds

**Axe de la version :** Une version de sécurité locale au nœud pour le mainnet (14 octobre 2026) : **aucune hauteur de mise à niveau, aucun changement de consensus et aucun vote de gouvernance**. Les nœuds sous v3.2.0 continuent de suivre la chaîne.

* Renforce les limites de ressources de l'API publique, borne le JSON-RPC EVM et le mempool, et propage par gossip les transactions EVM promues.
* Fixe le chain ID EVM dans la configuration du nœud et le recoupe avec le chain ID Cosmos ; les opérateurs doivent définir `evm-chain-id = 9801` dans `app.toml` (une valeur différente est journalisée comme une erreur).
* Met à jour la dépendance du moteur de consensus ; maintenez l'horloge système synchronisée par NTP (un décalage de plus de 60 secondes arrête le nœud).
* Recommandée pour tous les opérateurs ; `minCompatible` dans le manifeste mainnet valait alors 3.2.0.

v3.2.1 a été appliquée nœud par nœud et n'a pas de hauteur de mise à niveau ; elle a été remplacée sur le mainnet par v3.2.2 (16 octobre), v3.2.3 (20 octobre), v3.2.4 (23 octobre), v3.2.5 (29 octobre), v3.2.6 (4 novembre) et v3.2.7 (12 novembre).

## v3.2.0 — Fenêtre d'autorisation EVM et correctifs de comptabilité

**Axe de la version :** Rendre l'exigence post-quantique effective sur toutes les voies, et combler deux lacunes de comptabilité. Appliquée sur le mainnet par la proposition de gouvernance n° 6 à la hauteur **2 981 742** (25 septembre 2026, 12:07 UTC) ; appliquée sur le testnet à la hauteur 5 920 000.

* **Fenêtre d'autorisation EVM (rupture pour les portefeuilles EVM).** Une transaction EVM n'est désormais admise que depuis un compte disposant d'une clé ML-DSA-87 enregistrée **et** d'une fenêtre ouverte. La fenêtre est ouverte par un message de la voie Cosmos (`MsgOpenEVMWindow`, avec une signature hybride ML-DSA-87 (FIPS 204)) et bornée en blocs (≤ 17 280), en transactions (≤ 1 000) et en valeur totale (valeur transférée plus les frais maximaux de chaque transaction) ; `MsgCloseEVMWindow` la révoque. La signature Ethereum standard reste inchangée à l'intérieur d'une fenêtre. La voie EVM, qui avait été coupée sur le mainnet via le disjoncteur depuis le 16 septembre, a été rouverte dans le même bloc que celui où la règle est entrée en vigueur. Voir [Fenêtre d'autorisation EVM](/getting-started/first-transaction#evm-window).
* **Signature hybride v2.** Les signatures post-quantiques portent désormais sur des octets à signer étiquetés par domaine et liés à la chaîne ; la première forme est refusée à partir de la hauteur de mise à niveau. Les clients consultent les plans de mise à niveau appliqués du nœud pour choisir la forme ; la CLI (`--sign-bytes auto`), le SDK 0.8.x et wallet-adapter 0.2.x le font. Les charges utiles de migration de clé et d'attestation de pont sont passées au même schéma. Voir [Sécurité post-quantique](/architecture/post-quantum-security#sign-bytes-v2).
* **Part des stakers versée.** La part de 10 % des stakers dans la répartition des frais était déposée à un endroit où elle ne correspondait à aucune créance ; à partir de cette mise à niveau, elle est versée comme une récompense de staking normale. Le montant déjà accumulé (6 693 045,92 QOR sur le mainnet) est enregistré on-chain (`GET /qorechain/burn/v1/stranded_rewards`) et ne pouvait être déplacé que par un vote de gouvernance (`MsgReleaseStrandedRewards`) ; la gouvernance l'a libéré en octobre 2026 (voir la [chronologie de gouvernance](#governance-timeline) et [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Réserve de récompenses des light nodes.** La part de 3 % des light nodes accumulée pendant qu'aucun nœud n'était éligible (3 156 009,33 QOR sur le mainnet) est enregistrée comme réserve (`GET /qorechain/lightnode/v1/reward_pool`), exclue de la distribution et déplaçable uniquement par la gouvernance (libérée en octobre 2026) ; la distribution ne verse ensuite que ce qui s'est accumulé depuis l'exécution précédente, borné par nœud. L'enregistrement des light nodes était encore fermé à cette version et s'est depuis ouvert (voir [Nœud léger](/light-node/overview#reward-program-status)).
* **La limite de transactions par expéditeur** est désormais appliquée (600 transactions par 30 blocs et par expéditeur, afin que les relayers puissent fonctionner).
* **La table des versions de modules de l'upgrade** liste désormais tous les modules (48), corrigeant une lacune qui aurait affecté les migrations ultérieures.
* Également : module de compte du pont et charges utiles d'attestation durcis, blocs proposés validés, règlement des rollups restreint au séquenceur du rollup avec escrow par rollup et une combustion de création effective, stake du créateur multilayer verrouillé à l'enregistrement et restitué au démantèlement, indicateur `enabled` du compte intelligent appliqué sur tous les chemins, et chemins d'admission de validateurs et de création de vesting fermés à l'imbrication authz.

## v3.1.96 + v3.1.97 — Verrouillage de l'accès QoreChain Native

**Axe de la version :** Fermer le téléversement et l'instanciation permissionless de code de contrat, suite à un avis de sécurité de l'industrie portant sur CosmWasm, le runtime sur lequel QoreChain Native est construit.

* **Le téléversement et l'instanciation de contrats nécessitent désormais une permission explicite.** `code_upload_access` et `instantiate_default_permission` sont réglés sur `Nobody` sur le mainnet comme sur le testnet — vérifié en production, indépendamment de celui de ces deux tags qu'exécute un nœud donné, puisqu'il s'agit d'un paramètre on-chain plutôt que d'une règle appliquée seulement par les binaires les plus récents. Voir [Développement QoreChain Native](/developer-guide/cosmwasm-development) pour ce que cela signifie si vous développez un contrat. Les contrats déjà instanciés ne sont pas affectés — `execute` et `query` fonctionnent comme avant. Les deux réseaux ont également les trois messages QoreChain Native de téléversement et d'instanciation désactivés sur le disjoncteur.
* **Builds de version à adresse indépendante de la position (PIE)**, conformément aux recommandations de durcissement du même avis, de sorte que l'adresse mémoire qu'un exploit devrait deviner est randomisée par processus. Les binaires à liaison dynamique n'ont nécessité qu'un seul indicateur de build ; vérifié comme n'affectant pas l'état.

## v3.1.95 — Durcissement de l'EVM Cosmos

**Axe de la version :** Mise à jour de sécurité progressive de la bibliothèque de comptabilité des soldes EVM.

* **Durcissement contre les dépassements** — Un chemin de mise à jour de solde EVM échoue désormais de manière sûre au lieu de boucler silencieusement (wrap) en cas de condition de dépassement extrême. Livré sous forme de mise à jour progressive, sans rupture de consensus — aucun vote de gouvernance ni hauteur d'arrêt coordonné n'a été nécessaire.

## v3.1.94 — Plafonnement de l'émission et durcissement des messages administratifs

**Axe de la version :** Aligner l'émission des récompenses de staking sur les conditions réelles du réseau, et renforcer les contrôles d'autorisation sur les messages administratifs privilégiés.

* **Plafonnement de l'émission** — Une proposition de gouvernance, adoptée avec le plein soutien du stake bonded et appliquée à la hauteur 2 122 074 (26 août 2026), a remplacé le calendrier d'émission décroissant d'origine par un montant fixe par époque sous un plafond cumulatif strict. Le calendrier d'origine avait été calibré pour un réseau bien plus mature et entièrement bonded ; rapporté au stake bonded réel, il versait des récompenses bien plus vite que prévu. Le montant par époque et le plafond ont été relevés par la proposition de gouvernance 10 le 19 octobre 2026. Voir [Tokenomics](/architecture/tokenomics#staking-reward-schedule) pour les chiffres actuels.
* **Durcissement des messages administratifs** — Un ensemble de messages administratifs privilégiés, protégés par autorité, font désormais vérifier leur signataire par rapport à l'adresse propre du module de gouvernance plutôt que de faire confiance à une valeur portée par le message lui-même.
* Intègre également la correction de fiabilité de l'intégration des nœuds de la v3.1.92, pour tout nœud passant directement à cette version.

## v3.1.92 — Fiabilité de la synchronisation des nœuds

**Axe de la version :** Intégration plus fiable des nœuds à partir des snapshots et de l'archive de chaîne publiée.

* **Correction de la synchronisation par snapshot et archive** — Résolution d'un problème où un nœud se restaurant à partir d'un snapshot state-sync ou de l'archive de chaîne publiée pouvait échouer à terminer la synchronisation au-delà de certains blocs historiques. L'intégration via l'une ou l'autre méthode se termine désormais de manière fiable.

## v3.1.90 — Comptabilisation de la disponibilité des light nodes

**Axe de la version :** La disponibilité mesurée pour l'éligibilité aux récompenses des light nodes s'accumule désormais de manière cohérente dans le temps.

* **Accumulation prospective de la disponibilité** — La disponibilité d'un light node déterminant son éligibilité aux récompenses est désormais calculée en accumulant son nombre de heartbeats attendu de manière prospective depuis son propre enregistrement, à l'intervalle de heartbeat en vigueur à chaque instant, plutôt qu'en recalculant tout son historique sous l'intervalle actuellement en vigueur. Un changement de gouvernance sur l'intervalle de heartbeat n'affecte donc que l'avenir et ne réévalue jamais rétroactivement les performances passées d'un nœud.

## v3.1.86 — Sauvegarde de récupération pour les validateurs

**Axe de la version :** Un validateur ne peut plus être définitivement bloqué dans sa récupération après une mise en prison pour indisponibilité.

* **Correction du blocage de mise en prison** — Un compte opérateur de validateur sans clé post-quantique enregistrée peut désormais toujours soumettre `MsgUnjail` pour se remettre d'une mise en prison pour indisponibilité, même lorsque l'application des signatures hybrides est réglée sur obligatoire avec le repli classique désactivé. Auparavant, un tel compte n'avait aucun moyen de récupération, puisque la sortie de prison nécessitait d'envoyer une transaction qu'il lui était justement interdit d'envoyer.
* **Snapshots state-sync** — La génération de snapshots est activée sur l'ensemble du réseau, permettant aux nouveaux validateurs et full nodes de rejoindre rapidement via state sync plutôt que par une relecture historique complète.

## v3.1.85 — Dépenses déléguées via des portefeuilles liés

**Axe de la version :** Une clé de portefeuille externe liée (Phantom, MetaMask) peut désormais **dépenser** depuis l'unique compte post-quantique canonique — sous permissions à moindre privilège, limites de dépense et révocation instantanée.

* **Voies d'exécution par authenticator** — Deux nouveaux messages permettent à un authenticator enregistré d'autoriser des transferts depuis le compte canonique sans que le propriétaire du compte soit présent : **`MsgExecuteEVM`** (un appel/transfert EVM depuis l'adresse `0x…` du compte) et **`MsgExecuteCosmos`** (un envoi bancaire sur la voie native). Un **relayer** soumet l'enveloppe et en paie les frais — sa propre signature PQC hybride satisfait les exigences de la transaction — tandis que la signature de l'authenticator sur des sign bytes séparés par domaine et liés anti-rejeu constitue l'autorisation. La clé externe n'a jamais besoin d'une co-signature ML-DSA.
* **MetaMask comme authenticator** — Les authenticators secp256k1 peuvent désormais être enregistrés par leur **adresse Ethereum de 20 octets** et vérifiés via **EIP-191 `personal_sign`** (en plus de la forme à clé compressée de 33 octets), de sorte qu'un compte MetaMask standard peut être lié et dépenser sous limites.
* **Application sur les trois voies** — Les portées de permission et les limites de valeur **SpendingRule** (plafonds par transaction et quotidiens) sont appliquées sur les voies Native, EVM et SVM ; les messages de gestion de clés ne sont jamais délégables. Des codes d'erreur distincts permettent aux portefeuilles d'afficher le bon message : `5` limite de dépense dépassée, `6` authenticator expiré, `10` permission refusée, `11` rejeu rejeté.
* **Requête du schéma de permissions** — `GET /qorechain/abstractaccount/v1/permission_schema` (également disponible en gRPC/CLI) renvoie la taxonomie canonique des permissions (11 permissions), la correspondance message→permission, et la liste des messages non délégables, afin que les portefeuilles valident les portées sans les coder en dur.
* **Rotation de clé PQC de même algorithme** — La nouvelle commande **`MsgRotatePQCKey`** fait tourner la clé ML-DSA-87 d'un compte au sein du même algorithme (double signature par l'ancienne et la nouvelle clé), permettant la migration de clés dérivées de manière historique vers la dérivation canonique liée à l'adresse, ainsi que le retrait d'une clé compromise. Nouvelles commandes CLI : `tx pqc rotate-key` et `tx pqc recover-key` (récupération déterministe de clé à partir d'un mnémonique).
* **Transactions par clé racine inchangées** — Ces changements sont additifs ; les flux normaux de portefeuille et d'échange restent inchangés. Les opérateurs de nœuds doivent être sur **v3.1.85** à la hauteur de bloc de mise à niveau du réseau.
* **État actuel** — Les fonctionnalités de compte intelligent et de portefeuille lié sont implémentées mais **désactivées sur le mainnet** (`abstractaccount.enabled = false`) et activées sur le testnet (vérifié le 27 octobre 2026) ; sur le mainnet, à partir de v3.2.0, tout chemin d'authenticator est refusé tant que l'indicateur est désactivé. Vérifiez `GET /qorechain/abstractaccount/v1/config` avant de proposer un parcours de liaison.

## v3.1.84 — Permissions des authenticators et limites de dépense

**Axe de la version :** Le modèle de permissions derrière les dépenses déléguées.

* **Taxonomie canonique des permissions** — Onze permissions (`all`, `send`, `delegate`, `withdraw`, `vote`, `evm`, `wasm`, `svm`, `amm`, `ibc`, `deploy`) avec une correspondance message→permission fermée par défaut : un type de message non mappé est refusé, et les messages de gestion de clés ne peuvent jamais être délégués.
* **Application de SpendingRule** — Les plafonds de dépense par transaction et par jour (UTC), avec listes de dénominations autorisées, sont appliqués et enregistrés par paire (compte, authenticator).
* **Autorisation sur la voie SVM** — Les actions autorisées par une clé de schéma étranger (par exemple Phantom ed25519) sur la voie SVM passent par la même porte d'autorisation centrale.

## v3.1.83 — Signature de compte unifiée sur les trois interfaces

**Axe de la version :** Une seule clé, un seul compte — une identité unifiée unique qui peut désormais **signer**, et pas seulement détenir un solde, sur les interfaces Cosmos, EVM et SVM.

* **Une seule clé signe sur chaque voie** — Un compte créé nativement en format eth (adresse = keccak de sa clé publique secp256k1) signe désormais les transactions sur la voie Cosmos avec le schéma `eth_secp256k1`, en plus des transactions EVM. Ses formes `qor1…` (Cosmos), `0x…` (EVM) et Solana-VM (base58) sont une seule identité de 20 octets qui **détient un seul solde** et **dépense sur les trois voies** — y compris les transactions Cosmos hybrides post-quantiques (ML-DSA-87).
* **Signature post-quantique inchangée** — Le compte unifié enregistre toujours sa clé ML-DSA-87 et porte la signature hybride FIPS-204 exigée par la chaîne ; la partie classique est `eth_secp256k1` (keccak) au lieu du schéma coinType-118. Les comptes coinType-118 existants ne sont pas affectés.
* **Mise à niveau progressive neutre pour le consensus** — Livrée sous forme de mise à niveau binaire progressive sur les deux réseaux, **sans nouvelle genèse ni arrêt de chaîne**. Les soldes de comptes, l'historique et la genèse restent inchangés.
* **Outillage client** — `@qorechain/wallet-adapter` 0.1.5 ajoute la signature Cosmos native eth (`signClassicalEth` / `signHybridEth`), la génération unifiée à 3 adresses, et `walletFromSeed` (dérive le compte canonique à partir de n'importe quelle seed de 32 octets — par exemple une signature Phantom) ; `@qorechain/chain-bridge` gagne un chemin de signature `eth_secp256k1`.

:::caution Opérateurs de nœuds — mise à niveau requise
Les full nodes doivent exécuter **v3.1.83+**. Un nœud antérieur à 3.1.83 ne peut pas décoder une transaction native eth (`eth_secp256k1`) et cessera de se synchroniser dès qu'une telle transaction apparaîtra dans un bloc. Téléchargez le pack actuel sur [download.qore.host](https://download.qore.host).
:::

## v3.1.82 — QOR natif sur SVM en production + activation pour les intégrateurs

**Axe de la version :** L'unification du QOR natif sur SVM en fonctionnement sur les deux réseaux, ainsi que tout ce dont un échange ou un intégrateur a besoin pour se connecter.

* **Solde QOR natif unifié en production sur les trois interfaces** — L'unification SVM (v3.1.81) est confirmée en production sur le mainnet et le testnet : le même compte détient un seul solde visible sous forme d'`uqor` (6 décimales) sur Cosmos, en 18 décimales de style wei sur l'EVM, et en lamports (9 décimales ; 1 uqor = 1 000 lamports) sur l'interface compatible Solana.
* **Points de terminaison publics vérifiés** — Points de terminaison HTTPS publics pour le RPC de consensus, REST, EVM JSON-RPC et SVM JSON-RPC sur les deux réseaux, ainsi que l'[explorateur de blocs](https://explore.qore.network) public. Voir [Réseaux](/appendix/networks).
* **Téléchargements** — Packs binaires de nœuds versionnés, la genèse mainnet, et des snapshots de données de chaîne récents (avec sommes de contrôle SHA-256) publiés sur [download.qore.host](https://download.qore.host).
* **Signature post-quantique déterministe sur toute la pile client** — `@qorechain/pqc` 0.1.1 signe en ML-DSA-87 de manière déterministe (FIPS-204 §3.4) dans les six liaisons de langage, correspondant exactement à ce que la chaîne accepte ; `@qorechain/wallet-adapter` 0.1.2 s'appuie dessus pour la signature de transactions hybrides.
* **Guide de l'intégrateur** — Nouveau [Guide Échange et intégrateur](/developer-guide/exchange-integration) couvrant les dépôts, les retraits et les opérations de nœuds sur les trois interfaces.

## v3.1.81 — Unification du QOR natif sur SVM

**Axe de la version :** Le QOR natif comme actif de premier ordre sur l'interface compatible Solana.

* **QOR natif sur SVM** — Le runtime SVM expose désormais directement le solde QOR natif du compte (en lamports), plutôt que de suivre un solde séparé propre à SVM. `getBalance` et `getSignaturesForAddress` fonctionnent avec les fonds natifs, et les transferts du System Program déplacent du QOR natif.
* **Correspondance d'adresse SVM** — L'adresse SVM d'un compte est dérivée de ses 20 octets de compte (complétés à droite jusqu'à 32 octets, encodés en base58), de sorte que les adresses Cosmos, EVM et SVM d'une même clé renvoient aux mêmes fonds.

## v3.1.80 — Requêtes d'ancrage d'état multicouche

**Axe de la version :** Ancres de règlement lisibles et vérifiables hors ligne pour les rollups.

* **Requêtes de lecture d'ancrage** — Le service de requête `x/multilayer` expose désormais `Anchor` (la dernière ancre d'état d'une couche) et `Anchors` (l'historique des ancres d'une couche), afin que les clients puissent récupérer l'ancre de règlement d'une couche et la vérifier de manière indépendante.
* **Passerelle REST pour multilayer** — Chaque requête multilayer (`params`, `layers`, `layers/{layer_id}`, `anchor/{layer_id}`, `anchors/{layer_id}`, `routing-stats`) est désormais disponible via REST en plus de gRPC.
* **Reçus de règlement ML-DSA-87 débloqués** — Chaque ancre porte une signature **ML-DSA-87 (Dilithium-5)** sur ses champs canoniques, fournissant la base on-chain pour la vérification hors ligne des reçus de règlement du Rollup Development Kit.

## v3.1.79 — Approvisionnement automatique des validateurs pour les réseaux du pont

**Axe de la version :** Participation clé en main sur les réseaux connectés pour les validateurs sous licence.

* **Framework de pilotes réseau** — Un framework de pilotes déclaratif permet à un validateur QoreChain détenant la licence `validator_<chain>` (ou `qcb_bridge`) pertinente de faire provisionner, configurer et exécuter le client réseau externe correspondant sur le même nœud sous l'orchestration de QoreChain — uniquement une fois la licence activée.
* **Pilotes pour les 37 réseaux du pont** — La couverture s'étend à chaque réseau connecté, classé selon son modèle de participation (validateur sans permission, plafonné/élu/sur admission, full node L2, et rôles sans staking/liste de confiance). Les clés de staking et de signature du réseau externe restent fournies par l'opérateur pour chaque réseau ; QoreChain fournit le framework et la porte de licence appliquée.

## v3.1.78 — Préparation avant déploiement

**Axe de la version :** Portefeuilles, ponts, IBC et licences fonctionnent tous dès le lancement — sans gouvernance post-déploiement.

* **Activation de pont post-déploiement sans confiance requise** — Une clé `bridge_admin` (ou un détenteur de licence `qcb_bridge`) peut activer le pont de n'importe quelle chaîne connectée avec une seule transaction signée (`tx bridge update-chain-config` / `set-verifier-bootstrap`) — définissant l'adresse du contrat, les confirmations, l'architecture, le statut, le vérificateur actif et la racine de confiance du vérificateur — sans proposition de gouvernance ni mise à niveau de chaîne.
* **Porte de licence réseau-validateur** — L'orchestrateur applique désormais la licence `validator_<chain>` / `qcb_bridge` (fermée par défaut) avant de démarrer tout client réseau externe.
* **Paquets d'intégration de portefeuille** — `@qorechain/wallet-adapter` et `@qorechain/connect` publiés sur npm (v0.1.0), ajoutant l'enregistrement réseau MetaMask en un appel (EIP-3085, QOR natif en **18 décimales** sur le rail EVM) et la configuration du prix du gaz Keplr.
* **Relayer IBC clé en main** — Configuration de relayer prête à l'emploi et outillage de bootstrap de canaux pour les huit contreparties IBC, afin que les canaux se lèvent après le déploiement sans configuration sur mesure.

## v3.1.77 — Points de terminaison REST pour le pont et la combustion

**Axe de la version :** Accès REST en lecture seule pour les modules cross-chain et d'offre.

* **Points de terminaison REST du pont** — Points de terminaison de requête HTTP en lecture seule pour le module de pont, exposant l'état du pont via REST standard en plus de gRPC.
* **Points de terminaison REST de combustion** — Points de terminaison de requête HTTP en lecture seule pour le module de combustion, rendant les données de distribution des frais et d'offre interrogeables via REST standard.

## v3.1.76 — Modernisation de la chaîne d'outils SVM

**Axe de la version :** Actualisation de la compatibilité avec la Solana Virtual Machine.

* **Prise en charge des programmes de la chaîne d'outils actuelle** — L'exécution SVM a été modernisée afin que les programmes construits avec la chaîne d'outils Solana actuelle s'exécutent sur le runtime SVM de QoreChain.

## v3.1.75 — SVM JSON-RPC activé par défaut

**Axe de la version :** RPC compatible Solana prêt à l'emploi.

* **JSON-RPC compatible Solana** — Le serveur SVM JSON-RPC est désormais activé par défaut (port **8899**) et démarré automatiquement avec le nœud, fournissant une interface RPC compatible Solana pour l'outillage SVM.

## v3.1.74 — Préréglages de profils de rollup

**Axe de la version :** Ergonomie du Rollup Development Kit et règlement.

* **Application des préréglages de profil** — La création de rollup applique désormais le préréglage du profil sélectionné (DeFi, gaming, NFT, entreprise, ou entièrement personnalisé), afin que les nouveaux rollups héritent de valeurs par défaut adaptées à leur cas d'usage.
* **Règlement optimiste** — Le chemin de règlement optimiste (soumission par lot et contestation) est opérationnel de bout en bout.

## v3.1.73 — Référence de hachage post-quantique

**Axe de la version :** Achèvement de la référence cryptographique post-quantique par défaut.

* **Hachage par défaut SHAKE-256** — SHAKE-256 (famille SHA-3) est adopté comme hachage d'application par défaut, complétant la référence post-quantique par défaut composée des signatures **ML-DSA-87 (Dilithium-5)**, de l'encapsulation de clé **ML-KEM-1024**, et du hachage **SHAKE-256**.

## v3.1.72 — Stabilité et maintenance

**Axe de la version :** Maintenance courante de stabilité et du pipeline de build.

* **Améliorations de stabilité** — Maintenance interne de stabilité, des dépendances et du pipeline de build, sans changement de comportement visible de l'extérieur.

## v3.1.71 — Signatures hybrides PQC appliquées par défaut

**Axe de la version :** Sécurité post-quantique activée par défaut sur le chemin de transaction Cosmos.

* **Signatures hybrides requises par défaut** — Les signatures hybrides post-quantiques sont désormais appliquées par défaut sur le chemin de transaction Cosmos : chaque transaction porte une signature post-quantique **ML-DSA-87 (Dilithium-5)** en plus de la signature classique **secp256k1**.
* **Application contrôlée par gouvernance** — Le mode d'application reste contrôlé par la gouvernance, avec la valeur par défaut réglée sur **obligatoire**.

## v3.1.70 — Durcissement pour la production

**Axe de la version :** Durcissement pour la production et optimisation du consensus pour le mainnet en production.

* **Optimisation du consensus PRISM** — Améliorations continues de la couche d'optimisation par apprentissage par renforcement PRISM pour l'ajustement adaptatif des paramètres dans des conditions réseau réelles, avec des contrôles de sécurité de type disjoncteur.
* **Performance et stabilité** — Améliorations du débit, de la latence et de l'utilisation des ressources sur les validateurs et les full nodes.
* **Outillage opérationnel** — Amélioration de la supervision, des requêtes et de l'ergonomie d'exploitation des nœuds pour les opérateurs mainnet.
* **Alignement Tokenomics v2.1** — Distribution des frais et mécanique d'émission alignées sur le modèle économique à offre fixe et émission finie (affiné ultérieurement par le plafonnement de l'émission de la v3.1.94).

## v3.0.0 — Genèse du mainnet

**Axe de la version :** Lancement du mainnet et événement de génération de token.

* **Lancement du mainnet.** Le mainnet QoreChain (`qorechain-vladi`, EVM chain ID 9801) a été lancé publiquement pour la première fois le **7 juin 2026**, avec l'événement de génération de token (TGE) à la genèse. La chaîne a ensuite été redémarrée : le premier bloc de la chaîne `qorechain-vladi` actuelle date du **29 juin 2026** (17:03 UTC).
* **Répartition des frais en cinq voies** — Distribution des frais de protocole entre validateurs, combustion, trésorerie, stakers et light nodes (**37 / 30 / 20 / 10 / 3**), ajoutant une part dédiée aux light nodes.
* **AMM on-chain** — Module natif de teneur de marché automatisé (`x/amm`) pour les pools de liquidité et les échanges on-chain.
* **Licences de chaîne** — Module de licence on-chain (`x/license`) pour enregistrer et gérer les droits de protocole.
* **Paradigmes de règlement durcis** — Modes de règlement RDK finalisés en optimiste, zk, based et sovereign.

## v1.4.0 — Expansion pré-mainnet

**Axe de la version :** Couverture cross-chain et stabilisation des versions candidates avant le mainnet.

* **Couverture cross-chain élargie** — Connectivité IBC et pont supplémentaire vers un ensemble plus large de réseaux externes.
* **Participation des light nodes** — Introduction des light nodes et des bases de leurs récompenses de part de frais.
* **Durcissement des versions candidates** — Tests, audits et stabilisation étendus sur tous les modules du cœur en préparation de la genèse du mainnet.

## v1.3.0 — Rollup Development Kit

**Axe de la version :** Infrastructure de rollup native pour les déploiements de rollups sovereign et à sécurité partagée.

* **Module x/rdk** — Rollup Development Kit complet avec quatre paradigmes de règlement : optimiste, zk, based et sovereign
* **5 profils préréglés** — Modèles de rollup préconfigurés pour les cas d'usage DeFi, gaming, NFT, entreprise et entièrement personnalisé
* **Disponibilité des données native** — Couche DA on-chain avec stockage de blobs, gestion de la rétention et cycle de purge
* **Finalisation automatique par EndBlocker** — Finalisation automatique des lots lorsque la fenêtre de contestation expire, sans intervention de l'opérateur
* **Sélection de profil assistée par IA** — Requête `suggest-profile` qui recommande une configuration de rollup optimale selon le cas d'usage visé
* **Intégration multilayer** — Les rollups s'enregistrent comme couches dans l'architecture multilayer, héritant du routage, de l'ancrage et des mécanismes de contestation
* **Cycle de vie de l'escrow bancaire** — Le stake de l'opérateur est détenu en escrow pendant le fonctionnement du rollup et libéré à l'arrêt propre, ou confisqué en cas de slashing

## v1.2.0 — IBC et ponts

**Axe de la version :** Connectivité cross-chain et abstractions de compte avancées.

* *(Conçu ; la couche cross-chain est encore en attente — voir [Architecture du pont](/architecture/bridge-architecture).)* **25 connexions cross-chain** — 8 canaux IBC et 17 connexions QoreChain Bridge (QCB) vers des réseaux externes
* **Module x/babylon** — Intégration de restaking BTC permettant aux détenteurs de Bitcoin de participer à la sécurité de staking de QoreChain
* **Module x/abstractaccount** — Framework de compte intelligent avec règles de dépense programmables, clés de session et logique d'authentification personnalisée
* **Module x/fairblock** — Chiffrement à seuil basé sur l'identité (tIBE) pour un chiffrement de transaction résistant au MEV
* **Module x/gasabstraction** — Conception du paiement de gaz multi-token prenant en charge le QOR natif, l'USDC pontée par IBC et l'ATOM ponté par IBC (aucun canal IBC n'est encore ouvert)
* **Priorisation des transactions à 5 voies** — Définitions de voies pour la priorisation de l'espace de bloc (configuration uniquement ; non appliquée par le mempool en production)
* **Configurations de relayer IBC** — Configurations de relayer préconfigurées pour tous les canaux IBC pris en charge
* **Intégration pont-combustion** — Les frais de pont sont acheminés à travers la distribution des frais du module de combustion

## v1.1.0 — Signatures hybrides PQC

**Axe de la version :** Sécurité cryptographique post-quantique et agilité algorithmique.

* **Double signature secp256k1 (ECDSA) + ML-DSA-87** — Chaque transaction porte à la fois une signature classique et une signature post-quantique, vérifiées dans la chaîne AnteHandler
* **3 modes d'application** — Application configurable des signatures hybrides : désactivée (mode 0), permissive (mode 1, PQC facultative), obligatoire (mode 2, PQC requise)
* **Enregistrement de clé** — Les premières versions enregistraient automatiquement une clé publique PQC lors de la première transaction hybride ; ce comportement a été supprimé, et une clé est désormais enregistrée explicitement avec `MsgRegisterPQCKeyV2` (voir [Première transaction](/getting-started/first-transaction#register-pqc-key))
* **Fondation de hachage SHAKE-256** — Toutes les opérations de hachage liées à la PQC utilisent SHAKE-256 (famille SHA-3) pour la dérivation d'adresse
* **Interfaces d'attestation TEE** — Prise en charge de l'attestation par environnement d'exécution de confiance (Trusted Execution Environment) pour prouver l'intégrité de la génération de clé PQC
* **Framework d'agilité algorithmique** — Registre d'algorithmes enfichables permettant d'ajouter de futurs algorithmes PQC via la gouvernance sans mise à niveau de chaîne

## v1.0.0 — Genèse (moteur de tokenomics)

**Axe de la version :** Lancement initial du protocole avec tokenomics complète, exécution multi-VM et opérations assistées par IA.

* **Module x/burn** — Mécanisme de combustion des frais multicanal avec une répartition à quatre voies entre validateurs, combustion, trésorerie et stakers
* **Module x/xqore** — Dérivé de staking de gouvernance avec pénalités de déverrouillage anticipé par palier et redistribution rebase PvP
* **Module x/inflation** — Émission basée sur des époques avec décroissance annuelle (remplacée dans la v3.1.94 par un montant fixe par époque sous un plafond cumulatif strict)
* **Couche de consensus PRISM** — Optimisation par apprentissage par renforcement (PPO) pour l'ajustement dynamique des paramètres de chaîne avec des contrôles de sécurité de type disjoncteur
* **CPoS à triple pool** — Composite Proof-of-Stake avec des pools de validateurs RPoS, DPoS et PoS pondérés par des scores de réputation (implémenté dans `x/qca` ; pas encore branché à la production de blocs)
* **Gouvernance QDRW** — Formule de pouvoir de vote Quadratic Delegation with Reputation Weighting (implémentée ; désactivée sur les réseaux en production)
* **Runtimes EVM + QoreChain Native + SVM** — Trois environnements d'exécution concurrents : le moteur EVM de QoreChain, les contrats intelligents QoreChain Native, et la Solana Virtual Machine
* **Pont cross-VM** — Passage de messages et transferts d'actifs entre les runtimes EVM, QoreChain Native et SVM au sein d'un même bloc
* **Cryptographie post-quantique** — Signature ML-DSA-87 soutenue par une bibliothèque PQC haute performance
* **QCAI** — Analyse heuristique on-chain avec un sidecar hors chaîne facultatif pour la détection de fraude, l'estimation des frais et l'optimisation du réseau
* **Déploiement conteneurisé** — Déploiement complet de testnet multi-validateur avec service sidecar et indexeur de blocs
* **Indexeur de blocs** — Écouteur de blocs avec stockage persistant pour les requêtes historiques et l'analytique
