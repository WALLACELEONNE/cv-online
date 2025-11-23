/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#CCFF00", // Lime Green from reference
          foreground: "#000000",
        },
        background: "#101010", // Deep dark gray
        surface: "#1C1C1E", // Slightly lighter for cards/inputs
        muted: "#A1A1AA", // Light gray for secondary text
        border: "#27272A",
      },
      fontFamily: {
        sans: ["Inter_400Regular", "sans-serif"],
        semibold: ["Inter_600SemiBold", "sans-serif"],
        bold: ["Inter_700Bold", "sans-serif"],
      },
    },
  },
  plugins: [],
}

