// LifeOS — design tokens. Single source for brand values.
// tailwind.config.ts imports `lifeosPalette`; globals.css defines the same
// values as CSS variables (--lifeos-*). Keep the two in sync when changing
// the palette.

export const lifeosPalette = {
  DEFAULT: "#555E9C",
  deep: "#3F4266",
  ink: "#0D0D18",
  mist: "#EEEEF4",
  periwinkle: "#9BA4E2",
} as const;

// Supporting hues used by the design (Tailwind's built-in violet scale
// matches these, so prefer violet-600/violet-700 classes where possible).
export const brandHex = {
  violet: "#7c3aed",
  violetDeep: "#6d28d9",
  focus: "#2563eb",
} as const;

export const fontFamilySans = [
  "var(--font-inter)",
  "ui-sans-serif",
  "system-ui",
  "sans-serif",
] as const;
