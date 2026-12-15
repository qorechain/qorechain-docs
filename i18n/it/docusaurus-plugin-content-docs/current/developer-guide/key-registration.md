---
slug: /developer-guide/key-registration
title: Registrare e dimostrare la tua chiave post-quantistica
sidebar_label: Guida alla registrazione della chiave
---

# Registrare e dimostrare la tua chiave post-quantistica

Ogni account che invia transazioni sulla lane Cosmos ha bisogno di una chiave post-quantistica (ML-DSA-87) registrata on-chain. Questa pagina percorre ogni punto di partenza: un account nuovo, un account che ha già una chiave, un account di vesting o multisig e una chiave che non corrisponde più. Per come funziona la firma in sé, vedi [Firma post-quantistica](/developer-guide/post-quantum-signing).

:::note Quale rete fa cosa
La **prova di possesso** (una firma della nuova chiave, inviata insieme alla registrazione) è **obbligatoria sulla testnet** `qorechain-diana` (v3.3.0) e **facoltativa sulla mainnet** `qorechain-vladi` (v3.2.10). Inviala su entrambe le reti: costa circa 46.000 gas e lo stesso comando funziona ovunque.
:::

## Trova il tuo caso {#find-your-case}

Guarda prima che cosa conserva la chain per il tuo indirizzo:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Che cosa vedi | Che cosa fare |
| --- | --- |
| Nessuna chiave registrata | [Registra la tua prima chiave](#first-registration) |
| Una chiave, ed è quella che detiene il tuo wallet o il tuo file di chiave | Non c'è nulla da registrare. Se `possession_proven` è `false`, vedi [dimostrala](#prove) |
| Una chiave, ma il tuo wallet o strumento ne deriva una diversa | [La chiave non corrisponde](#mismatch) |

Registrare una seconda volta non serve mai. Una registrazione inviata per un account che ha già una chiave viene rifiutata (codice `pqc` 7, oppure 234 se è stata firmata in modo classico). Se la chiave registrata è tua, consideralo un successo e vai avanti.

## Registra la tua prima chiave {#first-registration}

Prima di iniziare, l'account ha bisogno di un saldo QOR spendibile per la commissione. Con `--gas 600000` la commissione minima è 60000 uqor (0,06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Questa prima registrazione è l'unica transazione della lane Cosmos firmata in modo classico. Da quel momento ogni transazione della lane Cosmos è firmata in modo ibrido (`qorechaind tx pqc cosign`, oppure un wallet o un SDK che lo fa per te).

**Fai il backup della chiave.** Una chiave creata con `gen-key` è casuale ed esiste solo nel suo file. Se vuoi una chiave che puoi ricostruire dal tuo mnemonico, usa `recover-key` al posto di `gen-key` nel passaggio 1 (vedi [derivazione e recupero](/developer-guide/post-quantum-signing#key-derivation)).

QoreX e gli SDK registrano per te. Negli SDK chiama `ensurePqcRegistered` (e i suoi equivalenti): non fa nulla quando la tua chiave è già registrata e allega la prova quando registra. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## Account di vesting e altri account che partono senza una chiave {#keyless}

Gli account di vesting e gli altri account che sono stati finanziati senza mai inviare una transazione non hanno una chiave registrata. **La loro prima transazione deve essere la registrazione della chiave.** Qualsiasi altra cosa viene rifiutata con il codice `pqc` 8 (o il codice 20 se portava una firma post-quantistica che nulla è in grado di verificare).

- La commissione deve provenire da monete **spendibili**. Le monete ancora bloccate da un piano di vesting non possono pagare le commissioni. Se l'intero saldo è bloccato, invia prima all'account una piccola quantità di QOR, poi registra.
- Registra prima di pianificare delega, unjail, riscossione o voto. Sulla v3.3.0 anche `MsgUnjail` richiede una chiave registrata: l'operatore di un validatore in jail registra prima, poi esegue l'unjail con una firma ibrida.

### Account multisig {#multisig}

Ogni membro del multisig registra prima **la propria** chiave dal proprio account, come sopra. Solo allora si può registrare l'insieme dei membri post-quantistici del multisig. Vedi [multisig della chain v3.2.7](/developer-guide/post-quantum-signing#v327).

## Dimostra una chiave registrata senza prova (v3.3.0, testnet) {#prove}

Le chiavi registrate senza prova continuano a funzionare. Mostrano `possession_proven: false`. Puoi dimostrarne una senza modificarla:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Il comando si rifiuta di firmare se la chiave locale non è quella registrata.

## La chiave non corrisponde {#mismatch}

Il tuo strumento deriva una chiave diversa da quella registrata, e ogni transazione ibrida fallisce (codice `pqc` 21, oppure un errore di mancata corrispondenza da un SDK). **Non registrare di nuovo.** Esegui la rotazione dalla vecchia chiave alla nuova. Devi essere in grado di produrre la vecchia chiave.

| Perché la chiave differisce | La vecchia chiave è | Come procedere |
| --- | --- | --- |
| Registrata da un vecchio strumento che derivava dal solo mnemonico | la derivazione `bridge` | Ruota con `--old-derivation bridge` (sotto) |
| Registrata da un mnemonico digitato con lettere maiuscole, spazi in più o caratteri a larghezza piena | derivata dalla frase esattamente come digitata | Usa gli helper dell'SDK qui sotto; digita la frase nello stesso modo in cui fu digitata allora |
| Registrata da un file di chiave casuale (`gen-key`) | solo in quel file | Firma con quel file. Senza di esso la chiave non può essere ricostruita |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Indica sempre tu stesso `--old-derivation` (`bridge` oppure `adapter`).

**Grafia del mnemonico.** La forma canonica di un mnemonico è formata dalle sue parole in minuscolo, separate da singoli spazi. Il `qorechaind` della v3.3.0 converte ciò che gli dai in quella forma, quindi non può ricostruire una chiave derivata da un'altra grafia. Gli SDK possono farlo, a partire da `[SDK VERSIONS]`: `detectPqcDerivation` indica quale derivazione ha prodotto la chiave registrata (`canonical`, `raw-spelling`, `legacy` o `unknown`), e `rotatePqcKeyMsgFromRawSpelling` costruisce la rotazione verso la chiave canonica.

:::warning La rotazione revoca i tuoi permessi delegati (v3.3.0)
Quando un account ruota la propria chiave post-quantistica, **ogni grant authz e ogni fee allowance che ha concesso, e ogni chiave collegata, vengono revocati nella stessa transazione** (testnet dalla v3.3.0). Annotali prima di ruotare e configurali di nuovo dopo. Ruotare non equivale a un unbonding: le monete in staking non vengono toccate.
:::

## Rifiuti e che cosa fare {#refusals}

| Rifiuto | Che cosa significa | Soluzione |
| --- | --- | --- |
| `pqc` 8 | Nessuna chiave registrata, e la transazione non ha una firma post-quantistica | [Registra prima](#first-registration) |
| `pqc` 20 | Una chiave registrata ma nessuna firma post-quantistica; oppure una firma da un account senza chiave | Firma con `cosign` o con un wallet compatibile con l'ibrido; se non c'è una chiave, registrala |
| `pqc` 21 | La firma post-quantistica non è stata verificata | Vedi [risoluzione dei problemi del codice 21](/developer-guide/post-quantum-signing#code-21); se la chiave differisce, [ruota](#mismatch) |
| `pqc` 231 | La prova di possesso manca o non è valida. Una prova di possesso mancante viene rifiutata prima di entrare in un blocco, quindi non viene addebitata alcuna commissione. Una prova non valida che arriva in un blocco viene rifiutata con il codice `pqc` 231 e la commissione viene addebitata. | Usa `register-key-v2 ... --pqc-key <name>` con la stessa chiave, sulla stessa chain e dallo stesso account; aggiorna un SDK che non invia la prova. Non reinviare la stessa transazione |
| `pqc` 7 o 234 | L'account ha già una chiave | Non c'è nulla da registrare; se la chiave differisce, [ruota](#mismatch) |
| `pqc` 232 | Questo account ha già usato quella chiave | Genera una nuova chiave; le chiavi ritirate non possono tornare |
| `abstractaccount` 11 | Una chiave di browser wallet collegata ha firmato la cosa sbagliata: un contatore obsoleto, oppure un digest nudo dove la rete chiede l'autorizzazione leggibile (testnet, chiavi MetaMask) | Leggi il contatore attuale della chiave e lascia che i builder del wallet interroghino la rete (passa `rest`), poi firma di nuovo |

## Correlati

- [Firma post-quantistica](/developer-guide/post-quantum-signing)
- [Comandi di transazione](/cli-reference/transaction-commands)
- [Account e firma PQC dell'SDK](/sdk/concepts/accounts-pqc)
