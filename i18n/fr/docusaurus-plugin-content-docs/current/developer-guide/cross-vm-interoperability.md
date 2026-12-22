---
slug: /developer-guide/cross-vm-interoperability
title: Interopérabilité inter-VM
sidebar_label: Interopérabilité inter-VM
sidebar_position: 5
---

# Interopérabilité inter-VM

QoreChain exécute trois machines virtuelles : l'EVM, QoreChain Native (le runtime CosmWasm) et la SVM. Le module `x/crossvm` et le précompilé du pont CrossVM permettent à un appelant de l'une d'elles d'appeler du code sur une autre. Tous les sens n'existent pas, et la réponse diffère entre les deux réseaux ; commencez donc par le tableau ci-dessous.

## Qui peut appeler quoi {#who-can-call-what}

**Mainnet `qorechain-vladi` (version v3.3.0) :** aucun appel inter-VM ne peut être effectué. Les chemins d'appel sont intégrés à la v3.3.0 et s'ouvrent sur le mainnet pas à pas par la gouvernance ; aucun n'est encore ouvert. `MsgCrossVMCall` est désactivé par le coupe-circuit, le précompilé du pont CrossVM n'est pas actif, la liste d'autorisation du pont est vide et la voie SVM est fermée (vérifié pour la première fois le 11 décembre 2026 en v3.2.10, toujours fermée après l'application de la v3.3.0 le 22 décembre 2026).

**Testnet `qorechain-diana` (version v3.3.0, depuis le 8 décembre 2026) :** les sens ajoutés par la v3.3.0 sont signalés. Ils ont été lus dans les règles de la version et les interrupteurs de fonctionnalités en vigueur le 11 décembre 2026, et aucune transaction n'a été envoyée par leur intermédiaire pour cette page.

| Appelant | Vers QoreChain Native | Vers l'EVM | Vers la SVM |
| ------ | ------------------- | ------ | ------ |
| Contrat EVM | Oui, via le précompilé `0x0901`, contrats de la liste d'autorisation | Même lane | Oui, via `0x0901`, programmes de la liste d'autorisation |
| Compte EVM | Oui, via `0x0901`, contrats de la liste d'autorisation | Même lane | Oui, via `0x0901`, programmes de la liste d'autorisation, avec une fenêtre EVM **et** une fenêtre SVM |
| Compte natif (adresse de 20 octets) | Oui, avec `MsgCrossVMCall` | Oui, avec `MsgCrossVMCall` | Oui, avec `MsgCrossVMCall` |
| Contrat QoreChain Native | Même lane | Oui, avec `MsgCrossVMCall` | Oui, avec `MsgCrossVMCall` (à partir de la v3.3.0) |
| Programme SVM | Seuls les programmes listés par la gouvernance (à partir de la v3.3.0) ; **aucun listé** | Comme pour QoreChain Native | Même lane |

* **La liste d'autorisation de la gouvernance s'applique au précompilé.** Elle borne ce que la lane EVM peut atteindre via `0x0901`. Un compte qui signe son propre `MsgCrossVMCall` n'est pas limité par cette liste.
* **Un contrat QoreChain Native peut appeler la SVM à partir de la v3.3.0.** Il signe côté SVM sous une adresse dérivée pour ce contrat, et sous aucune autre.
* **Les programmes SVM n'appellent les deux autres lanes que si la gouvernance les liste** dans `svm_outbound_programs`. Le 11 décembre 2026, la liste était vide ; aucun programme SVM ne pouvait donc le faire. Le pont n'a aucun chemin en file d'attente vers la SVM.
* **Un appel natif vers la SVM** doit être le propre message du compte : il est refusé lorsqu'un autre compte l'envoie sous un grant authz. Il ne peut pas transporter de fonds, et il est refusé tant que la lane SVM ou ses messages sont désactivés par le coupe-circuit. Constaté sur le testnet le 23 novembre 2026 : un appel vers le programme Memo (transaction `1FB052959D1F5A8DE0EB829625A59CA974514A248C3A6DD0495EAA3090BD113E`, hauteur 10,632,139, code 0).
* **Réentrance.** À partir de la v3.3.0 sur le testnet, un contrat QoreChain Native atteint via `0x0901` peut rappeler l'EVM ; avant cette version, on ne pouvait entrer qu'une seule fois dans l'EVM au sein d'une chaîne d'appels. Un appel vers la propre lane de l'appelant est refusé.

