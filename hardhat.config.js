'use strict';
require("@nomiclabs/hardhat-waffle");
require("dotenv").config();

const { SEPOLIA_RPC_URL, DEPLOYER_PRIVATE_KEY } = process.env;

// Sepolia is only registered when both values are set, so `npx hardhat test`
// runs with no .env (locally and in CI).
const networks = {};
if (SEPOLIA_RPC_URL && DEPLOYER_PRIVATE_KEY) {
  networks.sepolia = { url: SEPOLIA_RPC_URL, accounts: [DEPLOYER_PRIVATE_KEY] };
}

module.exports = {
  solidity: "0.8.4",
  networks,
};
