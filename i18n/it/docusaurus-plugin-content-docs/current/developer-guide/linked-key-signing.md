---
slug: /developer-guide/linked-key-signing
title: "Chiavi collegate: autorizzazione leggibile ed EIP-712"
sidebar_label: Firma con chiavi collegate
---

# Chiavi collegate: autorizzazione leggibile ed EIP-712

Una **chiave collegata** è una chiave di wallet (per esempio MetaMask o Phantom) che il proprietario di un account QoreChain ha collegato a quell'account, in modo che la chiave possa spendere da esso entro un insieme di permessi, una scadenza e una regola di spesa. Per il modulo in sé vedi [Astrazione dell'Account](/developer-guide/account-abstraction).

Da **v3.3.0**, una chiave collegata in stile MetaMask (un indirizzo Ethereum di 20 byte) non firma più un digest opaco di 32 byte. Firma un **testo leggibile** che dice che cosa viene autorizzato, oppure gli stessi campi come **dati tipizzati EIP-712**. Un digest nudo viene rifiutato con codespace `abstractaccount`, codice `11`.

:::danger Gli account astratti sono disattivati sulla mainnet
Verificato il 20 dicembre 2026: `GET https://api.qore.host/qorechain/abstractaccount/v1/config` restituisce `enabled: false` sulla mainnet `qorechain-vladi`, e l'aggiornamento a v3.3.0 non lo cambia. Solo una decisione di governance può attivare il modulo. Sulla testnet `qorechain-diana` la stessa route restituisce `enabled: true`, e la testnet esegue v3.3.0 da settimane. Tutto quanto segue si può provare oggi sulla testnet; sulla mainnet vale solo quando la governance abilita il modulo.
:::

## Perché è cambiato

Un wallet del browser mostra un digest di 32 byte come stringa esadecimale. Un sito malevolo potrebbe chiedere a un utente di firmarne uno e poi spendere dall'account collegato fino alla regola di spesa della chiave. Firmare un testo leggibile mette davanti all'utente l'azione, il destinatario, l'importo e il nonce.

## Cosa è attivo e dove

| Voce | Testnet `qorechain-diana` (v3.3.0) | Mainnet `qorechain-vladi` |
| --- | --- | --- |
| Account astratti | attivi (`enabled: true`) | disattivati (`enabled: false`), solo per governance |
| Funzione di protocollo `aa-eth-sign-typed` (le chiavi con indirizzo Ethereum di 20 byte firmano testo leggibile o EIP-712) | abilitata | attivata dall'aggiornamento a v3.3.0 (prima dell'aggiornamento non ancora elencata) |
| Funzione di protocollo `aa-ed25519-sign-readable` (Phantom, ed25519) | elencata, **staged, non abilitata** | non attiva |
| Chiave secp256k1 di 33 byte | firma il digest | firma il digest |

Leggi tu stesso gli interruttori:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

Il 20 dicembre 2026 la testnet ha risposto `aa-eth-sign-typed`: `enabled: true, staged: false`, e `aa-ed25519-sign-readable`: `enabled: false, staged: true`. L'elenco della mainnet non conteneva ancora `aa-eth-sign-typed`, che è lo stato precedente all'aggiornamento.

## Quale forma firma una chiave?

| Chiave collegata | Forma |
| --- | --- |
| Indirizzo Ethereum di 20 byte (MetaMask) | testo leggibile con `personal_sign`, oppure dati tipizzati EIP-712 con `eth_signTypedData_v4`; mai il digest nudo |
| ed25519 (Phantom) | oggi il digest nudo. Il testo leggibile per ed25519 (`signMessage` sul testo UTF-8) è integrato in v3.3.0 ma il suo interruttore è staged, quindi non è attivo. |
| secp256k1 di 33 byte | il digest nudo |

