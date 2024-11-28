// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VaultNetEvents
 * @dev Centralized event definitions for VaultNet contracts
 */
library VaultNetEvents {
    // KeyVault Events
    event KeyStored(
        bytes32 indexed keyId,
        address indexed owner,
        uint256 expiry,
        uint256 timestamp
    );
    
    event KeyRevoked(
        bytes32 indexed keyId,
        address indexed owner,
        uint256 timestamp
    );
    
    event KeyUpdated(
        bytes32 indexed keyId,
        uint256 newExpiry,
        uint256 timestamp
    );
    
    // AccessController Events
    event AccessAuthorized(
        bytes32 indexed authId,
        address indexed consumer,
        bytes32 indexed keyId,
        uint256 expiresAt,
        uint256 timestamp
    );
    
    event AccessRevoked(
        bytes32 indexed authId,
        uint256 timestamp
    );
    
    event AccessUsed(
        bytes32 indexed authId,
        address indexed consumer,
        uint256 timestamp
    );
    
    // NodeRegistry Events
    event NodeRegistered(
        address indexed nodeAddress,
        uint256 stakedAmount,
        string endpoint,
        uint256 timestamp
    );
    
    event NodeDeregistered(
        address indexed nodeAddress,
        uint256 timestamp
    );
    
    event ReputationUpdated(
        address indexed nodeAddress,
        uint256 newReputation,
        uint256 totalRequests,
        uint256 timestamp
    );
    
    event StakeIncreased(
        address indexed nodeAddress,
        uint256 amount,
        uint256 newTotal,
        uint256 timestamp
    );
    
    // UsageBilling Events
    event PricingSet(
        bytes32 indexed keyId,
        uint256 baseFee,
        uint256 ratePerCall,
        uint256 timestamp
    );
    
    event UsageBilled(
        bytes32 indexed authId,
        bytes32 indexed keyId,
        address indexed consumer,
        uint256 amount,
        uint256 timestamp
    );
    
    event EarningsWithdrawn(
        address indexed recipient,
        uint256 amount,
        uint256 timestamp
    );
    
    event TreasuryWithdrawn(
        uint256 amount,
        address indexed recipient,
        uint256 timestamp
    );
    
    // VaultToken Events
    event TokensMinted(
        address indexed to,
        uint256 amount,
        uint256 timestamp
    );
    
    event MinterAdded(
        address indexed minter,
        uint256 timestamp
    );
    
    event MinterRemoved(
        address indexed minter,
        uint256 timestamp
    );
}

