import React, { createContext, useContext, useMemo } from "react";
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

/** MVP: always light. darkPalette + isDark in createComponentStyles stay so we can add an in-app theme toggle (e.g. Settings) later. */
const isDark = false;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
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
