# Skyline Derby

> Privacy-preserving sports prediction platform powered by Zama's Fully Homomorphic Encryption (FHE)

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://skylinederby-irf3vebuu-songsus-projects.vercel.app)
[![Sepolia](https://img.shields.io/badge/network-Sepolia-blue)](https://sepolia.etherscan.io)
[![fhEVM](https://img.shields.io/badge/fhEVM-0.9.1-purple)](https://docs.zama.ai/fhevm)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

## Table of Contents

- [Overview](#overview)
- [Why FHE?](#why-fhe)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technical Architecture](#technical-architecture)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Smart Contract API](#smart-contract-api)
- [Testing](#testing)
- [Deployment](#deployment)
- [Technology Stack](#technology-stack)
- [Future Development](#future-development)
- [Contributing](#contributing)

## Overview

**Skyline Derby** is a decentralized sports prediction platform that leverages Zama's Fully Homomorphic Encryption (FHE) technology to provide complete privacy for betting participants. Unlike traditional prediction markets where bet choices are publicly visible on-chain, Skyline Derby encrypts all predictions using FHE, ensuring that no one can see what others have predicted until the match is settled.

### Live Demo

- **Frontend**: [https://skylinederby-irf3vebuu-songsus-projects.vercel.app](https://skylinederby-irf3vebuu-songsus-projects.vercel.app)
- **Smart Contract**: `0x30D643f2C2e694F3fA16f68c2f41024742EC2c9d` (Sepolia)
- **Network**: Ethereum Sepolia Testnet
- **Demo Video**: Available on the [Learn page](https://skylinederby-irf3vebuu-songsus-projects.vercel.app/learn)

## Why FHE?

Traditional blockchain betting platforms face several critical issues:

### Problems with Public Betting

1. **Frontrunning**: Users can see other participants' bets and exploit this information
2. **Market Manipulation**: Large bets can influence others' decisions when visible
3. **Privacy Concerns**: All betting history is publicly traceable
4. **Strategic Disadvantage**: Early bettors reveal their strategy to later participants

### Skyline Derby's Solution

Using **Fully Homomorphic Encryption (FHE)**, Skyline Derby:

- **Encrypts all bet predictions on-chain** - Your choice (Home/Draw/Away) remains hidden
- **Processes encrypted data** - Smart contracts can tally votes without decrypting individual bets
- **Reveals results cryptographically** - After betting closes, all predictions are revealed fairly using Zama's decryption network
- **Prevents manipulation** - No one can see the betting distribution until settlement

## Key Features

### 🔒 Complete Privacy
- All bet predictions are encrypted using FHE before submission
- Individual choices remain hidden until match settlement
- Even contract owners cannot see what you predicted

### ⚖️ Fair Play
- No frontrunning or bet influence
- Equal information for all participants
- Community-driven outcome determination through majority vote

### 💰 Transparent Rewards
- Winner-takes-all prize pool distribution
- Equal share for all winning predictions
- Automatic refunds for cancelled matches or ties

### 🔐 Secure & Verifiable
- All operations on-chain and auditable
- Smart contract-based automatic payouts
- Cryptographic proof of fair settlement

### 🎮 User-Friendly
- Simple 3-choice betting (Home Win / Draw / Away Win)
- One-click encrypted bet submission
- Real-time match status updates
- Easy prize claiming interface

## How It Works

### 1. Match Creation

Pool creators set up prediction markets with:
- Match details (Home team vs Away team)
- Base stake amount (fixed per bet)
- Betting deadline
- Unique match identifier

### 2. Placing Encrypted Bets

Users submit their predictions:

```typescript
// Frontend: Encrypt prediction using fhevmjs
const encryptedPrediction = await instance.encrypt8(prediction); // 0=Home, 1=Draw, 2=Away

// Smart Contract: Store encrypted bet
placeReplicaBet(matchId, encryptedPrediction, proof);
```

**What happens:**
- Your prediction (0, 1, or 2) is encrypted client-side
- Encrypted value is sent to the smart contract
- Contract stores your encrypted bet with your stake
- No one can see what you predicted

### 3. Betting Period

During the betting period:
- Users can see total participants and prize pool
- Individual predictions remain encrypted
- Betting distribution is hidden
- Match creator can cancel if needed

### 4. Settlement Process

After betting closes:

**Step 1: Request Reveal**
```solidity
requestReplicaReveal(matchId);
```
- Pool creator triggers reveal request
- All encrypted predictions marked for decryption
- Zama's decryption network processes the batch

**Step 2: Submit Decrypted Results**
```solidity
submitDecryptedDirections(matchId, decryptedDirections, proof);
```
- Decrypted predictions are submitted with cryptographic proof
- Smart contract verifies the proof using KMS signatures
- Tallies all predictions to determine majority outcome
- Sets winning side (Home/Draw/Away)

**Step 3: Determine Winner**
- Winning outcome = direction with most predictions
- If tied, match is marked as void (refunds available)

### 5. Prize Distribution

Winners claim their share:
```solidity
claimReplicaPrize(matchId);
```

**Payout calculation:**
```
Your Prize = Total Prize Pool / Number of Winning Predictions
```

**Refund scenarios:**
- Match cancelled by creator
- Tied outcome (equal votes for multiple sides)

## Technical Architecture

### System Overview

```
┌─────────────────┐
│   Frontend      │
│   (React +      │
│   fhevmjs)      │
└────────┬────────┘
         │ Encrypted Predictions
         ▼
┌─────────────────────────────┐
│   Smart Contract            │
│   (SkylineDerby.sol)        │
│   • Store encrypted bets    │
│   • Manage match lifecycle  │
│   • Verify KMS proofs       │
│   • Distribute prizes       │
└────────┬────────────────────┘
         │ Decryption Request
         ▼
┌─────────────────────────────┐
│   Zama KMS Network          │
│   • Decrypt predictions     │
│   • Generate proofs         │
│   • Return batch results    │
└─────────────────────────────┘
```

### Smart Contract Architecture

**Core Contract**: `SkylineDerby.sol`

```solidity
// Data Structures
struct MatchPool {
    string matchId;
    string homeTeam;
    string awayTeam;
    address creator;
    uint256 baseStake;
    uint256 deadline;
    uint256 prizePool;
    bool settled;
    bool cancelled;
    bool revealPending;
    uint8 winningOutcome;
    uint256[3] outcomeCounts;  // [home, draw, away]
    uint256 totalBets;
}

struct BetInfo {
    bool claimed;
    bool exists;
    euint8 encryptedDirection;  // FHE encrypted
    uint8 decryptedDirection;   // Revealed after settlement
}
```

### FHE Integration (fhEVM v0.9.1)

**Self-Relaying Mode** used for decryption:

1. **Client-side encryption** (fhevmjs):
   ```typescript
   const instance = await createInstance({ chainId, publicKey });
   const encrypted = await instance.encrypt8(value);
   ```

2. **On-chain storage** (euint8):
   ```solidity
   euint8 direction = FHE.fromExternal(encryptedDirection, inputProof);
   FHE.allow(direction, msg.sender);
   ```

3. **Public decryption request**:
   ```solidity
   FHE.makePubliclyDecryptable(encryptedDirection);
   ```

4. **Off-chain decryption** (@zama-fhe/relayer-sdk):
   ```typescript
   const decrypted = await relayer.publicDecrypt(ciphertextHandle);
   const proof = decrypted.proof; // KMS signature
   ```

5. **Proof verification**:
   ```solidity
   FHE.checkSignatures(handles, clearValues, proof);
   ```

### Frontend Architecture

**Tech Stack:**
- React 18.3 + TypeScript 5.8
- Vite 5.4 (build tool)
- TailwindCSS 3.4 + shadcn/ui
- RainbowKit 2.2 (wallet connection)
- Wagmi 3.0 + Viem 2.40 (Ethereum interaction)
- fhevmjs 0.6.2 (FHE encryption)
- React Router 6.30 (navigation)

**Key Components:**

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx          # Navigation + wallet
│   │   ├── MatchCard.tsx       # Match display
│   │   └── ui/                 # shadcn components
│   ├── pages/
│   │   ├── Index.tsx           # Landing page
│   │   ├── Matches.tsx         # Match listing
│   │   ├── MatchDetails.tsx    # Betting interface
│   │   ├── MyBets.tsx          # User bet history
│   │   └── Learn.tsx           # Documentation
│   ├── hooks/
│   │   ├── useSkylineDerby.ts  # Contract interactions
│   │   └── useFHE.ts           # FHE instance management
│   ├── lib/
│   │   └── contract.ts         # Contract config
│   └── config/
│       └── wagmi.ts            # Wallet config
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MetaMask or compatible Web3 wallet
- Sepolia testnet ETH ([Get from faucet](https://sepoliafaucet.com/))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/SkylineDerby.git
   cd SkylineDerby
   ```

2. **Install smart contract dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

4. **Configure environment variables**

   Create `.env` in project root:
   ```env
   SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
   PRIVATE_KEY=your_private_key_here
   ```

   Create `frontend/.env`:
   ```env
   VITE_CONTRACT_ADDRESS=0x30D643f2C2e694F3fA16f68c2f41024742EC2c9d
   VITE_CHAIN_ID=11155111
   ```

### Running Locally

1. **Start frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173)

2. **Compile smart contracts**
   ```bash
   npm run compile
   ```

3. **Run tests**
   ```bash
   npm test
   ```

### Using the Application

1. **Connect Wallet**
   - Click "Connect Wallet" in the navbar
   - Select MetaMask or WalletConnect
   - Switch to Sepolia testnet

2. **Browse Matches**
   - Navigate to "Matches" page
   - View available prediction markets
   - Check deadlines and prize pools

3. **Place a Bet**
   - Click on a match to view details
   - Select your prediction (Home/Draw/Away)
   - Enter bet amount (must equal base stake)
   - Confirm transaction in wallet
   - Your prediction is encrypted automatically

4. **View Your Bets**
   - Navigate to "My Bets" page
   - See all your active and settled bets
   - Claim prizes for winning predictions

5. **Claim Prizes**
   - After match settlement, return to match details
   - If you won, click "Claim Prize"
   - Receive your share of the prize pool

## Project Structure

```
SkylineDerby/
├── contracts/
│   └── SkylineDerby.sol           # Main smart contract
├── scripts/
│   ├── deploy.cjs                 # Deployment script
│   └── create-test-matches.cjs    # Test data seeding
├── test/
│   └── SkylineDerby.test.ts       # Contract tests
├── frontend/
│   ├── public/
│   │   ├── test-bet.mp4           # Demo video
│   │   └── ...
│   ├── src/
│   │   ├── components/            # React components
│   │   ├── pages/                 # Route pages
│   │   ├── hooks/                 # Custom hooks
│   │   ├── lib/                   # Utilities
│   │   └── config/                # Configuration
│   ├── package.json
│   └── vite.config.ts
├── hardhat.config.ts              # Hardhat configuration
├── package.json
└── README.md
```

## Smart Contract API

### Core Functions

#### `createReplicaPool`
Create a new prediction market.

```solidity
function createReplicaPool(
    string memory matchId,
    string memory homeTeam,
    string memory awayTeam,
    uint256 baseStake,
    uint256 duration
) external
```

**Parameters:**
- `matchId`: Unique identifier for the match
- `homeTeam`: Home team name
- `awayTeam`: Away team name
- `baseStake`: Required bet amount (min: 0.005 ETH)
- `duration`: Betting period (30 minutes - 7 days)

**Requirements:**
- Match ID must be unique
- Base stake ≥ MIN_STAKE (0.005 ETH)
- Duration within allowed range

#### `placeReplicaBet`
Submit an encrypted bet prediction.

```solidity
function placeReplicaBet(
    string memory matchId,
    externalEuint8 encryptedDirection,
    bytes calldata inputProof
) external payable
```

**Parameters:**
- `matchId`: Match identifier
- `encryptedDirection`: FHE-encrypted prediction (0/1/2)
- `inputProof`: Encryption proof from fhevmjs

**Requirements:**
- Betting must be open (before deadline)
- User hasn't bet already
- msg.value == baseStake

#### `requestReplicaReveal`
Request decryption of all predictions (creator only).

```solidity
function requestReplicaReveal(string memory matchId) external
```

**Effects:**
- Marks all encrypted predictions as publicly decryptable
- Emits `RevealRequested` event
- Sets `revealPending = true`

#### `submitDecryptedDirections`
Submit decrypted predictions with KMS proof.

```solidity
function submitDecryptedDirections(
    string memory matchId,
    uint8[] memory decryptedDirections,
    bytes memory publicDecryptionProof
) external
```

**Parameters:**
- `matchId`: Match identifier
- `decryptedDirections`: Array of decrypted predictions (in bettors order)
- `publicDecryptionProof`: KMS signature for verification

**Effects:**
- Verifies KMS proof authenticity
- Tallies votes for each outcome
- Determines winning side (majority)
- Marks match as settled

#### `claimReplicaPrize`
Claim prize for winning prediction.

```solidity
function claimReplicaPrize(string memory matchId) external
```

**Requirements:**
- Match must be settled
- User must have bet on winning outcome
- Prize not already claimed

**Payout:**
```
payout = prizePool / winnerCount
```

#### `claimReplicaRefund`
Claim refund for cancelled/tied matches.

```solidity
function claimReplicaRefund(string memory matchId) external
```

**Requirements:**
- Match cancelled OR outcome is void (tie)
- User participated in the match
- Refund not already claimed

#### `cancelReplicaPool`
Cancel a match (creator only).

```solidity
function cancelReplicaPool(string memory matchId) external
```

**Effects:**
- Sets `cancelled = true`
- Allows all participants to claim refunds

### View Functions

#### `getReplicaPool`
Get match details.

```solidity
function getReplicaPool(string memory matchId) external view returns (
    string memory homeTeam,
    string memory awayTeam,
    uint256 baseStake,
    uint256 deadline,
    bool settled,
    bool cancelled,
    uint8 winningOutcome,
    uint256 prizePool,
    uint256 totalBets,
    uint256[3] memory outcomeCounts
)
```

#### `listReplicaPools`
Get all match IDs.

```solidity
function listReplicaPools() external view returns (string[] memory)
```

#### `getBettors`
Get all participants for a match.

```solidity
function getBettors(string memory matchId) external view returns (address[] memory)
```

#### `getReplicaBetCipher`
Get user's encrypted prediction handle.

```solidity
function getReplicaBetCipher(string memory matchId, address user)
    external view returns (euint8)
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test test/SkylineDerby.test.ts

# Run with gas reporting
REPORT_GAS=true npm test
```

### Test Coverage

The test suite covers:

1. **Match Creation**
   - Valid pool creation
   - Duplicate match prevention
   - Invalid stake/duration rejection

2. **Betting**
   - Encrypted bet submission
   - Double-betting prevention
   - Incorrect stake rejection
   - Betting after deadline rejection

3. **Settlement**
   - Reveal request authorization
   - Decrypted direction submission
   - Majority vote calculation
   - Tie detection

4. **Prize Distribution**
   - Winner payout calculation
   - Equal prize splitting
   - Double-claim prevention
   - Non-winner rejection

5. **Refunds**
   - Cancellation refunds
   - Tie refunds
   - Refund authorization

6. **Access Control**
   - Creator-only functions
   - User permission validation

### Mock Mode Testing

For local testing without KMS:

```typescript
// hardhat.config.ts
fhevm: {
  mock: true  // Enable mock mode
}
```

In mock mode:
- FHE operations are simulated
- No actual encryption/decryption
- Useful for unit testing contract logic

## Deployment

### Deploy to Sepolia

1. **Configure environment**
   ```bash
   export SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com"
   export PRIVATE_KEY="your_private_key"
   ```

2. **Deploy contract**
   ```bash
   npm run deploy
   ```

   Expected output:
   ```
   Deploying SkylineDerby...
   Contract deployed to: 0x...
   ```

3. **Create test matches**
   ```bash
   npm run create-matches
   ```

4. **Update frontend config**
   ```typescript
   // frontend/src/lib/contract.ts
   export const CONTRACT_ADDRESS = "0x..."; // Your deployed address
   ```

5. **Deploy frontend to Vercel**
   ```bash
   cd frontend
   vercel --prod
   ```

### Deployment Checklist

- [ ] Contract deployed to Sepolia
- [ ] Test matches created and verified
- [ ] Frontend environment variables updated
- [ ] Frontend deployed to Vercel
- [ ] Wallet connected to correct network
- [ ] Test full betting flow end-to-end

## Technology Stack

### Smart Contract

| Package | Version | Purpose |
|---------|---------|---------|
| Solidity | 0.8.24 | Smart contract language |
| @fhevm/solidity | 0.9.1 | FHE operations library |
| Hardhat | 2.26.3 | Development framework |
| @fhevm/hardhat-plugin | 0.3.0-1 | FHE testing support |
| @zama-fhe/relayer-sdk | 0.3.0-5 | Decryption client |
| ethers | 6.13.4 | Ethereum interaction |

**Compiler Settings:**
```json
{
  "optimizer": { "enabled": true, "runs": 200 },
  "evmVersion": "cancun",
  "viaIR": true
}
```

### Frontend

| Package | Version | Purpose |
|---------|---------|---------|
| React | 18.3.1 | UI framework |
| TypeScript | 5.8.3 | Type safety |
| Vite | 5.4.19 | Build tool |
| TailwindCSS | 3.4.17 | Styling |
| @rainbow-me/rainbowkit | 2.2.9 | Wallet connection |
| wagmi | 3.0.1 | React hooks for Ethereum |
| viem | 2.40.3 | Ethereum client |
| fhevmjs | 0.6.2 | FHE client library |
| React Router | 6.30.1 | Navigation |
| @tanstack/react-query | 5.90.11 | Data fetching |
| lucide-react | 0.462.0 | Icons |
| shadcn/ui | latest | Component library |

**Build Configuration:**
- Bundler: Vite with SWC
- Target: ES2020
- Minification: Enabled
- Code splitting: Automatic

## Future Development

### Phase 1: Core Enhancements

**Multi-Sport Support**
- Expand beyond team sports to individual sports
- Support for racing, fighting, esports
- Configurable outcome types beyond 3-way bets

**Dynamic Stake Pools**
- Variable stake amounts per match
- Tiered betting pools (Bronze/Silver/Gold)
- Progressive jackpots for consecutive wins

**Advanced Settlement**
- Integration with Chainlink oracles for automated results
- Multi-source verification for settlement
- Dispute resolution mechanism

### Phase 2: User Experience

**Social Features**
- User profiles with win/loss statistics
- Leaderboards and achievement system
- Betting groups and private leagues
- Share predictions (after settlement)

**Mobile Application**
- Native iOS and Android apps
- Push notifications for match updates
- Biometric authentication
- Offline bet queuing

**Enhanced Analytics**
- Historical performance tracking
- Prediction accuracy metrics
- ROI calculations
- Market trend analysis

### Phase 3: DeFi Integration

**Liquidity Pools**
- Liquidity provider roles
- Yield generation for pool creators
- Stake token rewards for participation

**Token Economics**
- Platform governance token
- Staking for reduced fees
- Token-based prize boosts
- Referral rewards program

**Cross-Chain Support**
- Deploy to Polygon, Arbitrum, Optimism
- Bridge for prize redemption
- Multi-chain leaderboards

### Phase 4: Advanced Features

**Parlay Betting**
- Combine multiple match predictions
- Higher payouts for multi-bet wins
- Partial payout options

**Live Betting**
- In-play betting with dynamic odds
- Real-time FHE updates
- Micro-betting on game events

**DAO Governance**
- Community-driven match selection
- Fee adjustment voting
- Feature prioritization

**AI Integration**
- Prediction assistance tools
- Match recommendation engine
- Risk assessment analytics

### Phase 5: Enterprise

**White Label Solution**
- Customizable platform for sports organizations
- API for third-party integrations
- Enterprise-grade SLA

**Compliance Framework**
- KYC/AML integration for regulated markets
- Responsible gaming features
- Age verification

**Institutional Features**
- Custody solutions for large pools
- Institutional wallets support
- Audit and reporting tools

### Technical Roadmap

**Performance Optimization**
- Gas cost reduction through batch operations
- Optimistic rollups for scaling
- Layer 2 deployment options

**Security Enhancements**
- Multi-sig treasury management
- Bug bounty program
- Regular security audits
- Emergency pause functionality

**Developer Tools**
- SDK for third-party integrations
- GraphQL API for data queries
- WebSocket for real-time updates
- Comprehensive API documentation

## Contributing

We welcome contributions to Skyline Derby! Here's how you can help:

### Ways to Contribute

1. **Report Bugs**
   - Check existing issues first
   - Provide detailed reproduction steps
   - Include error messages and screenshots

2. **Suggest Features**
   - Open a feature request issue
   - Explain the use case and benefits
   - Discuss implementation approach

3. **Submit Pull Requests**
   - Fork the repository
   - Create a feature branch
   - Write tests for new features
   - Follow code style guidelines
   - Submit PR with clear description

4. **Improve Documentation**
   - Fix typos and unclear sections
   - Add examples and tutorials
   - Translate to other languages

### Development Guidelines

**Code Style:**
- Use TypeScript for type safety
- Follow Solidity best practices
- Write self-documenting code
- Add comments for complex logic

**Testing:**
- Write unit tests for all functions
- Maintain test coverage above 80%
- Test edge cases and error conditions
- Include integration tests

**Commit Messages:**
```
feat: Add multi-sport support
fix: Resolve prize calculation bug
docs: Update deployment guide
test: Add settlement tests
```

**Pull Request Process:**
1. Update documentation if needed
2. Add tests for new features
3. Ensure all tests pass
4. Request review from maintainers
5. Address review feedback

## Security

**Audit Status:** Unaudited (educational project)

**Security Considerations:**
- Smart contract inherits from ZamaEthereumConfig
- Uses FHE.checkSignatures for decryption proof verification
- No admin keys that can drain funds
- Time-locked operations for critical functions

**Responsible Disclosure:**
If you discover a security vulnerability, please email: security@example.com

Do NOT create a public issue for security vulnerabilities.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **Zama** for the fhEVM technology and FHE libraries
- **Hardhat** team for the excellent development framework
- **RainbowKit** for seamless wallet integration
- **shadcn/ui** for beautiful React components

## Support

- **Documentation**: Visit the [Learn page](https://skylinederby-irf3vebuu-songsus-projects.vercel.app/learn)
- **Issues**: [GitHub Issues](https://github.com/yourusername/SkylineDerby/issues)
- **Discord**: [Join our community](#) (Coming soon)
- **Twitter**: [@SkylineDerby](#) (Coming soon)

## Links

- **Live Demo**: https://skylinederby-irf3vebuu-songsus-projects.vercel.app
- **Contract**: `0x30D643f2C2e694F3fA16f68c2f41024742EC2c9d` (Sepolia)
- **Zama Docs**: https://docs.zama.ai/fhevm
- **fhEVM Docs**: https://docs.zama.ai/fhevm

---

Built with ❤️ using Zama's FHE technology

**Note**: This is a demonstration project for educational purposes. Use at your own risk on testnets only.
