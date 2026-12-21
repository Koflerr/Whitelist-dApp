'use strict';
const fs = require("fs");
const path = require("path");
const { ethers, network, artifacts } = require("hardhat");

// Number of wallets allowed on the whitelist (uint8, so 1–255).
const MAX_WHITELISTED = Number(process.env.MAX_WHITELISTED || 20);

// The frontend reads the ABI and address from here at build time.
const FRONTEND_CONTRACT_DIR = path.join(__dirname, "..", "frontend", "src", "contract");

async function main() {
  const Whitelist = await ethers.getContractFactory("Whitelist");
  const whitelist = await Whitelist.deploy(MAX_WHITELISTED);
  await whitelist.deployed();

  const { chainId } = await ethers.provider.getNetwork();
  console.log(`Whitelist deployed to ${whitelist.address} on ${network.name} (chainId ${chainId})`);

  fs.mkdirSync(FRONTEND_CONTRACT_DIR, { recursive: true });
  const { abi } = await artifacts.readArtifact("Whitelist");
  fs.writeFileSync(path.join(FRONTEND_CONTRACT_DIR, "Whitelist.abi.json"), JSON.stringify(abi, null, 2) + "\n");

  if (network.name !== "hardhat" && network.name !== "localhost") {
    fs.writeFileSync(
      path.join(FRONTEND_CONTRACT_DIR, "deployment.json"),
      JSON.stringify({ address: whitelist.address, chainId: Number(chainId), network: network.name }, null, 2) + "\n"
    );
    console.log("Wrote frontend/src/contract/deployment.json — commit it to publish the address to the UI.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
