/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    // Incluir packages compartilhados
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Paleta do Modify - Fashion Marketplace
        primary: {
          50: '#fef7ed',
          100: '#fdedd3',
          200: '#fbd6a5',
          300: '#f8b86d',
          400: '#f59132',
          500: '#F2720C', // Laranja pêssego - cor primária
          600: '#e35807',
          700: '#bc4208',
          800: '#97350e',
          900: '#7c2d0f',
        },
        secondary: {
          50: '#f7f8f0',
          100: '#eef0e0',
          200: '#dde2c2',
          300: '#c8d09e',
          400: '#b5c07d',
          500: '#8F9F5F', // Verde oliva claro - contraponto
          600: '#7a8651',
          700: '#656d44',
          800: '#525739',
          900: '#434831',
        },
        accent: {
          50: '#f4f6f0',
          100: '#e8ede0',
          200: '#d2dbc2',
          300: '#b7c59e',
          400: '#9eaf7d',
          500: '#6B7A3F', // Verde oliva escuro - destaque
          600: '#5d6937',
          700: '#4f572f',
          800: '#424729',
          900: '#373b24',
        },
        neutral: {
          50: '#fefcf9',
          100: '#fdf9f3',
          200: '#fbf3e7',
          300: '#f8edd5',
          400: '#f4e3c1',
          500: '#F0E6D2', // Creme - cor neutra
          600: '#d4c4a8',
          700: '#b8a285',
          800: '#9c8167',
          900: '#806654',
        },
        // Cores de sistema
        gray: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem', 
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-gentle': 'bounceGentle 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
  ],
}; 