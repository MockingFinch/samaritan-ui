"use client";

import React, { type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { SAMARITAN_SPRINGS } from "../../tokens/motion";

export type BadgeStatus =
  | "success"
  | "processing"
  | "default"
  | "error"
  | "warning";

export interface BadgeProps {
  count?: number | ReactNode;
  overflowCount?: number;
  dot?: boolean;
  showZero?: boolean;
  status?: BadgeStatus;
  text?: ReactNode;
  color?: string;
  title?: string;
  offset?: [number, number];
  children?: ReactNode;
  className?: string;
}

const STATUS_DOT_CLASSES: Record<BadgeStatus, string> = {
  success: "bg-[var(--sam-success)]",
  processing: "bg-[var(--sam-accent)]",
  default: "bg-[var(--sam-text-tertiary)]",
  error: "bg-[var(--sam-error)]",
  warning: "bg-[var(--sam-warning)]",
};

export function Badge({
  count,
  overflowCount = 99,
  dot = false,
  showZero = false,
  status,
  text,
  color,
  title,
  offset,
  children,
  className,
}: BadgeProps) {
  // Standalone status badge (no wrapped children)
  if (!children && (status !== undefined || text !== undefined)) {
    const resolvedStatus: BadgeStatus = status ?? "default";
    const isProcessing = resolvedStatus === "processing";

    return (
      <span
        className={cn(
          "inline-flex items-center gap-2 align-middle text-xs text-[var(--sam-text-primary)]",
          className
        )}
      >
        <span className="relative inline-flex h-2 w-2 shrink-0 items-center justify-center">
          {isProcessing && (
            <span
              aria-hidden="true"
              style={color ? { backgroundColor: color } : undefined}
              className={cn(
                "absolute inset-0 rounded-full animate-sam-pulse-ring",
                !color && STATUS_DOT_CLASSES.processing
              )}
            />
          )}
          <span
            aria-hidden="true"
            style={color ? { backgroundColor: color } : undefined}
            className={cn(
              "relative block h-2 w-2 rounded-full",
              !color && STATUS_DOT_CLASSES[resolvedStatus]
            )}
          />
        </span>
        {text !== undefined && (
          <span className="sam-font-sans text-xs text-[var(--sam-text-secondary)]">
            {text}
          </span>
        )}
      </span>
    );
  }

  const isNumeric = typeof count === "number";
  const isZero = isNumeric && count === 0;
  const isNegative = isNumeric && count < 0;
  const showDot =
    (dot && (!isZero || showZero) && !isNegative) ||
    (status !== undefined && count === undefined);

  const shouldShowCount =
    !showDot &&
    count !== undefined &&
    count !== null &&
    count !== false &&
    (!isZero || showZero) &&
    !isNegative;

  const formattedCount = isNumeric
    ? count > overflowCount
      ? `${overflowCount}+`
      : String(count)
    : count;

  const offsetStyle: CSSProperties | undefined = offset
    ? {
        marginTop: offset[1],
        marginRight: -offset[0],
      }
    : undefined;

  const badgeKey = showDot
    ? "dot"
    : isNumeric
      ? String(formattedCount)
      : "custom";

  const isStandalone = !children;

  const badgeElement = (
    <AnimatePresence mode="popLayout" initial={false}>
      {(showDot || shouldShowCount) && (
        <motion.sup
          key={badgeKey}
          title={title ?? (isNumeric ? String(count) : undefined)}
          initial={{ scale: 0.65, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.65, opacity: 0 }}
          transition={SAMARITAN_SPRINGS.tactile}
          style={{
            ...(color ? { backgroundColor: color } : undefined),
            ...offsetStyle,
          }}
          className={cn(
            "z-10 inline-flex select-none items-center justify-center leading-none will-change-transform",
            !isStandalone &&
              "absolute right-0 top-0 -translate-y-1/2 translate-x-1/2",
            showDot
              ? cn(
                  "h-2.5 w-2.5 rounded-full ring-2 ring-[var(--sam-bg-surface)]",
                  !color &&
                    (status
                      ? STATUS_DOT_CLASSES[status]
                      : "bg-[var(--sam-accent)]")
                )
              : cn(
                  "min-w-[18px] h-[18px] rounded-[var(--sam-radius-xs)] px-1 sam-font-telemetry text-[10px] font-semibold tracking-[0.02em] text-white shadow-[var(--sam-shadow-sm)]",
                  !isStandalone && "ring-2 ring-[var(--sam-bg-surface)]",
                  !color &&
                    (status
                      ? STATUS_DOT_CLASSES[status]
                      : "bg-[var(--sam-accent)]")
                )
          )}
        >
          {showDot && status === "processing" && (
            <span
              aria-hidden="true"
              style={color ? { backgroundColor: color } : undefined}
              className={cn(
                "pointer-events-none absolute inset-0 rounded-full animate-sam-pulse-ring",
                !color && STATUS_DOT_CLASSES.processing
              )}
            />
          )}
          {!showDot && formattedCount}
        </motion.sup>
      )}
    </AnimatePresence>
  );

  if (isStandalone) {
    return (
      <span className={cn("inline-flex items-center align-middle", className)}>
        {badgeElement}
      </span>
    );
  }

  return (
    <span className={cn("relative inline-flex align-middle", className)}>
      {children}
      {badgeElement}
    </span>
  );
}

export interface BadgeRibbonProps {
  text: ReactNode;
  placement?: "start" | "end";
  color?: string;
  children?: ReactNode;
  className?: string;
}

export function BadgeRibbon({
  text,
  placement = "end",
  color,
  children,
  className,
}: BadgeRibbonProps) {
  const isStart = placement === "start";
  const resolvedColor = color ?? "var(--sam-accent)";

  return (
    <div className={cn("relative", className)}>
      {children}
      <div
        style={{ backgroundColor: resolvedColor }}
        className={cn(
          "pointer-events-none absolute top-2.5 z-10 flex items-center px-2.5 py-1 sam-font-display text-[10px] font-semibold uppercase tracking-[0.11em] text-white shadow-[var(--sam-shadow-sm)]",
          isStart
            ? "-left-2 rounded-r-[var(--sam-radius-xs)] rounded-tl-[var(--sam-radius-xs)]"
            : "-right-2 rounded-l-[var(--sam-radius-xs)] rounded-tr-[var(--sam-radius-xs)]"
        )}
      >
        <span>{text}</span>
        {/* Architectural fold corner */}
        <span
          aria-hidden="true"
          style={{
            borderTopColor: resolvedColor,
          }}
          className={cn(
            "absolute top-full h-0 w-0 border-t-[6px] brightness-75",
            isStart
              ? "left-0 border-l-[8px] border-l-transparent"
              : "right-0 border-r-[8px] border-r-transparent"
          )}
        />
      </div>
    </div>
  );
}
