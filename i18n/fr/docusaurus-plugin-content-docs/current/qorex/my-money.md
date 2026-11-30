---
slug: /qorex/my-money
title: "Mon argent"
sidebar_label: Mon argent
---

# Mon argent

**Mon argent** est un espace de l'application QoreX (iPhone et Android, à partir de la **1.2.6**) pour planifier ce que vous faites de vos fonds : objectifs d'épargne, un calendrier de ce qui se débloque et de ce qui arrive à échéance, des rappels de paiement, le partage d'une dépense, un résumé mensuel, des portefeuilles suivis, des alertes et une aide pour un paiement qui n'apparaît pas. Ouvrez-le depuis les **Réglages**, ou depuis la carte **Mon argent** sous vos actifs sur l'écran d'accueil. Les extensions de navigateur et Safari ne l'ont pas.

## Innovations {#innovations}

- **Une planification qui reste sur le téléphone.** Les objectifs, les rappels et les résumés sont conservés sur votre appareil. Aucun serveur n'apprend vos objectifs, ni quand et qui vous comptez payer.
- **Des objectifs qui ne déplacent jamais de fonds.** Un objectif d'épargne est une étiquette sur un solde que vous détenez déjà. QoreX vous avertit avant qu'un paiement n'utilise de l'argent mis de côté.
- **Des rappels qui ne peuvent pas payer d'eux-mêmes.** Un rappel ne fait que remplir le formulaire d'envoi. Vous vérifiez le paiement et le confirmez avec votre biométrie, comme pour tout autre envoi.
- **« Payé » veut dire que la chaîne le dit.** Un rappel ou une part d'un partage n'est compté comme payé que lorsque QoreX trouve le paiement correspondant sur la chaîne.
- **Des rappels programmés par le téléphone lui-même.** Aucun serveur de notifications push n'intervient, et une alerte n'affiche jamais de montant ni d'adresse sur l'écran verrouillé.
- **D'autres portefeuilles sans leurs clés.** Vous pouvez suivre une adresse et voir son solde. QoreX ne détient aucune clé pour elle et ne peut pas envoyer depuis cette adresse.
- **Des vérifications fixes pour un paiement introuvable.** L'écran d'aide pose quelques questions, lit le réseau et donne une réponse claire. Ce n'est pas un assistant IA.

## Comment l'utiliser {#how-to-use}

### Objectifs d'épargne {#goals}

Créez un objectif avec un nom, un actif de votre portefeuille, un montant cible et, si vous le souhaitez, une date. **Mettre de côté** et **Reprendre** ne modifient que l'étiquette : l'argent reste sur votre compte et peut toujours être envoyé. La progression ne compte pas plus que votre solde réel, et QoreX vous le dit quand le solde contient moins que ce que vous avez mis de côté. Quand un paiement utiliserait de l'argent mis de côté, l'écran de vérification de l'envoi nomme les objectifs concernés. Il ne bloque pas le paiement.

### Calendrier de l'argent {#calendar}

Les trois prochains mois, jour par jour : les déstakings qui se terminent, les verrouillages de stake qui prennent fin, les déblocages de vesting, vos rappels de paiement et les dates des objectifs. Un déstaking sans date d'achèvement connue est listé comme **Date encore inconnue**. Si quelque chose n'a pas pu être lu sur le réseau, le calendrier indique que des éléments peuvent manquer.

### Rappels de paiement {#reminders}

Programmez un paiement vers une adresse `qor1…` ou un @handle : une fois, chaque semaine ou chaque mois, à l'heure que vous choisissez. Un jour du mois qu'un mois court n'a pas tombe le dernier jour de ce mois. Quand un paiement arrive à échéance :

- **Payer maintenant** remplit le formulaire d'envoi. Vous vérifiez et confirmez vous-même.
- **Je l'ai payé** ne le marque comme payé que lorsque votre historique montre un paiement correspondant.
- Vous pouvez aussi en passer un, mettre le rappel en pause ou le supprimer. Au maximum trois paiements manqués sont proposés.

