---
slug: /user-guide/xqore-staking
title: xQORE Stake Etme
sidebar_label: xQORE Stake Etme
sidebar_position: 4
---

# xQORE Stake Etme

Bu sayfa, QOR sahiplerinin tokenlarını gelişmiş yönetişim gücü için kilitleyeceği ve uzun vadeli katılımcıları ödüllendiren bir PvP rebase modeline sahip, **tasarlanmış** xQORE yönetişim stake etme mekanizmasını açıklar. **xQORE bugün hiçbir ağda kullanılamaz**; bu sayfadaki hiçbir şey henüz yapabileceğiniz bir şey değildir.

:::warning Henüz canlı değil
xQORE genesis'te etkindir ancak ana ağda (`qorechain-vladi`, düğüm sürümü **v3.3.0**, 22 Aralık 2026'dan beri) veya test ağında (`qorechain-diana`, düğüm sürümü **v3.3.0**, 8 Aralık 2026'dan beri) **kullanılamaz**. Kilitleme veya kilit açma işlemi yoktur; bu yüzden `tx xqore lock` / `unlock` yoktur, hiçbir QOR kilitlenemez ve kimse xQORE tutmaz. Salt okunur sorgular vardır ve sıfır toplamlar döndürür (11 Aralık 2026'da kontrol edildi): `GET /qorechain/xqore/v1/params`, `/position/{address}` ve `/totals`, `qorechaind query xqore position|totals|params` ve yalnızca test ağında `qor_getXQOREPosition` yöntemi.
:::

---

## Genel Bakış

Tasarımda, QOR kilitlemek **1:1 oranında** xQORE basar ve xQORE, QDRW oy gücü formülünde **çift ağırlıkla** sayılır:

```
VP = sqrt(staked + 2 * xQORE) * ReputationMultiplier(r)
```

QDRW'nin kendisi canlı ağlarda kapalıdır ve yönetişim oyları yalnızca bağlı stake üzerinden sayılır (bkz. [Yönetişim](/user-guide/governance#voting-power)); bu yüzden xQORE yayınlansa bile, QDRW gelecekteki bir sürümle etkinleştirilene kadar oy gücünü değiştirmeyecektir.

---

## Tasarlanan çıkış cezası takvimi

Genesis yapılandırması, QOR ne kadar uzun süre kilitli kaldıysa o kadar azalan bir çıkış cezası tanımlar:

| Kilit Süresi      | Çıkış Cezası |
| ------------------ | ------------ |
| 30 günden az  | **50%**      |
| 30 ila 90 gün      | **35%**      |
| 90 ila 180 gün     | **15%**      |
| 180 günden fazla | **0%**       |

Tasarıma göre cezalar **yakılmaz** (`penalty_burn_rate` değeri `0`'dır): cezanın tamamı kalan xQORE sahiplerine orantılı olarak yeniden dağıtılır ("PvP rebase"). Yeniden dağıtım mekanizması, xQORE'u devreye alan sürümde değişecek olan kısımdır.

---

## Kullanılamayanlar

* **Kilitleme ve kilit açma.** QOR'u kilitlemek veya kilidini açmak için `tx xqore` komutları ve bir işlem türü yoktur.
* **Pozisyonlar.** Pozisyon ve toplam sorguları yanıt verir, ancak hiçbir pozisyon yoktur: `total_locked` ile `total_xqore_supply` ikisi de sıfırdır.
* **Oy bonusu.** Bugün bir xQORE oy bonusu yoktur.

Şimdi yönetişime katılmak istiyorsanız, QOR'u bir doğrulayıcıya yetkilendirin (bkz. [Stake Etme ve Yetkilendirme](/user-guide/staking-and-delegation)) ve tekliflere oy verin (bkz. [Yönetişim](/user-guide/governance)).

---

## Zamana kilitli stake etme farklı bir özelliktir (v3.2.4) {#staking-tiers}

19 Ekim 2026'dan beri testnet'te, 23 Ekim 2026'dan beri mainnet'te (yükseklik 3.742.566, yönetişim önerisi 13; ana ağ 29 Ekim 2026'dan beri v3.2.5, 4 Kasım 2026'dan beri v3.2.6, 12 Kasım 2026'dan beri v3.2.7, 18 Kasım 2026'dan beri v3.2.8, 26 Kasım 2026'dan beri v3.2.9, 9 Aralık 2026'dan beri v3.2.10 ve 22 Aralık 2026'dan beri v3.3.0 çalıştırıyor) çalışan **v3.2.4** sürümü, **isteğe bağlı zamana kilitli stake etme** için ayrı bir modül olan `x/stakingtier`'ı ekler. Bu xQORE değildir: xQORE basmaz, oy gücünü değiştirmez ve yukarıdaki xQORE parametrelerine dokunmaz. Özetle:

* Bir delegatör, bir validatöre yaptığı delegasyonu seçilen bir süre için kilitler (modül 3, 6 ve 12 ay sunar). Kilit sürerken, kilitli tutar hiçbir mesaj yolu üzerinden (bir işlem, authz, bir sözleşme veya yönetişim) delegasyondan çıkarılamaz veya yeniden delege edilemez.
* Kilitlerin asgari bir boyutu ve bir delegatörün tutabileceği sayıya bir sınır vardır; bunları `GET /qorechain/stakingtier/v1/params` ile okuyun.
* Modülün parametreleriyle tanımlanan ek bir ödül bileşeni, enflasyon dönemi başına kredilendirilir ve ayrı bir mesajla talep edilir. Bu bileşenin büyüklüğü bir modül parametresidir ve bu sayfada belirtilmez.
* Bir kilit erken serbest bırakılabilir. Erken serbest bırakma, birikmiş ve talep edilmemiş olanı kaybettirir ve bir kısmı yakılan bir ceza içerir.
* Kilitler ve modül hesabının durumu `/qorechain/stakingtier/v1/locks/{holder}` ve `/qorechain/stakingtier/v1/pool` adreslerinde okunabilir.

Modül her iki ağda da yanıt verir, örneğin `GET https://api.qore.host/qorechain/stakingtier/v1/params`. Olağan delegasyon [Stake Etme ve Yetkilendirme](/user-guide/staking-and-delegation) sayfasında ele alınmıştır.
