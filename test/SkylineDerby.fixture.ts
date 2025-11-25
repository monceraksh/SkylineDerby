import { ethers } from "hardhat";
import type { SkylineDerby } from "../typechain-types/SkylineDerby";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

export async function deploySkylineDerbyFixture(): Promise<{
  contract: SkylineDerby;
  owner: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
  carol: HardhatEthersSigner;
}> {
  const [owner, alice, bob, carol] = await ethers.getSigners();

  const contractFactory = await ethers.getContractFactory("SkylineDerby");
  const contract = await contractFactory.connect(owner).deploy();
  await contract.waitForDeployment();

  return { contract, owner, alice, bob, carol };
}
