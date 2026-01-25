/**
 * Centralized design system tokens.
 * Warm, soft, journal-like aesthetic. Light = creamy/warm, Dark = soft charcoal.
 * No glow effects; cards are cozy with gentle borders.
 * Headings use Lora (warmer, personal serif); body stays readable.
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
// Typography (Lora: warmer, personal, legible serif for headings and captions)
// fontFamily set at runtime after fonts load (Lora_*).
// ---------------------------------------------------------------------------

export const typography = {
  display: {
    fontSize: 28,
    fontWeight: "700" as const,
    fontFamily: "Lora_700Bold",
  },
  heading: {
    fontSize: 22,
    fontWeight: "600" as const,
    fontFamily: "Lora_600SemiBold",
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
  /** Lora for journal descriptions / elegant captions */
  captionSerif: {
    fontSize: 14,
    fontWeight: "400" as const,
    fontFamily: "Lora_400Regular",
  },
  /** Journal titles/notes: cozy, memory-like, not overdone */
  journalNote: {
    fontSize: 15,
    fontWeight: "400" as const,
    fontFamily: "Lora_400Regular",
    letterSpacing: 0.25,
  },
  /** Primary button: crisp, readable */
  button: {
    fontSize: 16,
    fontWeight: "600" as const,
    letterSpacing: 0.2,
  },
  /** Primary button with warm brown text: slightly lighter weight */
  buttonWarm: {
    fontSize: 16,
    fontWeight: "500" as const,
    letterSpacing: 0.2,
  },
  /** CTA button: editorial, lighter weight, more letter-spacing */
  buttonCTA: {
    fontSize: 16,
    fontWeight: "400" as const,
    letterSpacing: 0.3,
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
  /** Gold/beige accent for journal cards, FAB, vibe tags in dark; muted brown in light */
  accent: string;
  /** Text on accent bg (e.g. vibe tag pills) */
  onAccent: string;
  /** Text/icon on primary bg (FAB, active tags) */
  onPrimary: string;
  /** Primary button text when using white (better contrast on lilac) */
  primaryTextOnPrimary: string;
  /** Deep warm brown for primaryWarm button text */
  brown900: string;
  /** Medium warm brown */
  brown700: string;
  /** Espresso: darker brown for CTA button text only (deeper than headings) */
  espresso: string;
  /** Barely-there 1px border on primary buttons: rgba(brown, 0.06–0.10) */
  primaryBorder: string;
  /** Subtle border for primaryWarm (low-alpha) */
  primaryWarmBorder: string;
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

/** Light: creamy, warm (not stark white); muted brown for primary actions */
export const lightPalette: ColorPalette = {
  background: { primary: "#faf8f5" },
  surface: { base: "#f3efe8", elevated: "#ebe5dc" },
  text: { primary: "#2c2a26", secondary: "#6b6560", inverse: "#fff" },
  primary: "#e2cfe6",
  primaryMuted: "#c9b8ce",
  accent: "#6d553c",
  onAccent: "#fff",
  onPrimary: "#6d553c",
  primaryTextOnPrimary: "#ffffff",
  brown900: "#3d3329",
  brown700: "#5a4a38",
  espresso: "#2a231c",
  primaryBorder: "rgba(61,51,41,0.08)",
  primaryWarmBorder: "rgba(61,51,41,0.18)",
  error: "#b07d7d",
  success: "#3d9f7a",
  border: { default: "#e5dfd6" },
  overlay: {
    scrim: "rgba(0,0,0,0.5)",
    onScrim: "#fff",
    chipBg: "rgba(255,255,255,0.2)",
    chipBorder: "rgba(255,255,255,0.45)",
  },
};

/** Dark: soft charcoal; gold/beige accent, no glow */
export const darkPalette: ColorPalette = {
  background: { primary: "#262626" },
  surface: { base: "#2c2c2c", elevated: "#333" },
  text: { primary: "#e8e8e8", secondary: "#9a968f", inverse: "#262626" },
  primary: "#e2cfe6",
  primaryMuted: "#c9b8ce",
  accent: "#d5b68a",
  onAccent: "#262626",
  onPrimary: "#262626",
  primaryTextOnPrimary: "#ffffff",
  brown900: "#262626",
  brown700: "#4a4038",
  espresso: "#1a1a1a",
  primaryBorder: "rgba(0,0,0,0.10)",
  primaryWarmBorder: "rgba(0,0,0,0.14)",
  error: "#c49494",
  success: "#3db88a",
  border: { default: "#3a3a3a" },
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
  sh: typeof shadows,
  isDark: boolean
) {
  return {
    card: {
      base: {
        backgroundColor: colors.surface.base,
        borderRadius: r.lg,
        padding: sp.md,
        borderWidth: 1,
        borderColor: colors.border.default,
        ...(isDark ? {} : sh.sm),
      },
    },

    button: {
      base: {
        paddingVertical: sp.sm,
        paddingHorizontal: sp.md,
        borderRadius: r.md,
        alignItems: "center" as const,
        justifyContent: "center" as const,
        minHeight: 40,
      },
      primary: {
        backgroundColor: colors.primary,
        borderWidth: 1,
        borderColor: colors.primaryBorder,
      },
      primaryWarm: {
        backgroundColor: colors.primary,
        borderWidth: 1,
        borderColor: colors.primaryBorder,
      },
      secondary: {
        backgroundColor: colors.surface.elevated,
        borderWidth: 1,
        borderColor: colors.border.default,
      },
      ghost: { backgroundColor: "transparent" as const },
      danger: {
        backgroundColor: colors.error,
        paddingVertical: sp.xs,
        paddingHorizontal: sp.sm,
        minHeight: 36,
      },
      disabled: { opacity: 0.5 },
      text: { ...typo.button },
      text_primary: { ...typo.buttonWarm, color: colors.espresso },
      text_primaryWarm: { ...typo.buttonCTA, color: colors.espresso },
      text_secondary: { color: colors.text.primary, fontWeight: "400" as const },
      text_ghost: { color: colors.primary },
      text_danger: { ...typo.buttonWarm, color: colors.text.inverse },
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
      textActive: { color: colors.onPrimary },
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
      textActive: { color: colors.onPrimary },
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

    /** Photo frame: dashed in light, solid in dark (no glow) */
    photoFrame: isDark
      ? {
          borderWidth: 2,
          borderStyle: "solid" as const,
          borderColor: colors.border.default,
          borderRadius: r.md,
        }
      : {
          borderWidth: 2,
          borderStyle: "dashed" as const,
          borderColor: colors.border.default,
          borderRadius: r.md,
        },
  };
}
