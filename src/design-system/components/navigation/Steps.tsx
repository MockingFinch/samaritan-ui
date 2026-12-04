"use client";

import React from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useSamaritanConfig } from "../../context/ConfigProvider";
import { cn } from "../../lib/cn";
import { samaritanAudio } from "../../lib/sound";
import { SAMARITAN_SPRINGS, SAMARITAN_TRANSITIONS } from "../../tokens/motion";
import type { ComponentSize } from "../../types";
import { StatusTriangle } from "../general/Icon";

/* ==========================================================================
   STEPS TYPES
   ========================================================================== */

export type StepStatus = "wait" | "process" | "finish" | "error";
export type StepsDirection = "horizontal" | "vertical";

export interface StepItem {
  key?: string;
  title: React.ReactNode;
  subTitle?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  status?: StepStatus;
  disabled?: boolean;
}

export interface StepsProps {
  items: StepItem[];
  current?: number;
  onChange?: (current: number) => void;
  direction?: StepsDirection;
  status?: StepStatus;
  size?: ComponentSize;
  progressDot?: boolean;
  className?: string;
}

const STEP_SIZE: Record<
  ComponentSize,
  {
    box: string;
    num: string;
    check: number;
    title: string;
    desc: string;
    vLineLeft: string;
    vLineTop: string;
  }
> = {
  sm: {
    box: "h-6 w-6",
    num: "text-[11px]",
    check: 13,
    title: "text-xs",
    desc: "text-[11px]",
    vLineLeft: "left-[11px]",
    vLineTop: "top-7",
  },
  md: {
    box: "h-8 w-8",
    num: "text-xs",
    check: 15,
    title: "text-[13px]",
    desc: "text-xs",
    vLineLeft: "left-[15px]",
    vLineTop: "top-9",
  },
  lg: {
    box: "h-10 w-10",
    num: "text-sm",
    check: 18,
    title: "text-sm",
    desc: "text-[13px]",
    vLineLeft: "left-[19px]",
    vLineTop: "top-11",
  },
};

function AnimatedCheckGlyph({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <motion.path
        d="M3.25 8.4L6.5 11.6L12.75 4.75"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={SAMARITAN_TRANSITIONS.aperture}
      />
    </svg>
  );
}

/* ==========================================================================
   STEPS COMPONENT
   ========================================================================== */

