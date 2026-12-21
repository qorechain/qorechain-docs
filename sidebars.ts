import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// Each top-level category exposes a generated-index landing page at a fixed
// slug so the old GitBook section URLs (and llms.txt consumers) keep resolving.
const sidebars: SidebarsConfig = {
  docsSidebar: [
    {
      type: "category",
      label: "Introduction",
      link: {
        type: "generated-index",
        slug: "/introduction",
        description:
          "Start here for a high-level overview of QoreChain — what it is, its architecture, and its key features.",
      },
      items: [
        "introduction/what-is-qorechain",
        "introduction/architecture-overview",
        "introduction/key-features",
        "introduction/whats-new-v330",
      ],
    },
    {
      type: "category",
      label: "Getting Started",
      link: {
        type: "generated-index",
        slug: "/getting-started",
        description:
          "Set up a wallet, connect to mainnet or testnet, and send your first transaction.",
      },
      items: [
        "getting-started/quickstart",
        "getting-started/wallet-setup",
        "getting-started/connecting-to-mainnet",
        "getting-started/connecting-to-testnet",
        "getting-started/first-transaction",
        "getting-started/deploy-in-5-minutes",
      ],
    },
    {
      type: "category",
      label: "Build Before Q-Day",
      link: {
        type: "generated-index",
        slug: "/build-before-qday",
        description:
          "Step-by-step guides for the Build Before Q-Day workshops: start from nothing installed and finish with working post-quantum QoreChain apps.",
      },
      items: [
        "build-before-qday/overview",
        "build-before-qday/prerequisites",
        "build-before-qday/key-binding",
        {
          type: "category",
          label: "Workshop 1",
          link: { type: "doc", id: "build-before-qday/workshop-1/index" },
          items: [
            "build-before-qday/workshop-1/apps/qday-counter",
            "build-before-qday/workshop-1/apps/qday-guestbook",
            "build-before-qday/workshop-1/apps/hybrid-inspector",
            "build-before-qday/workshop-1/apps/rust-qday-pay",
            "build-before-qday/workshop-1/apps/java-tipjar",
            "build-before-qday/workshop-1/apps/python-airdrop",
            "build-before-qday/workshop-1/kits",
          ],
        },
        "build-before-qday/workshop-2/index",
        "build-before-qday/workshop-3/index",
        "build-before-qday/workshop-4/index",
      ],
    },
    {
      type: "category",
      label: "User Guide",
      link: {
        type: "generated-index",
        slug: "/user-guide",
        description:
          "Everyday operations on QoreChain — tokens, staking, governance, bridging, and gas abstraction.",
      },
      items: [
        "user-guide/token-operations",
        "user-guide/staking-and-delegation",
        "user-guide/governance",
        "user-guide/xqore-staking",
        "user-guide/bridging-assets",
        "user-guide/deploying-rollups",
        "user-guide/gas-abstraction",
        "user-guide/guardians",
        "user-guide/quantum-vault",
      ],
    },
    {
      type: "category",
      label: "Developer Guide",
      link: {
        type: "generated-index",
        slug: "/developer-guide",
        description:
          "Build on QoreChain — EVM, CosmWasm, and SVM development, cross-VM interoperability, and running nodes.",
      },
      items: [
        "developer-guide/building-from-source",
        "developer-guide/evm-development",
        "developer-guide/evm-window-reference",
        "developer-guide/cosmwasm-development",
        "developer-guide/cosmwasm-gas-and-limits",
        "developer-guide/svm-development",
        "developer-guide/svm-lane-v328",
        "developer-guide/svm-testnet-v329",
        "developer-guide/cross-vm-interoperability",
        "developer-guide/cross-vm-reference",
        "developer-guide/governance-proposals-contracts",
        "developer-guide/evm-precompiles",
        "developer-guide/account-abstraction",
        "developer-guide/post-quantum-signing",
        "developer-guide/key-registration",
        "developer-guide/running-a-validator",
        "developer-guide/running-a-node",
        "developer-guide/node-operators-v328",
        "developer-guide/upgrade-v330",
        "developer-guide/node-operators-v330",
        "developer-guide/kem-keys",
        "developer-guide/recovery-envelope",
        "developer-guide/linked-key-signing",
        "developer-guide/cross-vm-callback",
        "developer-guide/svm-v330",
        "developer-guide/qcb-bridge",
        "developer-guide/usdt-gas",
        "developer-guide/quantum-vault-cli",
        "developer-guide/exchange-integration",
      ],
    },
    {
      type: "category",
      label: "Architecture",
      link: {
        type: "generated-index",
        slug: "/architecture",
        description:
          "How QoreChain works under the hood — consensus, post-quantum security, multi-VM layers, tokenomics, and more.",
      },
      items: [
        "architecture/consensus-mechanism",
        "architecture/prism-consensus-engine",
        "architecture/post-quantum-security",
        "architecture/ai-engine",
        "architecture/multilayer-architecture",
        "architecture/tokenomics",
        "architecture/bridge-architecture",
        "architecture/amm",
        "architecture/chain-licensing",
        "architecture/mev-protection-fairblock",
        "architecture/btc-restaking-babylon",
        "architecture/rollup-development-kit",
      ],
    },
    {
      type: "category",
      label: "Rollups",
      link: {
        type: "generated-index",
        slug: "/rollups",
        description:
          "Deploy and operate rollups with the QoreChain Rollup Development Kit — profiles, data availability, and withdrawals.",
      },
      items: [
        "rollups/overview",
        "rollups/why-qorechain-rdk",
        "rollups/preset-profiles",
        "rollups/deploying-a-rollup",
        "rollups/settlement-receipts",
        "rollups/qcai-copilot",
        "rollups/multi-vm",
        "rollups/watchtower",
        "rollups/data-availability",
        "rollups/zk-stark-withdrawals",
        "rollups/rdk-v328",
        "rollups/rdk-v330",
      ],
    },
    {
      type: "category",
      label: "Light Node",
      link: {
        type: "generated-index",
        slug: "/light-node",
        description:
          "Run a QoreChain light node — SX and UX editions, registration and licensing, rewards and monitoring.",
      },
      items: [
        "light-node/overview",
        "light-node/sx-edition",
        "light-node/ux-edition",
        "light-node/registration-and-licensing",
        "light-node/rewards-and-monitoring",
      ],
    },
    {
      type: "category",
      label: "QoreChain SDK",
      link: {
        type: "generated-index",
        slug: "/sdk",
        description:
          "The public dApp SDK for building on QoreChain — install, quickstart, guides, concepts, and reference.",
      },
      items: [
        "sdk/overview",
        "sdk/why-qorechain",
        "sdk/install",
        "sdk/quickstart",
        {
          type: "category",
          label: "Guides",
          link: { type: "generated-index" },
          items: [
            "sdk/guides/evm",
            "sdk/guides/svm",
            "sdk/guides/cosmwasm",
            "sdk/guides/cross-vm",
            "sdk/guides/ai-preflight",
            "sdk/guides/quantum-safe",
            "sdk/guides/react",
            "sdk/guides/authenticators",
          ],
        },
        {
          type: "category",
          label: "Concepts",
          link: { type: "generated-index" },
          items: [
            "sdk/concepts/architecture",
            "sdk/concepts/accounts-pqc",
          ],
        },
        {
          type: "category",
          label: "Reference",
          link: { type: "generated-index" },
          items: [
            "sdk/reference/network",
            "sdk/reference/cli",
            "sdk/reference/api",
          ],
        },
        "sdk/examples",
        "sdk/faq",
      ],
    },
    {
      type: "category",
      label: "Developer Packages",
      link: {
        type: "generated-index",
        slug: "/developer-tools",
        description:
          "Every public QoreChain package: what it is, what is new in it, how to use it, how to access it, and where it is published.",
      },
      items: [
        "developer-tools/overview",
        "developer-tools/wallet-adapter",
        "developer-tools/chain-bridge",
        "developer-tools/pqc-library",
        "developer-tools/scaffolders-and-cli",
        "developer-tools/qorex-integrations",
        "developer-tools/mcp",
        "developer-tools/qore-cli",
        "developer-tools/qoreseal",
        "developer-tools/pq-light-client",
        "developer-tools/custody-kit",
        "developer-tools/qorescan",
        "developer-tools/chain-dev-sdk",
        "developer-tools/asset-kit",
      ],
    },
    {
      type: "category",
      label: "QORel",
      link: {
        type: "generated-index",
        slug: "/qorel",
        description:
          "QoreChain's IBC relayer: a Hermes fork that adds the hybrid post-quantum signature QoreChain requires. Install, quickstart, configuration, operations, and signing from any language.",
      },
      items: [
        "qorel/overview",
        "qorel/whats-new",
        "qorel/install",
        "qorel/quickstart",
        "qorel/configuration",
        "qorel/running-next-to-a-validator",
        "qorel/monitoring",
        "qorel/signing-from-any-language",
        "qorel/troubleshooting",
      ],
    },
    {
      type: "category",
      label: "QoreSign",
      link: {
        type: "generated-index",
        slug: "/qoresign",
        description:
          "Hybrid secp256k1 + ML-DSA-87 signing for wallets and backends: quickstart, guides, wire-format specifications, and test vectors.",
      },
      items: [
        "qoresign/overview",
        "qoresign/quickstart",
        {
          type: "category",
          label: "Guides",
          key: "qoresign-guides",
          link: { type: "generated-index", slug: "/qoresign/guides" },
          items: [
            "qoresign/guides/keplr-compatible-wallets",
            "qoresign/guides/sign-in",
            "qoresign/guides/evm-quantum-ready",
            "qoresign/guides/key-derivation",
            "qoresign/guides/sizes-and-transport",
          ],
        },
        {
          type: "category",
          label: "Specifications",
          key: "qoresign-specifications",
          link: { type: "generated-index", slug: "/qoresign/spec" },
          items: [
            "qoresign/spec/hybrid-signing-v1",
            "qoresign/spec/siwq-v1",
            "qoresign/spec/message-signing-v1",
            "qoresign/spec/hd-derivation-draft",
          ],
        },
        "qoresign/vectors",
      ],
    },
    {
      type: "category",
      label: "Dashboard",
      link: {
        type: "generated-index",
        slug: "/dashboard",
        description:
          "The QoreChain Dashboard — explorer, wallet, trading, bridge, contract tooling, staking, faucet, quests, and tools.",
      },
      items: [
        "dashboard/overview",
        "dashboard/explorer",
        "dashboard/wallet",
        "dashboard/trade",
        "dashboard/bridge",
        "dashboard/smart-contract-creator",
        "dashboard/contract-auditor",
        "dashboard/staking-and-validators",
        "dashboard/validators",
        "dashboard/faucet",
        "dashboard/quests",
        "dashboard/tools-hub",
        "dashboard/developers",
      ],
    },
    {
      type: "category",
      label: "QoreX Wallet",
      link: {
        type: "generated-index",
        slug: "/qorex",
        description:
          "QoreX — the official non-custodial wallet for QoreChain, with hybrid ML-DSA-87 signing on the native lane: mobile app and browser extension. Set up, send and receive, stake, recover, and connect to dApps.",
      },
      items: [
        "qorex/overview",
        "qorex/whats-new-129",
        "qorex/browser-extension",
        "qorex/getting-started",
        "qorex/send-and-receive",
        "qorex/my-money",
        "qorex/portfolio-and-staking",
        "qorex/security-and-recovery",
        "qorex/account-and-dashboard",
        "qorex/dapp-browser",
        "qorex/dapp-integration",
        "qorex/developer-mode",
        "qorex/testnet-features",
        "qorex/troubleshooting",
      ],
    },
    {
      type: "category",
      label: "QCAIA Community Bot",
      link: {
        type: "generated-index",
        slug: "/qcaia",
        description:
          "The QCAIA community bot for Discord and Telegram — what it does and how to use it.",
      },
      items: [
        "qcaia/overview",
        "qcaia/discord",
        "qcaia/telegram",
        "qcaia/examples",
      ],
    },
    {
      type: "category",
      label: "API Reference",
      link: {
        type: "generated-index",
        slug: "/api-reference",
        description:
          "REST, gRPC, JSON-RPC, and WebSocket interfaces for interacting with QoreChain programmatically.",
      },
      items: [
        "api-reference/rest-grpc-endpoints",
        "api-reference/json-rpc-qor_-namespace",
        "api-reference/json-rpc-eth_-namespace",
        "api-reference/json-rpc-solana-compatible",
        "api-reference/websocket-events",
      ],
    },
    {
      type: "category",
      label: "CLI Reference",
      link: {
        type: "generated-index",
        slug: "/cli-reference",
        description:
          "Command-line reference for node, transaction, and query operations.",
      },
      items: [
        "cli-reference/node-commands",
        "cli-reference/transaction-commands",
        "cli-reference/query-commands",
      ],
    },
    {
      type: "category",
      label: "Appendix",
      link: {
        type: "generated-index",
        slug: "/appendix",
        description:
          "Reference material — glossary, chain parameters, and version history.",
      },
      items: [
        "appendix/glossary",
        "appendix/chain-parameters",
        "appendix/version-history",
        "appendix/networks",
        "appendix/faq",
      ],
    },
  ],
};

export default sidebars;
