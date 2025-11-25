import { expect } from "chai";
import { ethers } from "hardhat";
import { deploySkylineDerbyFixture } from "./SkylineDerby.fixture";
import type { SkylineDerby } from "../typechain-types/SkylineDerby";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("SkylineDerby - FHE Integration Tests", function () {
  let contract: SkylineDerby;
  let owner: HardhatEthersSigner;
  let alice: HardhatEthersSigner;
  let bob: HardhatEthersSigner;
  let carol: HardhatEthersSigner;

  // Check if fhEVM is available (not in mock mode)
  const isFhevmAvailable = process.env.FHEVM_MODE !== "mock";

  before(function () {
    if (!isFhevmAvailable) {
      console.log("⚠️  Skipping FHE integration tests - fhEVM not available");
      this.skip();
    }
  });

  beforeEach(async function () {
    const deployment = await deploySkylineDerbyFixture();
    contract = deployment.contract;
    owner = deployment.owner;
    alice = deployment.alice;
    bob = deployment.bob;
    carol = deployment.carol;
  });

  describe("Encrypted Betting", function () {
    const matchId = "fhe-match-001";
    const homeTeam = "Manchester United";
    const awayTeam = "Manchester City";
    const baseStake = ethers.parseEther("0.01");
    const duration = 2 * 60 * 60;

    beforeEach(async function () {
      await contract.connect(owner).createReplicaPool(
        matchId,
        homeTeam,
        awayTeam,
        baseStake,
        duration
      );
    });

    it("Should accept encrypted bet with valid proof", async function () {
      console.log("   ⏭️  Skipped - Requires fhevmjs SDK integration for encryption");
      this.skip();

      // In full integration test with fhevmjs:
      // const fhevmInstance = await createInstance();
      // const encryptedWeight = await fhevmInstance.encrypt64(100);
      //
      // await expect(
      //   contract.connect(alice).placeReplicaBet(
      //     matchId,
      //     0, // Home
      //     encryptedWeight.handle,
      //     encryptedWeight.inputProof,
      //     { value: baseStake }
      //   )
      // ).to.emit(contract, "BetPlaced");
    });

    it("Should aggregate multiple encrypted bets", async function () {
      console.log("   ⏭️  Skipped - Requires fhevmjs SDK integration");
      this.skip();

      // Test multiple bets aggregation
      // const weights = [100, 80, 120];
      // for (const weight of weights) {
      //   const encrypted = await fhevmInstance.encrypt64(weight);
      //   await contract.connect(alice).placeReplicaBet(...);
      // }
    });

    it("Should prevent double betting from same address", async function () {
      console.log("   ⏭️  Skipped - Requires fhevmjs SDK integration");
      this.skip();

      // Place first bet
      // await contract.connect(alice).placeReplicaBet(...);
      //
      // await expect(
      //   contract.connect(alice).placeReplicaBet(...)
      // ).to.be.revertedWithCustomError(contract, "AlreadyBet");
    });
  });

  describe("Public Decryption (v0.9.1 Self-Relaying)", function () {
    const matchId = "fhe-match-002";
    const baseStake = ethers.parseEther("0.01");
    const duration = 60 * 60;

    beforeEach(async function () {
      await contract.connect(owner).createReplicaPool(
        matchId,
        "Real Madrid",
        "Barcelona",
        baseStake,
        duration
      );
    });

    it("Should mark encrypted values as publicly decryptable", async function () {
      console.log("   ⏭️  Skipped - Requires fhevmjs SDK integration");
      this.skip();

      // Fast forward past deadline
      // await ethers.provider.send("evm_increaseTime", [duration + 1]);
      // await ethers.provider.send("evm_mine", []);
      //
      // await contract.connect(owner).requestReplicaReveal(matchId);
      //
      // // Verify values are marked for public decryption
      // const poolInfo = await contract.getReplicaPool(matchId);
      // // Check internal state flags
    });

    it("Should perform client-side decryption with relayer-sdk", async function () {
      console.log("   ⏭️  Skipped - Requires @zama-fhe/relayer-sdk integration");
      this.skip();

      // In full integration test with relayer-sdk:
      // import { publicDecrypt } from '@zama-fhe/relayer-sdk';
      //
      // // Request reveal
      // await contract.connect(owner).requestReplicaReveal(matchId);
      //
      // // Get encrypted handles
      // const poolCipher = await contract.getReplicaBetCipher(matchId, alice.address);
      //
      // // Decrypt using relayer-sdk
      // const decrypted = await publicDecrypt(poolCipher);
      //
      // // Submit decrypted value
      // await contract.submitDecryptedWeights(matchId, ...decrypted);
    });

    it("Should verify decryption proof on-chain", async function () {
      console.log("   ⏭️  Skipped - Requires relayer-sdk proof verification");
      this.skip();

      // Test that incorrect decryption values are rejected
      // Gateway should verify the proof before accepting the values
    });
  });

  describe("Encrypted Weight Retrieval", function () {
    const matchId = "fhe-match-003";
    const baseStake = ethers.parseEther("0.01");
    const duration = 60 * 60;

    beforeEach(async function () {
      await contract.connect(owner).createReplicaPool(
        matchId,
        "Arsenal",
        "Chelsea",
        baseStake,
        duration
      );
    });

    it("Should allow bettor to retrieve their encrypted weight", async function () {
      console.log("   ⏭️  Skipped - Requires fhevmjs SDK integration");
      this.skip();

      // Place encrypted bet
      // const encrypted = await fhevmInstance.encrypt64(150);
      // await contract.connect(alice).placeReplicaBet(...);
      //
      // // Retrieve cipher
      // const cipher = await contract.getReplicaBetCipher(matchId, alice.address);
      // expect(cipher).to.not.equal("0x");
    });

    it("Should enforce access control for encrypted weights", async function () {
      console.log("   ⏭️  Skipped - Requires FHE permission system testing");
      this.skip();

      // Test that only authorized addresses can access encrypted data
      // FHE.allow() should restrict access properly
    });
  });

  describe("Full Lifecycle with FHE", function () {
    it("Should complete end-to-end flow with encryption", async function () {
      console.log("   ⏭️  Skipped - Requires full fhevmjs + relayer-sdk integration");
      this.skip();

      // Full integration test:
      // 1. Create pool
      // 2. Multiple users place encrypted bets
      // 3. Wait for deadline
      // 4. Request reveal
      // 5. Client decrypts using relayer-sdk
      // 6. Submit decrypted weights
      // 7. Winners claim prizes
      // 8. Verify final balances
    });
  });
});
