import { useMemo } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "@/state/auth";
import { useOutfits } from "@/features/outfits/hooks";
import { getErrorMessage } from "@/lib/errors";
import { getMoodByKey } from "@/types/moods";
import { Screen, Card, FAB } from "@/ui/components";
import { useTheme } from "@/lib/theme";

export default function OutfitsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const router = useRouter();
  const { data: outfits, isLoading, error, refetch } = useOutfits(user?.id);

  const s = useMemo(
    () =>
      StyleSheet.create({
        header: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const, paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.md },
        title: { ...theme.typography.heading, color: theme.colors.text.primary },
        emptyWrap: { flex: 1, justifyContent: "center" as const, alignItems: "center" as const, padding: theme.spacing.xl },
        emptyText: { fontSize: 15, color: theme.colors.text.secondary, textAlign: "center" as const },
        list: { paddingHorizontal: theme.spacing.md, gap: theme.spacing.sm },
        outfitWrap: { marginBottom: theme.spacing.sm },
        outfit: { padding: theme.spacing.md },
        outfitDate: { fontSize: 16, fontWeight: "600" as const, color: theme.colors.text.primary },
        outfitMood: { fontSize: 14, color: theme.colors.primary, marginTop: theme.spacing.xs },
        outfitNotes: { ...theme.typography.caption, color: theme.colors.text.secondary, marginTop: theme.spacing.xs },
      }),
    [theme]
  );

  return (
    <Screen
      loading={isLoading}
      error={error ? getErrorMessage(error) : null}
      onRetry={refetch}
    >
      <View style={[s.header, { paddingTop: insets.top + theme.spacing.sm }]}>
        <Text style={s.title}>Outfits</Text>
        <FAB onPress={() => router.push("/add-outfit")} />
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
