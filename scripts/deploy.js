const hre = require("hardhat");

async function main() {
  console.log("Starting VaultNet deployment...");

  // Deploy VaultToken
  console.log("\nDeploying VaultToken...");
  const VaultToken = await hre.ethers.getContractFactory("VaultToken");
  const vaultToken = await VaultToken.deploy();
  await vaultToken.waitForDeployment();
  const vaultTokenAddress = await vaultToken.getAddress();
  console.log("VaultToken deployed to:", vaultTokenAddress);

  // Deploy KeyVault
  console.log("\nDeploying KeyVault...");
  const KeyVault = await hre.ethers.getContractFactory("KeyVault");
  const keyVault = await KeyVault.deploy();
  await keyVault.waitForDeployment();
  const keyVaultAddress = await keyVault.getAddress();
  console.log("KeyVault deployed to:", keyVaultAddress);

  // Deploy NodeRegistry
  console.log("\nDeploying NodeRegistry...");
  const NodeRegistry = await hre.ethers.getContractFactory("NodeRegistry");
  const nodeRegistry = await NodeRegistry.deploy(vaultTokenAddress);
  await nodeRegistry.waitForDeployment();
  const nodeRegistryAddress = await nodeRegistry.getAddress();
  console.log("NodeRegistry deployed to:", nodeRegistryAddress);

  // Deploy AccessController
  console.log("\nDeploying AccessController...");
  const AccessController = await hre.ethers.getContractFactory("AccessController");
  const accessController = await AccessController.deploy(keyVaultAddress);
  await accessController.waitForDeployment();
  const accessControllerAddress = await accessController.getAddress();
  console.log("AccessController deployed to:", accessControllerAddress);

  // Deploy UsageBilling
  console.log("\nDeploying UsageBilling...");
  const [deployer] = await hre.ethers.getSigners();
  const UsageBilling = await hre.ethers.getContractFactory("UsageBilling");
  const usageBilling = await UsageBilling.deploy(
    vaultTokenAddress,
    accessControllerAddress,
    keyVaultAddress,
    deployer.address // Treasury address
  );
  await usageBilling.waitForDeployment();
  const usageBillingAddress = await usageBilling.getAddress();
  console.log("UsageBilling deployed to:", usageBillingAddress);

  console.log("\n=== Deployment Summary ===");
  console.log("VaultToken:", vaultTokenAddress);
  console.log("KeyVault:", keyVaultAddress);
  console.log("NodeRegistry:", nodeRegistryAddress);
  console.log("AccessController:", accessControllerAddress);
  console.log("UsageBilling:", usageBillingAddress);
  console.log("=========================\n");

  // Save deployment addresses
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    timestamp: new Date().toISOString(),
    contracts: {
      VaultToken: vaultTokenAddress,
      KeyVault: keyVaultAddress,
      NodeRegistry: nodeRegistryAddress,
      AccessController: accessControllerAddress,
      UsageBilling: usageBillingAddress
    }
  };

  fs.writeFileSync(
    "deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

