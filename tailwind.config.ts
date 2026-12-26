import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#050508",
        charcoal: "#0c0d13",
        surface: {
          DEFAULT: "#0d0e14",
          elevated: "#141620",
          border: "rgba(255,255,255,0.08)",
        },
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          bright: "rgb(var(--accent-bright-rgb) / <alpha-value>)",
          deep: "rgb(var(--accent-deep-rgb) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        accent: "0 0 20px -6px rgb(var(--accent-rgb) / 0.4)",
        "accent-lg": "0 0 32px -8px rgb(var(--accent-rgb) / 0.48)",
        "accent-sm": "0 0 12px -4px rgb(var(--accent-rgb) / 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
