---
slug: /api-reference/json-rpc-solana-compatible
title: JSON-RPC — Compatible Solana
sidebar_label: JSON-RPC — Compatible Solana
sidebar_position: 4
---

# JSON-RPC — Compatible Solana

QoreChain fournit une interface JSON-RPC compatible avec Solana via son runtime SVM (Solana Virtual Machine), permettant aux outils et SDK Solana existants d'interagir nativement avec QoreChain.

:::caution Transactions SVM : fermées sur le mainnet, ouvertes sur le testnet
Sur le mainnet `qorechain-vladi`, la voie SVM est **fermée** : `GET /qorechain/svm/v1/params` indiquait `enabled` `false` le 29 novembre 2026, et une transaction `x/svm` est refusée avec `code 11, "SVM module is disabled"`, y compris via votre propre nœud. Les méthodes de type lecture du tableau ci-dessous (par ex. `getBalance`, `getAccountInfo`) répondent sur les points de terminaison publics. Sur le testnet `qorechain-diana`, la voie est **ouverte** (`enabled` `true`, même date). La manière d'envoyer des transactions Solana avec la version v3.2.9 et les suivantes, y compris `sendTransaction`, est décrite dans [SVM sur le testnet](/developer-guide/svm-testnet-v329).
:::

## Connexion

| Transport | Adresse |
| --------- | ------------------------- |
| HTTP (nœud propre) | `http://127.0.0.1:8899`   |
| HTTPS (public, mainnet, lecture seule) | `https://svm.qore.host` |
| HTTPS (public, testnet) | `https://svm-testnet.qore.host` |

Le serveur JSON-RPC est **démarré par `qorechaind start`** et est **activé par défaut**, à l'écoute sur `127.0.0.1:8899`. Il est configuré via une section `[svm-rpc]` dans `app.toml` (`enable` + `address`). Un nœud tout juste démarré sert déjà cette interface — aucun processus supplémentaire n'est requis. Le point de terminaison public du mainnet est en **lecture seule**.

:::note
Depuis la version de chaîne **v3.1.82**, l'interface SVM sert le **solde QOR natif** du compte — les mêmes fonds unifiés visibles sur les interfaces Cosmos et EVM — libellé en **lamports** (9 décimales ; **1 uqor = 1 000 lamports**). Voir [QOR natif sur l'interface SVM](/developer-guide/svm-development#native-qor).
:::

---

## Méthodes

| Méthode                              | Paramètres               | Description                                                    |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------- |
| `getAccountInfo`                    | `pubkey` (chaîne base58) | Renvoie les données du compte, le propriétaire, les lamports et l'indicateur exécutable |
| `getBalance`                        | `pubkey` (chaîne base58) | Renvoie le solde QOR natif en lamports pour la clé publique donnée |
| `getSignaturesForAddress`           | `address` (chaîne base58) | Renvoie les signatures de transaction impliquant l'adresse (détection de dépôt) |
| `getSlot`                           | aucun                    | Renvoie le numéro de slot actuel                                |
| `getMinimumBalanceForRentExemption` | `dataLength` (entier)    | Renvoie le solde minimum pour l'exemption de loyer compte tenu de la taille des données |
| `getVersion`                        | aucun                    | Renvoie la version du logiciel du nœud                          |
| `getHealth`                         | aucun                    | Renvoie l'état de santé du nœud (`"ok"` si sain)                |
| `getBlockHeight`                    | aucun                    | Renvoie la hauteur de bloc actuelle                             |
| `getLatestBlockhash`                | aucun                    | Renvoie un blockhash récent et `lastValidBlockHeight`           |
| `getRecentBlockhash`                | aucun                    | Forme héritée de `getLatestBlockhash`                           |
| `getFeeForMessage`                  | `message` (base64)       | Renvoie les frais d'un message (lamports)                       |
| `getMultipleAccounts`               | `pubkeys` (tableau)      | Renvoie plusieurs comptes en un seul appel                      |
| `getProgramAccounts`                | `programId` (base58)     | Renvoie les comptes détenus par un programme                    |
| `getTokenAccountsByOwner`           | `owner`, filtre          | Renvoie les comptes de tokens d'un propriétaire                 |
| `getTokenAccountsByDelegate`        | `delegate`, filtre       | Renvoie les comptes de tokens d'un délégué                      |

Le tableau ci-dessus n'est pas la liste complète. À partir de la v3.2.9, le serveur implémente l'ensemble plus large des méthodes Solana, dont `getEpochInfo`, `getTransaction`, `getSignatureStatuses`, `getBlock`, `getSupply`, `simulateTransaction` et `sendTransaction`, ainsi que les abonnements websocket ; pour envoyer des transactions sur le testnet, voir [SVM sur le testnet](/developer-guide/svm-testnet-v329). Sur le mainnet, la voie est fermée et le point de terminaison public est en lecture seule. `getGenesisHash` et `getVersion` renvoient l'identité du cluster sur les deux réseaux : `getVersion` indique aussi `qorechain-chain-id`, `qorechain-cluster` (l'identifiant de chaîne Wallet Standard, `solana:` suivi des 32 premiers caractères du genesis hash) et `qorechain-genesis-hash`. La même identité est servie via REST à `GET /qorechain/svm/v1/cluster_info` (voir [Points de terminaison REST / gRPC](/api-reference/rest-grpc-endpoints#svm-cluster-info)). Sur le mainnet, cette identité permet à un wallet de reconnaître le cluster ; elle n'active pas les transactions. Depuis la v3.2.2, les adresses base58 dans les requêtes RPC et gRPC doivent être canoniques et de longueur bornée ; une adresse mal formée est refusée. Le slot rapporté par `getSlot` suit la hauteur de bloc de la chaîne.

---

## Format de réponse

Toutes les réponses suivent la spécification JSON-RPC 2.0. Les réponses faisant référence à l'état on-chain incluent un objet `context` avec le `slot` actuel :

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": { ... }
  }
}
```

---

## Exemples

### getAccountInfo

**Requête :**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getAccountInfo",
    "params": [
      "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
      { "encoding": "base64" }
    ],
    "id": 1
  }'
```

