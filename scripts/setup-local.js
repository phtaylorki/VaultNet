const hre = require("hardhat");

/**
 * Setup script for local development environment
 * Deploys contracts and initializes with test data
 */
async function main() {
  console.log("Setting up local development environment...\n");

  const [deployer, user1, user2, node1] = await hre.ethers.getSigners();

  console.log("Deployer address:", deployer.address);
  console.log("Test user 1:", user1.address);
  console.log("Test user 2:", user2.address);
  console.log("Test node 1:", node1.address);

  // Deploy VaultToken
  console.log("\n1. Deploying VaultToken...");
  const VaultToken = await hre.ethers.getContractFactory("VaultToken");
  const vaultToken = await VaultToken.deploy();
  await vaultToken.waitForDeployment();
  const vaultTokenAddress = await vaultToken.getAddress();
  console.log("✓ VaultToken deployed to:", vaultTokenAddress);

  // Deploy KeyVault
  console.log("\n2. Deploying KeyVault...");
  const KeyVault = await hre.ethers.getContractFactory("KeyVault");
  const keyVault = await KeyVault.deploy();
  await keyVault.waitForDeployment();
  const keyVaultAddress = await keyVault.getAddress();
  console.log("✓ KeyVault deployed to:", keyVaultAddress);

  // Deploy NodeRegistry
  console.log("\n3. Deploying NodeRegistry...");
  const NodeRegistry = await hre.ethers.getContractFactory("NodeRegistry");
  const nodeRegistry = await NodeRegistry.deploy(vaultTokenAddress);
  await nodeRegistry.waitForDeployment();
  const nodeRegistryAddress = await nodeRegistry.getAddress();
  console.log("✓ NodeRegistry deployed to:", nodeRegistryAddress);

  // Deploy AccessController
  console.log("\n4. Deploying AccessController...");
  const AccessController = await hre.ethers.getContractFactory("AccessController");
  const accessController = await AccessController.deploy(keyVaultAddress);
  await accessController.waitForDeployment();
  const accessControllerAddress = await accessController.getAddress();
  console.log("✓ AccessController deployed to:", accessControllerAddress);

  // Deploy UsageBilling
  console.log("\n5. Deploying UsageBilling...");
  const UsageBilling = await hre.ethers.getContractFactory("UsageBilling");
  const usageBilling = await UsageBilling.deploy(
    vaultTokenAddress,
    accessControllerAddress,
    keyVaultAddress,
    deployer.address
  );
  await usageBilling.waitForDeployment();
  const usageBillingAddress = await usageBilling.getAddress();
  console.log("✓ UsageBilling deployed to:", usageBillingAddress);

  // Initialize with test data
  console.log("\n6. Initializing test data...");

  // Transfer tokens to test users
  console.log("  - Distributing tokens...");
  const amount = hre.ethers.parseEther("10000");
  await vaultToken.transfer(user1.address, amount);
  await vaultToken.transfer(user2.address, amount);
  await vaultToken.transfer(node1.address, amount);
  console.log("  ✓ Tokens distributed");

  // Register test node
  console.log("  - Registering test node...");
  const stakeAmount = hre.ethers.parseEther("10000");
  await vaultToken.connect(node1).approve(nodeRegistryAddress, stakeAmount);
  await nodeRegistry.connect(node1).registerNode("http://localhost:3001", stakeAmount);
  console.log("  ✓ Test node registered");

  // Store test key
  console.log("  - Storing test API key...");
  const keyId = hre.ethers.id("test-api-key");
  const encryptedData = hre.ethers.toUtf8Bytes("encrypted-test-data");
  const shards = [
    hre.ethers.id("shard1"),
    hre.ethers.id("shard2"),
    hre.ethers.id("shard3")
  ];
  const expiry = Math.floor(Date.now() / 1000) + 86400 * 30;
  await keyVault.storeKey(keyId, encryptedData, shards, expiry, "Test API Key");
  console.log("  ✓ Test key stored");

  console.log("\n=== Setup Complete ===");
  console.log("\nContract Addresses:");
  console.log("VaultToken:", vaultTokenAddress);
  console.log("KeyVault:", keyVaultAddress);
  console.log("NodeRegistry:", nodeRegistryAddress);
  console.log("AccessController:", accessControllerAddress);
  console.log("UsageBilling:", usageBillingAddress);
  console.log("\nTest Accounts:");
  console.log("User 1:", user1.address);
  console.log("User 2:", user2.address);
  console.log("Node 1:", node1.address);
  console.log("\n✓ Ready for development!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

