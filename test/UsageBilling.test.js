const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UsageBilling", function () {
  let usageBilling;
  let vaultToken;
  let keyVault;
  let accessController;
  let owner;
  let creator;
  let consumer;
  let nodeOperator;

  beforeEach(async function () {
    [owner, creator, consumer, nodeOperator] = await ethers.getSigners();

    // Deploy VaultToken
    const VaultToken = await ethers.getContractFactory("VaultToken");
    vaultToken = await VaultToken.deploy();

    // Deploy KeyVault
    const KeyVault = await ethers.getContractFactory("KeyVault");
    keyVault = await KeyVault.deploy();

    // Deploy AccessController
    const AccessController = await ethers.getContractFactory("AccessController");
    accessController = await AccessController.deploy(await keyVault.getAddress());

    // Deploy UsageBilling
    const UsageBilling = await ethers.getContractFactory("UsageBilling");
    usageBilling = await UsageBilling.deploy(
      await vaultToken.getAddress(),
      await accessController.getAddress(),
      await keyVault.getAddress(),
      owner.address
    );

    // Transfer tokens for testing
    await vaultToken.transfer(creator.address, ethers.parseEther("10000"));
    await vaultToken.transfer(consumer.address, ethers.parseEther("10000"));
  });

  describe("Pricing", function () {
    let keyId;

    beforeEach(async function () {
      keyId = ethers.id("test-key");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      
      await keyVault.connect(creator).storeKey(
        keyId,
        encryptedData,
        shards,
        expiry,
        "Test Key"
      );
    });

    it("Should allow key owner to set pricing", async function () {
      const baseFee = ethers.parseEther("0.1");
      const ratePerCall = ethers.parseEther("0.01");

      await usageBilling.connect(creator).setPricing(keyId, baseFee, ratePerCall);

      const pricing = await usageBilling.keyPricing(keyId);
      expect(pricing.baseFee).to.equal(baseFee);
      expect(pricing.ratePerCall).to.equal(ratePerCall);
      expect(pricing.active).to.be.true;
    });

    it("Should not allow non-owner to set pricing", async function () {
      const baseFee = ethers.parseEther("0.1");
      const ratePerCall = ethers.parseEther("0.01");

      await expect(
        usageBilling.connect(consumer).setPricing(keyId, baseFee, ratePerCall)
      ).to.be.revertedWith("Not key owner");
    });

    it("Should calculate cost correctly", async function () {
      const baseFee = ethers.parseEther("0.1");
      const ratePerCall = ethers.parseEther("0.01");
      
      await usageBilling.connect(creator).setPricing(keyId, baseFee, ratePerCall);

      const usageCount = 10;
      const expectedCost = baseFee + (ratePerCall * BigInt(usageCount));
      const calculatedCost = await usageBilling.calculateCost(keyId, usageCount);

      expect(calculatedCost).to.equal(expectedCost);
    });

    it("Should emit PricingSet event", async function () {
      const baseFee = ethers.parseEther("0.1");
      const ratePerCall = ethers.parseEther("0.01");

      await expect(
        usageBilling.connect(creator).setPricing(keyId, baseFee, ratePerCall)
      )
        .to.emit(usageBilling, "PricingSet")
        .withArgs(keyId, baseFee, ratePerCall);
    });
  });

  describe("Payment", function () {
    let keyId;

    beforeEach(async function () {
      keyId = ethers.id("test-key");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      
      await keyVault.connect(creator).storeKey(
        keyId,
        encryptedData,
        shards,
        expiry,
        "Test Key"
      );

      const baseFee = ethers.parseEther("0.1");
      const ratePerCall = ethers.parseEther("0.01");
      await usageBilling.connect(creator).setPricing(keyId, baseFee, ratePerCall);
    });

    it("Should process one-time payment", async function () {
      const amount = ethers.parseEther("1");
      await vaultToken.connect(consumer).approve(
        await usageBilling.getAddress(),
        amount
      );

      await usageBilling.connect(consumer).payForUsage(keyId, amount);

      const keyRevenue = await usageBilling.getKeyRevenue(keyId);
      expect(keyRevenue).to.equal(amount);
    });

    it("Should distribute revenue correctly", async function () {
      const amount = ethers.parseEther("100");
      await vaultToken.connect(consumer).approve(
        await usageBilling.getAddress(),
        amount
      );

      await usageBilling.connect(consumer).payForUsage(keyId, amount);

      const earnings = await usageBilling.getEarnings(creator.address);
      const expectedCreatorEarnings = (amount * 70n) / 100n;
      
      expect(earnings.asCreator).to.equal(expectedCreatorEarnings);
    });

    it("Should update treasury balance", async function () {
      const amount = ethers.parseEther("100");
      await vaultToken.connect(consumer).approve(
        await usageBilling.getAddress(),
        amount
      );

      await usageBilling.connect(consumer).payForUsage(keyId, amount);

      const treasuryBalance = await usageBilling.treasuryBalance();
      const expectedTreasury = (amount * 10n) / 100n;
      
      expect(treasuryBalance).to.equal(expectedTreasury);
    });
  });

  describe("Withdrawals", function () {
    let keyId;

    beforeEach(async function () {
      keyId = ethers.id("test-key");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      
      await keyVault.connect(creator).storeKey(
        keyId,
        encryptedData,
        shards,
        expiry,
        "Test Key"
      );

      const baseFee = ethers.parseEther("0.1");
      const ratePerCall = ethers.parseEther("0.01");
      await usageBilling.connect(creator).setPricing(keyId, baseFee, ratePerCall);

      // Make payment
      const amount = ethers.parseEther("100");
      await vaultToken.connect(consumer).approve(
        await usageBilling.getAddress(),
        amount
      );
      await usageBilling.connect(consumer).payForUsage(keyId, amount);
    });

    it("Should allow creator to withdraw earnings", async function () {
      const initialBalance = await vaultToken.balanceOf(creator.address);
      
      await usageBilling.connect(creator).withdrawCreatorEarnings();
      
      const finalBalance = await vaultToken.balanceOf(creator.address);
      expect(finalBalance).to.be.gt(initialBalance);
    });

    it("Should reset earnings after withdrawal", async function () {
      await usageBilling.connect(creator).withdrawCreatorEarnings();
      
      const earnings = await usageBilling.getEarnings(creator.address);
      expect(earnings.asCreator).to.equal(0);
    });

    it("Should emit EarningsWithdrawn event", async function () {
      await expect(usageBilling.connect(creator).withdrawCreatorEarnings())
        .to.emit(usageBilling, "EarningsWithdrawn");
    });

    it("Should not allow withdrawal with zero earnings", async function () {
      await expect(
        usageBilling.connect(consumer).withdrawCreatorEarnings()
      ).to.be.revertedWith("No earnings to withdraw");
    });
  });

  describe("Treasury", function () {
    it("Should allow owner to withdraw treasury", async function () {
      // Setup and make payment first
      const keyId = ethers.id("test-key");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      
      await keyVault.connect(creator).storeKey(
        keyId,
        encryptedData,
        shards,
        expiry,
        "Test Key"
      );

      const baseFee = ethers.parseEther("0.1");
      const ratePerCall = ethers.parseEther("0.01");
      await usageBilling.connect(creator).setPricing(keyId, baseFee, ratePerCall);

      const amount = ethers.parseEther("100");
      await vaultToken.connect(consumer).approve(
        await usageBilling.getAddress(),
        amount
      );
      await usageBilling.connect(consumer).payForUsage(keyId, amount);

      // Withdraw treasury
      const treasuryBalance = await usageBilling.treasuryBalance();
      await usageBilling.withdrawTreasury(treasuryBalance);

      expect(await usageBilling.treasuryBalance()).to.equal(0);
    });

    it("Should allow owner to update treasury address", async function () {
      const [, , , newTreasury] = await ethers.getSigners();
      await usageBilling.updateTreasury(newTreasury.address);
      expect(await usageBilling.treasury()).to.equal(newTreasury.address);
    });

    it("Should not allow non-owner to withdraw treasury", async function () {
      await expect(
        usageBilling.connect(consumer).withdrawTreasury(ethers.parseEther("1"))
      ).to.be.reverted;
    });
  });
});

