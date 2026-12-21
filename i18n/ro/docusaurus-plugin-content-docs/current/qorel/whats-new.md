---
slug: /qorel/whats-new
title: Noutăți în QORel
sidebar_label: Noutăți
sidebar_position: 2
---

# Noutăți în QORel

Această pagină listează ce adaugă fiecare versiune QORel. Este destinată operatorilor care decid dacă trec de la Hermes sau de la o versiune QORel anterioară și afirmă doar ce face o versiune, ca un comportament verificabil. QORel se bazează pe Hermes 1.13.3 (Informal Systems, Apache-2.0); fiecare modificare de mai jos este peste acea bază. Tot ce nu este listat se comportă ca în Hermes.

## Lanțul v3.3.0 și IBC {#chain-v330}

Această secțiune este despre lanț, nu despre o nouă versiune QORel. Descrie ce schimbă QoreChain v3.3.0 pentru un relayer. QORel semnează tranzacțiile QoreChain cu semnătura hibridă (ML-DSA-87 și secp256k1), pe care v3.3.0 o cere la fiecare tranzacție, inclusiv la cele de relay.

- **Atestarea header-elor.** v3.3.0 are un mecanism care poate cere ca header-ele partenerilor să fie cosemnate de un comitet de atestatori post-cuantici înainte ca un client light să le accepte. Nu face nimic până când guvernanța stabilește un comitet. Niciun comitet nu este stabilit și niciunul nu este activ pe vreuna dintre rețele. La 20 decembrie 2026 (22:40 UTC) `GET https://api-testnet.qore.host/qorechain/pqc/v1/ibc_attestors` a răspuns `{"params":{"attestors":[],"threshold":2,"allowed_algorithms":[1],"consumed_retention_seconds":"0"},"feature_enabled":true}`: prag 2 și o listă goală de atestatori. Relayerele trimit actualizările ca în prezent.
- **Nimic de configurat pentru sign bytes.** QORel alege singur versiunea sign-bytes din funcția de protocol a lanțului (`pqc-sign-bytes-v2`) și revine la înregistrarea upgrade-ului pe lanțurile mai vechi. Ambele rețele QoreChain raportează funcția ca activată, deci operatorii nu setează nimic.
- **Printr-un upgrade al lanțului.** La upgrade-ul v3.3.0 de pe testnet (oprire la înălțimea 11.529.500, 8 decembrie 2026) QORel a continuat să ruleze fără repornire. S-a reconectat la nod în 4 secunde după repornirea nodului, iar ultima sa tranzacție dinaintea opririi și prima de după aceasta au reușit amândouă.
- **Testat cu zece rețele partenere pe testnet.** La 20 decembrie 2026 testnet-ul avea 10 canale de transfer deschise (`channel-0` până la `channel-9`, citite din `GET /ibc/core/channel/v1/channels`), testate cu rețelele de test Cosmos Hub, Osmosis, Injective, Akash, Celestia, Coreum, dYdX, Fetch, Allora și ixo.
- **Mainnet.** IBC prin QORel este încorporat în v3.3.0 și se deschide pe mainnet pas cu pas prin guvernanță. Niciun canal mainnet nu este deschis la upgrade.
- **Neschimbat.** QORel transmite în continuare doar IBC v1; vezi [Nu este în această versiune](#not-in-this-release).

## 0.1.2 {#v0-1-2}

Operatorii pe 0.1.0 ar trebui să facă upgrade la 0.1.2. [Pagina de release](https://github.com/qorechain/QORel/releases/tag/qorel-v0.1.2) conține fișierele.

- **Reîmprospătarea clientului supraviețuiește unei verificări de misbehaviour eșuate.** În 0.1.0, o singură verificare eșuată după o actualizare a clientului (de exemplu un nod public rămas în urma load balancer-ului său) oprea reîmprospătarea acelui client. Clientul expira apoi după perioada sa de încredere (trusting period) și canalul se oprea. În 0.1.2 reîmprospătarea continuă să ruleze, iar următoarea actualizare este verificată din nou.
- **Actualizări de client împachetate.** Detectarea misbehaviour citește și un `MsgUpdateClient` împachetat într-un `MsgExec` authz, într-o propunere de grup sau într-un `MsgExecute` ori `MsgExecuteBundle` de conturi.
- **Fraze de recuperare.** Orice grafie a frazei de recuperare restaurează aceleași chei, deoarece este adusă la forma canonică, ca în portofelele și SDK-urile QoreChain.
- **Erori de înregistrare a cheii mai clare.** Când lanțul refuză dovada de posesie (proof of possession), QORel spune că nu s-a perceput nicio taxă și ce trebuie schimbat.
- **Dependențe.** fips204 0.5.1 (corectează o depășire la verificare pe ținte pe 32 de biți) și actualizări pentru openssl, rustls, h2, tokio și altele.

## 0.1.0 {#v0-1-0}

Prima versiune. Doar testnet. [Pagina de release](https://github.com/qorechain/QORel/releases) conține fișierele.

### Inovații {#innovations}

- **Semnare hibridă post-cuantică pentru QoreChain.** Setați `signing = 'qorechain-hybrid'` pe un lanț și QORel adaugă semnătura ML-DSA-87 (`/qorechain.pqc.v1.PQCHybridSignature`) ca unică opțiune de extensie critică a fiecărei tranzacții, apoi semnează corpul final cu secp256k1. Mesajul pe care îl semnează cheia post-cuantică este octeții de semnat versiunea 2, pe care îi verifică ambele rețele QoreChain. `extension_options` statice nu pot fi combinate cu acest mod, iar configurația este refuzată dacă sunt.
- **Semnarea standard este neschimbată.** Cu `signing = 'standard'` (implicit) formatul tranzacției este identic octet cu octet cu cel al Hermes, pentru Cosmos Hub, Osmosis și orice alt lanț Cosmos SDK.
- **Crate-ul `qorel-signer`, pe crates.io din 11 noiembrie 2026** (`cargo add qorel-signer`, versiunea 0.1.0). Primitiva post-cuantică (`PqSigner`, cu `MlDsa87Signer`), regulile lanțului (`SignBytesFramer`) și semnatarul de extensie pe care îl apelează relayer-ul (`TxExtensionSigner`) sunt interfețe separate. Simularea de gas și dimensionarea loturilor trec prin aceeași cale, astfel încât cei aproximativ 4.7 KB în plus și gas-ul de verificare sunt întotdeauna numărați.
- **`qorel keys add` derivă cheia post-cuantică.** Pe un lanț hibrid derivă cheia ML-DSA-87 din același mnemonic și cont, cu derivarea de portofel QoreChain, și stochează doar seed-ul ei de 32 de octeți, lângă cheie, ca `<key name>.pqc`. Nu se afișează nimic secret.
- **`qorel keys register-pqc`.** Trimite `MsgRegisterPQCKeyV2` o singură dată, cu o dovadă de posesie pe rețelele de la v3.2.3 încolo. Este idempotentă (nu se trimite nimic dacă aceeași cheie este deja înregistrată) și refuză să trimită când contul are deja o cheie diferită. `--no-proof` există doar pentru rețele mai vechi decât v3.2.3.
- **`qorel keys pqc-status`.** Afișează dacă cheia este înregistrată, dacă se potrivește cu cheia locală, dacă posesia a fost dovedită, ce octeți de semnat verifică lanțul și `ready_to_relay`.
- **Verificare de siguranță înainte de trimitere.** Înainte de fiecare tranzacție către un lanț hibrid, QORel verifică dacă cheia este încărcată, înregistrată și identică cu cea locală, și dacă versiunea octeților de semnat este cunoscută. Cu `pqc.sign_bytes = 'auto'` citește versiunea din înregistrările de upgrade aplicate ale lanțului, o recitește în fiecare minut și după orice refuz cu codespace `pqc` code 21. La orice eșec nu se trimite nimic și nu se cheltuiește nicio taxă; `health-check` raportează motivul.
- **Prețul de gas din piața de taxe.** `dynamic_gas_price.backend = 'cosmos-evm-feemarket'` citește taxa de bază a QoreChain, care are un minim de 0.1 uqor per gas.
- **Detectarea comportamentelor necorespunzătoare (misbehaviour) pe lanțurile ibc-go v10.** QORel citește header-ul din tranzacția `MsgUpdateClient` deoarece ibc-go v10 nu îl mai include în evenimentele `update_client`. Hermes 1.13 standard dezactivează detectarea pe aceste lanțuri.
- **Worker-ii de pachete supraviețuiesc limitării de rată.** Worker-ii rămân activi cât timp o încercare de relay sau de golire a eșuat și reîncearcă la fiecare interval de golire. În Hermes un worker se oprește și după `clear_interval x 5` blocuri fără evenimente IBC noi, chiar dacă ultima rundă de golire a eșuat, deci un pachet aflat în așteptare în acel moment aștepta următorul pachet de pe canal sau o repornire.
- **Fișiere de chei doar pentru proprietar.** Hermes scria fișierele de chei cu umask-ul implicit. QORel scrie `<key name>.json` și `<key name>.pqc` cu modul 0600. Cheile adăugate de un Hermes mai vechi își păstrează modul vechi; verificați-le cu `ls -l`.
- **Un binar `qorel`.** Un singur binar, `qorel`, cu setul de comenzi Hermes plus comenzile pentru chei post-cuantice. Din arborele sursă se construiește și un binar `hermes` cu aceeași interfață CLI.
- **Versiuni cu proveniență.** Arhive tarball pentru Linux și macOS, pachete `.deb` și `.rpm` cu o unitate systemd întărită, o formulă Homebrew și o imagine de container multi-arhitectură semnată cu cosign. Fișierele de release vin cu `SHA256SUMS` și atestări de build. Vezi [Instalare](/qorel/install).
- **Un test local pe devnet.** Depozitul include `scripts/qorel-devnet/`, care construiește local un nod QoreChain și un lanț de test ibc-go v10 și rulează un test end-to-end ICS-20 în ambele direcții: înregistrarea cheii, crearea clientului, a conexiunii și a canalului, transferuri în ambele sensuri, derularea unui token transferat, un pachet expirat golit și rambursat și un transfer trimis chiar de QORel.

### Testat pe testnet {#proven-on-the-testnet}

- Primul canal IBC al testnet-ului QoreChain, `transfer/channel-0` pe `qorechain-diana` către `channel-600` pe testnet-ul public Cosmos Hub (chain ID `provider`), este transmis de QORel. Clienții sunt `07-tendermint-0` și `07-tendermint-466`, conexiunile `connection-0` și `connection-315`.
- Transferurile au fost testate în ambele direcții (1 QOR trimis, 0.1 ATOM primit, 0.4 QOR returnat) și rambursarea automată a unui transfer cu timeout de 1 secundă, printr-un mesaj de timeout. Toate cele 13 tranzacții ale relayer-ului pe `qorechain-diana` au reușit.
- Vederea de citire a canalului este la [Punți pentru active](/user-guide/bridging-assets#ibc-test-channel).

### Nu este în această versiune {#not-in-this-release}

- Relay pentru IBC v2. Nu este încă implementat în QORel și este faza următoare.
- Relay pentru Ethereum (Eureka). Nu a fost început.
- Relay pe mainnet. Niciun canal IBC de mainnet nu este încă deschis.
- Un build pentru Windows.

## Actualizare {#upgrading}

Trecerea de la QORel 0.1.0 la 0.1.2: instalați noua versiune în același mod ca înainte ([Instalare](/qorel/install)) și reporniți. Trecerea de la Hermes 1.13 la QORel:

1. Instalați `qorel` alături de `hermes` sau în locul lui ([Instalare](/qorel/install)).
2. Păstrați `config.toml`. Lanțurile fără `signing` rămân pe semnarea standard și se comportă ca înainte.
3. Redenumiți comanda din fișierele de serviciu din `hermes` în `qorel`. Folderul depozitului de chei (`~/.hermes/keys` implicit) este neschimbat, motiv pentru care imaginea de container își montează datele la `/home/nonroot/.hermes`.
4. Verificați modurile fișierelor de chei cu `ls -l`; cheile noi sunt 0600, cele mai vechi își păstrează modul.

Notele de upgrade Hermes din amonte din `UPGRADING.md` al depozitului se aplică oricui vine dintr-o versiune Hermes mai veche decât 1.6.
