# VaultNet API Documentation

## Smart Contract API

### KeyVault Contract

#### `storeKey`
Store a new encrypted API key.

```solidity
function storeKey(
    bytes32 keyId,
    bytes memory encryptedData,
    bytes32[] memory shards,
    uint256 expiry,
    string memory metadata
) external nonReentrant
```

**Parameters:**
- `keyId`: Unique identifier for the key
- `encryptedData`: The encrypted key data
- `shards`: Array of Shamir secret sharing shards (minimum 3)
- `expiry`: Expiration timestamp
- `metadata`: Description or service name

**Events:**
- `KeyStored(bytes32 indexed keyId, address indexed owner, uint256 expiry)`

---

#### `revokeKey`
Revoke an active API key.

```solidity
function revokeKey(bytes32 keyId) external
```

**Requirements:**
- Caller must be key owner
- Key must be active

**Events:**
- `KeyRevoked(bytes32 indexed keyId, address indexed owner)`

---

#### `getKey`
Get key information.

```solidity
function getKey(bytes32 keyId) external view returns (
    address owner,
    uint256 expiry,
    uint256 createdAt,
    bool active,
    string memory metadata
)
```

---

### AccessController Contract

#### `authorizeAccessDirect`
Authorize a consumer to access a key.

```solidity
function authorizeAccessDirect(
    address consumer,
    bytes32 keyId,
    uint256 duration
) external nonReentrant returns (bytes32)
```

**Parameters:**
- `consumer`: Address to grant access
- `keyId`: Key identifier
- `duration`: Access duration in seconds

**Returns:**
- `bytes32`: Authorization ID

**Events:**
- `AccessAuthorized(bytes32 indexed authId, address indexed consumer, bytes32 indexed keyId, uint256 expiresAt)`

---

#### `revokeAccess`
Revoke an authorization.

```solidity
function revokeAccess(bytes32 authId) external
```

**Requirements:**
- Caller must be key owner or consumer

**Events:**
- `AccessRevoked(bytes32 indexed authId)`

---

#### `hasAccess`
Check if consumer has valid access.

```solidity
function hasAccess(address consumer, bytes32 keyId) external view returns (bool)
```

---

### NodeRegistry Contract

#### `registerNode`
Register as an MPC node.

```solidity
function registerNode(string memory endpoint, uint256 stakeAmount) external nonReentrant
```

**Parameters:**
- `endpoint`: Node's API endpoint URL
- `stakeAmount`: Amount of VAULT tokens to stake (minimum 10,000)

**Requirements:**
- Sufficient token approval
- Minimum stake amount
- Valid endpoint

**Events:**
- `NodeRegistered(address indexed nodeAddress, uint256 stakedAmount)`

---

#### `updateReputation`
Update node reputation (called by oracle/owner).

```solidity
function updateReputation(address nodeAddress, bool success) external onlyOwner
```

**Parameters:**
- `nodeAddress`: Node to update
- `success`: Whether the request was successful

**Events:**
- `ReputationUpdated(address indexed nodeAddress, uint256 newReputation)`

---

#### `getActiveNodes`
Get list of active nodes.

```solidity
function getActiveNodes() external view returns (address[] memory)
```

---

### UsageBilling Contract

#### `setPricing`
Set pricing model for a key.

```solidity
function setPricing(
    bytes32 keyId,
    uint256 baseFee,
    uint256 ratePerCall
) external
```

**Parameters:**
- `keyId`: Key identifier
- `baseFee`: Base fee in VAULT tokens
- `ratePerCall`: Fee per API call

**Requirements:**
- Caller must be key owner

**Events:**
- `PricingSet(bytes32 indexed keyId, uint256 baseFee, uint256 ratePerCall)`

---

#### `calculateCost`
Calculate usage cost.

```solidity
function calculateCost(bytes32 keyId, uint256 usageCount) public view returns (uint256)
```

**Formula:**
```
Cost = baseFee + (usageCount × ratePerCall)
```

---

#### `withdrawCreatorEarnings`
Withdraw earnings as key creator.

```solidity
function withdrawCreatorEarnings() external nonReentrant
```

**Events:**
- `EarningsWithdrawn(address indexed recipient, uint256 amount)`

---

## SDK API

### Initialization

```javascript
const { VaultNetSDK } = require('vaultnet-sdk');
const { ethers } = require('ethers');

const sdk = new VaultNetSDK(provider, contractAddresses);
await sdk.connect(signer);
```

### Methods

#### `storeKey(keyData)`
Store an encrypted API key.

```javascript
const keyData = {
  keyId: ethers.id('my-key'),
  encryptedData: ethers.toUtf8Bytes('encrypted-data'),
  shards: [ethers.id('s1'), ethers.id('s2'), ethers.id('s3')],
  expiry: Math.floor(Date.now() / 1000) + 86400 * 30,
  metadata: 'OpenAI API Key'
};

const tx = await sdk.storeKey(keyData);
```

---

#### `authorizeAccess(consumer, keyId, duration)`
Authorize access to a key.

```javascript
const tx = await sdk.authorizeAccess(
  '0x...', // consumer address
  ethers.id('my-key'),
  86400 * 7 // 7 days
);
```

---

#### `setPricing(keyId, baseFee, ratePerCall)`
Set pricing for a key.

```javascript
const tx = await sdk.setPricing(
  ethers.id('my-key'),
  ethers.parseEther('0.1'),
  ethers.parseEther('0.001')
);
```

---

#### `registerNode(endpoint, stakeAmount)`
Register as an MPC node.

```javascript
const tx = await sdk.registerNode(
  'https://node.example.com',
  ethers.parseEther('10000')
);
```

---

#### `getKey(keyId)`
Get key information.

```javascript
const keyInfo = await sdk.getKey(ethers.id('my-key'));
console.log(keyInfo.owner);
console.log(keyInfo.active);
```

---

#### `getUserKeys(address)`
Get all keys for a user.

```javascript
const keys = await sdk.getUserKeys('0x...');
```

---

#### `hasAccess(consumer, keyId)`
Check access permission.

```javascript
const hasAccess = await sdk.hasAccess('0x...', ethers.id('my-key'));
```

---

#### `getEarnings(address)`
Get earnings information.

```javascript
const earnings = await sdk.getEarnings('0x...');
console.log('Creator earnings:', earnings.asCreator);
console.log('Node earnings:', earnings.asNode);
```

---

#### `withdrawCreatorEarnings()`
Withdraw creator earnings.

```javascript
const tx = await sdk.withdrawCreatorEarnings();
```

---

#### `withdrawNodeEarnings()`
Withdraw node earnings.

```javascript
const tx = await sdk.withdrawNodeEarnings();
```

---

## REST API (Future)

### Endpoints

#### `POST /api/keys`
Create a new encrypted key.

#### `GET /api/keys/:keyId`
Get key information.

#### `POST /api/authorize`
Create authorization.

#### `GET /api/nodes`
List active nodes.

#### `GET /api/earnings/:address`
Get earnings information.

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| `E001` | Key ID already exists | Duplicate key identifier |
| `E002` | Not key owner | Caller not authorized |
| `E003` | Key not active | Key has been revoked |
| `E004` | Insufficient stake | Below minimum stake amount |
| `E005` | Invalid signature | EIP-712 signature verification failed |
| `E006` | Authorization expired | Access period ended |
| `E007` | Reputation too low | Node reputation below threshold |

---

## Rate Limits

- Smart contract calls: Limited by gas and block time
- Node requests: Configurable per node
- SDK calls: No artificial limits

---

## Versioning

Current API version: **v1.0.0**

Breaking changes will result in major version bump.

