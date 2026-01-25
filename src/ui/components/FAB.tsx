import React from "react";
import { Pressable, StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";

interface FABProps {
  onPress: () => void;
  /** Ionicon name, e.g. "add" */
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  hitSlop?: number;
}

export function FAB({ onPress, icon = "add", style, hitSlop = 12 }: FABProps) {
  const theme = useTheme();
  const base = theme.components.fab.base;

  return (
    <Pressable onPress={onPress} hitSlop={hitSlop} style={[base, style]}>
      <Ionicons name={icon} size={28} color={theme.colors.text.inverse} />
    </Pressable>
  );
}
