# Hex Vault

Hex Vault is an INITIATE-ready extraction roguelike built on Initia's MiniEVM stack.

Players enter the vault, open caches through transaction-like claim prompts, extract the Hex Core, and finish the run by minting:

- `Vault Shards` as the fungible level reward
- `Clearance Pass` as the completion NFT

The project combines a fast browser game loop with wallet-native UX:

- wallet connect
- AutoSign / ghost-wallet flow
- cache claims as explicit transaction moments
- onchain reward contracts for end-of-run minting

## What Makes It Initia-Native

- Uses `@initia/interwovenkit-react` for wallet, bridge, and AutoSign UX
- Targets Initia MiniEVM for reward minting
- Ships a real reward contract stack:
  - `VaultShards.sol`
  - `ClearancePass.sol`
  - `HexVaultRewards.sol`
- Supports legacy EVM transaction flow required for MiniEVM contract writes

## Project Structure

- `index.html`, `main.js`, `style.css`: game, landing page, and UI flow
- `src/wallet-shell.jsx`: live Initia wallet integration
- `src/hex-vault-contracts.js`: MiniEVM chain + ABI config
- `contracts/`: Solidity contracts for token + NFT + rewards
- `scripts/deploy-hex-vault.js`: deploy script for MiniEVM

## Screens

### Landing

![Hex Vault landing](./output/contract-check/title.png)

### Gameplay

![Hex Vault gameplay](./output/contract-check/game.png)

### Reward Debrief

![Hex Vault reward screen](./output/contract-check/mint-disabled.png)

## Local Run

Install dependencies:

```bash
npm install
```

Start the game with wallet support:

```bash
npm start
```

Open:

```text
http://127.0.0.1:4173
```

Build production assets:

```bash
npm run build
```

## Contracts

Compile contracts:

```bash
npm run contracts:compile
```

Deploy contracts to MiniEVM:

```bash
cp .env.example .env
# fill PRIVATE_KEY and RPC values
npm run contracts:deploy
```

Full step-by-step deployment notes are in [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md).

After deployment, copy the emitted contract addresses into:

- `VITE_VAULT_SHARDS_CONTRACT`
- `VITE_CLEARANCE_PASS_CONTRACT`
- `VITE_HEX_VAULT_REWARDS_CONTRACT`

Then restart:

```bash
npm start
```

## Submission Checklist

Before DoraHacks submission, make sure the repo includes:

- project description and user flow
- install and run instructions
- contract deployment instructions
- contract addresses after live deployment
- demo video link
- screenshots or gameplay GIFs
- clear statement of what is onchain
- attribution for the original MIT base repo

A working checklist is available in [docs/SUBMISSION_CHECKLIST.md](./docs/SUBMISSION_CHECKLIST.md).

## Current Status

- Browser game and landing page are working locally
- Wallet shell is integrated
- Reward contracts compile successfully
- Frontend contract mint flow is wired
- Live onchain minting still requires:
  - funded MiniEVM deployer key
  - live contract deployment
  - `.env` contract addresses

## Attribution

Hex Vault is built on top of the open-source [Roguelike Browser Boilerplate](https://github.com/chr15m/roguelike-browser-boilerplate), which is released under the MIT License.

This project keeps that attribution intentionally. The boilerplate provided the original browser-roguelike foundation, while Hex Vault adds:

- a new theme and brand
- a new landing page and UX shell
- run modes and ghost-charge mechanics
- debrief and reward loop
- Initia wallet integration
- MiniEVM reward contracts

## License

This project inherits and preserves the MIT-compatible open-source foundation from the original boilerplate. See [LICENSE.txt](./LICENSE.txt).
