import { View, Text, StyleSheet, Pressable, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/state/auth";
import { useClosetItems } from "@/features/closet/hooks";
import { getErrorMessage } from "@/lib/errors";
import { Screen, Card } from "@/ui/components";
import { spacing, radius, colors } from "@/lib/theme";
import { CATEGORIES } from "@/types/constants";
import { useState } from "react";

const COLS = 2;
const GAP = spacing.md;
const { width } = Dimensions.get("window");
const itemSize = (width - spacing.md * 2 - GAP * (COLS - 1)) / COLS;

export default function ClosetScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [category, setCategory] = useState<string | null>("All");
  const { data: items, isLoading, error, refetch } = useClosetItems(user?.id, category);
  const router = useRouter();

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
    >
      <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={s.title}>Closet</Text>
        <Pressable
          onPress={() => router.push("/add-item")}
          style={s.fab}
          hitSlop={12}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </Pressable>
      </View>

      <View style={s.filterRow}>
        {["All", ...CATEGORIES].map((c) => (
          <Pressable
            key={c}
            onPress={() => setCategory(c)}
            style={[s.chip, category === c && s.chipActive]}
          >
            <Text style={[s.chipText, category === c && s.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      {!isLoading && !error && (items ?? []).length === 0 ? (
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>No items yet. Tap + to add one.</Text>
        </View>
      ) : (
      <View style={s.grid}>
        {(items ?? []).map((it) => (
          <Pressable
            key={it.id}
            onPress={() => router.push(`/item/${it.id}`)}
            style={s.item}
          >
            <Card style={s.itemCard}>
              {it.imageUrl ? (
                <Image source={{ uri: it.imageUrl }} style={s.itemImage} resizeMode="cover" />
              ) : (
                <View style={s.itemPlaceholder}>
                  <Ionicons name="shirt-outline" size={40} color={colors.textMuted} />
                </View>
              )}
              <Text style={s.itemLabel} numberOfLines={1}>
                {it.name || it.category || "Item"}
              </Text>
            </Card>
          </Pressable>
        ))}
      </View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 24, fontWeight: "700", color: colors.text },
  fab: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, paddingHorizontal: spacing.md, marginBottom: spacing.md },
  emptyWrap: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.xl },
  emptyText: { fontSize: 15, color: colors.textMuted, textAlign: "center" },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted },
  chipTextActive: { color: "#fff" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP, paddingHorizontal: spacing.md },
  item: { width: itemSize },
  itemCard: { padding: 0, overflow: "hidden" },
  itemImage: { width: "100%", aspectRatio: 1, borderRadius: radius.md },
  itemPlaceholder: { width: "100%", aspectRatio: 1, backgroundColor: colors.surfaceElevated, alignItems: "center", justifyContent: "center", borderRadius: radius.md },
  itemLabel: { fontSize: 13, color: colors.text, padding: spacing.xs, textAlign: "center" },
});
