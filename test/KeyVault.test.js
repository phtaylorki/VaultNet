const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("KeyVault", function () {
  let keyVault;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const KeyVault = await ethers.getContractFactory("KeyVault");
    keyVault = await KeyVault.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await keyVault.owner()).to.equal(owner.address);
    });

    it("Should start with zero keys", async function () {
      expect(await keyVault.totalKeys()).to.equal(0);
    });
  });

  describe("Key Storage", function () {
    it("Should store a new encrypted key", async function () {
      const keyId = ethers.id("test-key-1");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      const metadata = "Test API Key";

      await keyVault.storeKey(keyId, encryptedData, shards, expiry, metadata);

      const keyInfo = await keyVault.getKey(keyId);
      expect(keyInfo.owner).to.equal(owner.address);
      expect(keyInfo.active).to.equal(true);
      expect(keyInfo.metadata).to.equal(metadata);
    });

    it("Should not allow duplicate key IDs", async function () {
      const keyId = ethers.id("test-key-1");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      const metadata = "Test API Key";

      await keyVault.storeKey(keyId, encryptedData, shards, expiry, metadata);

      await expect(
        keyVault.storeKey(keyId, encryptedData, shards, expiry, metadata)
      ).to.be.revertedWith("Key ID already exists");
    });

    it("Should require minimum 3 shards", async function () {
      const keyId = ethers.id("test-key-1");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [ethers.id("shard1")];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      const metadata = "Test API Key";

      await expect(
        keyVault.storeKey(keyId, encryptedData, shards, expiry, metadata)
      ).to.be.revertedWith("Minimum 3 shards required");
    });
  });

  describe("Key Management", function () {
    let keyId;
    
    beforeEach(async function () {
      keyId = ethers.id("test-key-1");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      const metadata = "Test API Key";

      await keyVault.storeKey(keyId, encryptedData, shards, expiry, metadata);
    });

    it("Should allow owner to revoke key", async function () {
      await keyVault.revokeKey(keyId);
      const keyInfo = await keyVault.getKey(keyId);
      expect(keyInfo.active).to.equal(false);
    });

    it("Should not allow non-owner to revoke key", async function () {
      await expect(
        keyVault.connect(addr1).revokeKey(keyId)
      ).to.be.revertedWith("Not key owner");
    });

    it("Should allow owner to update expiry", async function () {
      const newExpiry = Math.floor(Date.now() / 1000) + 172800;
      await keyVault.updateExpiry(keyId, newExpiry);
      const keyInfo = await keyVault.getKey(keyId);
      expect(keyInfo.expiry).to.equal(newExpiry);
    });

    it("Should check if key is valid", async function () {
      expect(await keyVault.isKeyValid(keyId)).to.equal(true);
      
      await keyVault.revokeKey(keyId);
      expect(await keyVault.isKeyValid(keyId)).to.equal(false);
    });
  });

  describe("Key Access", function () {
    let keyId;
    
    beforeEach(async function () {
      keyId = ethers.id("test-key-1");
      const encryptedData = ethers.toUtf8Bytes("encrypted-data");
      const shards = [
        ethers.id("shard1"),
        ethers.id("shard2"),
        ethers.id("shard3")
      ];
      const expiry = Math.floor(Date.now() / 1000) + 86400;
      const metadata = "Test API Key";

      await keyVault.storeKey(keyId, encryptedData, shards, expiry, metadata);
    });

    it("Should allow owner to get encrypted data", async function () {
      const data = await keyVault.getEncryptedData(keyId);
      expect(data).to.not.be.empty;
    });

    it("Should not allow non-owner to get encrypted data", async function () {
      await expect(
        keyVault.connect(addr1).getEncryptedData(keyId)
      ).to.be.revertedWith("Not authorized");
    });

    it("Should get user's keys", async function () {
      const userKeys = await keyVault.getUserKeys(owner.address);
      expect(userKeys.length).to.equal(1);
      expect(userKeys[0]).to.equal(keyId);
    });
  });
});

