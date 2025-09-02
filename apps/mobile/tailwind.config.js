/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Palette centralized for entire app: brand, text, backgrounds, CTAs, semantic states
        transparent: "transparent",
        current: "currentColor",
        inherit: "inherit",

        // Brand / Primary accent (Peach Orange)
        brand: {
          50: "#FFF4EE",
          100: "#FFE8DC",
          200: "#FFD0B8",
          300: "#FFB68E",
          400: "#FFA368", // main accent (previous primary DEFAULT)
          500: "#FF9552",
          600: "#F87B2B",
          700: "#D5621D",
          800: "#B34E17",
          900: "#8C3B12",
        },

        // Neutral grayscale (for text / borders)
        neutral: {
          50: "#FAFAFA",
          100: "#F5F5F5",
          200: "#E5E5E5",
          300: "#D4D4D4",
          400: "#A3A3A3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
        },

        // Text semantics
        text: {
          primary: "#171717", // neutral-900
          secondary: "#404040", // neutral-700
          muted: "#737373", // neutral-500
          inverted: "#FFFFFF",
        },

        // Background surfaces
        background: {
          DEFAULT: "#F5F4EF", // off-white base
          subtle: "#FAFAFA", // neutral-50
          surface: "#FFFFFF",
          inverted: "#171717", // dark surface
        },

        // CTA button colors (use brand shades by default)
        cta: {
          DEFAULT: "#FFA368", // brand-400
          hover: "#FF9552", // brand-500
          active: "#F87B2B", // brand-600
          contrast: "#FFFFFF",
        },

        // Button variants for different purposes
        button: {
          primary: "#FFA368", // brand-400 (same as cta DEFAULT)
          secondary: "#F8F9FA", // light gray for secondary actions
          secondaryHover: "#E9ECEF", // slightly darker on hover
          secondaryBorder: "#DEE2E6", // border color for secondary buttons
        },

        // Notification / semantic status colors
        success: {
          50: "#ECFDF5",
          100: "#D1FAE5",
          200: "#A7F3D0",
          300: "#6EE7B7",
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
          700: "#047857",
          800: "#065F46",
          900: "#064E3B",
        },
        warning: {
          50: "#FFFBEB",
          100: "#FEF3C7",
          200: "#FDE68A",
          300: "#FCD34D",
          400: "#FBBF24",
          500: "#F59E0B",
          600: "#D97706",
          700: "#B45309",
          800: "#92400E",
          900: "#78350F",
        },
        error: {
          50: "#FEF2F2",
          100: "#FEE2E2",
          200: "#FECACA",
          300: "#FCA5A5",
          400: "#F87171",
          500: "#EF4444",
          600: "#DC2626",
          700: "#B91C1C",
          800: "#991B1B",
          900: "#7F1D1D",
        },
        info: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
          800: "#1E40AF",
          900: "#1E3A8A",
        },
        // Legacy alias to avoid breaking existing components (bg-primary, text-primary)
        primary: {
          DEFAULT: "#FFA368", // maps to brand-400
          light: "#FFBC8E", // previous light shade
        },
        // Legacy secondary (olive) still referenced in some screens
        secondary: {
          DEFAULT: "#7A8450",
          light: "#89945B",
          dark: "#5F663C",
        },
        // Icon colors
        icon: {
          primary: "#7A8450", // matches secondary DEFAULT
          secondary: "#A3B18A", // lighter variant
          neutral: "#737373", // default neutral icon
        },

        // Indicators / badges (small UI elements)
        indicator: {
          counter: "#E63946", // quantity counters / notifications
        },

        // Card backgrounds
        cardBg: {
          primary: "#F8FAFC", // default card background (ice white)
        },
      },
    },
  },
  plugins: [],
};
