import dotenv from "dotenv";
import { createPublicClient, createWalletClient, defineChain, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { writeContract } from "viem/actions";

dotenv.config();

const rpcUrl =
  process.env.MINIEVM_RPC_URL || "https://jsonrpc-evm-1.anvil.asia-southeast.initia.xyz";
const chainId = Number(process.env.MINIEVM_CHAIN_ID || "2124225178762456");
const rewardsAddress = process.env.VITE_HEX_VAULT_REWARDS_CONTRACT;
const rawPrivateKey = process.env.PRIVATE_KEY;

if (!rawPrivateKey) {
  throw new Error("PRIVATE_KEY is required in .env to verify live minting.");
}

if (!rewardsAddress || rewardsAddress === "0x0000000000000000000000000000000000000000") {
  throw new Error("VITE_HEX_VAULT_REWARDS_CONTRACT must be set to a live rewards contract.");
}

const privateKey = rawPrivateKey.startsWith("0x") ? rawPrivateKey : `0x${rawPrivateKey}`;
const account = privateKeyToAccount(privateKey);

const chain = defineChain({
  id: chainId,
  name: "Initia MiniEVM",
  nativeCurrency: {
    name: "INIT",
    symbol: "INIT",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [rpcUrl],
    },
  },
});

const publicClient = createPublicClient({
  chain,
  transport: http(),
});

const walletClient = createWalletClient({
  account,
  chain,
  transport: http(),
});

const runClaimComponents = [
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

const rewardsAbi = [
  {
    type: "function",
    stateMutability: "nonpayable",
    name: "mintVaultShards",
    inputs: [{ name: "claim", type: "tuple", components: runClaimComponents }],
    outputs: [{ name: "mintedAmount", type: "uint256" }],
  },
  {
    type: "function",
    stateMutability: "nonpayable",
    name: "mintClearancePass",
    inputs: [{ name: "claim", type: "tuple", components: runClaimComponents }],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
];

function makeRunId() {
  const seed = `verify-${Date.now()}-${Math.random()}`;
  return `0x${Buffer.from(seed.padEnd(32, "0")).toString("hex").slice(0, 64)}`;
}

async function main() {
  const gasPrice = await publicClient.getGasPrice();
  const claim = {
    runId: makeRunId(),
    mode: 0,
    cachesOpened: 3,
    steps: 24,
    chargesUsed: 1,
    wardensFractured: 1,
    durationSeconds: 90,
    extracted: true,
    shardRecovered: true,
  };

  console.log(
    JSON.stringify(
      {
        account: account.address,
        rewardsAddress,
        runId: claim.runId,
        gasPrice: gasPrice.toString(),
      },
      null,
      2,
    ),
  );

  const baseArgs = {
    address: rewardsAddress,
    abi: rewardsAbi,
    args: [claim],
    account,
    chain,
    type: "legacy",
    gasPrice,
  };

  const shardsHash = await writeContract(walletClient, {
    ...baseArgs,
    functionName: "mintVaultShards",
  });
  const shardsReceipt = await publicClient.waitForTransactionReceipt({
    hash: shardsHash,
    timeout: 120000,
  });

  const nftHash = await writeContract(walletClient, {
    ...baseArgs,
    functionName: "mintClearancePass",
  });
  const nftReceipt = await publicClient.waitForTransactionReceipt({
    hash: nftHash,
    timeout: 120000,
  });

  console.log(
    JSON.stringify(
      {
        shardsHash,
        shardsStatus: shardsReceipt.status,
        nftHash,
        nftStatus: nftReceipt.status,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
