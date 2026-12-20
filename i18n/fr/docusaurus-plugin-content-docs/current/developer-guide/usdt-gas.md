---
slug: /developer-guide/usdt-gas
title: "Payer le gas en USDT"
sidebar_label: Payer le gas en USDT
---

# Payer le gas en USDT {#usdt-gas}

QoreChain peut accepter des frais dans un token listé autre que le QOR. La chaîne prend ce token, et la valeur en QOR de celui-ci règle les frais. Le mécanisme est le module d'abstraction du gas. Pour l'USDT, il est installé dans la v3.3.0 et **désactivé**.

:::caution Statut
**Le paiement du gas en USDT est intégré à la v3.3.0 et s'ouvre sur le mainnet pas à pas par la gouvernance.** Il n'est pas actif sur le mainnet. Sur le testnet, le mécanisme est actif mais l'USDT n'est pas listé, donc seul `uqor` est accepté (lu le 20 décembre 2026). L'USDT ne peut être listé qu'après que la gouvernance a listé le token et alimenté le tampon de conversion.
:::

## Fonctionnement {#how}

1. La transaction porte des frais d'exactement une pièce. Si son denom est `uqor`, le chemin normal des frais s'applique. S'il s'agit d'un autre denom, le chemin de conversion s'applique.
2. Le token doit figurer sur la liste, fixée par la gouvernance, des tokens de frais acceptés. Sinon, la transaction est refusée.
3. La chaîne évalue les frais en QOR avec un taux fixé par la gouvernance, soit un taux fixe qui expire à une hauteur donnée, soit un prix tiré d'un pool QoreChain. Une petite marge fixée par la gouvernance s'applique, et des frais convertis doivent couvrir le même prix minimal du gas que des frais en QOR.
4. Le token de frais va dans un tampon du module (le float). Le float verse la valeur en QOR au collecteur de frais. La gouvernance doit alimenter le float, et la transaction est refusée si le float ne peut pas payer.
5. La transaction exige toujours la signature post-quantique hybride, comme toute transaction de la voie native. Voir [Signature post-quantique](/developer-guide/post-quantum-signing).

C'est une fonctionnalité de la voie native (transaction Cosmos). Les portefeuilles qui n'envoient que des transactions EVM ne l'utilisent pas.

## Lire l'état {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (base testnet `https://api-testnet.qore.host`) :

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

Ce que le testnet a répondu le 20 décembre 2026 :

- `config` : `enabled` vaut `true`, et les tokens acceptés ne contiennent que `uqor`.
- `conversion_rate?denom=uqor` : taux `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT` : `usable: false`, raison `not accepted for fee payment`.
- `float` : un solde de 5 `uqor`.

Un portefeuille doit d'abord lire `conversion_rate`. `usable` indique si le token peut payer des frais maintenant, et `reason` dit pourquoi non.

## Exemple lorsque la gouvernance l'active {#example}

:::note Exemple non testé
L'USDT n'est listé sur aucun réseau pour l'instant, cet exemple n'a donc pas été exécuté. Le denom et le montant sont des illustrations. Utilisez le denom que la gouvernance liste et le taux que la requête renvoie.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Estimez le gas par simulation, puis choisissez des frais dans le token listé qui couvrent le minimum en QOR après conversion, avec une certaine marge.

## Limites {#limits}

- Désactivé sur le mainnet et non listé sur le testnet. Rien de tout cela n'est utilisable aujourd'hui.
- Quel USDT est accepté est un choix de gouvernance. Des USDT issus de routes de bridge différentes seraient des denoms différents, pas un seul token fongible.
- Si le tampon est vide ou si le taux est inutilisable, une transaction payée en USDT est refusée. Gardez un peu de QOR pour les frais.

Voir aussi : [Bridge QCB](/developer-guide/qcb-bridge), [Paramètres de la chaîne](/appendix/chain-parameters).
