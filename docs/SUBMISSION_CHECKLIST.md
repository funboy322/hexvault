# Hex Vault Submission Checklist

## Required For Submission

- Public repository link
- Demo video link
- Short product description
- Clear explanation of the Initia-native flow

## Repo Must Show

- What Hex Vault is
- How to run it locally
- How wallet connect works
- How contracts are compiled and deployed
- Which contracts power the reward system
- What remains mocked vs live
- Attribution for the original MIT base repo

## Before Publishing Repo

- Replace old boilerplate references in GitHub repo name, description, About panel, and remote
- Add screenshots and, if possible, a short GIF
- Add deployed contract addresses after live deploy
- Add demo video link after recording
- Make sure README starts with Hex Vault, not the boilerplate

## Live Demo Readiness

- `npm start` launches the app
- Wallet connect works on Vite
- Successful extraction is playable
- `Mint Vault Shards` sends an onchain transaction
- `Mint Clearance NFT` sends an onchain transaction
- At least one successful tx hash is captured for the submission
- If recording under time pressure, `hexVaultDebug.mintReady()` jumps straight to the reward screen

## Demo Video Outline

1. Show landing page and pitch
2. Show wallet connect
3. Launch a run
4. Open a cache claim
5. Extract the Hex Core
6. Mint Vault Shards
7. Mint Clearance Pass
8. Show contract addresses or tx hashes

## Final Manual Checks

- Update Git remote away from the original boilerplate repo
- Verify contract addresses in `.env`
- Verify no secrets are committed
- Verify screenshots and links are public
- Verify README is readable from top to bottom
- Paste the live contract addresses into the DoraHacks form
- Include one short sentence that `Clearance Pass` is an onchain proof NFT with generated SVG metadata
