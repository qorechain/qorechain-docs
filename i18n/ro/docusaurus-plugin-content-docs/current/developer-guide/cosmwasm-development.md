---
slug: /developer-guide/cosmwasm-development
title: Dezvoltare QoreChain Native
sidebar_label: Dezvoltare QoreChain Native
sidebar_position: 3
---

# Dezvoltare QoreChain Native

QoreChain acceptă contracte inteligente **QoreChain Native**. QoreChain Native este numele dat de QoreChain runtime-ului său **CosmWasm**: dezvoltatorii scriu programe sigure, izolate în sandbox, în Rust, folosind bibliotecile standard CosmWasm (`cosmwasm-std`), și le compilează în WebAssembly. Contractele QoreChain Native rulează alături de programele EVM și SVM în cadrul arhitecturii triple-VM a QoreChain.

:::note
Comenzile de mai jos folosesc mainnet-ul **`qorechain-vladi`** (lansat prima dată la 7 iunie 2026; primul bloc al lanțului actual la 29 iunie 2026), care rulează versiunea de nod **v3.3.0** din 22 decembrie 2026 (propunerea de guvernanță 22, înălțimea 4.881.500; v3.2.10 din 9 decembrie 2026, propunerea de guvernanță expedited 21, înălțimea 4.653.500; v3.2.9 din 26 noiembrie 2026, propunerea de guvernanță 18, înălțimea 4.420.000; v3.2.8 din 18 noiembrie 2026; v3.2.7 din 12 noiembrie 2026; v3.2.6 din 4 noiembrie 2026; v3.2.5 din 29 octombrie 2026, v3.2.4 din 23 octombrie 2026). Înlocuiește cu `--chain-id qorechain-diana` pentru testnet, care rulează v3.3.0 (din 8 decembrie 2026; v3.2.10 din 24 noiembrie, v3.2.9 din 20 noiembrie, v3.2.8 din 12 noiembrie, v3.2.4 din 19 octombrie 2026).
:::

:::caution Încărcarea codului și instanțierea necesită permisiune explicită pe mainnet; testnet-ul diferă
La momentul redactării (verificat la 27 octombrie 2026), `code_upload_access` și `instantiate_default_permission` sunt ambele setate la **`Nobody`** pe **mainnet**, ceea ce înseamnă că `MsgStoreCode` și `MsgInstantiateContract` nu sunt deschise oricărui cont, în urma unei alerte de securitate valabile la nivelul întregii industrii pentru CosmWasm, runtime-ul pe care este construit QoreChain Native. Pe testnet-ul **`qorechain-diana`** setările diferă: `code_upload_access` este tot `Nobody` (codul este stocat doar prin guvernanță), dar `instantiate_default_permission` este **`Everybody`**, setat de guvernanța testnet-ului pe 27 octombrie 2026, așa că orice cont poate instanția un cod stocat a cărui permisiune proprie o permite. Va trebui ca guvernanța să acorde contului tău (sau unei liste specifice de adrese) permisiunea de încărcare/instanțiere înainte ca pașii de mai jos să reușească pe mainnet — verifică mai întâi parametrii live, deoarece aceasta este exact genul de setare pe care guvernanța o poate modifica (în prezent, mainnet-ul nu are deloc cod de contract stocat):

```bash
qorechaind query wasm params
# or: curl -s https://api.qore.host/cosmwasm/wasm/v1/codes/params  (substitute api-testnet.qore.host for testnet)
```

Întrerupătorul de circuit (circuit breaker) al lanțului dezactivează, de asemenea, tipuri de mesaje la nivelul întregii rețele (`qorechaind query circuit disabled-list`). Pe **mainnet**, `MsgStoreCode`, `MsgInstantiateContract` și `MsgInstantiateContract2` sunt pe listă, așa că ridicarea permisiunii nu este suficientă până când aceste intrări nu sunt eliminate din listă. Pe **testnet** doar `MsgStoreCode` este pe listă: instanțierea este deschisă, încărcarea nu.

**Testnet: contracte revizuite, stocate prin guvernanță.** Deoarece conturile obișnuite nu pot încărca cod pe testnet, guvernanța a stocat cinci contracte revizuite pe care oricine le poate instanția (`instantiate_permission` `Everybody`): cw20-base (token), cw721-base (colecție NFT), cw4-group, cw3-fixed-multisig și un mic contract contor. La momentul redactării acestea sunt code id-urile 859–863, în această ordine, listate de `GET /cosmwasm/wasm/v1/code` cu contul de modul al guvernanței ca creator și identificate prin `data_hash`; citește id-urile din lista live, nu le scrie fix în cod. Există doar pe testnet. Mainnet-ul nu are cod stocat.

Această restricție nu afectează contractele deja instanțiate — `execute` și `query` asupra unui contract existent funcționează normal, indiferent de această setare.
:::

