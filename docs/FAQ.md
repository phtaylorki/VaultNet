# Frequently Asked Questions

## General

### What is VaultNet?
VaultNet is a decentralized API key management system that uses advanced encryption (FHE and MPC) to securely store and share API keys on-chain.

### Why use VaultNet instead of traditional key management?
- **Decentralized**: No single point of failure
- **Secure**: Triple-layer encryption (AES-256 + FHE + Shamir)
- **Auditable**: All operations recorded on-chain
- **Monetizable**: Earn from sharing API access
- **Transparent**: Open-source and verifiable

### Is VaultNet production-ready?
VaultNet is currently in beta. A professional security audit is scheduled before mainnet launch.

## Usage

### How do I store an API key?
```javascript
await sdk.storeKey({
  keyId: ethers.id('my-key'),
  encryptedData: encryptedApiKey,
  shards: [shard1, shard2, shard3],
  expiry: futureTimestamp,
  metadata: 'API Key Description'
});
```

### How do I share access to my key?
```javascript
await sdk.authorizeAccess(
  consumerAddress,
  keyId,
  durationInSeconds
);
```

### Can I revoke access?
Yes, key owners can revoke access at any time:
```javascript
await sdk.revokeKey(keyId);
```

### How is pricing determined?
Key creators set their own pricing model:
- Base fee: Fixed cost per authorization
- Rate per call: Cost per API usage

## Security

### Are my keys safe?
Yes, keys are protected by:
1. Client-side AES-256 encryption
2. FHE (Fully Homomorphic Encryption) layer
3. Shamir Secret Sharing (distributed across nodes)
4. MPC (Multi-Party Computation) for access

### Can VaultNet team access my keys?
No. Keys are encrypted client-side before being stored. Only you and authorized consumers can access them through the MPC network.

### What if a node is compromised?
The MPC threshold scheme ensures that multiple nodes must cooperate. A single compromised node cannot access keys.

### How are nodes verified?
Nodes must:
- Stake minimum 10,000 VAULT tokens
- Maintain reputation score above 75/100
- Be actively monitored for performance

## Economics

### What is the VAULT token used for?
- Node staking
- Transaction fees
- Revenue distribution
- Future governance

### How are earnings distributed?
- 70% to key creator
- 20% to MPC nodes
- 10% to protocol treasury

### How do I withdraw earnings?
```javascript
await sdk.withdrawCreatorEarnings();
```

### Are there gas fees?
Yes, blockchain transactions require gas fees. Consider deploying on Layer 2 for lower costs.

## Technical

### Which networks are supported?
- Ethereum Mainnet
- Sepolia Testnet (for testing)
- Layer 2 networks (planned: Optimism, Arbitrum, zkSync)

### Can I run my own node?
Yes! Node operators earn rewards:
```javascript
await sdk.registerNode(
  'https://your-node.com',
  ethers.parseEther('10000')
);
```

### What are the system requirements for running a node?
- 4+ CPU cores
- 8GB+ RAM
- 100GB+ SSD storage
- Stable internet connection
- 10,000+ VAULT tokens for staking

### Is there an API rate limit?
Rate limits are set by individual key creators as part of their pricing model.

## Integration

### Can I integrate VaultNet with my dApp?
Yes! Use the JavaScript SDK or interact directly with smart contracts.

### Is there a REST API?
A REST API is planned for future releases.

### Can I use VaultNet with AI services?
Yes! VaultNet is designed for API keys to services like:
- OpenAI
- Anthropic
- Google AI
- AWS
- Any API that uses keys

### Do you have client libraries for other languages?
Currently, we support JavaScript/TypeScript. Python and Go libraries are planned.

## Troubleshooting

### My transaction failed
- Check gas price and limit
- Verify contract addresses
- Ensure sufficient token balance
- Check network status

### I can't access my key
- Verify authorization is active
- Check key hasn't expired
- Ensure sufficient nodes are online
- Verify consumer address is correct

### Node registration failed
- Ensure you have 10,000+ VAULT tokens
- Approve token spending first
- Check node endpoint is valid
- Verify you're not already registered

## Governance

### Is there a DAO?
DAO governance is planned for future releases after mainnet launch.

### How can I contribute?
See our [Contributing Guidelines](../CONTRIBUTING.md).

### Where can I report bugs?
- GitHub Issues: https://github.com/phtaylorki/VaultNet/issues
- Security issues: security@vaultnet.io

## Support

### Where can I get help?
- Documentation: https://docs.vaultnet.io
- Discord: https://discord.gg/vaultnet
- Twitter: @VaultNetHQ
- Email: support@vaultnet.io

### Is there a bug bounty program?
Yes! See [Security Policy](./SECURITY.md) for details.

### How can I stay updated?
- Follow us on Twitter
- Join our Discord
- Subscribe to our newsletter
- Watch the GitHub repo

