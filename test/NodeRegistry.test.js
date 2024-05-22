const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NodeRegistry", function () {
  let nodeRegistry;
  let vaultToken;
  let owner;
  let node1;
  let node2;

  beforeEach(async function () {
    [owner, node1, node2] = await ethers.getSigners();
    
    const VaultToken = await ethers.getContractFactory("VaultToken");
    vaultToken = await VaultToken.deploy();
    
    const NodeRegistry = await ethers.getContractFactory("NodeRegistry");
    nodeRegistry = await NodeRegistry.deploy(await vaultToken.getAddress());
    
    // Mint tokens and approve
    const mintAmount = ethers.parseEther("100000");
    await vaultToken.transfer(node1.address, mintAmount);
    await vaultToken.transfer(node2.address, mintAmount);
  });

  describe("Node Registration", function () {
    it("Should register a new node", async function () {
      const stakeAmount = ethers.parseEther("10000");
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), stakeAmount);
      
      await nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount);
      
      const nodeInfo = await nodeRegistry.getNodeInfo(node1.address);
      expect(nodeInfo.stakedAmount).to.equal(stakeAmount);
      expect(nodeInfo.active).to.equal(true);
      expect(nodeInfo.reputation).to.equal(100);
    });

    it("Should not allow registration with insufficient stake", async function () {
      const stakeAmount = ethers.parseEther("5000");
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), stakeAmount);
      
      await expect(
        nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount)
      ).to.be.revertedWith("Insufficient stake amount");
    });

    it("Should not allow duplicate registration", async function () {
      const stakeAmount = ethers.parseEther("10000");
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), stakeAmount * 2n);
      
      await nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount);
      
      await expect(
        nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount)
      ).to.be.revertedWith("Node already registered");
    });
  });

  describe("Node Staking", function () {
    beforeEach(async function () {
      const stakeAmount = ethers.parseEther("10000");
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), stakeAmount * 2n);
      await nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount);
    });

    it("Should allow node to increase stake", async function () {
      const additionalStake = ethers.parseEther("5000");
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), additionalStake);
      
      await nodeRegistry.connect(node1).increaseStake(additionalStake);
      
      const nodeInfo = await nodeRegistry.getNodeInfo(node1.address);
      expect(nodeInfo.stakedAmount).to.equal(ethers.parseEther("15000"));
    });

    it("Should return stake on deregistration", async function () {
      const initialBalance = await vaultToken.balanceOf(node1.address);
      await nodeRegistry.connect(node1).deregisterNode();
      const finalBalance = await vaultToken.balanceOf(node1.address);
      
      expect(finalBalance - initialBalance).to.equal(ethers.parseEther("10000"));
    });
  });

  describe("Reputation System", function () {
    beforeEach(async function () {
      const stakeAmount = ethers.parseEther("10000");
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), stakeAmount);
      await nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount);
    });

    it("Should update reputation on successful request", async function () {
      await nodeRegistry.updateReputation(node1.address, true);
      
      const nodeInfo = await nodeRegistry.getNodeInfo(node1.address);
      expect(nodeInfo.totalRequests).to.equal(1);
      expect(nodeInfo.successfulRequests).to.equal(1);
      expect(nodeInfo.reputation).to.equal(100);
    });

    it("Should decrease reputation on failed request", async function () {
      await nodeRegistry.updateReputation(node1.address, true);
      await nodeRegistry.updateReputation(node1.address, false);
      
      const nodeInfo = await nodeRegistry.getNodeInfo(node1.address);
      expect(nodeInfo.reputation).to.equal(50);
    });

    it("Should deactivate node with low reputation", async function () {
      for (let i = 0; i < 10; i++) {
        await nodeRegistry.updateReputation(node1.address, i < 5);
      }
      
      const nodeInfo = await nodeRegistry.getNodeInfo(node1.address);
      expect(nodeInfo.active).to.equal(false);
    });
  });

  describe("Active Nodes", function () {
    it("Should return list of active nodes", async function () {
      const stakeAmount = ethers.parseEther("10000");
      
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), stakeAmount);
      await nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount);
      
      await vaultToken.connect(node2).approve(await nodeRegistry.getAddress(), stakeAmount);
      await nodeRegistry.connect(node2).registerNode("https://node2.example.com", stakeAmount);
      
      const activeNodes = await nodeRegistry.getActiveNodes();
      expect(activeNodes.length).to.equal(2);
    });

    it("Should check if node is eligible", async function () {
      const stakeAmount = ethers.parseEther("10000");
      await vaultToken.connect(node1).approve(await nodeRegistry.getAddress(), stakeAmount);
      await nodeRegistry.connect(node1).registerNode("https://node1.example.com", stakeAmount);
      
      expect(await nodeRegistry.isNodeEligible(node1.address)).to.equal(true);
    });
  });
});

