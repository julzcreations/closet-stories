import React, { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import {
  darkPalette,
  lightPalette,
  typography,
  spacing,
  radius,
  shadows,
  createComponentStyles,
  type Theme,
} from "./tokens";

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark" || colorScheme == null;

  const theme = useMemo<Theme>(() => {
    const colors = isDark ? darkPalette : lightPalette;
    const components = createComponentStyles(colors, typography, spacing, radius, shadows, isDark);
    return {
      colors,
      typography,
      spacing,
      radius,
      shadows,
      components,
    };
  }, [isDark]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
