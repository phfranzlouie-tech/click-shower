import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#030817", 900: "#050b1f", 800: "#0a1535", 700: "#10224d" },
        neon: { DEFAULT: "#22d3ee", soft: "#67e8f9", blue: "#3b82f6" },
      },
      fontFamily: {
        display: ["var(--font-orbitron)", "sans-serif"],
        body: ["var(--font-rajdhani)", "sans-serif"],
      },
      keyframes: {
        spinSlow: { to: { transform: "rotate(360deg)" } },
        pulseCore: {
          "0%,100%": { boxShadow: "0 0 40px 8px rgba(34,211,238,.35)" },
          "50%": { boxShadow: "0 0 70px 18px rgba(59,130,246,.55)" },
        },
        ripple: {
          "0%": { transform: "scale(.6)", opacity: ".8" },
          "100%": { transform: "scale(1.5)", opacity: "0" },
        },
      },
      animation: {
        spinSlow: "spinSlow 24s linear infinite",
        spinRev: "spinSlow 36s linear infinite reverse",
        pulseCore: "pulseCore 3.5s ease-in-out infinite",
        ripple: "ripple .7s ease-out forwards",
      },
    },
  },
  plugins: [],
};
export default config;
