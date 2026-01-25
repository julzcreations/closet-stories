import React, { useMemo } from "react";
import { TextInput, Text, View, StyleSheet, TextInputProps } from "react-native";
import { useTheme } from "@/lib/theme";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...rest }: InputProps) {
  const theme = useTheme();
  const c = useMemo(() => theme.components.input, [theme]);

  return (
    <View style={c.wrap}>
      {label ? <Text style={c.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={theme.colors.text.secondary}
        style={[c.input, error ? c.inputError : null, style]}
        {...rest}
      />
      {error ? <Text style={c.error}>{error}</Text> : null}
    </View>
  );
}
