/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#F2720C', // Orange peach
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        secondary: {
          50: '#f7f8f4',
          100: '#eef0e8',
          200: '#dde2d1',
          300: '#c4cdb0',
          400: '#a7b589',
          500: '#8F9F5F', // Light olive green
          600: '#7a8a4f',
          700: '#626d40',
          800: '#505836',
          900: '#434a2f',
        },
        accent: {
          50: '#f4f5f2',
          100: '#e8eae4',
          200: '#d2d6c9',
          300: '#b4bca4',
          400: '#939e7b',
          500: '#6B7A3F', // Dark olive green
          600: '#5d6b37',
          700: '#4d572e',
          800: '#404827',
          900: '#363c22',
        },
        neutral: {
          50: '#F0E6D2', // Cream
          100: '#ede3cf',
          200: '#ddd0b8',
          300: '#c8b896',
          400: '#b39d70',
          500: '#a08751',
          600: '#8f7545',
          700: '#77603a',
          800: '#625033',
          900: '#52432c',
        },
      },
      fontFamily: {
        'inter-light': ['Inter-Light'],
        'inter-regular': ['Inter-Regular'],
        'inter-medium': ['Inter-Medium'],
        'inter-semibold': ['Inter-SemiBold'],
        'inter-bold': ['Inter-Bold'],
      },
      // Adaptações para mobile
      spacing: {
        'safe': '20px', // Safe area para notch
        'tab': '60px',  // Altura da tab bar
      },
    },
  },
  plugins: [],
}; 