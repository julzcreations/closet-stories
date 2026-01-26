/**
 * All Supabase queries for outfits. No direct Supabase in screens.
 */

import { supabase } from "@/lib/supabase";
import { getSignedImageUrl } from "@/lib/storage";
import type { Outfit } from "@/types/domain";
import type { OutfitRow } from "@/types/db";

function rowToOutfit(r: OutfitRow, itemIds?: string[], imageUrl?: string | null): Outfit {
  return {
    id: r.id,
    userId: r.user_id,
    date: r.date,
    mood: r.mood,
    notes: r.notes,
    createdAt: r.created_at,
    itemIds,
    imageUrl: imageUrl ?? null,
  };
}

export async function listOutfits(userId: string): Promise<Outfit[]> {
  const { data, error } = await supabase
    .from("outfits")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });

  if (error) throw error;
  const rows = (data ?? []) as OutfitRow[];
  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);

  const { data: oiRows } = await supabase
    .from("outfit_items")
    .select("outfit_id, clothing_items(image_path)")
    .in("outfit_id", ids)
    .order("clothing_item_id", { ascending: true });

  const outfitIdToPath: Record<string, string> = {};
  for (const row of oiRows ?? []) {
    const oid = (row as { outfit_id: string; clothing_items: { image_path: string | null } | null }).outfit_id;
    const path = (row as { outfit_id: string; clothing_items: { image_path: string | null } | null }).clothing_items?.image_path;
    if (oid && path && !outfitIdToPath[oid]) outfitIdToPath[oid] = path;
  }

  const paths = [...new Set(Object.values(outfitIdToPath))];
  const pathToUrl: Record<string, string> = {};
  await Promise.all(
    paths.map(async (p) => {
      const url = await getSignedImageUrl(p);
      if (url) pathToUrl[p] = url;
    })
  );

  return rows.map((r) =>
    rowToOutfit(r, undefined, r.id ? pathToUrl[outfitIdToPath[r.id]] ?? null : null)
  );
}

export async function getOutfit(id: string, userId: string): Promise<Outfit | null> {
  const { data, error } = await supabase
    .from("outfits")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  const row = data as OutfitRow;

  const { data: oiRows } = await supabase
    .from("outfit_items")
    .select("clothing_item_id")
    .eq("outfit_id", id)
    .order("clothing_item_id", { ascending: true });

  const itemIds = (oiRows ?? []).map((r: { clothing_item_id: string }) => r.clothing_item_id);
  return rowToOutfit(row, itemIds);
}

export async function updateOutfit(
  id: string,
  userId: string,
  p: { date: string; mood?: string | null; notes?: string | null; itemIds: string[] }
): Promise<Outfit> {
  const { data, error } = await supabase
    .from("outfits")
    .update({ date: p.date, mood: p.mood ?? null, notes: p.notes ?? null })
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (error || !data) throw error ?? new Error("Update failed");

  await supabase.from("outfit_items").delete().eq("outfit_id", id);

  if (p.itemIds.length > 0) {
    const { error: insErr } = await supabase.from("outfit_items").insert(
      p.itemIds.map((cid) => ({ outfit_id: id, clothing_item_id: cid }))
    );
    if (insErr) throw insErr;
  }

  return rowToOutfit(data as OutfitRow, p.itemIds);
}

export async function upsertOutfit(
  userId: string,
  p: { date: string; mood?: string | null; notes?: string | null; itemIds: string[] }
): Promise<Outfit> {
  const { data: outfit, error: upsertErr } = await supabase
    .from("outfits")
    .upsert(
      {
        user_id: userId,
        date: p.date,
        mood: p.mood ?? null,
        notes: p.notes ?? null,
      },
      { onConflict: "user_id,date" }
    )
    .select()
    .single();

  if (upsertErr || !outfit) throw upsertErr ?? new Error("Upsert failed");

  const id = (outfit as OutfitRow).id;

  await supabase.from("outfit_items").delete().eq("outfit_id", id);

  if (p.itemIds.length > 0) {
    const { error: insErr } = await supabase.from("outfit_items").insert(
      p.itemIds.map((cid) => ({ outfit_id: id, clothing_item_id: cid }))
    );
    if (insErr) throw insErr;
  }

  return rowToOutfit(outfit as OutfitRow, p.itemIds);
}

export async function deleteOutfit(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from("outfits").delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
}
