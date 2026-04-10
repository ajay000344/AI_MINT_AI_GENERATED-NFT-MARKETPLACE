import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { BrowserProvider, formatEther } from 'ethers';
import { useToast } from '@/hooks/use-toast';

const POLYGON_CHAIN_ID = '0x89'; // 137
const POLYGON_CHAIN_CONFIG = {
  chainId: POLYGON_CHAIN_ID,
  chainName: 'Polygon Mainnet',
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  rpcUrls: ['https://polygon-rpc.com'],
  blockExplorerUrls: ['https://polygonscan.com'],
};

interface WalletContextType {
  isConnected: boolean;
  address: string | null;
  balance: string;
  provider: BrowserProvider | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  isConnecting: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within a WalletProvider');
  return context;
};

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState('0');
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();

  const fetchBalance = useCallback(async (prov: BrowserProvider, addr: string) => {
    try {
      const bal = await prov.getBalance(addr);
      setBalance(parseFloat(formatEther(bal)).toFixed(4));
    } catch {
      setBalance('0');
    }
  }, []);

  const switchToPolygon = async () => {
    const ethereum = (window as any).ethereum;
    if (!ethereum) return;
    try {
      await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: POLYGON_CHAIN_ID }] });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        await ethereum.request({ method: 'wallet_addEthereumChain', params: [POLYGON_CHAIN_CONFIG] });
      }
    }
  };

  const connectWallet = async () => {
    const ethereum = (window as any).ethereum;
    if (!ethereum) {
      toast({ title: 'MetaMask Not Found', description: 'Please install MetaMask browser extension', variant: 'destructive' });
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    setIsConnecting(true);
    try {
      await switchToPolygon();
      const prov = new BrowserProvider(ethereum);
      const accounts = await prov.send('eth_requestAccounts', []);
      const addr = accounts[0];

      setProvider(prov);
      setAddress(addr);
      setIsConnected(true);
      await fetchBalance(prov, addr);

      toast({ title: 'Wallet Connected', description: `Connected to ${addr.slice(0, 6)}...${addr.slice(-4)}` });
    } catch (err: any) {
      toast({ title: 'Connection Failed', description: err.message || 'Failed to connect wallet', variant: 'destructive' });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setAddress(null);
    setBalance('0');
    setProvider(null);
    toast({ title: 'Wallet Disconnected', description: 'Your wallet has been disconnected' });
  };

  useEffect(() => {
    const ethereum = (window as any).ethereum;
    if (!ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else if (accounts[0] !== address) {
        setAddress(accounts[0]);
        if (provider) fetchBalance(provider, accounts[0]);
      }
    };

    const handleChainChanged = () => window.location.reload();

    ethereum.on('accountsChanged', handleAccountsChanged);
    ethereum.on('chainChanged', handleChainChanged);

    return () => {
      ethereum.removeListener('accountsChanged', handleAccountsChanged);
      ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [address, provider, fetchBalance]);

  return (
    <WalletContext.Provider value={{ isConnected, address, balance, provider, connectWallet, disconnectWallet, isConnecting }}>
      {children}
    </WalletContext.Provider>
  );
};
