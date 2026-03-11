import { Link, useLocation } from "react-router-dom";
import { useWeb3 } from "@/context/Web3Context";
import { Shield, Activity, UserPlus, Gift } from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: Activity },
  { to: "/nominee", label: "Nominee", icon: UserPlus },
  { to: "/claim", label: "Claim", icon: Gift },
];

const Navbar = () => {
  const { address, isConnected, isCorrectNetwork, connect, disconnect, isConnecting } = useWeb3();
  const location = useLocation();

  return (
    <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <Shield className="h-6 w-6 text-primary" />
          <span className="font-display font-bold text-lg text-foreground">DeathSwitch</span>
        </Link>

        {isConnected && (
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === to
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3">
          {isConnected && (
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isCorrectNetwork ? "bg-primary animate-pulse-glow" : "bg-destructive"}`} />
              <span className="text-xs font-mono text-muted-foreground hidden sm:inline">
                {address.slice(0, 6)}...{address.slice(-4)}
              </span>
            </div>
          )}
          <button
            onClick={isConnected ? disconnect : connect}
            disabled={isConnecting}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              isConnected
                ? "bg-secondary text-secondary-foreground hover:bg-destructive/20 hover:text-destructive"
                : "bg-primary text-primary-foreground glow-primary hover:brightness-110"
            }`}
          >
            {isConnecting ? "Connecting..." : isConnected ? "Disconnect" : "Connect Wallet"}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
