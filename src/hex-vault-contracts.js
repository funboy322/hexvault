import { defineChain, isAddress } from "viem";

const DEFAULT_MINIEVM_CHAIN_ID = Number(
  import.meta.env.VITE_MINIEVM_CHAIN_ID || "2124225178762456",
);
const DEFAULT_MINIEVM_RPC_URL =
  import.meta.env.VITE_MINIEVM_RPC_URL || "https://jsonrpc-evm-1.anvil.asia-southeast.initia.xyz";

export const miniEvmChain = defineChain({
  id: DEFAULT_MINIEVM_CHAIN_ID,
  name: "Initia MiniEVM",
  nativeCurrency: {
    name: "INIT",
    symbol: "INIT",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [DEFAULT_MINIEVM_RPC_URL],
    },
  },
});

export const HEX_VAULT_REWARDS_ADDRESS =
  import.meta.env.VITE_HEX_VAULT_REWARDS_CONTRACT || "";
export const VAULT_SHARDS_ADDRESS =
  import.meta.env.VITE_VAULT_SHARDS_CONTRACT || "";
export const CLEARANCE_PASS_ADDRESS =
  import.meta.env.VITE_CLEARANCE_PASS_CONTRACT || "";

function isConfiguredAddress(value) {
  return Boolean(value) && value !== "0x0000000000000000000000000000000000000000" && isAddress(value);
}

export function hexVaultRewardsConfigured() {
  return isConfiguredAddress(HEX_VAULT_REWARDS_ADDRESS);
}

export const hexVaultRunClaimComponents = [
  { name: "runId", type: "bytes32" },
  { name: "mode", type: "uint8" },
  { name: "cachesOpened", type: "uint32" },
  { name: "steps", type: "uint32" },
  { name: "chargesUsed", type: "uint32" },
  { name: "wardensFractured", type: "uint32" },
  { name: "durationSeconds", type: "uint32" },
  { name: "extracted", type: "bool" },
  { name: "shardRecovered", type: "bool" },
];

export const HEX_VAULT_REWARDS_ABI = [
  {
    type: "function",
    stateMutability: "nonpayable",
    name: "mintVaultShards",
    inputs: [{ name: "claim", type: "tuple", components: hexVaultRunClaimComponents }],
    outputs: [{ name: "mintedAmount", type: "uint256" }],
  },
  {
    type: "function",
    stateMutability: "nonpayable",
    name: "mintClearancePass",
    inputs: [{ name: "claim", type: "tuple", components: hexVaultRunClaimComponents }],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
  {
    type: "function",
    stateMutability: "view",
    name: "previewShardReward",
    inputs: [{ name: "claim", type: "tuple", components: hexVaultRunClaimComponents }],
    outputs: [{ name: "", type: "uint256" }],
  },
];
