CREATE TABLE public.nfts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  creator_address TEXT NOT NULL,
  owner_address TEXT,
  price NUMERIC DEFAULT 0,
  category TEXT DEFAULT 'AI Art',
  is_listed BOOLEAN DEFAULT false,
  token_id TEXT,
  contract_address TEXT,
  likes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.nfts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view NFTs" ON public.nfts FOR SELECT USING (true);
CREATE POLICY "Anyone can create NFTs" ON public.nfts FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update NFTs" ON public.nfts FOR UPDATE USING (true);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_nfts_updated_at
  BEFORE UPDATE ON public.nfts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();