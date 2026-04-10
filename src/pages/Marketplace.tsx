import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, TrendingUp, Grid3X3, List, Loader2 } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { NFTCard } from '@/components/NFTCard';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const Marketplace = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    { id: 'all', name: 'All' },
    { id: 'AI Art', name: 'AI Art' },
    { id: 'Abstract', name: 'Abstract' },
    { id: 'Portrait', name: 'Portrait' },
    { id: 'Cyberpunk', name: 'Cyberpunk' },
  ];

  const { data: nfts, isLoading } = useQuery({
    queryKey: ['marketplace-nfts', searchTerm, selectedCategory],
    queryFn: async () => {
      let query = supabase.from('nfts').select('*').eq('is_listed', true);
      if (selectedCategory !== 'all') query = query.eq('category', selectedCategory);
      if (searchTerm) query = query.ilike('name', `%${searchTerm}%`);
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  return (
    <>
      <Navigation />
      <div className="min-h-screen pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-primary-text">NFT Marketplace</span>
            </h1>
            <p className="text-muted-foreground text-lg">Discover and collect unique AI-generated NFTs</p>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8 items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search NFTs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {categories.map((cat) => (
                <Badge
                  key={cat.id}
                  variant={selectedCategory === cat.id ? 'default' : 'outline'}
                  className={`cursor-pointer ${
                    selectedCategory === cat.id ? 'gradient-primary border-0' : 'hover:bg-primary/10'
                  }`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </Badge>
              ))}
            </div>
            <div className="flex gap-1">
              <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('grid')}>
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button variant={viewMode === 'list' ? 'default' : 'ghost'} size="icon" onClick={() => setViewMode('list')}>
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* NFT Grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
          ) : nfts && nfts.length > 0 ? (
            <div className={`grid gap-6 ${
              viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'
            }`}>
              {nfts.map((nft: any) => (
                <NFTCard
                  key={nft.id}
                  id={nft.id}
                  title={nft.name}
                  creator={nft.creator_address?.slice(0, 8) + '...' || 'Unknown'}
                  price={nft.price?.toString() || '0'}
                  image={nft.image_url}
                  likes={nft.likes || 0}
                  views={nft.views || 0}
                  category={nft.category}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No NFTs found</h3>
              <p className="text-muted-foreground">Be the first to create and list an AI-generated NFT!</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
