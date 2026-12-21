# Whitelist dApp

[![Tests](https://github.com/Koflerr/Whitelist-dApp/actions/workflows/ci.yml/badge.svg)](https://github.com/Koflerr/Whitelist-dApp/actions/workflows/ci.yml)
[![Deploy UI](https://github.com/Koflerr/Whitelist-dApp/actions/workflows/pages.yml/badge.svg)](https://github.com/Koflerr/Whitelist-dApp/actions/workflows/pages.yml)
![Solidity](https://img.shields.io/badge/Solidity-0.8-363636?logo=solidity)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)

### 👉 [Live demo](https://koflerr.github.io/Whitelist-dApp/)

A decentralized app where wallets claim one of a limited number of spots on an on-chain whitelist, the kind of
list NFT projects use for presale access. The cap and every sign-up are enforced by a Solidity smart contract on
the Ethereum **Sepolia** testnet; the React frontend reads the live count and lets you join with MetaMask.

## ✨ Features

- **Live counter**: anyone can see how many spots are taken, even without a wallet (read through a public RPC).
- **One-click join**: connect MetaMask, switch to Sepolia if needed, and send the join transaction.
- **Clear feedback**: pending, confirmed and failed states, readable error messages, and an Etherscan link for
  every transaction.
- **Contract rules**: each wallet can join only once, and joins stop at the cap. Every join emits an
  `AddressWhitelisted` event.

## 🏗️ How it works

```mermaid
flowchart LR
    U[User + MetaMask] -->|addAddressToWhitelist| C[(Whitelist contract<br/>Sepolia)]
    UI[React + ethers.js<br/>GitHub Pages] -->|read count / status| RPC[Public Sepolia RPC] --> C
    U --- UI
```

| Contract function | What it does |
|---|---|
| `addAddressToWhitelist()` | Adds the caller; reverts if they're already on the list or the list is full |
| `whitelistedAddresses(address)` | Whether an address is on the list |
| `numAddressesWhitelisted()` | How many spots are taken |
| `maxWhitelistedAddresses()` | The cap, set at deployment |

## 🗂️ Project structure

```
contracts/Whitelist.sol   # the smart contract
test/Whitelist.test.js    # Hardhat + Waffle tests
scripts/deploy.js         # deploys and publishes the ABI + address to the frontend
frontend/                 # React + Vite + ethers.js UI, deployed to GitHub Pages
```

## 🚀 Run it locally

**Contracts**

```bash
npm ci
npx hardhat test
```

**Frontend**

```bash
cd frontend
npm ci
npm run dev
```

## 📦 Deploy your own

1. Copy `.env.example` to `.env` and set a Sepolia RPC URL and the private key of a **throwaway** wallet funded with
   Sepolia ETH from a faucet. Never use a wallet that holds real funds.
2. Deploy. This also writes the ABI and address into `frontend/src/contract/`:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```
3. Commit `frontend/src/contract/deployment.json` and push to `main`. The **Deploy UI** workflow publishes the
   site to GitHub Pages.

## 🧰 Tech stack

Solidity · Hardhat · Waffle/Chai · React · Vite · ethers.js · GitHub Actions · GitHub Pages
