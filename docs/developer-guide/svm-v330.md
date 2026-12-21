---
slug: /developer-guide/svm-v330
title: "SVM in v3.3.0: Solana Tooling, Anchor and Cross-VM Directions"
sidebar_label: SVM in v3.3.0
sidebar_position: 12
---

# SVM in v3.3.0: Solana Tooling, Anchor and Cross-VM Directions

Release **v3.3.0** carries the SVM lane (the lane that runs Solana programs) and all cross-VM directions between the EVM, the SVM and QoreChain Native. This page says what v3.3.0 changes for a developer who uses Solana tools, which parts you can use today, and which parts are not open on mainnet.

It does not repeat the step-by-step guide. For the key proof, the window commands, deploy and call, read [SVM on the Testnet (v3.2.9)](/developer-guide/svm-testnet-v329). This page adds the v3.3.0 facts, the fee that applies now, what was tested on 21 December 2026, and a Solana-to-EVM-and-Native map.

## Where it is live {#status}

| Network | State of the SVM lane |
| ------- | --------------------- |
| Testnet `qorechain-diana` (v3.3.0) | **Live now.** `GET /qorechain/svm/v1/params` returned `enabled: true` and `deploy_mode: PERMISSIONLESS` on 21 December 2026 |
| Mainnet `qorechain-vladi` | **Closed.** The same query returned `enabled: false` on 21 December 2026, before the upgrade. The lane is built into v3.3.0 and **starts closed on mainnet at the upgrade**. It opens on mainnet step by step through governance, with separate votes. No date is set |

Everything below that you can run is run against the testnet. Do not plan a mainnet launch around the SVM until a governance vote has opened it, and read the live parameters first:

```bash
curl -s https://api-testnet.qore.host/qorechain/svm/v1/params
curl -s https://api.qore.host/qorechain/svm/v1/params
```

The first answer (testnet, 21 December 2026) had `enabled` `true`, `deploy_mode` `PERMISSIONLESS`, `max_cpi` `4`, `max_program_size` and `max_account_data_size` both `10485760` (10 MiB), and `compute_budget_max` `1400000`. The second (mainnet) had `enabled` `false`.

## What v3.3.0 changes for SVM developers {#changes}

