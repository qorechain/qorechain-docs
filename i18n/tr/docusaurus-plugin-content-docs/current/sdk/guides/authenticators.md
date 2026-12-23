---
slug: /sdk/guides/authenticators
title: Kimlik Doğrulayıcılar ve Yetkilendirilmiş Harcama
sidebar_label: Kimlik Doğrulayıcılar
sidebar_position: 8
---

# Kimlik doğrulayıcılar ve yetkilendirilmiş harcama

**Kimlik doğrulayıcı şeritleri** (SDK 0.7.0, zincir **v3.1.85**), bağlı bir
harici anahtarın — bir Phantom **ed25519** anahtarı ya da bir MetaMask / EVM
**secp256k1** anahtarı — TEK kanonik **PQC zorunlu** hesaptan, en az yetki
ilkesine dayalı, harcama limitli ve iptal edilebilir koşullarla, **harici
anahtar hiçbir zaman bir ML-DSA eş-imzası üretmeden** harcama yapmasına olanak
tanır.

Bu, zincirin
[hesap soyutlama](/developer-guide/account-abstraction) modülünün SDK
tarafındaki karşılığıdır.

:::danger Mainnet'te kullanılamaz
`x/abstractaccount` modülü `qorechain-vladi` (mainnet) üzerinde
**devre dışıdır**: `GET /qorechain/abstractaccount/v1/config` yanıtı
`"enabled": false` döndürür. Zincir v3.2.0'dan itibaren bu bayrak her yolda
uygulanır (soyut hesap oluşturma, bir kimlik doğrulayıcı bağlama ve hem
`MsgExecuteEVM` hem de `MsgExecuteCosmos`) ve zincir bunları `abstract account module is disabled` (kod 9) hatasıyla reddeder. Sıradan bir hesap bunu açamaz: modül yapılandırması yalnızca bir yönetişim
önerisiyle (`MsgUpdateConfig`) değişir.
`qorechain-diana` testnet'inde aynı rota 27 Ekim 2026'da
`"enabled": true` döndürdü; bu nedenle aşağıdaki akışlar orada denenebilir. Modül
orada etkinleştirilene kadar mainnet için bağlı anahtar ya da yetkilendirilmiş
harcama akışı oluşturmayın ve böyle bir akışı sunmadan önce bayrağı hedeflediğiniz ağda kontrol edin.
:::

## Aktarıcı (relayer) modeli

Bir **aktarıcı (relayer)** işlemi gönderir ve ücretleri öder. Aktarıcının kendi
hibrit (klasik + ML-DSA-87) imzası, zarf üzerinde ante işleyicisini karşılar;
bu nedenle kanonik hesabın PQC imzasına zincir üzerinde **gerek yoktur**.
Yetkilendirme, bunun yerine bağlı anahtarın alan ayrımlı (domain-separated),
tekrar oynatmaya (replay) karşı bağlanmış bir **sign-bytes** özeti üzerindeki
imzasıdır.

```text
 Phantom / MetaMask key            Relayer (pays fees)             Chain
 ─────────────────────            ───────────────────            ─────
 sign(authSignBytes)  ──────────▶ wrap in Msg, sign envelope ──▶ verify authenticator sig
                                                                  check permission + rule
                                                                  spend FROM canonical account
```

