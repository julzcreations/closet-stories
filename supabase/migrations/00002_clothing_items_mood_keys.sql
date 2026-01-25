-- Add mood_keys to clothing_items for vibe tagging. No new tables.
-- Run in Supabase SQL Editor after 00001_initial_schema.sql.

ALTER TABLE public.clothing_items
  ADD COLUMN IF NOT EXISTS mood_keys text[] NOT NULL DEFAULT '{}';

-- RLS unchanged: existing user_id-based policies apply.
