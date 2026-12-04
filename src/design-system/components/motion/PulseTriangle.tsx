"use client";

import { cn } from "../../lib/cn";
import type { TriangleMode } from "../../types";

export interface PulseTriangleProps {
  mode?: TriangleMode;
  size?: number;
  color?: string;
  className?: string;
}

const MODE_CLASS: Record<TriangleMode, string> = {
  idle: "animate-sam-triangle-idle",
  speaking: "animate-sam-triangle-speaking",
  alert:
    "animate-sam-triangle-alert drop-shadow-[0_0_8px_rgba(245,25,31,0.78)]",
  solid: "opacity-100",
  offline: "opacity-[0.18] saturate-0",
};

export function PulseTriangle({
  mode = "idle",
  size = 16,
  color,
  className,
}: PulseTriangleProps) {
  const resolvedColor =
    mode === "offline"
      ? color ?? "var(--sam-text-tertiary)"
      : mode === "alert"
        ? color ?? "var(--sam-accent-hover)"
        : color ?? "var(--sam-accent)";

  const height = Math.round(size * 0.9 * 100) / 100;

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 20 18"
      fill="none"
      aria-hidden="true"
      className={cn(
        "inline-block shrink-0 select-none will-change-[opacity,transform]",
        MODE_CLASS[mode],
        className
      )}
    >
      <polygon points="10,1 19,17 1,17" fill={resolvedColor} />
    </svg>
  );
}
