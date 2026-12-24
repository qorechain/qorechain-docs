---
slug: /introduction/whats-new-v330
title: Noutăți în v3.3.0
sidebar_label: Noutăți în v3.3.0
---

# Noutăți în v3.3.0

Versiunea v3.3.0 face ca protecția post-cuantică să acopere tot ce intră în rețea: conturi, blocuri, conexiuni între noduri, relay-uri IBC și depuneri prin bridge. Adaugă și Quantum Vault, lane-ul compatibil Solana, QoreChain Bridge și posibilitatea de a plăti gazul în USDT. Mainnet-ul `qorechain-vladi` a trecut de la v3.2.10 la v3.3.0 la înălțimea 4,881,500, pe 22 decembrie 2026 (propunerea de guvernanță 22); testnet-ul `qorechain-diana` o rulează din 8 decembrie 2026.

Nu se schimbă niciun sold, nicio adresă, nicio denominație (`uqor`, 6 zecimale) și niciun chain id, iar nimic nu este migrat.

:::note Două grupuri de funcționalități
**Active pe mainnet la upgrade:** elementele din [primul tabel](#live-on-mainnet). **Incluse în v3.3.0, deschise pe mainnet pas cu pas prin guvernanță:** elementele din [al doilea tabel](#governance-opens). Acestea sunt active pe testnet și sunt închise pe mainnet de la upgrade. Fiecare pagină legată mai jos precizează pe ce rețea este activă o funcționalitate.
:::

## Active pe mainnet la upgrade {#live-on-mainnet}

| Schimbare | Ce înseamnă pentru dumneavoastră | Citiți |
| --- | --- | --- |
| Dovada deținerii | O nouă înregistrare de cheie post-cuantică (`register-key-v2`) trebuie să poarte o dovadă că cel care o face deține cheia. Vechiul `register-key` este refuzat. Cheile deja înregistrate continuă să funcționeze. | [Înregistrarea cheii](/developer-guide/key-registration) |
| Semnare hibridă, fără excepții | Fiecare tranzacție de pe lane-ul Cosmos poartă semnăturile ML-DSA-87 și secp256k1. Un cont fără cheie poate trimite doar propria înregistrare de cheie. | [Semnare post-cuantică](/developer-guide/post-quantum-signing) |
| Consens post-cuantic | Validatorii înregistrează o cheie de consens ML-DSA după upgrade. Semnarea hibridă a blocurilor începe cel mai devreme la 43,200 de blocuri după upgrade și doar când fiecare validator bonded are o cheie. Antetele de bloc văzute de parteneri și de IBC își păstrează formatul. Pe mainnet, înălțimea de activare este 4,924,700 (24 decembrie 2026). | [Operatori de noduri](/developer-guide/node-operators-v330) |
| Conexiuni hibride între noduri | Nodurile pe v3.3.0 se conectează cu X25519 și ML-KEM-768 și cu o identitate ML-DSA-65. | [Operatori de noduri](/developer-guide/node-operators-v330) |
| Registrul de chei ML-KEM | Un cont publică o singură cheie publică de criptare, ca alții să poată cripta date pentru el. Conturile multisig pot avea și ele una. | [Chei ML-KEM](/developer-guide/kem-keys) |
| Plafonul de gaz EVM | O tranzacție poate folosi cel mult 16,777,216 de gaz (era 30,000,000). | [Dezvoltare EVM](/developer-guide/evm-development) |
| Callback cross-VM | Contractele apelează între VM-uri cu `executeCrossVMCallWithCallback`. | [Apeluri cross-VM cu callback](/developer-guide/cross-vm-callback) |
| Autorizare lizibilă | O cheie de portofel legată semnează un text lizibil sau date EIP-712, niciodată un digest simplu. Conturile abstracte rămân oprite pe mainnet deocamdată. | [Chei legate](/developer-guide/linked-key-signing) |
| Limite de căutare | `tx_search` și `block_search` refuză o interogare care se potrivește cu mai mult de 100,000 de rezultate. Interogați pe interval de înălțimi. | [Operatori de noduri](/developer-guide/node-operators-v330#rpc-search) |
| Niciun precompile EVM static activ | Pe mainnet, la upgrade, niciunul dintre precompile-urile statice nu este activ. Fiecare se deschide doar printr-o propunere de guvernanță ulterioară. | [Precompile-uri EVM](/developer-guide/evm-precompiles) |

## Incluse în v3.3.0, deschise pe mainnet pas cu pas prin guvernanță {#governance-opens}

Aceste funcționalități sunt în binarul v3.3.0 și rulează astăzi pe testnet. Pe mainnet pornesc închise și se deschid doar prin voturi de guvernanță separate. Nimic de aici nu este deschis utilizatorilor de mainnet la upgrade.

| Funcționalitate | Pe scurt | Citiți |
| --- | --- | --- |
| Quantum Vault | Un seif cu retrageri întârziate, o cheie de recuperare offline dintr-o a doua familie post-cuantică și o înghețare instantanee. | [Quantum Vault](/user-guide/quantum-vault), [Ghid CLI](/developer-guide/quantum-vault-cli) |
| Lane compatibil Solana (SVM) | Programe și portofele Solana pe QoreChain, cu apeluri cross-VM între EVM, SVM și QoreChain Native. | [SVM în v3.3.0](/developer-guide/svm-v330) |
| Bridge QCB | Un bridge verificat de light client-urile proprii ale QoreChain pentru Ethereum, Base, BNB Chain și Solana. Mai întâi intrările; ieșirile și QOR împachetat doar după un audit extern. | [Bridge QCB](/developer-guide/qcb-bridge) |
| IBC prin QORel | Relayer-ul QoreChain semnează tranzacții hibride; un comitet poate atesta antetele partenerilor odată ce guvernanța stabilește unul. | [QORel](/qorel/overview) |
| Gaz în USDT | Mecanismul de plată a comisioanelor în USDT este instalat și oprit. | [Plata gazului în USDT](/developer-guide/usdt-gas) |

## Portofele și instrumente

- **QoreX 1.2.9** dovedește automat, o singură dată, o cheie mai veche; arată cheilor legate o autorizare lizibilă; și adaugă o fereastră pentru cheia ML-KEM. Vezi [Chei ML-KEM](/developer-guide/kem-keys#qorex).
- **SDK-uri:** [SDK 0.17.1](/sdk/install#whats-new-0171) în TypeScript, Python, Go și Rust (Java 0.16.1; 0.16.2, 0.17.0 și 0.17.1 vin după 1 ianuarie 2027; suportul client pentru v3.3.0 a venit în [0.16.2](/sdk/install#whats-new-0160)), `@qorechain/wallet-adapter` 0.6.4, `@qorechain/chain-bridge` 0.2.5, `@qorechain/pqc` 0.2.6, QoreSign 0.3.2 și QoreSeal 0.2.2.

## Ziua upgrade-ului

Operatori și exchange-uri: urmați [Operarea unui nod pe v3.3.0](/developer-guide/node-operators-v330). Utilizatori și dezvoltatori: [Upgrade-ul mainnet la v3.3.0](/developer-guide/upgrade-v330). În timpul trecerii există o scurtă pauză fără blocuri; endpoint-urile RPC, REST și EVM se blochează sau întorc erori până când blocurile reiau, așa că serviciile trebuie să aștepte și să reîncerce, în loc să raporteze o eroare sau să trimită o tranzacție de două ori.
