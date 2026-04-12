# Demo Video Script

Target length: `2-3 minutes`

## Goal

Show that Hex Vault is:

- a real playable game
- clearly built for Initia
- not just a wallet connect mock
- wired to real reward contracts

## Shot List

### 1. Title Screen

Show:

- the Hex Vault landing page
- the product pitch
- the Initia wallet panel

Voiceover:

`Hex Vault is a wallet-native extraction roguelike built for INITIATE. The game turns wallet interactions into part of the gameplay loop instead of treating them as separate UI chrome.`

### 2. Connect Wallet

Show:

- clicking `Connect`
- wallet modal opening

Voiceover:

`Players connect through Initia tooling, and the wallet state becomes part of the mission console.`

### 3. Launch A Run

Show:

- choosing a run mode
- clicking `Launch Run`
- first seconds of gameplay

Voiceover:

`Each run starts as a short extraction mission with different risk and reward profiles.`

### 4. Cache Claim

Show:

- walking onto a cache
- cache transaction panel appearing

Voiceover:

`Caches are not silent pickups. They appear as transaction-style claim moments, so the chain interaction is visible inside the game loop.`

### 5. Extraction

Show:

- recovering the Hex Core
- returning to extraction
- debrief screen

Fast backup if you only need to capture the mint flow:

- open DevTools
- run `hexVaultDebug.mintReady()`
- record from the reward screen

Voiceover:

`A successful extraction creates a run summary that can be converted into onchain rewards.`

### 6. Mint Vault Shards

Show:

- clicking `Mint Vault Shards`
- wallet confirmation
- tx hash or success state

Voiceover:

`Vault Shards are minted through a MiniEVM reward contract that calculates the run reward onchain.`

### 7. Mint Clearance Pass

Show:

- clicking `Mint Clearance NFT`
- wallet confirmation
- tx hash or success state

Voiceover:

`Every successful run can also mint a Clearance Pass NFT as a collectible proof of extraction.`

### 8. Final Architecture Slide

Show a static card or README section with:

- InterwovenKit wallet integration
- MiniEVM contracts
- Vault Shards
- Clearance Pass
- Hex Vault Rewards

Voiceover:

`Hex Vault combines browser gameplay, Initia wallet UX, and MiniEVM reward contracts into one compact gaming prototype for INITIATE.`

## Capture Checklist

- record at desktop resolution
- avoid long dead time
- use one clean successful run
- keep tx hashes visible at least briefly
- mention the repo and contracts at the end
- keep the wallet account connected before attempting the mint buttons
