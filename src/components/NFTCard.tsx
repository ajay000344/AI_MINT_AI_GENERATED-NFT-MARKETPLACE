import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Eye, Zap, User } from 'lucide-react';

interface NFTCardProps {
  id: string;
  title: string;
  creator: string;
  price: string;
  image: string;
  likes: number;
  views: number;
  isLiked?: boolean;
  category?: string;
  onBuy?: () => void;
}

export const NFTCard = ({
  title,
  creator,
  price,
  image,
  likes,
  views,
  category = 'AI Art',
  onBuy,
}: NFTCardProps) => {
  return (
    <Card className="overflow-hidden border-border hover:border-primary/30 transition-all group hover:nft-shadow">
      <div className="relative aspect-square overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <Badge className="absolute top-3 right-3 gradient-primary border-0 text-xs">
          {category}
        </Badge>
      </div>

      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <User className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{creator}</span>
        </div>
        <h3 className="font-semibold text-foreground text-sm mb-3">{title}</h3>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {likes}</span>
          <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {views}</span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Price</p>
          <p className="text-sm font-bold text-primary">{price} MATIC</p>
        </div>
        <Button size="sm" onClick={onBuy} className="gradient-primary border-0 text-xs">
          <Zap className="h-3 w-3 mr-1" /> Buy Now
        </Button>
      </CardFooter>
    </Card>
  );
};
