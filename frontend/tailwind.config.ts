import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", ".night"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "var(--font-noto-sans-sc)",
          "HarmonyOS Sans SC",
          "PingFang SC",
          "Microsoft YaHei",
          "sans-serif",
        ],
        display: [
          "var(--font-playfair)",
          "Playfair Display",
          "Georgia",
          "Times New Roman",
          "serif",
        ],
        logo: [
          "var(--font-playfair)",
          "Playfair Display",
          "Georgia",
          "Times New Roman",
          "serif",
        ],
        poem: [
          "var(--font-noto-serif-sc)",
          "Noto Serif SC",
          "LXGW WenKai",
          "var(--font-noto-sans-sc)",
          "serif",
        ],
        title: [
          "var(--font-inter)",
          "var(--font-noto-sans-sc)",
          "HarmonyOS Sans SC",
          "PingFang SC",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      fontWeight: {
        extrabold: "800",
      },
      colors: {
        surface: {
          DEFAULT: "rgb(var(--surface) / <alpha-value>)",
          elevated: "rgb(var(--surface-elevated) / <alpha-value>)",
          muted: "rgb(var(--surface-muted) / <alpha-value>)",
          glass: "rgb(var(--surface-glass) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          secondary: "rgb(var(--accent-secondary) / <alpha-value>)",
          muted: "rgb(var(--accent-muted) / <alpha-value>)",
        },
        foreground: {
          DEFAULT: "rgb(var(--foreground) / <alpha-value>)",
          secondary: "rgb(var(--foreground-secondary) / <alpha-value>)",
        },
        muted: "rgb(var(--muted) / <alpha-value>)",
        border: {
          DEFAULT: "rgb(var(--border) / <alpha-value>)",
          subtle: "rgb(var(--border-subtle) / <alpha-value>)",
        },
        "focus-ring": "rgb(var(--focus-ring) / <alpha-value>)",
        chart: {
          grid: "rgb(var(--chart-grid) / <alpha-value>)",
          bar: "rgb(var(--chart-bar) / <alpha-value>)",
        },
      },
      borderRadius: {
        soft: "24px",
        glass: "24px",
        pill: "9999px",
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        soft: "0 2px 16px -2px rgb(var(--navy-deep) / 0.3)",
        card: "0 8px 32px rgb(0 0 0 / 0.4)",
        "card-hover":
          "0 16px 48px -10px rgb(0 0 0 / 0.5), 0 0 20px rgb(var(--pink) / 0.35)",
        glass:
          "0 8px 32px rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.1)",
        glow: "0 0 0 4px rgb(var(--pink) / 0.15), 0 0 20px rgb(var(--pink) / 0.35)",
        dream:
          "0 0 32px rgb(var(--pink) / 0.28), 0 0 64px rgb(var(--violet) / 0.15)",
        moon: "0 0 40px rgb(var(--pink) / 0.25), 0 0 80px rgb(var(--violet) / 0.12)",
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
      },
      fontSize: {
        "display-sm": [
          "2rem",
          { lineHeight: "1.22", letterSpacing: "0.04em", fontWeight: "700" },
        ],
        "display-md": [
          "2.75rem",
          { lineHeight: "1.18", letterSpacing: "0.05em", fontWeight: "700" },
        ],
      },
      transitionTimingFunction: {
        soft: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out both",
        "fade-in-up": "fade-in-up 0.5s ease-out both",
        shimmer: "shimmer 2s infinite linear",
        float: "float 6s ease-in-out infinite",
        "glow-breathe": "glow-breathe 5s ease-in-out infinite",
        "star-twinkle": "star-twinkle 4s ease-in-out infinite",
        "particle-float": "particle-float 22s ease-in-out infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        "glow-breathe": {
          "0%, 100%": {
            boxShadow:
              "0 0 12px rgb(255 183 213 / 0.15), inset 0 1px 0 rgb(253 252 248 / 0.08)",
          },
          "50%": {
            boxShadow:
              "0 0 28px rgb(255 183 213 / 0.35), 0 0 18px rgb(111 120 216 / 0.25)",
          },
        },
        "star-twinkle": {
          "0%, 100%": { opacity: "0.25", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.35)" },
        },
        "particle-float": {
          "0%": { opacity: "0", transform: "translateY(0)" },
          "15%": { opacity: "0.55" },
          "50%": { opacity: "0.35", transform: "translateY(-28px)" },
          "100%": { opacity: "0", transform: "translateY(-56px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
