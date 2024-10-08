const hre = require("hardhat");
const fs = require("fs");

/**
 * Check deployment status and contract configuration
 */
async function main() {
  console.log("Checking VaultNet deployment...\n");

  // Load deployment info
  if (!fs.existsSync("deployment.json")) {
    console.error("❌ deployment.json not found");
    console.log("Please deploy contracts first");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf8"));
  const { contracts, network } = deployment;

  console.log("Network:", network);
  console.log("Deployment timestamp:", deployment.timestamp);
  console.log("\n=== Contract Addresses ===");
  console.log("VaultToken:", contracts.VaultToken);
  console.log("KeyVault:", contracts.KeyVault);
  console.log("NodeRegistry:", contracts.NodeRegistry);
  console.log("AccessController:", contracts.AccessController);
  console.log("UsageBilling:", contracts.UsageBilling);

  // Get contract instances
  const vaultToken = await hre.ethers.getContractAt("VaultToken", contracts.VaultToken);
  const keyVault = await hre.ethers.getContractAt("KeyVault", contracts.KeyVault);
  const nodeRegistry = await hre.ethers.getContractAt("NodeRegistry", contracts.NodeRegistry);
  const accessController = await hre.ethers.getContractAt("AccessController", contracts.AccessController);
  const usageBilling = await hre.ethers.getContractAt("UsageBilling", contracts.UsageBilling);

  console.log("\n=== Contract Status ===");

  // Check VaultToken
  try {
    const name = await vaultToken.name();
    const symbol = await vaultToken.symbol();
    const totalSupply = await vaultToken.totalSupply();
    console.log("✓ VaultToken");
    console.log(`  Name: ${name}`);
    console.log(`  Symbol: ${symbol}`);
    console.log(`  Total Supply: ${hre.ethers.formatEther(totalSupply)} VAULT`);
  } catch (error) {
    console.log("❌ VaultToken error:", error.message);
  }

  // Check KeyVault
  try {
    const totalKeys = await keyVault.totalKeys();
    console.log("✓ KeyVault");
    console.log(`  Total Keys: ${totalKeys}`);
  } catch (error) {
    console.log("❌ KeyVault error:", error.message);
  }

  // Check NodeRegistry
  try {
    const totalNodes = await nodeRegistry.totalNodes();
    const activeNodes = await nodeRegistry.activeNodes();
    const minimumStake = await nodeRegistry.MINIMUM_STAKE();
    console.log("✓ NodeRegistry");
    console.log(`  Total Nodes: ${totalNodes}`);
    console.log(`  Active Nodes: ${activeNodes}`);
    console.log(`  Minimum Stake: ${hre.ethers.formatEther(minimumStake)} VAULT`);
  } catch (error) {
    console.log("❌ NodeRegistry error:", error.message);
  }

  // Check AccessController
  try {
    const totalAuth = await accessController.totalAuthorizations();
    console.log("✓ AccessController");
    console.log(`  Total Authorizations: ${totalAuth}`);
  } catch (error) {
    console.log("❌ AccessController error:", error.message);
  }

  // Check UsageBilling
  try {
    const totalRevenue = await usageBilling.totalRevenue();
    const treasuryBalance = await usageBilling.treasuryBalance();
    console.log("✓ UsageBilling");
    console.log(`  Total Revenue: ${hre.ethers.formatEther(totalRevenue)} VAULT`);
    console.log(`  Treasury Balance: ${hre.ethers.formatEther(treasuryBalance)} VAULT`);
  } catch (error) {
    console.log("❌ UsageBilling error:", error.message);
  }

  // Check contract interconnections
  console.log("\n=== Contract Connections ===");

  try {
    const nodeRegVaultToken = await nodeRegistry.vaultToken();
    console.log(nodeRegVaultToken === contracts.VaultToken ? "✓" : "❌", 
      "NodeRegistry -> VaultToken");

    const accessCtrlKeyVault = await accessController.keyVault();
    console.log(accessCtrlKeyVault === contracts.KeyVault ? "✓" : "❌", 
      "AccessController -> KeyVault");

    const billingVaultToken = await usageBilling.vaultToken();
    console.log(billingVaultToken === contracts.VaultToken ? "✓" : "❌", 
      "UsageBilling -> VaultToken");

    const billingAccessCtrl = await usageBilling.accessController();
    console.log(billingAccessCtrl === contracts.AccessController ? "✓" : "❌", 
      "UsageBilling -> AccessController");

    const billingKeyVault = await usageBilling.keyVault();
    console.log(billingKeyVault === contracts.KeyVault ? "✓" : "❌", 
      "UsageBilling -> KeyVault");
  } catch (error) {
    console.log("❌ Connection check error:", error.message);
  }

  console.log("\n=== Ownership Check ===");

  try {
    const [deployer] = await hre.ethers.getSigners();
    
    const vaultTokenOwner = await vaultToken.owner();
    console.log(vaultTokenOwner === deployer.address ? "✓" : "⚠", 
      `VaultToken owner: ${vaultTokenOwner}`);

    const keyVaultOwner = await keyVault.owner();
    console.log(keyVaultOwner === deployer.address ? "✓" : "⚠", 
      `KeyVault owner: ${keyVaultOwner}`);

    const nodeRegOwner = await nodeRegistry.owner();
    console.log(nodeRegOwner === deployer.address ? "✓" : "⚠", 
      `NodeRegistry owner: ${nodeRegOwner}`);

    const accessCtrlOwner = await accessController.owner();
    console.log(accessCtrlOwner === deployer.address ? "✓" : "⚠", 
      `AccessController owner: ${accessCtrlOwner}`);

    const billingOwner = await usageBilling.owner();
    console.log(billingOwner === deployer.address ? "✓" : "⚠", 
      `UsageBilling owner: ${billingOwner}`);
  } catch (error) {
    console.log("❌ Ownership check error:", error.message);
  }

  console.log("\n=== Deployment Check Complete ===");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

