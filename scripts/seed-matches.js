const hre = require("hardhat");

async function main() {
  console.log("🏟️  Creating test matches on SkylineDerby contract...\n");

  // Contract address from frontend constants
  const contractAddress = "0x30D643f2C2e694F3fA16f68c2f41024742EC2c9d";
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
      durationMinutes: 120 // 2 hours
    },
    {
      matchId: "SKY-2025-002",
      homeTeam: "Thunder Strikers",
      awayTeam: "Eclipse Warriors",
      baseStake: hre.ethers.parseEther("0.0015"),
      durationMinutes: 180 // 3 hours
    },
    {
      matchId: "SKY-2025-003",
      homeTeam: "Aurora Titans",
      awayTeam: "Cyber Phoenix",
      baseStake: hre.ethers.parseEther("0.002"),
      durationMinutes: 240 // 4 hours
    },
    {
      matchId: "SKY-2025-004",
      homeTeam: "Quantum Blazers",
      awayTeam: "Storm Legends",
      baseStake: hre.ethers.parseEther("0.0012"),
      durationMinutes: 150 // 2.5 hours
    },
    {
      matchId: "SKY-2025-005",
      homeTeam: "Phoenix Rising",
      awayTeam: "Shadow Wolves",
      baseStake: hre.ethers.parseEther("0.0018"),
      durationMinutes: 200 // 3.3 hours
    }
  ];

  console.log("Creating matches...\n");

  for (const match of testMatches) {
    try {
      console.log(`📝 Creating: ${match.matchId}`);
      console.log(`   ${match.homeTeam} vs ${match.awayTeam}`);
      console.log(`   Base stake: ${hre.ethers.formatEther(match.baseStake)} ETH`);
      console.log(`   Duration: ${match.durationMinutes} minutes`);

      // Convert minutes to seconds for the contract
      const durationSeconds = BigInt(match.durationMinutes * 60);

      const tx = await contract.createReplicaPool(
        match.matchId,
        match.homeTeam,
        match.awayTeam,
        match.baseStake,
        durationSeconds
      );

      const receipt = await tx.wait();
      console.log(`   ✅ Created in tx: ${receipt.hash}\n`);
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
