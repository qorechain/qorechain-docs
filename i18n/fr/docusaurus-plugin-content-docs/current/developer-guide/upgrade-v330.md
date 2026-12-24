---
title: "Mise à niveau du mainnet vers la v3.3.0"
---

# Mise à niveau du mainnet vers la v3.3.0

Le mainnet `qorechain-vladi` exécute la v3.3.0 depuis 2026-12-22, appliquée à la hauteur 4,881,500 par la proposition de gouvernance 22. Le testnet `qorechain-diana` l'exécute depuis le 8 décembre 2026. Cette page liste ce que les utilisateurs, les développeurs, les exchanges et les opérateurs de nœuds doivent changer.

## Ce qui est actif, par réseau {#status}

| Fonctionnalité | Mainnet `qorechain-vladi` | Testnet `qorechain-diana` |
| --- | --- | --- |
| Signatures de compte hybrides ML-DSA-87 (voie Native) | requises | requises |
| Signatures de validateur ML-DSA-65 à côté d'Ed25519 | actif à partir du bloc 4 924 700, voir [validateurs](#validators) | actif |
| Connexions de nœuds post-quantiques | entre nœuds v3.3.0 | entre nœuds v3.3.0 |
| SVM | fermée | ouverte |
| Création de Quantum Vault | fermée | ouverte |
| Appels cross-VM | non ouverts aux utilisateurs | ouverts, dans le respect des [règles](/developer-guide/cross-vm-interoperability#who-can-call-what) |
| Gas payé en USDT | désactivé | désactivé |
| Transferts de bridge sortants et QOR enveloppé | désactivés | désactivés |

Une fonctionnalité marquée fermée ou désactivée sur le mainnet se trouve dans le logiciel du nœud mais ne peut pas être utilisée. Elle ne s'ouvre que si la gouvernance le décide.

## Pour tous ceux qui envoient des transactions {#users}

**L'enregistrement d'une clé post-quantique exige une preuve de possession.** Une preuve de possession absente est refusée avant d'entrer dans un bloc, donc aucuns frais ne sont facturés. Une preuve invalide qui atteint un bloc est refusée avec `pqc` code 231 et les frais sont facturés. L'ancienne commande `register-key`, qui ne peut pas porter de preuve, est refusée. Les comptes qui ont déjà une clé ne sont pas concernés.

- QoreX : mettez à jour vers la dernière version avant d'enregistrer un nouveau compte.
- CLI : `qorechaind tx pqc register-key-v2 dilithium5 <public-key-hex> hybrid --pqc-key <name> --from <key>`
- SDK TypeScript 0.9.0 et ultérieur : `ensurePqcRegistered` joint la preuve. Avec `@qorechain/wallet-adapter`, utilisez la 0.6.2 ou ultérieure, et avec `@qorechain/chain-bridge` la 0.2.3 ou ultérieure.

Un compte sans clé qui envoie sans la signature hybride reçoit `pqc` code 8. Un compte avec une clé qui le fait reçoit le code 20. Voir les [codes de refus](/developer-guide/post-quantum-signing#pqc-codes). Chaque cas, pas à pas : [Enregistrer et prouver votre clé post-quantique](/developer-guide/key-registration).

**Ordre de signature.** La signature ML-DSA-87 couvre le corps sans l'extension post-quantique. La signature classique couvre le corps final, extension comprise. Une clé n'est jamais enregistrée automatiquement à partir de l'extension.

**La rotation d'une clé révoque des permissions.** À partir de la v3.3.0, la rotation de votre clé post-quantique révoque aussi chaque autorisation authz et chaque allocation de frais accordées par le compte, ainsi que chaque clé liée.

**Comptes liés à MetaMask.** Un condensat brut est refusé (code 11) : le client doit signer la forme lisible. Les comptes liés sont désactivés aujourd'hui sur le mainnet. Sur le testnet, utilisez SDK 0.16.1 and `@qorechain/wallet-adapter` 0.6.3 ou ultérieur.

## Pour les développeurs EVM {#evm}

**Plafond de gas par transaction.** Il est de 16 777 216 (2^24, comme dans l'EIP-7825), contre 30 000 000 auparavant. Une transaction au-dessus est refusée : découpez donc les gros lots. Lisez la valeur en vigueur sur `GET /qorechain/pqc/v1/evm_limits`.

**Précompilés inactifs.** Un appel à un précompilé qui n'est pas actif renvoie des données vides et compte comme un succès. Ne lisez pas une réponse vide comme un résultat. Sur le mainnet, aucun des précompilés statiques n'est actif à la mise à niveau. Chacun ne s'ouvre que par une proposition de gouvernance ultérieure.

**Rappels entre VM.** Un contrat qui veut être rappelé appelle `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` (sélecteur `0xe152b7a0`). Positionner le bit `0x80` sur l'ancien sélecteur ne fonctionne pas : `0x81` et `0x82` sont refusés. Les appels cross-VM ne sont pas ouverts aux utilisateurs sur le mainnet : cela s'applique donc aujourd'hui au testnet.

**Charge utile SVM.** Pour une cible SVM, la charge utile énumère les comptes puis les données. Voir [la disposition et un exemple fonctionnel](/developer-guide/cross-vm-interoperability#svm-payload).

## Pour les exchanges, explorateurs et indexeurs {#indexers}

**Limite de recherche.** `tx_search` et `block_search` renvoient une erreur lorsqu'une requête correspond à plus de 100 000 éléments :

```text
the query matches too many results: more than 100000 transactions; narrow it (for example with a height range)
```

Interrogez par plage de hauteurs, ce qui est aussi beaucoup plus rapide :

```text
message.sender='<address>' AND tx.height >= <from> AND tx.height <= <to>
```

Sur votre propre nœud, la limite est `max_search_matches` sous `[rpc]` dans `config.toml`.

**State sync.** Un nouveau nœud qui utilise le state sync doit aussi définir `trust_pq_hash` une fois le consensus post-quantique actif. Cela vaut pour les deux réseaux. Voir [Exécuter un nœud](/developer-guide/running-a-node#fast-bootstrap) pour savoir comment le lire.

## Pour les validateurs et les opérateurs de nœuds {#validators}

Chaque nœud exécute la v3.3.0 à partir de la hauteur de mise à niveau : validateurs, sentries, nœuds RPC, d'archive et d'exchange.

1. À l'arrêt, remplacez le binaire et copiez le dossier `lib/` entier du bundle indiqué dans le [manifeste de version](/getting-started/connecting-to-mainnet).
2. Un validateur a besoin d'une seconde clé de consensus, ML-DSA-65, dans `config/priv_validator_pq_key.json`. Le nœud la crée au démarrage si elle est absente. Pour la créer à l'avance, exécutez `qorechaind tx pqc gen-consensus-key`.
3. Sauvegardez le fichier comme `priv_validator_key.json`. Après l'activation, un validateur ne peut pas signer sans lui.
4. Après la mise à niveau, enregistrez-la : `qorechaind tx pqc register-consensus-key --from <operator-key>`. Avec `--generate-only`, la transaction peut être signée là où se trouve la clé de l'opérateur.
5. Vérifiez avec `qorechaind query pqc consensus-status` jusqu'à ce que la liste `missing` soit vide.

**Quand les signatures post-quantiques démarrent.** Au plus tôt 43 200 blocs après la hauteur de mise à niveau, et seulement lorsque tout le pouvoir de vote bondé a une clé enregistrée. D'ici là, les blocs sont signés comme avant. Un validateur sans clé est emprisonné une fois la fonctionnalité active.

Sur le mainnet, la hauteur d'activation est 4 924 700 (24 décembre 2026). Depuis ce bloc, chaque vote de validateur doit porter une signature Ed25519 valide et une signature ML-DSA-65 valide, et les votes uniquement classiques sont refusés.

**Connexions entre nœuds.** Deux nœuds v3.3.0 se connectent avec un échange post-quantique ; avec un nœud plus ancien, ils se connectent de façon classique tant que `allow_classical_peers = true` sous `[p2p]` (valeur par défaut). Une fois que tout votre ensemble de nœuds exécute la v3.3.0, définissez-le à `false` sur les validateurs et les sentries et redémarrez. Un fichier de configuration d'une version antérieure n'a pas cette ligne : ajoutez-la.

## La fenêtre de mise à niveau {#window}

- La chaîne s'arrête à la hauteur de mise à niveau et ne produit aucun bloc tant que pas assez de validateurs n'exécutent la nouvelle version. Les points de terminaison RPC, REST et EVM peuvent se bloquer ou renvoyer des erreurs.
- Ne renvoyez pas automatiquement. Recherchez d'abord la transaction par son hash, afin que rien ne soit envoyé deux fois.
- Le premier appel à un contrat CosmWasm après la mise à niveau est plus lent, car le nœud recompile le contrat.
- Il vaut mieux mettre en pause pendant l'arrêt les services qui s'exécutent selon un calendrier (paiements, relayeurs, faucets).
