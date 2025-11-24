import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Lock, Loader2, ExternalLink } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAccount } from "wagmi";
import {
  usePoolData,
  usePlaceBet,
  parsePoolData,
  getMatchStatus,
} from "@/hooks/useSkylineDerby";
import { formatEther } from "viem";
import { Navbar } from "@/components/Navbar";

type Outcome = 0 | 1 | 2; // 0=Home, 1=Draw, 2=Away

const SEPOLIA_EXPLORER = "https://sepolia.etherscan.io";

const MatchDetails = () => {
  const navigate = useNavigate();
  const { matchId } = useParams<{ matchId: string }>();
  const { toast } = useToast();
  const { address, isConnected } = useAccount();

  const [outcome, setOutcome] = useState<Outcome>(0);

  // Fetch match data from contract
  const { data: poolData, isLoading: isLoadingPool, error: poolError } = usePoolData(matchId || "");
  const {
    placeBet,
    isPending,
    isEncrypting,
    isConfirming,
    isSuccess,
    error,
    hash,
  } = usePlaceBet();

  const pool = poolData ? parsePoolData(poolData, matchId) : null;

  console.log("[MatchDetails] Match ID:", matchId);
  console.log("[MatchDetails] Pool Data:", poolData);
  console.log("[MatchDetails] Is Loading:", isLoadingPool);
  console.log("[MatchDetails] Pool Error:", poolError);
  console.log("[MatchDetails] Parsed Pool:", pool);

  // Monitor transaction hash and show pending toast
  useEffect(() => {
    if (hash && !isSuccess && !error) {
      toast({
        title: "Transaction Submitted 📤",
        description: (
          <div className="space-y-2">
            <p>Your bet transaction has been submitted to the blockchain.</p>
            <a
              href={`${SEPOLIA_EXPLORER}/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-primary hover:underline"
            >
              View on Etherscan <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ),
      });
    }
  }, [hash, isSuccess, error, toast]);

  // Monitor transaction success
  useEffect(() => {
    if (isSuccess && hash) {
      toast({
        title: "Bet Placed Successfully! 🎉",
        description: (
          <div className="space-y-2">
            <p>Your encrypted bet has been confirmed on-chain.</p>
            <a
              href={`${SEPOLIA_EXPLORER}/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-primary hover:underline"
            >
              View on Etherscan <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ),
      });
      setTimeout(() => navigate("/my-bets"), 2000);
    }
  }, [isSuccess, hash, navigate, toast]);

  // Monitor transaction failure
  useEffect(() => {
    if (error) {
      const errorMessage = error.message || "Failed to place bet. Please try again.";

      toast({
        title: "Transaction Failed ❌",
        description: (
          <div className="space-y-2">
            <p className="text-sm">{errorMessage}</p>
            {hash && (
              <a
                href={`${SEPOLIA_EXPLORER}/tx/${hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-primary hover:underline"
              >
                View on Etherscan <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ),
        variant: "destructive",
      });
    }
  }, [error, hash, toast]);

  const outcomes = [
    { id: 0 as Outcome, icon: "🏠", label: "Home Win" },
    { id: 1 as Outcome, icon: "🤝", label: "Draw" },
    { id: 2 as Outcome, icon: "✈️", label: "Away Win" },
  ];

  const handleBet = async () => {
    if (!isConnected || !address) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to place a bet",
        variant: "destructive",
      });
      return;
    }

    if (!pool) {
      toast({
        title: "Match Data Not Loaded",
        description: "Please wait for match data to load",
        variant: "destructive",
      });
      return;
    }

    try {
      await placeBet(matchId!, outcome, pool.baseStake);
    } catch (err: any) {
      console.error("Bet error:", err);
      // Error will be handled by the error effect above
    }
  };

  if (poolError) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-4">❌</div>
          <h3 className="text-2xl font-bold mb-2 text-destructive">Failed to Load Match</h3>
          <p className="text-muted-foreground mb-4">
            {poolError?.message || "Could not fetch match data from blockchain"}
          </p>
          <p className="text-sm text-muted-foreground mb-6">Match ID: {matchId}</p>
          <Button onClick={() => navigate("/matches")} className="bg-primary hover:bg-primary/90">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Matches
          </Button>
        </div>
      </div>
    );
  }

  if (isLoadingPool || !pool) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading match data...</p>
          <p className="text-xs text-muted-foreground mt-2">Match ID: {matchId}</p>
        </div>
      </div>
    );
  }

  const totalBets = Number(pool.totalBets);
  const [homeBets, drawBets, awayBets] = pool.outcomeCounts.map(n => Number(n));

  const homePercentage = totalBets > 0 ? Math.round((homeBets / totalBets) * 100) : 33;
  const drawPercentage = totalBets > 0 ? Math.round((drawBets / totalBets) * 100) : 33;
  const awayPercentage = totalBets > 0 ? Math.round((awayBets / totalBets) * 100) : 34;

  const deadline = Number(pool.deadline);
  const now = Math.floor(Date.now() / 1000);
  const timeLeft = deadline - now;

  let lockTimeDisplay = "Locked";
  if (timeLeft > 0) {
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;
    lockTimeDisplay = `${hours}h ${minutes}m ${seconds}s`;
  }

  const status = getMatchStatus(pool);
  const canBet = status === "live" && !pool.cancelled && !pool.settled;

  return (
    <div className="min-h-screen bg-background py-12">
      <Navbar />
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <div className="relative container mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate("/matches")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Hall
        </button>

        {/* Match Header */}
        <div className="text-center mb-12 space-y-4">
          <div className="inline-block px-4 py-1 rounded-full bg-card border border-border text-sm text-muted-foreground mb-4">
            Skyline Derby
          </div>

          <h1 className="text-3xl md:text-5xl font-bold">
            🏆 {pool.homeTeam}{" "}
            <span className="text-muted-foreground">vs</span>{" "}
            {pool.awayTeam}
          </h1>

          <div className="text-xl md:text-2xl font-mono text-warning">
            {timeLeft > 0 ? `⏰ Locks in: ${lockTimeDisplay}` : "🔒 Betting Locked"}
          </div>

          {/* Stats Grid */}
          <div className="flex flex-wrap justify-center gap-8 pt-6">
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-1">
                Prize Pool
              </div>
              <div className="text-primary text-2xl md:text-3xl font-bold">
                {formatEther(pool.prizePool)} ETH
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-1">
                Total Bets
              </div>
              <div className="text-accent text-2xl md:text-3xl font-bold">
                {totalBets}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-1">
                Base Stake
              </div>
              <div className="text-foreground text-2xl md:text-3xl font-bold">
                {formatEther(pool.baseStake)} ETH
              </div>
            </div>
          </div>
        </div>

        {/* Distribution Chart */}
        <Card className="glass-card p-6 mb-8 max-w-3xl mx-auto">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            📊 Current Distribution
            <span className="text-sm text-muted-foreground font-normal">
              (Encrypted until reveal)
            </span>
          </h3>
          <div className="space-y-4">
            {[
              {
                label: "🏠 Home Win",
                percentage: homePercentage,
                count: homeBets,
                color: "bg-primary",
              },
              {
                label: "🤝 Draw",
                percentage: drawPercentage,
                count: drawBets,
                color: "bg-warning",
              },
              {
                label: "✈️ Away Win",
                percentage: awayPercentage,
                count: awayBets,
                color: "bg-accent",
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between mb-2 text-sm">
                  <span className="flex items-center gap-2">
                    {item.label}
                    <span className="text-muted-foreground">
                      ({item.count} bets)
                    </span>
                  </span>
                  <span className="font-bold">{item.percentage}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
                  <div
                    className={`${item.color} h-3 rounded-full transition-all duration-1000 ease-out`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Bet Form */}
        <div className="max-w-2xl mx-auto">
          <Card className="glass-card p-8">
            <h3 className="text-2xl font-bold mb-6">🎯 Place Your Bet</h3>

            {!canBet && (
              <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-center">
                <p className="text-destructive font-medium">
                  {pool.settled ? "This match has been settled" :
                   pool.cancelled ? "This match has been cancelled" :
                   "Betting is closed for this match"}
                </p>
              </div>
            )}

            {!isConnected && (
              <div className="mb-6 p-4 rounded-xl bg-warning/10 border border-warning/30 text-center">
                <p className="text-warning font-medium">
                  Please connect your wallet to place a bet
                </p>
              </div>
            )}

            {/* Transaction Status */}
            {hash && (isConfirming || isSuccess) && (
              <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/30">
                <div className="flex items-start gap-3">
                  {isConfirming && <Loader2 className="w-5 h-5 animate-spin text-primary mt-0.5" />}
                  {isSuccess && <span className="text-2xl">✅</span>}
                  <div className="flex-1">
                    <p className="font-medium text-foreground mb-1">
                      {isConfirming ? "Confirming Transaction..." : "Transaction Confirmed!"}
                    </p>
                    <a
                      href={`${SEPOLIA_EXPLORER}/tx/${hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      View on Sepolia Etherscan <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Outcome Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-3">
                Select Outcome:
              </label>
              <div className="grid grid-cols-3 gap-4">
                {outcomes.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setOutcome(option.id)}
                    disabled={!canBet || !isConnected || isPending || isEncrypting || isConfirming}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      outcome === option.id
                        ? "border-primary bg-primary/10 shadow-lg shadow-primary/20"
                        : "border-border hover:border-border/50 bg-card"
                    } ${(!canBet || !isConnected || isPending || isEncrypting || isConfirming) ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <div className="text-4xl mb-2">{option.icon}</div>
                    <div className="font-medium text-sm">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Stake Display */}
            <div className="mb-6 p-4 rounded-xl bg-card border border-border">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Stake Required:</span>
                <span className="text-2xl font-bold text-primary">
                  {formatEther(pool.baseStake)} ETH
                </span>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                Fixed stake amount for this match
              </div>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleBet}
              disabled={!canBet || !isConnected || isPending || isEncrypting || isConfirming}
              className="w-full py-6 bg-primary hover:bg-primary/90 text-primary-foreground
                shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200 text-lg font-bold"
            >
              {isEncrypting ? (
                <span className="flex items-center justify-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Encrypting your bet with FHE...
                </span>
              ) : isConfirming ? (
                <span className="flex items-center justify-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Confirming transaction...
                </span>
              ) : isPending ? (
                <span className="flex items-center justify-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Waiting for approval...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-3">
                  <Lock className="w-5 h-5" />
                  ENCRYPT & BET
                </span>
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground mt-4">
              🔒 Your choice stays encrypted on-chain until reveal phase
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MatchDetails;
