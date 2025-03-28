# Test Suite

Comprehensive test suite for VaultNet smart contracts.

## Test Files

- `VaultToken.test.js` - Tests for ERC20 token functionality
- `KeyVault.test.js` - Tests for key storage and management
- `NodeRegistry.test.js` - Tests for node registration and reputation
- `AccessController.test.js` - Tests for access control and authorization
- `UsageBilling.test.js` - Tests for billing and revenue distribution

## Running Tests

Run all tests:
```bash
npm test
```

Run specific test file:
```bash
npx hardhat test test/VaultToken.test.js
```

Run with gas reporting:
```bash
REPORT_GAS=true npm test
```

Generate coverage report:
```bash
npm run test:coverage
```

## Test Coverage

Current coverage targets:
- Line coverage: >90%
- Branch coverage: >85%
- Function coverage: >95%
- Statement coverage: >90%

## Writing Tests

Follow these guidelines:
1. Use descriptive test names
2. Test both success and failure cases
3. Test edge cases and boundaries
4. Use beforeEach for setup
5. Keep tests isolated and independent

Example test structure:
```javascript
describe("ContractName", function () {
  let contract;
  let owner, user1;

  beforeEach(async function () {
    // Setup
    [owner, user1] = await ethers.getSigners();
    contract = await deploy();
  });

  describe("FunctionName", function () {
    it("Should do something", async function () {
      // Test
    });
    
    it("Should revert when invalid", async function () {
      await expect(contract.function()).to.be.revertedWith("Error");
    });
  });
});
```

