---
slug: /developer-guide/quantum-vault-cli
title: "Quantum Vault: CLI Walkthrough and Reference"
sidebar_label: Quantum Vault CLI
---

# Quantum Vault: CLI Walkthrough and Reference {#top}

A Quantum Vault holds coins behind a delay. Every withdrawal is a request that waits the delay you chose, and in that time you (or a watchtower) can see it and stop it. A second key, kept offline, can sweep the vault to a fixed address at once. This page is the command-line guide: every command, in the order of a vault's life, then the queries, REST routes, messages, events, error codes, the digest format, a watchtower script and a troubleshooting table.

For what a vault is, what it protects against and what it does not, read the concept page first: [Quantum Vault](/user-guide/quantum-vault).

:::note Where it is live
- **Testnet `qorechain-diana`:** live now. Vault creation is open (opened by a governance vote on the testnet). Delays are real time, at least 1 hour.
- **Mainnet `qorechain-vladi`:** built into v3.3.0, opening on mainnet step by step through governance. At the upgrade, vault creation stays closed until a separate governance vote switches it on.
:::

:::caution Limits, stated plainly
- Coins are not protected after they leave QoreChain. A withdrawal to an address you do not control, or onward to another chain, is final once executed.
- Losing both the owner key and the recovery key loses access to the vault.
- The vault has had internal reviews only. There is no external audit yet.
- It is not insurance, and it is not a custody service: you hold the keys.
:::

## How this page was tested {#how-tested}

