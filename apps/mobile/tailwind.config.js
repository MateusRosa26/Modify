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
        // Brand colors – peach orange as new primary accent used for buttons/CTAs
        primary: {
          DEFAULT: "#FFA368", // Peach Orange (primary accent)
          light: "#FFBC8E", // Light Peach (used in subtle backgrounds)
        },
        // Secondary can now serve as the former olive (rarely used)
        secondary: {
          DEFAULT: "#7A8450", // Olive (demoted to secondary / legacy)
        },
        background: {
          DEFAULT: "#F5F4EF", // Off-white
        },
      },
    },
  },
  plugins: [],
};
