import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        burgundy: { DEFAULT: "#842B20", dark: "#6B2119" },
        ivory: { DEFAULT: "#FAF7F0", deep: "#F1EBDF" },
        charcoal: { DEFAULT: "#211C18", soft: "#2D2621" },
        gold: "#D6BA8C",
        orange: "#E98225",
        stone: "#665C52",
      },
      fontFamily: { sans: ["var(--font-manrope)", "sans-serif"], serif: ["var(--font-playfair)", "serif"] },
      fontSize: {
        hero: ["clamp(2.5rem, 1.6rem + 3.7vw, 4.5rem)", { lineHeight: "1.04", letterSpacing: "-0.02em" }],
        section: ["clamp(1.75rem, 1.35rem + 1.7vw, 2.75rem)", { lineHeight: "1.14", letterSpacing: "-0.012em" }],
      },
      borderRadius: { card: "16px", feature: "22px" },
      boxShadow: { lift: "0 18px 40px -22px rgba(33,28,24,.45)" },
      transitionTimingFunction: { out: "cubic-bezier(.16,1,.3,1)" },
      screens: { xs: "360px" },
    },
  },
  plugins: [],
} satisfies Config;
