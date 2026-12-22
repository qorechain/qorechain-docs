---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 ve v3.3.0"
sidebar_label: "v3.3.0 için RDK"
sidebar_position: 12
---

# RDK 0.10.0 ve v3.3.0

QoreChain v3.3.0, RDK ile rollup geliştirenler için dört şeyi değiştirir: yeni bir hesap, başka hiçbir şeyden önce kuantum sonrası anahtarını sahiplik kanıtı (proof of possession) ile kaydeder; ücretler her kitte varsayılan bir değere sahiptir; based rollup'lar batch ödüllerini prover'lara ve proposer'lara ödeyebilir; bir Solidity kontratı VM'ler arasında geri çağrılmayı isteyebilir. RDK 0.10.0, dördünü de destekleyen kit sürümüdür. Bu sayfa nelerin değiştiğini, nasıl kullanılacağını ve her bölümün nerede canlı olduğunu anlatır.

:::note v3.3.0 nerede canlı

* **Mainnet `qorechain-vladi`**: v3.3.0, 4,881,500 yüksekliğinde uygulanmıştır (governance yükseltmesi). Sahiplik kanıtı, hibrit imzalama ve VM'ler arası geri çağrı fonksiyonu bu yükseltmenin parçasıdır.
* **Testnet `qorechain-diana`**: v3.3.0 haftalardır çalışmaktadır ve bu sayfadaki kontroller 21 Aralık 2026'da oradan okunmuştur.
* **Mainnet'te VM'ler arası çağrılar**: v3.3.0'a yerleşiktir, mainnet'te governance aracılığıyla adım adım açılmaktadır. Bkz. [Geri çağrılı VM'ler arası çağrılar](#callback).

:::

## Bir bakışta neler değişti {#at-a-glance}

| Alan | v3.3.0 ile davranış |
| --- | --- |
| Anahtar kaydı | Yeni bir hesap yalnızca sahiplik kanıtı taşıyan `MsgRegisterPQCKeyV2` gönderebilir. Kitler bunu, ilk gerçek işlemden önce kendi başına bir işlemde gönderir. |
| Reddedilmeler | Yeni veya daha net kodlar: pqc 8, pqc 20, pqc 231 ve sdk 13. |
| Ücretler | Asgari gas fiyatı gas başına 0.1 uqor'dur. Ücret belirtmeyen bir çağrı simüle edilir ve kit tarafından fiyatlandırılır. |
| Batch ödülleri | Based bir rollup, veri ücretinin bir payını, batch gönderilmeden önce ona taahhütte bulunmuş hesaba ödeyebilir. |
| VM'ler arası geri çağrı | `executeCrossVMCallWithCallback(uint8,string,bytes)`, selector `0xe152b7a0`. |
| Anahtar kontrolleri | Kit, tamamı sıfır olan kuantum sonrası anahtarı yerelde reddeder; zincir de tamamı sıfır olan anahtarı reddeder (zayıf anahtarlar reddedilir). |

## RDK 0.10.0'ı kurun {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| Dil | Paket | 0.10.0 durumu |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | Yayında |
| Python | `qorechain-rdk` | Yayında |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | Yayında (`v0.10.0`) |
| Rust | `qorechain-rdk` | Yayında |
| Java | `io.github.qorechain:qorechain-rdk` | 0.9.1 şimdi Maven Central'da; 0.10.0 Ocak başında gelecek |

Registry'lerde 22 Aralık 2026'da kontrol edildi. Yukarıdaki Java satırı, 0.10.0'ı yalnızca Maven Central'a girdikten sonra (Ocak başı) kurar; o zamana kadar 0.9.1'i kullanın. v3.3.0 için kitler, 0.10.x aralığında SDK'ya (TypeScript `^0.10.0`) ve `qorechain-pqc` 0.2.x'e ihtiyaç duyar. `create-qorechain-rollup` 0.10.0 ile oluşturulan projeler `@qorechain/rdk` `^0.10.0` sürümüne bağlıdır. Sürüm notları [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0) adresindedir.

## Önce anahtarı sahiplik kanıtıyla kaydedin {#registration}

v3.3.0'dan itibaren kuantum sonrası anahtarı olmayan bir hesap yalnızca tek bir şey gönderebilir: sahiplik kanıtı taşıyan `MsgRegisterPQCKeyV2` (anahtarın zincir kimliği ve hesap üzerindeki kendi imzası). Anahtar kaydedilene kadar o hesabın diğer tüm mesajları reddedilir. Kitler bunu sizin yerinize yapar: hesabın zincirde anahtarı yoksa, kayıt mesajını kanıtıyla birlikte oluşturur ve kendi başına bir işlemde gönderir, ardından ilk gerçek işleminizi gönderir. Zaten kayıtlı bir anahtar olduğu gibi kullanılır.

Anahtar kaydı rehberi tam akışı, kanıt biçimini ve her hata için adım adım anlatımı içerir: [Anahtar kaydı](/developer-guide/key-registration). İmzalama kuralları [Kuantum sonrası imzalama](/developer-guide/post-quantum-signing) sayfasındadır.

Karşılaşabileceğiniz reddedilmeler, tam anlamlarıyla:

| Kod | Anlam | Ne yapmalı |
| --- | --- | --- |
| pqc 231 | Sahiplik kanıtı eksik veya doğrulanmıyor. Eksik kanıt CheckTx'te ücret alınmadan reddedilir; bir bloğa ulaşan geçersiz kanıt ücrete mal olur. | Kanıtı, kaydedilen anahtarla, zincir kimliği ve hesap üzerinden imzalayın. |
| pqc 8 | Hesabın henüz kuantum sonrası anahtarı yok, bu yüzden yalnızca anahtar kaydını gönderebilir (zincir "classical fallback not allowed" der). Dahil edilmeden önce reddedilir, ücret alınmaz. | Önce anahtarı kaydedin. |
| pqc 20 | Hesabın anahtarı var, bu yüzden her işlem hibrit imza gerektirir (zincir "hybrid PQC signature required" der). Dahil edilmeden önce reddedilir, ücret alınmaz. | Hem kuantum sonrası hem de klasik anahtarla imzalayın. |
| sdk 13 | Ücret, gas başına 0.1 uqor olan asgari gas fiyatının altındadır. Dahil edilmeden önce reddedilir, hiçbir şey alınmaz. | Ücreti yükseltin veya fiyatlandırmayı kite bırakın. |
| pqc 7 | Anahtar zaten kayıtlıdır. Zincirdeki anahtar hesabın kendi anahtarıysa kabul edilir; aksi halde `MsgRotatePQCKey` kullanın. | Hiçbir şey, veya bilerek anahtarı döndürün. |

Her kit, simülasyondaki bir reddedilmeyi kod, tür, mesaj ve ipucu olarak çözer. Simülasyon reddedilirse hiçbir şey gönderilmez.

## Varsayılan ücretler {#fees}

Zincir, gas başına 0.1 uqor asgari gas fiyatını uygular. Bu, her iki ağda da bir düğüm ayarıdır. Testnet'te `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config`, 21 Aralık 2026'da `minimum_gas_price` için `0.100000000000000000uqor` döndürdü. Sabit kodlamak yerine kullandığınız düğümden okuyun.

Bir çağrı ücret belirtmediğinde, beş kitin tamamı aynısını yapar:

1. İşlemi simüle edin.
2. Tahmini gas'ın 1.4 katını, asgari gas fiyatından ödeyin.
3. Düğüm tahmin vermezse 200000 gas'a geri dönün. Bu çoğu zaman yetersizdir (hibrit bir deposit daha fazlasına ihtiyaç duyar), bu yüzden işlemin gas'ı biter ve ücret yine de ödenir. Simülasyon yoksa ücreti kendiniz belirtin.

TypeScript'te bu `fee: "auto"` olup varsayılandır. Python, Go, Rust ve Java aynı davranışı 0.10.0'da kazandı. Yine de kendi ücretinizi verebilirsiniz.

Rollup modülünün kendi parametreleri vardır ve bunlar herkese açıktır. Canlı okuyun: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. Bunlar arasında bayt başına gönderilen veri ücreti, asgari gönderici teminatı ve aşağıdaki batch ödül ayarları bulunur.

## Based rollup'lar için batch ödülleri {#batch-rewards}

Based rollup, işlemleri zincirin sıraladığı rollup'tır ([v3.2.8'de RDK](/rollups/rdk-v328) sayfasına bakın). v3.3.0'dan itibaren böyle bir rollup, onu tüketen batch'ler için her gönderimin veri ücretinin bir kısmını tutar. Prover payı, bir zk rollup'ta prover'a gider. Proposer payı, diğer tüm rollup'larda proposer'a gider.

