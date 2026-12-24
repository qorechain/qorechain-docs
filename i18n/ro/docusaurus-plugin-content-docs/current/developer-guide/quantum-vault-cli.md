---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: ghid pas cu pas și referință CLI"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: ghid pas cu pas și referință CLI {#top}

Un Quantum Vault ține monedele în spatele unei întârzieri. Fiecare retragere este o cerere care așteaptă întârzierea aleasă de tine, iar în acest timp tu (sau un watchtower) o poți vedea și o poți opri. O a doua cheie, păstrată offline, poate muta imediat tot conținutul seifului la o adresă fixă. Această pagină este ghidul în linia de comandă: fiecare comandă, în ordinea vieții unui seif, apoi interogările, rutele REST, mesajele, evenimentele, codurile de eroare, formatul digestului, un script watchtower și un tabel de depanare.

Pentru ce este un seif, de ce te protejează și de ce nu, citește mai întâi pagina de concept: [Quantum Vault](/user-guide/quantum-vault).

:::note Unde este disponibil
- **Testnet `qorechain-diana`:** disponibil acum. Crearea de seifuri este deschisă (deschisă printr-un vot de guvernanță pe testnet). Întârzierile sunt în timp real, de cel puțin 1 oră.
- **Mainnet `qorechain-vladi`:** inclus în v3.3.0, se deschide pe mainnet pas cu pas prin guvernanță. La upgrade, crearea de seifuri rămâne închisă până când un vot separat de guvernanță o pornește.
:::

:::caution Limite, spuse direct
- Monedele nu sunt protejate după ce părăsesc QoreChain. O retragere către o adresă pe care nu o controlezi, sau mai departe către alt lanț, este definitivă odată executată.
- Dacă pierzi atât cheia proprietarului, cât și cheia de recuperare, pierzi accesul la seif.
- Seiful a avut doar revizuiri interne. Nu există încă un audit extern.
- Nu este asigurare și nu este un serviciu de custodie: cheile le deții tu.
:::

## Cum a fost testată această pagină {#how-tested}

