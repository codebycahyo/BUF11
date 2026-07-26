import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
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
        ink: {
          DEFAULT: "#0B0B12",
          soft: "#26262F",
          muted: "#63636F",
          faint: "#9A9AA6",
        },
        mist: "#F6F5FB",
        line: "#EBEAF1",
        iris: {
          50: "#F2F0FF",
          100: "#E7E3FF",
          200: "#CFC7FF",
          300: "#B0A3FF",
          400: "#8B78FA",
          500: "#6C55F0",
          600: "#5B45E6",
          700: "#4A35CC",
          800: "#3C2CA6",
          900: "#332884",
        },
        violet: {
          400: "#A98BFB",
          500: "#8B5CF6",
          600: "#7C3AED",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,15,40,0.04), 0 8px 24px -12px rgba(16,15,40,0.12)",
        card: "0 2px 4px rgba(16,15,40,0.03), 0 18px 40px -20px rgba(45,35,120,0.18)",
        glow: "0 20px 60px -18px rgba(91,69,230,0.55)",
        float: "0 30px 80px -30px rgba(45,35,120,0.35)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #5B45E6 0%, #7C3AED 55%, #8B5CF6 100%)",
        "iris-radial": "radial-gradient(60% 60% at 50% 0%, rgba(108,85,240,0.16) 0%, rgba(108,85,240,0) 70%)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        marquee: "marquee var(--marquee-duration,32s) linear infinite",
        "spin-slow": "spin-slow 26s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
