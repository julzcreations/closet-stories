import { View, Text, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/state/auth";
import { useOutfits } from "@/features/outfits/hooks";
import { getErrorMessage } from "@/lib/errors";
import { getMoodByKey } from "@/types/moods";
import { Screen, Card } from "@/ui/components";
import { spacing, colors } from "@/lib/theme";

export default function OutfitsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { data: outfits, isLoading, error, refetch } = useOutfits(user?.id);
  const router = useRouter();

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
    >
      <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={s.title}>Outfits</Text>
        <Pressable onPress={() => router.push("/add-outfit")} style={s.fab} hitSlop={12}>
          <Ionicons name="add" size={28} color="#fff" />
        </Pressable>
      </View>

      {!isLoading && !error && (outfits ?? []).length === 0 ? (
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>No outfits yet. Tap + to add one.</Text>
        </View>
      ) : (
      <View style={s.list}>
        {(outfits ?? []).map((o) => (
          <Pressable key={o.id} onPress={() => {}} style={s.outfitWrap}>
            <Card style={s.outfit}>
              <Text style={s.outfitDate}>{o.date}</Text>
              {(() => {
                const m = o.mood ? getMoodByKey(o.mood) : null;
                const text = m ? `${m.emoji} ${m.label}` : o.mood;
                return text ? <Text style={s.outfitMood}>{text}</Text> : null;
              })()}
              {o.notes ? <Text style={s.outfitNotes} numberOfLines={2}>{o.notes}</Text> : null}
            </Card>
          </Pressable>
        ))}
      </View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  title: { fontSize: 24, fontWeight: "700", color: colors.text },
  fab: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  emptyWrap: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.xl },
  emptyText: { fontSize: 15, color: colors.textMuted, textAlign: "center" },
  list: { paddingHorizontal: spacing.md, gap: spacing.sm },
  outfitWrap: { marginBottom: spacing.sm },
  outfit: { padding: spacing.md },
  outfitDate: { fontSize: 16, fontWeight: "600", color: colors.text },
  outfitMood: { fontSize: 14, color: colors.primary, marginTop: spacing.xs },
  outfitNotes: { fontSize: 13, color: colors.textMuted, marginTop: spacing.xs },
});
