# VaultNet Usage Examples

## Basic Key Management

### Store an API Key

```javascript
const { VaultNetSDK } = require('@vaultnet/sdk');
const { ethers } = require('ethers');

// Setup
const provider = new ethers.JsonRpcProvider('https://sepolia.infura.io/v3/YOUR_KEY');
const wallet = new ethers.Wallet('YOUR_PRIVATE_KEY', provider);
const sdk = new VaultNetSDK(provider, contractAddresses);
await sdk.connect(wallet);

// Encrypt your API key locally first
const apiKey = 'sk-xxxx...';
const encrypted = await encryptAES256(apiKey); // Your encryption function

// Generate key ID
const keyId = ethers.id('openai-prod-key-' + Date.now());

// Create shards (Shamir Secret Sharing)
const shards = await createShards(encrypted, 5, 3); // 5 shards, need 3 to reconstruct

// Store on-chain
const tx = await sdk.storeKey({
  keyId: keyId,
  encryptedData: ethers.toUtf8Bytes(encrypted),
  shards: shards,
  expiry: Math.floor(Date.now() / 1000) + (86400 * 365), // 1 year
  metadata: 'OpenAI Production API Key'
});

console.log('Key stored!', tx.hash);
```

### Retrieve Your Keys

```javascript
const userKeys = await sdk.getUserKeys(wallet.address);
console.log('Your keys:', userKeys);

for (const keyId of userKeys) {
  const keyInfo = await sdk.getKey(keyId);
  console.log('Key:', keyInfo.metadata);
  console.log('Expires:', new Date(keyInfo.expiry * 1000));
  console.log('Active:', keyInfo.active);
}
```

### Revoke a Key

```javascript
const keyId = ethers.id('openai-prod-key-12345');
const tx = await sdk.revokeKey(keyId);
console.log('Key revoked!', tx.hash);
```

## Access Control

### Grant Access to Consumer

```javascript
const consumerAddress = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb';
const keyId = ethers.id('my-api-key');
const durationDays = 30;

const tx = await sdk.authorizeAccess(
  consumerAddress,
  keyId,
  durationDays * 86400
);

console.log('Access granted!', tx.hash);
```

### Check Access Status

```javascript
const hasAccess = await sdk.hasAccess(consumerAddress, keyId);
console.log('Consumer has access:', hasAccess);
```

## Node Operations

### Register as Node

```javascript
const nodeEndpoint = 'https://my-node.example.com:8443';
const stakeAmount = ethers.parseEther('15000'); // 15,000 VAULT

const tx = await sdk.registerNode(nodeEndpoint, stakeAmount);
console.log('Node registered!', tx.hash);
```

### Check Node Status

```javascript
const nodeInfo = await sdk.getNodeInfo(wallet.address);
console.log('Stake:', ethers.formatEther(nodeInfo.stakedAmount));
console.log('Reputation:', nodeInfo.reputation);
console.log('Total Requests:', nodeInfo.totalRequests);
console.log('Success Rate:', 
  (nodeInfo.successfulRequests / nodeInfo.totalRequests * 100).toFixed(2) + '%');
```

### Get Active Nodes

```javascript
const activeNodes = await sdk.getActiveNodes();
console.log('Active nodes:', activeNodes.length);
activeNodes.forEach(async (nodeAddress) => {
  const info = await sdk.getNodeInfo(nodeAddress);
  console.log(`Node ${nodeAddress}: ${info.reputation}/100`);
});
```

## Billing & Revenue

### Set Pricing

```javascript
const keyId = ethers.id('my-api-key');
const baseFee = ethers.parseEther('0.5'); // 0.5 VAULT base fee
const perCallRate = ethers.parseEther('0.01'); // 0.01 VAULT per call

const tx = await sdk.setPricing(keyId, baseFee, perCallRate);
console.log('Pricing set!', tx.hash);
```

### Check Earnings

```javascript
const earnings = await sdk.getEarnings(wallet.address);
console.log('Creator Earnings:', ethers.formatEther(earnings.asCreator), 'VAULT');
console.log('Node Earnings:', ethers.formatEther(earnings.asNode), 'VAULT');
```

### Withdraw Earnings

```javascript
// As creator
const tx1 = await sdk.withdrawCreatorEarnings();
console.log('Creator earnings withdrawn!', tx1.hash);

// As node operator
const tx2 = await sdk.withdrawNodeEarnings();
console.log('Node earnings withdrawn!', tx2.hash);
```

