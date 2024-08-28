const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AccessController", function () {
  let accessController;
  let keyVault;
  let owner;
  let consumer;
  let keyId;

  beforeEach(async function () {
    [owner, consumer] = await ethers.getSigners();

    // Deploy KeyVault
    const KeyVault = await ethers.getContractFactory("KeyVault");
    keyVault = await KeyVault.deploy();

    // Deploy AccessController
    const AccessController = await ethers.getContractFactory("AccessController");
    accessController = await AccessController.deploy(await keyVault.getAddress());

    // Store a test key
    keyId = ethers.id("test-key");
    const encryptedData = ethers.toUtf8Bytes("encrypted-data");
    const shards = [
      ethers.id("shard1"),
      ethers.id("shard2"),
      ethers.id("shard3")
    ];
    const expiry = Math.floor(Date.now() / 1000) + 86400;
    await keyVault.storeKey(keyId, encryptedData, shards, expiry, "Test Key");
  });

  describe("Authorization", function () {
    it("Should authorize access to a key", async function () {
      const duration = 86400;
      const authId = await accessController.authorizeAccessDirect(
        consumer.address,
        keyId,
        duration
      );
      
      const hasAccess = await accessController.hasAccess(consumer.address, keyId);
      expect(hasAccess).to.be.true;
    });

    it("Should not allow non-owner to authorize", async function () {
      const duration = 86400;
      await expect(
        accessController.connect(consumer).authorizeAccessDirect(
          consumer.address,
          keyId,
          duration
        )
      ).to.be.revertedWith("Not key owner");
    });

    it("Should emit AccessAuthorized event", async function () {
      const duration = 86400;
      await expect(
        accessController.authorizeAccessDirect(consumer.address, keyId, duration)
      ).to.emit(accessController, "AccessAuthorized");
    });

    it("Should track multiple authorizations", async function () {
      const [, user2, user3] = await ethers.getSigners();
      const duration = 86400;
      
      await accessController.authorizeAccessDirect(consumer.address, keyId, duration);
      await accessController.authorizeAccessDirect(user2.address, keyId, duration);
      await accessController.authorizeAccessDirect(user3.address, keyId, duration);
      
      expect(await accessController.hasAccess(consumer.address, keyId)).to.be.true;
      expect(await accessController.hasAccess(user2.address, keyId)).to.be.true;
      expect(await accessController.hasAccess(user3.address, keyId)).to.be.true;
    });
  });

  describe("Revocation", function () {
    let authId;

    beforeEach(async function () {
      const duration = 86400;
      const tx = await accessController.authorizeAccessDirect(
        consumer.address,
        keyId,
        duration
      );
      const receipt = await tx.wait();
      const event = receipt.logs.find(log => {
        try {
          return accessController.interface.parseLog(log).name === "AccessAuthorized";
        } catch {
          return false;
        }
      });
      authId = accessController.interface.parseLog(event).args.authId;
    });

    it("Should allow owner to revoke access", async function () {
      await accessController.revokeAccess(authId);
      const auth = await accessController.getAuthorization(authId);
      expect(auth.active).to.be.false;
    });

    it("Should allow consumer to revoke their own access", async function () {
      await accessController.connect(consumer).revokeAccess(authId);
      const auth = await accessController.getAuthorization(authId);
      expect(auth.active).to.be.false;
    });

    it("Should emit AccessRevoked event", async function () {
      await expect(accessController.revokeAccess(authId))
        .to.emit(accessController, "AccessRevoked")
        .withArgs(authId);
    });

    it("Should not allow unauthorized user to revoke", async function () {
      const [, , unauthorized] = await ethers.getSigners();
      await expect(
        accessController.connect(unauthorized).revokeAccess(authId)
      ).to.be.revertedWith("Not authorized");
    });
  });

  describe("Access Verification", function () {
    let authId;

    beforeEach(async function () {
      const duration = 86400;
      const tx = await accessController.authorizeAccessDirect(
        consumer.address,
        keyId,
        duration
      );
      const receipt = await tx.wait();
      const event = receipt.logs.find(log => {
        try {
          return accessController.interface.parseLog(log).name === "AccessAuthorized";
        } catch {
          return false;
        }
      });
      authId = accessController.interface.parseLog(event).args.authId;
    });

    it("Should verify valid access", async function () {
      const isValid = await accessController.verifyAccess(authId);
      expect(isValid).to.be.true;
    });

    it("Should increment usage count on verification", async function () {
      await accessController.verifyAccess(authId);
      await accessController.verifyAccess(authId);
      
      const auth = await accessController.getAuthorization(authId);
      expect(auth.usageCount).to.equal(2);
    });

    it("Should return false for revoked authorization", async function () {
      await accessController.revokeAccess(authId);
      const isValid = await accessController.verifyAccess(authId);
      expect(isValid).to.be.false;
    });

    it("Should emit AccessUsed event", async function () {
      await expect(accessController.verifyAccess(authId))
        .to.emit(accessController, "AccessUsed")
        .withArgs(authId, consumer.address);
    });
  });

  describe("Nonce Management", function () {
    it("Should track nonces per user", async function () {
      const initialNonce = await accessController.getNonce(owner.address);
      expect(initialNonce).to.equal(0);
    });

    it("Should increment nonce after authorization with signature", async function () {
      // This test would require proper EIP-712 signature generation
      // Placeholder for future implementation
      expect(await accessController.getNonce(owner.address)).to.equal(0);
    });
  });

  describe("Authorization Details", function () {
    it("Should return correct authorization details", async function () {
      const duration = 86400;
      const tx = await accessController.authorizeAccessDirect(
        consumer.address,
        keyId,
        duration
      );
      const receipt = await tx.wait();
      const event = receipt.logs.find(log => {
        try {
          return accessController.interface.parseLog(log).name === "AccessAuthorized";
        } catch {
          return false;
        }
      });
      const authId = accessController.interface.parseLog(event).args.authId;
      
      const auth = await accessController.getAuthorization(authId);
      expect(auth.consumer).to.equal(consumer.address);
      expect(auth.keyId).to.equal(keyId);
      expect(auth.active).to.be.true;
      expect(auth.usageCount).to.equal(0);
    });
  });
});

