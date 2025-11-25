import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { useNavigate } from "react-router-dom";
import { Shield, Lock, Users, Zap, Trophy, Eye, CheckCircle } from "lucide-react";

const Learn = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Learn About Skyline Derby
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience the future of sports prediction with fully encrypted betting powered by FHE technology
          </p>
        </div>

        {/* Demo Video Section */}
        <Card className="glass-card p-8 mb-12 max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold mb-6 text-center">Watch Demo</h2>
          <div className="aspect-video w-full rounded-lg overflow-hidden bg-black/50">
            <video
              controls
              className="w-full h-full"
              poster="/video-poster.jpg"
            >
              <source src="/test-bet.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <p className="text-sm text-muted-foreground text-center mt-4">
            See how easy it is to place encrypted bets and claim your winnings
          </p>
        </Card>

        {/* Why FHE Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Why Fully Homomorphic Encryption?</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Complete Privacy</h3>
                  <p className="text-sm text-muted-foreground">
                    Your bet choices remain completely encrypted on-chain. No one can see what you predicted until settlement.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-accent/10">
                  <Shield className="w-6 h-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Fair Play</h3>
                  <p className="text-sm text-muted-foreground">
                    Prevents frontrunning and manipulation. Results cannot be influenced by seeing others' predictions.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-warning/10">
                  <Eye className="w-6 h-6 text-warning" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Transparent Settlement</h3>
                  <p className="text-sm text-muted-foreground">
                    After the match ends, all predictions are revealed cryptographically. Winners are determined fairly.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="glass-card p-6 border-primary/30">
            <div className="flex items-start gap-4">
              <div className="text-4xl">🔒</div>
              <div>
                <h3 className="text-xl font-bold mb-3">Powered by Zama fhEVM</h3>
                <p className="text-muted-foreground mb-4">
                  Skyline Derby uses Zama's Fully Homomorphic Encryption (FHE) technology to encrypt your predictions directly on the blockchain.
                  This means your bets are processed and stored in encrypted form, ensuring absolute privacy while maintaining the transparency
                  and security of blockchain technology.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full text-xs bg-primary/20 text-primary">
                    On-chain Encryption
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs bg-accent/20 text-accent">
                    Privacy-Preserving
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs bg-warning/20 text-warning">
                    Verifiable Results
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* How to Play Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">How to Play</h2>

          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-xl font-bold">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-2">Connect Your Wallet</h3>
                  <p className="text-muted-foreground">
                    Connect your Web3 wallet (MetaMask, WalletConnect, etc.) to the Sepolia testnet.
                    Make sure you have some test ETH for placing bets.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-xl font-bold">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-2">Browse Matches</h3>
                  <p className="text-muted-foreground mb-3">
                    Check out available matches in the Match Hall. You'll see:
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      Current betting distribution
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      Prize pool amount
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      Time remaining until betting closes
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-xl font-bold">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-2">Place Your Encrypted Bet</h3>
                  <p className="text-muted-foreground mb-3">
                    Choose your prediction (Home Win, Draw, or Away Win). Your choice will be:
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-primary" />
                      Encrypted using FHE before being sent to the blockchain
                    </li>
                    <li className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-primary" />
                      Completely private - no one can see your prediction
                    </li>
                    <li className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-primary" />
                      Stored on-chain in encrypted form
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-xl font-bold">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-2">Wait for Match Settlement</h3>
                  <p className="text-muted-foreground">
                    After betting closes, the pool creator will settle the match with the actual result.
                    All encrypted predictions will be revealed, and the winning outcome will be determined by majority vote.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-xl font-bold">
                  5
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-2">Claim Your Prize</h3>
                  <p className="text-muted-foreground">
                    If you predicted correctly, claim your share of the prize pool!
                    The total pool is split equally among all winners.
                  </p>
                  <div className="mt-4 p-4 rounded-lg bg-primary/10 border border-primary/30">
                    <p className="text-sm font-semibold text-primary">
                      💰 Winner Takes All: The prize pool is distributed equally among all participants who predicted the winning outcome
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Key Features</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <Zap className="w-8 h-8 text-primary flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-lg mb-2">Instant Betting</h3>
                  <p className="text-sm text-muted-foreground">
                    Place your bets instantly with just a few clicks. The encryption happens automatically in the background.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <Users className="w-8 h-8 text-accent flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-lg mb-2">Community Driven</h3>
                  <p className="text-sm text-muted-foreground">
                    The winning outcome is determined by the majority of predictions, ensuring decentralized decision-making.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <Trophy className="w-8 h-8 text-warning flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-lg mb-2">Fair Rewards</h3>
                  <p className="text-sm text-muted-foreground">
                    Winners share the prize pool equally. No house edge, no hidden fees - just fair distribution.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-start gap-4">
                <Shield className="w-8 h-8 text-primary flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-lg mb-2">Secure & Transparent</h3>
                  <p className="text-sm text-muted-foreground">
                    All operations are on-chain and verifiable. Smart contracts ensure automatic and fair prize distribution.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* CTA Section */}
        <Card className="glass-card p-12 text-center max-w-4xl mx-auto border-primary/30">
          <h2 className="text-3xl font-bold mb-4">Ready to Start?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join the future of sports prediction with privacy-preserving technology
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              size="lg"
              onClick={() => navigate("/matches")}
              className="bg-primary hover:bg-primary/90 px-8"
            >
              <Trophy className="w-5 h-5 mr-2" />
              Browse Matches
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => window.open("https://docs.zama.ai/", "_blank")}
            >
              Learn More About FHE
            </Button>
          </div>
        </Card>

        {/* Footer Note */}
        <div className="text-center mt-12 text-sm text-muted-foreground">
          <p>
            Currently running on Sepolia Testnet • Powered by Zama fhEVM v0.9.1
          </p>
        </div>
      </div>
    </div>
  );
};

export default Learn;
