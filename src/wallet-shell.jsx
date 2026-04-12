import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { writeContract } from "viem/actions";
import {
  createConfig,
  http,
  useAccount,
  useConnectorClient,
  usePublicClient,
  useSignMessage,
  useSwitchChain,
  WagmiProvider,
} from "wagmi";
import {
  TESTNET,
  initiaPrivyWalletConnector,
  injectStyles,
  InterwovenKitProvider,
  useInterwovenKit,
} from "@initia/interwovenkit-react";
import InterwovenKitStyles from "@initia/interwovenkit-react/styles.js";
import {
  HEX_VAULT_REWARDS_ABI,
  HEX_VAULT_REWARDS_ADDRESS,
  hexVaultRewardsConfigured,
  miniEvmChain,
} from "./hex-vault-contracts.js";

const STORAGE_KEY = "ghost-vault-initia-shell";
const SYNC_EVENT = "genesis-heist-shell-sync";
const CHAIN_ID = TESTNET.defaultChainId;
const BRIDGE_DEFAULTS = {
  srcChainId: TESTNET.defaultChainId,
  srcDenom: "uinit",
};
const AUTO_SIGN_CONFIG = {
  [CHAIN_ID]: ["/cosmos.bank.v1beta1.MsgSend", "/minievm.evm.v1.MsgCall"],
};

const wagmiConfig = createConfig({
  connectors: [initiaPrivyWalletConnector],
  chains: [miniEvmChain],
  transports: {
    [miniEvmChain.id]: http(),
  },
});

const queryClient = new QueryClient();
const WALLET_READY_RETRY_MS = 350;
const WALLET_READY_TIMEOUT_MS = 8_000;

function defaultShellState() {
  return {
    connected: false,
    accountLabel: "Offline",
    autoSign: false,
    autoSignExpiresAt: null,
    bridged: false,
    bridgeAsset: BRIDGE_DEFAULTS.srcDenom,
    bridgeSource: BRIDGE_DEFAULTS.srcChainId,
    lastProof: "Pending",
    proofSubmitted: false,
    proofSignature: null,
    proofSignedAt: null,
    walletUnavailable: false,
    walletUnavailableReason: null,
  };
}

function readShellState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultShellState();
    }
    return Object.assign(defaultShellState(), JSON.parse(raw));
  } catch (error) {
    return defaultShellState();
  }
}

function writeShellState(patch) {
  const nextState = Object.assign(defaultShellState(), readShellState(), patch);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  window.dispatchEvent(
    new CustomEvent(SYNC_EVENT, {
      detail: nextState,
    }),
  );
  return nextState;
}

function buildProofMessage(debrief, accountLabel) {
  const now = new Date().toISOString();
  const safe = debrief || {};
  return [
    "Hex Vault Run Proof",
    `wallet: ${accountLabel || "unknown"}`,
    `mode: ${safe.modeLabel || safe.mode || "unknown"}`,
    `run_id: ${safe.runId || "unknown"}`,
    `result: ${safe.resultLabel || safe.result || "unknown"}`,
    `shard: ${safe.shardLabel || "Unknown"}`,
    `caches: ${safe.cachesRecovered ?? 0}`,
    `steps: ${safe.stepsTaken ?? 0}`,
    `charges_used: ${safe.chargesUsed ?? 0}`,
    `warden_kills: ${safe.wardenKills ?? 0}`,
    `extraction: ${safe.extractionLabel || "Unknown"}`,
    `signed_at: ${now}`,
  ].join("\n");
}

function buildActionMessage(label, payload, accountLabel) {
  return [
    `Hex Vault Action Signature`,
    `wallet: ${accountLabel || "unknown"}`,
    `action: ${label}`,
    `payload: ${JSON.stringify(payload || {})}`,
    `signed_at: ${new Date().toISOString()}`,
  ].join("\n");
}

function buildMintMessage(kind, debrief, accountLabel) {
  const safe = debrief || {};
  return [
    `Hex Vault Reward Mint`,
    `wallet: ${accountLabel || "unknown"}`,
    `kind: ${kind}`,
    `run_id: ${safe.runId || "unknown"}`,
    `mode: ${safe.modeLabel || safe.mode || "unknown"}`,
    `result: ${safe.resultLabel || safe.result || "unknown"}`,
    `steps: ${safe.steps ?? 0}`,
    `caches: ${safe.cachesOpened ?? 0}`,
    `signed_at: ${new Date().toISOString()}`,
  ].join("\n");
}

