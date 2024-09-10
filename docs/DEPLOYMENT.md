# VaultNet Deployment Guide

## Prerequisites

- Node.js v18 or higher
- npm or yarn package manager
- Ethereum wallet with funds for deployment
- RPC endpoint (Alchemy, Infura, or your own node)
- Etherscan API key (for contract verification)

## Environment Setup

1. Clone the repository:
```bash
git clone https://github.com/phtaylorki/VaultNet.git
cd VaultNet
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and fill in:
- `PRIVATE_KEY`: Deployment wallet private key
- `MAINNET_RPC_URL`: Mainnet RPC endpoint
- `SEPOLIA_RPC_URL`: Sepolia testnet RPC endpoint
- `ETHERSCAN_API_KEY`: For contract verification

## Testnet Deployment

### Step 1: Compile Contracts

```bash
npm run compile
```

### Step 2: Run Tests

```bash
npm test
```

Ensure all tests pass before deploying.

### Step 3: Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

This will:
- Deploy all core contracts
- Save deployment addresses to `deployment.json`
- Display contract addresses in console

### Step 4: Verify Contracts

```bash
npx hardhat run scripts/verify-contracts.js --network sepolia
```

### Step 5: Test Deployment

```bash
npx hardhat run scripts/setup-local.js --network sepolia
```

## Mainnet Deployment

### Security Checklist

- [ ] All tests passing (100% coverage)
- [ ] Security audit completed
- [ ] Multi-signature wallet configured
- [ ] Emergency contacts established
- [ ] Monitoring tools set up
- [ ] Gas price optimal
- [ ] Deployment wallet funded

### Step 1: Final Audit

Review all contracts one last time:
```bash
npx hardhat compile --force
npm test
```

### Step 2: Deploy

```bash
npx hardhat run scripts/deploy.js --network mainnet
```

**IMPORTANT**: Save the deployment transaction hashes and contract addresses immediately.

### Step 3: Verify

```bash
npx hardhat run scripts/verify-contracts.js --network mainnet
```

### Step 4: Configure Multi-Sig

Transfer ownership to multi-signature wallet:
```bash
npx hardhat run scripts/transfer-ownership.js --network mainnet
```

### Step 5: Initialize

Set up initial parameters:
```bash
npx hardhat run scripts/initialize.js --network mainnet
```

## Post-Deployment

### 1. Update Frontend

Update contract addresses in frontend configuration:
```javascript
// frontend/config/contracts.js
export const CONTRACTS = {
  VaultToken: "0x...",
  KeyVault: "0x...",
  AccessController: "0x...",
  NodeRegistry: "0x...",
  UsageBilling: "0x..."
};
```

### 2. Set Up Monitoring

Configure monitoring alerts:
- Transaction monitoring
- Balance monitoring
- Error tracking
- Performance metrics

### 3. Node Onboarding

Coordinate with initial node operators:
1. Provide contract addresses
2. Share node registration instructions
3. Verify node registrations
4. Test MPC functionality

### 4. Documentation

Update public documentation:
- Contract addresses
- Network information
- Integration guides
- API endpoints

## Network Configuration

### Hardhat Config

```javascript
networks: {
  sepolia: {
    url: process.env.SEPOLIA_RPC_URL,
    accounts: [process.env.PRIVATE_KEY],
    chainId: 11155111
  },
  mainnet: {
    url: process.env.MAINNET_RPC_URL,
    accounts: [process.env.PRIVATE_KEY],
    chainId: 1
  }
}
```

### Gas Optimization

For mainnet deployment, optimize gas:
```bash
npx hardhat compile --optimizer-runs 200
```

Higher runs = more deployment cost but cheaper execution.

## Troubleshooting

### Deployment Fails

**Issue**: Transaction reverted or failed
**Solution**: 
- Check gas price
- Verify wallet balance
- Review RPC endpoint status
- Check contract size limits

### Verification Fails

**Issue**: Etherscan verification fails
**Solution**:
- Wait 1-2 minutes after deployment
- Ensure correct constructor arguments
- Check Etherscan API key
- Verify correct network

### Gas Too High

**Issue**: Deployment costs too much
**Solution**:
- Deploy during low network activity
- Use EIP-1559 gas estimation
- Consider Layer 2 deployment
- Optimize contract code

## Layer 2 Deployment

### Optimism

```bash
npx hardhat run scripts/deploy.js --network optimism
```

### Arbitrum

```bash
npx hardhat run scripts/deploy.js --network arbitrum
```

### zkSync

Requires zkSync-specific deployment scripts.

## Maintenance

### Upgrade Contracts

If using upgradeable proxies:
```bash
npx hardhat run scripts/upgrade.js --network mainnet
```

### Emergency Pause

In case of security incident:
```bash
npx hardhat run scripts/emergency-pause.js --network mainnet
```

### Parameter Updates

Update system parameters via multi-sig:
```bash
npx hardhat run scripts/update-params.js --network mainnet
```

## Support

- **Documentation**: https://docs.vaultnet.io
- **Discord**: https://discord.gg/vaultnet
- **Email**: support@vaultnet.io

## Security

Never commit:
- Private keys
- Seed phrases
- API keys
- .env files

Always use:
- Hardware wallets for mainnet
- Multi-signature for admin operations
- Timelock for critical changes
- Test deployments before mainnet

