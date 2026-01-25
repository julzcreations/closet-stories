import { useState } from "react";
import { View, Text, StyleSheet, Pressable, Image, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { useClosetItems } from "@/features/closet/hooks";
import { useUpsertOutfit } from "@/features/outfits/hooks";
import { Input, Button, Card } from "@/ui/components";
import { getErrorMessage } from "@/lib/errors";
import { spacing, radius, colors } from "@/lib/theme";
import { MOODS } from "@/types/moods";

function todayDate() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export default function AddOutfitScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const router = useRouter();
  const { data: items = [], isLoading: itemsLoading } = useClosetItems(user?.id, null);
  const upsert = useUpsertOutfit();

  const [date, setDate] = useState(todayDate());
  const [mood, setMood] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  async function handleSave() {
    if (!user?.id) return;
    setError(null);
    try {
      await upsert.mutateAsync({
        userId: user.id,
        date,
        mood: mood || null,
        notes: notes.trim() || null,
        itemIds: Array.from(selected),
      });
      router.back();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + spacing.md }]}>
      <View style={s.headerRow}>
        <Text style={s.title}>Add outfit</Text>
        <Pressable onPress={() => router.back()} hitSlop={8} style={s.cancelBtn}>
          <Text style={s.cancelText}>Cancel</Text>
        </Pressable>
      </View>

      <Input label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

      <Text style={s.section}>Mood (optional)</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.moodRow}>
        {MOODS.map((m) => (
          <Pressable
            key={m.key}
            onPress={() => setMood(mood === m.key ? null : m.key)}
            style={[s.moodChip, mood === m.key && s.moodChipActive]}
          >
            <Text style={[s.moodText, mood === m.key && s.moodTextActive]}>{m.emoji} {m.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Input label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="e.g. Coffee with Sarah" multiline />

      <Text style={s.section}>Items</Text>
      {itemsLoading ? (
        <Text style={s.muted}>Loading…</Text>
      ) : items.length === 0 ? (
        <Text style={s.muted}>Add clothing items in Closet first.</Text>
      ) : (
        <View style={s.itemGrid}>
          {items.map((it) => (
            <Pressable
              key={it.id}
              onPress={() => toggle(it.id)}
              style={[s.item, selected.has(it.id) && s.itemSelected]}
            >
              {it.imageUrl ? (
                <Image source={{ uri: it.imageUrl }} style={s.itemImg} resizeMode="cover" />
              ) : (
                <View style={s.itemPlaceholder} />
              )}
              <Text style={s.itemLabel} numberOfLines={1}>{it.name || it.category || "Item"}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {error ? <Text style={s.err}>{error}</Text> : null}

      <Button title="Save" onPress={handleSave} loading={upsert.isPending} disabled={upsert.isPending} style={s.save} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  title: { fontSize: 22, fontWeight: "700", color: colors.text },
  cancelBtn: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  cancelText: { fontSize: 16, color: colors.primary },
  section: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  moodRow: { flexDirection: "row", marginBottom: spacing.md },
  moodChip: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.full, backgroundColor: colors.surface, marginRight: spacing.sm, borderWidth: 1, borderColor: colors.border },
  moodChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  moodText: { fontSize: 13, color: colors.textMuted },
  moodTextActive: { color: "#fff" },
  itemGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.md },
  item: { width: 80, alignItems: "center", borderRadius: radius.md, borderWidth: 2, borderColor: "transparent", padding: 2 },
  itemSelected: { borderColor: colors.primary },
  itemImg: { width: 72, height: 72, borderRadius: radius.sm },
  itemPlaceholder: { width: 72, height: 72, borderRadius: radius.sm, backgroundColor: colors.surfaceElevated },
  itemLabel: { fontSize: 11, color: colors.text, marginTop: 2, textAlign: "center" },
  muted: { color: colors.textMuted, marginBottom: spacing.md },
  err: { color: colors.error, marginBottom: spacing.sm },
  save: { marginTop: spacing.sm },
});
