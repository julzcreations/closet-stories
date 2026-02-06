import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { Button, Card } from "@/ui/components";
import { useTheme } from "@/lib/theme";
export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const router = useRouter();

  const s = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: theme.colors.background.primary,
          padding: theme.spacing.md,
        },
        title: {
          ...theme.typography.heading,
          color: theme.colors.text.primary,
          marginBottom: theme.spacing.lg,
        },
        card: { marginBottom: theme.spacing.md },
        label: {
          fontSize: 12,
          color: theme.colors.text.secondary,
          marginBottom: theme.spacing.xs,
        },
        value: { ...theme.typography.body, color: theme.colors.text.primary },
        comingSoon: {
          fontSize: 12,
          color: theme.colors.text.secondary,
          textAlign: "left" as const,
          marginTop: theme.spacing.xs,
        },
        comingSoonCard: {
          ...theme.typography.label,
          color: theme.colors.text.secondary,
          textAlign: "left" as const,
        },
        signOut: { marginTop: theme.spacing.xl },
      }),
    [theme]
  );

  async function handleSignOut() {
    await signOut();
    router.replace("/sign-in");
  }

  return (
    <View style={[s.container, { paddingTop: insets.top + theme.spacing.sm }]}>
      <Text style={s.title}>Settings</Text>

      <Card style={s.card}>
        <Text style={s.label}>Email</Text>
        <Text style={s.value}>{user?.email ?? "—"}</Text>
      </Card>

      {/* Commented out for App Store review – do not show Google sign-in until implemented
      <Card style={s.card}>
        <Button title="Continue with Google" onPress={() => {}} variant="secondary" disabled />
        <Text style={s.comingSoon}>Coming soon</Text>
      </Card>
      */}

      <Card style={s.card}>
        <Text style={s.comingSoonCard}>
          Coming soon: smart suggestions by weather & vibe
        </Text>
      </Card>

      <Button
        title="Sign out"
        onPress={handleSignOut}
        variant="danger"
        style={s.signOut}
      />
    </View>
  );
}
