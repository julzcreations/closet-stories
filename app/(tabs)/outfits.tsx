import { useMemo } from "react";
import { View, Text, StyleSheet, Pressable, Alert } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/state/auth";
import { useOutfits, useDeleteOutfit } from "@/features/outfits/hooks";
import { getErrorMessage } from "@/lib/errors";
import { getMoodByKey } from "@/types/moods";
import { Screen, Card, FAB } from "@/ui/components";
import { useTheme } from "@/lib/theme";

function formatJournalDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

export default function OutfitsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const router = useRouter();
  const { data: outfits, isLoading, error, refetch } = useOutfits(user?.id);
  const del = useDeleteOutfit();

  function handleDeleteOutfit(o: { id: string; date: string }) {
    Alert.alert("Delete entry", "Remove this journal entry? This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => del.mutate({ id: o.id, userId: user!.id }),
      },
    ]);
  }

  const s = useMemo(
    () =>
      StyleSheet.create({
        header: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const, paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.md },
        title: { ...theme.typography.heading, color: theme.colors.accent },
        emptyWrap: { flex: 1, justifyContent: "center" as const, alignItems: "center" as const, padding: theme.spacing.xl },
        emptyText: { fontSize: 15, color: theme.colors.text.secondary, textAlign: "center" as const },
        list: { gap: theme.spacing.md, paddingBottom: theme.spacing.xl },
        outfitWrap: { marginBottom: theme.spacing.md },
        outfit: { padding: theme.spacing.md, borderColor: theme.colors.accent, borderWidth: 1 },
        cardTop: { flexDirection: "row" as const, justifyContent: "space-between" as const, alignItems: "center" as const, marginBottom: theme.spacing.sm },
        outfitDate: { ...theme.typography.journalNote, color: theme.colors.text.primary },
        editRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: theme.spacing.sm },
        editIcon: { padding: theme.spacing.xs },
        vibePill: {
          backgroundColor: theme.colors.accent,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs,
          borderRadius: theme.radius.full,
        },
        vibePillText: { fontSize: 12, color: theme.colors.onAccent, fontWeight: "500" as const },
        imagePlaceholder: { width: "100%", aspectRatio: 1, backgroundColor: theme.colors.surface.elevated, borderRadius: theme.radius.md, marginBottom: theme.spacing.sm },
        outfitNotes: { ...theme.typography.journalNote, color: theme.colors.accent },
      }),
    [theme]
  );

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
    >
      <View style={[s.header, { paddingTop: theme.spacing.sm }]}>
        <Text style={s.title}>Your Style Journey</Text>
        <FAB onPress={() => router.push("/add-outfit")} />
      </View>

      {!isLoading && !error && (outfits ?? []).length === 0 ? (
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>No entries yet. Tap + to add one.</Text>
        </View>
      ) : (
        <View style={s.list}>
          {(outfits ?? []).map((o) => {
            const m = o.mood ? getMoodByKey(o.mood) : null;
            return (
              <Pressable key={o.id} onPress={() => {}} style={s.outfitWrap}>
                <Card style={s.outfit}>
                  <View style={s.cardTop}>
                    <Text style={s.outfitDate}>{formatJournalDate(o.date)}</Text>
                    <View style={s.editRow}>
                      <Pressable onPress={() => router.push(`/add-outfit?editId=${o.id}`)} style={s.editIcon} hitSlop={8}>
                        <Ionicons name="pencil" size={18} color={theme.colors.text.secondary} />
                      </Pressable>
                      <Pressable onPress={() => handleDeleteOutfit(o)} style={s.editIcon} hitSlop={8} disabled={del.isPending}>
                        <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
                      </Pressable>
                      {m ? (
                        <View style={s.vibePill}>
                          <Text style={s.vibePillText}>{m.label}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  {o.imageUrl ? (
                    <Image source={{ uri: o.imageUrl }} style={[s.imagePlaceholder, { backgroundColor: "transparent" }]} contentFit="cover" />
                  ) : (
                    <View style={s.imagePlaceholder} />
                  )}
                  {o.notes ? <Text style={s.outfitNotes} numberOfLines={2}>{o.notes}</Text> : null}
                </Card>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
