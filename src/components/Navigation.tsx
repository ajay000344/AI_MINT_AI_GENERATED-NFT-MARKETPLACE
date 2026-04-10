import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X, Sparkles, Wallet, User, ShoppingBag } from 'lucide-react';
import { useWallet } from '@/context/WalletContext';

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { isConnected, address, balance, connectWallet, disconnectWallet, isConnecting } = useWallet();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/create', label: 'Create AI NFT' },
    { path: '/marketplace', label: 'Marketplace' },
    { path: '/profile', label: 'Profile' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold gradient-primary-text">AI MINT</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive(item.path) ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Wallet */}
          <div className="hidden md:flex items-center gap-3">
            {isConnected ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{balance} MATIC</span>
                <Button variant="outline" size="sm" onClick={disconnectWallet} className="border-primary/30 text-primary hover:bg-primary/10">
                  <Wallet className="h-4 w-4 mr-1" />
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </Button>
              </div>
            ) : (
              <Button onClick={connectWallet} disabled={isConnecting} className="gradient-primary border-0">
                <Wallet className="h-4 w-4 mr-1" />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-foreground">
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-3 border-t border-border">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`block py-2 text-sm font-medium ${
                  isActive(item.path) ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {isConnected ? (
              <Button variant="outline" size="sm" onClick={disconnectWallet} className="w-full border-primary/30 text-primary">
                <Wallet className="h-4 w-4 mr-1" />
                {address?.slice(0, 6)}...{address?.slice(-4)} ({balance} MATIC)
              </Button>
            ) : (
              <Button onClick={connectWallet} disabled={isConnecting} className="w-full gradient-primary border-0">
                <Wallet className="h-4 w-4 mr-1" />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
