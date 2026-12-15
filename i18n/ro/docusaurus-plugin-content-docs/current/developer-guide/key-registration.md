---
slug: /developer-guide/key-registration
title: Înregistrarea și dovedirea cheii post-cuantice
sidebar_label: Ghid de înregistrare a cheii
---

# Înregistrarea și dovedirea cheii post-cuantice

Fiecare cont care trimite tranzacții pe lane-ul Cosmos are nevoie de o cheie post-cuantică (ML-DSA-87) înregistrată on-chain. Această pagină parcurge fiecare punct de plecare: un cont nou, un cont care are deja o cheie, un cont cu vesting sau multisig și o cheie care nu se mai potrivește. Despre cum funcționează semnarea în sine, vezi [Semnare post-cuantică](/developer-guide/post-quantum-signing).

:::note Ce face fiecare rețea
**Dovada deținerii** (o semnătură făcută de noua cheie, trimisă odată cu înregistrarea) este **obligatorie pe testnet** `qorechain-diana` (v3.3.0) și **opțională pe mainnet** `qorechain-vladi` (v3.2.10). Trimiteți-o pe ambele rețele: costă aproximativ 46,000 de gaz, iar aceeași comandă funcționează peste tot.
:::

## Găsiți cazul dumneavoastră {#find-your-case}

Mai întâi vedeți ce păstrează lanțul pentru adresa dumneavoastră:

```bash
qorechaind query pqc account <address>
# or: GET /qorechain/pqc/v1/account/{address}
```

