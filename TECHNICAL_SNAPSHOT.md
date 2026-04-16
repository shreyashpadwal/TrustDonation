# TrustDonation — Complete Technical Snapshot

> Generated: 2026-04-17 00:50 IST
> Status: Both services running (Hardhat node + Vite frontend)

---

## 1. SMART CONTRACT INFO

### Contract Files

| # | File | Path | Lines | Bytes |
|---|------|------|-------|-------|
| 1 | `CharityPlatform.sol` | `/contracts/contracts/CharityPlatform.sol` | 22 | 761 |
| 2 | `Campaign.sol` | `/contracts/contracts/Campaign.sol` | 120 | 4,055 |

---

### Contract: `CharityPlatform` (Factory Pattern)

**Pragma:** `^0.8.20` · **License:** MIT · **No constructor** · **No inheritance**

**State Variables:**
```solidity
address[] public deployedCampaigns;
```

**Functions:**
| Function | Visibility | Mutability | Parameters | Returns |
|----------|-----------|------------|------------|---------|
| `createCampaign` | `external` | nonpayable | `string _title, string _description, uint256 _goalAmount` | — |
| `getDeployedCampaigns` | `external` | `view` | — | `address[]` |
| `deployedCampaigns` | `public` (auto) | `view` | `uint256 index` | `address` |

**Events:**
```solidity
event CampaignCreated(address indexed campaignAddress, address indexed owner, string title, uint256 goalAmount);
```

**Logic:** `createCampaign` deploys a new `Campaign` contract via `new Campaign(msg.sender, ...)`, stores its address in `deployedCampaigns[]`, and emits `CampaignCreated`.

---

### Contract: `Campaign` (Child Contract)

**Pragma:** `^0.8.20` · **License:** MIT · **Inherits:** `ReentrancyGuard` (OpenZeppelin v5)

**Constructor:**
```solidity
constructor(address _owner, string memory _title, string memory _description, uint256 _goalAmount)
```
Sets `owner`, `title`, `description`, `goalAmount`, `isActive = true`.

**State Variables:**
```solidity
address public owner;
string  public title;
string  public description;
uint256 public goalAmount;
uint256 public totalRaised;
bool    public isActive;
Milestone[] public milestones;
mapping(address => uint256) public donations;
```

**Struct:**
```solidity
struct Milestone {
    string  description;
    uint256 amount;
    bool    completed;
    string  proofHash;
}
```

**Functions:**
| Function | Visibility | Mutability | Modifier | Parameters | Returns |
|----------|-----------|------------|----------|------------|---------|
| `addMilestone` | `external` | nonpayable | `onlyOwner` | `string _description, uint256 _amount` | — |
| `donate` | `external` | `payable` | `nonReentrant` | — (uses `msg.value`) | — |
| `uploadProof` | `external` | nonpayable | `onlyOwner` | `uint256 _milestoneId, string _proofHash` | — |
| `releaseFunds` | `external` | nonpayable | `onlyOwner`, `nonReentrant` | `uint256 _milestoneId` | — |
| `getMilestones` | `external` | `view` | — | — | `Milestone[]` |
| `getSummary` | `external` | `view` | — | — | `(address, string, string, uint256, uint256, bool, uint256)` |

**Events:**
```solidity
event DonationReceived(address indexed donor, uint256 amount);
event MilestoneAdded(uint256 indexed milestoneId, string description, uint256 amount);
event ProofUploaded(uint256 indexed milestoneId, string proofHash);
event FundsReleased(uint256 indexed milestoneId, uint256 amount);
```

**Custom Modifier:**
```solidity
modifier onlyOwner() {
    require(msg.sender == owner, "Only owner can call this");
    _;
}
```

**Key Logic:**
- `addMilestone`: Validates `isActive`, checks cumulative milestone amounts don't exceed `goalAmount`
- `donate`: Validates `isActive` and `msg.value > 0`, updates `donations[msg.sender]` and `totalRaised`
- `uploadProof`: Stores IPFS hash string on the milestone
- `releaseFunds`: Requires proof uploaded first, checks `address(this).balance >= m.amount`, marks complete, sends ETH via `call{value}`

**Issue:** No `deactivate` or `closeCampaign` function exists. Once `isActive = true`, there's no way to set it to `false`. Campaigns never close.

---

