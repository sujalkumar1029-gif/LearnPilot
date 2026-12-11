/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        surface: "var(--surface)",
        card: "var(--card)",
        surfaceElevated: "var(--surface-elevated)",
        surfaceHover: "var(--surface-hover)",
        cardBorder: "var(--border)",
        textPrimary: "var(--text-primary)",
        textSecondary: "var(--text-secondary)",
        textMuted: "var(--text-muted)",
        inactiveNav: "var(--inactive-nav)",
        primaryAccent: "var(--primary)",
        secondaryAccent: "var(--secondary)",
        aiCyan: "var(--ai)",
        successGreen: "var(--success)",
        warningAmber: "var(--warning)",
        dangerRose: "var(--danger)",
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
      },
      boxShadow: {
        subtle: "0 2px 8px rgba(0, 0, 0, 0.08)",
        medium: "0 8px 24px rgba(0, 0, 0, 0.12)",
        large: "0 16px 40px rgba(0, 0, 0, 0.16)",
        indigoGlow: "0 4px 20px rgba(108, 99, 255, 0.20)",
        violetGlow: "0 4px 20px rgba(155, 123, 255, 0.20)",
        aiGlow: "0 4px 20px rgba(72, 217, 197, 0.20)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
