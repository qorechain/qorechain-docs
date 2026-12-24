---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: guida pratica e riferimento della CLI"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: guida pratica e riferimento della CLI {#top}

Un Quantum Vault custodisce le monete dietro un ritardo. Ogni prelievo è una richiesta che attende il ritardo da te scelto, e in quel tempo tu (o una watchtower) puoi vederla e fermarla. Una seconda chiave, tenuta offline, può svuotare il vault verso un indirizzo fisso in un istante. Questa pagina è la guida da riga di comando: ogni comando, nell'ordine della vita di un vault, poi le query, le route REST, i messaggi, gli eventi, i codici di errore, il formato del digest, uno script watchtower e una tabella di risoluzione dei problemi.

Per capire cos'è un vault, da cosa protegge e da cosa no, leggi prima la pagina concettuale: [Quantum Vault](/user-guide/quantum-vault).

:::note Dove è attivo
- **Testnet `qorechain-diana`:** attivo ora. La creazione di vault è aperta (aperta con un voto di governance sulla testnet). I ritardi sono in tempo reale, di almeno 1 ora.
- **Mainnet `qorechain-vladi`:** incluso in v3.3.0, in apertura sulla mainnet passo dopo passo tramite governance. Con l'upgrade, la creazione di vault resta chiusa finché un voto di governance separato la attiva.
:::

:::caution Limiti, dichiarati con chiarezza
- Le monete non sono protette dopo che hanno lasciato QoreChain. Un prelievo verso un indirizzo che non controlli, o verso un'altra chain, è definitivo una volta eseguito.
- Perdere sia la chiave del proprietario sia la chiave di recupero significa perdere l'accesso al vault.
- Il vault ha avuto solo revisioni interne. Non c'è ancora un audit esterno.
- Non è un'assicurazione e non è un servizio di custodia: le chiavi le detieni tu.
:::

## Come è stata testata questa pagina {#how-tested}

