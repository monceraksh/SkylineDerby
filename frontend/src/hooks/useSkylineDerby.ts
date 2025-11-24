import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { parseEther, formatEther } from "viem";
import { SKYLINE_DERBY_ADDRESS, SKYLINE_DERBY_ABI } from "@/constants/contracts";
import { MatchPool, MatchData, BetInfo } from "@/types/contract";
import { encryptBetDirection } from "@/lib/fhe";
import { useState } from "react";

// Read hooks
export const usePoolIds = () => {
  return useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "listReplicaPools",
  });
};

export const usePoolData = (matchId: string) => {
  return useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "getReplicaPool",
    args: [matchId],
    query: {
      enabled: !!matchId,
    },
  });
};

export const useBetInfo = (matchId: string, address: `0x${string}` | undefined) => {
  return useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "getReplicaBetCipher",
    args: [matchId, address!],
    query: {
      enabled: !!matchId && !!address,
    },
  });
};

// Write hooks
export const useCreatePool = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const createPool = async (
    matchId: string,
    homeTeam: string,
    awayTeam: string,
    baseStake: string,
    durationInHours: number
  ) => {
    const duration = BigInt(durationInHours * 3600); // Convert hours to seconds

    writeContract({
      address: SKYLINE_DERBY_ADDRESS,
      abi: SKYLINE_DERBY_ABI,
      functionName: "createReplicaPool",
      args: [matchId, homeTeam, awayTeam, parseEther(baseStake), duration],
    });
  };

  return {
    createPool,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
};

export const usePlaceBet = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });
  const { address } = useAccount();
  const [isEncrypting, setIsEncrypting] = useState(false);

  const placeBet = async (
    matchId: string,
    direction: 0 | 1 | 2, // Home=0, Draw=1, Away=2
    baseStake: bigint
  ) => {
    if (!address) {
      throw new Error("Wallet not connected");
    }

    try {
      setIsEncrypting(true);

      // Encrypt the direction using Relayer SDK
      const { directionHandle, proof } = await encryptBetDirection(
        direction,
        address,
        window.ethereum
      );

      console.log("[PlaceBet] Encrypted data:", { directionHandle, proof });

      writeContract({
        address: SKYLINE_DERBY_ADDRESS,
        abi: SKYLINE_DERBY_ABI,
        functionName: "placeReplicaBet",
        args: [
          matchId,
          directionHandle, // Pass the handle directly as bytes32
          proof,
        ],
        value: baseStake,
      });
    } catch (err) {
      console.error("Failed to encrypt bet:", err);
      throw err;
    } finally {
      setIsEncrypting(false);
    }
  };

  return {
    placeBet,
    isPending,
    isEncrypting,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
};

export const useRequestReveal = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const requestReveal = async (matchId: string) => {
    writeContract({
      address: SKYLINE_DERBY_ADDRESS,
      abi: SKYLINE_DERBY_ABI,
      functionName: "requestReplicaReveal",
      args: [matchId],
    });
  };

  return {
    requestReveal,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
};

export const useCancelPool = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const cancelPool = async (matchId: string) => {
    writeContract({
      address: SKYLINE_DERBY_ADDRESS,
      abi: SKYLINE_DERBY_ABI,
      functionName: "cancelReplicaPool",
      args: [matchId],
    });
  };

  return {
    cancelPool,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
};

export const useClaimPrize = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claimPrize = async (matchId: string) => {
    writeContract({
      address: SKYLINE_DERBY_ADDRESS,
      abi: SKYLINE_DERBY_ABI,
      functionName: "claimReplicaPrize",
      args: [matchId],
    });
  };

  return {
    claimPrize,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
};

export const useClaimRefund = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claimRefund = async (matchId: string) => {
    writeContract({
      address: SKYLINE_DERBY_ADDRESS,
      abi: SKYLINE_DERBY_ABI,
      functionName: "claimReplicaRefund",
      args: [matchId],
    });
  };

  return {
    claimRefund,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
};

// Helper to parse pool data
// Contract returns: homeTeam, awayTeam, baseStake, deadline, settled, cancelled, winningOutcome, prizePool, totalBets, outcomeCounts
export const parsePoolData = (data: any, matchId?: string): MatchPool | null => {
  if (!data) return null;

  try {
    const [
      homeTeam,
      awayTeam,
      baseStake,
      deadline,
      settled,
      cancelled,
      winningOutcome,
      prizePool,
      totalBets,
      outcomeCounts,
    ] = data;

    console.log("[parsePoolData] Raw data:", data);
    console.log("[parsePoolData] Parsed - homeTeam:", homeTeam, "awayTeam:", awayTeam);
    console.log("[parsePoolData] outcomeCounts:", outcomeCounts);

    return {
      matchId: matchId || "",
      homeTeam,
      awayTeam,
      creator: "", // Not returned by contract
      baseStake,
      deadline,
      prizePool,
      settled,
      cancelled,
      revealPending: false, // Not returned by contract
      winningOutcome,
      outcomeCounts: outcomeCounts || [0n, 0n, 0n],
      totalBets,
    };
  } catch (err) {
    console.error("[parsePoolData] Error parsing pool data:", err, data);
    return null;
  }
};

// Helper to determine match status
export const getMatchStatus = (pool: MatchPool): "live" | "upcoming" | "settled" => {
  if (pool.settled || pool.cancelled) return "settled";

  const now = BigInt(Math.floor(Date.now() / 1000));
  // If before deadline, betting is live/open
  // If after deadline but not settled, it's in upcoming/waiting for results state
  if (now < pool.deadline) return "live";

  return "upcoming";
};