* **One Solana signature costs 0.05 QOR.** The carrying transaction of one Solana signature is priced at 500,000 gas, which is 0.05 QOR at the chain's minimum gas price of 0.1 uqor per gas. `getFeeForMessage` returned 50,000,000 lamports for a one-signature transfer on 21 December 2026. On QoreChain 1 "SOL" on screen is 1 QOR. Before v3.3.0 this fee was 0.045 QOR.
* **Cross-VM directions are on.** On the testnet, a QoreChain Native contract can call an SVM program, an SVM program can call the EVM or a Native contract (only if governance lists it), and the EVM bridge can call back into the caller. See [Cross-VM directions](#crossvm).
* **Limits on SVM value flows exist.** The parameters for them are on the testnet and set to `0`, which means off. See [Guardians and limits](#guardians).
* **Deploy policy.** The testnet lane has a deploy mode. It is `PERMISSIONLESS` there (anyone may deploy). On mainnet, the lane opens with whatever mode governance sets in the opening vote.
* **Maximum depth of program calls (CPI): 4.** The live parameter `max_cpi` is 4 on both networks.

## Connecting Solana tools {#connect}

The SVM endpoint is `https://svm-testnet.qore.host`. Point the Solana command line at it:

```bash
solana config set --url https://svm-testnet.qore.host
solana --version
```

Use a separate config file (`solana -C <file>`) if you also work on Solana itself, so your normal settings stay untouched.

### Methods tested {#methods}

These calls were sent to `https://svm-testnet.qore.host` on 21 December 2026 and returned a normal answer:

| Method | Answer seen |
| ------ | ----------- |
| `getVersion` | `solana-core` `1.18.0-qorechain`, with the chain id `qorechain-diana` and the genesis hash |
| `getGenesisHash` | `6Z9pa53SwiprqiAoNCqqUdj5c3C4P1zRw31gQVnF4Czj` |
| `getHealth` | `ok` |
| `getSlot`, `getBlockHeight` | the chain height (12,210,197 at the first call). One slot is one block |
| `getEpochInfo` | `slotsInEpoch` 432,000 |
| `getLatestBlockhash` | a base58 blockhash and `lastValidBlockHeight` 150 blocks ahead |
| `getBalance` | in lamports; for the System program it was 1 |
| `getAccountInfo` (base64) | the System program account, `executable` true |
| `getMinimumBalanceForRentExemption` | 8,017,920 lamports for 1,024 bytes |
| `getRecentPrioritizationFees` | one entry with fee 0 |
| `getFeeForMessage` | 50,000,000 lamports for a one-signature transfer |
| `simulateTransaction` | the real fee, logs and units consumed, with an Anchor program as well as the System program |
| `getTransaction` | `null` for a signature the chain does not know |
| an unknown method | error `-32601`, `method not found` |

The Solana command line also worked through `solana program show`, `solana program show --buffers`, `solana program dump` and `solana balance`. The whole method list is on [Solana-Compatible JSON-RPC](/api-reference/json-rpc-solana-compatible). Methods not listed in the table above were not tested in this pass. The page claims no more compatibility than the table.

### Sending a transaction {#send}

The **public endpoint relays Solana transactions**: `sendTransaction` on `https://svm-testnet.qore.host` is accepted once the signing key has an open window (see below). On 21 December 2026 the operator of the endpoint sent test transfers through it with the Solana command line and they finalized with the carrier transaction `MsgSolanaTransaction` at code 0 (for example the Solana signature `3CL9imHW1iN6rpczMz773F13tNFtEUX4un1pLbojSQByuGn9GihJSTmn6FaZgqVwmuucNdnAJGv44p91fnujc6Br`, slot 12,240,642). Earlier the same day one of the two nodes behind the endpoint had no relayer key and answered `-32603` (`this node relays no Solana transactions`); that was fixed, and if you ever see that answer, send the request again. You can also relay from the command line or run your own gateway, as explained in [Sending without the public gateway](/developer-guide/svm-testnet-v329#relay).

What the command-line relay route needs, as measured on 21 December 2026:

* Carrier gas: `--gas 500000 --fees 50000uqor` carried a one-signature transfer (399,312 gas used). `--gas 400000` ran out of gas.
* A carrier that needs more than 500,000 gas, such as the deploy instruction of a program, needs the Solana transaction to sign a higher fee, because the carrier cannot cost more than what the Solana transaction signed. `solana program deploy ... --with-compute-unit-price 30000000000` did this. Its carrier used 1,054,047 gas. The error of the gateway names the exact price to set, see [Fees](/developer-guide/svm-testnet-v329#fees).

### The authorisation window and the key proof {#window}

A Solana key acts for your QoreChain account only inside a window that you open with your post-quantum key. v3.3.0 changes none of the window rules of v3.2.9: blocks 1 to 17,280, transactions 1 to 1,000, a value limit, up to 16 listed programs, and a key proof that the Solana key signs itself. The proof text and the commands are in [SVM on the Testnet](/developer-guide/svm-testnet-v329#step-proof).

Seen on 21 December 2026:

* `qorechaind tx pqc open-svm-window <solana pubkey> 3600 10 10qor --allowed-programs <System>,<loader> --svm-keypair window.json ...` followed by `tx pqc cosign` opened a window (transaction `682DF4FC5B6B01AC729685FE8EFFD7C6533E2DA3F757FC2559946471625DC11D`, height 12,210,249). The window read back with `live` `true`, `key_proven` `true`, `max_txs` 10, `max_value` 10,000,000 (uqor).
* Opening a second window for the same key worked and the command read the next nonce itself (`key_proof_nonce` was `1` after the first window). The new window replaces the old one.
* The window counts the fee of every admitted transaction. A deploy of about 130 write transactions at 0.05 QOR each used up a 10 QOR window within one deploy, so plan the value for the writes, the rent and the transfers.
* A window needs a registered post-quantum key. See [Key Registration](/developer-guide/key-registration).

Use it from a wallet: **Phantom and other Wallet Standard wallets were not tested in this pass.** Your wallet signs an Ed25519 transaction like any Solana transaction, but the key must have an open window first.

## Deploying an Anchor program {#anchor}

Toolchain used on 21 December 2026: `solana-cli` 4.0.2, `anchor-cli` 1.2.2, `cargo-build-sbf` 4.0.0 (platform tools v1.53), `rustc` 1.89.0.

```bash
anchor init hello --no-git
cd hello
anchor build
```

`anchor build` produced `target/deploy/hello.so` of 127,816 bytes. The program id is the one in `declare_id!` and in `target/deploy/hello-keypair.json`.

```bash
solana program deploy target/deploy/hello.so \
  --program-id target/deploy/hello-keypair.json \
  --skip-feature-verify --use-rpc \
  --with-compute-unit-price 30000000000
```

Why these flags: `--skip-feature-verify` because the tool otherwise checks the ELF against a feature set of Solana itself, `--use-rpc` so confirmation polls over HTTP, `--with-compute-unit-price` for the large deploy instruction (see above). The deployer key is an ordinary Solana key that you funded from the window, as in the step-by-step guide.

What happened on the testnet (21 December 2026), with a throwaway account:

| Item | Value |
| ---- | ----- |
| Program id | `CioVn1VztAzSBo2AJTtKBKkGzZoSgiBgDzpumo86x1jp` |
| Size | 127,816 bytes, read back identical with `solana program dump` |
| Write cost | 0.05 QOR per write transaction; the buffer took about 130 writes |
| Rent held for the program data | 0.89080344 QOR (refundable when the program is closed) |
| Deploy transaction (carrier) | `500668F83BCF910995CBC50EEF776230FF04EE90C515E354163D7536FF0D062A`, height 12,211,146, code 0, 1,054,047 gas |
| Solana signature of the deploy | `5F8Q6EpRLMMRDLMs4xfvzV83D5Q1xwitnUwwoDcS2uTbjMw5W9hNtiLCnn7EZFoTA8wSvEDFy3pKLgqncistU3QX` |
| `solana program show` | `Owner: BPFLoaderUpgradeab1e11111111111111111111111`, `Last Deployed In Slot: 12211146`, `Data Length: 127816` |

Notes from this run:

* **When I ran this, the public endpoint did not relay yet** (it relays since later on 21 December 2026), so every write went through a small local gateway that handed each signed transaction to the command-line relay (`tx svm solana-tx`, then `tx pqc cosign`). That is a test setup of mine, not a product feature. A normal setup runs a gateway with a relayer key, see the link above.
* **Writes can be refused when you send them fast.** 37 of about 130 writes failed once in my run and `solana` printed the buffer seed phrase to resume with `--buffer`. After recovering the buffer key and resuming, the deploy went through. Write the buffer first, check it, then deploy from the buffer, as the step-by-step guide says.
* **`anchor deploy` itself was not run in this pass.** The program was deployed with `solana program deploy`, which is what `anchor deploy` calls. Treat `anchor deploy` as untested here.
* **Calling the program:** a simulation of the template's `initialize` instruction without its accounts ran the program and returned the Anchor error `AccountNotEnoughKeys` (3005), after 1,920 compute units. That shows the program loaded and executed. A successful call of an instruction with the right accounts was **not** done in this pass.

## Cross-VM directions {#crossvm}

Cross-VM calls run in one transaction. If any leg fails, everything in that transaction is reverted. The queue (`async`) is a separate path, see [Cross-VM Calls Reference](/developer-guide/cross-vm-reference). The message limit is 65,536 bytes and a queued call times out after 100 blocks. Calls are not open to every contract: the governance allowlist `bridge_allowed_targets` decides which contracts and programs the EVM bridge may reach.

Read on the testnet on 21 December 2026:

* `GET /qorechain/crossvm/v1/params`: `enabled` `true`, eight `cosmwasm:` entries and `svm:11111111111111111111111111111111` (the System program) in `bridge_allowed_targets`, and **`svm_outbound_programs` empty**.
* The circuit-breaker list contained only `/cosmwasm.wasm.v1.MsgStoreCode`, so `MsgCrossVMCall`, `MsgExecuteProgram` and `MsgSolanaTransaction` were not stopped.
* The EVM bridge precompile `0x0901` was in the active precompile list. `0x0A01`, `0x0A02` and `0x0C01` were active as well.
* All cross-VM protocol switches of v3.3.0 read as on, including the callback switch and the one that lets an SVM program pay value from its own authority.

| Direction | Testnet (v3.3.0) | Mainnet at the upgrade |
| --------- | ---------------- | ---------------------- |
| EVM account or contract to SVM, through `0x0901` | Available for allowlisted programs; an account without code needs an EVM window and an SVM window with a bridge budget | Closed: no static precompile is active at the upgrade, the allowlist is empty and the SVM lane is closed |
| EVM contract to SVM with a callback, `executeCrossVMCallWithCallback(uint8 targetVM, string targetContract, bytes payload)` | The function exists in v3.3.0, `targetVM` is 1 (QoreChain Native) or 2 (SVM). **Not called in this pass** | The function ships at the upgrade, but it is reached through `0x0901`, which is closed, so it cannot be used on mainnet yet |
| Native account (20-byte address) to SVM, `MsgCrossVMCall` | Available, as the account's own message | Closed (`MsgCrossVMCall` is stopped, the SVM lane is closed) |
| QoreChain Native contract to SVM | Available; the contract signs on the SVM side as an address derived for it | Closed with the SVM lane |
| SVM program to EVM or QoreChain Native | Only for programs governance lists in `svm_outbound_programs`; **none were listed on 21 December 2026**, so no program can | Closed |

How the call from an SVM program is made: the program invokes the native program `QoreXVM111111111111111111111111111111111111` through CPI. Its only account is a PDA that the calling program signs for. A wallet signer is never accepted there. At most 4 such calls per instruction. The answer of the target is not returned to the program, it appears in events. This direction was **not run** in this pass, because no program is listed.

Test run on 21 December 2026: a `MsgCrossVMCall` from my account to the Memo program (`qorechaind tx crossvm call svm <program> --payload <hex>`) reached the SVM engine and the program refused my payload (`svm error 15: invalid instruction data`, transaction `0E849C231D9F36564A8C374AF124A3931585BF6C8F210F4DF84EC5746E5A6C9B`, height 12,211,181). The payload of a cross-VM call to an SVM program is the cross-VM instruction encoding (accounts with signer and writable flags, then the instruction data), and I sent raw text. A call with a correct encoding to the Memo program succeeded on 23 November 2026 (see [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability#who-can-call-what)). I did not repeat it in this pass.

## Guardians and limits {#guardians}

* **Guardians can stop a flow. Only governance can reopen it.** A stopped flow is a circuit-breaker entry. On the testnet the list had one entry on 21 December 2026 (contract upload), so no SVM or cross-VM flow was stopped. A guardian stop was not tested in this pass.
* **Limits on SVM value flows exist and are off on the testnet.** The parameters `max_tx_gross_debit_uqor`, `max_signer_window_debit_uqor`, `signer_window_blocks`, `max_chain_custody_outflow_uqor`, `custody_outflow_window_blocks`, `svm_window_max_value_cap_uqor` and `max_account_outflow_share_bps` all read `0` on the testnet on 21 December 2026. `0` means the limit is off. A value above 0 turns it on. On mainnet the lane is closed, and governance sets these limits when it opens the lane.
* The custody parameters `max_custody_uqor`, `max_custody_hard_uqor` and `max_account_excess_uqor` have non-zero values on the testnet; read the live values before you rely on them.

## State on mainnet {#mainnet}

* SVM lane: **closed** (`enabled: false`). It is part of v3.3.0 and starts closed at the upgrade. It opens step by step through governance, with separate votes. Until then, `sendTransaction`, deploys and every SVM direction of cross-VM calls are refused.
* Cross-VM calls into the SVM: closed with the lane.
* `executeCrossVMCallWithCallback` ships at the upgrade; the bridge precompile it goes through is not active on mainnet at the upgrade.
* Nothing else changes: balances, addresses, the denomination (`uqor`, 6 decimals) and the chain id stay the same.

## Not tested in this pass {#not-tested}

* Phantom and other Wallet Standard wallets.
* `anchor deploy` (the program was deployed with `solana program deploy`).
* A successful call of an instruction of the deployed Anchor program.
* `executeCrossVMCallWithCallback` and EVM to SVM through `0x0901` under v3.3.0.
* SVM to EVM and SVM to QoreChain Native (no program is listed).
* A guardian stop and a limit above 0.

## See also {#see-also}

* [SVM on the Testnet (v3.2.9)](/developer-guide/svm-testnet-v329): the full walkthrough, key proof, window, errors.
* [SVM Lane (v3.2.8)](/developer-guide/svm-lane-v328): lane state, rent and custody limits.
* [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability) and [Cross-VM Calls Reference](/developer-guide/cross-vm-reference).
* [Upgrade to v3.3.0](/developer-guide/upgrade-v330).
* [Post-Quantum Signing](/developer-guide/post-quantum-signing) and [Key Registration](/developer-guide/key-registration).
