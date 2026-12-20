---
slug: /developer-guide/evm-precompiles
title: Précompilés EVM
sidebar_label: Précompilés EVM
sidebar_position: 6
---

# Précompilés EVM

QoreChain étend le QoreChain EVM Engine avec **six contrats précompilés personnalisés** qui exposent des fonctionnalités au niveau du protocole directement à Solidity. Ces précompilés fournissent un accès on-chain à la cryptographie post-quantique, au scoring de risque par IA, à la messagerie inter-VM et aux paramètres du consensus PRISM.

:::warning Non actifs sur le mainnet ; douze précompilés actifs sur le testnet
Les six précompilés QoreChain ci-dessous sont **compilés dans le nœud**, mais l'EVM n'exécute que les adresses listées dans le paramètre `active_static_precompiles`. Sur le mainnet **`qorechain-vladi`** (chain ID EVM **9801**), cette liste est vide au moment de la rédaction : **aucun n'y est donc actif**. Sur le testnet **`qorechain-diana`** (chain ID EVM **9800**), PQC Verify, PQC Key Status et PRISM Consensus Params sont actifs, activés par la proposition de gouvernance 21 du testnet (adoptée le 27 octobre 2026), et le CrossVM Bridge (`0x…0901`) figure aussi dans la liste (lu le 7 novembre 2026 ; il fonctionne avec une liste d'autorisation de contrats examinés, voir [État du réseau](#network-status)). Les deux précompilés IA ne sont actifs sur aucun des deux réseaux. Depuis le 13 décembre 2026 (proposition de gouvernance 78 du testnet), la liste du testnet contient aussi les [précompilés standard](#standard-precompiles). **Un appel à une adresse qui ne figure pas dans la liste réussit et renvoie des données vides (`0x`)** ; il ne revert pas et ne renvoie pas d'erreur. Consultez l'[État du réseau](#network-status) avant de vous appuyer sur l'un d'eux.
:::

## État du réseau {#network-status}

| Précompilé | Adresse | `qorechain-vladi` (mainnet) | `qorechain-diana` (testnet) |
| --- | --- | --- | --- |
| CrossVM Bridge | `0x…0901` | Non actif | **Actif** avec une liste d'autorisation (liste lue le 7 novembre 2026 ; un `eth_call` après la mise à niveau v3.2.7 a atteint un contrat de la liste et a été refusé pour un contrat hors liste ; voir [Multi-VM](/rollups/multi-vm)). Depuis la v3.2.10, il atteint aussi les programmes SVM de la liste d'autorisation ([De l'EVM vers la SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)) |
| PQC Verify | `0x…0A01` | Non actif | **Actif** (depuis le 27 octobre 2026) |
| PQC Key Status | `0x…0A02` | Non actif | **Actif** (depuis le 27 octobre 2026) |
| AI Risk Score | `0x…0B01` | Non actif | Non actif |
| AI Anomaly Check | `0x…0B02` | Non actif | Non actif |
| PRISM Consensus Params | `0x…0C01` | Non actif | **Actif** (depuis le 27 octobre 2026) |

État tel que lu dans le paramètre `active_static_precompiles` en direct le 27 octobre 2026 (mainnet relu le 4 novembre 2026, après la v3.2.6 : toujours vide ; les deux réseaux relus le 7 novembre 2026 : mainnet vide, testnet listant `0x…0901`, `0x…0A01`, `0x…0A02` et `0x…0C01`). C'est un paramètre de la chaîne modifié par la gouvernance : la liste de chaque réseau ne change donc que lorsqu'une proposition de gouvernance est adoptée ; celle du testnet a été fixée par la proposition 21. La version v3.2.3 (mainnet, 20 octobre 2026) a intégré au binaire, derrière une fonctionnalité de protocole, les versions renforcées du CrossVM bridge et du précompilé AI anomaly, mais n'a activé aucun précompilé, et ni la v3.2.4 (mainnet depuis le 23 octobre 2026, testnet depuis le 19 octobre 2026) ni la v3.2.6 (mainnet depuis le 4 novembre 2026) ni la v3.2.7 (testnet depuis le 6 novembre 2026, mainnet depuis le 12 novembre 2026) ni la v3.2.8 (testnet depuis le 12 novembre 2026, mainnet depuis le 18 novembre 2026) n'y changent rien : la liste du mainnet a été relue le 12 novembre 2026 et elle était toujours vide. Le 29 novembre 2026, le mainnet étant en v3.2.9, elle était vide également. Ce tableau ne liste que ce qui est appliqué : une proposition encore en période de vote n'est pas un état. Le 14 décembre 2026, la liste du testnet contenait aussi les précompilés standard `0x…0100`, `0x…0400`, `0x…0800`, `0x…0801`, `0x…0802`, `0x…0804`, `0x…0805` et `0x…0806`, ajoutés par la proposition 78 du testnet ; la liste du mainnet était vide.

Vérifiez vous-même la liste actuelle (une liste vide signifie qu'aucun n'est actif) :

```bash
curl -s https://api.qore.host/cosmos/evm/vm/v1/params | jq .params.active_static_precompiles
curl -s https://api-testnet.qore.host/cosmos/evm/vm/v1/params | jq .params.active_static_precompiles
```

### Se prémunir contre les données de retour vides {#guard}

Comme une adresse inactive (ou non QoreChain) renvoie un succès sans données, ne lisez jamais les octets bruts renvoyés par un appel de bas niveau sans vérifier leur longueur. `abi.decode` et les appels d'interface typés revert sur des données vides, ce qui est le résultat sûr ; un appel de bas niveau écrit à la main doit la vérifier explicitement :

```solidity
(bool ok, bytes memory ret) = address(0x0000000000000000000000000000000000000a02)
    .staticcall(abi.encodeWithSignature("pqcKeyStatus(address)", account));
require(ok && ret.length >= 128, "precompile not active");
(bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven) =
    abi.decode(ret, (bool, uint8, bytes, bool));
require(registered && possessionProven, "key not registered with proof of possession");
```

`pqcKeyStatus` renvoie quatre valeurs (`registered`, `algorithmId`, `pubkey`, `possessionProven`) ; décodez-les toutes les quatre. Un contrat qui considère une clé enregistrée comme une identité doit aussi exiger `possessionProven` : les clés enregistrées avant la v3.3.0 peuvent ne pas être prouvées (la preuve de possession était alors facultative ; tout nouvel enregistrement depuis la v3.3.0 en porte une), donc sans cela un compte enregistré plus tôt pourrait détenir une clé publique copiée sur quelqu'un d'autre.

**Ordre des arguments.** Le précompilé est `pqcVerify(bytes pubkey, bytes signature, bytes message)`. L'assistant local du SDK `pqcVerify(publicKey, message, signature)` de `@qorechain/sdk` prend le message en deuxième position et la signature en troisième. Ne passez pas au précompilé des arguments dans l'ordre du SDK (ni l'inverse) : l'appel renvoie `false`. L'assistant EVM `pqcVerify(client, { pubkey, signature, message })` de `@qorechain/evm` prend des champs nommés et appelle le précompilé dans son propre ordre.

N'envoyez pas de valeur à ces adresses. Elles ne sont pas payable, et la valeur envoyée à l'adresse d'un précompilé inactif y reste sans aucun moyen de la récupérer.

Sur le testnet, une vérification rapide que trois des précompilés actifs répondent (avec le `cast` de Foundry ; sur le mainnet, ces adresses renvoient des données vides) :

```bash
RPC=https://evm-testnet.qore.host
cast call 0x0000000000000000000000000000000000000c01 "rlConsensusParams()(uint256,uint256,uint256,uint256)" --rpc-url $RPC
cast call 0x0000000000000000000000000000000000000a02 "pqcKeyStatus(address)(bool,uint8,bytes,bool)" 0x0000000000000000000000000000000000000001 --rpc-url $RPC
```

---

## Précompilés standard {#standard-precompiles}

Outre les six précompilés QoreChain, le nœud embarque les précompilés standard de cosmos/evm. Ils suivent la même règle : ils ne s'exécutent que là où la gouvernance a listé leur adresse dans `active_static_precompiles`, et la version communautaire du nœud ne les inclut pas. Tous ceux de ce tableau sont actifs sur le testnet depuis le 13 décembre 2026 et aucun n'est actif sur le mainnet.

| Adresse | Précompilé |
| --- | --- |
| `0x…0100` | P-256 (sans état) |
| `0x…0400` | Bech32 (sans état) |
| `0x…0800` | Staking |
| `0x…0801` | Distribution |
| `0x…0802` | Transfert IBC (ICS-20) |
| `0x…0804` | Bank (lecture seule) |
| `0x…0805` | Gouvernance |
| `0x…0806` | Slashing |

`0x…0803` (vesting) est réservé en amont et **non implémenté** : il n'y a rien à cette adresse. Le staking, la délégation et les opérations de validateur sur QoreChain passent uniquement par la voie native (voir [Staking et validateurs](/dashboard/staking-and-validators)), ne construisez donc pas de flux de staking sur le précompilé de staking. Source : `docs/EVM_PRECOMPILES.md` dans le dépôt public du cœur, au tag v3.2.8.

---

## Carte des adresses des précompilés

Les chiffres de gas correspondent à ce que le nœud facture une fois qu'un précompilé est actif (par octet signifie par octet de données d'entrée de l'appel).

| Précompilé               | Adresse                                      | Gas de base      | Description                                              |
| ------------------------ | --------------------------------------------- | --------------- | --------------------------------------------------------- |
| **CrossVM Bridge**       | `0x0000000000000000000000000000000000000901` | 50 000 + 4/octet | Appels synchrones inter-VM (EVM vers QoreChain Native ; aussi vers la SVM sur le testnet)             |
| **PQC Verify**           | `0x0000000000000000000000000000000000000a01` | 25 000 + 8/octet | Vérifie les signatures post-quantiques ML-DSA-87           |
| **PQC Key Status**       | `0x0000000000000000000000000000000000000a02` | 2 500           | Vérifie si un compte possède une clé PQC enregistrée       |
| **AI Risk Score**        | `0x0000000000000000000000000000000000000b01` | 50 000          | Récupère le score de risque généré par IA pour une transaction |
| **AI Anomaly Check**     | `0x0000000000000000000000000000000000000b02` | 40 000          | Vérifie si un transfert est signalé comme anormal           |
| **PRISM Consensus Params** | `0x0000000000000000000000000000000000000c01` | 1 500        | Lit les paramètres de consensus actuels réglés par PRISM    |

---

## Interfaces Solidity

### IQorePQC.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQorePQC {
    /// @notice Verify an ML-DSA-87 (Dilithium-5) signature
    /// @param pubkey The 2592-byte ML-DSA-87 public key
    /// @param signature The 4627-byte ML-DSA-87 signature
    /// @param message The original message bytes
    /// @return valid True if the signature is valid
    function pqcVerify(
        bytes calldata pubkey,
        bytes calldata signature,
        bytes calldata message
    ) external view returns (bool valid);

    /// @notice Check if an account has a registered PQC public key
    /// @param account The Ethereum-style address to check
    /// @return registered True if a PQC key is registered
    /// @return algorithmId The PQC algorithm identifier (1 = ML-DSA-87)
    /// @return pubkey The registered public key bytes (empty if not registered)
    /// @return possessionProven True only if the key was registered with a verified proof of possession
    function pqcKeyStatus(address account)
        external
        view
        returns (bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven);
}
```

À partir de la v3.2.4 (mainnet depuis le 23 octobre 2026, testnet depuis le 19 octobre 2026), la sortie de `pqcKeyStatus` comporte une quatrième valeur, `bool possessionProven`, après `pubkey` : elle indique si la clé actuelle du compte a été prouvée par une preuve de possession vérifiée (voir [Signature post-quantique](/developer-guide/post-quantum-signing#proof-of-possession)). Elle est renvoyée partout où le précompilé est actif : sur le testnet, elle est en production (un appel pour un compte sans clé renvoie `false, 0, 0x, false`), sur le mainnet dès qu'une mise à niveau active le précompilé. L'interface ci-dessus liste les quatre sorties. Un contrat qui doit se fier à la clé doit vérifier la quatrième : les clés enregistrées avant la v3.3.0 peuvent ne pas être prouvées, donc `registered` seul ne suffit pas.

### IQoreAI.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreAI {
    /// @notice Get the AI-generated risk score for transaction data
    /// @param txData The transaction data to evaluate
    /// @return score Risk score in basis points (0-10000)
    /// @return level Risk level: 0=SAFE, 1=LOW, 2=MEDIUM, 3=HIGH, 4=CRITICAL
    function aiRiskScore(bytes calldata txData)
        external
        view
        returns (uint256 score, uint8 level);

    /// @notice Check if a transfer is flagged as anomalous
    /// @param sender The sender address
    /// @param amount The transfer amount in wei
    /// @return anomalyScore The anomaly score (higher = more anomalous)
    /// @return flagged True if the transfer exceeds the anomaly threshold
    function aiAnomalyCheck(address sender, uint256 amount)
        external
        view
        returns (uint256 anomalyScore, bool flagged);
}
```

### IQoreConsensus.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQoreConsensus {
    /// @notice Get current PRISM-tuned consensus parameters
    /// @return blockTime Current target block time in milliseconds
    /// @return baseGasPrice Current base gas price in wei
    /// @return validatorSetSize Current active validator set size
    /// @return epoch Current PRISM epoch number
    function rlConsensusParams()
        external
        view
        returns (
            uint256 blockTime,
            uint256 baseGasPrice,
            uint256 validatorSetSize,
            uint256 epoch
        );
}
```

---

## Exemples d'utilisation

### PQC Verify — Vérifier une signature post-quantique

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./interfaces/IQorePQC.sol";

contract PQCVerifier {
    IQorePQC constant PQC = IQorePQC(0x0000000000000000000000000000000000000a01);

    /// @notice Verify a PQC signature and revert if invalid
    function verifyOrRevert(
        bytes calldata pubkey,
        bytes calldata signature,
        bytes calldata message
    ) external view {
        bool valid = PQC.pqcVerify(pubkey, signature, message);
        require(valid, "PQC signature verification failed");
    }
}
```

**Coût en gas :** 25 000 de base + 8 gas par octet de données en entrée. L'entrée est l'appel encodé en ABI (clé publique de 2592 octets, signature de 4627 octets, le message, plus les offsets et le bourrage ABI), donc une vérification ML-DSA-87 typique coûte environ 85 000 à 90 000 gas.

### PQC Key Status — Vérifier l'enregistrement d'un compte

```solidity
contract PQCChecker {
    IQorePQC constant PQC_STATUS = IQorePQC(0x0000000000000000000000000000000000000a02);

    function requirePQCKey(address account) external view {
        (bool registered, , , bool possessionProven) = PQC_STATUS.pqcKeyStatus(account);
        require(registered, "Account must have a registered PQC key");
        require(possessionProven, "The key was registered without a proof of possession");
    }
}
```

:::caution Vérifiez possessionProven
Les clés enregistrées avant la v3.3.0 peuvent ne pas être prouvées (la preuve était alors facultative) : `registered` seul ne montre donc pas que le compte contrôle la clé. Un contrat qui s'appuie sur une clé post-quantique enregistrée doit aussi exiger que `possessionProven` soit vrai.
:::

**Coût en gas :** 2 500 forfaitaire.

### AI Risk Score — Évaluer le risque d'une transaction

```solidity
import "./interfaces/IQoreAI.sol";

contract RiskGate {
    IQoreAI constant AI = IQoreAI(0x0000000000000000000000000000000000000b01);

    uint8 constant MAX_ALLOWED_RISK = 2; // Allow up to MEDIUM

    function executeIfSafe(bytes calldata txData) external {
        (uint256 score, uint8 level) = AI.aiRiskScore(txData);
        require(level <= MAX_ALLOWED_RISK, "Risk level too high");

        // Proceed with execution...
    }
}
```

**Niveaux de risque :**

| Niveau   | Valeur |
| -------- | ------ |
| SAFE     | 0      |
| LOW      | 1      |
| MEDIUM   | 2      |
| HIGH     | 3      |
| CRITICAL | 4      |

Le niveau provient du libellé de gravité attribué à la transaction par le moteur d'IA ; le score est renvoyé en points de base (0 - 10000). Il n'existe pas de correspondance fixe entre les plages de score et les niveaux : appuyez-vous donc sur `level` plutôt que sur des seuils de score.

**Coût en gas :** 50 000 forfaitaire.

### AI Anomaly Check — Signaler les transferts suspects

```solidity
contract AnomalyGuard {
    IQoreAI constant AI = IQoreAI(0x0000000000000000000000000000000000000b02);

    function safeTransfer(address sender, uint256 amount) external view {
        (uint256 anomalyScore, bool flagged) = AI.aiAnomalyCheck(sender, amount);

        if (flagged) {
            revert("Transfer flagged as anomalous");
        }
    }
}
```

**Coût en gas :** 40 000 forfaitaire.

### PRISM Consensus Params — Lire l'état du consensus

```solidity
contract ConsensusReader {
    IQoreConsensus constant RL = IQoreConsensus(
        0x0000000000000000000000000000000000000c01
    );

    function getBlockTime() external view returns (uint256) {
        (uint256 blockTime, , , ) = RL.rlConsensusParams();
        return blockTime;
    }

    function getCurrentEpoch() external view returns (uint256) {
        (, , , uint256 epoch) = RL.rlConsensusParams();
        return epoch;
    }
}
```

**Coût en gas :** 1 500 forfaitaire, plus les lectures d'état effectuées par l'appel au coût standard.

:::note Ce que sont les quatre valeurs
À partir de la v3.2.6 (les deux réseaux l'exécutent ou exécutent une version ultérieure ; le précompilé lui-même n'est actif que sur le testnet), `rlConsensusParams` renvoie les valeurs détenues par le module `rlconsensus` au lieu de valeurs fixes servant d'espace réservé : la cible de temps de bloc appliquée en millisecondes, le plancher de prix du gas appliqué, le `default_validator_set_size` du module et l'époque courante de l'agent. Sur le testnet, le 27 octobre 2026, il a renvoyé `5000`, `100`, `100`, `1` (les mêmes valeurs appliquées que `GET /qorechain/rlconsensus/v1/applied_params`, voir [Points de terminaison REST / gRPC](/api-reference/rest-grpc-endpoints#rlconsensus-module)). Ce sont les propres réglages du module, **et non le temps de bloc mesuré** (environ 4,8 s sur le mainnet et environ 1,5 s sur le testnet), et l'agent fonctionne en mode shadow sur le testnet, il n'applique donc rien. Sur le mainnet, l'adresse ne figure pas dans la liste active : un `eth_call` vers elle a renvoyé des données vides (`0x`) le 4 novembre 2026, bien que le code v3.2.6 soit dans le binaire (`rl-params-precompile-live` est activé). Sur un nœud antérieur à la v3.2.6, le même appel renvoie des valeurs par défaut fixes servant d'espace réservé.
:::

### CrossVM Bridge — Appeler QoreChain Native depuis l'EVM

:::warning
Le précompilé CrossVM bridge n'est **pas actif sur le mainnet** et est actif sur le testnet (lu le 7 novembre 2026), où un `eth_call` en lecture seule via ce précompilé a été exécuté le 7 novembre 2026 sur le testnet après sa mise à niveau v3.2.7 : une cible de la liste d'autorisation atteint le contrat, une cible hors de la liste est refusée avec `is not allowlisted` (détails dans [Interopérabilité inter-VM](/developer-guide/cross-vm-interoperability#synchronous-path-evm-to-qorechain-native)). Sur le mainnet, il reste désactivé, avec les appels inter-VM, même si le mainnet exécute la v3.2.10 depuis le 9 décembre 2026, jusqu'à une décision de gouvernance distincte. Le binaire en embarque, depuis la v3.2.3, une version renforcée qui : refuse un `STATICCALL` ; exécute l'appel imbriqué sur un compteur de gas borné par ce qu'il reste au cadre appelant et le consigne dans le journal, de sorte qu'un revert dans le contrat appelant annule aussi le côté QoreChain Native ; n'atteint que des cibles QoreChain Native figurant sur une liste d'autorisation (les cibles EVM sont refusées) ; et respecte le circuit breaker inter-VM. Tant qu'une proposition de gouvernance ne l'active pas sur le mainnet, il n'existe aucun chemin synchrone de l'EVM vers QoreChain Native ; voir [Interopérabilité inter-VM](/developer-guide/cross-vm-interoperability) pour le chemin de message `MsgCrossVMCall`, lui-même désactivé sur le mainnet aujourd'hui.
:::

Le nœud décode les calldata comme `executeCrossVMCall(uint8 targetVM, string targetContract, bytes payload)` (sélecteur de 4 octets, puis les arguments encodés en ABI). `targetVM` `1` désigne un contrat QoreChain Native. `targetVM` `2` désigne un programme SVM, sur le testnet depuis la v3.2.10 (voir [De l'EVM vers la SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `0` (l'EVM) est refusé. La suite de cette section porte sur les cibles QoreChain Native. L'assistant `encodeCrossVmCalldata` de `@qorechain/rdk` encode cette disposition à partir de la 0.6.0 (les versions antérieures encodaient une autre fonction), et son `isCrossVmPrecompileActive` lit la liste `active_static_precompiles` en direct ; voir [Multi-VM](/rollups/multi-vm).

**Coût en gas :** 50 000 de base + 4 gas par octet d'entrée, plus le coût d'exécution du contrat cible. Voir [Interopérabilité inter-VM](/developer-guide/cross-vm-interoperability) pour plus de détails.

---

## Emplacement des fichiers d'interface

Les fichiers d'interface Solidity sont disponibles dans le dépôt pour une importation directe :

```
contracts/
  interfaces/
    IQorePQC.sol
    IQoreAI.sol
    IQoreConsensus.sol
```

Installez-les dans votre projet Hardhat ou Foundry :

```bash
# Copy interfaces to your project
cp -r contracts/interfaces/ my-project/contracts/interfaces/
```

Ou référencez-les via un chemin d'import dans vos fichiers Solidity :

```solidity
import "./interfaces/IQorePQC.sol";
import "./interfaces/IQoreAI.sol";
import "./interfaces/IQoreConsensus.sol";
```

---

## Étapes suivantes

* [Interopérabilité inter-VM](/developer-guide/cross-vm-interoperability) — Documentation complète sur la messagerie inter-VM
* [Développement EVM](/developer-guide/evm-development) — Déployer des contrats Solidity
* [Abstraction de compte](/developer-guide/account-abstraction) — Authentificateurs de portefeuilles liés et règles de dépense (activé sur le testnet, désactivé sur le mainnet)