- **Testnet `qorechain-diana`, 20 December 2026:** a full vault lifecycle was run with real delays (1 hour for `delay_seconds` and `allowlist_delay_seconds`). Transaction hashes and heights are in [the testnet run](#testnet-run). The commands behave the same on mainnet once creation is open there.
- **Local devnet** (v3.3.0 build, 60 second minimum delay, chain id `qorechain-vault330dev`): the same commands, plus owner rotation start and cancel, run fast. Outputs marked "devnet" below come from it.
- Not exercised: the second factor key path, the guardian commands, and a completed owner rotation (the wait is 7 days or more on the live networks). These are described from the command help and the message definitions.

## Before you start {#before}

1. Use the release `qorechaind` binary (it has the post-quantum signer). A build from the public source cannot sign the hybrid signature. See [Post-Quantum Signing](/developer-guide/post-quantum-signing).
2. Register your post-quantum key once: [Key Registration](/developer-guide/key-registration). Without it, no vault message is accepted.
3. Fund the account with QOR. Creating a vault and each withdrawal request charge a fee set by governance, paid in QOR. Read the current values from `query qvault params` (field `tiers`) before you start; this page does not repeat them.

### Signing: every vault transaction is hybrid {#signing}

Build the transaction with `--generate-only`, then sign it with `tx pqc cosign`. The pattern used for every command below:

```bash
CHAIN=qorechain-diana
NODE=https://rpc-testnet.qore.host:443

qorechaind tx qvault <command> <args> \
  --from mykey --chain-id $CHAIN --node $NODE \
  --fees 60000uqor --gas 600000 --generate-only > tx.json

qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqc \
  --chain-id $CHAIN --node $NODE -y -b sync -o json
```

Observed gas for a vault message was roughly 150,000 to 225,000, so `--gas 600000` leaves room. The fee floor is 0.1 uqor per unit of gas.

With `-b sync`, `code 0` only means the transaction was received. `qorechaind query tx <hash> --node $NODE` shows the result.

In the rest of this page, `SIGN` means those two steps. Commands that need no signature of your account (the `query` commands, `slhdsa-keygen`, `slhdsa-sign`) are plain.

:::note SDK
The TypeScript SDK (`@qorechain/sdk` 0.16.1) has no Quantum Vault messages yet, and `@qorechain/pqc` 0.2.5 has no vault digest helper. Use the CLI or REST as shown here.
:::

Queries use `--node` (not `--chain-id`):

```bash
qorechaind query qvault params --node https://rpc-testnet.qore.host:443
```

## 1. Make the recovery key (offline) {#recovery-key}

The recovery key is an SLH-DSA-SHA2-128s key (FIPS 205). Make it on a machine you trust, ideally offline, and back it up before you create the vault.

:::caution
A recovery key file on the same computer as the wallet gives a thief both keys. For real use the recovery key belongs offline.
:::

```bash
qorechaind tx qvault slhdsa-keygen recovery.key
# public_key_hex: 75597d4b0149fd3af31881706490bbd4b0a542cfcd2413a3c1f5ec2129de8e42
```

The command writes the key pair to `recovery.key` (mode 0600, 255 bytes in this build) and prints only the public key: 32 bytes, 64 hex characters. The file holds the secret. Never upload it and never paste it anywhere. If you want a second factor key, make a second, different file the same way.

## 2. The policy file and create-vault {#create}

A vault is created from a policy in protobuf JSON. Keys are base64. 64-bit integers are strings.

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

Turn the recovery public key hex into base64 with:

```bash
python3 -c "import base64,sys;print(base64.b64encode(bytes.fromhex(sys.argv[1])).decode())" <pubkey-hex>
```

### Policy fields {#policy-fields}

| Field | Type | Meaning |
| --- | --- | --- |
| `allowed_denoms` | list of strings | What the vault accepts and releases. Empty: any denom the module accepts. |
| `delay_seconds` | int64 string | How long an ordinary withdrawal waits. |
| `allowlist` | list of addresses | Address book. Withdrawals to these addresses wait `allowlist_delay_seconds` instead. |
| `allowlist_delay_seconds` | int64 string | Required even when `allowlist` is empty. Must be from the module's minimum delay up to `delay_seconds`. |
| `daily_limits` | list of coins | Cap on what leaves per denom in a 24 hour window, counted when a withdrawal executes. A denom not listed has no limit. |
| `second_factor_mode` | enum | `SECOND_FACTOR_OFF`, `SECOND_FACTOR_ABOVE_THRESHOLD` or `SECOND_FACTOR_ALWAYS`. |
| `second_factor_thresholds` | list of coins | For the above-threshold mode: a withdrawal of more than the threshold of a denom, or of any amount of a denom not listed, needs the second factor. |
| `second_factor_pubkey` | base64 bytes | SLH-DSA-SHA2-128s public key (32 bytes), different from the recovery key. Required unless the mode is off. |
| `recovery_pubkey` | base64 bytes | SLH-DSA-SHA2-128s public key (32 bytes), kept offline. |
| `recovery_address` | address | The only place a recovery sweep can send to. |
| `owner_rotation_delay_seconds` | int64 string | How long an owner rotation waits. Must be at least `delay_seconds` plus 86,400, and at least the module minimum. |
| `depositors` | list of addresses | Who may deposit besides the owner. Empty: the owner only. Adding one is a loosening. |

Rules checked on creation (the three failures below were produced on the devnet):

- `allowlist_delay_seconds` out of range, or missing: `invalid vault policy: allowlist delay must be 60..delay seconds` (60 is the devnet minimum; on the testnet the text shows 3600).
- A second factor mode without a second factor key: `invalid vault policy: a second factor mode needs a second factor key`.
- A rotation delay below the withdrawal delay plus one day: `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds`.

On this build, these policy failures come back as code 1 with that text (not as the registered code 7).

The wallet at `recovery_address` needs its own post-quantum key to move anything it receives. Make that key from its recovery phrase with `tx pqc recover-key` (the phrase is read from stdin), not with `tx pqc gen-key`. `gen-key` makes a random key that exists only in its file, so the wallet could not be restored from its phrase and swept coins would be stuck.

```bash
qorechaind tx pqc recover-key <name> <recovery-address> < mnemonic.txt
```

Delete `mnemonic.txt` afterwards. Then register the key if the account has none yet (see [Key Registration](/developer-guide/key-registration)).

### Create {#create-command}

```bash
# tier: personal, business or institutional
SIGN qvault create-vault personal policy.json --fee-denom uqor --label savings
```

Result: code 0, and a `qvault_created` event. Read the id back:

```bash
qorechaind query qvault vaults-by-owner <your-address> --node $NODE -o json
```

A new vault has `status: VAULT_STATUS_ACTIVE`, `nonce: 0`, `recovery_nonce: 0`, empty `balance`. Limits per owner: 20 vaults.

## 3. Deposit {#deposit}

```bash
SIGN qvault deposit 1 5000000000uqor
```

Only the owner or a listed depositor can deposit. A third party is refused with code 33 (devnet run: `only the owner or a depositor listed in the policy may deposit`). A plain bank transfer to the vault module address is refused by the chain; only `deposit` puts coins in a vault.

## 4. Request a withdrawal {#request-withdrawal}

```bash
SIGN qvault request-withdrawal 1 1000000000uqor <destination> --fee-denom uqor
```

If the policy asks for the second factor, add `--second-factor-sig sf.sig` (see [digests](#digest)).

The request does not move coins. It creates a pending item. Read it:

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

**Pending ids are global across all vaults**, not numbered per vault: the first item of a new vault on the testnet had id 28. Always take the id from `query qvault pending`. `executable_at` is a Unix time in seconds. `executable_height` is a block height. **Both must have passed** before the item executes. The height rule is the delay divided by a per-block time floor (5 seconds by default, `seconds_per_block_floor` in the params), so a chain that runs fast cannot shorten the wait.

## 5. Execute (anyone can) {#execute}

```bash
SIGN qvault execute 1 1        # vault id, pending id
```

Before the item has matured, this is refused with code 12 (devnet run):

```text
code 12 codespace qvault: matures at 1797806272 (height 106): pending item has not matured
```

After both `executable_at` and `executable_height` have passed, any account can execute. The coins go to the destination. A later `query qvault vault 1` shows the balance reduced. Both the id and the vault id must match: a wrong pair gives code 11. Anyone being able to execute is deliberate: a watchtower can do the final step for you.

## 6. Cancel {#cancel}

The owner cancels with the owner key:

```bash
SIGN qvault cancel 1 2           # vault id, pending id
```

Anyone can cancel with a recovery signature. Get the digest, sign it offline, then submit with any account:

```bash
qorechaind query qvault digest 1 cancel --pending-id 3 --recovery-key --node $NODE
# digest_hex: e57dd6d7d75b176e3755e02134b2289542b045f9c6d4a2e44f22a3f72d1f71f8
# nonce: 0
# signer_key: recovery
# chain_id: qorechain-vault330dev

qorechaind tx qvault slhdsa-sign recovery.key e57dd6d7...71f8 cancel.sig   # offline
SIGN qvault cancel 1 3 --recovery-sig cancel.sig
```

After it, `query qvault vault 1` shows `recovery_nonce: 1`. A signature is single use. Submitting it again fails (in the devnet run the item was already gone: code 11, `pending item not found`).

## 7. Freeze and unfreeze {#freeze}

```bash
SIGN qvault freeze 1
```

A frozen vault (`VAULT_STATUS_FROZEN`) executes nothing. A new withdrawal request while frozen is refused with code 10 (`the vault is frozen: vault status does not allow this action`).

There are two ways out:

```bash
# a) the owner: becomes a pending item of kind PENDING_KIND_UNFREEZE and waits the delay
SIGN qvault unfreeze 1
SIGN qvault execute 1 <pending-id>      # after it matures; refused with code 12 before

# b) the recovery key: at once
qorechaind query qvault digest 1 unfreeze --recovery-key --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> unfreeze.sig
SIGN qvault unfreeze 1 --recovery-sig unfreeze.sig
```

Both paths were run on the devnet: after (a) the status returned to `VAULT_STATUS_ACTIVE` when the item executed, after (b) at once.

## 8. Update the policy {#update-policy}

```bash
SIGN qvault update-policy 1 policy-new.json --fee-denom uqor
```

- **Tightening applies at once.** For example, a longer withdrawal delay. The devnet run raised the delay from 60 to 120 seconds, with the rotation delay raised to keep the one-day rule, and the next `query qvault vault 1` showed the new values.
- **Loosening waits.** Lowering the delay back created a pending item of kind `PENDING_KIND_POLICY_CHANGE`. It executed only after the delay in force (the old, longer one) had passed: an early `execute` gave code 12, the matured one worked. The delay in force always applies, counted from the request.
- Adding a depositor is a loosening. A second factor change needs the second factor signature (`--second-factor-sig`) when the vault has that key.

## 9. Owner rotation {#rotate-owner}

A rotation moves the vault to a new owner. It is started with the **recovery key**, not the owner key, and it waits the policy's `owner_rotation_delay_seconds` (at least 7 days on the live networks; always at least the withdrawal delay plus one day).

```bash
qorechaind query qvault digest 1 rotate-owner --new-owner <new-owner> --node $NODE
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> rotate.sig
SIGN qvault rotate-owner 1 <new-owner> rotate.sig
```

The current owner can stop it while it waits, with the owner key alone (or with the second factor when the vault has one): `SIGN qvault cancel 1 <pending-id>`. If an owner withdrawal that matured no later than the rotation is still pending, the rotation is refused with code 34 until that withdrawal is executed.

On the devnet (rotation delay 86,460 seconds) the start and the owner's cancel were run: the pending item had kind `PENDING_KIND_OWNER_ROTATION` and `executable_at` about 86,400 seconds ahead. The completed rotation (a wait of 7 days or more on the live networks) was not run on the testnet; it is described here from the command help.

## 10. Recover (sweep everything now) {#recover}

The recovery key sweeps every coin in the vault to `recovery_address` at once and cancels everything pending. Use it when the owner key may be compromised.

Before you sweep, check that the wallet at `recovery_address` has a post-quantum key you can restore from its phrase: see [policy fields](#policy-fields).

```bash
qorechaind query qvault digest 1 recover --node $NODE
# digest_hex: a7ae284c50189535d7af51b8af3ec0fed04d796870fa9fbdb8cc75cf0688b0f8
# nonce: 3
# signer_key: recovery

qorechaind tx qvault slhdsa-sign recovery.key a7ae28...b0f8 recover.sig   # offline
ls -l recover.sig        # 15,712 bytes (the signature is 7,856 bytes, written as hex)
SIGN qvault recover 1 recover.sig
```

Any account can submit the transaction; the signature is what authorises it. On the devnet the vault balance went to `[]`, the recovery address received the whole balance, `recovery_nonce` moved from 3 to 4, and a `qvault_recover_sweep` event was emitted. Submitting the same signature again failed with code 8, `recovery signature does not verify: invalid SLH-DSA signature`.

Recovery signatures can be made in advance and stored: they bind the vault's `recovery_nonce`, and nothing the owner key alone does changes that nonce. The signature stays valid until a recovery-key signature is consumed.

## 11. Settle fees and close {#settle-close}

A vault is charged the fees that governance sets. These two commands were run on the devnet; amounts are not shown here (read the parameters for them).

```bash
SIGN qvault settle-fees 1 --pay-owed --fee-denom uqor
SIGN qvault close 1
```

- `settle-fees` accrues and charges the fee. With `--pay-owed` it also pays from your account what the vault still owes.
- `close` works only on an empty vault with nothing pending. On a vault with coins it is refused with code 27 (`vault is not empty or has pending items`). On an empty vault that still owes fees it is refused with code 22 and the message tells you to run `settle-fees --pay-owed` first. After that, `close` succeeded and the status became `VAULT_STATUS_CLOSED`.
- Deposits are refused with code 22 while a vault's owed fees are past the grace period.

## 12. Queries {#queries}

All take `--node` and `-o json`.

| Command | Returns |
| --- | --- |
| `query qvault params` | Module parameters, whether the module is on, the active delay extension |
| `query qvault vault 1` | One vault with its policy, status, balance, `nonce`, `recovery_nonce`, `pending_count` |
| `query qvault vaults-by-owner ADDRESS` | The owner's vaults (`--limit`, `--page`, `--page-key`) |
| `query qvault pending 1` | Pending items of a vault |
| `query qvault maturing` | Pending items of every vault, oldest maturity first (`--before UNIX_TIME`, `--limit`). The watchtower's feed |
| `query qvault digest 1 ACTION` | The 32 bytes an SLH-DSA key signs (see [the digest](#digest)) |
| `query qvault total-held` | What all vaults hold together, its reference value and the global cap |

Fields of `params` that matter to a client (testnet, read 20 December 2026): `creation_enabled`, `requests_paused`, `pq_only_emergency`, `min_delay_seconds` 3600, `max_delay_seconds` 2592000 (30 days), `default_delay_seconds` 172800 (2 days), `min_owner_rotation_delay_seconds` 604800 (7 days), `max_vaults_per_owner` 20, `max_pending_per_vault` 16, `max_denoms_per_vault` 32, `accepted_denom_prefixes` `uqor`, `ibc/`, `qcb/`, `erc20:`. A denom is also accepted only when governance has set a reference price for it; at that date only `uqor` had one.

## 13. REST routes {#rest}

Every route below returned data on the testnet REST (`https://api-testnet.qore.host`) on 20 December 2026.

| Route | Same as |
| --- | --- |
| `GET /qorechain/qvault/v1/params` | `query qvault params` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}` | `query qvault vault` |
| `GET /qorechain/qvault/v1/owners/{owner}/vaults` | `query qvault vaults-by-owner` |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/pending` | `query qvault pending` |
| `GET /qorechain/qvault/v1/maturing` | `query qvault maturing` (paging: `pagination.limit`, `pagination.key`) |
| `GET /qorechain/qvault/v1/vaults/{vault_id}/digest` | `query qvault digest` |
| `GET /qorechain/qvault/v1/total_held` | `query qvault total-held` |

The digest route takes the action as its **number**, plus `recovery_key=true` where it applies, and returns the digest in base64:

```bash
curl -s "https://api-testnet.qore.host/qorechain/qvault/v1/vaults/1/digest?action=4&recovery_key=true"
# {"digest":"QsOi5//YX5SeFzSv+enSrSwd+J5LvXtOafkoOn9A0FQ=","nonce":"1","chain_id":"qorechain-diana","signer_key":"recovery"}
```

Other query parameters: `amount`, `destination` (withdrawal), `pending_id` (cancel), `new_owner` (rotation), `policy_json` (policy change). The base64 above decodes to the same hex the CLI printed for the same request. Action numbers:

| Number | Action | CLI name |
| --- | --- | --- |
| 1 | `ACTION_REQUEST_WITHDRAWAL` | `request-withdrawal` |
| 2 | `ACTION_UPDATE_POLICY` | `update-policy` |
| 3 | `ACTION_CANCEL` | `cancel` |
| 4 | `ACTION_FREEZE` | `freeze` |
| 5 | `ACTION_UNFREEZE` | `unfreeze` |
| 6 | `ACTION_RECOVER_SWEEP` | `recover` |
| 7 | `ACTION_ROTATE_OWNER` | `rotate-owner` |
| 8 | `ACTION_CLOSE` | `close` |

## 14. The digest {#digest}

An SLH-DSA key never signs a transaction. It signs a 32-byte digest that the chain computes for one action on one vault at one nonce. Get it from the `digest` query, sign it, and pass the signature file to the command.

- **Which key.** `signer_key` in the answer says whether the digest is for the `recovery` key or the `second-factor` key. For `cancel`, `freeze` and `unfreeze`, add `--recovery-key` (REST: `recovery_key=true`) for the recovery key; without it you get the second factor digest. `recover` and `rotate-owner` always use the recovery key.
- **What it binds.** The digest is SHA-256 over: a fixed domain string, the chain id, the key role, the vault id, the key's nonce, the action number and the action's payload (amount and destination for a withdrawal, the pending id for a cancel, the new owner for a rotation, the new policy for a policy change). Each variable part is length-prefixed. Because chain id, role, vault, nonce and action are all inside, a signature for one action, vault, chain or key is never valid for another.
- **Nonces.** The recovery key has its own counter, `recovery_nonce`. The second factor key has `nonce`. A counter moves only when a signature of that key is used. Actions that use the owner key alone move neither, so they cannot invalidate a stored signature.
- **Use the query.** The payload encodings are the chain's job. Compute the digest with the query, and check that `chain_id` in the answer is the network you mean to send to.
- **The signature.** SLH-DSA-SHA2-128s, pure mode, empty context. Public key 32 bytes, signature 7,856 bytes. `slhdsa-sign` writes the signature as hex: a file of 15,712 characters.

```bash
qorechaind tx qvault slhdsa-sign recovery.key <digest-hex> sig.hex
```

## 15. Messages and events {#messages-events}

Message type URLs have the prefix `/qorechain.qvault.v1.`:

| Message | Sent by | CLI |
| --- | --- | --- |
| `MsgCreateVault` | owner | `create-vault` |
| `MsgDeposit` | owner or listed depositor | `deposit` |
| `MsgRequestWithdrawal` | owner | `request-withdrawal` |
| `MsgExecutePending` | anyone | `execute` |
| `MsgCancelPending` | owner, or anyone with a recovery signature | `cancel` |
| `MsgFreeze` | owner, or anyone with a recovery signature | `freeze` |
| `MsgUnfreeze` | owner (waits), or anyone with a recovery signature (at once) | `unfreeze` |
| `MsgRecoverSweep` | anyone with a recovery signature | `recover` |
| `MsgRotateOwner` | anyone with a recovery signature | `rotate-owner` |
| `MsgUpdatePolicy` | owner | `update-policy` |
| `MsgSettleFees` | anyone | `settle-fees` |
| `MsgCloseVault` | owner | `close` |

Owner actions count only as top-level messages of a transaction. Sent through authz, a contract, a cross-VM call or a group proposal, they are refused (code 6). Governance has messages for parameters and for delaying pending items; none of them can move, unlock or redirect a vault's coins.

Events (type, then main attributes). Every pending item carries its vault, id, kind and maturity, so a watchtower can work from events alone.

| Event | Emitted when |
| --- | --- |
| `qvault_created` | A vault is created (`vault_id`, `owner`, `tier`) |
| `qvault_deposit` | A deposit |
| `qvault_pending_created` | A request waits (`vault_id`, `pending_id`, `kind`, `amount`, `destination`, `executable_at`, `executable_height`, `requested_by`) |
| `qvault_pending_executed` | A pending item executed (`vault_id`, `pending_id`, `kind`, `amount`, `signer`) |
| `qvault_pending_cancelled` | A pending item cancelled (`cancel_reason`) |
| `qvault_frozen`, `qvault_unfrozen` | Status changes |
| `qvault_recover_sweep` | A sweep (`vault_id`, `amount`, `recovery_address`, `signer`) |
| `qvault_policy_updated` | A policy change applied (`applied`) |
| `qvault_fees_charged` | A fee was charged to the vault |
| `qvault_closed` | A vault was closed |
| `qvault_params_updated`, `qvault_emergency_tripped`, `qvault_delays_extended` | Governance and guardian events |

Search a transaction's events with, for example, `query txs --query "message.action='/qorechain.qvault.v1.MsgExecutePending'"` (this form was used on the devnet).

## 16. Error codes {#errors}

The codespace is `qvault`. Codes are never renumbered. Rows marked "seen" were produced in the runs for this page.

| Code | Meaning | Seen |
| --- | --- | --- |
| 2 | Quantum vault is not enabled | |
| 3 | Vault creation is disabled | |
| 4 | Vault not found | yes |
| 5 | Not authorized for this vault | yes (a stranger cancelling) |
| 6 | Owner actions must be a transaction's own top-level messages | |
| 7 | Invalid vault policy (this build returned code 1 with the same text) | code 1 |
| 8 | Invalid SLH-DSA signature | yes (replayed recovery signature) |
| 9 | Second factor signature required | |
| 10 | Vault status does not allow this action | yes (request while frozen) |
| 11 | Pending item not found | yes |
| 12 | Pending item has not matured | yes |
| 13 | Too many pending items for this vault | |
| 14 | Too many vaults for this owner | |
| 15 | Denom not accepted by the vault | yes |
| 16 | Vault cap reached | |
| 17 | Global vault cap reached | |
| 18 | Insufficient vault balance | yes |
| 19 | Daily limit reached | |
| 20 | New vault requests are paused | |
| 21 | Fee denom not accepted | |
| 22 | Vault fees are overdue; deposits are refused until paid (also stops `close`) | yes |
| 23 | Invalid vault params | |
| 24 | Governance authority required | |
| 25 | Guardian required | |
| 26 | Incident id already used | |
| 27 | Vault is not empty or has pending items | yes |
| 28 | Quantum emergency: an SLH-DSA signature is required | |
| 29 | Invalid vault request | |
| 30 | Too many denoms in the vault | |
| 31 | Transfer to or from the vault module account outside the vault module | |
| 32 | Address cannot receive vault coins (module or blocked account) | |
| 33 | Only the owner or a listed depositor may deposit | yes |
| 34 | An owner withdrawal that matured no later than this rotation is still pending | |
| 35 | The quantum emergency is already on | |
| 36 | A guardian-started emergency ended recently | |

## 17. A watchtower {#watchtower}

A watchtower watches your vaults and tells you when something is waiting, so you can cancel or freeze. This script uses only the REST routes above and the Python standard library. It reads the `maturing` feed, keeps the items of your own vaults, and alerts twice per item: when it first appears and when it has matured. Replace `alert()` with a message to your phone, chat or mail.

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

Run it:

```bash
python3 watchtower.py https://api-testnet.qore.host <your-address> 30
```

Devnet run (poll every 5 seconds, a 50 QOR withdrawal requested with a 60 second delay):

```text
00:46:39 ALERT NEW vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1..., matures in 58 s
00:47:39 ALERT MATURED vault 2 item 7 PENDING_KIND_WITHDRAWAL requested_by qor1... amount 50000000uqor to qor1...: cancel or freeze now if this is not yours
```

Against the testnet, the same script ran cleanly for an address with no vaults (no alerts, no errors). Notes:

- The alert is a prompt for you to act. Cancelling or freezing needs your owner key (or a stored recovery signature), so keep a way to sign quickly.
- If you also want the tower to execute matured items, add a call to `qorechaind tx qvault execute` from a funded account. Execution is open to anyone.
- A pending item with a long delay gives a long warning. Poll often enough for your shortest delay.

## 18. What differs between the testnet and a local devnet {#live-vs-local}

| | Testnet (live) | Local devnet |
| --- | --- | --- |
| Minimum delay | 3,600 seconds | 60 seconds |
| Minimum owner rotation delay | 604,800 seconds | 60 seconds |
| Default delay | 172,800 seconds | 120 seconds |
| Chain id in digests | `qorechain-diana` | `qorechain-vault330dev` |
| Pending item ids | Global across vaults (first item of the run: 28) | Also global (they looked per vault only because it was the first vault) |
| Blocks | About 5 seconds each; `executable_height` was about 704 blocks after the request for a 3,600 second delay | Faster blocks |
| Creation fee | A creation fee set by governance, paid in QOR | Same rule |
| Policy errors | Code 1 with the text `invalid vault policy: ...` on the devnet build; not re-tested on the testnet | Code 1 |

On mainnet the same parameters apply once creation is opened by governance. Re-read `query qvault params` for the network you use; do not rely on the numbers in this table.

## 19. The testnet run {#testnet-run}

One vault (id 6, Personal tier, owner a test account, recovery address a second test account), policy: `delay_seconds` 3600, `allowlist_delay_seconds` 3600, `owner_rotation_delay_seconds` 604800, second factor off. Run on 20 December 2026. Hashes are full; heights are the block heights.

| Step | Height | Code | Transaction hash |
| --- | --- | --- | --- |
| `create-vault personal policy.json` | 12210906 | 0 | `5361B4BED7814F34EA95F2D64D474C986F5A7331D6363D70B0BCDFD85B49795D` |
| `deposit 6 20000000uqor` | 12210919 | 0 | `7060C62222F8B6B24AA14DE1E3B94CF6A707AE2A6F07B6ECDB8A726B47370DF1` |
| `request-withdrawal` (item 28, 5 QOR) | 12210922 | 0 | `9EF2E9E7A639C1247E4FE5F8FE229DA6542394A827028F2FC3C5423DAED14B19` |
| `request-withdrawal` (item 29) | 12210926 | 0 | `2952511598FDAC7D49F93375F25DCBC137DC25515ED3D90A73F8DC9F1B01EB53` |
| `request-withdrawal` (item 30) | 12210929 | 0 | `6E4157ECBB2CB8C35D02DB67CA7DF896228C20025C134EC8AA838392C1C33BE9` |
| `execute 6 1` (wrong item id) | 12210934 | 11 | `032677B904951712B28366E904985247859627D0876822FE20F0137475BC3311` |
| `update-policy` tighten (add a daily limit): applied at once | 12210946 | 0 | `95E20C4338DD9ED4BD6D38A73C73981D1EB4EDEAD2DF206138D364623D4A1AE7` |
| `update-policy` loosen (remove it): item 31 waits | 12210950 | 0 | `2B907C5312D11D364ACDAEE7234199957734E873E07ADD1BB95F4A4E6A20F5FA` |
| `freeze 6` | 12210954 | 0 | `A6C4029A72FAE7D1FBB29B1E70C0BADA220F44CC1876FBD5A35994E748585E0F` |
| `request-withdrawal` while frozen | 12210958 | 10 | `F5C0B7E6B4D5CF33A425B77C22D3A40F3DE6E385E1058A57767225A4825E365F` |
| `unfreeze 6 --recovery-sig`: at once | 12210961 | 0 | `A4FF9F973D75945B8761F161C96F38F4727C3E99D8BD2CA3F2AF7134733A903E` |
| `freeze 6` again | 12210965 | 0 | `BE4C4EE21B30FFEAA6FB47103CCC665A07B089BF75C019D962B34B2F2FDA3E97` |
| `unfreeze 6` by the owner (item 32 waits) | 12210968 | 0 | `175E104E7845DD2071457DB62C417F3C66EE383E22D6D202DB862E4615C374E5` |
| `execute 6 28` too early | 12210977 | 12 | `04C19E156305ED18F9A962FBDE6A7BD43D515BC5290EED714F62657B0EAD2037` |
| `cancel 6 29` by the owner | 12210980 | 0 | `ECED04A7635840B65089E74A2A5BBD516B7F2F632CAB8C38BA5A3634ACFE254D` |
| `cancel 6 30 --recovery-sig` (signature file 15,712 bytes) | 12210984 | 0 | `7187C509C9E485DC40BA7707D01B9A1F3723DEBB04EE12DC88261DD8CE5B3E38` |
| `execute 6 32` (unfreeze, after 1 hour) | 12213357 | 0 | `7ACCEBB3F2AF679C1642ACE49CCD552F242EB774F06FED504ED02547ED094F74` |
| `execute 6 28` (withdrawal) | 12213361 | 0 | `08DA1D7DB056AB3BBF30A8F7DC03DB36FBB4CAA732E5899B2029DBFAB322636C` |
| `execute 6 31` (policy change, daily limit gone) | 12213364 | 0 | `E8C3D80BCCF8E0D9024EB9D81019C09726AF3D577E003753284829523E15E3D2` |
| `recover 6 recover.sig` | 12213369 | 0 | `B33E11A4E19F4A98A240734A8DD021BA46580B9BE6AD0491E059EA2A095FE6C9` |
| `recover 6` with the same signature | 12213373 | 8 | `F6BCDF920964D81E5C514DD1F3067965F20B79093C7656276C4240C815B871CE` |
| `settle-fees 6 --pay-owed` | 12213376 | 0 | `E7A8C523AD1B9EEFB390BF51C9A9699C7730407B912FA0D52D398E25A785AABC` |
| `close 6` | 12213380 | 0 | `0705FD7D8922B0794793D46514CC8B7482394EDE131B2DC051CD177075B5096C` |

What this shows:

- Items 28, 29 and 30 matured one hour after each request (`executable_at` 1797810772, 1797810778, 1797810782). Early execution is refused with code 12 (`matures at 1797810772 (height 12211642): pending item has not matured`).
- Two of the first cancel attempts used the wrong item ids (1 and 2, written as if ids restarted per vault) and failed with code 11. That is why the table has failed rows: ids are global.
- The recovery-signature cancel and the recovery-signature unfreeze each moved `recovery_nonce` by one. The recovery sweep used nonce 2 and moved it to 3; the same signature replayed gave code 8.
- After the sweep the vault balance was empty and the recovery address held the swept coins; then settle and close worked in that order, and the vault ended `VAULT_STATUS_CLOSED`.
- Owner rotation was not run on the testnet (7 day wait). On the devnet the start by the recovery key and the owner's cancel were run.

## 20. Troubleshooting {#troubleshooting}

| Symptom | Cause | Fix |
| --- | --- | --- |
| `invalid vault policy: allowlist delay must be ... delay seconds` | `allowlist_delay_seconds` missing or out of range. It is required even with an empty allowlist | Set it between the module minimum delay and `delay_seconds` |
| `invalid vault policy: owner rotation delay must be at least the withdrawal delay plus 86400 seconds` | Rotation delay too short for the new `delay_seconds` | Raise `owner_rotation_delay_seconds` |
| `invalid vault policy: a second factor mode needs a second factor key` | Mode on, `second_factor_pubkey` missing | Add the key or set `SECOND_FACTOR_OFF` |
| Code 12 on `execute` | Not matured. Both `executable_at` and `executable_height` must pass | Wait; read both from `query qvault pending` |
| Code 10 | Vault is frozen | Unfreeze (recovery signature, or the owner and wait the delay) |
| Code 8 on `recover` or `cancel` | The signature was made for another nonce, action, vault or chain, or was already used | Get a fresh digest, sign it again |
| Code 11 on `cancel` or `execute` | Item already executed or cancelled | Read `query qvault pending` |
| Code 22 on `deposit` or `close` | The vault owes fees | `settle-fees 1 --pay-owed` |
| Code 27 on `close` | Vault still holds coins or has pending items | Withdraw or recover, wait for pending items, then close |
| Code 33 | Depositor not allowed | Use the owner, or have the owner add the depositor (a loosening, waits the delay) |
| Code 5 | Signer is not the owner and sent no recovery signature | Send from the owner account, or add `--recovery-sig` |
| Code 6 | Vault action wrapped in authz, a contract or a cross-VM call | Send it as a top-level message |
| `unknown flag: --chain-id` on a `query qvault` command | Queries take `--node` | Remove `--chain-id` |
| Transaction refused before any vault check | No registered post-quantum key, or no hybrid signature | See [Key Registration](/developer-guide/key-registration) and [Post-Quantum Signing](/developer-guide/post-quantum-signing) |
| Creation refused for lack of funds | The creation fee is paid in QOR from the signer | Fund the account; read `params` for the current fee |
| REST digest answers `ParseInt` error | The route needs the action number, not the name | Use `action=4`, see [the table](#rest) |

See also: [Quantum Vault](/user-guide/quantum-vault), [Key Registration](/developer-guide/key-registration), [Post-Quantum Signing](/developer-guide/post-quantum-signing), [Chain Parameters](/appendix/chain-parameters).
