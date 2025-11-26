const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying SkylineDerby contract to Sepolia...\n");

  const SkylineDerby = await hre.ethers.getContractFactory("SkylineDerby");
  const contract = await SkylineDerby.deploy();

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("✅ Contract deployed successfully!");
  console.log(`   Address: ${contractAddress}\n`);

  // Update frontend config
  const frontendConfigPath = path.join(__dirname, "../frontend/src/constants/contracts.ts");

  if (fs.existsSync(frontendConfigPath)) {
    let config = fs.readFileSync(frontendConfigPath, "utf-8");

    config = config.replace(
      /export const SKYLINE_DERBY_ADDRESS: Address =\s*"0x[0-9a-fA-F]{40}";/,
      `export const SKYLINE_DERBY_ADDRESS: Address =\n  "${contractAddress}";`
    );

    fs.writeFileSync(frontendConfigPath, config);
    console.log("✅ Frontend config updated");
    console.log(`   File: ${frontendConfigPath}\n`);
  } else {
    console.log("⚠️  Frontend config not found - skipping update\n");
  }

  // Save deployment info
  const deploymentInfo = {
    network: "sepolia",
    contractAddress,
    deployer: (await hre.ethers.getSigners())[0].address,
    deployedAt: new Date().toISOString()
  };

  const deploymentPath = path.join(__dirname, "../deployment.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));

  console.log("✅ Deployment info saved");
  console.log(`   File: ${deploymentPath}\n`);

  console.log("🎉 Deployment complete!\n");
  console.log("Next steps:");
  console.log("  1. Start the frontend: cd frontend && npm run dev");
  console.log("  2. Create test pools and place bets\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
