// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@initia/initia-evm-contracts/src/InitiaCustomERC20.sol";

contract VaultShards is InitiaCustomERC20 {
    constructor() InitiaCustomERC20("Hex Vault Shards", "SHARD", 18) {}
}
