/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0ecff',
          200: '#c7d7ff',
          300: '#a1b8ff',
          400: '#7a90ff',
          500: '#5d6ef5',
          600: '#444ddb',
          700: '#353bb2',
          800: '#2e348c',
          900: '#282d70',
        },
      },
      backgroundImage: {
        'grid-light':
          'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
      },
      boxShadow: {
        'soft-glow':
          '0 10px 40px rgba(93, 110, 245, 0.15), inset 0 1px 0 rgba(255,255,255,0.08)',
      },
    },
  },
  plugins: [],
}
