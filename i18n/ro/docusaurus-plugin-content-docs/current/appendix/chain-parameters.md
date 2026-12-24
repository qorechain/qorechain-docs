---
slug: /appendix/chain-parameters
title: Parametrii lanțului
sidebar_label: Parametrii lanțului
sidebar_position: 2
---

# Parametrii lanțului

Referință consolidată a parametrilor de modul ai rețelelor QoreChain, grupați pe module. Parametrii pot fi interogați cu `qorechaind query <module> params` acolo unde modulul are o interogare params (`pqc`, `amm`, `crossvm`, `lightnode`, `multilayer`, `reputation`, `rlconsensus`; `ai`, `qca`, `rdk`, `bridge`, `abstractaccount` și `gasabstraction` folosesc `config`) și, prin REST, doar pentru rutele enumerate în [referința REST / gRPC](/api-reference/rest-grpc-endpoints). Parametrii `x/inflation` sunt serviți și prin REST pe mainnet începând cu v3.2.3 (`/qorechain/inflation/v1/params`). La 11 decembrie 2026, configurațiile `ai` și `fairblock` și parametrii `xqore` răspundeau prin REST pe ambele rețele; configurația `qca` nu este servită prin REST (501). Din v3.2.6 (mainnet, 4 noiembrie 2026) parametrii `pqc`, `rlconsensus` și `reputation` sunt serviți prin REST pe ambele rețele, iar parametrii `crossvm` și `rdk` sunt serviți pe ambele din v3.2.5.

