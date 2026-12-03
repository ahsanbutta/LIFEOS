import type { Config } from "tailwindcss";
import { lifeosPalette, fontFamilySans } from "./lib/site/theme.config";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // LifeOS brand palette — single source is lib/site/theme.config.ts.
        // (The old `brand`/`violet` palettes were unused and removed; use
        // Tailwind's built-in violet scale for #7c3aed/#6d28d9.)
        lifeos: lifeosPalette,
      },
      fontFamily: {
        sans: [...fontFamilySans],
      },
    },
  },
  plugins: [],
};

export default config;
