import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Zap, Clock, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { usePoolIds, parsePoolData, getMatchStatus } from "@/hooks/useSkylineDerby";
import { useReadContract } from "wagmi";
import { SKYLINE_DERBY_ADDRESS, SKYLINE_DERBY_ABI } from "@/constants/contracts";
import { formatEther } from "viem";

type MatchStatus = "live" | "upcoming" | "settled";

const Matches = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<MatchStatus>("live");
  const [searchQuery, setSearchQuery] = useState("");

  // Get all pool IDs from contract
  const { data: poolIds, isLoading: isLoadingIds } = usePoolIds();

  // Get pool data for first pool (for now, we'll improve this)
  const matchId1 = (poolIds as string[])?.[0];
  const matchId2 = (poolIds as string[])?.[1];
  const matchId3 = (poolIds as string[])?.[2];
  const matchId4 = (poolIds as string[])?.[3];
  const matchId5 = (poolIds as string[])?.[4];

  const { data: poolData1 } = useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "getReplicaPool",
    args: [matchId1 || ""],
    query: { enabled: !!matchId1 },
  });

  const { data: poolData2 } = useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "getReplicaPool",
    args: [matchId2 || ""],
    query: { enabled: !!matchId2 },
  });

  const { data: poolData3 } = useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "getReplicaPool",
    args: [matchId3 || ""],
    query: { enabled: !!matchId3 },
  });

  const { data: poolData4 } = useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "getReplicaPool",
    args: [matchId4 || ""],
    query: { enabled: !!matchId4 },
  });

  const { data: poolData5 } = useReadContract({
    address: SKYLINE_DERBY_ADDRESS,
    abi: SKYLINE_DERBY_ABI,
    functionName: "getReplicaPool",
    args: [matchId5 || ""],
    query: { enabled: !!matchId5 },
  });

  // Combine all pool data
  const pools = [
    { matchId: matchId1, data: poolData1 },
    { matchId: matchId2, data: poolData2 },
    { matchId: matchId3, data: poolData3 },
    { matchId: matchId4, data: poolData4 },
    { matchId: matchId5, data: poolData5 },
  ].filter(pool => pool.matchId && pool.data);

  const allMatches = pools
    .filter(pool => pool.data)
    .map(pool => {
      const parsed = parsePoolData(pool.data, pool.matchId);
      if (!parsed) return null;

      const status = getMatchStatus(parsed);
      const totalBets = Number(parsed.totalBets);

      // Safety check for outcomeCounts
      const outcomeCounts = parsed.outcomeCounts || [0n, 0n, 0n];
      const [homeBets, drawBets, awayBets] = outcomeCounts.map(n => Number(n));

      const homePercentage = totalBets > 0 ? Math.round((homeBets / totalBets) * 100) : 33;
      const drawPercentage = totalBets > 0 ? Math.round((drawBets / totalBets) * 100) : 33;
      const awayPercentage = totalBets > 0 ? Math.round((awayBets / totalBets) * 100) : 34;

      const deadline = Number(parsed.deadline);
      const now = Math.floor(Date.now() / 1000);
      const timeLeft = deadline - now;

      let timeDisplay = "Locked";
      if (timeLeft > 0) {
        const hours = Math.floor(timeLeft / 3600);
        const minutes = Math.floor((timeLeft % 3600) / 60);
        timeDisplay = `${hours}h ${minutes}m`;
      }

      const match = {
        id: pool.matchId,
        matchId: pool.matchId,
        home: parsed.homeTeam,
        away: parsed.awayTeam,
        league: "Skyline Derby",
        time: timeDisplay,
        pool: formatEther(parsed.prizePool),
        bets: totalBets,
        status,
        homePercentage,
        drawPercentage,
        awayPercentage,
        settled: parsed.settled,
        cancelled: parsed.cancelled,
        winningOutcome: parsed.winningOutcome,
      };
      console.log("[Matches] Pool matchId:", pool.matchId);
      console.log("[Matches] Match status:", status);
      console.log("[Matches] Created match object:", match);
      return match;
    })
    .filter(m => m !== null);

  const filteredMatches = allMatches.filter((match) => {
    const matchesFilter = match.status === filter;
    const matchesSearch =
      searchQuery === "" ||
      match.home.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.away.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (isLoadingIds) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading matches from blockchain...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            🏟️ Match Hall
          </h1>
          <p className="text-muted-foreground">
            Browse and bet on live and upcoming matches
          </p>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <Tabs
            value={filter}
            onValueChange={(value) => setFilter(value as MatchStatus)}
            className="flex-1"
          >
            <TabsList className="grid w-full md:w-auto grid-cols-3 bg-card border border-border">
              <TabsTrigger value="live" className="data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive">
                🔴 Live
              </TabsTrigger>
              <TabsTrigger value="upcoming" className="data-[state=active]:bg-warning/20 data-[state=active]:text-warning">
                🟡 Upcoming
              </TabsTrigger>
              <TabsTrigger value="settled" className="data-[state=active]:bg-muted">
                ⚪ Settled
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative flex-1 md:max-w-xs">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search matches..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card border-border"
            />
          </div>
        </div>

        {/* Match Grid */}
        {filteredMatches.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold mb-2">No matches found</h3>
            <p className="text-muted-foreground">
              {poolIds && poolIds.length === 0
                ? "No matches available yet. Check back soon!"
                : "Try adjusting your filters or search query"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMatches.map((match, index) => (
              <Card
                key={match.id}
                className="glass-card overflow-hidden group cursor-pointer hover:border-primary/50 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
                onClick={() => navigate(`/match/${match.matchId}`)}
              >
                <div className="p-6 space-y-4">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between">
                    {match.status === "live" ? (
                      <span className="flex items-center gap-2 text-sm font-medium text-destructive">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
                        </span>
                        LIVE
                      </span>
                    ) : match.status === "upcoming" ? (
                      <span className="flex items-center gap-2 text-sm text-warning font-medium">
                        <Clock className="w-3 h-3" />
                        {match.time}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground font-medium">
                        SETTLED
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {match.league}
                    </span>
                  </div>

                  {/* Teams */}
                  <div className="space-y-2">
                    <div className="text-center space-y-1">
                      <div className="text-lg font-bold">{match.home}</div>
                      <div className="text-sm text-muted-foreground">vs</div>
                      <div className="text-lg font-bold">{match.away}</div>
                    </div>
                  </div>

                  {/* Distribution */}
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground">
                      Current Distribution
                    </div>
                    <div className="flex gap-1 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-primary transition-all duration-500"
                        style={{ width: `${match.homePercentage}%` }}
                      />
                      <div
                        className="bg-warning transition-all duration-500"
                        style={{ width: `${match.drawPercentage}%` }}
                      />
                      <div
                        className="bg-accent transition-all duration-500"
                        style={{ width: `${match.awayPercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{match.homePercentage}%</span>
                      <span>{match.drawPercentage}%</span>
                      <span>{match.awayPercentage}%</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Prize Pool
                      </div>
                      <div className="text-primary font-bold text-lg">
                        {match.pool} ETH
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Total Bets
                      </div>
                      <div className="text-accent font-bold text-lg">
                        {match.bets}
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  {match.status !== "settled" && !match.cancelled && (
                    <Button
                      className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/30 group-hover:border-primary/50 transition-all"
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      BET NOW
                    </Button>
                  )}

                  {match.status === "settled" && (
                    <div className="text-center py-2 text-sm text-muted-foreground">
                      Winner:{" "}
                      <span className="font-bold text-primary">
                        {match.winningOutcome === 0
                          ? match.home
                          : match.winningOutcome === 2
                          ? match.away
                          : "Draw"}
                      </span>
                    </div>
                  )}

                  {match.cancelled && (
                    <div className="text-center py-2 text-sm text-destructive font-medium">
                      ⚠️ Cancelled
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Matches;
