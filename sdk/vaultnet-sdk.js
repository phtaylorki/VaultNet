/**
 * VaultNet SDK
 * JavaScript SDK for interacting with VaultNet contracts
 */

const { ethers } = require('ethers');

class VaultNetSDK {
  constructor(provider, contractAddresses) {
    this.provider = provider;
    this.addresses = contractAddresses;
    this.contracts = {};
    this.signer = null;
  }

  /**
   * Connect wallet to SDK
   */
  async connect(signer) {
    this.signer = signer;
    await this.loadContracts();
    return this;
  }

  /**
   * Load contract instances
   */
  async loadContracts() {
    // Load ABIs and create contract instances
    // In production, load actual ABIs from files
    this.contracts.keyVault = new ethers.Contract(
      this.addresses.keyVault,
      [], // ABI would go here
      this.signer
    );
    
    this.contracts.accessController = new ethers.Contract(
      this.addresses.accessController,
      [],
      this.signer
    );
    
    this.contracts.usageBilling = new ethers.Contract(
      this.addresses.usageBilling,
      [],
      this.signer
    );
    
    this.contracts.nodeRegistry = new ethers.Contract(
      this.addresses.nodeRegistry,
      [],
      this.signer
    );
    
    this.contracts.vaultToken = new ethers.Contract(
      this.addresses.vaultToken,
      [],
      this.signer
    );
  }

  /**
   * Store encrypted API key
   */
  async storeKey(keyData) {
    const { keyId, encryptedData, shards, expiry, metadata } = keyData;
    
    const tx = await this.contracts.keyVault.storeKey(
      keyId,
      encryptedData,
      shards,
      expiry,
      metadata
    );
    
    await tx.wait();
    return tx;
  }

  /**
   * Authorize access to a key
   */
  async authorizeAccess(consumer, keyId, duration) {
    const tx = await this.contracts.accessController.authorizeAccessDirect(
      consumer,
      keyId,
      duration
    );
    
    await tx.wait();
    return tx;
  }

  /**
   * Revoke key access
   */
  async revokeKey(keyId) {
    const tx = await this.contracts.keyVault.revokeKey(keyId);
    await tx.wait();
    return tx;
  }

  /**
   * Register as MPC node
   */
  async registerNode(endpoint, stakeAmount) {
    // Approve token spending first
    const approveTx = await this.contracts.vaultToken.approve(
      this.addresses.nodeRegistry,
      stakeAmount
    );
    await approveTx.wait();
    
    // Register node
    const tx = await this.contracts.nodeRegistry.registerNode(
      endpoint,
      stakeAmount
    );
    await tx.wait();
    return tx;
  }

  /**
   * Set pricing for a key
   */
  async setPricing(keyId, baseFee, ratePerCall) {
    const tx = await this.contracts.usageBilling.setPricing(
      keyId,
      baseFee,
      ratePerCall
    );
    await tx.wait();
    return tx;
  }

  /**
   * Get key information
   */
  async getKey(keyId) {
    return await this.contracts.keyVault.getKey(keyId);
  }

  /**
   * Get user's keys
   */
  async getUserKeys(userAddress) {
    return await this.contracts.keyVault.getUserKeys(userAddress);
  }

  /**
   * Get node information
   */
  async getNodeInfo(nodeAddress) {
    return await this.contracts.nodeRegistry.getNodeInfo(nodeAddress);
  }

  /**
   * Get active nodes
   */
  async getActiveNodes() {
    return await this.contracts.nodeRegistry.getActiveNodes();
  }

  /**
   * Check access permission
   */
  async hasAccess(consumer, keyId) {
    return await this.contracts.accessController.hasAccess(consumer, keyId);
  }

  /**
   * Get earnings
   */
  async getEarnings(address) {
    return await this.contracts.usageBilling.getEarnings(address);
  }

  /**
   * Withdraw creator earnings
   */
  async withdrawCreatorEarnings() {
    const tx = await this.contracts.usageBilling.withdrawCreatorEarnings();
    await tx.wait();
    return tx;
  }

  /**
   * Withdraw node earnings
   */
  async withdrawNodeEarnings() {
    const tx = await this.contracts.usageBilling.withdrawNodeEarnings();
    await tx.wait();
    return tx;
  }

  /**
   * Get token balance
   */
  async getTokenBalance(address) {
    return await this.contracts.vaultToken.balanceOf(address);
  }
}

module.exports = { VaultNetSDK };

