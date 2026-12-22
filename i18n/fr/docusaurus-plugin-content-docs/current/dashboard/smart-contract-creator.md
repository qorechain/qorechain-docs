---
slug: /dashboard/smart-contract-creator
title: Contract Studio
sidebar_label: Contract Studio
sidebar_position: 6
---

# Contract Studio

**Contract Studio** (barre latérale **Build**) est un flux unique en trois étapes : **Describe**, **Audit** et **Deploy**. Vous décrivez ce que vous voulez en langage courant, **QCAIA**, l'assistant IA de QoreChain, écrit le contrat, vous l'auditez, puis vous le déployez ou téléchargez le code source. Il remplace les entrées séparées Smart Contract Creator et Contract Auditor. Il s'adresse aux développeurs qui veulent une première ébauche de jeton, de collection NFT, de coffre ou de multisig, ou d'un contrat dans un langage qu'ils n'écrivent pas au quotidien, et qui le relisent, le testent et le déploient ensuite eux-mêmes.

## Où chaque contrat peut s'exécuter {#availability}

Le tableau **Where it can run** en haut du studio est lu en direct sur chaque réseau. Tel que lu le 22 décembre 2026 :

| Type de contrat | Mainnet | Testnet |
| --- | --- | --- |
| EVM (Solidity) | Actif | Actif |
| QoreChain Native (CosmWasm) | Ouvre après un vote de gouvernance | Testnet, codes approuvés par la gouvernance uniquement |
| SVM (programmes Solana) | Ouvre après un vote de gouvernance | Testnet |
| Autres chaînes | Génération et audit uniquement | Génération et audit uniquement |

Une cellule indiquant **Opens after governance vote** signifie que ce réseau n'a pas ouvert ce lane. Vous pouvez tout de même générer, auditer et télécharger le code.

:::tip Toujours examiner et tester
Le code généré est un excellent point de départ, pas un substitut à un examen. Lisez le contrat, testez-le sur le [testnet](/getting-started/connecting-to-testnet) et soumettez-le à l'[étape Audit](/dashboard/contract-auditor) avant de déployer quoi que ce soit ayant de la valeur.
:::

## Innovations {#innovations}

- **Une génération sans compte.** Un nouveau visiteur peut générer une fois et voit le contrat en entier. L'essai est limité par visiteur et par un plafond quotidien global. Le résultat d'un essai gratuit n'a ni **Deploy** ni **Edit** fonctionnel ; la page propose ensuite **Create a free account**.
- **Une génération gratuite chaque jour UTC une fois connecté.** La première génération de chaque jour UTC est gratuite sur les deux réseaux. Ensuite, sur le testnet, chaque génération est payée en QOR de test depuis votre portefeuille de test, après une boîte de dialogue « Confirm Contract Generation » qui affiche le « Generation Cost ». Sur le mainnet, le Dashboard ne détient aucune clé : les générations supplémentaires sont donc refusées jusqu'au jour UTC suivant.
- **Des modèles de départ qui remplissent tout.** **Token**, **NFT collection**, **Locked vault** et **2-of-3 multisig** remplissent chacun un prompt complet, définissent la cible sur QoreChain et sélectionnent un modèle. Les modèles « PQC Token » et « PQC NFT » décrivent des contrats pour des comptes qui signent avec ML-DSA-87.
- **17 blockchains cibles,** chacune avec ses propres modèles plus « Custom (describe in prompt) » : QoreChain, Cosmos, Ethereum, Solana, Avalanche, NEAR, Polygon, BSC, TON, Cardano, Polkadot, Tezos, Arbitrum, Optimism, Sui, Aptos et Tron.
- **Déploiement non custodial sur l'EVM du mainnet.** Le Dashboard compile le contrat et renvoie des données de déploiement **non signées**. Votre portefeuille les signe et les diffuse, et le Dashboard enregistre ensuite l'adresse. Le portefeuille a besoin d'une clé post-quantique enregistrée et d'une fenêtre EVM ouverte, que l'**extension de navigateur QoreX** fournit lorsque vous approuvez (voir [ci-dessous](#deploy-mainnet)).
- **Contrats QoreChain Native approuvés sur le testnet.** Pendant le fest du testnet, les téléversements de contrats sont examinés par la gouvernance ; le code généré n'est donc pas téléversé. Vous instanciez un contrat approuvé, dont la liste est lue en direct depuis la chaîne : jeton CW20 (cw20-base), collection NFT (cw721-base), groupe de membres (cw4-group), multisig (cw3-fixed-multisig) et exemple Counter (qore-counter). Le message d'instanciation est prérempli et modifiable.
- **Retour de compilation dans la boîte de dialogue.** Les erreurs s'affichent en ligne, la boîte de dialogue demande les arguments du constructeur qu'elle ne peut pas déduire, et les champs du jeton sont pré-lus à partir du code ou du prompt.
- **Privé par défaut, forkable lorsqu'il est public.** Le propriétaire bascule entre **Public** et **Private** ; un non-propriétaire d'un contrat public peut le **Fork**.

