---
slug: /developer-guide/cross-vm-callback
title: Appels cross-VM avec rappel (callback)
sidebar_label: Appels cross-VM avec rappel
---

# Appels cross-VM avec rappel (callback)

Un contrat Solidity appelle un contrat QoreChain Native ou un programme SVM via le précompilé de pont CrossVM à l'adresse `0x0000000000000000000000000000000000000901`. Depuis la v3.3.0, le précompilé dispose d'un second point d'entrée, `executeCrossVMCallWithCallback`, pour les contrats qui veulent que l'autre côté puisse les rappeler pendant la même transaction. Cette page montre quand l'utiliser, comment construire la charge utile, ainsi qu'un contrat et un script qui ont été exécutés sur le testnet.

## Où c'est actif {#where-live}

| Réseau | Statut |
| --- | --- |
| Testnet `qorechain-diana` (v3.3.0) | Actif dès maintenant. Le précompilé `0x0901` est actif et répond. Vérifié le 21 décembre 2026 avec une vraie transaction (ci-dessous). |
| Mainnet `qorechain-vladi` | La fonction est livrée dans la v3.3.0 (appliquée à la hauteur 4,881,500). Les appels cross-VM depuis l'EVM restent fermés sur le mainnet jusqu'à des votes de gouvernance distincts : le précompilé `0x0901` n'est pas actif et la liste d'autorisation du pont est vide lors de la mise à niveau. Intégré à la v3.3.0, ouverture sur le mainnet étape par étape par la gouvernance. |

## Les deux fonctions {#functions}

```solidity
function executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0x3c11078c

function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)
    external returns (bytes memory result);               // selector 0xe152b7a0
```

Les deux prennent les mêmes arguments et renvoient le même résultat. `targetVM` vaut `1` pour un contrat QoreChain Native et `2` pour un programme SVM. Les sélecteurs sont les quatre premiers octets du hash Keccak-256 de chaque signature ; les deux ont été recalculés pour cette page.

La différence tient en une règle :

* **`executeCrossVMCall`** : le contrat appelant est suspendu pendant l'exécution de l'appel. Rien de ce qui est atteint par le pont ne peut y entrer de nouveau.
* **`executeCrossVMCallWithCallback`** : le contrat appelant déclare, en choisissant ce sélecteur, qu'il peut être ré-entré. Un contrat QoreChain Native ou un programme SVM atteint par l'appel peut alors le rappeler, sous la forme d'une exécution EVM imbriquée dans la même transaction. Usages typiques : un rappel de swap ou un rappel de prêt flash.

### Pourquoi les contrats doivent le choisir explicitement {#why}

Le choix est fait par le code du contrat lui-même, jamais par son appelant. Un contrat qui transmet à `executeCrossVMCall` le choix de `targetVM` ou de méthode fait par un appelant ne devient jamais ré-entrable, quoi que passe l'appelant.

L'ancienne manière de demander un rappel, qui consistait à positionner le bit `0x80` dans `targetVM` (donc `0x81` ou `0x82`) sur `executeCrossVMCall`, est refusée : le testnet répond `cross-VM bridge call refused: unsupported target VM type 129, only 1 (CosmWasm) is reachable` (appel en lecture seule le 21 décembre 2026). Utilisez plutôt le nouveau sélecteur.

### Règles qui s'appliquent toujours à un rappel {#rules}

Un rappel est une exécution EVM imbriquée soumise à toutes les règles de ré-entrance :

* la liste d'autorisation du pont et le coupe-circuit s'appliquent ;
* la fenêtre EVM du compte appelant doit admettre les transactions ;
* la profondeur d'imbrication est limitée à 4, avec un seul cadre cross-VM par contrat ;
* une exécution imbriquée ne peut pas s'autodétruire ;
* le rappel voit le stockage écrit par l'appelant avant l'appel du pont, donc un verrou de réentrance posé avant l'appel tient, et l'appelant voit ce que le rappel a écrit lorsque l'appel revient, comme après tout appel ré-entrant sur Ethereum ;
* les journaux (logs) de l'exécution imbriquée apparaissent dans le reçu de la transaction.

Écrivez le contrat comme pour n'importe quel appel externe sur Ethereum : mettez d'abord votre état à jour, posez un verrou, et ne supposez pas que le monde est inchangé après l'appel.

## Charge utile selon la cible {#payload}

### Cible QoreChain Native {#payload-native}

`targetContract` est l'adresse bech32 du contrat (`qor1...`) sous forme de chaîne. `payload` est le message d'exécution JSON du contrat en octets UTF-8. Les fonds joints à l'appel sont traités dans [la valeur jointe](#value).

### Cible SVM {#payload-svm}

`targetContract` est le programme tel que la liste d'autorisation le désigne (par exemple le programme System `11111111111111111111111111111111`). `payload` est une instruction avec ses comptes, empaquetée ainsi :

1. le nombre de comptes, sur 8 octets big-endian ;
2. pour chaque compte, son adresse de 32 octets suivie d'un octet d'indicateurs (`1` signataire, `2` inscriptible, `3` les deux) ;
3. la longueur des données d'instruction, sur 8 octets big-endian ;
4. les données d'instruction.

