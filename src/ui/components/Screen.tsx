import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/lib/theme";
import { Button } from "./Button";

interface ScreenProps {
  children: React.ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  empty?: string | null;
  style?: ViewStyle;
  scroll?: boolean;
}

export function Screen({
  children,
  loading = false,
  error = null,
  onRetry,
  empty = null,
  style,
  scroll = true,
}: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const s = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1, backgroundColor: theme.colors.background.primary },
        content: { flexGrow: 1, paddingTop: theme.spacing.sm, paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.md },
        centered: { flex: 1, justifyContent: "center" as const, alignItems: "center" as const, padding: theme.spacing.lg },
        centeredText: { color: theme.colors.text.secondary, marginTop: theme.spacing.sm },
        errorText: { color: theme.colors.error, textAlign: "center" as const },
        emptyText: { color: theme.colors.text.secondary, textAlign: "center" as const },
      }),
    [theme]
  );

  const Wrapper = scroll ? ScrollView : View;
  const wrapperProps = scroll
    ? { contentContainerStyle: [s.content, { paddingBottom: insets.bottom + theme.spacing.lg }], showsVerticalScrollIndicator: false }
    : { style: [s.content, { paddingBottom: insets.bottom + theme.spacing.lg }] };

  if (loading) {
    return (
      <View style={[s.root, { paddingTop: insets.top }, style]}>
        <View style={s.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={s.centeredText}>Loading…</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[s.root, { paddingTop: insets.top }, style]}>
        <View style={s.centered}>
          <Text style={s.errorText}>{error}</Text>
          {onRetry && <Button title="Try again" onPress={onRetry} style={{ marginTop: theme.spacing.md }} />}
        </View>
      </View>
    );
  }

  if (empty) {
    return (
      <View style={[s.root, { paddingTop: insets.top }, style]}>
        <View style={s.centered}>
          <Text style={s.emptyText}>{empty}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[s.root, { paddingTop: insets.top }, style]}>
      <Wrapper {...wrapperProps}>{children}</Wrapper>
    </View>
  );
}
