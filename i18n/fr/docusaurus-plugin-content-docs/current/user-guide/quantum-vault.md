---
slug: /user-guide/quantum-vault
title: Quantum Vault
sidebar_label: Quantum Vault
---

# Quantum Vault

Le Quantum Vault est un coffre-fort pour les actifs sur QoreChain. Votre compte est déjà protégé par une clé hybride post-quantique. Un coffre ajoute deux choses par-dessus cette clé : du temps et de la séparation. Les pièces d'un coffre ne partent jamais d'un coup. Chaque retrait attend un délai que vous avez choisi, pendant lequel vous (ou quiconque veille pour vous) pouvez le voir et l'annuler. Une seconde clé, hors ligne, peut geler le coffre ou transférer tout vers une adresse sûre si la clé du compte est perdue ou volée.

:::note Où c'est actif
**Testnet (`qorechain-diana`) : actif dès maintenant.** La proposition de gouvernance 75 a été adoptée le 11 décembre 2026 et la création de coffres est ouverte. Le 20 décembre 2026 à 22:34 UTC, `GET /qorechain/qvault/v1/params` sur l'API publique du testnet a renvoyé `creation_enabled: true`.

**Mainnet (`qorechain-vladi`) : intégré à la v3.3.0, ouverture sur le mainnet étape par étape par la gouvernance.** La création de coffres est fermée sur le mainnet lors de la mise à niveau et ne s'ouvre qu'après un vote de gouvernance distinct. Le 20 décembre 2026 à 22:34 UTC, avant la mise à niveau, la même route sur l'API du mainnet a répondu `501 Not Implemented`, car le module n'était pas encore dans la version en cours d'exécution. Le mainnet exécute la v3.3.0 depuis le 22 décembre 2026 (hauteur 4,881,500, proposition de gouvernance 22) et la création de coffres y est fermée (`creation_enabled` vaut `false`, lu le 22 décembre 2026). Lisez `creation_enabled` sur la route des paramètres pour connaître l'état courant.
:::

---

## Ce qui est nouveau {#innovations}

