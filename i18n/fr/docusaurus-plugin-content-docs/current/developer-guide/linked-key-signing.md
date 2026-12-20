---
slug: /developer-guide/linked-key-signing
title: "Clés liées : autorisation lisible et EIP-712"
sidebar_label: Signature des clés liées
---

# Clés liées : autorisation lisible et EIP-712

Une **clé liée** est une clé de portefeuille (par exemple MetaMask ou Phantom) que le propriétaire d'un compte QoreChain a liée à ce compte, de sorte que la clé puisse dépenser depuis celui-ci dans le cadre d'un ensemble de permissions, d'une expiration et d'une règle de dépense. Voir [Account Abstraction](/developer-guide/account-abstraction) pour le module lui-même.

À partir de la **v3.3.0**, une clé liée de type MetaMask (une adresse Ethereum de 20 octets) ne signe plus un condensé opaque de 32 octets. Elle signe un **texte lisible** qui indique ce qui est autorisé, ou les mêmes champs sous forme de **données typées EIP-712**. Un condensé brut est refusé avec le codespace `abstractaccount`, code `11`.

:::danger Les comptes abstraits sont désactivés sur le mainnet
Vérifié le 20 décembre 2026 : `GET https://api.qore.host/qorechain/abstractaccount/v1/config` renvoie `enabled: false` sur le mainnet `qorechain-vladi`, et la mise à niveau v3.3.0 ne change rien à cela. Seule une décision de gouvernance peut activer le module. Sur le testnet `qorechain-diana`, la même route renvoie `enabled: true`, et le testnet fonctionne en v3.3.0 depuis des semaines. Tout ce qui suit peut être essayé dès aujourd'hui sur le testnet ; sur le mainnet, cela ne s'applique qu'une fois le module activé par la gouvernance.
:::

## Pourquoi cela a changé

Un portefeuille de navigateur affiche un condensé de 32 octets sous forme de chaîne hexadécimale. Un site malveillant pouvait demander à un utilisateur d'en signer un, puis dépenser depuis le compte lié jusqu'à la limite de la règle de dépense de la clé. Signer un texte lisible place l'action, le destinataire, le montant et le nonce sous les yeux de l'utilisateur.

## Ce qui est actif où

