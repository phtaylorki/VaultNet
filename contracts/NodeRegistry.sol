// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title NodeRegistry
 * @dev Manages MPC node registration, staking, and reputation system
 * @notice Nodes must stake VAULT tokens and maintain reputation scores
 * @author VaultNet Team
 */
contract NodeRegistry is Ownable, ReentrancyGuard {
    IERC20 public vaultToken;
    
    uint256 public constant MINIMUM_STAKE = 10000 * 10**18; // 10,000 VAULT tokens
    uint256 public constant REPUTATION_THRESHOLD = 75; // Minimum reputation score
    
    struct Node {
        address nodeAddress;
        string endpoint;
        uint256 stakedAmount;
        uint256 reputation;
        uint256 totalRequests;
        uint256 successfulRequests;
        uint256 lastActiveTime;
        uint256 registeredAt;
        bool active;
    }
    
    mapping(address => Node) public nodes;
    address[] public nodeList;
    
    uint256 public totalNodes;
    uint256 public activeNodes;
    
    event NodeRegistered(address indexed nodeAddress, uint256 stakedAmount);
    event NodeDeregistered(address indexed nodeAddress);
    event StakeIncreased(address indexed nodeAddress, uint256 amount);
    event StakeWithdrawn(address indexed nodeAddress, uint256 amount);
    event ReputationUpdated(address indexed nodeAddress, uint256 newReputation);
    event NodeActivated(address indexed nodeAddress);
    event NodeDeactivated(address indexed nodeAddress);
    
    constructor(address _vaultToken) Ownable(msg.sender) {
        require(_vaultToken != address(0), "Invalid token address");
        vaultToken = IERC20(_vaultToken);
    }
    
    /**
     * @dev Register a new MPC node
     */
    function registerNode(string memory endpoint, uint256 stakeAmount) external nonReentrant {
        require(nodes[msg.sender].nodeAddress == address(0), "Node already registered");
        require(stakeAmount >= MINIMUM_STAKE, "Insufficient stake amount");
        require(bytes(endpoint).length > 0, "Invalid endpoint");
        
        require(
            vaultToken.transferFrom(msg.sender, address(this), stakeAmount),
            "Stake transfer failed"
        );
        
        Node storage newNode = nodes[msg.sender];
        newNode.nodeAddress = msg.sender;
        newNode.endpoint = endpoint;
        newNode.stakedAmount = stakeAmount;
        newNode.reputation = 100; // Start with full reputation
        newNode.totalRequests = 0;
        newNode.successfulRequests = 0;
        newNode.lastActiveTime = block.timestamp;
        newNode.registeredAt = block.timestamp;
        newNode.active = true;
        
        nodeList.push(msg.sender);
        totalNodes++;
        activeNodes++;
        
        emit NodeRegistered(msg.sender, stakeAmount);
    }
    
    /**
     * @dev Deregister a node
     */
    function deregisterNode() external nonReentrant {
        Node storage node = nodes[msg.sender];
        require(node.nodeAddress != address(0), "Node not registered");
        require(node.active, "Node already inactive");
        
        node.active = false;
        activeNodes--;
        
        // Return staked tokens
        require(
            vaultToken.transfer(msg.sender, node.stakedAmount),
            "Stake return failed"
        );
        
        emit NodeDeregistered(msg.sender);
    }
    
    /**
     * @dev Increase stake
     */
    function increaseStake(uint256 amount) external nonReentrant {
        Node storage node = nodes[msg.sender];
        require(node.nodeAddress != address(0), "Node not registered");
        require(amount > 0, "Invalid amount");
        
        require(
            vaultToken.transferFrom(msg.sender, address(this), amount),
            "Stake transfer failed"
        );
        
        node.stakedAmount += amount;
        emit StakeIncreased(msg.sender, amount);
    }
    
    /**
     * @dev Update node reputation (only owner/oracle)
     */
    function updateReputation(address nodeAddress, bool success) external onlyOwner {
        Node storage node = nodes[nodeAddress];
        require(node.nodeAddress != address(0), "Node not registered");
        
        node.totalRequests++;
        if (success) {
            node.successfulRequests++;
        }
        
        // Calculate reputation score (0-100)
        if (node.totalRequests > 0) {
            node.reputation = (node.successfulRequests * 100) / node.totalRequests;
        }
        
        node.lastActiveTime = block.timestamp;
        
        // Deactivate node if reputation too low
        if (node.reputation < REPUTATION_THRESHOLD && node.active) {
            node.active = false;
            activeNodes--;
            emit NodeDeactivated(nodeAddress);
        }
        
        emit ReputationUpdated(nodeAddress, node.reputation);
    }
    
    /**
     * @dev Reactivate a node
     */
    function reactivateNode() external {
        Node storage node = nodes[msg.sender];
        require(node.nodeAddress != address(0), "Node not registered");
        require(!node.active, "Node already active");
        require(node.reputation >= REPUTATION_THRESHOLD, "Reputation too low");
        require(node.stakedAmount >= MINIMUM_STAKE, "Insufficient stake");
        
        node.active = true;
        activeNodes++;
        emit NodeActivated(msg.sender);
    }
    
    /**
     * @dev Get active nodes
     */
    function getActiveNodes() external view returns (address[] memory) {
        address[] memory active = new address[](activeNodes);
        uint256 index = 0;
        
        for (uint256 i = 0; i < nodeList.length; i++) {
            if (nodes[nodeList[i]].active) {
                active[index] = nodeList[i];
                index++;
            }
        }
        
        return active;
    }
    
    /**
     * @dev Check if node is eligible
     */
    function isNodeEligible(address nodeAddress) external view returns (bool) {
        Node storage node = nodes[nodeAddress];
        return node.active && 
               node.reputation >= REPUTATION_THRESHOLD && 
               node.stakedAmount >= MINIMUM_STAKE;
    }
    
    /**
     * @dev Get node information
     */
    function getNodeInfo(address nodeAddress) external view returns (
        string memory endpoint,
        uint256 stakedAmount,
        uint256 reputation,
        uint256 totalRequests,
        uint256 successfulRequests,
        bool active
    ) {
        Node storage node = nodes[nodeAddress];
        return (
            node.endpoint,
            node.stakedAmount,
            node.reputation,
            node.totalRequests,
            node.successfulRequests,
            node.active
        );
    }
}

