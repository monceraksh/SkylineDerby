const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🏟️  Creating test matches on SkylineDerby contract...\n");

  // Configuration
  const contractAddress = "0x30D643f2C2e694F3fA16f68c2f41024742EC2c9d";
  const rpcUrl = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";
  const privateKey = process.env.PRIVATE_KEY;

  if (!privateKey) {
    console.error("❌ PRIVATE_KEY not set in environment");
    process.exit(1);
  }

  console.log(`Contract address: ${contractAddress}`);
  console.log(`RPC URL: ${rpcUrl}\n`);

  // Setup provider and signer
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);
  console.log(`Using wallet: ${wallet.address}\n`);

  // Load ABI
  const abiPath = path.join(__dirname, "../artifacts/contracts/SkylineDerby.sol/SkylineDerby.json");
  if (!fs.existsSync(abiPath)) {
    console.error("❌ Contract ABI not found. Compile the contract first: npx hardhat compile");
    process.exit(1);
  }

  const contractJson = JSON.parse(fs.readFileSync(abiPath, "utf-8"));
  const contract = new ethers.Contract(contractAddress, contractJson.abi, wallet);

  // Test matches to create
  // Note: MIN_STAKE is 0.005 ETH, MIN_DURATION is 30 minutes
  const testMatches = [
    {
      matchId: "SKY-2025-001",
      homeTeam: "Skyline Guardians",
      awayTeam: "Neon Riders",
      baseStake: ethers.parseEther("0.005"),
      durationMinutes: 120 // 2 hours
    },
    {
      matchId: "SKY-2025-002",
      homeTeam: "Thunder Strikers",
      awayTeam: "Eclipse Warriors",
      baseStake: ethers.parseEther("0.008"),
      durationMinutes: 180 // 3 hours
    },
    {
      matchId: "SKY-2025-003",
      homeTeam: "Aurora Titans",
      awayTeam: "Cyber Phoenix",
      baseStake: ethers.parseEther("0.01"),
      durationMinutes: 240 // 4 hours
    },
    {
      matchId: "SKY-2025-004",
      homeTeam: "Quantum Blazers",
      awayTeam: "Storm Legends",
      baseStake: ethers.parseEther("0.006"),
      durationMinutes: 150 // 2.5 hours
    },
    {
      matchId: "SKY-2025-005",
      homeTeam: "Phoenix Rising",
      awayTeam: "Shadow Wolves",
      baseStake: ethers.parseEther("0.007"),
      durationMinutes: 200 // 3.3 hours
    }
  ];

  console.log("Creating matches...\n");

  for (const match of testMatches) {
    try {
      console.log(`📝 Creating: ${match.matchId}`);
      console.log(`   ${match.homeTeam} vs ${match.awayTeam}`);
      console.log(`   Base stake: ${ethers.formatEther(match.baseStake)} ETH`);
      console.log(`   Duration: ${match.durationMinutes} minutes`);

      // Convert minutes to seconds for the contract
      const durationSeconds = BigInt(match.durationMinutes * 60);

      const tx = await contract.createReplicaPool(
        match.matchId,
        match.homeTeam,
        match.awayTeam,
        match.baseStake,
        durationSeconds,
        {
          gasLimit: 3000000
        }
      );

      console.log(`   ⏳ Transaction sent: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log(`   ✅ Confirmed in block: ${receipt.blockNumber}\n`);
    } catch (error) {
      if (error.message && error.message.includes("Pool already exists")) {
        console.log(`   ⚠️  Match already exists, skipping\n`);
      } else {
        console.error(`   ❌ Failed to create match:`, error.message || error, "\n");
      }
    }
  }

  console.log("🎉 Test matches created successfully!\n");
  console.log("Next steps:");
  console.log("  1. Start the frontend: cd frontend && npm run dev");
  console.log("  2. Connect your wallet and place bets\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