| Ce vedeți | Ce faceți |
| --- | --- |
| Nicio cheie înregistrată | [Înregistrați prima cheie](#first-registration) |
| O cheie, și este cea pe care o deține portofelul sau fișierul dumneavoastră de chei | Nu aveți nimic de înregistrat. Vezi [dovediți-o](#prove) dacă `possession_proven` este `false` |
| O cheie, dar portofelul sau instrumentul dumneavoastră derivă alta | [Cheia nu se potrivește](#mismatch) |

Nu este niciodată nevoie să înregistrați a doua oară. O înregistrare trimisă pentru un cont care are deja o cheie este refuzată (`pqc` codul 7, sau codul 234 dacă a fost semnată clasic). Dacă cheia înregistrată este a dumneavoastră, considerați asta un succes și mergeți mai departe.

## Înregistrați prima cheie {#first-registration}

Înainte de a începe, contul are nevoie de un sold de QOR disponibil pentru comision. La `--gas 600000`, comisionul minim este 60000 uqor (0.06 QOR).

```bash
# 1. Create a key. It is written unencrypted to ~/.qorechaind/pqc/mypqc.dilithium (mode 0600) and the public key hex is printed.
qorechaind tx pqc gen-key mypqc

# 2. Register it, with the proof of possession (--pqc-key).
qorechaind tx pqc register-key-v2 dilithium5 <printed-pubkey-hex> hybrid --pqc-key mypqc \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y

# 3. Check: the key is listed and possession_proven is true.
qorechaind query pqc account <address>
```

Această primă înregistrare este singura tranzacție de pe lane-ul Cosmos care este semnată clasic. De atunci încolo, fiecare tranzacție de pe lane-ul Cosmos este semnată hibrid (`qorechaind tx pqc cosign`, sau un portofel ori un SDK care o face pentru dumneavoastră).

**Faceți o copie de rezervă a cheii.** O cheie creată cu `gen-key` este aleatorie și există doar în fișierul ei. Dacă doriți o cheie pe care o puteți reconstrui din mnemonic, folosiți `recover-key` în loc de `gen-key` la pasul 1 (vezi [derivarea și recuperarea](/developer-guide/post-quantum-signing#key-derivation)).

QoreX și SDK-urile înregistrează pentru dumneavoastră. În SDK-uri apelați `ensurePqcRegistered` (și echivalentele sale): nu face nimic când cheia dumneavoastră este deja înregistrată și atașează dovada atunci când înregistrează. `[SDK VERSIONS: the first releases that attach the proof with or without a REST URL]`

## Vesting și alte conturi care pornesc fără cheie {#keyless}

Conturile cu vesting și alte conturi care au fost alimentate fără să fi trimis vreodată o tranzacție nu au nicio cheie înregistrată. **Prima lor tranzacție trebuie să fie înregistrarea cheii.** Orice altceva este refuzat cu `pqc` codul 8 (sau codul 20 dacă a purtat o semnătură post-cuantică pe care nimic nu o poate verifica).

- Comisionul trebuie să provină din monede **disponibile**. Monedele încă blocate de un program de vesting nu pot plăti comisioane. Dacă tot soldul este blocat, trimiteți mai întâi contului o sumă mică de QOR, apoi înregistrați.
- Înregistrați înainte de a plănui să delegați, să faceți unjail, să revendicați sau să votați. Pe v3.3.0, `MsgUnjail` are nevoie și el de o cheie înregistrată: un operator de validator aflat în jail înregistrează mai întâi, apoi face unjail cu o semnătură hibridă.

### Conturi multisig {#multisig}

Fiecare membru al multisig-ului își înregistrează mai întâi **propria** cheie din propriul cont, ca mai sus. Abia apoi poate fi înregistrat setul post-cuantic de membri al multisig-ului. Vezi [multisig în lanțul v3.2.7](/developer-guide/post-quantum-signing#v327).

## Dovediți o cheie înregistrată fără dovadă (v3.3.0, testnet) {#prove}

Cheile înregistrate fără dovadă continuă să funcționeze. Ele arată `possession_proven: false`. O puteți dovedi fără a o schimba:

```bash
qorechaind tx pqc prove-key <registered-pubkey-hex> --pqc-key mypqc --from mykey \
  --chain-id qorechain-diana --gas 600000 --fees 60000uqor --generate-only > prove.json
qorechaind tx pqc cosign prove.json --pqc-key mypqc --from mykey --chain-id qorechain-diana
```

Comanda refuză să semneze dacă cheia locală nu este cea înregistrată.

## Cheia nu se potrivește {#mismatch}

Instrumentul dumneavoastră derivă o cheie diferită de cea înregistrată, iar fiecare tranzacție hibridă eșuează (`pqc` codul 21, sau o eroare de nepotrivire dintr-un SDK). **Nu înregistrați din nou.** Rotiți de la cheia veche la cea nouă. Trebuie să puteți produce cheia veche.

| De ce diferă cheia | Cheia veche este | Calea de urmat |
| --- | --- | --- |
| Înregistrată de un instrument vechi care deriva doar din mnemonic | derivarea `bridge` | Rotiți cu `--old-derivation bridge` (mai jos) |
| Înregistrată dintr-un mnemonic scris cu majuscule, spații în plus sau caractere full-width | derivată din fraza exact așa cum a fost scrisă | Folosiți helperele SDK de mai jos; scrieți fraza la fel cum a fost scrisă atunci |
| Înregistrată dintr-un fișier de cheie aleatorie (`gen-key`) | doar în acel fișier | Semnați cu acel fișier. Fără el cheia nu poate fi reconstruită |

```bash
# the mnemonic is read from stdin
qorechaind tx pqc rotate-key --old-derivation bridge --new-derivation adapter \
  --from mykey --chain-id qorechain-diana --gas 600000 --fees 60000uqor -y < mnemonic.txt
```

Numiți întotdeauna singuri `--old-derivation` (`bridge` sau `adapter`).

**Ortografia mnemonicului.** Forma canonică a unui mnemonic este cuvintele sale cu litere mici, separate prin spații simple. `qorechaind` v3.3.0 convertește ce îi furnizați la acea formă, deci nu poate reconstrui o cheie care a fost derivată dintr-o altă ortografie. SDK-urile pot, de la `[SDK VERSIONS]`: `detectPqcDerivation` spune ce derivare a produs cheia înregistrată (`canonical`, `raw-spelling`, `legacy` sau `unknown`), iar `rotatePqcKeyMsgFromRawSpelling` construiește rotația către cheia canonică.

:::warning Rotirea revocă permisiunile delegate (v3.3.0)
Când un cont își rotește cheia post-cuantică, **fiecare autorizare authz și fiecare alocație de comision pe care le-a dat, precum și fiecare cheie legată, sunt revocate în aceeași tranzacție** (testnet din v3.3.0). Notați-le înainte de a rota și configurați-le din nou după aceea. Rotirea nu este același lucru cu unbonding-ul: monedele în staking nu sunt atinse.
:::

## Refuzuri și ce trebuie făcut {#refusals}

| Refuz | Ce înseamnă | Remediere |
| --- | --- | --- |
| `pqc` 8 | Nicio cheie înregistrată, iar tranzacția nu are semnătură post-cuantică | [Înregistrați mai întâi](#first-registration) |
| `pqc` 20 | O cheie înregistrată, dar nicio semnătură post-cuantică; sau o semnătură de la un cont fără cheie | Semnați cu `cosign` sau cu un portofel capabil de semnare hibridă; dacă nu există cheie, înregistrați |
| `pqc` 21 | Semnătura post-cuantică nu s-a verificat | Vezi [depanarea codului 21](/developer-guide/post-quantum-signing#code-21); dacă cheia diferă, [rotiți](#mismatch) |
| `pqc` 231 | Dovada deținerii lipsește sau nu se verifică. O dovadă a deținerii lipsă este refuzată înainte de a intra într-un bloc, deci nu se percepe niciun comision. O dovadă invalidă care ajunge într-un bloc este refuzată cu `pqc` codul 231, iar comisionul se percepe. | Folosiți `register-key-v2 ... --pqc-key <name>` cu aceeași cheie, pe același lanț și din același cont; actualizați un SDK care nu trimite nicio dovadă. Nu retrimiteți aceeași tranzacție |
| `pqc` 7 sau 234 | Contul are deja o cheie | Nu aveți nimic de înregistrat; dacă cheia diferă, [rotiți](#mismatch) |
| `pqc` 232 | Acest cont a folosit deja acea cheie | Generați o cheie nouă; cheile retrase nu pot reveni |
| `abstractaccount` 11 | O cheie de portofel de browser legată a semnat ceva greșit: un contor depășit sau un digest simplu acolo unde rețeaua cere autorizarea lizibilă (testnet, chei MetaMask) | Citiți contorul curent al cheii și lăsați constructorii portofelului să întrebe rețeaua (transmiteți `rest`), apoi semnați din nou |

## Conexe

- [Semnare post-cuantică](/developer-guide/post-quantum-signing)
- [Comenzi de tranzacții](/cli-reference/transaction-commands)
- [Conturi SDK și semnare PQC](/sdk/concepts/accounts-pqc)
