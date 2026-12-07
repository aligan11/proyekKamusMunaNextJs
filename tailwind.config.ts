import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  // Kelas gradien overlay banner ditentukan dari database (kolom `overlay`),
  // sehingga harus di-safelist agar tidak ikut terhapus oleh purge Tailwind.
  safelist: [
    "bg-gradient-to-r",
    "from-amber-700/95",
    "via-amber-600/75",
    "to-orange-400/35",
    "from-rose-700/95",
    "via-rose-600/75",
    "to-indigo-500/35",
    "from-emerald-800/95",
    "via-emerald-700/75",
    "to-teal-500/35",
  ],
  theme: {
    extend: {
      colors: {
        // Token warna berbasis CSS variable agar dark/light mode konsisten.
        bg: "rgb(var(--color-bg) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        elevated: "rgb(var(--color-elevated) / <alpha-value>)",
        line: "rgb(var(--color-border) / <alpha-value>)",
        fg: "rgb(var(--color-fg) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        accent: {
          DEFAULT: "#10B981",
          fg: "#053B2C",
        },
      },
      fontFamily: {
        // Tipografi Swiss Typographic Lexicon.
        serif: ["var(--font-newsreader)", "Newsreader", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "JetBrains Mono", "ui-monospace", "monospace"],
        arabic: ["var(--font-noto-arabic)", "Noto Naskh Arabic", "serif"],
      },
      letterSpacing: {
        label: "0.14em",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 240ms ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
