export type ColorPalette = {
  // Backgrounds
  background: string;
  backgroundSecondary: string;
  cardBackground: string;
  cardBackgroundElevated: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  inverseText: string;

  // Actions & Interactives
  primary: string;
  primaryHover: string;
  primaryDisabled: string;
  accent: string;
  accentHover: string;
  accentDisabled: string;

  // Borders & Dividers
  border: string;
  borderLight: string;

  // Status Colors
  error: string;
  errorLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  info: string;
  infoLight: string;

  // Overlays
  overlay: string;
  shimmer: string;
};

export const lightColors: ColorPalette = {
  // Backgrounds - Modern, clean whites with subtle warmth
  background: "#FAFBFC",              // Softer, warmer white
  backgroundSecondary: "#F5F7FA",     // Very subtle grey
  cardBackground: "#FFFFFF",
  cardBackgroundElevated: "#FFFFFF",

  // Text - High contrast with modern feel
  textPrimary: "#0F1419",             // Rich, deep black
  textSecondary: "#536471",           // Refined grey
  textTertiary: "#8B98A5",            // Lighter grey
  inverseText: "#FFFFFF",

  // Actions - Vibrant, modern gradients
  primary: "#5B67F0",                 // Modern indigo/purple 
  primaryHover: "#4752C4",
  primaryDisabled: "#A5ADDD",
  accent: "#10B981",                  // Fresh green (Emerald from Tailwind)
  accentHover: "#059669",
  accentDisabled: "#A7F3D0",

  // Borders - Subtle and modern
  border: "#E9ECF0",
  borderLight: "#F1F3F5",

  // Status - Modern, vibrant status colors
  error: "#EF4444",                   // Red 500
  errorLight: "#FEE2E2",              // Red 100
  success: "#10B981",                 // Emerald 500
  successLight: "#D1FAE5",            // Emerald 100
  warning: "#F59E0B",                 // Amber 500
  warningLight: "#FEF3C7",            // Amber 100
  info: "#3B82F6",                    // Blue 500
  infoLight: "#DBEAFE",               // Blue 100

  // Overlays
  overlay: "rgba(15, 20, 25, 0.4)",
  shimmer: "rgba(255, 255, 255, 0.8)",
};

export const darkColors: ColorPalette = {
  // Backgrounds - Keep existing dark navy theme
  background: "#0A1A2F",
  backgroundSecondary: "#0D1F38",
  cardBackground: "#152945",
  cardBackgroundElevated: "#1A3252",

  // Text - Keep existing
  textPrimary: "#F4F6F8",
  textSecondary: "#B0C4DE",
  textTertiary: "#7A90A8",
  inverseText: "#0A1A2F",

  // Actions - Keep existing emerald/mint theme
  primary: "#00B686",
  primaryHover: "#00D99E",
  primaryDisabled: "#006B52",
  accent: "#4ADEB5",
  accentHover: "#6FE8C8",
  accentDisabled: "#9AECD7",

  // Borders
  border: "#1F3A5A",
  borderLight: "#152945",

  // Status Colors
  error: "#E03B3B",
  errorLight: "#4D1B1B",
  success: "#4ADEB5",
  successLight: "#1B4D3D",
  warning: "#FBBF24",
  warningLight: "#4D3E1B",
  info: "#60A5FA",
  infoLight: "#1B3A4D",

  // Overlays
  overlay: "rgba(10, 26, 47, 0.7)",
  shimmer: "rgba(74, 222, 181, 0.15)",
};

// Enhanced Spacing System (4px base)
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// Enhanced Typography Scale
export const typography = {
  // Display
  displayLarge: {
    fontSize: 48,
    fontWeight: "700" as const,
    lineHeight: 56,
  },
  displayMedium: {
    fontSize: 36,
    fontWeight: "700" as const,
    lineHeight: 44,
  },

  // Headings
  h1: {
    fontSize: 32,
    fontWeight: "700" as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: 28,
    fontWeight: "600" as const,
    lineHeight: 36,
  },
  h3: {
    fontSize: 24,
    fontWeight: "600" as const,
    lineHeight: 32,
  },
  h4: {
    fontSize: 20,
    fontWeight: "600" as const,
    lineHeight: 28,
  },

  // Body
  bodyLarge: {
    fontSize: 18,
    fontWeight: "400" as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
  },

  // Labels & Captions
  label: {
    fontSize: 14,
    fontWeight: "500" as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
    lineHeight: 16,
  },
  captionSmall: {
    fontSize: 11,
    fontWeight: "400" as const,
    lineHeight: 14,
  },

  // Legacy (for backwards compatibility)
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "500" as const,
  },
};

// Border Radius System
export const borderRadius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

// Shadow System (elevation)
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 12,
  },
};

// Animation Durations (in ms)
export const animations = {
  fastest: 100,
  fast: 200,
  normal: 300,
  slow: 400,
  slowest: 500,
};

// Animation Easing Curves
export const easing = {
  linear: 'linear',
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
};
