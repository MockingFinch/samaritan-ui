"use client";

import React, { type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { PulseTriangle } from "../motion/PulseTriangle";

export type TimelineColor =
  | "crimson"
  | "success"
  | "warning"
  | "error"
  | "default";

export type TimelineMode = "left" | "alternate" | "right";

export interface TimelineItem {
  key?: string;
  label?: ReactNode;
  children?: ReactNode;
  color?: TimelineColor;
  dot?: ReactNode;
  timestamp?: ReactNode;
}

export interface TimelineProps {
  items: TimelineItem[];
  mode?: TimelineMode;
  pending?: ReactNode;
  pendingDot?: ReactNode;
  reverse?: boolean;
  className?: string;
}

const DOT_COLOR_CLASSES: Record<TimelineColor, string> = {
  crimson: "border-[var(--sam-accent)] bg-[var(--sam-accent)]",
  success: "border-[var(--sam-success)] bg-[var(--sam-success)]",
  warning: "border-[var(--sam-warning)] bg-[var(--sam-warning)]",
  error: "border-[var(--sam-error)] bg-[var(--sam-error)]",
  default: "border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)]",
};

function renderNodeContent(item: TimelineItem, align: "left" | "right") {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 pb-6",
        align === "right" ? "items-end text-right" : "items-start text-left"
      )}
    >
      {item.timestamp !== undefined && (
        <span className="sam-font-telemetry text-[11px] uppercase tracking-[0.06em] text-[var(--sam-text-tertiary)]">
          {item.timestamp}
        </span>
      )}
      {item.children !== undefined && (
        <div className="sam-font-sans text-[13px] leading-relaxed text-[var(--sam-text-primary)]">
          {item.children}
        </div>
      )}
    </div>
  );
}

export function Timeline({
  items,
  mode = "left",
  pending,
  pendingDot,
  reverse = false,
  className,
}: TimelineProps) {
  const orderedItems = reverse ? [...items].reverse() : items;
  const hasLabels = orderedItems.some((item) => item.label !== undefined);
  const useThreeColumn = mode === "alternate" || hasLabels;
  const hasPending = pending !== undefined && pending !== false && pending !== null;

  const pendingRow = hasPending ? (
    <li
      key="__sam-timeline-pending"
      className={cn(
        "relative grid items-start",
        useThreeColumn
          ? "grid-cols-[1fr_28px_1fr]"
          : mode === "right"
            ? "grid-cols-[1fr_28px]"
            : "grid-cols-[28px_1fr]"
      )}
    >
      {useThreeColumn && (
        <div className="pr-3 pt-0.5 text-right sam-font-telemetry text-[11px] uppercase tracking-[0.06em] text-[var(--sam-text-tertiary)]">
          {mode === "right" && (
            <span className="text-[var(--sam-text-secondary)]">
              {pending === true ? "In progress…" : pending}
            </span>
          )}
        </div>
      )}

      {!useThreeColumn && mode === "right" && (
        <div className="pr-3 pt-0.5 text-right sam-font-sans text-[13px] text-[var(--sam-text-secondary)]">
          {pending === true ? "In progress…" : pending}
        </div>
      )}

      {/* Center / Rail Node */}
      <div className="relative flex flex-col items-center self-stretch">
        {reverse && orderedItems.length > 0 && (
          <span
            aria-hidden="true"
            className="absolute bottom-0 top-5 w-px border-l border-dashed border-[var(--sam-accent-border)]"
          />
        )}
        <span className="relative z-10 mt-0.5 flex h-4 w-4 items-center justify-center rounded-[var(--sam-radius-xs)] bg-[var(--sam-bg-surface)]">
          {pendingDot ?? <PulseTriangle mode="idle" size={11} />}
        </span>
      </div>

      {(useThreeColumn || mode === "left") && (
        <div className="pl-3 pt-0.5 text-left sam-font-sans text-[13px] text-[var(--sam-text-secondary)]">
          {mode !== "right" && (pending === true ? "In progress…" : pending)}
        </div>
      )}
    </li>
  ) : null;

  return (
    <ol className={cn("relative flex w-full flex-col", className)}>
      {reverse && pendingRow}

      {orderedItems.map((item, idx) => {
        const isLast =
          idx === orderedItems.length - 1 && (!hasPending || reverse);
        const nextIsPending =
          idx === orderedItems.length - 1 && hasPending && !reverse;
        const color = item.color ?? "default";

        const contentOnLeft =
          mode === "right" || (mode === "alternate" && idx % 2 === 1);

        const railDot = (
          <div className="relative flex flex-col items-center self-stretch">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute bottom-0 top-4 w-px",
                  nextIsPending
                    ? "border-l border-dashed border-[var(--sam-accent-border)]"
                    : "bg-[var(--sam-border)]"
                )}
              />
            )}
            <span className="relative z-10 mt-1 flex h-4 w-4 items-center justify-center">
              {item.dot ? (
                <span className="inline-flex items-center justify-center text-[var(--sam-accent-text)]">
                  {item.dot}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-2.5 w-2.5 rounded-[2px] border-[1.5px]",
                    DOT_COLOR_CLASSES[color]
                  )}
                />
              )}
            </span>
          </div>
        );

        if (useThreeColumn) {
          return (
            <li
              key={item.key ?? `tl-${idx}`}
              className="relative grid grid-cols-[1fr_28px_1fr] items-start"
            >
              {/* Left Column */}
              <div className="pr-3">
                {contentOnLeft ? (
                  renderNodeContent(item, "right")
                ) : item.label !== undefined ? (
                  <div className="pt-0.5 text-right sam-font-telemetry text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]">
                    {item.label}
                  </div>
                ) : null}
              </div>

              {/* Center Rail */}
              {railDot}

              {/* Right Column */}
              <div className="pl-3">
                {!contentOnLeft ? (
                  renderNodeContent(item, "left")
                ) : item.label !== undefined ? (
                  <div className="pt-0.5 text-left sam-font-telemetry text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--sam-text-secondary)]">
                    {item.label}
                  </div>
                ) : null}
              </div>
            </li>
          );
        }

        if (mode === "right") {
          return (
            <li
              key={item.key ?? `tl-${idx}`}
              className="relative grid grid-cols-[1fr_28px] items-start"
            >
              <div className="pr-3">{renderNodeContent(item, "right")}</div>
              {railDot}
            </li>
          );
        }

        return (
          <li
            key={item.key ?? `tl-${idx}`}
            className="relative grid grid-cols-[28px_1fr] items-start"
          >
            {railDot}
            <div className="pl-3">{renderNodeContent(item, "left")}</div>
          </li>
        );
      })}

      {!reverse && pendingRow}
    </ol>
  );
}
