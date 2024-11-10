// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IAccessController {
    function verifyAccess(bytes32 authId) external returns (bool);
    function getAuthorization(bytes32 authId) external view returns (
        address consumer,
        bytes32 keyId,
        uint256 grantedAt,
        uint256 expiresAt,
        bool active,
        uint256 usageCount
    );
}

interface IKeyVault {
    function getKey(bytes32 keyId) external view returns (
        address owner,
        uint256 expiry,
        uint256 createdAt,
        bool active,
        string memory metadata
    );
}

/**
 * @title UsageBilling
 * @dev Manages billing and revenue distribution for API key usage
 * @notice Implements fair revenue distribution: 70% creator, 20% nodes, 10% treasury
 * @author VaultNet Team
 */
contract UsageBilling is Ownable, ReentrancyGuard {
    IERC20 public vaultToken;
    IAccessController public accessController;
    IKeyVault public keyVault;
    
    address public treasury;
    
    uint256 public constant CREATOR_SHARE = 70;
    uint256 public constant NODE_SHARE = 20;
    uint256 public constant TREASURY_SHARE = 10;
    
    struct PricingModel {
        uint256 baseFee;
        uint256 ratePerCall;
        bool active;
    }
    
    mapping(bytes32 => PricingModel) public keyPricing;
    mapping(address => uint256) public creatorEarnings;
    mapping(address => uint256) public nodeEarnings;
    mapping(bytes32 => uint256) public keyRevenue;
    
    uint256 public treasuryBalance;
    uint256 public totalRevenue;
    
    event PricingSet(bytes32 indexed keyId, uint256 baseFee, uint256 ratePerCall);
    event UsageBilled(
        bytes32 indexed authId,
        bytes32 indexed keyId,
        address indexed consumer,
        uint256 amount
    );
    event EarningsWithdrawn(address indexed recipient, uint256 amount);
    event TreasuryWithdrawn(uint256 amount);
    
    constructor(
        address _vaultToken,
        address _accessController,
        address _keyVault,
        address _treasury
    ) Ownable(msg.sender) {
        require(_vaultToken != address(0), "Invalid token address");
        require(_accessController != address(0), "Invalid AccessController");
        require(_keyVault != address(0), "Invalid KeyVault");
        require(_treasury != address(0), "Invalid treasury address");
        
        vaultToken = IERC20(_vaultToken);
        accessController = IAccessController(_accessController);
        keyVault = IKeyVault(_keyVault);
        treasury = _treasury;
    }
    
    /**
     * @dev Set pricing for a key
     */
    function setPricing(
        bytes32 keyId,
        uint256 baseFee,
        uint256 ratePerCall
    ) external {
        (address owner,,,,) = keyVault.getKey(keyId);
        require(owner == msg.sender, "Not key owner");
        
        keyPricing[keyId] = PricingModel({
            baseFee: baseFee,
            ratePerCall: ratePerCall,
            active: true
        });
        
        emit PricingSet(keyId, baseFee, ratePerCall);
    }
    
    /**
     * @dev Calculate usage cost
     */
    function calculateCost(bytes32 keyId, uint256 usageCount) public view returns (uint256) {
        PricingModel storage pricing = keyPricing[keyId];
        require(pricing.active, "Pricing not set");
        
        return pricing.baseFee + (usageCount * pricing.ratePerCall);
    }
    
    /**
     * @dev Process billing for API usage
     */
    function billUsage(
        bytes32 authId,
        address nodeOperator
    ) external nonReentrant {
        require(accessController.verifyAccess(authId), "Access not authorized");
        
        (
            address consumer,
            bytes32 keyId,
            ,
            ,
            ,
            uint256 usageCount
        ) = accessController.getAuthorization(authId);
        
        (address keyOwner,,,,) = keyVault.getKey(keyId);
        
        uint256 cost = calculateCost(keyId, usageCount);
        
        require(
            vaultToken.transferFrom(consumer, address(this), cost),
            "Payment failed"
        );
        
        // Distribute revenue
        uint256 creatorAmount = (cost * CREATOR_SHARE) / 100;
        uint256 nodeAmount = (cost * NODE_SHARE) / 100;
        uint256 treasuryAmount = (cost * TREASURY_SHARE) / 100;
        
        creatorEarnings[keyOwner] += creatorAmount;
        nodeEarnings[nodeOperator] += nodeAmount;
        treasuryBalance += treasuryAmount;
        
        keyRevenue[keyId] += cost;
        totalRevenue += cost;
        
        emit UsageBilled(authId, keyId, consumer, cost);
    }
    
    /**
     * @dev Process one-time payment
     */
    function payForUsage(bytes32 keyId, uint256 amount) external nonReentrant {
        require(amount > 0, "Invalid amount");
        
        (address keyOwner,,,,) = keyVault.getKey(keyId);
        require(keyOwner != address(0), "Invalid key");
        
        require(
            vaultToken.transferFrom(msg.sender, address(this), amount),
            "Payment failed"
        );
        
        // Distribute revenue
        uint256 creatorAmount = (amount * CREATOR_SHARE) / 100;
        uint256 treasuryAmount = (amount * TREASURY_SHARE) / 100;
        uint256 nodeAmount = amount - creatorAmount - treasuryAmount;
        
        creatorEarnings[keyOwner] += creatorAmount;
        treasuryBalance += treasuryAmount;
        
        keyRevenue[keyId] += amount;
        totalRevenue += amount;
    }
    
    /**
     * @dev Withdraw creator earnings
     */
    function withdrawCreatorEarnings() external nonReentrant {
        uint256 amount = creatorEarnings[msg.sender];
        require(amount > 0, "No earnings to withdraw");
        
        creatorEarnings[msg.sender] = 0;
        
        require(
            vaultToken.transfer(msg.sender, amount),
            "Transfer failed"
        );
        
        emit EarningsWithdrawn(msg.sender, amount);
    }
    
    /**
     * @dev Withdraw node earnings
     */
    function withdrawNodeEarnings() external nonReentrant {
        uint256 amount = nodeEarnings[msg.sender];
        require(amount > 0, "No earnings to withdraw");
        
        nodeEarnings[msg.sender] = 0;
        
        require(
            vaultToken.transfer(msg.sender, amount),
            "Transfer failed"
        );
        
        emit EarningsWithdrawn(msg.sender, amount);
    }
    
    /**
     * @dev Withdraw treasury funds (only owner)
     */
    function withdrawTreasury(uint256 amount) external onlyOwner {
        require(amount <= treasuryBalance, "Insufficient treasury balance");
        
        treasuryBalance -= amount;
        
        require(
            vaultToken.transfer(treasury, amount),
            "Transfer failed"
        );
        
        emit TreasuryWithdrawn(amount);
    }
    
    /**
     * @dev Update treasury address
     */
    function updateTreasury(address newTreasury) external onlyOwner {
        require(newTreasury != address(0), "Invalid treasury address");
        treasury = newTreasury;
    }
    
    /**
     * @dev Get earnings for an address
     */
    function getEarnings(address user) external view returns (
        uint256 asCreator,
        uint256 asNode
    ) {
        return (creatorEarnings[user], nodeEarnings[user]);
    }
    
    /**
     * @dev Get key revenue statistics
     */
    function getKeyRevenue(bytes32 keyId) external view returns (uint256) {
        return keyRevenue[keyId];
    }
}

