# Charity Tracking DApp

A decentralized milestone-based charity platform built on Ethereum/Polygon, React, Vite, and tailwind. Ensure that donations reach their targets properly securely, and transparently.

## 🚀 Features

- **Campaign Creation**: Charities can launch campaigns directly on the blockchain.
- **Milestone-Based Releases**: Funds are locked in smart contracts and only released when specific milestones are met and verified.
- **Proof Storage**: Integrates concepts of IPFS to permanently and immutably store verification proof for public audition.
- **Donor Dashboard**: See how much you've donated and the status of campaigns you support.

## 🛠️ Tech Stack

- **Smart Contracts**: Solidity ^0.8.20, OpenZeppelin, Hardhat
- **Frontend**: React, Vite, TailwindCSS, Lucide Icons
- **Web3 Integration**: Ethers.js v6

## 💿 Setup & Run Locally

### 1. Smart Contracts

1. Open terminal and navigate into `contracts/` directory.
   ```bash
   cd contracts
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start a local mock blockchain node:
   ```bash
   npx hardhat node
   ```
4. In a new terminal tab, simulate deploying the contracts to the local blockchain:
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```
   *(This script automatically updates `web/src/contractAddress.js` with the newly deployed platform address)*

### 2. Frontend Application

1. Open terminal and navigate into the `web/` directory.
   ```bash
   cd web
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser at `http://localhost:5173`.
5. Connect your **MetaMask** wallet. **Important**: Make sure your MetaMask is connected to `Localhost 8545` (Chain ID 31337) and import one of the Hardhat accounts using its Private Key.

## 🌐 Deploying to Public Testnets (Polygon/Sepolia)

When you're ready to deploy to a real testnet:
1. Create a `.env` in the `contracts/` directory using your Infura/Alchemy endpoint and Wallet Private Key.
2. Example `contracts/.env`:
   ```env
   SEPOLIA_RPC_URL="https://sepolia.infura.io/v3/YOUR_KEY"
   POLYGON_AMOY_RPC_URL="https://rpc-amoy.polygon.technology/"
   PRIVATE_KEY="YOUR_WALLET_PRIVATE_KEY"
   ```
3. In `hardhat.config.js`, add the network configurations to parse the `.env` file.
4. Run the deploy CLI targeting the specific test network:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```