Aktarıcı, sahipten **farklı** bir hesaptır. Kimlik doğrulayıcının imzaladığı
nonce, zincir tarafından tutulan bağlı anahtarın kendi sıra numarasıdır
([Nonce değerleri](#nonces) bölümüne bakın); hesabın EVM nonce değeri değildir.

## Üç şerit

| Şerit | Mesaj | Sign-bytes | Ne harcar |
| --- | --- | --- | --- |
| EVM | `MsgExecuteEVM` | `evmAuthSignBytes` | hesabın `0x` adresinden yerel QOR / EVM çağrısı |
| Native | `MsgExecuteCosmos` | `cosmosAuthSignBytes` | hesaptan `x/bank` üzerinden yerel QOR |
| Anahtar rotasyonu | `MsgRotatePQCKey` | `rotationSignBytes` | (hesabın PQC anahtarını döndürür) |

Mesaj tür URL'leri `/qorechain.abstractaccount.v1.MsgExecuteEVM`,
`/qorechain.abstractaccount.v1.MsgExecuteCosmos` ve
`/qorechain.pqc.v1.MsgRotatePQCKey` şeklindedir.

## Bir Phantom kimlik doğrulayıcısı kaydetme

Bir anahtarı bağlamak **sahip imzalıdır** (kanonik hesap tarafından yapılan
normal bir hibrit işlem): `MsgRegisterAuthenticator`, anahtarı (şema + ham
pubkey baytları), verilen `permissions` yetkilerini ve bir `expiryUnix` oturum
son tarihini belirtir ve bağlanan anahtarın [sahiplik kanıtını](#link-v328) taşır.
Harcama limitleri, `MsgUpdateSpendingRules` aracılığıyla bir `SpendingRule` ile
eklenir. `linkAuthenticatorMsgs` (SDK 0.14.0 veya sonrası) iki mesajı gönderilecek
sırayla oluşturur:

```ts
import { linkAuthenticatorMsgs, signAuthenticatorLinkPhantom } from "@qorechain/sdk";

// 1) The Phantom key signs the link message (Phantom signMessage).
const proof = await signAuthenticatorLinkPhantom({
  chainId: "qorechain-diana",
  account: canonicalAccount, // the PQC-required account ("qor1…")
  wallet: window.solana,
});

// 2) Build the spending rule and the link, in the order to send them.
const msgs = linkAuthenticatorMsgs({
  owner: canonicalAccount,
  chainId: "qorechain-diana",   // optional: checks the proof before anything is built
  scheme: proof.scheme,         // "ed25519" for Phantom
  pubkey: proof.pubkey,
  possessionProof: proof.possessionProof,
  permissions: ["send"],        // e.g. "send", "evm", "svm"; never "all" for a hot key
  expiryUnix: Math.floor(Date.now() / 1000) + 7 * 24 * 3600, // 7 days
  label: "phantom",
  // Replaces the account's rules wholesale: pass every rule to keep.
  spendingRules: [
    {
      id: "phantom-hot",
      perTxLimit: "1000000",    // ≤ 1 QOR per spend
      dailyLimit: "10000000",   // ≤ 10 QOR per day
      allowedDenoms: ["uqor"],
      enabled: true,
    },
  ],
});

// Sign `msgs` in ONE owner-signed hybrid transaction, for example with
// client.connectTx(ownerSigner, { pqcKeypair }) and tx.signAndBroadcast(msgs, "auto").
```

:::caution Bir kural, yalnızca var olduğunda bir anahtarı sınırlar
Zincir, ayarlıysa ve `enabled` ise kimlik doğrulayıcının kendi kuralını; aksi
halde hesaptaki ilk `enabled` kuralı kullanır. `enabled: false` ile saklanan bir
kural, sıfır limit değil, limitsizlik anlamına gelir. Zincir v3.2.8'den beri
`send`, `evm`, `deploy`, `svm` veya `all` iznine sahip bir anahtarın her denom'u
sınırlayan bir kuralı olmalıdır: bu kural olmadan bağlanamaz ve daha önce
bağlanmış bir anahtar işlem yapmaya çalıştığında reddedilir.
`MsgRegisterAuthenticator` herhangi bir kural taşımaz; bu yüzden hesap kuralını
`MsgUpdateSpendingRules` ile ayarlayın ve yalnızca anahtarın
ihtiyaç duyduğu yetkileri kaydedin. Bir limit, bağlı bir anahtarın verebileceği
zararı sınırlar; anahtarın iptal edilmesinin yerini tutmaz. Harcama kuralları yalnızca
authenticator'ları ve oturum anahtarlarını bağlar, sahibin kendi anahtarını değil
(EVM şeridinde sahibin anahtarı EVM penceresiyle sınırlanır).
:::

Bir anahtarı anında devre dışı bırakmak için sahip,
`msg.abstractaccount.revokeAuthenticator({ owner, accountAddress, scheme,
pubkey })` mesajını yayınlar.

### Zincir v3.2.8'den itibaren bağlama (SDK 0.14.0) {#link-v328}

Zincir v3.2.8'den itibaren (test ağı 12 Kasım 2026'dan beri, ana ağ 18 Kasım 2026'dan beri)
yukarıdaki kayıt, bir **sahiplik kanıtı** taşımadıkça reddedilir: bağlanan anahtar,
zinciri, hesabı, şemayı ve anahtarı adlandıran düz metin bir mesajı imzalar.
`send`, `evm`, `deploy`, `svm` veya `all` iznine sahip bir anahtar için ayrıca
hesabın ilk etkin harcama kuralının her denom'u sınırlaması gerekir. SDK 0.14.0'da
ikisi için de yardımcılar vardır: yukarıdaki örnek, bağlantı mesajını Phantom ile
imzalar (`signAuthenticatorLinkPhantom`) ve `linkAuthenticatorMsgs`, harcama kuralını
ve bağlantıyı sahibin imzaladığı tek bir işlem için oluşturur. Bu sayfadaki bağlama
örnekleri SDK 0.15.0'a karşı tür denetiminden geçer ve bir ağa gönderilmedi.

SDK'da diğer anahtar türleri için `signAuthenticatorLinkEd25519`,
`signAuthenticatorLinkSecp256k1`, `signAuthenticatorLinkEip191` ve
`signAuthenticatorLinkMetaMask` da vardır; kayıt oluşturucuları boş bir kanıtı reddeder.
v3.2.8'in altındaki bir ağda kanıt isteğe bağlı kalır.

v3.2.8'den itibaren yetkilendirilmiş ve başarısız olan bir `MsgExecuteEVM` veya
`MsgExecuteCosmos`, kod 0 bir işlemin içinde `success=false` döndürür ve yine de
nonce değerini tüketir. Bir aktarıcı yayınından sonra `assertAuthenticatorExecutionsSucceeded(result, messages)`
çağırın ya da her sonucu okumak için `decodeAuthenticatorExecutions` kullanın; böylece
başarısız bir yürütme başarılı sanılmaz.

## Phantom'dan harcama (Native şeridi, bir aktarıcı üzerinden)

Anahtar bağlandıktan sonra tarayıcı, aktarıcıya hazır bir `MsgExecuteCosmos`
oluşturur: `buildPhantomExecuteCosmos` alan ayrımlı özeti yeniden oluşturur,
Phantom'a imzalatır (`signMessage`) ve `{ typeUrl, value }` mesajını döndürür.

**Tarayıcı (Phantom kullanıcısı):**

```ts
import { buildPhantomExecuteCosmos } from "@qorechain/sdk";

// window.solana is a Phantom-style wallet: { publicKey, signMessage }.
const msgExecute = await buildPhantomExecuteCosmos({
  wallet: window.solana,
  relayer: relayerAddress,       // who will submit + pay fees
  chainId: "qorechain-vladi",
  account: canonicalAccount,     // the PQC-required owner
  to: recipient,                 // "qor1…"
  amount: "100uqor",             // single-coin amount string
  nonce,                         // the per-authenticator sequence for (account, pubkey)
});

// Ship `msgExecute` to your relayer service (it is already signed by Phantom):
await fetch("/api/relay", {
  method: "POST",
  body: JSON.stringify({
    typeUrl: msgExecute.typeUrl,
    value: {
      ...msgExecute.value,
      pubkey: Buffer.from(msgExecute.value.pubkey).toString("base64"),
      signature: Buffer.from(msgExecute.value.signature).toString("base64"),
      nonce: msgExecute.value.nonce.toString(),
    },
  }),
});
```

**Sunucu (aktarıcı):** zarfı hibrit yolu (`signAndBroadcastHybrid`, `rest`
geçirilerek) kullanarak **kendi** hesabıyla imzalar ve ücretleri öder.
Aktarıcının ML-DSA-87 anahtarı, her hesapta olduğu gibi kayıtlı olmalıdır.
Mesajın içindeki kimlik doğrulayıcı imzası, sahibin hesabından harcama yapma
yetkisidir.

```ts
import { StargateClient } from "@cosmjs/stargate";
import {
  deriveNativeAccount,
  directSignerFromPrivateKey,
  derivePqcCanonical,
  signAndBroadcastHybrid,
  qorechainRegistry,
} from "@qorechain/sdk";

const REST = "https://api.qore.host";
const RPC = "https://rpc.qore.host";

// The relayer's OWN account: a different account than the owner.
const mnemonic = process.env.RELAYER_MNEMONIC!;
const relayer = await deriveNativeAccount(mnemonic);
const signer = await directSignerFromPrivateKey(relayer.privateKey, "qor");
const pqcKeypair = derivePqcCanonical(relayer.address, mnemonic);

const transport = await StargateClient.connect(RPC);
const info = await transport.getSequence(relayer.address);

// `msgExecute` is the message decoded from the request. The relayer pays fees.
const result = await signAndBroadcastHybrid({
  registry: qorechainRegistry(),
  signer,
  pqcKeypair,
  messages: [msgExecute],
  fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" },
  chainId: "qorechain-vladi",
  accountNumber: info.accountNumber,
  sequence: info.sequence,
  rest: REST,
  transport,
});
console.log(result.transactionHash);
```

Uçtan uca çalıştırılabilir bir sürüm (Phantom yerine yerel bir ed25519 anahtarı
kullanan)
[`authenticator-spend`](https://github.com/qorechain/qorechain-sdk/tree/main/examples/authenticator-spend)
örneğidir.

## MetaMask'ten harcama (EVM şeridi)

Bir MetaMask anahtarı **20 baytlık ETH
adresi** (şema `secp256k1`) üzerinden bağlanır ve aynı türden bir özet
üzerindeki 65 baytlık EIP-191 `personal_sign` imzasıyla harcamaları
yetkilendirir.

**1) Sahip, MetaMask adresini bağlar** (sahip imzalı, hibrit):

```ts
import { linkAuthenticatorMsgs, signAuthenticatorLinkMetaMask } from "@qorechain/sdk";

const [ethAddress] = await window.ethereum.request({
  method: "eth_requestAccounts",
  params: [],
});

// The MetaMask key signs the link message (EIP-191 personal_sign).
const proof = await signAuthenticatorLinkMetaMask({
  chainId: "qorechain-diana",
  account: canonicalAccount,
  provider: window.ethereum,
  address: ethAddress,          // 0x-hex 20-byte address = the authenticator pubkey
});

const msgs = linkAuthenticatorMsgs({
  owner: canonicalAccount,
  chainId: "qorechain-diana",
  scheme: proof.scheme,         // "secp256k1"
  pubkey: proof.pubkey,         // the 20 address bytes
  possessionProof: proof.possessionProof,
  permissions: ["evm"],         // EVM lane only
  expiryUnix: Math.floor(Date.now() / 1000) + 24 * 3600, // 24 h session
  label: "metamask",
  // Replaces the account's rules wholesale: pass every rule to keep.
  spendingRules: [
    { id: "metamask-hot", enabled: true, perTxLimit: "1000000", allowedDenoms: ["uqor"] },
  ],
});
// broadcast `msgs` owner-signed (hybrid) in one transaction
```

**2) MetaMask bir EVM transferini yetkilendirir** — `buildMetaMaskExecuteEvm`
özeti oluşturur, sağlayıcıdan `personal_sign` (EIP-191) ister ve aktarıcıya
hazır bir `MsgExecuteEVM` döndürür:

```ts
import { buildMetaMaskExecuteEvm } from "@qorechain/sdk";

const msgExecute = await buildMetaMaskExecuteEvm({
  provider: window.ethereum,   // any EIP-1193 provider
  address: ethAddress,         // the linked 20-byte address (0x-hex)
  relayer: relayerAddress,
  chainId: "qorechain-vladi",
  account: canonicalAccount,   // the PQC-required owner
  to: "0xRecipient…",          // 0x-hex recipient
  value: "1000000000000000000",// decimal wei string (EVM lane: 18 decimals)
  gasLimit: 100000,
  nonce: authSequence,         // the linked key's authenticator sequence (see Nonces) — NOT the EVM nonce
  digestVersion: "v2",         // from chain v3.2.3 (see "Sign-bytes"); use resolveEvmAuthDigestVersion
});
// hand `msgExecute` to the relayer, exactly as in the Phantom flow
```

`buildMetaMaskExecuteCosmos`, Native şeridi için aynı şekilde çalışır
(`to: "qor1…"`, `amount: "100uqor"`, `nonce` = kimlik doğrulayıcı başına
sıra numarası). Anahtarları ve imzaları kendiniz yönetiyorsanız eşleşen
düşük seviyeli oluşturucular da vardır: `executeEvmMsg`,
`executeCosmosMsg`, `registerEthAuthenticatorMsg`, `revokeAuthenticatorMsg`,
`rotatePqcKeyMsg`.

## Sign-bytes (bayt düzeyinde birebir)

İki bayt yardımcısı vardır: `BE64(n)` 8 baytlık big-endian bir tamsayıdır;
`LP(bytes)` ise `BE64(len) ‖ bytes` (uzunluk önekli) biçimindedir.

**EVM şeridi** — `evmAuthSignBytes({ chainId, account, pubkey, to, value, data, nonce })`
32 baytlık bir özet döndürür:

```text
sha256( "qorechain-evm-auth-v1"
        ‖ LP(chainId) ‖ LP(account) ‖ LP(pubkey)
        ‖ LP(to) ‖ LP(value) ‖ LP(data) ‖ BE64(nonce) )
```

`to` `0x`-hex alıcı adresi, `value` ondalık wei dizesi, `data` ise ham
calldata'dır.

**EVM şeridi, v2 (zincir v3.2.3)** — `evmAuthSignBytesV2({ …, gasLimit })`
çağrının gas limitini ekler; böylece bir aktarıcı geçerli bir imzayı başka bir
limitle yeniden oynatamaz. Zincir her blokta tam olarak tek bir biçimi doğrular:
v3.2.3 yükseltmesinin altında v1, ondan itibaren v2. `resolveEvmAuthDigestVersion({ rest })`
ağ v3.2.3'ü uyguladıktan sonra `"v2"`, öncesinde `"v1"` döndürür; 
`buildPhantomExecuteEvm` / `buildMetaMaskExecuteEvm` ise `digestVersion` alır
(varsayılan `"v1"`'dir; bu yüzden v3.2.3 veya sonrasındaki bir ağda `"v2"` geçirin).
`gasLimit` sıfırdan farklı olmalıdır.

```text
sha256( "qorechain-evm-auth-v2"
        ‖ LP(chainId) ‖ LP(account) ‖ LP(pubkey)
        ‖ LP(to) ‖ LP(value) ‖ LP(data) ‖ BE64(nonce) ‖ BE64(gasLimit) )
```

**Native şeridi** — `cosmosAuthSignBytes({ chainId, account, pubkey, to, amount, nonce })`
32 baytlık bir özet döndürür:

```text
sha256( "qorechain-cosmos-auth-v1"
        ‖ LP(chainId) ‖ LP(account) ‖ LP(pubkey)
        ‖ LP(to) ‖ LP(amount) ‖ BE64(nonce) )
```

`amount`, kanonik tek-coin dizesidir (ör. `100uqor`).

**Rotasyon** — `rotationSignBytes(chainId, algorithmId, account, oldPub, newPub)`
her iki anahtarın da imzaladığı dizeyi (UTF-8 halini) döndürür:

```text
qorechain-pqc-rotate-v1|<chainId>|<algorithmId>|<account>|<oldHex>|<newHex>
```

## Nonce değerleri {#nonces}

Her iki şerit de `(account, pubkey)` için **kimlik doğrulayıcı başına sıra
numarasını** kullanır: zincirin her bağlı anahtar için tuttuğu, 0'dan başlayan ve
her başarılı yürütmede artırılan bir sayaç.

- `MsgExecuteEVM.nonce` bu sayaçtır, hesabın EVM nonce değeri
  (`eth_getTransactionCount`) **değildir**.
- `MsgExecuteCosmos.nonce` aynı türden bir sayaçtır.

Zincir v3.2.4'ten (her iki ağ da rotayı sunar) ve SDK 0.10.0 veya sonrasından itibaren sayacı
takip etmek yerine okuyabilirsiniz: `fetchAuthNonce({ rest, address, pubkey })`,
`GET /qorechain/abstractaccount/v1/auth_nonce/{address}/{pubkey_hex}` adresini çağırır ve
`{ nonce, linked }` döndürür. Hiç yürütmemiş bir anahtar 0 okur ve sayaç, artık
bağlı olmayan bir anahtar için de tutulur (`linked` hangisi olduğunu söyler). Zincirin
güncel sayacı olmayan bir değer göndermek bir tekrar oynatma (replay) reddiyle
sonuçlanır (`abstractaccount` kodu 11, aşağıya bakın). Daha eski bir SDK veya zincirle
onu bağlı anahtar başına kendiniz takip edin: yeni bağlanmış bir anahtar için 0,
zincirin kabul ettiği her yürütmeden sonra +1.

## Saklanan kuralları ve bağlı anahtarları okuma {#reads}

Zincir v3.2.5'ten (SDK 0.12.0) itibaren her iki ağa, bir hesabın sakladıklarını
işlemlerden yeniden kurmak yerine doğrudan sorabilirsiniz:

* `fetchSpendingRules({ rest, address })`, harcama kurallarını hesap genelinde ve
  bağlı anahtar başına okur (`GET /qorechain/abstractaccount/v1/accounts/{address}/spending_rules`).
* `fetchAuthenticators({ rest, address })`, bağlı anahtarları, iptal edilenler dahil
  okur (`.../accounts/{address}/authenticators`).
* `msg.abstractaccount.updateConfig`, modülün sınırlarını belirleyen yönetişim
  mesajıdır (yetkili, yönetişim modülü hesabıdır; bu yüzden sıradan bir hesap onu
  gönderemez). SDK değerleri imzalamadan önce denetler.

Kurallar zincirin denetlediği gibi denetlenir: bir `erc20/`, `erc721/` veya `erc1155/` denom'u
bir `0x` sözleşme adresi belirtmelidir ve modülün 8 (geçersiz harcama kuralı)
ve 9 (modül devre dışı) kodları adlandırılır. Modül mainnet'te hâlâ kapalıdır
ve testnet'te etkindir.

## Yetki şeması

Zincir, istemcilerin kapsamları dizeleri sabit kodlamadan doğrulayabilmesi ve
`schema_version` aracılığıyla sapmaları tespit edebilmesi için kanonik kimlik
doğrulayıcı yetki taksonomisini yayınlar:

```ts
// REST (LCD):
const schema = await client.rest.getPermissionSchema();

schema.schema_version;      // bumps on any taxonomy/mapping change
schema.permissions;         // ["send", "evm", "svm", "all", ...]
schema.msg_permissions;     // { "/qorechain.abstractaccount.v1.MsgExecuteEVM": "evm", ... }
schema.key_management_msgs; // typeURLs NEVER delegable to a linked key
```

REST rotası `GET /qorechain/abstractaccount/v1/permission_schema` şeklindedir;
tipli gRPC sorgu istemcisi aynı veriyi
`clients.abstractaccount.permissionSchema()` olarak sunar. Modül ayrıca
`/config`, `/accounts` ve `/accounts/{address}` rotalarını da sunar.

## Hata kodları

Hatalar, kullanıcı dostu bir `kind` alanıyla `decodeTxError` üzerinden çözülür:

| Codespace | Kod | Kind |
| --- | --- | --- |
| `abstractaccount` | 5 | `spending_limit_exceeded` |
| `abstractaccount` | 6 | `session_key_expired` |
| `abstractaccount` | 10 | `permission_denied` |
| `abstractaccount` | 11 | `authenticator_replay` |
| `pqc` | 21 | `hybrid_verify_failed` |

```ts
import { decodeTxError } from "@qorechain/sdk";

const decoded = decodeTxError({
  code: result.code,
  codespace: result.codespace,
  rawLog: result.rawLog,
});

switch (decoded.kind) {
  case "spending_limit_exceeded": // over the per-tx or daily SpendingRule
    break;
  case "session_key_expired":     // expiryUnix passed — re-register the key
    break;
  case "permission_denied":       // scope missing — check the permission_schema
    break;
  case "authenticator_replay":    // wrong nonce — refetch and re-sign
    break;
  case "hybrid_verify_failed":    // ML-DSA sig did not verify (see note below)
    break;
}
```

`hybrid_verify_failed`, ML-DSA-87 imzasının doğrulanmadığı anlamına gelir. Neden
hedged imzalama değildir (zincir hedged ve deterministik ML-DSA-87 imzalarını
aynı şekilde kabul eder); bkz.
[Kod 21 sorun giderme](/developer-guide/post-quantum-signing#code-21). Ayrıca,
0.6.1 öncesi bir SDK hibrit uzantıyı JSON olarak kodladıysa da bu hatayı
görürsünüz (yükseltin - bkz.
[Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc#hybrid-signing)).

## Anahtar rotasyonu {#key-rotation}

Bir hesabın ML-DSA-87 anahtarını, **aynı** algoritmadan yeni bir anahtara
döndürün — örneğin eski chain-bridge türevli bir anahtarı
(`shake256(mnemonic)`) kanonik adres-bağlı anahtara
(`shake256("qorechain:pqc:v1|addr|mnemonic")`) taşımak için:

```ts
import { rotatePqcKeyMsgFromMnemonic, derivePqcLegacy } from "@qorechain/sdk";

const { msg, oldKeypair, newKeypair } = rotatePqcKeyMsgFromMnemonic({
  account,
  mnemonic,
  chainId: "qorechain-vladi",
  // oldDerivation: "bridge" (legacy), newDerivation: "adapter" (canonical) by default
});
// broadcast `msg` BY the account, cosigned (hybrid) with the OLD key —
// both keys dual-sign the rotation bytes (old proves ownership, new proves control).
```

`derivePqcLegacy(mnemonic)`, ihtiyaç duyduğunuzda (ör. rotasyon zincire
işlenene kadar imzalamaya devam etmek için) eski anahtar çiftini kendi başına
yeniden üretir.

Bu yardımcı kanonik, eski (legacy) ve ham yazım anahtarlarını kapsar. Bir anahtarı
sonraki nesline rotasyon için (SDK 0.17.0)
[Sonraki nesle rotasyon](/sdk/concepts/accounts-pqc#pqc-next-rotation) bölümüne bakın.

## Sonraki adımlar

- [Hesaplar ve PQC imzalama](/sdk/concepts/accounts-pqc) — birleşik hesaplar ve
  hibrit imzalama.
- [Hesap soyutlama](/developer-guide/account-abstraction) — zincir tarafındaki
  modül.
- Çalıştırılabilir örnek:
  [`authenticator-spend`](https://github.com/qorechain/qorechain-sdk/tree/main/examples/authenticator-spend).
