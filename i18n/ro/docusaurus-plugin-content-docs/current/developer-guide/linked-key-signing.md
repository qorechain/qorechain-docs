---
slug: /developer-guide/linked-key-signing
title: "Chei legate: autorizare lizibilă și EIP-712"
sidebar_label: Semnarea cu chei legate
---

# Chei legate: autorizare lizibilă și EIP-712

O **cheie legată** este o cheie de wallet (de exemplu MetaMask sau Phantom) pe care titularul unui cont QoreChain a legat-o de acel cont, astfel încât cheia să poată cheltui din el în limitele unui set de permisiuni, ale unei expirări și ale unei reguli de cheltuire. Vezi [Account Abstraction](/developer-guide/account-abstraction) pentru modulul în sine.

Începând cu **v3.3.0**, o cheie legată de tip MetaMask (o adresă Ethereum de 20 de octeți) nu mai semnează un digest opac de 32 de octeți. Ea semnează un **text lizibil** care spune ce se autorizează, sau aceleași câmpuri ca **date tipizate EIP-712**. Un digest simplu este refuzat cu codespace `abstractaccount`, codul `11`.

:::danger Conturile abstracte sunt oprite pe mainnet
Verificat la 20 decembrie 2026: `GET https://api.qore.host/qorechain/abstractaccount/v1/config` returnează `enabled: false` pe mainnet-ul `qorechain-vladi`, iar upgrade-ul v3.3.0 nu schimbă acest lucru. Doar o decizie de guvernanță poate porni modulul. Pe testnet-ul `qorechain-diana` aceeași rută returnează `enabled: true`, iar testnet-ul rulează v3.3.0 de săptămâni. Tot ce urmează poate fi încercat astăzi pe testnet; pe mainnet se aplică doar după ce guvernanța activează modulul.
:::

## De ce s-a schimbat

Un wallet de browser afișează un digest de 32 de octeți ca șir hexazecimal. Un site rău intenționat ar putea cere unui utilizator să semneze unul și apoi să cheltuie din contul legat până la regula de cheltuire a cheii. Semnarea unui text lizibil pune acțiunea, destinatarul, suma și nonce-ul în fața utilizatorului.

## Ce este activ și unde

| Element | Testnet `qorechain-diana` (v3.3.0) | Mainnet `qorechain-vladi` |
| --- | --- | --- |
| Conturi abstracte | pornite (`enabled: true`) | oprite (`enabled: false`), doar prin guvernanță |
| Funcționalitatea de protocol `aa-eth-sign-typed` (cheile cu adresă Ethereum de 20 de octeți semnează text lizibil sau EIP-712) | activată | pornită de upgrade-ul v3.3.0 (încă nelistată înainte de upgrade) |
| Funcționalitatea de protocol `aa-ed25519-sign-readable` (Phantom, ed25519) | listată, **pregătită, neactivată** | nu este activă |
| Cheie secp256k1 de 33 de octeți | semnează digestul | semnează digestul |

Citește singur comutatoarele:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

La 20 decembrie 2026, testnet-ul a răspuns pentru `aa-eth-sign-typed`: `enabled: true, staged: false`, iar pentru `aa-ed25519-sign-readable`: `enabled: false, staged: true`. Lista mainnet nu conținea încă `aa-eth-sign-typed`, ceea ce este starea dinaintea upgrade-ului.

## Ce formă semnează o cheie?

| Cheie legată | Forma |
| --- | --- |
| Adresă Ethereum de 20 de octeți (MetaMask) | text lizibil cu `personal_sign`, sau date tipizate EIP-712 cu `eth_signTypedData_v4`; niciodată digestul simplu |
| ed25519 (Phantom) | digestul simplu, astăzi. Textul lizibil pentru ed25519 (`signMessage` peste textul UTF-8) este inclus în v3.3.0, dar comutatorul său este pregătit, nu activat, deci nu este activ. |
| secp256k1 de 33 de octeți | digestul simplu |

