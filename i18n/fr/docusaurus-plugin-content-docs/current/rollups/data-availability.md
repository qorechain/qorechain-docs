---
slug: /rollups/data-availability
title: Disponibilité des données
sidebar_label: Disponibilité des données
sidebar_position: 4
---

# Disponibilité des données

La disponibilité des données (DA) est la garantie que les données de transaction qui sous-tendent l'état d'un rollup sont publiées quelque part où tout le monde peut les lire — de sorte que chacun puisse reconstruire et vérifier indépendamment l'état du rollup. Le RDK définit trois backends DA ; aujourd'hui, seul `native` est implémenté.

| Backend | De quoi il s'agit | Statut |
| ------- | ---------- | ------ |
| **`native`** | Stockage de blobs on-chain au sein de QoreChain lui-même | Implémenté ; à partir de la v3.2.8, les données sont publiées avec `MsgPostRollupData` (voir ci-dessous) |
| **`celestia`** | Disponibilité des données via IBC vers Celestia, une couche DA modulaire dédiée | Non implémenté |
| **`both`** | Native et Celestia ensemble, pour la redondance | Se comporte exactement comme `native` aujourd'hui |

:::caution Capacité à un stade précoce
Aucun rollup n'a encore été créé sur le mainnet (le testnet a des rollups ; vérifié le 11 décembre 2026), et les backends DA ne sont que partiellement implémentés. Le statut de chaque backend est indiqué ci-dessous ; validez sur le testnet **`qorechain-diana`** avant de vous appuyer sur l'un d'entre eux.
:::

---

## DA native (stockage de blobs on-chain)

La DA native est le stockage de blobs on-chain à l'intérieur de `x/rdk` : chaque blob est identifié par l'ID du rollup et l'index du blob, porte un **engagement SHAKE-256** de ses octets, et est élagué après la fenêtre de rétention tandis que son engagement est conservé.

:::note Publication de données (v3.2.8 et ultérieur)
À partir de la version v3.2.8 (sur le testnet depuis le 12 novembre 2026, sur le mainnet depuis le 18 novembre 2026), les données sont publiées avec `MsgPostRollupData` (`tx rdk post-data`). Les octets restent dans la transaction, et la chaîne conserve un engagement SHA-256 sous la prochaine séquence d'inbox du rollup. Un lot d'un rollup à DA native qui n'est pas based peut désigner une publication conservée avec un `data_hash` égal à ce SHA-256 ; un lot d'un rollup based porte le hash de la plage d'inbox. Sinon, laissez `data_hash` vide. Voir [Publier des données de rollup](/rollups/rdk-v328#posting-data).

Avant la v3.2.8, il n'existait aucun message de transaction pour publier des données ; un lot sur un rollup `native` ou `both` devait donc laisser `data_hash` vide. La vérification `dataHashError` du RDK et les modèles à partir de la 0.6.1 suivent cette ancienne règle.
:::

Concepts clés :

* **Blobs.** Un blob est associé à un identifiant de rollup et à un index de blob.
* **Engagements.** Chaque blob porte un engagement SHAKE-256 de 32 octets de ses données, de sorte qu'un blob puisse être vérifié par rapport à ce qui a été validé, sans avoir à faire confiance à celui qui le stocke. (L'assistant TypeScript `buildDaBlob()` calculait un hash SHA-256 dans la 0.6.2 et les versions antérieures, de sorte que son `dataHash` ne correspondait pas à l'engagement de la chaîne ; à partir de la 0.7.0, son engagement est le SHAKE-256 de la chaîne.)
* **Espaces de noms.** Les blobs peuvent porter un espace de noms spécifique au rollup, ce qui maintient les données de chaque rollup logiquement séparées au sein d'un stockage partagé.
* **Rétention et élagage.** Les blobs natifs sont conservés pendant `blob_retention_blocks` (432 000 blocs — environ 24 jours avec le temps de bloc actuel du mainnet d'environ 4,8 s ; ce chiffre évolue avec le temps de bloc), puis élagués pour garder le stockage on-chain soutenable. À partir de la chaîne v3.2.8, la rétention par défaut des données publiées est de 648 000 blocs (maximum 25 920 000), et elle n'est jamais plus courte que la fenêtre de contestation. Après l'élagage, les données brutes du blob sont supprimées tandis que les métadonnées d'engagement sont conservées, de sorte que l'engagement historique reste vérifiable même si les octets ne sont plus stockés on-chain.

La taille maximale des blobs et la fenêtre de rétention sont régies par les paramètres du module en direct. Interrogez-les avant de concevoir autour d'une limite spécifique :

```bash
qorechaind query rdk config
```

Les métadonnées d'un blob (pas ses octets) sont lisibles via REST à l'adresse `/qorechain/rdk/v1/blob/{rollup_id}/{blob_index}`, que les deux réseaux servent ; elles incluent `expires_at_height`.

---

## DA Celestia (IBC vers Celestia)

La DA Celestia **n'est pas implémentée**. Un rollup dont le backend DA est `celestia` ne peut pas publier de données (le module renvoie une erreur). La conception prévue publie la disponibilité des données via IBC vers **Celestia**, un réseau DA modulaire dédié, tout en ancrant le règlement sur QoreChain ; aucun canal IBC n'est ouvert sur le mainnet, et les canaux ouverts sur le testnet (dix, vérifié le 11 décembre 2026) sont des canaux de transfert de tokens (`ics20-1`), et non des canaux de disponibilité des données (voir [Architecture du pont](/architecture/bridge-architecture)). Utilisez `native`.

---

## Both (redondance)

Le backend `both` est destiné à écrire à la fois sur **native et Celestia ensemble**. Aujourd'hui, `both` se comporte exactement comme `native` : seule la copie native est stockée, et la moitié Celestia est ignorée avec un avertissement consigné dans les journaux. Ne le considérez pas comme deux copies indépendantes.

---

## Choisir un backend

| Si vous voulez... | Choisissez |
| -------------- | ------ |
| L'option la plus simple, entièrement on-chain, héritant de la sécurité de QoreChain | **`native`** |
| Décharger la DA vers une couche modulaire dédiée | **`celestia`** — non implémenté |
| Une redondance entre deux stockages | **`both`** — identique à `native` aujourd'hui |

Pour savoir comment la DA s'inscrit dans le contexte plus large du règlement, voir **[Présentation des rollups](/rollups/overview)**. Pour la référence du module de plus bas niveau, voir la page **[Rollup Development Kit](/architecture/rollup-development-kit)**.
