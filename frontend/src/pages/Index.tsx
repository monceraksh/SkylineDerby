import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trophy, Shield, Zap, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";

const Index = () => {
  const navigate = useNavigate();

  const featuredMatches = [
    {
      id: 1,
      home: "Manchester United",
      away: "Manchester City",
      league: "Premier League",
      time: "2h 34m",
      pool: "2.5",
      bets: 124,
      live: true,
    },
    {
      id: 2,
      home: "Real Madrid",
      away: "Barcelona",
      league: "La Liga",
      time: "4h 12m",
      pool: "1.8",
      bets: 89,
      live: false,
    },
    {
      id: 3,
      home: "Arsenal",
      away: "Chelsea",
      league: "Premier League",
      time: "6h 45m",
      pool: "1.2",
      bets: 67,
      live: false,
    },
  ];

  const stats = [
    { icon: Trophy, label: "Total Pools", value: "47", color: "text-accent" },
    { icon: Zap, label: "Active Bets", value: "1,234", color: "text-warning" },
    { icon: Shield, label: "Prize Pool", value: "12.5 ETH", color: "text-primary" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div className="container relative mx-auto px-4 py-24 md:py-32">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Logo & Title */}
            <div className="space-y-4 animate-fade-in">
              <div className="inline-block">
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                  <span className="text-foreground">Skyline</span>
                  <span className="text-gradient"> Derby</span>
                </h1>
              </div>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
                Privacy-First Sports Betting Platform
              </p>
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                Your bets stay encrypted on-chain until reveal
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 group"
                onClick={() => navigate("/matches")}
              >
                Explore Matches
                <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-border hover:bg-secondary"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b border-border bg-card/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <Card
                key={stat.label}
                className="glass-card p-6 text-center hover:border-primary/30 transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <stat.icon className={`w-10 h-10 mx-auto mb-3 ${stat.color}`} />
                <div className={`text-3xl font-bold mb-1 ${stat.color}`}>
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Hot Matches Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              🔥 Hot Matches
            </h2>
            <p className="text-muted-foreground">
              Jump into the action with live and upcoming matches
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {featuredMatches.map((match, index) => (
              <Card
                key={match.id}
                className="glass-card overflow-hidden group cursor-pointer hover:border-primary/50 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => navigate(`/match/${match.id}`)}
              >
                <div className="p-6 space-y-4">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between">
                    {match.live ? (
                      <span className="flex items-center gap-2 text-sm font-medium text-destructive">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
                        </span>
                        LIVE
                      </span>
                    ) : (
                      <span className="text-sm text-warning font-medium">
                        ⏰ {match.time}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {match.league}
                    </span>
                  </div>

                  {/* Teams */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-lg font-bold">
                      <span className="truncate">{match.home}</span>
                      <span className="text-muted-foreground mx-2">vs</span>
                      <span className="truncate">{match.away}</span>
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
                  <Button
                    className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/30 group-hover:border-primary/50 transition-all"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    BET NOW
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              size="lg"
              variant="outline"
              className="border-border hover:bg-secondary"
              onClick={() => navigate("/matches")}
            >
              View All Matches
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 border-t border-border bg-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-3">
                Why Skyline Derby?
              </h2>
              <p className="text-muted-foreground">
                Built on cutting-edge privacy technology
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Fully Encrypted</h3>
                <p className="text-sm text-muted-foreground">
                  Your bets are encrypted on-chain until the reveal phase. No one can see your choices.
                </p>
              </div>

              <div className="text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center">
                  <Zap className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-bold">Instant Settlement</h3>
                <p className="text-sm text-muted-foreground">
                  Automated prize distribution ensures you get paid instantly when you win.
                </p>
              </div>

              <div className="text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-warning/10 border border-warning/30 flex items-center justify-center">
                  <Trophy className="w-8 h-8 text-warning" />
                </div>
                <h3 className="text-xl font-bold">Fair & Transparent</h3>
                <p className="text-sm text-muted-foreground">
                  All results are verifiable on-chain. No manipulation, no house edge.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
