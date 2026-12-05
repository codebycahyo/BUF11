import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "1.5rem", lg: "2rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        /* NUSX-inspired institutional palette */
        royal: {
          DEFAULT: "#111111",
          dark: "#0A0A0A",
          soft: "#F4F4F5",
        },
        sun: {
          DEFAULT: "#FFFFFF",
          hover: "#F4F4F5",
        },
        cream: "#FAFAFA",
        ink: {
          DEFAULT: "#0A0A0A",
          soft: "#171717",
          muted: "#525252",
          faint: "#737373",
        },
        mist: "#F5F5F5",
        canvas: "#FFFFFF",
        line: "#E5E5E5",
        accent: {
          DEFAULT: "#1D4ED8",
          muted: "#DBEAFE",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        "3xl": "1rem",
        "4xl": "1.25rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.06)",
        card: "0 1px 3px rgba(0, 0, 0, 0.08)",
        editorial: "0 32px 64px -28px rgba(10, 10, 10, 0.35)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "glass-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "ambient-drift": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(-12px, 8px) scale(1.05)" },
        },
        "ambient-drift-reverse": {
          "0%, 100%": { transform: "translate(0, 0)" },
          "50%": { transform: "translate(10px, -6px)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "glass-float": "glass-float 7s ease-in-out infinite",
        "ambient-drift": "ambient-drift 14s ease-in-out infinite",
        "ambient-drift-reverse": "ambient-drift-reverse 18s ease-in-out infinite",
        marquee:
          "marquee var(--marquee-duration, 52s) linear infinite",
      },
      maxWidth: {
        prose: "42rem",
      },
    },
  },
  plugins: [],
};

export default config;
