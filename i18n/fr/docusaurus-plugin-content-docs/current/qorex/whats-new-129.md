---
slug: /qorex/whats-new-129
title: QoreX 1.2.9
sidebar_label: Nouveautés de la 1.2.9
---

# QoreX 1.2.9 {#whats-new-129}

[STORE STATUS: confirm 1.2.9 / 0.4.9 / 1.8.6 are live before publishing]

Ces changements sont dans l'application QoreX 1.2.9 (iOS et Android), l'extension 0.4.9 (Chrome et Firefox) et Safari 1.8.6. Ils accompagnent QoreChain v3.3.0.

## Clé de chiffrement ML-KEM {#kem}

Vous pouvez publier une clé de chiffrement publique ML-KEM-1024 pour votre compte, la remplacer ou la retirer. Les autres l'utilisent pour vous envoyer des données que vous seul pouvez ouvrir. Elle ne signe rien et ne peut pas déplacer de fonds. La clé est dérivée de votre phrase de récupération, il n'y a donc pas de sauvegarde séparée.

Les étapes, les écrans, les erreurs et la règle de dérivation se trouvent dans [Registre de clés ML-KEM : QoreX 1.2.9](/developer-guide/kem-keys#qorex). Le registre de clés ML-KEM est actif sur le mainnet depuis la v3.2.5 ; les comptes multisig peuvent détenir une clé KEM à partir de la v3.3.0. Les comptes Ledger et multisig n'ont pas d'écran ML-KEM dans la 1.2.9.

## Confirmation de clé en une fois {#pop}

Le réseau demande désormais une preuve de possession lors de l'enregistrement d'une clé post-quantique (voir [Enregistrement de clé](/developer-guide/key-registration)). Les nouveaux comptes la fournissent à l'enregistrement. Si votre clé post-quantique a été enregistrée avant que le réseau n'exige cette preuve, QoreX la confirme pour vous, une seule fois, juste avant votre prochaine transaction, quand le réseau active cette exigence.

* L'écran de vérification l'affiche comme une confirmation de clé en une fois avec ses frais (0.0825 QOR, 550,000 de gas fixes).
* C'est une petite transaction distincte, envoyée en premier. Ensuite, votre propre transaction part.
* Après cela, rien d'autre n'est ajouté. Les comptes déjà confirmés et les nouveaux comptes ne voient rien.
* Si la confirmation est envoyée mais n'est pas validée à temps (par exemple pendant une pause du réseau), QoreX le dit et n'envoie rien d'autre. Le prochain essai vérifie de nouveau.

## Autorisations lisibles pour les clés liées {#linked}

Quand un site demande à une clé de portefeuille liée (de type Phantom ou MetaMask, liée à un compte QoreChain) de signer un texte « QoreChain authorization v1 » ou sa forme EIP-712, QoreX montre de quoi il s'agit : une autorisation de dépense pour ce compte sur ce réseau, dans les limites de la clé, avec les détails du texte. Elle demande un second appui.

* Si le site n'a donné aucun détail (permission seule), QoreX ajoute que le site n'a pas décrit ce que cela fait.
* Si le compte n'est pas l'un des comptes de ce portefeuille, QoreX l'indique.
* Une autorisation pour un autre réseau, ou un texte qui commence comme une autorisation mais n'a pas la forme exacte, est refusé avant l'ouverture de toute fenêtre. Un condensat brut de 32 octets n'est jamais signé.

Les clés de portefeuille liées (comptes abstraits) sont désactivées sur le mainnet pour l'instant. Cette fenêtre est intégrée et s'ouvre par la gouvernance, elle ne s'applique donc pas encore au mainnet. Voir [Abstraction de compte](/developer-guide/account-abstraction).
