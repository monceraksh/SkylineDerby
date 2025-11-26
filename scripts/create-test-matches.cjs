const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  console.log("🏟️  Creating test matches on SkylineDerby contract...\n");

  // Load deployment info
  const deploymentPath = path.join(__dirname, "../deployment.json");
  if (!fs.existsSync(deploymentPath)) {
    console.error("❌ deployment.json not found. Deploy the contract first.");
    process.exit(1);
  }

  const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, "utf-8"));
  const contractAddress = deploymentInfo.contractAddress;

  console.log(`Contract address: ${contractAddress}\n`);

  const SkylineDerby = await hre.ethers.getContractFactory("SkylineDerby");
  const contract = SkylineDerby.attach(contractAddress);

  // Test matches to create
  const testMatches = [
    {
      matchId: "SKY-2025-001",
      homeTeam: "Skyline Guardians",
      awayTeam: "Neon Riders",
      baseStake: hre.ethers.parseEther("0.001"),
      duration: 120 // 2 hours
    },
    {
      matchId: "SKY-2025-002",
      homeTeam: "Thunder Strikers",
      awayTeam: "Eclipse Warriors",
      baseStake: hre.ethers.parseEther("0.0015"),
      duration: 180 // 3 hours
    },
    {
      matchId: "SKY-2025-003",
      homeTeam: "Aurora Titans",
      awayTeam: "Cyber Phoenix",
      baseStake: hre.ethers.parseEther("0.002"),
      duration: 240 // 4 hours
    }
  ];

  console.log("Creating matches...\n");

  for (const match of testMatches) {
    try {
      console.log(`📝 Creating: ${match.matchId}`);
      console.log(`   ${match.homeTeam} vs ${match.awayTeam}`);
      console.log(`   Base stake: ${hre.ethers.formatEther(match.baseStake)} ETH`);
      console.log(`   Duration: ${match.duration} minutes`);

      const tx = await contract.createEncryptedPool(
        match.matchId,
        match.homeTeam,
        match.awayTeam,
        match.baseStake,
        match.duration
      );

      const receipt = await tx.wait();
      console.log(`   ✅ Created in tx: ${receipt.hash}\n`);
    } catch (error) {
      if (error.message.includes("Pool already exists")) {
        console.log(`   ⚠️  Match already exists, skipping\n`);
      } else {
        console.error(`   ❌ Failed to create match:`, error.message, "\n");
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
