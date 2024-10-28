// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";

interface IKeyVault {
    function isKeyValid(bytes32 keyId) external view returns (bool);
    function getKey(bytes32 keyId) external view returns (
        address owner,
        uint256 expiry,
        uint256 createdAt,
        bool active,
        string memory metadata
    );
}

/**
 * @title AccessController
 * @dev Manages authorization and access control for API keys
 * @notice Uses EIP-712 typed signatures for secure, verifiable authorization
 * @author VaultNet Team
 */
contract AccessController is Ownable, ReentrancyGuard, EIP712 {
    using ECDSA for bytes32;
    
    IKeyVault public keyVault;
    
    bytes32 public constant AUTHORIZATION_TYPEHASH = keccak256(
        "Authorization(address consumer,bytes32 keyId,uint256 duration,uint256 nonce,uint256 deadline)"
    );
    
    struct Authorization {
        address consumer;
        bytes32 keyId;
        uint256 grantedAt;
        uint256 expiresAt;
        bool active;
        uint256 usageCount;
    }
    
    mapping(bytes32 => Authorization) public authorizations;
    mapping(address => mapping(bytes32 => bytes32)) public userKeyAuth;
    mapping(address => uint256) public nonces;
    
    uint256 public totalAuthorizations;
    
    event AccessAuthorized(
        bytes32 indexed authId,
        address indexed consumer,
        bytes32 indexed keyId,
        uint256 expiresAt
    );
    event AccessRevoked(bytes32 indexed authId);
    event AccessUsed(bytes32 indexed authId, address indexed consumer);
    
    constructor(address _keyVault) 
        Ownable(msg.sender) 
        EIP712("VaultNet AccessController", "1")
    {
        require(_keyVault != address(0), "Invalid KeyVault address");
        keyVault = IKeyVault(_keyVault);
    }
    
    /**
     * @dev Authorize access to a key for a consumer
     */
    function authorizeAccess(
        address consumer,
        bytes32 keyId,
        uint256 duration,
        uint256 deadline,
        bytes memory signature
    ) external nonReentrant returns (bytes32) {
        require(consumer != address(0), "Invalid consumer address");
        require(duration > 0, "Invalid duration");
        require(block.timestamp <= deadline, "Signature expired");
        require(keyVault.isKeyValid(keyId), "Key not valid");
        
        (address owner,,,bool active,) = keyVault.getKey(keyId);
        require(owner == msg.sender, "Not key owner");
        require(active, "Key not active");
        
        // Verify EIP-712 signature
        bytes32 structHash = keccak256(
            abi.encode(
                AUTHORIZATION_TYPEHASH,
                consumer,
                keyId,
                duration,
                nonces[msg.sender],
                deadline
            )
        );
        
        bytes32 digest = _hashTypedDataV4(structHash);
        address signer = digest.recover(signature);
        require(signer == msg.sender, "Invalid signature");
        
        nonces[msg.sender]++;
        
        // Create authorization
        bytes32 authId = keccak256(
            abi.encodePacked(consumer, keyId, block.timestamp)
        );
        
        Authorization storage auth = authorizations[authId];
        auth.consumer = consumer;
        auth.keyId = keyId;
        auth.grantedAt = block.timestamp;
        auth.expiresAt = block.timestamp + duration;
        auth.active = true;
        auth.usageCount = 0;
        
        userKeyAuth[consumer][keyId] = authId;
        totalAuthorizations++;
        
        emit AccessAuthorized(authId, consumer, keyId, auth.expiresAt);
        
        return authId;
    }
    
    /**
     * @dev Authorize access without signature (for owner)
     */
    function authorizeAccessDirect(
        address consumer,
        bytes32 keyId,
        uint256 duration
    ) external nonReentrant returns (bytes32) {
        require(consumer != address(0), "Invalid consumer address");
        require(duration > 0, "Invalid duration");
        require(keyVault.isKeyValid(keyId), "Key not valid");
        
        (address owner,,,bool active,) = keyVault.getKey(keyId);
        require(owner == msg.sender, "Not key owner");
        require(active, "Key not active");
        
        bytes32 authId = keccak256(
            abi.encodePacked(consumer, keyId, block.timestamp)
        );
        
        Authorization storage auth = authorizations[authId];
        auth.consumer = consumer;
        auth.keyId = keyId;
        auth.grantedAt = block.timestamp;
        auth.expiresAt = block.timestamp + duration;
        auth.active = true;
        auth.usageCount = 0;
        
        userKeyAuth[consumer][keyId] = authId;
        totalAuthorizations++;
        
        emit AccessAuthorized(authId, consumer, keyId, auth.expiresAt);
        
        return authId;
    }
    
    /**
     * @dev Revoke authorization
     */
    function revokeAccess(bytes32 authId) external {
        Authorization storage auth = authorizations[authId];
        require(auth.active, "Authorization not active");
        
        (address owner,,,, ) = keyVault.getKey(auth.keyId);
        require(owner == msg.sender || auth.consumer == msg.sender, "Not authorized");
        
        auth.active = false;
        emit AccessRevoked(authId);
    }
    
    /**
     * @dev Verify and record access usage
     */
    function verifyAccess(bytes32 authId) external nonReentrant returns (bool) {
        Authorization storage auth = authorizations[authId];
        
        if (!auth.active) return false;
        if (auth.expiresAt < block.timestamp) {
            auth.active = false;
            return false;
        }
        if (!keyVault.isKeyValid(auth.keyId)) {
            auth.active = false;
            return false;
        }
        
        auth.usageCount++;
        emit AccessUsed(authId, auth.consumer);
        
        return true;
    }
    
    /**
     * @dev Check if consumer has valid access to key
     */
    function hasAccess(address consumer, bytes32 keyId) external view returns (bool) {
        bytes32 authId = userKeyAuth[consumer][keyId];
        if (authId == bytes32(0)) return false;
        
        Authorization storage auth = authorizations[authId];
        return auth.active && 
               auth.expiresAt >= block.timestamp && 
               keyVault.isKeyValid(keyId);
    }
    
    /**
     * @dev Get authorization details
     */
    function getAuthorization(bytes32 authId) external view returns (
        address consumer,
        bytes32 keyId,
        uint256 grantedAt,
        uint256 expiresAt,
        bool active,
        uint256 usageCount
    ) {
        Authorization storage auth = authorizations[authId];
        return (
            auth.consumer,
            auth.keyId,
            auth.grantedAt,
            auth.expiresAt,
            auth.active,
            auth.usageCount
        );
    }
    
    /**
     * @dev Get current nonce for address
     */
    function getNonce(address user) external view returns (uint256) {
        return nonces[user];
    }
}

