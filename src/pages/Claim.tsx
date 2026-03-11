import { useWeb3 } from "@/context/Web3Context";
import { useEffect, useState, useCallback } from "react";
import { toast } from "@/hooks/use-toast";
import { Gift, CheckCircle, XCircle } from "lucide-react";

const Claim = () => {
  const { contract, address, isConnected, isCorrectNetwork } = useWeb3();
  const [canClaim, setCanClaim] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const checkEligibility = useCallback(async () => {
    if (!contract) return;
    setChecking(true);
    try {
      const result = await contract.canClaim();
      setCanClaim(result);
    } catch {
      setCanClaim(false);
    } finally {
      setChecking(false);
    }
  }, [contract]);

  useEffect(() => { checkEligibility(); }, [checkEligibility]);

  if (!isConnected) return <Gate message="Connect your wallet to check claim eligibility." />;
  if (!isCorrectNetwork) return <Gate message="Please switch to Localhost:8545 network." />;

  const handleClaim = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const tx = await contract.claim();
      toast({ title: "Transaction Sent", description: "Claiming assets..." });
      await tx.wait();
      toast({ title: "Assets Claimed ✓", description: "The contract assets have been transferred to you." });
      checkEligibility();
    } catch (err: any) {
      toast({ title: "Claim Failed", description: err?.reason || err?.message || "Unknown error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-xl">
      <div className="flex items-center gap-3 mb-8">
        <Gift className="h-6 w-6 text-primary" />
        <h1 className="font-display text-2xl font-bold text-foreground">Claim Assets</h1>
      </div>

      <div className="p-6 rounded-xl bg-card border border-border">
        <div className="flex items-center gap-3 mb-6">
          {checking ? (
            <div className="h-10 w-10 rounded-full bg-secondary animate-pulse" />
          ) : canClaim ? (
            <CheckCircle className="h-10 w-10 text-primary" />
          ) : (
            <XCircle className="h-10 w-10 text-destructive" />
          )}
          <div>
            <h2 className="font-display font-semibold text-foreground">
              {checking ? "Checking..." : canClaim ? "Eligible to Claim" : "Not Eligible"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {checking
                ? "Verifying on-chain status..."
                : canClaim
                  ? "The owner has been inactive. You can claim the assets."
                  : "The inactivity period has not passed or you are not the nominee."}
            </p>
          </div>
        </div>

        <button
          onClick={handleClaim}
          disabled={loading || !canClaim || checking}
          className="w-full px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all hover:brightness-110 disabled:opacity-50"
        >
          {loading ? "Claiming..." : "Claim Assets"}
        </button>
      </div>
    </div>
  );
};

const Gate = ({ message }: { message: string }) => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <p className="text-muted-foreground text-lg">{message}</p>
  </div>
);

export default Claim;