- **Testnet `qorechain-diana`, 20 dicembre 2026:** è stato eseguito un ciclo di vita completo di un vault con ritardi reali (1 ora per `delay_seconds` e `allowlist_delay_seconds`). Gli hash delle transazioni e le altezze sono in [l'esecuzione su testnet](#testnet-run). I comandi si comportano allo stesso modo sulla mainnet, una volta che la creazione vi sarà aperta.
- **Devnet locale** (build v3.3.0, ritardo minimo di 60 secondi, chain id `qorechain-vault330dev`): gli stessi comandi, più l'avvio e l'annullamento della rotazione del proprietario, eseguiti rapidamente. Gli output contrassegnati "devnet" qui sotto provengono da lì.
- Non verificati: il percorso della chiave del secondo fattore, i comandi guardian e una rotazione del proprietario completata (l'attesa è di 7 giorni o più sulle reti attive). Sono descritti a partire dall'help dei comandi e dalle definizioni dei messaggi.

## Prima di iniziare {#before}

1. Usa il binario `qorechaind` di rilascio (ha il firmatario post-quantistico). Una build dal sorgente pubblico non può produrre la firma ibrida. Vedi [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. Registra una volta la tua chiave post-quantistica: [Key Registration](/developer-guide/key-registration). Senza di essa, nessun messaggio del vault viene accettato.
3. Carica l'account con QOR. La creazione di un vault e ogni richiesta di prelievo addebitano una commissione stabilita dalla governance, pagata in QOR. Prima di iniziare leggi i valori attuali da `query qvault params` (campo `tiers`); questa pagina non li ripete.

### Firma: ogni transazione del vault è ibrida {#signing}

Costruisci la transazione con `--generate-only`, poi firmala con `tx pqc cosign`. Lo schema usato per ogni comando qui sotto:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

Il gas osservato per un messaggio del vault è stato di circa 150.000 a 225.000, quindi `--gas 600000` lascia margine. Il minimo della commissione è 0.1 uqor per unità di gas.

Con `-b sync`, `code 0` significa solo che la transazione è stata ricevuta. `qorechaind query tx <hash> --node $NODE` mostra il risultato.

Nel resto di questa pagina, `SIGN` indica questi due passaggi. I comandi che non richiedono alcuna firma del tuo account (i comandi `query`, `slhdsa-keygen`, `slhdsa-sign`) sono semplici.

:::note SDK
L'SDK TypeScript (`@qorechain/sdk` 0.16.1) non ha ancora messaggi Quantum Vault, e `@qorechain/pqc` 0.2.5 non ha un helper per il digest del vault. Usa la CLI o REST come mostrato qui.
:::

Le query usano `--node` (non `--chain-id`):

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. Crea la chiave di recupero (offline) {#recovery-key}

La chiave di recupero è una chiave SLH-DSA-SHA2-128s (FIPS 205). Creala su una macchina di cui ti fidi, idealmente offline, e fanne un backup prima di creare il vault.

:::caution
Un file della chiave di recovery sullo stesso computer del wallet dà a un ladro entrambe le chiavi. Nell'uso reale la chiave di recovery va tenuta offline.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

Il comando scrive la coppia di chiavi in `recovery.key` (modalità 0600, 255 byte in questa build) e stampa solo la chiave pubblica: 32 byte, 64 caratteri esadecimali. Il file contiene il segreto. Non caricarlo mai e non incollarlo mai da nessuna parte. Se vuoi una chiave per il secondo fattore, creane una seconda, diversa, nello stesso modo.

## 2. Il file di policy e create-vault {#create}

Un vault si crea da una policy in JSON protobuf. Le chiavi sono in base64. Gli interi a 64 bit sono stringhe.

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

Converti l'esadecimale della chiave pubblica di recupero in base64 con:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### Campi della policy {#policy-fields}

| Campo | Tipo | Significato |
| --- | --- | --- |
| `allowed_denoms` | elenco di stringhe | Cosa il vault accetta e rilascia. Vuoto: qualsiasi denom accettato dal modulo. |
| `delay_seconds` | stringa int64 | Quanto attende un prelievo ordinario. |
| `allowlist` | elenco di indirizzi | Rubrica. I prelievi verso questi indirizzi attendono invece `allowlist_delay_seconds`. |
| `allowlist_delay_seconds` | stringa int64 | Obbligatorio anche quando `allowlist` è vuoto. Deve andare dal ritardo minimo del modulo fino a `delay_seconds`. |
| `daily_limits` | elenco di monete | Tetto a ciò che esce per denom in una finestra di 24 ore, conteggiato quando un prelievo viene eseguito. Un denom non elencato non ha limite. |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` o `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | elenco di monete | Per la modalità sopra soglia: un prelievo superiore alla soglia di un denom, o di qualsiasi importo di un denom non elencato, richiede il secondo fattore. |
| `second_factor_pubkey` | byte base64 | Chiave pubblica SLH-DSA-SHA2-128s (32 byte), diversa dalla chiave di recupero. Obbligatoria a meno che la modalità sia off. |
| `recovery_pubkey` | byte base64 | Chiave pubblica SLH-DSA-SHA2-128s (32 byte), tenuta offline. |
| `recovery_address` | indirizzo | L'unico posto verso cui può inviare uno sweep di recupero. |
| `owner_rotation_delay_seconds` | stringa int64 | Quanto attende una rotazione del proprietario. Deve essere almeno `delay_seconds` più 86.400, e almeno il minimo del modulo. |
| `depositors` | elenco di indirizzi | Chi può depositare oltre al proprietario. Vuoto: solo il proprietario. Aggiungerne uno è un allentamento. |

Regole verificate alla creazione (i tre errori qui sotto sono stati prodotti sulla devnet):

- `allowlist_delay_seconds` fuori intervallo, o mancante: `invalid vault policy: allowlist delay must be 60..delay seconds` (60 è il minimo della devnet; sulla testnet il testo mostra 3600).
- Una modalità di secondo fattore senza una chiave del secondo fattore: `invalid vault policy: a second factor mode needs a second factor key`.
- Un ritardo di rotazione inferiore al ritardo di prelievo più un giorno: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

In questa build, questi errori di policy tornano con codice 1 e quel testo (non con il codice registrato 7).

Il wallet all'indirizzo `recovery_address` ha bisogno di una propria chiave post-quantistica per spostare qualsiasi cosa riceva. Crea quella chiave dalla sua frase di recupero con `tx pqc recover-key` (la frase viene letta da stdin), non con `tx pqc gen-key`. `gen-key` crea una chiave casuale che esiste solo nel suo file, quindi il wallet non potrebbe essere ripristinato dalla sua frase e i coin svuotati resterebbero bloccati.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

Poi elimina `mnemonic.txt`. Quindi registra la chiave se l'account non ne ha ancora una (vedi [Registrazione delle chiavi](/developer-guide/key-registration)).

### Creare {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

Risultato: codice 0 e un evento `qvault_created`. Rileggi l'id:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

Un nuovo vault ha `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0`, `balance` vuoto. Limite per proprietario: 20 vault.

## 3. Depositare {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

Solo il proprietario o un depositante elencato può depositare. Una terza parte viene rifiutata con il codice 33 (esecuzione su devnet: `only the owner or a depositor listed in the policy may deposit`). Un normale trasferimento bank verso l'indirizzo del modulo vault viene rifiutato dalla chain; solo `deposit` mette monete in un vault.

## 4. Richiedere un prelievo {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

Se la policy richiede il secondo fattore, aggiungi `--second-factor-sig sf.sig` (vedi [i digest](#digest)).

La richiesta non sposta monete. Crea un elemento in sospeso. Leggilo:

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

**Gli id degli elementi in sospeso sono globali per tutti i vault**, non numerati per singolo vault: il primo elemento di un nuovo vault sulla testnet aveva id 28. Prendi sempre l'id da `query qvault pending`. `executable_at` è un tempo Unix in secondi. `executable_height` è un'altezza di blocco. **Entrambi devono essere trascorsi** prima che l'elemento venga eseguito. La regola dell'altezza è il ritardo diviso per un limite minimo di tempo per blocco (5 secondi per impostazione predefinita, `seconds_per_block_floor` nei parametri), così una chain che gira veloce non può accorciare l'attesa.

## 5. Eseguire (chiunque può) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

Prima che l'elemento sia maturato, viene rifiutato con il codice 12 (esecuzione su devnet):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

Dopo che sia `executable_at` sia `executable_height` sono trascorsi, qualsiasi account può eseguire. Le monete vanno alla destinazione. Un successivo `query qvault vault 1` mostra il saldo ridotto. Sia l'id sia l'id del vault devono corrispondere: una coppia errata dà il codice 11. Il fatto che chiunque possa eseguire è voluto: una watchtower può compiere il passo finale per te.

## 6. Annullare {#cancel}

Il proprietario annulla con la chiave del proprietario:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

Chiunque può annullare con una firma di recupero. Ottieni il digest, firmalo offline, poi invia con qualsiasi account:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

Dopo di essa, `query qvault vault 1` mostra `recovery_nonce: 1`. Una firma è monouso. Inviarla di nuovo fallisce (nell'esecuzione su devnet l'elemento non c'era più: codice 11, `pending item not found`).

## 7. Congelare e scongelare {#freeze}

```bash
SIGN qvault freeze 1
```

Un vault congelato (`VAULT_STATUS_FROZEN`) non esegue nulla. Una nuova richiesta di prelievo mentre è congelato viene rifiutata con il codice 10 (`the vault is frozen: vault status does not allow this action`).

Ci sono due modi per uscirne:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

Entrambi i percorsi sono stati eseguiti sulla devnet: dopo (a) lo stato è tornato a `VAULT_STATUS_ACTIVE` quando l'elemento è stato eseguito, dopo (b) subito.

## 8. Aggiornare la policy {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- **Il rafforzamento si applica subito.** Per esempio, un ritardo di prelievo più lungo. L'esecuzione su devnet ha portato il ritardo da 60 a 120 secondi, con il ritardo di rotazione aumentato per mantenere la regola di un giorno, e il successivo `query qvault vault 1` ha mostrato i nuovi valori.
- **L'allentamento attende.** Riportare il ritardo indietro ha creato un elemento in sospeso di tipo `PENDING_KIND_POLICY_CHANGE`. È stato eseguito solo dopo che era trascorso il ritardo in vigore (quello vecchio, più lungo): un `execute` anticipato ha dato il codice 12, quello maturato ha funzionato. Si applica sempre il ritardo in vigore, contato dalla richiesta.
- Aggiungere un depositante è un allentamento. Una modifica del secondo fattore richiede la firma del secondo fattore (`--second-factor-sig`) quando il vault ha quella chiave.

## 9. Rotazione del proprietario {#rotate-owner}

Una rotazione sposta il vault a un nuovo proprietario. Si avvia con la **chiave di recupero**, non con la chiave del proprietario, e attende `owner_rotation_delay_seconds` della policy (almeno 7 giorni sulle reti attive; sempre almeno il ritardo di prelievo più un giorno).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

Il proprietario attuale può fermarla mentre attende, con la sola chiave del proprietario (o con il secondo fattore quando il vault ne ha uno): `SIGN qvault cancel 1 <pending-id>`. Se un prelievo del proprietario maturato non oltre la rotazione è ancora in sospeso, la rotazione viene rifiutata con il codice 34 finché quel prelievo non viene eseguito.

Sulla devnet (ritardo di rotazione di 86.460 secondi) sono stati eseguiti l'avvio e l'annullamento da parte del proprietario: l'elemento in sospeso aveva tipo `PENDING_KIND_OWNER_ROTATION` ed `executable_at` circa 86.400 secondi più avanti. La rotazione completata (un'attesa di 7 giorni o più sulle reti attive) non è stata eseguita sulla testnet; è descritta qui a partire dall'help dei comandi.

## 10. Recuperare (svuotare tutto subito) {#recover}

La chiave di recupero svuota ogni moneta del vault verso `recovery_address` in un istante e annulla tutto ciò che è in sospeso. Usala quando la chiave del proprietario potrebbe essere compromessa.

Prima di svuotare, controlla che il wallet all'indirizzo `recovery_address` abbia una chiave post-quantistica che puoi ripristinare dalla sua frase: vedi [campi della policy](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

Qualsiasi account può inviare la transazione; è la firma ad autorizzarla. Sulla devnet il saldo del vault è andato a `[]`, l'indirizzo di recupero ha ricevuto l'intero saldo, `recovery_nonce` è passato da 3 a 4 ed è stato emesso un evento `qvault_recover_sweep`. Inviare di nuovo la stessa firma è fallito con il codice 8, `recovery signature does not verify: invalid SLH-DSA signature`.

Le firme di recupero possono essere create in anticipo e conservate: sono legate al `recovery_nonce` del vault, e nulla di ciò che fa la sola chiave del proprietario cambia quel nonce. La firma resta valida finché non viene consumata una firma della chiave di recupero.

## 11. Saldare le commissioni e chiudere {#settle-close}

A un vault vengono addebitate le commissioni stabilite dalla governance. Questi due comandi sono stati eseguiti sulla devnet; gli importi non sono mostrati qui (leggili dai parametri).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` matura e addebita la commissione. Con `--pay-owed` paga anche dal tuo account ciò che il vault deve ancora.
- `close` funziona solo su un vault vuoto e senza nulla in sospeso. Su un vault con monete viene rifiutato con il codice 27 (`vault is not empty or has pending items`). Su un vault vuoto che deve ancora commissioni viene rifiutato con il codice 22 e il messaggio indica di eseguire prima `settle-fees --pay-owed`. Dopo di ciò, `close` è riuscito e lo stato è diventato `VAULT_STATUS_CLOSED`.
- I depositi vengono rifiutati con il codice 22 mentre le commissioni dovute da un vault sono oltre il periodo di tolleranza.

## 12. Query {#queries}

Tutte accettano `--node` e `-o json`.

| Comando | Restituisce |
| --- | --- |
| `query qvault params` | Parametri del modulo, se il modulo è attivo, l'estensione di ritardo attiva |
| `query qvault vault 1` | Un vault con policy, stato, saldo, `nonce`, `recovery_nonce`, `pending_count` |
| `query qvault vaults-by-owner ADDRESS` | I vault del proprietario (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | Gli elementi in sospeso di un vault |
| `query qvault maturing` | Gli elementi in sospeso di ogni vault, prima la maturazione più vecchia (`--before UNIX_TIME`, `--limit`). Il feed della watchtower |
| `query qvault digest 1 ACTION` | I 32 byte che una chiave SLH-DSA firma (vedi [il digest](#digest)) |
| `query qvault total-held` | Quanto detengono tutti i vault insieme, il suo valore di riferimento e il tetto globale |

Campi di `params` rilevanti per un client (testnet, letti il 20 dicembre 2026): `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30 giorni), `default_delay_seconds` 172800 (2 giorni), `min_owner_rotation_delay_seconds` 604800 (7 giorni), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. Un denom è inoltre accettato solo quando la governance ha fissato un prezzo di riferimento per esso; a quella data solo `uqor` ne aveva uno.

## 13. Route REST {#rest}

Ogni route qui sotto ha restituito dati sul REST della testnet (`https://api-testnet.qore.host`) il 20 dicembre 2026.

| Route | Equivale a |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (paginazione: `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

La route del digest accetta l'azione come **numero**, più `recovery_key=true` dove si applica, e restituisce il digest in base64:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

Altri parametri di query: `amount`, `destination` (prelievo), `pending_id` (annullamento), `new_owner` (rotazione), `policy_json` (modifica della policy). Il base64 qui sopra si decodifica nello stesso esadecimale stampato dalla CLI per la stessa richiesta. Numeri delle azioni:

| Numero | Azione | Nome CLI |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. Il digest {#digest}

Una chiave SLH-DSA non firma mai una transazione. Firma un digest di 32 byte che la chain calcola per una azione, su un vault, a un nonce. Ottienilo dalla query `digest`, firmalo e passa il file della firma al comando.

- **Quale chiave.** `signer_key` nella risposta indica se il digest è per la chiave `recovery` o per la chiave `second-factor`. Per `cancel`, `freeze` e `unfreeze`, aggiungi `--recovery-key` (REST: `recovery_key=true`) per la chiave di recupero; senza di esso ottieni il digest del secondo fattore. `recover` e `rotate-owner` usano sempre la chiave di recupero.
- **Cosa lega.** Il digest è SHA-256 su: una stringa di dominio fissa, il chain id, il ruolo della chiave, l'id del vault, il nonce della chiave, il numero dell'azione e il payload dell'azione (importo e destinazione per un prelievo, l'id dell'elemento in sospeso per un annullamento, il nuovo proprietario per una rotazione, la nuova policy per una modifica della policy). Ogni parte variabile è prefissata dalla lunghezza. Poiché chain id, ruolo, vault, nonce e azione sono tutti inclusi, una firma per una azione, un vault, una chain o una chiave non è mai valida per un'altra.
- **Nonce.** La chiave di recupero ha un proprio contatore, `recovery_nonce`. La chiave del secondo fattore ha `nonce`. Un contatore si muove solo quando viene usata una firma di quella chiave. Le azioni che usano solo la chiave del proprietario non ne muovono nessuno, quindi non possono invalidare una firma conservata.
- **Usa la query.** Le codifiche dei payload sono compito della chain. Calcola il digest con la query e verifica che `chain_id` nella risposta sia la rete a cui intendi inviare.
- **La firma.** SLH-DSA-SHA2-128s, modalità pura, contesto vuoto. Chiave pubblica 32 byte, firma 7.856 byte. `slhdsa-sign` scrive la firma in esadecimale: un file di 15.712 caratteri.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. Messaggi ed eventi {#messages-events}

Gli URL di tipo dei messaggi hanno il prefisso `/qorechain.qvault.v1.`:

| Messaggio | Inviato da | CLI |
| --- | --- | --- |
| `MsgCreateVault` | proprietario | `create-vault` |
| `MsgDeposit` | proprietario o depositante elencato | `deposit` |
| `MsgRequestWithdrawal` | proprietario | `request-withdrawal` |
| `MsgExecutePending` | chiunque | `execute` |
| `MsgCancelPending` | proprietario, o chiunque con una firma di recupero | `cancel` |
| `MsgFreeze` | proprietario, o chiunque con una firma di recupero | `freeze` |
| `MsgUnfreeze` | proprietario (attende), o chiunque con una firma di recupero (subito) | `unfreeze` |
| `MsgRecoverSweep` | chiunque con una firma di recupero | `recover` |
| `MsgRotateOwner` | chiunque con una firma di recupero | `rotate-owner` |
| `MsgUpdatePolicy` | proprietario | `update-policy` |
| `MsgSettleFees` | chiunque | `settle-fees` |
| `MsgCloseVault` | proprietario | `close` |

Le azioni del proprietario contano solo come messaggi di primo livello di una transazione. Inviate tramite authz, un contratto, una chiamata cross-VM o una proposta di gruppo, vengono rifiutate (codice 6). La governance ha messaggi per i parametri e per ritardare gli elementi in sospeso; nessuno di essi può spostare, sbloccare o reindirizzare le monete di un vault.

Eventi (tipo, poi attributi principali). Ogni elemento in sospeso porta con sé vault, id, tipo e maturazione, così una watchtower può lavorare solo dagli eventi.

| Evento | Emesso quando |
| --- | --- |
| `qvault_created` | Viene creato un vault (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | Un deposito |
| `qvault_pending_created` | Una richiesta è in attesa (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | Un elemento in sospeso è stato eseguito (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | Un elemento in sospeso è stato annullato (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | Cambi di stato |
| `qvault_recover_sweep` | Uno sweep (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | Una modifica della policy applicata (`applied`) |
| `qvault_fees_charged` | È stata addebitata una commissione al vault |
| `qvault_closed` | Un vault è stato chiuso |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | Eventi di governance e guardian |

Cerca gli eventi di una transazione con, per esempio, `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` (questa forma è stata usata sulla devnet).

## 16. Codici di errore {#errors}

Il codespace è `qvault`. I codici non vengono mai rinumerati. Le righe contrassegnate "seen" sono state prodotte nelle esecuzioni per questa pagina.

| Codice | Significato | Visto |
| --- | --- | --- |
| 2 | Il Quantum Vault non è abilitato | |
| 3 | La creazione di vault è disabilitata | |
| 4 | Vault non trovato | sì |
| 5 | Non autorizzato per questo vault | sì (un estraneo che annulla) |
| 6 | Le azioni del proprietario devono essere messaggi di primo livello della transazione | |
| 7 | Policy del vault non valida (questa build ha restituito il codice 1 con lo stesso testo) | codice 1 |
| 8 | Firma SLH-DSA non valida | sì (firma di recupero riutilizzata) |
| 9 | Firma del secondo fattore richiesta | |
| 10 | Lo stato del vault non consente questa azione | sì (richiesta mentre congelato) |
| 11 | Elemento in sospeso non trovato | sì |
| 12 | L'elemento in sospeso non è ancora maturato | sì |
| 13 | Troppi elementi in sospeso per questo vault | |
| 14 | Troppi vault per questo proprietario | |
| 15 | Denom non accettato dal vault | sì |
| 16 | Tetto del vault raggiunto | |
| 17 | Tetto globale dei vault raggiunto | |
| 18 | Saldo del vault insufficiente | sì |
| 19 | Limite giornaliero raggiunto | |
| 20 | Le nuove richieste di vault sono in pausa | |
| 21 | Denom della commissione non accettato | |
| 22 | Le commissioni del vault sono scadute; i depositi vengono rifiutati finché non sono pagate (blocca anche `close`) | sì |
| 23 | Parametri del vault non validi | |
| 24 | Autorità di governance richiesta | |
| 25 | Guardian richiesto | |
| 26 | Id dell'incidente già usato | |
| 27 | Il vault non è vuoto o ha elementi in sospeso | sì |
| 28 | Emergenza quantistica: è richiesta una firma SLH-DSA | |
| 29 | Richiesta di vault non valida | |
| 30 | Troppi denom nel vault | |
| 31 | Trasferimento da o verso l'account del modulo vault al di fuori del modulo vault | |
| 32 | L'indirizzo non può ricevere monete del vault (account di modulo o bloccato) | |
| 33 | Solo il proprietario o un depositante elencato può depositare | sì |
| 34 | Un prelievo del proprietario maturato non oltre questa rotazione è ancora in sospeso | |
| 35 | L'emergenza quantistica è già attiva | |
| 36 | Un'emergenza avviata da un guardian è terminata da poco | |

## 17. Una watchtower {#watchtower}

Una watchtower osserva i tuoi vault e ti avvisa quando qualcosa è in attesa, così puoi annullare o congelare. Questo script usa solo le route REST qui sopra e la libreria standard di Python. Legge il feed `maturing`, tiene gli elementi dei tuoi vault e avvisa due volte per elemento: quando compare per la prima volta e quando è maturato. Sostituisci `alert()` con un messaggio al tuo telefono, chat o posta.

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

Eseguilo:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

Esecuzione su devnet (polling ogni 5 secondi, un prelievo di 50 QOR richiesto con un ritardo di 60 secondi):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

Sulla testnet, lo stesso script è girato senza problemi per un indirizzo senza vault (nessun avviso, nessun errore). Note:

- L'avviso è un invito ad agire. Annullare o congelare richiede la tua chiave del proprietario (o una firma di recupero conservata), quindi tieni a disposizione un modo per firmare in fretta.
- Se vuoi che la torre esegua anche gli elementi maturati, aggiungi una chiamata a `qorechaind tx qvault execute` da un account finanziato. L'esecuzione è aperta a chiunque.
- Un elemento in sospeso con un ritardo lungo dà un preavviso lungo. Fai il polling abbastanza spesso per il tuo ritardo più breve.

## 18. Cosa differisce tra la testnet e una devnet locale {#live-vs-local}

| | Testnet (attiva) | Devnet locale |
| --- | --- | --- |
| Ritardo minimo | 3.600 secondi | 60 secondi |
| Ritardo minimo di rotazione del proprietario | 604.800 secondi | 60 secondi |
| Ritardo predefinito | 172.800 secondi | 120 secondi |
| Chain id nei digest | `qorechain-diana` | `qorechain-vault330dev` |
| Id degli elementi in sospeso | Globali tra i vault (primo elemento dell'esecuzione: 28) | Anch'essi globali (sembravano per vault solo perché era il primo vault) |
| Blocchi | Circa 5 secondi ciascuno; `executable_height` era circa 704 blocchi dopo la richiesta per un ritardo di 3.600 secondi | Blocchi più rapidi |
| Commissione di creazione | Una commissione di creazione stabilita dalla governance, pagata in QOR | Stessa regola |
| Errori di policy | Codice 1 con il testo `invalid vault policy: ...` sulla build devnet; non ritestato sulla testnet | Codice 1 |

Sulla mainnet si applicano gli stessi parametri una volta che la creazione è aperta dalla governance. Rileggi `query qvault params` per la rete che usi; non fare affidamento sui numeri di questa tabella.

## 19. L'esecuzione su testnet {#testnet-run}

Un vault (id 6, livello Personal, proprietario un account di test, indirizzo di recupero un secondo account di test), policy: `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, secondo fattore off. Eseguita il 20 dicembre 2026. Gli hash sono completi; le altezze sono le altezze di blocco.

| Passo | Altezza | Codice | Hash della transazione |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (elemento 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (elemento 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (elemento 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (id elemento errato) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` rafforzamento (aggiunge un limite giornaliero): applicato subito | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` allentamento (lo rimuove): l'elemento 31 attende | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` mentre congelato | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: subito | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` di nuovo | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` da parte del proprietario (l'elemento 32 attende) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` troppo presto | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` da parte del proprietario | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (file della firma di 15.712 byte) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (sblocco, dopo 1 ora) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (prelievo) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (modifica della policy, limite giornaliero rimosso) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` con la stessa firma | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

Cosa mostra:

- Gli elementi 28, 29 e 30 sono maturati un'ora dopo ciascuna richiesta (`executable_at` 1797810772, 1797810778, 1797810782). L'esecuzione anticipata viene rifiutata con il codice 12 (`matures at 1797810772 (height 12211642): pending item has not matured`).
- Due dei primi tentativi di annullamento hanno usato id di elemento errati (1 e 2, scritti come se gli id ripartissero per vault) e sono falliti con il codice 11. Per questo la tabella ha righe fallite: gli id sono globali.
- L'annullamento con firma di recupero e lo sblocco con firma di recupero hanno ciascuno spostato `recovery_nonce` di uno. Lo sweep di recupero ha usato il nonce 2 e lo ha portato a 3; la stessa firma riutilizzata ha dato il codice 8.
- Dopo lo sweep il saldo del vault era vuoto e l'indirizzo di recupero deteneva le monete svuotate; poi saldo e chiusura hanno funzionato in quest'ordine, e il vault è finito in `VAULT_STATUS_CLOSED`.
- La rotazione del proprietario non è stata eseguita sulla testnet (attesa di 7 giorni). Sulla devnet sono stati eseguiti l'avvio con la chiave di recupero e l'annullamento da parte del proprietario.

## 20. Risoluzione dei problemi {#troubleshooting}

| Sintomo | Causa | Soluzione |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` mancante o fuori intervallo. È obbligatorio anche con una allowlist vuota | Impostalo tra il ritardo minimo del modulo e `delay_seconds` |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | Ritardo di rotazione troppo breve per il nuovo `delay_seconds` | Aumenta `owner_rotation_delay_seconds` |
| `invalid vault policy: a second factor mode needs a second factor key` | Modalità attiva, `second_factor_pubkey` mancante | Aggiungi la chiave o imposta `SECOND_FACTOR_OFF` |
| Codice 12 su `execute` | Non maturato. Sia `executable_at` sia `executable_height` devono essere trascorsi | Attendi; leggi entrambi da `query qvault pending` |
| Codice 10 | Il vault è congelato | Scongela (firma di recupero, oppure il proprietario e attendi il ritardo) |
| Codice 8 su `recover` o `cancel` | La firma è stata fatta per un altro nonce, azione, vault o chain, oppure è già stata usata | Ottieni un nuovo digest, firmalo di nuovo |
| Codice 11 su `cancel` o `execute` | Elemento già eseguito o annullato | Leggi `query qvault pending` |
| Codice 22 su `deposit` o `close` | Il vault deve delle commissioni | `settle-fees 1 --pay-owed` |
| Codice 27 su `close` | Il vault detiene ancora monete o ha elementi in sospeso | Preleva o recupera, attendi gli elementi in sospeso, poi chiudi |
| Codice 33 | Depositante non consentito | Usa il proprietario, oppure fai aggiungere il depositante dal proprietario (un allentamento, attende il ritardo) |
| Codice 5 | Chi firma non è il proprietario e non ha inviato una firma di recupero | Invia dall'account del proprietario, oppure aggiungi `--recovery-sig` |
| Codice 6 | Azione del vault racchiusa in authz, un contratto o una chiamata cross-VM | Inviala come messaggio di primo livello |
| `unknown flag: --chain-id` su un comando `query qvault` | Le query usano `--node` | Rimuovi `--chain-id` |
| Transazione rifiutata prima di qualsiasi controllo del vault | Nessuna chiave post-quantistica registrata, o nessuna firma ibrida | Vedi [Key Registration](/developer-guide/key-registration) e [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Creazione rifiutata per mancanza di fondi | La commissione di creazione è pagata in QOR da chi firma | Carica l'account; leggi `params` per la commissione attuale |
| Il digest REST risponde con un errore `ParseInt` | La route richiede il numero dell'azione, non il nome | Usa `action=4`, vedi [la tabella](#rest) |

Vedi anche: [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