Testnet'te `GET /qorechain/rdk/v1/params`, 21 Aralık 2026'da şunu döndürdü:

| Parametre | Okunan değer | Anlam |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | Baz puan cinsinden prover payı (%10). |
| `proposer_reward_bps` | 1000 | Baz puan cinsinden proposer payı (%10). |
| `batch_rewards_off` | false | Ödüller etkindir. |
| `batch_reward_commit_ttl_blocks` | 1200 | Bir taahhüdün sona ermesine kadar geçen blok sayısı. |

Bunları sabit kodlamayın. Kullandığınız düğümden okuyun. `batch_rewards_off` true ise zincir ödül mesajlarını rdk 56 ile reddeder.

### Nasıl çalışır {#batch-rewards-flow}

1. **Taahhüt.** Ödenmek isteyen hesap, zincir kimliği, batch'in tüm içeriği ve kendi adresi üzerinden bir taahhütle `MsgCommitBatchReward` gönderir.
2. **Gönderim.** Sonraki bir blokta batch, `reward_to` o hesaba ayarlanarak gönderilir. Zincir taahhüdü, gönderilen haliyle batch'e karşı kontrol eder.
3. **Ödeme.** Batch kesinleştiğinde ödül `reward_to` hesabına gider.
4. **Gerekirse talep.** `reward_to` olmadan gönderilen bir batch, kesinleştikten sonra taahhütte bulunan hesap tarafından `MsgClaimBatchReward` ile bir kez talep edilir.

