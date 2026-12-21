'use strict';
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Whitelist", function () {
  const MAX = 3;
  let whitelist;
  let signers;

  beforeEach(async function () {
    signers = await ethers.getSigners();
    const Whitelist = await ethers.getContractFactory("Whitelist");
    whitelist = await Whitelist.deploy(MAX);
    await whitelist.deployed();
  });

  it("starts empty with the configured cap", async function () {
    expect(await whitelist.maxWhitelistedAddresses()).to.equal(MAX);
    expect(await whitelist.numAddressesWhitelisted()).to.equal(0);
    expect(await whitelist.whitelistedAddresses(signers[0].address)).to.equal(false);
  });

  it("whitelists the caller and emits AddressWhitelisted", async function () {
    await expect(whitelist.connect(signers[1]).addAddressToWhitelist())
      .to.emit(whitelist, "AddressWhitelisted")
      .withArgs(signers[1].address, 1);

    expect(await whitelist.whitelistedAddresses(signers[1].address)).to.equal(true);
    expect(await whitelist.numAddressesWhitelisted()).to.equal(1);
  });

  it("rejects a wallet that is already whitelisted", async function () {
    await whitelist.connect(signers[1]).addAddressToWhitelist();
    await expect(whitelist.connect(signers[1]).addAddressToWhitelist())
      .to.be.revertedWith("Sender has already been whitelisted");
    expect(await whitelist.numAddressesWhitelisted()).to.equal(1);
  });

  it("rejects new wallets once the cap is reached", async function () {
    for (let i = 1; i <= MAX; i++) {
      await whitelist.connect(signers[i]).addAddressToWhitelist();
    }
    await expect(whitelist.connect(signers[MAX + 1]).addAddressToWhitelist())
      .to.be.revertedWith("More addresses cant be added, limit reached");
    expect(await whitelist.numAddressesWhitelisted()).to.equal(MAX);
  });

  it("does not whitelist anyone when deployed with a cap of zero", async function () {
    const Whitelist = await ethers.getContractFactory("Whitelist");
    const closed = await Whitelist.deploy(0);
    await closed.deployed();
    await expect(closed.addAddressToWhitelist())
      .to.be.revertedWith("More addresses cant be added, limit reached");
  });
});
