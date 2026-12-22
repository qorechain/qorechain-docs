---
slug: /rollups/rdk-v330
title: "RDK 0.10.0 and v3.3.0"
sidebar_label: "RDK for v3.3.0"
sidebar_position: 12
---

# RDK 0.10.0 and v3.3.0

QoreChain v3.3.0 changes four things for people who build rollups with the RDK: a new account registers its post-quantum key with a proof of possession before anything else, fees have a default in every kit, based rollups can pay batch rewards to provers and proposers, and a Solidity contract can ask to be called back across VMs. RDK 0.10.0 is the kit release that supports all four. This page says what changed, how to use it, and where each part is live.

:::note Where v3.3.0 is live

* **Mainnet `qorechain-vladi`**: v3.3.0 is applied at height 4,881,500 (governance upgrade). Proof of possession, hybrid signing and the cross-VM callback function are part of that upgrade.
* **Testnet `qorechain-diana`**: v3.3.0 has been running for weeks, and the checks on this page were read from it on 21 December 2026.
* **Cross-VM calls on mainnet**: built into v3.3.0, opening on mainnet step by step through governance. See [Cross-VM calls with a callback](#callback).

:::

## What changed at a glance {#at-a-glance}

| Area | Behaviour from v3.3.0 |
| --- | --- |
| Key registration | A new account may send only `MsgRegisterPQCKeyV2`, which carries a proof of possession. The kits send it in a transaction of its own before the first real one. |
| Refusals | New or clearer codes: pqc 8, pqc 20, pqc 231 and sdk 13. |
| Fees | The minimum gas price is 0.1 uqor per gas. A call that names no fee is simulated and priced by the kit. |
| Batch rewards | A based rollup can pay a share of the data fee to the account that committed to a batch before it was submitted. |
| Cross-VM callback | `executeCrossVMCallWithCallback(uint8,string,bytes)`, selector `0xe152b7a0`. |
| Key checks | The kit refuses an all-zero post-quantum key locally, and the chain refuses an all-zero key too (weak keys are refused). |

## Install RDK 0.10.0 {#install}

```sh
npm install @qorechain/rdk@0.10.0            # also @qorechain/rdk-cli@0.10.0, create-qorechain-rollup@0.10.0
pip install "qorechain-rdk==0.10.0"           # import qorrdk
go get github.com/qorechain/qorechain-rdk/packages/go@v0.10.0
cargo add qorechain-rdk@0.10.0
```

```kotlin
implementation("io.github.qorechain:qorechain-rdk:0.10.0")
```

| Language | Package | Status of 0.10.0 |
| --- | --- | --- |
| TypeScript | `@qorechain/rdk`, `@qorechain/rdk-cli`, `create-qorechain-rollup` | Live |
| Python | `qorechain-rdk` | Live |
| Go | `github.com/qorechain/qorechain-rdk/packages/go` | Live (`v0.10.0`) |
| Rust | `qorechain-rdk` | Live |
| Java | `io.github.qorechain:qorechain-rdk` | 0.9.1 is on Maven Central now; 0.10.0 comes in early January |

Checked on the registries on 22 December 2026. The Java line above installs 0.10.0 only once it is on Maven Central (early January); until then use 0.9.1. The kits for v3.3.0 need the SDK in the 0.10.x range (TypeScript `^0.10.0`) and `qorechain-pqc` 0.2.x. Projects made by `create-qorechain-rollup` 0.10.0 depend on `@qorechain/rdk` `^0.10.0`. The release notes are at [v0.10.0](https://github.com/qorechain/qorechain-rdk/releases/tag/v0.10.0).

## Register the key first, with a proof of possession {#registration}

From v3.3.0 an account without a post-quantum key may send one thing only: `MsgRegisterPQCKeyV2`, which carries a proof of possession (the key's own signature over the chain id and the account). Every other message from that account is refused until the key is registered. The kits do this for you: when the account has no key on chain, they build the registration with its proof and send it in a transaction of its own, then send your first real transaction. A key that is already registered is used as it is.

The key-registration guide has the full flow, the proof format and the walkthroughs per error: [Key registration](/developer-guide/key-registration). The signing rules are in [Post-quantum signing](/developer-guide/post-quantum-signing).

Refusals you may meet, with the exact meaning:

| Code | Meaning | What to do |
| --- | --- | --- |
| pqc 231 | The proof of possession is missing or does not verify. A missing proof is refused in CheckTx with no fee charged; an invalid proof that reaches a block costs the fee. | Sign the proof with the key being registered, over the chain id and the account. |
| pqc 8 | The account has no post-quantum key yet, so it may send only its key registration (the chain says "classical fallback not allowed"). Refused before inclusion, no fee. | Register the key first. |
| pqc 20 | The account has a key, so every transaction needs the hybrid signature (the chain says "hybrid PQC signature required"). Refused before inclusion, no fee. | Sign with both the post-quantum and the classical key. |
| sdk 13 | The fee is below the minimum gas price of 0.1 uqor per gas. Refused before inclusion, nothing charged. | Raise the fee, or let the kit price it. |
| pqc 7 | The key is already registered. Accepted when the key on chain is the account's own; otherwise use `MsgRotatePQCKey`. | Nothing, or rotate on purpose. |

Every kit decodes a refusal at simulation into a code, a kind, a message and a hint. Nothing is sent when simulation is refused.

## Default fees {#fees}

The chain enforces a minimum gas price of 0.1 uqor per gas. It is a node setting on both networks. On the testnet, `GET https://api-testnet.qore.host/cosmos/base/node/v1beta1/config` returned `minimum_gas_price` `0.100000000000000000uqor` on 21 December 2026. Read it from the node you use instead of hard-coding it.

When a call names no fee, all five kits do the same:

1. Simulate the transaction.
2. Pay the estimated gas multiplied by 1.4, at the minimum gas price.
3. If the node gives no estimate, fall back to 200000 gas. This is often too little (a hybrid deposit needs more), so the transaction runs out of gas and the fee is still paid. Name a fee yourself when simulation is not available.

In TypeScript this is `fee: "auto"`, and it is the default. Python, Go, Rust and Java gained the same behaviour in 0.10.0. You can still pass a fee of your own.

The rollup module has its own parameters, which are public. Read them live: `GET https://api-testnet.qore.host/qorechain/rdk/v1/params`. They include the posted-data fee per byte, the minimum submitter bond and the batch reward settings below.

## Batch rewards for based rollups {#batch-rewards}

A based rollup is one where the chain orders the transactions (see [RDK on v3.2.8](/rollups/rdk-v328)). From v3.3.0 such a rollup holds part of the data fee of every post for the batches that consume it. The prover share goes to a prover on a zk rollup. The proposer share goes to the proposer on any other rollup.

On the testnet, `GET /qorechain/rdk/v1/params` returned this on 21 December 2026:

| Parameter | Value read | Meaning |
| --- | --- | --- |
| `prover_reward_bps` | 1000 | Prover share, in basis points (10%). |
| `proposer_reward_bps` | 1000 | Proposer share, in basis points (10%). |
| `batch_rewards_off` | false | Rewards are enabled. |
| `batch_reward_commit_ttl_blocks` | 1200 | Blocks before a commitment expires. |

Do not hard-code these. Read them from the node you use. If `batch_rewards_off` is true, the chain refuses reward messages with rdk 56.

### How it works {#batch-rewards-flow}

1. **Commit.** The account that wants to be paid sends `MsgCommitBatchReward`, with a commitment over the chain id, the full content of the batch and its own address.
2. **Submit.** In a later block, the batch is submitted with `reward_to` set to that account. The chain checks the commitment against the batch as submitted.
3. **Get paid.** When the batch is final, the reward goes to `reward_to`.
4. **Claim, if needed.** A batch submitted without `reward_to` is claimed once, after it is final, with `MsgClaimBatchReward` by the committed account.

Two rules apply to the commitment at the same time:

* it must name a batch index from the next one up to 15 ahead (next to next+15);
* it expires after `batch_reward_commit_ttl_blocks` blocks, read from the params. Expired commitments are pruned a few per block.

Because the commitment covers the batch content, nobody can copy a batch that is waiting in the mempool and take its reward. A batch that nobody committed to settles as usual and pays nobody.

| Code | Meaning | What to do |
| --- | --- | --- |
| rdk 56 | Batch rewards are not enabled at this height. | Wait for the network to enable them. |
| rdk 57 | Invalid batch reward commitment. | Commit in an earlier block, to an index at most 15 ahead, to the batch exactly as it will be submitted. |
| rdk 58 | The reward cannot be claimed, because the payee was bound at submission and the batch is final. | Only the committed account claims, once, and only when the submission did not name a payee. |

## Minimal examples {#examples}

These show the shape of a call with the 0.10.0 kits. The same flow was run on the testnet on 20 December 2026 with the 0.10.0 build in all five languages (see [Run on the testnet](#evidence)).

TypeScript, key registration with its proof first, then a batch with `rewardTo`:

```ts
import { createRdkClient, signerFromEnv, pqcKeypairFromEnv } from "@qorechain/rdk";

const rdk = createRdkClient({ network: "testnet" });
const signer = (await signerFromEnv())!;                 // QORE_MNEMONIC
const [{ address }] = await signer.getAccounts();
const pqc = (await pqcKeypairFromEnv(rdk, address))!;    // the key on chain, or a new one
const tx = await rdk.connectTx(signer, {
  pqcKeypair: pqc.keypair,
  includePqcPublicKey: pqc.includePqcPublicKey,          // true: registration with proof goes first
});

const batch = { rollupId, batchIndex, stateRoot, prevStateRoot, txCount, dataHash, inboxEnd, anchorSignature };
await tx.commitBatchReward({ batch });                    // block N
await tx.submitBatch({ ...batch, rewardTo: tx.address }); // block N+1 or later; paid at finality
// Without rewardTo, the committer claims once the batch is final:
await tx.claimBatchReward({ rollupId, batchIndex });
```

Python:

```python
from qorrdk import create_rdk_client, pqc_keypair_from_env, signer_from_env
from qorrdk.tx.messages import commit_batch_reward_msg, claim_batch_reward_msg

client = create_rdk_client(network="testnet")
signer = signer_from_env()
pqc = pqc_keypair_from_env(client, signer.address)
tx = client.connect_tx(signer, pqc_keypair=pqc.keypair,
                       include_pqc_public_key=pqc.include_pqc_public_key)

tx.broadcast_messages([commit_batch_reward_msg(committer=tx.address, chain_id="qorechain-diana", batch=batch)])
batch.reward_to = tx.address
tx.submit_batch(batch)            # a later block; paid at finality
# or, without reward_to, once final:
tx.broadcast_messages([claim_batch_reward_msg(claimer=tx.address, rollup_id=batch.rollup_id, batch_index=batch.batch_index)])
```

Keep the mnemonic and the post-quantum key in environment variables or a key store, never in the source file.

## Cross-VM calls with a callback {#callback}

A contract that must be called back after a cross-VM call uses `executeCrossVMCallWithCallback(uint8,string,bytes)` (selector `0xe152b7a0`) instead of the plain `executeCrossVMCall`. The arguments and the answer are the same. Such a contract must be written to be reentered. The plain call is unchanged. In TypeScript, encode it with `encodeCrossVmCalldata({ ..., callback: true })`. Never set bit 0x80 on the target VM to ask for a callback: the chain refuses that target.

Where it is live: on the testnet now. On mainnet it is built into v3.3.0, opening on mainnet step by step through governance. The full contract guide, with a transaction that was run, is [Cross-VM calls with a callback](/developer-guide/cross-vm-callback). The RDK helpers for plain calls are on [Multi-VM](/rollups/multi-vm).

## Also in 0.10.0 {#also}

* **Safe resend** after an unknown broadcast outcome (`checkBeforeResend`): the kit looks the transaction up before it sends again.
* **Rollup creation burn**: the kit reads the burn event in both forms. From mainnet height 4,881,500 the event carries `rollup_id`; older blocks do not.
* **Settlement receipts** for batches that are not final yet. See [Settlement receipts](/rollups/settlement-receipts).

## Run on the testnet {#evidence}

On the testnet `qorechain-diana`, 20 December 2026, the key registration with proof was run in all five languages with the 0.10.0 build. Registration and first deposit each returned code 0 (hash prefix and suffix, block height):

| Language | Registration | Deposit |
| --- | --- | --- |
| TypeScript | 209DCA6B…F0A1 @12,210,346 | 554F5BD9…A466 @12,210,349 |
| Python | 5E093B43…DFFB3 @12,210,464 | 57052054…1735 @12,210,560 |
| Go | DB9F1EA8…4585 @12,210,641 | 6BD1F3D6…7F97 @12,210,642 |
| Rust | 291AD2D4…394D @12,210,737 | A0916C6B…FFE0 @12,210,738 |
| Java | A56F281E…112C @12,210,797 | 517F4C7C…A5C5 @12,210,799 |

A batch with `reward_to` was committed (E10FF1E3…5826 @12,210,203) and submitted (B432759C…8408 @12,210,207), with a reward claim of 7577 uqor. The rollup creation burn (7D7AFC7B…8DEC @12,210,182) carries `rollup_id`. The Java run used the 0.10.0 build; the Maven Central release follows in early January.

## Limits {#limits}

* Java on Maven Central stays at 0.9.1 until early January. Check the registry before you rely on a version.
* Batch rewards depend on the rollup being based, and on the network having them enabled (`batch_rewards_off` false).
* Cross-VM calls are not open on mainnet yet.