QoreX ne paie jamais de lui-même.

### Partager une dépense {#split}

Saisissez ce que vous avez payé et qui partage la dépense, à parts égales ou personnalisées, avec ou sans une part pour vous. Après une seule demande biométrique, QoreX crée pour chaque personne un lien de [demande de paiement](/qorex/send-and-receive#payment-requests) signée en QOR. Un lien ne quitte votre téléphone que lorsque vous le partagez. **Vérifier les paiements** lit la chaîne pour voir qui a payé.

### Résumé mensuel {#summary}

Pour le compte utilisé : ce que vous avez reçu et envoyé, les frais payés, les récompenses de staking, ce que vous avez mis en staking, le nombre de transactions et celles qui ont échoué (une transaction échouée coûte tout de même ses frais). Le résumé couvre **uniquement QoreChain** et lit jusqu'à 300 entrées d'historique. Si l'historique ne remonte pas jusqu'au début d'un mois, ce mois est marqué comme incomplet.

### Portefeuilles suivis {#watched}

Ajoutez une adresse pour voir son solde sans importer de clé : une adresse `qor1…`, une adresse `0x…` sur les réseaux EVM inclus dans QoreX, une adresse Solana, ou une adresse Cosmos Hub, Osmosis ou Celestia. Vous voyez la monnaie propre du réseau et les jetons inclus dans QoreX. Un solde qui ne peut pas être lu est affiché comme non disponible, jamais comme zéro.

### Alertes {#alerts}

Activez ou désactivez chaque type : fonds débloqués, rappels de paiement et dates des objectifs (la veille). Votre téléphone les programme lui-même. Un iPhone en conserve jusqu'à 60 à la fois. Sur Android, une alerte peut arriver en retard, et QoreX les reprogramme après le redémarrage du téléphone, grâce à l'autorisation de s'exécuter au démarrage. Les alertes pour les QOR entrants sont les [notifications push](/qorex/send-and-receive#home-extras), qui sont distinctes.

### Aide pour un paiement {#payment-help}

Choisissez **J'ai envoyé de l'argent et la personne ne le voit pas** ou **J'attends de l'argent et je ne le vois pas**. Indiquez le hash de la transaction ou choisissez un paiement récent, ainsi que l'adresse qui vous a été donnée si vous l'avez. QoreX vérifie le réseau et dit ce qu'il a trouvé, par exemple que le paiement est passé, qu'il est allé à une autre adresse, qu'il a échoué (avec la raison), qu'il n'est pas encore sur la chaîne ou qu'il n'a pas pu être lu, avec un lien vers l'explorateur.

## Ce qui est lu sur le réseau {#data}

Mon argent n'ajoute aucun serveur propre. Le calendrier, le résumé, les vérifications de partage et l'aide pour un paiement lisent les points de terminaison QoreChain que l'application utilise déjà. Une adresse suivie est envoyée au service public de son réseau pour lire son solde, comme le sont vos propres adresses. Un @handle dans un rappel est recherché dans le registre des @handles. Voir [Ce que QoreX envoie sur le réseau](/qorex/overview#data-and-privacy).

## Comment y accéder et où il est publié {#how-to-access}

Mon argent fait partie de l'application gratuite QoreX, version 1.2.6 et ultérieure, disponible sur l'App Store et Google Play. Voir [Quelle version est en ligne et où](/qorex/overview#versions).

## Limites {#limits}

- Application uniquement. Les extensions de navigateur et Safari n'ont pas Mon argent.
- Un objectif d'épargne ne verrouille ni ne déplace de fonds.
- Les rappels ne paient rien. Si vous n'ouvrez pas et ne confirmez pas un paiement, rien n'est envoyé.
- Le résumé mensuel n'inclut pas les autres réseaux.
- Les objectifs, les rappels et les portefeuilles suivis sont conservés sur l'appareil. Votre phrase de récupération ne les restaure pas.
- Retirer le portefeuille actif ou supprimer le compte efface ses rappels du téléphone.
