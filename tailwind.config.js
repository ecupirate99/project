/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#142D4E',
        steel: '#245B8F',
        teal: { DEFAULT: '#159A91' },
        canvas: '#F4F6F9',
        night: '#0B1D33',
        slate: { ink: '#1F2A37' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
