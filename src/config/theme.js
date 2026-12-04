/**
 * Centralized Theme & Design Token Configuration for Ezyknot.
 * Mirrors the Intellipaat-inspired Navy / Orange / Ice-Blue CSS variables in `globals.css`.
 */

export const THEME_TOKENS = {
  brand: {
    name: "Ezyknot",
    tagline: "Learn. Build. Verify. Advance.",
    logoPath: "/logos/ezyknot-logo.png",
    logoAlt: "EzyKnot Careers",
  },
  colors: {
    primary: "var(--brand-primary)",
    primaryHover: "var(--brand-primary-hover)",
    primaryForeground: "var(--brand-primary-foreground)",
    cta: "var(--brand-cta)",
    ctaHover: "var(--brand-cta-hover)",
    ctaForeground: "var(--brand-cta-foreground)",
    secondary: "var(--brand-secondary)",
    secondaryHover: "var(--brand-secondary-hover)",
    secondaryForeground: "var(--brand-secondary-foreground)",
    accent: "var(--brand-accent)",
    accentForeground: "var(--brand-accent-foreground)",
    background: "var(--surface-background)",
    surface: "var(--surface-card)",
    surfaceMuted: "var(--surface-muted)",
    textPrimary: "var(--text-primary)",
    textSecondary: "var(--text-secondary)",
    textMuted: "var(--text-muted)",
    border: "var(--border-default)",
    borderStrong: "var(--border-strong)",
    success: "var(--status-success)",
    warning: "var(--status-warning)",
    danger: "var(--status-danger)",
    info: "var(--status-info)",
  },
  typography: {
    fontSans: "var(--font-sans)",
    fontMono: "var(--font-mono)",
  },
  radius: {
    sm: "var(--radius-sm)",
    md: "var(--radius-md)",
    lg: "var(--radius-lg)",
    xl: "var(--radius-xl)",
    full: "9999px",
  },
  shadows: {
    sm: "var(--shadow-sm)",
    md: "var(--shadow-md)",
    lg: "var(--shadow-lg)",
  },
};

export default THEME_TOKENS;