---

:::note
Les points de terminaison ci-dessous pointent par défaut vers un nœud local. Sur le mainnet, utilisez les points de terminaison RPC de **`qorechain-vladi`** (RPC Cosmos **26657**, JSON-RPC EVM **8545**) ; le testnet est **`qorechain-diana`**.
:::

---

## Chemins {#paths}

| Chemin | D'où et vers où | Synchronisation | Mécanisme |
| ---- | ----------- | ------ | --------- |
| **Précompilé** | De l'EVM vers QoreChain Native ou la SVM | Même transaction | Précompilé à `0x0000...0901` (testnet uniquement) |
| **Message, par défaut** | Comptes natifs et contrats QoreChain Native, comme dans le tableau ci-dessus | Même transaction | `MsgCrossVMCall` ; un échec annule toute la transaction |
| **Message, en file d'attente** | `MsgCrossVMCall` avec `async` activé ; indisponible du pont EVM vers la SVM | Bloc suivant (ou plus tard) | Le message attend dans la file |

---

## Chemin synchrone (EVM vers QoreChain Native) {#synchronous-path-evm-to-qorechain-native}

Le chemin synchrone utilise un **précompilé** EVM à l'adresse `0x0000000000000000000000000000000000000901`. Il est conçu pour permettre aux contrats Solidity d'appeler des contrats QoreChain Native et de recevoir une réponse au sein de la même transaction.