function modeKeyToId(modeKey) {
  if (modeKey === "silent") return 0;
  if (modeKey === "greedy") return 1;
  if (modeKey === "speed") return 2;
  return 0;
}

function buildRunClaim(debrief) {
  const safe = debrief || {};
  return {
    runId: safe.runId || "0x" + "0".repeat(64),
    mode: modeKeyToId(safe.modeKey || safe.mode),
    cachesOpened: Number(safe.cachesOpened || 0),
    steps: Number(safe.steps || 0),
    chargesUsed: Number(safe.chargesUsed || 0),
    wardensFractured: Number(safe.wardensFractured || 0),
    durationSeconds: Number(safe.durationSeconds || 0),
    extracted: Boolean(safe.extracted),
    shardRecovered: Boolean(safe.shardRecovered),
  };
}

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function buildWriteOverrides(publicClient, walletClient) {
  const gasPrice = await publicClient.getGasPrice();
  return {
    chain: miniEvmChain,
    account: walletClient.account,
    type: "legacy",
    gasPrice,
  };
}

async function resolveMiniEvmContext(currentContext) {
  let latest = currentContext;
  const deadline = Date.now() + WALLET_READY_TIMEOUT_MS;

  if (latest.chainId !== miniEvmChain.id && typeof latest.switchChainAsync === "function") {
    await latest.switchChainAsync({ chainId: miniEvmChain.id });
  }

  while (Date.now() < deadline) {
    const liveContext = window.genesisHeistWalletAPI?.getMiniEvmContext?.();
    if (liveContext) {
      latest = Object.assign({}, latest, liveContext);
    }
    if (latest.walletClient && latest.publicClient) {
      return latest;
    }
    await sleep(WALLET_READY_RETRY_MS);
  }

  throw new Error("MiniEVM wallet client is still preparing. Wait 2-3 seconds after Connect and try again.");
}

