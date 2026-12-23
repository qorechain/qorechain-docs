---
slug: /developer-guide/evm-development
title: EVM Development
sidebar_label: EVM Development
sidebar_position: 2
---

# EVM Development

QoreChain runs an EVM-compatible execution environment on the QoreChain EVM Engine, allowing you to deploy and interact with Solidity smart contracts using familiar tooling. The EVM module exposes a JSON-RPC interface on **port 8545** (WebSocket on **8546**) that supports standard Ethereum development workflows.

:::note
The examples below target the **`qorechain-vladi`** mainnet (EVM chain ID **9801**; first launched 7 June 2026; first block of the current chain 29 June 2026), which runs node release **v3.3.0** (applied by governance proposal 22 at height 4,881,500 on 22 December 2026; v3.2.10 had been applied by expedited governance proposal 21 at height 4,653,500 on 9 December 2026; v3.2.9 had been applied by proposal 18 at height 4,420,000 on 26 November 2026; v3.2.8 had been applied by proposal 17 at height 4,273,000 on 18 November 2026; v3.2.7 had been applied by proposal 16 at height 4,164,600 on 12 November 2026; v3.2.6 had been applied by proposal 15 at height 4,020,000 on 4 November 2026; v3.2.5 had been applied at height 3,906,833 on 29 October 2026 and v3.2.4 had been applied at height 3,742,566 on 23 October 2026 and v3.2.3 at height 3,662,051 on 20 October 2026). The **`qorechain-diana`** testnet has run **v3.3.0** since 8 December 2026 (height 11,529,500, expedited testnet proposal 73), (v3.2.4 since height 8,337,253 on 19 October 2026, v3.2.5 at height 8,890,800 on 26 October, v3.2.6 at height 8,970,638 on 27 October, v3.2.7 at height 9,594,600 on 6 November, v3.2.8 at height 9,929,500 on 12 November, v3.2.9 at height 10,424,000 on 20 November, v3.2.10 at height 10,654,800 on 24 November, v3.3.0 at height 11,529,500 on 8 December); use EVM chain ID **9800** there. Where this page describes something that differs between the networks (the testnet precompiles, the Fest test tokens), it says so. The code samples use `http://localhost:8545` for a node you run yourself; the public mainnet endpoint is `https://evm.qore.host` and the testnet endpoint is `https://evm-testnet.qore.host`.
:::

