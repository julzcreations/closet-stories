/**
 * All Supabase queries for outfits. No direct Supabase in screens.
 */

import { supabase } from "@/lib/supabase";
import type { Outfit } from "@/types/domain";
import type { OutfitRow } from "@/types/db";

function rowToOutfit(r: OutfitRow, itemIds?: string[]): Outfit {
  return {
    id: r.id,
    userId: r.user_id,
    date: r.date,
    mood: r.mood,
    notes: r.notes,
    createdAt: r.created_at,
    itemIds,
  };
}

export async function listOutfits(userId: string): Promise<Outfit[]> {
  const { data, error } = await supabase
    .from("outfits")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((r) => rowToOutfit(r as OutfitRow));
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
