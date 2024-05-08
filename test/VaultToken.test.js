const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VaultToken", function () {
  let vaultToken;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const VaultToken = await ethers.getContractFactory("VaultToken");
    vaultToken = await VaultToken.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right name and symbol", async function () {
      expect(await vaultToken.name()).to.equal("VaultNet Token");
      expect(await vaultToken.symbol()).to.equal("VAULT");
    });

    it("Should mint initial supply to owner", async function () {
      const ownerBalance = await vaultToken.balanceOf(owner.address);
      expect(await vaultToken.totalSupply()).to.equal(ownerBalance);
    });

    it("Should set the right owner", async function () {
      expect(await vaultToken.owner()).to.equal(owner.address);
    });
  });

  describe("Minting", function () {
    it("Should allow owner to add minters", async function () {
      await vaultToken.addMinter(addr1.address);
      expect(await vaultToken.minters(addr1.address)).to.equal(true);
    });

    it("Should allow authorized minters to mint", async function () {
      await vaultToken.addMinter(addr1.address);
      const mintAmount = ethers.parseEther("1000");
      
      await vaultToken.connect(addr1).mint(addr2.address, mintAmount);
      expect(await vaultToken.balanceOf(addr2.address)).to.equal(mintAmount);
    });

    it("Should not allow unauthorized addresses to mint", async function () {
      const mintAmount = ethers.parseEther("1000");
      await expect(
        vaultToken.connect(addr1).mint(addr2.address, mintAmount)
      ).to.be.revertedWith("Not authorized to mint");
    });

    it("Should not exceed max supply", async function () {
      await vaultToken.addMinter(owner.address);
      const maxSupply = await vaultToken.MAX_SUPPLY();
      const currentSupply = await vaultToken.totalSupply();
      const excess = maxSupply - currentSupply + ethers.parseEther("1");
      
      await expect(
        vaultToken.mint(addr1.address, excess)
      ).to.be.revertedWith("Exceeds max supply");
    });
  });

  describe("Burning", function () {
    it("Should allow token holders to burn their tokens", async function () {
      const burnAmount = ethers.parseEther("100");
      const initialBalance = await vaultToken.balanceOf(owner.address);
      
      await vaultToken.burn(burnAmount);
      expect(await vaultToken.balanceOf(owner.address)).to.equal(
        initialBalance - burnAmount
      );
    });
  });

  describe("Transfers", function () {
    it("Should transfer tokens between accounts", async function () {
      const transferAmount = ethers.parseEther("50");
      await vaultToken.transfer(addr1.address, transferAmount);
      expect(await vaultToken.balanceOf(addr1.address)).to.equal(transferAmount);
    });
  });
});

