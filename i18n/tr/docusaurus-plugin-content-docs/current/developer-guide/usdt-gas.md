---
slug: /developer-guide/usdt-gas
title: "USDT ile Gaz Ödemek"
sidebar_label: USDT ile Gaz Ödemek
---

# USDT ile Gaz Ödemek {#usdt-gas}

QoreChain, QOR dışında listelenmiş bir token ile ücret kabul edebilir. Zincir o tokeni alır ve ücreti onun QOR değeri öder. Mekanizma gaz soyutlama modülüdür. USDT için v3.3.0'da kuruludur ve **kapalıdır**.

:::caution Durum
**USDT ile gaz ödemek v3.3.0'a yerleşiktir ve ana ağda yönetişimle adım adım açılır.** Ana ağda canlı değildir. Test ağında mekanizma canlıdır ama USDT listelenmemiştir, bu yüzden yalnızca `uqor` kabul edilir (20 Aralık 2026'da okundu). USDT ancak yönetişim tokeni listeledikten ve dönüşüm tamponunu fonladıktan sonra listelenebilir.
:::

## Nasıl çalışır {#how}

1. İşlem tam olarak bir coinlik ücret taşır. Birimi `uqor` ise normal ücret yolu çalışır. Başka bir birimse dönüşüm yolu çalışır.
2. Token, yönetişimin belirlediği kabul edilen ücret tokenleri listesinde olmalıdır. Değilse işlem reddedilir.
3. Zincir ücreti, yönetişimin belirlediği bir kurla QOR cinsinden değerler: ya belirli bir yükseklikte sona eren sabit bir kur ya da bir QoreChain havuzundan alınan bir fiyat. Yönetişimin belirlediği küçük bir marj uygulanır ve dönüştürülmüş bir ücret, bir QOR ücretiyle aynı asgari gaz fiyatını karşılamalıdır.
4. Ücret tokeni bir modül tamponuna (float) girer. Float, QOR değerini ücret toplayıcıya öder. Yönetişim floatı fonlamalıdır ve float ödeyemezse işlem reddedilir.
5. İşlem, her yerel hat işlemi gibi yine hibrit kuantum sonrası imza gerektirir. Bkz. [Kuantum Sonrası İmzalama](/developer-guide/post-quantum-signing).

Bu, yerel hat (Cosmos işlemi) özelliğidir. Yalnızca EVM işlemleri gönderen cüzdanlar bunu kullanmaz.

## Durumu okuyun {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST (test ağı tabanı `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

Test ağının 20 Aralık 2026'da verdiği yanıtlar:

- `config`: `enabled` değeri `true`, kabul edilen tokenler yalnızca `uqor` içerir.
- `conversion_rate?denom=uqor`: kur `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`, neden `not accepted for fee payment`.
- `float`: 5 `uqor` bakiye.

Bir cüzdan önce `conversion_rate` değerini okumalıdır. `usable` tokenin şimdi ücret ödeyip ödeyemeyeceğini, `reason` ise neden ödeyemeyeceğini söyler.

## Yönetişim etkinleştirdiğinde örnek {#example}

:::note Denenmiş bir örnek değil
USDT henüz hiçbir ağda listelenmemiştir, bu yüzden bu örnek çalıştırılmamıştır. Birim ve tutar örnektir. Yönetişimin listelediği birimi ve sorgunun döndürdüğü kuru kullanın.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

Gazı simülasyonla tahmin edin, sonra listelenmiş tokenle, dönüşümden sonra QOR asgarisini biraz payla karşılayan bir ücret seçin.

## Sınırlar {#limits}

- Ana ağda kapalı ve test ağında listelenmemiş. Bugün burada hiçbir şey kullanılamaz.
- Hangi USDT'nin kabul edileceği yönetişimin seçimidir. Farklı köprü yollarından gelen USDT, tek bir değiştirilebilir token değil, farklı birimler olur.
- Tampon boşsa veya kur kullanılamazsa, USDT ile ödenen işlem reddedilir. Ücretler için biraz QOR bulundurun.

İlgili: [QCB köprüsü](/developer-guide/qcb-bridge), [Zincir Parametreleri](/appendix/chain-parameters).
