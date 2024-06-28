# Contributing to VaultNet

Thank you for your interest in contributing to VaultNet! This document provides guidelines for contributing to the project.

## Development Setup

1. Clone the repository:
```bash
git clone https://github.com/phtaylorki/VaultNet.git
cd VaultNet
```

2. Install dependencies:
```bash
npm install
```

3. Compile contracts:
```bash
npm run compile
```

4. Run tests:
```bash
npm test
```

## Project Structure

```
VaultNet/
├── contracts/          # Solidity smart contracts
│   ├── interfaces/     # Contract interfaces
│   ├── KeyVault.sol
│   ├── AccessController.sol
│   ├── UsageBilling.sol
│   ├── NodeRegistry.sol
│   └── VaultToken.sol
├── test/              # Contract tests
├── scripts/           # Deployment scripts
├── sdk/               # JavaScript SDK
└── frontend/          # Frontend application
```

## Smart Contract Development

### Coding Standards

- Follow Solidity style guide
- Use OpenZeppelin contracts where possible
- Include comprehensive NatSpec comments
- Write unit tests for all functions
- Use ReentrancyGuard for external calls
- Implement proper access controls

### Testing

- Write tests using Hardhat and Chai
- Aim for >90% code coverage
- Test both success and failure cases
- Include edge case testing

Example test structure:
```javascript
describe("ContractName", function () {
  beforeEach(async function () {
    // Setup
  });

  describe("FunctionName", function () {
    it("Should do something", async function () {
      // Test implementation
    });
  });
});
```

## SDK Development

### Guidelines

- Maintain TypeScript definitions
- Include JSDoc comments
- Handle errors gracefully
- Provide usage examples
- Keep dependencies minimal

### Testing SDK

```bash
cd sdk
npm test
```

## Pull Request Process

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Commit Message Convention

We follow conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `test:` Test additions or modifications
- `refactor:` Code refactoring
- `chore:` Maintenance tasks

## Security

### Reporting Vulnerabilities

Please DO NOT open public issues for security vulnerabilities. Instead, email security@vaultnet.io with:

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### Security Best Practices

- Never commit private keys or sensitive data
- Use environment variables for configuration
- Audit all external calls
- Implement proper access controls
- Follow principle of least privilege

## Code Review

All submissions require review. We use GitHub pull requests for this purpose. Reviewers will check:

- Code quality and style
- Test coverage
- Documentation
- Security implications
- Gas optimization

## Community

- Join our Discord: [discord.gg/vaultnet](https://discord.gg/vaultnet)
- Follow on Twitter: [@VaultNetHQ](https://twitter.com/VaultNetHQ)
- Read our blog: [blog.vaultnet.io](https://blog.vaultnet.io)

## License

By contributing to VaultNet, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to open an issue for questions or join our community channels.

Thank you for contributing to VaultNet! 🚀

