/**
 * Samaritan Design System — Production Color Tokens
 *
 * Dual-polarity semantic architecture built for large-scale web products:
 *  - Clinical Light (default): High-clarity architectural alabaster inspired by Samaritan's Voice Canvas & White Corridor.
 *  - Obsidian Dark: Stealth institutional command polarity inspired by Mandate Windows & Panopticon HUDs.
 *  - Surgical Crimson (#E5161B): Sole primary brand/focus/active accent.
 *  - Restrained Institutional Semantics: High-contrast Success, Warning, Error, Info for real enterprise states.
 */

export const SAMARITAN_PALETTE = {
  clinical: {
    canvas: "#F2F4F7",
    surface: "#FFFFFF",
    elevated: "#FFFFFF",
    subtle: "#EAECEF",
    header: "#E2E5EB",
    hover: "#EEF0F4",
    active: "#E4E7EE",
    inkPrimary: "#0B0D11",
    inkSecondary: "#4B5260",
    inkTertiary: "#767F8F",
    inkInverse: "#F5F7FA",
    border: "#D2D7E0",
    borderStrong: "#9CA4B2",
    borderSubtle: "#E4E7EE",
    hatchBg: "#ECEFF3",
    hatchLine: "#D9DEE6",
  },
  obsidian: {
    canvas: "#07090C",
    surface: "#0D1015",
    elevated: "#13171F",
    subtle: "#12161D",
    header: "#191E27",
    hover: "#171C24",
    active: "#1E2430",
    inkPrimary: "#F3F5F8",
    inkSecondary: "#9AA2B0",
    inkTertiary: "#68707E",
    inkInverse: "#0B0D11",
    border: "#262C36",
    borderStrong: "#485161",
    borderSubtle: "#1A1F28",
    hatchBg: "#0B0D11",
    hatchLine: "#1C212A",
  },
  accent: {
    crimson: "#E5161B",
    crimsonHover: "#F51E24",
    crimsonActive: "#C71015",
    crimsonDeep: "#990C10",
    crimsonSoftLight: "rgba(229, 22, 27, 0.08)",
    crimsonSoftDark: "rgba(229, 22, 27, 0.16)",
    crimsonBorderLight: "rgba(229, 22, 27, 0.34)",
    crimsonBorderDark: "rgba(245, 30, 36, 0.45)",
  },
  semantic: {
    success: "#15803D",
    successBright: "#22C55E",
    warning: "#B45309",
    warningBright: "#F59E0B",
    error: "#E5161B",
    errorBright: "#F51E24",
    info: "#334155",
    infoBright: "#94A3B8",
  },
} as const;

export interface SemanticTokenDoc {
  name: string;
  cssVar: string;
  clinical: string;
  obsidian: string;
  usage: string;
}

export const SEMANTIC_TOKEN_CATALOG: SemanticTokenDoc[] = [
  {
    name: "Canvas Background",
    cssVar: "--sam-bg-canvas",
    clinical: "#F2F4F7",
    obsidian: "#07090C",
    usage: "Page shell backdrop and workspace canvas",
  },
  {
    name: "Primary Surface",
    cssVar: "--sam-bg-surface",
    clinical: "#FFFFFF",
    obsidian: "#0D1015",
    usage: "Cards, tables, inputs, and main content panels",
  },
  {
    name: "Elevated Surface",
    cssVar: "--sam-bg-elevated",
    clinical: "#FFFFFF",
    obsidian: "#13171F",
    usage: "Modals, drawers, dropdown menus, popovers, tooltips",
  },
  {
    name: "Institutional Header",
    cssVar: "--sam-bg-header",
    clinical: "#E2E5EB",
    obsidian: "#191E27",
    usage: "Card headers, table headers, modal title bars, alloy strips",
  },
  {
    name: "Primary Ink",
    cssVar: "--sam-text-primary",
    clinical: "#0B0D11",
    obsidian: "#F3F5F8",
    usage: "Headings, primary copy, active tabs, form values",
  },
  {
    name: "Secondary Ink",
    cssVar: "--sam-text-secondary",
    clinical: "#4B5260",
    obsidian: "#9AA2B0",
    usage: "Descriptions, field labels, inactive navigation links",
  },
  {
    name: "Structural Border",
    cssVar: "--sam-border",
    clinical: "#D2D7E0",
    obsidian: "#262C36",
    usage: "Crisp 1px zero-radius dividers, input outlines, table hairlines",
  },
  {
    name: "Surgical Crimson",
    cssVar: "--sam-accent",
    clinical: "#E5161B",
    obsidian: "#E5161B",
    usage: "Primary CTAs, focus rules, active indicators, pulsing ▲ marker",
  },
  {
    name: "Verified / Success",
    cssVar: "--sam-success",
    clinical: "#15803D",
    obsidian: "#22C55E",
    usage: "Completed steps, valid form states, positive status tags",
  },
  {
    name: "Caution / Warning",
    cssVar: "--sam-warning",
    clinical: "#B45309",
    obsidian: "#F59E0B",
    usage: "Warning alerts, pending states, elevated caution notices",
  },
];

// Backward-compatible alias for legacy imports
export const SAMARITAN_COLORS = SAMARITAN_PALETTE;
