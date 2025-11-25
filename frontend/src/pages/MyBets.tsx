import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, TrendingUp, Clock, Target, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { useAccount } from "wagmi";
import { usePoolIds, usePoolData, useBetInfo, parsePoolData } from "@/hooks/useSkylineDerby";
import { formatEther } from "viem";
import { useState, useEffect } from "react";

const MyBets = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const { data: poolIds, isLoading: isLoadingIds } = usePoolIds();

  const [userBets, setUserBets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const outcomeIcons = ["🏠", "🤝", "✈️"];
  const outcomeNames = ["Home Win", "Draw", "Away Win"];

  const statusConfig = {
    won: {
      icon: "✅",
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/30",
    },
    lost: {
      icon: "❌",
      color: "text-destructive",
      bg: "bg-destructive/10",
      border: "border-destructive/30",
    },
    pending: {
      icon: "⏳",
      color: "text-warning",
      bg: "bg-warning/10",
      border: "border-warning/30",
    },
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background py-12">
        <Navbar />
        <div className="container mx-auto px-4">
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔐</div>
            <h3 className="text-2xl font-bold mb-2">Connect Your Wallet</h3>
            <p className="text-muted-foreground mb-6">
              Please connect your wallet to view your betting history
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoadingIds) {
    return (
      <div className="min-h-screen bg-background py-12">
        <Navbar />
        <div className="container mx-auto px-4">
          <div className="text-center py-20">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading your bets...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <Navbar />
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            My Betting History
          </h1>
          <p className="text-muted-foreground">
            Your encrypted bets will be revealed after match settlement
          </p>
        </div>

        {/* FHE Privacy Notice */}
        <Card className="glass-card p-6 mb-12 max-w-4xl mx-auto border-primary/30">
          <div className="flex items-start gap-4">
            <div className="text-3xl">🔒</div>
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-2">Fully Homomorphic Encryption (FHE)</h3>
              <p className="text-sm text-muted-foreground">
                Your bet choices are encrypted on-chain using FHE technology from Zama.
                This means your predictions remain completely private until the match is settled.
                No one, including the contract owner, can see what you bet on until the reveal phase.
              </p>
            </div>
          </div>
        </Card>

        {/* Coming Soon Message */}
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🚧</div>
          <h3 className="text-2xl font-bold mb-2">Detailed History Coming Soon</h3>
          <p className="text-muted-foreground mb-6">
            Due to FHE encryption, bet details are only revealed after settlement. <br/>
            We're working on a complete betting history view that will show your settled bets.
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => navigate("/matches")}
              className="bg-primary hover:bg-primary/90"
            >
              Browse Matches
            </Button>
            <Button
              onClick={() => navigate("/")}
              variant="outline"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyBets;
