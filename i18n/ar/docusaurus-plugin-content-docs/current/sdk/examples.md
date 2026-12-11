---
slug: /sdk/examples
title: أمثلة
sidebar_label: أمثلة
sidebar_position: 7
---

# أمثلة

توجد أمثلة TypeScript القابلة للتشغيل في دليل
[`examples/`](https://github.com/qorechain/qorechain-sdk/tree/main/examples)
ضمن مستودع SDK الأحادي (monorepo) — الأمثلة أدناه بالإضافة إلى `ai-preflight`
و`cross-vm-call` و`react-dapp` و`register-sidechain` و`rollup-lifecycle`
و`amm-swap` و`connect-keplr` و`evm-nft` و`subscribe-blocks`. كل مجلد هو
حزمة مساحة عمل قائمة بذاتها
لها ملف `README.md` الخاص بها، و`.env.example`، وملف `index.ts` واحد. تقرأ هذه الأمثلة
نقاط النهاية والعبارات الاستذكارية (mnemonics) من متغيرات البيئة مع قيم افتراضية معقولة على localhost،
وتلك المعتمدة على الشبكة تفشل بسلاسة مع تلميح عندما لا تتوفر عقدة
يمكن الوصول إليها. منذ SDK 0.12.0 تشير الإعدادات المسبقة أصلًا إلى نقاط النهاية العامة، لذا يمكنك في شيفرتك حذف القيم الاحتياطية `?? "http://localhost:..."` الظاهرة في المقتطفات أدناه واختيار `network: "testnet"` أو `"mainnet"`؛ واحتفظ بها (أو اختر `localnet`) حين تطوّر مقابل عقدة على جهازك.

من جذر المستودع، ثبّت مرة واحدة، ثم شغّل أي مثال:

```bash
pnpm install
pnpm --filter @qorechain/example-pqc-hybrid-sign start
```

> استخدم فقط العبارات الاستذكارية الاختبارية أو المفاتيح المولّدة. لا تُودِع أبدًا أسرارًا حقيقية.

المقتطفات أدناه مكثّفة من ملف `index.ts` الخاص بكل مثال. راجع
المصدر المرتبط للحصول على البرنامج الكامل القابل للتشغيل.

## connect-and-query

أنشئ عميلاً واقرأ حالة السلسلة العامة — رصيدًا مصرفيًا أصليًا (native) ولقطة
لاقتصاد الرمز (tokenomics). يتطلب عقدة يمكن الوصول إليها. يقرأ المثال الموجود في المستودع
اللقطة عبر `client.qor`، وهو استدعاء JSON-RPC من نوع `qor_` لا تخدمه
نقطة نهاية EVM العامة على الشبكة الرئيسية؛ أما المقتطف أدناه فيستخدم المكافئ عبر REST (إحصاءات الحرق)،
وهو يعمل على الشبكة الرئيسية وعلى شبكة الاختبار.

```ts
import { createClient } from "@qorechain/sdk";

const client = createClient({
  network: "testnet",
  endpoints: {
    rest: process.env.QORE_REST_URL ?? "http://localhost:1317",
    evmRpc: process.env.QORE_EVM_RPC_URL ?? "http://localhost:8545",
  },
});

const balances = await client.rest.getAllBalances(address);
const burn = await client.rest.getBurnStats(); // GET /qorechain/burn/v1/stats
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/connect-and-query)

## send-qor

اشتق حسابًا أصليًا (`qor1...`) من عبارة استذكارية وابثّ تحويل QOR:
اشتقاق، ثم تسجيل المفتاح المقاوم للكم مرة واحدة، ثم إرسال. يتطلب
RPC إجماع يمكن الوصول إليه بالإضافة إلى REST وحساب مموَّل. يسجّل هذا المثال مفتاح
ML-DSA-87 الخاص بالحساب مرة واحدة (`ensurePqcRegistered`) ويوقّع توقيعًا هجينًا بـ
`client.connectTx(signer, { pqcKeypair })`، كما تشترط الشبكة الرئيسية وشبكة الاختبار. ويوقّع
مثال المستودع بهذه الطريقة منذ SDK 0.15.0.

```ts
import {
  createClient,
  deriveNativeAccount,
  derivePqcCanonical,
  directSignerFromPrivateKey,
  ensurePqcRegistered,
  toBase,
} from "@qorechain/sdk";

const rest = process.env.QORE_REST_URL ?? "http://localhost:1317";
const client = createClient({
  network: "testnet",
  endpoints: { rpc: process.env.QORE_RPC_URL ?? "http://localhost:26657", rest },
});
const prefix = client.network.bech32.account; // "qor"
const baseDenom = client.network.coin.base; // "uqor"

const account = await deriveNativeAccount(mnemonic);
const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, prefix);

const amount = [{ denom: baseDenom, amount: toBase("1.5") }]; // "1500000" uqor

// Register the PQC key once (nothing is sent when it already is).
const classical = await client.connectTx(signer);
await ensurePqcRegistered(classical, { pqcKeypair, rest });
classical.disconnect();

