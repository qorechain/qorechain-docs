---
slug: /introduction/whats-new-v330
title: v3.3.0'da Yenilikler
sidebar_label: v3.3.0'da Yenilikler
---

# v3.3.0'da Yenilikler

v3.3.0 sürümü, kuantum sonrası korumayı ağa giren her şeye yayar: hesaplar, bloklar, düğüm bağlantıları, IBC aktarımları ve köprü yatırmaları. Ayrıca Quantum Vault'u, Solana uyumlu hattı, QoreChain Bridge'i ve gaz ücretini USDT ile ödeme imkanını getirir. Ana ağ `qorechain-vladi`, 22 Aralık 2026'da 4.881.500 yüksekliğinde (yönetişim önerisi 22) v3.2.10'dan v3.3.0'a geçti; test ağı `qorechain-diana` bu sürümü 8 Aralık 2026'dan beri çalıştırır.

Bakiye, adres, birim (`uqor`, 6 ondalık) veya zincir kimliği değişmez ve hiçbir şey taşınmaz.

:::note İki özellik grubu
**Yükseltmede ana ağda canlı olanlar:** [ilk tablodaki](#live-on-mainnet) maddeler. **v3.3.0'a yerleşik, ana ağda yönetişimle adım adım açılanlar:** [ikinci tablodaki](#governance-opens) maddeler. Bunlar test ağında canlıdır ve yükseltmeden beri ana ağda kapalıdır. Aşağıda bağlantısı verilen her sayfa, bir özelliğin hangi ağda canlı olduğunu belirtir.
:::

## Yükseltmede ana ağda canlı olanlar {#live-on-mainnet}

| Değişiklik | Sizin için anlamı | Oku |
| --- | --- | --- |
| Sahiplik kanıtı | Yeni bir kuantum sonrası anahtar kaydı (`register-key-v2`), kaydı yapanın anahtara sahip olduğunu gösteren bir kanıt taşımalıdır. Eski `register-key` reddedilir. Zaten kayıtlı anahtarlar çalışmaya devam eder. | [Anahtar kaydı](/developer-guide/key-registration) |
| İstisnasız hibrit imzalama | Cosmos hattındaki her işlem ML-DSA-87 ve secp256k1 imzalarını taşır. Anahtarsız bir hesap yalnızca kendi anahtar kaydını gönderebilir. | [Kuantum sonrası imzalama](/developer-guide/post-quantum-signing) |
| Kuantum sonrası konsensüs | Doğrulayıcılar yükseltmeden sonra bir ML-DSA konsensüs anahtarı kaydeder. Hibrit blok imzalama en erken yükseltmeden 43.200 blok sonra ve yalnızca stake edilmiş her doğrulayıcının anahtarı olduğunda başlar. Ortakların ve IBC'nin gördüğü blok başlıkları biçimini korur. Ana ağda etkinleşme yüksekliği 4,924,700'dür (24 Aralık 2026). | [Düğüm operatörleri](/developer-guide/node-operators-v330) |
| Hibrit düğüm bağlantıları | v3.3.0 çalıştıran düğümler X25519 ve ML-KEM-768 ile ve bir ML-DSA-65 kimliğiyle bağlanır. | [Düğüm operatörleri](/developer-guide/node-operators-v330) |
| ML-KEM anahtar kaydı | Bir hesap, başkalarının kendisine veri şifreleyebilmesi için tek bir açık şifreleme anahtarı yayımlar. Multisig hesaplar da bir tane tutabilir. | [ML-KEM anahtarları](/developer-guide/kem-keys) |
| EVM gaz sınırı | Bir işlem en fazla 16.777.216 gaz kullanabilir (önceden 30.000.000'du). | [EVM geliştirme](/developer-guide/evm-development) |
| VM'ler arası geri çağırma | Sözleşmeler `executeCrossVMCallWithCallback` ile VM'ler arasında çağrı yapar. | [Geri çağırmalı VM'ler arası çağrılar](/developer-guide/cross-vm-callback) |
| Okunabilir yetkilendirme | Bağlı bir cüzdan anahtarı, çıplak bir özet yerine okunabilir bir metni veya EIP-712 verisini imzalar. Soyut hesaplar şimdilik ana ağda kapalı kalır. | [Bağlı anahtarlar](/developer-guide/linked-key-signing) |
| Arama sınırları | `tx_search` ve `block_search`, 100.000'den fazla sonuçla eşleşen bir sorguyu reddeder. Yükseklik aralığıyla sorgulayın. | [Düğüm operatörleri](/developer-guide/node-operators-v330#rpc-search) |
| Etkin statik EVM precompile yok | Ana ağda yükseltme sırasında statik precompile'ların hiçbiri etkin değildir. Her biri yalnızca sonraki bir yönetişim önerisiyle açılır. | [EVM precompile'ları](/developer-guide/evm-precompiles) |

## v3.3.0'a yerleşik, ana ağda yönetişimle adım adım açılanlar {#governance-opens}

Bu özellikler v3.3.0 ikilisinde bulunur ve bugün test ağında çalışır. Ana ağda kapalı başlar ve yalnızca ayrı yönetişim oylarıyla açılır. Yükseltme sırasında burada hiçbir şey ana ağ kullanıcılarına açık değildir.

| Özellik | Tek satırda | Oku |
| --- | --- | --- |
| Quantum Vault | Gecikmeli çekimleri, ikinci bir kuantum sonrası aileden çevrimdışı kurtarma anahtarını ve anında dondurmayı olan bir kasa. | [Quantum Vault](/user-guide/quantum-vault), [CLI kılavuzu](/developer-guide/quantum-vault-cli) |
| Solana uyumlu hat (SVM) | QoreChain üzerinde Solana programları ve cüzdanları; EVM, SVM ve QoreChain Native arasında VM'ler arası çağrılarla. | [v3.3.0'da SVM](/developer-guide/svm-v330) |
| QCB köprüsü | Ethereum, Base, BNB Chain ve Solana için QoreChain'in kendi hafif istemcileriyle doğrulanan bir köprü. Önce gelen yön; giden yön ve sarmalanmış QOR yalnızca harici bir denetimden sonra. | [QCB köprüsü](/developer-guide/qcb-bridge) |
| QORel ile IBC | QoreChain aktarıcısı hibrit işlemler imzalar; yönetişim bir komite belirlediğinde komite ortak başlıklarını onaylayabilir. | [QORel](/qorel/overview) |
| USDT ile gaz | Ücretleri USDT ile ödeme mekanizması kuruludur ve kapalıdır. | [USDT ile gaz ödemek](/developer-guide/usdt-gas) |

## Cüzdanlar ve araçlar

- **QoreX 1.2.9** eski bir anahtarı bir kez, otomatik olarak kanıtlar; bağlı anahtarlara okunabilir bir yetkilendirme gösterir; ve bir ML-KEM anahtar penceresi ekler. Bkz. [ML-KEM anahtarları](/developer-guide/kem-keys#qorex).
- **SDK'lar:** TypeScript, Python, Go ve Rust için [SDK 0.17.1](/sdk/install#whats-new-0171) (Java 0.16.1; 0.16.2, 0.17.0 ve 0.17.1, 1 Ocak 2027'den sonra gelecek; v3.3.0 için istemci desteği [0.16.2](/sdk/install#whats-new-0160) ile geldi), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2 ve QoreSeal 0.2.2.

## Yükseltme günü

Operatörler ve borsalar: [v3.3.0'da düğüm işletmek](/developer-guide/node-operators-v330) sayfasını izleyin. Kullanıcılar ve geliştiriciler: [v3.3.0 ana ağ yükseltmesi](/developer-guide/upgrade-v330). Geçiş sırasında blok üretilmeyen kısa bir duraklama olur; bloklar yeniden başlayana kadar RPC, REST ve EVM uç noktaları takılır veya hata döndürür, bu yüzden servisler hata bildirmek veya bir işlemi iki kez göndermek yerine beklemeli ve yeniden denemelidir.
