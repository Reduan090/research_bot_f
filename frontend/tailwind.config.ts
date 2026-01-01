// frontend/tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./index.html"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        'primary-green': 'rgb(76 175 80 / <alpha-value>)',
        primary: {
          50: "#f0f9ff",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1",
          900: "#0c4a6e",
        },
        gray: {
          900: "#111827",
          800: "#1f2937",
          700: "#374151",
          200: "#e5e7eb",
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;