// Every transaction of this client is signed hybrid; the default fee is "auto".
const tx = await client.connectTx(signer, { pqcKeypair });
const result = await tx.bankSend(recipient, amount);
console.log(result.transactionHash);
tx.disconnect();
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/send-qor)

## svm-transfer

ابنِ تحويل SOL مع تعليمة مذكرة (memo) على بيئة تشغيل QoreChain المتوافقة مع
Solana ‏(SVM)، باستخدام `@qorechain/svm`. يبني المعاملة ويطبعها
دون اتصال. أما الإرسال فيتطلب SVM JSON-RPC يمكن الوصول إليه وحسابًا مموَّلًا. ولا يمكن
أن ينجح على الشبكة الرئيسية، حيث مسار SVM مغلق. والمسار مفتوح على شبكة الاختبار
(انظر [SVM على شبكة الاختبار](/developer-guide/svm-testnet-v329))؛ ولم يُشغَّل الإرسال من هذا
المثال هناك لأجل هذه الصفحة.

```ts
import { deriveSvmAccount } from "@qorechain/sdk";
import {
  createSvmClient,
  svmKeypairFromSecretKey,
  createMemoInstruction,
} from "@qorechain/svm";
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

const account = await deriveSvmAccount(mnemonic);
const keypair = svmKeypairFromSecretKey(account.secretKey);

const client = createSvmClient({ endpoints: { svmRpc } });

const lamports = Math.round(0.01 * LAMPORTS_PER_SOL);
const to = new PublicKey(recipient); // `to` is a PublicKey, not a string
const tx = client.buildTransferSol({ from: keypair, to, lamports });
tx.add(createMemoInstruction("hello from @qorechain/svm", [keypair.publicKey]));
// To broadcast: client.sendTransaction(tx, [keypair])
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/svm-transfer)

## evm-precompile

استخدم `@qorechain/evm` (طبقة رقيقة فوق viem) لاستدعاء تجميعات QoreChain المسبقة
(precompiles) الخاصة بالقراءة فقط وقراءة رصيد ERC-20. يتم اكتشاف معرّف سلسلة EVM تلقائيًا عبر
`eth_chainId`. التجميعات المسبقة غير مفعّلة على الشبكة الرئيسية، وعلى شبكة الاختبار لا يُفعَّل منها سوى
تجميعات التحقق من PQC وحالة مفتاح PQC ومعاملات الإجماع وجسر الآلات الافتراضية المتقاطعة (راجع
[حالة الشبكة](/developer-guide/evm-precompiles#network-status))؛ وحيثما كان
تجميع مسبق غير مفعّل، وعلى أي عقدة لا تحتوي عليها، ترمي تلك الاستدعاءات الخطأ "feature not present"،
ويتم الإبلاغ عنه لكل استدعاء على حدة.

```ts
import { createEvmClient, precompiles, erc20 } from "@qorechain/evm";

const client = await createEvmClient({ endpoints: { evmRpc } });
console.log(`evm chain id: ${await client.getChainId()}`);

const params = await precompiles.rlConsensusParams(client.publicClient);
const status = await precompiles.pqcKeyStatus(client.publicClient, account);
const bal = await erc20.balanceOf(client.publicClient, token, account);
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/evm-precompile)

## pqc-hybrid-sign

التوقيع ما بعد الكمومي باستخدام ML-DSA-87 ‏(Dilithium-5، FIPS 204). **يعمل بالكامل
دون اتصال — لا يتطلب أي عقدة.** الجزء الأول يوقّع رسالة ويتحقق منها (مع فحص
للتلاعب)؛ والجزء الثاني يبني معاملة هجينة تحمل توقيع secp256k1 كلاسيكيًا
وتوقيع ML-DSA-87 معًا كامتداد `PQCHybridSignature`، ثم
يتحقق محليًا من الشق الخاص بـ PQC.

```ts
import {
  generatePqcKeypair,
  pqcSign,
  pqcVerify,
  buildHybridTx,
} from "@qorechain/sdk";

const keypair = generatePqcKeypair();
const message = new TextEncoder().encode("QoreChain signs hybrid");
const signature = pqcSign(keypair.secretKey, message);
const valid = pqcVerify(keypair.publicKey, message, signature);

const built = await buildHybridTx({
  registry,
  signer,
  pqcKeypair,
  messages,
  fee: { amount: [{ denom: "uqor", amount: "40000" }], gas: "400000" }, // network floor: 0.1 uqor per gas
  chainId: "qorechain-diana",
  accountNumber: 0,
  sequence: 0,
  signBytesVersion: "v2", // explicit, so this offline example needs no node
  includePqcPublicKey: true, // embeds the key in the extension (registration is a separate, explicit step)
});
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/pqc-hybrid-sign)

## cosmwasm-query

نفّذ استعلامًا ذكيًا للقراءة فقط على عقد QoreChain Native منشور. يتطلب
RPC إجماع يمكن الوصول إليه وعنوان عقد منشور.

```ts
import {
  createClient,
  queryContractSmart,
  getContractInfo,
} from "@qorechain/sdk";

