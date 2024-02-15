# VaultNet - Decentralized API Key Management System

VaultNet is a decentralized API key storage and access control protocol based on FHE (Fully Homomorphic Encryption) and MPC (Multi-Party Computation).

## Overview

VaultNet allows developers and organizations to securely store API keys on-chain with encryption, and use distributed authorization mechanisms to safely call third-party services.

**Project Goal:** Build a decentralized, auditable, secure and transparent API key custody infrastructure.

## Features

- **Advanced Encryption**: AES-256 + FHE encryption layer
- **Secret Sharing**: Shamir Secret Sharing for distributed storage
- **Access Control**: EIP-712 signature-based authorization
- **Usage Billing**: Automated payment and revenue distribution
- **Node Network**: Decentralized MPC node system with reputation tracking
- **Fully Auditable**: All events recorded on-chain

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

Coming soon...

## License

MIT

