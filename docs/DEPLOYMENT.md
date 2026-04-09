# Hex Vault Deployment

## Goal

Deploy the live reward stack to Initia MiniEVM and connect the frontend to real contract addresses.

Contracts:

- `VaultShards.sol`
- `ClearancePass.sol`
- `HexVaultRewards.sol`

## Prerequisites

- Node.js `22.x` LTS is recommended
- a funded MiniEVM deployer wallet
- access to the MiniEVM RPC endpoint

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

## 4. Update Frontend Env

Copy the emitted addresses into `.env`:

- `VITE_VAULT_SHARDS_CONTRACT`
- `VITE_CLEARANCE_PASS_CONTRACT`
- `VITE_HEX_VAULT_REWARDS_CONTRACT`

Then restart the frontend:

```bash
npm start
```

## 5. Verify The Flow

On the running app:

1. Connect wallet
2. Launch a run
3. Reach a successful extraction
4. Click `Mint Vault Shards`
5. Click `Mint Clearance NFT`
6. Save the tx hashes for the submission

## Output Artifacts

After successful deploy, keep:

- `.env` with live frontend addresses
- `deployments/minievm-<chainId>.json`
- at least one reward tx hash
- screenshots or video of the mint flow

## Important Notes

- The frontend only performs real minting when the `VITE_*_CONTRACT` addresses are set.
- Without deployed addresses, the mint buttons should fail gracefully rather than pretending the mint happened.
- The current local dev flow is ready; the remaining blocker is funded live deployment.
