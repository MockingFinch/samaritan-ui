"use client";

import React from "react";
import { cn } from "../../lib/cn";
import type { ComponentSize } from "../../types";

/* ==========================================================================
   STATUS TRIANGLE — Samaritan Equilateral Telemetry Glyph (▲)
   ========================================================================== */

export type StatusTriangleMode = "idle" | "active" | "alert" | "solid" | "muted";

export interface StatusTriangleProps {
  mode?: StatusTriangleMode;
  size?: number;
  color?: string;
  glow?: boolean;
  label?: string;
  className?: string;
}

const TRIANGLE_MODE_CLASS: Record<StatusTriangleMode, string> = {
  idle: "animate-sam-triangle-idle",
  active: "animate-sam-triangle-speaking",
  alert:
    "animate-sam-triangle-alert drop-shadow-[0_0_8px_rgba(245,25,31,0.78)]",
  solid: "opacity-100",
  muted: "opacity-45",
};

/**
 * Canonical Samaritan equilateral triangle indicator (`▲`).
 * Height is mathematically locked to `size * (sqrt(3) / 2)` for true equilateral proportion.
 */
export function StatusTriangle({
  mode = "idle",
  size = 14,
  color,
  glow = false,
  label,
  className,
}: StatusTriangleProps) {
  const resolvedColor =
    color ??
    (mode === "muted"
      ? "var(--sam-text-tertiary)"
      : mode === "alert"
        ? "var(--sam-accent-hover)"
        : "var(--sam-accent)");

  const height = Math.round(size * 0.866 * 100) / 100;

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 20 17.32"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-block shrink-0 select-none will-change-[opacity,transform]",
        TRIANGLE_MODE_CLASS[mode],
        glow &&
          mode !== "muted" &&
          "drop-shadow-[0_0_8px_var(--sam-accent-glow)]",
        className
      )}
    >
      <polygon points="10,0.6 19.4,16.72 0.6,16.72" fill={resolvedColor} />
    </svg>
  );
}

/* ==========================================================================
   RETICLE MARK — Crisp Geometric Samaritan Icon Badge
   ========================================================================== */

export type ReticleMarkTone =
  | "default"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "obsidian";

export interface ReticleMarkProps extends React.HTMLAttributes<HTMLSpanElement> {
  icon?: React.ReactNode;
  size?: ComponentSize;
  tone?: ReticleMarkTone;
  /** Highlights corner optical ticks and elevates reticle focus */
  active?: boolean;
  /** Accessible label when used without adjacent text */
  label?: string;
}

const RETICLE_SIZE: Record<ComponentSize, { box: string; tick: number; icon: string }> = {
  sm: { box: "h-7 w-7", tick: 5, icon: "[&>svg]:h-3.5 [&>svg]:w-3.5" },
  md: { box: "h-9 w-9", tick: 6, icon: "[&>svg]:h-4 [&>svg]:w-4" },
  lg: { box: "h-11 w-11", tick: 7, icon: "[&>svg]:h-5 [&>svg]:w-5" },
};

const RETICLE_TONE: Record<
  ReticleMarkTone,
  { container: string; tick: string }
> = {
  default: {
    container:
      "bg-[var(--sam-bg-control)] border-[var(--sam-border-control)] text-[var(--sam-text-primary)]",
    tick: "text-[var(--sam-text-tertiary)]",
  },
  accent: {
    container:
      "bg-[var(--sam-accent-soft)] border-[var(--sam-accent-border)] text-[var(--sam-accent-text)]",
    tick: "text-[var(--sam-accent)]",
  },
  success: {
    container:
      "bg-[var(--sam-success-soft)] border-[var(--sam-success-border)] text-[var(--sam-success)]",
    tick: "text-[var(--sam-success)]",
  },
  warning: {
    container:
      "bg-[var(--sam-warning-soft)] border-[var(--sam-warning-border)] text-[var(--sam-warning)]",
    tick: "text-[var(--sam-warning)]",
  },
  error: {
    container:
      "bg-[var(--sam-error-soft)] border-[var(--sam-error-border)] text-[var(--sam-error)]",
    tick: "text-[var(--sam-error)]",
  },
  obsidian: {
    container:
      "bg-[var(--sam-bg-inverse)] border-[var(--sam-bg-inverse)] text-[var(--sam-text-inverse)]",
    tick: "text-[var(--sam-accent)]",
  },
};

function DefaultCrosshairGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <circle
        cx="8"
        cy="8"
        r="3.25"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M8 1.5V4M8 12V14.5M1.5 8H4M12 8H14.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ReticleMark({
  icon,
  size = "md",
  tone = "default",
  active = false,
  label,
  className,
  children,
  ...rest
}: ReticleMarkProps) {
  const sz = RETICLE_SIZE[size];
  const toneStyles = RETICLE_TONE[tone];
  const tickColorClass = active ? "text-[var(--sam-accent)]" : toneStyles.tick;
  const tickSize = sz.tick;

  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center rounded-[var(--sam-radius-sm)] border transition-[border-color,background-color,box-shadow] duration-150",
        sz.box,
        sz.icon,
        toneStyles.container,
        active &&
          "border-[var(--sam-accent-border)] shadow-[0_0_0_1px_var(--sam-accent-soft)]",
        className
      )}
      {...rest}
    >
      {/* Optical Reticle Corner Ticks */}
      <svg
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] transition-colors duration-150",
          tickColorClass
        )}
        viewBox="0 0 24 24"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d={`M0 ${tickSize} V0 H${tickSize}`}
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M${24 - tickSize} 0 H24 V${tickSize}`}
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M24 ${24 - tickSize} V24 H${24 - tickSize}`}
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M${tickSize} 24 H0 V${24 - tickSize}`}
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <span className="relative z-10 inline-flex items-center justify-center">
        {icon ?? children ?? <DefaultCrosshairGlyph />}
      </span>
    </span>
  );
}
