"use client";

import React from "react";
import { cn } from "../../lib/cn";

export type DividerType = "horizontal" | "vertical";
export type DividerOrientation = "left" | "center" | "right";

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: DividerType;
  dashed?: boolean;
  orientation?: DividerOrientation;
  orientationMargin?: string | number;
  /** Render label in body sans style instead of uppercase display header */
  plain?: boolean;
  children?: React.ReactNode;
}

export function Divider({
  type = "horizontal",
  dashed = false,
  orientation = "center",
  orientationMargin,
  plain = false,
  className,
  style,
  children,
  ...rest
}: DividerProps) {
  if (type === "vertical") {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        style={style}
        className={cn(
          "mx-2.5 inline-block h-[0.95em] align-middle border-l border-[var(--sam-border)]",
          dashed && "border-dashed",
          className
        )}
        {...rest}
      />
    );
  }

  const hasLabel = children !== undefined && children !== null && children !== "";

  if (!hasLabel) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        style={style}
        className={cn(
          "my-4 w-full border-t border-[var(--sam-border)]",
          dashed && "border-dashed",
          className
        )}
        {...rest}
      />
    );
  }

  const resolvedMargin =
    orientationMargin !== undefined
      ? typeof orientationMargin === "number"
        ? `${orientationMargin}px`
        : orientationMargin
      : undefined;

  const leftLineStyle: React.CSSProperties | undefined =
    orientation === "left"
      ? {
          width: resolvedMargin ?? "5%",
          flexGrow: 0,
          flexShrink: 0,
        }
      : undefined;

  const rightLineStyle: React.CSSProperties | undefined =
    orientation === "right"
      ? {
          width: resolvedMargin ?? "5%",
          flexGrow: 0,
          flexShrink: 0,
        }
      : undefined;

  const lineClass = cn(
    "h-0 flex-1 border-t border-[var(--sam-border)]",
    dashed && "border-dashed"
  );

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      style={style}
      className={cn("my-4 flex w-full items-center", className)}
      {...rest}
    >
      <span aria-hidden="true" className={lineClass} style={leftLineStyle} />
      <span
        className={cn(
          "shrink-0 px-3 select-none",
          plain
            ? "sam-font-sans text-[13px] font-normal text-[var(--sam-text-secondary)]"
            : "sam-font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sam-text-secondary)]"
        )}
      >
        {children}
      </span>
      <span aria-hidden="true" className={lineClass} style={rightLineStyle} />
    </div>
  );
}
