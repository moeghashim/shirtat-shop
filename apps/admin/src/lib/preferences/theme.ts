const THEME_MODE_OPTIONS = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "System", value: "system" },
] as const;

export const THEME_MODE_VALUES = THEME_MODE_OPTIONS.map((o) => o.value);
export type ThemeMode = (typeof THEME_MODE_VALUES)[number];
export type ResolvedThemeMode = "light" | "dark";

// --- generated:themePresets:start ---

export const THEME_PRESET_OPTIONS = [
  {
    label: "Default",
    value: "default",
    primary: {
      light: "#000000",
      dark: "#ffffff",
    },
  },
  {
    label: "Cobalt",
    value: "cobalt",
    primary: {
      light: "#0b57f0",
      dark: "#7aa7ff",
    },
  },
  {
    label: "Emerald",
    value: "emerald",
    primary: {
      light: "#006b46",
      dark: "#34d399",
    },
  },
  {
    label: "Graphite",
    value: "graphite",
    primary: {
      light: "#303948",
      dark: "#d1d8e4",
    },
  },
  {
    label: "Iris",
    value: "iris",
    primary: {
      light: "#5b21b6",
      dark: "#c4b5fd",
    },
  },
  {
    label: "Pine",
    value: "pine",
    primary: {
      light: "#115e59",
      dark: "#5eead4",
    },
  },
  {
    label: "Shirtat",
    value: "shirtat",
    primary: {
      light: "#000000",
      dark: "#ffffff",
    },
  },
  {
    label: "Violet",
    value: "violet",
    primary: {
      light: "#6435e9",
      dark: "#a993ff",
    },
  },
] as const;

export const THEME_PRESET_VALUES = THEME_PRESET_OPTIONS.map((p) => p.value);

export type ThemePreset = (typeof THEME_PRESET_OPTIONS)[number]["value"];

// --- generated:themePresets:end ---
