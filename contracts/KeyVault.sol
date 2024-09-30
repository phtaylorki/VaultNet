// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title KeyVault
 * @dev Stores encrypted API keys using FHE encryption
 * @notice Keys are stored with metadata, ownership, and expiration information
 * @author VaultNet Team
 */
contract KeyVault is Ownable, ReentrancyGuard {
    struct EncryptedKey {
        bytes32 keyId;
        bytes encryptedData;
        bytes32[] shards;
        address owner;
        uint256 expiry;
        uint256 createdAt;
        bool active;
        string metadata;
    }
    
    mapping(bytes32 => EncryptedKey) public keys;
    mapping(address => bytes32[]) public userKeys;
    
    uint256 public totalKeys;
    
    event KeyStored(bytes32 indexed keyId, address indexed owner, uint256 expiry);
    event KeyRevoked(bytes32 indexed keyId, address indexed owner);
    event KeyUpdated(bytes32 indexed keyId, uint256 newExpiry);
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @dev Store a new encrypted API key
     * @param keyId Unique identifier for the key
     * @param encryptedData The encrypted key data
     * @param shards Shamir secret sharing shards
     * @param expiry Expiration timestamp
     * @param metadata Additional metadata (service name, etc.)
     */
    function storeKey(
        bytes32 keyId,
        bytes memory encryptedData,
        bytes32[] memory shards,
        uint256 expiry,
        string memory metadata
    ) external nonReentrant {
        require(keys[keyId].owner == address(0), "Key ID already exists");
        require(encryptedData.length > 0, "Empty encrypted data");
        require(shards.length >= 3, "Minimum 3 shards required");
        require(expiry > block.timestamp, "Invalid expiry time");
        
        EncryptedKey storage newKey = keys[keyId];
        newKey.keyId = keyId;
        newKey.encryptedData = encryptedData;
        newKey.shards = shards;
        newKey.owner = msg.sender;
        newKey.expiry = expiry;
        newKey.createdAt = block.timestamp;
        newKey.active = true;
        newKey.metadata = metadata;
        
        userKeys[msg.sender].push(keyId);
        totalKeys++;
        
        emit KeyStored(keyId, msg.sender, expiry);
    }
    
    /**
     * @dev Revoke an API key
     */
    function revokeKey(bytes32 keyId) external {
        EncryptedKey storage key = keys[keyId];
        require(key.owner == msg.sender, "Not key owner");
        require(key.active, "Key already revoked");
        
        key.active = false;
        emit KeyRevoked(keyId, msg.sender);
    }
    
    /**
     * @dev Update key expiry
     */
    function updateExpiry(bytes32 keyId, uint256 newExpiry) external {
        EncryptedKey storage key = keys[keyId];
        require(key.owner == msg.sender, "Not key owner");
        require(key.active, "Key not active");
        require(newExpiry > block.timestamp, "Invalid expiry time");
        
        key.expiry = newExpiry;
        emit KeyUpdated(keyId, newExpiry);
    }
    
    /**
     * @dev Get key information
     */
    function getKey(bytes32 keyId) external view returns (
        address owner,
        uint256 expiry,
        uint256 createdAt,
        bool active,
        string memory metadata
    ) {
        EncryptedKey storage key = keys[keyId];
        return (key.owner, key.expiry, key.createdAt, key.active, key.metadata);
    }
    
    /**
     * @dev Get encrypted data (restricted access)
     */
    function getEncryptedData(bytes32 keyId) external view returns (bytes memory) {
        EncryptedKey storage key = keys[keyId];
        require(key.owner == msg.sender, "Not authorized");
        require(key.active, "Key not active");
        require(key.expiry > block.timestamp, "Key expired");
        
        return key.encryptedData;
    }
    
    /**
     * @dev Get key shards (restricted access)
     */
    function getShards(bytes32 keyId) external view returns (bytes32[] memory) {
        EncryptedKey storage key = keys[keyId];
        require(key.owner == msg.sender, "Not authorized");
        require(key.active, "Key not active");
        
        return key.shards;
    }
    
    /**
     * @dev Get all keys for a user
     */
    function getUserKeys(address user) external view returns (bytes32[] memory) {
        return userKeys[user];
    }
    
    /**
     * @dev Check if key is valid
     */
    function isKeyValid(bytes32 keyId) external view returns (bool) {
        EncryptedKey storage key = keys[keyId];
        return key.active && key.expiry > block.timestamp;
    }
}

