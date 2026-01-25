import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { Button, Card } from "@/ui/components";
import { spacing, colors } from "@/lib/theme";
import { OAUTH_GOOGLE_ENABLED } from "@/types/constants";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.replace("/sign-in");
  }

  return (
    <View style={[s.container, { paddingTop: insets.top + spacing.md }]}>
      <Text style={s.title}>Settings</Text>

      <Card style={s.card}>
        <Text style={s.label}>Email</Text>
        <Text style={s.value}>{user?.email ?? "—"}</Text>
      </Card>

      {!OAUTH_GOOGLE_ENABLED && (
        <Card style={s.card}>
          <Button title="Continue with Google" onPress={() => {}} variant="secondary" disabled />
          <Text style={s.comingSoon}>Coming soon</Text>
        </Card>
      )}

      <Card style={s.card}>
        <Text style={s.comingSoonCard}>Coming soon: smart suggestions by weather & vibe ✨</Text>
      </Card>

      <Button title="Sign out" onPress={handleSignOut} variant="danger" style={s.signOut} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  label: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.xs },
  value: { fontSize: 16, color: colors.text },
  comingSoon: { fontSize: 12, color: colors.textMuted, textAlign: "center", marginTop: spacing.xs },
  comingSoonCard: { fontSize: 14, color: colors.textMuted, textAlign: "center" },
  signOut: { marginTop: spacing.xl },
});