:::caution An EVM transaction needs a registered PQC key and an open authorisation window
Since the v3.2.0 upgrade (mainnet height 2,981,742, testnet height 5,920,000) the EVM lane admits a transaction only from an account that has **(1) a registered ML-DSA-87 post-quantum key** and **(2) an open EVM authorisation window** that still has room for it. You sign with ordinary tools (MetaMask, ethers.js, Hardhat, Foundry), but without a registered key and an open window `eth_sendRawTransaction` is refused (codespace `pqc`, codes 26, 27 or 28). Reads, `eth_call` and gas estimation need neither. See [EVM authorisation window](#evm-window) below and the step-by-step how-to in [Your First Transaction](/getting-started/first-transaction#evm-window).

Two more rules apply on mainnet since v3.2.2: **unprotected (pre-EIP-155) transactions are refused**, both by the node's mempool and in block execution, so sign with a chain id (every current wallet and library does); and **module accounts cannot be claimed through the EVM**.
:::

---

## JSON-RPC Endpoint

| Property             | Value                                      |
| -------------------- | ------------------------------------------ |
| Default URL          | `http://localhost:8545`                    |
| WebSocket URL        | `ws://localhost:8546`                      |
| Supported namespaces | `eth_`, `web3_`, `net_`, `txpool_`          |
| Chain ID (mainnet)   | `9801` (`qorechain-vladi`)                 |
| Chain ID (testnet)   | `9800` (`qorechain-diana`)                 |
| Currency symbol      | `QOR`                                      |

QoreChain-specific reads are served over REST (`api.qore.host`). The `qor_` JSON-RPC namespace described [below](#custom-qor_-namespace) is served by the public testnet EVM endpoint but not by the public mainnet one (29 November 2026), and it is not in the default node configuration. The default `api` list of a freshly initialised node (v3.2.3 and later) is `eth,net,web3`; `txpool` is opt-in, because it publishes the node's pending transactions.

From node release v3.2.4 (mainnet since 23 October 2026, testnet since 19 October 2026) a node bounds its own JSON-RPC server: request bodies over 256 KiB are refused (HTTP 413), no more than 256 requests are served at once (HTTP 503 beyond that), and an `eth_getLogs` or `eth_newFilter` filter with more than 4 topic positions, 1000 alternatives in one position or 1000 addresses is refused. The limits are node-local settings in the `[json-rpc]` section of `app.toml`; see [Running a Node](/developer-guide/running-a-node#exposing-endpoints-for-integration).

---

## Wallet Configuration (MetaMask)

Add QoreChain as a custom network in MetaMask:

| Field              | Mainnet Value             | Testnet Value           |
| ------------------ | ------------------------- | ----------------------- |
| Network Name       | QoreChain (qorechain-vladi) | QoreChain Diana       |
| RPC URL            | `https://evm.qore.host`   | `https://evm-testnet.qore.host` |
| Chain ID           | `9801`                    | `9800`                  |
| Currency Symbol    | `QOR`                     | `QOR`                   |
| Block Explorer URL | `https://explore.qore.network` | *(optional)* |

Sending from MetaMask additionally requires a registered PQC key and an open [EVM authorisation window](#evm-window) on the account.

---

## Hardhat

Install Hardhat and configure your `hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.24",
  networks: {
    qorechain: {
      url: "http://localhost:8545",
      accounts: ["0xYOUR_PRIVATE_KEY_HEX"],
      chainId: 9801, // mainnet qorechain-vladi (use 9800 for qorechain-diana testnet)
    },
  },
};
```

Deploy a contract (the deploying account needs a registered PQC key and an open [authorisation window](#evm-window); a deployment counts as one EVM transaction in the window):

```bash
npx hardhat run scripts/deploy.js --network qorechain
```

Run tests against the QoreChain EVM:

```bash
npx hardhat test --network qorechain
```

---

## Foundry

Create and deploy a contract with Foundry:

```bash
# Create a new project
forge init my-project && cd my-project

# Build
forge build

# Deploy
forge create --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX \
  src/MyContract.sol:MyContract

# Interact
cast call <contract-address> "myFunction()" --rpc-url http://localhost:8545
cast send <contract-address> "setValue(uint256)" 42 \
  --rpc-url http://localhost:8545 \
  --private-key 0xYOUR_PRIVATE_KEY_HEX
```

### Foundry and the PQC precompiles

`forge script` and `forge test` run your code in Foundry's local EVM, where QoreChain's precompiles do not exist. A
call to `pqcVerify` (`0x…0a01`) or `pqcKeyStatus` (`0x…0a02`) there returns empty data. A contract whose constructor
reads a key with `pqcKeyStatus` (for example to pin it) therefore reverts during `forge script`'s simulation, before
anything is broadcast, and a fork (`--fork-url`) does not help because forked state does not include the node's
precompiles.

- **Deploy** such a contract with `forge create … --broadcast` (gas is estimated by the node, which runs the real
  precompiles), or with `forge script --skip-simulation`.
- **Test** with mock precompiles installed at the two addresses with `vm.etch`, and keep one check against the real
  node: an `eth_call` of the contract's creation code (a constructor that runs the check and returns the verdict)
  executes on the node with the real precompiles and deploys nothing.
- Fail closed: treat empty or short return data as a failed check (see
  [Guard against empty return data](./evm-precompiles.md#guard)).

---

## Ethers.js

```javascript
import { ethers } from "ethers";

// Connect to QoreChain EVM
const provider = new ethers.JsonRpcProvider("http://localhost:8545");

// Get chain info
const network = await provider.getNetwork();
console.log("Chain ID:", network.chainId); // 9801n on mainnet (9800n on testnet)

// Read balance
const balance = await provider.getBalance("0xYourAddress");
console.log("Balance:", ethers.formatEther(balance), "QOR");

// Send transaction
const wallet = new ethers.Wallet("0xYOUR_PRIVATE_KEY_HEX", provider);
const tx = await wallet.sendTransaction({
  to: "0xRecipientAddress",
  value: ethers.parseEther("1.0"),
});
await tx.wait();
```

---

## Gas Model

QoreChain uses an **EIP-1559 dynamic base fee** model for EVM transactions:

* Base fee adjusts per block based on utilization
* Users can set `maxFeePerGas` and `maxPriorityFeePerGas`
* Priority fees go to the block proposer

### Gas limits {#gas-limits}

From release v3.2.8 (both networks, mainnet since 18 November 2026) a single EVM transaction may set a gas limit of at most **30,000,000** on mainnet until v3.3.0 and **16,777,216** from v3.3.0 (the testnet since 8 December 2026; mainnet since height 4,881,500 on 22 December 2026), and the EVM runs started by one Cosmos message (a cross-VM call, an ERC-20 conversion, the transfer of an incoming IBC packet) share that same budget. A transaction above the limit is refused before it runs. Read the values in force from `GET /qorechain/pqc/v1/evm_limits` (gRPC `EVMLimitsQuery/EVMLimits`) and clamp the gas your tooling sends, in particular gas that a dApp passes to your wallet unchecked. A Cosmos transaction has its own limit of 50,000,000 gas. Plain transfers (21,000 gas) and ordinary token calls are far below both.

Read on 21 December 2026: `GET /qorechain/pqc/v1/evm_limits` answered `tx_max_gas` 16,777,216 on the testnet and 30,000,000 on mainnet (still v3.2.10 then; mainnet has answered 16,777,216 since v3.3.0 was applied on 22 December 2026).

**What the testnet did with the cap (21 December 2026).** A signed transaction with a gas limit of 16,777,217 was refused when broadcast (`EVM transaction asks for 16777217 gas; the most one transaction may ask for is 16777216`); one at 16,777,216 was accepted (transaction `0xb50e4d10d662545b16f8961ba4c7af88cd4d3199ab99e6b786fc426cfc81e34b`, height 12,210,490). `eth_estimateGas` for work that needs more than the cap is meant to answer `gas required exceeds allowance`; that answer was not reproduced for this page. A request that sets a `gas` field above the cap is not always refused: on the testnet, a plain transfer estimated with `gas` 0x1c9c380 (30,000,000) still answered 21,000 (`0x5208`). That is a known limit of the endpoint, so clamp the gas you send yourself instead of relying on the estimate to refuse.

**Choosing a gas limit.** Run `eth_estimateGas` for the exact call, add a margin (about 20 to 25% is typical for calls that cross VMs), and stay below the cap. The fee is charged on the larger of the gas used and 0.5 times the gas limit, so a limit far above need still costs half of it: the 21,000-gas transfer sent with a limit of 16,777,216 reported gas used 8,388,608. See [Cross-VM Calls with a Callback](/developer-guide/cross-vm-callback#gas) for a worked example.

### Denomination Bridge

The native QOR token has **6 decimal places** (`uqor`), while the EVM expects **18 decimal places**. The `x/precisebank` module handles seamless conversion:

| Context      | Denomination | Decimals | Example                |
| ------------ | ------------ | -------- | ---------------------- |
| Native chain | `uqor`       | 6        | `1000000 uqor = 1 QOR` |
| EVM          | wei          | 18       | `1e18 wei = 1 QOR`     |

This conversion is transparent — when you check a balance via `eth_getBalance`, the response is denominated in 18-decimal wei. When the same account is queried via the native bank module, the balance appears in 6-decimal `uqor`.

---

## ERC-20 Token Pairs {#erc20-token-pairs}

The `x/erc20` module provides **token pairs** between native Cosmos SDK denominations and ERC-20 contracts:

* Native tokens can be used within EVM contracts as ERC-20s
* ERC-20 tokens deployed on the EVM can be converted to native denominations
* Conversion is bidirectional and handled at the protocol level

```bash
# Register a native ERC-20 contract as a token pair (permissioned: `permissionless_registration` is false)
qorechaind tx erc20 register-erc20 <contract-addr> --from mykey

# Convert native tokens to ERC-20
qorechaind tx erc20 convert-coin 1000000uqor --from mykey --gas 400000 --fees 40000uqor

# Convert ERC-20 back to native
qorechaind tx erc20 convert-erc20 <contract-addr> 1000000000000000000 --from mykey --gas 400000 --fees 40000uqor
```

These are Cosmos-lane transactions: on the live networks they also need the hybrid post-quantum cosign (build with `--generate-only`, then `qorechaind tx pqc cosign`; see [Post-Quantum Signing](/developer-guide/post-quantum-signing)). From v3.2.7 `convert-erc20` writes the sender in `qor1` form (earlier releases wrote `0x`, which the chain refused); see [Converting between the two forms](#fest-convert). Token pairs are registered under a permissioned policy (governance registers them). None exist on mainnet at the time of writing; the testnet has the Fest test tokens in [the next section](#fest-tokens).

## Fest test tokens and ERC20 conversion {#fest-tokens}

:::note Testnet only, no value
The tokens in this section exist only on the `qorechain-diana` testnet (EVM chain ID 9800). They are test tokens for builders and have no value. Mainnet has no ERC-20 token pair (checked 27 October 2026), so none of the denoms below exists there.
:::

On 27 October 2026 testnet governance (proposal 26) registered three ERC-20 contracts as token pairs. They give builders a second token to pair with QOR in an [AMM pool](/api-reference/rest-grpc-endpoints#amm-module):

| Token | ERC-20 contract (EIP-55) | Decimals | Bank denom |
| ----- | ------------------------ | -------- | ---------- |
| fUSD (FestUSD) | `0x97143B771D34ddb9130b807b135Ae675A5a963CA` | 6  | `erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA` |
| fETH (FestETH) | `0x02292293c13880a26242690eb70a0e42B8E91c28` | 18 | `erc20:0x02292293c13880a26242690eb70a0e42B8E91c28` |
| fBTC (FestBTC) | `0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` | 8  | `erc20:0x4604e7E45b2ecdbfbDc157103f5B2b62cb16451A` |

* **The bank denom is `erc20:<address>` with a colon, and the address must be in the exact EIP-55 mixed-case spelling shown.** Denoms are case-sensitive: `erc20:0x97143b771d34...` (lowercase) is a different string, and a query for it answers `404`. Copy the denom from `GET https://api-testnet.qore.host/cosmos/bank/v1beta1/denoms_metadata`, which lists the three tokens with their `symbol` (`fUSD`, `fETH`, `fBTC`), `display` name (`FestUSD`, `FestETH`, `FestBTC`) and decimals.
* **The faucet pays bank coins.** To use a Fest token from EVM (MetaMask, Solidity), convert the bank coin to its ERC-20 form first with `MsgConvertCoin`; to put an ERC-20 balance back into bank form (for example to pair it in the AMM), use `MsgConvertERC20`. Both are described next.
* **Tokens exist in two forms.** An ERC-20 balance is read with the contract's `balanceOf` over EVM JSON-RPC; the converted balance is a bank coin, read with `GET /cosmos/bank/v1beta1/balances/{address}`. Only the bank-coin form can be paired in the AMM. Converting moves value between the two forms; it does not create it.
* **Amounts use the token's own decimals** (6, 18 and 8 for fUSD, fETH and fBTC), not the 6 decimals of `uqor`.

```bash
curl -s https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs
curl -s "https://api-testnet.qore.host/cosmos/evm/erc20/v1/token_pairs/0x97143B771D34ddb9130b807b135Ae675A5a963CA"
```

### Converting between the two forms {#fest-convert}

Both conversion messages are Cosmos-lane transactions: they need your registered post-quantum key and the hybrid cosign, like any other native transaction (build, then `qorechaind tx pqc cosign`; see [Post-Quantum Signing](/developer-guide/post-quantum-signing)). Fees must be at least gas × 0.1 uqor.

:::note What has been run
The REST reads on this page (`token_pairs`, `denoms_metadata`) were run against the testnet on 27 October 2026. The two conversion commands below were **not** run end to end for this page: their message shapes and the sender rule come from the v3.2.6 node source and the chain team's reference. Treat them as the documented shape and confirm with a small amount first.
:::

**Bank coin to ERC-20: `MsgConvertCoin`.** The `coin` is the exact, case-sensitive bank denom (`erc20:<EIP-55 address>`), the `sender` is your `qor1...` address (the signer), and the `receiver` is a `0x...` address that will hold the ERC-20. It uses about 432,000 gas; set a gas limit of 600,000.

```bash
# Write the message by hand (not run for this page)
cat > convert-coin.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertCoin",
      "coin": { "denom": "erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA", "amount": "1000000" },
      "receiver": "0xYOUR_EVM_ADDRESS",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-coin.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

**ERC-20 to bank coin: `MsgConvertERC20`.** Its `sender` field must also be the account's `qor1...` bech32 address. A `0x` sender is refused with `decoding bech32 failed`. In node release v3.2.6 and earlier the CLI command `qorechaind tx erc20 convert-erc20` (the plain example in [ERC-20 Token Pairs](#erc20-token-pairs)) writes the sender in `0x` form, so it is refused for that reason: do not use it there. From v3.2.7 (testnet since 6 November 2026, mainnet since 12 November 2026) the command writes the sender in `qor1` form. On either release you can build the message yourself with the `qor1` address as the sender, the same way as above:

```bash
# Workaround: write the message with a qor1 sender (not run for this page)
cat > convert-erc20.json <<'JSON'
{
  "body": {
    "messages": [{
      "@type": "/cosmos.evm.erc20.v1.MsgConvertERC20",
      "contract_address": "0x97143B771D34ddb9130b807b135Ae675A5a963CA",
      "amount": "1000000",
      "receiver": "qor1youraddr...",
      "sender": "qor1youraddr..."
    }],
    "memo": ""
  },
  "auth_info": { "signer_infos": [], "fee": { "amount": [{ "denom": "uqor", "amount": "60000" }], "gas_limit": "600000" } },
  "signatures": []
}
JSON
qorechaind tx pqc cosign convert-erc20.json --from mykey --pqc-key mypqc --chain-id qorechain-diana
```

Here `receiver` is the `qor1...` account that receives the bank coin (the module accepts the bech32 form for the receiver of a conversion to a bank coin). The amount is in the token's own base units (6, 18 or 8 decimals). Copy the denom for `MsgConvertCoin` only from `denoms_metadata`; the lowercase form is refused with `token pair not found`.

---

## PQC and EVM Compatibility

EVM transactions are signed with **classical ECDSA (secp256k1)**, so MetaMask, Hardhat, Foundry, ethers.js and other standard tools build and sign them without modification. What changed in **v3.2.0** is *admission*: a transaction is accepted only if its sender holds a registered post-quantum key and a live authorisation window (next section). Registering a key and opening a window are Cosmos-lane transactions and need the hybrid (ML-DSA-87 + secp256k1) signature.

For post-quantum security inside contracts:

* The **PQC Verify precompile** (`0x0000...0A01`) verifies ML-DSA-87 signatures on-chain from Solidity. It is **active on the testnet** (activated by governance proposal 21, passed 27 October 2026) and **not active on mainnet** at the time of writing. See [EVM Precompiles: Network status](/developer-guide/evm-precompiles#network-status).
* **Cross-VM calls** from the EVM go through the `0x0901` bridge precompile inside an EVM transaction, so the account needs an EVM window that lists it (testnet only; on mainnet no cross-VM call can be made). A call into the SVM from an account without code also needs an SVM window. See [Who can call what](/developer-guide/cross-vm-interoperability#who-can-call-what).

From node release v3.2.7 (testnet since 6 November 2026, mainnet since 12 November 2026), `eth_getBlockByNumber`, `eth_getBlockReceipts` and `eth_feeHistory` are more reliable, also for blocks that contain a failed EVM transaction. On 7 November 2026 the three methods answered normally on the testnet's public endpoint (not re-run on mainnet after its 12 November 2026 upgrade).

---

## EVM authorisation window {#evm-window}

**Key type.** The EVM lane and the window work only with an `eth_secp256k1` key, the Ethereum key type (coin type 60). A standard secp256k1 Cosmos key (coin type 118, the default `qor1…` account in QoreX) cannot sign for its EVM address, so a window opened on such an account achieves nothing. In QoreX use **Add an Ethereum account (coin 60)** under Your accounts; see [Restore a phrase from MetaMask or the Dashboard](/qorex/getting-started#restore-dashboard).

From v3.2.7 (testnet since 6 November 2026, mainnet since 12 November 2026) an EVM transaction that consumes the window emits the event `pqc_evm_window_used`, with an attribute `source` that says which path used it.

A post-quantum signature cannot travel *with* an Ethereum transaction (wallets such as MetaMask cannot attach a second signature), so it travels *ahead* of it. The account opens a bounded window with the Cosmos-lane message `MsgOpenEVMWindow`; the EVM lane then admits only transactions covered by a live window. A stolen classical key alone cannot open a window, so on the EVM lane it can act only within what an already-open window allows (the window does not cap token amounts or existing approvals).

| Bound       | Range              | Meaning |
| ----------- | ------------------ | ------- |
| `blocks`    | 1 – 17,280         | How long the window stays open, counted in blocks from the block that opens it |
| `max-txs`   | 1 – 1,000          | How many EVM transactions it admits |
| `max-value` | above 0, in `uqor` | Total outflow it admits: transferred value **plus** the maximum fee each transaction could pay (gas limit × max fee per gas), converted to `uqor` and rounded up |

Whichever bound runs out first closes the window. The three bounds are required; opening a window replaces an existing one; a transaction that is admitted and then fails still uses its slot and its value budget; contract deployments count like any other transaction. `blocks` is a block count, not a duration: 17,280 blocks is about 23 hours on mainnet (about 4.8 s per block) and about 7 hours on the testnet (about 1.5 s per block, measured 11 December 2026; block times vary).

**The value bound counts native QOR only.** A token transfer, an approval or any other contract call carries value zero, so it is not counted against `max-value` (only its maximum fee is). The window's **scope** (mainnet v3.2.3 and later) narrows which recipients it admits, but it does not cap token amounts:

| Scope option (CLI flag) | Message field | What the window admits |
| ----------------------- | ------------- | ---------------------- |
| `--native-only`         | `native_only` | Plain transfers of native QOR only: no calldata, no contract creation, no recipient that carries code, no EIP-7702 authorisation |
| `--allowed-targets 0xA,0xB` | `allowed_targets` | Only transactions whose recipient is one of the listed 20-byte addresses; contract creation is refused |

`allowed_targets` limits **which** contracts and tokens a window may touch, not **how much**. A listed token admits any amount of that token, including `approve`, and a listed contract can move whatever its code and existing approvals allow, so do not list generic forwarder or router contracts. A window bounds only transactions on the EVM lane (classically signed). Cosmos messages signed with the hybrid PQC signature are outside it. Before v3.2.8 that included cross-VM calls and authz; from v3.2.8 (both networks, mainnet since 18 November 2026) a cross-VM call into the EVM and an ERC-20 conversion sent under an authz grant use the **granter's** window, and the `0x0901` bridge precompile needs a window that lists it.

A window opened without a scope behaves exactly as before. A transaction outside the scope is refused with code 27 (the message says the window "does not admit this transaction"). `GET /qorechain/pqc/v1/evm_window/{address}` and `qorechaind query pqc evm-window` report `native_only` and `allowed_targets`, and the `pqc_evm_window_opened` event carries them when set.

**Steps** (the full walkthrough is in [Your First Transaction](/getting-started/first-transaction#evm-window)):

1. Register your ML-DSA-87 key once (`qorechaind tx pqc register-key-v2 dilithium5 <pubkey-hex> hybrid --pqc-key <name> --from <key>`, with `--gas 600000 --fees 60000uqor`; this one transaction is exempt from the hybrid requirement, so a new account can bootstrap). See [Post-Quantum Signing](/developer-guide/post-quantum-signing#pqc-key-registration).
2. Open a window. It is a Cosmos-lane transaction, so produce it unsigned and cosign it with your ML-DSA key (`max-value` accepts `uqor` or `qor`; `1000qor` is 1,000 QOR):

   ```bash
   qorechaind tx pqc open-evm-window 7200 20 1000qor --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   qorechaind tx pqc cosign w.json --from mykey --pqc-key mypqc --chain-id qorechain-vladi

   # the same window narrowed to plain QOR transfers (mainnet v3.2.3 and later):
   qorechaind tx pqc open-evm-window 7200 20 1000qor --native-only --from mykey \
     --chain-id qorechain-vladi --gas 400000 --fees 40000uqor --generate-only > w.json
   ```

3. Check what is left: `qorechaind query pqc evm-window <address>` or `GET /qorechain/pqc/v1/evm_window/{address}` (answers `found: false` when there is none).
4. Send your EVM transactions normally. Opening a window is a Cosmos-lane transaction and advances the account's sequence, which is also its EVM nonce, so read the nonce **after** the window is open and sign then.

### Window options added in v3.2.8 {#evm-window-v328}

From release v3.2.8 (both networks, mainnet since 18 November 2026) `MsgOpenEVMWindow` carries three optional lists of up to 16 entries each. A window without them behaves as before, except for the deny-by-default rule below.

| Message field | CLI flag | What it names |
| ------------- | -------- | ------------- |
| `validators` (7) | `--validators` | Contracts whose check of the account's signature counts for its actions: a validator module a wallet contract calls, or the ERC-4337 entry point |
| `staking_validators` (8) | `--staking-validators` | Validator operator addresses (`qorvaloper…`) the account may delegate or redelegate to through the window |
| `ibc_receivers` (9) | `--ibc-receivers` | Exact `<channel>/<receiver>` pairs a native QOR IBC transfer may go to; the channel and the receiver are compared byte for byte (`channel-0`, lowercase bech32 receiver) |

**Standard precompiles are deny-by-default.** For an account a window authorises, a method of a standard precompile (staking, distribution, ICS-20, gov, slashing, ERC-20 token precompiles) is refused unless it is in the table below and the window lists the precompile in `allowed_targets`.

| Precompile | Method | Admitted when |
| ---------- | ------ | ------------- |
| distribution | `claimRewards`, `withdrawDelegatorRewards` | the rewards are paid to the account itself |
| distribution | `withdrawValidatorCommission` | the validator is the account's own and pays the account itself |
| distribution | `depositValidatorRewardsPool` | the validator is in `staking_validators` and every coin is native QOR |
| staking | `delegate`, `redelegate` | the destination validator is in `staking_validators` |
| ICS-20 | `transfer` | native QOR, over the `transfer` port, with no memo, to a pair in `ibc_receivers` |
| ERC-20 token precompiles | `transfer`, `transferFrom`, `approve` | native QOR; another token only when the window lists that token's address |

The staking (`0x…0800`) and distribution (`0x…0801`) precompiles, like the other standard precompiles in this table, are **active on the testnet** since 13 December 2026 (testnet governance proposal 78) and **not active on mainnet**; governance can activate them there. A call to an inactive precompile address reaches an address with no code: it succeeds, does nothing and still pays gas. The window fields `staking_validators`, `validators` and `ibc_receivers` apply once a precompile is active. For staking and for claiming rewards, use the native Cosmos messages (QoreX, or the qorechaind staking and distribution commands). When a precompile is active, its amounts are in `uqor` (6 decimals), not in 18-decimal EVM units.

Everything else is refused through a window: undelegating, voting and other governance actions, changing the withdraw address, creating or editing a validator, funding the community pool. Send those as post-quantum signed Cosmos transactions.

**Signatures checked on chain need the verifying contract in the window.** An EIP-2612 permit, a Permit2 transfer, an EIP-712 order or a meta-transaction is checked by a contract with `ecrecover`. From v3.2.8 (both networks) that check succeeds for an account that holds a usable post-quantum key only while the account's own live window admits the verifying contract, which is the token or Permit2 itself, not the router that forwards the call. List it in `allowed_targets` and open the window **before** the user signs. Without that window the signature is treated as invalid and the contract refuses it. A permit or approval granted inside a window stays after the window closes, so review and revoke approvals when the session ends.

**Key changes close the window.** Rotating, migrating or re-registering the account's post-quantum key deletes its open window and its EIP-7702 consent; open the window again afterwards. A window and consent messages must be the account's own top-level post-quantum signed message: they cannot be sent through authz or granted to another account.

Close a window early with `qorechaind tx pqc close-evm-window` (same `--generate-only` and `cosign` pattern), for example if you suspect the classical key is exposed: whatever the window still admitted is refused from the next block.

### EIP-7702 delegations {#eip-7702}

An EIP-7702 delegation of your account (a type-4 transaction) takes effect only with your account's own post-quantum consent, since v3.2.2. Record the consent first with the hybrid-signed Cosmos-lane message `MsgAuthorizeEVMDelegation` (`qorechaind tx pqc authorize-evm-delegation <delegate_0x> <blocks>`); it is single-use, expires after the given number of blocks and is revoked by `close-evm-window`. Value that leaves a delegated account is charged to **that** account's own window, a failed type-4 transaction keeps the authorisations it applied, and `qorechaind tx pqc clear-evm-delegation` removes a delegation. A refused delegation answers with codes 60 to 63. Read the consent with `GET /qorechain/pqc/v1/evm_delegation_consent/{address}`.

| Refusal (codespace `pqc`) | Meaning |
| ------------------------- | ------- |
| code 26 | No open window for the sender, or the sender has no registered PQC key |
| code 27 | The window is expired or exhausted (the message shows which bound), or the transaction is outside the window's scope |
| code 28 | Invalid window bounds when opening one, or no registered key at that point |

With the TypeScript SDK (0.8.2 and later): `openEvmWindowMsg`, `closeEvmWindowMsg`, `fetchEvmWindow({ rest, address })` and `classifyEvmWindowRejection(err)` (`"no-pqc-key" | "no-window" | "exhausted" | "invalid"`). SDK 0.9.0 and later (0.15.0 is the current release) add the scope options (`nativeOnly`, `allowedTargets`) to `openEvmWindowMsg` and the EIP-7702 consent builders (`authorizeEvmDelegationMsg`, `clearEvmDelegationMsg`, `fetchEvmDelegationConsent`); releases before 0.9.0 build only the unscoped window, so use `qorechaind` for the rest (see the [SDK EVM guide](/sdk/guides/evm#evm-window-scope)).

---

## Custom `qor_` Namespace {#custom-qor_-namespace}

QoreChain extends the JSON-RPC with a `qor_` namespace for chain-specific queries. Examples of its methods:

:::warning Testnet, not mainnet
On 29 November 2026 the public testnet EVM endpoint served all 26 `qor_` methods, and the public mainnet EVM endpoint returned `-32601` (method not found) for all 26. See [the `qor_` namespace](/api-reference/json-rpc-qor_-namespace) for the method list and the REST alternatives (for example `GET /qorechain/pqc/v1/account/{address}` for PQC key status).
:::

| Method                      | Description                                                       |
| --------------------------- | ----------------------------------------------------------------- |
| `qor_getPQCKeyStatus`       | Check if an account has a registered PQC public key               |
| AI statistics (planned)     | Retrieve AI engine statistics (anomaly counts, risk distribution); method name not final |
| `qor_getCrossVMMessage`     | Query the status of a cross-VM message by ID                      |
| `qor_getPoolClassification` | Get validator pool classification (RPoS/DPoS/PoS)                 |
| `qor_getReputationScore`    | Query a validator's reputation score                              |
| `qor_getAbstractAccount`    | Retrieve abstract account configuration                           |

Example with `curl`:

```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "qor_getPQCKeyStatus",
    "params": ["qor1youraddress..."],
    "id": 1
  }'
```

The method takes the account's `qor1...` bech32 address, not a `0x` address: convert a `0x` address to `qor1...` first (the SDK helper does this automatically from SDK 0.16.x). An account with a registered key answers `found` and the `account` object (read from the testnet endpoint on 15 December 2026; the key is shortened here):

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "found": true,
    "account": {
      "address": "qor1...",
      "public_key": "aAB4grTDRx... (base64, 2,592 bytes)",
      "algorithm_id": 1,
      "algorithm_name": "dilithium5",
      "ecdsa_pubkey": "AhCu7zJN2BC8hoKgXBLSJOHxMfO2n3CljvMLxPkyAVw3",
      "key_type": "hybrid",
      "created_at_height": 8004075,
      "classical_key_source": "auth_account"
    }
  }
}
```

An account with no registered key answers an empty object: `"result": {}`. A `0x` address is refused with an `invalid bech32 address` error.

---

## Next Steps

* [EVM Precompiles](/developer-guide/evm-precompiles) — Reference for the QoreChain precompile interfaces (six QoreChain precompiles, four of them on the testnet's active list next to the standard ones; none on mainnet)
* [Cross-VM Interoperability](/developer-guide/cross-vm-interoperability) — Cross-VM calls and their current availability
* [Account Abstraction](/developer-guide/account-abstraction) — Linked-wallet authenticators and spending rules (enabled on the testnet, disabled on mainnet)
