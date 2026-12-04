/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        finapp: {
          50: '#f0f5ff',
          100: '#e0ecff',
          200: '#c7dcfe',
          500: '#3267d6',
          600: '#1e4eb8',
          700: '#0F3375', // Brand primary
          800: '#0a2352',
          900: '#061633',
        },
      },
    },
  },
  plugins: [],
};
