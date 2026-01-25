/**
 * Centralized categories and moods. Used by forms and filters.
 */

export const CATEGORIES = [
  "Top",
  "Bottom",
  "Dress",
  "Outerwear",
  "Shoes",
  "Accessory",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Feature flag: set to true when OAuth (e.g. Google) is ready. Hides or enables OAuth buttons. */
export const OAUTH_GOOGLE_ENABLED = false;
