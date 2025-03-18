# Deployment and Management Scripts

This directory contains scripts for deploying and managing VaultNet contracts.

## Scripts

### deploy.js
Main deployment script for all contracts.

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### setup-local.js
Sets up local development environment with test data.

```bash
npx hardhat run scripts/setup-local.js --network localhost
```

### verify-contracts.js
Verifies deployed contracts on Etherscan.

```bash
npx hardhat run scripts/verify-contracts.js --network sepolia
```

### check-deployment.js
Checks deployment status and contract configuration.

```bash
npx hardhat run scripts/check-deployment.js --network sepolia
```

## Usage

All scripts require a running Hardhat node or network connection.

For local development:
```bash
# Terminal 1
npx hardhat node

# Terminal 2
npx hardhat run scripts/setup-local.js --network localhost
```

For testnet/mainnet:
```bash
# Set environment variables in .env
# Then run:
npx hardhat run scripts/deploy.js --network sepolia
```

