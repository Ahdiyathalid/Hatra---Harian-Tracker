import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      colors: {
        hatra: {
          lightBg: "#F8FAFC",
          darkBg: "#090D16",
          ocean: "#0284C7",
          cyan: "#38BDF8",
          emerald: "#10B981",
          amber: "#F59E0B",
          violet: "#8B5CF6",
        },
      },
      animation: {
        "aurora-slow": "aurora 14s ease-in-out infinite alternate",
        "pulse-soft": "pulseSoft 4s ease-in-out infinite",
      },
      keyframes: {
        aurora: {
          "0%": { transform: "translate(0px, 0px) scale(1)" },
          "50%": { transform: "translate(24px, -18px) scale(1.06)" },
          "100%": { transform: "translate(-16px, 20px) scale(0.98)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.65" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
