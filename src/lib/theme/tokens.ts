/**
 * Centralized design system tokens.
 * Warm, soft, journal-like aesthetic. Light = creamy/warm, Dark = soft charcoal.
 * No glow effects; cards are cozy with gentle borders.
 */

// ---------------------------------------------------------------------------
// Spacing (mode-agnostic)
// ---------------------------------------------------------------------------

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// ---------------------------------------------------------------------------
// Border radius
// ---------------------------------------------------------------------------

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

// ---------------------------------------------------------------------------
// Typography (modern editorial / soft sans; default heading = display-style)
// ---------------------------------------------------------------------------

export const typography = {
  display: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 13,
    fontWeight: "400" as const,
  },
  label: {
    fontSize: 14,
    fontWeight: "500" as const,
  },
};

// ---------------------------------------------------------------------------
// Shadows (minimal, no glow)
// ---------------------------------------------------------------------------

export const shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
};

// ---------------------------------------------------------------------------
// Color palettes (semantic, light + dark)
// ---------------------------------------------------------------------------

export type ColorPalette = {
  background: { primary: string };
  surface: { base: string; elevated: string };
  text: { primary: string; secondary: string; inverse: string };
  primary: string;
  primaryMuted: string;
  error: string;
  success: string;
  border: { default: string };
  overlay: {
    scrim: string;
    onScrim: string;
    chipBg: string;
    chipBorder: string;
  };
};

/** Light: creamy, warm (not stark white) */
export const lightPalette: ColorPalette = {
  background: { primary: "#faf8f5" },
  surface: { base: "#f3efe8", elevated: "#ebe5dc" },
  text: { primary: "#2c2a26", secondary: "#6b6560", inverse: "#fff" },
  primary: "#8b7ab8",
  primaryMuted: "#7a6a9e",
  error: "#c75c5c",
  success: "#3d9f7a",
  border: { default: "#e5dfd6" },
  overlay: {
    scrim: "rgba(0,0,0,0.5)",
    onScrim: "#fff",
    chipBg: "rgba(255,255,255,0.2)",
    chipBorder: "rgba(255,255,255,0.45)",
  },
};

/** Dark: soft charcoal (not pure black), no harsh glow */
export const darkPalette: ColorPalette = {
  background: { primary: "#1a1a1f" },
  surface: { base: "#23232a", elevated: "#2c2c34" },
  text: { primary: "#f2f1ed", secondary: "#9a968f", inverse: "#fff" },
  primary: "#a78bfa",
  primaryMuted: "#8b6ee8",
  error: "#e07a7a",
  success: "#3db88a",
  border: { default: "#3a3a42" },
  overlay: {
    scrim: "rgba(0,0,0,0.6)",
    onScrim: "#fff",
    chipBg: "rgba(255,255,255,0.18)",
    chipBorder: "rgba(255,255,255,0.4)",
  },
};

// ---------------------------------------------------------------------------
// Reusable component styles (Card, Button, Input, Tag, FAB, photo frame)
// ---------------------------------------------------------------------------

export type Theme = {
  colors: ColorPalette;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: typeof shadows;
  components: ReturnType<typeof createComponentStyles>;
};

export function createComponentStyles(
  colors: ColorPalette,
  typo: typeof typography,
  sp: typeof spacing,
  r: typeof radius,
  sh: typeof shadows
) {
  return {
    card: {
      base: {
        backgroundColor: colors.surface.base,
        borderRadius: r.lg,
        padding: sp.md,
        borderWidth: 1,
        borderColor: colors.border.default,
        ...sh.sm,
      },
    },

    button: {
      base: {
        paddingVertical: sp.md,
        paddingHorizontal: sp.lg,
        borderRadius: r.md,
        alignItems: "center" as const,
        justifyContent: "center" as const,
        minHeight: 48,
      },
      primary: { backgroundColor: colors.primary },
      secondary: {
        backgroundColor: colors.surface.elevated,
        borderWidth: 1,
        borderColor: colors.border.default,
      },
      ghost: { backgroundColor: "transparent" as const },
      danger: { backgroundColor: colors.error },
      disabled: { opacity: 0.5 },
      text: { fontSize: 16, fontWeight: "600" as const },
      text_primary: { color: colors.text.inverse },
      text_secondary: { color: colors.text.primary },
      text_ghost: { color: colors.primary },
      text_danger: { color: colors.text.inverse },
    },

    input: {
      wrap: { marginBottom: sp.md },
      label: {
        ...typo.label,
        color: colors.text.secondary,
        marginBottom: sp.xs,
      },
      input: {
        backgroundColor: colors.surface.base,
        borderWidth: 1,
        borderColor: colors.border.default,
        borderRadius: r.md,
        paddingVertical: sp.md,
        paddingHorizontal: sp.md,
        color: colors.text.primary,
        fontSize: 16,
      },
      inputError: { borderColor: colors.error },
      error: { color: colors.error, fontSize: 12, marginTop: sp.xs },
    },

    tag: {
      container: {
        paddingHorizontal: sp.sm,
        paddingVertical: sp.xs,
        borderRadius: r.full,
        backgroundColor: colors.surface.base,
        borderWidth: 1,
        borderColor: colors.border.default,
      },
      containerActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
      },
      text: { fontSize: 13, color: colors.text.secondary },
      textActive: { color: colors.text.inverse },
    },

    tagOnOverlay: {
      container: {
        paddingHorizontal: sp.sm,
        paddingVertical: sp.xs,
        borderRadius: r.full,
        backgroundColor: colors.overlay.chipBg,
        borderWidth: 1,
        borderColor: colors.overlay.chipBorder,
      },
      containerActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
      },
      text: { fontSize: 13, color: colors.overlay.onScrim },
      textActive: { color: colors.text.inverse },
    },

    fab: {
      base: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: "center" as const,
        justifyContent: "center" as const,
        backgroundColor: colors.primary,
      },
    },

    /** Dashed border for photo frame (e.g. New Entry) */
    photoFrame: {
      borderWidth: 2,
      borderStyle: "dashed" as const,
      borderColor: colors.border.default,
      borderRadius: r.md,
    },
  };
}
