import { useMemo } from "react";
import { View, Text, StyleSheet, Pressable, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/state/auth";
import { useClosetItems } from "@/features/closet/hooks";
import { getErrorMessage } from "@/lib/errors";
import { Screen, Card, FAB, Tag } from "@/ui/components";
import { useTheme } from "@/lib/theme";
import { CATEGORIES } from "@/types/constants";
import { useState } from "react";

const COLS = 2;

export default function ClosetScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [category, setCategory] = useState<string | null>("All");
  const { data: items, isLoading, error, refetch } = useClosetItems(user?.id, category);
  const router = useRouter();

  const GAP = theme.spacing.md;
  const { width } = Dimensions.get("window");
  const itemSize = (width - theme.spacing.md * 2 - GAP * (COLS - 1)) / COLS;

  const s = useMemo(
    () =>
      StyleSheet.create({
        header: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const, paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.sm },
        title: { ...theme.typography.heading, color: theme.colors.text.primary },
        filterRow: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.xs, paddingHorizontal: theme.spacing.md, marginBottom: theme.spacing.md },
        emptyWrap: { flex: 1, justifyContent: "center" as const, alignItems: "center" as const, padding: theme.spacing.xl },
        emptyText: { fontSize: 15, color: theme.colors.text.secondary, textAlign: "center" as const },
        grid: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.md, paddingHorizontal: theme.spacing.md },
        item: { width: itemSize },
        itemCard: { padding: 0, overflow: "hidden" as const },
        itemImage: { width: "100%", aspectRatio: 1, borderRadius: theme.radius.md },
        itemPlaceholder: { width: "100%", aspectRatio: 1, backgroundColor: theme.colors.surface.elevated, alignItems: "center" as const, justifyContent: "center" as const, borderRadius: theme.radius.md },
        itemLabel: { ...theme.typography.caption, color: theme.colors.text.primary, padding: theme.spacing.xs, textAlign: "center" as const },
      }),
    [theme, itemSize]
  );

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
    >
      <View style={[s.header, { paddingTop: insets.top + theme.spacing.sm }]}>
        <Text style={s.title}>Closet</Text>
        <FAB onPress={() => router.push("/add-item")} />
      </View>

      <View style={s.filterRow}>
        {["All", ...CATEGORIES].map((c) => (
          <Tag key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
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
                  <Ionicons name="shirt-outline" size={40} color={theme.colors.text.secondary} />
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
