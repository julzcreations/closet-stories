import { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, Dimensions, TextInput } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/state/auth";
import { useClosetItems } from "@/features/closet/hooks";
import { getErrorMessage } from "@/lib/errors";
import { Screen, Card, FAB, Tag } from "@/ui/components";
import { useTheme } from "@/lib/theme";
import { CATEGORIES } from "@/types/constants";

const COLS = 2;

export default function ClosetScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [category, setCategory] = useState<string | null>("All");
  const [search, setSearch] = useState("");
  const { data: items, isLoading, error, refetch } = useClosetItems(user?.id, category);
  const router = useRouter();

  const GAP = theme.spacing.md;
  const { width } = Dimensions.get("window");
  const contentPad = theme.spacing.md * 2;
  const containerMargin = theme.spacing.sm * 2;
  const containerPad = theme.spacing.md * 2;
  const innerWidth = width - contentPad - containerMargin - containerPad;
  const itemSize = (innerWidth - GAP * (COLS - 1)) / COLS;

  const s = useMemo(
    () =>
      StyleSheet.create({
        header: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const, paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.sm },
        title: { ...theme.typography.heading, color: theme.colors.text.primary },
        container: {
          flex: 1,
          marginHorizontal: theme.spacing.sm,
          backgroundColor: theme.colors.surface.elevated,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
          overflow: "hidden" as const,
        },
        searchRow: { flexDirection: "row" as const, alignItems: "center" as const, backgroundColor: theme.colors.surface.base, borderRadius: theme.radius.full, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm, marginBottom: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border.default },
        searchIcon: { marginRight: theme.spacing.sm },
        searchInput: { flex: 1, fontSize: 16, color: theme.colors.text.primary, paddingVertical: 0 },
        filterIcon: { marginLeft: theme.spacing.xs, display: "none" as const },
        filterRow: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.xs, marginBottom: theme.spacing.md },
        emptyWrap: { flex: 1, justifyContent: "center" as const, alignItems: "center" as const, padding: theme.spacing.xl },
        emptyText: { fontSize: 15, color: theme.colors.text.secondary, textAlign: "center" as const },
        grid: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.md },
        item: { width: itemSize },
        itemCard: { padding: 0, overflow: "hidden" as const },
        itemImage: { width: "100%", aspectRatio: 1, borderRadius: theme.radius.md },
        itemPlaceholder: { width: "100%", aspectRatio: 1, backgroundColor: theme.colors.surface.base, alignItems: "center" as const, justifyContent: "center" as const, borderRadius: theme.radius.md },
        itemImageWrap: { width: "100%", aspectRatio: 1, position: "relative" as const, overflow: "hidden" as const, borderRadius: theme.radius.md },
        labelOverlay: {
          position: "absolute" as const,
          bottom: 0,
          left: 0,
          right: 0,
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.sm,
          backgroundColor: "rgba(0,0,0,0.5)",
        },
        labelOverlayText: { fontSize: 12, color: "#fff", fontWeight: "500" as const },
      }),
    [theme, itemSize]
  );

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
    >
      <View style={[s.header, { paddingTop: theme.spacing.sm }]}>
        <Text style={s.title}>My Wardrobe</Text>
        <FAB onPress={() => router.push("/add-item")} />
      </View>

      <View style={s.container}>
        <View style={s.searchRow}>
          <Ionicons name="search-outline" size={20} color={theme.colors.text.secondary} style={s.searchIcon} />
          <TextInput
            style={s.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search"
            placeholderTextColor={theme.colors.text.secondary}
          />
          <Ionicons name="options-outline" size={20} color={theme.colors.text.secondary} style={s.filterIcon} />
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
                  <View style={s.itemImageWrap}>
                    {it.imageUrl ? (
                      <Image source={{ uri: it.imageUrl }} style={s.itemImage} contentFit="cover" />
                    ) : (
                      <View style={s.itemPlaceholder}>
                        <Ionicons name="shirt-outline" size={40} color={theme.colors.text.secondary} />
                      </View>
                    )}
                    <View style={s.labelOverlay}>
                      <Text style={s.labelOverlayText} numberOfLines={1}>
                        {it.name || it.category || "Item"}
                      </Text>
                    </View>
                  </View>
                </Card>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}