## 2. HARDHAT CONFIG

**File:** `contracts/hardhat.config.js`

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    hardhat: {
      chainId: 31337
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
  }
};
```

| Property | Value | Status |
|----------|-------|--------|
| Solidity version | `0.8.20` | ✅ Correct |
| Hardhat chain ID | `31337` | ✅ Correct |
| Localhost URL | `http://127.0.0.1:8545` | ✅ Correct |
| Localhost chain ID | `31337` | ✅ Correct |
| Toolbox plugin | `@nomicfoundation/hardhat-toolbox` v5 | ✅ Loaded |

**No misconfigurations detected.**

---

## 3. DEPLOYMENT SETUP

**File:** `contracts/scripts/deploy.js`

```javascript
const hre = require("hardhat");
const fs = require('fs');

async function main() {
    console.log("Deploying CharityPlatform...");

    const platform = await hre.ethers.deployContract("CharityPlatform");
    await platform.waitForDeployment();

    const platformAddress = await platform.getAddress();
    console.log(`CharityPlatform deployed to: ${platformAddress}`);

    // Save the address to the frontend
    const addressInfo = `export const platformAddress = "${platformAddress}";`;
    fs.writeFileSync("../web/src/contractAddress.js", addressInfo);
    console.log("Address saved to web/src/contractAddress.js");

    // Copy ABIs
    const platformArtifact = require("../artifacts/contracts/CharityPlatform.sol/CharityPlatform.json");
    const campaignArtifact = require("../artifacts/contracts/Campaign.sol/Campaign.json");

    fs.writeFileSync("../web/src/CharityPlatformABI.json", JSON.stringify(platformArtifact.abi, null, 2));
    fs.writeFileSync("../web/src/CampaignABI.json", JSON.stringify(campaignArtifact.abi, null, 2));
    console.log("ABIs copied to web/src/");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
```

| Detail | Value |
|--------|-------|
| Contract deployed | `CharityPlatform` (factory only; child `Campaign` contracts are created at runtime) |
| Deploy method | `hre.ethers.deployContract()` |
| Address output | Written to `../web/src/contractAddress.js` |
| ABI output | Written to `../web/src/CharityPlatformABI.json` and `../web/src/CampaignABI.json` |
| Command | `npx hardhat run scripts/deploy.js --network localhost` |
| Current deployed address | `0x5FbDB2315678afecb367f032d93F642f64180aa3` |

**IMPORTANT:** The deploy script uses relative paths (`../web/src/...`). It MUST be run from the `/contracts` directory, not the project root.

---

## 4. FRONTEND CONFIG

### 4.1 Contract Address

**File:** `web/src/contractAddress.js`

```javascript
export const platformAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
```

### 4.2 ABI Files

| ABI File | Location | Functions Exposed |
|----------|----------|-------------------|
| `CharityPlatformABI.json` | `web/src/CharityPlatformABI.json` | `createCampaign`, `getDeployedCampaigns`, `deployedCampaigns` |
| `CampaignABI.json` | `web/src/CampaignABI.json` | `addMilestone`, `donate`, `uploadProof`, `releaseFunds`, `getMilestones`, `getSummary`, `donations`, all public getters |

### 4.3 Contract Utility Layer

**File:** `web/src/utils/contracts.js`

```javascript
import { Contract } from 'ethers';
import { platformAddress } from '../contractAddress';
import platformABI from '../CharityPlatformABI.json';
import campaignABI from '../CampaignABI.json';

export const getPlatformContract = (providerOrSigner) =>
    new Contract(platformAddress, platformABI, providerOrSigner);

export const getCampaignContract = (address, providerOrSigner) =>
    new Contract(address, campaignABI, providerOrSigner);

export const fetchAllCampaigns = async (provider) => { ... }
export const fetchDashboardData = async (provider, userAddress) => { ... }
```

**Exported Functions:**
| Function | Purpose | Depends On |
|----------|---------|------------|
| `getPlatformContract(signer)` | Returns ethers.Contract for CharityPlatform | `platformAddress` + `platformABI` |
| `getCampaignContract(addr, signer)` | Returns ethers.Contract for a specific Campaign | `campaignABI` |
| `fetchAllCampaigns(provider)` | Calls `getDeployedCampaigns()` then `getSummary()` on each | Both contracts |
| `fetchDashboardData(provider, addr)` | Aggregates user's donations + owned campaigns | Both contracts |