Taahhüde aynı anda iki kural uygulanır:

* bir sonraki batch indeksinden 15 ileriye kadar bir batch indeksi belirtmelidir (next ile next+15 arası);
* params'tan okunan `batch_reward_commit_ttl_blocks` blok sonra sona erer. Süresi dolan taahhütler blok başına birkaç tane olmak üzere temizlenir.

Taahhüt batch içeriğini kapsadığı için, kimse mempool'da bekleyen bir batch'i kopyalayıp ödülünü alamaz. Kimsenin taahhütte bulunmadığı bir batch her zamanki gibi sonuçlanır ve kimseye ödeme yapmaz.

| Kod | Anlam | Ne yapmalı |
| --- | --- | --- |
| rdk 56 | Batch ödülleri bu yükseklikte etkin değildir. | Ağın etkinleştirmesini bekleyin. |
| rdk 57 | Geçersiz batch ödül taahhüdü. | Daha önceki bir blokta, en fazla 15 ileride bir indekse, tam olarak gönderileceği haliyle batch'e taahhütte bulunun. |
| rdk 58 | Ödül talep edilemez, çünkü alacaklı gönderim sırasında bağlandı ve batch kesinleşti. | Yalnızca taahhütte bulunan hesap, bir kez ve yalnızca gönderim bir alacaklı belirtmediyse talep eder. |

## Asgari örnekler {#examples}

Bunlar, 0.10.0 kitleriyle bir çağrının biçimini gösterir. Aynı akış, testnet'te 20 Aralık 2026'da beş dilin hepsinde 0.10.0 derlemesiyle çalıştırıldı (bkz. [Testnet'te çalıştırma](#evidence)).

TypeScript, önce kanıtıyla anahtar kaydı, ardından `rewardTo` ile bir batch:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

Mnemonic'i ve kuantum sonrası anahtarı ortam değişkenlerinde veya bir anahtar deposunda tutun, asla kaynak dosyada tutmayın.

## Geri çağrılı VM'ler arası çağrılar {#callback}

VM'ler arası bir çağrıdan sonra geri çağrılması gereken bir kontrat, düz `executeCrossVMCall` yerine `executeCrossVMCallWithCallback(uint8,string,bytes)` (selector `0xe152b7a0`) kullanır. Argümanlar ve yanıt aynıdır. Böyle bir kontrat yeniden girilebilecek şekilde yazılmalıdır. Düz çağrı değişmemiştir. TypeScript'te bunu `encodeCrossVmCalldata({ ..., callback: true })` ile kodlayın. Geri çağrı istemek için hedef VM üzerinde 0x80 bitini asla ayarlamayın: zincir bu hedefi reddeder.

Nerede canlı: şu anda testnet'te. Mainnet'te v3.3.0'a yerleşiktir ve mainnet'te governance aracılığıyla adım adım açılmaktadır. Çalıştırılmış bir işlemle birlikte tam kontrat rehberi [Geri çağrılı VM'ler arası çağrılar](/developer-guide/cross-vm-callback) sayfasındadır. Düz çağrılar için RDK yardımcıları [Multi-VM](/rollups/multi-vm) sayfasındadır.

## 0.10.0'daki diğer değişiklikler {#also}

* Bilinmeyen bir yayın sonucundan sonra **güvenli yeniden gönderim** (`checkBeforeResend`): kit, yeniden göndermeden önce işlemi arar.
* **Rollup oluşturma yakımı**: kit yakım olayını her iki biçimde de okur. 4,881,500 mainnet yüksekliğinden itibaren olay `rollup_id` taşır; daha eski bloklar taşımaz.
* Henüz kesinleşmemiş batch'ler için **settlement makbuzları**. Bkz. [Settlement makbuzları](/rollups/settlement-receipts).

## Testnet'te çalıştırma {#evidence}

Testnet `qorechain-diana` üzerinde, 20 Aralık 2026'da, kanıtlı anahtar kaydı beş dilin hepsinde 0.10.0 derlemesiyle çalıştırıldı. Kayıt ve ilk yatırma işleminin her biri 0 kodu döndürdü (hash öneki ve soneki, blok yüksekliği):

| Dil | Kayıt | Yatırma |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

`reward_to` içeren bir batch commit edildi (E10FF1E3…5826 @12,210,203) ve gönderildi (B432759C…8408 @12,210,207); ödül talebi 7577 uqor. Rollup oluşturma yakımı (7D7AFC7B…8DEC @12,210,182) `rollup_id` taşır. Java çalıştırması 0.10.0 derlemesini kullandı; Maven Central sürümü Ocak başında gelir.

## Sınırlar {#limits}

* Maven Central'daki Java, Ocak başına kadar 0.9.1'de kalır. Bir sürüme güvenmeden önce registry'yi kontrol edin.
* Batch ödülleri, rollup'ın based olmasına ve ağda etkinleştirilmiş olmalarına (`batch_rewards_off` false) bağlıdır.
* VM'ler arası çağrılar mainnet'te henüz açık değildir.
