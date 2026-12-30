/** @type {import('tailwindcss').Config} */
const tailwindConfig = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        raised: "var(--bg-raised)",
        elevated: "var(--bg-elevated)",
        paper: "var(--bg-paper)",
        surface: "var(--bg-surface)",
        subtle: "var(--bg-subtle)",
        ink: {
          primary: "var(--ink-primary)",
          secondary: "var(--ink-secondary)",
          "secondary-muted": "var(--ink-secondary-muted)",
          muted: "var(--ink-muted)",
        },
        hairline: "var(--border-hairline)",
        "input-border": "var(--border-input)",
        strong: "var(--border-strong)",
        nil: {
          primary: "var(--nil-primary)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          soft: "var(--accent-soft)",
          border: "var(--accent-border)",
        },
        brand: {
          nil: "var(--nil-primary)",
        },
        status: {
          live: "var(--status-live)",
        },
        error: "var(--error)",
        scrim: "var(--scrim)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Space Grotesk", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "Manrope", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      transitionTimingFunction: {
        DEFAULT: "var(--ease-ui)",
        ui: "var(--ease-ui)",
        drawer: "var(--ease-drawer)",
      },
      transitionDuration: {
        micro: "var(--duration-micro)",
        fast: "var(--duration-fast)",
        panel: "var(--duration-panel)",
      },
      minHeight: {
        dvh: "100dvh",
        svh: "100svh",
      },
      padding: {
        "safe-b": "env(safe-area-inset-bottom, 0px)",
        "safe-t": "env(safe-area-inset-top, 0px)",
      },
    },
  },
  plugins: [],
};

export default tailwindConfig;
