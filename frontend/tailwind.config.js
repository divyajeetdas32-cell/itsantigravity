/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bubbleBlue: '#0a84ff',
        bubbleGray: '#e5e5ea',
        darkCard: '#1c1c1e'
      }
    }
  },
  plugins: []
};
