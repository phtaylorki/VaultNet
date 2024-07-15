# VaultNet Architecture

## System Overview

VaultNet is a decentralized API key management system that combines Fully Homomorphic Encryption (FHE) and Multi-Party Computation (MPC) to provide secure, auditable key storage and access control.

## Core Components

### 1. Smart Contracts Layer

#### VaultToken (ERC20)
- Native utility token for the ecosystem
- Used for node staking and transaction fees
- Governance capabilities

#### KeyVault
- Stores encrypted API keys on-chain
- Implements Shamir Secret Sharing for key distribution
- Manages key lifecycle (creation, revocation, expiry)

#### AccessController
- Handles authorization using EIP-712 signatures
- Manages access permissions and time-based restrictions
- Tracks usage statistics

#### NodeRegistry
- Manages MPC node registration and staking
- Implements reputation system based on performance
- Handles node activation/deactivation

#### UsageBilling
- Processes payments for API key usage
- Distributes revenue (70% creator, 20% nodes, 10% treasury)
- Manages earnings withdrawal

### 2. Encryption Layer

#### Local Encryption (AES-256)
- Client-side encryption before uploading
- Keys never exposed in plaintext

#### FHE Layer (Zama Concrete)
- Homomorphic operations on encrypted data
- Enables computation without decryption

#### Secret Sharing (Shamir)
- Splits keys into multiple shards
- Requires threshold of shards for reconstruction
- Distributed across MPC nodes

### 3. MPC Network

#### Node Operations
- Distributed key reconstruction
- One-time access token generation
- Threshold signature schemes

#### Node Requirements
- Minimum stake: 10,000 VAULT tokens
- Reputation threshold: 75/100
- High availability expected

### 4. Access Flow

```
1. Developer encrypts API key locally (AES-256)
2. Apply FHE encryption layer
3. Split into shards using Shamir Secret Sharing
4. Store encrypted key + shards in KeyVault

5. Consumer requests access
6. Owner authorizes via EIP-712 signature
7. Authorization recorded in AccessController

8. Consumer initiates API call
9. MPC nodes verify authorization
10. Nodes reconstruct key temporarily
11. Generate one-time access token
12. Forward request to actual API
13. Return response to consumer

14. Usage recorded and billed
15. Revenue distributed automatically
```

## Data Flow

### Key Storage Flow
```
[User] → Encrypt (AES-256) → FHE Encrypt → Shamir Split
  ↓
[KeyVault Smart Contract]
  ↓
[Blockchain Storage] + [IPFS/Arweave for large data]
```

### Authorization Flow
```
[Key Owner] → Sign (EIP-712) → [AccessController]
  ↓
[Authorization Record] → [On-chain Event]
  ↓
[TheGraph Indexer] → [Queryable Access Log]
```

### Usage Flow
```
[Consumer] → Request + AuthToken → [MPC Nodes]
  ↓
[Verify Authorization] → [Reconstruct Key]
  ↓
[Call External API] → [Return Response]
  ↓
[Record Usage] → [Process Billing]
```

## Security Mechanisms

### 1. Encryption
- Triple-layer encryption (AES-256 + FHE + Shamir)
- Keys never stored in plaintext
- Client-side encryption first

### 2. Access Control
- EIP-712 typed signatures
- Time-based expiration
- Revocable authorizations

### 3. MPC Security
- Threshold signatures (t-of-n)
- No single point of failure
- Distributed trust model

### 4. Smart Contract Security
- ReentrancyGuard on critical functions
- Pull payment pattern
- Access control modifiers
- Comprehensive event logging

### 5. Node Reputation
- Performance-based scoring
- Automatic deactivation of low-reputation nodes
- Slashing for misbehavior

## Scalability Considerations

### Layer 2 Integration
- Deploy on Optimism, Arbitrum, or zkSync
- Lower transaction costs
- Faster finality

### Cross-Chain
- LayerZero for cross-chain messaging
- Multi-chain key access
- Unified authentication

### Off-Chain Indexing
- TheGraph for query optimization
- Historical data analysis
- Real-time event monitoring

## Revenue Model

### Fee Structure
```
Usage Cost = Base Fee + (Call Count × Rate Per Call)
```

### Distribution
- **70%** to Key Creator
- **20%** to MPC Nodes (distributed by participation)
- **10%** to Protocol Treasury

### Treasury Usage
- Development funding
- Security audits
- Node infrastructure
- Community incentives

## Future Enhancements

### Phase 2
- Multi-tenant enterprise features
- Role-based access control (RBAC)
- Key rotation automation
- Audit log export

### Phase 3
- AI model API integration (Sahara AI, OpenAI)
- Rate limiting and quotas
- Usage analytics dashboard
- Webhook notifications

### Phase 4
- Governance token launch
- DAO formation
- Protocol parameter voting
- Treasury management

## Technology Stack

### Smart Contracts
- Solidity 0.8.20
- Hardhat development framework
- OpenZeppelin libraries
- Chainlink oracles (for reputation updates)

### Encryption
- AES-256-GCM
- Zama Concrete (FHE)
- Shamir Secret Sharing library

### MPC
- tss-lib or Lit Protocol
- Threshold ECDSA
- BLS signatures

### Storage
- On-chain: Small metadata
- IPFS: Encrypted key data
- Arweave: Permanent audit logs

### Indexing
- TheGraph protocol
- Custom subgraphs
- GraphQL API

### Frontend
- Next.js 14
- wagmi/viem for Web3
- TailwindCSS
- shadcn/ui components

## Deployment Strategy

### Testnet Phase
1. Deploy on Sepolia/Goerli
2. Internal testing
3. Community beta testing
4. Security audit

### Mainnet Phase
1. Audit report publication
2. Gradual rollout
3. Node onboarding
4. Public launch

## Monitoring & Maintenance

### Metrics
- Total keys stored
- Active authorizations
- Node uptime
- Revenue generated
- Gas usage optimization

### Alerts
- Node downtime
- Low reputation warnings
- Failed transactions
- Security incidents

### Upgrades
- Transparent proxy pattern
- Timelock for critical changes
- Multi-sig for admin functions
- Community governance