Seule l'adresse SVM propre au contrat appelant peut être marquée comme signataire. Une charge utile comportant des octets après les données est refusée. Sur le testnet (21 décembre 2026), deux charges utiles malformées envoyées au programme System (`0x00`, puis un nombre nul suivi d'une mauvaise longueur) ont été refusées avec `svm error 15: invalid instruction data`. Un appel SVM réussi via ce sélecteur n'a pas été exécuté pour cette page ; voir [EVM to SVM](/developer-guide/cross-vm-interoperability#evm-to-svm) pour les fenêtres nécessaires à un compte sans code et pour une transaction réussie avec l'ancien sélecteur.

## Qui peut être appelé {#allowlist}

Tous les contrats ne peuvent pas appeler tous les contrats. Le précompilé n'atteint que les cibles que la gouvernance a placées sur la liste d'autorisation du pont. Lisez-la en direct :

```bash
curl -s https://api-testnet.qore.host/qorechain/crossvm/v1/params | jq '.bridge_allowed_targets'
```

Le 21 décembre 2026, la liste du testnet contenait huit contrats QoreChain Native (`cosmwasm:qor1...`) et le programme System (`svm:11111111111111111111111111111111`). Une cible absente de la liste est refusée. Sur le mainnet, la liste est vide lors de la mise à niveau.

## La valeur jointe {#value}

Un appel simple ne transporte pas de fonds. Sur le testnet, à partir de la v3.3.0, le QOR envoyé avec un appel vers une cible QoreChain Native devient les fonds de l'appel, en `uqor` entiers uniquement (le chemin du message `MsgCrossVMCall` accepte `--funds` ; voir [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability)). L'exemple ci-dessous n'en envoie pas, et aucun appel avec valeur n'a été exécuté pour cette page.

## Le résultat {#result}

Le précompilé renvoie la réponse de la cible sous la forme `abi.encode(bytes)` ; l'interface Solidity déclare donc `returns (bytes memory)` et le compilateur décode. Pour une cible QoreChain Native, les octets sont le champ `data` de la réponse du contrat. La cible utilisée ci-dessous répond par un enregistrement JSON, que le contrat a stocké et que le script a décodé :

```json
{"id":295,"sender":"qor1pfqllktyt7006nswz2hewskdv6kvegm4xxcxcm","note":"hello from solidity","height":12210466}
```

`sender` est le contrat appelant, affiché sous la forme de son adresse `qor1...`. Un appel refusé ou en échec revient avec une raison `Error(string)`, et un revert n'importe où dans la transaction EVM annule ce que l'autre côté a fait.

## Appels synchrones et en file d'attente {#queued}

Le chemin du précompilé est synchrone et atomique : tout se passe dans votre transaction. Un appel effectué avec le message `MsgCrossVMCall` et l'indicateur `async` emprunte un chemin distinct : il est mis en file et s'exécute dans un bloc ultérieur, il n'est donc pas atomique et ne peut pas vous rappeler dans la même transaction. Ses limites : une charge utile de message d'au plus 65,536 octets (`max_message_size`) et un délai de 100 blocs (`queue_timeout_blocks`), après lequel un message non traité est marqué comme expiré. Lisez les deux depuis `GET /qorechain/crossvm/v1/params`. Voir [Message Lifecycle](/developer-guide/cross-vm-interoperability#message-lifecycle).

## Exemple de contrat {#contract}

Ce contrat enregistre une note dans un contrat QoreChain Native. Il pose un verrou et met à jour son état avant l'appel. Il a été compilé avec Solidity 0.8.24 (Foundry `forge build`, 21 décembre 2026), puis déployé et appelé sur le testnet.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreCrossVM {
    function executeCrossVMCallWithCallback(uint8 targetVM, string calldata targetContract, bytes calldata payload)
        external
        returns (bytes memory result);
}

