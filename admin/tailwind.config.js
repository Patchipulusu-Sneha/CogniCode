/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#121212',
          cardDark: '#2F3675',
          cardMedium: '#315594',
          accent: '#70A6C1',
          text: '#F0F1F2',
        },
        light: {
          bg: '#FFFFFF',
          card: '#F3F4F6',
          primary: '#2563EB',
          text: '#1E293B',
        }
      }
    },
  },
  plugins: [],
}