const client = createClient({
  network: "testnet",
  endpoints: { rpc: process.env.QORE_RPC_URL ?? "http://localhost:26657" },
});

const cw = await client.cosmwasm(); // read-only, memoized on the client
const info = await getContractInfo(cw, contract);
const result = await queryContractSmart(cw, contract, { token_info: {} });
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/cosmwasm-query)

## read-tokenomics

اقرأ حالة اقتصاد الرمز عبر مساحة أسماء JSON-RPC المصنّفة الأنواع `qor_*`
(`client.qor`)، عبر نقطة نهاية EVM JSON-RPC. عمليات القراءة الثلاث
مستقلة، لذا يتم الإبلاغ عن كل واحدة حتى لو كانت الأخريات غير متاحة. نقطة نهاية
الشبكة الرئيسية لا تخدم مساحة الأسماء `qor_` (وتخدمها شبكة الاختبار منذ v3.2.9)، لذا تفشل كل عملية قراءة على الشبكة الرئيسية بالخطأ `-32601` (راجع
[مساحة الأسماء `qor_`](/api-reference/json-rpc-qor_-namespace)).

```ts
import { createClient } from "@qorechain/sdk";

const client = createClient({
  network: "testnet",
  endpoints: {
    evmRpc: process.env.QORE_EVM_RPC_URL ?? "http://localhost:8545",
  },
});

const burn = await client.qor.getBurnStats();        // qor_getBurnStats
const xqore = await client.qor.getXqorePosition(address); // qor_getXQOREPosition (xQORE has no query service yet)
const inflation = await client.qor.getInflationRate(); // qor_getInflationRate
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/read-tokenomics)

## unified-wallet

اشتق **حسابًا موحّدًا أصلي الإيثيريوم (eth-native)** ‏(SDK 0.6.0): مفتاح `eth_secp256k1` واحد
يُعرض بجميع عناوين QoreChain الثلاثة مع رصيد واحد مشترك، بالإضافة إلى
زوج مفاتيح ML-DSA-87 المرتبط بالعنوان. يعمل بالكامل دون اتصال.

```ts
import {
  deriveUnifiedAccount,
  qoreAddresses,
  generatePqcRecoveryCode,
  unifiedAccountFromSeed,
} from "@qorechain/sdk";

const account = await deriveUnifiedAccount(mnemonic);
console.log(account.cosmos); // "qor1…"  — Native lane
console.log(account.evm);    // "0x…"    — EVM lane
console.log(account.svm);    // base58   — SVM lane (same 20 bytes)

// Decode any one encoding into all three.
const all = qoreAddresses({ evm: account.evm });

// Or derive from a raw 32-byte seed instead of a mnemonic. Since SDK 0.13.0 the
// seed path also needs a QRC1 recovery code (or an independent 32-byte PQC secret).
// Create the code once and keep it apart from the seed: a different code gives a
// different ML-DSA-87 key.
const recoveryCode = generatePqcRecoveryCode();
const fromSeed = unifiedAccountFromSeed(seed32, { recoveryCode });
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/unified-wallet)

## authenticator-spend

ابنِ رسالة `MsgExecuteCosmos` تُقدَّم عبر مُرحِّل (relayer) على مسار المصادِقات الأصلي
(SDK 0.7.0، السلسلة v3.1.85؛ وحدة `abstractaccount` معطَّلة على الشبكة الرئيسية
ومفعَّلة على شبكة الاختبار، لذا لا يمكن استخدام هذا المسار على الشبكة الرئيسية بعد): يوقّع مفتاح ed25519 على نمط Phantom
ملخّص المصادقة المفصول بالنطاق (domain-separated)، وتصبح الرسالة الناتجة جاهزة كي يبثّها
المُرحِّل (المُرحِّل يدفع الرسوم؛ ولا يُنتج المفتاح الخارجي أبدًا توقيعًا مشتركًا
بـ ML-DSA). تشغيل تجريبي جاف — لا يتطلب أي عقدة.

```ts
import {
  buildPhantomExecuteCosmos,
  cosmosAuthSignBytes,
  qorechainRegistry,
} from "@qorechain/sdk";

// Show the exact 32-byte digest the wallet signs (byte-exact vs the chain).
const digest = cosmosAuthSignBytes({ chainId, account, pubkey, to, amount, nonce });

// Build the relayer-ready message: the Phantom wallet signs the digest.
const msg = await buildPhantomExecuteCosmos({
  wallet,                 // window.solana in a browser
  relayer,                // submits + pays fees (a DIFFERENT account)
  chainId,
  account,                // the canonical PQC-required owner
  to,
  amount: "100uqor",
  nonce,                  // the per-authenticator sequence
});

// Prove it encodes via the default registry (what the relayer broadcasts).
const bytes = qorechainRegistry().encode(msg);
```

[المصدر](https://github.com/qorechain/qorechain-sdk/tree/main/examples/authenticator-spend)
· الشرح الكامل:
[المصادِقات والإنفاق المفوَّض](/sdk/guides/authenticators)
