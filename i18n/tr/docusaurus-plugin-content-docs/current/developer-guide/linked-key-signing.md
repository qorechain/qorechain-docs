---
slug: /developer-guide/linked-key-signing
title: "Bağlı Anahtarlar: Okunabilir Yetkilendirme ve EIP-712"
sidebar_label: Bağlı Anahtar İmzalama
---

# Bağlı Anahtarlar: Okunabilir Yetkilendirme ve EIP-712

**Bağlı anahtar**, bir QoreChain hesabının sahibinin o hesaba bağladığı bir cüzdan anahtarıdır (örneğin MetaMask veya Phantom); böylece anahtar, bir izin kümesi, bir son kullanma süresi ve bir harcama kuralı çerçevesinde hesaptan harcama yapabilir. Modülün kendisi için [Hesap Soyutlama](/developer-guide/account-abstraction) sayfasına bakın.

**v3.3.0**'dan itibaren MetaMask tarzı bir bağlı anahtar (20 baytlık bir Ethereum adresi) artık opak bir 32 baytlık özeti imzalamaz. Neyin yetkilendirildiğini söyleyen **okunabilir bir metni** veya aynı alanları **EIP-712 tipli veri** olarak imzalar. Çıplak bir özet, `abstractaccount` codespace'i ve `11` koduyla reddedilir.

:::danger Soyut hesaplar ana ağda kapalıdır
20 Aralık 2026'da kontrol edildi: `GET https://api.qore.host/qorechain/abstractaccount/v1/config`, `qorechain-vladi` ana ağında `enabled: false` döndürür ve v3.3.0 yükseltmesi bunu değiştirmez. Modülü yalnızca bir yönetişim kararı açabilir. `qorechain-diana` test ağında aynı rota `enabled: true` döndürür ve test ağı haftalardır v3.3.0 çalıştırmaktadır. Aşağıdakilerin hepsi bugün test ağında denenebilir; ana ağda yalnızca yönetişim modülü etkinleştirdikten sonra geçerlidir.
:::

## Neden değişti

Bir tarayıcı cüzdanı 32 baytlık bir özeti hex dizesi olarak gösterir. Kötü niyetli bir site kullanıcıdan birini imzalamasını isteyip ardından bağlı hesaptan anahtarın harcama kuralına kadar harcama yapabilirdi. Okunabilir metin imzalamak eylemi, alıcıyı, tutarı ve nonce'u kullanıcının önüne koyar.

## Neyin nerede canlı olduğu

| Öğe | Test ağı `qorechain-diana` (v3.3.0) | Ana ağ `qorechain-vladi` |
| --- | --- | --- |
| Soyut hesaplar | açık (`enabled: true`) | kapalı (`enabled: false`), yalnızca yönetişimle |
| Protokol özelliği `aa-eth-sign-typed` (20 baytlık Ethereum adresi anahtarları okunabilir metin veya EIP-712 imzalar) | etkin | v3.3.0 yükseltmesiyle açılır (yükseltmeden önce henüz listelenmemiş) |
| Protokol özelliği `aa-ed25519-sign-readable` (Phantom, ed25519) | listelenmiş, **hazırlanmış, etkin değil** | canlı değil |
| 33 baytlık secp256k1 anahtarı | özeti imzalar | özeti imzalar |

Anahtarları kendiniz okuyun:

```bash
curl -s https://api-testnet.qore.host/qorechain/pqc/v1/protocol_features \
  | jq '.features[] | select(.name=="aa-eth-sign-typed" or .name=="aa-ed25519-sign-readable")'
```

20 Aralık 2026'da test ağı şunu yanıtladı: `aa-eth-sign-typed`: `enabled: true, staged: false` ve `aa-ed25519-sign-readable`: `enabled: false, staged: true`. Ana ağ listesi henüz `aa-eth-sign-typed` içermiyordu; bu, yükseltmeden önceki durumdur.

## Bir anahtar hangi biçimi imzalar?

| Bağlı anahtar | Biçim |
| --- | --- |
| 20 baytlık Ethereum adresi (MetaMask) | `personal_sign` ile okunabilir metin veya `eth_signTypedData_v4` ile EIP-712 tipli veri; asla çıplak özet değil |
| ed25519 (Phantom) | bugün çıplak özet. ed25519 için okunabilir metin (UTF-8 metin üzerinde `signMessage`) v3.3.0'a yerleşiktir ancak anahtarı hazırlanmış durumdadır, dolayısıyla canlı değildir. |
| 33 baytlık secp256k1 | çıplak özet |

