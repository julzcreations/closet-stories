/**
 * Mood keys for clothing items (mood_keys[]) and outfits (mood). No new tables.
 * Used for vibe tagging and future mood-based suggestions.
 */

export const MOODS = [
  { key: "bright", label: "Bright", emoji: "✨" },
  { key: "cozy", label: "Cozy", emoji: "🛋️" },
  { key: "sleek", label: "Sleek", emoji: "▪️" },
  { key: "playful", label: "Playful", emoji: "🎈" },
  { key: "romantic", label: "Romantic", emoji: "💕" },
  { key: "sporty", label: "Sporty", emoji: "🏃" },
  { key: "earthy", label: "Earthy", emoji: "🌿" },
  { key: "edgy", label: "Edgy", emoji: "⛓️" },
] as const;

export type MoodKey = (typeof MOODS)[number]["key"];

const KEY_SET = new Set<string>(MOODS.map((m) => m.key));

export function isMoodKey(value: string): value is MoodKey {
  return KEY_SET.has(value);
}

export function normalizeMoodKey(value: string): MoodKey | null {
  const v = value.trim().toLowerCase();
  return isMoodKey(v) ? v : null;
}

export function getMoodByKey(key: string): (typeof MOODS)[number] | null {
  const n = normalizeMoodKey(key);
  return n ? MOODS.find((m) => m.key === n) ?? null : null;
}
