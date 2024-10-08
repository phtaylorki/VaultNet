// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title KeyUtils
 * @dev Utility library for key operations
 */
library KeyUtils {
    /**
     * @dev Generate a unique key ID from inputs
     */
    function generateKeyId(
        address owner,
        string memory service,
        uint256 timestamp
    ) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(owner, service, timestamp));
    }
    
    /**
     * @dev Validate key expiry
     */
    function isExpired(uint256 expiry) internal view returns (bool) {
        return block.timestamp > expiry;
    }
    
    /**
     * @dev Calculate remaining time until expiry
     */
    function timeUntilExpiry(uint256 expiry) internal view returns (uint256) {
        if (block.timestamp >= expiry) {
            return 0;
        }
        return expiry - block.timestamp;
    }
    
    /**
     * @dev Validate shard count
     */
    function isValidShardCount(uint256 shardCount) internal pure returns (bool) {
        return shardCount >= 3 && shardCount <= 10;
    }
    
    /**
     * @dev Generate authorization ID
     */
    function generateAuthId(
        address consumer,
        bytes32 keyId,
        uint256 timestamp
    ) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(consumer, keyId, timestamp));
    }
}

