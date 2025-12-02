/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        bg: {
          main: '#09090b',    // Black zinc
          sidebar: '#121214', // Slightly lighter
          panel: '#18181b',   // Panels/Footers
          hover: '#27272a',
          card: '#18181b',
        },
        border: {
          subtle: '#27272a',
          light: '#3f3f46',
          active: '#52525b',
        },
        accent: {
          DEFAULT: '#6366f1', // Indigo
          dim: '#4338ca',
          glow: 'rgba(99, 102, 241, 0.5)',
        },
        text: {
          main: '#e4e4e7',
          muted: '#a1a1aa',
          dim: '#52525b',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    }
  },
  plugins: [],
}