- **Testnet `qorechain-diana`, 20 decembrie 2026:** a fost rulat un ciclu de viață complet al unui seif, cu întârzieri reale (1 oră pentru `delay_seconds` și `allowlist_delay_seconds`). Hash-urile tranzacțiilor și înălțimile sunt în [rularea pe testnet](#testnet-run). Comenzile se comportă la fel pe mainnet, odată ce crearea este deschisă acolo.
- **Devnet local** (build v3.3.0, întârziere minimă de 60 de secunde, chain id `qorechain-vault330dev`): aceleași comenzi, plus pornirea și anularea rotirii proprietarului, rulate rapid. Rezultatele marcate "devnet" mai jos provin de acolo.
- Neexercitate: calea cheii celui de-al doilea factor, comenzile guardianului și o rotire completă a proprietarului (așteptarea este de 7 zile sau mai mult pe rețelele live). Acestea sunt descrise pe baza ajutorului comenzilor și a definițiilor mesajelor.

## Înainte de a începe {#before}

1. Folosește binarul `qorechaind` de release (are semnatarul post-cuantic). Un build din sursa publică nu poate produce semnătura hibridă. Vezi [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. Înregistrează o singură dată cheia ta post-cuantică: [Key Registration](/developer-guide/key-registration). Fără ea, niciun mesaj de seif nu este acceptat.
3. Alimentează contul cu QOR. Crearea unui seif și fiecare cerere de retragere percep o taxă stabilită prin guvernanță, plătită în QOR. Citește valorile curente din `query qvault params` (câmpul `tiers`) înainte de a începe; această pagină nu le repetă.

### Semnarea: fiecare tranzacție de seif este hibridă {#signing}

Construiește tranzacția cu `--generate-only`, apoi semnează-l cu `tx pqc cosign`. Tiparul folosit pentru fiecare comandă de mai jos:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

Gazul observat pentru un mesaj de seif a fost de aproximativ 150.000 până la 225.000, deci `--gas 600000` lasă loc. Pragul minim al taxei este 0,1 uqor per unitate de gaz.

Cu `-b sync`, `code 0` înseamnă doar că tranzacția a fost primită. `qorechaind query tx <hash> --node $NODE` arată rezultatul.

În restul paginii, `SIGN` înseamnă acești doi pași. Comenzile care nu cer semnătura contului tău (comenzile `query`, `slhdsa-keygen`, `slhdsa-sign`) se rulează direct.

:::note SDK
SDK-ul TypeScript (`@qorechain/sdk` 0.16.1) nu are încă mesaje Quantum Vault, iar `@qorechain/pqc` 0.2.5 nu are un helper pentru digestul seifului. Folosește CLI sau REST, așa cum se arată aici.
:::

Interogările folosesc `--node` (nu `--chain-id`):

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. Fă cheia de recuperare (offline) {#recovery-key}

Cheia de recuperare este o cheie SLH-DSA-SHA2-128s (FIPS 205). Fă-o pe o mașină de încredere, de preferat offline, și fă-i o copie de siguranță înainte de a crea seiful.

:::caution
Un fișier cu cheia de recuperare pe același calculator cu portofelul îi dă unui hoț ambele chei. Pentru utilizare reală, cheia de recuperare trebuie ținută offline.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

Comanda scrie perechea de chei în `recovery.key` (mod 0600, 255 de octeți în acest build) și afișează doar cheia publică: 32 de octeți, 64 de caractere hex. Fișierul conține secretul. Nu-l încărca nicăieri și nu-l lipi nicăieri. Dacă vrei o cheie pentru al doilea factor, fă un al doilea fișier, diferit, în același fel.

## 2. Fișierul de politică și create-vault {#create}

Un seif se creează dintr-o politică în JSON protobuf. Cheile sunt în base64. Întregii pe 64 de biți sunt șiruri.

```json
{
  "delay_seconds": "86400",
  "allowlist_delay_seconds": "3600",
  "owner_rotation_delay_seconds": "604800",
  "recovery_pubkey": "dVl9SwFJ/TrzGIFwZJC71LClQs/NJBOjwfXsISnejkI=",
  "recovery_address": "qor1...your cold address...",
  "second_factor_mode": "SECOND_FACTOR_OFF"
}
```

Transformă cheia publică de recuperare din hex în base64 cu:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### Câmpurile politicii {#policy-fields}

| Câmp | Tip | Înțeles |
| --- | --- | --- |
| `allowed_denoms` | listă de șiruri | Ce acceptă și ce eliberează seiful. Goală: orice denom pe care îl acceptă modulul. |
| `delay_seconds` | șir int64 | Cât așteaptă o retragere obișnuită. |
| `allowlist` | listă de adrese | Agendă de adrese. Retragerile către aceste adrese așteaptă `allowlist_delay_seconds` în loc de `delay_seconds`. |
| `allowlist_delay_seconds` | șir int64 | Obligatoriu chiar și când `allowlist` este goală. Trebuie să fie între întârzierea minimă a modulului și `delay_seconds`. |
| `daily_limits` | listă de monede | Plafon pentru ce iese per denom într-o fereastră de 24 de ore, numărat când o retragere se execută. Un denom care nu este listat nu are limită. |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` sau `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | listă de monede | Pentru modul peste prag: o retragere de mai mult decât pragul unui denom, sau de orice sumă dintr-un denom nelistat, cere al doilea factor. |
| `second_factor_pubkey` | octeți base64 | Cheie publică SLH-DSA-SHA2-128s (32 de octeți), diferită de cheia de recuperare. Obligatorie, cu excepția cazului în care modul este oprit. |
| `recovery_pubkey` | octeți base64 | Cheie publică SLH-DSA-SHA2-128s (32 de octeți), păstrată offline. |
| `recovery_address` | adresă | Singurul loc unde poate trimite o recuperare (sweep). |
| `owner_rotation_delay_seconds` | șir int64 | Cât așteaptă o rotire a proprietarului. Trebuie să fie cel puțin `delay_seconds` plus 86.400 și cel puțin minimul modulului. |
| `depositors` | listă de adrese | Cine poate depune în afară de proprietar. Goală: doar proprietarul. Adăugarea unuia este o relaxare. |

Reguli verificate la creare (cele trei erori de mai jos au fost produse pe devnet):

- `allowlist_delay_seconds` în afara intervalului sau lipsă: `invalid vault policy: allowlist delay must be 60..delay seconds` (60 este minimul pe devnet; pe testnet textul arată 3600).
- Un mod de al doilea factor fără cheie de al doilea factor: `invalid vault policy: a second factor mode needs a second factor key`.
- O întârziere de rotire sub întârzierea de retragere plus o zi: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

În acest build, aceste erori de politică revin cu codul 1 și textul respectiv (nu cu codul înregistrat 7).

Portofelul de la `recovery_address` are nevoie de propria cheie post-cuantică pentru a muta orice primește. Creați acea cheie din fraza lui de recuperare cu `tx pqc recover-key` (fraza se citește din stdin), nu cu `tx pqc gen-key`. `gen-key` face o cheie aleatorie care există doar în fișierul ei, deci portofelul nu ar putea fi restaurat din fraza lui, iar monedele măturate ar rămâne blocate.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

Ștergeți apoi `mnemonic.txt`. După aceea, înregistrați cheia dacă contul nu are încă una (vezi [Înregistrarea cheilor](/developer-guide/key-registration)).

### Creare {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

Rezultat: cod 0 și un eveniment `qvault_created`. Citește id-ul înapoi:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

Un seif nou are `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0`, `balance` gol. Limită per proprietar: 20 de seifuri.

## 3. Depunere {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

Doar proprietarul sau un depunător listat poate depune. Un terț este refuzat cu codul 33 (rulare devnet: `only the owner or a depositor listed in the policy may deposit`). Un transfer bancar simplu către adresa modulului de seif este refuzat de lanț; doar `deposit` pune monede într-un seif.

## 4. Cere o retragere {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

Dacă politica cere al doilea factor, adaugă `--second-factor-sig sf.sig` (vezi [digesturile](#digest)).

Cererea nu mută monede. Creează un element în așteptare. Citește-l:

```bash
qorechaind query qvault pending 1 --node $NODE -o json
```

```json
{"pending":[{"vault_id":"1","id":"1","kind":"PENDING_KIND_WITHDRAWAL",
 "amount":[{"denom":"uqor","amount":"1000000000"}],"destination":"qor1...",
 "created_at":"1797806212","created_height":"94",
 "executable_at":"1797806272","executable_height":"106",
 "requested_by":"qor1...","second_factor_verified":false,"by_recovery":false}]}
```

**Id-urile elementelor în așteptare sunt globale pentru toate seifurile**, nu numerotate per seif: primul element al unui seif nou pe testnet a avut id-ul 28. Ia întotdeauna id-ul din `query qvault pending`. `executable_at` este un timp Unix în secunde. `executable_height` este o înălțime de bloc. **Ambele trebuie să fi trecut** înainte ca elementul să se execute. Regula înălțimii este întârzierea împărțită la un prag de timp per bloc (implicit 5 secunde, `seconds_per_block_floor` în parametri), astfel încât un lanț care rulează repede nu poate scurta așteptarea.

## 5. Execută (oricine poate) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

Înainte ca elementul să se fi maturat, este refuzat cu codul 12 (rulare devnet):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

După ce au trecut atât `executable_at`, cât și `executable_height`, orice cont poate executa. Monedele merg la destinație. Un `query qvault vault 1` ulterior arată soldul redus. Atât id-ul, cât și id-ul seifului trebuie să se potrivească: o pereche greșită dă codul 11. Faptul că oricine poate executa este deliberat: un watchtower poate face pasul final în locul tău.

## 6. Anulează {#cancel}

Proprietarul anulează cu cheia proprietarului:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

Oricine poate anula cu o semnătură de recuperare. Ia digestul, semnează-l offline, apoi trimite cu orice cont:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

După aceasta, `query qvault vault 1` arată `recovery_nonce: 1`. O semnătură este de unică folosință. Trimiterea ei din nou eșuează (în rularea devnet elementul dispăruse deja: cod 11, `pending item not found`).

## 7. Îngheață și dezgheață {#freeze}

```bash
SIGN qvault freeze 1
```

Un seif înghețat (`VAULT_STATUS_FROZEN`) nu execută nimic. O nouă cerere de retragere cât timp este înghețat este refuzată cu codul 10 (`the vault is frozen: vault status does not allow this action`).

Există două căi de ieșire:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

Ambele căi au fost rulate pe devnet: după (a) statusul a revenit la `VAULT_STATUS_ACTIVE` când elementul s-a executat, după (b) imediat.

## 8. Actualizează politica {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- **Înăsprirea se aplică imediat.** De exemplu, o întârziere de retragere mai lungă. Rularea devnet a mărit întârzierea de la 60 la 120 de secunde, cu întârzierea de rotire mărită pentru a păstra regula unei zile, iar următorul `query qvault vault 1` a arătat noile valori.
- **Relaxarea așteaptă.** Coborârea întârzierii la loc a creat un element în așteptare de tip `PENDING_KIND_POLICY_CHANGE`. S-a executat abia după ce a trecut întârzierea în vigoare (cea veche, mai lungă): un `execute` prea devreme a dat codul 12, cel maturat a mers. Întârzierea în vigoare se aplică întotdeauna, numărată de la cerere.
- Adăugarea unui depunător este o relaxare. O schimbare a celui de-al doilea factor cere semnătura celui de-al doilea factor (`--second-factor-sig`) când seiful are acea cheie.

## 9. Rotirea proprietarului {#rotate-owner}

O rotire mută seiful la un nou proprietar. Se pornește cu **cheia de recuperare**, nu cu cheia proprietarului, și așteaptă `owner_rotation_delay_seconds` din politică (cel puțin 7 zile pe rețelele live; întotdeauna cel puțin întârzierea de retragere plus o zi).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

Proprietarul actual o poate opri cât timp așteaptă, doar cu cheia proprietarului (sau cu al doilea factor, când seiful are unul): `SIGN qvault cancel 1 <pending-id>`. Dacă o retragere a proprietarului, maturată cel târziu odată cu rotirea, este încă în așteptare, rotirea este refuzată cu codul 34 până când acea retragere este executată.

Pe devnet (întârziere de rotire 86.460 de secunde) au fost rulate pornirea și anularea de către proprietar: elementul în așteptare avea tipul `PENDING_KIND_OWNER_ROTATION`, iar `executable_at` era cu aproximativ 86.400 de secunde în viitor. Rotirea completă (o așteptare de 7 zile sau mai mult pe rețelele live) nu a fost rulată pe testnet; este descrisă aici pe baza ajutorului comenzii.

## 10. Recuperează (mută tot, acum) {#recover}

Cheia de recuperare mută imediat fiecare monedă din seif la `recovery_address` și anulează tot ce este în așteptare. Folosește-o când cheia proprietarului ar putea fi compromisă.

Înainte de a mătura fondurile, verificați că portofelul de la `recovery_address` are o cheie post-cuantică pe care o puteți restaura din fraza lui: vezi [câmpurile politicii](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

Orice cont poate trimite tranzacția; semnătura este ceea ce o autorizează. Pe devnet soldul seifului a devenit `[]`, adresa de recuperare a primit tot soldul, `recovery_nonce` a trecut de la 3 la 4 și a fost emis un eveniment `qvault_recover_sweep`. Trimiterea aceleiași semnături din nou a eșuat cu codul 8, `recovery signature does not verify: invalid SLH-DSA signature`.

Semnăturile de recuperare pot fi făcute din timp și păstrate: ele leagă `recovery_nonce` al seifului, iar nimic din ce face singură cheia proprietarului nu schimbă acel nonce. Semnătura rămâne valabilă până când este consumată o semnătură a cheii de recuperare.

## 11. Decontează taxele și închide {#settle-close}

Un seif este taxat cu taxele stabilite de guvernanță. Aceste două comenzi au fost rulate pe devnet; sumele nu sunt arătate aici (citește parametrii pentru ele).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` acumulează și percepe taxa. Cu `--pay-owed` plătește și din contul tău ce mai datorează seiful.
- `close` merge doar pe un seif gol, fără nimic în așteptare. Pe un seif cu monede este refuzat cu codul 27 (`vault is not empty or has pending items`). Pe un seif gol care încă datorează taxe este refuzat cu codul 22, iar mesajul îți spune să rulezi mai întâi `settle-fees --pay-owed`. După aceea, `close` a reușit, iar statusul a devenit `VAULT_STATUS_CLOSED`.
- Depunerile sunt refuzate cu codul 22 cât timp taxele datorate ale unui seif sunt peste perioada de grație.

## 12. Interogări {#queries}

Toate primesc `--node` și `-o json`.

| Comandă | Returnează |
| --- | --- |
| `query qvault params` | Parametrii modulului, dacă modulul este pornit, extensia activă a întârzierii |
| `query qvault vault 1` | Un seif cu politica, statusul, soldul, `nonce`, `recovery_nonce`, `pending_count` |
| `query qvault vaults-by-owner ADDRESS` | Seifurile proprietarului (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | Elementele în așteptare ale unui seif |
| `query qvault maturing` | Elementele în așteptare ale tuturor seifurilor, mai întâi cele cu maturarea cea mai veche (`--before UNIX_TIME`, `--limit`). Fluxul watchtower-ului |
| `query qvault digest 1 ACTION` | Cei 32 de octeți pe care îi semnează o cheie SLH-DSA (vezi [digestul](#digest)) |
| `query qvault total-held` | Ce dețin toate seifurile împreună, valoarea sa de referință și plafonul global |

Câmpuri din `params` care contează pentru un client (testnet, citite pe 20 decembrie 2026): `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30 de zile), `default_delay_seconds` 172800 (2 zile), `min_owner_rotation_delay_seconds` 604800 (7 zile), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. Un denom este acceptat doar când guvernanța a stabilit un preț de referință pentru el; la acea dată doar `uqor` avea unul.

## 13. Rute REST {#rest}

Fiecare rută de mai jos a returnat date pe REST-ul testnet (`https://api-testnet.qore.host`) pe 20 decembrie 2026.

| Rută | La fel ca |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (paginare: `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

Ruta digestului primește acțiunea ca **număr**, plus `recovery_key=true` unde se aplică, și returnează digestul în base64:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

Alți parametri de interogare: `amount`, `destination` (retragere), `pending_id` (anulare), `new_owner` (rotire), `policy_json` (schimbare de politică). Base64-ul de mai sus se decodează în același hex pe care l-a afișat CLI pentru aceeași cerere. Numerele acțiunilor:

| Număr | Acțiune | Nume CLI |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. Digestul {#digest}

O cheie SLH-DSA nu semnează niciodată o tranzacție. Ea semnează un digest de 32 de octeți pe care lanțul îl calculează pentru o acțiune, pe un seif, la un nonce. Ia-l din interogarea `digest`, semnează-l și dă fișierul cu semnătura comenzii.

- **Ce cheie.** `signer_key` din răspuns spune dacă digestul este pentru cheia `recovery` sau pentru cheia `second-factor`. Pentru `cancel`, `freeze` și `unfreeze`, adaugă `--recovery-key` (REST: `recovery_key=true`) pentru cheia de recuperare; fără ea primești digestul celui de-al doilea factor. `recover` și `rotate-owner` folosesc întotdeauna cheia de recuperare.
- **Ce leagă.** Digestul este SHA-256 peste: un șir de domeniu fix, chain id, rolul cheii, id-ul seifului, nonce-ul cheii, numărul acțiunii și payload-ul acțiunii (suma și destinația pentru o retragere, id-ul elementului în așteptare pentru o anulare, noul proprietar pentru o rotire, noua politică pentru o schimbare de politică). Fiecare parte variabilă are prefix de lungime. Deoarece chain id, rolul, seiful, nonce-ul și acțiunea sunt toate incluse, o semnătură pentru o acțiune, un seif, un lanț sau o cheie nu este niciodată valabilă pentru alta.
- **Nonce-uri.** Cheia de recuperare are propriul contor, `recovery_nonce`. Cheia celui de-al doilea factor are `nonce`. Un contor se mișcă doar când este folosită o semnătură a acelei chei. Acțiunile care folosesc doar cheia proprietarului nu mișcă niciunul, deci nu pot invalida o semnătură păstrată.
- **Folosește interogarea.** Codificările payload-ului sunt treaba lanțului. Calculează digestul cu interogarea și verifică dacă `chain_id` din răspuns este rețeaua către care vrei să trimiți.
- **Semnătura.** SLH-DSA-SHA2-128s, mod pur, context gol. Cheie publică de 32 de octeți, semnătură de 7.856 de octeți. `slhdsa-sign` scrie semnătura ca hex: un fișier de 15.712 caractere.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. Mesaje și evenimente {#messages-events}

URL-urile de tip ale mesajelor au prefixul `/qorechain.qvault.v1.`:

| Mesaj | Trimis de | CLI |
| --- | --- | --- |
| `MsgCreateVault` | proprietar | `create-vault` |
| `MsgDeposit` | proprietar sau depunător listat | `deposit` |
| `MsgRequestWithdrawal` | proprietar | `request-withdrawal` |
| `MsgExecutePending` | oricine | `execute` |
| `MsgCancelPending` | proprietar, sau oricine cu o semnătură de recuperare | `cancel` |
| `MsgFreeze` | proprietar, sau oricine cu o semnătură de recuperare | `freeze` |
| `MsgUnfreeze` | proprietar (așteaptă), sau oricine cu o semnătură de recuperare (imediat) | `unfreeze` |
| `MsgRecoverSweep` | oricine cu o semnătură de recuperare | `recover` |
| `MsgRotateOwner` | oricine cu o semnătură de recuperare | `rotate-owner` |
| `MsgUpdatePolicy` | proprietar | `update-policy` |
| `MsgSettleFees` | oricine | `settle-fees` |
| `MsgCloseVault` | proprietar | `close` |

Acțiunile proprietarului contează doar ca mesaje de nivel superior ale unei tranzacții. Trimise prin authz, un contract, un apel cross-VM sau o propunere de grup, sunt refuzate (cod 6). Guvernanța are mesaje pentru parametri și pentru întârzierea elementelor în așteptare; niciunul dintre ele nu poate muta, debloca sau redirecționa monedele unui seif.

Evenimente (tip, apoi atributele principale). Fiecare element în așteptare poartă seiful, id-ul, tipul și maturarea sa, astfel încât un watchtower poate lucra doar din evenimente.

| Eveniment | Emis când |
| --- | --- |
| `qvault_created` | Un seif este creat (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | O depunere |
| `qvault_pending_created` | O cerere așteaptă (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | Un element în așteptare s-a executat (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | Un element în așteptare a fost anulat (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | Schimbări de status |
| `qvault_recover_sweep` | O recuperare (sweep) (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | O schimbare de politică aplicată (`applied`) |
| `qvault_fees_charged` | O taxă a fost percepută seifului |
| `qvault_closed` | Un seif a fost închis |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | Evenimente de guvernanță și de guardian |

Caută evenimentele unei tranzacții cu, de exemplu, `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` (această formă a fost folosită pe devnet).

## 16. Coduri de eroare {#errors}

Codespace-ul este `qvault`. Codurile nu sunt niciodată renumerotate. Rândurile marcate "yes" au fost produse în rulările pentru această pagină.

| Cod | Înțeles | Văzut |
| --- | --- | --- |
| 2 | Quantum vault nu este activat | |
| 3 | Crearea de seifuri este dezactivată | |
| 4 | Seiful nu a fost găsit | yes |
| 5 | Neautorizat pentru acest seif | yes (un străin care anulează) |
| 6 | Acțiunile proprietarului trebuie să fie mesaje de nivel superior ale tranzacției | |
| 7 | Politică de seif invalidă (acest build a returnat codul 1 cu același text) | code 1 |
| 8 | Semnătură SLH-DSA invalidă | yes (semnătură de recuperare reluată) |
| 9 | Este necesară semnătura celui de-al doilea factor | |
| 10 | Statusul seifului nu permite această acțiune | yes (cerere cât timp era înghețat) |
| 11 | Elementul în așteptare nu a fost găsit | yes |
| 12 | Elementul în așteptare nu s-a maturat | yes |
| 13 | Prea multe elemente în așteptare pentru acest seif | |
| 14 | Prea multe seifuri pentru acest proprietar | |
| 15 | Denom neacceptat de seif | yes |
| 16 | Plafonul seifului a fost atins | |
| 17 | Plafonul global de seifuri a fost atins | |
| 18 | Sold insuficient în seif | yes |
| 19 | Limita zilnică a fost atinsă | |
| 20 | Cererile pentru seifuri noi sunt în pauză | |
| 21 | Denomul taxei nu este acceptat | |
| 22 | Taxele seifului sunt restante; depunerile sunt refuzate până la plată (oprește și `close`) | yes |
| 23 | Parametri de seif invalizi | |
| 24 | Este necesară autoritatea de guvernanță | |
| 25 | Este necesar guardianul | |
| 26 | Id-ul incidentului a fost deja folosit | |
| 27 | Seiful nu este gol sau are elemente în așteptare | yes |
| 28 | Urgență cuantică: este necesară o semnătură SLH-DSA | |
| 29 | Cerere de seif invalidă | |
| 30 | Prea multe denomuri în seif | |
| 31 | Transfer către sau dinspre contul modulului de seif, în afara modulului de seif | |
| 32 | Adresa nu poate primi monede de seif (cont de modul sau blocat) | |
| 33 | Doar proprietarul sau un depunător listat poate depune | yes |
| 34 | O retragere a proprietarului, maturată cel târziu odată cu această rotire, este încă în așteptare | |
| 35 | Urgența cuantică este deja pornită | |
| 36 | O urgență pornită de guardian s-a încheiat recent | |

## 17. Un watchtower {#watchtower}

Un watchtower îți urmărește seifurile și îți spune când ceva așteaptă, ca să poți anula sau îngheța. Acest script folosește doar rutele REST de mai sus și biblioteca standard Python. Citește fluxul `maturing`, păstrează elementele propriilor tale seifuri și alertează de două ori per element: când apare prima oară și când s-a maturat. Înlocuiește `alert()` cu un mesaj către telefon, chat sau e-mail.

```python
#!/usr/bin/env python3
"""Vault watchtower. Usage: watchtower.py API_BASE OWNER_ADDRESS [POLL_SECONDS]"""
import json, sys, time, urllib.request

api, owner = sys.argv[1].rstrip("/"), sys.argv[2]
poll = int(sys.argv[3]) if len(sys.argv) > 3 else 30

def get(path):
    req = urllib.request.Request(api + path, headers={"User-Agent": "vault-watchtower/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def alert(text):
    print(time.strftime("%H:%M:%S"), "ALERT", text, flush=True)   # replace with your channel

seen, ready = set(), set()
while True:
    try:
        mine = {v["id"] for v in get(f"/qorechain/qvault/v1/owners/{owner}/vaults")["vaults"]}
        now = int(time.time())
        for p in get("/qorechain/qvault/v1/maturing?pagination.limit=100")["pending"]:
            if p["vault_id"] not in mine:
                continue
            key = (p["vault_id"], p["id"])
            what = f"vault {p['vault_id']} item {p['id']} {p['kind']} requested_by {p['requested_by']}"
            if p.get("amount"):
                what += " amount " + ",".join(c["amount"] + c["denom"] for c in p["amount"]) + " to " + p["destination"]
            if key not in seen:
                seen.add(key)
                alert(f"NEW {what}, matures in {int(p['executable_at']) - now} s")
            if key not in ready and now >= int(p["executable_at"]):
                ready.add(key)
                alert(f"MATURED {what}: cancel or freeze now if this is not yours")
    except Exception as e:
        print("poll failed:", e, flush=True)
    time.sleep(poll)
```

Rulează-l:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

Rulare devnet (interogare la fiecare 5 secunde, o retragere de 50 QOR cerută cu o întârziere de 60 de secunde):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

Pe testnet, același script a rulat curat pentru o adresă fără seifuri (fără alerte, fără erori). Note:

- Alerta este un îndemn să acționezi. Anularea sau înghețarea cere cheia proprietarului (sau o semnătură de recuperare păstrată), deci păstrează un mod de a semna rapid.
- Dacă vrei ca turnul să execute și elementele maturate, adaugă un apel la `qorechaind tx qvault execute` dintr-un cont alimentat. Execuția este deschisă oricui.
- Un element în așteptare cu o întârziere lungă dă un avertisment lung. Interoghează destul de des pentru cea mai scurtă întârziere a ta.

## 18. Ce diferă între testnet și un devnet local {#live-vs-local}

| | Testnet (live) | Devnet local |
| --- | --- | --- |
| Întârziere minimă | 3.600 de secunde | 60 de secunde |
| Întârziere minimă de rotire a proprietarului | 604.800 de secunde | 60 de secunde |
| Întârziere implicită | 172.800 de secunde | 120 de secunde |
| Chain id în digesturi | `qorechain-diana` | `qorechain-vault330dev` |
| Id-urile elementelor în așteptare | Globale pentru toate seifurile (primul element al rulării: 28) | Tot globale (păreau per seif doar pentru că era primul seif) |
| Blocuri | Aproximativ 5 secunde fiecare; `executable_height` a fost la aproximativ 704 de blocuri după cerere pentru o întârziere de 3.600 de secunde | Blocuri mai rapide |
| Taxa de creare | O taxă de creare stabilită prin guvernanță, plătită în QOR | Aceeași regulă |
| Erori de politică | Cod 1 cu textul `invalid vault policy: ...` pe build-ul devnet; netestat din nou pe testnet | Cod 1 |

Pe mainnet se aplică aceiași parametri odată ce crearea este deschisă prin guvernanță. Citește din nou `query qvault params` pentru rețeaua pe care o folosești; nu te baza pe numerele din acest tabel.

## 19. Rularea pe testnet {#testnet-run}

Un seif (id 6, nivel Personal, proprietar un cont de test, adresă de recuperare un al doilea cont de test), politică: `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, al doilea factor oprit. Rulat pe 20 decembrie 2026. Hash-urile sunt complete; înălțimile sunt înălțimile blocurilor.

| Pas | Înălțime | Cod | Hash tranzacție |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (elementul 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (elementul 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (elementul 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (id de element greșit) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` înăsprire (adaugă o limită zilnică): aplicată imediat | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` relaxare (o elimină): elementul 31 așteaptă | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` cât timp era înghețat | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: imediat | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` din nou | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` de către proprietar (elementul 32 așteaptă) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` prea devreme | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` de către proprietar | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (fișier de semnătură de 15.712 octeți) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (dezgheț, după 1 oră) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (retragere) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (schimbare de politică, limita zilnică dispărută) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` cu aceeași semnătură | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

Ce arată aceasta:

- Elementele 28, 29 și 30 s-au maturat la o oră după fiecare cerere (`executable_at` 1797810772, 1797810778, 1797810782). Execuția prea devreme este refuzată cu codul 12 (`matures at 1797810772 (height 12211642): pending item has not matured`).
- Două dintre primele încercări de anulare au folosit id-uri de element greșite (1 și 2, scrise ca și cum id-urile ar reîncepe per seif) și au eșuat cu codul 11. De aceea tabelul are rânduri eșuate: id-urile sunt globale.
- Anularea cu semnătură de recuperare și dezghețarea cu semnătură de recuperare au mutat fiecare `recovery_nonce` cu unu. Recuperarea (sweep) a folosit nonce-ul 2 și l-a mutat la 3; aceeași semnătură reluată a dat codul 8.
- După sweep, soldul seifului era gol, iar adresa de recuperare deținea monedele mutate; apoi decontarea și închiderea au mers în această ordine, iar seiful s-a încheiat în `VAULT_STATUS_CLOSED`.
- Rotirea proprietarului nu a fost rulată pe testnet (așteptare de 7 zile). Pe devnet au fost rulate pornirea de către cheia de recuperare și anularea de către proprietar.

## 20. Depanare {#troubleshooting}

| Simptom | Cauză | Remediu |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` lipsește sau este în afara intervalului. Este obligatoriu chiar și cu allowlist gol | Setează-l între întârzierea minimă a modulului și `delay_seconds` |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | Întârzierea de rotire este prea scurtă pentru noul `delay_seconds` | Mărește `owner_rotation_delay_seconds` |
| `invalid vault policy: a second factor mode needs a second factor key` | Modul pornit, `second_factor_pubkey` lipsește | Adaugă cheia sau setează `SECOND_FACTOR_OFF` |
| Cod 12 la `execute` | Nematurat. Atât `executable_at`, cât și `executable_height` trebuie să treacă | Așteaptă; citește-le pe amândouă din `query qvault pending` |
| Cod 10 | Seiful este înghețat | Dezgheață (semnătură de recuperare, sau proprietarul și așteaptă întârzierea) |
| Cod 8 la `recover` sau `cancel` | Semnătura a fost făcută pentru alt nonce, altă acțiune, alt seif sau alt lanț, sau a fost deja folosită | Ia un digest nou, semnează-l din nou |
| Cod 11 la `cancel` sau `execute` | Elementul a fost deja executat sau anulat | Citește `query qvault pending` |
| Cod 22 la `deposit` sau `close` | Seiful datorează taxe | `settle-fees 1 --pay-owed` |
| Cod 27 la `close` | Seiful încă deține monede sau are elemente în așteptare | Retrage sau recuperează, așteaptă elementele în așteptare, apoi închide |
| Cod 33 | Depunător nepermis | Folosește proprietarul sau cere proprietarului să adauge depunătorul (o relaxare, așteaptă întârzierea) |
| Cod 5 | Semnatarul nu este proprietarul și nu a trimis o semnătură de recuperare | Trimite din contul proprietarului sau adaugă `--recovery-sig` |
| Cod 6 | Acțiune de seif învelită în authz, un contract sau un apel cross-VM | Trimite-o ca mesaj de nivel superior |
| `unknown flag: --chain-id` la o comandă `query qvault` | Interogările folosesc `--node` | Elimină `--chain-id` |
| Tranzacție refuzată înainte de orice verificare de seif | Nicio cheie post-cuantică înregistrată sau nicio semnătură hibridă | Vezi [Key Registration](/developer-guide/key-registration) și [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Creare refuzată din lipsă de fonduri | Taxa de creare se plătește în QOR din contul semnatarului | Alimentează contul; citește `params` pentru taxa curentă |
| Digestul REST răspunde cu eroare `ParseInt` | Ruta cere numărul acțiunii, nu numele | Folosește `action=4`, vezi [tabelul](#rest) |

Vezi și: [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
