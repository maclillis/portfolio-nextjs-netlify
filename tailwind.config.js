/** @type {import('tailwindcss').Config} */
const {heroui} = require("@heroui/react");

module.exports = {
  mode: 'jit',
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    './utils/**/*.{js,ts,jsx,tsx}', 
    './api/**/*.{js,ts,jsx,tsx}', 
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
    },
  },
  darkMode: "class",
  plugins: [heroui({
    themes: {
      light: {
        // ...
        colors: {
          secondary: {
            foreground: "#000",
            DEFAULT: "#F3E7F8",
          }
        },
      }
    },
  }),],
}

