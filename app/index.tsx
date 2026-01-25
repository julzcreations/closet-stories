import { useEffect, useMemo } from "react";
import { useRouter } from "expo-router";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuth } from "@/state/auth";
import { useTheme } from "@/lib/theme";

export default function Index() {
  const { session, isLoading } = useAuth();
  const router = useRouter();
  const theme = useTheme();

  const s = useMemo(
    () =>
      StyleSheet.create({
        container: { flex: 1, justifyContent: "center" as const, alignItems: "center" as const, backgroundColor: theme.colors.background.primary },
      }),
    [theme]
  );

  useEffect(() => {
    if (!isLoading) {
      if (session) {
        router.replace("/(tabs)/closet");
      } else {
        router.replace("/sign-in");
      }
    }
  }, [session, isLoading, router]);

  return (
    <View style={s.container}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
    </View>
  );
}
