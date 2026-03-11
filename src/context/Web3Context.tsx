import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { BrowserProvider, Contract, JsonRpcSigner } from "ethers";
import { DEATH_SWITCH_ABI, CONTRACT_ADDRESS, LOCALHOST_CHAIN_ID } from "@/config/contract";
import { toast } from "@/hooks/use-toast";

interface Web3State {
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  address: string;
  contract: Contract | null;
  chainId: number | null;
  isConnected: boolean;
  isCorrectNetwork: boolean;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const Web3Context = createContext<Web3State>({
  provider: null,
  signer: null,
  address: "",
  contract: null,
  chainId: null,
  isConnected: false,
  isCorrectNetwork: false,
  isConnecting: false,
  connect: async () => {},
  disconnect: () => {},
});

export const useWeb3 = () => useContext(Web3Context);

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [address, setAddress] = useState("");
  const [contract, setContract] = useState<Contract | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const isConnected = !!address;
  const isCorrectNetwork = chainId === LOCALHOST_CHAIN_ID;

  const initContract = useCallback((signer: JsonRpcSigner) => {
    const c = new Contract(CONTRACT_ADDRESS, DEATH_SWITCH_ABI, signer);
    setContract(c);
    return c;
  }, []);

  const connect = useCallback(async () => {
    if (typeof window.ethereum === "undefined") {
      toast({ title: "MetaMask not found", description: "Please install MetaMask to use this dApp.", variant: "destructive" });
      return;
    }
    setIsConnecting(true);
    try {
      const p = new BrowserProvider(window.ethereum);
      await p.send("eth_requestAccounts", []);
      const s = await p.getSigner();
      const addr = await s.getAddress();
      const network = await p.getNetwork();
      const cId = Number(network.chainId);

      setProvider(p);
      setSigner(s);
      setAddress(addr);
      setChainId(cId);
      initContract(s);

      if (cId !== LOCALHOST_CHAIN_ID) {
        toast({ title: "Wrong Network", description: "Please switch to Localhost:8545 (Chain ID 31337)", variant: "destructive" });
      } else {
        toast({ title: "Wallet Connected", description: `${addr.slice(0, 6)}...${addr.slice(-4)}` });
      }
    } catch (err: any) {
      toast({ title: "Connection Failed", description: err?.message || "Could not connect wallet", variant: "destructive" });
    } finally {
      setIsConnecting(false);
    }
  }, [initContract]);

  const disconnect = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setAddress("");
    setContract(null);
    setChainId(null);
  }, []);

  useEffect(() => {
  const eth = (window as any).ethereum;
  if (!eth) return;

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      setAddress("");
      setSigner(null);
      setContract(null);
    } else {
      setAddress(accounts[0]);
      if (provider) {
        provider.getSigner().then((s) => {
          setSigner(s);
          initContract(s);
        });
      }
    }
  };

  eth.on("accountsChanged", handleAccountsChanged);

  return () => {
    eth.removeListener("accountsChanged", handleAccountsChanged);
  };
}, [provider, initContract]);


  return (
    <Web3Context.Provider value={{ provider, signer, address, contract, chainId, isConnected, isCorrectNetwork, isConnecting, connect, disconnect }}>
      {children}
    </Web3Context.Provider>
  );
};
