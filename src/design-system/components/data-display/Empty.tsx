"use client";

import React, { type ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface EmptyProps {
  description?: ReactNode;
  image?: "default" | "simple" | ReactNode;
  children?: ReactNode;
  bordered?: boolean;
  className?: string;
}

function DefaultReticle() {
  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className="text-[var(--sam-text-tertiary)]"
    >
      {/* Outer precision ring */}
      <circle
        cx="36"
        cy="36"
        r="28"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      {/* Inner calibration circle */}
      <circle
        cx="36"
        cy="36"
        r="18"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      {/* Cardinal crosshair ticks */}
      <line
        x1="36"
        y1="3"
        x2="36"
        y2="13"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.25"
      />
      <line
        x1="36"
        y1="59"
        x2="36"
        y2="69"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.25"
      />
      <line
        x1="3"
        y1="36"
        x2="13"
        y2="36"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.25"
      />
      <line
        x1="59"
        y1="36"
        x2="69"
        y2="36"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.25"
      />
      {/* Corner brackets */}
      <path
        d="M12 19V12H19M53 12H60V19M60 53V60H53M19 60H12V53"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      {/* Central Samaritan geometric triangle */}
      <polygon
        points="36,27 44,41 28,41"
        stroke="var(--sam-accent-text)"
        strokeWidth="1.4"
        fill="var(--sam-accent-soft)"
      />
    </svg>
  );
}

function SimpleReticle() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="text-[var(--sam-text-tertiary)]"
    >
      <path
        d="M10 16V10H16M32 10H38V16M38 32V38H32M16 38H10V32"
        stroke="currentColor"
        strokeOpacity="0.6"
        strokeWidth="1.25"
      />
      <polygon
        points="24,17 30,28 18,28"
        stroke="var(--sam-accent-text)"
        strokeWidth="1.35"
        fill="none"
      />
    </svg>
  );
}

export function Empty({
  description = "No data available",
  image = "default",
  children,
  bordered = true,
  className,
}: EmptyProps) {
  const renderedImage =
    image === "default" ? (
      <DefaultReticle />
    ) : image === "simple" ? (
      <SimpleReticle />
    ) : (
      image
    );

  return (
    <div
      role="status"
      aria-label={typeof description === "string" ? description : "Empty state"}
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-[var(--sam-radius-md)] px-6 py-10 text-center",
        bordered
          ? "border border-dashed border-[var(--sam-border-strong)] sam-hatch"
          : "bg-transparent",
        className
      )}
    >
      {renderedImage && (
        <div className="mb-3 flex items-center justify-center">
          {renderedImage}
        </div>
      )}

      {description !== null && description !== false && (
        <div className="sam-font-telemetry text-xs uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
          {description}
        </div>
      )}

      {children && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
}
