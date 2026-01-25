import React, { useMemo } from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from "react-native";
import { useTheme } from "@/lib/theme";

type Variant = "primary" | "primaryWarm" | "secondary" | "ghost" | "danger";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  style,
  textStyle,
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const styles = useMemo(() => {
    const c = theme.components.button;
    return StyleSheet.create({
      base: c.base,
      primary: c.primary,
      primaryWarm: c.primaryWarm,
      secondary: c.secondary,
      ghost: c.ghost,
      danger: c.danger,
      disabled: c.disabled,
      text: c.text,
      text_primary: c.text_primary,
      text_primaryWarm: c.text_primaryWarm,
      text_secondary: c.text_secondary,
      text_ghost: c.text_ghost,
      text_danger: c.text_danger,
    });
  }, [theme]);

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.base,
        styles[variant],
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === "primary" || variant === "primaryWarm"
              ? theme.colors.espresso
              : variant === "danger"
                ? theme.colors.text.inverse
                : theme.colors.primary
          }
        />
      ) : (
        <Text style={[styles.text, styles[`text_${variant}`], textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
