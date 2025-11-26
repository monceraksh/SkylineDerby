const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🔍 Checking pools on SkylineDerby contract...\n");

  // Configuration
  const contractAddress = "0x30D643f2C2e694F3fA16f68c2f41024742EC2c9d";
  const rpcUrl = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";

  const provider = new ethers.JsonRpcProvider(rpcUrl);

  // Load ABI
  const abiPath = path.join(__dirname, "../artifacts/contracts/SkylineDerby.sol/SkylineDerby.json");
  const contractJson = JSON.parse(fs.readFileSync(abiPath, "utf-8"));
  const contract = new ethers.Contract(contractAddress, contractJson.abi, provider);

  // Get all pool IDs
  const poolIds = await contract.listReplicaPools();
  console.log(`Total pools: ${poolIds.length}\n`);

  // Get data for each pool
  for (const matchId of poolIds) {
    try {
      const poolData = await contract.getReplicaPool(matchId);

      console.log(`📊 Match: ${matchId}`);
      console.log(`   Home: ${poolData.homeTeam} vs Away: ${poolData.awayTeam}`);
      console.log(`   Creator: ${poolData.creator}`);
      console.log(`   Base Stake: ${ethers.formatEther(poolData.baseStake)} ETH`);
      console.log(`   Deadline: ${new Date(Number(poolData.deadline) * 1000).toLocaleString()}`);
      console.log(`   Prize Pool: ${ethers.formatEther(poolData.prizePool)} ETH`);
      console.log(`   Total Bets: ${poolData.totalBets.toString()}`);
      console.log(`   Settled: ${poolData.settled}`);
      console.log(`   Cancelled: ${poolData.cancelled}`);
      console.log(`   Reveal Pending: ${poolData.revealPending}`);

      const outcomes = poolData.outcomeCounts;
      console.log(`   Outcome Counts: Home=${outcomes[0].toString()}, Draw=${outcomes[1].toString()}, Away=${outcomes[2].toString()}`);
      console.log();
    } catch (error) {
      console.error(`   ❌ Failed to get pool data for ${matchId}:`, error.message);
    }
  }

  console.log("✅ Pool check complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
