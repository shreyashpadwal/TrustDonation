# Software Requirements Specification (SRS)
## Milestone-Based Transparent Donation DApp

### 1. Introduction
#### 1.1 Purpose
This document specifies the software requirements for the Blockchain-Based Charitable Donation Tracking System, a decentralized application (DApp) designed to enhance transparency and accountability in charitable crowdfunding through blockchain immutability and milestone-based fund releases.

#### 1.2 Scope
The system allows registered charities to create fundraising campaigns with predefined milestones. Donors contribute cryptocurrencies which are locked in smart contracts. Funds are conditionally released upon verifiable completion of milestones, with evidence (proof files) immutably stored on the InterPlanetary File System (IPFS).

#### 1.3 Definitions, Acronyms, and Abbreviations
- **DApp**: Decentralized Application
- **IPFS**: InterPlanetary File System
- **Smart Contract**: Self-executing code logic deployed on a blockchain
- **Wallet**: A cryptocurrency wallet required for signing transactions (e.g., MetaMask)

#### 1.4 System Overview
The DApp structure relies heavily on Web3 patterns. It utilizes a React.js presentation layer, smart contracts handled through Ethereum-compatible networks (Polygon/Sepolia) for business logic, and IPFS for decentralized media storage.

### 2. Overall Description
#### 2.1 Product Perspective
As a decentralized successor to traditional platforms like Ketto or Milaap, the system mitigates high risks of fund misuse. It enforces strict compliance automatically, requiring no centralized intermediaries to orchestrate fund distribution once milestones are approved.

#### 2.2 Product Functions
- Web3 wallet connection and authentication
- Campaign creation (with goals, categories, and configurable milestones)
- Direct cryptocurrency donations to specialized contract addresses
- Locking of contributed funds
- Decentralized storage (IPFS) of milestone completion proofs
- Condition-based, phased release of funds triggered by proof submissions
- Real-time blockchain transparency and public transaction auditing

#### 2.3 User Characteristics
- **Public Users**: Unauthenticated users who can browse active campaigns, review IPFS proofs, and verify transactions on public explorers.
- **Donors**: Users authenticated via Web3 wallets who contribute funds, track their donations, and view impact metrics.
- **Charities/Campaign Owners**: Verified actors who generate campaigns, manage timelines, submit proof, and withdraw unblocked funds.

### 3. Specific Requirements
#### 3.1 External Interfaces
- **User Interfaces**: A state-of-the-art, highly responsive web interface utilizing React and TailwindCSS. It must display modern aesthetics (vibrant colors, glassmorphism, or engaging dark modes) as expected from premier Web3 platforms.
- **Hardware Interfaces**: Native requirement for adequate broadband to synchronize Web3 state. No direct device interfaces.
- **Software Interfaces**: Connection with browser-based Web3 providers (e.g., MetaMask extension), IPFS HTTP APIs (via Pinata/NFT.Storage or open gateways).
- **Communication Interfaces**: Secure JSON-RPC over HTTPS/WSS to interact with blockchain nodes (Infura, Alchemy, or Public Polygon RPCs).

#### 3.2 Functional Requirements
- **FR1 (Authentication)**: The system shall prompt users to connect a MetaMask wallet to participate in transactions.
- **FR2 (Campaign Management)**: Charities shall be able to instantiate a new campaign smart contract with metadata (Title, Goal, Milestones).
- **FR3 (Donation)**: Donors shall be able to transfer native token (ETH/MATIC) directly into a campaign contract. 
- **FR4 (Fund Locking)**: Donations must be secured by the contract and inaccessible to the charity until milestone criteria are satisfied.
- **FR5 (Milestone Verification)**: Charities shall upload visual/document proof to IPFS; the resulting hash must be recorded in the smart contract as proof-of-work.
- **FR6 (Fund Release)**: The contract shall calculate and unlock the appropriate fund tranche upon proof submission and approval.
- **FR7 (Auditability)**: All donation and withdrawal transactions shall generate events for public logging and explorer tracking.

#### 3.3 Non-Functional Requirements
- **NFR1 (Performance)**: The core UI layout should render within 3 seconds, incorporating loading skeletons to gracefully handle Web3 latency.
- **NFR2 (Reliability)**: The smart contracts must possess 100% execution determinism with gas efficiency considerations.
- **NFR3 (Availability)**: The frontend should achieve 99% uptime, leveraging static site generation and edge network hosting like Vercel.
- **NFR4 (Usability)**: Interface forms and progression states must be exceptionally clear, accessible, and WCAG compliant on both desktop and mobile views.

#### 3.4 Security Requirements
- **SR1 (Vulnerability Prevention)**: Smart contracts will enforce the Checks-Effects-Interactions pattern and specifically utilize `ReentrancyGuard` to thwart recursive withdrawal exploits.
- **SR2 (Access Control)**: Strict `msg.sender` modifiers will be applied so only campaign owners can update milestone definitions or initiate valid withdrawals.
- **SR3 (Data Integrity)**: To prevent malicious inputs or overflows, the application will enforce strict bounds checking on total milestone amounts vs the total campaign goal.
- **SR4 (Key Management)**: The frontend must defer all transaction signing authority to the external wallet provider; user private keys remain strictly out of scope.

### 4. System Architecture
The application employs a 3-Layer Decentralized Architecture:
1. **Presentation Layer**: Built with React.js; tracks the user's Ethereum provider and formats data for display.
2. **Business Logic Layer**: Solidity Smart Contracts on an EVM-compatible chain managing state machine logic (Active, Completed) and access rules.
3. **Data Layer**: The Blockchain handles transactional state. IPFS handles off-chain asset availability.

### 5. Testing Strategy
- **Unit Testing**: Deep contract testing using Hardhat and Chai, explicitly writing negative test cases to confirm unauthorized access reverts appropriately.
- **Integration Testing**: Local End-to-End simulations using a Hardhat local node mapping out the complete flow.
- **Security Check**: Recommended automated analysis employing tools such as Slither prior to final mainnet/testnet deployment.

### 6. Maintenance Plan
Deployments of primary campaign logic will utilize factory patterns. Because the core system is immutable to inspire trust, maintenance will focus primarily on the React frontend ensuring continuous compatibility with wallet provider updates and IPFS gateway reliability.