export function Steps({
  items,
  current = 0,
  onChange,
  direction = "horizontal",
  status = "process",
  size: propSize,
  progressDot = false,
  className,
}: StepsProps) {
  const { size: configSize } = useSamaritanConfig();
  const size = propSize ?? configSize;
  const sz = STEP_SIZE[size];
  const isVertical = direction === "vertical";

  const resolveStatus = (item: StepItem, idx: number): StepStatus => {
    if (item.status) return item.status;
    if (idx < current) return "finish";
    if (idx === current) return status;
    return "wait";
  };

  const handleStepClick = (idx: number, disabled?: boolean) => {
    if (!onChange || disabled) return;
    samaritanAudio.play("click");
    onChange(idx);
  };

  return (
    <ol
      aria-label="Progress steps"
      className={cn(
        "m-0 flex list-none p-0",
        isVertical ? "flex-col" : "flex-row items-start w-full",
        className
      )}
    >
      {items.map((item, idx) => {
        const stepStatus = resolveStatus(item, idx);
        const isLast = idx === items.length - 1;
        const isFinish = stepStatus === "finish";
        const isProcess = stepStatus === "process";
        const isError = stepStatus === "error";
        const isClickable = Boolean(onChange) && !item.disabled;

        // Connector after step `idx` fills crimson once step `idx` is finished
        const connectorFilled = isFinish;

        const indicatorBox = progressDot ? (
          <div className="relative flex h-5 w-5 shrink-0 items-center justify-center">
            {isProcess && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-4 w-4 rounded-[var(--sam-radius-xs)] border border-[var(--sam-accent)] opacity-45 animate-sam-pulse-ring"
              />
            )}
            <span
              className={cn(
                "relative z-10 block rounded-[var(--sam-radius-xs)] transition-colors duration-150",
                isProcess
                  ? "h-2.5 w-2.5 bg-[var(--sam-accent)] shadow-[0_0_8px_var(--sam-accent-glow)]"
                  : isFinish
                    ? "h-2.5 w-2.5 bg-[var(--sam-accent)]"
                    : isError
                      ? "h-2.5 w-2.5 bg-[var(--sam-error)]"
                      : "h-2 w-2 border border-[var(--sam-border-strong)] bg-[var(--sam-bg-control)]"
              )}
            />
          </div>
        ) : (
          <div className="relative flex shrink-0 flex-col items-center">
            <motion.div
              animate={{ scale: isProcess ? 1 : 0.98 }}
              transition={SAMARITAN_SPRINGS.tactile}
              className={cn(
                "sam-font-telemetry relative flex shrink-0 items-center justify-center rounded-[var(--sam-radius-sm)] border font-semibold tabular-nums transition-colors duration-150",
                sz.box,
                sz.num,
                isFinish &&
                  "border-[var(--sam-accent)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)]",
                isProcess &&
                  "border-[var(--sam-accent)] bg-[var(--sam-accent)] text-white shadow-[var(--sam-shadow-sm)]",
                isError &&
                  "border-[var(--sam-error)] bg-[var(--sam-error-soft)] text-[var(--sam-error)]",
                stepStatus === "wait" &&
                  "border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-tertiary)]",
                isClickable &&
                  stepStatus === "wait" &&
                  "group-hover:border-[var(--sam-border-control-hover)] group-hover:text-[var(--sam-text-primary)]"
              )}
            >
              {item.icon ? (
                <span className="inline-flex items-center justify-center">
                  {item.icon}
                </span>
              ) : isFinish ? (
                <AnimatedCheckGlyph size={sz.check} />
              ) : isError ? (
                <X className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                <span>{String(idx + 1).padStart(2, "0")}</span>
              )}
            </motion.div>

            {/* Crisp Samaritan ▲ indicator beneath active horizontal step */}
            {!isVertical && isProcess && (
              <span
                aria-hidden="true"
                className="pointer-events-none mt-1 flex items-center justify-center"
              >
                <StatusTriangle mode="active" size={7} />
              </span>
            )}
          </div>
        );

        const horizontalConnector = !isVertical && !isLast && (
          <div
            aria-hidden="true"
            className="h-[2px] flex-1 min-w-6 overflow-hidden rounded-full bg-[var(--sam-border)]"
          >
            <motion.span
              initial={false}
              animate={{ scaleX: connectorFilled ? 1 : 0 }}
              transition={SAMARITAN_SPRINGS.indicator}
              style={{ transformOrigin: "left center" }}
              className="block h-full w-full bg-[var(--sam-accent)] will-change-transform"
            />
          </div>
        );

        const contentBlock = (
          <div className={cn("min-w-0 flex-1", isVertical ? "pb-6" : "mt-0.5")}>
            <div className="flex items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "sam-font-display font-semibold uppercase tracking-[0.08em] leading-snug transition-colors duration-150",
                    sz.title,
                    isError
                      ? "text-[var(--sam-error)]"
                      : isProcess || isFinish
                        ? "text-[var(--sam-text-primary)]"
                        : "text-[var(--sam-text-secondary)]",
                    isClickable && "group-hover:text-[var(--sam-accent-text)]"
                  )}
                >
                  {item.title}
                </span>

                {isVertical && isProcess && !progressDot && (
                  <StatusTriangle mode="active" size={7} className="ml-0.5" />
                )}

                {item.subTitle && (
                  <span className="sam-font-telemetry text-[11px] text-[var(--sam-text-tertiary)]">
                    {item.subTitle}
                  </span>
                )}
              </div>

              {horizontalConnector}
            </div>

            {item.description && (
              <div
                className={cn(
                  "mt-1 sam-font-sans leading-relaxed",
                  !isVertical && !isLast && "pr-4",
                  sz.desc,
                  isError
                    ? "text-[var(--sam-error)]/90"
                    : "text-[var(--sam-text-secondary)]"
                )}
              >
                {item.description}
              </div>
            )}
          </div>
        );

        const stepHeader = isClickable ? (
          <button
            type="button"
            onClick={() => handleStepClick(idx, item.disabled)}
            aria-current={isProcess ? "step" : undefined}
            className={cn(
              "group flex w-full items-start gap-3 rounded-[var(--sam-radius-sm)] bg-transparent p-0 text-left border-0 cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sam-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sam-bg-canvas)]"
            )}
          >
            {indicatorBox}
            {contentBlock}
          </button>
        ) : (
          <div
            aria-current={isProcess ? "step" : undefined}
            className={cn(
              "flex w-full items-start gap-3",
              item.disabled && "opacity-45 cursor-not-allowed"
            )}
          >
            {indicatorBox}
            {contentBlock}
          </div>
        );

        if (isVertical) {
          return (
            <li
              key={item.key ?? `${idx}`}
              className="relative flex flex-col last:[&_div.pb-6]:pb-0"
            >
              {/* Vertical GPU scaleY Crimson Connector Line */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-1.5 w-[2px] overflow-hidden rounded-full bg-[var(--sam-border)]",
                    progressDot ? "left-[9px] top-6" : cn(sz.vLineLeft, sz.vLineTop)
                  )}
                >
                  <motion.span
                    initial={false}
                    animate={{ scaleY: connectorFilled ? 1 : 0 }}
                    transition={SAMARITAN_SPRINGS.indicator}
                    style={{ transformOrigin: "top center" }}
                    className="block h-full w-full bg-[var(--sam-accent)] will-change-transform"
                  />
                </span>
              )}
              {stepHeader}
            </li>
          );
        }

        return (
          <li
            key={item.key ?? `${idx}`}
            className={cn(
              "relative flex items-start",
              isLast ? "shrink-0" : "flex-1 min-w-0 pr-3"
            )}
          >
            {stepHeader}
          </li>
        );
      })}
    </ol>
  );
}
