---
slug: /appendix/version-history
title: Version History
sidebar_label: Version History
sidebar_position: 3
---

# Version History

Public version history for QoreChain. Mainnet **`qorechain-vladi`** (EVM chain ID **9801**; first launched 7 June 2026; first block of the current chain 29 June 2026) runs **v3.3.0** (applied by expedited governance proposal 22 at height 4,881,500 on 22 December 2026; see [v3.3.0](#v330)). The previous release, v3.2.10, was applied at height 4,653,500 on 9 December 2026 by proposal 21, v3.2.9 was applied at height 4,420,000 on 26 November 2026 by proposal 18, v3.2.8 at height 4,273,000 on 18 November 2026 by proposal 17, v3.2.7 at height 4,164,600 on 12 November 2026 by proposal 16, v3.2.6 at height 4,020,000 on 4 November 2026, v3.2.5 at height 3,906,833 on 29 October 2026, v3.2.4 at height 3,742,566 on 23 October 2026 and v3.2.3 at height 3,662,051 on 20 October 2026. The testnet **`qorechain-diana`** (EVM chain ID **9800**) runs **v3.3.0** since 8 December 2026 (applied by expedited testnet governance proposal 73 at height 11,529,500; see [v3.3.0](#v330)). Before that the testnet ran v3.2.10 from 24 November 2026 (height 10,654,800), v3.2.9 from 20 November 2026 (height 10,424,000; see [v3.2.9](#v329)) and v3.2.8 from 12 November 2026 (height 9,929,500; see [v3.2.8](#v328)); v3.2.4 reached it at height 8,337,253 (19 October 2026), v3.2.5 at height 8,890,800 (26 October 2026), v3.2.6 at height 8,970,638 (27 October 2026) and v3.2.7 at height 9,594,600 (6 November 2026, see [v3.2.7](#v327)).

:::note
Entries below are high-level capability summaries. Earlier `v1.x` entries are retained as historical record of the testnet release line that preceded mainnet. The release manifest ([Connecting to Mainnet](/getting-started/connecting-to-mainnet)) is promoted separately from tagging and can lag a tag by some time — check it directly for what a fresh install actually downloads.
:::

## Mainnet governance timeline {#governance-timeline}

Mainnet governance proposals on the running chain since 14 October 2026. Proposals 7 to 14, 16, 17, 19, 21 and 22 were expedited (one-day voting period); proposals 15, 18 and 20 used the normal two-day voting period. Fifteen passed with all voting bonded stake in favour; proposal 20 was rejected. The full list is at `GET /cosmos/gov/v1/proposals` on `https://api.qore.host`.

| Proposal | What it does | Voting | Outcome |
| --- | --- | --- | --- |
| 7 | Applies v3.2.2 at height 3,556,788 | 14–15 October 2026 (ends 21:24 UTC) | Passed; applied 16 October 2026 |
| 8 | Releases the light-node reserve (3,156,983.796395 QOR) to the foundation | 18–19 October 2026 (ends 19:15 UTC) | Passed |
| 9 | Releases the stranded staker share (6,693,045.921330 QOR) to the foundation | 18–19 October 2026 (ends 19:15 UTC) | Passed |
| 10 | Emission: sets the fixed emission to 86,000 QOR per epoch and the cumulative cap to 590,000,000 QOR (epoch length unchanged; the first 86,000 QOR epoch starts at block 3,672,000) | 18–19 October 2026 (ends 19:15 UTC) | Passed |
| 11 | Applies v3.2.3 at height 3,662,051 | 18–19 October 2026 (ends 19:15 UTC) | Passed; applied 20 October 2026 |
| 12 | Releases the corrected stranded staker share (3,807,496.785528 QOR, recomputed at the v3.2.3 height) to the foundation | 20 October 2026 20:01 UTC to 21 October 2026 20:01 UTC | Passed |
| 13 | Coordinated upgrade to v3.2.4 at height 3,742,566: optional time-locked staking, light-node reward bound counted from registration, a possession flag for post-quantum keys, proof of possession for bridge validators, the RDK challenge window in block time, and node-local hardening | 20 October 2026 21:18 UTC to 21 October 2026 21:18 UTC | Passed; applied 23 October 2026 at height 3,742,566 |
| 14 | Coordinated upgrade to v3.2.5 (build 2) at height 3,906,833 (nodes stayed on v3.2.4 until that height, halted there and restarted on v3.2.5; transaction signing is unchanged). The content is listed under [v3.2.5](#v325) | 27 October 2026 00:29 UTC to 28 October 2026 00:29 UTC | Passed; applied 29 October 2026 at height 3,906,833 |
| 15 | Coordinated upgrade to v3.2.6 (build 3) at height 4,020,000 (nodes stayed on v3.2.5 until that height, halted there and restarted on v3.2.6; transaction signing is unchanged). The content is listed under [v3.2.6](#v326) | 1 November 2026 21:36 UTC to 3 November 2026 21:36 UTC | Passed; applied 4 November 2026 at height 4,020,000 |
| 16 | Coordinated upgrade to v3.2.7 (build 3) at height 4,164,600 (nodes stayed on v3.2.6 until that height, halted there and restarted on v3.2.7; transaction signing is unchanged). The content is listed under [v3.2.7](#v327) | 9 November 2026 23:08 UTC to 10 November 2026 23:08 UTC | Passed; applied 12 November 2026 at height 4,164,600 |
| 17 | Coordinated upgrade to v3.2.8 (build 3) at height 4,273,000 (nodes stayed on v3.2.7 until that height, halted there and restarted on v3.2.8; transaction signing is unchanged). The content is listed under [v3.2.8](#v328) | 15 November 2026 20:23 UTC to 16 November 2026 20:23 UTC | Passed; applied 18 November 2026 at height 4,273,000 |
| 18 | Coordinated upgrade to v3.2.9 at height 4,420,000. The content is listed under [v3.2.9](#v329) | 24 November 2026 18:15 UTC to 26 November 2026 18:15 UTC | Passed; applied 26 November 2026 at height 4,420,000 |
| 19 | Sets a block gas limit of 500,000,000 (before it the limit was unlimited) | 5 December 2026 21:53 UTC to 6 December 2026 21:53 UTC | Passed |
| 20 | Coordinated upgrade to v3.2.10 at height 4,652,000 | 6 December 2026 01:20 UTC to 8 December 2026 01:20 UTC | Rejected (no votes were cast) |
| 21 | Coordinated upgrade to v3.2.10 at height 4,653,500. The content is listed under [v3.2.10](#v3210) | 8 December 2026 09:45 UTC to 9 December 2026 09:45 UTC | Passed; applied 9 December 2026 at height 4,653,500 |
| 22 | Coordinated upgrade to v3.3.0 at height 4,881,500. The content is listed under [v3.3.0](#v330) | 20 December 2026 21:47 UTC to 21 December 2026 21:47 UTC | Passed; applied 22 December 2026 at height 4,881,500 |

See [Tokenomics](/architecture/tokenomics#stranded-and-reserve) for what the releases mean and [Governance](/user-guide/governance) for how to vote.

---

## Post-quantum block signatures on mainnet (24 December 2026) {#pq-consensus-mainnet}

No new release: this is the [v3.3.0](#v330) post-quantum consensus taking effect on mainnet `qorechain-vladi`.

* **Activation.** Activation height 4,924,700. From there each validator signs with ML-DSA-65 beside Ed25519. The signatures for block H are carried in block H+1, in `pq_last_commit`, so [block 4,924,701](https://rpc.qore.host/block?height=4924701) (19:38:13 UTC) is the first block that carries them.
* **Mandatory from activation.** Since block 4,924,700 every validator vote must carry a valid Ed25519 and a valid ML-DSA-65 signature, and classical-only votes are refused. A block needs post-quantum signatures from more than two thirds of the voting power.
* **Observed.** In the first 216 blocks all 8 validators signed every block with both keys. Registered keys and any missing validator are listed at [`consensus_status`](https://api.qore.host/qorechain/pqc/v1/consensus_status).
* **Scope.** This covers validator block signatures. The classical commit that light clients and IBC see is unchanged, and it does not make IBC, bridges, relayers or partners' connections post-quantum.
* **State sync.** A new mainnet node that uses state sync must set `trust_pq_hash`. See [Running a Node](/developer-guide/running-a-node#fast-bootstrap).

---

## v3.3.0: Post-Quantum Validator Signatures (mainnet and testnet) {#v330}

v3.3.0 runs on the `qorechain-diana` testnet since 8 December 2026 and on mainnet `qorechain-vladi` since 22 December 2026.

Testnet: applied by expedited testnet governance proposal 73 at height 11,529,500 on 8 December 2026 (block time about 22:33 UTC). The testnet manifest (`https://download.qore.host/testnet/latest.json`, read 11 December 2026) sets `version` and `minCompatible` to 3.3.0 and `upgradeHeight` to 11529500, with the bundle `qorechaind-v3.3.0-final-r1-linux-amd64.tar.gz` (109,289,458 bytes, sha256 `51f5df407df030d2e961569e9cb8849394b8d8ed7cb34b09eb9d3e19c3c4dbd7`).

* **Validator signatures.** From block 11,572,700 (9 December 2026, 15:56 UTC) each validator must sign with ML-DSA-65 beside Ed25519. Mainnet followed on 24 December 2026, see [post-quantum block signatures on mainnet](#pq-consensus-mainnet).
* **Cross-VM calls.** A QoreChain Native contract can call into the SVM, a contract reached through `0x0901` can call back into the EVM, QOR can be attached to a bridge call into a QoreChain Native contract, and SVM programs listed by governance can call the other lanes (none listed on 11 December 2026). See [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).
* **State sync.** A new node that uses state sync must also set `trust_pq_hash`. See [Connecting to Testnet](/getting-started/connecting-to-testnet#trust-pq-hash).
* **Key registration.** A first post-quantum key registration without a proof of possession is refused (`pqc` code 231, no fee). Use `tx pqc register-key-v2` with `--pqc-key`.
* **Limits and fees.** The EVM gas cap per transaction is 16,777,216 (mainnet: 30,000,000) and the SVM base fee is 0.05 QOR per signature (mainnet: 0.045 QOR).

---

## v3.2.10: Cross-VM Calls from the EVM into the SVM (mainnet and testnet) {#v3210}

:::note Live on mainnet and testnet
v3.2.10 reached the `qorechain-diana` testnet on 24 November 2026 and mainnet `qorechain-vladi` on 9 December 2026. On mainnet the SVM lane and cross-VM calls stay off, so the EVM to SVM path cannot be used there.
:::

Mainnet: applied by expedited governance proposal 21 at height 4,653,500 on 9 December 2026 (block time about 17:43 UTC). An earlier proposal for the same release at height 4,652,000 (proposal 20) was rejected. The mainnet manifest (`https://download.qore.host/mainnet/latest.json`, read 11 December 2026) sets `version` 3.2.10, `minCompatible` 3.2.9 and `upgradeHeight` 4653500, with the bundle `qorechaind-v3.2.10-final-r3-linux-amd64.tar.gz` (111,889,348 bytes, sha256 `0711d662af0ac28f065d51cd28926bf0ed77a8673fac7737ae6713d3c95986e3`). Node operators replace `qorechaind` and the whole `lib/` folder; state is kept. `qorechaind check-libs` verifies a staged node.

Testnet: applied by expedited testnet governance proposal 43 at height 10,654,800 on 24 November 2026 (block time about 07:32 UTC). The testnet manifest, read on 29 November 2026, set `version` and `minCompatible` to 3.2.10 and `upgradeHeight` to 10654800, with the bundle `qorechaind-v3.2.10-final-r2-linux-amd64.tar.gz` (111,890,694 bytes, sha256 `05bf891db98538dce1d9a710f93e5102c0e9ace79f57b4cbf10ae688c63fecb4`).

* **Hardening.** The upgrade switches on protocol hardening for post-quantum key registration and verification, rollup withdrawals and data, abstract-account limits, gas abstraction, the EVM minimum gas price and the cross-VM path toward the SVM lane, fixes how IBC rate-limit proposals are shown over REST, and adds a node-local transaction check timeout. Gas for existing transaction kinds is unchanged.
* **EVM to SVM.** An EVM contract or account can call an SVM program on the governance allowlist through the `0x0901` bridge, in the same transaction. An account without code needs both an EVM window and an SVM window with a bridge budget. See [EVM to SVM](/developer-guide/cross-vm-interoperability#evm-to-svm).
* **Who can call what.** The directions that exist between the three virtual machines are listed in [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability#who-can-call-what). In v3.2.10 a QoreChain Native contract cannot call into the SVM, and SVM programs make no calls to the other two lanes.

---

## v3.2.9: Solana Wire Transactions, SVM Authorisation Window, Window Query Lists, Cross-VM Rules for the SVM (mainnet and testnet) {#v329}

:::note Live on mainnet and testnet
v3.2.9 ran first on the `qorechain-diana` testnet from 20 November 2026 and runs on mainnet `qorechain-vladi` since 26 November 2026. On mainnet the Solana-compatible lane stays off, cross-VM calls stay paused and contract upload stays governance only, so the items below that need them cannot be used there. The window query lists work on both networks.
:::

**Release focus:** The Solana-compatible lane on the testnet accepts the transactions a Solana wallet signs, an account can authorise a Solana key for bounded use, the EVM window query returns the whole scope, and the cross-VM calls into the SVM follow the same rules as the calls into the EVM.

Testnet: applied by governance proposal 39 at height 10,424,000 on 20 November 2026 (block time about 08:58 UTC; checked on the live testnet REST on 22 November 2026, when the proposal showed as passed with all voting bonded stake in favour). Mainnet: applied by governance proposal 18 at height 4,420,000 on 26 November 2026 (block time about 18:38 UTC). The mainnet manifest (`https://download.qore.host/mainnet/latest.json`, read 29 November 2026) sets `version` and `minCompatible` to 3.2.9 and `upgradeHeight` to 4420000, with the bundle `qorechaind-v3.2.9-final-r26-linux-amd64.tar.gz` (111,751,202 bytes, sha256 `58bf0894010e3bab77a373b723aa7bf50cf93bfa9f5ce49ade4bdb06dbafc1a2`). Gas for existing transaction kinds is unchanged. Node operators copy the whole `lib/` folder of the release bundle, as for v3.2.8.

* **Solana wire transactions.** A transaction signed by a Solana wallet is carried on chain in `MsgSolanaTransaction`. The chain checks every Solana signature, the recent blockhash and the fee payer, runs the instructions in order and in one step, and refuses a signature it has already seen. The message runs only as a top-level message of its own carrying transaction: it is refused under authz and when a contract dispatches it. A node's Solana-compatible JSON-RPC accepts a signed transaction through `sendTransaction` and signs and sends the carrying transaction for you when it has a relayer key set. See [SVM on the Testnet](/developer-guide/svm-testnet-v329#relay) for the command line relay.
* **Signed carrier fee bound.** The fee of the transaction that carries a Solana transaction must be paid in QOR and must be covered by what the Solana transactions inside it pay. A carrier whose fee is not covered is refused before anything is kept.
* **SVM authorisation window with a key proof.** `MsgOpenSVMWindow` and `MsgCloseSVMWindow` let an account that has a post-quantum key authorise one Solana key for a bounded number of blocks, transactions and QOR, optionally limited to listed programs. Opening a window needs a proof that you hold the Solana key (field 7, `svm_key_proof`). Two optional fields set a separate budget for executions sent in your name under an authz grant (`on_behalf_max_txs`, `on_behalf_max_value`); leave them out and such executions are refused. Token amounts are not counted in the window's value limit, and a window with no program list refuses lasting token grants such as approving a delegate.
* **EVM window query scope lists.** On both networks the window query (`GET /qorechain/pqc/v1/evm_window/{address}` and the matching gRPC and command-line query) now returns the three lists a window was opened with: `validators` (field 14), `staking_validators` (field 15) and `ibc_receivers` (field 16). Before v3.2.9 the read-back returned `allowed_targets` only. See [EVM window reference](/developer-guide/evm-window-reference#window-query-lists).
* **All `qor_` JSON-RPC methods served.** The other 25 methods of the `qor_` namespace (every method listed on the [qor_ namespace page](/api-reference/json-rpc-qor_-namespace) except `qor_getKEMKey`, which was already served) answer on the public testnet EVM endpoint. On 22 November 2026 none of the 26 names returned method-not-found there. On 29 November 2026 the public mainnet EVM endpoint returned method-not-found for all 26.
* **Cross-VM rules for the SVM.** Send SVM messages as top-level messages of the transaction. A `MsgExecuteProgram` wrapped in an authz execution with the account itself as grantee counts as sent on the account's behalf and then needs a window with an on-behalf budget. A `MsgCrossVMCall` into the SVM sent in your name by another account is refused; grant `MsgExecuteProgram` instead. A failed call into the SVM reports `svm execution failed` with the code and a short description, and return data is the called program's own.
* **Addresses in new messages.** Every message type new in v3.2.9 refuses a bech32 address that is not in its canonical lower-case form.
* **Relay limits.** A Solana transaction sent through a gateway counts against its fee payer: 600 per 30 blocks (about a minute) at the default. A large program deploy from one key can pass it; write the program buffer first, wait a minute and deploy from the buffer.

---

## v3.2.8: Contract Fees, Gas Caps, EVM Window Options, Async Cross-VM Escrow, RDK Proofs (mainnet and testnet) {#v328}

:::note Live on mainnet and testnet
v3.2.8 runs on the `qorechain-diana` testnet since 12 November 2026 and on mainnet `qorechain-vladi` since 18 November 2026. Items that depend on a message the mainnet circuit breaker still pauses (contract upload and instantiation, cross-VM calls and the other paused messages listed in [Chain Parameters](/appendix/chain-parameters#circuit-breaker)) stay paused on mainnet for now, and the Solana-compatible lane stays off there.
:::

**Release focus:** Smart contract fees that follow the real work, gas caps per transaction, optional EVM authorisation window lists, an escrowed and bounded asynchronous cross-VM call, a fuller Rollup Development Kit, stricter abstract accounts, and the Solana-compatible lane closed on the testnet.

Testnet: applied by governance proposal 36 at height 9,929,500 on 12 November 2026 (the nodes halted at about 03:35 UTC and were all running v3.2.8 by 03:37 UTC); mainnet: applied by governance proposal 17 at height 4,273,000 on 18 November 2026 (block time about 15:01 UTC). The mainnet manifest (`https://download.qore.host/mainnet/latest.json`, read 19 November 2026) sets `version` to 3.2.8, `minCompatible` to 3.2.7 and `upgradeHeight` to 4273000, with the bundle `qorechaind-v3.2.8-b3-linux-amd64.tar.gz` (107,091,599 bytes, sha256 `ead3f3e869d1fe52229b683d3d7c206fca7e56d6f984a2b721f3fb21cb0b9954`). On 19 November 2026 mainnet reported 30,000,000 gas per EVM transaction and 16,384 bytes of precompile input.

* **Smart contract fees match the real work.** CosmWasm execution, uploads, code loading and memory are priced. There is a per-block contract budget and congestion pricing that only rises when blocks are full. Always estimate gas by simulation. See [CosmWasm in the SDK](/sdk/guides/cosmwasm#gas).
* **Gas caps.** 50,000,000 per Cosmos transaction and 30,000,000 per EVM transaction (`GET /qorechain/pqc/v1/evm_limits`).
* **EVM authorisation windows.** A window can carry optional lists of validators, staking validators and IBC receivers. Built-in Cosmos contracts reachable through a window are limited to a short safe list. Signatures that a contract verifies on chain (permits, EIP-712) need the verifying contract to be in the window. Rotating or re-registering a key closes the window. See [EVM window options](/developer-guide/evm-development#evm-window-v328).
* **Cross-VM async calls.** An asynchronous call holds a refundable escrow, takes `async_gas_limit` and `async_max_factor`, and is capped at 100 pending calls per sender; the pending-calls query is paginated. See [Async calls](/developer-guide/cross-vm-interoperability#async-calls).
* **RDK.** Data posting, based sequencing, optimistic `qledger-v1` rollups with fraud proofs (a fraud proof burns half of the slashed bond and pays half to the challenger) and private rollups with ML-KEM-1024 envelopes. STARK settlement is paused until the next release. SNARK inputs are reduced modulo the BLS12-381 field where the chain fixes them.
* **Abstract accounts.** Linking a key needs a proof of possession, and keys that can move value need a spending rule. A failed execution is reported as failed.
* **Solana-compatible lane closed on the testnet** until a governance vote reopens it (testnet governance proposal 37 reopened it on 12 November 2026). On mainnet the lane stays off, and its public endpoints are read-only.
* **Node operators.** Copy the whole `lib/` folder of the release bundle (it adds a contract runtime library next to the existing ones) and keep the contract memory cache at 256 MiB or more. New route: `GET /qorechain/svm/v1/params`.
* **Clients.** Gas by simulation for contracts is covered in [CosmWasm in the SDK](/sdk/guides/cosmwasm#gas), window options in [EVM window options](/developer-guide/evm-development#evm-window-v328) and async calls in [Async calls](/developer-guide/cross-vm-interoperability#async-calls).

---

## v3.2.7: Post-Quantum Multisig, Textual Signing, Staking APR Routes, Active Cross-VM Bridge (mainnet and testnet) {#v327}

:::note Live on mainnet since 12 November 2026
v3.2.7 runs on the testnet since 6 November 2026 and on mainnet since 12 November 2026. **Mainnet: applied by governance proposal 16 at height 4,164,600 on 12 November 2026** (blocks resumed about 15:01 UTC; all 10 nodes run the same build and all 8 validators were signing). The mainnet manifest (`https://download.qore.host/mainnet/latest.json`) sets `version` and `minCompatible` to 3.2.7 and `upgradeHeight` to 4164600, with the bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 bytes, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). Eleven protocol switches turned on at that height (`evm-window-used-event`, `pqc-multisig`, `pqc-verify-gas-calibrated`, `rdk-zk-verification-key`, `svm-addr-canonical-identity`, `svm-addr-map-canonical`, `crossvm-panic-contained`, `crossvm-address-shapes`, `evm-precompile-call-limit-exact`, `evm-internal-gas-accounting` and `evm-selfdestruct-staking-guard`), and mainnet now lists 101 protocol features. Checked on `https://api.qore.host` on 12 November 2026: `GET /qorechain/pqc/v1/multisig/{address}`, `GET /qorechain/stakingtier/v1/apr`, `GET /qorechain/stakingtier/v1/apr/{delegator}`, `GET /qorechain/stakingtier/v1/pool` and `GET /qorechain/svm/v1/cluster_info` answered `200`, and `POST /qorechain/pqc/v1/textual_sign_doc` was routed (an empty body returned `400`). Still switched off on mainnet: the SVM lane, the cross-VM call and CosmWasm upload and instantiation. The per-item notes below that were read on the testnet on 7 November 2026 keep that date.
:::

**Release focus:** On the testnet, governance proposal 33 applied v3.2.7 (build 3) at height **9,594,600** on 6 November 2026 (about 15:00 UTC). The testnet manifest (`https://download.qore.host/testnet/latest.json`) sets `version` and `minCompatible` to 3.2.7 and `upgradeHeight` to 9594600, with the bundle `qorechaind-v3.2.7-b3-linux-amd64.tar.gz` (99,472,930 bytes, sha256 `d4b2f166a75900d2354759b067b3e21c6fbd96003ac056163791cf4b7fb242b5`). A node still on v3.2.6 stops at that height: replace `qorechaind` and the shared libraries and start it again; the state is kept and no resync is needed. Signing format (sign-bytes v2), addresses, decimals and fees are unchanged.

* **Hybrid post-quantum k-of-n multisig.** A new message, `/qorechain.pqc.v1.MsgRegisterPQCMultisig`, registers a multisig whose post-quantum set follows the members and keys of the account's current classical multisig. `GET /qorechain/pqc/v1/multisig/{address}` reads it (`{"found":false,"multisig":null}` for an account without one; checked 7 November 2026). No multisig is registered on the testnet yet, so the message was not seen on chain.
* **Textual signing for hardware wallets.** SIGN_MODE_TEXTUAL works with the post-quantum extension. `qorechaind tx pqc cosign` supports it, and web wallets can build the document to sign with `POST /qorechain/pqc/v1/textual_sign_doc` (checked 7 November 2026: it returned the document and its screens for a test transfer). See [REST / gRPC Endpoints](/api-reference/rest-grpc-endpoints#pqc-multisig-textual).
* **Post-quantum verification gas calibrated.** The gas charged for checking a post-quantum signature is now set from measurements instead of an estimate.
* **Staking APR routes.** `GET /qorechain/stakingtier/v1/apr`, `/apr/{delegator}` and `/pool` report the base rate and the tier bonuses (read 7 November 2026). The rates are read-outs of the last settlement: **not guaranteed**, and not a promise of any return.
* **RDK: verification keys for ZK rollups.** A ZK rollup can register its verification key (`MsgSetVerificationKey`, later `MsgUpdateVerificationKey`), and a ZK batch for a rollup without a key is refused before the fee is paid. ZK settlement stays testnet only and is not on mainnet. No ZK rollup is registered on the testnet and no REST route reads a key, so this was not exercised end to end here.
* **EVM window event.** An EVM transaction that consumes the authorisation window emits `pqc_evm_window_used` (attributes `address`, `evm_address`, `window_open_height`, `used_txs`, `used_value`, `tx_value` and `source`). Eleven such transactions were indexed on the testnet on 7 November 2026.
* **SVM cluster identity.** `GET /qorechain/svm/v1/cluster_info` and the SVM JSON-RPC (`getGenesisHash`, extra fields in `getVersion`) report the cluster's genesis hash and Wallet Standard chain id. SVM stays off (`execution_enabled` is `false`, and `MsgExecuteProgram` is still switched off by the circuit breaker).
* **Cross-VM bridge active on the testnet.** The EVM to QoreChain Native bridge precompile at `0x0000000000000000000000000000000000000901` is in the testnet's active precompile list (testnet governance proposal 32, 3 November 2026) with an allowlist of three reviewed `cosmwasm:` contracts, and was tested after the upgrade with `eth_call` (7 November 2026). Its ABI is `executeCrossVMCall(uint8,string,bytes)` (selector `0x3c11078c`). A call with VM type 1 and a target outside the allowlist is refused with `is not allowlisted`; a target on the allowlist is reached (the call then fails inside the contract when the payload is not one it understands); VM types other than 1 are refused (`only 1 (CosmWasm) is reachable`). On mainnet `0x0901` and cross-VM calls stay off (circuit breaker) after the v3.2.7 upgrade, until a separate governance decision.
* **JSON-RPC.** `eth_getBlockByNumber`, `eth_getBlockReceipts` and `eth_feeHistory` are more reliable, also for blocks that contain a failed EVM transaction.
* **No precompile at `0x08xx` was active** on either network at that release; the testnet's active list was `0x0901`, `0x0A01`, `0x0A02` and `0x0C01`, mainnet's was empty.
* **Node-local parts.** Textual signing and the textual sign-document query, the staking APR queries, the SVM `cluster_info` route, the erc20 command-line fixes and readable receipts for rolled-back EVM transactions are in the v3.2.7 binary and have no protocol switch, so they are available on mainnet since 12 November 2026.
* **Clients.** This manual does not document builders for the new v3.2.7 messages (multisig registration, textual signing, verification keys) in the public SDK or RDK clients; do not assume them.

---

<a id="testnet-v326"></a>

## v3.2.6: Query Routes, IBC Rate Limits and Forwarding, Live PRISM Values (mainnet) {#v326}

**Release focus:** The mainnet release from 4 to 12 November 2026 (v3.2.7 replaced it; the testnet has run [v3.2.8](#v328) since 12 November 2026). Governance proposal 15 applied it on mainnet at height **4,020,000** on 4 November 2026 (about 14:45 UTC): nodes stayed on v3.2.5 until that block, halted there and restarted on v3.2.6. The testnet `qorechain-diana` took it first, by testnet governance proposal 28 at height 8,970,638 (27 October 2026, 16:58 UTC). At that time the mainnet manifest set `version` and `minCompatible` to 3.2.6 with `upgradeHeight` 4020000, so a node joining mainnet at that time needed v3.2.6 (new nodes now follow the v3.2.7 manifest). Signing format (sign-bytes v2), addresses, decimals, memos and fees are unchanged.

* **New read routes, now served on mainnet.** Checked on mainnet on 4 November 2026: `GET /qorechain/pqc/v1/params`, the full set of PRISM (`x/rlconsensus`) queries under `/qorechain/rlconsensus/v1/` (`agent`, `params`, `observation`, `reward`, `policy`, `applied_params`, `last_action`), the reputation routes under `/qorechain/reputation/v1/` (`params`, `validators` and `validator/{address}`), and the IBC v2 client routes `/ibc/core/client/v2/config/{client_id}` and `/ibc/core/client/v2/counterparty_info/{client_id}`. All of them answered HTTP 200 on `https://api.qore.host`, except `counterparty_info`, which answers 404 for a client that has no counterparty (mainnet has no IBC client yet). Before v3.2.6 mainnet answered 501 on these routes. The AMM routes under `/qorechain/amm/v1/` answer on both networks. See [REST / gRPC reference](/api-reference/rest-grpc-endpoints).
* **PRISM on mainnet stays in observation mode.** The new routes expose the mainnet agent as it was: conservative mode, no policy weights loaded, no step taken (`current_epoch` and `total_steps` read `0` on 4 November 2026), and the four PRISM control messages are still switched off by the circuit breaker. On the testnet the agent runs in shadow mode (set by testnet governance proposal 29): it observes every 10 blocks and records a proposed action without changing any value. See [PRISM](/architecture/prism-consensus-engine).
* **Live PRISM values in the EVM.** The `rlConsensusParams` precompile (address `0x0000000000000000000000000000000000000c01`) now returns the module's applied values instead of fixed numbers. No EVM precompile is active on mainnet (the active list is still empty), so this takes effect there only when governance activates it; it is active on the testnet.
* **Locked-stake undelegation refused earlier.** A node refuses an undelegation or redelegation of tier-locked stake before it reaches the mempool, so it costs no fee; a refused transaction simulation keeps the module's error code in the response body, and binary gRPC metadata is no longer sent as REST trailers.
* **RDK.** Batch queries gain a `withdrawals_bound` field.
* **IBC rate limit.** A per-channel rate limiter for IBC transfers: quotas are a whole percent of supply per window of hours. **Governance sets the limits; nothing is automatic, and no limits are set today** (an empty set means unlimited). A forwarded packet is charged on both channels, and a refund returns the quota. Mainnet has no IBC channel yet.
* **IBC packet forwarding.** An incoming IBC v1 transfer can carry a `forward` memo (receiver, port, channel) that sends it on to another channel, with refunds to the sender if a hop fails. There are no retries and the default hop timeout is 10 minutes; a token that converts to an ERC-20 on arrival cannot be forwarded.
* **08-wasm light clients.** The 08-wasm light-client messages (store, migrate and remove a client binary) are added, authority-only. The allowed client types still hold only the standard client (`07-tendermint` on mainnet), so no wasm light client can be created until governance adds `08-wasm`.
* **Fest test tokens (testnet only).** Three ERC-20 contracts deployed for the builder fest were registered by testnet governance (proposal 26) as bank denominations: fUSD (6 decimals), fETH (18) and fBTC (8). They are testnet-only test tokens with no value and do not exist on mainnet. See [Faucet](/dashboard/faucet#fest-tokens).

---

## v3.2.5: Native Key Registry, Governed Cross-VM and Contracts, Open RDK Challenges (mainnet) {#v325}

**Release focus:** The mainnet release from 29 October to 4 November 2026 (v3.2.6 replaced it). Governance proposal 14 applied it on mainnet at height **3,906,833** on 29 October 2026 (about 16:04 UTC): nodes stayed on v3.2.4 until that block, halted there and restarted on v3.2.5, and transaction signing is unchanged. The testnet `qorechain-diana` took it first, by testnet governance proposal 15 at height 8,890,800 (26 October 2026); the testnet moved on to v3.2.6 on 27 October. While v3.2.5 was current the mainnet manifest set `minCompatible` to 3.2.5; it is now 3.2.6 (see [v3.2.6](#v326)). The upgrade enables its protocol features at the upgrade height (83 are enabled on mainnet, listed at `GET /qorechain/pqc/v1/protocol_features`). **No EVM precompile is activated by this upgrade**: each one needs its own governance vote, and the list of active static precompiles on mainnet is still empty.

* **Native ML-KEM key registry.** An account can register a post-quantum encryption key (ML-KEM) on the chain so that others can look it up by address.
* **Abstract accounts under governance.** Governance controls the abstract-account configuration, and spending rules are checked more strictly: a rule that bounds nothing is refused, and an empty or all-zero limit entry no longer removes the real limits. Smart accounts are still switched off on mainnet (`enabled` is `false`).
* **Cross-VM calls under governance.** The allowlist of contracts the cross-VM bridge may call is managed by governance and served at `GET /qorechain/crossvm/v1/params` (before v3.2.5 mainnet answered 501). The cross-VM call has a canonical reply format (`abi.encode(bytes)`, with `Error(string)` on refusal), runs atomically with bounded execution, and finished entries are pruned. The allowlist is empty, the cross-VM precompile `0x...0901` is not active, and `MsgCrossVMCall` is still switched off by the circuit breaker, so nothing can call across VMs on mainnet yet.
* **Governed CosmWasm deployment.** Contract upload stays governance-only; instantiation of approved code is the intended path. On mainnet, instantiation is still switched off by the circuit breaker and the default instantiate permission is still `Nobody`.
* **RDK settlement.** Rollup batches settle in order, any account can resolve a challenge (the chain checks the fraud proof itself), withdrawals are bound into fraud proofs, and the RDK parameters are governable and served at `GET /qorechain/rdk/v1/params`. See [chain v3.2.5 behaviour for rollups](/rollups/overview#v325). No rollup has been created on mainnet yet.
* **Expedited proposals keep their votes.** An expedited proposal that fails its short tally and converts to a regular proposal keeps the votes already cast.
* **EVM precompile rules.** Precompile calls are scoped by the EVM authorisation window, and the circuit breaker applies to them.
* **Post-quantum verification charged once per signer**, and **exact simulation gas**: the gas a transaction simulation reports now matches what the transaction uses.
* **Client support.** SDK 0.12.0 (30 October 2026, all five languages) is the client release for this version: exact gas for hybrid transactions, ML-KEM key registry builders and read, abstract-account reads, and the public endpoints as the preset defaults. See [What 0.12.0 adds](/sdk/install#whats-new-0120).
* **Hardening** from two security audits, covering the Solana-compatible (SVM) lane, cross-VM, rollups and fee pricing: fees paid in other tokens are priced from the right kind of pool, the burn on a failed transaction uses the converted fee, and SVM deployments, execution and compute are bounded.

## v3.2.4 — Light-Node Registration Window and Optional Time-Locked Staking

**Release focus:** The mainnet release from 23 October to 29 October 2026. It ran on the testnet `qorechain-diana` first: testnet governance proposal 13 applied it at height **8,337,253** (19 October 2026). On mainnet, governance proposal 13 applied it at height **3,742,566** on 23 October 2026: nodes stayed on v3.2.3 until that block, halted there and restarted on v3.2.4, and transaction signing is unchanged. Every feature below is live on mainnet and on the testnet.

* **Light-node registration window.** A light node's reward bound starts at the later of the previous settlement and the node's own registration, so a new registration does not collect an accumulated amount from before it joined.
* **Optional time-locked staking (`x/stakingtier`, a new module).** A delegator may lock part of a delegation for 3, 6 or 12 months; the locked part cannot be undelegated or redelegated, and an early unlock is allowed with a penalty that is burned. The minimum lock is 10 QOR. See [Staking and Delegation](/user-guide/staking-and-delegation#time-locked-staking).
* **New emission mode.** `x/inflation` gains a third emission mode, `target_apy`, with a `target_apy_bps` parameter (`0` on both networks; the mode in force on mainnet is still `fixed`). Changing a network's emission mode is a separate governance decision; the mode in force is shown at `/qorechain/inflation/v1/params`.
* **`possession_proven` flag** on post-quantum account records; proof of possession for account keys stays optional.
* **Bridge validator proof of possession.** Registering a bridge validator needs a proof of possession and a key no other bridge validator uses.
* **RDK challenge window in block time.** The optimistic challenge window is counted in block time rather than a block count derived from it.
* **Node-local hardening** (JSON-RPC request bounds, state-sync chunk budget, key-registration pre-checks) and new queries (`protocol_features`, `auth_nonce`, and the extra light-node reward-pool fields such as `monthly_cap_active`).

## v3.2.3 — Second October Security Batch

**Release focus:** The second October hardening batch, applied on mainnet by governance proposal 11 at height **3,662,051** (20 October 2026, 16:01 UTC); applied earlier on the testnet at height 8,003,746 (15 October). The upgrade turns on 52 protocol features at that height; signing format, addresses, decimals, memos and fees are unchanged.

* **Post-quantum key integrity.** Weak, degenerate and already-used keys are refused at registration; hybrid-key maintenance is tightened; post-quantum key-management messages can no longer run through authz; an account cannot remove its last signing algorithm. Registration (`MsgRegisterPQCKeyV2`, `tx pqc register-key-v2 ... --pqc-key <name>`) accepts an **optional proof of possession**, verified when present.
* **Scoped EVM windows.** `MsgOpenEVMWindow` takes optional `native_only` (plain native QOR transfers only) and `allowed_targets` (up to 16 recipients) fields that narrow a window. See [EVM authorisation window](/getting-started/first-transaction#evm-window).
* **Rollup escrow ledger** for the RDK, an **atomic cross-VM queue** with precompile hardening, and **canonical stake authorisation**.
* **Self-only vesting creation.** Vesting-account creation can only fund the creator's own account (the three vesting messages also remain switched off on the circuit breaker).
* **Economics fixes.** The emission year is derived from the epoch length; the AMM end-block work is bounded; burn records are pruned; the recorded stranded staker share was recomputed at the upgrade height from 0 to 3,807,496.79 QOR (see [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Light-node monthly bound.** The per-node reward bound is now stated per month: 2,000 QOR per node per 30 days, prorated by block time and uptime.
* **Governable licence authority.** A new `MsgUpdateAuthority` lets governance replace the authority that grants licences.
* **Public builds refuse public networks.** A binary built from the public source tree stops if it is pointed at a live network.
* **New read routes.** The `x/inflation` parameters and epoch record are served over REST on mainnet (`/qorechain/inflation/v1/params`, `/epoch_info`).

## v3.2.2 — Dependency Update and First October Security Batch (mainnet)

**Release focus:** A coordinated upgrade applied on mainnet by governance proposal 7 at height **3,556,788** (16 October 2026, 17:59 UTC); applied on the testnet at height 6,905,034 (2 October). Signing format is unchanged.

* **Dependencies.** Cosmos SDK v0.53.8, consensus engine v0.38.26 and ibc-go v10.7.
* **26 protocol features** turn on at the upgrade height, including: EIP-7702 delegation needs a post-quantum consent (`MsgAuthorizeEVMDelegation`, cleared by `MsgClearEVMDelegation` or `MsgCloseEVMWindow`); multisig bounds are enforced in block execution; validator admission is checked on every path; AMM integrity checks; module accounts cannot be claimed through the EVM; pre-EIP-155 transactions are refused; post-quantum key registration validates the classical key; the RDK and multilayer anchor message moves to a second form (v2); and the failed-transaction burn channel is applied.

## v3.2.1 — Node Hardening

**Release focus:** A node-local security release for mainnet (14 October 2026): **no upgrade height, no consensus change and no governance vote**. Nodes on v3.2.0 keep following the chain.

* Hardens the public API's resource limits, bounds the EVM JSON-RPC and the mempool, and gossips promoted EVM transactions.
* Pins the EVM chain ID in the node configuration and cross-checks it against the Cosmos chain ID; operators must set `evm-chain-id = 9801` in `app.toml` (a different value is logged as an error).
* Updates the consensus-engine dependency; keep the system clock NTP-synchronised (a skew of more than 60 seconds stops the node).
* Recommended for every operator; `minCompatible` in the mainnet manifest was 3.2.0 at the time.

v3.2.1 was applied node by node and has no upgrade height; it was superseded on mainnet by v3.2.2 (16 October), v3.2.3 (20 October), v3.2.4 (23 October), v3.2.5 (29 October), v3.2.6 (4 November) and v3.2.7 (12 November).

## v3.2.0 — EVM Authorisation Window and Accounting Fixes

**Release focus:** Make the post-quantum requirement true on every lane, and close two accounting gaps. Applied on mainnet by governance proposal #6 at height **2,981,742** (25 September 2026, 12:07 UTC); applied on the testnet at height 5,920,000.

* **EVM authorisation window (breaking for EVM wallets).** An EVM transaction is now admitted only from an account that has a registered ML-DSA-87 key **and** an open window. The window is opened with a Cosmos-lane message (`MsgOpenEVMWindow`, with a hybrid ML-DSA-87 signature (FIPS 204)) and bounded by blocks (≤ 17,280), transactions (≤ 1,000) and total value (transferred value plus the maximum fee of each transaction); `MsgCloseEVMWindow` revokes it. Standard Ethereum signing is unchanged inside a window. The EVM lane, which had been switched off on mainnet on the circuit breaker since 16 September, was reopened in the same block the rule took effect. See [EVM authorisation window](/getting-started/first-transaction#evm-window).
* **Hybrid signature v2.** Post-quantum signatures are now over domain-tagged, chain-bound sign-bytes; the first form is refused from the upgrade height. Clients check the node's applied upgrade plans to choose the form; the CLI (`--sign-bytes auto`), SDK 0.8.x and wallet-adapter 0.2.x do this. Key-migration and bridge-attestation payloads moved to the same scheme. See [Post-Quantum Security](/architecture/post-quantum-security#sign-bytes-v2).
* **Staker share paid.** The 10 % staker share of the fee split was being deposited where it backed no claim; from this upgrade it is paid as a normal staking reward. The amount already accumulated (6,693,045.92 QOR on mainnet) is recorded on chain (`GET /qorechain/burn/v1/stranded_rewards`) and could move only by a governance vote (`MsgReleaseStrandedRewards`); governance released it in October 2026 (see the [governance timeline](#governance-timeline) and [Tokenomics](/architecture/tokenomics#stranded-and-reserve)).
* **Light-node reward reserve.** The 3 % light-node share that accumulated while no node was eligible (3,156,009.33 QOR on mainnet) is recorded as a reserve (`GET /qorechain/lightnode/v1/reward_pool`), excluded from distribution and movable only by governance (released in October 2026); distribution afterwards pays only what accrued since the previous run, bounded per node. Light-node registration was still closed at this release and has since opened (see [Light Node](/light-node/overview#reward-program-status)).
* **Per-sender transaction limit** is now enforced (600 transactions per 30 blocks per sender, so relayers can operate).
* **Upgrade module version map** now lists every module (48), fixing a gap that would have affected later migrations.
* Also: bridge module account and attestation payloads hardened, proposed blocks validated, rollup settlement restricted to the rollup's sequencer with per-rollup escrow and an effective creation burn, multilayer creator stake locked at registration and returned on decommission, the smart-account `enabled` flag enforced on every path, and validator-admission and vesting-creation paths closed to authz nesting.

## v3.1.96 + v3.1.97 — QoreChain Native Access Lockdown

**Release focus:** Close permissionless contract code upload and instantiation, following an industry-wide security advisory for CosmWasm, the runtime that QoreChain Native is built on.

* **Contract upload and instantiation now require explicit permission.** `code_upload_access` and `instantiate_default_permission` are set to `Nobody` on both mainnet and testnet — verified live, independent of which of these two tags a given node is running, since it's an on-chain parameter rather than something only the newer binaries enforce. See [QoreChain Native Development](/developer-guide/cosmwasm-development) for what this means if you're building a contract. Already-instantiated contracts are unaffected — `execute` and `query` work as before. Both networks also have the three QoreChain Native upload and instantiate messages switched off on the circuit breaker.
* **Position-independent (PIE) release builds**, per the same advisory's hardening guidance, so the memory address an exploit would need to guess is randomized per process. Dynamically linked binaries only needed one build flag; verified not to be state-breaking.

## v3.1.95 — Cosmos EVM Hardening

**Release focus:** Rolling security update to the EVM balance-accounting library.

* **Overflow hardening** — An EVM balance-update path now fails safely instead of silently wrapping on an extreme overflow condition. Ships as a rolling, non-consensus-breaking update — no governance vote or coordinated halt height was required.

## v3.1.94 — Emission Cap and Administrative Message Hardening

**Release focus:** Bring staking-reward emission in line with actual network conditions, and tighten authorization checks on privileged administrative messages.

* **Emission cap** — A governance proposal, passed with full bonded-stake support and applied at height 2,122,074 (26 August 2026), replaced the original decaying emission schedule with a fixed per-epoch amount under a hard, cumulative cap. The original schedule had been calibrated for a much more mature, fully-bonded network; against actual bonded stake it was paying out far faster than intended. The amount per epoch and the cap were raised by governance proposal 10 on 19 October 2026. See [Tokenomics](/architecture/tokenomics#staking-reward-schedule) for the current numbers.
* **Administrative message hardening** — A set of privileged, authority-gated administrative messages now have their signer verified against the governance module's own address rather than trusting a value carried in the message itself.
* Also carries the node-onboarding reliability fix from v3.1.92, for any node updating directly to this release.

## v3.1.92 — Node Synchronization Reliability

**Release focus:** More reliable node onboarding from snapshots and the published chain archive.

* **Snapshot and archive sync fix** — Resolved an issue where a node restoring from a state-sync snapshot or the published chain archive could fail to complete sync past certain historical blocks. Onboarding via either path now completes reliably.

## v3.1.90 — Light-Node Uptime Accounting

**Release focus:** Uptime measured for light-node reward eligibility now accrues consistently over time.

* **Forward-accruing uptime** — A light node's reward-eligibility uptime is now computed by accruing its expected heartbeat count forward from its own registration, at whatever heartbeat interval was in force at each point in time, rather than by recomputing its entire history under whichever interval is currently in force. A governance change to the heartbeat interval therefore affects uptime going forward only, and never retroactively re-rates a node's past performance.

## v3.1.86 — Validator Recovery Safeguard

**Release focus:** A validator can no longer be permanently locked out of recovering from a downtime jail.

* **Jail-lock fix** — A validator operator account with no post-quantum key registered can now always submit `MsgUnjail` to recover from a downtime jail, even when hybrid-signature enforcement is set to required with classical fallback disabled. Previously, such an account had no path to recovery, since unjailing itself required sending a transaction it was blocked from sending.
* **State-sync snapshots** — Snapshot generation is enabled network-wide, letting new validators and full nodes fast-join via state sync instead of a full historical replay.

## v3.1.85 — Delegated Spending via Linked Wallets

**Release focus:** A linked external wallet key (Phantom, MetaMask) can now **spend** from the one canonical post-quantum account — under least-privilege permissions, spending limits, and instant revocation.

* **Authenticator execution lanes** — Two new messages let a registered authenticator authorize transfers from the canonical account without the account owner being present: **`MsgExecuteEVM`** (an EVM call/transfer from the account's `0x…` address) and **`MsgExecuteCosmos`** (a Native-lane bank send). A **relayer** submits and pays for the envelope — its own hybrid PQC signature satisfies the transaction requirements — while the authenticator's signature over domain-separated, replay-bound sign bytes is the authorization. The external key never needs an ML-DSA co-signature.
* **MetaMask as an authenticator** — secp256k1 authenticators can now be registered by their **20-byte Ethereum address** and verified via **EIP-191 `personal_sign`** (in addition to the 33-byte compressed-key form), so a standard MetaMask account can be linked and spend under limits.
* **Enforcement on all three lanes** — Permission scopes and **SpendingRule** value limits (per-transaction + daily caps) are enforced on the Native, EVM, and SVM lanes; key-management messages are never delegable. Distinct error codes let wallets show the right message: `5` spending limit exceeded, `6` authenticator expired, `10` permission denied, `11` replay rejected.
* **Permission schema query** — `GET /qorechain/abstractaccount/v1/permission_schema` (also gRPC/CLI) returns the canonical permission taxonomy (11 permissions), the message→permission map, and the non-delegable message list, so wallets validate scopes without hardcoding.
* **Same-algorithm PQC key rotation** — New **`MsgRotatePQCKey`** rotates an account's ML-DSA-87 key within the same algorithm (dual-signed by the old and new keys), enabling migration of legacy-derived keys to the canonical address-bound derivation and retirement of a compromised key. New CLI: `tx pqc rotate-key` and `tx pqc recover-key` (deterministic key recovery from a mnemonic).
* **Root-key transactions unaffected** — The changes are additive; normal wallet and exchange flows are unchanged. Node operators must be on **v3.1.85** by the network upgrade height.
* **Current status** — The smart-account and linked-wallet features are implemented but **switched off on mainnet** (`abstractaccount.enabled = false`) and enabled on the testnet (checked 27 October 2026); on mainnet, from v3.2.0 every authenticator path is refused while the flag is off. Check `GET /qorechain/abstractaccount/v1/config` before offering a linking flow.

## v3.1.84 — Authenticator Permissions & Spending Limits

**Release focus:** The permission model behind delegated spending.

* **Canonical permission taxonomy** — Eleven permissions (`all`, `send`, `delegate`, `withdraw`, `vote`, `evm`, `wasm`, `svm`, `amm`, `ibc`, `deploy`) with a fail-closed message→permission map: a message type that is not mapped is denied, and key-management messages can never be delegated.
* **SpendingRule enforcement** — Per-transaction and per-day (UTC) spending caps with allowed-denom lists are enforced and recorded per (account, authenticator) pair.
* **SVM lane authorization** — Actions authorized by a foreign-scheme key (e.g. Phantom ed25519) on the SVM lane route through the same central authorization gate.

## v3.1.83 — Unified Account Signing Across All Three Interfaces

**Release focus:** One key, one account — a single unified identity that can now **sign**, not just hold a balance, on the Cosmos, EVM, and SVM interfaces.

* **One key signs on every lane** — An account created eth-native (address = keccak of its secp256k1 public key) now signs Cosmos-lane transactions with the `eth_secp256k1` scheme in addition to EVM transactions. Its `qor1…` (Cosmos), `0x…` (EVM), and Solana-VM (base58) forms are one 20-byte identity that both **holds one balance** and **spends on all three lanes** — including post-quantum hybrid (ML-DSA-87) Cosmos transactions.
* **Post-quantum signing unchanged** — The unified account still registers its ML-DSA-87 key and carries the FIPS-204 hybrid signature the chain requires; the classical part is `eth_secp256k1` (keccak) instead of the coinType-118 scheme. Existing coinType-118 accounts are unaffected.
* **Consensus-neutral rolling upgrade** — Delivered as a rolling binary upgrade on both networks with **no re-genesis and no chain halt**. Account balances, history, and genesis are unchanged.
* **Client tooling** — `@qorechain/wallet-adapter` 0.1.5 adds eth-native Cosmos signing (`signClassicalEth` / `signHybridEth`), unified 3-address generation, and `walletFromSeed` (derive the canonical account from any 32-byte seed — e.g. a Phantom signature); `@qorechain/chain-bridge` gains an `eth_secp256k1` signing path.

:::caution Node operators — upgrade required
Full nodes must run **v3.1.83+**. A pre-3.1.83 node cannot decode an eth-native (`eth_secp256k1`) transaction and will stop syncing once one appears in a block. Download the current bundle from [download.qore.host](https://download.qore.host).
:::

## v3.1.82 — Native QOR on SVM Live + Integrator Enablement

**Release focus:** The SVM native-QOR unification running on both networks, plus everything an exchange or integrator needs to connect.

* **Unified native-QOR balance live on all three interfaces** — The SVM unification (v3.1.81) is confirmed live on mainnet and testnet: the same account holds one balance visible as `uqor` (6 decimals) on Cosmos, wei-style 18 decimals on the EVM, and lamports (9 decimals; 1 uqor = 1,000 lamports) on the Solana-compatible interface.
* **Verified public endpoints** — Public HTTPS endpoints for consensus RPC, REST, EVM JSON-RPC, and SVM JSON-RPC on both networks, plus the public [block explorer](https://explore.qore.network). See [Networks](/appendix/networks).
* **Downloads** — Versioned node-binary bundles, the mainnet genesis, and fresh chain-data snapshots (with SHA-256 checksums) published at [download.qore.host](https://download.qore.host).
* **Deterministic post-quantum signing across the client stack** — `@qorechain/pqc` 0.1.1 signs ML-DSA-87 deterministically (FIPS-204 §3.4) in all six language bindings, matching what the chain accepts; `@qorechain/wallet-adapter` 0.1.2 builds on it for hybrid transaction signing.
* **Integrator guide** — New [Exchange & Integrator Guide](/developer-guide/exchange-integration) covering deposits, withdrawals, and node operations across the three interfaces.

## v3.1.81 — SVM Native-QOR Unification

**Release focus:** Native QOR as a first-class asset on the Solana-compatible interface.

* **Native QOR on SVM** — The SVM runtime now surfaces the account's native QOR balance directly (in lamports), rather than tracking a separate SVM-only balance. `getBalance` and `getSignaturesForAddress` work against native funds, and System Program transfers move native QOR.
* **SVM address mapping** — An account's SVM address is derived from its 20 account bytes (right-padded to 32 bytes, base58-encoded), so the Cosmos, EVM, and SVM addresses of one key refer to the same funds.

## v3.1.80 — Multilayer State-Anchor Queries

**Release focus:** Readable, offline-verifiable settlement anchors for rollups.

* **Anchor read queries** — The `x/multilayer` query service now exposes `Anchor` (the latest state anchor for a layer) and `Anchors` (a layer's anchor history), so clients can fetch a layer's settlement anchor and verify it independently.
* **REST gateway for multilayer** — Every multilayer query (`params`, `layers`, `layers/{layer_id}`, `anchor/{layer_id}`, `anchors/{layer_id}`, `routing-stats`) is now available over REST in addition to gRPC.
* **ML-DSA-87 settlement receipts unblocked** — Each anchor carries an **ML-DSA-87 (Dilithium-5)** signature over its canonical fields, providing the on-chain basis for the Rollup Development Kit's offline settlement-receipt verification.

## v3.1.79 — Validator Auto-Provisioning for Bridge Networks

**Release focus:** Turnkey participation on connected networks for licensed validators.

* **Network driver framework** — A declarative driver framework lets a QoreChain validator that holds the relevant `validator_<chain>` (or `qcb_bridge`) license have the matching external-network client provisioned, configured, and run on the same node under QoreChain orchestration — only once the license is activated.
* **Drivers for all 37 bridge networks** — Coverage spans every connected network, classified by participation model (permissionless validator, capped/elected/admission, L2 full-node, and non-staking/trust-list roles). External-network stake and signing keys remain operator-supplied per network; QoreChain ships the framework and the enforced license gate.

## v3.1.78 — Pre-Deploy Readiness

**Release focus:** Wallets, bridges, IBC, and licensing all work at launch — with no post-deploy governance.

* **Trustless post-deploy bridge activation** — A `bridge_admin` key (or `qcb_bridge` license holder) can activate any connected chain's bridge with a single signed transaction (`tx bridge update-chain-config` / `set-verifier-bootstrap`) — setting contract address, confirmations, architecture, status, the active verifier, and the verifier trust root — with no governance proposal or chain upgrade.
* **Validator-network license gate** — The orchestrator now enforces the `validator_<chain>` / `qcb_bridge` license (fail-closed) before starting any external-network client.
* **Wallet integration packages** — `@qorechain/wallet-adapter` and `@qorechain/connect` published to npm (v0.1.0), adding one-call MetaMask network registration (EIP-3085, **18-decimal** native QOR on the EVM rail) and Keplr gas-price configuration.
* **IBC turnkey relayer** — Ready-to-run relayer configuration and channel-bootstrap tooling for the eight IBC counterparties, so channels come up post-deploy without bespoke setup.

## v3.1.77 — Bridge & Burn REST Endpoints

**Release focus:** Read-only REST access for cross-chain and supply modules.

* **Bridge REST endpoints** — Read-only HTTP query endpoints for the bridge module, exposing bridge state over standard REST in addition to gRPC.
* **Burn REST endpoints** — Read-only HTTP query endpoints for the burn module, making fee-distribution and supply data queryable over standard REST.

## v3.1.76 — SVM Toolchain Modernization

**Release focus:** Solana Virtual Machine compatibility refresh.

* **Current-toolchain program support** — SVM execution modernized so that programs built with the current Solana toolchain run on the QoreChain SVM runtime.

## v3.1.75 — SVM JSON-RPC by Default

**Release focus:** Out-of-the-box Solana-compatible RPC.

* **Solana-compatible JSON-RPC** — The SVM JSON-RPC server is now enabled by default (port **8899**) and started automatically with the node, providing a Solana-compatible RPC interface for SVM tooling.

## v3.1.74 — Rollup Profile Presets

**Release focus:** Rollup Development Kit usability and settlement.

* **Profile-preset application** — Rollup creation now applies the selected profile's preset (DeFi, gaming, NFT, enterprise, or fully custom), so new rollups inherit sensible defaults for their use case.
* **Optimistic settlement** — The optimistic settlement path (batch submit and challenge) is operational end to end.

## v3.1.73 — Post-Quantum Hash Baseline

**Release focus:** Completing the default post-quantum cryptographic baseline.

* **SHAKE-256 default hash** — SHAKE-256 (SHA-3 family) is adopted as the default application hash, completing the default post-quantum baseline of **ML-DSA-87 (Dilithium-5)** signatures, **ML-KEM-1024** key encapsulation, and **SHAKE-256** hashing.

## v3.1.72 — Stability & Maintenance

**Release focus:** Routine stability and build-pipeline maintenance.

* **Stability improvements** — Internal stability, dependency, and build-pipeline maintenance with no externally visible behavior changes.

## v3.1.71 — PQC Hybrid Signatures Enforced by Default

**Release focus:** Post-quantum security on by default on the Cosmos transaction path.

* **Hybrid signatures required by default** — Post-quantum hybrid signatures are now enforced by default on the Cosmos transaction path: each transaction carries a post-quantum **ML-DSA-87 (Dilithium-5)** signature alongside the classical **secp256k1** signature.
* **Governance-controlled enforcement** — Enforcement mode remains governance-controlled, with the default set to **required**.

## v3.1.70 — Production Hardening

**Release focus:** Production hardening and consensus optimization for the live mainnet.

* **PRISM consensus optimization** — Continued improvements to the PRISM reinforcement-learning optimization layer for adaptive parameter tuning under live network conditions, with circuit-breaker safety controls.
* **Performance and stability** — Throughput, latency, and resource-usage refinements across validators and full nodes.
* **Operational tooling** — Improved monitoring, query, and node-operation ergonomics for mainnet operators.
* **Tokenomics v2.1 alignment** — Fee distribution and emission mechanics aligned with the finite, capped-emission economic model (later refined by the v3.1.94 emission cap).

## v3.0.0 — Mainnet Genesis

**Release focus:** Mainnet launch and token generation event.

* **Mainnet launch.** QoreChain mainnet (`qorechain-vladi`, EVM chain ID 9801) first launched publicly on **7 June 2026**, with the token generation event (TGE) at genesis. The chain was later restarted: the first block of the current `qorechain-vladi` chain is dated **29 June 2026** (17:03 UTC).
* **Five-way fee split** — Protocol fee distribution across validators, burn, treasury, stakers, and light nodes (**37 / 30 / 20 / 10 / 3**), adding a dedicated light-node share.
* **On-chain AMM** — Native automated-market-maker module (`x/amm`) for on-chain liquidity pools and swaps.
* **Chain licensing** — On-chain license module (`x/license`) for registering and managing protocol entitlements.
* **Hardened settlement paradigms** — RDK settlement modes finalized as optimistic, zk, based, and sovereign.

## v1.4.0 — Pre-Mainnet Expansion

**Release focus:** Cross-chain coverage and release-candidate stabilization ahead of mainnet.

* **Expanded cross-chain coverage** — Additional IBC and bridge connectivity to a broader set of external networks.
* **Light-node participation** — Introduced light nodes and the groundwork for their fee-share rewards.
* **Release-candidate hardening** — Extensive testing, audits, and stabilization across all core modules in preparation for mainnet genesis.

## v1.3.0 — Rollup Development Kit

**Release focus:** Native rollup infrastructure for sovereign and shared-security rollup deployments.

* **x/rdk module** — Full Rollup Development Kit with four settlement paradigms: optimistic, zk, based, and sovereign
* **5 preset profiles** — Pre-configured rollup templates for DeFi, gaming, NFT, enterprise, and fully custom use cases
* **Native data availability** — On-chain DA layer with blob storage, retention management, and pruning lifecycle
* **EndBlocker auto-finalization** — Automatic batch finalization when the challenge window expires, with no operator intervention required
* **AI-assisted profile selection** — `suggest-profile` query that recommends an optimal rollup configuration based on the intended use case
* **Multilayer integration** — Rollups register as layers in the multilayer architecture, inheriting routing, anchoring, and challenge mechanics
* **Bank escrow lifecycle** — Operator stake is held in escrow during rollup operation and released upon clean shutdown or forfeited on slashing

## v1.2.0 — IBC & Bridges

**Release focus:** Cross-chain connectivity and advanced account abstractions.

* *(Designed; the cross-chain layer is still pending — see [Bridge Architecture](/architecture/bridge-architecture).)* **25 cross-chain connections** — 8 IBC channels and 17 QoreChain Bridge (QCB) connections to external networks
* **x/babylon module** — BTC restaking integration enabling Bitcoin holders to participate in QoreChain staking security
* **x/abstractaccount module** — Smart account framework with programmable spending rules, session keys, and custom authentication logic
* **x/fairblock module** — Threshold Identity-Based Encryption (tIBE) for MEV-resistant transaction encryption
* **x/gasabstraction module** — Multi-token gas payment design supporting native QOR, IBC-bridged USDC, and IBC-bridged ATOM (no IBC channel is open yet)
* **5-lane TX prioritization** — Lane definitions for block-space prioritisation (configuration only; not enforced by the live mempool)
* **IBC relayer configurations** — Pre-configured relayer setups for all supported IBC channels
* **Bridge-to-burn integration** — Bridge fees are routed through the burn module's fee distribution

## v1.1.0 — PQC Hybrid Signatures

**Release focus:** Post-quantum cryptographic security and algorithm agility.

* **Dual secp256k1 (ECDSA) + ML-DSA-87 signatures** — Every transaction carries both a classical and a post-quantum signature, verified in the AnteHandler chain
* **3 enforcement modes** — Configurable hybrid signature enforcement: off (mode 0), permissive (mode 1, PQC optional), mandatory (mode 2, PQC required)
* **Key registration** — Early builds auto-registered a PQC public key on the first hybrid transaction; that behaviour was removed, and a key is now registered explicitly with `MsgRegisterPQCKeyV2` (see [First Transaction](/getting-started/first-transaction#register-pqc-key))
* **SHAKE-256 hash foundation** — All PQC-related hashing operations use SHAKE-256 (SHA-3 family) for address derivation
* **TEE attestation interfaces** — Trusted Execution Environment attestation support for proving PQC key generation integrity
* **Algorithm agility framework** — Pluggable algorithm registry allowing future PQC algorithms to be added via governance without a chain upgrade

## v1.0.0 — Genesis (Tokenomics Engine)

**Release focus:** Initial protocol launch with full tokenomics, multi-VM execution, and AI-assisted operations.

* **x/burn module** — Multi-channel fee burn mechanism with a four-way distribution across validators, burn, treasury, and stakers
* **x/xqore module** — Governance staking derivative with tiered early-unlock penalties and PvP rebase redistribution
* **x/inflation module** — Epoch-based emission with annual decay (replaced in v3.1.94 by a fixed per-epoch amount under a hard cumulative cap)
* **PRISM consensus layer** — Reinforcement-learning optimization (PPO) for dynamic chain parameter tuning with circuit-breaker safety controls
* **Triple-pool CPoS** — Composite Proof-of-Stake with RPoS, DPoS and PoS validator pools weighted by reputation scores (implemented in `x/qca`; not yet wired into block production)
* **QDRW governance** — Quadratic Delegation with Reputation Weighting voting-power formula (implemented; disabled on the live networks)
* **EVM + QoreChain Native + SVM runtimes** — Three concurrent execution environments: the QoreChain EVM Engine, QoreChain Native smart contracts, and the Solana Virtual Machine
* **Cross-VM bridge** — Message passing and asset transfers between EVM, QoreChain Native, and SVM runtimes within a single block
* **Post-quantum cryptography** — ML-DSA-87 signing backed by a high-performance PQC library
* **QCAI** — On-chain heuristic analysis with an optional off-chain sidecar for fraud detection, fee estimation, and network optimization
* **Containerized deployment** — Full multi-validator testnet deployment with sidecar service and block indexer
* **Block indexer** — Block listener with persistent storage for historical query and analytics
