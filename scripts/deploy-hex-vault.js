import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import {
  createPublicClient,
  createWalletClient,
  defineChain,
  getContract,
  http,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

dotenv.config();

const artifact = (name) =>
  JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), "artifacts", "contracts", `${name}.sol`, `${name}.json`),
      "utf8",
    ),
  );

const rpcUrl =
  process.env.MINIEVM_RPC_URL || "https://jsonrpc-evm-1.anvil.asia-southeast.initia.xyz";
const chainId = Number(process.env.MINIEVM_CHAIN_ID || "2124225178762456");
const rawPrivateKey = process.env.PRIVATE_KEY;

if (!rawPrivateKey) {
  throw new Error("PRIVATE_KEY is required in .env to deploy contracts.");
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

const DEFAULT_DEPLOY_GAS = 20_000_000n;
const DEFAULT_CALL_GAS = 500_000n;

async function waitForAddress(hash) {
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (!receipt.contractAddress) {
    throw new Error(`Deployment tx ${hash} did not return a contract address.`);
  }
  return receipt.contractAddress;
}

async function resolveTxOverrides(gas) {
  const gasPrice = await publicClient.getGasPrice();
  return {
    chain,
    account,
    type: "legacy",
    gasPrice,
    gas,
  };
}

async function main() {
  const vaultShardsArtifact = artifact("VaultShards");
  const clearancePassArtifact = artifact("ClearancePass");
  const rewardsArtifact = artifact("HexVaultRewards");
  const balance = await publicClient.getBalance({ address: account.address });

  console.log("Deploying with account:", account.address);
  console.log("RPC:", rpcUrl);
  console.log("Chain ID:", chainId);
  console.log("Balance (wei):", balance.toString());

  if (balance === 0n) {
    throw new Error(
      `Deployer ${account.address} has 0 INIT on MiniEVM. Fund the wallet first, then rerun npm run contracts:deploy.`,
    );
  }

  const vaultShardsHash = await walletClient.deployContract({
    abi: vaultShardsArtifact.abi,
    bytecode: vaultShardsArtifact.bytecode,
    ...(await resolveTxOverrides(DEFAULT_DEPLOY_GAS)),
  });
  const vaultShards = await waitForAddress(vaultShardsHash);

  const clearancePassHash = await walletClient.deployContract({
    abi: clearancePassArtifact.abi,
    bytecode: clearancePassArtifact.bytecode,
    ...(await resolveTxOverrides(DEFAULT_DEPLOY_GAS)),
  });
  const clearancePass = await waitForAddress(clearancePassHash);

  const rewardsHash = await walletClient.deployContract({
    abi: rewardsArtifact.abi,
    bytecode: rewardsArtifact.bytecode,
    args: [vaultShards, clearancePass],
    ...(await resolveTxOverrides(DEFAULT_DEPLOY_GAS)),
  });
  const rewards = await waitForAddress(rewardsHash);

  const vaultShardsContract = getContract({
    address: vaultShards,
    abi: vaultShardsArtifact.abi,
    client: { wallet: walletClient, public: publicClient },
  });
  const clearancePassContract = getContract({
    address: clearancePass,
    abi: clearancePassArtifact.abi,
    client: { wallet: walletClient, public: publicClient },
  });

  const transferVaultHash = await vaultShardsContract.write.transferOwnership(
    [rewards],
    await resolveTxOverrides(DEFAULT_CALL_GAS),
  );
  await publicClient.waitForTransactionReceipt({ hash: transferVaultHash });

  const transferPassHash = await clearancePassContract.write.transferOwnership(
    [rewards],
    await resolveTxOverrides(DEFAULT_CALL_GAS),
  );
  await publicClient.waitForTransactionReceipt({ hash: transferPassHash });

  const deployment = {
    chainId,
    rpcUrl,
    deployer: account.address,
    vaultShards,
    clearancePass,
    rewards,
    deploymentHashes: {
      vaultShards: vaultShardsHash,
      clearancePass: clearancePassHash,
      rewards: rewardsHash,
      transferVaultOwnership: transferVaultHash,
      transferPassOwnership: transferPassHash,
    },
  };

  const outDir = path.join(process.cwd(), "deployments");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, `minievm-${chainId}.json`),
    `${JSON.stringify(deployment, null, 2)}\n`,
  );

  console.log(JSON.stringify(deployment, null, 2));
  console.log("");
  console.log("Set these in .env before running the frontend:");
  console.log(`VITE_VAULT_SHARDS_CONTRACT=${vaultShards}`);
  console.log(`VITE_CLEARANCE_PASS_CONTRACT=${clearancePass}`);
  console.log(`VITE_HEX_VAULT_REWARDS_CONTRACT=${rewards}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
