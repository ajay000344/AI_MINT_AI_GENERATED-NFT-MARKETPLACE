import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Zap, Heart, User, Plus, Loader2, Wallet, Sparkles } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { NFTCard } from '@/components/NFTCard';
import { Link } from 'react-router-dom';
import { useWallet } from '@/context/WalletContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const Profile = () => {
  const { isConnected, address, balance } = useWallet();

  const { data: myNfts, isLoading } = useQuery({
    queryKey: ['my-nfts', address],
    queryFn: async () => {
      if (!address) return [];
      const { data, error } = await supabase
        .from('nfts')
        .select('*')
        .eq('creator_address', address)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!address,
  });

  if (!isConnected) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen pt-24 flex items-center justify-center px-4">
          <Card className="max-w-md w-full text-center p-8">
            <Wallet className="h-16 w-16 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Connect Your Wallet</h2>
            <p className="text-muted-foreground mb-6">Connect your MetaMask wallet to view your profile and NFTs</p>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Profile Header */}
          <Card className="mb-8 overflow-hidden">
            <div className="h-32 gradient-primary" />
            <CardContent className="relative pt-0 pb-6 px-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10">
                <div className="w-20 h-20 rounded-full bg-secondary border-4 border-card flex items-center justify-center">
                  <User className="h-10 w-10 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-foreground">{address?.slice(0, 6)}...{address?.slice(-4)}</h2>
                  <p className="text-sm text-muted-foreground">{balance} MATIC</p>
                </div>
                <Link to="/create">
                  <Button className="gradient-primary border-0">
                    <Plus className="h-4 w-4 mr-1" /> Create NFT
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                <div className="text-center p-3 rounded-lg bg-secondary">
                  <Zap className="h-5 w-5 text-primary mx-auto mb-1" />
                  <p className="text-lg font-bold text-foreground">{myNfts?.length || 0}</p>
                  <p className="text-xs text-muted-foreground">Created</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-secondary">
                  <Heart className="h-5 w-5 text-primary mx-auto mb-1" />
                  <p className="text-lg font-bold text-foreground">0</p>
                  <p className="text-xs text-muted-foreground">Collected</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* NFTs */}
          <Tabs defaultValue="created">
            <TabsList className="mb-6">
              <TabsTrigger value="created">Created</TabsTrigger>
              <TabsTrigger value="collected">Collected</TabsTrigger>
            </TabsList>

            <TabsContent value="created">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
              ) : myNfts && myNfts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myNfts.map((nft: any) => (
                    <NFTCard
                      key={nft.id}
                      id={nft.id}
                      title={nft.name}
                      creator="You"
                      price={nft.price?.toString() || '0'}
                      image={nft.image_url}
                      likes={nft.likes || 0}
                      views={nft.views || 0}
                      category={nft.category}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No NFTs yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first AI-generated NFT!</p>
                  <Link to="/create">
                    <Button className="gradient-primary border-0">Create NFT</Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            <TabsContent value="collected">
              <div className="text-center py-12">
                <p className="text-muted-foreground">No collected NFTs yet</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};