**Réponse :**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": {
      "data": ["AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "base64"],
      "executable": false,
      "lamports": 1000000000,
      "owner": "11111111111111111111111111111111",
      "rentEpoch": 0
    }
  }
}
```

### getBalance

**Requête :**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getBalance",
    "params": ["4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T"],
    "id": 2
  }'
```

**Réponse :**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "context": {
      "slot": 123456
    },
    "value": 1000000000
  }
}
```

### getVersion

**Requête :**

```bash
curl -X POST http://localhost:8899 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "getVersion",
    "params": [],
    "id": 3
  }'
```

**Réponse :**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "solana-core": "1.18.0-qorechain",
    "feature-set": 4067254875,
    "qorechain-chain-id": "qorechain-vladi",
    "qorechain-cluster": "solana:4LQ9znKk8J3C8YBz2unNdqRCC35ZXvSi",
    "qorechain-genesis-hash": "4LQ9znKk8J3C8YBz2unNdqRCC35ZXvSiFN9YGJNwu3er"
  }
}
```

La chaîne de version `1.18.0-qorechain` indique la compatibilité avec l'interface RPC Solana 1.18.0 exécutée sur le runtime SVM de QoreChain.

---

## Intégration @solana/web3.js

Les applications Solana existantes peuvent se connecter à QoreChain en pointant l'objet `Connection` vers le point de terminaison SVM local :

```javascript
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";

const connection = new Connection("http://127.0.0.1:8899", "confirmed");

// Check version
const version = await connection.getVersion();
console.log("Node version:", version["solana-core"]);

// Get balance
const pubkey = new PublicKey("4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T");
const balance = await connection.getBalance(pubkey);
console.log("Balance:", balance / LAMPORTS_PER_SOL);

// Get slot
const slot = await connection.getSlot();
console.log("Current slot:", slot);

// Get account info
const accountInfo = await connection.getAccountInfo(pubkey);
if (accountInfo) {
  console.log("Owner:", accountInfo.owner.toBase58());
  console.log("Executable:", accountInfo.executable);
  console.log("Data length:", accountInfo.data.length);
}
```

---

## Notes

- **Format d'adresse** : les comptes SVM utilisent des clés publiques encodées en base58 (format Solana standard), et non le préfixe Bech32 `qor1` utilisé par les modules natifs du SDK Cosmos.
- **Appels inter-VM** : les appels entre les runtimes passent par le module `x/crossvm` et n'existent que dans certains sens ; voir [Qui peut appeler quoi](/developer-guide/cross-vm-interoperability#who-can-call-what). Un `MsgCrossVMCall` natif vers la SVM ne peut pas transporter de fonds. Voir [Commandes de transaction](/cli-reference/transaction-commands#crossvm) pour la syntaxe `crossvm call`. Sur le mainnet, la voie SVM est fermée et `MsgCrossVMCall` est désactivé ; aucun appel inter-VM ne peut donc y être effectué.
- **Déploiement de programmes** : déployez des programmes BPF via la CLI (`qorechaind tx svm deploy-program`) ou par programmation via le runtime SVM.
- **Budget de calcul** : le runtime SVM applique par défaut un budget de calcul de 1,400,000 unités de calcul par transaction. Ceci est configurable via les paramètres du module.