:::note
Valorile afișate au fost citite în direct de pe mainnet **`qorechain-vladi`** (EVM chain ID **9801**; acum rulează versiunea **v3.3.0**, aplicată la înălțimea 4,881,500 pe 22 decembrie 2026 prin propunerea de guvernanță 22; v3.2.10 a fost aplicată la înălțimea 4,653,500 pe 9 decembrie 2026 prin propunerea de guvernanță expedited 21; v3.2.9 a fost aplicată la înălțimea 4,420,000 pe 26 noiembrie 2026 prin propunerea 18, v3.2.8 a fost aplicată la înălțimea 4,273,000 pe 18 noiembrie 2026 prin propunerea 17, v3.2.7 a fost aplicată la înălțimea 4,164,600 pe 12 noiembrie 2026 prin propunerea 16, v3.2.6 a fost aplicată la înălțimea 4,020,000 pe 4 noiembrie 2026, iar v3.2.5 la înălțimea 3,906,833 pe 29 octombrie 2026) la 23 octombrie 2026 (valori de genesis, cu excepția cazurilor în care o propunere de guvernanță le-a schimbat; acestea sunt menționate), rândurile modulelor de bază au fost recitite la 27 octombrie 2026, rândurile care depind de v3.2.5 au fost recitite la 30 octombrie 2026, iar tabelele de parametri `pqc`, `reputation` și `rlconsensus` au fost comparate cu răspunsurile REST de pe mainnet la 4 noiembrie 2026, pe v3.2.6 (nicio valoare nu diferea; aceste citiri sunt anterioare v3.2.7, v3.2.8 și v3.2.9, cu excepția rândurilor care indică o dată ulterioară, iar data de pe fiecare rând este ultima dată când a fost citit). Testnet-ul **`qorechain-diana`** (EVM chain ID **9800**) rulează versiunea **v3.3.0** (aplicată la 8 decembrie 2026, la înălțimea 11,529,500; a rulat v3.2.10 din 24 noiembrie, v3.2.9 din 20 noiembrie, v3.2.8 din 12 noiembrie, v3.2.7 din 6 noiembrie și v3.2.6 din 27 octombrie 2026; valorile de mai jos au fost citite pe versiuni anterioare, cu excepția rândurilor care indică o dată ulterioară). Valorile sale sunt identice cu cele de pe mainnet, cu excepția cazurilor indicate; diferențele rămase sunt adunate în [Diferențe între testnet și mainnet](#testnet-differences). Duratele exprimate în blocuri sunt convertite la timpul de bloc măsurat pe mainnet, de aproximativ 4,8 secunde (testnet-ul produce un bloc aproximativ la fiecare 1,5 secunde; ambele măsurate la 11 decembrie 2026).
:::

---

## Modulul PQC (`x/pqc`)

| Parametru                  | Valoare                    | Descriere                                                                |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| `pqc_primary`              | `true`                     | Semnăturile post-cuantice sunt schema principală                         |
| `allow_classical_fallback` | `false`                    | Fallback-ul exclusiv clasic este închis; tranzacțiile din lane-ul Cosmos trebuie să fie hibride |
| `min_security_level`       | `5`                        | Nivelul minim de securitate NIST pentru un algoritm înregistrat          |
| `default_migration_blocks` | `1,000,000`                | Durata implicită a unei migrări de algoritm pornite prin guvernanță (aproximativ 56 de zile la blocuri de ≈4,8 s) |
| `default_signature_algo`   | `1`                        | Dilithium-5 / ML-DSA-87                                                  |
| `hybrid_signature_mode`    | `2` (required)             | Mod de aplicare: 0=dezactivat, 1=opțional, 2=obligatoriu                 |

Registrul de algoritmi (id 1 `dilithium5`, id 2 `mlkem1024`) este stare a lanțului, nu un parametru. Cheile se înregistrează explicit cu `MsgRegisterPQCKey` sau `MsgRegisterPQCKeyV2`; nu există înregistrare automată. Începând cu v3.2.3, lanțul refuză cheile publice slabe, degenerate și deja folosite, iar `MsgRegisterPQCKeyV2` acceptă o dovadă de posesie (`tx pqc register-key-v2 ... --pqc-key <name>`) pe care lanțul o verifică atunci când este prezentă. A fost opțională până la v3.3.0. Începând cu v3.3.0 (testnet din 8 decembrie 2026, mainnet de la înălțimea 4.881.500) este obligatorie pentru fiecare înregistrare nouă pe ambele rețele: o înregistrare fără ea este refuzată înainte de a intra într-un bloc (fără comision), o dovadă invalidă care ajunge într-un bloc este refuzată cu `pqc` codul 231 și comisionul se percepe, iar vechiul `MsgRegisterPQCKey` este refuzat. Cheile înregistrate anterior continuă să funcționeze și pot fi dovedite ulterior cu `tx pqc prove-key`.

### Limitele ferestrei de autorizare EVM {#evm-window-limits}

Limitele unei [ferestre de autorizare EVM](/getting-started/first-transaction#evm-window) sunt constante de protocol, nu parametri de modul:

| Limită | Valoare |
| ------ | ------- |
| `blocks` maxim | 17,280 (aproximativ 23 de ore la blocuri de ≈4,8 s) |
| `max_txs` maxim | 1,000 |
| `max_value` | mai mare decât 0 (uqor; valoarea transferată plus comisionul maxim al fiecărei tranzacții) |
| `allowed_targets` maxim | 16 adrese de destinatar (domeniu opțional, v3.2.3) |

O fereastră poate fi restrânsă și cu `native_only` (doar transferuri simple de QOR nativ) începând cu v3.2.3. `allowed_targets` limitează ce contracte și tokenuri pot fi atinse, nu cât: un token listat admite orice sumă, inclusiv `approve`. Ferestrele limitează doar tranzacțiile pe banda EVM semnate clasic; mesajele Cosmos cu semnătură hibridă (apeluri cross-VM, authz) sunt în afara lor.

---

## Modulul AI (`x/ai`)

Configurația modulului (`qorechaind query ai config`):

| Parametru           | Valoare                | Descriere                                                                   |
| ------------------- | ---------------------- | --------------------------------------------------------------------------- |
| `anomaly_threshold` | `0.7`                  | Scorul de anomalie peste care ante handler-ul marchează o tranzacție        |
| `routing_strategy`  | `reputation_weighted`  | Strategia de rutare                                                         |
| `risk_threshold`    | `0.8`                  | Pragul scorului de risc                                                     |
| `max_tx_per_minute` | `600`                  | Limita de tranzacții per expeditor în lane-ul Cosmos, numărate pe o fereastră de 30 de blocuri (aproximativ 144 s la blocuri de ≈4,8 s; numele este istoric). Aplicată începând cu v3.2.0; valoarea implicită este 10 |
| `max_evm_tx_per_minute` | nesetat (`0`) | Limită separată per expeditor pentru lane-ul EVM; `0` înseamnă că se aplică `max_tx_per_minute`. Numărătoarea este comună ambelor lane-uri |
| `anomaly_action` | nesetat (flag) | `flag` calculează scorul, înregistrează și emite un eveniment fără a refuza; `reject` refuză în plus o tranzacție cu scor peste `anomaly_threshold` |

Ponderile de scorare a fraudei și pragurile de severitate descrise în pagina [Motorul AI](/architecture/ai-engine) sunt constante ale detectorului, nu parametri de modul.

---

## Modulul Reputation (`x/reputation`)

| Parametru   | Valoare | Descriere                                            |
| ----------- | ------- | ---------------------------------------------------- |
| `alpha`     | `0.30`  | Pondere pentru scorul de uptime (S\_i) în formula de reputație |
| `beta`      | `0.35`  | Pondere pentru scorul de participare (P\_i)          |
| `gamma`     | `0.20`  | Pondere pentru scorul comunitar (C\_i)               |
| `delta`     | `0.15`  | Pondere pentru scorul de vechime (T\_i)              |
| `lambda`    | `1000`  | Scala decăderii în timp pentru scorurile istorice    |
| `min_score` | `0.10`  | Pragul minim al unui scor de reputație               |

Formula de reputație: `R_i = alpha * S_i + beta * P_i + gamma * C_i + delta * T_i`, cu decădere în timp aplicată scorurilor istorice.

---

## Modulul QCA (`x/qca`)

:::note Implementat, încă neactiv
Logica Triple-Pool CPoS este implementată în `x/qca` și acești parametri sunt pe lanț, dar **nu sunt încă integrați în producția de blocuri, recompense, slashing sau numărătoarea voturilor de guvernanță**. Slashing-ul în vigoare este modulul standard `x/slashing` (vezi [Staking, slashing, guvernanță, comisioane și EVM](#core-modules)). Vezi [Mecanismul de consens](/architecture/consensus-mechanism).
:::

Configurația (`qorechaind query qca config`):

| Parametru                       | Valoare             | Descriere                                             |
| ------------------------------- | ------------------- | ----------------------------------------------------- |
| `use_reputation_weighting`      | `true`              | Setarea de genesis pentru ponderarea prin reputație   |
| `min_reputation_score`          | `0.1`               | Scorul minim de reputație                             |
| `pool_classification_interval`  | `1000` blocks       | Blocuri între clasificările pool-urilor               |
| `pool_weight_rpos`              | `0.40`              | Ponderea de propunere a pool-ului RPoS                |
| `pool_weight_dpos`              | `0.35`              | Ponderea de propunere a pool-ului DPoS                |
| `pool_min_delegation_dpos`      | `10,000,000,000 uqor` | Delegarea minimă pentru pool-ul DPoS (10.000 QOR)   |
| `pool_rep_percentile_rpos`      | `70`                | Percentila de reputație pentru pool-ul RPoS           |
| `bonding_alpha`                 | `0.1`               | Parametru al curbei de bonding                        |
| `bonding_beta`                  | `1.0`               | Parametru al curbei de bonding                        |
| `bonding_phase_multiplier`      | `1.5`               | Multiplicatorul de fază al curbei de bonding          |
| `slashing_base_rate`            | `0.01`              | Rata de bază a slashing-ului progresiv                |
| `slashing_escalation_factor`    | `1.5`               | Factorul de escaladare a slashing-ului progresiv      |
| `slashing_max_penalty`          | `0.33`              | Penalizarea maximă a slashing-ului progresiv          |
| `slashing_decay_halflife`       | `100,000` blocks    | Timpul de înjumătățire al decăderii slashing-ului progresiv |
| `qdrw_enabled`                  | `false`             | Numărătoarea QDRW este dezactivată                    |
| `qdrw_xqore_multiplier`         | `2.0`               | Ponderea xQORE în formula QDRW                        |
| `qdrw_rep_min_multiplier`       | `0.5`               | Limita inferioară a multiplicatorului de reputație    |
| `qdrw_rep_max_multiplier`       | `2.0`               | Limita superioară a multiplicatorului de reputație    |

---

## Modulul Burn (`x/burn`)

| Parametru              | Valoare                      | Descriere                                             |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `gas_burn_rate`        | `0.30`                       | Fracțiunea din colectorul de comisioane care este arsă |
| `contract_create_fee`  | `100,000,000 uqor` (100 QOR) | Comision fix de ardere pentru crearea unui contract   |
| `ai_service_burn_rate` | `0.50`                       | Fracțiunea din comisioanele serviciilor AI care este arsă |
| `bridge_burn_rate`     | `1.00`                       | Fracțiunea din comisioanele de bridge care este arsă  |
| `failed_tx_burn_rate`  | `0.10`                       | Fracțiunea din gazul tranzacțiilor eșuate care este arsă (aplicată de lanț începând cu v3.2.2) |
| `validator_share`      | `0.37`                       | Fracțiunea distribuită validatorilor                  |
| `treasury_share`       | `0.20`                       | Fracțiunea trimisă trezoreriei                        |
| `staker_share`         | `0.10`                       | Fracțiunea distribuită stakerilor                     |
| `light_node_share`     | `0.03`                       | Fracțiunea distribuită nodurilor light                |
| `enabled`              | `true`                       | Indicator de activare a modulului                     |

Împărțirea comisioanelor este **37 / 30 / 20 / 10 / 3** între validatori, ardere, trezorerie, stakeri și noduri light; cotele trebuie să însumeze `1.00`. Există și un `milestone_burn_schedule`. Vezi [Tokenomics](/architecture/tokenomics).

Valorile de mai sus sunt cele de pe mainnet. Testnet-ul (v3.3.0, citit la 14 decembrie 2026) are `gas_burn_rate` `0.10`, `validator_share` `0.40`, `staker_share` `0.12` și un `developer_share` suplimentar de `0.15` (plătit în community pool cât timp `developer_address` este gol, cum este acolo); în plus, împarte emisia separat de comisioane. Vezi [Diferențe între testnet și mainnet](#testnet-differences).

---

## Modulul xQORE (`x/xqore`)

:::caution Încă indisponibil pe lanț
Contabilitatea modulului xQORE există, dar **nu există nicio tranzacție de blocare sau deblocare** pe niciuna dintre rețele: în prezent nu se poate bloca niciun QOR și nu a fost emis niciun xQORE. Există doar interogări de citire (`GET /qorechain/xqore/v1/params`, `/position/{address}` și `/totals`, precum și `qorechaind query xqore`), iar totalurile sunt zero (verificat la 11 decembrie 2026). Valorile de mai jos sunt configurația de genesis.
:::

| Parametru                 | Valoare                | Descriere                                            |
| ------------------------- | ---------------------- | ---------------------------------------------------- |
| `governance_multiplier`   | `2.0`                  | Multiplicator al puterii de vot pentru deținătorii de xQORE |
| `min_lock_amount`         | `1,000,000 uqor`       | Suma minimă de blocat (1 QOR)                        |
| `penalty_burn_rate`       | `0.0`                  | Fracțiunea penalizărilor de ieșire care este arsă (toate sunt redistribuite) |
| `rebase_interval`         | `100` blocks           | Blocuri între evenimentele de rebase PvP             |
| `enabled`                 | `true`                 | Indicator de activare a modulului                    |

Penalizări de ieșire: 50 % (blocare mai scurtă de 30 de zile), 35 % (30–90 de zile), 15 % (90–180 de zile), 0 % (peste 180 de zile). Multiplicatori de blocare: 1,0 / 1,2 / 1,4 / 1,7 / 2,0 la 0 / 90 / 180 / 365 / 730 de zile.

---

## Modulul Inflation (`x/inflation`)

| Parametru              | Valoare                 | Descriere                                             |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `emission_mode`        | `fixed`                 | `schedule` (vechi) sau `fixed` (începând cu v3.1.94)  |
| `fixed_epoch_emission` | `86,000,000,000 uqor` (86.000 QOR) | Emis pe epocă în modul fixed (16.239 QOR înainte de propunerea de guvernanță 10, 19 octombrie 2026) |
| `max_total_emission`   | `590,000,000,000,000 uqor` (590.000.000 QOR) | Plafon cumulativ strict (114.285.714 QOR înainte de propunerea 10) |
| `epoch_length`         | `43,200` blocks         | Blocuri per epocă (aproximativ 57,6 ore la blocuri de ≈4,8 s) |
| `schedule`             | 17,5 %, 11 %, 7 %, 7 %, 2 % | Rate vechi pe ani, nefolosite în modul fixed      |
| `enabled`              | `true`                  | Indicator de activare a modulului                     |

Modulul emite această cantitate în colectorul de comisioane până la atingerea plafonului. Prima epocă la 86.000 QOR începe la blocul 3,672,000. La 23 octombrie 2026 (epoca 86) fuseseră emiși 105.420.896,21 QOR și rămâneau 484.579.103,79 QOR sub plafon (`GET /qorechain/inflation/v1/epoch_info`). Vezi [Tokenomics](/architecture/tokenomics#supply-and-emission).

---

## Modulul RL Consensus (`x/rlconsensus`)

Modulul `x/rlconsensus` implementează **PRISM**, stratul de optimizare prin învățare prin întărire. Pe mainnet este în modul de observație: nu este încărcată nicio pondere de politică, deci nu reglează nimic, iar cele patru mesaje de control PRISM sunt dezactivate de întrerupătorul de circuit (vezi [Starea întrerupătorului de circuit](#circuit-breaker)). Pe testnet agentul rulează în **mod shadow**, cu o mică politică demonstrativă încărcată: observă la fiecare 10 blocuri și înregistrează o acțiune propusă fără a schimba vreo valoare. Tabelul arată valorile de mainnet; testnet-ul diferă doar prin `agent_mode` (`0`, shadow). Ambele rețele le servesc prin REST (`GET /qorechain/rlconsensus/v1/params`, din v3.2.6; mainnet-ul a răspuns 200 cu valorile de mai jos la 4 noiembrie 2026). Agentul de pe mainnet nu a făcut niciun pas (`total_steps` `0`).

| Parametru                        | Valoare        | Descriere                                                     |
| -------------------------------- | -------------- | ------------------------------------------------------------- |
| `enabled`                        | `true`         | Indicator de activare a modulului                             |
| `observation_interval`           | `10`           | Blocuri între eșantioanele de observație PRISM                |
| `agent_mode`                     | `1` (conservative) | Mod agent: 0=shadow, 1=conservative, 2=autonomous, 3=paused |
| `max_change_conservative`        | `0.10`         | Schimbarea maximă de parametru per acțiune în modul conservative |
| `max_change_autonomous`          | `0.25`         | Schimbarea maximă de parametru per acțiune în modul autonomous |
| `circuit_breaker_window`         | `50`           | Fereastra întrerupătorului de circuit                         |
| `circuit_breaker_threshold`      | `0.50`         | Pragul întrerupătorului de circuit                            |
| `reward_weight_throughput`       | `0.30`         | Pondere de recompensă pentru throughput                       |
| `reward_weight_finality`         | `0.25`         | Pondere de recompensă pentru finalitate                       |
| `reward_weight_decentralization` | `0.20`         | Pondere de recompensă pentru descentralizare                  |
| `reward_weight_mev`              | `0.15`         | Pondere de recompensă pentru MEV                              |
| `reward_weight_failed_txs`       | `0.10`         | Pondere de recompensă pentru tranzacțiile eșuate              |
| `default_block_time_ms`          | `5000`         | Timpul de bloc implicit din baza de observație (nu timpul de bloc real) |
| `default_base_gas_price`         | `100`          | Prețul de bază implicit al gazului din baza de observație     |
| `default_validator_set_size`     | `100`          | Dimensiunea implicită a setului de validatori din baza de observație |

---

## Modulul Bridge (`x/bridge`)

:::caution Nu este live
Toate cele 37 de configurații de lanț sunt în starea `pending` pe ambele rețele și nu a fost creată nicio operațiune de bridge. Mainnet-ul nu are niciun validator de bridge și niciun canal IBC. Testnet-ul are trei validatori de bridge înregistrați pentru testare și zece canale de transfer ICS-20 deschise către rețele de test publice (verificat la 11 decembrie 2026). Vezi [Arhitectura bridge-ului](/architecture/bridge-architecture).
:::

`GET /qorechain/bridge/v1/config`:

| Parametru                  | Valoare                     | Descriere                                         |
| -------------------------- | --------------------------- | ------------------------------------------------- |
| `min_validators`           | `10`                        | Validatori necesari pentru setul de atestare      |
| `attestation_threshold`    | `7`                         | Atestări necesare                                 |
| `challenge_period_secs`    | `86400`                     | Perioada de contestare (24 de ore)                |
| `large_transfer_threshold` | `100,000,000,000 uqor` (100.000 QOR) | Transferurile peste această valoare așteaptă perioada de contestare |
| `enabled`                  | `true`                      | Indicator de activare a modulului                 |

Setările per lanț (`min_confirmations`, `max_single_transfer`, `daily_limit`) se află în configurația fiecărui lanț, nu în parametrii modulului.

---

## Modulul Multilayer (`x/multilayer`)

| Parametru                      | Valoare          | Descriere                                         |
| ------------------------------ | ---------------- | ------------------------------------------------- |
| `max_sidechains`               | `10` (testnet: `64`) | Numărul maxim de sidechain-uri înregistrate   |
| `max_paychains`                | `50`             | Numărul maxim de paychain-uri înregistrate        |
| `min_anchor_interval`          | `100`            | Intervalul minim de ancorare (blocuri)            |
| `max_anchor_interval`          | `1000`           | Intervalul maxim de ancorare (blocuri)            |
| `default_challenge_period`     | `86400` s        | Perioada implicită de contestare (1 zi)           |
| `min_sidechain_stake`          | `1,000,000,000`  | Stake minim pentru înregistrarea unui sidechain (1.000 QOR) |
| `min_paychain_stake`           | `100,000,000`    | Stake minim pentru înregistrarea unui paychain (100 QOR)    |
| `routing_enabled`              | `true`           | Rutarea între straturi este activată              |
| `routing_confidence_threshold` | `0.6`            | Pragul de încredere pentru rutarea automată       |
| `cross_layer_fee_bundling`     | `true`           | O singură plată de comision poate acoperi mai multe straturi |

---

## Modulul Cross-VM (`x/crossvm`)

| Parametru             | Valoare | Descriere                                      |
| --------------------- | ------- | ---------------------------------------------- |
| `max_message_size`    | `65536` | Dimensiunea maximă a mesajului cross-VM în octeți (64 KB) |
| `max_queue_size`      | `1000`  | Numărul maxim de mesaje în așteptare în coada cross-VM |
| `queue_timeout_blocks`| `100`   | Blocuri înainte ca un mesaj în așteptare să expire |
| `enabled`             | `true`  | Indicator de activare a modulului              |
| `bridge_allowed_targets` | `[]` (goală) pe mainnet; pe testnet, opt intrări `cosmwasm:qor1...` și o intrare `svm:`, programul System `svm:11111111111111111111111111111111` (citite la 11 decembrie 2026; lista se schimbă prin guvernanță) | Listă de permisiuni, gestionată prin guvernanță, a țintelor de contract pe care puntea cross-VM le poate apela (v3.2.5); o listă goală nu permite niciuna |
| `bridge_target_pins` | goală pe mainnet; o intrare per contract fixat pe testnet | Leagă o intrare din lista de permisiuni de codul pe care contractul trebuie să îl ruleze |
| `max_pending_per_sender` | `100` | Numărul maxim de apeluri în coadă pe care un expeditor le poate avea în așteptare |
| `max_cosmos_tx_gas` | `50000000` | Limita maximă de gaz pe care o poate declara o tranzacție din lane-ul Cosmos |
| `record_retention_blocks` | `100000` | Cât timp se păstrează înregistrările apelurilor în coadă încheiate |
| `max_block_wasm_gas` | `3000000` | Bugetul de execuție QoreChain Native per bloc |
| `max_tx_wasm_share_bps` | `5000` | Cota din acest buget pe care o poate folosi o tranzacție (puncte de bază) |
| `max_block_level_wasm_gas` | `10000000` | Limita pentru un apel de contract făcut în afara unei tranzacții |
| `queue_wasm_reserve_bps` | `2500` | Cota din bugetul blocului rezervată cozii |
| `wasm_congestion_target_bps` / `wasm_congestion_max_factor` | `5000` / `20` | Folosirea bugetului peste care crește factorul de congestie și plafonul acestuia (`wasm_congestion_factor_micro` raportează factorul curent; `1000000` înseamnă 1,0) |
| `max_block_upload_bps` | `5000` | Pool-ul de încărcare de cod per bloc, ca cotă din bugetul tranzacțiilor |
| `max_queue_timeouts_per_block` | `100` | Numărul maxim de apeluri în coadă expirate într-un bloc |

Pe testnet, propunerea de guvernanță 32 (aprobată la 3 noiembrie 2026) a activat precompile-ul punții EVM către QoreChain Native de la `0x...0901` și a completat lista de permisiuni; este testat, vezi [Istoricul versiunilor](/appendix/version-history#v327). Începând cu v3.2.10, puntea testnet-ului ajunge și la programele SVM din lista de permisiuni (vezi [EVM către SVM](/developer-guide/cross-vm-interoperability#evm-to-svm)). `MsgCrossVMCall` este în continuare dezactivat pe mainnet de întrerupătorul de circuit și nu figurează pe lista testnet-ului (ambele liste citite la 29 noiembrie 2026). Direcțiile care există sunt enumerate în [Cine poate apela ce](/developer-guide/cross-vm-interoperability#who-can-call-what). Din v3.2.5 ambele rețele servesc aceste valori prin REST (`GET /qorechain/crossvm/v1/params`); înainte de v3.2.5, mainnet-ul răspundea 501.

---

## Modulul SVM (`x/svm`)

Valori de genesis:

| Parametru               | Valoare      | Descriere                                    |
| ----------------------- | ------------ | -------------------------------------------- |
| `max_program_size`      | `10485760`   | Dimensiunea maximă a binarului de program în octeți (10 MB) |
| `max_account_data_size` | `10485760`   | Dimensiunea maximă a datelor unui cont în octeți (10 MB) |
| `compute_budget_max`    | `1400000`    | Unități de calcul maxime per tranzacție (1,4M) |
| `lamports_per_byte`     | `3480`       | Costul chiriei per octet, în lamports        |
| `rent_exemption_multi`  | `2.0`        | Ani de chirie necesari pentru scutire        |
| `enabled`               | `true`       | Indicator de activare a modulului            |
| `svm_slot_offset`       | `0`          | Decalajul de slot                            |
| `default_sig_scheme`    | `0`          | Schema de semnare implicită                  |
| `max_cpi`               | `4`          | Adâncimea maximă a invocării între programe  |

Tabelul arată valorile de genesis. La 29 noiembrie 2026, `GET /qorechain/svm/v1/params` a arătat `enabled` `false` pe mainnet, unde lane-ul de tranzacții SVM este închis, și `enabled` `true` pe testnet, unde este deschis (vezi [Rețele](/appendix/networks)).

Ambele rețele raportează și limite privind valoarea pe care SVM o deține și o mută. La 14 decembrie 2026:

| Parametru | Mainnet | Testnet | Descriere |
| --- | --- | --- | --- |
| `max_custody_uqor` | `0` | `10000000000` (10,000 QOR) | Plafon pentru uqor pe care îl deține contul de modul SVM; `0` înseamnă fără plafon |
| `max_custody_hard_uqor` | `0` | `1000000000000` (1,000,000 QOR) | Plafon absolut pentru același sold; `0` înseamnă fără plafon |
| `max_account_excess_uqor` | `0` | `10000000000` (10,000 QOR) | Plafon pentru ce deține un cont peste minimul scutit de chirie; `0` înseamnă fără plafon |

Testnet-ul (v3.3.0) raportează câmpuri suplimentare: `deploy_mode` (`PERMISSIONLESS`), `xvm_link_allow_upgradeable` (`true`), `xvm_bridge_any_cpi` (`false`) și limite de valoare per tranzacție, per semnatar, la nivel de lanț și pe fereastră, toate `0` (fără limită). Lane-ul SVM al mainnet-ului este închis.

---

## Modulul RDK (`x/rdk`)

`qorechaind query rdk config`:

| Parametru                   | Valoare              | Descriere                                     |
| --------------------------- | -------------------- | --------------------------------------------- |
| `max_rollups`               | `100` (testnet: `200`) | Numărul maxim de rollup-uri înregistrate    |
| `min_stake_for_rollup`      | `10,000,000,000 uqor`| Stake minim al operatorului (10.000 QOR)      |
| `rollup_creation_burn_rate` | `0.01`               | Fracțiunea din stake-ul de creare care este arsă (1%) |
| `default_challenge_window`  | `604,800` s (testnet: `3,600` s) | Fereastra implicită de contestare (7 zile; 1 oră pe testnet) |
| `max_da_blob_size`          | `2,097,152`          | Dimensiunea maximă a blob-ului DA în octeți (2 MB) |
| `blob_retention_blocks`     | `432,000`            | Blocuri pentru păstrarea blob-urilor DA (aproximativ 24 de zile la blocuri de ≈4,8 s) |
| `max_batches_per_block`     | `10`                 | Numărul maxim de batch-uri procesate per bloc |

Aceleași valori sunt servite prin REST la `GET /qorechain/rdk/v1/params` pe ambele rețele din v3.2.5 (verificat la 30 octombrie 2026). Din v3.2.5, acești parametri RDK sunt modificați prin guvernanță. Pe mainnet nu a fost creat niciun rollup; testnet-ul are rollup-uri (30 listate, dintre care 27 active, la 11 decembrie 2026).

---

## Modulul FairBlock (`x/fairblock`)

Valori de genesis. `GET /qorechain/fairblock/v1/config` răspunde pe ambele rețele și arăta aceleași valori la 11 decembrie 2026:

| Parametru            | Valoare | Descriere                                   |
| -------------------- | ------- | ------------------------------------------- |
| `enabled`            | `false` | Criptarea tIBE FairBlock este dezactivată   |
| `tibe_threshold`     | `5`     | Numărul minim de cote de chei de decriptare necesare |
| `decryption_delay`   | `3`     | Blocuri după finalizare înainte de decriptare |
| `max_encrypted_size` | `65536` | Dimensiunea maximă a payload-ului criptat în octeți |

---

## Modulul Gas Abstraction (`x/gasabstraction`)

Configurația de genesis (`enabled = true`, `native_denom = uqor`):

| Denominare token | Rată de conversie | Descriere              |
| ---------------- | ----------------- | ---------------------- |
| `uqor`           | `1.0`             | Token QOR nativ (1:1)  |
| `ibc/USDC`       | `1.0`             | USDC adus prin bridge IBC |
| `ibc/ATOM`       | `10.0`            | ATOM adus prin bridge IBC |

Rata de conversie este rata folosită la convertirea unui comision plătit în acel token.

:::note Niciun token de taxă IBC acceptat
Pe mainnet niciun canal IBC nu este deschis, deci acolo nu pot exista `ibc/USDC` sau `ibc/ATOM`. Testnet-ul are canale IBC, dar lista sa de token-uri acceptate este tot doar `uqor` (lista live de pe ambele rețele conține doar `uqor`). Comisioanele se plătesc în `uqor`.
:::

---

## Modulul Light Node (`x/lightnode`)

| Parametru                | Valoare            | Descriere                                            |
| ------------------------ | ------------------ | ---------------------------------------------------- |
| `registration_fee`       | `1,000,000 uqor` (1 QOR) | Comisionul de înregistrare a unui nod light    |
| `heartbeat_interval`     | `1000` blocks      | Blocuri între heartbeat-urile obligatorii (aproximativ 80 de minute la blocuri de ≈4,8 s) |
| `min_delegated_stake`    | `1,000,000,000 uqor` (1.000 QOR) | Stake-ul minim delegat de operator     |
| `reward_share`           | `0.03`             | Fracțiunea din colectorul de comisioane rezervată nodurilor light |
| `min_uptime_for_rewards` | `0.80`             | Fracțiunea minimă de uptime pentru eligibilitatea la recompense |
| `max_light_nodes`        | `10,000`           | Numărul maxim de noduri light înregistrate           |
| `heartbeat_grace_period` | `100` blocks       | Perioada de grație pentru un heartbeat întârziat     |

Contabilitatea recompenselor este live. `GET /qorechain/lightnode/v1/reward_pool` raportează pool-ul (`balance`, `reserved`, `outstanding`, `payable`, `distributable`) și limita de recompensă per nod. Începând cu v3.2.3, limita este `max_reward_per_month_per_node`, **2.000 QOR (`2000000000` uqor) per nod la 30 de zile**, calculată proporțional cu timpul de bloc și scalată cu uptime-ul nodului; valoarea mai veche per bloc (`max_reward_per_block_per_node`, `1713` uqor) este în continuare raportată. La 11 decembrie 2026, pool-ul de pe mainnet avea o rezervă de aproximativ 10.325,9 QOR (`reserved`). Înregistrarea este deschisă și condiționată de licență: la acea dată, fuseseră acordate douăsprezece licențe `lightnode_operator` pe fiecare rețea și erau înregistrate patru noduri light pe fiecare (trei dintre ele active pe mainnet) (`GET /qorechain/license/v1/holders/lightnode_operator`, `GET /qorechain/lightnode/v1/stats`). Vezi [Nod light](/light-node/overview#reward-program-status) și [Tokenomics](/architecture/tokenomics#stranded-and-reserve).

---

## Modulul AMM (`x/amm`)

| Parametru               | Valoare                       | Descriere                           |
| ----------------------- | ----------------------------- | ----------------------------------- |
| `swap_fee_bps`          | `30`                          | Comisionul de swap (0,30%)          |
| `protocol_fee_bps`      | `10`                          | Partea de comision a protocolului (0,10%) |
| `min_liquidity`         | `1000`                        | Lichiditatea minimă                 |
| `max_pools_per_creator` | `50`                          | Numărul maxim de pool-uri per creator |
| `lp_token_decimals`     | `6`                           | Zecimale de afișare ale cotelor LP (cotele sunt înregistrări de registru, nu token-uri) |
| `pool_creation_fee`     | `100,000,000 uqor` (100 QOR)  | Comisionul de creare a unui pool    |
| `max_swap_impact_bps`   | `500`                         | Impactul maxim asupra prețului al unui swap (5%) |
| `enabled`               | `true`                        | Indicator de activare a modulului   |

Mainnet-ul nu are niciun pool; testnet-ul are pool-uri (7 la 11 decembrie 2026). `MsgPausePool` / `MsgResumePool` sunt dezactivate pe mainnet.

---

## Conturi inteligente (`x/abstractaccount`)

:::caution Dezactivat pe mainnet
Pe mainnet `enabled` este `false` (pe testnet este `true`, verificat la 27 octombrie 2026): înregistrarea unui autentificator, execuția printr-unul și crearea unui cont inteligent sunt toate refuzate cât timp este dezactivat. Verificați `GET /qorechain/abstractaccount/v1/config` înainte de a construi pe aceste funcționalități.
:::

| Parametru             | Valoare  | Descriere                        |
| --------------------- | -------- | -------------------------------- |
| `enabled`             | `false` (testnet: `true`) | Indicator de activare a modulului |
| `max_session_keys`    | `10`     | Numărul maxim de chei de sesiune per cont |
| `max_spending_rules`  | `5`      | Numărul maxim de reguli de cheltuire |
| `default_session_ttl` | `86400` s| Durata implicită de viață a unei chei de sesiune |

---

## Modulul de staking cu blocare în timp (`x/stakingtier`)

`GET /qorechain/stakingtier/v1/params`, citit la 14 decembrie 2026; la fel pe ambele rețele:

| Parametru | Valoare | Descriere |
| --- | --- | --- |
| `enabled` | `true` | Indicator de activare a modulului |
| `lock_tiers` | 3, 6 și 12 luni | Termene de blocare |
| `min_lock_amount` | `10000000` uqor (10 QOR) | Suma minimă a unei blocări |
| `early_unlock_penalty_bps` | `500` (5%) | Penalizare arsă când o blocare este încheiată anticipat |

Răspunsul conține și setări de bonus, care nu sunt un randament promis și pot fi schimbate prin guvernanță. Vezi [Staking cu blocare în timp](/user-guide/staking-and-delegation#time-locked-staking).

---

## Staking, slashing, guvernanță, comisioane și EVM {#core-modules}

Module standard Cosmos SDK și EVM, toate citite în direct pe mainnet la 27 octombrie 2026 (neschimbate față de citirile anterioare). Testnet-ul corespunde, cu excepția perioadelor de votare din guvernanță, a precompile-urilor EVM active și a permisiunii de instanțiere QoreChain Native (vezi [Diferențe între testnet și mainnet](#testnet-differences)).

| Modul | Parametru | Valoare |
| --- | --- | --- |
| Staking | `unbonding_time` | 1,814,400 s (21 de zile) |
| | `max_validators` | 100 |
| | `max_entries` | 7 |
| | `historical_entries` | 10,000 |
| | `bond_denom` | `uqor` |
| | `min_commission_rate` | 0 |
| Slashing | `signed_blocks_window` | 10,000 de blocuri (aproximativ 13 ore la blocuri de ≈4,8 s) |
| | `min_signed_per_window` | 5 % (un validator care semnează mai puțin de 5 % din fereastră este trimis în jail) |
| | `downtime_jail_duration` | 600 s |
| | `slash_fraction_downtime` | 1 % |
| | `slash_fraction_double_sign` | 5 % |
| Guvernanță | `min_deposit` | 10,000,000 uqor (10 QOR) |
| | `max_deposit_period` / `voting_period` | 172,800 s (2 zile) fiecare |
| | `quorum` / `threshold` / `veto_threshold` | 0.334 / 0.5 / 0.334 |
| | `expedited_voting_period` / `expedited_min_deposit` / `expedited_threshold` | 86,400 s / 50 QOR / 0.667 |
| | `burn_vote_veto` | `true` |
| Distribuție | `community_tax` | 0.02 |
| Piața de comisioane | `min_gas_price` | 0,1 uqor per gaz |
| | `base_fee_change_denominator` / `elasticity_multiplier` | 8 / 2 |
| | `no_base_fee` | `false` |
| Bloc | `max_gas` (citit la 11 decembrie 2026) | 500,000,000 |
| EVM | plafon de gas per tranzacție (`GET /qorechain/pqc/v1/evm_limits`, citit la 11 decembrie 2026) | 16,777,216 pe ambele rețele (mainnet citit la 22 decembrie 2026, după v3.3.0; era 30,000,000 înainte) |
| EVM | `precompile_input_max_bytes` (aceeași rută, citit la 14 decembrie 2026) | 16,384 |
| EVM | `evm_denom` / `extended_denom` | `uqor` / `aqor` (18 zecimale) |
| | acces la crearea / apelarea contractelor | fără permisiuni |
| | `active_static_precompiles` | gol pe mainnet (niciun precompile EVM nu este activ; testnet-ul are douăsprezece active, vezi mai jos) |
| | `history_serve_window` | 8,192 |
| ERC-20 | `enable_erc20` / `permissionless_registration` | `true` / `false` |
| QoreChain Native | `code_upload_access` / `instantiate_default_permission` | `Nobody` / `Nobody` |

---

## Starea întrerupătorului de circuit {#circuit-breaker}

Lanțul poate dezactiva tipuri individuale de mesaje cu întrerupătorul de circuit din Cosmos SDK, controlat de contul de operațiuni al fundației și de guvernanță. Un tip de mesaj dezactivat este respins de ante handler pe orice lane. Lista live se află la `GET /cosmos/circuit/v1/disable_list`.

**Mainnet (29 noiembrie 2026, 17 intrări):** authz `MsgGrant`; crearea de conturi de vesting (`MsgCreateVestingAccount`, `MsgCreatePermanentLockedAccount`, `MsgCreatePeriodicVestingAccount`); QoreChain Native `MsgStoreCode`, `MsgInstantiateContract`, `MsgInstantiateContract2`; AMM `MsgPausePool`, `MsgResumePool`; `crossvm.MsgCrossVMCall`; `multilayer.MsgUpdateLayerStatus`; `pqc.MsgDeprecateAlgorithm`, `pqc.MsgDisableAlgorithm`; și cele patru mesaje de control PRISM (`MsgSetAgentMode`, `MsgUpdatePolicy`, `MsgUpdateRewardWeights`, `MsgResumeAgent`). Lane-ul EVM (`MsgEthereumTx`) este **deschis**: a fost dezactivat între 16 și 25 septembrie și redeschis de upgrade-ul v3.2.0.

**Testnet (29 noiembrie 2026, 1 intrare):** `MsgStoreCode` din QoreChain Native (încărcarea contractelor). Instanțierea nu este dezactivată acolo. Anterior, la 7 noiembrie 2026, lista conținea și `MsgExecuteProgram` din SVM (oprit prin propunerea de guvernanță 31 a testnet-ului).

Orice tip de mesaj care nu figurează pe lista unei rețele este activat acolo, inclusiv mesajele standard bank, staking, governance, distribution și de înregistrare `x/pqc`. Pe mainnet, lista include authz `MsgGrant`. Lista este controlată prin guvernanță și se poate schimba; interogați-o întotdeauna.

---

## Diferențe între testnet și mainnet {#testnet-differences}

Citite în direct la 27 octombrie 2026 și reverificate la 30 octombrie 2026, după upgrade-ul v3.2.5; rutele, tabelele de parametri menționate mai sus, numărul de intrări ale întrerupătorului de circuit, lista de precompilări și propunerea au fost recitite pe mainnet la 4 noiembrie 2026, după v3.2.6. Mainnet-ul `qorechain-vladi` rulează **v3.3.0** (de la înălțimea 4,881,500, 22 decembrie 2026, propunerea de guvernanță 22; v3.2.10 a fost aplicată la înălțimea 4,653,500 pe 9 decembrie 2026 prin propunerea de guvernanță expedited 21, v3.2.9 a fost aplicată la înălțimea 4,420,000 pe 26 noiembrie 2026, v3.2.8 a fost aplicată la înălțimea 4,273,000 pe 18 noiembrie 2026, v3.2.7 a fost aplicată la înălțimea 4,164,600 pe 12 noiembrie 2026, v3.2.6 la înălțimea 4,020,000 pe 4 noiembrie 2026, v3.2.5 a fost aplicată la înălțimea 3,906,833 pe 29 octombrie 2026, iar v3.2.4 la înălțimea 3,742,566 pe 23 octombrie 2026). Testnet-ul `qorechain-diana` rulează **v3.3.0** de la înălțimea 11,529,500 (8 decembrie 2026, propunerea expedited de testnet 73), cu unsprezece zile înaintea mainnet-ului: v3.2.4 a ajuns pe el la înălțimea 8,337,253 (19 octombrie 2026), v3.2.5 la înălțimea 8,890,800 (26 octombrie), v3.2.6 la înălțimea 8,970,638 (27 octombrie), v3.2.7 la înălțimea 9,594,600 (6 noiembrie), v3.2.8 la înălțimea 9,929,500 (12 noiembrie), v3.2.9 la înălțimea 10,424,000 (20 noiembrie), v3.2.10 la înălțimea 10,654,800 (24 noiembrie) și v3.3.0 la înălțimea 11,529,500 (8 decembrie). Valorile testnet-ului din tabel au fost recitite la 7 noiembrie 2026 (lista de precompile-uri, întrerupătorul de circuit, lista de permisiuni cross-VM); întrerupătorul de circuit și lista de permisiuni cross-VM au fost recitite pe ambele rețele, împreună cu indicatorul SVM `enabled`, la 29 noiembrie 2026; restul coloanei testnet provine din citirile anterioare. Testnet-ul este o rețea de staging care primește fiecare versiune prima și este reglată pentru testare, deci valorile de mai jos diferă de cele de pe mainnet. Pe lângă reglajul testnet-ului și alegerile de guvernanță, testnet-ul poartă adăugirile v3.2.7 și v3.2.8, care sunt și pe mainnet (v3.2.7 din 12 noiembrie 2026, v3.2.8 din 18 noiembrie 2026; enumerate în [Istoricul versiunilor](/appendix/version-history#v328)). Pe 19 noiembrie 2026, întrerupătorul de circuit al mainnet-ului încă suspenda mesajele enumerate în tabelul de mai jos, deci adăugirile pentru contracte și cross-VM care au nevoie de ele rămân deocamdată suspendate pe mainnet. Valorile pentru staking, slashing, distribuție, fee-market, ERC-20, AMM, nod light, bridge, gas-abstraction și staking cu blocare în timp enumerate pe această pagină au fost comparate una câte una pe versiuni anterioare și corespundeau; testnet-ul v3.3.0 are și alte câmpuri de parametri pe care acest tabel nu le enumeră.

| Zonă | Mainnet | Testnet |
| ---- | ------- | ------- |
| Perioade de votare în guvernanță | `voting_period` 172.800 s (2 zile); `expedited_voting_period` 86.400 s (1 zi) | `voting_period` 14.400 s (4 ore); `expedited_voting_period` 3.600 s (1 oră). Depozitele, cvorumul și pragurile sunt aceleași |
| `x/inflation` | `emission_mode` `fixed`; `fixed_epoch_emission` 86.000 QOR; `max_total_emission` 590.000.000 QOR; `target_apy_bps` `0` | `emission_mode` `target_apy`; `target_apy_bps` `2000`; `fixed_epoch_emission` 16.239 QOR; `max_total_emission` 3.950.390.341.362.112.750 uqor, deja atins (`remaining_emission` `0` la `/qorechain/inflation/v1/epoch_info`, deci testnet-ul nu mai emite nimic) |
| Limite și sursă de emisie | niciuna raportată | `min_epoch_emission` 100,000 QOR și `max_epoch_emission` 161,795 QOR pe epocă; `emission_source` `mint` (citit la 14 decembrie 2026) |
| Precompile-uri statice EVM active | niciunul (`[]`) | douăsprezece (citite la 14 decembrie 2026): `0x...0100`, `0x...0400`, precompile-urile standard de staking (`0x...0800`), distribuție (`0x...0801`), ICS-20 (`0x...0802`), bank (`0x...0804`), guvernanță (`0x...0805`) și slashing (`0x...0806`) (adăugate prin propunerea de guvernanță 78 a testnet-ului, 13 decembrie 2026), puntea cross-VM de la `0x...0901` (activă din propunerea de guvernanță 32 a testnet-ului, cu o listă de permisiuni de contracte revizuite), precompile-ul de parametri PRISM de la `0x...0C01` și precompile-urile de la `0x...0a01` și `0x...0a02` |
| Agentul PRISM (`x/rlconsensus`) | Mod de observație, nicio politică încărcată; mesajele de control dezactivate | Mod shadow cu o politică demonstrativă (setată de guvernanța testnet-ului); `GET /qorechain/rlconsensus/v1/...` răspunde pe ambele rețele din v3.2.6 |
| Conturi inteligente (`x/abstractaccount`) | `enabled` `false` | `enabled` `true` |
| RDK (`x/rdk`) | `max_rollups` 100; `default_challenge_window` 604.800 s | `max_rollups` 200; `default_challenge_window` 3.600 s |
| Multilayer (`x/multilayer`) | `max_sidechains` 10 | `max_sidechains` 64 |
| Permisiunea de instanțiere QoreChain Native | `Nobody` | `Everybody` (încărcarea codului rămâne `Nobody` pe ambele) |
| Întrerupător de circuit | 17 intrări (29 noiembrie 2026, vezi mai sus), inclusiv `MsgCrossVMCall`, `MsgInstantiateContract`, `MsgInstantiateContract2` și authz `MsgGrant` | 1 intrare (29 noiembrie 2026): QoreChain Native `MsgStoreCode` |
| Lane de tranzacții SVM (`x/svm` `enabled`, 29 noiembrie 2026) | `false` (închis) | `true` (deschis) |
| Rute de parametri prin REST | La fel ca pe testnet: `/qorechain/pqc/v1/params`, `/qorechain/rlconsensus/v1/params`, `/qorechain/reputation/v1/params`, `/qorechain/crossvm/v1/params` și `/qorechain/rdk/v1/params` au răspuns toate 200 la 4 noiembrie 2026 | Aceleași rute răspund |
| Timp de bloc și validatori | aproximativ 4,8 s; 8 validatori bonded | aproximativ 1,5 s; 4 validatori bonded |
| Semnăturile de bloc ale validatorilor | Ed25519 și, alături de ea, ML-DSA-65 de la blocul 4,924,700 (24 decembrie 2026); obligatorie de la acel bloc | Ed25519, iar de la blocul 11,572,700 (9 decembrie 2026) o semnătură ML-DSA-65 obligatorie alături de ea |
| Împărțirea comisioanelor (validatori / ardere / trezorerie / stakeri / noduri light / dezvoltatori), citită la 11 decembrie 2026 | 37 / 30 / 20 / 10 / 3 / 0 | 40 / 10 / 20 / 12 / 3 / 15 |
| Împărțirea emisiei (după stake / fix per validator / trezorerie / noduri light / ardere), citită la 14 decembrie 2026 | urmează împărțirea comisioanelor | 77 / 10 / 10 / 3 / 0 |
| Plafon de gas EVM per tranzacție | 16,777,216 (30,000,000 înainte de v3.3.0) | 16,777,216 |
| Prima înregistrare a unei chei post-cuantice | dovada de posesie obligatorie (de la v3.3.0, înălțimea 4.881.500) | dovada de posesie obligatorie |
| Token-uri de test | niciunul | fUSD, fETH și fBTC (vezi [Faucet Dashboard](/dashboard/faucet#fest-tokens)) |

Ambele rețele conțin adăugirile v3.2.4: modulul opțional de staking cu blocare în timp `x/stakingtier` (49 de module în loc de 48; `GET /qorechain/stakingtier/v1/params`, blocare minimă 10 QOR, penalizare la deblocare anticipată 5 %), o a treisprezecea sursă înregistrată de ardere (`staking_tier_penalty`; v3.2.8 a adăugat a paisprezecea, `rollup_slash`), câmpuri suplimentare de raportare a pool-ului de recompense al nodurilor light cu o limită de recompensă care începe de la propria înregistrare a nodului, indicatorul `possession_proven` pe conturile PQC (dovada de posesie a rămas opțională pentru cheile de cont până la v3.3.0 și este obligatorie pentru cheile validatorilor de bridge), fereastra de contestare RDK numărată în timp de bloc și interogările `protocol_features` și `auth_nonce`. Vezi [Staking și delegare](/user-guide/staking-and-delegation#time-locked-staking). Adăugirile v3.2.6 sunt rezumate în [Istoric versiuni](/appendix/version-history#v326).
