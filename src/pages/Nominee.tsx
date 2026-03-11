import { useWeb3 } from "@/context/Web3Context";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { UserPlus } from "lucide-react";

const Nominee = () => {
  const { contract, isConnected, isCorrectNetwork } = useWeb3();
  const [nomineeAddr, setNomineeAddr] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isConnected) return <Gate message="Connect your wallet to register a nominee." />;
  if (!isCorrectNetwork) return <Gate message="Please switch to Localhost:8545 network." />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contract || !nomineeAddr) return;

    if (!/^0x[a-fA-F0-9]{40}$/.test(nomineeAddr)) {
      toast({ title: "Invalid Address", description: "Please enter a valid Ethereum address.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const tx = await contract.setNominee(nomineeAddr);
      toast({ title: "Transaction Sent", description: "Registering nominee..." });
      await tx.wait();
      toast({ title: "Nominee Registered ✓", description: `${nomineeAddr.slice(0, 8)}...${nomineeAddr.slice(-6)}` });
      setNomineeAddr("");
    } catch (err: any) {
      toast({ title: "Transaction Failed", description: err?.reason || err?.message || "Unknown error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-xl">
      <div className="flex items-center gap-3 mb-8">
        <UserPlus className="h-6 w-6 text-primary" />
        <h1 className="font-display text-2xl font-bold text-foreground">Register Nominee</h1>
      </div>

      <div className="p-6 rounded-xl bg-card border border-border">
        <p className="text-sm text-muted-foreground mb-6">
          Set the wallet address that can claim your assets if you become inactive.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Nominee Address</label>
            <input
              type="text"
              placeholder="0x..."
              value={nomineeAddr}
              onChange={(e) => setNomineeAddr(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-mono text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !nomineeAddr}
            className="w-full px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all hover:brightness-110 disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register Nominee"}
          </button>
        </form>
      </div>
    </div>
  );
};

const Gate = ({ message }: { message: string }) => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <p className="text-muted-foreground text-lg">{message}</p>
  </div>
);

export default Nominee;
