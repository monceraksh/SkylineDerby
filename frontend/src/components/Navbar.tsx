import { ConnectButton } from "@rainbow-me/rainbowkit";
import { NavLink } from "./NavLink";
import { Trophy } from "lucide-react";

export const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center space-x-2 font-bold text-xl">
            <Trophy className="h-6 w-6 text-primary" />
            <span className="text-foreground">Skyline</span>
            <span className="text-gradient">Derby</span>
          </NavLink>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <NavLink to="/matches">Matches</NavLink>
            <NavLink to="/my-bets">My Bets</NavLink>
            <NavLink to="/learn">Learn</NavLink>
          </div>

          {/* Wallet Connect */}
          <div className="flex items-center space-x-4">
            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  );
};
