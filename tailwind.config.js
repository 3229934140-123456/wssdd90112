/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
    },
    extend: {
      colors: {
        navy: {
          50: '#f0f5fb',
          100: '#dce8f5',
          200: '#b9d1eb',
          300: '#8db3dc',
          400: '#5b8cc8',
          500: '#3a6db0',
          600: '#2a5591',
          700: '#234474',
          800: '#1f3a60',
          900: '#0f2442',
          950: '#0a1628',
        },
        central: {
          DEFAULT: '#E63946',
          light: '#ff6b6b',
          dark: '#c1121f',
        },
        local: {
          DEFAULT: '#457B9D',
          light: '#68a3c2',
          dark: '#2c5a7a',
        },
        commercial: {
          DEFAULT: '#F4A261',
          light: '#ffc08a',
          dark: '#d4803a',
        },
        selfmedia: {
          DEFAULT: '#2A9D8F',
          light: '#4ec9b9',
          dark: '#1c7a6e',
        },
        ink: {
          50: '#f7f7fc',
          100: '#e8e8f5',
          200: '#d1d1e8',
          300: '#a8a8d0',
          400: '#7878b0',
          500: '#585890',
          600: '#444472',
          700: '#36365c',
          800: '#1e1e3a',
          900: '#0d0d1f',
        }
      },
      fontFamily: {
        display: ['"Noto Serif SC"', '"Source Han Serif SC"', 'serif'],
        body: ['"Noto Sans SC"', '"Source Han Sans SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-red': '0 0 20px rgba(230, 57, 70, 0.3)',
        'glow-blue': '0 0 20px rgba(69, 123, 157, 0.3)',
        'glow-orange': '0 0 20px rgba(244, 162, 97, 0.3)',
        'glow-green': '0 0 20px rgba(42, 157, 143, 0.3)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
};