function WalletBridge() {
  const {
    address,
    initiaAddress,
    username,
    isConnected,
    openBridge,
    openConnect,
    openWallet,
    disconnect,
    autoSign,
  } = useInterwovenKit();
  const { chainId } = useAccount();
  const { data: walletClient } = useConnectorClient({ chainId: miniEvmChain.id });
  const publicClient = usePublicClient({ chainId: miniEvmChain.id });
  const { switchChainAsync } = useSwitchChain();
  const { signMessageAsync } = useSignMessage();

  const accountLabel = initiaAddress || username || address || "Offline";
  const autoSignEnabled = Boolean(autoSign.isEnabledByChain[CHAIN_ID]);
  const autoSignExpiry = autoSign.expiredAtByChain[CHAIN_ID];
  const autoSignExpiresAt = autoSignExpiry ? new Date(autoSignExpiry).getTime() : null;

  useEffect(() => {
    injectStyles(InterwovenKitStyles);
  }, []);

  useEffect(() => {
    const current = readShellState();
    writeShellState({
      connected: isConnected,
      accountLabel,
      autoSign: autoSignEnabled,
      autoSignExpiresAt,
      bridged: isConnected ? current.bridged : false,
      bridgeAsset: current.bridgeAsset,
      bridgeSource: current.bridgeSource,
      lastProof: isConnected
        ? (current.lastProof === "Pending" ? "Wallet Ready" : current.lastProof)
        : "Pending",
      proofSubmitted: isConnected ? current.proofSubmitted : false,
      proofSignature: isConnected ? current.proofSignature : null,
      proofSignedAt: isConnected ? current.proofSignedAt : null,
      walletUnavailable: false,
      walletUnavailableReason: null,
    });
  }, [accountLabel, autoSignEnabled, autoSignExpiresAt, isConnected]);

  useEffect(() => {
    const api = {
      connect: async () => {
        if (isConnected) {
          openWallet();
          return;
        }
        openConnect();
      },
      openWallet: async () => {
        if (!isConnected) {
          openConnect();
          return;
        }
        openWallet();
      },
      toggleAutoSign: async () => {
        if (!isConnected) {
          openConnect();
          return;
        }
        if (autoSignEnabled) {
          await autoSign.disable(CHAIN_ID);
          return;
        }
        await autoSign.enable(CHAIN_ID);
      },
      openBridge: async (defaults = {}) => {
        if (!isConnected) {
          openConnect();
          return;
        }
        writeShellState({
          bridged: true,
          bridgeSource: defaults.srcChainId || BRIDGE_DEFAULTS.srcChainId,
          bridgeAsset: defaults.srcDenom || BRIDGE_DEFAULTS.srcDenom,
          lastProof: readShellState().proofSubmitted ? "Signed" : "Bridge Ready",
          proofSubmitted: false,
        });
        openBridge(Object.assign({}, BRIDGE_DEFAULTS, defaults));
      },
      submitProof: async (debrief) => {
        if (!isConnected) {
          openConnect();
          return;
        }
        const signature = await signMessageAsync({
          message: buildProofMessage(debrief, accountLabel),
        });
        return writeShellState({
          lastProof: "Signed",
          proofSubmitted: true,
          proofSignature: signature,
          proofSignedAt: Date.now(),
        });
      },
      signAction: async (label, payload) => {
        if (!isConnected) {
          openConnect();
          return;
        }
        return signMessageAsync({
          message: buildActionMessage(label, payload, accountLabel),
        });
      },
      mintReward: async (kind, debrief) => {
        if (!isConnected) {
          openConnect();
          return;
        }
        if (!hexVaultRewardsConfigured()) {
          throw new Error("Rewards contract address is not configured in .env.");
        }

        const readyContext = await resolveMiniEvmContext({
          walletClient,
          publicClient,
          chainId,
          switchChainAsync,
        });

        const claim = buildRunClaim(debrief);
        const signature = await signMessageAsync({
          message: buildMintMessage(kind, debrief, accountLabel),
        });
        const txOverrides = await buildWriteOverrides(
          readyContext.publicClient,
          readyContext.walletClient,
        );
        const hash = await writeContract(readyContext.walletClient, {
          address: HEX_VAULT_REWARDS_ADDRESS,
          abi: HEX_VAULT_REWARDS_ABI,
          functionName: kind === "shards" ? "mintVaultShards" : "mintClearancePass",
          args: [claim],
          ...txOverrides,
        });
        await readyContext.publicClient.waitForTransactionReceipt({ hash });
        writeShellState({
          lastProof: kind === "shards" ? "Shards Minted Onchain" : "NFT Minted Onchain",
          proofSignature: hash,
          proofSignedAt: Date.now(),
        });
        return { hash, signature, claim };
      },
      disconnect: async () => {
        disconnect();
        writeShellState(defaultShellState());
      },
      getMiniEvmContext: () => ({
        walletClient,
        publicClient,
        chainId,
        switchChainAsync,
      }),
    };

    window.genesisHeistWalletAPI = api;
    window.dispatchEvent(
      new CustomEvent(SYNC_EVENT, {
        detail: readShellState(),
      }),
    );

    return () => {
      if (window.genesisHeistWalletAPI === api) {
        delete window.genesisHeistWalletAPI;
      }
    };
  }, [
    accountLabel,
    autoSign,
    autoSignEnabled,
    disconnect,
    isConnected,
    openBridge,
    openConnect,
    openWallet,
    signMessageAsync,
    publicClient,
    switchChainAsync,
    walletClient,
  ]);

  return null;
}

function WalletShellApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        <InterwovenKitProvider
          {...TESTNET}
          theme="dark"
          enableAutoSign={AUTO_SIGN_CONFIG}
        >
          <WalletBridge />
        </InterwovenKitProvider>
      </WagmiProvider>
    </QueryClientProvider>
  );
}

const rootNode = document.getElementById("wallet-shell-root");

if (rootNode) {
  const existingRoot = window.__hexVaultWalletRoot;
  const root = existingRoot || createRoot(rootNode);
  window.__hexVaultWalletRoot = root;
  root.render(<WalletShellApp />);
}