### 4.4 Wallet Connection Logic

**File:** `web/src/Web3Provider.jsx`

**Library:** `ethers` v6 — `BrowserProvider`

**Connection Flow:**
```
1. Check window.ethereum exists → else "Install MetaMask"
2. Read eth_chainId → if not 31337 → wallet_switchEthereumChain(0x7A69)
3. If chain not in MetaMask (error 4902) → wallet_addEthereumChain
4. new BrowserProvider(window.ethereum)
5. provider.send('eth_requestAccounts', [])
6. provider.getSigner()
7. Set state: provider, signer, address
```

**Network/Chain Checks:**
```javascript
const HARDHAT_CHAIN_ID = 31337;
const HARDHAT_CHAIN_ID_HEX = '0x7A69';

// On connect: validates chain, auto-switches
// On chainChanged event: disconnects if wrong chain, reconnects if correct
// On accountsChanged event: refreshes signer
```

**Context Values Exposed:**
```javascript
{ provider, signer, address, connect, disconnect, isConnecting, networkError }
```

### 4.5 App Entry Point

**File:** `web/src/main.jsx`

```jsx
<StrictMode>
  <Web3Provider>
    <App />
  </Web3Provider>
</StrictMode>
```

---

## 5. CREATE CAMPAIGN FLOW

### Frontend Function: `handleCreateCampaign`
**File:** `web/src/App.jsx` — Line 100

**Step-by-step flow:**

```
1. User fills form: title, description, goal (ETH)
2. Form submit → handleCreateCampaign(e)
3. Validate: signer exists, fields non-empty, goal > 0
4. getPlatformContract(signer) → ethers.Contract instance
5. platform.createCampaign(title, description, parseEther(goal))
   → This triggers MetaMask popup for tx approval
6. showToast("Transaction submitted!")
7. await tx.wait() → waits for block confirmation
8. showToast("✅ Campaign created!")
9. Reset form → switch to browse tab → reload campaigns
```

**Contract Function Called:**
```solidity
// CharityPlatform.sol
function createCampaign(string memory _title, string memory _description, uint256 _goalAmount) external
```

**Parameters Passed:**
| Frontend | Solidity Param | Type | Conversion |
|----------|---------------|------|------------|
| `newCampaign.title.trim()` | `_title` | `string` | Direct |
| `newCampaign.description.trim()` | `_description` | `string` | Direct |
| `parseEther(newCampaign.goal)` | `_goalAmount` | `uint256` | ETH → Wei via `parseEther()` |

**Error Handling:**
```javascript
catch (err) {
    if (err.code === 'ACTION_REJECTED' || err.code === 4001)  // MetaMask rejected
    else if (reason.includes('insufficient funds'))            // No gas
    else                                                       // Generic with reason
}
```

**UI Feedback:**
- Toast notification system (success/warning/error with auto-dismiss after 5s)
- Button text changes: `"Launch Campaign"` → `"Deploying to Blockchain..."` → back
- Button disabled while `isCreating === true`

---

## 6. ERRORS / ISSUES

### Console Errors
✅ **None detected.** Browser console was clean during verification.

### MetaMask Errors
✅ **Handled.** Web3Provider auto-switches chain to 31337 if MetaMask is on wrong network.

### Known Issues / Edge Cases

| # | Issue | Severity | Description |
|---|-------|----------|-------------|
| 1 | No `deactivateCampaign` function | ⚠️ Medium | Once created, campaigns can never be closed. `isActive` stays `true` forever. |
| 2 | `milisecondsCount` typo | 🔵 Low | Variable is named `milisecondsCount` in frontend (should be `milestonesCount`). Works fine but misleading in code. |
| 3 | IPFS proof is mocked | 🔵 Low | `uploadProof` uses `'ipfs://QmProof_' + filename + timestamp` — no actual IPFS upload. |
| 4 | `ethers` is in `devDependencies` | ⚠️ Medium | In `web/package.json`, ethers is listed under `devDependencies` instead of `dependencies`. Works for dev but could fail in production builds. |
| 5 | No event-based refresh | 🔵 Low | Frontend polls/fetches campaigns manually. Could use contract event listeners for real-time updates. |
| 6 | Race condition in dashboard | 🔵 Low | `fetchDashboardData` uses `Promise.all` with shared mutable `totalDonated` BigInt — safe in single-threaded JS but conceptually fragile. |
| 7 | `tailwind.config.js` is for Tailwind v3 | 🔵 Info | Project uses Tailwind v4 (`@import "tailwindcss"` in CSS + `@tailwindcss/postcss`), but has a v3-style `tailwind.config.js`. Tailwind v4 ignores it — config is effectively unused. |
| 8 | `index.html` title is "web" | 🔵 Low | Should be "TrustDonation" for proper branding. |

