const hre = require("hardhat");

async function main() {
  console.log("Deploying SkylineDerby contract...");

  const SkylineDerby = await hre.ethers.getContractFactory("SkylineDerby");
  const contract = await SkylineDerby.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("SkylineDerby deployed to:", address);

  // Wait for a few block confirmations
  console.log("Waiting for block confirmations...");
  await contract.deploymentTransaction().wait(5);

  console.log("\n✅ Deployment complete!");
  console.log("Contract address:", address);
  console.log("\nUpdate frontend/src/constants/contracts.ts with:");
  console.log(`export const SKYLINE_DERBY_ADDRESS = "${address}" as const;`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