* **Deux familles post-quantiques indépendantes.** La clé du propriétaire est la clé hybride normale du compte (ML-DSA-87, un schéma à réseaux euclidiens, plus secp256k1). La clé de récupération est SLH-DSA-SHA2-128s (FIPS 205), un schéma fondé sur les fonctions de hachage qui repose sur des mathématiques différentes. Casser une famille ne suffit pas pour prendre les pièces.
* **Retraits différés que le propriétaire peut annuler.** Un retrait est d'abord une demande. Elle arrive à maturité après votre délai (de 1 heure à 30 jours, 2 jours par défaut) et ne paie alors que la destination fixée dans la demande.
* **Carnet d'adresses avec un délai plus court.** Les adresses que vous listez à l'avance peuvent utiliser un délai plus court (au moins 1 heure), avec des limites quotidiennes facultatives par actif.
* **Gel instantané.** La clé du propriétaire ou la clé de récupération peut geler le coffre immédiatement.
* **Transfert de récupération.** La clé de récupération hors ligne déplace tout en une seule étape vers une adresse de récupération fixée dans la politique lors de la création du coffre.
* **Second facteur facultatif.** Une seconde clé SLH-DSA peut être exigée pour les gros retraits (au-dessus d'un seuil que vous fixez par actif) ou pour chaque action du propriétaire.
* **Un registre auquel personne d'autre ne peut toucher.** Les pièces du coffre se trouvent dans un compte de module avec un registre par coffre. Aucun autre module, aucune voie de machine virtuelle (EVM, SVM, QoreChain Native), aucun chemin IBC, aucun appel cross-VM, aucune délégation authz et aucun transfert simple ne peut les déplacer. Les actions du propriétaire ne comptent que comme messages de premier niveau d'une transaction, jamais lorsqu'elles sont enveloppées dans un autre message ou appelées par un contrat.
* **La gouvernance ne peut pas déplacer vos pièces.** La gouvernance peut modifier des paramètres dans des limites fixes, suspendre les nouvelles demandes de retrait, et allonger le délai des éléments en attente d'au plus 7 jours par incident. Elle n'a aucun message qui déplace, déverrouille ou redirige les pièces d'un coffre, et une suspension n'arrête jamais la récupération.

---

## Comment ça marche {#how-it-works}

1. **Créer les clés.** La clé de votre compte est la clé du propriétaire. Créez la clé de récupération hors ligne avec `qorechaind tx qvault slhdsa-keygen`, et notez la sauvegarde. Ajoutez une clé de second facteur si vous le souhaitez.
2. **Créer le coffre.** Vous choisissez un niveau (Personal, Business ou Institutional), le délai de retrait, un carnet d'adresses facultatif et des limites quotidiennes, le mode de second facteur et l'adresse de récupération. Vous signez avec la clé hybride de votre compte.
3. **Déposer.** Le propriétaire (ou un déposant listé dans la politique) dépose des pièces avec un message de dépôt. Un simple transfert vers le module du coffre est refusé par la chaîne.
4. **Demander un retrait.** Vous indiquez l'actif, le montant et la destination. La chaîne enregistre un élément en attente et renvoie son `pending_id` et son `executable_at`.
5. **Attendre.** Un élément en attente n'arrive à maturité que lorsque les deux conditions sont réunies : l'heure réelle `executable_at` est passée et la hauteur de bloc `executable_height` est atteinte. Après un arrêt de la chaîne, un nombre minimal de nouveaux blocs doit encore passer avant qu'une demande puisse s'exécuter. Prévoyez le délai réel.
6. **Annuler ou laisser faire.** Si la demande est la vôtre, ne faites rien. Si elle n'est pas de vous, annulez-la ou gelez le coffre. La clé du propriétaire ou la clé de récupération peut faire l'un ou l'autre.
7. **Exécuter.** Après maturité, n'importe qui peut envoyer le message d'exécution (un observateur peut le faire pour vous). Les pièces vont à la destination fixée à l'étape 4 et nulle part ailleurs.

Quelques règles importantes :

* **Changements de politique.** Les changements plus stricts (un délai plus long, un carnet d'adresses plus petit, des limites plus basses) s'appliquent immédiatement, et un délai plus long s'applique aussi à ce qui est déjà en attente. Les changements plus souples attendent le délai du coffre, comme un retrait, et peuvent être annulés. Avec une clé de second facteur, chaque changement de politique exige sa signature.
* **La politique doit toujours définir un délai de carnet d'adresses.** Le champ de politique `allowlist_delay_seconds` doit être défini (entre le délai minimal de 3,600 secondes et `delay_seconds`) même lorsque le carnet d'adresses est vide.
* **Dégel.** La clé de récupération dégèle immédiatement. La clé du propriétaire ne dégèle qu'après le délai du coffre, afin qu'un voleur qui détient la clé du propriétaire ne puisse pas dégeler et vider rapidement.
* **Changement de propriétaire.** La clé de récupération peut lancer un changement de propriétaire. Il attend au moins 7 jours, et au moins le délai de retrait plus un jour. Le propriétaire actuel peut le voir et l'arrêter.
* **Urgence quantique.** Si une rupture de la partie classique des signatures est soupçonnée, des gardiens désignés par la gouvernance peuvent faire passer les coffres en mode uniquement post-quantique. Les actions du propriétaire exigent alors la signature du second facteur, et un coffre qui n'en a pas n'agit que par sa clé de récupération. Un basculement par un gardien prend fin de lui-même après 7 jours (un paramètre), et la gouvernance peut y mettre fin plus tôt. La clé de récupération continue de fonctionner tout au long.

Les commandes, le format du fichier de politique, les condensés de signature et les codes d'erreur se trouvent dans le [Quantum Vault CLI guide](/developer-guide/quantum-vault-cli). Les transactions sont signées en hybride comme tout autre message : voir [Post-quantum signing](/developer-guide/post-quantum-signing).

---

## Ce que chaque attaque rapporte à l'attaquant {#threats}

| Situation | Ce que l'attaquant peut faire | Ce qui l'arrête |
|---|---|---|
| La clé (propriétaire) de votre portefeuille est volée | Demander un retrait ou un changement de politique. Un retrait ou une politique plus souple attend le délai, les pièces ne peuvent donc pas être déplacées immédiatement. | Vous voyez l'élément en attente et l'annulez, vous gelez le coffre ou vous utilisez la clé de récupération. Traitez un changement de politique que vous n'avez pas fait aussi sérieusement qu'un retrait. Si vous perdez aussi la clé, la clé de récupération transfère tout vers l'adresse de récupération. |
| Votre clé de récupération est volée | Geler ou annuler. Transférer vers l'adresse de récupération fixée dans la politique, pas vers une adresse choisie par le voleur. Lancer un changement de propriétaire. | La destination du transfert a été fixée à l'avance. Vous annulez un changement de propriétaire avec votre clé de propriétaire (avec la signature du second facteur si le coffre en a un). Une clé de second facteur ajoute une barrière supplémentaire. |
| La famille à réseaux euclidiens (ML-DSA) est cassée | La clé du propriétaire pourrait être falsifiée. | Une action qui exige le second facteur (SLH-DSA) l'exige toujours, et la clé de récupération repose sur le hachage. Les délais s'appliquent toujours. |
| La famille fondée sur le hachage (SLH-DSA) est cassée | La signature de récupération ou de second facteur pourrait être falsifiée. | La clé du propriétaire appartient à une autre famille. La destination d'un transfert reste fixée dans la politique. Les délais s'appliquent toujours. |
| Une destination malveillante dans une demande | Rien après coup : la destination est fixée au moment de la demande. | Le délai vous laisse lire la destination et annuler. Un carnet d'adresses à délai plus court vous permet de pré-approuver vos propres adresses. |
| Vous perdez la clé du propriétaire | Vous ne pouvez plus agir en tant que propriétaire. | La clé de récupération transfère vers l'adresse de récupération, ou lance un changement de propriétaire vers une nouvelle clé. |
| La gouvernance | Modifier des paramètres dans des limites fixes, suspendre les nouvelles demandes, allonger les délais en attente d'au plus 7 jours par incident. | Elle n'a aucun message qui déplace, déverrouille ou redirige des pièces, et son adresse est refusée pour toute action sur un coffre. Une suspension ne bloque jamais la récupération. |
| Une dApp ou un contrat compromis | Ne peut pas agir pour vous : les actions du propriétaire ne comptent que comme messages de premier niveau, jamais via authz, un contrat, un appel cross-VM ou un autre module. | Les pièces du coffre ne peuvent être déplacées par aucun autre module ni aucune voie de VM. Une dApp peut toujours vous demander de signer une mauvaise demande ; lisez donc ce que vous signez. |

Ce tableau décrit ce que fait le protocole. Ce n'est pas une garantie qu'aucune perte n'est possible (voir [Limites](#limits)).

---

## Clés et sauvegarde {#keys}

| Clé | Nature | Où elle se trouve | Ce qu'elle fait |
|---|---|---|---|
| Clé du propriétaire | Votre compte QoreChain normal (hybride ML-DSA-87 et secp256k1) | Votre portefeuille | Crée le coffre, dépose, demande des retraits, annule, gèle, modifie la politique |
| Clé de récupération | SLH-DSA-SHA2-128s (FIPS 205), clé publique de 32 octets | Hors ligne : papier, matériel dédié, un second appareil. Jamais dans un portefeuille connecté. | Transfère tout d'un coup vers l'adresse de récupération, annule, gèle, dégèle, lance un changement de propriétaire |
| Clé de second facteur (facultative) | SLH-DSA-SHA2-128s, une clé différente de la clé de récupération | Un second appareil | Cosigne les gros retraits (ou toutes les actions du propriétaire) et chaque changement de politique |

Conseils :

* La clé de récupération est la chose à protéger le plus. Générez-la hors ligne, notez-la, et conservez la sauvegarde loin de votre portefeuille.
* Faites une seconde copie de la sauvegarde dans un autre endroit. Si vous perdez à la fois la clé du propriétaire et la clé de récupération, personne ne peut vous aider, nous y compris.
* Définissez l'adresse de récupération sur un portefeuille que vous contrôlez et qui n'est pas le compte du propriétaire, idéalement un portefeuille froid.
* Gardez la clé de récupération séparée de la clé de l'adresse de récupération.
* Testez la clé de récupération une fois juste après la création du coffre, en signant un condensé avec elle, avant d'y mettre de la vraie valeur.
* Ne collez jamais une clé de récupération ou une phrase mnémonique dans un site web, un chat ou un ticket de support.

---

## Ce que contient un coffre {#assets}

* **Aujourd'hui, le coffre contient du QOR (`uqor`).** La chaîne accepte en principe d'autres classes d'actifs (dénominations `ibc/`, `qcb/` et `erc20:`), mais seulement celles auxquelles la gouvernance a donné un prix de référence. Le 20 décembre 2026, seul `uqor` en avait un sur le testnet ; seul `uqor` peut donc y être déposé.
* L'ajout éventuel d'autres actifs, et son calendrier, est une décision de gouvernance, pas une promesse.

---

## Limites du module {#module-limits}

* Jusqu'à 20 coffres par propriétaire.
* Jusqu'à 16 éléments en attente par coffre.
* Jusqu'à 32 actifs différents par coffre.
* Délai de retrait : de 1 heure à 30 jours (2 jours par défaut). Délai de changement de propriétaire : au moins 7 jours.
* Les trois niveaux (Personal, Business, Institutional) diffèrent par les paramètres on-chain qui leur sont appliqués, par exemple le nombre d'adresses que contient le carnet d'adresses (20, 100 et 500 sur le testnet le 20 décembre 2026). Les noms de niveau sont ceux que la CLI accepte : `personal`, `business`, `institutional`. Lisez `GET /qorechain/qvault/v1/params` sur le réseau que vous utilisez pour connaître les valeurs courantes.

---

## Limites à connaître {#limits}

* **La protection prend fin quand les pièces quittent QoreChain.** Un coffre protège les pièces tant qu'elles s'y trouvent. Une fois qu'un retrait s'exécute et que les pièces vont ailleurs (un autre compte, une autre chaîne, une plateforme d'échange), le coffre ne les protège plus.
* **Perdre à la fois la clé du propriétaire et la clé de récupération fait perdre l'accès.** Il n'y a pas de réinitialisation, et personne ne peut restaurer un coffre pour vous.
* **Revues internes uniquement.** Le coffre a fait l'objet de revues internes. Il n'a pas encore eu d'audit externe.
* **Pas une assurance.** Rien ne vous indemnise en cas de perte.
* **Pas de la garde.** Vous détenez les clés. QoreChain ne détient ni ne gère vos pièces à votre place.
* Un délai ne vous protège que si quelqu'un regarde. Surveillez votre coffre (voir le guide CLI) ou utilisez un observateur.
* Bêta. Les paramètres, y compris les actifs acceptés, peuvent changer par la gouvernance.

---

## FAQ {#faq}

**Ai-je besoin d'un coffre pour être en sécurité ?**
Non. Chaque compte QoreChain utilise déjà une clé hybride post-quantique. Un coffre est destiné aux pièces que vous voulez garder plus longtemps, avec un délai et une seconde clé.

**Puis-je faire un retrait plus rapide ?**
Seulement en changeant la politique (qui attend le délai si elle assouplit), ou via le carnet d'adresses, dont le délai peut être aussi court que 1 heure. Vous ne pouvez pas sauter le délai.

**Pourquoi mon élément en attente ne s'est-il pas exécuté alors que l'heure est passée ?**
L'heure et une hauteur de bloc minimale doivent toutes deux être atteintes. Vérifiez `executable_at` et `executable_height` sur l'élément en attente et attendez le délai réel.

**Pourquoi le coffre refuse-t-il mon fichier de politique ?**
Une cause fréquente est un `allowlist_delay_seconds` manquant. Il doit être défini entre 3,600 et `delay_seconds` même avec un carnet d'adresses vide. Une autre est un délai de changement de propriétaire inférieur au délai de retrait plus un jour.

**Qui peut exécuter un retrait arrivé à maturité ?**
N'importe qui. Les pièces vont toujours uniquement à la destination fixée dans la demande.

**La gouvernance peut-elle prendre mes pièces ?**
Non. La gouvernance n'a aucun message qui déplace, déverrouille ou redirige les pièces d'un coffre. Elle peut suspendre les nouvelles demandes et allonger les délais en attente d'au plus 7 jours par incident. Une suspension ne bloque jamais la récupération.

**Un coffre me protège-t-il si la chaîne est attaquée ?**
Il protège dans les cas du [tableau des menaces](#threats). Il ne transforme pas un risque en certitude. Lisez [Limites](#limits).

**Où puis-je l'essayer ?**
Sur le testnet, avec du QOR de test. Voir le [Quantum Vault CLI guide](/developer-guide/quantum-vault-cli). Les délais sont en temps réel (une heure au minimum) ; prévoyez donc une session en conséquence.

**Est-il actif sur le mainnet ?**
Il est intégré à la v3.3.0 et s'ouvre sur le mainnet étape par étape par la gouvernance. La création est fermée lors de la mise à niveau. Vérifiez `creation_enabled` sur la route des paramètres du mainnet.