---

## 7. DEPENDENCIES

### `/contracts/package.json`

| Package | Version | Purpose |
|---------|---------|---------|
| `hardhat` | `^2.22.0` | Ethereum development framework |
| `@nomicfoundation/hardhat-toolbox` | `^5.0.0` | Plugin bundle (ethers, chai, coverage, etc.) |
| `@openzeppelin/contracts` | `^5.0.0` | `ReentrancyGuard` used in Campaign.sol |

### `/web/package.json`

**dependencies:**
| Package | Version | Purpose |
|---------|---------|---------|
| `react` | `^19.2.0` | UI framework |
| `react-dom` | `^19.2.0` | React DOM renderer |
| `framer-motion` | `^12.34.3` | Animations (HomePage scroll effects) |

**devDependencies:**
| Package | Version | Purpose |
|---------|---------|---------|
| `ethers` | `^6.16.0` | Blockchain interaction (BrowserProvider, Contract, parseEther, formatEther) |
| `vite` | `^7.3.1` | Build tool & dev server |
| `@vitejs/plugin-react` | `^5.1.1` | React Fast Refresh for Vite |
| `tailwindcss` | `^4.2.1` | CSS utility framework |
| `@tailwindcss/postcss` | `^4.2.1` | PostCSS plugin for Tailwind v4 |
| `postcss` | `^8.5.6` | CSS processor |
| `autoprefixer` | `^10.4.27` | CSS vendor prefixes |
| `lucide-react` | `^0.575.0` | Icon library (Heart, Wallet, LogOut, etc.) |
| `eslint` | `^9.39.1` | Linter |
| `eslint-plugin-react-hooks` | `^7.0.1` | React hooks linting rules |
| `eslint-plugin-react-refresh` | `^0.4.24` | HMR-safe component validation |
| `globals` | `^16.5.0` | Global variable definitions for ESLint |

---

## 8. SUMMARY

### System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Vite + React)                     │
│  http://localhost:5173                                               │
│                                                                     │
│  main.jsx → <Web3Provider> → <App />                                │
│                                                                     │
│  Web3Provider.jsx                                                   │
│  ├─ Connects to MetaMask (window.ethereum)                          │
│  ├─ Validates Chain ID = 31337                                      │
│  ├─ Auto-switches network if wrong                                  │
│  └─ Provides: provider, signer, address, connect(), disconnect()    │
│                                                                     │
│  utils/contracts.js                                                 │
│  ├─ getPlatformContract(signer) → Contract(address, ABI, signer)    │
│  ├─ getCampaignContract(addr, signer) → Contract(addr, ABI, signer) │
│  ├─ fetchAllCampaigns(provider) → [{address, title, ...}]           │
│  └─ fetchDashboardData(provider, userAddr) → {totalDonated, ...}    │
│                                                                     │
│  App.jsx (562 lines)                                                │
│  ├─ handleCreateCampaign → platform.createCampaign(title, desc, wei)│
│  ├─ handleDonate → campaign.donate({value: wei})                    │
│  ├─ handleAddMilestone → campaign.addMilestone(desc, wei)           │
│  └─ handleUploadProofAndRelease → uploadProof() + releaseFunds()    │
│                                                                     │
│  HomePage.jsx (489 lines) — Landing page with framer-motion anims   │
├─────────────────────────────────────────────────────────────────────┤
│                            ↕ MetaMask                               │
├─────────────────────────────────────────────────────────────────────┤
│                    HARDHAT LOCAL BLOCKCHAIN                          │
│  http://127.0.0.1:8545 · Chain ID 31337                             │
│                                                                     │
│  CharityPlatform (0x5FbDB...0aa3) [FACTORY]                         │
│  ├─ createCampaign() → deploys new Campaign child contract          │
│  └─ getDeployedCampaigns() → returns all campaign addresses         │
│                                                                     │
│  Campaign (child contracts) [PER-CAMPAIGN]                           │
│  ├─ donate() payable → locks ETH in contract                       │
│  ├─ addMilestone() → owner defines spending phases                  │
│  ├─ uploadProof() → owner stores IPFS hash                         │
│  ├─ releaseFunds() → sends ETH to owner if proof uploaded           │
│  ├─ getMilestones() → returns all milestones                       │
│  └─ getSummary() → returns (owner, title, desc, goal, raised, ...)  │
└─────────────────────────────────────────────────────────────────────┘
```

### Complete Data Flow

```
User clicks "Launch Campaign"
  → handleCreateCampaign() in App.jsx
    → getPlatformContract(signer) creates ethers.Contract
      → platform.createCampaign(title, desc, parseEther(goal))
        → MetaMask pops up for tx approval
          → User confirms → tx sent to Hardhat node
            → CharityPlatform.createCampaign() executes
              → new Campaign(msg.sender, title, desc, goal) deployed
              → deployedCampaigns.push(newCampaignAddress)
              → emit CampaignCreated(...)
            → tx.wait() resolves receipt
          → showToast("✅ Campaign created!")
        → loadCampaigns()
          → platform.getDeployedCampaigns()
          → for each addr: campaign.getSummary()
        → UI updates with new campaign card
