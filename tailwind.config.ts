import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./slides/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Rutgers primary
        scarlet: {
          DEFAULT: "#CC0033",
          50: "#FFF4F6",
          100: "#FCE4EA",
          900: "#7A001F",
        },
        ink: {
          DEFAULT: "#1A1A1A",
          soft: "#3A3A3A",
          mute: "#6B6B6B",
          line: "#E5E1DC",
        },
        // Editorial background: warm off-white
        cream: {
          DEFAULT: "#FAF7F2",
          deep: "#F4EFE7",
        },
      },
      fontFamily: {
        serif: ["'Source Serif 4'", "'Source Serif Pro'", "Georgia", "serif"],
        sans: [
          "'Inter'",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-xl": ["11rem", { lineHeight: "0.95", letterSpacing: "0" }],
        "display-lg": ["8rem", { lineHeight: "1", letterSpacing: "0" }],
        "display":    ["5.5rem", { lineHeight: "1.02", letterSpacing: "0" }],
        "headline":   ["3.6rem", { lineHeight: "1.08", letterSpacing: "0" }],
        "title":      ["2.1rem", { lineHeight: "1.15", letterSpacing: "0" }],
        "lede":       ["1.5rem", { lineHeight: "1.35" }],
        "body-lg":    ["1.25rem", { lineHeight: "1.5" }],
        "eyebrow":    ["0.85rem",  { lineHeight: "1.2", letterSpacing: "0" }],
      },
      letterSpacing: {
        eyebrow: "0",
      },
      animation: {
        "fade-in":    "fadeIn 1.2s ease forwards",
        "fade-up":    "fadeUp 1.4s cubic-bezier(.2,.6,.2,1) forwards",
        "fade-slow":  "fadeIn 2.2s ease forwards",
      },
      keyframes: {
        fadeIn:  { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        fadeUp:  {
          "0%":   { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)"   },
        },
      },
    },
  },
  plugins: [],
};

export default config;
