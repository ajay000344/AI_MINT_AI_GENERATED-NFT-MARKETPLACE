import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Wand2, Download, Upload, X, Zap, Loader2 } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const CreateAI = () => {
  const [prompt, setPrompt] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [nftName, setNftName] = useState('');
  const { isConnected, address } = useWallet();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim() && !uploadedFile) {
      toast({ title: 'Input Required', description: 'Please enter a prompt or upload a photo', variant: 'destructive' });
      return;
    }

    setIsGenerating(true);
    try {
      let imageData: string | undefined;
      if (uploadedFile && filePreview) {
        imageData = filePreview;
      }

      const { data, error } = await supabase.functions.invoke('generate-nft-art', {
        body: { prompt: prompt || 'Transform this photo into an NFT-style avatar', imageData },
      });

      if (error) throw error;

      if (data?.imageUrl) {
        setGeneratedImage(data.imageUrl);
        toast({ title: 'Art Generated!', description: 'Your NFT-style avatar has been created' });
      } else {
        throw new Error('No image returned');
      }
    } catch (err: any) {
      console.error('Generation error:', err);
      toast({ title: 'Generation Failed', description: err.message || 'Failed to generate art', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMint = async () => {
    if (!generatedImage) return;
    if (!isConnected) {
      toast({ title: 'Wallet Required', description: 'Please connect your MetaMask wallet first', variant: 'destructive' });
      return;
    }
    if (!nftName.trim()) {
      toast({ title: 'Name Required', description: 'Please give your NFT a name', variant: 'destructive' });
      return;
    }

    setIsMinting(true);
    try {
      // Store NFT data in database
      const { data, error } = await supabase.from('nfts').insert({
        name: nftName,
        description: prompt,
        image_url: generatedImage,
        creator_address: address,
        price: 0,
        category: 'AI Art',
        is_listed: false,
      }).select().single();

      if (error) throw error;

      toast({ title: 'NFT Minted!', description: `"${nftName}" has been minted and saved` });
      setGeneratedImage(null);
      setPrompt('');
      setNftName('');
      setUploadedFile(null);
      setFilePreview(null);
    } catch (err: any) {
      toast({ title: 'Minting Failed', description: err.message || 'Failed to mint NFT', variant: 'destructive' });
    } finally {
      setIsMinting(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: 'Invalid File', description: 'Please upload an image file', variant: 'destructive' });
        return;
      }
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setFilePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setFilePreview(null);
  };

  const presetPrompts = [
    "NFT-style cyberpunk avatar with neon glow",
    "Pixel art character with vibrant colors",
    "Abstract digital portrait with geometric shapes",
    "Anime-style avatar with fantasy elements",
    "Retro-futuristic robot portrait"
  ];

  return (
    <>
      <Navigation />
      <div className="min-h-screen pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-primary-text">Create AI NFT</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Upload your photo and transform it into a unique NFT-style avatar using AI
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Section */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="h-5 w-5 text-primary" />
                  AI Art Generator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* File Upload */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Upload Photo</label>
                  {filePreview ? (
                    <div className="relative rounded-lg overflow-hidden border border-border">
                      <img src={filePreview} alt="Upload" className="w-full h-48 object-cover" />
                      <button onClick={removeFile} className="absolute top-2 right-2 p-1 rounded-full bg-background/80">
                        <X className="h-4 w-4 text-foreground" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors">
                      <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Click to upload a photo</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                  )}
                </div>

                {/* Prompt */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Style Prompt</label>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the NFT style you want..."
                    className="min-h-[100px]"
                  />
                </div>

                {/* Preset Prompts */}
                <div className="flex flex-wrap gap-2">
                  {presetPrompts.map((p) => (
                    <Badge
                      key={p}
                      variant="outline"
                      className="cursor-pointer hover:bg-primary/10 hover:border-primary/30 transition-colors"
                      onClick={() => setPrompt(p)}
                    >
                      {p}
                    </Badge>
                  ))}
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || (!prompt.trim() && !uploadedFile)}
                  className="w-full gradient-primary border-0"
                  size="lg"
                >
                  {isGenerating ? (
                    <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Generating...</>
                  ) : (
                    <><Sparkles className="h-5 w-5 mr-2" /> Generate AI Art</>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Preview & Mint Section */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-accent" />
                  Preview & Mint
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="aspect-square rounded-lg overflow-hidden border border-border bg-secondary flex items-center justify-center">
                  {generatedImage ? (
                    <img src={generatedImage} alt="Generated NFT" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-8">
                      <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-float" />
                      <p className="text-muted-foreground">Your AI-generated NFT will appear here</p>
                    </div>
                  )}
                </div>

                {generatedImage && (
                  <>
                    <Input
                      value={nftName}
                      onChange={(e) => setNftName(e.target.value)}
                      placeholder="Give your NFT a name..."
                    />
                    <Button
                      onClick={handleMint}
                      disabled={isMinting || !isConnected}
                      className="w-full gradient-primary border-0"
                      size="lg"
                    >
                      {isMinting ? (
                        <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Minting...</>
                      ) : !isConnected ? (
                        'Connect Wallet to Mint'
                      ) : (
                        <><Zap className="h-5 w-5 mr-2" /> Mint NFT on Polygon</>
                      )}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};