## Mode d'emploi {#how-to-use}

### Générer un contrat

1. Ouvrez **Contract Studio**. Vous commencez à l'étape **Describe**.
2. **Partez d'un exemple, ou décrivez le vôtre.** Sous « Or start from an example: », choisissez un modèle de départ, ou rédigez le vôtre dans **Contract Description**. Plus vous êtes précis, meilleur sera le résultat.
3. Choisissez la **Target Blockchain**. Le langage et la catégorie s'affichent en dessous (« Language: ... | Category: ... »). Changer de chaîne sélectionne automatiquement le premier modèle de cette chaîne ; choisissez donc vous-même **Custom (describe in prompt)** dans **Contract Type** si vous voulez que votre description seule pilote le résultat.
4. Connecté uniquement : choisissez un **Generation Tier** (Standard ou Premium). Premium n'est pas disponible sur le mainnet.
5. Sélectionnez **Generate Smart Contract**. Une fois connecté, une boîte de dialogue « Confirm Contract Generation » suit (elle affiche le « Generation Cost » et l'état de gratuité du jour). Le résultat porte la mention « Generated by QCAIA Standard ».

### Examiner le résultat

Le contrat s'affiche dans une vue avec coloration syntaxique, avec les actions suivantes :

- **Audit this contract**, qui vous mène à l'[étape Audit](/dashboard/contract-auditor),
- **Deploy** (à l'étape **Deploy**),
- **Edit Now**,
- **Download File** (au bon format pour la blockchain choisie),
- **Copy Code**.

Les détails et le prompt utilisé se trouvent sur la page du contrat elle-même (ci-dessous), pas sur le résultat.

### La page du contrat

Chaque contrat enregistré possède une page à l'adresse `/smart-contract-creator/<id>` avec Copy, **Public / Private**, Download, Edit ou Fork, une ligne de statistiques (Created, Lines, Size, Gen Time, Tokens, AI Model), le « Generation Prompt » et « Download from Cloud » (le lien expire après 24 heures). L'ouverture de la page d'un contrat exige une connexion, même pour un contrat public.

La page **Edit** propose **Save Changes** (propriétaire) ou **Save as New Contract** (lors d'un fork), ainsi que **Deploy**. Une action **Export PDF** existe dans la liste des contrats de votre Profil, pas sur le résultat.

### Déployer votre contrat {#deploy}

Le déploiement est la troisième étape du studio ; un contrat enregistré peut aussi être déployé depuis sa page d'édition. L'audit est recommandé, mais vous pouvez utiliser **Skip the audit**. L'audit et le déploiement nécessitent d'être connecté. La boîte de dialogue affiche une bannière « Target: TESTNET ... 9800 » ou « Target: MAINNET ... 9801 ».

#### Sur le mainnet (EVM), non custodial {#deploy-mainnet}

Le Dashboard ne détient jamais vos clés et ne signe jamais en votre nom.

1. Avec l'en-tête sur **Mainnet**, ouvrez l'étape **Deploy** (ou sélectionnez **Deploy** sur un contrat enregistré) pour un contrat qui s'exécute sur l'EVM de QoreChain.
2. Utilisez l'**extension de navigateur QoreX**. Lorsque vous approuvez le déploiement, elle détient votre clé ML-DSA-87 et ouvre elle-même la fenêtre d'autorisation EVM. L'application mobile QoreX ne peut pas encore déployer depuis cette boîte de dialogue.
3. Toute transaction EVM sur QoreChain nécessite une clé ML-DSA-87 enregistrée et une fenêtre d'autorisation EVM active pour l'expéditeur. Un autre portefeuille injecté, comme MetaMask, ne peut pas ajouter la signature post-quantique ; il ne fonctionne donc que si le compte dispose déjà des deux, avec une fenêtre qui autorise la création de contrats. Sinon, le Dashboard refuse avant que quoi que ce soit soit signé (voir [Envoyer avec MetaMask](/dashboard/wallet#send-metamask)).
4. Attendez « Confirm in your wallet... » et vérifiez le réseau, le gas et les données. La limite de gas ne dépasse jamais le `tx_max_gas` de la chaîne (16,777,216 depuis v3.3.0) ; un contrat qui en nécessite davantage ne peut pas être déployé en une seule transaction.
5. Une fois la transaction confirmée, le Dashboard enregistre l'adresse du contrat parmi vos contrats sauvegardés.

Sur le mainnet, les déploiements QoreChain Native et SVM ne sont pas ouverts : le studio affiche **Opens after governance vote**, et vous pouvez télécharger le code source.

#### Sur le testnet, en un clic {#deploy-testnet}

- **EVM :** sélectionnez **Deploy to Testnet**. Le portefeuille de test du Dashboard signe et soumet le déploiement ; en cas de succès, « Deployed on Testnet » s'affiche. Itérez avec les jetons du [Faucet](/dashboard/faucet) avant de passer au mainnet.
- **QoreChain Native :** pendant le fest du testnet, les téléversements de contrats sont examinés par la gouvernance ; au lieu de téléverser votre code généré, vous instanciez donc un contrat approuvé. Dans la boîte de dialogue :
  1. Choisissez un **Approved contract**. La liste est lue en direct depuis la chaîne et propose actuellement jeton CW20 (cw20-base), collection NFT (cw721-base), groupe de membres (cw4-group), multisig (cw3-fixed-multisig) et exemple Counter (qore-counter).
  2. Vérifiez le **Instantiate message (JSON)**. Il est prérempli à partir de vos champs de jeton et modifiable ; un code approuvé que le Dashboard ne reconnaît pas apparaît avec un message vide.
  3. Renseignez le **Label \***, puis sélectionnez **Instantiate on Testnet**. La transaction est signée avec votre portefeuille de testnet, et le résultat affiche l'adresse du contrat et la transaction.
  
  Les contrats personnalisés vont sur l'EVM de QoreChain (Solidity). Lorsque le téléversement de code est décidé par la gouvernance, le studio propose aussi **Propose this code**, qui soumet votre fichier `.wasm` compilé sous forme de proposition de gouvernance avec un dépôt.
- **SVM :** à l'étape **Deploy**, un programme Solana est compilé dans le cloud (environ 1 à 2 minutes) et déployé sur le lane SVM du testnet.
- Un contrat écrit pour une autre chaîne EVM (Polygon, BSC, Arbitrum, etc.) se déploie sur l'EVM de QoreChain, pas sur le réseau propre à cette chaîne ; les contrats destinés à d'autres chaînes non EVM peuvent uniquement être générés, audités et téléchargés.

**Exemple minimal (testnet) :** sélectionnez **Token**, **Generate Smart Contract**, Confirm, **Audit this contract** ou passez directement à **Deploy**, choisissez « CW20 token (cw20-base) », Label `my-token`, **Instantiate on Testnet**.

### Partager et réutiliser

Les contrats sont **privés par défaut**. En tant que propriétaire, réglez un contrat sur **Public** pour que les autres utilisateurs connectés puissent l'ouvrir et le forker, et de nouveau sur **Private** pour le retirer. **Fork** copie un contrat public dans votre compte pour continuer à partir de là.

## Comment y accéder {#how-to-access}

- **URL :** [dashboard.qorechain.io/smart-contract-creator](https://dashboard.qorechain.io/smart-contract-creator) (également **Create Smart Contract** sur la page d'accueil). L'adresse `/audit` ouvre désormais l'étape Audit : `/smart-contract-creator?step=audit`.
- **Compte :** la page d'accueil et une génération gratuite fonctionnent sans compte. Tout le reste (générations supplémentaires, contrats enregistrés, pages du contrat et d'édition, déploiement) exige une connexion ; voir [Se connecter](/dashboard/overview#sign-in).
- **Réseau :** la génération fonctionne sur les deux. Les déploiements testnet utilisent le portefeuille de test de votre Dashboard ; les déploiements EVM sur le mainnet utilisent votre propre portefeuille.
- **Coûts :** la première génération de chaque jour UTC est gratuite. Ensuite, les générations testnet sont payées en QOR de test ; les générations mainnet attendent le jour UTC suivant. Les déploiements paient le gas du réseau.

## Où c'est publié {#where-published}

| Surface | Adresse | Réseaux |
| --- | --- | --- |
| Contract Studio et contrats enregistrés | `dashboard.qorechain.io/smart-contract-creator` | Génération sur les deux réseaux |
| Déploiement EVM | Étape Deploy et page d'édition | Testnet en un clic ; mainnet depuis votre propre portefeuille |
| Déploiement QoreChain Native | Étape Deploy et page d'édition | Testnet, codes approuvés ; mainnet après un vote de gouvernance |
| Déploiement SVM | Étape Deploy et page d'édition | Testnet ; mainnet après un vote de gouvernance |

## Limites et problèmes connus {#limits}

- **Non proposé :** les déploiements QoreChain Native et SVM sur le mainnet tant que la gouvernance ne les a pas ouverts, les déploiements sur les réseaux publics d'autres chaînes, les déploiements depuis l'application mobile QoreX, et Premium sur le mainnet.
- **Les déploiements Native sur le testnet** n'instancient que des codes approuvés par la gouvernance ; votre source générée n'est pas téléversée.
- **Les résultats d'essai gratuit** n'ont ni Deploy ni Edit.
- **Relisez tout** avant de déployer ; le code généré peut contenir des erreurs.

## Liens connexes

- [Contract Studio : Audit](/dashboard/contract-auditor) - exécutez une analyse de sécurité sur un contrat.
- [Développement EVM](/developer-guide/evm-development) - déployer des contrats sur les runtimes de QoreChain.
- [Développement CosmWasm](/developer-guide/cosmwasm-development) - le runtime QoreChain Native.