| Élément | Testnet `qorechain-diana` (v3.3.0) | Mainnet `qorechain-vladi` |
| --- | --- | --- |
| Comptes abstraits | activés (`enabled: true`) | désactivés (`enabled: false`), par la gouvernance uniquement |
| Fonctionnalité de protocole `aa-eth-sign-typed` (les clés à adresse Ethereum de 20 octets signent un texte lisible ou de l'EIP-712) | activée | activée par la mise à niveau v3.3.0 (pas encore listée avant la mise à niveau) |
| Fonctionnalité de protocole `aa-ed25519-sign-readable` (Phantom, ed25519) | listée, **préparée (staged), non activée** | non active |
| Clé secp256k1 de 33 octets | signe le condensé | signe le condensé |

Lisez vous-même les commutateurs :

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

Le 20 décembre 2026, le testnet a répondu `aa-eth-sign-typed` : `enabled: true, staged: false`, et `aa-ed25519-sign-readable` : `enabled: false, staged: true`. La liste du mainnet ne contenait pas encore `aa-eth-sign-typed`, ce qui correspond à l'état avant la mise à niveau.

## Quelle forme une clé signe-t-elle ?

| Clé liée | Forme |
| --- | --- |
| Adresse Ethereum de 20 octets (MetaMask) | texte lisible avec `personal_sign`, ou données typées EIP-712 avec `eth_signTypedData_v4` ; jamais le condensé brut |
| ed25519 (Phantom) | le condensé brut aujourd'hui. Le texte lisible pour ed25519 (`signMessage` sur le texte UTF-8) est intégré à la v3.3.0 mais son commutateur est préparé (staged), il n'est donc pas actif. |
| secp256k1 de 33 octets | le condensé brut |

Le message de liaison de clé (« QoreChain authenticator link v1 », voir [Account Abstraction](/developer-guide/account-abstraction#link-text)) était déjà lisible et ne change pas.

## Demander au réseau quelle forme il attend

Un portefeuille ou une dApp ne doit pas deviner. `resolveAuthorizationForm` dans `@qorechain/sdk` (0.16.1) lit les fonctionnalités de protocole et répond `"readable"` ou `"digest"` pour une clé. Il lève `ProtocolFeaturesUnavailableError` si le réseau ne peut pas être interrogé.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

Sortie de ces trois appels sur le testnet, le 20 décembre 2026 : `readable`, `digest`, `digest`. Les constructeurs de portefeuille (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) acceptent une option `rest` et interrogent pour vous, ou un `authorizationForm: "readable" | "digest"` explicite.

## Le texte lisible

Les lignes sont jointes par un seul `\n`, sans saut de ligne final, en UTF-8 :

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

Le condensé est celui que la chaîne a toujours vérifié (il lie la chaîne, le compte, la clé, les données d'appel complètes et le nonce). Les lignes de détail sont ce que le portefeuille affiche. La chaîne reconstruit le texte à partir du message et vérifie la signature sur celui-ci ; chaque valeur doit donc correspondre exactement au message.

| Voie (message) | `action` | Lignes de détail |
| --- | --- | --- |
| Native (`MsgExecuteCosmos`) | `send` | `to`, `amount` (chaîne de pièces canonique), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, ou `evm deploy` lorsque `to` est vide | `to` (l'adresse 0x, ou `none (contract creation)`), `value` sous la forme `<QOR> QOR (<wei> wei)`, `data` (`none`, ou `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

La clé MetaMask le signe avec `personal_sign` (EIP-191 sur le texte), signature de 65 octets.

### Forme EIP-712

Les mêmes champs sous forme de données typées pour `eth_signTypedData_v4` :

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "name", "type": "string" },
      { "name": "version", "type": "string" }
    ],
    "QoreChainAuthorization": [
      { "name": "action", "type": "string" },
      { "name": "chain", "type": "string" },
      { "name": "account", "type": "string" },
      { "name": "details", "type": "string" },
      { "name": "digest", "type": "bytes32" }
    ]
  },
  "primaryType": "QoreChainAuthorization",
  "domain": { "name": "QoreChain", "version": "1" },
  "message": {
    "action": "send",
    "chain": "qorechain-diana",
    "account": "qor1...",
    "details": "to: qor1...\namount: 1500000uqor\nnonce: 4",
    "digest": "0x..."
  }
}
```

`details` correspond aux lignes de détail jointes par `\n`. Le domaine n'a pas de `chainId`, donc MetaMask le signe sur n'importe quel réseau auquel il est connecté ; l'identifiant de chaîne est un champ du message.

## Exemple pratique : construire le texte d'un envoi

Ce script construit le texte d'un envoi `MsgExecuteCosmos`. Il ne demande ni signature ni fonds. Il utilise `authorizationText` et les fonctions d'aide de vue de `@qorechain/sdk` 0.16.1.

```ts
import { authorizationText, cosmosAuthorizationView, cosmosAuthSignBytes } from "@qorechain/sdk";

const chainId = "qorechain-diana";
const account = "qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"; // the account the key is linked to
const pubkey = new Uint8Array(20).fill(0xab);                   // the linked 20-byte address
const to = "qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q";

const digest = cosmosAuthSignBytes({ chainId, account, pubkey, to, amount: "1500000uqor", nonce: 4 });
const view = cosmosAuthorizationView({ to, amount: "1500000uqor", nonce: 4 });
console.log(authorizationText({ view, chainId, account, digest }));
```

Sortie réelle (exécutée le 20 décembre 2026), exactement ce que MetaMask montre à l'utilisateur :

```text
QoreChain authorization v1
action: send
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q
amount: 1500000uqor
nonce: 4
digest: 0x175676412947958b4b4a1cdd8a31e7285a0f115a31021053e36673b627b5f68d
```

Pour un envoi EVM de 1.5 QOR (`evmAuthorizationView` avec `evmAuthSignBytesV2`, limite de gaz 100000, nonce 0, sans données d'appel), le texte est :

```text
QoreChain authorization v1
action: evm call
chain: qorechain-diana
account: qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp
to: 0x00000000000000000000000000000000000000c1
value: 1.5 QOR (1500000000000000000 wei)
data: none
gas limit: 100000
nonce: 0
digest: 0x07ad48e0435ed93d50de5598df10adcdf5490a3ec25d577599587edfd1f019f7
```

## Signer et envoyer

1. Lisez la séquence de la clé : `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. Demandez au réseau la forme (`resolveAuthorizationForm`).
3. Construisez le condensé, puis le texte (ou les données typées) à partir des mêmes valeurs, et affichez-le.
4. Signez avec le portefeuille et placez la signature dans le message. Avec le SDK, `buildMetaMaskExecuteCosmos` et `buildMetaMaskExecuteEvm` réalisent les étapes 2 à 4 avec `personal_sign` ; pour EIP-712, signez vous-même les données typées et passez la signature à `executeCosmosMsg` ou `executeEvmMsg`.
5. Un relayeur enveloppe le message dans sa propre transaction signée en hybride et la diffuse. Voir [Account Abstraction](/developer-guide/account-abstraction#execute-messages).

Prise en charge côté client, telle que rapportée par la version du SDK (non exécutée pour cette page, sauf les fonctions d'aide TypeScript ci-dessus) : `@qorechain/sdk` 0.16.1 et `@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) signent la forme lisible ; les autres SDK ont des constructeurs de texte et une vérification de lisibilité (Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable` ; Go `authenticator.AuthorizationIsReadable` ; Rust `authorization::authorization_is_readable` ; Java `Authorization.isReadable`).

## Nonce par clé

Le `nonce` est la **séquence d'authentificateur de la clé liée** pour le compte, tenue par le module. Ce n'est **pas** le nonce EVM du compte (`eth_getTransactionCount`) ni la séquence de compte Cosmos. Il commence à 0 et avance à chaque autorisation acceptée, y compris une autorisation qui échoue après l'acceptation de la signature. Lisez-le depuis `auth_nonce` avant chaque signature.

## Erreurs

Codespace `abstractaccount` :

| Code | Signification | Que faire |
| --- | --- | --- |
| `5` | Limite de dépense dépassée | Attendre le prochain jour UTC, ou relever la règle |
| `6` | Authentificateur expiré | Lier de nouveau la clé |
| `8` | Règle de dépense invalide | Corriger la règle |
| `9` | Module désactivé (mainnet) | Les clés liées ne sont pas disponibles sur ce réseau |
| `10` | Permission refusée | La clé n'a pas la permission, ou le message est un message de gestion de clés |
| `11` | Liaison de rejeu non concordante | Nonce périmé, **ou** signature sur le condensé brut alors que la forme lisible est requise. Relire le nonce, interroger `resolveAuthorizationForm`, signer de nouveau |
| `21` | Le coupe-circuit a arrêté le message | Attendre qu'il soit levé |

Un échec survenant après l'acceptation de la signature revient avec le code 0, `success=false` et l'événement `abstractaccount_execution_failed`. Voir [Account Abstraction](/developer-guide/account-abstraction#link-execution-result).

## Ce qui a été testé

Exécuté sur le testnet (`qorechain-diana`, v3.3.0) le 20 décembre 2026 avec `@qorechain/sdk` 0.16.1 et un portefeuille `ethers` jetable comme clé de type MetaMask. Le propriétaire du compte faisait aussi office de relayeur. La clé liée avait les permissions `send` et `evm`, une expiration de 3 heures, et une règle de dépense (1,000,000 uqor par transaction, 5,000,000 uqor par jour, `uqor` uniquement). Chaque clé a été liée avec `linkAuthenticatorMsgs`.

| Étape | Résultat |
| --- | --- |
| Configuration du module, liste des fonctionnalités de protocole, `resolveAuthorizationForm`, constructeur de texte | comme montré ci-dessus |
| Lier la clé (règle et authentificateur dans une seule transaction signée par le propriétaire) | code 0, hauteur 12,210,309, hash `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`, signature sur le **condensé brut** (nonce 0) | refusé pendant la simulation, avant tout bloc : `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. L'erreur porte le texte enregistré pour `abstractaccount` code 11. Le nonce de la clé est resté à 0. |
| `MsgExecuteCosmos`, texte lisible avec `personal_sign` (nonce 0, 1000 uqor) | code 0, `success: true`, hauteur 12,210,312, hash `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`, données typées EIP-712 (nonce 1, 1000 uqor) | code 0, `success: true`, hauteur 12,210,314, hash `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`, texte lisible (nonce 2, 0.000001 QOR, limite de gaz 100000) | code 0, `success: true`, 21,000 de gaz EVM, hauteur 12,210,317, hash `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

Le nonce de la clé valait 0, 1, 2 puis 3 après les trois exécutions acceptées, et n'a pas bougé sur le condensé refusé. Cela confirme qu'il s'agit de la séquence par clé et non du nonce EVM.

**Non testé :** la voie EVM avec EIP-712 (seule la voie Cosmos a été exécutée avec des données typées), un compte relayeur distinct (propriétaire et relayeur étaient le même compte), la révocation de la clé (elle expire après 3 heures), et la forme lisible ed25519, qui n'est pas active. Les fonctions d'aide Python, Go, Rust et Java n'ont pas été exécutées.