## Advanced Usage

### Batch Operations

```javascript
// Store multiple keys
const keys = [
  { keyId: ethers.id('key1'), data: 'encrypted1', metadata: 'API Key 1' },
  { keyId: ethers.id('key2'), data: 'encrypted2', metadata: 'API Key 2' },
  { keyId: ethers.id('key3'), data: 'encrypted3', metadata: 'API Key 3' }
];

for (const key of keys) {
  await sdk.storeKey({
    keyId: key.keyId,
    encryptedData: ethers.toUtf8Bytes(key.data),
    shards: await createShards(key.data, 5, 3),
    expiry: Math.floor(Date.now() / 1000) + (86400 * 365),
    metadata: key.metadata
  });
}
```

### Monitor Events

```javascript
// Listen for key storage events
sdk.contracts.keyVault.on('KeyStored', (keyId, owner, expiry) => {
  console.log('New key stored!');
  console.log('Key ID:', keyId);
  console.log('Owner:', owner);
  console.log('Expires:', new Date(expiry * 1000));
});

// Listen for authorization events
sdk.contracts.accessController.on('AccessAuthorized', 
  (authId, consumer, keyId, expiresAt) => {
    console.log('Access authorized!');
    console.log('Consumer:', consumer);
    console.log('Expires:', new Date(expiresAt * 1000));
  }
);
```

### Error Handling

```javascript
try {
  const tx = await sdk.storeKey(keyData);
  await tx.wait();
  console.log('Success!');
} catch (error) {
  if (error.message.includes('Key ID already exists')) {
    console.error('This key ID is already in use');
  } else if (error.message.includes('Insufficient stake')) {
    console.error('Need more VAULT tokens');
  } else {
    console.error('Transaction failed:', error.message);
  }
}
```

## Integration Examples

### Express.js API

```javascript
const express = require('express');
const { VaultNetSDK } = require('@vaultnet/sdk');

const app = express();
const sdk = new VaultNetSDK(provider, addresses);

app.post('/api/store-key', async (req, res) => {
  try {
    const { encryptedKey, metadata } = req.body;
    const keyId = ethers.id(metadata + '-' + Date.now());
    
    const tx = await sdk.storeKey({
      keyId,
      encryptedData: ethers.toUtf8Bytes(encryptedKey),
      shards: await createShards(encryptedKey, 5, 3),
      expiry: Math.floor(Date.now() / 1000) + (86400 * 365),
      metadata
    });
    
    res.json({ success: true, keyId, txHash: tx.hash });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);
```

### React Component

```javascript
import { useState } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { VaultNetSDK } from '@vaultnet/sdk';

function StoreKeyComponent() {
  const { provider, signer } = useWallet();
  const [apiKey, setApiKey] = useState('');
  const [metadata, setMetadata] = useState('');
  
  const handleStore = async () => {
    const sdk = new VaultNetSDK(provider, addresses);
    await sdk.connect(signer);
    
    // Encrypt and store
    const encrypted = await encrypt(apiKey);
    const keyId = ethers.id(metadata + '-' + Date.now());
    
    await sdk.storeKey({
      keyId,
      encryptedData: ethers.toUtf8Bytes(encrypted),
      shards: await createShards(encrypted, 5, 3),
      expiry: Math.floor(Date.now() / 1000) + (86400 * 365),
      metadata
    });
    
    alert('Key stored successfully!');
  };
  
  return (
    <div>
      <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
      <input value={metadata} onChange={(e) => setMetadata(e.target.value)} />
      <button onClick={handleStore}>Store Key</button>
    </div>
  );
}
```

## Best Practices

1. **Always encrypt client-side** before uploading to VaultNet
2. **Use descriptive metadata** for easy key identification
3. **Set appropriate expiry times** based on security requirements
4. **Monitor node reputation** before selecting MPC nodes
5. **Implement proper error handling** in production
6. **Use environment variables** for sensitive configuration
7. **Test thoroughly** on testnet before mainnet deployment

## Security Tips

- Never expose private keys in code
- Use hardware wallets for production
- Implement rate limiting on API endpoints
- Monitor contract events for suspicious activity
- Keep SDK updated to latest version
- Follow principle of least privilege for access control

