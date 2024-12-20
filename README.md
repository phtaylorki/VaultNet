# VaultNet - Decentralized API Key Management System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/github/workflow/status/phtaylorki/VaultNet/Test)](https://github.com/phtaylorki/VaultNet/actions)
[![Coverage](https://img.shields.io/codecov/c/github/phtaylorki/VaultNet)](https://codecov.io/gh/phtaylorki/VaultNet)

VaultNet is a decentralized API key storage and access control protocol based on FHE (Fully Homomorphic Encryption) and MPC (Multi-Party Computation).

## Overview

VaultNet allows developers and organizations to securely store API keys on-chain with encryption, and use distributed authorization mechanisms to safely call third-party services.

**Project Goal:** Build a decentralized, auditable, secure and transparent API key custody infrastructure.

## Key Features

- **🔐 Advanced Encryption**: Triple-layer security with AES-256, FHE, and Shamir Secret Sharing
- **✅ Access Control**: EIP-712 signature-based authorization with time-based expiration
- **💰 Usage Billing**: Automated payment processing and fair revenue distribution
- **🌐 Node Network**: Decentralized MPC nodes with reputation-based rewards
- **📊 Fully Auditable**: All operations transparently recorded on-chain
- **⚡ High Performance**: Optimized gas usage and efficient data structures

## Architecture

```
[Developer Wallet]
   │
   ├─→ [KeyVault.sol] → Encrypted key storage (FHE + Hash Index)
   ├─→ [AccessController.sol] → Authorization and signature verification
   ├─→ [MPC Node Network] → Distributed key reconstruction + one-time token generation
   ├─→ [UsageBilling.sol] → Billing and revenue distribution
   ├─→ [NodeRegistry.sol] → Node registration + reputation system
   └─→ [Frontend Dashboard / SDK] → Operations and monitoring
```

## Tech Stack

- **Smart Contracts**: Solidity + Hardhat + OpenZeppelin
- **Encryption**: AES-256 + FHE (Zama Concrete)
- **MPC Network**: tss-lib / lit-protocol
- **Storage**: IPFS + Arweave
- **Indexing**: TheGraph + Subgraph
- **Frontend**: Next.js + wagmi + viem
- **Database**: PostgreSQL (node status monitoring)

## Getting Started

### Installation

```bash
git clone https://github.com/phtaylorki/VaultNet.git
cd VaultNet
npm install
```

### Compile Contracts

```bash
npm run compile
```

### Run Tests

```bash
npm test
```

### Deploy Locally

```bash
# Start local Hardhat node
npx hardhat node

# In another terminal, deploy contracts
npx hardhat run scripts/deploy.js --network localhost
```

### Quick Start Example

```javascript
const { VaultNetSDK } = require('vaultnet-sdk');
const { ethers } = require('ethers');

// Initialize
const provider = new ethers.JsonRpcProvider('http://localhost:8545');
const signer = new ethers.Wallet('YOUR_PRIVATE_KEY', provider);

const sdk = new VaultNetSDK(provider, contractAddresses);
await sdk.connect(signer);

// Store a key
const keyData = {
  keyId: ethers.id('my-api-key'),
  encryptedData: ethers.toUtf8Bytes('encrypted-data'),
  shards: [ethers.id('s1'), ethers.id('s2'), ethers.id('s3')],
  expiry: Math.floor(Date.now() / 1000) + 86400 * 30,
  metadata: 'My API Key'
};

await sdk.storeKey(keyData);
console.log('Key stored successfully!');
```

## Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [API Documentation](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Security Policy](./docs/SECURITY.md)
- [Contributing Guidelines](./CONTRIBUTING.md)

## Use Cases

### For Developers
- Securely store API keys for AI services (OpenAI, Anthropic, etc.)
- Share API access without exposing keys
- Monetize API key access with automatic billing
- Audit and track API usage

### For Enterprises
- Centralized API key management
- Multi-tenant access control
- Compliance and audit trails
- Cost allocation and tracking

### For Node Operators
- Earn rewards by running MPC nodes
- Stake VAULT tokens
- Build reputation in the network

## Community

- 🌐 Website: [vaultnet.io](https://vaultnet.io)
- 💬 Discord: [discord.gg/vaultnet](https://discord.gg/vaultnet)
- 🐦 Twitter: [@VaultNetHQ](https://twitter.com/VaultNetHQ)
- 📧 Email: hello@vaultnet.io

## Contributors

This project exists thanks to all the people who contribute.

## License

MIT

