# VaultNet Smart Contracts

This directory contains all smart contracts for the VaultNet protocol.

## Core Contracts

### VaultToken.sol
ERC20 token used throughout the VaultNet ecosystem for staking, payments, and governance.

**Key Features:**
- Fixed initial supply
- Mintable with role-based access
- Burnable tokens

### KeyVault.sol
Main contract for storing encrypted API keys with metadata.

**Key Features:**
- Encrypted key storage
- Shamir Secret Sharing support
- Key lifecycle management
- Expiration handling

### AccessController.sol
Manages authorization and access control using EIP-712 signatures.

**Key Features:**
- Time-based access control
- EIP-712 signature verification
- Revocable authorizations
- Usage tracking

### NodeRegistry.sol
Manages MPC node registration and reputation system.

**Key Features:**
- Node staking requirements
- Reputation scoring
- Active node tracking
- Automatic node deactivation

### UsageBilling.sol
Handles payment processing and revenue distribution.

**Key Features:**
- Flexible pricing models
- Automatic revenue distribution
- Pull payment pattern
- Treasury management

## Libraries

### libraries/KeyUtils.sol
Utility functions for key operations.

### libraries/RevenueCalculator.sol
Revenue calculation and distribution logic.

## Interfaces

### interfaces/IVaultNet.sol
Complete interface definitions for all core contracts.

## Events

### events/VaultNetEvents.sol
Centralized event definitions.

## Utilities

### utils/Pausable.sol
Emergency pause functionality for critical situations.

## Mocks

### mocks/MockERC20.sol
Mock token for testing purposes.

## Deployment Order

1. VaultToken
2. KeyVault
3. NodeRegistry (requires VaultToken address)
4. AccessController (requires KeyVault address)
5. UsageBilling (requires VaultToken, AccessController, KeyVault addresses)

## Security Considerations

- All contracts use OpenZeppelin libraries
- ReentrancyGuard on state-changing functions
- Proper access control mechanisms
- Comprehensive event logging
- Pull payment pattern for fund withdrawals

## Testing

Run tests with:
```bash
npx hardhat test
```

Generate coverage report:
```bash
npx hardhat coverage
```

## Gas Optimization

Contracts are optimized for:
- Efficient storage usage
- Minimal external calls
- Batch operations where possible
- Event-based off-chain indexing

