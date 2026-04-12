import "@nomicfoundation/hardhat-ethers";
import dotenv from "dotenv";

dotenv.config();

const MINIEVM_RPC_URL =
  process.env.MINIEVM_RPC_URL || "https://jsonrpc-evm-1.anvil.asia-southeast.initia.xyz";
const MINIEVM_CHAIN_ID = Number(
  process.env.MINIEVM_CHAIN_ID || "2124225178762456",
);
const PRIVATE_KEY = process.env.PRIVATE_KEY
  ? process.env.PRIVATE_KEY.startsWith("0x")
    ? process.env.PRIVATE_KEY
    : `0x${process.env.PRIVATE_KEY}`
  : undefined;

const config = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  networks: {
    hardhat: {
      type: "edr-simulated",
    },
    minievm: {
      type: "http",
      url: MINIEVM_RPC_URL,
      chainId: MINIEVM_CHAIN_ID,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
  },
};

export default config;
