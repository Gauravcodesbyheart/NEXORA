/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        nexora: {
          blue: '#1769FF',
          electric: '#00B8FF',
          purple: '#762BFF',
          navy: '#10172A',
          bg: '#F7F9FC',
          text: '#182235',
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        enterprise: '0 8px 30px rgba(16, 23, 42, 0.06)',
        glow: '0 0 32px rgba(23, 105, 255, 0.28)',
      },
    },
  },
  plugins: [],
};
