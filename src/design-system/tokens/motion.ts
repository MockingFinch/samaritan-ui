/**
 * Samaritan Design System — Crisp 0.5× GPU Motion Physics
 *
 * Unified, non-configurable high-responsiveness motion cadence locked to Samaritan's
 * 0.5× snappy timing profile:
 *  - GPU-composited transforms & opacity only (never animate layout-thrashing properties)
 *  - High-stiffness critically damped springs (zero bounce, immediately interruptible)
 *  - Snappy liquid deceleration curves ([0.22, 1, 0.36, 1]) tuned for rapid enterprise workflows
 */

export const SAMARITAN_EASING = {
  /** Silky machined deceleration — drawers, modals, popovers, panels */
  fluid: [0.22, 1, 0.36, 1] as const,
  /** Razor-sharp snap — focus rules, badges, micro highlights */
  snap: [0.16, 1, 0.3, 1] as const,
  /** Smooth, fluid exit — accelerates gently out of rest without an abrupt frame-1 opacity cliff */
  exit: [0.4, 0, 0.2, 1] as const,
  /** Smooth symmetric pulse — crimson triangle ambient heartbeat */
  pulse: [0.45, 0, 0.55, 1] as const,
  /** Pure linear — orbital spinners, drain bars */
  linear: [0, 0, 1, 1] as const,
};

/**
 * Critically damped Framer Motion springs calibrated to crisp 0.5× speed —
 * zero overshoot, silky velocity preservation on rapid clicks.
 */
export const SAMARITAN_SPRINGS = {
  /** Sliding shared-layout indicators (Tabs bar, Segmented shuttle, Active rail) */
  indicator: {
    type: "spring" as const,
    stiffness: 680,
    damping: 46,
    mass: 0.65,
  },
  /** Tactile micro-controls (Switch thumb, Checkbox mark, Button press) */
  tactile: {
    type: "spring" as const,
    stiffness: 740,
    damping: 44,
    mass: 0.55,
  },
  /** Surface reflows (Toast stacks, list reordering) */
  surface: {
    type: "spring" as const,
    stiffness: 560,
    damping: 44,
    mass: 0.7,
  },
};

export const SAMARITAN_DURATIONS = {
  instant: 0.05,
  micro: 0.1,
  ruleSnap: 0.12,
  aperture: 0.14,
  surface: 0.17,
  drawer: 0.21,
  exit: 0.15,
  exitSurface: 0.18,
  exitDrawer: 0.2,
  reticleLock: 0.14,
  scramble: 0.16,
  rsvpWordMs: 360,
  rsvpShortWordMs: 260,
  rsvpTerminalWordMs: 580,
  triangleIdleCycle: 1.2,
  radarCycle: 2.2,
} as const;

export const SAMARITAN_TRANSITIONS = {
  micro: { duration: SAMARITAN_DURATIONS.micro, ease: SAMARITAN_EASING.snap },
  aperture: { duration: SAMARITAN_DURATIONS.aperture, ease: SAMARITAN_EASING.fluid },
  surface: { duration: SAMARITAN_DURATIONS.surface, ease: SAMARITAN_EASING.fluid },
  drawer: { duration: SAMARITAN_DURATIONS.drawer, ease: SAMARITAN_EASING.fluid },
  exit: { duration: SAMARITAN_DURATIONS.exit, ease: SAMARITAN_EASING.exit },
  exitSurface: { duration: SAMARITAN_DURATIONS.exitSurface, ease: SAMARITAN_EASING.exit },
  exitDrawer: { duration: SAMARITAN_DURATIONS.exitDrawer, ease: SAMARITAN_EASING.exit },
} as const;

/** Compute authentic Samaritan hold time for a single token in RSVP speech */
export function getWordHoldMs(word: string, speedMultiplier = 1): number {
  const clean = word.trim();
  let base: number = SAMARITAN_DURATIONS.rsvpWordMs;
  if (/[.?!:]$/.test(clean)) {
    base = SAMARITAN_DURATIONS.rsvpTerminalWordMs;
  } else if (/[,;]$/.test(clean)) {
    base = 460;
  } else if (clean.length <= 2) {
    base = SAMARITAN_DURATIONS.rsvpShortWordMs;
  } else if (clean.length >= 9) {
    base = 420;
  }
  return Math.max(100, Math.round(base / Math.max(0.25, speedMultiplier)));
}