Anahtar bağlama iletisi ("QoreChain authenticator link v1", bkz. [Hesap Soyutlama](/developer-guide/account-abstraction#link-text)) zaten okunabilirdi ve değişmez.

## Ağa hangi biçimi istediğini sorun

Bir cüzdan veya dApp tahmin yürütmemelidir. `@qorechain/sdk` (0.16.1) içindeki `resolveAuthorizationForm`, protokol özelliklerini okur ve bir anahtar için `"readable"` veya `"digest"` yanıtını verir. Ağa sorulamıyorsa `ProtocolFeaturesUnavailableError` fırlatır.

```ts
import { resolveAuthorizationForm } from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(20).fill(0xab) }); // "readable"
await resolveAuthorizationForm({ rest: REST, scheme: "secp256k1", pubkey: new Uint8Array(33).fill(2) });    // "digest"
await resolveAuthorizationForm({ rest: REST, scheme: "ed25519",   pubkey: new Uint8Array(32).fill(0x11) }); // "digest"
```

Bu üç çağrının test ağındaki çıktısı, 20 Aralık 2026: `readable`, `digest`, `digest`. Cüzdan oluşturucuları (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) bir `rest` seçeneği alır ve sizin yerinize sorar ya da açık bir `authorizationForm: "readable" | "digest"` alır.

## Okunabilir metin

Satırlar tek bir `\n` ile birleştirilir, sonda yeni satır yoktur, UTF-8:

```text
QoreChain authorization v1
action: <action>
chain: <chain id>
account: <bech32 account the key is linked to>
<detail lines, "name: value">
digest: 0x<lowercase hex of the 32-byte digest>
```

Özet, zincirin her zaman doğruladığı özetin aynısıdır (zinciri, hesabı, anahtarı, tam çağrı verisini ve nonce'u bağlar). Ayrıntı satırları cüzdanın görüntülediği şeylerdir. Zincir metni iletiden yeniden oluşturur ve imzayı onun üzerinde kontrol eder; bu yüzden her değer iletiyle tam olarak eşleşmelidir.

| Hat (ileti) | `action` | Ayrıntı satırları |
| --- | --- | --- |
| Yerel (`MsgExecuteCosmos`) | `send` | `to`, `amount` (kanonik coin dizesi), `nonce` |
| EVM (`MsgExecuteEVM`) | `evm call`, veya `to` boşsa `evm deploy` | `to` (0x adresi veya `none (contract creation)`), `value` olarak `<QOR> QOR (<wei> wei)`, `data` (`none` veya `<n> bytes, starts 0x<first four bytes>`), `gas limit`, `nonce` |

MetaMask anahtarı bunu `personal_sign` ile (metin üzerinde EIP-191) imzalar, 65 baytlık imza.

### EIP-712 biçimi

`eth_signTypedData_v4` için tipli veri olarak aynı alanlar:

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

`details`, ayrıntı satırlarının `\n` ile birleştirilmiş hâlidir. Domain'de `chainId` yoktur; bu yüzden MetaMask bunu bağlı olduğu her ağda imzalar. Zincir kimliği bir ileti alanıdır.

## Uygulamalı örnek: bir gönderim için metni oluşturun

Bu betik bir `MsgExecuteCosmos` gönderimi için metni oluşturur. İmzalama veya fon gerektirmez. `@qorechain/sdk` 0.16.1 içindeki `authorizationText` ve görünüm yardımcılarını kullanır.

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

Gerçek çıktı (20 Aralık 2026'da çalıştırıldı); MetaMask'in kullanıcıya tam olarak gösterdiği budur:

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

1.5 QOR'luk bir EVM gönderimi için (`evmAuthSignBytesV2` ile `evmAuthorizationView`, gaz limiti 100000, nonce 0, çağrı verisi yok) metin şudur:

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

## İmzalama ve gönderme

1. Anahtarın sırasını okuyun: `GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}`.
2. Ağa biçimi sorun (`resolveAuthorizationForm`).
3. Özeti, ardından aynı değerlerden metni (veya tipli veriyi) oluşturun ve gösterin.
4. Cüzdanla imzalayın ve imzayı iletiye koyun. SDK ile `buildMetaMaskExecuteCosmos` ve `buildMetaMaskExecuteEvm`, 2 ile 4 arasındaki adımları `personal_sign` ile yapar; EIP-712 için tipli veriyi kendiniz imzalayın ve imzayı `executeCosmosMsg` veya `executeEvmMsg` fonksiyonuna verin.
5. Bir röle, iletiyi kendi hibrit imzalı işlemine sarar ve yayınlar. Bkz. [Hesap Soyutlama](/developer-guide/account-abstraction#execute-messages).

SDK sürümünün bildirdiği istemci desteği (yukarıdaki TypeScript yardımcıları dışında bu sayfa için çalıştırılmadı): `@qorechain/sdk` 0.16.1 ve `@qorechain/wallet-adapter` 0.6.3 (`buildMetaMaskExecuteCosmos`, `buildMetaMaskExecuteEvm`) okunabilir biçimi imzalar; diğer SDK'larda metin oluşturucuları ve okunabilirlik kontrolü vardır (Python `cosmos_authorization_text`, `evm_authorization_text`, `authorization_is_readable`; Go `authenticator.AuthorizationIsReadable`; Rust `authorization::authorization_is_readable`; Java `Authorization.isReadable`).

## Anahtar başına nonce

`nonce`, modül tarafından tutulan, hesap için **bağlı anahtarın kimlik doğrulayıcı sırasıdır**. Hesabın EVM nonce'u (`eth_getTransactionCount`) **değildir** ve Cosmos hesap sırası da değildir. 0'dan başlar ve imza kabul edildikten sonra başarısız olan bir yetkilendirme dahil, kabul edilen her yetkilendirmeyle ilerler. Her imzadan önce `auth_nonce` üzerinden okuyun.

## Hatalar

Codespace `abstractaccount`:

| Kod | Anlam | Ne yapmalı |
| --- | --- | --- |
| `5` | Harcama limiti aşıldı | Bir sonraki UTC gününü bekleyin veya kuralı yükseltin |
| `6` | Kimlik doğrulayıcının süresi doldu | Anahtarı yeniden bağlayın |
| `8` | Geçersiz harcama kuralı | Kuralı düzeltin |
| `9` | Modül devre dışı (ana ağ) | Bağlı anahtarlar bu ağda kullanılamaz |
| `10` | İzin reddedildi | Anahtarın izni yok veya ileti bir anahtar yönetimi iletisidir |
| `11` | Tekrar oynatma bağlama uyuşmazlığı | Eski nonce, **veya** okunabilir biçimin gerekli olduğu yerde çıplak özet üzerinde imza. Nonce'u yeniden okuyun, `resolveAuthorizationForm`'a sorun, yeniden imzalayın |
| `21` | Devre kesici iletiyi durdurdu | Kaldırılana kadar bekleyin |

İmza kabul edildikten sonraki bir başarısızlık, `success=false` ile kod 0 ve `abstractaccount_execution_failed` olayı olarak döner. Bkz. [Hesap Soyutlama](/developer-guide/account-abstraction#link-execution-result).

## Neler test edildi

Test ağında (`qorechain-diana`, v3.3.0) 20 Aralık 2026'da `@qorechain/sdk` 0.16.1 ve MetaMask tarzı anahtar olarak tek kullanımlık bir `ethers` cüzdanıyla çalıştırıldı. Hesap sahibi aynı zamanda röle olarak da görev yaptı. Bağlı anahtarın `send` ve `evm` izinleri, 3 saatlik bir son kullanma süresi ve bir harcama kuralı vardı (işlem başına 1,000,000 uqor, günlük 5,000,000 uqor, yalnızca `uqor`). Her anahtar `linkAuthenticatorMsgs` ile bağlandı.

| Adım | Sonuç |
| --- | --- |
| Modül yapılandırması, protokol özelliği listesi, `resolveAuthorizationForm`, metin oluşturucu | yukarıda gösterildiği gibi |
| Anahtarı bağlama (kural ve kimlik doğrulayıcı, sahibin imzaladığı tek bir işlemde) | kod 0, yükseklik 12,210,309, hash `44887936E6B522DC4B47B44B4486096556BA500842A9F1D10171B9616ACE4AA2` |
| `MsgExecuteCosmos`, **çıplak özet** üzerinde imza (nonce 0) | simülasyon sırasında, herhangi bir bloktan önce reddedildi: `the linked key must sign the readable QoreChain authorization for this action, chain and account (a signature over the bare digest is refused): authenticator signature replay binding mismatch`. Hata, `abstractaccount` kod 11 için kayıtlı metni taşır. Anahtarın nonce'u 0'da kaldı. |
| `MsgExecuteCosmos`, `personal_sign` ile okunabilir metin (nonce 0, 1000 uqor) | kod 0, `success: true`, yükseklik 12,210,312, hash `3A497D695C11AAC1572830D32E4830B6AE7B1EA5E5A63F277C03069CED213CFB` |
| `MsgExecuteCosmos`, EIP-712 tipli veri (nonce 1, 1000 uqor) | kod 0, `success: true`, yükseklik 12,210,314, hash `B4D98D10CA853676805A2D45E5BB6822555BEEF983744FEBC3EC22AFC5C1837B` |
| `MsgExecuteEVM`, okunabilir metin (nonce 2, 0.000001 QOR, gaz limiti 100000) | kod 0, `success: true`, 21,000 EVM gazı, yükseklik 12,210,317, hash `64C4427354BD53412DDB4F6B11AEA95F7698FE4824FC9BAB9ECF2ADC8FF3AAD9` |

Anahtarın nonce'u, kabul edilen üç yürütmeden sonra sırasıyla 0, 1, 2 ve ardından 3 olarak okundu ve reddedilen özet üzerinde ilerlemedi. Bu, onun EVM nonce'u değil, anahtar başına sıra olduğunu doğrular.

**Test edilmedi:** EIP-712 ile EVM hattı (tipli veriyle yalnızca Cosmos hattı çalıştırıldı), ayrı bir röle hesabı (sahip ve röle aynı hesaptı), anahtarın iptali (3 saat sonra süresi dolar) ve canlı olmayan ed25519 okunabilir biçimi. Python, Go, Rust ve Java yardımcıları çalıştırılmadı.
