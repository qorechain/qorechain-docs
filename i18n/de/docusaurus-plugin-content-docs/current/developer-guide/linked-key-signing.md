---
slug: /developer-guide/linked-key-signing
title: "Verknüpfte Schlüssel: Lesbare Autorisierung und EIP-712"
sidebar_label: Signieren mit verknüpften Schlüsseln
---

# Verknüpfte Schlüssel: Lesbare Autorisierung und EIP-712

Ein **verknüpfter Schlüssel** (Linked Key) ist ein Wallet-Schlüssel (zum Beispiel MetaMask oder Phantom), den der Inhaber eines QoreChain-Kontos mit diesem Konto verknüpft hat, sodass der Schlüssel innerhalb eines Berechtigungssatzes, eines Ablaufs und einer Ausgabenregel davon ausgeben kann. Das Modul selbst steht unter [Account Abstraction](/developer-guide/account-abstraction).

Ab **v3.3.0** signiert ein verknüpfter Schlüssel im MetaMask-Stil (eine 20 Byte lange Ethereum-Adresse) keinen undurchsichtigen 32-Byte-Digest mehr. Er signiert einen **lesbaren Text**, der sagt, was autorisiert wird, oder dieselben Felder als **EIP-712-Typed-Data**. Ein bloßer Digest wird mit Codespace `abstractaccount`, Code `11` abgelehnt.

:::danger Abstract Accounts sind im Mainnet aus
Geprüft am 20. Dezember 2026: `GET https://api.qore.host/qorechain/abstractaccount/v1/config` liefert im Mainnet `qorechain-vladi` `enabled: false`, und das Upgrade auf v3.3.0 ändert das nicht. Nur eine Governance-Entscheidung kann das Modul einschalten. Im Testnet `qorechain-diana` liefert dieselbe Route `enabled: true`, und das Testnet läuft seit Wochen mit v3.3.0. Alles unten kann heute im Testnet ausprobiert werden; im Mainnet gilt es erst, wenn die Governance das Modul aktiviert.
:::

## Warum es sich geändert hat

Ein Browser-Wallet zeigt einen 32-Byte-Digest als Hex-String. Eine bösartige Website könnte einen Nutzer bitten, einen zu signieren, und danach bis zur Ausgabenregel des Schlüssels vom verknüpften Konto ausgeben. Das Signieren von lesbarem Text legt die Aktion, den Empfänger, den Betrag und die Nonce vor den Nutzer.

## Was wo live ist

| Element | Testnet `qorechain-diana` (v3.3.0) | Mainnet `qorechain-vladi` |
| --- | --- | --- |
| Abstract Accounts | an (`enabled: true`) | aus (`enabled: false`), nur per Governance |
| Protokollfunktion `aa-eth-sign-typed` (Schlüssel mit 20-Byte-Ethereum-Adresse signieren lesbaren Text oder EIP-712) | aktiviert | vom Upgrade auf v3.3.0 eingeschaltet (vor dem Upgrade noch nicht gelistet) |
| Protokollfunktion `aa-ed25519-sign-readable` (Phantom, ed25519) | gelistet, **vorbereitet, nicht aktiviert** | nicht live |
| 33-Byte-secp256k1-Schlüssel | signiert den Digest | signiert den Digest |

Lesen Sie die Schalter selbst:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

Am 20. Dezember 2026 antwortete das Testnet für `aa-eth-sign-typed`: `enabled: true, staged: false`, und für `aa-ed25519-sign-readable`: `enabled: false, staged: true`. Die Mainnet-Liste enthielt `aa-eth-sign-typed` noch nicht, was der Zustand vor dem Upgrade ist.

## Welche Form signiert ein Schlüssel?

| Verknüpfter Schlüssel | Form |
| --- | --- |
| 20-Byte-Ethereum-Adresse (MetaMask) | lesbarer Text mit `personal_sign` oder EIP-712-Typed-Data mit `eth_signTypedData_v4`; nie der bloße Digest |
| ed25519 (Phantom) | heute der bloße Digest. Der lesbare Text für ed25519 (`signMessage` über den UTF-8-Text) ist in v3.3.0 eingebaut, aber sein Schalter ist vorbereitet, also nicht live. |
| 33-Byte-secp256k1 | der bloße Digest |

