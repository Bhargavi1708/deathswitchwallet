import { useWeb3 } from "@/context/Web3Context";
import { CONTRACT_ADDRESS, LOCALHOST_CHAIN_ID } from "@/config/contract";
import { Shield } from "lucide-react";

const Footer = () => {
  const { chainId, isConnected } = useWeb3();

  return (
    <footer className="border-t border-border bg-card/50 py-6 mt-auto">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary/50" />
          <span className="font-mono">Contract: {CONTRACT_ADDRESS.slice(0, 10)}...{CONTRACT_ADDRESS.slice(-6)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${isConnected && chainId === LOCALHOST_CHAIN_ID ? "bg-primary" : "bg-muted-foreground"}`} />
          <span>
            {isConnected
              ? chainId === LOCALHOST_CHAIN_ID
                ? "Localhost:8545 (Chain 31337)"
                : `Wrong Network (Chain ${chainId})`
              : "Not Connected"}
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
