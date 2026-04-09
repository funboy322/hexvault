import React, { useEffect } from "https://esm.sh/react@19.2.0";
import { createRoot } from "https://esm.sh/react-dom@19.2.0/client";
import { QueryClient, QueryClientProvider } from "https://esm.sh/@tanstack/react-query@5.96.2";
import { createConfig, http, useSignMessage, WagmiProvider } from "https://esm.sh/wagmi@2.17.2";
import { mainnet } from "https://esm.sh/wagmi@2.17.2/chains";
import {
  TESTNET,
  initiaPrivyWalletConnector,
  injectStyles,
  InterwovenKitProvider,
  useInterwovenKit,
} from "https://esm.sh/@initia/interwovenkit-react@2.5.1";
import InterwovenKitStyles from "https://esm.sh/@initia/interwovenkit-react@2.5.1/styles.js";

const STORAGE_KEY = "ghost-vault-initia-shell";
const SYNC_EVENT = "genesis-heist-shell-sync";
const CHAIN_ID = TESTNET.defaultChainId;
const BRIDGE_DEFAULTS = {
  srcChainId: TESTNET.defaultChainId,
  srcDenom: "uinit",
};
const AUTO_SIGN_CONFIG = {
  [CHAIN_ID]: ["/cosmos.bank.v1beta1.MsgSend"],
};

const wagmiConfig = createConfig({
  connectors: [initiaPrivyWalletConnector],
  chains: [mainnet],
  transports: {
    [mainnet.id]: http(),
  },
});

const queryClient = new QueryClient();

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
    "Genesis Heist Run Proof",
    `wallet: ${accountLabel || "unknown"}`,
    `mode: ${safe.modeLabel || safe.mode || "unknown"}`,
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
      disconnect: async () => {
        disconnect();
        writeShellState(defaultShellState());
      },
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
  ]);

  return null;
}

function WalletShellApp() {
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(
      WagmiProvider,
      { config: wagmiConfig },
      React.createElement(
        InterwovenKitProvider,
        Object.assign({}, TESTNET, {
          theme: "dark",
          enableAutoSign: AUTO_SIGN_CONFIG,
        }),
        React.createElement(WalletBridge),
      ),
    ),
  );
}

const rootNode = document.getElementById("wallet-shell-root");
if (rootNode) {
  createRoot(rootNode).render(React.createElement(WalletShellApp));
}