:::caution Semnează cu `tx pqc cosign`
Mainnet-ul și testnet-ul cer o semnătură post-cuantică hibridă pe fiecare tranzacție din lane-ul Cosmos, așa că comenzile `tx` de pe această pagină nu se difuzează așa cum sunt scrise. Ele construiesc tranzacția cu `--generate-only > tx.json`; apoi o semnezi și o difuzezi cu `qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc --chain-id <chain-id>` (binarul de release din [manifestul de descărcare](/developer-guide/running-a-node#fetch-the-manifest) include semnatarul; un build din sursa publică nu îl include). Pragul minim de taxă al rețelei este de **0,1 uqor per unitate de gas**, exact ceea ce exprimă `--gas-prices 0.1uqor`; semnătura hibridă adaugă aproximativ 47.000 de gas pe care o simulare nu îi include, de aici ajustarea `1.5`. (Începând cu v3.2.7, pe testnet din 6 noiembrie 2026 și pe mainnet din 12 noiembrie 2026, taxa de verificare post-cuantică este fixă, de 2.000 de gaz.) Vezi [Semnarea post-cuantică](/developer-guide/post-quantum-signing).
:::

---

## Cerințe prealabile

| Dependență                 | Versiune      | Scop                           |
| -------------------------- | ------------- | ------------------------------ |
| **Rust**                   | Cea mai recentă versiune stabilă | Compilarea contractelor    |
| **wasm32-unknown-unknown** | target        | Țintă de compilare WebAssembly |
| **cargo-generate**         | Cea mai recentă | Schelet de proiect           |
| **cosmwasm-std**           | 1.5+          | Biblioteca standard CosmWasm           |

Instalează ținta Wasm:

```bash
rustup target add wasm32-unknown-unknown
```

---

## Ciclul de viață al unui contract

Contractele QoreChain Native urmează un ciclu de viață în cinci pași: **Build (compilare)**, **Store (stocare)**, **Instantiate (instanțiere)**, **Execute (execuție)** și **Query (interogare)**.

1. **Build** — Compilează contractul în WebAssembly optimizat:

   ```bash
   cd my-contract

   # Standard build
   cargo build --release --target wasm32-unknown-unknown

   # Optimized build (recommended for deployment)
   docker run --rm -v "$(pwd)":/code \
     cosmwasm/rust-optimizer:0.15.0
   ```

   Fișierul `.wasm` optimizat va fi în directorul `artifacts/`.

2. **Store** — Încarcă contractul compilat pe lanț:

   ```bash
   qorechaind tx wasm store contract.wasm \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   După ce tranzacția se confirmă (semnează și difuzează `tx.json` cu `tx pqc cosign`, așa cum este descris mai sus), interoghează ID-ul codului stocat:

   ```bash
   qorechaind query wasm list-code
   ```

3. **Instantiate** — Creează o nouă instanță de contract dintr-un ID de cod stocat:

   ```bash
   qorechaind tx wasm instantiate <code-id> \
     '{"count": 0, "owner": "qor1..."}' \
     --label "my-counter-contract" \
     --from mykey \
     --no-admin \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   | Indicator           | Descriere                                      |
   | ------------------- | ---------------------------------------------- |
   | `<code-id>`         | ID-ul numeric returnat de tranzacția de stocare |
   | `--label`           | Etichetă lizibilă pentru această instanță      |
   | `--no-admin`        | Fără adresă de admin (contractul este imuabil) |
   | `--admin <address>` | Setează un admin care poate migra contractul   |

   Obține adresa contractului:

   ```bash
   qorechaind query wasm list-contract-by-code <code-id>
   ```

4. **Execute** — Apelează punctul de intrare execute al unui contract pentru a-i modifica starea:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"increment": {}}' \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

   Execuție cu fonduri atașate:

   ```bash
   qorechaind tx wasm execute <contract-addr> \
     '{"deposit": {}}' \
     --amount 1000000uqor \
     --from mykey \
     --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
     --generate-only > tx.json
   ```

5. **Query** — Citește starea contractului fără a trimite o tranzacție:

   ```bash
   qorechaind query wasm contract-state smart <contract-addr> \
     '{"get_count": {}}'
   ```

   Răspunsurile la interogări sunt returnate în format JSON.

---

## Limite de gas și de încărcare (v3.2.8) {#gas-and-limits}

Începând cu release-ul v3.2.8 (pe testnet din 12 noiembrie 2026, pe mainnet din 18 noiembrie 2026):

- **Gazul de execuție este reprețuit.** Primul apel al unui cod de contract într-un bloc plătește un cost de încărcare (un transfer cw20 costă aproximativ 533.000 de gas prima dată într-un bloc și aproximativ 84.000 pentru repetări), inițializarea apelului și creșterea memoriei sunt taxate, iar un factor de congestie scalează prețul de la 1x până la 20x implicit. Simulați întotdeauna și adăugați cel puțin 30%; nu codificați niciodată gazul fix pentru un apel de contract. Vedeți [Gaz pentru apelurile de contract](/sdk/guides/cosmwasm#gas).
- **Încărcările sunt limitate și rămân controlate de guvernanță.** Accesul este verificat primul, iar mempool-ul admite o încărcare doar de la un expeditor permis. Încărcarea plătește în avans gazul pentru dimensiunea declarată (aproximativ 9,9 milioane de gas pentru cw20, aproximativ 22,8 milioane pentru cw721). Un modul poate avea cel mult 4.096 de funcții și se poate compila la cel mult 32 MiB, iar instrucțiunile în virgulă mobilă sunt refuzate, atât la încărcare, cât și la apel pentru codul deja stocat.

## Interogări utile

```bash
# List all stored code
qorechaind query wasm list-code

# List all instances of a specific code ID
qorechaind query wasm list-contract-by-code <code-id>

# Get contract info (code ID, admin, label)
qorechaind query wasm contract <contract-addr>

# Get raw contract state by key
qorechaind query wasm contract-state raw <contract-addr> <key-hex>

# Get full contract state (all keys)
qorechaind query wasm contract-state all <contract-addr>

# Get contract history (instantiate/migrate events)
qorechaind query wasm contract-history <contract-addr>
```

---

## Structura unui contract

Un contract QoreChain Native tipic are trei puncte de intrare:

```rust
use cosmwasm_std::{
    entry_point, Binary, Deps, DepsMut, Env, MessageInfo,
    Response, StdResult,
};

#[entry_point]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    msg: InstantiateMsg,
) -> StdResult<Response> {
    // Initialize contract state
    Ok(Response::new().add_attribute("method", "instantiate"))
}

#[entry_point]
pub fn execute(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    msg: ExecuteMsg,
) -> StdResult<Response> {
    // Handle state-changing operations
    Ok(Response::new().add_attribute("method", "execute"))
}

#[entry_point]
pub fn query(
    deps: Deps,
    _env: Env,
    msg: QueryMsg,
) -> StdResult<Binary> {
    // Handle read-only queries
    Ok(Binary::default())
}
```

---

## Apeluri între VM-uri

Un contract QoreChain Native poate apela **EVM** trimițând un mesaj de chain `MsgCrossVMCall` cu el însuși ca expeditor, sincron (implicit) sau pus în coadă; vezi [Contract QoreChain Native către contract EVM](/developer-guide/cross-vm-reference#wasm-to-evm). Nu există o legătură (binding) dedicată pe partea contractului pentru aceasta (nu există un mesaj personalizat `QoreChainMsg` pe care contractele să îl emită). Un contract QoreChain Native poate apela și în **SVM** începând cu v3.3.0 (testnet). Începând cu v3.2.3, un apel către propriul lane al apelantului este refuzat, iar un apel aflat în coadă care eșuează nu lasă în urmă niciun efect secundar. Începând cu v3.3.0, un contract la care s-a ajuns el însuși prin puntea `0x0901` poate apela înapoi în EVM. Pentru fiecare direcție, vezi [Cine poate apela ce](/developer-guide/cross-vm-interoperability#who-can-call-what).

:::caution Apelurile între VM-uri sunt oprite pe mainnet
`MsgCrossVMCall` se află pe lista circuit breaker-ului mainnet-ului (`qorechaind query circuit disabled-list`), iar lane-ul SVM este oprit acolo, așa că pe mainnet nu se poate face niciun apel între VM-uri (verificat la 29 noiembrie 2026). Pe testnet, mesajul de apel este activat.
:::

---

## Integrarea cu modulele

Contractele QoreChain Native pot interacționa cu modulele Cosmos SDK prin transmitere standard de mesaje:

```rust
// Send native tokens via the bank module
let send_msg = BankMsg::Send {
    to_address: "qor1recipient...".to_string(),
    amount: vec![Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    }],
};

// Delegate to a validator via the staking module
let delegate_msg = StakingMsg::Delegate {
    validator: "qorvaloper1...".to_string(),
    amount: Coin {
        denom: "uqor".to_string(),
        amount: Uint128::new(1_000_000),
    },
};
```

---

## Migrarea contractelor

Dacă contractul a fost instanțiat cu o adresă `--admin`, adminul îl poate migra la un nou ID de cod:

```bash
qorechaind tx wasm migrate <contract-addr> <new-code-id> \
  '{"migrate_msg": {}}' \
  --from admin-key \
  --gas auto --gas-adjustment 1.5 --gas-prices 0.1uqor \
  --generate-only > tx.json
```

Acest lucru apelează punctul de intrare `migrate` din noul cod cu starea existentă a contractului.

---

## Pașii următori

* [Interoperabilitate între VM-uri](/developer-guide/cross-vm-interoperability#who-can-call-what) — Ce apeluri între VM-uri există, inclusiv apelurile din QoreChain Native către EVM
* [Dezvoltare SVM](/developer-guide/svm-development) — Implementează programe BPF pe QoreChain
* [Precompile EVM](/developer-guide/evm-precompiles) — Referință pentru precompilatele Solidity (niciunul nu este activ pe mainnet; patru sunt pe lista activă a testnet-ului)
