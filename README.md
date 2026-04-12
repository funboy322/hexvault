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

Verify live reward minting directly against MiniEVM:

```bash
npm run contracts:verify-mint
```

## Live Contracts

Deployed on Initia MiniEVM (`chainId: 2124225178762456`):

- `Vault Shards`: `0x223234543f579ddb77325fcbf4398ba3a5dd7b47`
- `Clearance Pass`: `0xc61674e7473b89f856162a2529ac44d0ea19a343`
- `Hex Vault Rewards`: `0x604aca04f3154c523f63f31f7456cef50c6c8df3`

Deployment proof is stored in [deployments/minievm-2124225178762456.json](./deployments/minievm-2124225178762456.json).

Deployment transactions:

- `VaultShards`: `0x9cf4a308fcc9763ed3e067ae1a68975858a2994e847b05cc2e8dc3f0b3467586`
- `ClearancePass`: `0x50433fd74469564fbc111b43f0d33f624368513a7393dc8e57e426b50521f511`
- `HexVaultRewards`: `0x1bad604a27a0e590cfe2d5d347bf5ec6f27082bd8d9a867ef230e5d0ef2d9c4a`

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

Full step-by-step deployment notes, including the live addresses currently used by the local frontend, are in [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md).

## Fast Testing

To jump straight to the reward screen without replaying a full run, open the browser console and use:

```js
hexVaultDebug.mintReady()
```

Other useful shortcuts:

```js
hexVaultDebug.fastWin()
hexVaultDebug.command("mint-ready")
hexVaultDebug.command("lose")
hexVaultDebug.showCacheTx()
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
- Wallet shell is integrated through `@initia/interwovenkit-react`
- Reward contracts are deployed on Initia MiniEVM
- `Vault Shards` and `Clearance Pass` mint flow is wired to live contracts
- Remaining hackathon work is packaging:
  - record demo video
  - capture one clean successful mint session
  - add final demo link to the repo and submission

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
