-- Closet Stories: tables and RLS for clothing_items, outfits, outfit_items.
-- Run this in Supabase SQL Editor (or use: supabase db push) if you see errors
-- like "relation \"clothing_items\" does not exist" or "row-level security".

-- clothing_items
CREATE TABLE IF NOT EXISTS public.clothing_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_path text,
  name text,
  category text,
  color text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clothing_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own clothing_items"
  ON public.clothing_items
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- outfits
CREATE TABLE IF NOT EXISTS public.outfits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date date NOT NULL,
  mood text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);

ALTER TABLE public.outfits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own outfits"
  ON public.outfits
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- outfit_items (junction: outfit <-> clothing_item)
CREATE TABLE IF NOT EXISTS public.outfit_items (
  outfit_id uuid NOT NULL REFERENCES public.outfits(id) ON DELETE CASCADE,
  clothing_item_id uuid NOT NULL REFERENCES public.clothing_items(id) ON DELETE CASCADE,
  PRIMARY KEY (outfit_id, clothing_item_id)
);

ALTER TABLE public.outfit_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage outfit_items for own outfits"
  ON public.outfit_items
  FOR ALL
  TO authenticated
  USING (
    outfit_id IN (SELECT id FROM public.outfits WHERE user_id = auth.uid())
  )
  WITH CHECK (
    outfit_id IN (SELECT id FROM public.outfits WHERE user_id = auth.uid())
  );

-- Storage bucket "closet" (private): create in Dashboard or via API, then add policy.
-- Paths are: {user_id}/{uuid}.jpg
-- If the bucket already exists, run only the policy (adjust bucket id if different):
-- INSERT INTO storage.buckets (id, name, public) VALUES ('closet', 'closet', false) ON CONFLICT (id) DO NOTHING;

-- Policy: allow access only to objects in folder matching auth.uid()
-- Run in SQL Editor after the closet bucket exists:
/*
CREATE POLICY "Users can manage own closet objects"
  ON storage.objects
  FOR ALL
  TO authenticated
  USING (bucket_id = 'closet' AND (storage.foldername(name))[1] = (auth.uid())::text)
  WITH CHECK (bucket_id = 'closet' AND (storage.foldername(name))[1] = (auth.uid())::text);
*/
