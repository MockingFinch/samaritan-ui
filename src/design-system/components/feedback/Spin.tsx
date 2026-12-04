"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";

export interface SpinProps {
  spinning?: boolean;
  size?: ComponentSize;
  tip?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

const SIZE_MAP: Record<ComponentSize, number> = {
  sm: 18,
  md: 28,
  lg: 40,
};

function SamaritanReticleSpinner({ size }: { size: ComponentSize }) {
  const px = SIZE_MAP[size];
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="20"
        cy="20"
        r="16"
        stroke="var(--sam-border-control)"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      <g className="animate-sam-spin origin-center">
        <circle
          cx="20"
          cy="20"
          r="16"
          stroke="var(--sam-accent)"
          strokeWidth="2.2"
          strokeDasharray="28 72"
          strokeLinecap="round"
        />
      </g>
      <g className="animate-sam-spin-rev origin-center">
        <circle
          cx="20"
          cy="20"
          r="10"
          stroke="var(--sam-text-primary)"
          strokeWidth="1.3"
          strokeDasharray="10 12"
          strokeOpacity="0.75"
        />
      </g>
      <polygon points="20,16.5 23.2,22 16.8,22" fill="var(--sam-accent)" />
    </svg>
  );
}

export function Spin({
  spinning = true,
  size = "md",
  tip,
  children,
  className,
}: SpinProps) {
  if (!children) {
    return (
      <AnimatePresence>
        {spinning && (
          <motion.div
            key="sam-spin-standalone"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{
              opacity: 1,
              scale: 1,
              transition: SAMARITAN_TRANSITIONS.aperture,
            }}
            exit={{
              opacity: 0,
              scale: 0.92,
              transition: SAMARITAN_TRANSITIONS.exit,
            }}
            className={cn("inline-flex flex-col items-center justify-center gap-2", className)}
          >
            <SamaritanReticleSpinner size={size} />
            {tip && (
              <span className="sam-font-telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--sam-text-secondary)]">
                {tip}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "transition-opacity duration-150",
          spinning && "opacity-45 pointer-events-none select-none"
        )}
      >
        {children}
      </div>

      <AnimatePresence>
        {spinning && (
          <motion.div
            key="sam-spin-overlay"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: SAMARITAN_TRANSITIONS.aperture }}
            exit={{ opacity: 0, transition: SAMARITAN_TRANSITIONS.exit }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-[var(--sam-radius-md)] bg-[var(--sam-bg-surface)]/55"
          >
            <SamaritanReticleSpinner size={size} />
            {tip && (
              <span className="sam-font-telemetry rounded-[var(--sam-radius-xs)] text-[10px] tracking-[0.14em] uppercase text-[var(--sam-text-primary)] bg-[var(--sam-bg-elevated)] border border-[var(--sam-border-control)] px-2 py-0.5">
                {tip}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
