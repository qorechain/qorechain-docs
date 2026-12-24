---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault : guide pas à pas et référence de la CLI"
sidebar_label: CLI Quantum Vault
---

# Quantum Vault : guide pas à pas et référence de la CLI {#top}

Un Quantum Vault garde des pièces derrière un délai. Chaque retrait est une demande qui attend le délai que vous avez choisi, et pendant ce temps vous (ou une tour de guet) pouvez la voir et l'arrêter. Une seconde clé, conservée hors ligne, peut balayer le coffre vers une adresse fixe immédiatement. Cette page est le guide en ligne de commande : chaque commande, dans l'ordre de la vie d'un coffre, puis les requêtes, les routes REST, les messages, les événements, les codes d'erreur, le format du condensat (digest), un script de tour de guet et un tableau de dépannage.

Pour savoir ce qu'est un coffre, contre quoi il protège et contre quoi il ne protège pas, lisez d'abord la page de concept : [Quantum Vault](/user-guide/quantum-vault).

:::note Où c'est en service
- **Testnet `qorechain-diana` :** en service maintenant. La création de coffres est ouverte (ouverte par un vote de gouvernance sur le testnet). Les délais sont en temps réel, d'au moins 1 heure.
- **Mainnet `qorechain-vladi` :** intégré à la v3.3.0, ouvert progressivement sur le mainnet par la gouvernance. Lors de la mise à niveau, la création de coffres reste fermée jusqu'à ce qu'un vote de gouvernance distinct l'active.
:::

:::caution Limites, dites clairement
- Les pièces ne sont plus protégées une fois qu'elles ont quitté QoreChain. Un retrait vers une adresse que vous ne contrôlez pas, ou vers une autre chaîne, est définitif une fois exécuté.
- Perdre à la fois la clé du propriétaire et la clé de récupération fait perdre l'accès au coffre.
- Le coffre n'a fait l'objet que de revues internes. Il n'y a pas encore d'audit externe.
- Ce n'est pas une assurance, et ce n'est pas un service de garde : vous détenez les clés.
:::

## Comment cette page a été testée {#how-tested}

