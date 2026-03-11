import { useWeb3 } from "@/context/Web3Context";
import { Shield, Zap, Users, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const { connect, isConnected, isConnecting } = useWeb3();
  const navigate = useNavigate();

  const handleConnect = async () => {
    if (isConnected) {
      navigate("/dashboard");
    } else {
      await connect();
    }
  };

  const features = [
    { icon: Lock, title: "Dead Man's Switch", desc: "Automatic asset transfer after inactivity" },
    { icon: Users, title: "Nominee System", desc: "Register trusted beneficiaries on-chain" },
    { icon: Zap, title: "Heartbeat Proof", desc: "Simple liveness proof mechanism" },
  ];

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center px-4 grid-bg">
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 mb-8 glow-primary">
          <Shield className="h-10 w-10 text-primary" />
        </div>

        <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight mb-4">
          <span className="text-foreground">Death</span>
          <span className="text-primary text-glow">Switch</span>
          <span className="text-foreground"> Wallet</span>
        </h1>

        <p className="text-lg text-muted-foreground mb-10 max-w-lg mx-auto">
          Blockchain-powered digital inheritance. Protect your assets with an on-chain dead man's switch.
        </p>

        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-display font-bold text-lg glow-primary hover:brightness-110 transition-all disabled:opacity-50"
        >
          {isConnecting ? "Connecting..." : isConnected ? "Go to Dashboard →" : "Connect MetaMask"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 max-w-3xl w-full">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors">
            <Icon className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-display font-semibold text-foreground mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Landing;
