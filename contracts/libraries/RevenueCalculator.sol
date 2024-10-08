// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title RevenueCalculator
 * @dev Utility library for revenue calculations
 */
library RevenueCalculator {
    uint256 public constant CREATOR_SHARE = 70;
    uint256 public constant NODE_SHARE = 20;
    uint256 public constant TREASURY_SHARE = 10;
    uint256 public constant TOTAL_SHARE = 100;
    
    /**
     * @dev Calculate revenue distribution
     */
    function calculateDistribution(uint256 totalAmount)
        internal
        pure
        returns (
            uint256 creatorAmount,
            uint256 nodeAmount,
            uint256 treasuryAmount
        )
    {
        creatorAmount = (totalAmount * CREATOR_SHARE) / TOTAL_SHARE;
        nodeAmount = (totalAmount * NODE_SHARE) / TOTAL_SHARE;
        treasuryAmount = (totalAmount * TREASURY_SHARE) / TOTAL_SHARE;
    }
    
    /**
     * @dev Calculate usage cost
     */
    function calculateUsageCost(
        uint256 baseFee,
        uint256 ratePerCall,
        uint256 callCount
    ) internal pure returns (uint256) {
        return baseFee + (ratePerCall * callCount);
    }
    
    /**
     * @dev Calculate node reward based on participation
     */
    function calculateNodeReward(
        uint256 totalNodeReward,
        uint256 nodeParticipation,
        uint256 totalParticipation
    ) internal pure returns (uint256) {
        if (totalParticipation == 0) {
            return 0;
        }
        return (totalNodeReward * nodeParticipation) / totalParticipation;
    }
}

