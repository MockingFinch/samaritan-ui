/**
 * Samaritan Design System — Production Typography Tokens
 *
 * Balances authentic Samaritan (FF Magda Clean Mono) institutional identity with
 * effortless all-day legibility required for large-scale enterprise web applications:
 *  - Display / Controls: Chakra Petch (geometric squared uppercase & crisp headings)
 *  - Product Body Copy:  IBM Plex Sans (engineered neo-grotesque for tables, forms, prose)
 *  - Technical Mono:     Share Tech Mono & IBM Plex Mono (tabular numbers, tags, shortcuts, code)
 */

export const SAMARITAN_TYPOGRAPHY = {
  families: {
    display: "var(--font-sam-display), 'Chakra Petch', sans-serif",
    sans: "var(--font-sam-sans), 'IBM Plex Sans', system-ui, sans-serif",
    mono: "var(--font-sam-mono), 'Share Tech Mono', monospace",
    telemetry: "var(--font-sam-telemetry), 'IBM Plex Mono', monospace",
  },
  scale: [
    {
      token: "display-xl",
      label: "Hero / Voice Display",
      font: "display",
      size: "2.5rem",
      weight: 600,
      tracking: "0.10em",
      lineHeight: "1.1",
      sample: "SYSTEM ARCHITECTURE",
      usage: "Page heroes, RSVP voice prompts, executive titles",
    },
    {
      token: "heading-lg",
      label: "Section Heading (H2)",
      font: "display",
      size: "1.5rem",
      weight: 600,
      tracking: "0.08em",
      lineHeight: "1.25",
      sample: "OPERATIONAL METRICS",
      usage: "Module titles, drawer headers, major page sections",
    },
    {
      token: "heading-sm",
      label: "Card / Modal Title (H4)",
      font: "display",
      size: "0.9375rem",
      weight: 600,
      tracking: "0.10em",
      lineHeight: "1.3",
      sample: "ACCESS CONTROL POLICY",
      usage: "Card title strips, modal headers, form group headings",
    },
    {
      token: "body-md",
      label: "Interface Body",
      font: "sans",
      size: "0.875rem",
      weight: 400,
      tracking: "0.005em",
      lineHeight: "1.55",
      sample: "All policy mutations propagate deterministically across regional clusters within 120ms.",
      usage: "Form inputs, table cells, descriptions, alerts, notifications, modals",
    },
    {
      token: "control-label",
      label: "Control / Action Label",
      font: "display",
      size: "0.75rem",
      weight: 600,
      tracking: "0.12em",
      lineHeight: "1.2",
      sample: "EXECUTE DEPLOYMENT",
      usage: "Buttons, tabs, menu labels, form labels, step titles",
    },
    {
      token: "mono-tabular",
      label: "Tabular Telemetry / Code",
      font: "telemetry",
      size: "0.75rem",
      weight: 500,
      tracking: "0.06em",
      lineHeight: "1.4",
      sample: "99.984%  ·  2026-12-03 23:30:00  ·  NODE-US-EAST-04",
      usage: "KPI statistics, pagination, timestamps, badges, inline code, shortcuts",
    },
  ],
} as const;
