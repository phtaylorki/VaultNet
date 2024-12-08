# VaultNet SDK

Official JavaScript/TypeScript SDK for interacting with VaultNet smart contracts.

[![npm version](https://badge.fury.io/js/%40vaultnet%2Fsdk.svg)](https://www.npmjs.com/package/@vaultnet/sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Installation

```bash
npm install vaultnet-sdk ethers
```

## Quick Start

```javascript
const { ethers } = require('ethers');
const { VaultNetSDK } = require('vaultnet-sdk');

// Initialize provider and signer
const provider = new ethers.JsonRpcProvider('YOUR_RPC_URL');
const signer = new ethers.Wallet('YOUR_PRIVATE_KEY', provider);

// Contract addresses
const addresses = {
  keyVault: '0x...',
  accessController: '0x...',
  usageBilling: '0x...',
  nodeRegistry: '0x...',
  vaultToken: '0x...'
};

// Initialize SDK
const sdk = new VaultNetSDK(provider, addresses);
await sdk.connect(signer);
```

## Usage Examples

### Store an API Key

```javascript
const keyData = {
  keyId: ethers.id('my-api-key'),
  encryptedData: ethers.toUtf8Bytes('encrypted-data'),
  shards: [
    ethers.id('shard1'),
    ethers.id('shard2'),
    ethers.id('shard3')
  ],
  expiry: Math.floor(Date.now() / 1000) + 86400 * 30, // 30 days
  metadata: 'OpenAI API Key'
};

await sdk.storeKey(keyData);
```

### Authorize Access

```javascript
const consumerAddress = '0x...';
const keyId = ethers.id('my-api-key');
const duration = 86400 * 7; // 7 days

await sdk.authorizeAccess(consumerAddress, keyId, duration);
```

### Set Pricing

```javascript
const keyId = ethers.id('my-api-key');
const baseFee = ethers.parseEther('0.1');
const ratePerCall = ethers.parseEther('0.001');

await sdk.setPricing(keyId, baseFee, ratePerCall);
```

### Register as Node

```javascript
const endpoint = 'https://node.example.com';
const stakeAmount = ethers.parseEther('10000');

await sdk.registerNode(endpoint, stakeAmount);
```

### Get Key Information

```javascript
const keyId = ethers.id('my-api-key');
const keyInfo = await sdk.getKey(keyId);

console.log('Owner:', keyInfo.owner);
console.log('Active:', keyInfo.active);
console.log('Expiry:', keyInfo.expiry);
```

### Withdraw Earnings

```javascript
// For key creators
await sdk.withdrawCreatorEarnings();

// For node operators
await sdk.withdrawNodeEarnings();
```

## API Reference

### Constructor

```javascript
new VaultNetSDK(provider, contractAddresses)
```

### Methods

- `connect(signer)` - Connect wallet to SDK
- `storeKey(keyData)` - Store encrypted API key
- `authorizeAccess(consumer, keyId, duration)` - Authorize access
- `revokeKey(keyId)` - Revoke a key
- `registerNode(endpoint, stakeAmount)` - Register as MPC node
- `setPricing(keyId, baseFee, ratePerCall)` - Set key pricing
- `getKey(keyId)` - Get key information
- `getUserKeys(address)` - Get user's keys
- `getNodeInfo(address)` - Get node information
- `hasAccess(consumer, keyId)` - Check access permission
- `getEarnings(address)` - Get earnings information
- `withdrawCreatorEarnings()` - Withdraw creator earnings
- `withdrawNodeEarnings()` - Withdraw node earnings

## License

MIT

