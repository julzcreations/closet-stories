import { useState, useEffect } from "react";
import { View, Text, StyleSheet, Image, Alert, Pressable, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { useClothingItem, useDeleteClothingItem, useUpdateClothingItem, useUpdateClothingItemMoods } from "@/features/closet/hooks";
import { getErrorMessage } from "@/lib/errors";
import { MOODS, getMoodByKey, isMoodKey, type MoodKey } from "@/types/moods";
import { CATEGORIES } from "@/types/constants";
import { Screen, Button, Input } from "@/ui/components";
import { spacing, radius, colors } from "@/lib/theme";

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const router = useRouter();
  const { data: item, isLoading, error, refetch } = useClothingItem(id, user?.id);
  const del = useDeleteClothingItem();
  const updateItem = useUpdateClothingItem();
  const updateMoods = useUpdateClothingItemMoods();
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingVibes, setIsEditingVibes] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftCategory, setDraftCategory] = useState<string>(CATEGORIES[0]);
  const [draftColor, setDraftColor] = useState("");
  const [draftMoodKeys, setDraftMoodKeys] = useState<MoodKey[]>([]);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    if (item?.moodKeys) setDraftMoodKeys(item.moodKeys.filter(isMoodKey));
  }, [item?.moodKeys]);

  useEffect(() => {
    if (item && isEditing) {
      setDraftName(item.name || "");
      setDraftCategory(item.category && CATEGORIES.includes(item.category as typeof CATEGORIES[number]) ? item.category : CATEGORIES[0]);
      setDraftColor(item.color || "");
      setDraftMoodKeys(item.moodKeys.filter(isMoodKey));
    }
  }, [item, isEditing]);

  function toggleDraftMood(key: string) {
    if (!isMoodKey(key)) return;
    setDraftMoodKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  async function saveVibes() {
    if (!user?.id || !item) return;
    try {
      await updateMoods.mutateAsync({ itemId: item.id, userId: user.id, moodKeys: draftMoodKeys });
      setIsEditingVibes(false);
    } catch (_) {}
  }

  async function saveEdit() {
    if (!user?.id || !item) return;
    setEditError(null);
    try {
      await updateItem.mutateAsync({
        itemId: item.id,
        userId: user.id,
        name: draftName.trim() || null,
        category: draftCategory || null,
        color: draftColor.trim() || null,
        moodKeys: draftMoodKeys,
      });
      setIsEditing(false);
    } catch (e) {
      setEditError(getErrorMessage(e));
    }
  }

  function handleDelete() {
    if (!item) return;
    Alert.alert("Delete item", "Remove this from your closet? The image will be deleted.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await del.mutateAsync({ id: item.id, userId: item.userId, imagePath: item.imagePath });
            router.back();
          } catch (_) {}
        },
      },
    ]);
  }

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
      empty={!isLoading && !error && !item ? "Item not found." : null}
    >
      {item && (
        <View>
          <View style={[s.headerRow, { paddingTop: insets.top + spacing.sm }]}>
            <Pressable onPress={() => router.back()} hitSlop={8} style={s.backBtn}>
              <Text style={s.backText}>Back</Text>
            </Pressable>
            {!isEditing ? (
              <Pressable onPress={() => setIsEditing(true)} hitSlop={8} style={s.editBtn}>
                <Text style={s.editText}>Edit</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={s.content}>
            <View style={s.imageWrap}>
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={s.image} resizeMode="cover" />
              ) : (
                <View style={s.placeholder} />
              )}
              <View style={s.categoryOverlay}>
                {isEditing ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.overlayChips} contentContainerStyle={s.overlayChipsContent}>
                    {CATEGORIES.map((c) => (
                      <Pressable
                        key={c}
                        onPress={() => setDraftCategory(c)}
                        style={[s.overlayChip, draftCategory === c && s.overlayChipActive]}
                      >
                        <Text style={[s.overlayChipText, draftCategory === c && s.overlayChipTextActive]}>{c}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : item.category ? (
                  <Text style={s.categoryPill}>{item.category}</Text>
                ) : null}
              </View>
            </View>

            {isEditing ? (
              <View style={s.editForm}>
                <Input label="Name" value={draftName} onChangeText={setDraftName} placeholder="e.g. White tee" />
                <Input label="Color" value={draftColor} onChangeText={setDraftColor} placeholder="e.g. Navy" />
                <View style={s.row}>
                  <Text style={s.label}>Vibes</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips}>
                    {MOODS.map((m) => (
                      <Pressable
                        key={m.key}
                        onPress={() => toggleDraftMood(m.key)}
                        style={[s.chip, draftMoodKeys.includes(m.key) && s.chipActive]}
                      >
                        <Text style={[s.chipText, draftMoodKeys.includes(m.key) && s.chipTextActive]}>{m.emoji} {m.label}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
                {editError ? <Text style={s.err}>{editError}</Text> : null}
                <View style={s.editActions}>
                  <Button title="Save changes" onPress={saveEdit} loading={updateItem.isPending} disabled={updateItem.isPending} style={s.saveBtn} />
                  <Button title="Cancel" onPress={() => { setIsEditing(false); setEditError(null); }} variant="ghost" disabled={updateItem.isPending} />
                </View>
              </View>
            ) : (
              <>
                <View style={s.meta}>
                  <Text style={s.name}>{item.name || "Unnamed"}</Text>
                  {item.color ? <Text style={s.metaText}>{item.color}</Text> : null}
                  <Text style={s.worn}>Worn {item.wornCount ?? 0} times</Text>
                </View>

                <View style={s.vibesSection}>
                  <Text style={s.vibesLabel}>Vibes</Text>
                  {!isEditingVibes ? (
                    <>
                      {(item.moodKeys ?? []).length > 0 ? (
                        <View style={s.chipRow}>
                          {(item.moodKeys ?? []).map((k) => {
                            const m = getMoodByKey(k);
                            return m ? <Text key={k} style={s.vibeChip}>{m.emoji} {m.label}</Text> : null;
                          })}
                        </View>
                      ) : (
                        <Text style={s.muted}>None</Text>
                      )}
                      <Button title="Edit vibes" onPress={() => { setDraftMoodKeys((item.moodKeys ?? []).filter(isMoodKey)); setIsEditingVibes(true); }} variant="ghost" style={s.editVibesBtn} />
                    </>
                  ) : (
                    <>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipScroll}>
                        {MOODS.map((m) => (
                          <Pressable
                            key={m.key}
                            onPress={() => toggleDraftMood(m.key)}
                            style={[s.chip, draftMoodKeys.includes(m.key) && s.chipActive]}
                          >
                            <Text style={[s.chipText, draftMoodKeys.includes(m.key) && s.chipTextActive]}>{m.emoji} {m.label}</Text>
                          </Pressable>
                        ))}
                      </ScrollView>
                      <View style={s.vibesActions}>
                        <Button title="Save" onPress={saveVibes} loading={updateMoods.isPending} disabled={updateMoods.isPending} style={s.vibesSave} />
                        <Button title="Cancel" onPress={() => setIsEditingVibes(false)} variant="ghost" disabled={updateMoods.isPending} />
                      </View>
                    </>
                  )}
                </View>
              </>
            )}

            <Button title="Delete item" onPress={handleDelete} variant="danger" loading={del.isPending} disabled={del.isPending} style={s.deleteBtn} />
          </View>
        </View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  backBtn: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  backText: { fontSize: 16, color: colors.primary },
  editBtn: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  editText: { fontSize: 16, color: colors.primary },
  content: { padding: spacing.md },
  imageWrap: { width: "100%", aspectRatio: 1.25, borderRadius: radius.md, overflow: "hidden", backgroundColor: colors.surfaceElevated },
  image: { width: "100%", height: "100%", backgroundColor: colors.surfaceElevated },
  placeholder: { width: "100%", height: "100%", backgroundColor: colors.surfaceElevated },
  categoryOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  overlayChips: { flexGrow: 0 },
  overlayChipsContent: { flexDirection: "row", gap: spacing.xs },
  overlayChip: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.full, backgroundColor: "rgba(255,255,255,0.18)", borderWidth: 1, borderColor: "rgba(255,255,255,0.4)" },
  overlayChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  overlayChipText: { fontSize: 13, color: "rgba(255,255,255,0.95)" },
  overlayChipTextActive: { color: "#fff" },
  categoryPill: { fontSize: 13, fontWeight: "600", color: "#fff" },
  meta: { marginTop: spacing.sm },
  name: { fontSize: 20, fontWeight: "600", color: colors.text },
  metaText: { fontSize: 15, color: colors.textMuted, marginTop: spacing.xs },
  worn: { fontSize: 14, color: colors.primary, marginTop: spacing.sm },
  editForm: { marginTop: spacing.sm },
  row: { marginTop: spacing.sm },
  label: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.xs },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginBottom: spacing.sm },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted },
  chipTextActive: { color: "#fff" },
  err: { color: colors.error, marginTop: spacing.sm },
  editActions: { flexDirection: "row", gap: spacing.sm, alignItems: "center", marginTop: spacing.md },
  saveBtn: { marginRight: spacing.sm },
  deleteBtn: { marginTop: spacing.lg },
  vibesSection: { marginTop: spacing.md },
  vibesLabel: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.xs },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginBottom: spacing.xs },
  vibeChip: { fontSize: 13, color: colors.text, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  muted: { fontSize: 13, color: colors.textMuted, marginBottom: spacing.xs },
  editVibesBtn: { alignSelf: "flex-start", marginTop: 2 },
  chipScroll: { flexDirection: "row", marginBottom: spacing.sm },
  vibesActions: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  vibesSave: { marginRight: spacing.sm },
});
