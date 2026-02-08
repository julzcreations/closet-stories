import { useState, useMemo } from "react";
import { View, Text, StyleSheet, Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { Button, Card } from "@/ui/components";
import { useTheme } from "@/lib/theme";
export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, signOut, deleteAccount } = useAuth();
  const router = useRouter();
  const [deleteLoading, setDeleteLoading] = useState(false);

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
        deleteAccount: { marginTop: theme.spacing.md },
      }),
    [theme]
  );

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      // Ignore (e.g. 401 Invalid JWT when session expired); we still redirect so user can sign in again.
    }
    router.replace("/sign-in");
  }

  function handleDeleteAccountPress() {
    Alert.alert(
      "Delete account",
      "Are you sure? This will permanently delete your account and all your closet and outfit data. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleteLoading(true);
            try {
              const { error } = await deleteAccount();
              if (error) throw new Error(error.message);
              await signOut();
              router.replace("/sign-in");
            } catch (e) {
              const msg =
                e instanceof Error ? e.message : "Something went wrong.";
              Alert.alert("Error", msg);
            } finally {
              setDeleteLoading(false);
            }
          },
        },
      ]
    );
  }

  return (
    <View style={[s.container, { paddingTop: insets.top + theme.spacing.sm }]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + theme.spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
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

        <Button
          title="Delete account"
          onPress={handleDeleteAccountPress}
          variant="secondary"
          loading={deleteLoading}
          disabled={deleteLoading}
          style={s.deleteAccount}
          textStyle={{ color: theme.colors.text.secondary }}
        />
      </ScrollView>
    </View>
  );
}
