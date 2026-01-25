import { useState, useEffect, useMemo } from "react";
import { View, Text, StyleSheet, Image, Alert, Pressable, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { useClothingItem, useDeleteClothingItem, useUpdateClothingItem, useUpdateClothingItemMoods } from "@/features/closet/hooks";
import { getErrorMessage } from "@/lib/errors";
import { MOODS, getMoodByKey, isMoodKey, type MoodKey } from "@/types/moods";
import { CATEGORIES } from "@/types/constants";
import { Screen, Button, Input, Tag } from "@/ui/components";
import { useTheme } from "@/lib/theme";

export default function ItemDetailScreen() {
  const theme = useTheme();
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

  const s = useMemo(
    () =>
      StyleSheet.create({
        headerRow: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const, paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.sm },
        backBtn: { paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.sm },
        backText: { fontSize: 16, color: theme.colors.primary },
        editBtn: { paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.sm },
        editText: { fontSize: 16, color: theme.colors.primary },
        content: { padding: theme.spacing.md },
        imageWrap: { width: "100%", aspectRatio: 1.25, borderRadius: theme.radius.md, overflow: "hidden" as const, backgroundColor: theme.colors.surface.elevated },
        image: { width: "100%", height: "100%", backgroundColor: theme.colors.surface.elevated },
        placeholder: { width: "100%", height: "100%", backgroundColor: theme.colors.surface.elevated },
        categoryOverlay: { position: "absolute" as const, bottom: 0, left: 0, right: 0, backgroundColor: theme.colors.overlay.scrim, paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.md },
        overlayChips: { flexGrow: 0 },
        categoryPill: { fontSize: 13, fontWeight: "600" as const, color: theme.colors.overlay.onScrim },
        meta: { marginTop: theme.spacing.sm },
        name: { fontSize: 20, fontWeight: "600" as const, color: theme.colors.text.primary },
        metaText: { fontSize: 15, color: theme.colors.text.secondary, marginTop: theme.spacing.xs },
        worn: { fontSize: 14, color: theme.colors.primary, marginTop: theme.spacing.sm },
        editForm: { marginTop: theme.spacing.sm },
        row: { marginTop: theme.spacing.sm },
        label: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.xs },
        chips: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.xs, marginBottom: theme.spacing.sm },
        err: { color: theme.colors.error, marginTop: theme.spacing.sm },
        editActions: { flexDirection: "row" as const, gap: theme.spacing.sm, alignItems: "center" as const, marginTop: theme.spacing.md },
        saveBtn: { marginRight: theme.spacing.sm },
        deleteBtn: { marginTop: theme.spacing.lg },
        vibesSection: { marginTop: theme.spacing.md },
        vibesLabel: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.xs },
        chipRow: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.xs, marginBottom: theme.spacing.xs },
        muted: { ...theme.typography.caption, color: theme.colors.text.secondary, marginBottom: theme.spacing.xs },
        editVibesBtn: { alignSelf: "flex-start" as const, marginTop: 2 },
        chipScroll: { flexDirection: "row" as const, marginBottom: theme.spacing.sm },
        vibesActions: { flexDirection: "row" as const, gap: theme.spacing.sm, alignItems: "center" as const },
        vibesSave: { marginRight: theme.spacing.sm },
      }),
    [theme]
  );

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
      empty={!isLoading && !error && !item ? "Item not found." : null}
    >
      {item && (
        <View>
          <View style={[s.headerRow, { paddingTop: insets.top + theme.spacing.sm }]}>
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
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.overlayChips} contentContainerStyle={{ flexDirection: "row", gap: theme.spacing.xs }}>
                    {CATEGORIES.map((c) => (
                      <Tag key={c} label={c} active={draftCategory === c} onPress={() => setDraftCategory(c)} onOverlay />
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
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips} contentContainerStyle={{ flexDirection: "row", gap: theme.spacing.xs }}>
                    {MOODS.map((m) => (
                      <Tag key={m.key} label={`${m.emoji} ${m.label}`} active={draftMoodKeys.includes(m.key)} onPress={() => toggleDraftMood(m.key)} />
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
                            return m ? <Tag key={k} label={`${m.emoji} ${m.label}`} /> : null;
                          })}
                        </View>
                      ) : (
                        <Text style={s.muted}>None</Text>
                      )}
                      <Button title="Edit vibes" onPress={() => { setDraftMoodKeys((item.moodKeys ?? []).filter(isMoodKey)); setIsEditingVibes(true); }} variant="ghost" style={s.editVibesBtn} />
                    </>
                  ) : (
                    <>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipScroll} contentContainerStyle={{ flexDirection: "row", gap: theme.spacing.xs }}>
                        {MOODS.map((m) => (
                          <Tag key={m.key} label={`${m.emoji} ${m.label}`} active={draftMoodKeys.includes(m.key)} onPress={() => toggleDraftMood(m.key)} />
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
