# Hex Vault Deployment

## Goal

Deploy the live reward stack to Initia MiniEVM and connect the frontend to real contract addresses.

Contracts:

- `VaultShards.sol`
- `ClearancePass.sol`
- `HexVaultRewards.sol`

Current live deployment:

- `Vault Shards`: `0x223234543f579ddb77325fcbf4398ba3a5dd7b47`
- `Clearance Pass`: `0xc61674e7473b89f856162a2529ac44d0ea19a343`
- `Hex Vault Rewards`: `0x604aca04f3154c523f63f31f7456cef50c6c8df3`

## Prerequisites

- Node.js `22.x` LTS is recommended
- a funded MiniEVM deployer wallet
- access to the live MiniEVM RPC endpoint

## 1. Prepare Environment

Copy the example env file:

```bash
cp .env.example .env
```

Fill in:

- `MINIEVM_RPC_URL`
- `MINIEVM_CHAIN_ID`
- `PRIVATE_KEY`

Leave the `VITE_*_CONTRACT` values as zero addresses for now.

## 2. Compile Contracts

```bash
npm run contracts:compile
```

If Hardhat complains about your Node version, switch to Node `22.x` and rerun.

## 3. Deploy

```bash
npm run contracts:deploy
```

The script will:

- deploy `VaultShards`
- deploy `ClearancePass`
- deploy `HexVaultRewards`
- transfer ownership of the token and NFT contracts to `HexVaultRewards`
- write a deployment JSON file into `deployments/`

Current default endpoint in the project:

- `https://jsonrpc-evm-1.anvil.asia-southeast.initia.xyz`

## 4. Update Frontend Env

Copy the emitted addresses into `.env`:

- `VITE_VAULT_SHARDS_CONTRACT`
- `VITE_CLEARANCE_PASS_CONTRACT`
- `VITE_HEX_VAULT_REWARDS_CONTRACT`

Then restart the frontend:

```bash
npm start
```

For the current live setup, those values are:

- `VITE_VAULT_SHARDS_CONTRACT=0x223234543f579ddb77325fcbf4398ba3a5dd7b47`
- `VITE_CLEARANCE_PASS_CONTRACT=0xc61674e7473b89f856162a2529ac44d0ea19a343`
- `VITE_HEX_VAULT_REWARDS_CONTRACT=0x604aca04f3154c523f63f31f7456cef50c6c8df3`

## 5. Verify The Flow

On the running app:

1. Connect wallet
2. Launch a run
3. Reach a successful extraction
4. Click `Mint Vault Shards`
5. Click `Mint Clearance NFT`
6. Save the tx hashes for the submission

CLI fallback verification:

```bash
npm run contracts:verify-mint
```

This sends one live `Vault Shards` mint and one live `Clearance Pass` mint using a fresh `runId`, which is useful if the browser wallet flow becomes flaky during final submission prep.

## Output Artifacts

After successful deploy, keep:

- `.env` with live frontend addresses
- `deployments/minievm-<chainId>.json`
- at least one reward tx hash
- screenshots or video of the mint flow

Current deployment tx hashes:

- `VaultShards`: `0x9cf4a308fcc9763ed3e067ae1a68975858a2994e847b05cc2e8dc3f0b3467586`
- `ClearancePass`: `0x50433fd74469564fbc111b43f0d33f624368513a7393dc8e57e426b50521f511`
- `HexVaultRewards`: `0x1bad604a27a0e590cfe2d5d347bf5ec6f27082bd8d9a867ef230e5d0ef2d9c4a`

## Important Notes

- The frontend only performs real minting when the `VITE_*_CONTRACT` addresses are set.
- Without deployed addresses, the mint buttons should fail gracefully rather than pretending the mint happened.
- The current local dev flow is already pointed at live deployed contracts.
- For faster demo capture, use `hexVaultDebug.mintReady()` in the browser console to jump straight to the reward screen.
