import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useWallet } from '@/context/WalletContext';
import { LogOut, User, Shield, Bell, Palette } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

export const Settings = () => {
  const { disconnectWallet, isConnected, address } = useWallet();
  const { toast } = useToast();
  const [displayName, setDisplayName] = useState('AI Creator');
  const [notifications, setNotifications] = useState(true);

  const handleLogout = () => {
    disconnectWallet();
    toast({ title: 'Logged Out', description: 'Wallet disconnected successfully' });
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <h1 className="text-3xl font-bold gradient-primary-text mb-2">Settings</h1>
          <p className="text-muted-foreground mb-8">Manage your account and preferences</p>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5 text-primary" /> Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Display Name</label>
                  <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1" />
                </div>
                <Button onClick={() => toast({ title: 'Saved', description: 'Profile updated' })} className="gradient-primary border-0">
                  Save Profile
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Shield className="h-5 w-5 text-primary" /> Wallet
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isConnected ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground">Connected</p>
                      <p className="text-xs text-muted-foreground font-mono">{address}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleLogout} className="border-destructive text-destructive">
                      <LogOut className="h-4 w-4 mr-1" /> Disconnect
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No wallet connected</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Bell className="h-5 w-5 text-primary" /> Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Email notifications</span>
                  <Switch checked={notifications} onCheckedChange={setNotifications} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};
