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
- submission-ready landing page and docs

## Attribution

Hex Vault is built on top of the MIT-licensed `Roguelike Browser Boilerplate` by `chr15m`. The original project provided the base browser-roguelike foundation. The game logic, branding, Initia integration, reward system, and submission-facing product layer were implemented on top of that foundation for this hackathon.

## Links To Fill In

- Repository: `https://github.com/funboy322/hexvault`
- Demo video: `REPLACE_WITH_VIDEO_URL`
- Live app: `REPLACE_WITH_LIVE_URL_IF_AVAILABLE`
- Contract addresses:
  - Vault Shards: `REPLACE_AFTER_DEPLOY`
  - Clearance Pass: `REPLACE_AFTER_DEPLOY`
  - Hex Vault Rewards: `REPLACE_AFTER_DEPLOY`

## Suggested Track

Gaming

## Suggested Tags

- Initia
- MiniEVM
- Gaming
- Web3
- Wallet UX
- Onchain Rewards