- **Testnet `qorechain-diana`, 20 décembre 2026 :** un cycle de vie complet d'un coffre a été exécuté avec de vrais délais (1 heure pour `delay_seconds` et `allowlist_delay_seconds`). Les hachages de transaction et les hauteurs figurent dans [l'exécution sur le testnet](#testnet-run). Les commandes se comportent de la même façon sur le mainnet une fois la création ouverte.
- **Devnet local** (build v3.3.0, délai minimal de 60 secondes, identifiant de chaîne `qorechain-vault330dev`) : les mêmes commandes, plus le démarrage et l'annulation d'une rotation de propriétaire, exécutées rapidement. Les sorties marquées « devnet » ci-dessous en proviennent.
- Non exercés : le chemin de la clé de second facteur, les commandes de gardien et une rotation de propriétaire menée à terme (l'attente est de 7 jours ou plus sur les réseaux en service). Ils sont décrits d'après l'aide des commandes et les définitions des messages.

## Avant de commencer {#before}

1. Utilisez le binaire `qorechaind` de la version publiée (il dispose du signataire post-quantique). Un build à partir du code source public ne peut pas produire la signature hybride. Voir [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. Enregistrez une fois votre clé post-quantique : [Key Registration](/developer-guide/key-registration). Sans cela, aucun message de coffre n'est accepté.
3. Alimentez le compte en QOR. La création d'un coffre et chaque demande de retrait entraînent des frais fixés par la gouvernance, payés en QOR. Lisez les valeurs actuelles dans `query qvault params` (champ `tiers`) avant de commencer ; cette page ne les répète pas.

### Signature : toute transaction de coffre est hybride {#signing}

Construisez la transaction avec `--generate-only`, puis signez-la avec `tx pqc cosign`. Le schéma utilisé pour chaque commande ci-dessous :

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

Le gas observé pour un message de coffre était d'environ 150 000 à 225 000, donc `--gas 600000` laisse de la marge. Le plancher des frais est de 0.1 uqor par unité de gas.

Avec `-b sync`, `code 0` signifie seulement que la transaction a été reçue. `qorechaind query tx <hash> --node $NODE` affiche le résultat.

Dans le reste de cette page, `SIGN` désigne ces deux étapes. Les commandes qui ne demandent aucune signature de votre compte (les commandes `query`, `slhdsa-keygen`, `slhdsa-sign`) sont simples.

:::note SDK
Le SDK TypeScript (`@qorechain/sdk` 0.16.1) n'a pas encore de messages Quantum Vault, et `@qorechain/pqc` 0.2.5 n'a pas d'aide pour le condensat de coffre. Utilisez la CLI ou REST comme indiqué ici.
:::

Les requêtes utilisent `--node` (pas `--chain-id`) :

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. Créer la clé de récupération (hors ligne) {#recovery-key}

La clé de récupération est une clé SLH-DSA-SHA2-128s (FIPS 205). Créez-la sur une machine de confiance, idéalement hors ligne, et sauvegardez-la avant de créer le coffre.

:::caution
Un fichier de clé de récupération sur le même ordinateur que le portefeuille donne à un voleur les deux clés. En usage réel, la clé de récupération doit rester hors ligne.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

La commande écrit la paire de clés dans `recovery.key` (mode 0600, 255 octets dans ce build) et n'affiche que la clé publique : 32 octets, 64 caractères hexadécimaux. Le fichier contient le secret. Ne le téléversez jamais et ne le collez nulle part. Si vous voulez une clé de second facteur, créez un second fichier, différent, de la même façon.

## 2. Le fichier de politique et create-vault {#create}

Un coffre est créé à partir d'une politique en JSON protobuf. Les clés sont en base64. Les entiers de 64 bits sont des chaînes.

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

Convertissez l'hexadécimal de la clé publique de récupération en base64 avec :

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### Champs de la politique {#policy-fields}

| Champ | Type | Signification |
| --- | --- | --- |
| `allowed_denoms` | liste de chaînes | Ce que le coffre accepte et libère. Vide : toute dénomination que le module accepte. |
| `delay_seconds` | chaîne int64 | Combien de temps attend un retrait ordinaire. |
| `allowlist` | liste d'adresses | Carnet d'adresses. Les retraits vers ces adresses attendent `allowlist_delay_seconds` à la place. |
| `allowlist_delay_seconds` | chaîne int64 | Obligatoire même quand `allowlist` est vide. Doit aller du délai minimal du module jusqu'à `delay_seconds`. |
| `daily_limits` | liste de pièces | Plafond de ce qui sort par dénomination sur une fenêtre de 24 heures, compté à l'exécution d'un retrait. Une dénomination non listée n'a pas de limite. |
| `second_factor_mode` | énumération | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` ou `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | liste de pièces | Pour le mode au-dessus du seuil : un retrait supérieur au seuil d'une dénomination, ou de n'importe quel montant d'une dénomination non listée, exige le second facteur. |
| `second_factor_pubkey` | octets base64 | Clé publique SLH-DSA-SHA2-128s (32 octets), différente de la clé de récupération. Obligatoire sauf si le mode est désactivé. |
| `recovery_pubkey` | octets base64 | Clé publique SLH-DSA-SHA2-128s (32 octets), conservée hors ligne. |
| `recovery_address` | adresse | Le seul endroit où un balayage de récupération peut envoyer. |
| `owner_rotation_delay_seconds` | chaîne int64 | Combien de temps attend une rotation de propriétaire. Doit être au moins `delay_seconds` plus 86 400, et au moins le minimum du module. |
| `depositors` | liste d'adresses | Qui peut déposer en plus du propriétaire. Vide : le propriétaire seul. En ajouter un est un assouplissement. |

Règles vérifiées à la création (les trois échecs ci-dessous ont été produits sur le devnet) :

- `allowlist_delay_seconds` hors plage, ou absent : `invalid vault policy: allowlist delay must be 60..delay seconds` (60 est le minimum du devnet ; sur le testnet le texte affiche 3600).
- Un mode de second facteur sans clé de second facteur : `invalid vault policy: a second factor mode needs a second factor key`.
- Un délai de rotation inférieur au délai de retrait plus un jour : `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

Dans ce build, ces échecs de politique reviennent avec le code 1 et ce texte (et non avec le code enregistré 7).

Le portefeuille à `recovery_address` a besoin de sa propre clé post-quantique pour déplacer quoi que ce soit qu'il reçoit. Créez cette clé à partir de sa phrase de récupération avec `tx pqc recover-key` (la phrase est lue sur stdin), et non avec `tx pqc gen-key`. `gen-key` crée une clé aléatoire qui n'existe que dans son fichier : le portefeuille ne pourrait donc pas être restauré à partir de sa phrase et les coins balayés resteraient bloqués.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

Supprimez ensuite `mnemonic.txt`. Puis enregistrez la clé si le compte n'en a pas encore (voir [Enregistrement des clés](/developer-guide/key-registration)).

### Créer {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

Résultat : code 0, et un événement `qvault_created`. Relisez l'identifiant :

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

Un nouveau coffre a `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0`, un `balance` vide. Limite par propriétaire : 20 coffres.

## 3. Déposer {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

Seul le propriétaire ou un déposant listé peut déposer. Un tiers est refusé avec le code 33 (exécution devnet : `only the owner or a depositor listed in the policy may deposit`). Un virement bancaire simple vers l'adresse du module de coffre est refusé par la chaîne ; seul `deposit` place des pièces dans un coffre.

## 4. Demander un retrait {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

Si la politique exige le second facteur, ajoutez `--second-factor-sig sf.sig` (voir les [condensats](#digest)).

La demande ne déplace pas de pièces. Elle crée un élément en attente. Lisez-le :

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

**Les identifiants d'éléments en attente sont globaux à tous les coffres**, et non numérotés par coffre : le premier élément d'un nouveau coffre sur le testnet avait l'identifiant 28. Prenez toujours l'identifiant dans `query qvault pending`. `executable_at` est un temps Unix en secondes. `executable_height` est une hauteur de bloc. **Les deux doivent être dépassés** avant que l'élément s'exécute. La règle de hauteur est le délai divisé par un plancher de temps par bloc (5 secondes par défaut, `seconds_per_block_floor` dans les paramètres), si bien qu'une chaîne qui tourne vite ne peut pas raccourcir l'attente.

## 5. Exécuter (n'importe qui peut) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

Avant que l'élément soit arrivé à maturité, cela est refusé avec le code 12 (exécution devnet) :

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

Une fois que `executable_at` et `executable_height` sont tous deux dépassés, n'importe quel compte peut exécuter. Les pièces vont à la destination. Un `query qvault vault 1` ultérieur montre le solde réduit. L'identifiant de l'élément et celui du coffre doivent correspondre : une mauvaise paire donne le code 11. Que n'importe qui puisse exécuter est voulu : une tour de guet peut faire l'étape finale à votre place.

## 6. Annuler {#cancel}

Le propriétaire annule avec la clé du propriétaire :

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

N'importe qui peut annuler avec une signature de récupération. Obtenez le condensat, signez-le hors ligne, puis soumettez avec n'importe quel compte :

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

Ensuite, `query qvault vault 1` montre `recovery_nonce: 1`. Une signature n'est utilisable qu'une fois. La soumettre de nouveau échoue (dans l'exécution devnet l'élément avait déjà disparu : code 11, `pending item not found`).

## 7. Geler et dégeler {#freeze}

```bash
SIGN qvault freeze 1
```

Un coffre gelé (`VAULT_STATUS_FROZEN`) n'exécute rien. Une nouvelle demande de retrait pendant le gel est refusée avec le code 10 (`the vault is frozen: vault status does not allow this action`).

Il y a deux façons d'en sortir :

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

Les deux chemins ont été exécutés sur le devnet : après (a) le statut est revenu à `VAULT_STATUS_ACTIVE` quand l'élément s'est exécuté, après (b) immédiatement.

## 8. Mettre à jour la politique {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- **Un durcissement s'applique immédiatement.** Par exemple, un délai de retrait plus long. L'exécution devnet a porté le délai de 60 à 120 secondes, avec le délai de rotation relevé pour respecter la règle du jour, et le `query qvault vault 1` suivant a montré les nouvelles valeurs.
- **Un assouplissement attend.** Rabaisser le délai a créé un élément en attente de type `PENDING_KIND_POLICY_CHANGE`. Il ne s'est exécuté qu'après l'écoulement du délai en vigueur (l'ancien, plus long) : un `execute` trop tôt a donné le code 12, celui arrivé à maturité a fonctionné. Le délai en vigueur s'applique toujours, compté depuis la demande.
- Ajouter un déposant est un assouplissement. Un changement de second facteur exige la signature du second facteur (`--second-factor-sig`) quand le coffre a cette clé.

## 9. Rotation du propriétaire {#rotate-owner}

Une rotation transfère le coffre à un nouveau propriétaire. Elle est démarrée avec la **clé de récupération**, et non la clé du propriétaire, et elle attend `owner_rotation_delay_seconds` de la politique (au moins 7 jours sur les réseaux en service ; toujours au moins le délai de retrait plus un jour).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

Le propriétaire actuel peut l'arrêter pendant l'attente, avec la seule clé du propriétaire (ou avec le second facteur quand le coffre en a un) : `SIGN qvault cancel 1 <pending-id>`. Si un retrait du propriétaire arrivé à maturité au plus tard au moment de la rotation est encore en attente, la rotation est refusée avec le code 34 jusqu'à ce que ce retrait soit exécuté.

Sur le devnet (délai de rotation 86 460 secondes), le démarrage et l'annulation par le propriétaire ont été exécutés : l'élément en attente était de type `PENDING_KIND_OWNER_ROTATION` et `executable_at` était environ 86 400 secondes plus loin. La rotation menée à terme (une attente de 7 jours ou plus sur les réseaux en service) n'a pas été exécutée sur le testnet ; elle est décrite ici d'après l'aide de la commande.

## 10. Récupérer (tout balayer maintenant) {#recover}

La clé de récupération balaie immédiatement toutes les pièces du coffre vers `recovery_address` et annule tout ce qui est en attente. Utilisez-la quand la clé du propriétaire peut être compromise.

Avant de balayer, vérifiez que le portefeuille à `recovery_address` possède une clé post-quantique que vous pouvez restaurer à partir de sa phrase : voir [champs de la politique](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

N'importe quel compte peut soumettre la transaction ; c'est la signature qui l'autorise. Sur le devnet, le solde du coffre est passé à `[]`, l'adresse de récupération a reçu la totalité du solde, `recovery_nonce` est passé de 3 à 4, et un événement `qvault_recover_sweep` a été émis. Soumettre de nouveau la même signature a échoué avec le code 8, `recovery signature does not verify: invalid SLH-DSA signature`.

Les signatures de récupération peuvent être produites à l'avance et conservées : elles lient le `recovery_nonce` du coffre, et rien de ce que fait la seule clé du propriétaire ne modifie ce nonce. La signature reste valable jusqu'à ce qu'une signature de la clé de récupération soit consommée.

## 11. Régler les frais et fermer {#settle-close}

Un coffre se voit facturer les frais que fixe la gouvernance. Ces deux commandes ont été exécutées sur le devnet ; les montants ne sont pas affichés ici (lisez les paramètres pour les connaître).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` constate et prélève les frais. Avec `--pay-owed`, il paie aussi depuis votre compte ce que le coffre doit encore.
- `close` ne fonctionne que sur un coffre vide sans rien en attente. Sur un coffre contenant des pièces, il est refusé avec le code 27 (`vault is not empty or has pending items`). Sur un coffre vide qui doit encore des frais, il est refusé avec le code 22 et le message vous dit d'exécuter d'abord `settle-fees --pay-owed`. Après cela, `close` a réussi et le statut est devenu `VAULT_STATUS_CLOSED`.
- Les dépôts sont refusés avec le code 22 tant que les frais dus d'un coffre sont au-delà de la période de grâce.

## 12. Requêtes {#queries}

Toutes prennent `--node` et `-o json`.

| Commande | Renvoie |
| --- | --- |
| `query qvault params` | Les paramètres du module, si le module est activé, l'extension de délai active |
| `query qvault vault 1` | Un coffre avec sa politique, son statut, son solde, `nonce`, `recovery_nonce`, `pending_count` |
| `query qvault vaults-by-owner ADDRESS` | Les coffres du propriétaire (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | Les éléments en attente d'un coffre |
| `query qvault maturing` | Les éléments en attente de tous les coffres, par maturité la plus ancienne d'abord (`--before UNIX_TIME`, `--limit`). Le flux de la tour de guet |
| `query qvault digest 1 ACTION` | Les 32 octets que signe une clé SLH-DSA (voir [le condensat](#digest)) |
| `query qvault total-held` | Ce que tous les coffres détiennent ensemble, sa valeur de référence et le plafond global |

Champs de `params` utiles à un client (testnet, lus le 20 décembre 2026) : `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30 jours), `default_delay_seconds` 172800 (2 jours), `min_owner_rotation_delay_seconds` 604800 (7 jours), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. Une dénomination n'est en outre acceptée que si la gouvernance a fixé un prix de référence pour elle ; à cette date, seule `uqor` en avait un.

## 13. Routes REST {#rest}

Chaque route ci-dessous a renvoyé des données sur le REST du testnet (`https://api-testnet.qore.host`) le 20 décembre 2026.

| Route | Équivalent de |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (pagination : `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

La route du condensat prend l'action sous forme de **numéro**, plus `recovery_key=true` là où cela s'applique, et renvoie le condensat en base64 :

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

Autres paramètres de requête : `amount`, `destination` (retrait), `pending_id` (annulation), `new_owner` (rotation), `policy_json` (changement de politique). Le base64 ci-dessus se décode en le même hexadécimal que celui affiché par la CLI pour la même demande. Numéros d'action :

| Numéro | Action | Nom CLI |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. Le condensat {#digest}

Une clé SLH-DSA ne signe jamais une transaction. Elle signe un condensat de 32 octets que la chaîne calcule pour une action sur un coffre à un nonce donné. Obtenez-le avec la requête `digest`, signez-le, et passez le fichier de signature à la commande.

- **Quelle clé.** `signer_key` dans la réponse indique si le condensat est destiné à la clé `recovery` ou à la clé `second-factor`. Pour `cancel`, `freeze` et `unfreeze`, ajoutez `--recovery-key` (REST : `recovery_key=true`) pour la clé de récupération ; sans cela vous obtenez le condensat du second facteur. `recover` et `rotate-owner` utilisent toujours la clé de récupération.
- **Ce qu'il lie.** Le condensat est un SHA-256 sur : une chaîne de domaine fixe, l'identifiant de chaîne, le rôle de la clé, l'identifiant du coffre, le nonce de la clé, le numéro d'action et la charge utile de l'action (montant et destination pour un retrait, l'identifiant de l'élément en attente pour une annulation, le nouveau propriétaire pour une rotation, la nouvelle politique pour un changement de politique). Chaque partie variable est préfixée par sa longueur. Comme l'identifiant de chaîne, le rôle, le coffre, le nonce et l'action sont tous inclus, une signature pour une action, un coffre, une chaîne ou une clé n'est jamais valable pour une autre.
- **Nonces.** La clé de récupération a son propre compteur, `recovery_nonce`. La clé de second facteur a `nonce`. Un compteur n'avance que lorsqu'une signature de cette clé est utilisée. Les actions qui n'utilisent que la clé du propriétaire n'en font avancer aucun, elles ne peuvent donc pas invalider une signature conservée.
- **Utilisez la requête.** Les encodages des charges utiles relèvent de la chaîne. Calculez le condensat avec la requête, et vérifiez que `chain_id` dans la réponse est le réseau auquel vous voulez envoyer.
- **La signature.** SLH-DSA-SHA2-128s, mode pur, contexte vide. Clé publique de 32 octets, signature de 7 856 octets. `slhdsa-sign` écrit la signature en hexadécimal : un fichier de 15 712 caractères.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. Messages et événements {#messages-events}

Les URL de type de message ont le préfixe `/qorechain.qvault.v1.` :

| Message | Envoyé par | CLI |
| --- | --- | --- |
| `MsgCreateVault` | propriétaire | `create-vault` |
| `MsgDeposit` | propriétaire ou déposant listé | `deposit` |
| `MsgRequestWithdrawal` | propriétaire | `request-withdrawal` |
| `MsgExecutePending` | n'importe qui | `execute` |
| `MsgCancelPending` | propriétaire, ou n'importe qui avec une signature de récupération | `cancel` |
| `MsgFreeze` | propriétaire, ou n'importe qui avec une signature de récupération | `freeze` |
| `MsgUnfreeze` | propriétaire (attend), ou n'importe qui avec une signature de récupération (immédiat) | `unfreeze` |
| `MsgRecoverSweep` | n'importe qui avec une signature de récupération | `recover` |
| `MsgRotateOwner` | n'importe qui avec une signature de récupération | `rotate-owner` |
| `MsgUpdatePolicy` | propriétaire | `update-policy` |
| `MsgSettleFees` | n'importe qui | `settle-fees` |
| `MsgCloseVault` | propriétaire | `close` |

Les actions du propriétaire ne comptent que comme messages de premier niveau d'une transaction. Envoyées via authz, un contrat, un appel inter-VM ou une proposition de groupe, elles sont refusées (code 6). La gouvernance dispose de messages pour les paramètres et pour retarder des éléments en attente ; aucun d'eux ne peut déplacer, débloquer ou rediriger les pièces d'un coffre.

Événements (type, puis attributs principaux). Chaque élément en attente porte son coffre, son identifiant, son type et sa maturité, si bien qu'une tour de guet peut travailler à partir des seuls événements.

| Événement | Émis quand |
| --- | --- |
| `qvault_created` | Un coffre est créé (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | Un dépôt |
| `qvault_pending_created` | Une demande attend (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | Un élément en attente est exécuté (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | Un élément en attente est annulé (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | Changements de statut |
| `qvault_recover_sweep` | Un balayage (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | Un changement de politique appliqué (`applied`) |
| `qvault_fees_charged` | Des frais ont été prélevés sur le coffre |
| `qvault_closed` | Un coffre a été fermé |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | Événements de gouvernance et de gardien |

Cherchez les événements d'une transaction avec, par exemple, `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` (cette forme a été utilisée sur le devnet).

## 16. Codes d'erreur {#errors}

Le codespace est `qvault`. Les codes ne sont jamais renumérotés. Les lignes marquées « yes » ont été produites lors des exécutions pour cette page.

| Code | Signification | Observé |
| --- | --- | --- |
| 2 | Le Quantum Vault n'est pas activé | |
| 3 | La création de coffres est désactivée | |
| 4 | Coffre introuvable | yes |
| 5 | Non autorisé pour ce coffre | yes (un tiers qui annule) |
| 6 | Les actions du propriétaire doivent être des messages de premier niveau de la transaction | |
| 7 | Politique de coffre invalide (ce build a renvoyé le code 1 avec le même texte) | code 1 |
| 8 | Signature SLH-DSA invalide | yes (signature de récupération rejouée) |
| 9 | Signature du second facteur requise | |
| 10 | Le statut du coffre n'autorise pas cette action | yes (demande pendant le gel) |
| 11 | Élément en attente introuvable | yes |
| 12 | L'élément en attente n'est pas arrivé à maturité | yes |
| 13 | Trop d'éléments en attente pour ce coffre | |
| 14 | Trop de coffres pour ce propriétaire | |
| 15 | Dénomination non acceptée par le coffre | yes |
| 16 | Plafond du coffre atteint | |
| 17 | Plafond global des coffres atteint | |
| 18 | Solde du coffre insuffisant | yes |
| 19 | Limite quotidienne atteinte | |
| 20 | Les nouvelles demandes de coffre sont suspendues | |
| 21 | Dénomination des frais non acceptée | |
| 22 | Les frais du coffre sont en retard ; les dépôts sont refusés jusqu'au paiement (bloque aussi `close`) | yes |
| 23 | Paramètres de coffre invalides | |
| 24 | Autorité de gouvernance requise | |
| 25 | Gardien requis | |
| 26 | Identifiant d'incident déjà utilisé | |
| 27 | Le coffre n'est pas vide ou a des éléments en attente | yes |
| 28 | Urgence quantique : une signature SLH-DSA est requise | |
| 29 | Demande de coffre invalide | |
| 30 | Trop de dénominations dans le coffre | |
| 31 | Transfert depuis ou vers le compte du module de coffre en dehors du module de coffre | |
| 32 | L'adresse ne peut pas recevoir de pièces de coffre (compte de module ou bloqué) | |
| 33 | Seul le propriétaire ou un déposant listé peut déposer | yes |
| 34 | Un retrait du propriétaire arrivé à maturité au plus tard à cette rotation est encore en attente | |
| 35 | L'urgence quantique est déjà activée | |
| 36 | Une urgence lancée par un gardien s'est terminée récemment | |

## 17. Une tour de guet {#watchtower}

Une tour de guet surveille vos coffres et vous prévient quand quelque chose attend, pour que vous puissiez annuler ou geler. Ce script n'utilise que les routes REST ci-dessus et la bibliothèque standard de Python. Il lit le flux `maturing`, garde les éléments de vos propres coffres, et alerte deux fois par élément : quand il apparaît pour la première fois et quand il est arrivé à maturité. Remplacez `alert()` par un message vers votre téléphone, votre messagerie instantanée ou votre courrier.

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

Lancez-le :

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

Exécution devnet (interrogation toutes les 5 secondes, un retrait de 50 QOR demandé avec un délai de 60 secondes) :

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

Contre le testnet, le même script a tourné sans problème pour une adresse sans coffre (aucune alerte, aucune erreur). Remarques :

- L'alerte est une invite à agir. Annuler ou geler demande votre clé de propriétaire (ou une signature de récupération conservée), gardez donc un moyen de signer rapidement.
- Si vous voulez aussi que la tour exécute les éléments arrivés à maturité, ajoutez un appel à `qorechaind tx qvault execute` depuis un compte approvisionné. L'exécution est ouverte à tous.
- Un élément en attente avec un long délai donne un long préavis. Interrogez assez souvent pour votre délai le plus court.

## 18. Ce qui diffère entre le testnet et un devnet local {#live-vs-local}

| | Testnet (en service) | Devnet local |
| --- | --- | --- |
| Délai minimal | 3 600 secondes | 60 secondes |
| Délai minimal de rotation du propriétaire | 604 800 secondes | 60 secondes |
| Délai par défaut | 172 800 secondes | 120 secondes |
| Identifiant de chaîne dans les condensats | `qorechain-diana` | `qorechain-vault330dev` |
| Identifiants des éléments en attente | Globaux à tous les coffres (premier élément de l'exécution : 28) | Également globaux (ils semblaient par coffre seulement parce que c'était le premier coffre) |
| Blocs | Environ 5 secondes chacun ; `executable_height` était environ 704 blocs après la demande pour un délai de 3 600 secondes | Blocs plus rapides |
| Frais de création | Des frais de création fixés par la gouvernance, payés en QOR | Même règle |
| Erreurs de politique | Code 1 avec le texte `invalid vault policy: ...` sur le build devnet ; non retesté sur le testnet | Code 1 |

Sur le mainnet, les mêmes paramètres s'appliquent une fois la création ouverte par la gouvernance. Relisez `query qvault params` pour le réseau que vous utilisez ; ne vous fiez pas aux chiffres de ce tableau.

## 19. L'exécution sur le testnet {#testnet-run}

Un coffre (id 6, niveau Personal, propriétaire un compte de test, adresse de récupération un second compte de test), politique : `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, second facteur désactivé. Exécuté le 20 décembre 2026. Les hachages sont complets ; les hauteurs sont les hauteurs de bloc.

| Étape | Hauteur | Code | Hachage de transaction |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (élément 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (élément 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (élément 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (mauvais identifiant d'élément) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` durcissement (ajout d'une limite quotidienne) : appliqué immédiatement | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` assouplissement (la retirer) : l'élément 31 attend | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` pendant le gel | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig` : immédiat | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` de nouveau | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` par le propriétaire (l'élément 32 attend) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` trop tôt | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` par le propriétaire | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (fichier de signature de 15 712 octets) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (dégel, après 1 heure) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (retrait) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (changement de politique, limite quotidienne supprimée) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` avec la même signature | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

Ce que cela montre :

- Les éléments 28, 29 et 30 sont arrivés à maturité une heure après chaque demande (`executable_at` 1797810772, 1797810778, 1797810782). Une exécution anticipée est refusée avec le code 12 (`matures at 1797810772 (height 12211642): pending item has not matured`).
- Deux des premières tentatives d'annulation ont utilisé de mauvais identifiants d'élément (1 et 2, écrits comme si les identifiants repartaient de zéro par coffre) et ont échoué avec le code 11. C'est pourquoi le tableau comporte des lignes en échec : les identifiants sont globaux.
- L'annulation par signature de récupération et le dégel par signature de récupération ont chacun fait avancer `recovery_nonce` d'un cran. Le balayage de récupération a utilisé le nonce 2 et l'a fait passer à 3 ; la même signature rejouée a donné le code 8.
- Après le balayage, le solde du coffre était vide et l'adresse de récupération détenait les pièces balayées ; puis le règlement et la fermeture ont fonctionné dans cet ordre, et le coffre s'est terminé en `VAULT_STATUS_CLOSED`.
- La rotation du propriétaire n'a pas été exécutée sur le testnet (attente de 7 jours). Sur le devnet, le démarrage par la clé de récupération et l'annulation par le propriétaire ont été exécutés.

## 20. Dépannage {#troubleshooting}

| Symptôme | Cause | Correction |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` absent ou hors plage. Il est obligatoire même avec une liste d'autorisation vide | Fixez-le entre le délai minimal du module et `delay_seconds` |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | Délai de rotation trop court pour le nouveau `delay_seconds` | Relevez `owner_rotation_delay_seconds` |
| `invalid vault policy: a second factor mode needs a second factor key` | Mode activé, `second_factor_pubkey` absent | Ajoutez la clé ou choisissez `SECOND_FACTOR_OFF` |
| Code 12 sur `execute` | Pas arrivé à maturité. `executable_at` et `executable_height` doivent tous deux être dépassés | Attendez ; lisez les deux dans `query qvault pending` |
| Code 10 | Le coffre est gelé | Dégelez (signature de récupération, ou le propriétaire et l'attente du délai) |
| Code 8 sur `recover` ou `cancel` | La signature a été faite pour un autre nonce, une autre action, un autre coffre ou une autre chaîne, ou a déjà été utilisée | Obtenez un nouveau condensat, signez-le de nouveau |
| Code 11 sur `cancel` ou `execute` | Élément déjà exécuté ou annulé | Lisez `query qvault pending` |
| Code 22 sur `deposit` ou `close` | Le coffre doit des frais | `settle-fees 1 --pay-owed` |
| Code 27 sur `close` | Le coffre détient encore des pièces ou a des éléments en attente | Retirez ou récupérez, attendez les éléments en attente, puis fermez |
| Code 33 | Déposant non autorisé | Utilisez le propriétaire, ou demandez au propriétaire d'ajouter le déposant (un assouplissement, attend le délai) |
| Code 5 | Le signataire n'est pas le propriétaire et n'a envoyé aucune signature de récupération | Envoyez depuis le compte du propriétaire, ou ajoutez `--recovery-sig` |
| Code 6 | Action de coffre enveloppée dans authz, un contrat ou un appel inter-VM | Envoyez-la comme message de premier niveau |
| `unknown flag: --chain-id` sur une commande `query qvault` | Les requêtes prennent `--node` | Retirez `--chain-id` |
| Transaction refusée avant toute vérification de coffre | Pas de clé post-quantique enregistrée, ou pas de signature hybride | Voir [Key Registration](/developer-guide/key-registration) et [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Création refusée faute de fonds | Les frais de création sont payés en QOR par le signataire | Alimentez le compte ; lisez `params` pour les frais actuels |
| La réponse REST du condensat donne une erreur `ParseInt` | La route attend le numéro de l'action, pas son nom | Utilisez `action=4`, voir [le tableau](#rest) |

Voir aussi : [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