contract CallbackCaller {
    IQoreCrossVM internal constant CROSSVM = IQoreCrossVM(0x0000000000000000000000000000000000000901);
    uint8 internal constant VM_NATIVE = 1; // QoreChain Native (CosmWasm)

    bool private locked;
    uint256 public calls;
    bytes public lastResult;

    event CrossVMCalled(address indexed caller, string target, uint256 resultLength);

    // The chain may enter this contract again while the bridge call runs,
    // so every state change happens before the call and the lock is held.
    function record(string calldata target, string calldata note) external returns (bytes memory) {
        require(!locked, "locked");
        locked = true;
        calls += 1;
        // note must not contain a double quote or a backslash
        bytes memory payload = abi.encodePacked('{"record":{"note":"', note, '"}}');
        bytes memory result = CROSSVM.executeCrossVMCallWithCallback(VM_NATIVE, target, payload);
        lastResult = result;
        locked = false;
        emit CrossVMCalled(msg.sender, target, result.length);
        return result;
    }
}
```

La cible est le contrat `qday-receipts` du testnet, dont le message d'exécution est `{"record":{"note":"..."}}` (de 1 à 140 caractères). Il ne rappelle pas l'EVM ; cette exécution montre donc l'appel et le résultat, pas un rappel en soi. Un rappel exige une cible qui appelle l'EVM ; aucun des contrats de la liste d'autorisation ne le fait, et le téléversement de code est réservé à la gouvernance sur le testnet, de sorte qu'un aller-retour complet avec rappel n'a **pas été testé** pour cette page.

## L'exécuter sur le testnet {#run}

La voie EVM n'admet une transaction que d'un compte qui possède une clé post-quantique enregistrée et une fenêtre EVM ouverte. Suivez d'abord [Registering and Proving Your Post-Quantum Key](/developer-guide/key-registration) et [the EVM window](/developer-guide/evm-development#evm-window). Pour ce test, la fenêtre a été ouverte avec `qorechaind tx pqc open-evm-window 7200 30 100qor`. Utilisez une clé jetable avec quelques QOR ; le QOR du testnet n'a aucune valeur. ID de chaîne EVM `9800`, RPC `https://evm-testnet.qore.host`.

```bash
export RPC=https://evm-testnet.qore.host
export TARGET=qor1xjayq5ev55tkzpml9klxwyshr7gdrha0nurha9jhm0f0gdckksgs3gltw8   # qday-receipts, on the allowlist 21 Dec 2026

# 1. Compile and deploy (key in $KEY, never paste a real one into a shell history)
forge build --contracts . --out out
BC=$(jq -r '.bytecode.object' out/Receipt.sol/CallbackCaller.json)
cast send --private-key $KEY --rpc-url $RPC --gas-limit 700000 --create $BC

# 2. Dry run: read-only, returns the hex of the JSON record
cast call $CONTRACT "record(string,string)(bytes)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC

# 3. Estimate, then send with a margin
cast estimate $CONTRACT "record(string,string)" $TARGET "hello from solidity" --from $YOU --rpc-url $RPC
cast send $CONTRACT "record(string,string)" $TARGET "hello from solidity" \
  --private-key $KEY --rpc-url $RPC --gas-limit 1250000
```

Avec ethers.js, les données d'appel de l'appel de pont lui-même sont construites à partir de la signature :

```js
import { Interface } from "ethers";
const bridge = new Interface([
  "function executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload) returns (bytes)"
]);
bridge.getFunction("executeCrossVMCallWithCallback").selector; // 0xe152b7a0
```

### Ce qui s'est passé sur le testnet (21 décembre 2026) {#evidence}

| Étape | Résultat |
| --- | --- |
| Déploiement | Contrat `0x0a41ffd9645f9efd4e0e12af9742cd66accca375`, transaction `0x5ce4e0814d3eaaaf090fd90acff7e0032824f7a6d25a6273c96594412a3e8fa9`, hauteur 12,210,446, gaz utilisé 698,768 |
| `record` | Transaction `0xf25e3770de68d5b0bbab2da4c096a0e822dc2fe41318135a677d882fbf29fc54`, hauteur 12,210,466, statut succès. `calls()` valait 1 et `lastResult()` contenait l'enregistrement JSON montré ci-dessus |
| `eth_estimateGas` pour `record` | 1,012,798 de gaz |
| Ancien sélecteur avec `targetVM` 129 | Refusé avec `unsupported target VM type 129` |

## Fixer la limite de gaz {#gas}

Un appel cross-VM exécute une seconde VM à l'intérieur de votre transaction ; mesurez-le donc :

1. Appelez `eth_estimateGas` (`cast estimate`) avec les mêmes arguments.
2. Fixez la limite de gaz à l'estimation plus une marge. Ci-dessus, une estimation de 1,012,798 a été envoyée avec 1,250,000, soit environ 23 % de plus.
3. Restez à la limite de gaz par transaction ou en dessous, **16,777,216** à partir de la v3.3.0 (voir [Gas limits](/developer-guide/evm-development#gas-limits)).
4. N'oubliez pas la règle des frais : les frais sont prélevés sur le plus grand des deux, le gaz utilisé ou la moitié de la limite de gaz que vous fixez. La transaction `record` ci-dessus, avec une limite de 1,250,000, a rapporté un gaz utilisé de 625,000, soit exactement la moitié de la limite. Une limite beaucoup trop élevée vous coûte cette moitié.

## Limites {#limits}

* Mainnet : le précompilé n'est pas actif lors de la mise à niveau ; la liste d'autorisation est vide. Rien de ce qui figure sur cette page ne fonctionne sur le mainnet tant que la gouvernance ne l'ouvre pas.
* Une cible doit figurer sur la liste d'autorisation ; la gouvernance décide laquelle.
* Un aller-retour complet avec rappel, un appel avec valeur jointe et un appel SVM réussi via le sélecteur à rappel n'ont pas été exécutés pour cette page.
* `eth_estimateGas` est une simulation. Un appel qui dépend de l'état du bloc suivant peut consommer plus de gaz à l'exécution.
