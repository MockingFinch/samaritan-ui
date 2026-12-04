"use client";

import React from "react";
import { cn } from "../../lib/cn";
import type { ComponentSize } from "../../types";

/* ==========================================================================
   SPACE
   ========================================================================== */

export type SpaceSizeUnit = "xs" | "sm" | "md" | "lg" | number;
export type SpaceSize = SpaceSizeUnit | [SpaceSizeUnit, SpaceSizeUnit];
export type SpaceDirection = "horizontal" | "vertical";
export type SpaceAlign = "start" | "end" | "center" | "baseline" | "stretch";

export interface SpaceProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: SpaceDirection;
  size?: SpaceSize;
  align?: SpaceAlign;
  wrap?: boolean;
  split?: React.ReactNode;
  children?: React.ReactNode;
}

const SIZE_PX: Record<"xs" | "sm" | "md" | "lg", number> = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
};

function resolveUnit(unit: SpaceSizeUnit): number {
  return typeof unit === "number" ? unit : SIZE_PX[unit];
}

const ALIGN_CLASS: Record<SpaceAlign, string> = {
  start: "items-start",
  end: "items-end",
  center: "items-center",
  baseline: "items-baseline",
  stretch: "items-stretch",
};

function SpaceBase({
  direction = "horizontal",
  size = "sm",
  align,
  wrap = false,
  split,
  className,
  style,
  children,
  ...rest
}: SpaceProps) {
  const [horizontalGap, verticalGap] = Array.isArray(size)
    ? [resolveUnit(size[0]), resolveUnit(size[1])]
    : [resolveUnit(size), resolveUnit(size)];

  const resolvedAlign: SpaceAlign =
    align ?? (direction === "horizontal" ? "center" : "stretch");

  const items = React.Children.toArray(children).filter(
    (child) => child !== null && child !== undefined && typeof child !== "boolean"
  );

  const mergedStyle: React.CSSProperties = {
    columnGap: `${horizontalGap}px`,
    rowGap: `${verticalGap}px`,
    ...style,
  };

  return (
    <div
      style={mergedStyle}
      className={cn(
        direction === "vertical" ? "flex flex-col" : "inline-flex flex-row",
        ALIGN_CLASS[resolvedAlign],
        wrap && "flex-wrap",
        className
      )}
      {...rest}
    >
      {items.map((child, idx) => (
        <React.Fragment key={idx}>
          <div className="inline-flex min-w-0 items-center">{child}</div>
          {split && idx < items.length - 1 && (
            <span
              aria-hidden="true"
              className="inline-flex shrink-0 items-center text-[var(--sam-text-tertiary)]"
            >
              {split}
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

/* ==========================================================================
   SPACE COMPACT — Seamless 1px Joined Controls with Outer-Only 6px Corners
   ========================================================================== */

export interface SpaceCompactProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: SpaceDirection;
  block?: boolean;
  size?: ComponentSize;
  children?: React.ReactNode;
}

export function SpaceCompact({
  direction = "horizontal",
  block = false,
  size,
  className,
  children,
  ...rest
}: SpaceCompactProps) {
  const isVertical = direction === "vertical";

  return (
    <div
      role="group"
      data-sam-compact={direction}
      data-sam-size={size}
      className={cn(
        block ? "flex w-full" : "inline-flex",
        isVertical ? "flex-col items-stretch" : "flex-row items-stretch",
        // Layer hovered & focused controls above collapsed 1px seams
        "[&>*]:relative [&>*:hover]:z-10 [&>*:focus-within]:z-20",
        isVertical
          ? [
              "[&>*:not(:first-child)]:-mt-px",
              // Strip interior vertical seam radii on direct controls & wrapped inputs/selects
              "[&>*:not(:first-child)]:rounded-t-none",
              "[&>*:not(:first-child)_.sam-focus-underline]:rounded-t-none",
              "[&>*:not(:last-child)]:rounded-b-none",
              "[&>*:not(:last-child)_.sam-focus-underline]:rounded-b-none",
              // Preserve concentric outer 6px corners
              "[&>*:first-child]:rounded-t-[var(--sam-radius-sm)]",
              "[&>*:first-child_.sam-focus-underline]:rounded-t-[var(--sam-radius-sm)]",
              "[&>*:last-child]:rounded-b-[var(--sam-radius-sm)]",
              "[&>*:last-child_.sam-focus-underline]:rounded-b-[var(--sam-radius-sm)]",
            ]
          : [
              "[&>*:not(:first-child)]:-ml-px",
              // Strip interior horizontal seam radii on direct controls & wrapped inputs/selects
              "[&>*:not(:first-child)]:rounded-l-none",
              "[&>*:not(:first-child)_.sam-focus-underline]:rounded-l-none",
              "[&>*:not(:last-child)]:rounded-r-none",
              "[&>*:not(:last-child)_.sam-focus-underline]:rounded-r-none",
              // Preserve concentric outer 6px corners
              "[&>*:first-child]:rounded-l-[var(--sam-radius-sm)]",
              "[&>*:first-child_.sam-focus-underline]:rounded-l-[var(--sam-radius-sm)]",
              "[&>*:last-child]:rounded-r-[var(--sam-radius-sm)]",
              "[&>*:last-child_.sam-focus-underline]:rounded-r-[var(--sam-radius-sm)]",
            ],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export const Space = Object.assign(SpaceBase, {
  Compact: SpaceCompact,
});
