// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";

interface IVaultShards {
    function mint(address to, uint256 amount) external;
}

interface IClearancePass {
    function mintTo(
        address to,
        bytes32 runId,
        uint8 mode,
        uint32 cachesOpened,
        uint32 steps,
        uint32 durationSeconds
    ) external returns (uint256 tokenId);
}

contract HexVaultRewards is Ownable {
    struct RunClaim {
        bytes32 runId;
        uint8 mode;
        uint32 cachesOpened;
        uint32 steps;
        uint32 chargesUsed;
        uint32 wardensFractured;
        uint32 durationSeconds;
        bool extracted;
        bool shardRecovered;
    }

    IVaultShards public immutable vaultShards;
    IClearancePass public immutable clearancePass;

    mapping(bytes32 => address) public runOwner;
    mapping(bytes32 => bool) public shardsClaimed;
    mapping(bytes32 => bool) public nftClaimed;

    event VaultShardsMinted(address indexed player, bytes32 indexed runId, uint256 amount, uint8 mode);
    event ClearancePassMinted(address indexed player, bytes32 indexed runId, uint256 tokenId, uint8 mode);

    constructor(address vaultShards_, address clearancePass_) Ownable(msg.sender) {
        vaultShards = IVaultShards(vaultShards_);
        clearancePass = IClearancePass(clearancePass_);
    }

    function previewShardReward(RunClaim calldata claim) public pure returns (uint256) {
        uint256 baseReward = 20 ether;
        uint256 modeBonus = _modeBonus(claim.mode);
        uint256 cacheBonus = uint256(claim.cachesOpened) * 3 ether;
        uint256 wardenBonus = uint256(claim.wardensFractured) * 2 ether;
        uint256 cleanRunBonus = claim.chargesUsed == 0 ? 5 ether : 0;
        return baseReward + modeBonus + cacheBonus + wardenBonus + cleanRunBonus;
    }

    function mintVaultShards(RunClaim calldata claim) public returns (uint256 mintedAmount) {
        _validateClaim(claim);
        _bindRunOwner(claim.runId, msg.sender);
        require(!shardsClaimed[claim.runId], "shards already claimed");

        mintedAmount = previewShardReward(claim);
        shardsClaimed[claim.runId] = true;
        vaultShards.mint(msg.sender, mintedAmount);

        emit VaultShardsMinted(msg.sender, claim.runId, mintedAmount, claim.mode);
    }

    function mintClearancePass(RunClaim calldata claim) public returns (uint256 tokenId) {
        _validateClaim(claim);
        _bindRunOwner(claim.runId, msg.sender);
        require(!nftClaimed[claim.runId], "nft already claimed");

        nftClaimed[claim.runId] = true;
        tokenId = clearancePass.mintTo(
            msg.sender,
            claim.runId,
            claim.mode,
            claim.cachesOpened,
            claim.steps,
            claim.durationSeconds
        );

        emit ClearancePassMinted(msg.sender, claim.runId, tokenId, claim.mode);
    }

    function claimAllRewards(RunClaim calldata claim) external returns (uint256 mintedAmount, uint256 tokenId) {
        mintedAmount = mintVaultShards(claim);
        tokenId = mintClearancePass(claim);
    }

    function _bindRunOwner(bytes32 runId, address account) internal {
        address currentOwner = runOwner[runId];
        if (currentOwner == address(0)) {
            runOwner[runId] = account;
            return;
        }
        require(currentOwner == account, "run already bound");
    }

    function _validateClaim(RunClaim calldata claim) internal pure {
        require(claim.runId != bytes32(0), "missing run id");
        require(claim.extracted, "run not extracted");
        require(claim.shardRecovered, "hex core missing");
        require(claim.mode <= 2, "invalid mode");
        require(claim.cachesOpened <= 100, "caches too high");
        require(claim.steps <= 20000, "steps too high");
        require(claim.chargesUsed <= 20, "charges too high");
        require(claim.wardensFractured <= 100, "wardens too high");
        require(claim.durationSeconds <= 86400, "duration too high");
    }

    function _modeBonus(uint8 mode) internal pure returns (uint256) {
        if (mode == 0) return 10 ether;
        if (mode == 1) return 18 ether;
        if (mode == 2) return 14 ether;
        revert("invalid mode");
    }
}
