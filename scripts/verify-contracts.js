const hre = require("hardhat");
const fs = require("fs");

/**
 * Verify deployed contracts on Etherscan
 */
async function main() {
  console.log("Verifying contracts on Etherscan...\n");

  // Load deployment info
  if (!fs.existsSync("deployment.json")) {
    console.error("Error: deployment.json not found");
    console.log("Please run deployment script first");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf8"));
  const { contracts } = deployment;

  // Verify VaultToken
  console.log("1. Verifying VaultToken...");
  try {
    await hre.run("verify:verify", {
      address: contracts.VaultToken,
      constructorArguments: []
    });
    console.log("✓ VaultToken verified");
  } catch (error) {
    console.log("Note:", error.message);
  }

  // Verify KeyVault
  console.log("\n2. Verifying KeyVault...");
  try {
    await hre.run("verify:verify", {
      address: contracts.KeyVault,
      constructorArguments: []
    });
    console.log("✓ KeyVault verified");
  } catch (error) {
    console.log("Note:", error.message);
  }

  // Verify NodeRegistry
  console.log("\n3. Verifying NodeRegistry...");
  try {
    await hre.run("verify:verify", {
      address: contracts.NodeRegistry,
      constructorArguments: [contracts.VaultToken]
    });
    console.log("✓ NodeRegistry verified");
  } catch (error) {
    console.log("Note:", error.message);
  }

  // Verify AccessController
  console.log("\n4. Verifying AccessController...");
  try {
    await hre.run("verify:verify", {
      address: contracts.AccessController,
      constructorArguments: [contracts.KeyVault]
    });
    console.log("✓ AccessController verified");
  } catch (error) {
    console.log("Note:", error.message);
  }

  // Verify UsageBilling
  console.log("\n5. Verifying UsageBilling...");
  try {
    const [deployer] = await hre.ethers.getSigners();
    await hre.run("verify:verify", {
      address: contracts.UsageBilling,
      constructorArguments: [
        contracts.VaultToken,
        contracts.AccessController,
        contracts.KeyVault,
        deployer.address
      ]
    });
    console.log("✓ UsageBilling verified");
  } catch (error) {
    console.log("Note:", error.message);
  }

  console.log("\n=== Verification Complete ===");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