```

### What Is Working ✅

| Feature | Status |
|---------|--------|
| Hardhat local node (localhost:8545) | ✅ Running |
| Smart contract compilation | ✅ Solidity 0.8.20 compiles |
| Contract deployment to localhost | ✅ Deployed to 0x5FbDB... |
| Frontend dev server (Vite) | ✅ Running at localhost:5173 |
| Tailwind CSS styling | ✅ Dark theme, rose accents |
| MetaMask wallet connection | ✅ With chain validation |
| Auto network switch to 31337 | ✅ wallet_switchEthereumChain |
| Create Campaign flow | ✅ Full async/await + error handling |
| Donate to Campaign | ✅ With tx confirmation |
| Add Milestone | ✅ Owner-only with validation |
| Upload Proof + Release Funds | ✅ Two-step tx flow |
| Browse Campaigns listing | ✅ Card grid with progress bars |
| Dashboard with stats | ✅ Total donated, supported count, owned campaigns |
| Toast notifications | ✅ Success/warning/error with auto-dismiss |
| Network error banner | ✅ Shows when wrong chain detected |
| Framer Motion animations | ✅ Scroll-triggered on HomePage |

### What Could Be Improved ⚠️

| Item | Description |
|------|-------------|
| No campaign deactivation | `isActive` can never be set to `false` |
| Mock IPFS | Proof hash is generated locally, not uploaded to IPFS |
| `ethers` in devDeps | Should be in `dependencies` for production |
| No unit tests | `/contracts/test/` directory is empty |
| No `receive() / fallback()` | Campaign contract can't receive plain ETH transfers (only via `donate()`) |
| HTML title is "web" | Should be "TrustDonation" |
| No mobile nav menu | Navigation is `hidden md:flex` — no hamburger menu for mobile |

---

## FILE TREE

```
trustDonation/
├── contracts/
│   ├── contracts/
│   │   ├── Campaign.sol          (120 lines)
│   │   └── CharityPlatform.sol   (22 lines)
│   ├── scripts/
│   │   └── deploy.js             (31 lines)
│   ├── test/                     (empty)
│   ├── hardhat.config.js
│   ├── package.json
│   └── package-lock.json
│
├── web/
│   ├── src/
│   │   ├── utils/
│   │   │   └── contracts.js      (89 lines)
│   │   ├── App.jsx               (562 lines)
│   │   ├── App.css
│   │   ├── HomePage.jsx          (489 lines)
│   │   ├── Web3Provider.jsx      (151 lines)
│   │   ├── main.jsx              (14 lines)
│   │   ├── index.css             (7 lines)
│   │   ├── contractAddress.js    (1 line)
│   │   ├── CharityPlatformABI.json
│   │   └── CampaignABI.json
│   ├── index.html
│   ├── vite.config.js
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── eslint.config.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
├── README.md
└── SRS.md
```
