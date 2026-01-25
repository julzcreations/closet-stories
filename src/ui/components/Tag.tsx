import React from "react";
import { View, Pressable, Text, StyleProp, ViewStyle, TextStyle } from "react-native";
import { useTheme } from "@/lib/theme";

interface TagProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  /** Use when rendering on a dark overlay (e.g. image) */
  onOverlay?: boolean;
}

export function Tag({ label, active = false, onPress, style, textStyle, onOverlay = false }: TagProps) {
  const theme = useTheme();
  const c = onOverlay ? theme.components.tagOnOverlay : theme.components.tag;

  const containerStyle: StyleProp<ViewStyle> = [c.container, active && c.containerActive, style];
  const labelStyle: StyleProp<TextStyle> = [c.text, active && c.textActive, textStyle];

  const content = <Text style={labelStyle}>{label}</Text>;

  if (onPress) {
    return <Pressable onPress={onPress} style={containerStyle}>{content}</Pressable>;
  }
  return <View style={containerStyle}>{content}</View>;
}
