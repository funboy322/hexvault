# DoraHacks Submission Draft

## Project Name

Hex Vault

## One-Line Pitch

Hex Vault is a wallet-native extraction roguelike on Initia where cache claims become transaction moments and successful runs mint onchain rewards.

## Short Description

Hex Vault turns an extraction run into a native Initia gameplay loop. Players enter the vault, recover the Hex Core, open caches through transaction-style claim prompts, and finish the run by minting both a fungible reward token and a completion NFT on MiniEVM.

The project is designed around wallet UX instead of treating the wallet as a bolt-on login step. Cache claims are visible interaction moments, AutoSign can streamline the flow, and successful runs resolve into real onchain rewards.

## Problem

Many web3 games still treat blockchain interactions as an external layer rather than part of the game loop. The result is friction-heavy UX and demos that feel like a normal game with a disconnected wallet button.

## Solution

Hex Vault integrates Initia-native wallet and contract flows into the game itself:

- wallet connect is part of the operator console
- cache opening becomes a transaction-style action
- successful extraction unlocks reward minting
- reward contracts live on MiniEVM

This makes the chain interaction readable, meaningful, and demoable in a short hackathon format.

## Why Initia

Hex Vault specifically uses Initia-native tooling and flows:

- `@initia/interwovenkit-react` for wallet UX
- Initia MiniEVM for contract-based rewards
- legacy EVM transaction support for MiniEVM writes
- AutoSign / ghost-wallet style UX as part of the product pitch

## Core Features

- extraction roguelike gameplay in the browser
- run modes with different risk/reward profiles
- ghost charge mechanic for tactical play
- cache claim prompts as transaction moments
- end-of-run debrief
- onchain `Vault Shards` mint
- onchain `Clearance Pass` NFT mint

## Onchain Components

- `VaultShards.sol`
  - fungible reward token
  - implemented with Initia `InitiaCustomERC20`
- `ClearancePass.sol`
  - completion NFT
  - onchain Base64 metadata and SVG art
- `HexVaultRewards.sol`
  - binds a `runId` to one wallet
  - prevents duplicate reward claims
  - calculates shard reward onchain

Current live deployment on Initia MiniEVM:

- Vault Shards: `0x223234543f579ddb77325fcbf4398ba3a5dd7b47`
- Clearance Pass: `0xc61674e7473b89f856162a2529ac44d0ea19a343`
- Hex Vault Rewards: `0x604aca04f3154c523f63f31f7456cef50c6c8df3`

Deployment tx hashes:

- VaultShards: `0x9cf4a308fcc9763ed3e067ae1a68975858a2994e847b05cc2e8dc3f0b3467586`
- ClearancePass: `0x50433fd74469564fbc111b43f0d33f624368513a7393dc8e57e426b50521f511`
- HexVaultRewards: `0x1bad604a27a0e590cfe2d5d347bf5ec6f27082bd8d9a867ef230e5d0ef2d9c4a`

## User Flow

1. Open Hex Vault and connect wallet
2. Launch a run
3. Explore the dungeon and open caches
4. Recover the Hex Core
5. Extract successfully
6. Mint `Vault Shards`
7. Mint `Clearance Pass`

## What We Built During The Hackathon

- Hex Vault brand, world, and interface
- new gameplay loop and extraction framing
- wallet-native UX shell
- MiniEVM reward contracts
- frontend reward mint integration
- onchain `Clearance Pass` NFT with Base64 metadata and SVG art
- submission-ready landing page and docs

## Attribution

Hex Vault is built on top of the MIT-licensed `Roguelike Browser Boilerplate` by `chr15m`. The original project provided the base browser-roguelike foundation. The game logic, branding, Initia integration, reward system, and submission-facing product layer were implemented on top of that foundation for this hackathon.

## Links To Fill In

- Repository: `https://github.com/funboy322/hexvault`
- Demo video: `REPLACE_WITH_VIDEO_URL`
- Live app: `REPLACE_WITH_LIVE_URL_IF_AVAILABLE`
- Contract addresses:
  - Vault Shards: `0x223234543f579ddb77325fcbf4398ba3a5dd7b47`
  - Clearance Pass: `0xc61674e7473b89f856162a2529ac44d0ea19a343`
  - Hex Vault Rewards: `0x604aca04f3154c523f63f31f7456cef50c6c8df3`

## Final Notes For Submission Form

- The NFT is not placeholder art. `Clearance Pass` is an onchain proof NFT with generated SVG image and Base64 metadata.
- For demo recording, use `hexVaultDebug.mintReady()` in the browser console to jump directly to the reward screen if needed.

## Suggested Track

Gaming

## Suggested Tags

- Initia
- MiniEVM
- Gaming
- Web3
- Wallet UX
- Onchain Rewards
