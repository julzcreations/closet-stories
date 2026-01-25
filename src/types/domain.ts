/**
 * Domain / UI models. Use for screens and hooks.
 */

export interface ClothingItem {
  id: string;
  userId: string;
  imagePath: string | null;
  name: string | null;
  category: string | null;
  color: string | null;
  /** Mood keys from MOODS (e.g. ["bright","cozy"]). */
  moodKeys: string[];
  createdAt: string;
  /** Signed URL for display; set by repo/hooks. */
  imageUrl?: string | null;
  /** Worn count; set when needed (e.g. item detail). */
  wornCount?: number;
}

export interface Outfit {
  id: string;
  userId: string;
  date: string;
  mood: string | null;
  notes: string | null;
  createdAt: string;
  /** Populated when needed. */
  itemIds?: string[];
  /** First linked clothing item's image; set by listOutfits. */
  imageUrl?: string | null;
}
