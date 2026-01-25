import { useState, useMemo } from "react";
import { View, Text, StyleSheet, Pressable, Image, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { useClosetItems } from "@/features/closet/hooks";
import { useUpsertOutfit } from "@/features/outfits/hooks";
import { Input, Button, Tag } from "@/ui/components";
import { getErrorMessage } from "@/lib/errors";
import { useTheme } from "@/lib/theme";
import { MOODS } from "@/types/moods";

function todayDate() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export default function AddOutfitScreen() {
  const theme = useTheme();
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

  const s = useMemo(
    () =>
      StyleSheet.create({
        container: { flex: 1, backgroundColor: theme.colors.background.primary },
        content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl },
        headerRow: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const, marginBottom: theme.spacing.md },
        title: { ...theme.typography.heading, color: theme.colors.text.primary },
        cancelBtn: { paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.sm },
        cancelText: { fontSize: 16, color: theme.colors.primary },
        section: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.sm },
        moodRow: { flexDirection: "row" as const, marginBottom: theme.spacing.md, gap: theme.spacing.sm },
        itemGrid: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.sm, marginBottom: theme.spacing.md },
        item: { width: 80, alignItems: "center" as const, borderRadius: theme.radius.md, borderWidth: 2, borderColor: "transparent" as const, padding: 2 },
        itemSelected: { borderColor: theme.colors.primary },
        itemImg: { width: 72, height: 72, borderRadius: theme.radius.sm },
        itemPlaceholder: { width: 72, height: 72, borderRadius: theme.radius.sm, backgroundColor: theme.colors.surface.elevated },
        itemLabel: { fontSize: 11, color: theme.colors.text.primary, marginTop: 2, textAlign: "center" as const },
        muted: { color: theme.colors.text.secondary, marginBottom: theme.spacing.md },
        err: { color: theme.colors.error, marginBottom: theme.spacing.sm },
        save: { marginTop: theme.spacing.sm },
      }),
    [theme]
  );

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
    <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + theme.spacing.md }]}>
      <View style={s.headerRow}>
        <Text style={s.title}>Add outfit</Text>
        <Pressable onPress={() => router.back()} hitSlop={8} style={s.cancelBtn}>
          <Text style={s.cancelText}>Cancel</Text>
        </Pressable>
      </View>

      <Input label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

      <Text style={s.section}>Mood (optional)</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.moodRow} contentContainerStyle={{ flexDirection: "row", gap: theme.spacing.sm }}>
        {MOODS.map((m) => (
          <Tag key={m.key} label={`${m.emoji} ${m.label}`} active={mood === m.key} onPress={() => setMood(mood === m.key ? null : m.key)} />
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
