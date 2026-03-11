import { useWeb3 } from "@/context/Web3Context";
import { useEffect, useState, useCallback } from "react";
import { toast } from "@/hooks/use-toast";
import { Activity, User, Clock, Timer } from "lucide-react";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

const Dashboard = () => {
  const { contract, address, isConnected, isCorrectNetwork } = useWeb3();
  const [owner, setOwner] = useState("");
  const [nominee, setNominee] = useState("");
  const [lastActive, setLastActive] = useState<number>(0);
  const [inactivityPeriod, setInactivityPeriod] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const fetchData = useCallback(async () => {
    if (!contract) return;
    setFetching(true);
    try {
      const [o, n, la, ip] = await Promise.all([
        contract.owner(),
        contract.nominee(),
        contract.lastActive(),
        contract.inactivityPeriod(),
      ]);
      setOwner(o);
      setNominee(n);
      setLastActive(Number(la));
      setInactivityPeriod(Number(ip));
    } catch {
      // contract may not be deployed
    } finally {
      setFetching(false);
    }
  }, [contract]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const sendHeartbeat = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const tx = await contract.heartbeat();
      toast({ title: "Transaction Sent", description: "Waiting for confirmation..." });
      await tx.wait();
      toast({ title: "Heartbeat Sent ✓", description: "Your liveness has been recorded on-chain." });
      fetchData();
    } catch (err: any) {
      toast({ title: "Transaction Failed", description: err?.reason || err?.message || "Unknown error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return <GateMessage message="Connect your wallet to view the dashboard." />;
  }
  if (!isCorrectNetwork) {
    return <GateMessage message="Please switch to Localhost:8545 network." />;
  }

  const formatTime = (ts: number) => ts === 0 ? "Never" : new Date(ts * 1000).toLocaleString();
  const formatDuration = (s: number) => {
    if (s === 0) return "Not set";
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m ${s % 60}s`;
  };

  const stats = [
    { icon: User, label: "Owner", value: owner ? `${owner.slice(0, 8)}...${owner.slice(-6)}` : "—", mono: true },
    { icon: User, label: "Nominee", value: nominee && nominee !== ZERO_ADDRESS ? `${nominee.slice(0, 8)}...${nominee.slice(-6)}` : "Not set", mono: true },
    { icon: Clock, label: "Last Active", value: formatTime(lastActive), mono: false },
    { icon: Timer, label: "Inactivity Period", value: formatDuration(inactivityPeriod), mono: false },
  ];

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <Activity className="h-6 w-6 text-primary" />
        <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
      </div>

      {fetching ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-28 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {stats.map(({ icon: Icon, label, value, mono }) => (
            <div key={label} className="p-5 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Icon className="h-4 w-4" />
                <span className="text-sm">{label}</span>
              </div>
              <p className={`text-foreground font-semibold ${mono ? "font-mono text-sm" : ""}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="p-6 rounded-xl bg-card border border-primary/20 glow-primary">
        <h2 className="font-display font-semibold text-foreground mb-2">Liveness Proof</h2>
        <p className="text-sm text-muted-foreground mb-4">Send a heartbeat to prove you're still active and reset the inactivity timer.</p>
        <button
          onClick={sendHeartbeat}
          disabled={loading || address.toLowerCase() !== owner.toLowerCase()}
          className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all hover:brightness-110 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Heartbeat"}
        </button>
        {owner && address.toLowerCase() !== owner.toLowerCase() && (
          <p className="text-xs text-destructive mt-2">Only the contract owner can send heartbeats.</p>
        )}
      </div>
    </div>
  );
};

const GateMessage = ({ message }: { message: string }) => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <p className="text-muted-foreground text-lg">{message}</p>
  </div>
);

export default Dashboard;
