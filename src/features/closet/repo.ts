/**
 * All Supabase queries for clothing items. No direct Supabase in screens.
 */

import { supabase } from "@/lib/supabase";
import { getSignedImageUrl, deleteImage } from "@/lib/storage";
import type { ClothingItem } from "@/types/domain";
import type { ClothingItemRow } from "@/types/db";
import type { MoodKey } from "@/types/moods";

function rowToItem(r: ClothingItemRow & { mood_keys?: string[] | null }): ClothingItem {
  return {
    id: r.id,
    userId: r.user_id,
    imagePath: r.image_path,
    name: r.name,
    category: r.category,
    color: r.color,
    moodKeys: r.mood_keys ?? [],
    createdAt: r.created_at,
  };
}

export async function listClothingItems(
  userId: string,
  category?: string | null
): Promise<ClothingItem[]> {
  let q = supabase
    .from("clothing_items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (category && category !== "All") {
    q = q.eq("category", category);
  }

  const { data, error } = await q;
  if (error) throw error;

  const items = (data ?? []).map(rowToItem);
  await Promise.all(
    items.map(async (it) => {
      it.imageUrl = await getSignedImageUrl(it.imagePath);
    })
  );
  return items;
}

export async function getClothingItem(
  id: string,
  userId: string
): Promise<ClothingItem | null> {
  const { data, error } = await supabase
    .from("clothing_items")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;

  const item = rowToItem(data as ClothingItemRow);
  item.imageUrl = await getSignedImageUrl(item.imagePath);

  const { data: outfitIds } = await supabase
    .from("outfits")
    .select("id")
    .eq("user_id", userId);
  const ids = (outfitIds ?? []).map((o) => o.id);
  if (ids.length === 0) {
    item.wornCount = 0;
  } else {
    const { count: c } = await supabase
      .from("outfit_items")
      .select("outfit_id", { count: "exact", head: true })
      .eq("clothing_item_id", id)
      .in("outfit_id", ids);
    item.wornCount = c ?? 0;
  }

  return item;
}

export async function createClothingItem(
  userId: string,
  p: {
    imagePath: string;
    name?: string | null;
    category?: string | null;
    color?: string | null;
    moodKeys?: MoodKey[];
  }
): Promise<ClothingItem> {
  const { data, error } = await supabase
    .from("clothing_items")
    .insert({
      user_id: userId,
      image_path: p.imagePath,
      name: p.name || null,
      category: p.category || null,
      color: p.color || null,
      mood_keys: p.moodKeys && p.moodKeys.length > 0 ? p.moodKeys : [],
    })
    .select()
    .single();

  if (error) throw error;
  return rowToItem(data as ClothingItemRow);
}

export async function updateClothingItem(
  itemId: string,
  userId: string,
  p: { name?: string | null; category?: string | null; color?: string | null; moodKeys?: MoodKey[] }
): Promise<void> {
  const payload: Record<string, unknown> = {};
  if (p.name !== undefined) payload.name = p.name?.trim() || null;
  if (p.category !== undefined) payload.category = p.category || null;
  if (p.color !== undefined) payload.color = p.color?.trim() || null;
  if (p.moodKeys !== undefined) payload.mood_keys = p.moodKeys ?? [];

  if (Object.keys(payload).length === 0) return;

  const { error } = await supabase
    .from("clothing_items")
    .update(payload)
    .eq("id", itemId)
    .eq("user_id", userId);

  if (error) throw error;
}

export async function updateClothingItemMoods(
  itemId: string,
  userId: string,
  moodKeys: MoodKey[]
): Promise<void> {
  const { error } = await supabase
    .from("clothing_items")
    .update({ mood_keys: moodKeys })
    .eq("id", itemId)
    .eq("user_id", userId);

  if (error) throw error;
}

export async function getClothingItemsByMood(
  userId: string,
  mood: MoodKey
): Promise<ClothingItem[]> {
  const { data, error } = await supabase
    .from("clothing_items")
    .select("*")
    .eq("user_id", userId)
    .contains("mood_keys", [mood])
    .order("created_at", { ascending: false });

  if (error) throw error;

  const items = (data ?? []).map((r) => rowToItem(r as ClothingItemRow & { mood_keys?: string[] }));
  await Promise.all(
    items.map(async (it) => {
      it.imageUrl = await getSignedImageUrl(it.imagePath);
    })
  );
  return items;
}

export async function deleteClothingItem(
  id: string,
  userId: string,
  imagePath: string | null
): Promise<void> {
  // Remove join rows that reference this item (avoids FK errors if no CASCADE)
  const { data: outfits } = await supabase.from("outfits").select("id").eq("user_id", userId);
  const outfitIds = (outfits ?? []).map((o) => o.id);
  if (outfitIds.length > 0) {
    await supabase
      .from("outfit_items")
      .delete()
      .eq("clothing_item_id", id)
      .in("outfit_id", outfitIds);
  }

  const { error: delRow } = await supabase
    .from("clothing_items")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (delRow) throw delRow;
  await deleteImage(imagePath);
}
