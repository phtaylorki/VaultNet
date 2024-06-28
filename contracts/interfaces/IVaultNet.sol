// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IKeyVault
 * @dev Interface for KeyVault contract
 */
interface IKeyVault {
    function storeKey(
        bytes32 keyId,
        bytes memory encryptedData,
        bytes32[] memory shards,
        uint256 expiry,
        string memory metadata
    ) external;
    
    function revokeKey(bytes32 keyId) external;
    
    function updateExpiry(bytes32 keyId, uint256 newExpiry) external;
    
    function getKey(bytes32 keyId) external view returns (
        address owner,
        uint256 expiry,
        uint256 createdAt,
        bool active,
        string memory metadata
    );
    
    function isKeyValid(bytes32 keyId) external view returns (bool);
    
    function getUserKeys(address user) external view returns (bytes32[] memory);
}

/**
 * @title IAccessController
 * @dev Interface for AccessController contract
 */
interface IAccessController {
    function authorizeAccessDirect(
        address consumer,
        bytes32 keyId,
        uint256 duration
    ) external returns (bytes32);
    
    function revokeAccess(bytes32 authId) external;
    
    function verifyAccess(bytes32 authId) external returns (bool);
    
    function hasAccess(address consumer, bytes32 keyId) external view returns (bool);
    
    function getAuthorization(bytes32 authId) external view returns (
        address consumer,
        bytes32 keyId,
        uint256 grantedAt,
        uint256 expiresAt,
        bool active,
        uint256 usageCount
    );
}

/**
 * @title INodeRegistry
 * @dev Interface for NodeRegistry contract
 */
interface INodeRegistry {
    function registerNode(string memory endpoint, uint256 stakeAmount) external;
    
    function deregisterNode() external;
    
    function increaseStake(uint256 amount) external;
    
    function updateReputation(address nodeAddress, bool success) external;
    
    function getActiveNodes() external view returns (address[] memory);
    
    function isNodeEligible(address nodeAddress) external view returns (bool);
    
    function getNodeInfo(address nodeAddress) external view returns (
        string memory endpoint,
        uint256 stakedAmount,
        uint256 reputation,
        uint256 totalRequests,
        uint256 successfulRequests,
        bool active
    );
}

/**
 * @title IUsageBilling
 * @dev Interface for UsageBilling contract
 */
interface IUsageBilling {
    function setPricing(
        bytes32 keyId,
        uint256 baseFee,
        uint256 ratePerCall
    ) external;
    
    function calculateCost(bytes32 keyId, uint256 usageCount) external view returns (uint256);
    
    function billUsage(bytes32 authId, address nodeOperator) external;
    
    function withdrawCreatorEarnings() external;
    
    function withdrawNodeEarnings() external;
    
    function getEarnings(address user) external view returns (
        uint256 asCreator,
        uint256 asNode
    );
}

