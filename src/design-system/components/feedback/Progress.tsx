"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { SAMARITAN_EASING } from "../../tokens/motion";

export interface ProgressProps {
  percent: number;
  type?: "line" | "circle" | "dashboard";
  status?: "normal" | "active" | "success" | "exception";
  size?: "sm" | "md" | "lg";
  steps?: number;
  showInfo?: boolean;
  format?: (percent: number) => React.ReactNode;
  label?: string;
  strokeColor?: string;
  className?: string;
}

export function Progress({
  percent,
  type = "line",
  status = "normal",
  size = "md",
  steps,
  showInfo = true,
  format,
  label,
  strokeColor,
  className,
}: ProgressProps) {
  const clamped = Number.isFinite(percent)
    ? Math.max(0, Math.min(100, percent))
    : 0;
  const resolvedStatus =
    status === "normal" && clamped >= 100 ? "success" : status;

  const colorVar =
    strokeColor ??
    (resolvedStatus === "success"
      ? "var(--sam-success)"
      : resolvedStatus === "exception"
        ? "var(--sam-error)"
        : "var(--sam-accent)");

  const renderInfo = () => {
    if (!showInfo) return null;
    if (format) return format(clamped);
    if (resolvedStatus === "success") {
      return (
        <span className="inline-flex items-center gap-1 text-[var(--sam-success)] sam-font-telemetry text-xs font-medium">
          <Check className="w-3.5 h-3.5" />
          {type === "line" && <span>{Math.round(clamped)}%</span>}
        </span>
      );
    }
    if (resolvedStatus === "exception") {
      return (
        <span className="inline-flex items-center gap-1 text-[var(--sam-error)] sam-font-telemetry text-xs font-medium">
          <X className="w-3.5 h-3.5" />
          {type === "line" && <span>{Math.round(clamped)}%</span>}
        </span>
      );
    }
    return (
      <span className="sam-font-telemetry text-xs font-medium text-[var(--sam-text-primary)]">
        {Math.round(clamped)}%
      </span>
    );
  };

  if (type === "circle" || type === "dashboard") {
    const dim = size === "sm" ? 76 : size === "lg" ? 132 : 104;
    const strokeW = size === "sm" ? 5 : size === "lg" ? 7 : 6;
    const radius = (dim - strokeW * 2) / 2;
    const circumference = 2 * Math.PI * radius;
    const isDash = type === "dashboard";
    const arcRatio = isDash ? 0.75 : 1;
    const arcLen = circumference * arcRatio;
    const filledLen = (clamped / 100) * arcLen;

    return (
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn("inline-flex flex-col items-center gap-1.5", className)}
      >
        <div
          className="relative inline-flex items-center justify-center"
          style={{ width: dim, height: dim }}
        >
          <svg
            width={dim}
            height={dim}
            viewBox={`0 0 ${dim} ${dim}`}
            className="overflow-visible"
          >
            <circle
              cx={dim / 2}
              cy={dim / 2}
              r={radius + strokeW * 0.75}
              fill="none"
              stroke="var(--sam-border-control)"
              strokeWidth="0.75"
              strokeDasharray="2 5"
            />
            <circle
              cx={dim / 2}
              cy={dim / 2}
              r={radius}
              fill="none"
              stroke="var(--sam-border)"
              strokeWidth={strokeW}
              strokeDasharray={`${arcLen} ${circumference}`}
              strokeLinecap="round"
              transform={`rotate(${isDash ? 135 : -90} ${dim / 2} ${dim / 2})`}
            />
            <motion.circle
              cx={dim / 2}
              cy={dim / 2}
              r={radius}
              fill="none"
              stroke={colorVar}
              strokeWidth={strokeW}
              strokeDasharray={`${arcLen} ${circumference}`}
              strokeLinecap="round"
              initial={false}
              animate={{ strokeDashoffset: arcLen - filledLen }}
              transition={{ duration: 0.24, ease: SAMARITAN_EASING.fluid }}
              transform={`rotate(${isDash ? 135 : -90} ${dim / 2} ${dim / 2})`}
            />
          </svg>
          {showInfo && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {renderInfo()}
              {label && (
                <span className="sam-font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)] mt-0.5">
                  {label}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const heightClass = size === "sm" ? "h-2" : size === "lg" ? "h-4" : "h-3";

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("w-full space-y-1.5", className)}
    >
      {(label || showInfo) && (
        <div className="flex items-center justify-between gap-2">
          <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-secondary)]">
            {label ?? ""}
          </span>
          {renderInfo()}
        </div>
      )}

      {steps && steps > 0 ? (
        <div className="flex items-center gap-1 w-full">
          {Array.from({ length: steps }).map((_, idx) => {
            const threshold = ((idx + 1) / steps) * 100;
            const active = clamped >= threshold - (100 / steps) * 0.35;
            return (
              <div
                key={idx}
                className={cn(
                  "flex-1 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-control)] sam-hatch overflow-hidden",
                  heightClass
                )}
              >
                <motion.div
                  initial={false}
                  animate={{ scaleX: active ? 1 : 0 }}
                  transition={{ duration: 0.14, ease: SAMARITAN_EASING.fluid }}
                  style={{ backgroundColor: colorVar, transformOrigin: "left" }}
                  className="h-full w-full"
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className={cn(
            "relative w-full rounded-[var(--sam-radius-xs)] sam-hatch border border-[var(--sam-border-control)] overflow-hidden",
            heightClass
          )}
        >
          <motion.div
            initial={false}
            animate={{ scaleX: clamped / 100 }}
            transition={{ duration: 0.2, ease: SAMARITAN_EASING.fluid }}
            style={{ backgroundColor: colorVar, transformOrigin: "left" }}
            className={cn(
              "h-full w-full will-change-transform",
              resolvedStatus === "active" && "sam-shimmer-bar"
            )}
          />
        </div>
      )}
    </div>
  );
}
