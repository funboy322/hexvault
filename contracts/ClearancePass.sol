// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract ClearancePass is ERC721, Ownable {
    using Strings for uint256;

    struct PassMetadata {
        bytes32 runId;
        uint8 mode;
        uint32 cachesOpened;
        uint32 steps;
        uint32 durationSeconds;
        uint64 mintedAt;
    }

    uint256 public nextTokenId = 1;
    mapping(uint256 => PassMetadata) public passData;

    constructor() ERC721("Hex Vault Clearance Pass", "CLEAR") Ownable(msg.sender) {}

    function mintTo(
        address to,
        bytes32 runId,
        uint8 mode,
        uint32 cachesOpened,
        uint32 steps,
        uint32 durationSeconds
    ) external onlyOwner returns (uint256 tokenId) {
        tokenId = nextTokenId++;
        _safeMint(to, tokenId);
        passData[tokenId] = PassMetadata({
            runId: runId,
            mode: mode,
            cachesOpened: cachesOpened,
            steps: steps,
            durationSeconds: durationSeconds,
            mintedAt: uint64(block.timestamp)
        });
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);

        PassMetadata memory meta = passData[tokenId];
        string memory modeLabel = _modeLabel(meta.mode);
        string memory accent = _modeAccent(meta.mode);
        string memory runHex = Strings.toHexString(uint256(meta.runId), 32);

        string memory image = Base64.encode(
            bytes(
                string.concat(
                    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">',
                    '<rect width="1200" height="1200" fill="#05060a"/>',
                    '<rect x="60" y="60" width="1080" height="1080" rx="48" fill="#0d1017" stroke="',
                    accent,
                    '" stroke-width="8"/>',
                    '<text x="120" y="220" fill="#7af0c5" font-family="monospace" font-size="44">HEX VAULT</text>',
                    '<text x="120" y="320" fill="#f3f5f7" font-family="monospace" font-size="92">CLEARANCE PASS</text>',
                    '<text x="120" y="470" fill="#8b93a7" font-family="monospace" font-size="34">Mode</text>',
                    '<text x="120" y="525" fill="#ffffff" font-family="monospace" font-size="62">',
                    modeLabel,
                    "</text>",
                    '<text x="120" y="640" fill="#8b93a7" font-family="monospace" font-size="34">Caches</text>',
                    '<text x="120" y="695" fill="#ffffff" font-family="monospace" font-size="62">',
                    uint256(meta.cachesOpened).toString(),
                    "</text>",
                    '<text x="120" y="810" fill="#8b93a7" font-family="monospace" font-size="34">Steps</text>',
                    '<text x="120" y="865" fill="#ffffff" font-family="monospace" font-size="62">',
                    uint256(meta.steps).toString(),
                    "</text>",
                    '<text x="120" y="980" fill="#8b93a7" font-family="monospace" font-size="34">Run ID</text>',
                    '<text x="120" y="1035" fill="#ffffff" font-family="monospace" font-size="24">',
                    runHex,
                    "</text>",
                    '<rect x="872" y="220" width="180" height="180" rx="28" fill="none" stroke="',
                    accent,
                    '" stroke-width="10"/>',
                    '<path d="M962 250 L1030 310 L982 382 L910 330 Z" fill="',
                    accent,
                    '" opacity="0.92"/>',
                    '<circle cx="965" cy="315" r="28" fill="#0d1017"/>',
                    "</svg>"
                )
            )
        );

        string memory json = Base64.encode(
            bytes(
                string.concat(
                    '{"name":"Hex Vault Clearance Pass #',
                    tokenId.toString(),
                    '","description":"Onchain proof of a successful Hex Vault extraction.","attributes":[',
                    '{"trait_type":"Mode","value":"',
                    modeLabel,
                    '"},',
                    '{"trait_type":"Caches Opened","value":"',
                    uint256(meta.cachesOpened).toString(),
                    '"},',
                    '{"trait_type":"Steps","value":"',
                    uint256(meta.steps).toString(),
                    '"},',
                    '{"trait_type":"Duration Seconds","value":"',
                    uint256(meta.durationSeconds).toString(),
                    '"},',
                    '{"trait_type":"Run ID","value":"',
                    runHex,
                    '"}',
                    '],"image":"data:image/svg+xml;base64,',
                    image,
                    '"}'
                )
            )
        );

        return string.concat("data:application/json;base64,", json);
    }

    function _modeLabel(uint8 mode) internal pure returns (string memory) {
        if (mode == 0) return "Silent";
        if (mode == 1) return "Greedy";
        if (mode == 2) return "Speed";
        return "Unknown";
    }

    function _modeAccent(uint8 mode) internal pure returns (string memory) {
        if (mode == 0) return "#7af0c5";
        if (mode == 1) return "#ff9d3b";
        if (mode == 2) return "#69b8ff";
        return "#b6bdc9";
    }
}