:::warning Non actif sur le mainnet ; actif sur le testnet avec une liste d'autorisation
Le précompilé CrossVM bridge **n'est pas actif** sur `qorechain-vladi` : un appel à `0x…0901` y réussit et renvoie des données vides. Sur `qorechain-diana`, il figure dans la liste `active_static_precompiles`. Le précompilé refuse un `STATICCALL`, impute son appel imbriqué au gas du cadre appelant et le journalise, de sorte qu'un revert EVM annule aussi l'autre côté, n'atteint que les cibles de la liste autorisée et respecte le circuit breaker cross-VM. Il ne s'exécute que là où une proposition de gouvernance l'a ajouté à la liste active, ce qui n'est le cas que sur le testnet. Sur le mainnet, qui exécute la v3.3.0, le précompilé et les appels cross-VM restent désactivés tant que la gouvernance ne les ouvre pas. L'exemple ci-dessous est le format que le nœud décode ; sur le testnet, il peut être appelé dans les limites de la liste autorisée (section suivante). Voir [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
:::

### Exemple Solidity

Le nœud décode l'entrée du précompilé comme un sélecteur de 4 octets suivi des arguments encodés en ABI de `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (sélecteur `0x3c11078c`). Un contrat qui veut que la cible puisse le rappeler pendant la même transaction utilise à la place `executeCrossVMCallWithCallback(uint8,string,bytes)` (sélecteur `0xe152b7a0`, mêmes arguments et même résultat) ; fixer le bit `0x80` sur `targetVM` avec l'ancien sélecteur (`0x81`, `0x82`) est refusé. Voir [Appels cross-VM avec rappel](/developer-guide/cross-vm-callback). `targetVM` vaut `1` pour un contrat QoreChain Native et `2` pour un programme SVM (testnet, voir [De l'EVM vers la SVM](#evm-to-svm)) ; `0` désigne l'EVM, que le pont refuse comme cible. Pour une cible QoreChain Native, `targetContract` est l'adresse bech32 du contrat sous forme de chaîne, et `payload` est le message d'exécution du contrat sous forme d'octets JSON UTF-8. Depuis la v3.2.5, le précompilé renvoie la réponse de la cible sous la forme `abi.encode(bytes)` ; décodez-la avec `abi.decode(ret, (bytes))`.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CrossVMCaller {
    address constant CROSSVM = 0x0000000000000000000000000000000000000901;
    uint8 constant TARGET_QORECHAIN_NATIVE = 1;

    function callQoreChainNative(string calldata contractAddr, bytes calldata executeMsg)
        external
        returns (bytes memory)
    {
        bytes memory data = abi.encodeWithSignature(
            "executeCrossVMCall(uint8,string,bytes)",
            TARGET_QORECHAIN_NATIVE,
            contractAddr,
            executeMsg
        );
        (bool ok, bytes memory ret) = CROSSVM.call(data);
        require(ok, "cross-VM call failed");
        // While the precompile is not active, the call succeeds with empty data
        // and nothing executes; treat an empty reply as a failure.
        require(ret.length > 0, "cross-VM precompile not active or empty reply");
        return abi.decode(ret, (bytes));
    }
}
```

C'est la disposition que le nœud décode ; c'est la même que celle que construit l'encodeur `@qorechain/rdk`, et le contrat ci-dessus correspond au modèle de départ de [Multi-VM](/rollups/multi-vm). Jusqu'à la v3.3.0, des fonds ne peuvent pas être joints via le précompilé ; sur le testnet, à partir de la v3.3.0, les QOR envoyés avec un appel vers une cible QoreChain Native deviennent les fonds de l'appel (uqor entiers uniquement) (le chemin par message `MsgCrossVMCall` accepte `--funds`). L'exemple ne peut rien faire aujourd'hui sur le mainnet, car le précompilé n'y est pas actif. Sur le testnet, il fonctionne dans les limites de la liste d'autorisation décrite ci-après ; le contrat d'exemple lui-même n'a pas été déployé pour cette page, l'appel ci-dessous a été fait directement avec `eth_call`.

Là où le précompilé est actif, il exécute le contrat QoreChain Native immédiatement et renvoie le résultat. (L'assistant `encodeCrossVmCalldata` de `@qorechain/rdk`, disponible à partir de la 0.6.0, construit les calldata ; voir [Multi-VM](/rollups/multi-vm).) Coût en gas : **50 000 de base + 4 par octet d'entrée + coût d'exécution**.

### Liste d'autorisation du testnet {#testnet-allowlist}

Sur `qorechain-diana`, le précompilé n'atteint que les cibles figurant sur la liste d'autorisation du pont, que la gouvernance du testnet maintient. `GET /qorechain/crossvm/v1/params` les liste dans `bridge_allowed_targets` : les contrats QoreChain Native sous la forme `cosmwasm:qor1...` et les programmes SVM sous la forme `svm:<program>`. La liste évolue avec les propositions de gouvernance ; lisez-la donc en direct. Le 11 décembre 2026, elle contenait huit contrats QoreChain Native et un programme SVM, le System program (`svm:11111111111111111111111111111111`).

Deux requêtes `eth_call` en lecture seule vers `0x…0901` avec `executeCrossVMCall(1, target, 0x7b7d)`, exécutées le 7 novembre 2026, montrent les deux résultats :

* **Cible hors de la liste d'autorisation :** revert avec `cross-VM bridge call refused: target cosmwasm:qor1... is not allowlisted`.
* **Cible sur la liste d'autorisation :** l'appel atteint le contrat (le nœud renvoie l'erreur propre au contrat pour le message `{}` vide : `Error parsing into type cw20::msg::Cw20ExecuteMsg`).

Sur le mainnet, le précompilé (`0x…0901`) et les appels inter-VM restent **désactivés**, et la liste d'autorisation est vide.

### De l'EVM vers la SVM (testnet) {#evm-to-svm}

Depuis la v3.2.10, un contrat ou un compte EVM sur le testnet peut appeler un programme SVM de la liste d'autorisation via `0x0901` avec `targetVM` `2`.

* **Comment appeler.** Un `CALL` simple, sans valeur ; `STATICCALL` et `DELEGATECALL` sont refusés. L'appel s'exécute dans la même transaction, et un revert EVM annule son effet côté SVM.
* **Qui signe côté SVM.** Un contrat agit en tant que sa propre adresse SVM canonique et ne peut marquer que cette adresse comme signataire.
* **Un compte sans code** (y compris un compte avec une délégation EIP-7702) a besoin à la fois d'une [fenêtre EVM](/developer-guide/evm-window-reference) qui liste `0x0901` et d'une [fenêtre SVM](/developer-guide/svm-testnet-v329) qui admet le programme et dispose d'un budget de pont. Le budget de pont est fixé lorsque le compte ouvre lui-même la fenêtre SVM (`qorechaind tx pqc open-svm-window` avec `--bridge-max-txs` et `--bridge-max-value`) ; une fenêtre ouverte sans lui, ou avant la v3.2.10, n'en a pas. Le budget pour le compte d'autrui (on-behalf) n'est jamais utilisé pour cela.
* **Épinglage des programmes.** Une entrée de la liste d'autorisation épingle le hash du code et le slot de déploiement du programme, sauf si seule la gouvernance peut mettre le programme à niveau. Les programmes qui utilisent l'ancienne ABI sont refusés.
* **Frais.** Un appel réussi paie les frais fixes SVM (1,400 uqor par défaut) et une charge par octet pour la réponse, en plus du gas EVM.
* **Coupe-circuit.** L'appel est refusé tant que `MsgCrossVMCall`, `MsgExecuteProgram` ou `MsgSolanaTransaction` est désactivé.

Constaté sur le testnet : depuis un contrat, transaction `0x854b8a8cc27f2ee1a6658b9ca17401b03425c771a5b1b3d212f12a02ae9f5584` (hauteur 10,657,956) ; depuis un compte avec les deux fenêtres, transaction `0xe71c85e422c0414423bc72ae877816a789ecea6d32a602a200d5b74e6a6696ba` (hauteur 10,657,933).

### Ce que la v3.2.7 change pour les appels inter-VM {#v327}

Ces changements s'appliquent sur le testnet depuis le 6 novembre 2026 et sur le mainnet depuis le 12 novembre 2026 (l'appel inter-VM lui-même reste désactivé sur le mainnet : ils n'y comptent donc que s'il est activé) :

* Un appel qui échoue dans la VM cible échoue désormais proprement : c'est l'échec de cet appel, et la file continue avec le message suivant.
* Les cibles mal formées sont refusées à la soumission avec le code 5 dans le codespace `crossvm`.
* Un appel inter-VM ne peut plus cibler une adresse de précompilé EVM.

---

## Chemin par message (`MsgCrossVMCall`)

Les comptes natifs et les contrats QoreChain Native effectuent des appels inter-VM avec le message `MsgCrossVMCall`. La chaîne détermine la lane source à partir de l'expéditeur ; le message ne porte donc que la VM cible, le contrat cible, la charge utile et d'éventuels fonds. Par défaut, l'appel s'exécute immédiatement dans la transaction, et toute la transaction est annulée si la cible échoue. Avec l'indicateur `async`, le message est au contraire mis en file d'attente et traité par la passe de file de fin de bloc du module lors d'un bloc ultérieur (voir le cycle de vie ci-dessous). Comme indiqué plus haut, ce message est désactivé sur le mainnet.

### CLI

`tx crossvm call` prend la VM cible (`evm`, `cosmwasm` ou `svm`) et le contrat cible comme arguments positionnels, avec la charge utile en hexadécimal. La CLI ne demande pas la VM source : la chaîne déduit la lane de l'appelant à partir de l'état et ignore le champ déclaré (la CLI renseigne une valeur de substitution afin que le message passe sa propre validation) :

```bash
qorechaind tx crossvm call evm 0x1234567890123456789012345678901234567890 \
  --payload 0a0b0c --from mykey --generate-only > tx.json
```

Autres options : `--funds <coins>` (cibles QoreChain Native uniquement) et `--async` pour mettre l'appel en file d'attente au lieu de l'exécuter immédiatement. Signez et diffusez `tx.json` avec `tx pqc cosign` (voir [Signature post-quantique](/developer-guide/post-quantum-signing)) ; le plancher de frais est de 0.1 uqor par gas. Un appel vers la propre lane de l'appelant est refusé (depuis la v3.2.3). Pour les sens qui existent, voir [Qui peut appeler quoi](#who-can-call-what).

### Charge utile pour un programme SVM {#svm-payload}

Pour la cible `svm`, la charge utile n'est pas transmise telle quelle au programme. Elle énumère les comptes que le programme peut utiliser, puis les données d'instruction :

| Partie | Taille |
| --- | --- |
| Nombre de comptes | 8 octets, big-endian |
| Pour chaque compte : adresse, puis indicateurs (`1` signataire, `2` inscriptible) | 32 + 1 octets |
| Longueur des données | 8 octets, big-endian |
| Données d'instruction | autant d'octets que l'indique la longueur |

Aucun compte et les données `hello` donnent `0000000000000000` + `0000000000000005` + `68656c6c6f` :

```bash
qorechaind tx crossvm call svm <program-id> \
  --payload 0000000000000000000000000000000568656c6c6f \
  --from mykey --generate-only > tx.json
```

Une charge utile qui ne suit pas cette disposition, par exemple avec une longueur de données erronée ou des octets en trop, est refusée avec le code 15 (`invalid instruction data`).

:::caution Désactivé sur le mainnet
`MsgCrossVMCall` est désactivé sur le mainnet par le coupe-circuit ; la commande ne peut donc pas y aboutir aujourd'hui. (Les binaires de release antérieurs à la v3.2.3 construisaient en outre un message qui échouait à sa propre validation parce que la VM source était vide ; les binaires ultérieurs corrigent ce point.) Sur le testnet, le message est activé et la voie SVM est ouverte, dans les limites des règles de [Qui peut appeler quoi](#who-can-call-what).
:::

---

## Cycle de vie d'un message {#message-lifecycle}

Chaque message inter-VM en file d'attente transite par un ensemble défini d'états :

```
Submitted --> Pending --> Executed
                |
                +--> Failed
                |
                +--> Timed Out
```

| État         | Description                                               |
| ------------- | --------------------------------------------------------- |
| **Submitted** | Message accepté dans la file d'attente                           |
| **Pending**   | En attente d'exécution au prochain passage de l'EndBlocker            |
| **Executed**  | Contrat cible appelé avec succès ; réponse enregistrée    |
| **Failed**    | L'exécution du contrat cible a échoué (revert) ; erreur enregistrée        |
| **Timed Out** | Le message a dépassé `queue_timeout_blocks` sans exécution |

Depuis la v3.2.3, un appel en file d'attente qui échoue est annulé dans son intégralité : seul son enregistrement `Failed` subsiste, et les fonds joints à un appel QoreChain Native en échec ne sont plus transférés au contrat. Tant que le module est désactivé, ou que `MsgCrossVMCall` est désactivé par le coupe-circuit, la file n'est **pas exécutée** : les messages en file restent en attente et expirent à leur délai, sauf si l'interrupteur est levé avant.

### Appels asynchrones vers CosmWasm (v3.2.8) {#async-calls}

À partir de la version v3.2.8 (sur les deux réseaux ; sur le mainnet, `MsgCrossVMCall` est suspendu pour l'instant), un appel asynchrone vers CosmWasm est prépayé et mis en file avec des limites :

| Champ de `MsgCrossVMCall` | Signification |
| ------------------------- | ------------- |
| `async_gas_limit` (8)     | Unités de gas de contrat que vous réservez pour l'appel en file (500,000 par défaut) |
| `async_max_factor` (9)    | Le facteur de congestion le plus élevé que vous acceptez pour lui (4x par défaut) ; l'appel est refusé si le facteur en vigueur est supérieur |

- **Séquestre.** L'expéditeur prépaie unités de gas x facteur x prix du gas sur un compte de séquestre. Avec les valeurs par défaut, cela fait 500,000 x 4 x 0.1 uqor, soit environ 0.2 QOR. Ce que l'appel n'utilise pas est remboursé à son exécution.
- **Frais d'emplacement de file.** La mise en file d'un appel paie aussi de petits frais d'emplacement.
- **Au plus 100 appels en attente par expéditeur.** Tout appel supplémentaire est refusé jusqu'à ce qu'un appel se termine ou expire.
- **Les appels en échec sont facturés.** Un appel qui échoue paie quand même le travail effectué.
- **Appels lourds :** augmentez `async_gas_limit` et `async_max_factor` pour les contrats qui chargent un gros code ; un contrat de la taille d'un cw721 ne tient pas dans les valeurs par défaut lors de son premier appel dans un bloc.
- **Depuis le code.** Le SDK 0.14.0 prend les deux champs dans chaque langage (TypeScript : `asyncGasLimit` et `asyncMaxFactor`, avec `validateCrossVmAsyncGas` pour les vérifier ; `asyncMaxFactor` est en millionièmes, donc 1,000,000 vaut 1x). Il renvoie aussi toutes les pages de la requête paginée des appels en attente. Cela n'a pas été exécuté sur le testnet.

---

## Paramètres

| Paramètre              | Valeur        | Description                                    |
| ---------------------- | ------------ | ---------------------------------------------- |
| `enabled`              | `true`       | Interrupteur au niveau du module (le message d'appel lui-même est désactivé séparément sur le mainnet) |
| `max_message_size`     | 65 536 octets | Taille maximale de charge utile par message               |
| `max_queue_size`       | 1 000        | Nombre maximal de messages en attente dans la file          |
| `queue_timeout_blocks` | 100          | Blocs avant qu'un message non traité n'expire |

---

## Événements

Le module `x/crossvm` émet les événements suivants :

| Événement              | Attributs                                                          | Description                           |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| `crossvm_request`  | `message_id`, `source_vm`, `target_vm`, `target_contract`, `sender` | Nouveau message inter-VM soumis        |
| `crossvm_response` | `message_id`, `status`, et `error` en cas d'appel en échec         | Message exécuté (succès ou échec) |
| `crossvm_timeout`  | `message_id`                                                        | Message expiré sans exécution     |

Abonnez-vous aux événements via WebSocket :

```bash
wscat -c ws://localhost:26657/websocket
> {"jsonrpc":"2.0","method":"subscribe","params":["tm.event='Tx' AND crossvm_request.message_id EXISTS"],"id":1}
```

---

## Interrogation des messages

### CLI

```bash
# Query a specific message by ID
qorechaind query crossvm message <message-id>

# List pending messages (from v3.2.8 one page of at most 100; follow the next key for more)
qorechaind query crossvm pending

# Module parameters
qorechaind query crossvm params
```

### JSON-RPC

> **Testnet uniquement sur les points de terminaison publics :** le 29 novembre 2026, le point de terminaison EVM public du testnet servait l'espace de noms `qor_` et le point de terminaison EVM public du mainnet renvoyait `-32601` (méthode introuvable). Voir [l'espace de noms `qor_`](/api-reference/json-rpc-qor_-namespace).

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getCrossVMMessage",
    "params": ["<message-id>"],
    "id": 1
  }'
```

### Format de réponse

```json
{
  "message_id": "crossvm-00000042",
  "source_vm": "cosmwasm",
  "target_vm": "evm",
  "target_contract": "0x1234...abcd",
  "sender": "qor1sender...",
  "payload": "...",
  "status": "executed",
  "result": "0x...",
  "created_height": 12345,
  "executed_height": 12346
}
```

---

## Considérations de conception

**Atomicité :** Un appel synchrone est atomique : si l'un des deux côtés échoue, l'ensemble de la transaction est annulé. Un appel via le précompilé est consigné dans le journal avec le cadre EVM, de sorte qu'un revert dans le contrat appelant annule aussi le côté QoreChain Native ou SVM ; le précompilé n'est actif que sur le testnet. Les appels asynchrones ne sont **pas atomiques** d'un bloc à l'autre ; concevez vos contrats pour gérer les états `Failed` et `Timed Out` avec élégance.

**Ordonnancement :** Les messages de la file sont traités en FIFO à chaque passage de l'EndBlocker. Il n'existe aucune garantie d'ordonnancement entre différentes VM sources.

**Encodage de la charge utile :** Le format de la charge utile dépend de la VM cible :

* **Cibles EVM :** appels de fonction encodés en ABI
* **Cibles QoreChain Native :** messages execute encodés en JSON
* **Cibles SVM :** une instruction avec ses comptes, empaquetée comme suit : le nombre de comptes (8 octets, big-endian), puis pour chaque compte son adresse de 32 octets et un octet d'indicateurs (1 signataire, 2 modifiable), puis la longueur des données d'instruction (8 octets, big-endian) et les données. Seule la propre adresse SVM de l'appelant peut être marquée comme signataire, et les octets en trop à la fin sont refusés.

---

## Étapes suivantes

* [Précompilés EVM](/developer-guide/evm-precompiles) — État du précompilé CrossVM synchrone et des autres précompilés prévus
* [Développement EVM](/developer-guide/evm-development) — Développement Solidity sur QoreChain
* [Développement QoreChain Native](/developer-guide/cosmwasm-development) — Développement de contrats Rust/Wasm
* [Développement SVM](/developer-guide/svm-development) — Déploiement de programmes BPF
