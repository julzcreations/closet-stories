import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing, colors } from "@/lib/theme";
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
  const insets = useSafeAreaInsets();

  const Wrapper = scroll ? ScrollView : View;
  const wrapperProps = scroll
    ? { contentContainerStyle: [s.content, { paddingBottom: insets.bottom + spacing.lg }], showsVerticalScrollIndicator: false }
    : { style: [s.content, { paddingBottom: insets.bottom + spacing.lg }] };

  if (loading) {
    return (
      <View style={[s.root, { paddingTop: insets.top }, style]}>
        <View style={s.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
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
          {onRetry && <Button title="Try again" onPress={onRetry} style={{ marginTop: spacing.md }} />}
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

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: spacing.md },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.lg },
  centeredText: { color: colors.textMuted, marginTop: spacing.sm },
  errorText: { color: colors.error, textAlign: "center" },
  emptyText: { color: colors.textMuted, textAlign: "center" },
});
