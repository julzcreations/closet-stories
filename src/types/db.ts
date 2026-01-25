/**
 * Database row types. Keep separate from domain/UI models.
 */

export interface ClothingItemRow {
  id: string;
  user_id: string;
  image_path: string | null;
  name: string | null;
  category: string | null;
  color: string | null;
  mood_keys: string[];
  created_at: string;
}

export interface OutfitRow {
  id: string;
  user_id: string;
  date: string;
  mood: string | null;
  notes: string | null;
  created_at: string;
}

export interface OutfitItemRow {
  outfit_id: string;
  clothing_item_id: string;
}