Mesajul de legare a cheii („QoreChain authenticator link v1”, vezi [Account Abstraction](/developer-guide/account-abstraction#link-text)) era deja lizibil și nu se schimbă.

## Întreabă rețeaua ce formă vrea

Un wallet sau un dApp nu trebuie să ghicească. `resolveAuthorizationForm` din `@qorechain/sdk` (0.16.1) citește funcționalitățile de protocol și răspunde `"readable"` sau `"digest"` pentru o cheie. Aruncă `ProtocolFeaturesUnavailableError` dacă rețeaua nu poate fi interogată.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

Rezultatul acestor trei apeluri pe testnet, 20 decembrie 2026: `readable`, `digest`, `digest`. Constructorii de wallet (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) primesc o opțiune `rest` și întreabă în locul tău, sau un `authorizationForm: "readable" | "digest"` explicit.

## Textul lizibil

Liniile sunt unite printr-un singur `\n`, fără newline la final, UTF-8:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

Digestul este același pe care lanțul l-a verificat întotdeauna (leagă lanțul, contul, cheia, datele complete ale apelului și nonce-ul). Liniile de detaliu sunt ce afișează wallet-ul. Lanțul reconstruiește textul din mesaj și verifică semnătura peste el, deci fiecare valoare trebuie să corespundă exact cu mesajul.

| Lane (mesaj) | `action` | Linii de detaliu |
| --- | --- | --- |
| Native (`MsgExecuteCosmos`) | `send` | `to`, `amount` (șir canonic de monede), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, sau `evm deploy` când `to` este gol | `to` (adresa 0x, sau `none (contract creation)`), `value` ca `<QOR> QOR (<wei> wei)`, `data` (`none`, sau `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

Cheia MetaMask îl semnează cu `personal_sign` (EIP-191 peste text), semnătură de 65 de octeți.

### Forma EIP-712

Aceleași câmpuri ca date tipizate pentru `eth_signTypedData_v4`:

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

`details` este formată din liniile de detaliu unite prin `\n`. Domeniul nu are `chainId`, deci MetaMask îl semnează pe orice rețea la care este conectat; id-ul lanțului este un câmp al mesajului.

## Exemplu lucrat: construiește textul pentru un send

Acest script construiește textul pentru un send `MsgExecuteCosmos`. Nu necesită semnare și nici fonduri. Folosește `authorizationText` și funcțiile ajutătoare de vizualizare din `@qorechain/sdk` 0.16.1.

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

Rezultat real (rulat la 20 decembrie 2026), exact ce îi arată MetaMask utilizatorului:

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

Pentru un send EVM de 1.5 QOR (`evmAuthorizationView` cu `evmAuthSignBytesV2`, gas limit 100000, nonce 0, fără date de apel) textul este:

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

## Semnarea și trimiterea

1. Citește secvența cheii: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. Întreabă rețeaua ce formă vrea (`resolveAuthorizationForm`).
3. Construiește digestul, apoi textul (sau datele tipizate) din aceleași valori și arată-l.
4. Semnează cu wallet-ul și pune semnătura în mesaj. Cu SDK-ul, `buildMetaMaskExecuteCosmos` și `buildMetaMaskExecuteEvm` fac pașii 2 până la 4 cu `personal_sign`; pentru EIP-712, semnează tu datele tipizate și transmite semnătura către `executeCosmosMsg` sau `executeEvmMsg`.
5. Un relayer împachetează mesajul în propria tranzacție semnată hibrid și o transmite. Vezi [Account Abstraction](/developer-guide/account-abstraction#execute-messages).

Suportul clienților, așa cum este raportat de versiunea SDK (nerulat pentru această pagină, cu excepția funcțiilor TypeScript de mai sus): `@qorechain/sdk` 0.16.1 și `@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) semnează forma lizibilă; celelalte SDK-uri au constructori de text și o verificare a formei lizibile (Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable`; Go `authenticator.AuthorizationIsReadable`; Rust `authorization::authorization_is_readable`; Java `Authorization.isReadable`).

## Nonce pe cheie

`nonce` este **secvența de autentificator a cheii legate** pentru cont, ținută de modul. **Nu** este nonce-ul EVM al contului (`eth_getTransactionCount`) și nici secvența contului Cosmos. Pornește de la 0 și avansează cu fiecare autorizare acceptată, inclusiv una care eșuează după ce semnătura a fost acceptată. Citește-l din `auth_nonce` înainte de fiecare semnătură.

## Erori

Codespace `abstractaccount`:

| Cod | Semnificație | Ce faci |
| --- | --- | --- |
| `5` | Limita de cheltuire depășită | Așteaptă ziua UTC următoare sau ridică regula |
| `6` | Autentificatorul a expirat | Leagă din nou cheia |
| `8` | Regulă de cheltuire invalidă | Corectează regula |
| `9` | Modul dezactivat (mainnet) | Cheile legate nu sunt disponibile pe această rețea |
| `10` | Permisiune refuzată | Cheia nu are permisiunea, sau mesajul este un mesaj de gestionare a cheilor |
| `11` | Nepotrivire a legăturii anti-replay | Nonce vechi, **sau** o semnătură peste digestul simplu acolo unde forma lizibilă este obligatorie. Citește din nou nonce-ul, întreabă `resolveAuthorizationForm`, semnează din nou |
| `21` | Circuit breaker-ul a oprit mesajul | Așteaptă până este ridicat |

Un eșec după ce semnătura este acceptată revine cu codul 0, `success=false` și evenimentul `abstractaccount_execution_failed`. Vezi [Account Abstraction](/developer-guide/account-abstraction#link-execution-result).

## Ce a fost testat

Rulat pe testnet (`qorechain-diana`, v3.3.0) la 20 decembrie 2026, cu `@qorechain/sdk` 0.16.1 și un wallet `ethers` de unică folosință ca cheie de tip MetaMask. Titularul contului a acționat și ca relayer. Cheia legată avea permisiunile `send` și `evm`, o expirare de 3 ore și o regulă de cheltuire (per tranzacție 1,000,000 uqor, zilnic 5,000,000 uqor, doar `uqor`). Fiecare cheie a fost legată cu `linkAuthenticatorMsgs`.

| Pas | Rezultat |
| --- | --- |
| Configurația modulului, lista funcționalităților de protocol, `resolveAuthorizationForm`, constructorul de text | ca mai sus |
| Legarea cheii (regula și autentificatorul într-o singură tranzacție semnată de titular) | cod 0, înălțimea 12,210,309, hash `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`, semnătură peste **digestul simplu** (nonce 0) | refuzat în timpul simulării, înainte de orice bloc: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. Eroarea poartă textul înregistrat pentru `abstractaccount` codul 11. Nonce-ul cheii a rămas la 0. |
| `MsgExecuteCosmos`, text lizibil cu `personal_sign` (nonce 0, 1000 uqor) | cod 0, `success: true`, înălțimea 12,210,312, hash `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`, date tipizate EIP-712 (nonce 1, 1000 uqor) | cod 0, `success: true`, înălțimea 12,210,314, hash `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`, text lizibil (nonce 2, 0.000001 QOR, gas limit 100000) | cod 0, `success: true`, 21,000 gaz EVM, înălțimea 12,210,317, hash `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

Nonce-ul cheii a indicat 0, 1, 2 și apoi 3 după cele trei execuții acceptate și nu s-a mișcat la digestul simplu refuzat. Asta confirmă că este secvența pe cheie și nu nonce-ul EVM.

**Netestat:** lane-ul EVM cu EIP-712 (doar lane-ul Cosmos a fost rulat cu date tipizate), un cont relayer separat (titularul și relayer-ul au fost același cont), revocarea cheii (expiră după 3 ore) și forma lizibilă ed25519, care nu este activă. Funcțiile ajutătoare Python, Go, Rust și Java nu au fost rulate.