Der Text zur Schlüsselverknüpfung ("QoreChain authenticator link v1", siehe [Account Abstraction](/developer-guide/account-abstraction#link-text)) war bereits lesbar und ändert sich nicht.

## Das Netzwerk nach der gewünschten Form fragen

Ein Wallet oder dApp sollte nicht raten. `resolveAuthorizationForm` in `@qorechain/sdk` (0.16.1) liest die Protokollfunktionen und antwortet für einen Schlüssel mit `"readable"` oder `"digest"`. Es wirft `ProtocolFeaturesUnavailableError`, wenn das Netzwerk nicht gefragt werden kann.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

Ausgabe dieser drei Aufrufe im Testnet, 20. Dezember 2026: `readable`, `digest`, `digest`. Die Wallet-Builder (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) nehmen eine Option `rest` und fragen für Sie, oder ein explizites `authorizationForm: "readable" | "digest"`.

## Der lesbare Text

Zeilen werden mit einem einzigen `\n` verbunden, ohne abschließenden Zeilenumbruch, UTF-8:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

Der Digest ist derselbe, den die Chain schon immer prüfte (er bindet Chain, Konto, Schlüssel, vollständige Aufrufdaten und Nonce). Die Detailzeilen sind das, was das Wallet anzeigt. Die Chain baut den Text aus der Nachricht neu auf und prüft die Signatur darüber, daher muss jeder Wert exakt zur Nachricht passen.

| Lane (Nachricht) | `action` | Detailzeilen |
| --- | --- | --- |
| Native (`MsgExecuteCosmos`) | `send` | `to`, `amount` (kanonischer Coins-String), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, oder `evm deploy`, wenn `to` leer ist | `to` (die 0x-Adresse oder `none (contract creation)`), `value` als `<QOR> QOR (<wei> wei)`, `data` (`none` oder `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

Der MetaMask-Schlüssel signiert ihn mit `personal_sign` (EIP-191 über den Text), 65-Byte-Signatur.

### EIP-712-Form

Dieselben Felder als Typed-Data für `eth_signTypedData_v4`:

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

`details` sind die mit `\n` verbundenen Detailzeilen. Die Domain hat keine `chainId`, daher signiert MetaMask sie in jedem Netzwerk, mit dem es verbunden ist; die Chain-ID ist ein Nachrichtenfeld.

## Durchgespieltes Beispiel: den Text für einen Send bauen

Dieses Skript baut den Text für einen `MsgExecuteCosmos`-Send. Es braucht kein Signieren und keine Mittel. Es verwendet `authorizationText` und die View-Helfer aus `@qorechain/sdk` 0.16.1.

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

Echte Ausgabe (ausgeführt am 20. Dezember 2026), genau das, was MetaMask dem Nutzer zeigt:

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

Für einen EVM-Send von 1.5 QOR (`evmAuthorizationView` mit `evmAuthSignBytesV2`, Gas-Limit 100000, Nonce 0, keine Aufrufdaten) lautet der Text:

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

## Signieren und Senden

1. Lesen Sie die Sequenz des Schlüssels: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. Fragen Sie das Netzwerk nach der Form (`resolveAuthorizationForm`).
3. Bauen Sie den Digest, dann den Text (oder die Typed-Data) aus denselben Werten, und zeigen Sie ihn an.
4. Signieren Sie mit dem Wallet und tragen Sie die Signatur in die Nachricht ein. Mit dem SDK erledigen `buildMetaMaskExecuteCosmos` und `buildMetaMaskExecuteEvm` die Schritte 2 bis 4 mit `personal_sign`; für EIP-712 signieren Sie die Typed-Data selbst und übergeben die Signatur an `executeCosmosMsg` oder `executeEvmMsg`.
5. Ein Relayer verpackt die Nachricht in seine eigene hybrid signierte Transaktion und sendet sie. Siehe [Account Abstraction](/developer-guide/account-abstraction#execute-messages).

Client-Unterstützung, wie vom SDK-Release gemeldet (für diese Seite nicht ausgeführt, außer den TypeScript-Helfern oben): `@qorechain/sdk` 0.16.1 und `@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) signieren die lesbare Form; die anderen SDKs haben Text-Builder und eine Lesbarkeitsprüfung (Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable`; Go `authenticator.AuthorizationIsReadable`; Rust `authorization::authorization_is_readable`; Java `Authorization.isReadable`).

## Nonce pro Schlüssel

Die `nonce` ist die **Authenticator-Sequenz des verknüpften Schlüssels** für das Konto, vom Modul geführt. Sie ist **nicht** die EVM-Nonce des Kontos (`eth_getTransactionCount`) und nicht die Cosmos-Kontosequenz. Sie beginnt bei 0 und steigt mit jeder akzeptierten Autorisierung, auch mit einer, die scheitert, nachdem die Signatur akzeptiert wurde. Lesen Sie sie vor jeder Signatur aus `auth_nonce`.

## Fehler

Codespace `abstractaccount`:

| Code | Bedeutung | Was zu tun ist |
| --- | --- | --- |
| `5` | Ausgabenlimit überschritten | Auf den nächsten UTC-Tag warten oder die Regel anheben |
| `6` | Authenticator abgelaufen | Den Schlüssel erneut verknüpfen |
| `8` | Ungültige Ausgabenregel | Die Regel korrigieren |
| `9` | Modul deaktiviert (Mainnet) | Verknüpfte Schlüssel sind in diesem Netzwerk nicht verfügbar |
| `10` | Berechtigung verweigert | Dem Schlüssel fehlt die Berechtigung, oder die Nachricht ist eine Schlüsselverwaltungsnachricht |
| `11` | Replay-Bindung stimmt nicht überein | Veraltete Nonce, **oder** eine Signatur über den bloßen Digest, wo die lesbare Form verlangt wird. Nonce neu lesen, `resolveAuthorizationForm` fragen, erneut signieren |
| `21` | Circuit Breaker hat die Nachricht gestoppt | Warten, bis er aufgehoben ist |

Ein Fehler, nachdem die Signatur akzeptiert wurde, kommt als Code 0 mit `success=false` und dem Ereignis `abstractaccount_execution_failed` zurück. Siehe [Account Abstraction](/developer-guide/account-abstraction#link-execution-result).

## Was getestet wurde

Ausgeführt im Testnet (`qorechain-diana`, v3.3.0) am 20. Dezember 2026 mit `@qorechain/sdk` 0.16.1 und einem Wegwerf-`ethers`-Wallet als Schlüssel im MetaMask-Stil. Der Kontoinhaber agierte zugleich als Relayer. Der verknüpfte Schlüssel hatte die Berechtigungen `send` und `evm`, einen Ablauf nach 3 Stunden und eine Ausgabenregel (pro Transaktion 1,000,000 uqor, täglich 5,000,000 uqor, nur `uqor`). Jeder Schlüssel wurde mit `linkAuthenticatorMsgs` verknüpft.

| Schritt | Ergebnis |
| --- | --- |
| Modul-Config, Liste der Protokollfunktionen, `resolveAuthorizationForm`, Text-Builder | wie oben gezeigt |
| Den Schlüssel verknüpfen (Regel und Authenticator in einer vom Inhaber signierten Transaktion) | Code 0, Höhe 12,210,309, Hash `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`, Signatur über den **bloßen Digest** (Nonce 0) | bei der Simulation abgelehnt, vor jedem Block: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. Der Fehler trägt den registrierten Text für `abstractaccount` Code 11. Die Nonce des Schlüssels blieb bei 0. |
| `MsgExecuteCosmos`, lesbarer Text mit `personal_sign` (Nonce 0, 1000 uqor) | Code 0, `success: true`, Höhe 12,210,312, Hash `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`, EIP-712-Typed-Data (Nonce 1, 1000 uqor) | Code 0, `success: true`, Höhe 12,210,314, Hash `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`, lesbarer Text (Nonce 2, 0.000001 QOR, Gas-Limit 100000) | Code 0, `success: true`, 21,000 EVM-Gas, Höhe 12,210,317, Hash `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

Die Nonce des Schlüssels las 0, 1, 2 und dann 3 nach den drei akzeptierten Ausführungen und bewegte sich beim abgelehnten Digest nicht. Das bestätigt, dass sie die Sequenz pro Schlüssel ist und nicht die EVM-Nonce.

**Nicht getestet:** die EVM-Lane mit EIP-712 (nur die Cosmos-Lane lief mit Typed-Data), ein separates Relayer-Konto (Inhaber und Relayer waren dasselbe Konto), das Widerrufen des Schlüssels (er läuft nach 3 Stunden ab) und die lesbare ed25519-Form, die nicht live ist. Die Helfer für Python, Go, Rust und Java wurden nicht ausgeführt.