Il messaggio di collegamento della chiave ("QoreChain authenticator link v1", vedi [Astrazione dell'Account](/developer-guide/account-abstraction#link-text)) era già leggibile e non cambia.

## Chiedi alla rete quale forma vuole

Un wallet o una dApp non dovrebbe indovinare. `resolveAuthorizationForm` in `@qorechain/sdk` (0.16.1) legge le funzioni di protocollo e risponde `"readable"` o `"digest"` per una chiave. Lancia `ProtocolFeaturesUnavailableError` se non è possibile interrogare la rete.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

Output di queste tre chiamate sulla testnet, 20 dicembre 2026: `readable`, `digest`, `digest`. I builder per wallet (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) accettano un'opzione `rest` e lo chiedono per te, oppure un esplicito `authorizationForm: "readable" | "digest"`.

## Il testo leggibile

Le righe sono unite da un solo `\n`, senza newline finale, in UTF-8:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

Il digest è lo stesso che la chain ha sempre verificato (lega chain, account, chiave, dati completi della chiamata e nonce). Le righe di dettaglio sono ciò che il wallet mostra. La chain ricostruisce il testo dal messaggio e verifica la firma su di esso, quindi ogni valore deve coincidere esattamente con il messaggio.

| Lane (messaggio) | `action` | Righe di dettaglio |
| --- | --- | --- |
| Nativa (`MsgExecuteCosmos`) | `send` | `to`, `amount` (stringa canonica delle monete), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, oppure `evm deploy` quando `to` è vuoto | `to` (l'indirizzo 0x, oppure `none (contract creation)`), `value` come `<QOR> QOR (<wei> wei)`, `data` (`none`, oppure `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

La chiave MetaMask lo firma con `personal_sign` (EIP-191 sul testo), firma di 65 byte.

### Forma EIP-712

Gli stessi campi come dati tipizzati per `eth_signTypedData_v4`:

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

`details` sono le righe di dettaglio unite da `\n`. Il dominio non ha `chainId`, quindi MetaMask lo firma su qualsiasi rete a cui sia connesso; l'id della chain è un campo del messaggio.

## Esempio pratico: costruire il testo per un invio

Questo script costruisce il testo per un invio con `MsgExecuteCosmos`. Non richiede firma né fondi. Usa `authorizationText` e gli helper di vista di `@qorechain/sdk` 0.16.1.

```ts
import { authorizationText, cosmosAuthorizationView, cosmosAuthSignBytes } from "@qorechain/sdk";

const chainId = "qorechain-diana";
const account = "qor1wz64sk0puarhhx62mu3r3tdp93w0cxmxw9srnp"; // l'account a cui è collegata la chiave
const pubkey = new Uint8Array(20).fill(0xab);                   // l'indirizzo di 20 byte collegato
const to = "qor18jqal06hfsvavl5z5nth7zr87u73qz68dlnc3q";

const digest = cosmosAuthSignBytes({ chainId, account, pubkey, to, amount: "1500000uqor", nonce: 4 });
const view = cosmosAuthorizationView({ to, amount: "1500000uqor", nonce: 4 });
console.log(authorizationText({ view, chainId, account, digest }));
```

Output reale (eseguito il 20 dicembre 2026), che è esattamente ciò che MetaMask mostra all'utente:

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

Per un invio EVM di 1.5 QOR (`evmAuthorizationView` con `evmAuthSignBytesV2`, gas limit 100000, nonce 0, nessun dato di chiamata) il testo è:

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

## Firmare e inviare

1. Leggi la sequenza della chiave: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. Chiedi alla rete la forma (`resolveAuthorizationForm`).
3. Costruisci il digest, poi il testo (o i dati tipizzati) con gli stessi valori, e mostralo.
4. Firma con il wallet e inserisci la firma nel messaggio. Con l'SDK, `buildMetaMaskExecuteCosmos` e `buildMetaMaskExecuteEvm` eseguono i passi da 2 a 4 con `personal_sign`; per EIP-712, firma tu i dati tipizzati e passa la firma a `executeCosmosMsg` o `executeEvmMsg`.
5. Un relayer avvolge il messaggio nella propria transazione firmata in modo ibrido e la trasmette. Vedi [Astrazione dell'Account](/developer-guide/account-abstraction#execute-messages).

Supporto lato client, come riportato dalla release dell'SDK (non eseguito per questa pagina, eccetto gli helper TypeScript qui sopra): `@qorechain/sdk` 0.16.1 e `@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) firmano la forma leggibile; gli altri SDK hanno builder di testo e un controllo di leggibilità (Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable`; Go `authenticator.AuthorizationIsReadable`; Rust `authorization::authorization_is_readable`; Java `Authorization.isReadable`).

## Nonce per chiave

Il `nonce` è la **sequenza dell'autenticatore della chiave collegata** per l'account, tenuta dal modulo. **Non** è il nonce EVM dell'account (`eth_getTransactionCount`) e non è la sequenza dell'account Cosmos. Parte da 0 e avanza a ogni autorizzazione accettata, compresa una che fallisce dopo che la firma è stata accettata. Leggilo da `auth_nonce` prima di ogni firma.

## Errori

Codespace `abstractaccount`:

| Codice | Significato | Cosa fare |
| --- | --- | --- |
| `5` | Limite di spesa superato | Attendi il prossimo giorno UTC, oppure alza la regola |
| `6` | Autenticatore scaduto | Collega di nuovo la chiave |
| `8` | Regola di spesa non valida | Correggi la regola |
| `9` | Modulo disattivato (mainnet) | Le chiavi collegate non sono disponibili su questa rete |
| `10` | Permesso negato | La chiave non ha il permesso, oppure il messaggio è un messaggio di gestione delle chiavi |
| `11` | Mancata corrispondenza del replay binding | Nonce obsoleto, **oppure** una firma sul digest nudo dove è richiesta la forma leggibile. Rileggi il nonce, chiedi a `resolveAuthorizationForm`, firma di nuovo |
| `21` | Il circuit breaker ha fermato il messaggio | Attendi che venga revocato |

Un errore dopo che la firma è stata accettata torna come codice 0 con `success=false` e l'evento `abstractaccount_execution_failed`. Vedi [Astrazione dell'Account](/developer-guide/account-abstraction#link-execution-result).

## Cosa è stato testato

Eseguito sulla testnet (`qorechain-diana`, v3.3.0) il 20 dicembre 2026 con `@qorechain/sdk` 0.16.1 e un wallet `ethers` usa e getta come chiave in stile MetaMask. Il proprietario dell'account ha fatto anche da relayer. La chiave collegata aveva i permessi `send` ed `evm`, una scadenza di 3 ore e una regola di spesa (per transazione 1,000,000 uqor, giornaliera 5,000,000 uqor, solo `uqor`). Ogni chiave è stata collegata con `linkAuthenticatorMsgs`.

| Passo | Risultato |
| --- | --- |
| Config del modulo, elenco delle funzioni di protocollo, `resolveAuthorizationForm`, builder del testo | come mostrato sopra |
| Collegare la chiave (regola e autenticatore in un'unica transazione firmata dal proprietario) | codice 0, altezza 12,210,309, hash `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`, firma sul **digest nudo** (nonce 0) | rifiutato durante la simulazione, prima di qualsiasi blocco: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. L'errore porta il testo registrato per `abstractaccount` codice 11. Il nonce della chiave è rimasto a 0. |
| `MsgExecuteCosmos`, testo leggibile con `personal_sign` (nonce 0, 1000 uqor) | codice 0, `success: true`, altezza 12,210,312, hash `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`, dati tipizzati EIP-712 (nonce 1, 1000 uqor) | codice 0, `success: true`, altezza 12,210,314, hash `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`, testo leggibile (nonce 2, 0.000001 QOR, gas limit 100000) | codice 0, `success: true`, 21,000 gas EVM, altezza 12,210,317, hash `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

Il nonce della chiave ha letto 0, 1, 2 e poi 3 dopo le tre esecuzioni accettate, e non si è mosso sul digest rifiutato. Questo conferma che è la sequenza per chiave e non il nonce EVM.

**Non testato:** la lane EVM con EIP-712 (solo la lane Cosmos è stata eseguita con dati tipizzati), un account relayer separato (proprietario e relayer erano lo stesso account), la revoca della chiave (scade dopo 3 ore) e la forma leggibile ed25519, che non è attiva. Gli helper Python, Go, Rust e Java non sono stati eseguiti.
